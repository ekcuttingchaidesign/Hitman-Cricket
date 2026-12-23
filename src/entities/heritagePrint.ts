/**
 * The heritage kits' all-over patterns (`HERITAGE_KITS` in
 * `src/game/heritage-kits.ts`), painted by `paintKitPrint` under everything
 * else on the shirt. Each is one idea drawn round the whole shirt and down
 * both sleeves: scales climbing from a hem, a street's wavy paving, shadow ribs, a mill's gingham, a
 * cut across stripes, powder off the shoulders, strings struck, a tailor's
 * check.
 * Drawn from a seed of their own, so a kit is the same every time.
 *
 * Everything is in metres. On the torso x runs round him with the chest's
 * middle halfway and the back's at both ends, and y up from the hem; on a
 * sleeve x runs round the arm and y down it from the shoulder. A pattern that
 * goes round repeats a whole number of times, so it meets itself.
 */
export type HeritagePattern =
  | { kind: 'mail'; scale: string; line: string; pop: string; side: string; pipe: string }
  | { kind: 'ribs'; dark: string }
  | { kind: 'paving'; stripe: string; edge: string }
  | { kind: 'gingham'; dark: string; cross: string }
  | { kind: 'cut'; stripe: string; blade: string }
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

/** Shadow stripes in the cloth's own colour, in pairs, a broad one and a thin one, from the hem up to the yoke. */
function ribs(ctx: Ctx, across: number, tall: number, dark: string) {
  const count = 36, step = across / count;
  for (let i = 0; i <= count; i++) for (const [o, w] of [[.08, .44], [.66, .16]]) {
    // The yoke dips at the front and the back and climbs over the shoulders.
    const x = (i + o) * step, top = tall - .075 - .05 * Math.abs(Math.cos(x / across * TAU));
    shape(ctx, [[x, -.02], [x + w * step, -.02], [x + w * step, top], [x, top]], dark);
  }
}

/**
 * The cuffs' scales climbing the shirt from its hem: packed at the foot,
 * turning from `colour` to `pop` as they shrink away into the white. A royal
 * robe's ermine was tried here and read as Christmas trees, and scales
 * dropped at random as crumbs.
 */
function mail(ctx: Ctx, across: number, count: number, top: number, colour: string, edge: string, pop: string) {
  const step = across / count, row = step * .52, rows = Math.round(top / row);
  for (let j = rows; j >= -1; j--) for (let i = 0; i < count; i++) {
    const t = Math.max(0, j) / rows, size = step * .56 * (1 - .72 * Math.max(0, (t - .45) / .55));
    round(across, (i + (j & 1 ? .5 : 0)) * step, step, x => {
      ctx.beginPath(); ctx.ellipse(x, j * row, size, size * 1.05, 0, 0, TAU);
      ctx.fillStyle = t > .5 ? pop : colour; ctx.fill(); ctx.strokeStyle = edge; ctx.lineWidth = step * .085; ctx.stroke();
    });
  }
}

/** A panel under each arm, from the hem to the armhole, piped down both edges. */
function sides(ctx: Ctx, across: number, tall: number, colour: string, pipe: string) {
  for (const x of [across / 4, across * 3 / 4]) for (const [w, c] of [[.037, pipe], [.026, colour]] as const) shape(ctx, [[x - w, -.02], [x + w, -.02], [x + w, tall], [x - w, tall]], c);
}

/** Gingham: equal bands of shadow both ways, a deeper square where they cross. */
function gingham(ctx: Ctx, across: number, tall: number, count: number, dark: string, cross: string) {
  const step = across / count, half = step / 2;
  const square = (x0: number, y0: number, x1: number, y1: number, colour: string) => shape(ctx, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], colour);
  for (let i = 0; i < count; i++) square(i * step, -.02, i * step + half, tall + .02, dark);
  for (let j = 0; j * step < tall + step; j++) {
    square(-.02, j * step, across + .02, j * step + half, dark);
    for (let i = 0; i < count; i++) square(i * step, j * step, i * step + half, j * step + half, cross);
  }
}

/** Small scales in rows over a cuff, a shade off its own colour. */
export function scales(ctx: Ctx, x0: number, y0: number, w: number, h: number, colour: string, rows: number) {
  const r = h / rows, count = Math.round(w / (r * 1.5)), step = w / count;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
  ctx.strokeStyle = colour; ctx.lineWidth = r * .22;
  for (let j = -1; j <= rows; j++) for (let i = -1; i <= count; i++) {
    ctx.beginPath(); ctx.ellipse(x0 + (i + (j % 2 ? .5 : 0)) * step, y0 + j * r, step / 2, r * 1.15, 0, 0, Math.PI); ctx.stroke();
  }
  ctx.restore();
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
    // The body alone: the shoulders and the sleeves are plain cloth.
    case 'ribs': if (body) ribs(ctx, across, tall, p.dark); break;
    // The body alone: the sleeves have their cuffs.
    case 'mail': if (body) { mail(ctx, across, 24, .165, p.scale, p.line, p.pop); sides(ctx, across, tall, p.side, p.pipe); } break;
    case 'paving': paving(ctx, across, tall, body ? 8 : 4, p.stripe, p.edge, !body); break;
    case 'gingham': gingham(ctx, across, tall, body ? 26 : 12, p.dark, p.cross); break;
    case 'cut': cut(ctx, across, tall, body ? 14 : 6, p.stripe, p.blade, body ? .015 : -.4, body ? .19 : -.4); break;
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
