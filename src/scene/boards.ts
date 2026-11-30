import { GAME_NAME } from '../game/brand';
import { ON_PORTAL } from '../game/portal';
import * as THREE from 'three';

/**
 * The perimeter boards: the strip at the foot of the stands, all the way round.
 *
 * It was twenty-eight painted boxes, two navy to every one orange, and the
 * orange ones were the colour of the fielding side's shirts. A fielder in the
 * deep stood in front of his own kit and disappeared into it. So the boards now
 * carry sponsors, and none of them is orange: navy, royal blue, teal, purple,
 * black and white, every one of which an orange shirt stands out against.
 *
 * Every sponsor here is made up. They are cricket jokes rather than brands,
 * which is the point: a real name on the fence would be an endorsement nobody
 * gave.
 *
 * One ring and its top edge, where the boxes were twenty-eight draw calls.
 */

interface Ad { bg: string; ink: string; big: string; small?: string; accent?: string }

const ADS: Ad[] = [
  { bg: '#16304a', ink: '#ffffff', big: GAME_NAME.toUpperCase(), accent: '#8fd3ff' },
  { bg: '#1f5fd6', ink: '#ffffff', big: 'COVER DRIVE', small: 'MOTORS' },
  { bg: '#3b1f6e', ink: '#ffd23f', big: 'GOLDEN DUCK', small: 'INSURANCE' },
  { bg: '#f4f6f8', ink: '#16304a', big: 'SILLY POINT', small: 'PAINTS', accent: '#1f9d8b' },
  { bg: '#0e7c7b', ink: '#ffffff', big: 'BOUNDARY BANK', accent: '#b8f0e6' },
  { bg: '#111418', ink: '#b8f24a', big: 'NIGHTWATCH', small: 'SECURITY' },
];

/**
 * The portal build's boards (`src/game/portal.ts`): a design on each, and no
 * words, neither the game's name nor a sponsor's, made-up or not. Six panels
 * in the sponsors' colours, none of them orange for the same reason: the
 * lean of the brand's chevrons, stripes, a halftone, the seam of a ball,
 * waves and a bolt. Each is drawn into its panel's box, `w` by `h` from `x`.
 */
