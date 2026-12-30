/**
 * The year recap's doors, opened on the player's own year.
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/recap-door-check.mjs http://127.0.0.1:5201
 *
 * Its rule is about whose year: in December the doors open only for a player
 * whose year the store holds past the line, five innings and fifty runs
 * (`RECAP_LINE` in `recap-door.ts`, `askYear` in `Game.ts`). Everybody is told
 * the same: a new player gets the story at PLAY and the card in Super
 * Knockout's card's slot, and both open a screen with the stumps waiting and
 * a key to play, never a recap, and nothing names a target or says later. A
 * few innings in, the screen has the batter and PLAY NOW walks out. Past the
 * line the same doors open the recap on their own season: their name on the
 * season card, their runs; after the line's cutoff (the end of 2 December
 * 2026 in India) the same five innings leave them on the not-much-yet screen
 * instead, the store having kept its verdict. It must run in
 * December (the doors are shut outside it), and takes a minute or so: the
 * store counts innings no closer than ten seconds apart.
 * The doors were shut for players on 30 December 2026 (`RECAP_LIVE` in
 * `recap-door.ts`), so it fails until that is on again: turn it on first.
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

const year = new Date().getFullYear();
const held = () => page.evaluate(async ([base, id, year]) => (await fetch(`${base}/api/profile?recap=${year}&player=${id}`)).json(), [base, id, year]);
let ended = 0;
/** One Test Marathon innings of 23 runs, written ball by ball, and waited for in the store. */
const innings = async n => {
  const wait = 10_500 - (Date.now() - ended);
  if (wait > 0) await page.waitForTimeout(wait);
  await open();
  if (await toModes() === 'story') {
    await page.locator('#whatsnew-later').click();
    for (let i = 0; i < 20 && !(await shown('#modes')); i++) await page.waitForTimeout(250);
  }
  await page.locator('#mode-marathon').click({ force: true });
  for (let i = 0; i < 60 && (await snap()).phase !== 'READY'; i++) await page.waitForTimeout(300);
  await page.evaluate(() => window.__cricket.marathon([4, 6, 1, 'W', 2, 0, 4, 'W', 6, 'W']));
  ended = Date.now();
  let now = null;
  for (let i = 0; i < 40; i++) { now = await held(); if (now?.record?.innings >= n) break; await page.waitForTimeout(500); }
  return now;
};
const early = async () => page.evaluate(() => {
  const el = document.querySelector('.recap-early .whatsnew-sheet');
  return el ? { kind: el.classList.contains('is-new') ? 'new' : el.classList.contains('is-few') ? 'few' : '?', text: el.textContent ?? '',
    stumps: !!el.querySelector('.rd-stumps'), batter: !!el.querySelector('.rd-batter') } : null;
});
const noTarget = text => !/\d+\s*\/\s*\d+|\b5 innings|\b50 runs|\d+ more/i.test(text);

// ── A new player: no innings this year ───────────────────────────────────────
const sameCard = () => page.evaluate(() => ({ text: document.getElementById('modes-recap-slot')?.innerText ?? '', play: !!document.getElementById('modes-recap-play') }));
await open();
const first = await toModes();
check(first === 'story', 'a new player is told the recap\'s story at PLAY, as everybody is', first);
check((await told())?.includes('recap'), 'and counted as told it', await told());
if (shots) await page.screenshot({ path: `${shots}/early-story.png` });
if (first === 'story') await page.locator('#whatsnew-open').click();
await page.waitForSelector('.recap-early', { timeout: 8000 }).catch(() => undefined);
const fresh = await early();
check(fresh?.kind === 'new' && fresh.stumps && !fresh.batter, 'OPEN MY RECAP opens the new player\'s screen: the stumps waiting, no batter', JSON.stringify(fresh));
check(fresh && /खाता तो/.test(fresh.text) && /PLAY YOUR FIRST INNINGS/.test(fresh.text), 'खाता तो खोलो! and PLAY YOUR FIRST INNINGS', fresh?.text.slice(0, 120));
check(fresh && noTarget(fresh.text) && !/next (year|december)|’27|comes in/i.test(fresh.text), 'naming no target and nothing about later', fresh?.text);
check(!(await page.locator('.rc').count()), 'and never a recap');
if (shots) await page.screenshot({ path: `${shots}/early-new.png` });
await page.locator('#recap-early-later').click();
for (let i = 0; i < 20 && !(await shown('#modes')); i++) await page.waitForTimeout(250);
check(!(await early()), 'LATER puts it away');
check(await shown('#modes'), 'onto Choose a mode');
check(await shown('#modes-recap'), 'where the recap card is up under the rail');
const card = await sameCard();
check(/RECAP IS HERE/.test(card.text) && !card.play && !/COMES IN|NEXT/.test(card.text), 'the same card everybody has, OPEN and all', JSON.stringify(card));
check(!(await shown('#mode-knockout-card')), 'in Super Knockout\'s card\'s slot');
if (shots) await page.screenshot({ path: `${shots}/early-modes.png` });
await page.locator('#modes-recap').click();
await page.waitForSelector('.recap-early', { timeout: 5000 }).catch(() => undefined);
check((await early())?.kind === 'new', 'the card opens the same screen');
await page.locator('#recap-early-play').click();
await page.waitForTimeout(800);
check(!(await early()) && !(await shown('#modes')) && (await snap()).mode === 'CLASSIC', 'PLAY YOUR FIRST INNINGS walks out to a Blast', JSON.stringify({ mode: (await snap()).mode }));

