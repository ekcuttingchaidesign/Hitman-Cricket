import type {} from '@playgama/bridge/global';
import { ON_PORTAL } from './portal.js';
import { portalStore, SAVE_KEY, type SaveSink } from './store.js';
import { onBoard } from './portal-board.js';

/**
 * The portal's side of the game: Playgama's Bridge SDK, which every portal it
 * publishes to speaks through (Playgama's own, CrazyGames, Poki and the rest).
 * Its script is the first in the page (`playgamaBridge({ mode: 'local' })` in
 * vite.config.ts, shipped inside the build), and `startBridge` is the first
 * thing `main.ts` does: the Bridge is initialised and the save read from its
 * storage before the game is imported, as its required steps ask
 * (wiki.playgama.com, Bridge SDK, API, Required steps).
 *
 * Nothing here runs off the portal build, and nothing here throws: a Bridge that
 * is missing or never answers leaves the game to play on, saving to the page's
 * own storage, which is better than a player held at a loading screen.
 */

/** How long the Bridge is given to come up before the game goes on without it. */
const INIT_WAIT_MS = 8000;

let live = false;
let readySent = false;
let audioOn = true;
let paused = false;
const audioListeners = new Set<(enabled: boolean) => void>();
const pauseListeners = new Set<(paused: boolean) => void>();

function sdk() {
  return ON_PORTAL ? (globalThis as { bridge?: typeof bridge }).bridge : undefined;
}

/** Whether the Bridge came up: what the rest of this file asks before touching it. */
export function bridgeLive() { return live; }

/**
 * Brings the Bridge up and reads the save. Resolves once the store holds what
 * the player had, so nothing the game reads afterwards sees an empty record.
 */
