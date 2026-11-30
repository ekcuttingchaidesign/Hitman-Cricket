import { TITLE as BRAND_TITLE } from './brand';
import { avatarSrc, kitColour } from '../config/board';
import { measureName } from './tier';
import type { StatsFacts } from './StatsCard';
import { SUPER10_CARD_ART } from './super10-card-art';

/**
 * The career card as My Stats draws it (UI v1), painted on a canvas for the
 * share picture: the tier's material, the logo and the tier's pill, the
 * player's face and name, the career figure, and on the top two rungs the line
 * to the next one — the star behind a Star card, the gold batsman behind a
 * Hitman's. The page draws the same card in HTML (`StatsSheet.ts`); this is
 * the one that leaves the phone, so it is drawn to match it rather than the
 * older card it replaces.
 */

export const TIER_CARD = { width: 362, height: 214, radius: 24 } as const;

const titleArt = BRAND_TITLE;
const super10Art = new URL('../assets/super10/logo.svg', import.meta.url).href;
const starArt = new URL('../assets/kit/card-star.svg', import.meta.url).href;
const batsmanArt = new URL('../assets/kit/card-batsman.svg', import.meta.url).href;

const UI = "Satoshi, 'Segoe UI', Arial, sans-serif";
const ui = (weight: number, size: number) => `${weight} ${size}px ${UI}`;
const display = (size: number) => `400 ${size}px Jaro, Impact, sans-serif`;

