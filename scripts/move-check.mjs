/**
 * The game's move from one address to the next (`src/game/move-house.ts`),
 * walked in a real browser.
 *
 * hitman-cricket.vercel.app, hitmancricket.in and supersloggercricket.in are
 * all served here from the dev server through request interception, so every
 * hop, fragment, cupboard and referrer is the browser's own. Which address is
 * home is the server's `VITE_HOME_ORIGIN`, so there are two servers, one either
 * side of the switch, and this walks whatever each of them does:
 *
 *   VITE_HOME_ORIGIN=https://hitmancricket.in npx vite --port 5201 &
 *   VITE_HOME_ORIGIN=https://supersloggercricket.in npx vite --port 5202 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/move-check.mjs http://127.0.0.1:5201 http://127.0.0.1:5202
 *
 * The first walk of each side loads the whole game. The rest stop at its door,
 * where everything the move does is already done.
 */
import { readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const [before = 'http://127.0.0.1:5201', after = 'http://127.0.0.1:5202'] = process.argv.slice(2).map(one => one.replace(/\/$/, ''));
const VERCEL = 'hitman-cricket.vercel.app', HITMAN = 'hitmancricket.in', SUPER = 'supersloggercricket.in';
const OURS = /^https:\/\/(hitman-cricket\.vercel\.app|hitmancricket\.in|supersloggercricket\.in)\//;
/** Said outright where a real server would say nothing: Playwright grants a page that says nothing. */
const REFUSED = { 'access-control-allow-origin': 'https://nobody.example' };
const proof = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')).headers.find(one => one.source === '/favicon.svg').headers;

const ID = 'lzz00000-aaaaaaaaaaaa', YOUNGER = 'mzz00000-bbbbbbbbbbbb', ANCIENT = 'azz00000-cccccccccccc';
const ROHIT = { 'hitman-player': ID, 'hitman-batter': JSON.stringify({ name: 'Rohit Jī', avatar: 2 }), 'hitman-career-key': 'yorker-sprint-cover-47', 'hitman-best': '63' };
/** As full as a browser gets: the two hundred matches a rivalry keeps, of which a link has room for the newest half. */
const MATCHES = Array.from({ length: 200 }, (_, i) => ({ code: `ABCD${i}`, them: { handle: '0123456789abcdef', name: 'Fourteen Chars', avatar: 3 }, mine: { runs: 100, sixes: 10, fours: 10 }, theirs: { runs: 100, sixes: 10, fours: 10 }, outcome: 'W', at: 1790000000000 - i, mode: 'super10' }));

const fail = [];
// Nothing here is to reach the real addresses, whatever slips past the routes below.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, args: ['--no-proxy-server', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'] });

/** A phone of its own, holding what `kept` says at each address, on one side of the switch. */
async function phone(server, { kept = {}, tickets = {}, whole = false, installed = false, lapsed = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 402, height: 874 } });
  await context.route(/zgo\.at|\.(mp3|mp4|aac)(\?|$)/, route => route.abort());
  await context.route('https://elsewhere.example/**', route => route.fulfill({ contentType: 'text/html', body: `<a href="${new URL(route.request().url()).searchParams.get('to')}">Play</a>` }));
  await context.route(OURS, async route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/empty') return route.fulfill({ contentType: 'text/html', body: '' });
    if (lapsed && url.hostname === HITMAN) return route.fulfill({ headers: { ...REFUSED, 'content-type': 'text/html' }, body: 'This domain is for sale' });
    if (!whole && url.pathname === '/src/Game.ts') return route.fulfill({ contentType: 'text/javascript', body: 'export class Game { constructor() { window.__opened = true; } dispose() {} }' });
    if (!whole && url.pathname.startsWith('/api/')) return route.fulfill({ contentType: 'application/json', body: '{}' });
    const answer = await route.fetch({ url: server + url.pathname + url.search }).catch(() => null);
    if (!answer) return route.abort().catch(() => {});
    const headers = answer.headers();
    if (url.pathname === '/favicon.svg') { Object.assign(headers, REFUSED); for (const { key, value } of proof) headers[key.toLowerCase()] = value; }
    await route.fulfill({ response: answer, headers }).catch(() => {});
  });
  for (const [host, ticket] of Object.entries(tickets)) await context.addCookies([{ name: 'hitman-back', value: ticket, domain: host, path: '/', secure: true, sameSite: 'Lax' }]);
  const page = await context.newPage();
  for (const [host, entries] of Object.entries(kept)) {
    await page.goto(`https://${host}/empty`);
    await page.evaluate(all => { for (const [key, value] of Object.entries(all)) localStorage.setItem(key, value); }, entries);
  }
  if (installed) await context.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  const trail = [], errors = [];
  let carried = 0;
  page.on('framenavigated', frame => { if (frame === page.mainFrame() && OURS.test(frame.url())) { const url = new URL(frame.url()); if (url.hash) carried = Math.max(carried, url.hash.length); if (trail.at(-1) !== url.hostname) trail.push(url.hostname); } });
  page.on('pageerror', error => errors.push(error.message));
  /** Follows a link to wherever the game settles, and says what is there. */
  const land = async go => {
    trail.length = 0;
    const started = Date.now();
    await go();
    for (let still = 0, last = ''; still < 3;) {
      await page.waitForTimeout(200);
      const open = await page.evaluate(() => (window.__opened || document.querySelector('#intro')) ? location.href : '').catch(() => '');
      still = open && open === last ? still + 1 : 0;
      last = open;
      if (Date.now() - started > 60000) throw new Error(`nothing opened in a minute, at ${page.url().slice(0, 90)}, by ${trail.join(' → ')}`);
    }
    return { url: page.url(), trail: [...trail], ms: Date.now() - started - 600, carried, errors, ...await page.evaluate(() => ({ kept: { ...localStorage }, cookie: document.cookie })) };
  };
  return { context, page, open: link => land(() => page.goto(link, { waitUntil: 'commit' }).catch(() => {})), follow: link => land(async () => { await page.goto(`https://elsewhere.example/?to=${encodeURIComponent(link)}`); await page.click('a'); }), land };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
