/**
 * The January update, driven in a real browser: the notice on Choose a mode and
 * the three cards of its story (`src/ui/RenameStory.ts`, `src/game/rename.ts`).
 *
 *   VITE_SHOW_SURVIVE=1 npx vite --port 5201 &
 *   CHROMIUM_PATH=/opt/pw-browsers/chromium node scripts/rename-check.mjs http://127.0.0.1:5201
 *   SHOTS=dir  photographs each card, the entrance of the first, and the notice
 *
 * It keeps to its own browser's storage and writes nothing else. The page's
 * clock is the check's, set inside January and stopped before the stories
 * open, so a card moves on only when it is wound; what CSS animates is held
 * at a moment by its own clock instead.
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';

const base = (process.argv[2] ?? 'http://127.0.0.1:5201').replace(/\/$/, '');
const SHOTS = process.env.SHOTS;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let failures = 0;
const check = (ok, what, detail) => {
  console.log(`${ok ? '  ok  ' : ' FAIL '} ${what}${ok || detail === undefined ? '' : `\n        ${JSON.stringify(detail)}`}`);
  if (!ok) failures++;
};
const errors = [];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

/** A browser of its own on `date`, with what `seed` puts in its storage before the game reads it. */
async function visit({ date = '2027-01-05T10:00:00+05:30', size = [402, 874], still = false, seed = {} } = {}) {
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: SHOTS ? 2 : 1, isMobile: true, hasTouch: true, reducedMotion: still ? 'reduce' : 'no-preference' });
  await context.addInitScript(held => {
    for (const [key, value] of Object.entries({ 'hitman-shots-intro': 'done', 'hitman-knockout-rules': 'done', ...held })) if (localStorage.getItem(key) === null) localStorage.setItem(key, value);
  }, seed);
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date(date) });
  const wind = async (ms, draw = 200) => { await page.clock.fastForward(ms); await page.waitForTimeout(draw); };
  const come = async () => {
    await page.goto(`${base}/?private=0&intro=0`, { waitUntil: 'load' });
    await wind(3000, 500);
    for (let tries = 0; ; tries++) { try { await page.clock.pauseAt(await page.evaluate(() => Date.now()) + 250); break; } catch (error) { if (tries > 8) throw error; } }
  };
  /** PLAY pressed, and whatever it opens given its moment. */
  const press = async () => { await page.click('#start'); for (let i = 0; i < 15 && !(await page.$('.whatsnew-sheet')); i++) await page.clock.runFor(100); };
  /** Every CSS animation on the card held at `ms`, or let run to its end. */
  const hold = ms => page.evaluate(t => { for (const one of document.getAnimations()) { const end = one.effect?.getComputedTiming().endTime; if (t !== null) { one.pause(); one.currentTime = t; } else if (Number.isFinite(end)) one.finish(); } }, ms);
  const on = () => page.evaluate(() => {
    const sheet = document.querySelector('.whatsnew-sheet'), text = sel => sheet?.querySelector(sel)?.textContent.trim() ?? null;
    return { scene: sheet?.dataset.scene ?? null, title: text('.kos-title'), eyebrow: text('.kos-eyebrow'), bars: sheet?.querySelectorAll('.whatsnew-bar').length ?? 0,
      held: !!sheet?.querySelector('.whatsnew-bar.is-held'), address: text('.rn-address'), got: text('#whatsnew-got'), leave: document.getElementById('whatsnew-done')?.getAttribute('aria-label') ?? null,
      name: text('.st-card-name b'), mode: text('.st-card-name small'), runs: text('.st-card-figure b'), ticks: [...(sheet?.querySelectorAll('.rn-stays li') ?? [])].map(li => li.textContent.trim()) };
  });
  const under = () => page.evaluate(() => {
    const up = id => { const n = document.getElementById(id); return !!n && !n.closest('.hidden') && n.getBoundingClientRect().height > 0; };
    return { modes: up('modes'), story: !document.getElementById('whatsnew-overlay').classList.contains('hidden'), notice: up('modes-notice'), recap: up('modes-recap'), knockout: up('mode-knockout-card'), seen: localStorage.getItem('hitman-whatsnew') };
  });
  const tap = async x => { const b = await page.locator('.whatsnew-sheet').boundingBox(); await page.touchscreen.tap(b.x + b.width * x, b.y + b.height * .42); await page.waitForTimeout(80); };
  const shot = async name => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` }); };
  /** Everything on the card inside its sheet, and nothing the words run into. */
  const fits = () => page.evaluate(() => {
    const box = sel => document.querySelector(sel)?.getBoundingClientRect(), sheet = box('.whatsnew-sheet'), words = box('.kos-words'), piece = box('.kos-fit > :last-child');
    return { clear: Math.round(words.top - piece.bottom), foot: Math.round(sheet.bottom - words.bottom), side: Math.round(Math.max(...[...document.querySelectorAll('.kos-mid *, .kos-words *')].filter(n => !n.closest('.st-card') && !n.matches('.rn-ball, .rn-flash, .rn-old img')).map(n => n.getBoundingClientRect().right)) - sheet.right) };
  });
  return { context, page, wind, come, press, hold, on, under, tap, shot, fits };
}

const KABIR = {
  'hitman-batter': JSON.stringify({ name: 'KABIR', avatar: 2 }), 'hitman-profile': '1',
  'hitman-career': JSON.stringify({ marathon: { innings: 31, runs: 4120, highest: 402 }, classic: { innings: 12, runs: 900 } }),
};

/** A player with a career, in the middle of January: the story whole, and the notice behind it. */
async function january() {
  const v = await visit({ seed: KABIR });
  await v.come();
  await v.press();
  let on = await v.on();
  check(on.scene === 'rename-name' && on.title === 'WE’RE CHANGING OUR NAME' && on.eyebrow === 'IMPORTANT JANUARY UPDATE' && on.bars === 3, 'PLAY stops at the January update: WE’RE CHANGING OUR NAME, the first of three', on);
  if (SHOTS) for (const ms of [600, 950, 1300, 1800, 2080, 2250]) { await v.hold(ms); await v.shot(`name-at-${ms}`); }
  await v.hold(null); await v.shot('1-name');
  await v.tap(.8);
  on = await v.on();
  check(on.scene === 'rename-address' && on.address === 'supersloggercricket.com', 'a tap moves on to the new address in a browser’s bar', on);
  await v.hold(null); await v.shot('2-address');
  await v.tap(.15);
  check((await v.on()).scene === 'rename-name', 'a tap on the left goes back');
  await v.tap(.8);
  // Left alone, it moves on by itself to the card that holds.
  await v.wind(5600);
  on = await v.on();
  check(on.scene === 'rename-stays' && on.held && on.got === 'GOT IT', 'left alone it moves on to EVERYTHING ELSE STAYS, which holds with GOT IT', on);
  check(on.name === 'KABIR' && on.runs === '4,120' && /MARATHON/.test(on.mode ?? ''), 'on the player’s own card, in the mode they bat most', on);
  check(on.ticks.length === 4, 'over four things that stay', on);
  await v.hold(null); await v.shot('3-stays');
  await v.wind(12000);
  check((await v.on()).scene === 'rename-stays', 'still there twelve seconds on');
  await v.page.click('#whatsnew-got');
  await v.wind(700);
  let now = await v.under();
  check(now.modes && !now.story && now.seen === 'rename:1', 'GOT IT goes on to Choose a mode, the showing counted once', now);
  check(now.notice && !now.recap && !now.knockout, 'where the notice stands alone under the rail, the recap’s card gone', now);
  await v.page.waitForTimeout(400); await v.shot('4-notice');
  await v.page.click('#modes-notice');
  await v.wind(200);
  on = await v.on();
  check(on.scene === 'rename-name' && on.leave === 'Close', 'the notice opens the same story', on);
  await v.page.click('#whatsnew-done');
  await v.wind(300);
  now = await v.under();
  check(now.modes && !now.story && now.seen === 'rename:1', 'and closing it is Choose a mode again, not counted as a showing', now);
  await v.come(); await v.press();
  check((await v.on()).scene === 'rename-name', 'it comes back a second time');
  await v.page.click('#whatsnew-done');
  await v.come(); await v.press(); await v.wind(700);
  now = await v.under();
  check(!now.story && now.modes && now.notice && now.seen === 'rename:2', 'and never again on its own, the notice still there', now);
  await v.context.close();
}

/** A short phone and less motion: every card whole, nothing over anything. */
async function short() {
  const v = await visit({ size: [375, 600], still: true });
  await v.come(); await v.press();
  for (const [i, scene] of ['rename-name', 'rename-address', 'rename-stays'].entries()) {
    await v.page.waitForTimeout(300);
    const on = await v.on(), fits = await v.fits();
    check(on.scene === scene && fits.clear >= 0 && fits.foot >= 0 && fits.side <= 0, `on a short phone ${scene} keeps clear of its words and the edges`, { ...on, ...fits });
    await v.shot(`short-${i + 1}`);
    if (i < 2) await v.tap(.8);
  }
  const on = await v.on();
  check(on.name === 'Guest' && on.runs === '0', 'a new player’s card is the Debutant’s', on);
  await v.context.close();
}

/** Before and after: December's last two days have it, February has Super Knockout back. */
async function dates() {
  for (const [date, told, what] of [['2026-12-30T12:00:00+05:30', true, 'on 30 December it is up already, in the recap’s place'], ['2027-02-01T00:30:00+05:30', false, 'in February it is gone, and Super Knockout’s card and story are back']]) {
    const v = await visit({ date });
    await v.come(); await v.press();
    const scene = (await v.on()).scene;
    await v.page.click('#whatsnew-done'); await v.wind(700);
    const now = await v.under();
    check((scene === 'rename-name') === told && now.notice === told && now.knockout === !told && !now.recap, what, { scene, ...now });
    await v.context.close();
  }
}

await Promise.all([january(), short(), dates()]);
check(errors.length === 0, 'nothing threw on the way', errors);
await browser.close();
console.log(`\n${failures ? `${failures} failed` : 'all good'}\n`);
if (failures) process.exitCode = 1;
