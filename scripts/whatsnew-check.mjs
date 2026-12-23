/**
 * The update's stories, driven in a real browser.
 *
 *   npx vite --port 5199 &
 *   node scripts/whatsnew-check.mjs                    # that dev server
 *   node scripts/whatsnew-check.mjs http://…:4173      # a preview build
 *   PART=weekly node scripts/whatsnew-check.mjs        # one update's walk: cams, knockout or weekly
 *
 * Every rule this screen has is about *when* it appears — twice unasked, then
 * never; on demand from the board for ever, without spending either of the two
 * — and none of that is a thing a unit test can watch happen. It is also the
 * one screen in the game that stands between a player and the innings they came
 * for, so the way out of it is worth proving rather than assuming.
 *
 * It writes nothing but this browser's own localStorage, in a throwaway
 * profile, so it is safe to point anywhere.
 *
 * Time is driven by hand throughout. A story holds for seven seconds and then
 * moves on by itself, which is the screen working as intended and a race this
 * script cannot win: driven against the wall clock it taps a card that has
 * already moved on, and on a slow enough server it taps past the end and finds
 * the stories closed. So the page's clock is frozen and wound on where the
 * waiting is the point — which also makes the auto-advance itself something
 * that can be checked rather than something to be dodged.
 */

import { chromium } from '@playwright/test';

/**
 * The update walked first, by name (`?whatsnew=cams`): the batting cams, which
 * every build still keeps. Super Knockout's and then the Weekly Slogger's, the
 * update wherever there is a board, are walked after it, each by name and in a
 * browser of its own.
 */
const UPDATE = 'cams';

const walks = part => !process.env.PART || process.env.PART === part;

const base = (process.argv[2] ?? 'http://127.0.0.1:5199').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_PATH || undefined;

