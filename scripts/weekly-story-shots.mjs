/**
 * The pictures the weekly story's second card stands on (`WeekStory.ts`,
 * RUNS BECOME POINTS): the Blast's own ground by day from behind the bat, and
 * the batter hitting a straight six on it, a strip of small pictures the card
 * plays as a film. Both are the game itself, photographed on a hand-wound
 * clock on a 402 by 874 phone with everything over the 3D picture put out of
 * sight. Taken again when the ground's or the batter's look changes; it prints
 * where the strip stands on the ground, which goes into `SWING` in
 * `src/ui/WeekStory.ts`.
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/weekly-story-shots.mjs http://localhost:5201
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://localhost:5201').replace(/\/$/, '');
const out = process.argv[3] || 'src/assets/week';
/** The strip's moments, in milliseconds from the swing: the ball arriving, the bat through it, a short look at the finish, and home to his guard, where the film ends as it began. */
const MOMENTS = [-140, -80, -20, 60, 120, 180, 240, 300, 360, 440, 640, 860, 940, 1000, 1060, 1120];
/** The part of the ground he and his shadow move in, under the bowler's boots, in the phone's pixels. */
const BOX = { x: 0, y: 363, w: 288, h: 224 };

mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 402, height: 874 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
await page.addInitScript(() => {
  localStorage.setItem('hitman-shots-intro', 'done');
  localStorage.setItem('hitman-seen', '2026-10-01');
  localStorage.setItem('hitman-whatsnew', 'rivals:9');
});
await page.route('**/api/board**', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rows: [], cutoff: null, size: 50 }) }));
const advance = ms => page.clock.runFor(Math.max(16, Math.round(ms)));
const snap = () => page.evaluate(() => window.__cricket.snapshot());
await page.clock.install();
await page.goto(`${base}/?debug=1&seed=2718&straight=1&loftv=2&ground=stadium&lights=day&replay=0&catchcam=0&contact=0`, { waitUntil: 'load' });
await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 3000);
await advance(2500);
await page.waitForTimeout(800);
await page.locator('#start').click({ force: true });
await advance(600);
await page.locator('#mode-classic').click({ force: true });
await advance(600);
// Only the 3D picture: everything beside the canvas, at every level up from it, is put out of sight.
await page.addStyleTag({ content: '[class*=debug]{display:none!important}' });
await page.evaluate(() => {
  const canvas = [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  for (let node = canvas; node && node !== document.body; node = node.parentElement) {
    for (const beside of node.parentElement.children) if (beside !== node) beside.style.visibility = 'hidden';
  }
});
const shoot = async clip => (await page.screenshot(clip ? { clip } : {})).toString('base64');

let seen = await snap(), ground = null;
// The ground with the bowler at his mark and no ball in the air.
for (let i = 0; i < 300 && seen.phase !== 'BALL_IN_FLIGHT'; i++) {
  if (!ground && i > 6 && seen.phase !== 'BALL_IN_FLIGHT') ground = await shoot();
  await advance(100); seen = await snap();
}
const clip = { x: BOX.x, y: BOX.y, width: BOX.w, height: BOX.h };
const frames = [];
const before = MOMENTS.filter(ms => ms < 0), then = MOMENTS.filter(ms => ms >= 0);
for (const ms of before) {
  while (seen.contactAt - seen.elapsed > -ms + 8) { await advance(Math.min(16, seen.contactAt - seen.elapsed + ms)); seen = await snap(); }
  frames.push(await shoot(clip));
}
// The swing a straight six wants, on the ball.
await page.evaluate(() => {
  for (const type of ['keydown', 'keyup']) {
    const event = new KeyboardEvent(type, { key: 'w', bubbles: true, cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: performance.now() });
    window.dispatchEvent(event);
  }
});
let at = 0;
for (const ms of then) { await advance(ms - at); at = ms; frames.push(await shoot(clip)); }
const after = await snap();
console.log('played', after.phase);

const pack = await page.evaluate(async ({ ground, frames, w, h }) => {
  const load = async b64 => { const img = new Image(); img.src = `data:image/png;base64,${b64}`; await img.decode(); return img; };
  const webp = (canvas, q) => canvas.toDataURL('image/webp', q).split(',')[1];
  const sheet = document.createElement('canvas'), all = document.createElement('canvas');
  const scale = 1.4, fw = Math.round(w * scale), fh = Math.round(h * scale);
  sheet.width = fw * frames.length; sheet.height = fh;
  const pen = sheet.getContext('2d');
  for (const [i, one] of frames.entries()) pen.drawImage(await load(one), i * fw, 0, fw, fh);
  const img = await load(ground);
  all.width = img.width; all.height = img.height; all.getContext('2d').drawImage(img, 0, 0);
  return { sheet: webp(sheet, .8), ground: webp(all, .8) };
}, { ground, frames, w: BOX.w, h: BOX.h });
for (const [name, b64] of [['story-ground.webp', pack.ground], ['story-swing.webp', pack.sheet]]) {
  const bytes = Buffer.from(b64, 'base64');
  writeFileSync(`${out}/${name}`, bytes);
  console.log('written', `${out}/${name}`, bytes.length, 'bytes');
}
console.log('SWING', JSON.stringify({ ...BOX, frames: MOMENTS.length }));
await browser.close();
