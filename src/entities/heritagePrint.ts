/**
 * The heritage kits' all-over patterns (`HERITAGE_KITS` in
 * `src/game/heritage-kits.ts`), painted by `paintKitPrint` under everything
 * else on the shirt. Each is one idea drawn round the whole shirt and down
 * both sleeves: a street's wavy paving, rain, a cut across stripes, bubbles
 * rising, powder off the shoulders, strings struck, a tailor's check.
 * Drawn from a seed of their own, so a kit is the same every time.
 *
 * Everything is in metres. On the torso x runs round him with the chest's
 * middle halfway and the back's at both ends, and y up from the hem; on a
 * sleeve x runs round the arm and y down it from the shoulder. A pattern that
 * goes round repeats a whole number of times, so it meets itself.
 */
export type HeritagePattern =
  | { kind: 'brocade'; line: string; light: string }
  | { kind: 'paving'; stripe: string; edge: string }
  | { kind: 'rain'; dark: string; mid: string; light: string }
  | { kind: 'cut'; stripe: string; blade: string }
  | { kind: 'bubbles'; white: string; blue: string }
  | { kind: 'powder'; sleeve: string; grain: string; dark: string }
  | { kind: 'strings'; line: string; glow: string }
  | { kind: 'check'; dark: string; light: string; fine: string };

const TAU = Math.PI * 2;
function dice(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
type Ctx = CanvasRenderingContext2D;
function shape(ctx: Ctx, points: [number, number][], colour: string) {
  ctx.fillStyle = colour; ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath(); ctx.fill();
}
function line(ctx: Ctx, points: [number, number][], colour: string, width: number) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.stroke();
}
/** Calls `draw` at x and either side of the seam too, so what stands across the join is whole. */
const round = (across: number, x: number, reach: number, draw: (x: number) => void) => {
  draw(x); if (x < reach) draw(x + across); if (x > across - reach) draw(x - across);
};

/** A damask in the cloth's own white: diamonds with a small crown in each, in two shades so it shows only as the light moves over it. */
function brocade(ctx: Ctx, across: number, tall: number, count: number, line_: string, light: string) {
  const step = across / count, row = step * 1.12;
  for (let j = -1; j * row / 2 < tall + row; j++) for (let i = 0; i <= count; i++) {
    const x = (i + (j % 2 ? .5 : 0)) * step, y = j * row / 2;
    round(across, x, step, at => {
      const w = step * .47, h = row * .47;
      line(ctx, [[at, y - h], [at + w, y], [at, y + h], [at - w, y], [at, y - h], [at + w, y]], light, .0045);
      const k = step * .2;
      shape(ctx, [[at - k, y - k * .7], [at + k, y - k * .7], [at + k * 1.15, y + k * .75], [at + k * .5, y + k * .15], [at, y + k], [at - k * .5, y + k * .15], [at - k * 1.15, y + k * .75]], line_);
    });
  }
}

/** Broad stripes with a swell in them, a promenade's wavy paving stood on end, a thin light line down one side of each. */
function paving(ctx: Ctx, across: number, tall: number, count: number, stripe: string, edge: string, middle: boolean) {
  const step = across / count, half = step / 4;
  const sway = (y: number) => .0125 * Math.sin(y / .235 * TAU);
  for (let i = 0; i <= count; i++) {
    const x = (i + (middle ? 0 : .5)) * step, left: [number, number][] = [], right: [number, number][] = [];
    for (let y = -.01; y <= tall + .02; y += .008) { left.push([x - half + sway(y), y]); right.push([x + half + sway(y), y]); }
    shape(ctx, [...left, ...[...right].reverse()], stripe);
    line(ctx, right, edge, .0045);
  }
}

