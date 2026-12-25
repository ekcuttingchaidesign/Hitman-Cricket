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
 * what the race leaves on a player (section AB) is walked with last week's
 * winner stood in, the cover turns over to the week's line (R3), Survival shows no chip, and
 * a Rival Match has the chip and the widget on its room.
 * Then Sunday night (section AD), on a page whose clock is moved: the card
 * before a Test Marathon at 11:20 PM and the Blast it offers, the chip's
 * deadline, the board while the week is closed, an innings across midnight,
 * and `?sunday=1`'s keys.
 * And the share pictures (section AC), through a share sheet stood in.
 * And the week on Notifications (section AE): gone past, Sunday's final hours,
 * Monday's result for a player and for the winner, and `?weekbell=1`'s keys.
 * And the week's kits and bats: the third day's innings unlocking a bat, the
 * locker in the Dressing Room, and the winner's Monday, the store's counts for
 * them stood in, since the server's clock cannot be moved.
 * Photographs go to test-results/week/.
 */
import { chromium } from '@playwright/test';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_PATH || undefined;
const SHOTS = 'test-results/week';
/** `PART=week`, `PART=sunday`, `PART=crown`, `PART=share`, `PART=bell`, `PART=rewards` or `PART=unlock` (its locker and its unlock on a slow phone alone) walks that part of it, so they can run side by side. */
const PART = process.env.PART ?? '';
const runs = part => !PART || PART === part;
mkdirSync(SHOTS, { recursive: true });

