import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import playgamaBridge from '@playgama/bridge/vite';
import { memoryChallenges, memoryStore } from './src/server/memory-store';
import type { SurviveInnings } from './src/game/survive-board';
import {
  CLASSIC_LADDER, SURVIVE_LADDER, claimOnly, cleanName, isPlayerId, nameRefused, readBoard, readMarathon,
  readMarathonStanding, readStanding, readSuper10Boards, readSuper10Standing, refused, submitMarathon,
  submitScore, submitSuper10, type SubmitRefusal,
} from './src/server/board-store';
import { readMarathonFigures, type SoloInnings, type TeamInnings } from './src/game/marathon-board';
import { FEEDBACK_KEPT, feedbackCsv, refusedFeedback, takeFeedback } from './src/server/feedback-store';
import { memoryFeedback } from './src/server/memory-feedback';
import { challengeRefused } from './src/server/challenge-store';
import { matchRefused, memoryKnockouts } from './src/server/knockout-store';
import { KNOCKOUT_CACHE, knockoutRequest } from './src/server/knockout-endpoint';
import { memoryLedger } from './src/server/knockout-ledger';
import { cacheable, challengeRequest } from './src/server/challenge-endpoint';
import {
  CAREER_BOARD_SIZE, countInnings, nameCareer, readCareer, readCareerBoards, refusedCareer,
} from './src/server/career-store';
import { memoryCareer } from './src/server/memory-career';
import { memoryDressing, readSaved, saveDressing } from './src/server/dressing-save';
import { memoryRecap, recordInnings, recordUnlocks } from './src/server/recap-store';
import { cameraOf, inningsLookOf } from './src/game/recap';
import { memoryRecovery } from './src/server/memory-recovery';
import { foldName } from './src/server/board-store';
import {
  carryKey, describeFrom, findPlayers, firstKey, keyOnClaim, listOnClaim, newKey, passwordSet, questionFor, recoverByAnswer, refusedRecovery, restore,
  restoreWithPassword, setPassword,
} from './src/server/recovery-store';
import {
  BLAST_CAREER, MARATHON_CAREER, SUPER10_CAREER, SURVIVE_CAREER, readBlastTally, readMarathonTally, readSuper10Tally,
  readSurviveTally, type BlastCareer, type MarathonCareer, type Super10Career, type SurviveCareer,
} from './src/game/career';
import { readSuper10, type Super10Innings } from './src/game/super10-board';
import { forgetHeader, ticketFrom, ticketHeader } from './src/server/return-ticket';
import { modeAsked } from './src/server/mode';
import { memoryPlayers, rememberHandle } from './src/server/player-store';
import { afterPost, profileRefused, profileRequest, type ProfileStores } from './src/server/profile-endpoint';
import { soloOf, teamOf } from './src/game/marathon-board';
import { checkIn, memoryLive, readLive } from './src/server/live-store';

/**
 * The board's endpoints, served by the dev server.
 *
 * `npm run dev` gives you the whole game — the board, claiming a place, a name
 * being refused because somebody already has it — with no Vercel CLI, no
 * credentials and no database. That matters because the alternative is that the
 * only way to see the feature working is to deploy it.
 *
 * The rules are the real ones: this mounts the same `readBoard` and
 * `submitScore` that `api/` does, so the only thing standing in is where the
 * rows are kept. The board starts empty and is forgotten when the server stops,
 * which is what you want while working on it.
 */
