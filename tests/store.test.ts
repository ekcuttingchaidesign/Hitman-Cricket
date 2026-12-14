import { afterEach, describe, expect, it, vi } from 'vitest';
import { PortalStore, SAVE_AFTER_MS } from '../src/game/store';

describe("the portal's store", () => {
  afterEach(() => { vi.useRealTimers(); });

  it('reads back the record the Bridge handed it, as a string or as an object', () => {
    const store = new PortalStore();
    store.load(JSON.stringify({ 'hitman-sound': 'off', 'hitman-player': 'abc' }), null);
    expect(store.getItem('hitman-sound')).toBe('off');
    expect(store.length).toBe(2);
    store.load({ 'hitman-best': '120', stray: 4 }, null);
    expect(store.getItem('hitman-best')).toBe('120');
    expect(store.getItem('stray')).toBeNull();
    expect(store.getItem('hitman-sound')).toBeNull();
  });

  it('starts empty from nothing, or from a save it cannot read', () => {
    const store = new PortalStore();
    store.load(null, null);
    expect(store.length).toBe(0);
    store.load('{not json', null);
    expect(store.length).toBe(0);
  });

  it('writes a burst of changes as one save, once the changes stop', () => {
    vi.useFakeTimers();
    const saves: string[] = [];
    const store = new PortalStore();
    store.load(null, { save: async value => { saves.push(value); } });
    store.setItem('a', '1');
    store.setItem('b', '2');
    vi.advanceTimersByTime(SAVE_AFTER_MS - 1);
    store.removeItem('a');
    expect(saves).toHaveLength(0);
    vi.advanceTimersByTime(SAVE_AFTER_MS);
    expect(saves).toEqual([JSON.stringify({ b: '2' })]);
  });

  it('writes nothing for a write that changes nothing', () => {
    vi.useFakeTimers();
    const saves: string[] = [];
    const store = new PortalStore();
    store.load({ 'hitman-player': 'abc' }, { save: async value => { saves.push(value); } });
    store.setItem('hitman-player', 'abc');
    store.removeItem('nothing-here');
    vi.advanceTimersByTime(SAVE_AFTER_MS * 2);
    expect(saves).toHaveLength(0);
  });

  it('writes at once when flushed, and only what is waiting', () => {
    const saves: string[] = [];
    const store = new PortalStore();
    store.load(null, { save: async value => { saves.push(value); } });
    store.flush();
    expect(saves).toHaveLength(0);
    store.setItem('k', 'v');
    store.flush();
    expect(saves).toEqual([JSON.stringify({ k: 'v' })]);
  });

  it('lists its keys as a Storage does, for clearing by prefix', () => {
    const store = new PortalStore();
    store.load({ 'hitman-a': '1', other: '2' }, null);
    const keys = Array.from({ length: store.length }, (_, i) => store.key(i));
    expect(keys.sort()).toEqual(['hitman-a', 'other']);
    expect(store.key(5)).toBeNull();
  });
});
