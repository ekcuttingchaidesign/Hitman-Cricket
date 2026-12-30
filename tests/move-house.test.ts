import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { mintPlayerId, type IdStore } from '../src/game/identity';
import {
  doorstep, forwardingAddress, homeHost, homeOrigin, moveHouse, nextStop, OLD_HOST, packUp, parcelIn, PROOF, shouldUnpack, stillOurs, type Parcel,
} from '../src/game/move-house';
import { ticketFrom, ticketValue, TICKET } from '../src/server/return-ticket';

const vercel = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
const VERCEL = 'hitman-cricket.vercel.app';
const HITMAN = 'hitmancricket.in';
const SUPER = 'supersloggercricket.in';

const at = (ms: number, fill = 'a') => mintPlayerId(ms, n => fill.repeat(n));
const store = (held: string | null, fault?: 'hangs'): IdStore => ({
  read: () => (fault === 'hangs' ? new Promise<string | null>(() => {}) : held),
  write: () => {},
});

/** Enough of a Storage for the move to read, walk, write and clear. */
const storage = (entries: Record<string, string> = {}): Storage => {
  const held = new Map(Object.entries(entries));
  return {
    get length() { return held.size; },
    key: (i: number) => [...held.keys()][i] ?? null,
    getItem: (key: string) => held.get(key) ?? null,
    setItem: (key: string, value: string) => { held.set(key, value); },
    removeItem: (key: string) => { held.delete(key); },
    clear: () => held.clear(),
  } as Storage;
};

/**
 * A browser with a separate cupboard for every address, as a real one has, which
 * follows the game from page to page until it settles somewhere.
 */
class Browser {
  readonly sites = new Map<string, { local: Storage; database: string | null; ticket: string }>();
  /** The home each address's build was given. One deployment serves them all, so usually one answer. */
  home: (host: string) => string | null = () => `https://${SUPER}`;
  /** The address the game was put on the home screen from, when that is what is open. */
  installed = false;
  robot = false;
  sendsReferrer = true;
  down = new Set<string>();
  /** The most of a link this browser will take. */
  takes = Infinity;

  site(host: string) {
    if (!this.sites.has(host)) this.sites.set(host, { local: storage(), database: null, ticket: '' });
    return this.sites.get(host)!;
  }

  /** Somebody who has been playing at an address, as the game would have left things. */
  plays(host: string, id: string, local: Record<string, string> = {}) {
    const site = this.site(host);
    for (const [key, value] of Object.entries({ 'hitman-player': id, ...local })) site.local.setItem(key, value);
    site.database = id;
    site.ticket = `${TICKET}=${ticketValue(ticketFrom({ playerId: id, name: JSON.parse(local['hitman-batter'] ?? '{}').name ?? '', avatar: 2 })!)}`;
  }

  /** Safari after a week away: everything a script wrote is gone, and the server's cookie is not. */
  weekAway(host: string) { const site = this.site(host); site.local.clear(); site.database = null; }

  player(host: string) { return this.site(host).local.getItem('hitman-player'); }
  kept(host: string, key: string) { return this.site(host).local.getItem(key); }

  async open(link: string, referrer = '') {
    const trail: string[] = [];
    for (let url = new URL(link), from = referrer; ;) {
      trail.push(url.hostname);
      if (trail.length > 12) throw new Error(`went round and round: ${trail.join(' → ')}`);
      const site = this.site(url.hostname);
      vi.stubGlobal('localStorage', site.local);
      let tidied = false;
      const { to } = await doorstep({
        where: url, from: this.sendsReferrer ? from : '', home: homeOrigin(this.home(url.hostname) ?? undefined, url.search),
        stores: [
          { instant: true, read: () => site.local.getItem('hitman-player'), write: id => site.local.setItem('hitman-player', id) },
          { read: () => site.database, write: id => { site.database = id; } },
        ],
        storage: site.local, cookie: site.ticket, installed: this.installed, robot: this.robot,
        answers: async origin => !this.down.has(new URL(origin).hostname),
        tidy: () => { tidied = true; },
      });
      if (url.hash && !to) expect(tidied).toBe(true);
      if (!to) return { host: url.hostname, url: url.origin + url.pathname + url.search, trail };
      from = `${url.origin}/`;
      url = new URL(to.slice(0, this.takes));
    }
  }
}

afterEach(() => vi.unstubAllGlobals());