async function walk(what, how) {
  const wrong = [];
  try { await how((ok, said) => { if (!ok) wrong.push(said); }); } catch (error) { wrong.push(error.message.split('\n')[0]); }
  console.log(`${wrong.length ? '✗' : '✓'} ${what}${wrong.map(one => `\n    ${one}`).join('')}`);
  fail.push(...wrong.map(one => `${what}: ${one}`));
}
const isRohit = (check, at) => { for (const [key, value] of Object.entries(ROHIT)) check(at.kept[key] === value, `${key} is ${at.kept[key]}`); };
const wentBy = (check, at, ...hosts) => check(same(at.trail, hosts), `went by ${at.trail.join(' → ')}`);
const ticket = encodeURIComponent(JSON.stringify({ id: ID, name: 'Rohit Jī', avatar: 2, day: Math.floor(Date.now() / 86400000) }));
const link = (host, parcel) => `https://${host}/#carry=${Buffer.from(JSON.stringify(parcel)).toString('base64url')}`;
const forged = { id: ANCIENT, local: { 'hitman-batter': '{"name":"Thief","avatar":0}' } };

/** What the page itself keeps, out of the third of its stores. */
const inDatabase = page => page.evaluate(() => new Promise(done => {
  const open = indexedDB.open('hitman-cricket');
  open.onerror = () => done('no database');
  open.onsuccess = () => { try { const got = open.result.transaction('player').objectStore('player').get('hitman-player'); got.onsuccess = () => done(got.result); got.onerror = () => done('nothing'); } catch (error) { done(String(error)); } };
}));

