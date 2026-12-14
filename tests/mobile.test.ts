import { afterEach, describe, expect, it, vi } from 'vitest';
import { InputManager, mapKeys, mapSwipe, shotKey } from '../src/game/InputManager';
import { SWIPE_ZONES } from '../src/config/gameplay';
import { outcomeSound } from '../src/game/Audio';

describe('swipe directions', () => {
  it.each([
    [-80, 0, 'LEG'], [-60, -60, 'LONG_ON'], [0, -80, 'STRAIGHT'], [60, -60, 'COVER_LONG_OFF'], [80, 0, 'SQUARE_CUT'],
    // Down is the block, on a fifty-degree fan in a Test (thirty in the Blast,
    // below); the diagonals either side are the leg side and the late cut.
    [0, 80, 'DEFEND'], [-60, 60, 'LEG'], [60, 60, 'LATE_CUT'], [-20, 75, 'DEFEND'],
    // There is no dead ground between the outer sectors and the block's fan. A
    // thumb flicking sideways across a phone arcs downward as it goes, and these
    // two used to play nothing at all — which is what a player reported as the
    // batter being unresponsive to a leg-side swipe.
    [70, 35, 'SQUARE_CUT'], [-69, 40, 'LEG'],
    [60, 30, 'SQUARE_CUT'], [-60, 30, 'LEG'], [-40, 30, 'LEG'],
    [0, 0, null], [12, -12, null], [23, 0, null], [24, 0, 'SQUARE_CUT'],
    [NaN, 0, null], [Infinity, 0, null],
  ])('maps (%s, %s) to %s', (x, y, result) => expect(mapSwipe(Number(x), Number(y))).toBe(result));
  it('leans the cover and long-on sectors towards vertical only while a charge is on', () => {
    // 18 degrees right of vertical: straight in the ordinary innings, cover
    // when the ball can be charged. 12 degrees is straight either way.
    const [x, y] = [Math.sin(18 * Math.PI / 180) * 80, -Math.cos(18 * Math.PI / 180) * 80];
    expect(mapSwipe(x, y)).toBe('STRAIGHT');
    expect(mapSwipe(x, y, 8)).toBe('COVER_LONG_OFF');
    const [x2, y2] = [Math.sin(12 * Math.PI / 180) * 80, -Math.cos(12 * Math.PI / 180) * 80];
    expect(mapSwipe(x2, y2, 8)).toBe('STRAIGHT');
    // And the mirror on the left: long-on reaches the same eight degrees.
    expect(mapSwipe(-x, y, 8)).toBe('LONG_ON');
    expect(mapSwipe(-x, y)).toBe('STRAIGHT');
    expect(mapSwipe(-x2, y2, 8)).toBe('STRAIGHT');
    expect(mapSwipe(60, -60, 8)).toBe('COVER_LONG_OFF');
    expect(mapSwipe(-60, -60, 8)).toBe('LONG_ON');
  });
  it('turns the downward diagonals into the scoops only while there is a meter to spend', () => {
    // Down and to leg is the scoop, down and to off the reverse; straight
    // down is still the block, and the fan above is untouched.
    expect(mapSwipe(-60, 60, 0, true)).toBe('SCOOP'); expect(mapSwipe(60, 60, 0, true)).toBe('REVERSE_SCOOP');
    expect(mapSwipe(-40, 80, 0, true)).toBe('SCOOP'); expect(mapSwipe(40, 80, 0, true)).toBe('REVERSE_SCOOP');
    expect(mapSwipe(0, 80, 0, true)).toBe('DEFEND'); expect(mapSwipe(-20, 80, 0, true)).toBe('DEFEND'); expect(mapSwipe(20, 80, 0, true)).toBe('DEFEND');
    expect(mapSwipe(-80, 25, 0, true)).toBe('LEG'); expect(mapSwipe(80, 25, 0, true)).toBe('SQUARE_CUT');
    expect(mapSwipe(0, -80, 0, true)).toBe('STRAIGHT');
    // Without the meter down and to leg is the leg-side stroke, and down and
    // to off the late cut.
    expect(mapSwipe(-60, 60)).toBe('LEG'); expect(mapSwipe(60, 60)).toBe('LATE_CUT');
    expect(mapSwipe(-69, 40)).toBe('LEG'); expect(mapSwipe(70, 35)).toBe('SQUARE_CUT');
  });
  it('keeps a useful tolerance around the cardinal directions', () => {
    expect(mapSwipe(70, 15)).toBe('SQUARE_CUT'); expect(mapSwipe(-70, 15)).toBe('LEG'); expect(mapSwipe(15, -70)).toBe('STRAIGHT');
    expect(mapSwipe(15, 70)).toBe('DEFEND');
  });
  it('plays something for every gesture that clears the minimum distance', () => {
    // The one rule the sectors have to keep: past the threshold, a swipe is
    // always a stroke. Anything else reads as the game ignoring you.
    for (let angle = 0; angle < 360; angle += 5) {
      const radians = angle * Math.PI / 180;
      const [x, y] = [Math.sin(radians) * 60, -Math.cos(radians) * 60];
      expect(mapSwipe(x, y), `${angle} degrees`).not.toBeNull();
    }
  });
  it('gives the cut the off side, the late cut the diagonal under it, the leg side its own diagonal, and the block straight down', () => {
    // One flick out to the off is the cut, with the same tolerance as the rest,
    // and one that curls down a little is still the cut.
    for (const [x, y] of [[80, 0], [70, -25], [70, 25], [70, 35], [60, 30]]) expect(mapSwipe(x, y), `${x},${y}`).toBe('SQUARE_CUT');
    // Down and to off is the late cut.
    for (const [x, y] of [[70, 70], [60, 60], [40, 80], [80, 60]]) expect(mapSwipe(x, y), `${x},${y}`).toBe('LATE_CUT');
    // Down and to leg is the leg side's.
    for (const [x, y] of [[-70, 70], [-40, 80]]) expect(mapSwipe(x, y), `${x},${y}`).toBe('LEG');
    // Straight down is the block, twenty-five degrees either side of it in a Test.
    for (const [x, y] of [[0, 80], [20, 80], [-20, 80], [-35, 80]]) expect(mapSwipe(x, y), `${x},${y}`).toBe('DEFEND');
  });
  it('narrows the block to fifteen degrees either side in the Blast, where nobody blocks', () => {
    const blast = (x: number, y: number) => mapSwipe(x, y, 0, false, false, SWIPE_ZONES.blast);
    expect(blast(0, 80)).toBe('DEFEND'); expect(blast(15, 80)).toBe('DEFEND'); expect(blast(-15, 80)).toBe('DEFEND');
    // Twenty degrees off straight down: the block in a Test, the diagonals in the Blast.
    expect(mapSwipe(29, 80)).toBe('DEFEND'); expect(blast(29, 80)).toBe('LATE_CUT');
    expect(mapSwipe(-29, 80)).toBe('DEFEND'); expect(blast(-29, 80)).toBe('LEG');
    // And the late cut starts a little higher.
    expect(blast(70, 40)).toBe('LATE_CUT'); expect(blast(70, 30)).toBe('SQUARE_CUT');
    expect(SWIPE_ZONES.blast.block * 2).toBe(30); expect(SWIPE_ZONES.test.block * 2).toBe(50);
  });
});