const ROHAN = { 'hitman-batter': '{"name":"रोहन","avatar":2}', 'hitman-career-key': 'yorker-sprint-cover-47', 'hitman-best': '63' };

describe('whether the move is switched on', () => {
  it('needs one of the game’s own addresses, over https, so a slip in the setting moves nobody', () => {
    for (const env of [undefined, '', 'not a url', 'http://hitmancricket.in', 'https://supersloggercricket.com', 'https://evil.example']) expect(homeOrigin(env, '')).toBeNull();
    expect(homeOrigin('https://hitmancricket.in/', '')).toBe('https://hitmancricket.in');
    expect(homeOrigin('https://supersloggercricket.in', '')).toBe('https://supersloggercricket.in');
    expect(homeOrigin('https://www.hitmancricket.in', '')).toBe('https://hitmancricket.in');
  });

  it('takes ?move=1 as the newest address, for walking the move before anybody else does', () => {
    expect(homeOrigin('https://hitmancricket.in', '?move=1')).toBe(`https://${SUPER}`);
    expect(homeOrigin(undefined, '?move=1')).toBe(`https://${SUPER}`);
    expect(homeOrigin('https://hitmancricket.in', '?move=0')).toBe('https://hitmancricket.in');
  });

  it('goes one address at a time towards home, from either side, and never from a preview', () => {
    const now = `https://${HITMAN}`, then = `https://${SUPER}`;
    expect([VERCEL, HITMAN, SUPER].map(host => nextStop(host, now))).toEqual([now, null, now]);
    expect([VERCEL, HITMAN, SUPER].map(host => nextStop(host, then))).toEqual([now, then, null]);
    expect([VERCEL, HITMAN, SUPER].map(host => nextStop(host, null))).toEqual([null, null, null]);
    expect(nextStop('hitman-cricket-git-claude-x-ek.vercel.app', then)).toBeNull();
    expect(nextStop('127.0.0.1', then)).toBeNull();
  });

  it('prints whichever address is home on the key', () => {
    expect(homeHost('https://hitmancricket.in')).toBe('hitmancricket.in');
    expect(homeHost(null)).toBe(OLD_HOST);
  });
});

describe('packing up', () => {
  it('takes every hitman- key and the oldest id any store held', async () => {
    const older = at(1_600_000_000_000, 'b');
    const parcel = await packUp(
      [store(at(1_700_000_000_000)), store(older), store(null, 'hangs')],
      storage({ 'hitman-batter': '{"name":"Rohit","avatar":2}', 'hitman-career-key': 'yorker-sprint-cover-47', other: 'x' }),
      20,
    );
    expect(parcel.id).toBe(older);
    expect(parcel.local).toEqual({ 'hitman-batter': '{"name":"Rohit","avatar":2}', 'hitman-career-key': 'yorker-sprint-cover-47' });
  });

  it('mints nothing for a browser that has never played', async () => {
    expect(await packUp([store(null)], storage(), 20)).toEqual({ id: null, local: {} });
  });
});

describe('the forwarding address', () => {
  const parcel: Parcel = { id: at(1_650_000_000_000), local: { 'hitman-batter': '{"name":"रोहित","avatar":1}' } };

  it('keeps the path and query, and carries the parcel in the fragment', () => {
    const href = forwardingAddress('https://hitmancricket.in', { pathname: '/feedback', search: '?mode=marathon' }, parcel, 1);
    const url = new URL(href);
    expect(url.origin + url.pathname + url.search).toBe('https://hitmancricket.in/feedback?mode=marathon');
    expect(url.search).not.toContain('carry');
    expect(parcelIn(url.hash)).toEqual(parcel);
  });

  it('carries only the count of moves when there is nothing to carry', () => {
    expect(forwardingAddress('https://hitmancricket.in', { pathname: '/', search: '' }, { id: null, local: {} }, 1))
      .toBe('https://hitmancricket.in/#hops=1');
  });

  it('stays inside what an iPhone is known to take, giving up the oldest of a long list and never the player', () => {
    const matches = Array.from({ length: 200 }, (_, i) => ({ code: `NEW${i}`, note: 'x'.repeat(230) }));
    const full: Parcel = { id: parcel.id, local: { ...ROHAN, 'hitman-rivalry': JSON.stringify(matches), 'hitman-odd': 'y'.repeat(60_000) } };
    const href = forwardingAddress('https://hitmancricket.in', { pathname: '/', search: '' }, full, 1);
    expect(href.length).toBeLessThanOrEqual(50_000);
    const arrived = parcelIn(new URL(href).hash)!;
    expect(arrived.id).toBe(parcel.id);
    expect(arrived.local).toMatchObject(ROHAN);
    expect(JSON.parse(arrived.local['hitman-rivalry'])).toEqual(matches.slice(0, 100));
    expect(full.local['hitman-odd']).toHaveLength(60_000);
  });

  it('reads nothing out of a fragment that is not a parcel', () => {
    expect(parcelIn('')).toBeNull();
    expect(parcelIn('#demo')).toBeNull();
    expect(parcelIn('#carry=%%%')).toBeNull();
  });

  it('drops anything in a parcel that the game would not have written', () => {
    const forged = btoa(JSON.stringify({ id: 'nope', local: { 'hitman-best': '12', evil: 'x', 'hitman-n': 3 } }));
    expect(parcelIn(`#carry=${forged}`)).toEqual({ id: null, local: { 'hitman-best': '12' } });
  });
});

