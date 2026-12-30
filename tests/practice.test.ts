import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PRACTICE_SWITCHES, practiceSwitches } from '../src/game/practice';

describe('a practice innings', () => {
  it('is nothing for an ordinary link', () => {
    expect(practiceSwitches('')).toEqual([]);
    expect(practiceSwitches('?mode=marathon&debug=1&seed=4242&lefty=0&moments=1')).toEqual([]);
  });

  it('is any of the switches that change the game, turned on', () => {
    expect(practiceSwitches('?mode=marathon&nets=1')).toEqual(['nets']);
    expect(practiceSwitches('?mode=marathon&settled=1&swing=1')).toEqual(['swing', 'settled']);
    expect(practiceSwitches('?charge=ball')).toEqual(['charge']);
    expect(practiceSwitches('?slowmo=0.65')).toEqual(['slowmo']);
    expect(practiceSwitches('?mode=marathon&wear=fast')).toEqual(['wear']);
    for (const name of ['spin', 'bouncers', 'express', 'reverse', 'round', 'cover', 'straight', 'supla', 'pickup', 'pull', 'slog', 'scoop', 'revscoop', 'cut', 'shortcut', 'on', 'sweep']) expect(practiceSwitches(`?${name}=1`)).toEqual([name]);
    expect(practiceSwitches('?pickup=spin')).toEqual(['pickup']);
    // Always the one version of the cover drive, of the four the game plays.
    expect(practiceSwitches('?coverv=3')).toEqual(['coverv']);
    expect(practiceSwitches('?coverv=1&cover=0')).toEqual(['coverv']);
    expect(practiceSwitches('?coverv=2')).toEqual(['coverv']);
    expect(practiceSwitches('?coverv=4')).toEqual(['coverv']);
    expect(practiceSwitches('?coverv=5')).toEqual([]);
    expect(practiceSwitches('?cutv=1')).toEqual(['cutv']); expect(practiceSwitches('?cutv=2')).toEqual(['cutv']);
  });

  it('is not a link that only mentions one', () => {
    expect(practiceSwitches('?nets=0&wear=slow&round=no&slowmo=0&charge=')).toEqual([]);
  });

  it('counts the switches a preview build can set as well as the link', () => {
    expect(practiceSwitches('', { spinOnly: true })).toEqual(['spin']);
    expect(practiceSwitches('?spin=1', { spinOnly: true, chargeOnly: '1' })).toEqual(['spin', 'charge']);
  });
});

