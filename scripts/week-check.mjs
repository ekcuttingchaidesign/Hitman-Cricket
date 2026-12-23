/**
 * The Weekly Slogger in the game (Figma "Weekly Leaderboard", section R),
 * driven in a real browser against the dev server.
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=… node scripts/week-check.mjs http://localhost:5201
 *
 * Three rivals are put on this week's board under new letters each run, and a
 * named player with one innings already in the week bats a Blast: the chip
 * under the scoreboard (R4, R6) moving with the runs, the pause card's two
 * boxes once the innings is worth points (R9), and at the end the end card's
 * widget (R7, R8) saying what the week went up by, the five boxes and the
 * place. Then a player with no name gets the guest's widget with CLAIM A NAME,
 * the cover turns over to the week's line (R3), Survival shows no chip, and
 * a Rival Match has the chip and the widget on its room.
 * Photographs go to test-results/week/.
 */
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_PATH || undefined;
const SHOTS = 'test-results/week';
mkdirSync(SHOTS, { recursive: true });

let failures = 0;
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok || detail === undefined ? '' : `\n        ${detail}`}`);
  if (!ok) failures++;
};
const letters = () => Array.from({ length: 5 }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('');
const run = letters();
const newId = () => `${Date.now().toString(36)}-${Array.from({ length: 16 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('')}`;
const post = (path, body) => fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
/** A Blast of `runs` as the store takes it: sixes, then a four, twos and singles, thirty balls. */
const blastOf = runs => {
  const sixes = Math.min(25, Math.floor(runs / 6)), fours = Math.floor((runs - sixes * 6) / 4);
  return { runs, sixes, fours, wickets: 0, dots: Math.max(0, 30 - sixes - fours - (runs - sixes * 6 - fours * 4)), balls: 30, individual: runs, hundreds: runs >= 100 ? 1 : 0 };
};
/** A player named in the registry, with one innings in the week: begun and then finished, as the store wants it (`week-guard.ts`). */
async function seed(name, runs, avatar, begun = true) {
  const id = newId();
  const named = await post('/api/name', { playerId: id, name, avatar });
  if (begun) await post('/api/live', { playerId: id, start: 'classic' });
  const counted = await post('/api/innings', { playerId: id, mode: 'classic', nonce: Array.from({ length: 12 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join(''), look: null, name, avatar, innings: blastOf(runs) });
  const body = await counted.json().catch(() => ({}));
  return { id, ok: named.ok && counted.ok, week: body.week };
}

const rivals = await Promise.all([seed(`Kab${run}`, 150, 1), seed(`Riy${run}`, 130, 2), seed(`Mee${run}`, 100, 3)]);
check(rivals.every(one => one.ok && one.week?.place), 'three rivals on the week’s board', JSON.stringify(rivals.map(one => one.week?.place)));
const me = await seed(`You${run}`, 82, 4);
check(me.ok && me.week?.gain?.gained === 42, 'a first innings in the week answers its parts: +40 and the +2', JSON.stringify(me.week?.gain));
check(me.week?.was === null && typeof me.week?.place === 'number', 'and was on no place before it', JSON.stringify({ was: me.week?.was, place: me.week?.place }));

// The referee: an innings the store never saw start counts toward the career and earns the week nothing.
const unseen = await seed(`Bot${run}`, 150, 1, false);
check(unseen.ok && unseen.week?.held === 'unseen', 'an innings sent with no start behind it is not in the week', JSON.stringify(unseen.week));
const onBoard = await (await fetch(`${base}/api/board?week=1`)).json();
check(!onBoard.board.rows.some(row => row.name === `Bot${run}`), 'and its player is not on the board');

const browser = await chromium.launch({ executablePath });

async function crease(name, playerId, query = '') {
  const context = await browser.newContext({ viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(({ who, id }) => {
    localStorage.setItem('hitman-seen', new Date(Date.now() - 172_800_000).toISOString().slice(0, 10));
    localStorage.setItem('hitman-shots-intro', 'done');
    localStorage.setItem('hitman-marathon-intro', 'done');
    localStorage.setItem('hitman-whatsnew', 'rivals:9,diwali:9,knockout:9,recap:9,cams:9');
    localStorage.setItem('hitman-profile', '1');
    localStorage.setItem('hitman-rating', JSON.stringify({ rated: {}, finished: 0, played: {}, dismissals: 3, dismissedAt: Date.now() }));
    if (id && !localStorage.getItem('hitman-player')) localStorage.setItem('hitman-player', id);
    if (who && !localStorage.getItem('hitman-batter')) localStorage.setItem('hitman-batter', JSON.stringify({ name: who, avatar: 4 }));
  }, { who: name, id: playerId });
  await page.goto(`${base}/?debug=1&private=0${query}`, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  await page.addStyleTag({ content: '#debug{display:none!important}' });
  const anyway = page.getByRole('button', { name: /PLAY ANYWAY/i });
  if (await anyway.count()) { await anyway.first().click(); await page.waitForTimeout(600); }
  return { context, page, errors, snap: () => page.evaluate(() => window.__cricket.snapshot()) };
}
async function walkOut(page, snap, mode = 'classic') {
  await page.locator('#start').click({ force: true });
  for (let i = 0; i < 40 && (await snap()).phase !== 'READY'; i++) {
    const pick = page.locator(`#mode-${mode}`);
    if (await pick.isVisible().catch(() => false)) await pick.click({ force: true }).catch(() => {});
    await page.waitForTimeout(300);
  }
}
/** Balls written into the Blast, once it is between balls: the bowler may be on his way when it is first asked. */
async function write(page, balls) {
  for (let i = 0; i < 300; i++) {
    if (await page.evaluate(b => window.__cricket.blast(b), balls)) return true;
    await page.waitForTimeout(50);
  }
  return false;
}
const text = (page, sel) => page.locator(sel).innerText().catch(() => '');