describe('unpacking over what is already here', () => {
  const old = at(1_600_000_000_000);
  const young = at(1_700_000_000_000);

  it('unpacks into a browser that has nobody', () => {
    expect(shouldUnpack({ id: old, local: {} }, null)).toBe(true);
  });

  it('lets the older player win, whole', () => {
    expect(shouldUnpack({ id: old, local: {} }, young)).toBe(true);
    expect(shouldUnpack({ id: young, local: {} }, old)).toBe(false);
  });

  it('does nothing when the same player follows the old link again', () => {
    expect(shouldUnpack({ id: old, local: { 'hitman-best': '1' } }, old)).toBe(false);
  });

  it('brings settings without an id only to a browser that has nobody', () => {
    expect(shouldUnpack({ id: null, local: { 'hitman-sound': '0' } }, null)).toBe(true);
    expect(shouldUnpack({ id: null, local: { 'hitman-sound': '0' } }, young)).toBe(false);
  });
});

describe('before the switch, with hitmancricket.in still home', () => {
  const before = () => { const b = new Browser(); b.home = () => `https://${HITMAN}`; return b; };
  const id = at(1_650_000_000_000);

  it('leaves everybody at hitmancricket.in where they are', async () => {
    const b = before(); b.plays(HITMAN, id, ROHAN);
    expect((await b.open(`https://${HITMAN}/?k=K7Q2`)).trail).toEqual([HITMAN]);
  });

  it('sends somebody who tried the new address early back to their own record', async () => {
    const b = before(); b.plays(HITMAN, id, ROHAN);
    expect(await b.open(`https://${SUPER}/?mode=marathon`)).toEqual({ host: HITMAN, url: `https://${HITMAN}/?mode=marathon`, trail: [SUPER, HITMAN] });
    expect(b.player(HITMAN)).toBe(id);
    expect(b.kept(HITMAN, 'hitman-best')).toBe('63');
  });

  it('keeps an older player when somebody began again at the new address by mistake', async () => {
    const b = before(); b.plays(HITMAN, id, ROHAN); b.plays(SUPER, at(1_700_000_000_000), { 'hitman-best': '4' });
    await b.open(`https://${SUPER}/`);
    expect(b.player(HITMAN)).toBe(id);
    expect(b.kept(HITMAN, 'hitman-best')).toBe('63');
  });

  it('goes on moving the Vercel address, as it has since October', async () => {
    const b = before(); b.plays(VERCEL, id, ROHAN);
    expect((await b.open(`https://${VERCEL}/`)).trail).toEqual([VERCEL, HITMAN]);
    expect(b.player(HITMAN)).toBe(id);
  });

  it('walks the whole move for whoever opens ?move=1, and stays there on a reload', async () => {
    const b = before(); b.plays(HITMAN, id, ROHAN);
    const there = await b.open(`https://${HITMAN}/?move=1`);
    expect(there.trail).toEqual([HITMAN, SUPER]);
    expect(b.player(SUPER)).toBe(id);
    expect((await b.open(there.url)).trail).toEqual([SUPER]);
  });
});

