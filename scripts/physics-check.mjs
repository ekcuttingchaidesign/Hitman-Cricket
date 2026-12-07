/**
 * The baked physics, in a real browser (`?physics=1`, `src/scene/physicsTracks.ts`):
 * the wicket going as Rapier worked it out, and the helmet knocked off.
 *
 * First a Blast of yorkers left alone until he is bowled, and one of balls
 * left alone as they come, so the wicket goes more than one way: each time
 * the scene says the fall is the baked one, and it is photographed through
 * (`test-results/physics-wicket-…`), with the same ball without the switch
 * beside it for comparing. Then Test Survival on `?bouncers=1`, every ball
 * left alone so each one is on the helmet, until the helmet comes off: it
 * leaves his head, comes down on the turf, and is back on for the next ball.
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/physics-check.mjs
 */

import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_PATH || undefined;

let failures = 0;
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok || detail === undefined ? '' : `\n        ${detail}`}`);
  if (!ok) failures++;
};

await mkdir('test-results', { recursive: true });
const browser = await chromium.launch({ executablePath });

/** A page past the notices, on a clock wound by hand, walked out into `mode`. */
async function open(query, mode) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await page.addInitScript(() => {
    const day = new Date(Date.now() - 172_800_000).toISOString().slice(0, 10);
    try {
      localStorage.setItem('hitman-shots-intro', 'done');
      localStorage.setItem('hitman-seen', day);
      localStorage.setItem('hitman-whatsnew', 'rivals:9');
      localStorage.setItem('hitman-marathon-intro', 'done');
    } catch { /* Then the notices stand. */ }
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text()); });
  await page.route('**/api/board**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rows: [], cutoff: null, size: 50 }) }));
  const advance = ms => page.clock.runFor(Math.max(16, Math.round(ms)));
  const snap = () => page.evaluate(() => window.__cricket.snapshot());
  await page.clock.install();
  await page.goto(`${base}/?debug=1&${query}`, { waitUntil: 'load' });
  await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 3000);
  await advance(2500);
  await page.waitForTimeout(800);
  const anyway = page.getByRole('button', { name: /PLAY ANYWAY/i });
  if (await anyway.count()) { await anyway.first().click(); await advance(1200); }
  await page.locator('#start').click({ force: true, timeout: 15_000 });
  await advance(600);
  for (let i = 0; i < 8; i++) {
    const done = page.locator('#whatsnew-done');
    if (!(await done.count()) || !(await done.isVisible())) break;
    await done.click({ force: true, timeout: 3000 }).catch(() => {});
    await advance(400);
  }
  await page.locator(`#mode-${mode}`).click({ force: true, timeout: 15_000 });
  await advance(600);
  await page.addStyleTag({ content: '[class*=debug]{display:none!important}' });
  return { page, errors, advance, snap };
}

/** Balls left alone, each one watched to its end; `stop` says when enough has been seen. */
async function leaveUntil({ advance, snap }, stop, balls = 40) {
  for (let ball = 0; ball < balls; ball++) {
    let seen = await snap();
    for (let i = 0; i < 200 && seen.phase !== 'BALL_IN_FLIGHT'; i++) {
      if (seen.phase === 'INNINGS_END') return null;
      await advance(100); seen = await snap();
    }
    if (seen.phase !== 'BALL_IN_FLIGHT') return null;
    for (let i = 0; i < 80; i++) {
      await advance(25);
      const now = await snap();
      const got = await stop(now);
      if (got) return got;
      if (now.phase === 'READY' || now.phase === 'INNINGS_END') break;
    }
  }
  return null;
}

