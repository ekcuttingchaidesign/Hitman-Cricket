import { avatarSrc } from '../config/board';
import { display, load, pill, tracked, ui, type Ctx } from './card-paint';
import type { WeekEndBatter, WeekEndView } from './week-view';

/**
 * A finished week as a picture to send (Figma "Weekly Leaderboard", section
 * AC, `1452:7236`), painted as the Super Knockout finish is, in the design's
 * own units, 402 by 714, scaled up to a story's width. The Slogger of the
 * Week's is the last frame of their celebration without its keys (AC1); a
 * place on the podium is their result screen said in their name, with nothing
 * about who won (AC2). Fourth onwards has none: a share that says "I came 9th"
 * does nothing for anybody.
 *
 * What it says is `weekCard`, held in `tests/week-card.test.ts`. The address
 * is the site's, as the code beside it is, and carries no player: a picture
 * handed to another app has no link but the one that can be read off it.
 */

export interface WeekShareView {
  kind: 'winner' | 'podium';
  /** WEEK 51 · 14–20 DEC. */
  label: string;
  /** The place in two parts, 2 and ND. */
  figure: string;
  suffix: string;
  /** 454 PTS · 3 DAYS · 2ND CROWN, or 423 PTS · 3 DAYS · TOP 3 ×2. */
  stat: string;
  name: string;
  avatar: number;
  /** The two beside the winner, second and third. */
  sides: WeekEndBatter[];
  /** The words that go with it, and alone where no picture can leave the browser. */
  words: string;
}

export const WEEK_CARD_SITE = 'hitmancricket.in';

export function weekCard(view: WeekEndView): WeekShareView | null {
  if (view.kind === 'field' || !view.card) return null;
  const said = view.kind === 'winner' ? 'Slogger of the Week' : `${view.figure}${view.suffix.toLowerCase()} in the Weekly Slogger`;
  return {
    kind: view.kind, label: view.label, figure: view.figure, suffix: view.suffix, stat: view.card,
    name: view.you.name.toUpperCase(), avatar: view.you.avatar, sides: view.kind === 'winner' ? view.sides : [],
    words: `${said} on Hitman Cricket, ${view.you.points} pts. Beat me this week: https://${WEEK_CARD_SITE}`,
  };
}

export const weekCardFile = () => 'hitman-cricket-weekly-slogger.jpg';

/** The design's frame, and the picture's width in pixels. */
export const WEEK_CARD = { width: 402, height: 714, pixels: 1080 } as const;
/** How the batter stands on each: the winner at the finish of the cover drive, near enough to be read in a chat's thumbnail, and cropped by the card's foot. */
export const WEEK_CARD_POSE = { shot: 'COVER', age: 620, az: 70, el: -8 } as const;
/** How tall, in the design's units. */
export const WEEK_CARD_BATTER = { winner: 600, podium: 318 } as const;

const art = (file: string) => new URL(`../assets/entry/${file}`, import.meta.url).href;
const crownArt = art('crown.svg'), grainArt = art('grain.webp');
const boardArt = new URL('../assets/board/art-blast.webp', import.meta.url).href;

const GOLD = '#f5b83d', CREAM = '#f5efe6', INK = '#14100c';
const { width: W, height: H } = WEEK_CARD;