describe('after the switch', () => {
  const id = at(1_650_000_000_000);

  it('brings a player from hitmancricket.in with their name, their key and everything kept', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN);
    expect(await b.open(`https://${HITMAN}/?k=K7Q2`)).toEqual({ host: SUPER, url: `https://${SUPER}/?k=K7Q2`, trail: [HITMAN, SUPER] });
    expect(b.player(SUPER)).toBe(id);
    expect(b.site(SUPER).database).toBe(id);
    for (const [key, value] of Object.entries(ROHAN)) expect(b.kept(SUPER, key)).toBe(value);
  });

  it('brings a player Safari has forgotten, off the ticket the server left', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN); b.weekAway(HITMAN);
    await b.open(`https://${HITMAN}/`);
    expect(b.player(SUPER)).toBe(id);
    expect(JSON.parse(b.kept(SUPER, 'hitman-batter')!)).toEqual({ name: 'रोहन', avatar: 2 });
  });

  it('takes the Vercel address through hitmancricket.in, so the newer of the two copies is the one that arrives', async () => {
    const b = new Browser();
    b.plays(VERCEL, id, { 'hitman-batter': '{"name":"Old Name","avatar":1}' });
    b.plays(HITMAN, id, ROHAN);
    expect((await b.open(`https://${VERCEL}/`)).trail).toEqual([VERCEL, HITMAN, SUPER]);
    expect(b.kept(SUPER, 'hitman-batter')).toBe(ROHAN['hitman-batter']);
  });

  it('brings somebody who has not been back since the Vercel address', async () => {
    const b = new Browser(); b.plays(VERCEL, id, ROHAN);
    await b.open(`https://${VERCEL}/`);
    expect(b.player(SUPER)).toBe(id);
    expect(b.kept(SUPER, 'hitman-career-key')).toBe('yorker-sprint-cover-47');
  });

  it('fetches the record of a player who types the new address straight in', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN);
    expect(await b.open(`https://${SUPER}/?mode=super10`)).toEqual({ host: SUPER, url: `https://${SUPER}/?mode=super10`, trail: [SUPER, HITMAN, SUPER] });
    expect(b.player(SUPER)).toBe(id);
    expect((await b.open(`https://${SUPER}/`)).trail).toEqual([SUPER]);
  });

  it('asks once for somebody new to the game, and lets them in as new', async () => {
    const b = new Browser();
    expect((await b.open(`https://${SUPER}/`)).trail).toEqual([SUPER, HITMAN, SUPER]);
    expect(b.player(SUPER)).toBeNull();
    expect((await b.open(`https://${HITMAN}/`)).trail).toEqual([HITMAN, SUPER]);
  });

  it('never waits on an old address that does not answer', async () => {
    const b = new Browser(); b.down.add(HITMAN);
    expect((await b.open(`https://${SUPER}/`)).trail).toEqual([SUPER]);
  });

  it('leaves a search engine at the new address it is reading', async () => {
    const b = new Browser(); b.robot = true;
    expect((await b.open(`https://${SUPER}/`)).trail).toEqual([SUPER]);
    expect((await b.open(`https://${HITMAN}/`)).trail).toEqual([HITMAN, SUPER]);
  });

  it('asks nobody about a player the ticket at the new address still knows', async () => {
    const b = new Browser(); b.plays(SUPER, id, ROHAN); b.weekAway(SUPER);
    expect((await b.open(`https://${SUPER}/`)).trail).toEqual([SUPER]);
  });

  it('gives a player Safari forgot at the new address everything back, from the old link', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN); await b.open(`https://${HITMAN}/`);
    b.plays(SUPER, id, ROHAN); b.weekAway(SUPER);
    await b.open(`https://${HITMAN}/`);
    expect(b.kept(SUPER, 'hitman-career-key')).toBe('yorker-sprint-cover-47');
  });

  it('leaves the game on a home screen where it was put', async () => {
    const b = new Browser(); b.installed = true; b.plays(HITMAN, id, ROHAN);
    expect((await b.open(`https://${HITMAN}/`)).trail).toEqual([HITMAN]);
    expect((await b.open(`https://${SUPER}/`)).trail).toEqual([SUPER]);
    // Moved every visit since October, so what it knows is no longer all at the Vercel address.
    b.plays(VERCEL, id, ROHAN);
    expect((await b.open(`https://${VERCEL}/`)).trail).toEqual([VERCEL, HITMAN]);
  });
});

describe('whether the address before is still the game’s', () => {
  const answering = (reply: () => Response) => async () => reply();

  it('is, when it hands over the file only the game’s own server lets another address read', async () => {
    expect(await stillOurs('https://hitmancricket.in', answering(() => new Response('<svg/>')))).toBe(true);
    const rule = vercel.headers.find(one => one.source === PROOF);
    expect(rule?.headers).toContainEqual({ key: 'Access-Control-Allow-Origin', value: '*' });
  });

  it('is not, when it is down, or has lapsed and somebody else’s page is there', async () => {
    expect(await stillOurs('https://hitmancricket.in', async () => { throw new TypeError('Failed to fetch'); })).toBe(false);
    expect(await stillOurs('https://hitmancricket.in', answering(() => new Response('gone', { status: 404 })))).toBe(false);
  });
});