// EventTarget exercises the actual input listeners without a browser or WebGL.
class Surface extends EventTarget {
  captures = new Set<number>();
  blocked = false;
  setPointerCapture(id: number) { this.captures.add(id); }
  hasPointerCapture(id: number) { return this.captures.has(id); }
  releasePointerCapture(id: number) { this.captures.delete(id); }
  closest() { return this.blocked ? this : null; }
}
function setup() {
  const keyboard = new EventTarget(); vi.stubGlobal('window', keyboard); vi.stubGlobal('Element', Surface);
  const surface = new Surface(); let active = true; let now = 100; let scoops = false; let hooks = false;
  const shoot = vi.fn();
  const input = new InputManager(() => active, () => now, shoot, surface as unknown as HTMLElement, () => 0, () => scoops, () => false, () => hooks);
  const pointer = (type: string, x: number, y: number, options: object = {}) => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { pointerId: 1, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, ...options });
    surface.dispatchEvent(event);
  };
  return { input, shoot, surface, pointer, keyboard, time: (time: number) => now = time, active: (value: boolean) => active = value,
    scoops: (value: boolean) => scoops = value, hooks: (value: boolean) => hooks = value };
}
afterEach(() => vi.unstubAllGlobals());
describe('touch input integration', () => {
  it('commits at threshold crossing, not when the thumb is placed or lifted', () => {
    const s = setup(); s.pointer('pointerdown', 100, 100); s.time(350); s.pointer('pointermove', 108, 92);
    expect(s.shoot).not.toHaveBeenCalled(); s.time(400); s.pointer('pointermove', 130, 70);
    expect(s.shoot).toHaveBeenCalledExactlyOnceWith('COVER_LONG_OFF', 400, 45);
    s.time(700); s.pointer('pointerup', 200, 0); expect(s.shoot).toHaveBeenCalledTimes(1); s.input.dispose();
  });
  it('reads which way past the first curl of the flick, but times it where it became a swipe', () => {
    // The first 24 pixels point down and to off, the late cut; the thumb then
    // runs out square, the cut. It is the cut, timed at the 24 pixels.
    const s = setup(); s.pointer('pointerdown', 100, 100);
    s.time(300); s.pointer('pointermove', 117, 117);
    expect(s.shoot).not.toHaveBeenCalled();
    s.time(310); s.pointer('pointermove', 140, 118);
    expect(s.shoot).toHaveBeenCalledExactlyOnceWith('SQUARE_CUT', 300, expect.closeTo(114.23, 1)); s.input.dispose();
  });
  it('plays a short flick from where the thumb lifted, timed where it became a swipe', () => {
    const s = setup(); s.pointer('pointerdown', 100, 100);
    s.time(350); s.pointer('pointermove', 70, 100);
    expect(s.shoot).not.toHaveBeenCalled();
    s.time(360); s.pointer('pointerup', 70, 100);
    expect(s.shoot).toHaveBeenCalledExactlyOnceWith('LEG', 350, -90); s.input.dispose();
  });
  it('permits only one swipe per delivery and resets for the next', () => {
    const s = setup();
    for (let i = 0; i < 3; i++) { s.pointer('pointerdown', 100, 100); s.pointer('pointermove', 60, 100); s.pointer('pointerup', 60, 100); }
    expect(s.shoot).toHaveBeenCalledTimes(1); s.input.reset(); s.pointer('pointerdown', 100, 100); s.pointer('pointerup', 100, 60);
    expect(s.shoot).toHaveBeenLastCalledWith('STRAIGHT', 100, 0); expect(s.shoot).toHaveBeenCalledTimes(2); s.input.dispose();
  });
  it('ignores taps, inactive play, and drags starting on controls', () => {
    const s = setup(); s.pointer('pointerdown', 100, 100); s.pointer('pointerup', 100, 100);
    s.active(false); s.pointer('pointerdown', 100, 100); s.pointer('pointermove', 0, 100);
    s.active(true); s.surface.blocked = true; s.pointer('pointerdown', 100, 100); s.pointer('pointermove', 0, 100);
    expect(s.shoot).not.toHaveBeenCalled(); s.input.dispose();
  });
  it('cancels interrupted, multi-touch, paused, and cross-delivery gestures', () => {
    const s = setup();
    for (const cancel of ['pointercancel', 'second-finger', 'pause', 'reset']) {
      s.pointer('pointerdown', 100, 100);
      if (cancel === 'second-finger') s.pointer('pointerdown', 200, 100, { pointerId: 2, isPrimary: false });
      else if (cancel === 'pause') s.input.cancel();
      else if (cancel === 'reset') s.input.reset();
      else s.pointer(cancel, 100, 100);
      s.pointer('pointermove', 0, 100);
    }
    expect(s.shoot).not.toHaveBeenCalled(); expect(s.surface.captures.size).toBe(0); s.input.dispose();
  });
  it('shares the one-shot gate with keyboard input and removes listeners on disposal', () => {
    const s = setup(); s.pointer('pointerdown', 100, 100); s.pointer('pointermove', 0, 100);
    const key = new Event('keydown', { cancelable: true }); Object.assign(key, { key: 'w', repeat: false }); s.keyboard.dispatchEvent(key); s.input.flush(500);
    expect(s.shoot).toHaveBeenCalledTimes(1); s.input.reset(); s.input.dispose();
    s.pointer('pointerdown', 100, 100); s.pointer('pointermove', 0, 100); expect(s.shoot).toHaveBeenCalledTimes(1);
  });
});

