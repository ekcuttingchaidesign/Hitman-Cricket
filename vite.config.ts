import { defineConfig, type Plugin } from 'vite';
import { readdirSync, rmSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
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
        .replace(/<p>Or bat here on the keyboard:<\/p>/, '<p>Swipe on a phone, or play every shot on the keyboard:</p>')
        .replace('<div id="app"></div>', `<div id="app"></div>\n    ${PORTAL_BOOT}`);
    },
  };
}

/**
 * What a portal's player sees between the frame loading and the cover: the
 * name, a ball and a bar, in the page itself so it is up in the first frame.
 * The game is about four megabytes and a few seconds of a phone's work before
 * its cover, and the screen stood empty all that while, the time a portal
 * counts as play and the moment most phones left (CrazyGames' gameplay
 * conversion, December 2026: desktop 74%, mobile 52%). Taken down by
 * `main.ts` once the cover is drawn.
 */
const PORTAL_BOOT = `<div id="boot" role="status" aria-label="Loading">
      <style>
        #boot{position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;
          background:radial-gradient(ellipse at 50% 38%,#1e4c8a 0%,#0c1a2e 58%,#070d17 100%);color:#fff;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;transition:opacity .35s}
        #boot.is-gone{opacity:0;pointer-events:none}
        #boot .b-name{display:flex;flex-direction:column;align-items:center;transform:rotate(-6deg);line-height:.9;text-align:center}
        #boot .b-name b{font-size:clamp(34px,11vmin,72px);font-weight:900;font-style:italic;letter-spacing:.01em;
          background:linear-gradient(180deg,#fff6a8,#ffc21c 45%,#ff7a12);-webkit-background-clip:text;background-clip:text;color:transparent;
          -webkit-text-stroke:1.5px #6b2a04;filter:drop-shadow(0 4px 0 #3a1602)}
        #boot .b-name span{margin-top:6px;font-size:clamp(14px,4.4vmin,28px);font-weight:900;letter-spacing:.12em;color:#fff;text-shadow:0 3px 0 #0b2346}
        #boot .b-ball{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ff8b7a,#d4142a 55%,#7a0612);
          box-shadow:inset 0 0 0 2px #ffffff30;animation:b-bounce .7s cubic-bezier(.3,0,.7,1) infinite alternate}
        #boot .b-bar{width:min(240px,60vw);height:6px;border-radius:999px;background:#ffffff1f;overflow:hidden}
        #boot .b-bar i{display:block;width:40%;height:100%;border-radius:999px;background:#ed7044;animation:b-run 1.1s ease-in-out infinite}
        #boot p{margin:0;font-size:13px;letter-spacing:.2em;color:#ffffffa0}
        @keyframes b-bounce{from{transform:translateY(-14px)}to{transform:translateY(8px) scaleY(.88)}}
        @keyframes b-run{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}
        @media (prefers-reduced-motion:reduce){#boot .b-ball,#boot .b-bar i{animation:none}}
      </style>
      <div class="b-name"><b>SUPER SLOGGER</b><span>CRICKET</span></div>
      <i class="b-ball"></i>
      <div class="b-bar"><i></i></div>
      <p>LOADING</p>
    </div>`;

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
  /^avatars\/avatar_\d+\.webp$/,
  /^lotties\/fireworks\.json$/,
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

export default defineConfig({
  base: './',
  // Which Vercel environment built this bundle, for the one thing the page
  // decides by it: whether the Test Marathon is on the picker before launch.
  // Unset anywhere off Vercel, which the page reads as not production, as the
  // functions read their key prefix.
  define: { 'import.meta.env.VITE_VERCEL_ENV': JSON.stringify(process.env.VERCEL_ENV ?? '') },
  plugins: [boardEndpoints(), noCounter(), portalPage(), portalPrune()],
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
