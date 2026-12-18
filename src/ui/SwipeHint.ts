import { laneFor } from './ShotsIntro';

/**
 * The portal build's whole first-innings tutorial (`src/game/portal.ts`), from
 * the Figma file's "For game portals" page (L3, L4, P2): no cards and nothing to
 * press. Lines fan out from the bat to six chips, one a stroke, each naming it
 * beside how it is played: an arrow for the swipe on a touch screen, its keys
 * where there is a keyboard (`keys` on the body, `src/ui/PortalLayout.ts`).
 * The straight drive is lit in the game's orange, the first stroke to try.
 * Under the batter, SWIPE TO HIT, or on a keyboard that the arrow keys work too.
 * The bowler waits at his mark while it is up. It takes no touch, so a swipe
 * goes straight through it to the game, and the first touch or key puts it
 * away. Drawn the other way round for a left-hander, as his ground is.
 */
export interface SwipeHint {
  /** Fades it out and takes it off the page; safe to call twice. */
  close(): void;
}

interface Cue {
  /** Its lane in `ShotsIntro`, or null for the block, which has none. */
  lane: number | null;
  /** Where its chip stands from the bat, in design pixels: landscape, then upright. */
  wide: readonly [number, number];
  tall: readonly [number, number];
}

// Pull, on drive, straight drive, cover drive, cut, block, placed as the
// design places them for a right-hander.
const CUES: readonly Cue[] = [
  { lane: 0, wide: [-320, -92], tall: [-110, -18] },
  { lane: 1, wide: [-213, -223], tall: [-92, -128] },
  { lane: 2, wide: [0, -281], tall: [0, -205] },
  { lane: 3, wide: [197, -223], tall: [118, -128] },
  { lane: 4, wide: [313, -92], tall: [122, -18] },
  { lane: null, wide: [338, 52], tall: [112, 196] },
];

/** The same keys as arrows: every letter key has its arrow (`shotKey`), so W+D is ↑+→. */
const arrowsOf = (keys: string) => keys.replace(/[WASD]/g, k => ({ W: '↑', A: '←', S: '↓', D: '→' })[k as 'W']);
const keycaps = (keys: string) => keys.split('+').map(k => `<kbd>${k}</kbd>`).join('<i>+</i>');
/**
 * A stroke's keys as the starter's cue shows them: the arrow keys first, as
 * keycaps, and W A S D after them, small and quiet (the owner's call, 17
 * December 2026: the arrows are what a desktop player reaches for; How to bat on
 * the pause sheet already reads that way). The fan of every stroke shows the
 * arrows alone, its line at the foot naming W A S D once: with the letters on
 * every chip too, On drive and Cover drive ran into each other on a narrow
 * frame (v27's QA at 426 wide).
 */
const keysFirstArrows = (keys: string) => `${keycaps(arrowsOf(keys))}<small class="sc-alt">${keys.split('+').join(' ')}</small>`;
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/** The furthest a chip's middle stands from the bat sideways, in design pixels, as drawn. */
const REACH = { wide: 338, tall: 122 };
/** Room kept between a chip's middle and the edge of the screen, in design pixels. */
const EDGE = 88;

/**
 * The drawing, its lines and chips laid out from the bat for this hand and
 * this shape of frame, drawn `spread` as wide as the design (a squarer screen
 * than the design's 16:9, a tablet's, brings them in so none runs off it).
 */
export function swipeHintMarkup(left: boolean, wide: boolean, spread = 1): string {
  const flip = left ? -spread : spread;
  const cues = CUES.map(cue => {
    const lane = cue.lane === null ? null : laneFor(cue.lane, left);
    const [x, y] = wide ? cue.wide : cue.tall;
    return {
      dx: x * flip, dy: y,
      name: lane?.name ?? 'Block',
      angle: lane?.angle ?? 180,
      keys: lane?.keys ?? 'S',
      lit: cue.lane === 2,
    };
  });
  const lines = cues.map((cue, i) => `<line class="sc-line${cue.lit ? ' is-lit' : ''}" x1="0" y1="0" x2="${cue.dx}" y2="${cue.dy}" style="--i:${i}"/>`).join('');
  const chips = cues.map((cue, i) => `<span class="sc-chip${cue.lit ? ' is-lit' : ''}" style="--dx:${cue.dx};--dy:${cue.dy};--a:${cue.angle}deg;--i:${i}">`
    + `<span class="sc-how"><span class="sc-arrow">${ARROW}</span><span class="sc-keys">${arrowsOf(cue.keys).split('+').map(k => `<kbd>${k}</kbd>`).join('')}</span></span><b>${cue.name}</b></span>`).join('');
  return '<svg class="sc-lines" viewBox="-600 -600 1200 1200" aria-hidden="true">'
    + `${lines}<circle class="sc-contact" r="6"/></svg>${chips}`
    + '<span class="sc-word">SWIPE TO HIT</span>'
    + `<span class="sc-also">Arrow keys as the ball arrives, or aim and click <small class="sc-alt">W A S D work too</small></span>`;
}

