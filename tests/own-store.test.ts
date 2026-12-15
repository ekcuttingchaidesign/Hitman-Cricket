import { describe, expect, it } from 'vitest';
import { ownStore } from '../src/game/own-store';

const PAGE = 'https://games.playgama.net/super-slogger/index.html';

describe("the portal build's own store, turned away", () => {
  it("turns away the game's own /api on the page's host, however it is written", () => {
    expect(ownStore('/api/board?mode=classic', PAGE)).toBe(true);
    expect(ownStore('api/score', PAGE)).toBe(true);
    expect(ownStore('./api/name', PAGE)).toBe(true);
    expect(ownStore('https://games.playgama.net/api/innings', PAGE)).toBe(true);
  });
  it("lets the Bridge's leaderboards through, on Playgama's own host under its own /api/", () => {
    expect(ownStore('https://saas.playgama.com/api/v1/leaderboards/blast_best/entries?period=weekly', PAGE)).toBe(false);
    expect(ownStore('https://api.playgama.com/api/leaderboards', PAGE)).toBe(false);
  });
  it('lets everything else through', () => {
    expect(ownStore('/assets/game.js', PAGE)).toBe(false);
    expect(ownStore('https://cdn.example.com/x.png', PAGE)).toBe(false);
    expect(ownStore('data:image/png;base64,AAAA', PAGE)).toBe(false);
  });
});