function boardEndpoints(): Plugin {
  // One store per board, the same way the deployed keys are scoped. Sharing one
  // here would let a dev session rank a chase against a five-over slog and look
  // fine, which is exactly the bug the scoping exists to stop.
  //
  // The names are the exception, and shared for the same reason they are shared
  // in Redis: a name belongs to a person rather than to an innings, so a player
  // carries theirs from one board to the other and nobody else can bat under it.
  const names = new Map<string, string>();
  const boards = { '': memoryStore(names), 'survive:': memoryStore<SurviveInnings>(names), 'super10:': memoryStore<Super10Innings>(names) };
  // The Marathon's two, sharing the names as every board does.
  const marathon = { team: memoryStore<TeamInnings>(names), solo: memoryStore<SoloInnings>(names) };
  // Super10's two: the team total, and the best of the five.
  const super10 = { team: boards['super10:'], solo: memoryStore<SoloInnings>(names) };
  // The questionnaire, backed the same way and for the same reason: the form can
  // be opened, filled in, sent and read back as a spreadsheet with no
  // credentials and no database. It is forgotten when the server stops, which is
  // what you want while working on the questions.
  const feedback = memoryFeedback();
  const excited = new Set<string>();
  // The careers, backed the same way, sharing the same name registry — so a
  // name claimed on an innings board is the name a career is ranked under, the
  // way the deployed keys arrange it.
  const careers = {
    classic: memoryCareer<BlastCareer>(names),
    survive: memoryCareer<SurviveCareer>(names),
    marathon: memoryCareer<MarathonCareer>(names),
    super10: memoryCareer<Super10Career>(names),
  };
  // The career keys, sharing that same registry for the same reason: restoring
  // asks who holds a name, and claiming is what wrote it. Two maps here would
  // pass a test the deployed store fails, which is worse than no fake at all.
  const recovery = memoryRecovery(names);
  // Challenges are forgotten with the server too, and they expire on their own
  // while it runs, so a code left over from an hour of poking about stops
  // working the same way it would in production.
  const challenges = memoryChallenges(names, handle => profiles.players.idOf(handle));
  // Super Knockout's matches with friends, over memory, finding players by handle as the profiles do.
  const knockouts = memoryKnockouts(handle => profiles.players.idOf(handle));
  // Its careers and ladders, checked against the same name registry.
  const ledger = memoryLedger(folded => names.get(folded) ?? null);
  const dressing = memoryDressing();
  const recap = memoryRecap();
  // Who is around, checked against the same name registry.
  const live = memoryLive(folded => names.get(folded) ?? null);
  // The profiles, over the same boards and careers the endpoints above write.
  const profiles: ProfileStores = {
    players: memoryPlayers(),
    boards: { classic: boards[''], survive: boards['survive:'], team: marathon.team, solo: marathon.solo, super10: super10.team, super10solo: super10.solo },
    careers,
  };
  return {
    name: 'hitman-board-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        const known = ['/api/board', '/api/score', '/api/feedback', '/api/career', '/api/innings',
          '/api/restore', '/api/challenge', '/api/name', '/api/dressing', '/api/recap', '/api/me', '/api/profile', '/api/live'];
        if (!known.includes(path)) return next();
        // A refusal as the deployed endpoints write one, carrying the name
        // that is held when it is not the one typed.
        const turnedDown = (outcome: SubmitRefusal) => send(outcome.status, outcome.held
          ? { error: outcome.reason, retry: false, status: outcome.status, held: outcome.held }
          : { error: outcome.reason });
        const send = (status: number, body: unknown, cache = 'no-store') => {
          res.statusCode = status;
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', cache);
          res.end(JSON.stringify(body));
        };
        try {
          if (req.method === 'OPTIONS') { res.statusCode = 204; return res.end(); }
          if (path === '/api/me') {
            // The return ticket, written the way `api/me.ts` writes it. Not
            // `Secure`: the dev server is plain http, and a browser keeps no
            // secure cookie from one.
            if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
            const forget = new URLSearchParams((req.url ?? '').split('?')[1] ?? '').has('forget');
            const ticket = forget ? null : ticketFrom(JSON.parse(await read(req)));
            if (!forget && !ticket) return send(400, { error: 'That is not a player.' });
            res.setHeader('Set-Cookie', ticket ? ticketHeader(ticket, false) : forgetHeader(false));
            return send(200, { ok: true });
          }
          if (path === '/api/challenge' && !new URLSearchParams((req.url ?? '').split('?')[1] ?? '').has('knockout')) {
            const request = {
              method: req.method,
              query: Object.fromEntries(new URLSearchParams((req.url ?? '').split('?')[1] ?? '')),
              body: req.method === 'POST' ? await read(req) : undefined,
              // One address in development: whatever the dev server sees.
              address: 'dev',
            };
            const outcome = await challengeRequest(challenges, request);
            if (challengeRefused(outcome)) return send(outcome.status, { error: outcome.reason, status: outcome.status, retry: outcome.status >= 500 });
            // The same header the deployed endpoint sends on a read, so a check
            // behaves here the way it will behind the edge cache.
            return send(200, outcome, cacheable(request) ? 'public, s-maxage=2, stale-while-revalidate=4' : 'no-store');
          }
          if (path === '/api/challenge' && new URLSearchParams((req.url ?? '').split('?')[1] ?? '').has('knockout')) {
            // What `api/challenge.ts` does for `?knockout=1`, over memory: the same router.
            const request = {
              method: req.method,
              query: Object.fromEntries(new URLSearchParams((req.url ?? '').split('?')[1] ?? '')),
              body: req.method === 'POST' ? await read(req) : undefined,
              address: 'dev',
            };
            const outcome = await knockoutRequest(knockouts, request, ledger);
            if (matchRefused(outcome)) return send(outcome.status, { error: outcome.reason, status: outcome.status, retry: outcome.status >= 500 });
            return send(200, outcome, KNOCKOUT_CACHE);
          }
          if (path === '/api/profile') {
            // What `api/profile.ts` does, over memory: the same router.
            const request = {
              method: req.method,
              query: Object.fromEntries(new URLSearchParams((req.url ?? '').split('?')[1] ?? '')),
              body: req.method === 'POST' ? await read(req) : undefined,
              address: 'dev',
            };
            const outcome = await profileRequest(profiles, request);
            if (profileRefused(outcome)) return send(outcome.status, { error: outcome.reason, status: outcome.status, retry: outcome.status >= 500 });
            return send(200, outcome.body, outcome.cache);
          }
          if (path === '/api/live') {
            // What `api/live.ts` does, over memory.
            if (req.method === 'GET') return send(200, await readLive(live), 'public, s-maxage=30, stale-while-revalidate=30');
            if (req.method !== 'POST') return send(405, { error: 'Use GET or POST.' });
            const body = JSON.parse(await read(req)) as Record<string, unknown>;
            const outcome = await checkIn(live, { playerId: body.playerId, name: body.name, avatar: body.avatar, state: body.state, mode: body.mode });
            return outcome.ok ? send(200, { ok: true }) : send(outcome.status, { error: outcome.reason });
          }
          if (path === '/api/recap') {
            // The dev server's alone, for the checks: what the year recap holds
            // for a player and for everybody. Nothing deployed answers this.
            const asked = new URLSearchParams((req.url ?? '').split('?')[1] ?? '');
            const year = Number(asked.get('year')) || new Date().getUTCFullYear();
            return send(200, { player: await recap.read(year, asked.get('player') ?? ''), totals: recap.totals(year) });
          }
          if (path === '/api/dressing') {
            // What `api/dressing.ts` does, over memory.
            if (req.method === 'GET') {
              const player = new URLSearchParams((req.url ?? '').split('?')[1] ?? '').get('player');
              return send(200, { dressing: await readSaved(dressing, player) });
            }
            if (req.method !== 'POST') return send(405, { error: 'Use GET or POST.' });
            const body = JSON.parse(await read(req)) as Record<string, unknown>;
            const outcome = await saveDressing(dressing, { playerId: body.playerId, dressing: body.dressing, address: 'dev' });
            if (!outcome.ok) return send(outcome.status, { error: outcome.reason });
            await recordUnlocks(recap, { playerId: String(body.playerId), keys: outcome.won, at: Date.now() });
            return send(200, { dressing: outcome.saved });
          }
          if (path === '/api/feedback') {
            // No key on the read here. The deployed endpoint holds one because
            // it is answering the internet; this one is answering whoever is
            // running the dev server, and they wrote the answers.
            if (req.method === 'GET') {
              const entries = await feedback.read(FEEDBACK_KEPT);
              res.statusCode = 200;
              res.setHeader('Content-Type', 'text/csv; charset=utf-8');
              res.setHeader('Cache-Control', 'no-store');
              return res.end(feedbackCsv(entries));
            }
            if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
            const form = JSON.parse(await read(req)) as Record<string, unknown>;
            // I'M EXCITED on Super10's page: each player once, as `countExcited` keeps them.
            if (form.excited === 'super10') {
              if (typeof form.playerId === 'string' && form.playerId) excited.add(form.playerId);
              return send(200, { ok: true, excited: excited.size });
            }
            const outcome = await takeFeedback(feedback, {
              playerId: form.playerId, answers: form.answers,
              suggestion: form.suggestion, context: form.context, rating: form.rating, address: 'dev',
            });
            return refusedFeedback(outcome)
              ? send(outcome.status, { error: outcome.reason })
              : send(200, { ok: true });
          }
          const query = new URLSearchParams((req.url ?? '').split('?')[1] ?? '');
          const mode = modeAsked(query.get('mode'));
          const survive = mode === 'survive';
          if (path === '/api/career') {
            if (req.method !== 'GET') return send(405, { error: 'Use GET.' });
            const player = query.get('player') ?? '';
            if (player) {
              return send(200, survive
                ? await readCareer(careers.survive, SURVIVE_CAREER, player)
                : mode === 'marathon'
                ? await readCareer(careers.marathon, MARATHON_CAREER, player)
                : mode === 'super10'
                ? await readCareer(careers.super10, SUPER10_CAREER, player)
                : await readCareer(careers.classic, BLAST_CAREER, player));
            }
            const boards = survive
              ? await readCareerBoards(careers.survive, SURVIVE_CAREER)
              : mode === 'marathon'
              ? await readCareerBoards(careers.marathon, MARATHON_CAREER)
              : mode === 'super10'
              ? await readCareerBoards(careers.super10, SUPER10_CAREER)
              : await readCareerBoards(careers.classic, BLAST_CAREER);
            // The same header the deployed endpoint sends. There is no edge
            // cache in front of a dev server, so it costs nothing here.
            return send(200, { ...boards, size: CAREER_BOARD_SIZE },
              'public, s-maxage=300, stale-while-revalidate=3600');
          }
          if (path === '/api/innings') {
            if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
            const sent = JSON.parse(await read(req)) as Record<string, unknown>;
            const counting = {
              playerId: String(sent.playerId ?? ''),
              name: String(sent.name ?? ''),
              avatar: Number(sent.avatar),
              nonce: String(sent.nonce ?? ''),
              address: 'dev',
            };
            const countingMode = modeAsked(sent.mode);
            const tally = countingMode === 'survive' ? readSurviveTally(sent.innings)
              : countingMode === 'marathon' ? readMarathonTally(sent.innings)
              : countingMode === 'super10' ? readSuper10Tally(sent.innings) : readBlastTally(sent.innings);
            const counted = countingMode === 'survive'
              ? await countInnings(careers.survive, SURVIVE_CAREER, { ...counting, tally: tally as ReturnType<typeof readSurviveTally> })
              : countingMode === 'marathon'
              ? await countInnings(careers.marathon, MARATHON_CAREER, { ...counting, tally: tally as ReturnType<typeof readMarathonTally> })
              : countingMode === 'super10'
              ? await countInnings(careers.super10, SUPER10_CAREER, { ...counting, tally: tally as ReturnType<typeof readSuper10Tally> })
              : await countInnings(careers.classic, BLAST_CAREER, { ...counting, tally: tally as ReturnType<typeof readBlastTally> });
            if (refusedCareer(counted)) return send(counted.status, { error: counted.reason });
            // What `api/innings.ts` does with a counted innings, over memory.
            if (counted.counted && tally) {
              await recordInnings(recap, { playerId: counting.playerId, mode: countingMode, tally, look: inningsLookOf(sent.look, countingMode), at: Date.now(), camera: cameraOf(sent.camera) });
            }
            if (counted.name) await rememberHandle(profiles.players, counting.playerId);
            return send(200, counted);
          }
          if (path === '/api/restore') {
            if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
            const asked = JSON.parse(await read(req)) as Record<string, unknown>;
            // Every branch `api/restore.ts` has, because this file is a second
            // implementation of the same routing and a branch missing here does
            // not fail — it falls through to the next one and answers something
            // plausible. `?first=1` arrived in production and silently became a
            // malformed-key complaint in development, which is a difference
            // between the two that nothing was watching for.
            if ((req.url ?? '').includes('first=')) {
              const made = await firstKey(recovery, { name: asked.name, playerId: asked.playerId });
              return refusedRecovery(made)
                ? send(made.status, { error: made.reason })
                : send(200, { key: made.key });
            }
            if ((req.url ?? '').includes('find=')) {
              const found = await findPlayers(recovery, { name: asked.name, address: 'dev' },
                describeFrom([careers.classic, careers.survive, careers.marathon]));
              return refusedRecovery(found) ? send(found.status, { error: found.reason }) : send(200, { players: found.players });
            }
            if ((req.url ?? '').includes('password=')) {
              const set = await setPassword(recovery, { name: asked.name, playerId: asked.playerId, password: asked.password, question: asked.question, answer: asked.answer });
              return refusedRecovery(set) ? send(set.status, { error: set.reason }) : send(200, { ok: true, at: set.at, question: set.question });
            }
            if ((req.url ?? '').includes('status=')) {
              const known = await passwordSet(recovery, { name: asked.name, playerId: asked.playerId });
              return refusedRecovery(known) ? send(known.status, { error: known.reason }) : send(200, { password: known.password, question: known.question, at: known.at });
            }
            if ((req.url ?? '').includes('question=')) {
              const q = await questionFor(recovery, { name: asked.name, address: 'dev' });
              return refusedRecovery(q) ? send(q.status, { error: q.reason }) : send(200, { question: q.question });
            }
            if ((req.url ?? '').includes('recover=')) {
              const back = await recoverByAnswer(recovery, { name: asked.name, answer: asked.answer, password: asked.password, address: 'dev' });
              return refusedRecovery(back) ? send(back.status, { error: back.reason }) : send(200, { ok: true, playerId: back.playerId });
            }
            if (typeof asked.password === 'string') {
              const back = await restoreWithPassword(recovery, { name: asked.name, password: asked.password, address: 'dev' });
              return refusedRecovery(back) ? send(back.status, { error: back.reason }) : send(200, { playerId: back.playerId });
            }
            if ((req.url ?? '').includes('new=')) {
              const made = await newKey(recovery, { name: asked.name, playerId: asked.playerId });
              return refusedRecovery(made)
                ? send(made.status, { error: made.reason })
                : send(200, { key: made.key });
            }
            // One address in development, the same way the board's is 'dev' —
            // which means the rate limit is real here and shared by everybody
            // testing. That is the honest version: a limit nobody can reach in
            // development is a limit nobody has tried.
            const brought = await restore(recovery, { name: asked.name, key: asked.key, address: 'dev' });
            return refusedRecovery(brought)
              ? send(brought.status, { error: brought.reason })
              : send(200, { playerId: brought.playerId });
          }
          if (path === '/api/name') {
            // A name on its own, as `api/name.ts` claims one: the gate a board
            // claim passes, then the careers under it and the key, once.
            if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
            const asked = JSON.parse(await read(req)) as Record<string, unknown>;
            const who = {
              playerId: String(asked.playerId ?? ''), name: String(asked.name ?? ''), avatar: Number(asked.avatar), address: 'dev',
            };
            const claimed = await claimOnly(boards[''], who);
            if (nameRefused(claimed)) return turnedDown(claimed);
            const name = (claimed as { ok: true; name: string }).name;
            // The handle their rows go by, as `api/name.ts` keeps it: without it here a player who had only claimed a name
            // could not be invited to a match on the dev server.
            await rememberHandle(profiles.players, who.playerId);
            await Promise.all([
              ...[boards[''], boards['survive:'], marathon.team, marathon.solo, super10.team, super10.solo].map(board => board.rename(who.playerId, name)),
              nameCareer(careers.classic, BLAST_CAREER, who.playerId, name, who.avatar),
              nameCareer(careers.survive, SURVIVE_CAREER, who.playerId, name, who.avatar),
              nameCareer(careers.marathon, MARATHON_CAREER, who.playerId, name, who.avatar),
              nameCareer(careers.super10, SUPER10_CAREER, who.playerId, name, who.avatar),
            ]);
            await carryKey(recovery, { from: asked.previous, to: foldName(name), playerId: who.playerId });
            const key = await keyOnClaim(recovery, foldName(name));
            await listOnClaim(recovery, { name, playerId: who.playerId });
            await rememberHandle(profiles.players, who.playerId);
            return send(200, key ? { ok: true, name, key } : { ok: true, name });
          }
          if (path === '/api/board') {
            if (req.method !== 'GET') return send(405, { error: 'Use GET.' });
            // One player's place on the whole board, as the deployed endpoint answers it.
            const player = query.get('player');
            if (player !== null) {
              if (!isPlayerId(player)) return send(400, { error: 'That is not a player.' });
              if (mode === 'marathon') return send(200, await readMarathonStanding(marathon, player), 'private, no-store');
              if (mode === 'super10') return send(200, await readSuper10Standing(super10, player), 'private, no-store');
              return send(200, survive
                ? await readStanding(boards['survive:'], SURVIVE_LADDER, player)
                : await readStanding(boards[''], CLASSIC_LADDER, player), 'private, no-store');
            }
            if (mode === 'marathon') return send(200, await readMarathon(marathon), 'public, s-maxage=10, stale-while-revalidate=59');
            if (mode === 'super10') return send(200, await readSuper10Boards(super10), 'public, s-maxage=10, stale-while-revalidate=59');
            if (survive) {
              return send(200, await readBoard(boards['survive:'], SURVIVE_LADDER),
                'public, s-maxage=10, stale-while-revalidate=59');
            }
            // The same header the deployed endpoint sends. There is no edge
            // cache in front of a dev server, so it costs nothing here — and it
            // means `npm run check:board` asks the same question of both.
            return send(200, await readBoard(boards[''], CLASSIC_LADDER), 'public, s-maxage=10, stale-while-revalidate=59');
          }
          if (req.method !== 'POST') return send(405, { error: 'Use POST.' });
          const body = JSON.parse(await read(req)) as Record<string, unknown>;
          const who = {
            playerId: String(body.playerId ?? ''),
            name: String(body.name ?? ''),
            avatar: Number(body.avatar),
            // One address in development: whatever the dev server sees.
            address: 'dev',
          };
          const submitted = modeAsked(body.mode);
          if (submitted === 'marathon') {
            // Both Marathon rows from one innings, and the career it has been
            // building onto the boards under the name, as the deployed one does.
            const sides = readMarathonFigures(body.innings);
            const taken = await submitMarathon(marathon, { ...who, innings: sides });
            if (refused(taken)) return turnedDown(taken);
            const marathonExtras = await afterPost(profiles, {
              playerId: who.playerId, name: who.name, avatar: who.avatar, mode: 'marathon', runs: teamOf(sides).runs, outcome: taken, chase: body.chase,
              chaseLadder: body.chaseLadder, soloRuns: soloOf(sides).runs,
            });
            await nameCareer(careers.marathon, MARATHON_CAREER, who.playerId, cleanName(who.name), who.avatar);
            await carryKey(recovery, { from: body.previous, to: foldName(cleanName(who.name)), playerId: who.playerId });
            const key = await keyOnClaim(recovery, foldName(cleanName(who.name)));
            await listOnClaim(recovery, { name: who.name, playerId: who.playerId });
            return send(200, key ? { ...taken, ...marathonExtras, key } : { ...taken, ...marathonExtras });
          }
          if (submitted === 'super10') {
            // Super10's board and career, the way the deployed endpoint takes them.
            const ten = readSuper10(body.innings);
            const taken = await submitSuper10(super10, { ...who, innings: ten });
            if (refused(taken)) return turnedDown(taken);
            const tenExtras = await afterPost(profiles, {
              playerId: who.playerId, name: who.name, avatar: who.avatar, mode: 'super10', runs: ten.runs, outcome: taken, chase: body.chase,
            });
            await nameCareer(careers.super10, SUPER10_CAREER, who.playerId, cleanName(who.name), who.avatar);
            await carryKey(recovery, { from: body.previous, to: foldName(cleanName(who.name)), playerId: who.playerId });
            const tenKey = await keyOnClaim(recovery, foldName(cleanName(who.name)));
            await listOnClaim(recovery, { name: who.name, playerId: who.playerId });
            return send(200, tenKey ? { ...taken, ...tenExtras, key: tenKey } : { ...taken, ...tenExtras });
          }
          const asked = submitted === 'survive';
          const played = asked ? surviveFigures(body.innings) : figures(body.innings);
          const outcome = asked
            ? await submitScore(boards['survive:'], SURVIVE_LADDER, { ...who, innings: surviveFigures(body.innings) })
            : await submitScore(boards[''], CLASSIC_LADDER, { ...who, innings: figures(body.innings) });
          if (refused(outcome)) return turnedDown(outcome);
          const extras = await afterPost(profiles, {
            playerId: who.playerId, name: who.name, avatar: who.avatar, mode: submitted, runs: played.runs, outcome, chase: body.chase,
            surviveInnings: asked ? played as SurviveInnings : undefined,
          });
          // The same stamp the deployed endpoint makes: a name just claimed
          // puts the career already counted under it onto the career boards,
          // rather than waiting for an innings the player has not played yet.
          await (asked
            ? nameCareer(careers.survive, SURVIVE_CAREER, who.playerId, cleanName(who.name), who.avatar)
            : nameCareer(careers.classic, BLAST_CAREER, who.playerId, cleanName(who.name), who.avatar));
          // And the key, minted the first time this name is claimed and handed
          // over once, exactly as the deployed endpoint does it.
          await carryKey(recovery, { from: body.previous, to: foldName(cleanName(who.name)), playerId: who.playerId });
          const key = await keyOnClaim(recovery, foldName(cleanName(who.name)));
          await listOnClaim(recovery, { name: who.name, playerId: who.playerId });
          return send(200, key ? { ...outcome, ...extras, key } : { ...outcome, ...extras });
        } catch (error) {
          send(400, { error: error instanceof Error ? error.message : 'Bad request.' });
        }
      });
    },
  };
}