// ------------------------------------------------------------------ the wicket
const only = process.env.ONLY;
const falls = [];
if (only !== 'helmet') {
for (const [query, label] of [['seed=271&yorkers=1&physics=1', 'yorker'], ['seed=99&physics=1', 'left'], ['seed=99&physics=1&replay=0', 'left2']]) {
  console.log(`the wicket, ${label}`);
  const session = await open(query, 'classic');
  const { page, advance, errors } = session;
  for (let w = 0; w < (label === 'yorker' ? 1 : 3); w++) {
    const fall = await leaveUntil(session, now => now.wicketFall ? now.wicketFall : null);
    if (!fall) break;
    falls.push(fall);
    console.log(`        ${fall.fall} on stump ${fall.struck}${fall.yorker ? ' (yorker)' : ''}, baked: ${fall.baked}`);
    for (const ms of [60, 220, 600]) {
      await advance(ms === 60 ? 60 : ms === 220 ? 160 : 380);
      await page.screenshot({ path: `test-results/physics-wicket-${label}-${w}-${fall.fall}-${ms}.png` });
    }
    await advance(2000);
  }
  check(errors.length === 0, 'with nothing in the console', errors.join('\n        '));
  await page.close();
}
check(falls.length >= 2, 'the wicket went more than once', falls.length);
check(falls.every(f => f.baked), 'every time by the baked recording', JSON.stringify(falls));
check(falls.some(f => f.fall === 'uproot'), 'a yorker uproots a stump', JSON.stringify(falls.map(f => f.fall)));

// The same yorker without the switch, for holding beside it.
{
  const session = await open('seed=271&yorkers=1', 'classic');
  const fall = await leaveUntil(session, now => now.wicketFall);
  check(fall && !fall.baked, 'without the switch the wicket goes the old way', JSON.stringify(fall));
  if (fall) for (const ms of [60, 220, 600]) {
    await session.advance(ms === 60 ? 60 : ms === 220 ? 160 : 380);
    await session.page.screenshot({ path: `test-results/physics-wicket-old-${fall.fall}-${ms}.png` });
  }
  await session.page.close();
}

}

// ------------------------------------------------------------------ the helmet
// Asked for by ?actions=1's FALL, whose first fall is on the helmet: bowling
// bouncers until one lands there took longer than a software renderer has.
if (only !== 'wicket') {
  console.log('the helmet');
  const session = await open('seed=5&physics=1&actions=1', 'classic');
  const { page, advance, snap, errors } = session;
  let ready = await snap();
  for (let i = 0; i < 200 && ready.phase !== 'READY'; i++) { await advance(100); ready = await snap(); }
  await page.locator('.action-key[data-kind=fall]').click({ force: true });
  let shed = null;
  for (let i = 0; i < 40 && !shed; i++) { await advance(10); shed = (await snap()).helmetShed; }
  check(!!shed, 'a blow on the helmet knocks it off', JSON.stringify(shed));
  if (shed) {
    const heights = [], bats = [];
    for (const ms of [80, 250, 900, 1600]) {
      await advance(ms === 80 ? 80 : ms === 250 ? 170 : ms === 900 ? 650 : 700);
      const now = await snap();
      heights.push(now.helmetShed?.y); bats.push(now.batDropped?.y ?? null);
      await page.screenshot({ path: `test-results/physics-helmet-${ms}.png` });
    }
    check(heights[0] > 1, 'it leaves from his head', JSON.stringify(heights));
    check(heights[2] < .35, 'and is down on the turf', JSON.stringify(heights));
    // Felled, he lets the bat go too, and it ends flat on the turf.
    check(bats[0] === null || bats[0] > .4, 'the bat leaves his hands on the jolt', JSON.stringify(bats));
    check(bats[3] !== null && bats[3] < .08, 'and lies on the turf', JSON.stringify(bats));
    const lying = (await snap()).batDropped;
    check(lying?.stumps === 0, 'clear of his stumps all the way down', JSON.stringify(lying));
    // The next ball, or the man after him, has it on again.
    let back = await snap();
    for (let i = 0; i < 200 && back.helmetShed && back.phase !== 'INNINGS_END'; i++) { await advance(100); back = await snap(); }
    check(!back.helmetShed || back.phase === 'INNINGS_END', 'and it is back on his head for the next ball', JSON.stringify(back.helmetShed));
    check(!back.batDropped || back.phase === 'INNINGS_END', 'and the bat back in his hands', JSON.stringify(back.batDropped));
  }
  check(errors.length === 0, 'with nothing in the console', errors.join('\n        '));
  await page.close();
}

await browser.close();
console.log(failures ? `\n${failures} failed` : '\nall passed');
if (failures) process.exitCode = 1;
