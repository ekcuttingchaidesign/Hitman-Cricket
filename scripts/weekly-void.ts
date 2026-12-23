import { createInterface } from 'node:readline/promises';
import { Redis } from '@upstash/redis';
import { cleanMeta, cleanWeek, scoreOf } from '../src/game/week-race';
import { cleanName, foldName } from '../src/server/board-store';
import { handleOf } from '../src/game/handle';
import { upstashRecovery, upstashWeek } from '../src/server/upstash';
import { leftOutOf, voidWeek, weekAgo } from '../src/server/week-store';

/**
 * A player taken off one week of the Weekly Slogger, for an innings that was
 * never batted. Look first, with `scripts/weekly-report.ts`.
 *
 *   npx vite-node scripts/weekly-void.ts "Name"                    this week: what it would do, nothing more
 *   npx vite-node scripts/weekly-void.ts "Name" --ago 1            last week (2 for the one before)
 *   npx vite-node scripts/weekly-void.ts "Name" --ago 1 --write    asks for the name again, then does it
 *
 * They come off that week's board and stay off it whatever they bat after. If
 * they were its Slogger the crown comes off their count and the week has none;
 * it is not passed to whoever was second. Only that week: their career, the
 * other boards and every other week are not touched. There is no undo.
 *
 * Asked twice, as anything here that touches a real player is: `--write`, and
 * then the name typed again. It needs `KV_REST_API_URL` and
 * `KV_REST_API_TOKEN` in your own terminal and nowhere else, and it writes
 * where `VERCEL_ENV` says: unset is the development keys, the harmless default.
 */

const WRITE = process.argv.includes('--write');
const at = process.argv.indexOf('--ago');
const AGO = at > 0 ? Number(process.argv[at + 1]) : 0;
const [name] = process.argv.slice(2).filter((arg, i, all) => !arg.startsWith('--') && all[i - 1] !== '--ago');
if (!name || ![0, 1, 2].includes(AGO)) {
  console.error('Who? npx vite-node scripts/weekly-void.ts "Name" [--ago 0|1|2] [--write]');
  process.exit(1);
}
const url = process.env.KV_REST_API_URL;
const token = process.env.KV_REST_API_TOKEN;
if (!url || !token) {
  console.error('KV_REST_API_URL and KV_REST_API_TOKEN must both be set in this terminal.');
  process.exit(1);
}
const redis = new Redis({ url, token });
const store = upstashWeek(redis);
const now = Date.now(), week = weekAgo(now, AGO);
console.log(`${WRITE ? 'Writing to' : 'Looking at'} ${process.env.VERCEL_ENV === 'production' ? 'PRODUCTION' : `the ${process.env.VERCEL_ENV ?? 'development'} keys`}. The week of ${week}.\n`);

const folded = foldName(cleanName(name));
const id = folded ? await upstashRecovery(redis).holderOf(folded) : null;
if (!id) {
  console.error(`Nobody holds "${cleanName(name)}". Check the spelling against the board.`);
  process.exit(1);
}
const [raw, meta, place, result] = await Promise.all([store.read(week, id), store.meta(id), store.place(week, id), store.result(week)]);
const record = cleanWeek(raw, week);
if (!raw || record.void) {
  console.error(raw ? `${record.name || cleanName(name)} is off that week already.` : `${cleanName(name)} has nothing in that week.`);
  process.exit(1);
}
const slogger = result?.winner === handleOf(id), counts = cleanMeta(meta, now);
console.log(`${record.name}: ${scoreOf(record).points} points, ${place ? `#${place}` : 'not on the board'}. Crowns ${counts.crowns}, top threes ${counts.top3}.`);
console.log(slogger ? 'They are that week\'s Slogger: the crown comes off and the week has none.' : result ? 'The week is settled, and somebody else\'s or nobody\'s: its Slogger stands.' : 'The week is not settled yet: they will not be in it when it is.');

if (!WRITE) {
  console.log('\nNothing changed. Run again with --write to take them off it.');
  process.exit(0);
}
const ask = createInterface({ input: process.stdin, output: process.stdout });
const again = await ask.question(`\nThere is no undo. Type "${record.name}" again to take them off the week of ${week}: `);
ask.close();
if (foldName(cleanName(again)) !== folded) {
  console.log('That is not the same name. Nothing changed.');
  process.exit(1);
}
await voidWeek(store, week, id, now, leftOutOf(process.env.WEEK_LEFT_OUT));
console.log(`\nDone. The board shows it within a minute or so.`);