/**
 * One of the challenge calls, picked apart from the request the same way
 * `api/challenge.ts` picks it apart — the rules underneath are the identical
 * import, so only where the challenges are kept stands in.
 */
function read(req: { on(event: string, fn: (chunk?: unknown) => void): void }): Promise<string> {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => { body += chunk; });
    req.on('end', () => resolve(body || '{}'));
    req.on('error', reject);
  });
}

function figures(raw: unknown) {
  const from = (raw ?? {}) as Record<string, unknown>;
  const read = (key: string) => Number(from[key]);
  return {
    runs: read('runs'), sixes: read('sixes'), fours: read('fours'),
    wickets: read('wickets'), dots: read('dots'), balls: read('balls'),
  };
}

/** The Test match's five, the same way. */
function surviveFigures(raw: unknown): SurviveInnings {
  const from = (raw ?? {}) as Record<string, unknown>;
  const read = (key: string) => Number(from[key]);
  return {
    runs: read('runs'), balls: read('balls'), wickets: read('wickets'),
    blows: read('blows'), health: read('health'),
  };
}

/**
 * Super10's Pages build counts nothing (`VITE_SUPER10_ONLY`): GoatCounter's
 * script counts a page view by itself as it loads, so it is left off the page.
 */
function noCounter(): Plugin {
  return {
    name: 'hitman-no-counter',
    transformIndexHtml: html => process.env.VITE_SUPER10_ONLY || process.env.VITE_PORTAL ? html.replace(/<script data-goatcounter[^>]*><\/script>\s*/, '') : html,
  };
}

