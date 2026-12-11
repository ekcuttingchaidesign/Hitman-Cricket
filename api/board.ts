// The `.js` on these is not a mistake and must not be tidied away. package.json
// declares `"type": "module"`, so Node resolves these as ESM — and ESM requires
// an explicit extension on a relative import. Written extensionless, the
// function crashes on load with ERR_MODULE_NOT_FOUND before any handler runs,
// which is a 500 with no log of its own. TypeScript maps `.js` back to the `.ts`
// beside it, and Vite and Vitest resolve it the same way, so this costs the rest
// of the project nothing. `scripts/function-check.mjs` is what keeps it honest.
import {
  CLASSIC_LADDER, MARATHON_SOLO_LADDER, MARATHON_TEAM_LADDER, SUPER10_LADDER, SUPER10_SOLO_LADDER, SURVIVE_LADDER, isPlayerId,
  readBoard, readMarathon, readMarathonStanding, readStanding, readSuper10Boards, readSuper10Standing,
} from '../src/server/board-store.js';
import { NoDatabase, redisFromEnv, upstashStore, upstashWeek } from '../src/server/upstash.js';
import { leftOutOf, readWeek, readWeekStanding } from '../src/server/week-store.js';
import { weekOf } from '../src/game/knockout-points.js';
import { cors, failed, type ApiRequest, type ApiResponse } from '../src/server/http.js';
import { modeAsked } from '../src/server/mode.js';

/**
 * `GET /api/board` — the fifty, and the score the fiftieth is holding.
 *
 * The same answer for everybody, deliberately. Where a player stands is worked
 * out in their own browser from the packed score, which is the same number
 * computed by the same function, so this response carries nothing personal and
 * can sit in Vercel's edge cache. A hundred people opening the board in the same
 * ten seconds cost one pair of Redis commands rather than a hundred — which is
 * what keeps a half-million-command month out of reach.
 *
 * It reads with the read-only token. An endpoint that cannot write is one fewer
 * thing to get wrong.
 *
 * `?mode=survive` asks for the Test board instead. The two are separate ladders
 * over separate keys — a chase and a five-over slog are not comparable, and one
 * sorted set holding both would rank them against each other — so the mode
 * picks which pair of keys is read and which ladder shapes the answer. Anything
 * else, including nothing, is the innings this game opened with.
 *
 * `?mode=marathon` answers with both of the Test Marathon's ladders at once,
 * `{ team, solo }`: one sheet shows both behind a toggle, and two requests for
 * one tab would be two edge-cache misses for one look.
 *
 * `?mode=super10` asks for Super10's: the best team totals, shaped as the
 * Blast's answer is, with its Batters board beside them under `solo`, one
 * request for the two the way the Marathon's are.
 *
 * `?player=<id>` asks a different question: where that one player stands on
 * the whole board — their place however far below the fifty, out of how many,
 * and their row — for the cover and the board to say "you are seventy-third"
 * to somebody who has not just batted. It is about who is asking, so it is
 * never cached anywhere, and the fifty above stay the same for everybody.
 *
 * `?week=1` asks for the Weekly Slogger Leaderboard instead (`week-store.ts`):
 * this week's top fifty, or `&ago=1` or `2` weeks back, with the results of
 * that week and the one before it. A closed week with no result yet is settled
 * here, on the first read after it closes, with the token that can write; every
 * other read of it is the read-only one. `&player=<id>` is that player's own
 * week, uncached.
 */
export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (cors(req, res)) return;
  if (req.method !== 'GET') return failed(res, 405, 'Use GET.');
  try {
    if (req.query?.week !== undefined) return await weekly(req, res);
    const mode = modeAsked(req.query?.mode);
    const read = redisFromEnv(true);
    const player = req.query?.player;
    if (player !== undefined) {
      if (!isPlayerId(player)) return failed(res, 400, 'That is not a player.');
      const standing = mode === 'marathon'
        ? await readMarathonStanding({
          team: upstashStore(read, MARATHON_TEAM_LADDER.scope), solo: upstashStore(read, MARATHON_SOLO_LADDER.scope),
        }, player)
        : mode === 'survive'
          ? await readStanding(upstashStore(read, SURVIVE_LADDER.scope), SURVIVE_LADDER, player)
          : mode === 'super10'
          ? await readSuper10Standing({
            team: upstashStore(read, SUPER10_LADDER.scope), solo: upstashStore(read, SUPER10_SOLO_LADDER.scope),
          }, player)
          : await readStanding(upstashStore(read, CLASSIC_LADDER.scope), CLASSIC_LADDER, player);
      res.setHeader('Cache-Control', 'private, no-store');
      return res.status(200).json(standing);
    }
    const board = mode === 'marathon'
      ? await readMarathon({
        team: upstashStore(read, MARATHON_TEAM_LADDER.scope), solo: upstashStore(read, MARATHON_SOLO_LADDER.scope),
      })
      : mode === 'survive'
        ? await readBoard(upstashStore(read, SURVIVE_LADDER.scope), SURVIVE_LADDER)
        : mode === 'super10'
        ? await readSuper10Boards({
          team: upstashStore(read, SUPER10_LADDER.scope), solo: upstashStore(read, SUPER10_SOLO_LADDER.scope),
        })
        : await readBoard(upstashStore(read, CLASSIC_LADDER.scope), CLASSIC_LADDER);
    // Ten seconds of edge cache, then a minute where a stale board is served
    // while a fresh one is fetched behind it. A leaderboard ten seconds old is
    // not wrong; a leaderboard that makes the player wait is.
    res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=59');
    res.status(200).json(board);
  } catch (error) {
    // A board with no database behind it was never set up; a board that is down
    // was. Saying which one saves reading the logs to find out.
    if (error instanceof NoDatabase) return failed(res, 503, 'The board is not set up yet.', error);
    // The board being down must never be the player's problem, so this says so
    // plainly and the game carries on without it.
    failed(res, 503, 'The board could not be reached.', error);
  }
}

/** The Weekly Slogger Leaderboard's reads. */
async function weekly(req: ApiRequest, res: ApiResponse) {
  const now = Date.now();
  const read = upstashWeek(redisFromEnv(true));
  const player = req.query?.player;
  if (player !== undefined) {
    if (!isPlayerId(player)) return failed(res, 400, 'That is not a player.');
    res.setHeader('Cache-Control', 'private, no-store');
    return res.status(200).json(await readWeekStanding(read, weekOf(now), player, now));
  }
  const answer = await readWeek(read, () => upstashWeek(redisFromEnv()), Number(req.query?.ago ?? 0), now, leftOutOf(process.env.WEEK_LEFT_OUT));
  res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=59');
  res.status(200).json(answer);
}