/** Rain across the shirt, all one lean: long dark streaks, shorter ones over them and a few that catch the light. */
function rain(ctx: Ctx, across: number, tall: number, seed: number, dark: string, mid: string, light: string) {
  const r = dice(seed), lean = .34, area = across * tall / .573;
  const fall = (count: number, long: number, wide: number, colour: string) => {
    for (let k = 0; k < count * area; k++) {
      const x = r() * across, y = r() * (tall + long) - long / 2, l = long * (.55 + r() * .7), w = wide * (.7 + r() * .6);
      round(across, x, l, at => shape(ctx, [[at + lean * l / 2, y + l / 2], [at - lean * l / 2 + w, y - l / 2 + w], [at - lean * l / 2, y - l / 2], [at - lean * l / 2 - w, y - l / 2 + w]], colour));
    }
  };
  fall(46, .24, .0125, dark); fall(30, .15, .007, mid); fall(30, .15, .0058, light);
}

/** Narrow stripes, sliced across on the slant by a blade: under the cut they have slipped half a step, so dark meets light all along it. */
function cut(ctx: Ctx, across: number, tall: number, count: number, stripe: string, blade: string, from: number, to: number) {
  const step = across / count;
  // One straight slant across his chest and one across his back, turning under the arms, so it meets itself.
  const high = (x: number) => { const t = ((x / across + .25) % 1 + 1) % 1; return from + (to - from) * (1 - Math.abs(2 * t - 1)); };
  const edge: [number, number][] = [];
  for (let x = -.02; x <= across + .02; x += .006) edge.push([x, high(x)]);
  for (const above of [true, false]) {
    ctx.save(); ctx.beginPath();
    edge.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.lineTo(across + .02, above ? tall + .05 : -.05); ctx.lineTo(-.02, above ? tall + .05 : -.05); ctx.closePath(); ctx.clip();
    for (let i = -1; i <= count; i++) { const x = (i + (above ? .25 : .75)) * step; shape(ctx, [[x, -.05], [x + step / 2, -.05], [x + step / 2, tall + .05], [x, tall + .05]], stripe); }
    ctx.restore();
  }
  line(ctx, edge, blade, .007);
}

/** Lozenges packed at the foot and going up like bubbles, smaller and further apart, a blue one here and there. */
function bubbles(ctx: Ctx, across: number, tall: number, count: number, white: string, blue: string, seed: number, up: (y: number) => number) {
  const step = across / count, row = step * 1.5, r = dice(seed);
  for (let j = -1; j * row / 2 < tall + row; j++) for (let i = 0; i < count; i++) {
    const x = (i + (j % 2 ? .5 : 0)) * step, y = j * row / 2, full = up(y), luck = r(), hue = r();
    if (full <= .04 || luck > full * 2.4) continue;
    const k = Math.min(.93, .25 + full * .8), rise = (1 - full) * (luck - .5) * step * .5;
    round(across, x, step, at => shape(ctx, [[at, y - row / 2 * k + rise], [at + step / 2 * k, y + rise], [at, y + row / 2 * k + rise], [at - step / 2 * k, y + rise]], hue < .17 ? blue : white));
  }
}

/** Round grains of powder in staggered rows, as big as `size` says at each height: a clean fade, never a splash. Scattered grains were tried and read as blood on a white sleeve. */
function grains(ctx: Ctx, across: number, tall: number, count: number, colour: string, size: (y: number) => number) {
  const step = across / count, row = step * .866;
  ctx.fillStyle = colour;
  for (let j = 0; j * row < tall + row; j++) for (let i = 0; i < count; i++) {
    const y = j * row, d = size(y) * step;
    if (d < .0012) continue;
    round(across, (i + (j % 2 ? .5 : 0)) * step, step, x => { ctx.beginPath(); ctx.arc(x, y, d, 0, TAU); ctx.fill(); });
  }
}

