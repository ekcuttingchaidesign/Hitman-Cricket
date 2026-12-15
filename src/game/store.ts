import { ON_PORTAL } from './portal.js';

/**
 * Where the game keeps what it remembers between visits: the career, the
 * Dressing Room's pick, the settings, which stories have been told.
 *
 * On hitmancricket.in it is the browser's own `localStorage`, asked for at the
 * moment of every call, so a browser that refuses it still throws inside the
 * caller's own `try`, as it always did. On a portal it is the portal's: Playgama
 * (rule 3.2.1) takes a game that saves anywhere but its Bridge's storage module
 * back to the developer, and the Bridge is what carries a save to the player's
 * account. There every key lives in one record held in memory (`portalStore`),
 * read once from the Bridge before the game is imported (`loadPortalStore`, from
 * `main.ts`) and written back to it as one value a moment after a change.
 *
 * The Bridge keeps its own copy in `localStorage` underneath, which is why the
 * page's `localStorage` is not swapped out for this: the Bridge would be writing
 * into itself.
 */
export interface KeyStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  key(index: number): string | null;
  readonly length: number;
}

/** The one key the whole save goes under in the Bridge's storage. */
export const SAVE_KEY = 'super-slogger-save';
/**
 * How long after the last change the save is written, so a burst of changes is
 * one write. Short: the write on leaving (`pagehide`) is the Bridge's, which
 * answers later, and a page reloaded within a second and a half of WEAR IT lost
 * the pick (Playgama QA of v23).
 */
export const SAVE_AFTER_MS = 300;

/** What the portal's save is sent to: the Bridge's storage, or a stand-in in the tests. */
export interface SaveSink { save(value: string): Promise<unknown> }

/**
 * The portal's store: the record in memory, the reads answered from it at once,
 * and every change written back as the whole record once changes stop for
 * `SAVE_AFTER_MS`, or straight away when the page is hidden or left
 * (`flushPortalStore`). A write that changes nothing writes nothing: the game
 * writes the player id back on every load, and that is not progress.
 */
export class PortalStore implements KeyStore {
  private entries = new Map<string, string>();
  private sink: SaveSink | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private dirty = false;

  /** The saved record, as the Bridge handed it back (a JSON object of strings), and where changes go. */
  load(saved: unknown, sink: SaveSink | null) {
    this.entries.clear();
    const record = typeof saved === 'string' ? parse(saved) : saved;
    if (record && typeof record === 'object') {
      for (const [key, value] of Object.entries(record as Record<string, unknown>)) {
        if (typeof value === 'string') this.entries.set(key, value);
      }
    }
    this.sink = sink;
  }

  get length() { return this.entries.size; }
  key(index: number) { return [...this.entries.keys()][index] ?? null; }
  getItem(key: string) { return this.entries.get(key) ?? null; }

  setItem(key: string, value: string) {
    const text = String(value);
    if (this.entries.get(key) === text) return;
    this.entries.set(key, text);
    this.changed();
  }

  removeItem(key: string) {
    if (this.entries.delete(key)) this.changed();
  }

  /** The record as it is written: one JSON object of every key. */
  snapshot(): string { return JSON.stringify(Object.fromEntries(this.entries)); }

  /** Writes now whatever has changed since the last write. */
  flush() {
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    if (!this.dirty || !this.sink) return;
    this.dirty = false;
    void this.sink.save(this.snapshot()).catch(() => { this.dirty = true; });
  }

  private changed() {
    this.dirty = true;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => this.flush(), SAVE_AFTER_MS);
  }
}

function parse(text: string): unknown {
  try { return JSON.parse(text); } catch { return null; }
}

/** The browser's own, asked for on every call. */
const browserLocal: KeyStore = {
  getItem: key => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
  removeItem: key => localStorage.removeItem(key),
  key: index => localStorage.key(index),
  get length() { return localStorage.length; },
};
const browserSession: KeyStore = {
  getItem: key => sessionStorage.getItem(key),
  setItem: (key, value) => sessionStorage.setItem(key, value),
  removeItem: key => sessionStorage.removeItem(key),
  key: index => sessionStorage.key(index),
  get length() { return sessionStorage.length; },
};

/** The portal's save, one record. */
export const portalStore = new PortalStore();
/** What a portal keeps for this page only: never written anywhere, since the portal allows nowhere. */
const portalSession = new PortalStore();

/** What is kept between visits. */
export const gameStore: KeyStore = ON_PORTAL ? portalStore : browserLocal;
/** What is kept for this tab's visit only. */
export const tabStore: KeyStore = ON_PORTAL ? portalSession : browserSession;

/** Writes the portal's save now, if anything is waiting: the page is being hidden or left. */
export function flushPortalStore() { portalStore.flush(); }