/**
 * Puts the hint up over `host`, the lines fanning out from `at` (in the host's
 * pixels: the game puts it at the bat), and `under`, the batter's boots, where
 * the line under it stands.
 */
export function swipeHint(host: HTMLElement, at: { x: number; y: number; under: number }, left = false, putAway?: () => void): SwipeHint {
  const hint = document.createElement('div');
  hint.className = 'swipe-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.style.setProperty('--x', `${Math.round(at.x)}px`);
  hint.style.setProperty('--y', `${Math.round(at.y)}px`);
  hint.style.setProperty('--under', `${Math.round(at.under)}px`);
  const wide = document.body.classList.contains('land');
  // One design pixel as this screen draws it, measured, so the fan can be brought in to fit the width.
  hint.innerHTML = '<i class="sc-probe"></i>';
  host.appendChild(hint);
  const u = (hint.firstElementChild as HTMLElement).getBoundingClientRect().width / 100 || 1;
  const room = Math.min(at.x, host.clientWidth - at.x) / u - EDGE;
  const spread = Math.max(.55, Math.min(1, room / (wide ? REACH.wide : REACH.tall)));
  hint.innerHTML = swipeHintMarkup(left, wide, spread);
  // A frame later, so it fades in rather than appearing.
  requestAnimationFrame(() => hint.classList.add('is-on'));
  let closed = false;
  const close = () => {
    if (closed) return;
    closed = true;
    host.removeEventListener('pointerdown', got, true);
    window.removeEventListener('keydown', got, true);
    hint.classList.remove('is-on');
    window.setTimeout(() => hint.remove(), 300);
  };
  // The player's first touch or key is them having got it, and the bowler can go.
  const got = () => { if (!closed) putAway?.(); close(); };
  host.addEventListener('pointerdown', got, true);
  window.addEventListener('keydown', got, true);
  return { close };
}

/**
 * How to bat, on the portal's landscape pause sheet (Figma "Playgama build",
 * APPROVED, P1 · F3 wagon wheel, fitted): the ground in the middle with the
 * pitch and the batter, a line from him to each stroke, and the eight strokes
 * round it where the ball goes off the bat, the arrow keys on each and the
 * letters under them, quieter. Drawn on a 288 by 188 plan in design units.
 * The keys stay where they point; a left-hander's strokes swap sides
 * (`laneFor`). On touch each chip shows the swipe instead.
 */
const WHEEL: readonly { keys: string; deg: number; x: number; y: number; w: number; swipe: string }[] = [
  { keys: 'W', deg: 0, x: 104, y: 0, w: 80, swipe: '↑' },
  { keys: 'W+D', deg: 45, x: 188, y: 26, w: 72, swipe: '↗' },
  { keys: 'D', deg: 90, x: 216, y: 72, w: 72, swipe: '→' },
  { keys: 'D+S', deg: 135, x: 188, y: 118, w: 72, swipe: '↘' },
  { keys: 'S', deg: 180, x: 104, y: 144, w: 80, swipe: '↓' },
  { keys: 'A+S', deg: 225, x: 28, y: 118, w: 72, swipe: '↙' },
  { keys: 'A', deg: 270, x: 0, y: 72, w: 72, swipe: '←' },
  { keys: 'A+W', deg: 315, x: 28, y: 26, w: 72, swipe: '↖' },
];
/** The arrows a stroke's keys are, the up or down one first; and its letters, as the design writes them. */
const WHEEL_ARROWS: Record<string, string> = { W: '↑', 'W+D': '↑→', D: '→', 'D+S': '↓→', S: '↓', 'A+S': '↓←', A: '←', 'A+W': '↑←' };
const WHEEL_LETTERS: Record<string, string> = { W: 'W', 'W+D': 'W + D', D: 'D', 'D+S': 'S + D', S: 'S', 'A+S': 'A + S', A: 'A', 'A+W': 'A + W' };

/** The ground under the strokes: the circle, the ring, the pitch, the batter and a line to each. */
const GROUND = (() => {
  const CX = 144, CY = 94, R = 46, BY = CY + 10;
  const ray = (x2: number, y2: number, lit: boolean) => {
    const a = Math.atan2(y2 - BY, x2 - CX), s = 4.5, f = (v: number) => v.toFixed(1);
    const head = [[x2, y2], [x2 - s * Math.cos(a - .5), y2 - s * Math.sin(a - .5)], [x2 - s * Math.cos(a + .5), y2 - s * Math.sin(a + .5)]].map(q => q.map(f).join(',')).join(' ');
    const cls = lit ? ' class="is-lit"' : '';
    return `<line${cls} x1="${CX}" y1="${BY}" x2="${f(x2 - 3 * Math.cos(a))}" y2="${f(y2 - 3 * Math.sin(a))}"/><polygon${cls} points="${head}"/>`;
  };
  const rays = WHEEL.map(({ deg }) => { const a = (deg - 90) * Math.PI / 180; return ray(CX + (R - 3) * Math.cos(a), CY + (R - 3) * Math.sin(a), deg === 0); });
  // The lit one last, so it lies over the rest.
  rays.push(rays.shift()!);
  return `<svg class="ph-ground" viewBox="0 0 288 188" aria-hidden="true"><circle class="ph-field" cx="${CX}" cy="${CY}" r="${R}"/>`
    + `<circle class="ph-ring" cx="${CX}" cy="${CY}" r="${(R * .55).toFixed(1)}"/><rect class="ph-pitch" x="${CX - 3.5}" y="${BY - 24}" width="7" height="26" rx="1.5"/>`
    + `<g class="ph-rays">${rays.join('')}</g><circle class="ph-batter" cx="${CX}" cy="${BY}" r="3"/></svg>`;
})();