describe('arrow keys', () => {
  it.each([
    ['ArrowLeft', 'A'], ['ArrowUp', 'W'], ['ArrowRight', 'D'],
    ['a', 'A'], ['W', 'W'], ['d', 'D'],
    ['ArrowDown', 'S'], ['s', 'S'], ['S', 'S'],
    ['Shift', null], ['Enter', null], ['q', null],
  ])('reads %s as %s', (key, mapped) => expect(shotKey(key as string)).toBe(mapped));

  const press = (s: ReturnType<typeof setup>, key: string) => {
    const event = new Event('keydown', { cancelable: true });
    Object.assign(event, { key, repeat: false });
    s.keyboard.dispatchEvent(event);
  };
  it('plays the same five shots as the letters, combos included', () => {
    for (const [keys, shot] of [
      [['ArrowLeft'], 'LEG'], [['ArrowUp'], 'STRAIGHT'], [['ArrowRight'], 'SQUARE_CUT'],
      [['ArrowLeft', 'ArrowUp'], 'LONG_ON'], [['ArrowUp', 'ArrowRight'], 'COVER_LONG_OFF'],
      // A letter and an arrow are the same key, so a mixed pair is still a combo.
      [['A', 'ArrowUp'], 'LONG_ON'],
      // Down is the block, whichever key reaches for it. With a side key it is
      // the scoop that side — the keyboard's downward diagonals — and what
      // that is played as without a meter to spend is `playedAs`'s business.
      [['ArrowDown'], 'DEFEND'], [['s'], 'DEFEND'], [['ArrowDown', 'ArrowRight'], 'REVERSE_SCOOP'],
      [['ArrowRight', 'ArrowDown'], 'REVERSE_SCOOP'], [['ArrowDown', 'ArrowLeft'], 'SCOOP'], [['a', 'ArrowDown'], 'SCOOP'],
    ] as const) {
      // With the meter full, so the block waits out the combo window like
      // the rest; a bare down key is still the block when it does.
      const s = setup(); s.scoops(true);
      for (const key of keys) press(s, key);
      s.input.flush(500);
      expect(s.shoot, keys.join(' + ')).toHaveBeenCalledWith(shot, 100);
      s.input.dispose();
    }
  });
  it('commits the block without waiting out the combo window', () => {
    const s = setup();
    press(s, 's');
    // No flush: a block is a late decision, and the hundred milliseconds a
    // combo waits are enough for the ball to be judged without it.
    expect(s.shoot).toHaveBeenCalledWith('DEFEND', 100);
    s.input.dispose();
    // Unless there is a meter to spend, when the same key might be the first
    // half of a scoop: then it waits, and is still timed from the press.
    const primed = setup(); primed.scoops(true);
    press(primed, 's');
    expect(primed.shoot).not.toHaveBeenCalled();
    primed.input.flush(500);
    expect(primed.shoot).toHaveBeenCalledWith('DEFEND', 100);
    primed.input.dispose();
  });
  it('plays the hook off the down-left swipe and the keys at a bouncer he can hook, meter or none', () => {
    const swiped = setup(); swiped.hooks(true);
    swiped.pointer('pointerdown', 100, 100); swiped.pointer('pointermove', 50, 150);
    expect(swiped.shoot).toHaveBeenCalledExactlyOnceWith('HOOK', 100, -135); swiped.input.dispose();
    // The block's key waits for its partner rather than committing at once,
    // and is still timed from the press, in either order.
    for (const keys of [['s', 'a'], ['a', 's'], ['ArrowDown', 'ArrowLeft']]) {
      const s = setup(); s.hooks(true);
      press(s, keys[0]);
      expect(s.shoot, keys.join(' + ')).not.toHaveBeenCalled();
      press(s, keys[1]);
      expect(s.shoot, keys.join(' + ')).toHaveBeenCalledWith('SCOOP', 100);
      s.input.dispose();
    }
    // The bare block key is still the block once the window is out.
    const ducked = setup(); ducked.hooks(true);
    press(ducked, 's'); ducked.input.flush(500);
    expect(ducked.shoot).toHaveBeenCalledWith('DEFEND', 100); ducked.input.dispose();
  });
  it('takes the arrow keys off the browser, and leaves the rest alone', () => {
    const s = setup();
    const arrow = new Event('keydown', { cancelable: true });
    Object.assign(arrow, { key: 'ArrowUp', repeat: false });
    s.keyboard.dispatchEvent(arrow);
    // Otherwise an arrow key scrolls the page out from under the innings.
    expect(arrow.defaultPrevented).toBe(true);
    const other = new Event('keydown', { cancelable: true });
    Object.assign(other, { key: 'Tab', repeat: false });
    s.keyboard.dispatchEvent(other);
    expect(other.defaultPrevented).toBe(false);
    s.input.dispose();
  });
  it('maps arrows and letters through one path', () => {
    expect(mapKeys(['ArrowLeft'].map(k => shotKey(k)!))).toBe('LEG');
  });
});

