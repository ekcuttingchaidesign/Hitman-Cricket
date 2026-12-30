import { track } from './analytics';
import { handleOf } from './handle';
import { browserStores, isPlayerId, mintedAt, pickPlayerId, PLAYER_KEY, type IdStore } from './identity';
import { comeBack, readTicket } from './return-ticket';

/**
 * Moving the game from one address to the next without losing anybody.
 *
 * A browser keeps what a site stores — localStorage, the cookie, IndexedDB —
 * per address, so a new address opens on an empty browser for every player who
 * has only ever played at the old one. Their rows stay on the board and their
 * names stay claimed, but the new address does not know it is them: no name, no
 * career, no key, and a player who never saved the key or set a password has no
 * way back to their own record.
 *
 * So an old address does not redirect on the server. It loads, packs up
 * everything the game ever wrote here, and hands it across in the link's
 * fragment, and the new address unpacks it before anything else reads who is
 * playing. The fragment is the one part of a link a browser never sends: not to
 * the server, not in a Referer, not to the counter. It is taken off the address
 * the moment it has been read, so the link in the history is a plain one.
 *
 * The game has had three addresses, and one setting, `VITE_HOME_ORIGIN`, says
 * which of them is home. Every page at another one goes home, whichever side of
 * it that is: before the switch somebody who has found the new address early is
 * sent back to where their record is, and after it everybody is brought
 * forward. That is one change in Vercel, both ways at once, with no moment when
 * two addresses each think the other is home. A build without the setting, or
 * with a slip in it, moves nobody.
 */

/** Every address the game has lived at, oldest first. Previews have their own and never move. */
export const HOMES = ['hitman-cricket.vercel.app', 'hitmancricket.in', 'supersloggercricket.in'] as const;
export const OLD_HOST: string = HOMES[0];
const placeOf = (host: string) => (HOMES as readonly string[]).indexOf(host);

/**
 * The address everybody is moved to, or null while nothing moves. `?move=1` is
 * the newest address whatever the setting says, for that page alone: the way to
 * walk the move on a real phone before anybody else is sent on it.
 */
export function homeOrigin(env: string | undefined = import.meta.env.VITE_HOME_ORIGIN, search: string = safeSearch()): string | null {
  if (new URLSearchParams(search).get('move') === '1') return `https://${HOMES[HOMES.length - 1]}`;
  if (!env) return null;
  try {
    const url = new URL(env), host = url.hostname.replace(/^www\./, '');
    return url.protocol === 'https:' && placeOf(host) >= 0 ? `https://${host}` : null;
  } catch { return null; }
}

/** The address printed where a player will read it — on the saved key. */
export function homeHost(origin = homeOrigin()): string {
  return origin ? new URL(origin).host : OLD_HOST;
}

/**
 * Where a page at `hostname` goes next, or null if it is home or not one of
 * these. One address at a time rather than straight there: somebody opening the
 * Vercel link has played at `hitmancricket.in` since October, and going through
 * it means the newer copy of their settings is the one that arrives.
 */
export function nextStop(hostname: string, home: string | null): string | null {
  const here = placeOf(hostname), there = home ? placeOf(new URL(home).hostname) : -1;
  if (here < 0 || there < 0 || here === there) return null;
  return `https://${HOMES[here + Math.sign(there - here)]}`;
}

/** Every key the game writes begins with this, as `fresh-start.ts` relies on too. */
const PREFIX = 'hitman-';
const CARRY = 'carry';
const HOPS = 'hops';

/** What crosses from one address to the other. */
export interface Parcel {
  /** The player id, found in whichever of the three stores held it. */
  id: string | null;
  /** Every `hitman-` key from localStorage, as it stood. */
  local: Record<string, string>;
}

/**
 * Gathers everything, without minting anything: a browser that has never been
 * here has nothing to carry, and should arrive at the new address as new.
 */
