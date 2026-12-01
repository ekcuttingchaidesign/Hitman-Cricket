/**
 * The year recap's doors, opened on the player's own year.
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/recap-door-check.mjs http://127.0.0.1:5201
 *
 * Its rule is about whose year: in December the doors open only for a player
 * whose year the store holds with an innings in it (`askYear` in `Game.ts`).
 * A new player sees Super Knockout's card under the rail and no recap story at
 * PLAY, and is not counted as told; the same player, once an innings is
 * counted, sees the recap's card in the Knockout card's place, the story at
 * PLAY, and the recap opens on their own season: their name on the season
 * card, their runs. It must run in December (the doors are shut outside it).
 * It passes `?private=0`, because headless Chromium looks like a private
 * window, and a private window counts nothing.
 */

import { chromium } from '@playwright/test';

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '');
const executablePath = process.env.CHROMIUM_PATH || undefined;
const shots = process.env.SHOTS || '';

let failures = 0;
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok || detail === undefined ? '' : `\n        ${detail}`}`);
  if (!ok) failures++;
};

const letters = n => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)]).join('');
const id = `${Date.now().toString(36)}-${letters(14)}`;
const name = `Year${letters(5)}`;

const browser = await chromium.launch({ executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await context.addInitScript(([id, name]) => {
  if (sessionStorage.getItem('seeded')) return;
  sessionStorage.setItem('seeded', '1');
  localStorage.setItem('hitman-player', id);
  localStorage.setItem('hitman-batter', JSON.stringify({ name, avatar: 2 }));
  localStorage.setItem('hitman-profile', '1');
  localStorage.setItem('hitman-shots-intro', 'done');
  localStorage.setItem('hitman-marathon-intro', 'done');
  localStorage.setItem('hitman-hurt-seen', '1');
}, [id, name]);
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const snap = () => page.evaluate(() => window.__cricket.snapshot());
const shown = sel => page.evaluate(sel => { const el = document.querySelector(sel); return !!el && !el.classList.contains('hidden') && el.getBoundingClientRect().height > 0; }, sel);
const told = () => page.evaluate(() => localStorage.getItem('hitman-whatsnew'));
const toModes = async () => {
  await page.locator('#start').click({ force: true });
  for (let i = 0; i < 40; i++) {
    if (await shown('#modes')) return 'modes';
    if (await page.locator('.whatsnew-sheet.is-recap').count()) return 'story';
    await page.waitForTimeout(250);
  }
  return 'neither';
};
const open = async () => {
  await page.goto(`${base}/?debug=1&private=0`, { waitUntil: 'load' });
  await page.waitForTimeout(2500);
  const anyway = page.getByRole('button', { name: /PLAY ANYWAY/i });
  if (await anyway.count()) { await anyway.first().click(); await page.waitForTimeout(400); }
};

// ── A player with no year ────────────────────────────────────────────────────
await open();
const first = await toModes();
check(first === 'modes', 'a player with no year goes straight to Choose a mode: no recap story', first);
check(!(await told())?.includes('recap'), 'and is not counted as told it', await told());
check(!(await shown('#modes-recap')), 'no recap card under the rail');
check(await shown('#mode-knockout-card'), 'Super Knockout\'s card stands in its slot');

// ── An innings counted ───────────────────────────────────────────────────────
await page.locator('#mode-marathon').click({ force: true });
for (let i = 0; i < 60 && (await snap()).phase !== 'READY'; i++) await page.waitForTimeout(300);
await page.evaluate(() => window.__cricket.marathon([4, 6, 1, 'W', 2, 0, 4, 'W', 6, 'W']));
const year = new Date().getFullYear();
let held = null;
for (let i = 0; i < 40; i++) {
  held = await page.evaluate(async ([base, id, year]) => (await fetch(`${base}/api/profile?recap=${year}&player=${id}`)).json(), [base, id, year]);
  if (held?.record?.innings >= 1) break;
  await page.waitForTimeout(500);
}
check(held?.record?.innings === 1 && held.record.modes?.marathon?.runs === 23, 'the store answers the player\'s own year', JSON.stringify(held?.record?.modes));
check(held?.standings?.marathon?.place >= 1 && held.standings.marathon.best === 23, 'with where their best stands', JSON.stringify(held?.standings));
const stranger = await page.evaluate(async base => (await fetch(`${base}/api/profile?recap=2026&player=nope`)).status, base);
check(stranger === 400, 'and refuses an id that is not one', String(stranger));

// ── The same player, back ────────────────────────────────────────────────────
await open();
const second = await toModes();
check(second === 'story', 'with a year, PLAY tells the recap\'s story', second);
if (shots) await page.screenshot({ path: `${shots}/story.png` });
if (second === 'story') {
  await page.locator('#whatsnew-later').click();
  for (let i = 0; i < 20 && !(await shown('#modes')); i++) await page.waitForTimeout(250);
}
check(await shown('#modes-recap'), 'the recap card is up under the rail');
check(!(await shown('#mode-knockout-card')), 'in Super Knockout\'s card\'s slot');
check(await shown('#mode-knockout-poster'), 'Super Knockout is still on the rail');
if (shots) await page.screenshot({ path: `${shots}/modes.png` });

await page.locator('#modes-recap').click();
await page.waitForSelector('.rc', { timeout: 15_000 });
const posters = await page.evaluate(() => [...document.querySelectorAll('.rc-poster')].map(p => p.dataset.poster));
check(posters[0] === 'cover' && posters.at(-1) === 'season', 'the recap opens on the player\'s own season', posters.join(' '));
const words = await page.evaluate(() => document.querySelector('.rc-poster[data-poster="season"]')?.textContent ?? '');
check(words.toUpperCase().includes(name.toUpperCase()), 'their name on the season card', words.slice(0, 120));
const runs = await page.evaluate(() => document.querySelector('.rc-poster[data-poster="runs"]')?.textContent ?? '');
check(runs.includes('23'), 'and their runs', runs.slice(0, 80));
if (shots) await page.screenshot({ path: `${shots}/recap.png` });

check(errors.length === 0, 'no errors on the page', errors.join(' | '));
await browser.close();
console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