let failures = 0;
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok || detail === undefined ? '' : `\n        ${detail}`}`);
  if (!ok) failures++;
};
const letters = () => Array.from({ length: 5 }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('');
const run = letters();
const handleOf = id => createHash('sha256').update(`hitman-handle:${id}`).digest('hex').slice(0, 16);
const newId = () => `${Date.now().toString(36)}-${Array.from({ length: 16 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('')}`;
const post = (path, body) => fetch(`${base}${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
/** A Blast of `runs` as the store takes it: sixes, then a four, twos and singles, thirty balls. */
const blastOf = runs => {
  const sixes = Math.min(25, Math.floor(runs / 6)), fours = Math.floor((runs - sixes * 6) / 4);
  return { runs, sixes, fours, wickets: 0, dots: Math.max(0, 30 - sixes - fours - (runs - sixes * 6 - fours * 4)), balls: 30, individual: runs, hundreds: runs >= 100 ? 1 : 0 };
};
/** A player named in the registry, with one innings in the week: begun and then finished, as the store wants it (`week-guard.ts`). */
async function seed(name, runs, avatar, begun = true, look = null) {
  const id = newId();
  const named = await post('/api/name', { playerId: id, name, avatar });
  if (begun) await post('/api/live', { playerId: id, start: 'classic' });
  const counted = await post('/api/innings', { playerId: id, mode: 'classic', nonce: Array.from({ length: 12 }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join(''), look, name, avatar, innings: blastOf(runs) });
  const body = await counted.json().catch(() => ({}));
  return { id, ok: named.ok && counted.ok, week: body.week };
}

const rivals = await Promise.all([seed(`Kab${run}`, 150, 1, true, { kit: 'home', bat: 'boom' }), seed(`Riy${run}`, 130, 2), seed(`Mee${run}`, 100, 3)]);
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

async function crease(name, playerId, query = '', at = null, ready = null) {
  const context = await browser.newContext({ timezoneId: 'Asia/Kolkata', viewport: { width: 402, height: 874 }, isMobile: true, hasTouch: true, deviceScaleFactor: Number(process.env.SCALE ?? 2) });
  await ready?.(context);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  // The page's clock put at another moment, and moved on from there with `moveTo`.
  const moveTo = when => page.evaluate(to => { window.__shift += to - Date.now(); }, when);
  await page.addInitScript(when => {
    const real = Date.now.bind(Date);
    window.__shift = when === null ? 0 : when - real();
    Date.now = () => real() + window.__shift;
  }, at);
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
  return { context, page, errors, moveTo, snap: () => page.evaluate(() => window.__cricket.snapshot()) };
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
if (runs('week')) {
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
  const gone = (await text(page, '#week-end .ew-passed')).replace(/\s+/g, ' ').trim();
  check(/^(Surpassed \S+( and \d+ more)?|Took #1 from \S+)$/.test(gone) && await page.locator('#week-end .ew-passed .board-kit').count() >= 1, 'and who it went past, with their faces', gone);
  check(await page.locator('#week-end .ew-box.is-fresh').count() === 1 && await page.locator('#week-end .ew-box.is-open').count() === 3, 'the five boxes: the new one gold, three places to fill');
  check(!(await page.locator('#week-chip').isVisible()), 'the chip goes with the innings');
  await page.locator('#week-end').scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/3-end-card.png` });
  // On a server whose Blast board this innings tops, New #1 stands over the card first.
  await page.waitForFunction(() => !window.__cricket.topSpotOpen?.(), null, { timeout: 30_000 }).catch(() => {});
  let stopped = '';
  await page.locator('#week-end .ew').click({ timeout: 5000 }).catch(error => { stopped = String(error.message).split('\n').filter(one => /intercepts|waiting|visible/.test(one)).slice(0, 3).join(' '); });
  await page.waitForSelector('#board-overlay .lb-screen.is-week, #board-overlay .wk-tabs', { timeout: 8000 }).catch(() => {});
  check(await page.locator('#board-overlay .wk-tabs').count() > 0, 'a tap on it opens the weekly board', stopped);
  // The top three as batters on their plinths, drawn once the board is up: seconds each without a GPU.
  await page.waitForFunction(() => document.querySelectorAll('.is-lineup .wst-figure img').length === 3, null, { timeout: 60_000 }).catch(() => {});
  const stage = await page.evaluate(() => {
    const at = sel => document.querySelector(sel)?.getBoundingClientRect(), box = r => r && { top: r.top, bottom: r.bottom };
    return {
      drawn: [...document.querySelectorAll('.is-lineup .wst-figure img')].filter(img => img.naturalWidth > 100).length,
      names: [...document.querySelectorAll('.is-lineup .wst-who b')].map(b => b.textContent), tabs: box(at('.wk-tabs')), first: box(at('.is-lineup .is-1 .wst-who')),
      batter: box(at('.is-lineup .is-1 .wst-batter')), podium: box(at('.is-lineup')), sheet: box(at('.lb-sheet')),
    };
  });
  check(stage.drawn === 3 && stage.names.length === 3, 'its podium is three batters in their kits', JSON.stringify(stage));
  // The dock is the player's own standing and the board everybody's copy: they have to name the same place.
  const own = await page.evaluate(() => {
    const place = Number(document.querySelector('#board-you em')?.textContent.slice(1)), at = [...document.querySelectorAll('.is-lineup .wst-step')].find(s => s.classList.contains('is-you'));
    return { place, stands: at ? Number(at.querySelector('.wst-plinth').textContent) : Number(document.querySelector('.lb-row.is-you .lb-place')?.textContent) };
  });
  check(own.place > 0 && own.place === own.stands, 'and the player stands where the dock says they do', JSON.stringify(own));
  check(stage.first?.top >= stage.tabs?.bottom && stage.batter?.top >= stage.first?.bottom && stage.podium?.bottom <= stage.sheet?.top + 1, 'clear of the tabs, the leader’s name and the list', JSON.stringify(stage));
  await page.screenshot({ path: `${SHOTS}/3-board.png` });
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// The start never gets through: the card says the week missed it, the innings counts everywhere else.
if (runs('week')) {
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
if (runs('week')) {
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

// What the race leaves on a player (Figma AB): the badge on last week's winner, the count for good, this week on My profile.
if (runs('crown')) {
  const winner = handleOf(rivals[1].id), who = `Kin${run}`, { id: me } = await seed(who, 90, 2);
  await post('/api/score', { playerId: rivals[1].id, name: `Riy${run}`, avatar: 2, innings: blastOf(130) });
  const reign = (context, handle) => context.route(url => url.pathname === '/api/board' && url.searchParams.has('week') && !url.searchParams.has('player') && !url.searchParams.has('ago'), async route => {
    const answer = await route.fetch(), body = await answer.json();
    body.last = { week: '', winner: handle, name: 'Riya', avatar: 1, points: 454, reason: null, podium: [], ranked: 5, crownable: 3, at: 0 };
    await route.fulfill({ response: answer, json: body });
  });
  const count = (context, handle) => context.route(url => url.pathname === '/api/profile' && url.searchParams.get('handle') === handle, async route => {
    const answer = await route.fetch();
    await route.fulfill({ response: answer, json: { ...await answer.json(), crowns: 3, top3: 6 } });
  });
  // Somebody else is last week's Slogger.
  {
    const { context, page, errors } = await crease(who, me, '', null, async on => { await reign(on, winner); await count(on, winner); });
    await page.evaluate(() => document.getElementById('cover-profile').click());
    await page.waitForSelector('#mp-week-open', { timeout: 10_000 }).catch(() => {});
    const card = await page.locator('#mp-week-open').innerText().catch(() => '');
    check(/#\d+ this week · \d+ pts/.test(card) && /1 of 5 · .+ left/.test(card), 'My profile has this week: the place, the points and the best five', card);
    check(!(await page.locator('.mp-page .crown-mark, .mp-page .wk-honours').count()), 'and no badge or count for a player who has won nothing');
    await page.locator('#mp-week-open').click();
    check(await page.waitForSelector('.lb-screen.is-week', { timeout: 20_000 }).then(() => true, () => false), 'the card opens the weekly board');
    await page.waitForTimeout(600);
    check(!(await page.locator('.lb-screen.is-week .crown-mark').count()), 'where the crown is on top and there is no badge');
    await page.locator('#board-close').click();
    check(await page.waitForSelector('#mp-week-open', { timeout: 5000 }).then(() => true, () => false), 'and its back key is My profile again');
    await page.locator('#stats-back').click();
    await page.evaluate(() => document.getElementById('board').click());
    const row = page.locator(`.lb-screen [data-handle="${winner}"]`).first();
    await row.locator('.crown-mark').waitFor({ timeout: 8000 }).catch(() => {});
    // In the top three their face is on the podium and again on the chip it folds to.
    const whose = await page.locator('.lb-screen .crown-mark').evaluateAll(all => all.map(one => one.closest('[data-handle]')?.dataset.handle));
    check(whose.length > 0 && whose.every(one => one === winner) && await row.locator('.crown-mark').count() === 1, 'the Blast’s board badges the winner’s face and nobody else’s');
    await row.click();
    await page.waitForSelector('.ps-layer .wk-honours', { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(500);
    const honours = await page.locator('.ps-layer .wk-honours').innerText().catch(() => '');
    check(/3× SLOGGER OF THE WEEK\s*TOP 3 ×6/.test(honours) && await page.locator('.ps-layer .ps-face .crown-mark').count() === 1, 'their profile: the count, and the badge on the photo', honours);
    await page.screenshot({ path: `${SHOTS}/7a-their-profile.png` });
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  }
  // The player is.
  {
    const { context, page, errors } = await crease(who, me, '&intro=duel', null, on => reign(on, handleOf(me)));
    await page.evaluate(() => document.getElementById('cover-profile').click());
    check(await page.waitForSelector('.mp-hero.is-on .ps-face .crown-mark', { timeout: 10_000 }).then(() => true, () => false), 'the winner’s own profile has the badge');
    await page.screenshot({ path: `${SHOTS}/7b-my-profile.png` });
    await page.locator('#stats-back').click();
    await page.locator('#start').click({ force: true });
    await page.waitForSelector('#mode-classic', { state: 'visible', timeout: 10_000 });
    await page.evaluate(() => { window.__cricket.introAt(0); document.getElementById('mode-classic').click(); });
    for (let i = 0; i < 40 && !await page.locator('#walkon-card').count(); i++) { await page.evaluate(() => window.__cricket.introAt(4500)); await page.waitForTimeout(250); }
    await page.waitForTimeout(900);
    const eyebrow = await page.locator('.woc-eyebrow').innerText().catch(() => '');
    check(/SLOGGER OF THE WEEK/i.test(eyebrow) && await page.locator('.woc-face .crown-mark').count() === 1, 'and their walk-on card says so, with the badge', eyebrow);
    await page.screenshot({ path: `${SHOTS}/7c-walk-on.png` });
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  }
}

// The week on Notifications (Figma AE).
if (runs('bell')) {
  const who = `Bel${run}`, { id } = await seed(who, 82, 2), above = await seed(`Abo${run}`, 85, 1);
  check(above.week?.place >= 1, 'a rival goes past the player', JSON.stringify(above.week?.place));
  const mine = await (await fetch(`${base}/api/board?week=1&player=${id}`)).json();
  check(mine.passed?.name === `Abo${run}` && !JSON.stringify(mine).includes(above.id), 'and the store says who, by handle', JSON.stringify(mine.passed));
  const bell = async page => {
    await page.waitForSelector('#start', { state: 'attached', timeout: 20_000 });
    await page.evaluate(() => document.getElementById('start').click());
    await page.waitForFunction(() => Number(document.getElementById('modes-bell-count')?.textContent) >= 1, null, { timeout: 15_000 }).catch(() => {});
  };
  const open = async page => {
    await page.evaluate(() => document.getElementById('modes-bell').click());
    await page.waitForSelector('#notices .nt-row', { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => document.querySelector('#notices [data-filter="board"]').click());
    await page.waitForTimeout(500);
  };
  const said = page => page.locator('#notices .nt-row').allInnerTexts().then(all => all.map(one => one.replace(/\s+/g, ' ')));
  // Sunday, 7 PM in India.
  {
    const ends = mine.endsAt;
    const { context, page, errors } = await crease(who, id, '', ends - 5 * 3_600_000);
    await bell(page);
    await open(page);
    const rows = await said(page);
    check(rows.some(one => one.includes(`Abo${run} surpassed you`) && one.includes(`You’re #${mine.place} ·`)), 'Notifications says who went past them this week, and where they are', rows.join(' | '));
    check(rows.some(one => new RegExp(`Final hours: (${mine.behind} pts? to|level with) #${mine.place - 1} Weekly Slogger · Ends 11:59 PM PLAY`).test(one)), 'and, from Sunday evening, what the place above takes', rows.join(' | '));
    await page.screenshot({ path: `${SHOTS}/15a-bell-sunday.png` });
    await page.locator('#notices .nt-row', { hasText: 'Final hours' }).locator('.nt-text').click();
    check(await page.waitForSelector('.lb-screen.is-week', { timeout: 20_000 }).then(() => true, () => false) && !(await page.locator('#notices .nt-row').count()), 'a tap on a row opens the weekly board');
    await page.waitForTimeout(400);
    await page.locator('#board-close').click();
    check(await page.waitForSelector('#notices:not(.hidden) .nt-filter.is-on[data-filter="board"]', { timeout: 5000 }).then(() => true, () => false), 'whose back key is Notifications again, on Board');
    await page.locator('#notices .nt-key.is-win', { hasText: 'PLAY' }).first().click();
    await page.waitForTimeout(400);
    check(await page.locator('#notices').isHidden() && await page.locator('#modes').isVisible(), 'and PLAY is Choose a mode');
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  }
  // Monday, by how last week ended: the store's answers for it stood in, and this week's as it begins.
  const started = mine.endsAt - 7 * 86_400_000, before = new Date(started - 7 * 86_400_000 + 19_800_000).toISOString().slice(0, 10);
  const monday = (place, points, winner) => context => context.route(url => url.pathname === '/api/board' && url.searchParams.has('week'), async route => {
    const url = new URL(route.request().url()), answer = await route.fetch();
    const body = await answer.json();
    if (!url.searchParams.has('player')) body.last = { week: before, winner, name: winner === handleOf(id) ? who : 'Riya', avatar: 1, points: 454, days: 3, look: null, reason: null, podium: [], ranked: 12, crownable: 3, at: 0 };
    else if (url.searchParams.has('ago')) Object.assign(body, { week: before, points, place, of: 12, days: 3, crowns: 2 });
    else Object.assign(body, { points: 0, place: null, behind: null, counted: [], today: [], passed: null });
    await route.fulfill({ response: answer, json: body });
  });
  const seen = context => context.addInitScript(week => localStorage.setItem('hitman-week-over', week), before);
  {
    const { context, page, errors } = await crease(who, id, '', started + 3_600_000, async on => { await monday(4, 248, 'riya')(on); await seen(on); });
    await bell(page);
    await page.waitForFunction(() => document.getElementById('modes-bell-count')?.textContent === '2', null, { timeout: 8000 }).catch(() => {});
    check(await page.locator('#modes-bell-count').textContent() === '2', 'Monday’s two are on the bell', await page.locator('#modes-bell-count').textContent());
    await open(page);
    const rows = await said(page);
    check(rows.length === 2 && /^Riya is Slogger of the Week Weekly Slogger · You finished #4 VIEW$/.test(rows[0].trim()) && /New week\. All start on 0\. Weekly Slogger · 6d 2[23]h left PLAY/.test(rows[1]), 'the result, then the new week', rows.join(' | '));
    await page.screenshot({ path: `${SHOTS}/15b-bell-monday.png` });
    await page.locator('#notices .nt-key', { hasText: 'VIEW' }).click();
    check(await page.waitForSelector('.lb-screen.is-week', { timeout: 5000 }).then(() => true, () => false), 'VIEW opens last week’s board');
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  }
  {
    const { context, page, errors } = await crease(who, id, '&weekbell=1', started + 3_600_000, async on => { await monday(1, 454, handleOf(id))(on); await seen(on); });
    await bell(page);
    await page.waitForTimeout(1500);
    await open(page);
    const first = page.locator('#notices .nt-row').first(), words = (await first.innerText()).replace(/\s+/g, ' ');
    check(await first.evaluate(row => row.classList.contains('is-gold')) && /You’re Slogger of the Week Weekly Slogger · Your 2nd crown SHARE/.test(words), 'the winner’s own row, on gold', words);
    await page.screenshot({ path: `${SHOTS}/15c-bell-winner.png` });
    await first.locator('.nt-key').click();
    check(await page.waitForSelector('#week-over #week-over-share, .wo-layer #week-over-share', { timeout: 15_000 }).then(() => true, () => false), 'SHARE brings back the winner’s screen, with its picture to send');
    await page.waitForTimeout(400);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    check(!(await page.locator('.wo-layer').count()) && await page.locator('#notices').isVisible(), 'and Escape goes back to Notifications');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    // `?weekbell=1`'s keys: the same, over a made-up week.
    for (const [at, words] of [[0, 'Final hours: 9 pts to #2'], [1, 'You finished #4'], [2, 'Keep your crown'], [3, 'You finished #2']]) {
      await page.evaluate(n => document.querySelectorAll('.weekend-preview button')[n].click(), at);
      await page.waitForTimeout(400);
      const rows = await said(page);
      check(rows.length === 2 && rows.join(' ').includes(words), `?weekbell=1: ${words}`, rows.join(' | '));
      await page.screenshot({ path: `${SHOTS}/15d-weekbell-${at}.png` });
    }
    await page.evaluate(() => { document.getElementById('notices-back').click(); document.querySelectorAll('.weekend-preview button')[4].click(); });
    await page.waitForTimeout(400);
    const went = (await text(page, '.ew-passed')).replace(/\s+/g, ' ').trim();
    check(went === 'Surpassed Kabir and 2 more', 'and what the one going past sees', went);
    await page.screenshot({ path: `${SHOTS}/15e-went-past.png` });
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  }
}

// The cover turns over to the week's line; Survival has no chip.
if (runs('week')) {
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
if (runs('week')) {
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

// The share pictures (Figma AC), sent through a share sheet stood in: the winner's, second's, none from fourth, and the ways on without a sheet.
if (runs('share')) {
  const sheet = async on => on.addInitScript(() => {
    window.__sent = []; window.__opened = []; window.__late = false;
    navigator.canShare = () => !window.__noFiles;
    navigator.share = async data => {
      if (window.__late) { window.__late = false; throw new DOMException('late', 'NotAllowedError'); }
      const file = data.files?.[0], bytes = file && new Uint8Array(await file.arrayBuffer());
      const picture = file && await createImageBitmap(file);
      let text = ''; for (let i = 0; bytes && i < bytes.length; i += 30000) text += String.fromCharCode(...bytes.subarray(i, i + 30000));
      window.__sent.push({ text: data.text, type: file?.type, w: picture?.width, h: picture?.height, body: btoa(text) });
    };
    window.open = url => { window.__opened.push(url); return null; };
    Object.defineProperty(navigator, 'userActivation', { get: () => ({ isActive: false }) });
  });
  const { context, page, errors } = await crease(`Sha${run}`, me.id, '&weekend=1', null, sheet);
  const keys = page.locator('.weekend-preview button');
  const sent = async n => { for (let i = 0; i < 100 && await page.evaluate(() => window.__sent.length) < n; i++) await page.waitForTimeout(200); return page.evaluate(() => window.__sent.at(-1)); };
  const up = async at => {
    await keys.nth(at).click();
    await page.waitForSelector('#week-over', { state: 'attached', timeout: 15_000 });
    await page.waitForTimeout(300);
    await page.locator('#week-over').click({ position: { x: 200, y: 300 } });
  };
  const away = async () => { await page.keyboard.press('Escape'); await page.waitForSelector('#week-over', { state: 'detached', timeout: 5000 }).catch(() => {}); };
  for (const [at, shot, words] of [[0, 'winner', /^Slogger of the Week on Hitman Cricket, 454 pts\. Beat me this week: https:\/\/hitmancricket\.in$/], [1, 'second', /^2nd in the Weekly Slogger/]]) {
    await up(at);
    await page.locator('#week-over-share').click();
    const one = await sent(at + 1);
    check(one?.type === 'image/jpeg' && one.w === 1080 && one.h === 1918 && words.test(one.text), `SHARE sends ${shot}'s picture, a story's size, with the words and the site`, JSON.stringify({ ...one, body: one?.body?.length }));
    if (one) writeFileSync(`${SHOTS}/14-card-${shot}.jpg`, Buffer.from(one.body, 'base64'));
    if (shot === 'second') await page.screenshot({ path: `${SHOTS}/14-second-keys.png` });
    await away();
  }
  // A tap the phone calls too old: nothing is saved behind the player's back, and the next tap sends it.
  await up(2);
  await page.evaluate(() => { window.__late = true; });
  await page.locator('#week-over-share').click();
  check(await page.waitForSelector('#week-over-share.is-again', { timeout: 20_000 }).then(() => true, () => false), 'a picture too late for its tap asks for the tap again');
  await page.locator('#week-over-share').click();
  check((await sent(3))?.text.startsWith('3rd in'), 'and the next one sends it');
  await away();
  await up(3);
  check(!(await page.locator('#week-over-share').count()), 'no picture from fourth down');
  await away();
  await page.evaluate(() => { window.__noFiles = true; });
  await up(0);
  await page.locator('#week-over-share').click();
  await page.waitForTimeout(500);
  const link = await page.evaluate(() => window.__opened.at(-1) ?? '');
  check(link.startsWith('https://wa.me/?text=Slogger%20of%20the%20Week'), 'where no file can leave the browser, WhatsApp with the words', link);
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// The week's end (Figma P2 to P6), put up by `?weekend=1` over a made-up week in the player's kit.
if (runs('week')) {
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
    await page.waitForSelector('#week-over', { state: 'detached', timeout: 5000 }).catch(() => {});
    check(!(await page.locator('#week-over').count()), `Escape puts it away, ${shot}`);
  }
  check(await page.evaluate(() => localStorage.getItem('hitman-week-over')) === null, 'and the preview remembers nothing');
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// Sunday night (Figma AD). This week's Monday 00:00 in India, and the next.
const ZONE = 330 * 60_000, DAY = 86_400_000, MINUTE = 60_000;
const today = Math.floor((Date.now() + ZONE) / DAY);
const opened = (today - (today + 3) % 7) * DAY - ZONE, closes = opened + 7 * DAY;
if (runs('sunday')) {
  const { context, page, errors, snap, moveTo } = await crease(`Mee${run}`, rivals[2].id, '&sunday=1', closes - 39 * MINUTE);
  await walkOut(page, snap, 'marathon');
  await page.waitForSelector('#week-late', { timeout: 8000 }).catch(() => {});
  const card = (await page.locator('#week-late').textContent().catch(() => '')).replace(/\s+/g, ' ');
  check(/SUN 11:2\d PM/.test(card) && card.includes('THIS ONE COUNTS FOR NEXT WEEK') && card.includes('11:59 PM'), 'a Marathon at 11:20 PM on Sunday is told first that it counts for next week', card);
  await page.waitForTimeout(6000);
  check((await snap()).phase === 'READY', 'and the bowler waits while the card is up', (await snap()).phase);
  check(!(await page.locator('#week-chip .wk-chip').isVisible().catch(() => false)), 'with the week’s chip out of sight');
  await page.screenshot({ path: `${SHOTS}/8-late-marathon.png` });
  await page.locator('#week-late-blast').click();
  await page.waitForTimeout(1500);
  check(!(await page.locator('#week-late').count()) && await page.evaluate(() => localStorage.getItem('hitman-last-mode')) === 'CLASSIC', 'PLAY A BLAST INSTEAD walks out to a Blast');
  await moveTo(closes - 20 * MINUTE);
  await write(page, [6, 6, 6, 6, 6, 6, 6]);
  await page.waitForTimeout(2800);
  const chip = await text(page, '#week-chip');
  check(/Finish by 11:59 PM to count this week · 1[89]m/.test(chip) && await page.locator('#week-chip .is-late').count() === 1, 'from 11:30 PM the chip says when to finish by, in red', chip);
  const wide = await page.evaluate(() => { const at = sel => document.querySelector(sel).getBoundingClientRect(); return { board: at('.score-bug').right, keys: at('#sound').left }; });
  check(wide.board < wide.keys, 'and it does not push the scoreboard out into the keys', JSON.stringify(wide));
  await page.screenshot({ path: `${SHOTS}/9-late-chip.png` });
  await moveTo(closes + MINUTE);
  await write(page, [1]);
  await page.waitForTimeout(400);
  check(/10 PTS/.test(await text(page, '#week-chip')), 'past midnight it is measured against the new week, from 0', await text(page, '#week-chip'));
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}
if (runs('sunday')) {
  const { context, page, errors, snap } = await crease(`Mee${run}`, rivals[2].id, '&sunday=1', closes - 30 * MINUTE);
  await walkOut(page, snap, 'marathon');
  await page.locator('#week-late-bat').click({ timeout: 8000 }).catch(() => {});
  let bowled = false;
  for (let i = 0; i < 60 && !bowled; i++) { bowled = (await snap()).phase !== 'READY'; await page.waitForTimeout(250); }
  check(bowled && !(await page.locator('#week-late').count()), 'BAT THE MARATHON ANYWAY goes on, and nobody is stopped');
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}
if (runs('sunday')) {
  const { context, page, errors } = await crease(`Mee${run}`, rivals[2].id, '', closes + 20_000);
  await page.locator('#start').click({ force: true });
  await page.waitForSelector('#modes-week.is-ranked', { timeout: 15_000 }).catch(() => {});
  const card = await page.locator('#modes-week').textContent();
  check(card.includes('CLOSED') && card.includes('12:02 AM'), 'the card on Choose a mode says the week is closed', card.replace(/\s+/g, ' '));
  await page.locator('#modes-week').screenshot({ path: `${SHOTS}/10-closed-card.png` });
  await page.locator('#modes-week-open').click({ force: true });
  await page.waitForSelector('.lb-screen.is-closing .lb-banner.is-red', { timeout: 10_000 }).catch(() => {});
  const board = (await page.locator('#board-overlay').textContent()).replace(/\s+/g, ' ');
  check(board.includes('THE WEEK IS CLOSED') && board.includes('Slogger of the Week at 12:02 AM') && board.includes('PLAY THE NEW WEEK') && /The week is closed · you’re #\d/.test(board), 'the board between midnight and 12:02', board.slice(0, 400));
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${SHOTS}/11-closed-board.png` });
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}
// The board left open over midnight closes by itself.
if (runs('sunday')) {
  const { context, page, errors } = await crease(`Mee${run}`, rivals[2].id, '', closes - 25_000);
  await page.locator('#start').click({ force: true });
  await page.waitForSelector('#modes-week.is-ranked', { timeout: 15_000 }).catch(() => {});
  await page.locator('#modes-week-open').click({ force: true });
  await page.waitForSelector('.lb-screen.is-week', { timeout: 8000 }).catch(() => {});
  const before = await page.locator('.lb-screen.is-closing').count();
  await page.waitForSelector('.lb-screen.is-closing', { timeout: 40_000 }).catch(() => {});
  check(!before && await page.locator('.lb-screen.is-closing').count() === 1, 'the board left open says the week is closed as midnight goes by', String(before));
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}
// An innings begun two minutes before this week opened and finished four minutes into it.
if (runs('sunday')) {
  const { context, page, errors, snap, moveTo } = await crease(`Kab${run}`, rivals[0].id, '', opened - 2 * MINUTE);
  await walkOut(page, snap);
  await write(page, Array(10).fill(4));
  await moveTo(opened + 4 * MINUTE);
  await write(page, Array(20).fill(4));
  await page.waitForSelector('#week-end .ew-big', { timeout: 20_000 }).catch(() => {});
  const end = await page.locator('#week-end').textContent();
  check(end.includes('NEW WEEK') && /ENDED 12:0\d AM/.test(end), 'an innings across midnight says it opened the new week', end);
  await page.locator('#week-end').scrollIntoViewIfNeeded({ timeout: 3000 }).catch(() => {});
  await page.screenshot({ path: `${SHOTS}/12-new-week.png` });
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}
if (runs('sunday')) {
  const { context, page, errors } = await crease(`You${run}`, me.id, '&sunday=1');
  const keys = page.locator('.weekend-preview button');
  check(await keys.count() === 5, '?sunday=1 has a key a moment', String(await keys.count()));
  const want = [['late-marathon', '#week-late', /BAT THE MARATHON ANYWAY/], ['late-super10', '#week-late', /BAT SUPER10 ANYWAY/], ['chip', '#sunday-piece', /Finish by 11:59 PM/], ['board', '.lb-screen.is-closing', /THE WEEK IS CLOSED/], ['end', '#sunday-piece', /NEW WEEK.*ENDED 12:04 AM/]];
  for (const [at, [shot, sel, said]] of want.entries()) {
    await keys.nth(at).click();
    await page.waitForSelector(sel, { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(600);
    const words = (await page.locator(sel).textContent().catch(() => '')).replace(/\s+/g, ' ');
    check(said.test(words), `the preview’s ${shot}`, words.slice(0, 200));
    await page.screenshot({ path: `${SHOTS}/13-preview-${shot}.png` });
    if (sel === '#week-late') await page.locator('#week-late-bat').click();
    else if (sel === '#sunday-piece') await page.locator(sel).click({ position: { x: 200, y: 200 } });
    else await page.locator('#board-close').click();
    await page.waitForTimeout(400);
  }
  check(!errors.length, 'no page errors', errors.join(' | '));
  await context.close();
}

// The week's kits and bats: what the store counts is stood in for, the screens are the game's.
if (runs('rewards') || PART === 'unlock') {
  const who = `Kit${run}`, { id } = await seed(who, 82, 4);
  const mine = await (await fetch(`${base}/api/board?week=1&player=${id}`)).json();
  check(mine.rewards?.weeks === 0 && mine.rewards?.days === 1, 'the store’s own count: one day in, no week yet', JSON.stringify(mine.rewards));
  // Somebody well past what they will make: an innings that takes the top of the board leaves what it unlocks in the room.
  await post('/api/score', { playerId: rivals[0].id, name: `Kab${run}`, avatar: 1, innings: blastOf(150) });
  const look = page => page.evaluate(() => window.__cricket.snapshot().look);
  // The third day: that innings brings the first bat, over the end card, and EQUIP IT puts it in his hands.
  const third = async () => {
    await new Promise(done => setTimeout(done, 10_500));
    const { context, page, errors, snap } = await crease(who, id, '', null, on => on.route('**/api/innings', async route => {
      const answer = await route.fetch(), body = await answer.json();
      if (body.week?.rewards) Object.assign(body.week.rewards, { weeks: 1, days: 3 });
      await route.fulfill({ response: answer, json: body });
    }));
    await walkOut(page, snap);
    await write(page, [...Array(10).fill(4), ...Array(20).fill(0)]);
    for (let i = 0; i < 40 && (await snap()).phase !== 'INNINGS_END'; i++) await page.waitForTimeout(300);
    await page.waitForSelector('.ul-overlay.is-revealed', { timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(1200);
    const words = (await text(page, '.ul-overlay')).replace(/\s+/g, ' ');
    check(/LACED/i.test(words) && /1 week batted/.test(words) && /EQUIP IT/.test(words), 'the third day’s innings unlocks Laced', words);
    await page.screenshot({ path: `${SHOTS}/16-unlock.png` });
    await page.evaluate(() => document.getElementById('unlock-take')?.click());
    await page.waitForFunction(() => /laced/.test(window.__cricket.snapshot().look ?? ''), null, { timeout: 8000 }).catch(() => {});
    check((await look(page)).split('/')[1] === 'laced', 'EQUIP IT puts it in his hands', await look(page));
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  };
  // The winner's Monday: the end of the week, then the locker, once; and the room says till Monday.
  const monday = async () => {
    const before = new Date(mine.endsAt - 14 * 86_400_000 + 19_800_000).toISOString().slice(0, 10);
    const stand = async on => {
      await on.route(url => url.pathname === '/api/board' && url.searchParams.has('week'), async route => {
        const url = new URL(route.request().url()), answer = await route.fetch(), body = await answer.json();
        const rewards = { weeks: 1, top3: 1, crowns: 1, days: 1, week: mine.week, until: mine.endsAt + 120_000 };
        if (!url.searchParams.has('player')) body.last = { week: before, winner: handleOf(id), name: who, avatar: 4, points: 454, days: 3, look: null, reason: null, podium: [], ranked: 12, crownable: 3, at: 0 };
        else Object.assign(body, url.searchParams.has('ago') ? { week: before, points: 454, place: 1, of: 12, days: 3, crowns: 1, rewards } : { rewards });
        await route.fulfill({ response: answer, json: body });
      });
      // The weeks batted are old news: only the crown is new.
      await on.addInitScript(week => localStorage.setItem('hitman-week-over', week), before);
    };
    const { context, page, errors } = await crease(who, id, '', null, stand);
    await page.locator('#start').click({ force: true });
    await page.waitForSelector('.ul-overlay.is-revealed', { timeout: 45_000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const words = (await text(page, '.ul-overlay')).replace(/\s+/g, ' ');
    check(/SLOGGER OF THE WEEK/i.test(words) && /Supernova is yours\. All six till Monday\./.test(words) && /SUIT UP/.test(words), 'Monday, the winner: the Champion’s Locker', words);
    await page.screenshot({ path: `${SHOTS}/16b-champion.png` });
    // Put away, what the weeks and the top three brought follows it, one at a time, and then nothing.
    const followed = [];
    for (let i = 0; i < 6; i++) {
      await page.evaluate(() => document.getElementById('unlock-later')?.click());
      await page.waitForTimeout(400);
      if (!await page.waitForSelector('.ul-overlay.is-revealed', { timeout: 15_000 }).then(() => true, () => false)) break;
      followed.push(await text(page, '#unlock-words .ul-name'));
    }
    // Laced, unlocked in the other browser, comes over with the rest of the room and is not told twice; where it has not arrived yet it is.
    check(/^(LACED,)?GLITCH$/i.test(followed.join()), 'and put away, what the top three earned follows it', followed.join());
    check(!(await page.locator('.ul-overlay').count()), 'and it can be put away');
    const press = async sel => { await page.waitForSelector(sel, { timeout: 20_000 }).catch(() => {}); await page.evaluate(s => document.querySelector(s)?.click(), sel); };
    await press('#modes-dressing'); await press('#dressing-tab-weekly'); await press('#dressing-items [data-id="miami"]');
    await page.waitForTimeout(500);
    const foot = (await text(page, '#dressing-foot')).replace(/\s+/g, ' ');
    check(/TILL MONDAY/i.test(foot) && /WEAR IT/.test(foot), 'in the room the six are his to wear, till Monday', foot);
    await page.screenshot({ path: `${SHOTS}/16c-till-monday.png` });
    await press('#dressing-key');
    await page.waitForFunction(() => /miami/.test(window.__cricket.snapshot().look ?? ''), null, { timeout: 8000 }).catch(() => {});
    check(/^miami\//.test(await look(page)), 'and WEAR IT puts one on', await look(page));
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(2500);
    await page.locator('#start').click({ force: true, timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(6000);
    check(!/Champion/i.test(await text(page, '.ul-overlay')), 'the locker is shown once a week');
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  };
  // PLAY pressed while an unlock's pieces are still arriving, as on a slow phone: it never lands over the innings, and
  // plays on that innings's card instead; and that card's own answer, five seconds late, is waited for and drawn.
  const walkedOut = async () => {
    const other = `Out${run}`, { id: them } = await seed(other, 82, 4);
    const won = { weeks: 1, top3: 0, crowns: 0, days: 1, week: mine.week };
    let asked = false, arrive = () => {};
    const arrived = new Promise(done => { arrive = done; });
    await new Promise(done => setTimeout(done, 10_500));
    const { context, page, errors, snap } = await crease(other, them, '', null, async on => {
      await on.route(url => url.pathname === '/api/board' && url.searchParams.has('player') && url.searchParams.has('week'), async route => {
        const answer = await route.fetch(), body = await answer.json();
        await route.fulfill({ response: answer, json: Object.assign(body, { rewards: { ...won, until: 0 } }) });
      });
      await on.route('**/api/innings', async route => {
        const answer = await route.fetch(), body = await answer.json();
        if (body.week?.rewards) Object.assign(body.week.rewards, won);
        await new Promise(done => setTimeout(done, 5000));
        await route.fulfill({ response: answer, json: body }).catch(() => {});
      });
      await on.route(url => /\/ui\/Unlock\.ts$/.test(url.pathname), async route => { asked = true; await arrived; await route.continue(); });
    });
    // Choose a mode, left and opened again now that the week's answer is in: the unlock is asked for.
    await page.locator('#start').click({ force: true });
    await page.waitForSelector('#modes-week.is-ranked', { timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(500);
    if (!asked) { await page.keyboard.press('Escape'); await page.waitForTimeout(400); await page.evaluate(() => document.getElementById('start').click()); }
    for (let i = 0; i < 40 && !asked; i++) await page.waitForTimeout(200);
    check(asked, 'an unlock is on its way on Choose a mode');
    await page.evaluate(() => document.getElementById('mode-classic').click());
    for (let i = 0; i < 40 && (await snap()).phase !== 'READY'; i++) await page.waitForTimeout(200);
    arrive();
    let over = 0;
    for (let i = 0; i < 12; i++) { over += await page.locator('.ul-overlay').count(); await page.waitForTimeout(250); }
    check(!over && !['START', 'INNINGS_END'].includes((await snap()).phase), 'walked out before it arrived, it does not land over the innings', `${over} ${(await snap()).phase}`);
    await write(page, [...Array(10).fill(4), ...Array(20).fill(0)]);
    await page.waitForSelector('#week-end .ew-big', { timeout: 15_000 }).catch(() => {});
    check(/\+\d+/.test(await text(page, '#week-end')), 'a store that takes five seconds is still heard on the end card', await text(page, '#week-end'));
    await page.waitForSelector('.ul-overlay.is-revealed', { timeout: 30_000 }).catch(() => {});
    check(/LACED/i.test(await text(page, '.ul-overlay')), 'and the unlock plays on the card, once the innings is over', await text(page, '.ul-overlay'));
    check(!errors.length, 'no page errors', errors.join(' | '));
    await context.close();
  };
  // The locker: every tile square and inside the page, every section clear of the next.
  const locker = async () => {
    const { context, page } = await crease(who, id, '&dressing=1');
    await page.getByRole('button', { name: '6 WEEKS' }).click({ force: true });
    for (const sel of ['#dressing-tab-weekly', '#dressing-grid']) { await page.waitForSelector(sel, { state: 'attached', timeout: 20_000 }).catch(() => {}); await page.evaluate(s => document.querySelector(s)?.click(), sel); await page.waitForTimeout(300); }
    const laid = await page.evaluate(() => {
      const box = e => e.getBoundingClientRect(), root = document.querySelector('#dressing-locker'), parts = [...root.children];
      return {
        spill: root.scrollWidth - root.clientWidth,
        gaps: parts.slice(1).map((e, i) => Math.round(box(e).top - Math.max(box(parts[i]).bottom, ...[...parts[i].querySelectorAll('.wl-tile')].map(t => box(t).bottom)))),
        square: [...root.querySelectorAll('.wl-tile')].every(t => Math.abs(box(t).width - box(t).height) < 1.5), tiles: root.querySelectorAll('.wl-tile').length,
      };
    });
    check(laid.tiles > 40 && laid.spill <= 0 && laid.square && laid.gaps.every(gap => gap >= 20), 'the Weekly Locker: square tiles inside the page, room between its sections', JSON.stringify(laid));
    await page.evaluate(() => document.querySelector('.by-top3').scrollIntoView({ block: 'center' }));
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${SHOTS}/16d-locker.png` });
    await context.close();
  };
  await locker();
  await Promise.all([walkedOut(), PART === 'unlock' ? null : third().then(monday)]);
}

await browser.close();
console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
