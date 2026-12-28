/**
 * The charge over cover, both its versions, in a real browser: a length ball
 * on the stumps and a full meter every ball (`?charge=1`), the cover drive's
 * keys on time, played on a clock wound by hand as punch-check winds it. Each
 * goes for six out of the ground and is photographed on the way (`test-results/
 * charge-v*.png`). Then the spinner's ball, swiped at far too early: he walks
 * at it and is stumped, and stays where he was.
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/charge-check.mjs
 *
 * The stroke itself is the rig's, in `tests/step-out.test.ts`.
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

/** A page past the notices, on a clock wound by hand, at the mode picker. */
async function open(options, query) {
  const page = await browser.newPage(options);
  await page.addInitScript(() => {
    const day = new Date(Date.now() - 172_800_000).toISOString().slice(0, 10);
    try {
      localStorage.setItem('hitman-shots-intro', 'done');
      localStorage.setItem('hitman-seen', day);
      // Past the update's stories.
      localStorage.setItem('hitman-whatsnew', 'rivals:9');
    } catch { /* Then the notices stand. */ }
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) errors.push(message.text()); });
  await page.route('**/api/board**', route => route.fulfill({
    status: 200, contentType: 'application/json', body: JSON.stringify({ rows: [], cutoff: null, size: 50 }),
  }));
  const advance = ms => page.clock.runFor(Math.max(16, Math.round(ms)));
  const snap = () => page.evaluate(() => window.__cricket.snapshot());
  await page.clock.install();
  await page.goto(`${base}/?debug=1&seed=314${query}`, { waitUntil: 'load' });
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
  return { page, errors, advance, snap };
}

/**
 * Keys pressed together and let go, stamped with the page's own time: a key
 * sent the ordinary way carries the browser's real clock, which a wound clock
 * does not reach.
 */
function press(page, ...keys) {
  return page.evaluate(keys => {
    for (const type of ['keydown', 'keyup']) for (const key of keys) {
      const event = new KeyboardEvent(type, { key, bubbles: true, cancelable: true });
      Object.defineProperty(event, 'timeStamp', { value: performance.now() });
      window.dispatchEvent(event);
    }
  }, keys);
}

/** To the next ball on its way, or null when the innings is over first. */
async function nextBall({ advance, snap }) {
  let seen = await snap();
  for (let i = 0; i < 160 && seen.phase !== 'BALL_IN_FLIGHT'; i++) {
    if (seen.phase === 'INNINGS_END') return null;
    await advance(100); seen = await snap();
  }
  return seen.phase === 'BALL_IN_FLIGHT' ? seen : null;
}

/** Until the ball is played out, and what became of it. */
async function playedOut({ advance, snap }, shoot) {
  let struck = null;
  for (let i = 0; i < 60; i++) {
    await advance(50);
    const now = await snap();
    if (!struck && now.phase === 'SHOT_RESOLVE') struck = now;
    if (now.phase === 'RESULT' || now.phase === 'READY') return { ...(struck ?? now), outcome: now.outcome, shoot };
  }
  return { ...(struck ?? await snap()), shoot };
}

const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
/** `lure` is the spinner's ball, swiped at that many milliseconds from its time. */
async function innings(version, lure) {
  console.log(`version ${version}${lure ? ', beaten by the spinner' : ''}`);
  const session = await open(phone, `&chargev=${version}${lure ? '&spin=1&charge=meter' : '&charge=1'}`);
  const { page, errors, advance, snap } = session;
  await page.locator('#mode-classic').click({ force: true, timeout: 15_000 });
  await advance(600);
  await page.addStyleTag({ content: '[class*=debug]{display:none!important}' });
  let seen = null;
  for (let ball = 0; ball < 20; ball++) {
    seen = await nextBall(session);
    if (!seen || seen.chargeable) break;
    await advance(seen.contactAt - seen.elapsed - 30); await press(page, 's'); await advance(1800);
  }
  check(!!seen?.chargeable, 'a ball he can charge comes');
  if (seen?.chargeable) {
    await advance(seen.contactAt - seen.elapsed + (lure ?? 0));
    await press(page, 'w', 'd');
    const name = `test-results/charge-v${version}${lure ? '-stumped' : ''}`;
    for (let i = 0; i < 16; i++) { await page.screenshot({ path: `${name}-${String(i).padStart(2, '0')}.png` }); await advance(lure ? 150 : 100); }
    const played = await playedOut(session, version);
    console.log(`        ${played.shot} ${played.timingDelta}ms ${played.timingGrade} → ${played.outcome}`);
    check(played.shot === 'COVER_LONG_OFF', 'the cover drive\'s keys play it', played.shot);
    if (lure) check(/STUMPED|WICKET|OUT/i.test(played.outcome ?? ''), 'and he is stumped', played.outcome);
    else check(played.advance === true && /OVER COVER/.test(played.outcome ?? ''), 'and it goes out of the ground', JSON.stringify({ advance: played.advance, outcome: played.outcome }));
  }
  check(errors.length === 0, 'with nothing in the console', errors.join('\n        '));
  await page.close();
}
await Promise.all([innings(2), innings(1), innings(2, -190)]);

await browser.close();
console.log(failures ? `\n${failures} failed` : '\nall passed');
if (failures) process.exitCode = 1;