describe('user-supplied hit sounds', () => {
  it.each([0, 1, 2, 3] as const)('uses normal hit for %s runs with bat contact', runs => {
    expect(outcomeSound({ runs, madeBatContact: true, isWicket: false })).toBe('hit');
  });
  it.each([4, 6] as const)('uses the boundary clip for %s', runs => {
    expect(outcomeSound({ runs, madeBatContact: true, isWicket: false })).toBe('boundary');
  });
  it('does not play a hit sound on a miss or dismissal', () => {
    expect(outcomeSound({ runs: 0, madeBatContact: false, isWicket: false })).toBeNull();
    expect(outcomeSound({ runs: 0, madeBatContact: true, isWicket: true })).toBe('wicket');
  });
  it('gives an edge its own thin knick, ahead of the general wicket sound', () => {
    // The noise off the face is the whole story of the dismissal.
    expect(outcomeSound({ runs: 0, madeBatContact: true, isWicket: true, edged: true })).toBe('edge');
    // And a wicket that is not an edge still sounds like one.
    expect(outcomeSound({ runs: 0, madeBatContact: false, isWicket: true })).toBe('wicket');
    // A broken wicket is heard when it breaks, from the scene: the call is silent.
    expect(outcomeSound({ runs: 0, madeBatContact: false, isWicket: true, wicketType: 'BOWLED' })).toBeNull();
    expect(outcomeSound({ runs: 0, madeBatContact: false, isWicket: true, wicketType: 'STUMPED' })).toBeNull();
    expect(outcomeSound({ runs: 0, madeBatContact: true, isWicket: true, wicketType: 'CAUGHT' })).toBe('wicket');
    expect(outcomeSound({ runs: 0, madeBatContact: false, isWicket: true, wicketType: 'LBW' })).toBe('wicket');
    // Played on: the nick off the face at the bat, then the rattle at the stumps.
    expect(outcomeSound({ runs: 0, madeBatContact: true, isWicket: true, wicketType: 'BOWLED', edged: true })).toBe('edge');
  });
});