const cache = new Map<string, Promise<HTMLImageElement>>();
function load(src: string) {
  let found = cache.get(src);
  if (!found) {
    found = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Could not load ${src}`));
      image.src = src;
    });
    cache.set(src, found);
  }
  return found;
}

/** The faces and the art, fetched before anything is measured. */
export async function prepareTierCard() {
  await Promise.all([
    document.fonts.load(display(13), 'A'), document.fonts.load(ui(700, 18), 'A'), document.fonts.load(ui(900, 40), '0'),
    document.fonts.load(ui(500, 12), 'a'),
  ]).catch(() => {});
  await Promise.all([titleArt, super10Art, starArt, batsmanArt].map(src => load(src).catch(() => null)));
}

/** What each material is made of, in the same colours the page's CSS uses. */
interface Material {
  stops: [number, string][];
  angle: number;
  edge: string;
  ink: string;
  quiet: string;
  pill: string | [string, string, string];
  pillInk: string;
  /** The name and the figure: a flat ink, or a metal running top to bottom. */
  metal?: [string, string, string];
  ring: string;
  sheen: [number, string][];
}

const SHEEN: [number, string][] = [[0.1875, '#ffffff00'], [0.46875, '#ffffff14'], [0.5625, '#ffffff00']];

const MATERIALS: Record<string, Material> = {
  debutant: {
    stops: [[0, '#2b4c78'], [0.55, '#1a3352'], [1, '#0f1f36']], angle: 135.6, edge: '#b9cde680',
    ink: '#f5efe6', quiet: '#a9bfd8', pill: '#5c83b540', pillInk: '#bfd3ec', ring: '#ffffff40', sheen: SHEEN,
  },
  emerging: {
    stops: [[0, '#e8b98c'], [0.28, '#b9784a'], [0.5, '#f0c79e'], [0.72, '#9a5a2f'], [1, '#c98b5a']], angle: 149.4, edge: '#ffe2c4',
    ink: '#2a1608', quiet: '#5a3218', pill: '#2a1608d9', pillInk: '#f0c79e', ring: '#2a160840', sheen: SHEEN,
  },
  star: {
    stops: [[0, '#2a2e35'], [0.45, '#121418'], [1, '#07080a']], angle: 149.4, edge: '#ffffff',
    ink: '#f5efe6', quiet: '#a9b2bc', pill: ['#f6f8fa', '#9aa3ac', '#e3e8ed'], pillInk: '#111316',
    metal: ['#ffffff', '#b8c0c8', '#f2f5f8'], ring: '#ffffff40', sheen: [[0.1875, '#ffffff00'], [0.46875, '#ffffff1f'], [0.5625, '#ffffff00']],
  },
  hitman: {
    stops: [[0, '#1c1608'], [0.5, '#0a0805'], [1, '#050403']], angle: 149.4, edge: '#fff0b8',
    ink: '#f5efe6', quiet: '#bfa15a', pill: ['#fff0b8', '#c99a35', '#f7d774'], pillInk: '#1a1204',
    metal: ['#fff0b8', '#e3b04b', '#ffe08a'], ring: '#f3d27a',
    sheen: [[0.1875, '#ffffff00'], [0.45, '#ffe08a1a'], [0.5, '#ff9cd012'], [0.55, '#8fe3ff12'], [0.6125, '#ffffff00']],
  },
};

/**
 * The Test Marathon's EMERGING PLAYER is the red of a Dukes ball, lit from
 * the top left, with bronze trim and the end card's chevrons faint across it.
 * The page draws the same (`.st-card.is-marathon.tier-emerging`).
 */
const MARATHON_EMERGING: Material = {
  stops: [[0, '#7a1420'], [0.52, '#4a0a13'], [1, '#22040a']], angle: 155, edge: '#d9a877',
  ink: '#fbf1e6', quiet: '#e0b4a4', pill: ['#f0c79e', '#b9784a', '#e8b98c'], pillInk: '#2a1608', ring: '#d9a87780', sheen: SHEEN,
};

/**
 * The Test Marathon's card is its green, crimson rising from the foot — but
 * its EMERGING PLAYER is red leather, and its STAR the Star card itself,
 * black and silver, as the page draws them.
 */
function marathonOf(base: Material, tier: string): Material {
  if (tier === 'star') return base;
  if (tier === 'emerging') return MARATHON_EMERGING;
  return {
    ...base,
    stops: [[0, '#0b3a24'], [0.55, '#052015'], [1, '#021009']], angle: 160,
    edge: tier === 'hitman' ? '#f3d27a' : '#3f7d5a',
    ink: '#f5efe6', quiet: '#b5c7bc', ring: '#ffffff40',
    pill: tier === 'hitman' ? base.pill : '#ffffff1f',
    pillInk: tier === 'hitman' ? base.pillInk : '#e7f0ea',
    metal: tier === 'hitman' ? base.metal : undefined,
  };
}

/**
 * Super10's card, rung by rung, in the page's colours (`.st-card.is-super10`):
 * ink, brushed violet, black chrome, and gold foil on ink with a Volt glint in
 * the edge and the badge, the figure and the name pure gold.
 */
const SUPER10_MATERIALS: Record<string, Material> = {
  debutant: {
    stops: [[0, '#1e0b47'], [1, '#0b031d']], angle: 135, edge: '#8b5cf68c',
    ink: '#ffffff', quiet: '#e4e1f299', pill: '#ffffff14', pillInk: '#e4e1f2', ring: '#8b5cf680', sheen: SHEEN,
  },
  emerging: {
    stops: [[0, '#a27bff'], [0.45, '#7c4deb'], [1, '#4a1db0']], angle: 135, edge: '#e4d9ff',
    ink: '#12052b', quiet: '#12052bb3', pill: '#12052bd9', pillInk: '#d9c9ff', ring: '#12052b40', sheen: SHEEN,
  },
  star: {
    stops: [[0, '#22202b'], [0.5, '#0e0d13'], [1, '#17141f']], angle: 135, edge: '#cfc9e6',
    ink: '#f5efe6', quiet: '#e4e1f28c', pill: ['#ffffff', '#b8b4c8', '#e3e0ee'], pillInk: '#12052b',
    metal: ['#ffffff', '#b9b3cc', '#f2f0f8'], ring: '#ffffff40', sheen: [[0.1875, '#ffffff00'], [0.46875, '#ffffff1f'], [0.5625, '#ffffff00']],
  },
  hitman: {
    stops: [[0, '#160738'], [0.6, '#0a031c'], [1, '#050109']], angle: 149, edge: '#f5c451',
    ink: '#f5efe6', quiet: '#f5c451d9', pill: ['#fff1b8', '#f5c451', '#e2f27a'], pillInk: '#2a1a05',
    metal: ['#fff4c7', '#f5c451', '#b8862b'], ring: '#f5c451',
    sheen: [[0.1875, '#ffffff00'], [0.45, '#f5c4511a'], [0.6125, '#ffffff00']],
  },
};

/**
 * The end card's chevrons as a faint field across a card, strongest at the
 * top left and gone by the foot — as the page's `.st-card-grain` is masked.
 */
function chevrons(w: number, h: number): HTMLCanvasElement {
  const scale = 3, out = document.createElement('canvas');
  out.width = w * scale; out.height = h * scale;
  const c = out.getContext('2d')!;
  c.scale(scale, scale);
  c.strokeStyle = '#ffffff0f'; c.lineWidth = 2.2;
  c.beginPath();
  for (let y = 0; y < h + 14; y += 14) {
    for (let x = 0; x < w + 22; x += 22) { c.moveTo(x + 3, y + 11); c.lineTo(x + 11, y + 4); c.lineTo(x + 19, y + 11); }
  }
  c.stroke();
  c.globalCompositeOperation = 'destination-in';
  c.fillStyle = angled(c, w, h, 160, [[0.1, '#000'], [0.85, '#0000']]);
  c.fillRect(0, 0, w, h);
  return out;
}

/** A CSS-style angled gradient across a box. */
function angled(ctx: CanvasRenderingContext2D, w: number, h: number, angle: number, stops: [number, string][]) {
  const a = (angle - 90) * Math.PI / 180;
  const half = Math.abs(w / 2 * Math.cos(a)) + Math.abs(h / 2 * Math.sin(a));
  const cx = w / 2, cy = h / 2, dx = Math.cos(a) * half, dy = Math.sin(a) * half;
  const g = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function tracked(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  let at = x;
  for (const ch of text) { ctx.fillText(ch, at, y); at += ctx.measureText(ch).width + spacing; }
  return at - x - spacing;
}
function trackedWidth(ctx: CanvasRenderingContext2D, text: string, spacing: number) {
  return [...text].reduce((sum, ch) => sum + ctx.measureText(ch).width + spacing, -spacing);
}

/** Text in a metal running top to bottom across its own height. */
function metalFill(ctx: CanvasRenderingContext2D, metal: [string, string, string], top: number, h: number) {
  const g = ctx.createLinearGradient(0, top, 0, top + h);
  g.addColorStop(0, metal[0]); g.addColorStop(0.5, metal[1]); g.addColorStop(1, metal[2]);
  return g;
}

/** The card, at (x, y), at its own 362 by 214. */
export async function paintTierCard(
  ctx: CanvasRenderingContext2D, facts: StatsFacts, who: { name: string; avatar: number } | null, x: number, y: number,
) {
  const tier = facts.tier.key;
  const base = MATERIALS[tier] ?? MATERIALS.debutant;
  const s10 = facts.mode === 'super10';
  const m = s10 ? SUPER10_MATERIALS[tier] ?? SUPER10_MATERIALS.debutant : facts.mode === 'marathon' ? marathonOf(base, tier) : base;
  const { width: W, height: H, radius: R } = TIER_CARD;
  ctx.save();
  ctx.translate(x, y);

  // The drop shadow under it, then the material, clipped to the card.
  ctx.save();
  ctx.shadowColor = '#0000008c'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 16;
  rounded(ctx, 0, 0, W, H, R); ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
  ctx.save();
  rounded(ctx, 0, 0, W, H, R); ctx.clip();
  ctx.fillStyle = angled(ctx, W, H, m.angle, m.stops); ctx.fillRect(0, 0, W, H);
  if (m === MARATHON_EMERGING) {
    // Lit from the top left, and the chevrons fading out before the figure.
    const lit = ctx.createRadialGradient(W * 0.18, -H * 0.05, 0, W * 0.18, -H * 0.05, W * 0.62);
    lit.addColorStop(0, '#ff8a7a2e'); lit.addColorStop(1, '#ff8a7a00');
    ctx.fillStyle = lit; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(chevrons(W, H), 0, 0, W, H);
  } else if (facts.mode === 'marathon' && tier !== 'star') {
    const red = ctx.createRadialGradient(W * 0.85, H * 1.15, 0, W * 0.85, H * 1.15, W * 0.75);
    red.addColorStop(0, '#c8102e5c'); red.addColorStop(0.62, '#c8102e00');
    ctx.fillStyle = red; ctx.fillRect(0, 0, W, H);
  }
  // Each material's own grain: brushed lines on bronze (and on Super10's violet), a faint weave on navy.
  if (s10) {
    if (tier === 'emerging') { ctx.fillStyle = '#ffffff0d'; for (let row = 0; row < H; row += 4) ctx.fillRect(0, row, W, 1); }
    if (tier === 'hitman') {
      const glow = ctx.createRadialGradient(W * 0.88, H * 0.1, 0, W * 0.88, H * 0.1, W * 0.7);
      glow.addColorStop(0, '#f5c45138'); glow.addColorStop(0.45, '#c6ff1a0d'); glow.addColorStop(1, '#f5c45100');
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
    }
    for (const shape of SUPER10_CARD_ART[tier] ?? []) {
      const path = new Path2D(shape.d);
      ctx.save(); ctx.globalAlpha = shape.opacity;
      if (shape.fill) { ctx.fillStyle = shape.fill; ctx.fill(path); }
      if (shape.stroke) { ctx.strokeStyle = shape.stroke; ctx.lineWidth = shape.width ?? 1; ctx.lineJoin = 'round'; ctx.stroke(path); }
      ctx.restore();
    }
  } else if (tier === 'emerging' && facts.mode !== 'marathon') {
    for (let row = 0; row < H; row += 4) {
      ctx.fillStyle = (row / 4) % 2 ? '#ffffff0f' : '#3a1e0c0d';
      ctx.fillRect(0, row, W, 1);
    }
  } else if (tier === 'debutant' && facts.mode !== 'marathon') {
    ctx.save(); ctx.strokeStyle = '#ffffff05'; ctx.lineWidth = 2;
    for (let i = -H; i < W; i += 9) { ctx.beginPath(); ctx.moveTo(i, H); ctx.lineTo(i + H * 0.47, 0); ctx.stroke(); }
    ctx.restore();
  }
  // The art behind the top two rungs, as the page places it (Super10's is its shapes, above).
  if (s10) { /* drawn with the grain */ } else if (tier === 'star') {
    const star = await load(starArt).catch(() => null);
    if (star) {
      ctx.save();
      ctx.translate(134.5 + 142.66, -13 + 135.68);
      ctx.rotate(12 * Math.PI / 180);
      ctx.drawImage(star, -142.66, -135.68, 285.3, 271.35);
      ctx.restore();
    }
  } else if (tier === 'hitman') {
    const man = await load(batsmanArt).catch(() => null);
    if (man) ctx.drawImage(man, W * 0.5746, H * 0.1121, W * (1 - 0.5746 + 0.0207), H * (1 - 0.1121 + 0.4486));
  }
  const sheen = angled(ctx, W, H, 135.4, m.sheen);
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // The edge, and on a Hitman card its inner foil rim.
  rounded(ctx, 0.75, 0.75, W - 1.5, H - 1.5, R);
  if (s10 && tier === 'hitman') {
    // Gold foil with a Volt glint running through it, as the page's edge.
    const foil = angled(ctx, W, H, 135, [[0, '#fff1b8'], [0.28, '#f5c451'], [0.5, '#e2f27a'], [0.62, '#f0c248'], [1, '#a8741e']]);
    ctx.strokeStyle = foil;
  } else ctx.strokeStyle = m.edge;
  ctx.lineWidth = 1.5; ctx.stroke();
  if (tier === 'hitman') { rounded(ctx, 7, 7, W - 14, H - 14, 18); ctx.strokeStyle = s10 ? '#e7d36a5c' : '#f3d27a47'; ctx.lineWidth = 1; ctx.stroke(); }

  // Top: the logo, and the tier's pill.
  const logo = await load(s10 ? super10Art : titleArt).catch(() => null);
  if (logo) {
    const lw = s10 ? 66 : 70, lh = s10 ? 32 : 25, top = s10 ? 12 : 16;
    const iw = logo.naturalWidth || logo.width, ih = logo.naturalHeight || logo.height, fit = Math.min(lw / iw, lh / ih);
    ctx.drawImage(logo, 20, top + (lh - ih * fit) / 2, iw * fit, ih * fit);
  }
  ctx.font = display(13);
  const word = facts.tier.name;
  const pw = trackedWidth(ctx, word, 1.56) + 20, ph = 21, px = W - 20 - pw, py = 18;
  if (Array.isArray(m.pill)) {
    const g = ctx.createLinearGradient(px, 0, px + pw, 0);
    g.addColorStop(0, m.pill[0]); g.addColorStop(0.5, m.pill[1]); g.addColorStop(1, m.pill[2]);
    ctx.fillStyle = g;
  } else ctx.fillStyle = m.pill;
  rounded(ctx, px, py, pw, ph, 8); ctx.fill();
  ctx.fillStyle = m.pillInk; ctx.textBaseline = 'middle';
  tracked(ctx, word, px + 10, py + ph / 2 + 1, 1.56);

  // Who: the face, the name, the mode.
  // The name sits higher on the two cards that carry a line under the figure.
  const fy = tier === 'star' || tier === 'hitman' ? 66 : 82, fs = 44;
  ctx.save();
  ctx.beginPath(); ctx.arc(20 + fs / 2, fy + fs / 2, fs / 2, 0, Math.PI * 2); ctx.closePath();
  ctx.fillStyle = who ? kitColour(who.avatar) : '#00000033'; ctx.fill();
  if (who) {
    ctx.clip();
    const kit = await load(avatarSrc(who.avatar)).catch(() => null);
    if (kit) ctx.drawImage(kit, 20, fy, fs, fs);
  }
  ctx.restore();
  ctx.beginPath(); ctx.arc(20 + fs / 2, fy + fs / 2, fs / 2 + 1, 0, Math.PI * 2);
  ctx.strokeStyle = m.ring; ctx.lineWidth = 2; ctx.stroke();
  const name = who?.name ?? 'Guest';
  ctx.font = ui(700, 18); ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = m.metal ? metalFill(ctx, m.metal, fy + 6, 20) : m.ink;
  ctx.fillText(name, 76, fy + 22);
  ctx.font = ui(700, 9); ctx.fillStyle = m.quiet;
  tracked(ctx, `${facts.modeName.toUpperCase()} · CAREER`, 76, fy + 36, 0.9);

  // The figure, and on the top two rungs the line to the next one.
  const measure = facts.ladder.measure.toLocaleString('en-US');
  const unit = facts.mode === 'survive' ? 'balls faced' : `career ${measureName(facts.mode)}`;
  const progress = tier === 'star' || tier === 'hitman';
  const figY = progress ? 166 : 194;
  ctx.font = ui(900, 40);
  ctx.fillStyle = m.metal ? metalFill(ctx, m.metal, figY - 32, 34) : m.ink;
  const figW = tracked(ctx, measure, 20, figY, -1.33);
  ctx.font = ui(500, 12); ctx.fillStyle = m.quiet;
  ctx.fillText(unit, 20 + figW + 8, figY);
  if (progress) {
    const { progress: done, toNext, next } = facts.ladder;
    const ty = 184;
    ctx.fillStyle = tier === 'hitman' ? '#f3d27a26' : '#ffffff1f';
    rounded(ctx, 20, ty, 150, 4, 2); ctx.fill();
    ctx.fillStyle = s10 && tier === 'hitman' ? angled(ctx, 150, 4, 90, [[0, '#ffe7a3'], [0.6, '#f5c451'], [1, '#d9f25a']])
      : s10 ? '#ffffff' : tier === 'hitman' ? '#f3d27a' : '#dde3e8';
    rounded(ctx, 20, ty, Math.max(4, 150 * (next ? done : 1)), 4, 2); ctx.fill();
    ctx.font = ui(500, 12); ctx.fillStyle = m.quiet; ctx.textAlign = 'right';
    ctx.fillText(next && toNext !== null ? `${toNext.toLocaleString('en-US')} ${measureName(facts.mode)} to ${next.short}` : s10 ? 'Top of Super10' : 'Top of the game', W - 20, ty + 6);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}
