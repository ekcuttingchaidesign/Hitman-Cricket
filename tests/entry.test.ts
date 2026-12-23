import { describe, expect, it } from 'vitest';
import { coverBoardLines, coverMarkup, profileChip } from '../src/ui/Cover';
import { modeSelectMarkup, modeSelectParts, posterStat, rivalsLine, surviveStat } from '../src/ui/ModeSelect';
import { plateName, profileMarkup } from '../src/ui/Profile';

describe('the cover', () => {
  it('says GUEST on the chip until there is a name, and the name after', () => {
    expect(profileChip(null)).toContain('GUEST');
    expect(profileChip({ name: '<Rohit>', avatar: 2 })).toContain('&lt;Rohit&gt;');
    expect(profileChip({ name: 'Rohit', avatar: 2 })).toContain('<img');
  });

  it('quotes your best and place, the leader, or only where the widget leads', () => {
    expect(coverBoardLines({ kind: 'best', runs: 158, rank: 2 })).toContain('<big>158</big> runs · You are <b>#2</b>');
    expect(coverBoardLines({ kind: 'best', runs: 158, rank: null })).not.toContain('You are');
    expect(coverBoardLines({ kind: 'top', runs: 107, name: 'Rohit' })).toContain('runs by Rohit');
    expect(coverBoardLines({ kind: 'none' })).toContain('Top 50 in every mode');
  });

  it('keeps the ids the game and its checks press', () => {
    const cover = coverMarkup({ player: null, board: { kind: 'none' } });
    for (const id of ['intro', 'start', 'tutorial', 'cover-board', 'feedback-open', 'best-label', 'best', 'cover-profile']) {
      expect(cover).toContain(`id="${id}"`);
    }
  });

  it('is a motion poster for everybody, with three flashes in the stands', () => {
    const cover = coverMarkup({ player: null, board: { kind: 'none' } });
    expect(cover).toContain('cover-motion');
    expect(cover.match(/class="cover-flash"/g)).toHaveLength(3);
  });

  it('says a big score made lately out loud: just now, or today', () => {
    expect(coverBoardLines({ kind: 'recent', runs: 112, name: 'Rohit', ago: 60_000 })).toContain('JUST NOW · THE BLAST');
    expect(coverBoardLines({ kind: 'recent', runs: 112, name: 'Rohit', ago: 60_000 })).toContain('Rohit just scored 112');
    expect(coverBoardLines({ kind: 'recent', runs: 112, name: 'Rohit', ago: 5 * 3_600_000 })).toContain('Rohit scored 112 today');
  });
});

