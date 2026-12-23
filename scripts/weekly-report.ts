import { Redis } from '@upstash/redis';
import { BLAST_CAREER, MARATHON_CAREER, SUPER10_CAREER } from '../src/game/career';
import { DAY_MS, WEEK_MODES, cleanMeta, cleanWeek, countedOf, crownCheck, dayOf, scoreOf, weekStart, type WeekMode } from '../src/game/week-race';
import { upstashCareer, upstashWeek } from '../src/server/upstash';
import { BALL_FLOOR_MS } from '../src/server/week-guard';
import { WEEKS_KEPT_BACK, weekAgo } from '../src/server/week-store';

/**
 * A week of the Weekly Slogger looked over by a person: the top of the board,
 * each innings that counts with how long it took and what that player usually
 * makes, and how many innings the week turned away. Read-only: it never
 * writes, and it asks for the read-only token first.
 *
 *   npx vite-node scripts/weekly-report.ts                                 this week, the top ten
 *   VERCEL_ENV=production npx vite-node scripts/weekly-report.ts --ago 1   last week
 *   … --top 25                                                             further down
 *
 * Two marks point at an innings worth a look, and neither is proof: QUICK, near
 * the least time the week believes (`BALL_FLOOR_MS`, a real one is about twice
 * it), and BIG, twice what the player makes on average or more. Taking somebody
 * off a week is `scripts/weekly-void.ts`.
 *
 * It needs `KV_REST_API_URL` and either `KV_REST_API_READ_ONLY_TOKEN` (better)
 * or `KV_REST_API_TOKEN`, pasted into your own terminal and nowhere else. Which
 * keys it reads is `VERCEL_ENV`'s choice: unset reads the development keys,
 * which are harmless and usually empty.
 */

const flag = (name: string, otherwise: number) => { const at = process.argv.indexOf(name); return at > 0 ? Number(process.argv[at + 1]) || 0 : otherwise; };
const AGO = Math.max(0, Math.min(WEEKS_KEPT_BACK, flag('--ago', 0)));
const TOP = Math.max(1, Math.min(100, flag('--top', 10)));
const SCOPE = process.env.VERCEL_ENV === 'production' ? '' : `${process.env.VERCEL_ENV ?? 'development'}:`;
const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_READ_ONLY_TOKEN ?? process.env.KV_REST_API_TOKEN;
if (!url || !token) {
  console.error('KV_REST_API_URL and KV_REST_API_READ_ONLY_TOKEN (or KV_REST_API_TOKEN) must be set in this terminal.');
  process.exit(1);
}
const redis = new Redis({ url, token });
const store = upstashWeek(redis);
const careers = {
  classic: upstashCareer<{ innings: number; runs: number; highest: number }>(redis, BLAST_CAREER.scope),
  marathon: upstashCareer<{ innings: number; runs: number; highest: number }>(redis, MARATHON_CAREER.scope),
  super10: upstashCareer<{ innings: number; runs: number; highest: number }>(redis, SUPER10_CAREER.scope),
};
const NAMES: Record<WeekMode, string> = { classic: 'Blast', marathon: 'Marathon', super10: 'Super10' };
const now = Date.now();
const week = weekAgo(now, AGO);

console.log(`Reading ${SCOPE ? `the ${SCOPE.slice(0, -1)} keys` : 'PRODUCTION'} — read-only. The week of ${week}.\n`);

const [ranked, of, result] = await Promise.all([store.slice(week, 0, TOP), store.count(week), store.result(week)]);
const ids = ranked.map(r => r.id);
const [records, metas, ...held] = await Promise.all([
  store.many(week, ids), store.metas(ids), ...WEEK_MODES.map(mode => (ids.length ? careers[mode].many(ids) : Promise.resolve([]))),
]);
if (result) console.log(result.winner ? `Slogger of the Week: ${result.name}, ${result.points} points.\n` : `No crown (${result.reason}).\n`);
console.log(`${of} on the board.`);
ranked.forEach((_, i) => {
  const record = cleanWeek(records[i], week), s = scoreOf(record);
  const crown = crownCheck(record, metas[i] == null ? null : cleanMeta(metas[i], now));
  console.log(`\n#${i + 1}  ${record.name}  ${s.points} pts, ${s.days} ${s.days === 1 ? 'day' : 'days'}, ${record.finished} finished${crown.can ? '' : '  (cannot be crowned yet)'}`);
  for (const k of countedOf(record)) {
    const career = held[WEEK_MODES.indexOf(k.mode)][i]?.career;
    const average = career?.innings ? Math.round(career.runs / career.innings) : null;
    const perBall = k.took && k.balls ? k.took / k.balls : null;
    const marks = [
      perBall !== null && perBall < BALL_FLOOR_MS[k.mode] * 1.4 ? 'QUICK' : '',
      average !== null && career!.innings > 3 && k.total >= average * 2 ? 'BIG' : '',
    ].filter(Boolean).join(' ');
    const took = k.took ? `${Math.floor(k.took / 60_000)}m${String(Math.floor(k.took / 1000) % 60).padStart(2, '0')}s for ${k.balls} balls` : 'time not kept';
    console.log(`    ${k.day}  ${NAMES[k.mode].padEnd(8)} ${String(k.total).padStart(4)} = ${String(k.points).padStart(3)}   ${took.padEnd(24)} usually ${average ?? '?'}, best ${career?.highest ?? '?'}   ${marks}`);
  }
});

const tally = await redis.hgetall<Record<string, number>>(`${SCOPE}tally`) ?? {};
console.log('\nInnings that week turned away, by day (India\'s time)');
console.log('  day          start not seen   too quick');
for (let i = 0; i < 7 && weekStart(week) + i * DAY_MS <= now; i++) {
  const day = dayOf(weekStart(week) + i * DAY_MS);
  console.log(`  ${day}   ${String(Number(tally[`${day}:week-unseen`]) || 0).padStart(14)}   ${String(Number(tally[`${day}:week-quick`]) || 0).padStart(9)}`);
}