/**
 * The web-portal build's page (`VITE_PORTAL`, `src/game/portal.ts`): its own
 * name, and nothing that points at hitmancricket.in. Portals forbid links or
 * promotion to a game's own site, so the address, the canonical link, the
 * social cards, the structured data and the desktop note's QR code go. The
 * desktop note keeps its keys, so the 16:9 window round the phone column still
 * says how to bat.
 */
function portalPage(): Plugin {
  const title = 'Super Slogger Cricket';
  return {
    name: 'hitman-portal-page',
    transformIndexHtml: html => {
      if (!process.env.VITE_PORTAL) return html;
      return html
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
        .replace(/\s*<link rel="canonical"[^>]*>/g, '')
        .replace(/\s*<meta (?:property|name)="(?:og|twitter):[^"]*"[^>]*>/g, '')
        .replace(/\s*<meta name="description"[^>]*>/g, '')
        .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
        .replace(/\s*<link rel="manifest"[^>]*>/g, '')
        .replace(/\s*<link rel="apple-touch-icon"[^>]*>/g, '')
        .replace(/\s*<link rel="icon"[^>]*>/g, '')
        .replace(/\s*<meta name="apple-mobile-web-app-[^>]*>/g, '')
        .replace(/\s*<!--[\s\S]*?-->/g, '')
        .replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${title}</h1>`)
        .replace(/<h2>Made for your phone<\/h2>/, '<h2>How to bat</h2>')
        .replace(/\s*<p>[^<]*Scan to bat on your phone\.<\/p>/, '')
        .replace(/\s*<div class="desk-qr">[\s\S]*?<\/div>/, '')
        .replace(/<p>Or bat here on the keyboard:<\/p>/, '<p>Swipe on a phone, or play every shot on the keyboard:</p>');
    },
  };
}

/**
 * The portal page's loading screen (Figma "For game portals", v13.4 · Loading,
 * B1 and B2): the cover itself, arriving. Its picture, tiny and inlined, is up
 * blurred in the first frame, the logo sharp over it, and where PLAY will be a
 * bar the key's size filling as each part lands (`window.__boot`, called from
 * `main.ts`); under it a tip on how to hit, swipes on a phone and keys on a
 * keyboard. When the cover is drawn the bar says READY and the screen fades,
 * the real cover sharp underneath with PLAY where the bar was.
 *
 * Before it the screen stood empty two to four seconds on 4G and fifteen or
 * more on a slow network, time a portal counts as play and the moment most
 * phones left (CrazyGames' gameplay conversion, December 2026: desktop 74%,
 * mobile 52%). The logo and the display face are the files the cover loads,
 * asked for the same way (CORS), so nothing is fetched twice.
 */
function portalBoot(): Plugin {
  const poster = `data:image/webp;base64,${readFileSync(resolvePath('src/assets/portal/boot-poster.webp')).toString('base64')}`;
  return {
    name: 'hitman-portal-boot',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!process.env.VITE_PORTAL) return html;
        const built = (source: string) => {
          for (const file of Object.values(ctx.bundle ?? {})) {
            if (file.type === 'asset' && (file.originalFileNames ?? []).some(name => name.replace(/\\/g, '/').endsWith(source))) return `./${file.fileName}`;
          }
          return `/${source}`;
        };
        const logo = built('src/assets/portal/title.webp'), face = built('src/assets/jaro-latin.woff2');
        const head = `<link rel="preload" as="image" href="${logo}" crossorigin="anonymous">\n    <link rel="preload" as="font" type="font/woff2" href="${face}" crossorigin="anonymous">\n  </head>`;
        return html.replace('</head>', head).replace('<div id="app"></div>', `<div id="app"></div>\n    ${bootMarkup(poster, logo, face)}`);
      },
    },
  };
}

function bootMarkup(poster: string, logo: string, face: string): string {
  return `<div id="boot" role="status" aria-live="polite" aria-label="Loading">
      <style>
        @font-face{font-family:'Jaro';src:url('${face}') format('woff2');font-display:swap}
        #boot{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:#0b0c0e;color:#fff;font-family:Outfit,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
          --u:clamp(.82px,calc(100vw / 402),1.2px);transition:opacity .4s ease}
        #boot.is-gone{opacity:0;pointer-events:none}
        /* Nothing of the game shows before the portal's Bridge is up (Playgama's startup order): main.ts adds is-up. */
        #boot:not(.is-up){visibility:hidden}
        #boot *{box-sizing:border-box}
        #boot .bt-art{position:absolute;inset:0;background:url('${poster}') 50% 30%/cover no-repeat;filter:blur(16px) saturate(1.1);transform:scale(1.12)}
        #boot .bt-dim{position:absolute;inset:0;background:linear-gradient(180deg,#05070a99 0%,#05070a40 20%,#0b0c0e33 52%,#0b0c0ee0 74%,#0b0c0e 100%)}
        #boot .bt-col{position:absolute;inset:0}
        /* Where the cover puts each of these (.cover-intro, .cover-title-wrap, .cover-actions in styles.css), so nothing moves at the hand-over. */
        #boot .bt-logo{position:absolute;left:50%;top:calc(var(--u) * 14 + 44px + min(calc(var(--u) * 20),2vh));width:min(calc(var(--u) * 300),34vh);aspect-ratio:1400/726;
          height:auto;transform:translateX(-50%)}
        #boot .bt-tag{display:none}
        #boot .bt-bar,#boot .bt-tip{position:absolute;left:calc(var(--u) * 20);right:calc(var(--u) * 20);height:calc(var(--u) * 56);border-radius:calc(var(--u) * 16)}
        #boot .bt-bar{bottom:calc(var(--u) * 102);overflow:hidden;background:#0b1119b8;box-shadow:inset 0 0 0 1.5px #ffffff29;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
        #boot .bt-fill{position:absolute;left:0;top:0;bottom:0;width:6%;border-radius:inherit;background:linear-gradient(90deg,#ff9a4a,#ed7044);
          box-shadow:0 0 calc(var(--u) * 16) #ed7044b3;transition:width .5s cubic-bezier(.2,.8,.2,1)}
        #boot .bt-fill::after{content:'';position:absolute;left:calc(var(--u) * 4);right:calc(var(--u) * 4);top:calc(var(--u) * 4);height:calc(var(--u) * 20);border-radius:calc(var(--u) * 12);
          background:linear-gradient(180deg,#ffffff59,#fff0)}
        #boot .bt-label{position:absolute;inset:0;display:grid;place-items:center;font:400 calc(var(--u) * 20)/1 Jaro,system-ui,sans-serif;letter-spacing:.1em;
          text-shadow:0 calc(var(--u) * 2) calc(var(--u) * 4) #00000073;white-space:pre}
        #boot .bt-tip{bottom:calc(var(--u) * 34);display:flex;align-items:center;gap:calc(var(--u) * 12);padding:0 calc(var(--u) * 16) 0 calc(var(--u) * 12);
          background:#0b11198c;box-shadow:inset 0 0 0 1px #ffffff1a;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);transition:opacity .3s}
        #boot .bt-tip.is-out{opacity:0}
        #boot .bt-chip{flex:none;padding:calc(var(--u) * 4) calc(var(--u) * 8);border-radius:999px;background:#ed70442e;color:#ff9a5a;font:700 calc(var(--u) * 11)/1 Outfit,system-ui,sans-serif;letter-spacing:.16em}
        #boot .bt-how{flex:none;display:grid;place-items:center;min-width:calc(var(--u) * 30);height:calc(var(--u) * 30);padding:0 calc(var(--u) * 6);border-radius:calc(var(--u) * 8);background:#ed7044;
          font:900 calc(var(--u) * 14)/1 Outfit,system-ui,sans-serif}
        #boot .bt-how.is-key{background:#f2ede4;color:#0b0f14;box-shadow:0 calc(var(--u) * 3) 0 #9aa7b3}
        #boot .bt-how svg{width:calc(var(--u) * 18);height:calc(var(--u) * 18)}
        #boot .bt-line{font:500 calc(var(--u) * 13)/1.25 Outfit,system-ui,sans-serif;color:#ffffffe0}
        /* The first tip is in the page as it stands, the swipe on a touch screen and the key on a keyboard, before any script has run. */
        #boot .is-keys{display:none}
        @media (pointer:fine){#boot .is-keys{display:contents}#boot .is-touch{display:none}}
        /* Landscape, as the portal's L1 cover lays it out: the column standing in the middle, under the top row's 44. */
        @media (min-aspect-ratio:6/5){
          #boot{--u:clamp(.7px,calc(100vh / 540),1.9px)}
          #boot .bt-art{left:49%;background-position:50% 22%}
          #boot .bt-dim{background:linear-gradient(90deg,#0b0c0e 0%,#0b0c0e 46%,#0b0c0e00 62%),linear-gradient(180deg,#0b0c0e00 70%,#0b0c0e99)}
          #boot .bt-col{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding-left:calc(var(--u) * 64)}
          #boot .bt-col::before{content:'';flex:none;height:calc(var(--u) * 44)}
          /* The daily challenge's card under HOW TO PLAY (\`.cover-daily\`), and its gap: the column stands as the cover's does. */
          #boot .bt-col::after{content:'';flex:none;height:calc(var(--u) * 90)}
          #boot .bt-logo,#boot .bt-tag,#boot .bt-bar,#boot .bt-tip{position:relative;left:auto;right:auto;top:auto;bottom:auto;transform:none;flex:none}
          #boot .bt-logo{width:calc(var(--u) * 380)}
          #boot .bt-tag{display:block;margin:calc(var(--u) * 18) 0 0;font:500 calc(var(--u) * 16)/1.4 Outfit,system-ui,sans-serif;color:#ffffffc4}
          #boot .bt-bar{width:calc(var(--u) * 320);margin-top:calc(var(--u) * 26)}
          #boot .bt-tip{width:calc(var(--u) * 320);margin-top:calc(var(--u) * 14)}
        }
        #boot.is-failed .bt-bar{cursor:pointer;box-shadow:inset 0 0 0 1.5px #ffffff59,0 0 calc(var(--u) * 24) #ed704480;animation:bt-ask 1.6s ease-in-out infinite}
        #boot.is-failed .bt-chip{background:#ff5a5a2e;color:#ff8a8a}
        @keyframes bt-ask{50%{transform:scale(1.025)}}
        @media (prefers-reduced-motion:reduce){#boot,#boot .bt-fill,#boot .bt-tip{transition:none}#boot.is-failed .bt-bar{animation:none}}
      </style>
      <i class="bt-art" aria-hidden="true"></i><i class="bt-dim" aria-hidden="true"></i>
      <div class="bt-col">
        <img class="bt-logo" src="${logo}" alt="Super Slogger Cricket" crossorigin="anonymous" fetchpriority="high">
        <p class="bt-tag">Smash it out of the park. No download.</p>
        <div class="bt-bar"><i class="bt-fill"></i><span class="bt-label">LOADING</span></div>
        <div class="bt-tip"><span class="bt-chip">TIP</span><span class="bt-first is-touch"><span class="bt-how"><svg viewBox="0 0 24 24" fill="none"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="bt-line">Swipe up as the ball arrives: straight drive</span></span><span class="bt-first is-keys"><span class="bt-how is-key">W</span><span class="bt-line">Press W as the ball arrives: straight drive</span></span></div>
      </div>
      <script>
        (function () {
          var boot = document.getElementById('boot'), fill = boot.querySelector('.bt-fill'), label = boot.querySelector('.bt-label');
          var tip = boot.querySelector('.bt-tip'), how, line;
          var touch = !matchMedia('(pointer: fine)').matches, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
          var UP = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
          var turn = function (deg) { return UP.replace('<svg ', '<svg style="transform:rotate(' + deg + 'deg)" '); };
          var TIPS = touch
            ? [[UP, 'Swipe up as the ball arrives: straight drive'], [turn(45), 'Swipe up and right: cover drive'], [turn(-90), 'Swipe left at a short ball: pull']]
            : [['W', 'Press W as the ball arrives: straight drive'], ['W+D', 'W and D together: cover drive'], ['A', 'A at a short ball: pull']];
          // The first is in the page already; from the second the script writes them.
          var at = 1;
          var showTip = function () {
            var one = TIPS[at % TIPS.length]; at++;
            if (!how) { tip.innerHTML = '<span class="bt-chip">TIP</span><span class="bt-how"></span><span class="bt-line"></span>'; how = tip.querySelector('.bt-how'); line = tip.querySelector('.bt-line'); }
            how.className = 'bt-how' + (touch ? '' : ' is-key'); how.innerHTML = one[0]; line.textContent = one[1];
            tip.classList.remove('is-out');
          };
          var tips = setInterval(function () { tip.classList.add('is-out'); setTimeout(showTip, 300); }, 3000);
          // Where the load has got (each part as it lands) and a slow creep on from it, never back.
          var goal = 8, shown = 6, done = false;
          var draw = function () { fill.style.width = Math.max(6, shown) + '%'; label.textContent = done ? 'READY' : 'LOADING  ' + Math.floor(shown) + '%'; };
          var creep = setInterval(function () { if (!done) { goal = Math.min(goal + 0.6, 94); shown += (goal - shown) * 0.25; draw(); } }, 120);
          window.__boot = function (part) {
            if (done) return;
            goal = Math.max(goal, part); shown = Math.max(shown, Math.min(part, 99));
            if (part < 100) { if (!asking) draw(); return; }
            done = true; shown = 100; asking = false; draw(); clearInterval(creep); clearInterval(tips); clearTimeout(slow);
            forgetRetry();
            setTimeout(function () { boot.classList.add('is-gone'); setTimeout(function () { boot.remove(); }, still ? 0 : 420); }, still ? 0 : 260);
          };
          // A part of the game that would not load (the page script, a chunk of it, a preload):
          // one reload by itself, and then the bar becomes a key to try again. Without this the
          // screen stood still for good, which a portal counts as a crash in loading.
          // Counted in the address, never in the page's storage, which a portal does not allow (Playgama 3.2.1).
          var RETRY = '#ss-boot-retry', asking = false;
          var forgetRetry = function () { if (location.hash === RETRY) try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) {} };
          var ask = function (why) {
            asking = true; clearInterval(creep); clearInterval(tips);
            boot.classList.add('is-failed', 'is-up'); fill.style.width = '100%'; label.textContent = 'TAP TO RETRY';
            tip.classList.remove('is-out');
            tip.innerHTML = '<span class="bt-chip">' + (why === 'slow' ? 'SLOW' : 'OOPS') + '</span><span class="bt-line">'
              + (why === 'slow' ? 'This is taking longer than usual.' : 'The connection dropped while loading.') + '</span>';
            var bar = boot.querySelector('.bt-bar');
            bar.setAttribute('role', 'button'); bar.tabIndex = 0;
            var again = function () { forgetRetry(); location.reload(); };
            bar.onclick = again; bar.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') again(); };
          };
          window.__bootFail = function () {
            if (done) return;
            if (location.hash !== RETRY) { location.hash = RETRY; location.reload(); return; }
            ask('dropped');
          };
          addEventListener('error', function (e) {
            var t = e.target;
            if (t && (t.tagName === 'SCRIPT' || (t.tagName === 'LINK' && /stylesheet|modulepreload/.test(t.rel)))) window.__bootFail();
          }, true);
          addEventListener('unhandledrejection', function (e) {
            var m = String((e.reason && e.reason.message) || e.reason);
            if (/dynamically imported module|Importing a module script failed|error loading dynamically|Unable to preload/i.test(m)) window.__bootFail();
          });
          // Still not there after a minute: the way out is offered, and loading goes on under it.
          var slow = setTimeout(function () { if (!done) ask('slow'); }, 60000);
          draw();
        })();
      </script>
    </div>`;
}

/**
 * `playgama-bridge-config.json`, next to index.html in the portal build, where the
 * Bridge reads it (Playgama's required step 1). Only the interstitials are set:
 * the two places the game stops for one (`breakAd` in src/game/bridge.ts), and the
 * Bridge's own interval between them, which moderation expects left alone.
 */
export const BRIDGE_CONFIG = {
  advertisement: {
    interstitial: {
      preloadOnStart: 'innings_end',
      placementFallback: 'innings_end',
      placements: [{ id: 'innings_end' }, { id: 'to_menu' }],
    },
  },
  // The boards are Playgama's own SaaS leaderboards, made in its console (Bridge SaaS, Leaderboards);
  // the token is the game's public one, shown on that page, and names nothing secret.
  saas: { publicToken: 'cmxn7052903pnjx0h5jt5ck0f', leaderboards: { platforms: ['playgama', 'qa_tool'] } },
  // One a mode, as `BOARDS` in src/game/portal-board.ts has them; the Blast's is the main one (YouTube's, Jio's single board).
  leaderboards: [{ id: 'blast_best', isMain: true }, { id: 'super10_best' }, { id: 'marathon_best' }],
};
function bridgeConfig(): Plugin {
  return {
    name: 'hitman-bridge-config',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'playgama-bridge-config.json', source: `${JSON.stringify(BRIDGE_CONFIG, null, 2)}\n` });
    },
  };
}

/**
 * What the portal build keeps of `public/`, which Vite otherwise copies whole:
 * the files its three modes ask for at run time and nothing else. The rest is
 * stories, Rival Matches, Super Knockout and Super10 (none of which it plays),
 * the site's own icons, QR code and link card, and art nothing uses any more,
 * about seventeen of the folder's eighteen megabytes. A portal judges a game
 * on how fast it loads, and CrazyGames' mobile homepage takes 20 MB at most.
 * A new file in `public/` that the portal build needs goes on this list.
 */
const PORTAL_PUBLIC = [
  // Playgama's Bridge, shipped inside the build (rule 1.2.5), and its config beside index.html (required step 1).
  /^playgama-bridge\.js$/,
  /^playgama-bridge-config\.json$/,
  /^avatars\/avatar_\d+\.webp$/,
  /^lotties\/fireworks\.json$/,
  // Super10's stings on the ground's screen (`STINGS` in arena.ts).
  /^lotties\/super10-(bowled|duck|four|out|six)\.json$/,
  /^cover_slogger\.mp3$/,
  /^test_survival_glory\.aac$/,
  // Rival Matches' sheet, never opened on a portal, is in the page from the start and its picture with it.
  /^fireball\.webp$/,
];
function portalPrune(): Plugin {
  let outDir = '';
  return {
    name: 'hitman-portal-prune',
    apply: 'build',
    configResolved: config => { outDir = resolvePath(config.root, config.build.outDir); },
    closeBundle: () => {
      if (!process.env.VITE_PORTAL) return;
      const walk = (dir: string, base = ''): void => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
          const rel = base ? `${base}/${entry.name}` : entry.name;
          if (rel === 'assets' || rel === 'index.html') continue;
          const full = resolvePath(dir, entry.name);
          if (entry.isDirectory()) {
            walk(full, rel);
            if (!readdirSync(full).length) rmSync(full, { recursive: true });
          } else if (!PORTAL_PUBLIC.some(keep => keep.test(rel))) rmSync(full);
        }
      };
      walk(outDir);
    },
  };
}

/**
 * The portal's Choose a mode stays out of the site's build: `main.ts` imports it only in a portal
 * build, but the bundler loads a dynamic import before it drops a dead branch, and the screen's
 * pictures would be written out beside the site as files nothing asks for.
 */
function notOnTheSite(): Plugin {
  return {
    name: 'hitman-portal-modes-off-site',
    enforce: 'pre',
    resolveId(source, importer) {
      if (process.env.VITE_PORTAL || source !== './ui/PortalModes' || !importer?.replace(/\\/g, '/').endsWith('/src/main.ts')) return null;
      return fileURLToPath(new URL('./src/ui/portal-modes-none.ts', import.meta.url));
    },
  };
}

export default defineConfig({
  base: './',
  // Which Vercel environment built this bundle, for the one thing the page
  // decides by it: whether the Test Marathon is on the picker before launch.
  // Unset anywhere off Vercel, which the page reads as not production, as the
  // functions read their key prefix.
  define: { 'import.meta.env.VITE_VERCEL_ENV': JSON.stringify(process.env.VERCEL_ENV ?? '') },
  plugins: [notOnTheSite(), boardEndpoints(), noCounter(), ...(process.env.VITE_PORTAL ? [playgamaBridge({ mode: 'local' }), bridgeConfig()] : []), portalPage(), portalBoot(), portalPrune()],
  // Git worktrees get made inside `.claude/`, and a worktree is a whole second
  // copy of this repository — tests included. Left to its default globs vitest
  // collects those copies too, so one checkout's run reports another checkout's
  // failures and the same test name appears three times with three different
  // sets of numbers. It is a genuinely baffling half hour if you have not seen
  // it before.
  // A test's time limit, for GitHub's runners: the rig tests sweep every stroke
  // frame by frame, and one that takes a second or two here took over the
  // default five there and failed the Pages workflow with every result right.
  test: { exclude: ['**/node_modules/**', '**/dist/**', '**/.claude/**'], testTimeout: 30_000 },
  // The rig preview is a second entry so a branch deployment serves it at
  // /shot-preview.html. It is unlinked from the game and pulls in nothing the
  // game does not already ship; drop this entry before a production release if
  // you would rather it were not reachable.
  build: { rollupOptions: { input: { game: 'index.html', preview: 'shot-preview.html' }, output: { manualChunks: { three: ['three'] } } } },
});