describe('Choose a mode', () => {
  it('puts the best and the place on a poster, or says it has not been played', () => {
    expect(posterStat({ best: '158', rank: 2 })).toBe('Best 158 · #2');
    expect(posterStat({ best: '158', rank: null })).toBe('Best 158');
    expect(posterStat({ best: null, rank: null })).toBe('Not played');
  });

  it("says Survival's best result", () => {
    expect(surviveStat({ best: null, rank: null })).toBe('Not played');
    expect(surviveStat({ best: 'Survived all 60 · drew', rank: 14 })).toBe('Survived all 60 · drew · #14');
  });

  it('says the record against friends, or invites', () => {
    expect(rivalsLine(null)).toBe('Same balls. Best score wins.');
    expect(rivalsLine({ won: 0, lost: 0, drawn: 0 })).toBe('Same balls. Best score wins.');
    expect(rivalsLine({ won: 3, lost: 1, drawn: 0 })).toBe('3 won · 1 lost');
    expect(rivalsLine({ won: 3, lost: 1, drawn: 2 })).toBe('3 won · 1 lost · 2 drawn');
  });

  it('keeps the ids the game binds, drawn once', () => {
    const screen = modeSelectMarkup();
    for (const id of ['modes', 'modes-cancel', 'mode-marathon', 'mode-classic', 'mode-survive', 'mode-challenge',
      'mode-super10', 'mode-knockout', 'modes-challenges', 'modes-week', 'modes-week-all', 'modes-profile', 'mode-key', 'modes-rivals-turn', 'modes-stats', 'modes-dressing']) {
      expect(screen).toContain(`id="${id}"`);
    }
  });

  it('gives every mode a hero with its own PLAY and a tile, the Blast first, in one order', () => {
    const screen = modeSelectMarkup();
    const modes = ['CLASSIC', 'SUPER10', 'MARATHON', 'KNOCKOUT', 'SURVIVE'];
    const of = (cls: string) => [...screen.matchAll(new RegExp(`class="${cls} [^"]*"[^>]*data-mode="([A-Z0-9]+)"`, 'g'))].map(found => found[1]);
    expect(of('mh')).toEqual(modes);
    expect(of('mt-tile')).toEqual(modes);
    expect(screen.match(/class="mh-play"/g)).toHaveLength(5);
    // Nothing is new any more, and Super Knockout is still a beta.
    const marathon = screen.slice(screen.indexOf('class="mh is-marathon"'), screen.indexOf('class="mh is-knockout"'));
    expect(marathon).not.toContain('NEW');
    expect(screen.match(/>BETA</g)).toHaveLength(1);
  });

  it('draws the player into it: bests, places, the runs and the rung', () => {
    const none = { best: null, rank: null };
    const parts = modeSelectParts({
      player: null, marathon: none, blast: { best: '158', rank: 2 }, survive: none, super10: { best: '187/3', rank: 12 }, rivals: null,
      stats: { runs: 4120, tier: { key: 'emerging', name: 'EMERGING PLAYER' } },
      dressing: { earned: 3, of: 13, visited: false }, knockout: { played: 3, best: 4, wins: 0 },
    });
    expect(parts).toMatchObject({
      'mode-classic-stat': 'Best 158 · #2', 'mode-super10-stat': 'Best 187/3 · #12', 'mode-knockout-stat': 'Best #4', 'mode-survive-stat': 'Not played',
      'modes-dressing-line': '3 of 13 earned', 'modes-stats-runs': '4,120', 'modes-stats-tier': 'EMERGING PLAYER',
    });
    expect(parts['modes-profile']).toContain('is-guest');
    // Every part has its place on the screen.
    const screen = modeSelectMarkup();
    for (const id of Object.keys(parts)) expect(screen).toContain(`id="${id}"`);
  });

  it('lays out the week, Rivals, My profile and the Dressing Room under the modes', () => {
    const screen = modeSelectMarkup();
    const order = ['modes-rail', 'modes-recap-slot', 'modes-week', 'modes-challenges', 'modes-stats', 'modes-dressing'].map(id => screen.indexOf(`id="${id}"`));
    expect(order.every((at, i) => at > 0 && (i === 0 || at > order[i - 1]))).toBe(true);
    // The boards are ALL BOARDS on the week's card.
    expect(screen).not.toContain('id="modes-board"');
  });
});

describe('the name screen', () => {
  const base = { name: '', avatar: 0, hand: 'right' as const, order: [0, 1, 2, 3, 4] };

  it('is a gate with a way back to the cover and none past', () => {
    const gate = profileMarkup({ ...base, gate: true, fresh: true });
    expect(gate).toContain('id="profile-leave"');
    expect(gate).not.toContain('id="profile-close"');
    expect(gate).toContain('WHO’S WALKING OUT TO BAT?');
    expect(gate).toMatch(/id="profile-send"[^>]*disabled/);
  });

  it('from My Stats, goes back there', () => {
    const edit = profileMarkup({ ...base, name: 'Rohit', gate: false, fresh: false });
    expect(edit).toContain('id="profile-close"');
    expect(edit).not.toContain('id="profile-leave"');
    expect(edit).toContain('YOUR DETAILS');
  });

  it('shows the name typed in capitals over the kit, and the tier under it', () => {
    expect(plateName(' rohit ')).toBe('ROHIT');
    expect(plateName('  ')).toBe('YOUR NAME');
    const screen = profileMarkup({ ...base, name: 'Rohit', hand: 'left', gate: true, fresh: false, tier: { key: 'star', name: 'STAR' } });
    expect(screen).toContain('>ROHIT<');
    expect(screen).toContain('LEFT-HANDED');
    expect(screen).toContain('tier-star');
  });
});