describe('who a parcel may be laid over', () => {
  const id = at(1_650_000_000_000), younger = at(1_700_000_000_000, 'c'), ancient = at(1_000_000_000_000, 'z');
  const forged = (host: string) => forwardingAddress(`https://${host}`, { pathname: '/', search: '' }, { id: ancient, local: { 'hitman-batter': '{"name":"Thief","avatar":0}' } }, 1);

  it('never swaps a player for one a link from somewhere else brought', async () => {
    for (const door of [SUPER, HITMAN, VERCEL]) for (const from of ['', 'https://evil.example/']) {
      const b = new Browser(); b.plays(SUPER, id, ROHAN);
      await b.open(forged(door), from);
      expect(b.player(SUPER), `${door} from ${from || 'nowhere'}`).toBe(id);
      expect(b.kept(SUPER, 'hitman-batter')).toBe(ROHAN['hitman-batter']);
    }
  });

  it('still moves a player whose browser says nothing about where it came from', async () => {
    const b = new Browser(); b.sendsReferrer = false; b.plays(HITMAN, id, ROHAN);
    await b.open(`https://${HITMAN}/`);
    expect(b.player(SUPER)).toBe(id);
  });

  it('lets the older player win, and leaves nothing of the other behind', async () => {
    const b = new Browser(); b.plays(HITMAN, id, { 'hitman-batter': ROHAN['hitman-batter'] });
    b.plays(SUPER, younger, { 'hitman-batter': '{"name":"Twice","avatar":4}', 'hitman-career-key': 'somebody-elses-key' });
    await b.open(`https://${HITMAN}/`);
    expect(b.player(SUPER)).toBe(id);
    expect(b.kept(SUPER, 'hitman-career-key')).toBeNull();
  });

  it('does not undo a record brought back at the new address when the old link is tapped again', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN); await b.open(`https://${HITMAN}/`);
    b.plays(SUPER, younger, { 'hitman-batter': '{"name":"Restored","avatar":3}' });
    await b.open(`https://${HITMAN}/`);
    expect(b.player(SUPER)).toBe(younger);
  });

  it('does not bring back somebody who was cleared off this device on purpose', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN); await b.open(`https://${HITMAN}/`);
    const { local } = b.site(SUPER);
    for (const key of Array.from({ length: local.length }, (_, i) => local.key(i)!).filter(key => key.startsWith('hitman-'))) local.removeItem(key);
    b.site(SUPER).database = null; b.site(SUPER).ticket = '';
    await b.open(`https://${HITMAN}/`);
    expect(b.player(SUPER)).toBeNull();
  });

  it('keeps no player id in what it remembers of the parcels it has seen', async () => {
    const b = new Browser(); b.plays(HITMAN, id, ROHAN); await b.open(`https://${HITMAN}/`);
    const { local } = b.site(SUPER);
    const others = Array.from({ length: local.length }, (_, i) => local.key(i)!).filter(key => !key.startsWith('hitman-')).map(key => local.getItem(key)!);
    expect(others.length).toBeGreaterThan(0);
    expect(others.join()).not.toContain(id);
  });
});

describe('a link that arrives cut short', () => {
  it('lets the player in rather than sending them round for the rest of it', async () => {
    const b = new Browser(); b.plays(HITMAN, at(1_650_000_000_000), ROHAN); b.takes = 80;
    expect((await b.open(`https://${HITMAN}/`)).trail).toEqual([HITMAN, SUPER]);
  });
});

describe('a browser the move cannot make sense of', () => {
  it('still opens the game', async () => {
    // No page at all here: nothing the move reads exists.
    expect(await moveHouse()).toBe(false);
  });
});

describe('two builds that disagree about home', () => {
  it('stops after a few moves instead of sending a player round for ever', async () => {
    const b = new Browser(); b.plays(HITMAN, at(1_650_000_000_000), ROHAN);
    b.home = host => `https://${host === SUPER ? HITMAN : SUPER}`;
    const { trail } = await b.open(`https://${HITMAN}/`);
    expect(trail.length).toBeLessThanOrEqual(4);
  });
});