// The named player: the chip, the pause card, the end card's widget.
{
  // The store takes a player's innings ten seconds apart.
  await new Promise(done => setTimeout(done, 10_500));
  const { context, page, errors, snap } = await crease(`You${run}`, me.id);
  await walkOut(page, snap);
  await page.waitForSelector('#week-chip .wk-chip', { timeout: 8000 }).catch(() => {});
  check((await text(page, '#week-chip')).includes('40 more → 10'), 'the chip at the first ball: the runs to the first band', await text(page, '#week-chip'));
  await write(page, [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6]);
  await page.waitForTimeout(300);
  const chip = await text(page, '#week-chip');
  check(chip.includes('40 PTS') && chip.includes('16 more → 55'), 'eighty-four runs in: 40 PTS · 16 more → 55', chip);
  await page.screenshot({ path: `${SHOTS}/1-chip.png` });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const pause = await text(page, '#pause-week');
  check(pause.includes('84 runs so far = 40 pts') && pause.includes('+42'), 'the pause card: what finishing banks, against nothing for walking out', pause);
  await page.screenshot({ path: `${SHOTS}/2-pause.png` });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await write(page, [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 1, 1, 1, 1, 1]);
  for (let i = 0; i < 40 && (await snap()).phase !== 'INNINGS_END'; i++) await page.waitForTimeout(300);
  await page.waitForSelector('#week-end .ew-big', { timeout: 15_000 }).catch(() => {});
  const end = await page.locator('#week-end').textContent();
  // About 155 runs is 85 points, the four empty places take it whole, the 82 before it stays, and it beats the 82 for a new best.
  // A real ball can slip in between two written ones, so the runs are 150 and something: 85 points whatever they are.
  check(end.includes('+112') && /15\d runs/.test(end) && end.includes('+85') && end.includes('New best'), 'the end card’s widget: what the week went up by, part by part', end);
  check(/#\d THIS WEEK/.test(end) && end.includes('▲ UP'), 'and the place this week with how far it moved', end);
  check(await page.locator('#week-end .ew-box.is-fresh').count() === 1 && await page.locator('#week-end .ew-box.is-open').count() === 3, 'the five boxes: the new one gold, three places to fill');
  check(!(await page.locator('#week-chip').isVisible()), 'the chip goes with the innings');
  await page.locator('#week-end').scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/3-end-card.png` });
  await page.locator('#week-end .ew').click({ timeout: 5000 }).catch(() => {});
  await page.waitForSelector('#board-overlay .lb-screen.is-week, #board-overlay .wk-tabs', { timeout: 8000 }).catch(() => {});
  check(await page.locator('#board-overlay .wk-tabs').count() > 0, 'a tap on it opens the weekly board');
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// The start never gets through: the card says the week missed it, the innings counts everywhere else.
{
  const { context, page, errors, snap } = await crease(`Off${run}`, newId());
  await page.route('**/api/live', route => (route.request().postData() ?? '').includes('"start"') ? route.abort() : route.continue());
  await walkOut(page, snap);
  await write(page, Array(30).fill(4));
  await page.waitForSelector('#week-end .ew.is-held', { timeout: 15_000 }).catch(() => {});
  const held = await page.locator('#week-end').textContent();
  check(held.includes('+0') && held.includes('not counted') && held.includes('missed the start'), 'an innings whose start never got through: +0, and why', held);
  await page.locator('#week-end').scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/3b-held.png` });
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// A player with no name: the guest's widget.
{
  const { context, page, errors, snap } = await crease(null, newId());
  await walkOut(page, snap);
  check(!(await page.locator('#week-chip .wk-chip').count()), 'no chip for a player with no name');
  await write(page, [...Array(20).fill(6), ...Array(10).fill(0)]);
  for (let i = 0; i < 40 && (await snap()).phase !== 'INNINGS_END'; i++) await page.waitForTimeout(300);
  await page.waitForSelector('#week-end .ew.is-guest', { timeout: 15_000 }).catch(() => {});
  const end = await page.locator('#week-end').textContent();
  check(end.includes('CLAIM A NAME') && end.includes('120 runs'), 'the guest’s widget: the points with no plus, and CLAIM A NAME', end);
  await page.locator('#week-end').scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/4-guest.png` });
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// The cover turns over to the week's line; Survival has no chip.
{
  const { context, page, errors, snap } = await crease(`Riy${run}`, rivals[1].id);
  let seen = false;
  for (let i = 0; i < 60 && !seen; i++) {
    seen = await page.locator('#cover-board[data-line="week"]').count() > 0;
    if (!seen) await page.waitForTimeout(500);
  }
  // The words cross-fade in a fifth of a second after the line turns.
  await page.waitForTimeout(500);
  const line = await text(page, '#cover-board');
  check(seen && /WEEKLY SLOGGER/.test(line) && /leads with \d+ pts · you’re #\d/.test(line), 'the cover’s widget turns over to the week’s line', line);
  check(await page.locator('#cover-board .cw-podium').count() === 1, 'with the mini podium in the trophy’s place');
  await page.screenshot({ path: `${SHOTS}/5-cover.png` });
  await walkOut(page, snap, 'survive');
  await page.waitForTimeout(1500);
  check(!(await page.locator('#week-chip .wk-chip').count()), 'no chip in Test Survival');
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// A Rival Match counts toward the week too: the chip while it is batted, and the widget on its room.
{
  const { context, page, errors, snap } = await crease(`Kab${run}`, rivals[0].id);
  await page.locator('#start').click({ force: true });
  await page.waitForSelector('#mode-challenge', { state: 'visible', timeout: 10_000 }).catch(() => {});
  await page.locator('#mode-challenge').click({ force: true });
  await page.waitForSelector('#challenge-room', { state: 'visible', timeout: 10_000 }).catch(() => {});
  await page.locator('#room-keys [data-act="play"]').first().click({ force: true }).catch(() => {});
  for (let i = 0; i < 40 && (await snap()).phase !== 'READY'; i++) await page.waitForTimeout(300);
  await page.waitForSelector('#week-chip .wk-chip', { timeout: 8000 }).catch(() => {});
  check((await text(page, '#week-chip')).includes('more →'), 'a Rival Match has the chip', await text(page, '#week-chip'));
  await write(page, [...Array(20).fill(6), ...Array(10).fill(1)]);
  await page.waitForSelector('#room-week .ew-big', { timeout: 20_000 }).catch(() => {});
  const room = await page.locator('#room-week').textContent();
  check(/1[23]\d runs/.test(room) && room.includes('THIS WEEK'), 'and its room says what the innings did to the week', room);
  await page.locator('#room-week').scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/6-rival-room.png` });
  check(!(await page.locator('#week-end .ew').count()), 'and nothing is left on the end card under it');
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// The week's end (Figma P2 to P6), put up by `?weekend=1` over a made-up week in the player's kit.
{
  const { context, page, errors } = await crease(`You${run}`, me.id, "&weekend=1");
  const keys = page.locator('.weekend-preview button');
  check(await keys.count() === 5, "?weekend=1 has a key a finish", String(await keys.count()));
  const want = [
    ['winner', /SLOGGER OF THE WEEK/, /SHARE/],
    ['second', /31 SHORT OF RIYA/, /PLAY THIS WEEK/],
    ['third', /OF 12 BATTERS/, /PLAY THIS WEEK/],
    ['fourth', /21 PTS FROM THE PODIUM/, /PLAY THIS WEEK/],
    ['field', /AHEAD OF 191 BATTERS/, /PLAY THIS WEEK/],
  ];
  for (const [at, [shot, line, key]] of want.entries()) {
    await keys.nth(at).click();
    await page.waitForSelector('#week-over', { state: 'attached', timeout: 30_000 });
    await page.waitForTimeout(800);
    await page.locator('#week-over').click({ position: { x: 200, y: 300 } });
    await page.waitForSelector('#week-over .wo-fig.is-drawn', { timeout: 30_000 }).catch(() => {});
    await page.waitForTimeout(500);
    const said = (await page.locator('#week-over').textContent()).replace(/\s+/g, ' ');
    check(line.test(said) && key.test(said), `the week's end, ${shot}, says where they finished`, said.slice(0, 160));
    check(await page.locator('#week-over .wo-fig.is-drawn').count() > 0, `and draws the batter in a kit, ${shot}`);
    await page.screenshot({ path: `${SHOTS}/7-over-${shot}.png` });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    check(!(await page.locator('#week-over').count()), `Escape puts it away, ${shot}`);
  }
  check(await page.evaluate(() => localStorage.getItem('hitman-week-over')) === null, 'and the preview remembers nothing');
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

await browser.close();
console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