let failures = 0;
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok || detail === undefined ? '' : `\n        ${detail}`}`);
  if (!ok) failures++;
};

const browser = await chromium.launch({ executablePath });
const errors = [];

if (walks('cams')) {
const page = await browser.newPage({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
});
// Past how to hit, the coachmark before a first innings: `shots-check.mjs` is the one that looks at it.
await page.addInitScript(() => { try { localStorage.setItem('hitman-shots-intro', 'done'); } catch { /* Then it shows. */ } });
page.on('pageerror', error => errors.push(error.message));
// Twice and then never, on a clock of its own.
// After Diwali week, whose kits' stories stand in Rivals live's place until the end of 11 November.
await page.clock.install({ time: new Date('2026-11-12T10:00:00+05:30') });

/** The page's own clock, wound on, then a beat of real time to draw in. */
const tick = async (ms, draw = 200) => { await page.clock.runFor(ms); await page.waitForTimeout(draw); };
const title = () => page.$eval('.whatsnew-title', node => node.textContent.trim());
/**
 * Stops the page's clock where it stands. Its time can run past the moment
 * asked for between reading it and pausing at it, so it is read again and
 * asked for again until it holds.
 */
async function freeze() {
  for (let tries = 0; ; tries++) {
    try { await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 250); return; } catch (error) { if (tries > 8) throw error; }
  }
}
const seen = () => page.evaluate(() => localStorage.getItem('hitman-whatsnew'));
async function arrive() {
  await tick(3000, 800);
  const anyway = page.getByRole('button', { name: /PLAY ANYWAY/i });
  if (await anyway.count()) { await anyway.first().click(); await tick(1500, 400); }
}

await page.goto(`${base}/?whatsnew=${UPDATE}`, { waitUntil: 'load' });
await arrive();

// ── The first visit ────────────────────────────────────────────────────────
// From here the clock moves only when the check moves it, and it is stopped
// before the stories open rather than after. Left running, it runs on in real
// time while a slow machine draws the first story — a photograph and a blur of
// it across the screen — and a card's seven-second hold can be gone before the
// next line runs, so the check reads the second card where the first should be.
await freeze();
await page.click('#start');
let opened = false;
for (let wound = 0; wound < 6000 && !opened; wound += 100) {
  await page.clock.runFor(100);
  opened = !!(await page.$('.whatsnew-sheet'));
}
check(opened, 'the play key stops at the stories the first time');
if (!opened) { await browser.close(); process.exit(1); }

// The batting cams: one card filmed in the game through its own cameras —
// the classic view, Close, his eyes under the PRO CAM band, the sling bowler's
// three left alone — ending on the pause menu with GOT IT. The close key is the
// way out before that.
const card = () => page.evaluate(() => {
  const sheet = document.querySelector('.whatsnew-sheet');
  const said = sheet?.querySelector(`[data-say="${sheet?.dataset.beat}"] h2`);
  return { cams: !!sheet?.classList.contains('is-cams'), beat: sheet?.dataset.beat ?? null, said: said?.textContent.trim() ?? null,
    filmed: !!sheet?.classList.contains('is-filmed'), ground: !!document.getElementById('viewport')?.classList.contains('reel-on'),
    got: !!document.getElementById('whatsnew-got') && getComputedStyle(document.querySelector('.cams-foot')).opacity === '1',
    lit: [...document.querySelectorAll('.cams-lit .camera-pick')].map(b => b.textContent.trim()),
    tag: document.querySelector('.cams-pause-tag')?.textContent.trim() ?? null };
});
let now = await card();
check(now.cams && now.beat === 'intro' && now.said === 'NEW BATTING CAMS', 'it opens on the batting cams, NEW BATTING CAMS', JSON.stringify(now));
await tick(400);
now = await card();
check(now.filmed && now.ground, 'filmed in the game, the card see-through over the ground', JSON.stringify(now));
check(!now.got, 'with no GOT IT yet: the close key is the way out until the film ends', JSON.stringify(now));
// Wound on to the Close cam (winding the whole film takes minutes where the ground is drawn without a GPU).
for (let wound = 0; wound < 4000 && (await card()).beat === 'intro'; wound += 200) await page.clock.runFor(200);
now = await card();
check(now.beat === 'close' && now.said === 'BAT CLOSER', 'then BAT CLOSER on the Close cam', JSON.stringify(now));
await page.click('#whatsnew-done');
await tick(700);
// Where skipping goes is the build's: Choose a mode where there is one to
// choose, the innings where the build has chosen. Either way, somewhere.
const landed = async () => ({ hidden: await page.$eval('#whatsnew-overlay', node => node.classList.contains('hidden')),
  picked: await page.$eval('#modes', node => !node.classList.contains('hidden')),
  batting: await page.$eval('#start', node => !node.offsetParent).catch(() => true) });
const skippedTo = await landed();
check(skippedTo.hidden && (skippedTo.picked || skippedTo.batting), 'the close key goes on to Choose a mode or the innings', JSON.stringify(skippedTo));
check(await seen() === `${UPDATE}:1`, 'the showing is counted', await seen());

// ── Twice, and then never ──────────────────────────────────────────────────
// The second time with less motion asked for: no film, the card opens on its
// last beat, the pause menu with its Camera row lit, and GOT IT.
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.reload({ waitUntil: 'load' });
await arrive();
await page.click('#start');
const again = await page.waitForSelector('.is-cams', { timeout: 10_000 }).then(() => true).catch(() => false);
check(again, 'it comes back a second time, because once is missed');
await page.waitForTimeout(600);
now = await card();
check(now.beat === 'where' && now.said === 'FIND IT IN PAUSE MENU', 'with less motion, straight to FIND IT IN PAUSE MENU', JSON.stringify(now));
check(now.lit.join(' ') === 'Classic Close Pro Cam Dynamic' && now.tag === 'NEW · 4 CAMS', 'the pause menu itself, its Camera row lit under a tag', JSON.stringify(now));
check(now.got, 'and GOT IT', JSON.stringify(now));
check(!(await page.$('#whatsnew-open')) && !(await page.$('.whatsnew-cam')), 'nothing on it switches the camera');
await page.click('#whatsnew-got');
await tick(700);
const gotTo = await landed();
check(gotTo.hidden && (gotTo.picked || gotTo.batting), 'GOT IT goes on to Choose a mode or the innings', JSON.stringify(gotTo));
await page.emulateMedia({ reducedMotion: 'no-preference' });

await page.reload({ waitUntil: 'load' });
await arrive();
await page.click('#start');
await tick(800);
check(!(await page.$('.whatsnew-sheet')), 'and never again on its own');
check(await seen() === `${UPDATE}:2`, 'having been counted twice and no more', await seen());

// ── The way in for somebody who went looking ───────────────────────────────
await page.reload({ waitUntil: 'load' });
await arrive();
await page.click('#cover-board');
await tick(1200, 400);
// Since the board was redrawn the key sits under How ranking works, the (i).
await page.click('#board-info');
await tick(400);
const key = await page.$('#board-new');
check(!!key, 'the board carries a What\'s new key, under its (i)');
if (key) {
  await key.click();
  const back = await page.waitForSelector('.whatsnew-sheet', { timeout: 10_000 })
    .then(() => true).catch(() => false);
  check(back, 'which opens the same stories however many times they have been read');
  check(await page.$eval('.whatsnew-sheet', sheet => sheet.classList.contains('is-filmed')), 'filmed in the game there too, off the cover');
  check(await page.$eval('#whatsnew-done', one => one.getAttribute('aria-label')) === 'Close',
    'and its close key closes rather than going somewhere');
  await page.click('#whatsnew-done');
  await tick(500);
  check(await page.$eval('#board-overlay', node => !node.classList.contains('hidden')),
    'putting the player back on the board they came from');
  check(await seen() === `${UPDATE}:2`, 'without spending one of the two', await seen());
}

}

/**
 * A browser of its own for one update's cards, so its two showings are its
 * own, on a clock the check winds: jumped, not run, since a card's timers each
 * fire once and the ground under the stories is minutes to draw a frame at a
 * time without a GPU.
 */
async function reader(when) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => { try { localStorage.setItem('hitman-shots-intro', 'done'); } catch { /* Then it shows. */ } });
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date(when) });
  const wind = async (ms, draw = 250) => { await page.clock.fastForward(ms); await page.waitForTimeout(draw); };
  const hold = async () => { for (let tries = 0; ; tries++) { try { await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 250); return; } catch (error) { if (tries > 8) throw error; } } };
  const come = async () => {
    await wind(3000, 800);
    const anyway = page.getByRole('button', { name: /PLAY ANYWAY/i });
    if (await anyway.count()) { await anyway.first().click(); await wind(1500, 400); }
  };
  const open = async () => {
    await hold();
    await page.click('#start');
    for (let wound = 0; wound < 6000 && !(await page.$('.whatsnew-sheet')); wound += 100) await page.clock.runFor(100);
    return !!(await page.$('.whatsnew-sheet.is-ko'));
  };
  // A tap on the picture is the page's: on on the right, back on the left, whatever is drawn there.
  const tap = async (x, y = 0.45) => { const box = await page.$eval('.whatsnew-sheet', n => { const b = n.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }); await page.touchscreen.tap(box[0] + box[2] * x, box[1] + box[3] * y); await page.waitForTimeout(300); };
  const told = () => page.evaluate(() => localStorage.getItem('hitman-whatsnew'));
  return { context, page, wind, hold, come, open, tap, told };
}

// ── Super Knockout's four cards ────────────────────────────────────────────
// A browser of its own, so its two showings are its own: the mode on its
// poster, the ladder and the game's own bar climbing out of the drop, the
// rings with the tray, and a match's room, which holds with PLAY SUPER
// KNOCKOUT and LATER. The clock is the check's here too: a card's timers move
// only when it winds them, while what CSS animates runs on by itself.
if (walks('knockout')) {
  const { context, page: ko, wind, hold, come, open, tap, told: seenKo } = await reader('2026-11-24T10:00:00+05:30');
  const at = () => ko.evaluate(() => {
    const sheet = document.querySelector('.whatsnew-sheet');
    const text = sel => sheet?.querySelector(sel)?.textContent.trim() ?? null;
    return { scene: sheet?.dataset.scene ?? null, title: text('.kos-title'), eyebrow: text('.kos-eyebrow'),
      bars: sheet?.querySelectorAll('.whatsnew-bar').length ?? 0, done: sheet?.querySelectorAll('.whatsnew-bar.is-done').length ?? 0,
      held: !!sheet?.querySelector('.whatsnew-bar.is-held'), clear: !!sheet?.classList.contains('is-clear'),
      pill: text('.ko-say'), brow: text('.ko-brow'), place: `${text('.ko-place b')} ${text('.ko-place span')}`, seats: sheet?.querySelectorAll('.ko-seat').length ?? 0,
      watching: text('[data-watching]'), tray: [...(sheet?.querySelectorAll('.ko-watch-tray button') ?? [])].map(b => b.textContent).join(''),
      rings: sheet?.querySelectorAll('.ko-ring').length ?? 0, ready: sheet?.querySelectorAll('.ko-lseat.is-ready').length ?? 0,
      points: [...(sheet?.querySelectorAll('[data-points]') ?? [])].map(b => b.textContent).join(' '),
      open: text('#whatsnew-open'), later: text('#whatsnew-later') };
  });
  await ko.goto(`${base}/?whatsnew=knockout`, { waitUntil: 'load' });
  await come();
  check(await open(), 'Super Knockout: the play key stops at its stories');
  let on = await at();
  check(on.scene === 'mode' && on.title === '12 WALK OUT. 1 SURVIVES.' && on.eyebrow === 'WHAT’S NEW · SUPER KNOCKOUT', 'which open on the mode: 12 WALK OUT. 1 SURVIVES.', JSON.stringify(on));
  check(on.bars === 4 && on.done === 0 && !on.held, 'the first of four, on a bar that runs', JSON.stringify(on));
  await tap(0.8);
  on = await at();
  check(on.scene === 'cut' && on.title === 'SURVIVE THE CUT' && on.done === 1, 'a tap on the picture moves on to SURVIVE THE CUT', JSON.stringify(on));
  check(on.seats === 12 && on.pill === 'NEED 5 RUNS TO BE SAFE' && on.place === '#9 OF 10' && /^BOTTOM 2 KNOCKED OUT IN 4 BALLS$/.test(on.brow ?? ''),
    'with the game’s own bar in the drop: twelve seats, ninth of ten, NEED 5 RUNS TO BE SAFE', JSON.stringify(on));
  await wind(2700, 900);
  on = await at();
  check(on.pill === '2 RUNS CLEAR' && on.place === '#8 OF 10' && on.clear, 'which then climbs over the line: 2 RUNS CLEAR, eighth, the red edges let go', JSON.stringify(on));
  await tap(0.15);
  check((await at()).scene === 'mode', 'a tap on the left goes back a card');
  await tap(0.8); await tap(0.8);
  on = await at();
  check(on.scene === 'watch' && on.title === 'OUT EARLY? WATCH ON.' && on.rings >= 6 && on.tray === '😂🔥👏😱🦆💩',
    'then OUT EARLY? WATCH ON.: the rings and the tray’s six', JSON.stringify(on));
  check(on.watching === '1 WATCHING', 'one watching as it opens', JSON.stringify(on));
  await wind(2000);
  check((await at()).watching === '2 WATCHING', 'and a second counted in');
  // Left alone it moves on by itself, to the card that holds.
  await wind(4000, 500);
  on = await at();
  check(on.scene === 'friends' && on.title === 'PLAY WITH FRIENDS' && on.held && on.done === 3, 'left alone it moves on to PLAY WITH FRIENDS, which holds', JSON.stringify(on));
  await wind(3000);
  on = await at();
  check(on.ready === 4 && on.points === '+10 +5 +2', 'a match’s room: four friends ready, and +10, +5 and +2 for the top three', JSON.stringify(on));
  check(on.open === 'PLAY SUPER KNOCKOUT' && on.later === 'LATER', 'over PLAY SUPER KNOCKOUT and LATER', JSON.stringify(on));
  await wind(9000);
  check((await at()).scene === 'friends', 'and it is still there nine seconds on');
  check(await seenKo() === 'knockout:1', 'counted once, under its own name', await seenKo());
  await ko.click('#whatsnew-open');
  await wind(900, 500);
  const home = await ko.evaluate(() => ({ stories: document.getElementById('whatsnew-overlay').classList.contains('hidden'),
    home: !document.getElementById('knockout-home')?.classList.contains('hidden'), modes: !document.getElementById('modes').classList.contains('hidden') }));
  check(home.stories && home.home && home.modes, 'PLAY SUPER KNOCKOUT opens the Knockout home over Choose a mode', JSON.stringify(home));

  // The second showing, with less motion asked for: each card as it was drawn, and LATER.
  await ko.emulateMedia({ reducedMotion: 'reduce' });
  await ko.reload({ waitUntil: 'load' });
  await come();
  check(await open(), 'it comes back a second time');
  await tap(0.8);
  await wind(4000);
  on = await at();
  check(on.scene === 'cut' && on.pill === 'NEED 5 RUNS TO BE SAFE' && !on.clear, 'with less motion the bar stands in the drop, as drawn', JSON.stringify(on));
  await tap(0.8);
  check((await at()).watching === '2 WATCHING', 'two watching from the start');
  await tap(0.8);
  on = await at();
  check(on.scene === 'friends' && on.points === '+10 +5 +2', 'and the points stand at what they are', JSON.stringify(on));
  await ko.click('#whatsnew-later');
  await wind(700, 400);
  const later = await ko.evaluate(() => ({ stories: document.getElementById('whatsnew-overlay').classList.contains('hidden'),
    modes: !document.getElementById('modes').classList.contains('hidden'), home: !document.getElementById('knockout-home')?.classList.contains('hidden') }));
  check(later.stories && later.modes && !later.home, 'LATER goes on to Choose a mode', JSON.stringify(later));
  check(await seenKo() === 'knockout:2', 'counted twice', await seenKo());
  await ko.reload({ waitUntil: 'load' });
  await come();
  await hold();
  await ko.click('#start');
  await wind(1200);
  check(!(await ko.$('.whatsnew-sheet')), 'and never again on its own');
  await context.close();
}

// ── The Weekly Slogger's three cards ───────────────────────────────────────
// The podium over the week's days; the batting screen, its score and chip
// climbing the points table a hit at a time; and the winner, which holds with
// SEE THIS WEEK, the weekly board over Choose a mode, and LATER.
if (walks('weekly')) {
  // January, when it is the update with nothing asked for by name.
  const { context, page: wk, wind, hold, come, open, tap, told } = await reader('2027-01-05T10:00:00+05:30');
  const at = () => wk.evaluate(() => {
    const sheet = document.querySelector('.whatsnew-sheet');
    const text = sel => sheet?.querySelector(sel)?.textContent.trim() ?? null;
    const box = sel => { const b = sheet?.querySelector(sel)?.getBoundingClientRect(); return b ? { top: b.top, bottom: b.bottom, left: b.left, right: b.right } : null; };
    return { scene: sheet?.dataset.scene ?? null, title: text('.kos-title'), eyebrow: text('.kos-eyebrow'), say: text('.kos-say'),
      bars: sheet?.querySelectorAll('.whatsnew-bar').length ?? 0, done: sheet?.querySelectorAll('.whatsnew-bar.is-done').length ?? 0, held: !!sheet?.querySelector('.whatsnew-bar.is-held'),
      who: [...(sheet?.querySelectorAll('.wst-who b') ?? [])].map(b => b.textContent).join(' '), days: [...(sheet?.querySelectorAll('.wst-days li') ?? [])].map(b => b.textContent.trim()).join(''),
      score: `${text('[data-runs]')}/${text('[data-wickets]')}`, chip: text('[data-chip]'),
      undrawn: [...(sheet?.querySelectorAll('.kos-stage img,.kos-mid img') ?? [])].filter(img => img.complete && !img.naturalWidth).length,
      podium: box('.wst-podium'), daysBox: box('.wst-days'), words: box('.kos-words'), brow: box('.kos-eyebrow'), bug: box('.wst-score .score-bug'), keys: box('.wst-keys'), chipBox: box('[data-chip]'),
      open: text('#whatsnew-open'), later: text('#whatsnew-later') };
  });
  const away = () => wk.evaluate(() => { const shown = id => !document.getElementById(id)?.classList.contains('hidden'); return { stories: shown('whatsnew-overlay'), modes: shown('modes'), board: shown('board-overlay'), week: !!document.querySelector('.lb-screen.is-week') }; });

  await wk.goto(`${base}/`, { waitUntil: 'load' });
  await come();
  check(await open(), 'the Weekly Slogger: in January the play key stops at its stories with nothing asked for');
  await wk.waitForTimeout(600);
  let on = await at();
  check(on.scene === 'race' && on.title === 'A NEW RACE EVERY WEEK.' && on.eyebrow === 'WHAT’S NEW · WEEKLY SLOGGER' && on.bars === 3 && !on.held, 'which open on A NEW RACE EVERY WEEK., the first of three', JSON.stringify(on));
  check(on.who === 'KABIR YOU RIYA' && on.days === 'MTWTFSS', 'three on the podium, you among them, over the week’s seven days', JSON.stringify(on));
  check(on.podium.top >= on.brow.bottom && on.daysBox.bottom <= on.words.top, 'standing clear of the chrome and the words', JSON.stringify(on));
  await tap(0.8);
  on = await at();
  check(on.scene === 'points' && on.title === 'RUNS BECOME POINTS.' && on.score === '34/0' && on.chip === '40 runs = your first points', 'a tap moves on to RUNS BECOME POINTS., before the first hit', JSON.stringify(on));
  check(on.bug.right < on.keys.left && on.chipBox.top >= on.bug.bottom, 'the game’s scoreboard clear of its keys, the chip under it', JSON.stringify(on));
  const climbed = [];
  for (let hit = 0; hit < 4; hit++) { await wind(hit ? 900 : 1450, 60); on = await at(); climbed.push(`${on.score} ${on.chip}`); }
  check(climbed.join(' | ') === '40/0 +10 · NOW 10 PTS | 60/1 +15 · NOW 25 PTS | 80/1 +15 · NOW 40 PTS | 100/2 +15 · NOW 55 PTS', 'four hits climb the Blast’s table into the chip', climbed.join(' | '));
  await tap(0.15);
  check((await at()).scene === 'race', 'a tap on the left goes back a card');
  await tap(0.8);
  await wind(5600, 500);
  on = await at();
  check(on.scene === 'win' && on.title === 'WIN THE WEEK.' && on.held && on.done === 2, 'left alone it moves on to WIN THE WEEK., which holds', JSON.stringify(on));
  check(/^Bat on 3 days and be top on \w+day \d{1,2}:\d\d [AP]M: /.test(on.say), 'saying what winning takes and by when', on.say);
  check(on.open === 'SEE THIS WEEK' && on.later === 'LATER' && on.undrawn === 0, 'over SEE THIS WEEK and LATER, every picture drawn', JSON.stringify(on));
  await wind(9000);
  check((await at()).scene === 'win' && await told() === 'weekly:1', 'still there nine seconds on, and counted once under its own name', await told());
  await wk.click('#whatsnew-open');
  await wind(900, 900);
  let went = await away();
  check(!went.stories && went.modes && went.board && went.week, 'SEE THIS WEEK opens the weekly board over Choose a mode', JSON.stringify(went));

  // The second showing, on a short phone with less motion asked for: each card as it was drawn.
  await wk.setViewportSize({ width: 375, height: 667 });
  await wk.emulateMedia({ reducedMotion: 'reduce' });
  await wk.reload({ waitUntil: 'load' });
  await come();
  check(await open(), 'it comes back a second time');
  await wk.waitForTimeout(400);
  on = await at();
  check(on.podium.top >= on.brow.bottom && on.daysBox.bottom <= on.words.top, 'on a short phone the podium is still clear of the chrome and the words', JSON.stringify(on));
  await tap(0.8);
  await wind(3000);
  on = await at();
  check(on.score === '100/2' && on.chip === '+15 · NOW 55 PTS', 'with less motion the score and the chip stand as drawn', JSON.stringify(on));
  await tap(0.8);
  await wk.click('#whatsnew-later');
  await wind(700, 400);
  went = await away();
  check(!went.stories && went.modes && !went.board, 'LATER goes on to Choose a mode', JSON.stringify(went));
  await wk.reload({ waitUntil: 'load' });
  await come();
  await hold();
  await wk.click('#start');
  await wind(1200);
  check(!(await wk.$('.whatsnew-sheet')) && await told() === 'weekly:2', 'and never again on its own', await told());
  await context.close();
}

check(errors.length === 0, 'nothing threw on the way', errors.join(' ;; '));
await browser.close();
console.log(`\n${failures ? `${failures} failed` : 'all good'}\n`);
if (failures) process.exitCode = 1;