describe('every switch the game reads', () => {
  // The parameters that change nothing about how an innings is batted, each
  // with the reason it is not practice. A new switch has to be put in one
  // list or the other, or this fails: a switch nobody thought about is how a
  // tool ends up on the leaderboard.
  const NOT_PRACTICE: Record<string, string> = {
    mode: 'which mode, as the picker chooses it',
    debug: 'the debug panel; the browser checks claim places with it',
    seed: 'the innings seed; the browser checks claim places with it',
    lefty: 'where the left-hander bats; the browser checks claim places with it',
    moments: 'celebrations on demand, adding no runs and counting nothing',
    hundred: 'which of the hundred\'s four celebrations he plays, the picture alone',
    rate: 'the star rating on demand, sending and remembering nothing',
    whatsnew: 'which update\'s What\'s new stories are told, by name: cards before the innings, nothing about it',
    stories: 'the What\'s new stories before every PLAY, counted as none of the two a player is shown: cards before the innings, nothing about it',
    levelup: 'the Level Up screen on demand, over a made-up climb, counting and remembering nothing',
    topspot: 'New #1 on demand, over a made-up board, counting and sending nothing',
    intro: 'the walk-on before the first ball, a camera and a pose: nothing bowled, scored or counted until it has landed',
    arrive: 'the new batter walking in after a wicket, a camera and a pose: nothing bowled, scored or counted until it has landed',
    arrivewalk: 'how the new batter carries his bat in: only the picture',
    arrivecam: 'which camera shoots the new batter walking in: only the picture',
    replay: 'the action replay once a ball is dead, a camera and the same ball told again: nothing bowled, scored or counted under it',
    replayangle: 'which camera the action replay is shown from; nothing about the ball',
    cam: 'which camera the innings is watched through, Classic, Pro Cam or Broadcast: only the picture, the swipes read the way it shows them, and the field judged from the classic view',
    keeperintro: 'the keeper\'s coach card at the first spinner\'s ball, asked for again; it changes nothing about the batting',
    camturn: 'Pro Cam and Close going after the ball off the bat turned off: only where the camera looks',
    catchcam: 'the camera going with a skied ball, and a skier that fell safe for four shown put down; the runs are the runs it was',
    contact: 'the feel of the bat meeting the ball turned off: a beat held, a knock in the hand, the camera and the sound of a ball already resolved',
    follow: 'the batter\'s follow-through turned off: his trunk, hips and head settling after a stroke, only how he is drawn',
    day: 'the time of day an innings is lit as, morning to evening: only the light, no ball is bowled differently',
    polish: 'the picture\'s finish turned off: the dark under his boots, the light along his edges and the corners let fall away',
    actions: 'what the batter does after a ball, on demand, at no ball and counting nothing',
    demo: 'made-up rows on the boards, in this browser only',
    feedback: 'the feedback sheet',
    fresh: 'clearing this browser, asked first',
    move: 'the move to the new address walked before the switch: which address the page is at, nothing about the innings',
    private: 'treating the window as private: it counts less, not more',
    cheer: 'the crowd',
    ground: 'which ground is built',
    screen: "the arena's big screen, or the commentary box in its place",
    lights: 'day or night',
    view: 'which screen opens',
    shot: 'a shot preview page',
    times: 'which moments the rig sheet draws, a dev page that bats nothing',
    pullpen: 'the colour of the pull\'s flash',
    perf: 'the frame-rate readout, measuring and sending nothing',
    profile: 'asks who is batting under ?debug=1, for the check that walks it; the batting is unchanged',
    newcomer: 'lets a newcomer\'s help back in under ?debug=1, by the browser\'s own count: it gives nobody help they are not owed',
    welcome: 'the welcome in each way it can go, on demand, sending and keeping nothing',
    dressing: 'the Dressing Room and its unlocks over a made-up record, earning, wearing and keeping nothing',
    loftv: 'which of the lofted straight drive\'s two finishes is drawn; the six is the same six either way',
    sdv: 'which of the straight drive\'s two versions is drawn along the ground; the four is the same four either way',
    spinv: 'which of the spinner\'s two actions is drawn; the ball leaves at the same moment from the same point either way',
    slingv: 'which of the sling bowler\'s two actions is drawn; the ball leaves at the same moment from the same point either way',
    deathv: 'the death bowler\'s action drawn on the fast bowler\'s balls; the ball leaves at the same moment from the same point either way',
    bowlv: 'which of the fast bowler\'s two actions is drawn; the ball leaves at the same moment from the same point either way',
    spincutv: 'which of the two cuts off the spinner is drawn; the swipe is judged and the ball scored the same either way',
    hookv: 'which of the hook\'s two versions is drawn; the swipe is judged and the ball scored the same either way',
    sweepv: 'which of the sweep\'s two versions is drawn; the swipe is judged and the ball scored the same either way',
    chargev: 'which of the charge over cover\'s two versions is drawn; the swipe is judged and the ball scored the same either way',
    punchv: 'which of the back-foot punch\'s two versions is drawn; the swipe is judged and the ball scored the same either way',
    defencev: 'which of the two defences\' versions is drawn; the swipe is judged and the ball scored the same either way',
    slogv: 'which of the slog sweep\'s two versions is drawn; the swipe is judged and the ball scored the same either way',
    squarev: 'which of the square drive\'s two sixes is drawn; the swipe is judged and the ball scored the same either way',
    pullv: 'which of the pull\'s three versions is drawn; the swipe is judged and the ball scored the same either way',
    matchlog: 'a line over the screen saying where a match with friends stands on this phone; nothing about the batting changes',
    ui: 'the UI kit laid out as a page, instead of the game, reading and sending nothing',
    gloves: 'which pair of gloves the strokes viewer opens with, a dev page that bats nothing',
    stroke: 'which stroke the strokes viewer opens on, a dev page that bats nothing',
    fixed: 'holds the bowler sheet\'s camera still, a dev page that bats nothing',
    tile: 'the size of the bowler sheet\'s frames, a dev page that bats nothing',
    labels: 'leaves the names off the bowler sheet\'s frames, a dev page that bats nothing',
    s10kit: 'which Super10 kit he bats in, a look that bats nothing differently',
    recap: 'the year recap over made-up seasons, a page instead of the game, reading and sending nothing',
    name: 'puts a name on the ?recap=1 preview\'s sample season, to see the season card fit it: a dev page, no innings',
    recapdoor: 'opens the year recap\'s two ways in, the What\'s new card and the tile, on any day: cards before the innings, nothing about it',
    poster: 'which of the year recap preview\'s posters it opens on',
    player: 'which made-up season the year recap preview opens on',
    kit: 'the kit on the year recap\'s stills page, a dev page that bats nothing',
    bat: 'the bat on the year recap\'s stills page, a dev page that bats nothing',
    guard: 'the gloves and pads on the year recap\'s stills page, a dev page that bats nothing',
  };

  it('is either practice or named as not practice', () => {
    const read = new Set<string>();
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) { if (name !== 'server') walk(path); continue; }
        if (!name.endsWith('.ts')) continue;
        for (const match of readFileSync(path, 'utf8').matchAll(/\.get\('([a-z]+)'\)/g)) read.add(match[1]);
      }
    };
    walk(join(__dirname, '../src'));
    const unsorted = [...read].filter(name => !PRACTICE_SWITCHES.includes(name) && !(name in NOT_PRACTICE));
    expect(unsorted).toEqual([]);
  });
});