export async function startBridge(): Promise<void> {
  if (!ON_PORTAL) return;
  const api = sdk();
  if (api) {
    try {
      await Promise.race([
        api.initialize(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Bridge did not answer')), INIT_WAIT_MS)),
      ]);
      live = true;
    } catch { live = false; }
  }
  if (live && api) {
    // English is the game's one language (Playgama 3.4.1); the platform's is read
    // here, once, as the required steps ask, and every language falls back to it.
    document.documentElement.lang = 'en';
    void api.platform.language;
    const sink: SaveSink = { save: value => api.storage.set([SAVE_KEY], [value]) };
    let saved: unknown = null;
    try { saved = (await api.storage.get([SAVE_KEY]) as unknown[])[0] ?? null; } catch { saved = null; }
    portalStore.load(saved, sink);
    audioOn = api.platform.isAudioEnabled !== false;
    api.platform.on(api.EVENT_NAME.AUDIO_STATE_CHANGED, (enabled: boolean) => {
      audioOn = enabled !== false;
      for (const listen of audioListeners) listen(audioOn);
    });
    api.platform.on(api.EVENT_NAME.PAUSE_STATE_CHANGED, (isPaused: boolean) => {
      paused = !!isPaused;
      if (paused) portalStore.flush();
      for (const listen of pauseListeners) listen(paused);
    });
  } else {
    // No Bridge: the page's own storage, so a reload still finds the career.
    portalStore.load(readLocal(), { save: async value => { localStorage.setItem(SAVE_KEY, value); } });
  }
  // A save waiting on its timer is written before the page can go.
  addEventListener('pagehide', () => portalStore.flush());
  document.addEventListener('visibilitychange', () => { if (document.hidden) portalStore.flush(); });
}

function readLocal(): string | null {
  try { return localStorage.getItem(SAVE_KEY); } catch { return null; }
}

/** How far the load has got, 0 to 100, for the portal's own loading screen. */
export function bridgeProgress(percent: number) {
  if (live) sdk()?.setGameLoadingProgress(Math.max(0, Math.min(100, Math.round(percent))));
}

/** The first playable frame is up and the player can touch it: the portal takes its loading screen down. */
export function bridgeReady() {
  if (!live || readySent) return;
  readySent = true;
  sdk()?.platform.sendMessage('game_ready');
}

/** Whether the platform lets the game make sound now (false while it mutes it, an ad included). */
export function platformAudio() { return audioOn; }
/** Whether the platform has asked the game to pause (a hidden tab, an ad). */
export function platformPaused() { return paused; }

/** Told whenever the platform turns the game's sound on or off. */
export function onPlatformAudio(listen: (enabled: boolean) => void) { audioListeners.add(listen); }
/** Told whenever the platform asks the game to pause or lets it go on. */
export function onPlatformPause(listen: (paused: boolean) => void) { pauseListeners.add(listen); }

/**
 * An interstitial at a natural break: the end of an innings, or leaving one for
 * the modes. The Bridge decides whether one is due and keeps the interval
 * between them (Playgama's required step 7): the game never times them.
 */
export function breakAd(placement: 'innings_end' | 'to_menu') {
  const api = sdk();
  if (!live || !api?.advertisement.isInterstitialSupported) return;
  try { api.advertisement.showInterstitial(placement); } catch { /* No ad, and the game goes on. */ }
}

/** The device as the platform reports it, which decides touch or keyboard and mouse (Playgama 1.5.4). */
export function deviceType(): 'mobile' | 'tablet' | 'desktop' | 'tv' | null {
  const type = live ? sdk()?.device.type : undefined;
  return type === 'mobile' || type === 'tablet' || type === 'desktop' || type === 'tv' ? type : null;
}

/**
 * Whether the game is played by touch: the platform's device type where the Bridge
 * is up (Playgama 1.5.4: by `device.type`, never the screen's width, so a tablet held
 * sideways still swipes), and null where it is not, for the caller's own test.
 */
export function touchScheme(): boolean | null {
  const type = deviceType();
  return type === null ? null : type === 'mobile' || type === 'tablet';
}

/** One of the game's own events for the platform's analytics (`bridge.analytics.send`): a snake_case name and flat data. */
export function bridgeEvent(name: string, data: Record<string, string | number | boolean>) {
  if (!live) return;
  try { (sdk() as unknown as { analytics?: { send(name: string, data: object): void } } | undefined)?.analytics?.send(name, data); } catch { /* Analytics only. */ }
}

/** A lifecycle message for the platform's own analytics (level_started, level_completed…). */
export function bridgeMessage(message: 'level_started' | 'level_completed' | 'level_failed' | 'level_paused' | 'level_resumed') {
  if (!live) return;
  try { sdk()?.platform.sendMessage(message); } catch { /* Analytics only. */ }
}

/**
 * The portal's leaderboard (`portal-board.ts`), through the Bridge's own
 * module (Playgama 1.1.3). A platform either hands the game its rows to draw
 * (`in_game`, which the SaaS board is on Playgama), draws them itself
 * (`native`, `native_popup`), or has none: the game shows its own board only
 * for the first, and no board key at all for the last.
 */
export type BoardKind = 'in_game' | 'native' | 'native_popup' | 'none';
export function boardKind(): BoardKind {
  if (preview()) return 'in_game';
  const type = live ? sdk()?.leaderboards.type : undefined;
  return type === 'in_game' || type === 'native' || type === 'native_popup' ? type : 'none';
}

/** A finished innings' score, for the platform's board. Never rejects: a board out of reach costs the innings nothing. */
export async function postScore(id: string, score: number): Promise<boolean> {
  if (!live || boardKind() === 'none' || preview()) return false;
  try { await sdk()!.leaderboards.setScore(id, Math.max(0, Math.floor(score))); return true; } catch { return false; }
}

/** How long a board's rows are waited for before the board says it is not loading. */
const BOARD_WAIT_MS = 10_000;

export interface BridgeEntry { id: string; name: string; photo: string; score: number; rank: number }
/** The board's rows for a period, or null where the game is not given them. */
export async function readBoard(id: string, period: 'weekly' | 'permanent'): Promise<BridgeEntry[] | null> {
  const shown = preview();
  if (shown) {
    const one = (shown as Record<string, Preview>)[id] ?? shown;
    if (one.wait) await new Promise(done => setTimeout(done, one.wait));
    return one.down ? null : onBoard(one[period] ?? one.weekly ?? []);
  }
  if (!live || boardKind() !== 'in_game') return null;
  try {
    // An answer that never comes is a board not loading too, not Loading for good.
    const asked = sdk()!.leaderboards.getEntries(id, period === 'permanent' ? undefined : { period });
    const entries = await Promise.race([asked, new Promise<never>((_, no) => setTimeout(() => no(new Error(`no answer in ${BOARD_WAIT_MS}ms`)), BOARD_WAIT_MS))]);
    return onBoard((entries ?? []).map(entry => ({ id: String(entry.id ?? ''), name: String(entry.name ?? ''), photo: entry.photo ?? '', score: Number(entry.score) || 0, rank: Number(entry.rank) || 0 })));
  } catch (error) {
    // Said in the console, so a test on the QA tool can say why the board did not load.
    console.warn(`Board ${id} (${period}) not loading:`, error);
    return null;
  }
}

/** Who the platform says the player is: their id, and a name and photo where they have signed in to it. */
export function platformPlayer(): { id: string | null; name: string | null; photo: string | null } {
  const player = live ? sdk()?.player : undefined;
  return { id: player?.id ?? null, name: player?.name || null, photo: player?.photos?.[0] ?? null };
}

/**
 * Rows a check puts up in the boards' place (`window.__ssBoard`, set before the
 * page loads, `{ weekly, permanent }` for every board or keyed by a board's id, `down: true` for one that does not load and `wait` for a slow one): the local mock platform has no leaderboard, so nothing of the
 * board could be looked at off Playgama otherwise. Never set by the game.
 */
type Preview = Partial<Record<'weekly' | 'permanent', BridgeEntry[]>> & { /** The board does not load. */ down?: boolean; /** Milliseconds before it answers. */ wait?: number };
function preview(): Preview | null {
  return ON_PORTAL ? (globalThis as { __ssBoard?: Preview }).__ssBoard ?? null : null;
}
