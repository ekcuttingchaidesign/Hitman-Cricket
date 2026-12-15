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
    + `<span class="sc-how"><span class="sc-arrow">${ARROW}</span><span class="sc-keys">${keycaps(cue.keys)}</span></span><b>${cue.name}</b></span>`).join('');
  return '<svg class="sc-lines" viewBox="-600 -600 1200 1200" aria-hidden="true">'
    + `${lines}<circle class="sc-contact" r="6"/></svg>${chips}`
    + '<span class="sc-word">SWIPE TO HIT</span>'
    + `<span class="sc-also">Or aim with the mouse and click · arrow keys work too ${keycaps('↑')}${keycaps('←')}${keycaps('↓')}${keycaps('→')}</span>`;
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

/** A key with the swipe it stands for: the key on a keyboard, the arrow on a touch screen. */
const cap = (key: string, arrow: string, extra = '') => `<span class="ph-cap${extra}"><i class="ph-k">${key}</i><i class="ph-t">${arrow}</i></span>`;

/**
 * How to bat, on the pause sheet's left half in landscape (Figma "For game
 * portals" L5): W over A, S and D with the stroke beside each, the straight
 * drive lit, the two drives that take two keys in the top corners, and the
 * arrows under it. On a touch screen the keys are the swipes' arrows. Named
 * the way round the batter in now stands, as his ground is.
 */
export function howToBatMarkup(left: boolean): string {
  const byKeys = new Map([0, 1, 2, 3, 4].map(i => { const lane = laneFor(i, left); return [lane.keys, lane.name] as const; }));
  const name = (keys: string) => byKeys.get(keys) ?? '';
  return `<div class="ph-head"><b>HOW TO BAT</b><span class="ph-k">Press as the ball arrives</span><span class="ph-t">Swipe as the ball arrives</span></div>`
    + `<div class="ph-map" aria-hidden="true">`
    + `<span class="ph-name is-up is-lit">${name('W')}</span>`
    + cap('W', '↑', ' is-w is-lit') + cap('A', '←', ' is-a') + cap('S', '↓', ' is-s') + cap('D', '→', ' is-d')
    + `<span class="ph-name is-left">${name('A')}</span><span class="ph-name is-right">${name('D')}</span><span class="ph-name is-down">Block</span>`
    + `<span class="ph-pair is-tl"><span class="ph-k">${keycaps('A+W')}</span><span class="ph-t">${cap('', '↖')}</span><b>${name('A+W')}</b></span>`
    + `<span class="ph-pair is-tr"><span class="ph-k">${keycaps('W+D')}</span><span class="ph-t">${cap('', '↗')}</span><b>${name('W+D')}</b></span>`
    + `</div>`
    + `<div class="ph-foot ph-k">Mouse: aim and click. Arrow keys work too ${keycaps('↑')}${keycaps('←')}${keycaps('↓')}${keycaps('→')}</div>`;
}

/**
 * One stroke's cue for a starter ball (`src/game/starter.ts`): its line from
 * the bat to its chip, lit, and under the batter the swipe in words, or its
 * keys on a keyboard. Up from the moment the bowler sets off until the ball is
 * dealt with; it takes no touch, so the swipe goes through it to the game.
 */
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
    + `<span class="sc-how"><span class="sc-arrow">${ARROW}</span><span class="sc-keys">${keycaps(stroke.keys)}<i class="sc-or">or</i>${keycaps(arrowsOf(stroke.keys))}</span></span><b>${name ?? stroke.name}</b></span>`
    + `<span class="sc-word">${stroke.swipe.toUpperCase()}</span>`
    + `<span class="sc-also">Press ${keycaps(stroke.keys)} or ${keycaps(arrowsOf(stroke.keys))} as the ball arrives, or point at it and click</span>`;
  host.appendChild(hint);
  requestAnimationFrame(() => hint.classList.add('is-on'));
  let closed = false;
  return { close() { if (closed) return; closed = true; hint.classList.remove('is-on'); window.setTimeout(() => hint.remove(), 300); } };
}