export async function packUp(stores: readonly IdStore[] = browserStores(), storage: Storage | null = safeLocal(), waitMs = 800): Promise<Parcel> {
  const local: Record<string, string> = {};
  try {
    if (storage) {
      for (let i = 0; i < storage.length; i++) {
        const key = storage.key(i);
        const value = key?.startsWith(PREFIX) ? storage.getItem(key) : null;
        if (key && value !== null) local[key] = value;
      }
    }
  } catch { /* Storage off: there is nothing in it to carry. */ }
  const found = await Promise.all(stores.map(store => within(waitMs, () => store.read())));
  const ids = found.filter(isPlayerId).sort((a, b) => mintedAt(a) - mintedAt(b) || (a < b ? -1 : a > b ? 1 : 0));
  return { id: ids[0] ?? null, local };
}

/** The longest link sent. iPhones are known to take fifty thousand characters; past that is anybody's guess. */
const LONGEST = 50_000;

/**
 * The next address's link, carrying the parcel in its fragment and how many
 * moves it has made to get there, which is what stops it going round for ever:
 * first, so that a link cut short still says it.
 *
 * Two hundred matches against friends come to more than a link should hold. The
 * longest thing kept gives way until it fits: a list by its older half (those
 * that grow are kept newest first), and anything else whole. The id, the name and the
 * key are a few dozen characters each and are never what is longest.
 */
export function forwardingAddress(origin: string, where: { pathname: string; search: string }, parcel: Parcel, hops: number): string {
  const url = new URL(where.pathname + where.search, origin);
  const local = { ...parcel.local };
  url.hash = `${HOPS}=${hops}`;
  if (!parcel.id && !Object.keys(local).length) return url.href;
  for (;;) {
    url.hash = `${HOPS}=${hops}&${CARRY}=${encode({ id: parcel.id, local })}`;
    if (url.href.length <= LONGEST || !Object.keys(local).length) return url.href;
    const longest = Object.keys(local).reduce((a, b) => (local[b].length > local[a].length ? b : a));
    const half = newerHalf(local[longest]);
    if (half) local[longest] = half; else delete local[longest];
  }
}

/** A kept list without its older half, or null if it is not one or has nothing to spare. */
function newerHalf(value: string): string | null {
  try { const list: unknown = JSON.parse(value); return Array.isArray(list) && list.length > 1 ? JSON.stringify(list.slice(0, Math.ceil(list.length / 2))) : null; } catch { return null; }
}