type Pattern = (ctx: CanvasRenderingContext2D, x: number, w: number, h: number) => void;
const LEAN = Math.tan(12 * Math.PI / 180);
const PATTERNS: Pattern[] = [
  // Navy, gold chevrons running along it.
  (ctx, x, w, h) => {
    ctx.fillStyle = '#10223a'; ctx.fillRect(x, 0, w, h);
    ctx.fillStyle = '#ffc531';
    for (let i = 0; i < 9; i++) {
      const cx = x + 30 + i * 70, alpha = 0.25 + 0.75 * (i / 8);
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.moveTo(cx, 24); ctx.lineTo(cx + 26, h / 2); ctx.lineTo(cx, h - 24);
      ctx.lineTo(cx + 16, h - 24); ctx.lineTo(cx + 42, h / 2); ctx.lineTo(cx + 16, 24); ctx.closePath(); ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  // Royal blue, white stripes at the brand's lean.
  (ctx, x, w, h) => {
    ctx.fillStyle = '#1f5fd6'; ctx.fillRect(x, 0, w, h);
    ctx.save(); ctx.beginPath(); ctx.rect(x, 0, w, h); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = -2; i < 12; i++) {
      const bx = x + i * 64;
      ctx.beginPath(); ctx.moveTo(bx + h * LEAN, 0); ctx.lineTo(bx + h * LEAN + 18, 0); ctx.lineTo(bx + 18, h); ctx.lineTo(bx, h); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#0d2f7a'; ctx.fillRect(x, h - 14, w, 14);
    ctx.restore();
  },
  // Purple, a lime halftone growing across it.
  (ctx, x, w, h) => {
    ctx.fillStyle = '#3b1f6e'; ctx.fillRect(x, 0, w, h);
    ctx.fillStyle = '#b8f24a';
    const step = 20;
    for (let cx = step / 2; cx < w; cx += step) {
      for (let cy = step / 2; cy < h; cy += step) {
        const r = 1 + 7 * Math.pow(cx / w, 1.4) * (0.75 + 0.25 * Math.sin(cy / 9));
        ctx.beginPath(); ctx.arc(x + cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  },
  // White, a ball's red seam curving across it with its stitches.
  (ctx, x, w, h) => {
    ctx.fillStyle = '#f4f6f8'; ctx.fillRect(x, 0, w, h);
    const y = (t: number) => h / 2 + Math.sin(t * Math.PI * 2) * 26;
    ctx.strokeStyle = '#c4122f'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const off of [-9, 9]) {
      ctx.beginPath();
      for (let i = 0; i <= 64; i++) { const t = i / 64; const px = x + t * w; i ? ctx.lineTo(px, y(t) + off) : ctx.moveTo(px, y(t) + off); }
      ctx.stroke();
    }
    ctx.lineWidth = 3; ctx.strokeStyle = '#7a0a1c';
    for (let i = 1; i < 40; i++) {
      const t = i / 40, px = x + t * w, py = y(t);
      ctx.beginPath(); ctx.moveTo(px - 4, py - 16); ctx.lineTo(px + 4, py - 3); ctx.moveTo(px - 4, py + 3); ctx.lineTo(px + 4, py + 16); ctx.stroke();
    }
    ctx.fillStyle = '#16304a'; ctx.fillRect(x, h - 12, w, 12);
  },
  // Teal, three waves of mint laid over each other.
  (ctx, x, w, h) => {
    ctx.fillStyle = '#0e7c7b'; ctx.fillRect(x, 0, w, h);
    const tones = ['rgba(184,240,230,0.35)', 'rgba(184,240,230,0.55)', 'rgba(255,255,255,0.85)'];
    tones.forEach((tone, k) => {
      ctx.fillStyle = tone; ctx.beginPath(); ctx.moveTo(x, h);
      for (let i = 0; i <= 80; i++) {
        const t = i / 80;
        ctx.lineTo(x + t * w, h * (0.42 + 0.17 * k) + Math.sin((t * 3 + k * 0.33) * Math.PI * 2) * (12 - k * 2));
      }
      ctx.lineTo(x + w, h); ctx.closePath(); ctx.fill();
    });
  },
  // Black, a lime bolt zigzagging along it.
  (ctx, x, w, h) => {
    ctx.fillStyle = '#111418'; ctx.fillRect(x, 0, w, h);
    ctx.strokeStyle = 'rgba(184,242,74,0.25)'; ctx.lineWidth = 22; ctx.lineJoin = 'miter';
    const zig = () => { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const px = x + 20 + i * 60, py = i % 2 ? h - 30 : 30; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); };
    zig(); ctx.strokeStyle = '#b8f24a'; ctx.lineWidth = 8; zig();
  },
];

/** Boards per sponsor round the ground. */
const LAPS = 5;
/** How many boards make the ring: a word put up on all of them repeats this often. */
export const BOARD_PANELS = (ON_PORTAL ? PATTERNS.length : ADS.length) * LAPS;

function boardTexture(anisotropy: number) {
  const panelW = 640, H = 128;
  const panels = ON_PORTAL ? PATTERNS.length : ADS.length;
  const canvas = document.createElement('canvas'); canvas.width = panelW * panels; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  if (ON_PORTAL) PATTERNS.forEach((paint, i) => {
    paint(ctx, i * panelW, panelW, H);
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(i * panelW, 0, 3, H);
  });
  const font = (weight: number, size: number) => `${weight} ${size}px "Arial Black", "Helvetica Neue", Arial, system-ui, sans-serif`;
  if (!ON_PORTAL) ADS.forEach((ad, i) => {
    const x = i * panelW;
    ctx.fillStyle = ad.bg; ctx.fillRect(x, 0, panelW, H);
    // A stripe of the sponsor's second colour along the foot of the board.
    if (ad.accent) { ctx.fillStyle = ad.accent; ctx.fillRect(x, H - 12, panelW, 12); }
    ctx.fillStyle = ad.ink; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    const room = panelW - 70;
    if (ad.small) {
      // Name and trade side by side, the trade lighter, fitted together.
      ctx.font = font(900, 62); const big = ctx.measureText(ad.big).width;
      ctx.font = font(700, 34); const small = ctx.measureText(ad.small).width;
      const gap = 18, scale = Math.min(1, room / (big + gap + small));
      ctx.save(); ctx.translate(x + panelW / 2, H / 2 - 3); ctx.scale(scale, 1);
      const left = -(big + gap + small) / 2;
      ctx.textAlign = 'left';
      ctx.font = font(900, 62); ctx.fillText(ad.big, left, 0);
      ctx.globalAlpha = 0.85; ctx.font = font(700, 34); ctx.fillText(ad.small, left + big + gap, 4);
      ctx.restore();
    } else {
      ctx.font = font(900, 62);
      const scale = Math.min(1, room / ctx.measureText(ad.big).width);
      ctx.save(); ctx.translate(x + panelW / 2, H / 2 - 3); ctx.scale(scale, 1); ctx.fillText(ad.big, 0, 0); ctx.restore();
    }
    // The seam between one board and the next.
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x, 0, 3, H);
  });
  // Light catching the top of every board, so they read as panels, not paint.
  const sheen = ctx.createLinearGradient(0, 0, 0, H);
  sheen.addColorStop(0, 'rgba(255,255,255,0.22)'); sheen.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, canvas.width, H);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  // Negative, because the ring is seen from inside and would otherwise run
  // every sponsor's name backwards.
  texture.repeat.x = -LAPS;
  texture.anisotropy = anisotropy;
  return texture;
}

/**
 * The ring of boards, centred on the middle of the ground, with its face at
 * `radius` and `height` tall. Symmetric about the wicket, so it can sit
 * outside the mirrored stage and its lettering reads the right way round.
 */
export function perimeterBoards(radius: number, depth: number, height: number, centreZ: number, anisotropy: number) {
  const texture = boardTexture(anisotropy);
  const group = new THREE.Group(); group.position.set(0, 0, centreZ);
  // LED boards give off a little light of their own, which is what keeps them
  // bright on the side of the ground the sun is behind.
  const face = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, height, 180, 1, true),
    new THREE.MeshStandardMaterial({ map: texture, emissiveMap: texture, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.55, side: THREE.BackSide }),
  );
  face.position.y = height / 2;
  const top = new THREE.Mesh(new THREE.RingGeometry(radius, radius + depth, 180), new THREE.MeshStandardMaterial({ color: 0x19334a, roughness: 0.8 }));
  top.rotation.x = -Math.PI / 2; top.position.y = height;
  group.add(face, top);
  return { group, texture };
}