export function howToBatMarkup(left: boolean): string {
  const names = new Map([0, 1, 2, 3, 4, 5, 6].map(i => { const lane = laneFor(i, left); return [lane.keys, lane.name] as const; }));
  const chips = WHEEL.map(({ keys, x, y, w, swipe }) => {
    const lit = keys === 'W';
    const caps = [...WHEEL_ARROWS[keys]].map(a => `<i>${a}</i>`).join('');
    return `<span class="ph-chip${lit ? ' is-lit' : ''}" style="--x:${x};--y:${y};--w:${w}">`
      + `<span class="ph-caps ph-k">${caps}</span><span class="ph-caps ph-t"><i>${swipe}</i></span>`
      + `<b>${names.get(keys) ?? 'Block'}</b><small class="ph-k">${WHEEL_LETTERS[keys]}</small></span>`;
  }).join('');
  return `<div class="ph-head"><b>HOW TO BAT</b><span class="ph-k">Arrow keys or W A S D</span><span class="ph-t">Swipe the way the ball goes</span></div>`
    + `<div class="ph-wheel" aria-hidden="true">${GROUND}${chips}</div>`;
}

/**
 * One stroke's cue for a starter ball (`src/game/starter.ts`): its line from
 * the bat to its chip, lit, and under the batter the swipe in words, or its
 * keys on a keyboard. Up from the moment the bowler sets off until the ball is
 * dealt with; it takes no touch, so the swipe goes through it to the game.
 */
/**
 * A starter ball's swipe on a touch screen, shown rather than drawn as a line to where the ball
 * goes (the owner's pick of 18 December 2026, version A of the claude.ai artifact "Starter cue ·
 * swipe nudge"): a fingertip pressing, running the swipe's way along a short track and lifting,
 * again after a beat, under the stroke's name where the thumb already is. The track is turned to
 * the swipe (`angle`, 0 up and clockwise, as the chip's arrow) and set lower the more upright it
 * is, so an upward swipe never runs into the words over it. Hidden on a keyboard.
 */
export function nudgeMarkup(angle: number): string {
  const drop = Math.round(30 * Math.abs(Math.cos(angle * Math.PI / 180)));
  return `<span class="sc-nudge" style="--rot:${angle - 90}deg;--drop:${drop}"><i class="sc-track"></i><i class="sc-trail"></i><i class="sc-head"></i><i class="sc-ring"></i><i class="sc-tip"></i></span>`;
}

export function starterCue(host: HTMLElement, at: { x: number; y: number; under: number }, lane: number, left = false, name?: string): SwipeHint {
  const cue = CUES.find(one => one.lane === lane) ?? CUES[2];
  const stroke = laneFor(lane, left);
  const wide = document.body.classList.contains('land');
  const [x, y] = wide ? cue.wide : cue.tall;
  const dx = x * (left ? -1 : 1) * (wide ? .8 : 1), dy = y;
  const hint = document.createElement('div');
  hint.className = 'swipe-hint is-starter';
  hint.setAttribute('aria-hidden', 'true');
  hint.style.setProperty('--x', `${Math.round(at.x)}px`);
  hint.style.setProperty('--y', `${Math.round(at.y)}px`);
  hint.style.setProperty('--under', `${Math.round(at.under)}px`);
  hint.innerHTML = '<svg class="sc-lines" viewBox="-600 -600 1200 1200" aria-hidden="true">'
    + `<line class="sc-line is-lit" x1="0" y1="0" x2="${dx}" y2="${dy}" style="--i:0"/><circle class="sc-contact" r="6"/></svg>`
    + `<span class="sc-chip is-lit" style="--dx:${dx};--dy:${dy};--a:${stroke.angle}deg;--i:0">`
    + `<span class="sc-how"><span class="sc-arrow">${ARROW}</span><span class="sc-keys">${keysFirstArrows(stroke.keys)}</span></span><b>${name ?? stroke.name}</b></span>`
    + `<span class="sc-word">${stroke.swipe.toUpperCase()}</span>`
    + nudgeMarkup(stroke.angle)
    + `<span class="sc-also">Press ${keycaps(arrowsOf(stroke.keys))} as the ball arrives, or point at it and click <small class="sc-alt">or ${stroke.keys.split('+').join(' ')}</small></span>`;
  host.appendChild(hint);
  requestAnimationFrame(() => hint.classList.add('is-on'));
  let closed = false;
  return { close() { if (closed) return; closed = true; hint.classList.remove('is-on'); window.setTimeout(() => hint.remove(), 300); } };
}