const rgb = (hex: string) => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
/** `a` with a share `t` of `b` in it. */
export function mix(a: string, b: string, t: number): string {
  const from = rgb(a), to = rgb(b);
  return `#${from.map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
/** Whether ink reads on it better than white does: a pale kit's banner. */
export const isPale = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return (r * .299 + g * .587 + b * .114) > 165;
};

/** The size a line is set at so it is no wider than `room`: Jaro or the page's face, as `font` makes it. */
function fitted(c: Ctx, text: string, size: number, em: number, room: number, font: (size: number) => string): number {
  let at = size;
  do { c.font = font(at); tracked(c, em, at); } while (c.measureText(text).width > room && --at > 8);
  return at;
}

/** One of the winner's banners: a strip at the brand's lean, seven degrees, in its kit's colour. */
const LEAN = Math.tan(7 * Math.PI / 180);
function banner(c: Ctx, left: number, right: number, colour: string) {
  c.beginPath();
  c.moveTo(left, 0); c.lineTo(right, 0); c.lineTo(right - H * LEAN, H); c.lineTo(left - H * LEAN, H); c.closePath();
  const fill = c.createLinearGradient(0, 0, 0, H);
  fill.addColorStop(0, mix(colour, '#ffffff', .22)); fill.addColorStop(.4, colour); fill.addColorStop(1, mix(colour, '#000000', .42));
  c.fillStyle = fill; c.fill();
}

function shade(c: Ctx, top: number, stops: [number, string][]) {
  const fill = c.createLinearGradient(0, top, 0, H);
  for (const [at, colour] of stops) fill.addColorStop(at, colour);
  c.fillStyle = fill; c.fillRect(0, top, W, H - top);
}

function round(c: Ctx, picture: HTMLImageElement | null, x: number, y: number, d: number, line: number, edge: string) {
  c.save();
  c.beginPath(); c.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
  c.fillStyle = '#2a313b'; c.fill(); c.clip();
  if (picture) c.drawImage(picture, x, y, d, d);
  c.restore();
  c.beginPath(); c.arc(x + d / 2, y + d / 2, d / 2, 0, Math.PI * 2);
  c.lineWidth = line; c.strokeStyle = edge; c.stroke();
}

/** The WEEKLY SLOGGER mark and the week under it, at the head of both. */
function head(c: Ctx, view: WeekShareView, crown: HTMLImageElement | null, ink: string) {
  c.font = ui(800, 10.5); tracked(c, .08, 10.5); c.textAlign = 'left';
  const words = c.measureText('WEEKLY SLOGGER').width, w = words + 44, x = (W - w) / 2;
  pill(c, x, 22, w, 25, 12); c.fillStyle = 'rgba(10,11,13,.55)'; c.fill();
  c.lineWidth = 1; c.strokeStyle = 'rgba(245,184,61,.6)'; c.stroke();
  if (crown) c.drawImage(crown, x + 11, 30.5, 14, 8.1);
  c.fillStyle = GOLD; c.fillText('WEEKLY SLOGGER', x + 31, 38.3);
  c.font = ui(700, 12); tracked(c, .16, 12); c.textAlign = 'center';
  c.fillStyle = ink; c.fillText(view.label, W / 2 + 1, 72);
}

/** The dare, the address and the code that opens it, at the foot of both. */
function foot(c: Ctx, qr: HTMLImageElement | null) {
  shade(c, 600, [[0, 'rgba(10,11,13,0)'], [.45, 'rgba(10,11,13,.92)'], [1, '#0a0b0d']]);
  c.textAlign = 'left'; tracked(c, 0, 20);
  c.font = ui(700, 20); c.fillStyle = CREAM; c.fillText('Beat me this week', 20, 642);
  c.font = ui(500, 12); c.fillStyle = 'rgba(245,239,230,.7)'; c.fillText(`Weekly Slogger on ${WEEK_CARD_SITE}`, 20, 666);
  if (qr) {
    pill(c, 318, 616, 64, 64, 10); c.fillStyle = '#ffffff'; c.fill();
    c.drawImage(qr, 323, 621, 54, 54);
  }
}

type Art = { crown: HTMLImageElement | null; grain: HTMLImageElement | null; board: HTMLImageElement | null; face: HTMLImageElement | null; sides: (HTMLImageElement | null)[] };

function paintWinner(c: Ctx, view: WeekShareView, batter: HTMLCanvasElement | null, kits: readonly string[], on: Art) {
  const [main, second = '#f5b83d', third = '#2f6fe0'] = kits;
  c.fillStyle = '#0e0c13'; c.fillRect(0, 0, W, H);
  banner(c, -20, 62, second);
  banner(c, 427, 640, third);
  banner(c, 67.5, 420.5, main);
  // The chevrons up the winner's banner, kept inside it.
  c.save();
  c.beginPath(); c.moveTo(67.5, 0); c.lineTo(420.5, 0); c.lineTo(420.5 - H * LEAN, H); c.lineTo(67.5 - H * LEAN, H); c.closePath(); c.clip();
  c.lineWidth = 60; c.lineJoin = 'miter'; c.strokeStyle = isPale(main) ? 'rgba(20,16,12,.08)' : 'rgba(255,255,255,.17)';
  for (const y of [-109, 31, 171, 311, 451]) { c.beginPath(); c.moveTo(94, y + 100); c.lineTo(254, y); c.lineTo(414, y + 100); c.stroke(); }
  c.restore();

  if (batter) {
    const h = WEEK_CARD_BATTER.winner, w = batter.width * (h / batter.height);
    c.drawImage(batter, W / 2 - w / 2 - 4, 88, w, h);
  } else round(c, on.face, W / 2 - 100, 130, 200, 6, CREAM);

  shade(c, 312, [[0, 'rgba(20,16,12,0)'], [.42, 'rgba(20,16,12,.9)'], [1, 'rgba(20,16,12,.98)']]);
  head(c, view, on.crown, isPale(main) ? INK : '#ffffff');

  // Second and third on the strips beside, their name brought down to the strip's room.
  view.sides.slice(0, 2).forEach((one, i) => {
    const left = i === 0, x = left ? 10 : W - 8, y = left ? 54 : 370;
    c.textAlign = left ? 'left' : 'right'; c.fillStyle = left && isPale(second) ? INK : '#ffffff';
    c.font = display(30); tracked(c, 0, 30); c.fillText(String(one.place), x, y + 26);
    let name = one.name.toUpperCase(), size = 9;
    const room = left ? 40 : 54;
    do { c.font = ui(900, size); size -= .5; } while (c.measureText(name).width > room && size > 5);
    if (c.measureText(name).width > room) {
      while (c.measureText(`${name}…`).width > room) name = name.slice(0, -1).trimEnd();
      name += '…';
    }
    c.fillText(name, x, y + 43);
    c.font = ui(900, 9); c.fillText(String(one.points), x, y + 54.5);
    round(c, on.sides[i] ?? null, left ? x + 1 : x - 23, y + 62, 22, 1.5, 'rgba(255,255,255,.9)');
  });

  // The place, what the week came to, the name, and the crown on their face.
  c.textAlign = 'left'; c.fillStyle = '#ffffff';
  const size = fitted(c, view.name, 104, .02, W - 44, display); c.fillText(view.name, 20, 546);
  // A long name is a short one: the line over it comes down to it.
  const down = (104 - size) * .69;
  fitted(c, view.stat, 12, 0, W - 84 - 48, at => ui(900, at)); c.fillText(view.stat, 84, 446.3 + down);
  pill(c, 24, 430 + down, 52, 24, 6); c.fill();
  c.textAlign = 'center'; c.font = display(17); tracked(c, 0, 17); c.fillStyle = INK; c.fillText(`${view.figure}${view.suffix}`, 50, 448 + down);
  c.textAlign = 'left';
  c.font = display(27); tracked(c, .06, 27); c.fillStyle = GOLD; c.fillText('SLOGGER OF THE WEEK', 80, 598);
}

function paintPodium(c: Ctx, view: WeekShareView, batter: HTMLCanvasElement | null, kits: readonly string[], on: Art) {
  const [kit] = kits;
  c.fillStyle = '#0a0b0d'; c.fillRect(0, 0, W, H);
  if (on.board) {
    // Softened by being drawn small and stretched: Safari's canvas has no blur of its own.
    const small = document.createElement('canvas'); small.width = 14; small.height = 14;
    small.getContext('2d')?.drawImage(on.board, 0, 0, 14, 14);
    c.save(); c.globalAlpha = .4; c.imageSmoothingQuality = 'high'; c.drawImage(small, -40, -30, 482, 460); c.restore();
  }
  shade(c, 0, [[0, 'rgba(10,11,13,.7)'], [.22, 'rgba(10,11,13,.45)'], [.52, 'rgba(10,11,13,.92)'], [.58, '#0a0b0d'], [1, '#0a0b0d']]);
  if (on.grain) {
    const grain = c.createPattern(on.grain, 'repeat');
    if (grain) { c.save(); c.globalAlpha = .08; c.fillStyle = grain; c.fillRect(0, 0, W, H); c.restore(); }
  }
  // The beam in their kit's colour, lifted off the ground where the kit is a dark one, and the sparks.
  const lit = lifted(kit);
  const beam = c.createLinearGradient(0, 0, 0, 640);
  const [r, g, b] = rgb(lit);
  beam.addColorStop(0, `rgba(${r},${g},${b},${isPale(lit) ? .28 : .55})`); beam.addColorStop(1, `rgba(${r},${g},${b},0)`);
  c.beginPath(); c.moveTo(112, 0); c.lineTo(242, 0); c.lineTo(380, 640); c.lineTo(-40, 640); c.closePath(); c.fillStyle = beam; c.fill();
  c.fillStyle = 'rgba(255,255,255,.85)';
  for (const [x, y, d] of [[45, 140, 5], [374, 134, 4.2], [40, 430, 3.5], [372, 232, 3.5], [27, 290, 2.8]]) {
    c.beginPath(); c.moveTo(x, y - d); c.lineTo(x + d, y); c.lineTo(x, y + d); c.lineTo(x - d, y); c.closePath(); c.fill();
  }

  head(c, view, on.crown, 'rgba(245,239,230,.9)');
  const title = `${view.name} FINISHED`;
  c.fillStyle = CREAM; fitted(c, title, 34, .06, W - 40, display); c.textAlign = 'center'; c.fillText(title, W / 2 + 1, 117);

  // The place as a monument: the figure run back in steps, its face in bands down its width.
  c.font = display(470); tracked(c, 0, 470); c.textAlign = 'left';
  c.fillStyle = mix(lit, '#000000', .62);
  for (let step = 15; step > 0; step--) c.fillText(view.figure, 62 + step * 2, 467 + step * 2);
  const wide = c.measureText(view.figure).width, face = c.createLinearGradient(62, 0, 62 + wide, 0);
  const bands: [number, number, string][] = [[0, .28, mix(lit, '#ffffff', .4)], [.28, .4, '#fff6dc'], [.4, .76, lit], [.76, 1, mix(lit, '#000000', .36)]];
  for (const [from, to, colour] of bands) { face.addColorStop(from, colour); face.addColorStop(to, colour); }
  c.fillStyle = face; c.fillText(view.figure, 62, 467);
  c.font = display(64); tracked(c, 0, 64); c.fillStyle = CREAM; c.fillText(view.suffix, 62 + wide + 6, 206);

  if (batter) {
    const h = WEEK_CARD_BATTER.podium, w = batter.width * (h / batter.height);
    c.drawImage(batter, Math.min(W - 14 - w, 275 - w / 2), 242, w, h);
  } else round(c, on.face, 226, 330, 140, 5, lit);

  c.textAlign = 'center'; c.fillStyle = CREAM;
  fitted(c, view.stat, 12, .06, W - 40, size => ui(900, size)); c.fillText(view.stat, W / 2, 582.5);
}

/** A kit's colour light enough to be seen on the card's dark: a navy numeral on black was no numeral at all. */
export function lifted(kit: string): string {
  const parts = rgb(kit), most = Math.max(...parts, 1);
  if (most >= LIT) return kit;
  return `#${parts.map(v => Math.round(v * LIT / most).toString(16).padStart(2, '0')).join('')}`;
}
const LIT = 165;