/** How many moves brought a link here. */
const hopsIn = (hash: string) => Number(new URLSearchParams(hash.replace(/^#/, '')).get(HOPS)) || 0;

/** The parcel a link arrived with, or null if it brought none or it will not read. */
export function parcelIn(hash: string): Parcel | null {
  const raw = new URLSearchParams(hash.replace(/^#/, '')).get(CARRY);
  if (!raw) return null;
  try {
    const held = JSON.parse(decode(raw)) as Partial<Parcel>;
    const id = isPlayerId(held.id) ? held.id : null;
    const local: Record<string, string> = {};
    if (held.local && typeof held.local === 'object') {
      for (const [key, value] of Object.entries(held.local)) {
        if (key.startsWith(PREFIX) && typeof value === 'string') local[key] = value;
      }
    }
    return { id, local };
  } catch { return null; }
}

/**
 * Whether the parcel should be unpacked over what this browser already has.
 *
 * Nearly always this browser has nothing, and it should. When it has a player
 * of its own — somebody opened a shared link to the new address before they
 * ever followed the old one — the same rule as `identity.ts` settles it: the
 * older id is the one the board is likelier to know. The name, the career and
 * the key belong to an id, so the parcel is taken whole or not at all.
 */
export function shouldUnpack(parcel: Parcel, here: string | null): boolean {
  if (!parcel.id) return !here && Object.keys(parcel.local).length > 0;
  if (!isPlayerId(here)) return true;
  if (here === parcel.id) return false;
  return mintedAt(parcel.id) < mintedAt(here) || (mintedAt(parcel.id) === mintedAt(here) && parcel.id < here);
}

/** What a page finds itself standing in, handed in whole so the tests can be a browser with three addresses. */
export interface Doorstep {
  where: { hostname: string; pathname: string; search: string; hash: string };
  /** The page this one was opened from, as the browser tells it. */
  from: string;
  home: string | null;
  stores: readonly IdStore[];
  storage: Storage | null;
  cookie: string;
  /** Opened off a home screen, as an app. */
  installed: boolean;
  /** A search engine reading the page. */
  robot: boolean;
  /** Whether an address is up and still the game's. */
  answers(origin: string): Promise<boolean>;
  /** Takes the fragment off the address, before anything else can see the key that was in it. */
  tidy(): void;
}

/**
 * Everything decided on the way in: unpack what was brought, and say where to
 * go, or null to stay and play.
 *
 * - An old address packs up and goes a step nearer home. A player Safari has
 *   forgotten is brought back off their ticket first (`return-ticket.ts`), or
 *   anybody a week away would be moved as nobody.
 * - Home, opened by somebody it does not know, asks the address before it once.
 *   A notice in the game tells players the new address, and whoever types it in
 *   rather than tapping the old link would otherwise be met as a stranger.
 * - The game on a home screen stays where it was put. It shows no address, it
 *   plays the same game off the same store, and going elsewhere opens a browser
 *   over it on an iPhone. The Vercel address is the exception: it has moved its
 *   apps on since October, so what they know is no longer all there.
 */
export async function doorstep(door: Doorstep): Promise<{ to: string | null; moved: boolean }> {
  const { where, home, stores, storage, cookie } = door;
  const parcel = parcelIn(where.hash), hops = hopsIn(where.hash);
  if (parcel || hops) door.tidy();
  const atHome = !!home && new URL(home).hostname === where.hostname;
  const moved = !!parcel && await takeIn(parcel, door, atHome);
  const stay = { to: null, moved };
  const place = placeOf(where.hostname);
  if (place < 0 || hops >= HOMES.length || (door.installed && place > 0)) return stay;
  const next = nextStop(where.hostname, home);
  if (next) {
    await comeBack(stores, cookie);
    return { to: forwardingAddress(next, where, await packUp(stores, storage), hops + 1), moved };
  }
  if (!atHome || !place || hops || door.robot || readTicket(cookie) || await whoIsHere(stores)) return stay;
  const before = `https://${HOMES[place - 1]}`;
  return await door.answers(before) ? { to: forwardingAddress(before, where, { id: null, local: {} }, 1), moved } : stay;
}

/**
 * Lays a parcel over this browser, if it may be. True where it was.
 *
 * Anybody can write a link with a parcel in it, so one that did not come from
 * the game's own addresses is taken only at home and only where there is nobody
 * to lose. And each player's parcel is looked at once: an old address goes on
 * packing the same one for as long as the link is tapped, which would undo a
 * record brought back here by a password, or somebody cleared off this device.
 * What is remembered is the handle, never the id, and it is kept outside the
 * game's own prefix so that a clean slate (`?fresh=1`) stays clean.
 */
async function takeIn(parcel: Parcel, { from, stores, storage, cookie }: Doorstep, atHome: boolean): Promise<boolean> {
  const known = await whoIsHere(stores);
  const here = known ?? readTicket(cookie)?.id ?? null;
  if (!oursAt(from) && (here || !atHome)) return false;
  const seen = seenIn(storage), handle = parcel.id && handleOf(parcel.id);
  if (handle && seen.includes(handle)) return false;
  if (handle) try { storage?.setItem(SEEN, JSON.stringify([...seen, handle].slice(-20))); } catch { /* Looked at again next time, then. */ }
  // A ticket with nothing behind it is Safari's week away: the parcel has the rest of the same player.
  if (!shouldUnpack(parcel, here) && !(parcel.id && !known && here === parcel.id)) return false;
  if (here && here !== parcel.id) clearOut(storage);
  for (const [key, value] of Object.entries(parcel.local)) {
    if (key === PLAYER_KEY) continue;
    try { storage?.setItem(key, value); } catch { /* Full or off: the id below is what matters most. */ }
  }
  if (parcel.id) await Promise.all(stores.map(store => within(1500, () => store.write(parcel.id!))));
  return true;
}

/** Whoever this browser's own stores say is playing. */
const whoIsHere = async (stores: readonly IdStore[]) => pickPlayerId(await Promise.all(stores.map(store => within(800, () => store.read()))));

/** Whether a page was opened from one of the game's own addresses. */
function oursAt(from: string): boolean {
  try { const url = new URL(from); return url.protocol === 'https:' && placeOf(url.hostname) >= 0; } catch { return false; }
}

const SEEN = 'slogger-moved-in';
function seenIn(storage: Storage | null): string[] {
  try { const held: unknown = JSON.parse(storage?.getItem(SEEN) ?? '[]'); return Array.isArray(held) ? held.filter(one => typeof one === 'string') : []; } catch { return []; }
}

/** The player being replaced, taken out whole: half of one laid over half of another is a player who exists nowhere. */
function clearOut(storage: Storage | null) {
  try {
    if (!storage) return;
    const mine = Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter((key): key is string => !!key?.startsWith(PREFIX));
    for (const key of mine) storage.removeItem(key);
  } catch { /* Storage off: there is nothing in it to take out. */ }
}

/** The file one address asks another for. `vercel.json` lets any page read it. */
export const PROOF = '/favicon.svg';

/**
 * Whether an address is up and still the game's: a page at another address can
 * read a file from it only where `vercel.json` says so, which nobody who took
 * the name after it lapsed would. Not waited on for long: whoever is asking is
 * looking at an empty screen.
 */
export async function stillOurs(origin: string, ask: (url: string, how: RequestInit) => Promise<Response> = fetch): Promise<boolean> {
  try { return (await ask(origin + PROOF, { mode: 'cors', cache: 'no-store', signal: AbortSignal.timeout(2000) })).ok; } catch { return false; }
}

const ROBOTS = /googlebot|google-inspectiontool|adsbot|mediapartners-google|bingbot|duckduckbot|yandexbot|baiduspider|applebot|lighthouse/i;

/**
 * Run before anything reads who is playing. Returns true when the page is on
 * its way out, and the caller should start nothing. Every visit comes through
 * here, so whatever goes wrong in it is let go: the game opens where it is.
 */
export async function moveHouse(): Promise<boolean> {
  try {
    const { to, moved } = await doorstep({
      where: location, from: document.referrer, home: homeOrigin(), stores: browserStores(), storage: safeLocal(), cookie: safeCookie(),
      installed: matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true,
      robot: ROBOTS.test(navigator.userAgent),
      answers: stillOurs,
      tidy: () => { try { history.replaceState(history.state, '', location.pathname + location.search); } catch { /* It stays, unread. */ } },
    });
    if (to) { location.replace(to); return true; }
    if (moved) track('moved-in', 'Player brought across from an old address');
  } catch { /* Whoever they are, they can bat. */ }
  return false;
}

function safeSearch(): string {
  try { return location.search; } catch { return ''; }
}

function safeCookie(): string {
  try { return document.cookie; } catch { return ''; }
}

function safeLocal(): Storage | null {
  try { return localStorage; } catch { return null; }
}

/** A store's answer, or null if it throws or takes longer than it is given. */
function within<T>(ms: number, act: () => T | Promise<T>): Promise<T | null> {
  return new Promise<T | null>(resolve => {
    const timer = setTimeout(() => resolve(null), ms);
    Promise.resolve().then(act).then(
      value => { clearTimeout(timer); resolve(value); },
      () => { clearTimeout(timer); resolve(null); },
    );
  });
}

/** UTF-8 safe base64url: names can be in any script. */
function encode(parcel: Parcel): string {
  const bytes = new TextEncoder().encode(JSON.stringify(parcel));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decode(raw: string): string {
  const binary = atob(raw.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)));
}