/** Pinstripes strung from the shoulders to the hem and struck: still at both ends, shaking hardest across the chest, each its own way. */
function strings(ctx: Ctx, across: number, tall: number, count: number, colour: string, glow: string, seed: number, middle: number, spread: number, most: number) {
  const r = dice(seed), step = across / count;
  for (let i = 0; i < count; i++) {
    const x = (i + .5) * step, hard = most * (.45 + r() * .75), wave = .02 + r() * .012, phase = r() * TAU;
    const path: [number, number][] = [];
    for (let y = -.01; y <= tall + .02; y += .0022) {
      const loud = Math.exp(-(((y - middle) / spread) ** 2));
      path.push([x + hard * loud * (Math.asin(Math.sin(y / wave * TAU + phase)) / (Math.PI / 2)), y]);
    }
    round(across, x, .05, at => { const moved = path.map(([px, py]): [number, number] => [px + at - x, py]); line(ctx, moved, glow, .0105); line(ctx, moved, colour, .0048); });
  }
}

/** A tailor's check: broad shadow bands both ways, darkest where they cross, with a fine light line boxing them in. */
function check(ctx: Ctx, across: number, tall: number, count: number, dark: string, light: string, fine: string) {
  const step = across / count;
  ctx.save(); ctx.globalAlpha = .62;
  for (let i = 0; i <= count; i++) for (const [o, w] of [[-.14, .1], [.04, .1]]) shape(ctx, [[(i + o) * step, -.02], [(i + o + w) * step, -.02], [(i + o + w) * step, tall + .02], [(i + o) * step, tall + .02]], dark);
  for (let j = 0; j * step < tall + step; j++) for (const [o, w] of [[-.14, .1], [.04, .1]]) shape(ctx, [[-.02, (j + o) * step], [across + .02, (j + o) * step], [across + .02, (j + o + w) * step], [-.02, (j + o + w) * step]], dark);
  ctx.restore();
  for (let i = 0; i <= count; i++) line(ctx, [[i * step, -.02], [i * step, tall + .02]], light, .0042);
  for (let j = 0; j * step < tall + step; j++) line(ctx, [[-.02, j * step], [across + .02, j * step]], light, .0042);
  for (let i = 0; i < count; i++) line(ctx, [[(i + .5) * step, -.02], [(i + .5) * step, tall + .02]], fine, .0032);
  for (let j = 0; j * step < tall + step; j++) line(ctx, [[-.02, (j + .5) * step], [across + .02, (j + .5) * step]], fine, .0032);
}

/** One pattern over one part of the shirt, `across` metres round and `tall` high. */
export function paintHeritage(ctx: Ctx, p: HeritagePattern, part: 'torso' | 'sleeve', across: number, tall: number) {
  const body = part === 'torso';
  ctx.save();
  switch (p.kind) {
    case 'brocade': brocade(ctx, across, tall, body ? 10 : 5, p.line, p.light); break;
    case 'paving': paving(ctx, across, tall, body ? 8 : 4, p.stripe, p.edge, !body); break;
    case 'rain': rain(ctx, across, tall, body ? 7 : 19, p.dark, p.mid, p.light); break;
    case 'cut': cut(ctx, across, tall, body ? 14 : 6, p.stripe, p.blade, body ? .015 : -.4, body ? .19 : -.4); break;
    case 'bubbles': body
      ? bubbles(ctx, across, tall, 14, p.white, p.blue, 5, y => Math.max(0, 1 - y / .4))
      : bubbles(ctx, across, tall, 7, p.white, p.blue, 8, y => Math.max(0, 1 - (tall - y) / .15)); break;
    case 'powder':
      if (body) grains(ctx, across, tall, 44, p.dark, y => .52 * Math.max(0, 1 - y / .3));
      else {
        shape(ctx, [[-.02, -.02], [across + .02, -.02], [across + .02, tall + .02], [-.02, tall + .02]], p.sleeve);
        grains(ctx, across, tall, 20, p.grain, y => .74 * Math.max(0, 1 - y / .185));
      }
      break;
    case 'strings': strings(ctx, across, tall, body ? 24 : 11, p.line, p.glow, body ? 4 : 9, body ? .27 : .13, body ? .13 : .06, body ? .0165 : .011); break;
    case 'check': check(ctx, across, tall, body ? 9 : 4, p.dark, p.light, p.fine); break;
  }
  ctx.restore();
}
