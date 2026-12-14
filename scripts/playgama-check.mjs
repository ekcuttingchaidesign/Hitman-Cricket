// The Playgama build against the Bridge's required steps, in a real browser.
//
//   npm run build:portal
//   python3 -m http.server 5301 --directory dist-portal &
//   node scripts/playgama-check.mjs http://localhost:5301/
//
// Off a real platform the Bridge runs its mock platform, which keeps the
// storage module's data in the page's localStorage under the keys it is given.
// So the check is: the game's own keys (`hitman-…`) never reach localStorage,
// sessionStorage, a cookie or IndexedDB; the save arrives under the one Bridge
// key; game_ready goes once, after the loading screen; an innings's end asks
// for an interstitial; Esc reaches nothing; a platform pause stops the innings
// and holds the sound; and a reload brings the career back.
import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:5301/';
const SAVE_KEY = 'super-slogger-save';
const failures = [];
const check = (ok, what) => { console.log(`${ok ? '  ok  ' : '  FAIL'}  ${what}`); if (!ok) failures.push(what); };

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await context.addInitScript(() => {
  const log = window.__pg = { local: [], session: [], cookies: 0, idb: 0, messages: [], ads: [], progress: [], bootUpAtReady: null };
  const set = Storage.prototype.setItem;
  Storage.prototype.setItem = function (key, value) { (this === sessionStorage ? log.session : log.local).push(key); return set.call(this, key, value); };
  const cookie = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
  Object.defineProperty(document, 'cookie', { configurable: true, get: () => cookie.get.call(document), set: v => { log.cookies++; cookie.set.call(document, v); } });
  const open = indexedDB.open.bind(indexedDB);
  indexedDB.open = (...args) => { log.idb++; return open(...args); };
  // The Bridge logs every call it is given through console.info ("[platform] sendMessage() game_ready"):
  // read in the page, at the moment it is made.
  const info = console.info.bind(console);
  console.info = (...args) => {
    const text = args.map(String).join(' ');
    if (text.includes('PlaygamaBridge')) {
      if (/sendMessage\(\)/.test(text) && text.includes('game_ready')) { log.messages.push('game_ready'); log.bootUpAtReady = !!document.getElementById('boot'); }
      if (/showInterstitial\(\)/.test(text)) log.ads.push(text.match(/(innings_end|to_menu)/)?.[1] ?? 'unnamed');
    }
    return info(...args);
  };
  // The SDK's script is the first in the page; its instance is wrapped the moment it is there.
  const watch = setInterval(() => {
    const b = window.bridge;
    if (!b || b.__watched) return;
    b.__watched = true; clearInterval(watch);
    const progress = b.setGameLoadingProgress.bind(b);
    b.setGameLoadingProgress = p => { log.progress.push(p); return progress(p); };
  }, 0);
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));

await page.goto(`${BASE}?debug=1`);
await page.waitForFunction(() => window.__pg.messages.includes('game_ready'), null, { timeout: 60000 });
let log = await page.evaluate(() => window.__pg);
check(log.messages.filter(m => m === 'game_ready').length === 1, 'game_ready sent once');
check(log.bootUpAtReady === false, 'game_ready sent after the loading screen is gone');
check(log.progress.length > 0 && log.progress.at(-1) === 100, `loading progress reported (${log.progress.join(', ')})`);

// An innings: PLAY into the Blast, written out through the debug hook and finished.
await page.evaluate(() => { localStorage.setItem('probe', '1'); });
await page.click('#start').catch(() => {});
await page.waitForTimeout(800);
for (const id of ['#mode-classic', '#mode-blast']) if (await page.locator(id).isVisible().catch(() => false)) { await page.click(id); break; }
await page.waitForFunction(() => window.__cricket?.snapshot?.().phase && window.__cricket.snapshot().phase !== 'START', null, { timeout: 30000 }).catch(() => {});
// Esc must not pause it.
await page.waitForTimeout(1500);
const before = await page.evaluate(() => window.__cricket.snapshot().phase);
await page.keyboard.press('Escape');
await page.waitForTimeout(300);
const after = await page.evaluate(() => window.__cricket.snapshot().phase);
check(after !== 'PAUSED' || before === 'PAUSED', `Esc does nothing (${before} → ${after})`);

// The platform's pause stops the innings and holds the sound, as an ad would.
await page.evaluate(() => { const p = window.bridge.platform; const ev = window.bridge.EVENT_NAME.PAUSE_STATE_CHANGED; const host = p._platformBridge; (host?.emit ?? host?._emit)?.call(host, ev, true); });
const paused = await page.evaluate(() => window.__cricket.snapshot().phase);
check(paused === 'PAUSED', `a platform pause stops the innings on the pause sheet (${paused})`);
await page.evaluate(() => { const p = window.bridge.platform; const ev = window.bridge.EVENT_NAME.PAUSE_STATE_CHANGED; const host = p._platformBridge; (host?.emit ?? host?._emit)?.call(host, ev, false); });

await page.evaluate(() => { if (window.__cricket.snapshot().phase === 'PAUSED') document.getElementById('resume')?.click(); });
await page.evaluate(() => window.__cricket.blast?.([6, 4, 6, 1, 'W', 6, 4, 'W', 6, 'W']));
await page.evaluate(() => window.__cricket.finish());
await page.waitForFunction(() => window.__cricket.snapshot().phase === 'INNINGS_END', null, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(2500);
log = await page.evaluate(() => window.__pg);
// The mock platform supports no interstitials, and the game asks for none where none is supported
// (required step 8); on a real platform it asks here. Playgama's QA tool is where that is seen.
const supported = await page.evaluate(() => window.bridge.advertisement.isInterstitialSupported);
check(supported ? log.ads.includes('innings_end') : log.ads.length === 0, supported
  ? `an interstitial asked for at the innings' end (${log.ads.join(', ') || 'none'})`
  : 'no interstitial asked for where the platform has none');
await page.waitForTimeout(2500);

log = await page.evaluate(() => window.__pg);
const own = [...new Set(log.local)].filter(key => key !== 'probe');
console.log(`        keys written to localStorage: ${own.join(', ') || 'none'}`);
check(!own.some(key => key.startsWith('hitman-')), 'no game key written to localStorage directly');
check(log.session.length === 0, `nothing written to sessionStorage (${log.session.join(', ')})`);
check(log.cookies === 0, 'no cookie written');
check(log.idb === 0, 'IndexedDB never opened');
const saved = await page.evaluate(key => window.bridge.storage.get([key]).then(values => values[0]), SAVE_KEY);
const record = typeof saved === 'string' ? JSON.parse(saved) : saved;
check(!!record && Object.keys(record).some(key => key.startsWith('hitman-')), `the save is in the Bridge's storage (${record ? Object.keys(record).length : 0} keys)`);

// A reload finds it all again.
const career = await page.evaluate(() => window.__cricket.player());
await page.reload();
await page.waitForFunction(() => window.__pg.messages.includes('game_ready'), null, { timeout: 60000 });
const again = await page.evaluate(() => window.__cricket.player());
check(career && career === again, 'the same player after a reload');
check(errors.length === 0, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);

await browser.close();
if (failures.length) { console.log(`\n${failures.length} failed`); process.exit(1); }
console.log('\nall passed');