await Promise.all([
  walk('before: hitmancricket.in stays where it is', async check => {
    const { context, open } = await phone(before, { kept: { [HITMAN]: ROHIT } });
    const at = await open(`https://${HITMAN}/?k=K7Q2`);
    wentBy(check, at, HITMAN); check(at.url === `https://${HITMAN}/?k=K7Q2`, at.url);
    await context.close();
  }),
  walk('before: the new address sends a player back to their record', async check => {
    const { context, open } = await phone(before, { kept: { [HITMAN]: ROHIT, [SUPER]: { 'hitman-player': YOUNGER, 'hitman-best': '4' } } });
    const at = await open(`https://${SUPER}/?mode=marathon`);
    wentBy(check, at, SUPER, HITMAN); check(at.url === `https://${HITMAN}/?mode=marathon`, at.url); isRohit(check, at);
    await context.close();
  }),
  walk('before: the Vercel address still moves its players', async check => {
    const { context, open } = await phone(before, { kept: { [VERCEL]: ROHIT } });
    const at = await open(`https://${VERCEL}/`);
    wentBy(check, at, VERCEL, HITMAN); isRohit(check, at);
    await context.close();
  }),
  walk('before: ?move=1 walks the whole move, and a reload stays', async check => {
    const { context, page, open, land } = await phone(before, { kept: { [HITMAN]: ROHIT } });
    const at = await open(`https://${HITMAN}/?move=1`);
    wentBy(check, at, HITMAN, SUPER); isRohit(check, at);
    const again = await land(() => page.reload({ waitUntil: 'commit' }));
    check(new URL(again.url).hostname === SUPER, `a reload went to ${again.url}`);
    await context.close();
  }),
  walk('after: a player Safari forgot is brought by their ticket', async check => {
    const { context, open } = await phone(after, { tickets: { [HITMAN]: ticket } });
    const at = await open(`https://${HITMAN}/`);
    wentBy(check, at, HITMAN, SUPER);
    check(at.kept['hitman-player'] === ID, `id ${at.kept['hitman-player']}`); check(JSON.parse(at.kept['hitman-batter'] ?? '{}').name === 'Rohit Jī', `name ${at.kept['hitman-batter']}`);
    await context.close();
  }),
  walk('after: the Vercel address brings the newer of its two copies', async check => {
    const { context, open } = await phone(after, { kept: { [VERCEL]: { ...ROHIT, 'hitman-best': '12' }, [HITMAN]: ROHIT } });
    const at = await open(`https://${VERCEL}/`);
    wentBy(check, at, VERCEL, HITMAN, SUPER); isRohit(check, at);
    await context.close();
  }),
  walk('after: the new address typed straight in fetches the record, once', async check => {
    const { context, open } = await phone(after, { kept: { [HITMAN]: ROHIT } });
    const at = await open(`https://${SUPER}/?mode=super10`);
    wentBy(check, at, SUPER, HITMAN, SUPER); isRohit(check, at); check(at.url === `https://${SUPER}/?mode=super10`, at.url);
    wentBy(check, await open(`https://${SUPER}/`), SUPER);
    await context.close();
  }),
  walk('after: somebody new is let in as new', async check => {
    const { context, open } = await phone(after);
    const at = await open(`https://${SUPER}/`);
    wentBy(check, at, SUPER, HITMAN, SUPER); check(at.kept['hitman-player'] === undefined, `id ${at.kept['hitman-player']}`); check(at.url === `https://${SUPER}/`, at.url);
    await context.close();
  }),
  walk('after: nobody is sent to an address that has lapsed', async check => {
    const { context, open } = await phone(after, { lapsed: true });
    wentBy(check, await open(`https://${SUPER}/`), SUPER);
    await context.close();
  }),
  walk('after: a link from elsewhere never swaps the player, by any door', async check => {
    for (const door of [SUPER, HITMAN]) {
      const { context, follow } = await phone(after, { kept: { [SUPER]: ROHIT } });
      isRohit(check, await follow(link(door, forged)));
      await context.close();
    }
  }),
  walk('after: the old link does not undo a record brought back since', async check => {
    const { context, page, open } = await phone(after, { kept: { [HITMAN]: ROHIT } });
    await open(`https://${HITMAN}/`);
    await page.evaluate(id => { document.cookie = 'hitman-player=;path=/;max-age=0'; indexedDB.deleteDatabase('hitman-cricket'); localStorage.setItem('hitman-player', id); localStorage.setItem('hitman-best', '99'); }, YOUNGER);
    const at = await open(`https://${HITMAN}/`);
    check(at.kept['hitman-player'] === YOUNGER && at.kept['hitman-best'] === '99', `came back as ${at.kept['hitman-player']} with ${at.kept['hitman-best']}`);
    await context.close();
  }),
  walk('after: the game on a home screen stays where it was put', async check => {
    const { context, open } = await phone(after, { kept: { [HITMAN]: ROHIT }, installed: true });
    wentBy(check, await open(`https://${HITMAN}/`), HITMAN);
    await context.close();
  }),
]);

// The whole game, either side: the page it opens is the one a player meets.
await Promise.all([['before', before, VERCEL, HITMAN], ['after', after, HITMAN, SUPER]].map(([side, server, from, to]) =>
  walk(`${side}: the whole game opens at ${to} knowing them, with everything kept`, async check => {
    const { context, page, open } = await phone(server, { kept: { [from]: { ...ROHIT, 'hitman-rivalry': JSON.stringify(MATCHES) } }, whole: true });
    // A headless browser is taken for a private window, whose notice would stand in front.
    const at = await open(`https://${from}/?private=0`);
    wentBy(check, at, from, to); isRohit(check, at);
    check(at.url === `https://${to}/?private=0`, `the address still says ${at.url.slice(0, 90)}`);
    check(at.kept['hitman-rivalry'] === JSON.stringify(MATCHES.slice(0, 100)), 'the newest matches did not arrive');
    check(at.cookie.includes(`hitman-player=${ID}`), 'the id is not in the cookie');
    const database = await inDatabase(page);
    check(database === ID, `the database holds ${database}`);
    check(!at.errors.length, `errors: ${at.errors.join(' | ')}`);
    console.log(`    ${at.carried} characters in the link, ${at.ms} ms to open here`);
    await context.close();
  })));

await browser.close();
if (fail.length) { console.error(`\nmove-check FAILED, ${fail.length} wrong`); process.exit(1); }
console.log('\nmove-check: nobody is lost, swapped or sent round, either side of the switch');