// The portal build on a desktop: the cursor aims from the bat and a click swings (`InputManager.click`).
describe('mouse input', () => {
  function withMouse(mirrored = false) {
    const keyboard = new EventTarget(); vi.stubGlobal('window', keyboard); vi.stubGlobal('Element', Surface);
    const surface = new Surface(); let now = 100;
    const shoot = vi.fn();
    const input = new InputManager(() => true, () => now, shoot, surface as unknown as HTMLElement, () => 0, () => false, () => mirrored, () => false,
      () => SWIPE_ZONES.blast, () => false, () => ({ x: 400, y: 300 }));
    const click = (x: number, y: number, options: object = {}) => {
      const event = new Event('pointerdown', { cancelable: true });
      Object.assign(event, { pointerId: 1, pointerType: 'mouse', isPrimary: true, button: 0, clientX: x, clientY: y, ...options });
      surface.dispatchEvent(event);
    };
    return { input, shoot, click, time: (time: number) => now = time };
  }

  it('plays the stroke the cursor points at from the bat, timed at the click', () => {
    const s = withMouse(); s.time(420); s.click(400, 120);
    expect(s.shoot).toHaveBeenCalledExactlyOnceWith('STRAIGHT', 420, expect.closeTo(0, 5)); s.input.dispose();
    const cover = withMouse(); cover.click(520, 180); expect(cover.shoot.mock.calls[0][0]).toBe('COVER_LONG_OFF'); cover.input.dispose();
    const pull = withMouse(); pull.click(220, 300); expect(pull.shoot.mock.calls[0][0]).toBe('LEG'); pull.input.dispose();
    const block = withMouse(); block.click(400, 480); expect(block.shoot.mock.calls[0][0]).toBe('DEFEND'); block.input.dispose();
  });

  it('plays the straight drive for a click on the bat itself, one stroke a ball, and nothing for the other buttons', () => {
    const s = withMouse(); s.click(404, 296);
    expect(s.shoot).toHaveBeenCalledExactlyOnceWith('STRAIGHT', 100, undefined);
    s.click(520, 180); expect(s.shoot).toHaveBeenCalledTimes(1); s.input.dispose();
    const right = withMouse(); right.click(520, 180, { button: 2 }); expect(right.shoot).not.toHaveBeenCalled(); right.input.dispose();
  });

  it('reads a left-hander\'s the other way round, as his swipes are', () => {
    const s = withMouse(true); s.click(520, 180);
    expect(s.shoot.mock.calls[0][0]).toBe('LONG_ON'); s.input.dispose();
  });

  it('plays nothing with the mouse where no bat is handed in: every build but the portal\'s', () => {
    const s = setup(); s.pointer('pointerdown', 300, 100, { pointerType: 'mouse', button: 0 });
    s.pointer('pointermove', 400, 20, { pointerType: 'mouse' });
    expect(s.shoot).not.toHaveBeenCalled(); s.input.dispose();
  });
});