// ── A few innings in ─────────────────────────────────────────────────────────
const one = await innings(1);
check(one?.record?.innings === 1 && one.record.modes?.marathon?.runs === 23, 'the store answers the player\'s own year', JSON.stringify(one?.record?.modes));
check(one?.standings?.marathon?.place >= 1 && one.standings.marathon.best === 23, 'with where their best stands', JSON.stringify(one?.standings));
const stranger = await page.evaluate(async base => (await fetch(`${base}/api/profile?recap=2026&player=nope`)).status, base);
check(stranger === 400, 'and refuses an id that is not one', String(stranger));
await open();
if (await toModes() === 'story') {
  await page.locator('#whatsnew-later').click();
  for (let i = 0; i < 20 && !(await shown('#modes')); i++) await page.waitForTimeout(250);
}
for (let i = 0; i < 20 && !(await shown('#modes-recap')); i++) await page.waitForTimeout(250);
await page.locator('#modes-recap').click();
await page.waitForSelector('.recap-early', { timeout: 5000 }).catch(() => undefined);
const few = await early();
check(few?.kind === 'few' && few.batter && /अभी तो पार्टी/.test(few.text) && /PLAY NOW/.test(few.text), 'a few innings in, the card opens the screen with the batter, अभी तो पार्टी शुरू हुई है! and PLAY NOW', JSON.stringify(few)?.slice(0, 200));
check(few && noTarget(few.text) && !/next (year|december)|’27|comes in/i.test(few.text), 'and still names no target, nor later', few?.text);
if (shots) await page.screenshot({ path: `${shots}/early-few.png` });
check(!(await page.locator('.rc').count()), 'and never opens a recap');
await page.locator('#recap-early-play').click();
await page.waitForTimeout(800);
check(!(await early()) && !(await shown('#modes')) && (await snap()).mode === 'CLASSIC', 'PLAY NOW walks out to a Blast');

// ── Past the line ────────────────────────────────────────────────────────────
let past = null;
for (let n = 2; n <= 5; n++) past = await innings(n);
check(past?.record?.innings === 5 && past.record.modes?.marathon?.runs === 115, 'five innings and 115 runs in the store', JSON.stringify(past?.record?.modes));
// The line is judged at the end of 2 December 2026 in India and never again
// (`RECAP_CUTOFFS` in recap.ts): after it, a player who crosses it in December
// is still kept out, and stays on the not-much-yet screen.
if (Date.now() >= Date.UTC(2026, 11, 3) - 5.5 * 3600_000) {
  check(past?.record?.earned === false, 'past the cutoff, the store keeps the verdict it had: no recap this year', JSON.stringify({ earned: past?.record?.earned }));
  await page.evaluate(() => localStorage.removeItem('hitman-whatsnew'));
  await open();
  if (await toModes() === 'story') await page.locator('#whatsnew-open').click();
  else await page.locator('#modes-recap').click();
  await page.waitForSelector('.recap-early', { timeout: 8000 }).catch(() => undefined);
  check((await early())?.kind === 'few' && !(await page.locator('.rc').count()), 'and five innings in December still open the not-much-yet screen, never a recap', JSON.stringify(await early())?.slice(0, 120));
  check(errors.length === 0, 'no errors on the page', errors.join(' | '));
  await browser.close();
  console.log(failures ? `\n${failures} failed` : '\nall passed');
  process.exit(failures ? 1 : 0);
}
// The story was told twice already; asked again for the check, as a later update's would be.
await page.evaluate(() => localStorage.removeItem('hitman-whatsnew'));
await open();
const second = await toModes();
check(second === 'story', 'past the line, PLAY tells the recap\'s story', second);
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
const posters = await page.evaluate(() => [...document.querySelectorAll('.rc:not(.rc-still) .rc-poster')].map(p => p.dataset.poster));
check(posters[0] === 'cover' && posters.at(-1) === 'season', 'the recap opens on the player\'s own season', posters.join(' '));
const words = await page.evaluate(() => document.querySelector('.rc-poster[data-poster="season"]')?.textContent ?? '');
check(words.toUpperCase().includes(name.toUpperCase()), 'their name on the season card', words.slice(0, 120));
const runs = await page.evaluate(() => document.querySelector('.rc-poster[data-poster="runs"]')?.textContent ?? '');
check(runs.includes('115'), 'and their runs', runs.slice(0, 80));
if (shots) await page.screenshot({ path: `${shots}/recap.png` });

check(errors.length === 0, 'no errors on the page', errors.join(' | '));
await browser.close();
console.log(failures ? `\n${failures} failed` : '\nall passed');
process.exit(failures ? 1 : 0);