/**
 * The picture, as a JPEG a story takes whole. `batter` is their own, rendered
 * and cut out already, or null where the renderer could not run and their face
 * stands in; `kits` is the shirt colours, theirs first and then the two beside.
 */
export async function weekCardImage(view: WeekShareView, batter: HTMLCanvasElement | null, kits: readonly string[]): Promise<Blob> {
  const canvas = document.createElement('canvas'), scale = WEEK_CARD.pixels / W;
  canvas.width = WEEK_CARD.pixels; canvas.height = Math.round(H * scale);
  const c = canvas.getContext('2d');
  if (!c) throw new Error('No 2D canvas context');
  c.scale(scale, scale);
  c.textBaseline = 'alphabetic'; c.imageSmoothingQuality = 'high';
  await Promise.all([document.fonts.load(display(104), 'SLOGGER'), document.fonts.load(ui(900, 12), 'A'), document.fonts.load(ui(500, 12), 'a')]).catch(() => {});
  const [crown, grain, board, face, qr, ...sides] = await Promise.all([
    load(crownArt), load(grainArt), load(boardArt), load(avatarSrc(view.avatar)), load('play-qr.svg'), ...view.sides.map(one => load(avatarSrc(one.avatar))),
  ]);
  const on: Art = { crown, grain, board, face, sides };
  (view.kind === 'winner' ? paintWinner : paintPodium)(c, view, batter, kits, on);
  foot(c, qr);
  if (view.kind === 'winner') {
    // Their face and its crown stand over the foot's shade.
    round(c, face, 24, 566, 44, 2.5, GOLD);
    if (crown) c.drawImage(crown, 26.5, 541.5, 39.2, 22.6);
  }
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(result => result ? resolve(result) : reject(new Error('Canvas gave back no image')), 'image/jpeg', .92));
}
