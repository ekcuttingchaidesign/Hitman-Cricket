/**
 * A recap poster as a picture to send (the Figma "Season '26" spec): the
 * poster as a print on a dark wall, the player's name over it and the address
 * under it, 1080 by 1920, with the story bars and the SHARE key left off.
 *
 * The poster is HTML, so it is painted the browser's own way: a copy of it laid
 * out off screen at the design's size with every move finished, every
 * computed style written onto the copy, its faces and pictures inlined, and the
 * lot drawn into a canvas as an SVG image. No library: nothing new to load.
 */
import { INK } from '../game/recap-view';

const FONTS: [family: string, weight: number, url: string][] = [
  ['Jaro', 400, new URL('../assets/jaro-latin.woff2', import.meta.url).href],
  ['Space Grotesk', 500, new URL('../assets/space-grotesk-latin-500-normal.woff2', import.meta.url).href],
  ['Space Grotesk', 700, new URL('../assets/space-grotesk-latin-700-normal.woff2', import.meta.url).href],
  ['Poppins', 900, new URL('../assets/poppins-devanagari-900-normal.woff2', import.meta.url).href],
];
const GRAIN = new URL('../assets/entry/grain.webp', import.meta.url).href;

export const SHARE_W = 1080, SHARE_H = 1920;
const W = 402, H = 874;
/** The print on the wall: its height, and the cream margin round it. */
const PRINT_H = 1470, MARGIN = 14;

const dataUrls = new Map<string, Promise<string>>();
function asData(url: string): Promise<string> {
  let found = dataUrls.get(url);
  if (!found) {
    found = fetch(url).then(r => r.blob()).then(blob => new Promise<string>((resolve, reject) => {
      const read = new FileReader();
      read.onload = () => resolve(String(read.result));
      read.onerror = () => reject(read.error);
      read.readAsDataURL(blob);
    }));
    found.catch(() => dataUrls.delete(url));
    dataUrls.set(url, found);
  }
  return found;
}

let faces: Promise<string> | null = null;
/** The poster's faces as @font-face rules an SVG image can read: inline, since it fetches nothing. */
function faceRules(): Promise<string> {
  faces ??= Promise.all(FONTS.map(async ([family, weight, url]) =>
    `@font-face{font-family:'${family}';font-weight:${weight};src:url(${await asData(url)}) format('woff2')}`)).then(r => r.join(''));
  faces.catch(() => { faces = null; });
  return faces;
}

/** Properties a copy never needs: they only ever say how it moves or takes a touch. */
const SKIP = /^(animation|transition|cursor|pointer-events|user-select|-webkit-user-select|touch-action|will-change|-webkit-tap|caret)/;

/** Writes every element's computed style onto it, so the copy stands alone. */
function freeze(el: Element) {
  const style = getComputedStyle(el);
  let text = '';
  for (let i = 0; i < style.length; i++) {
    const name = style[i];
    if (SKIP.test(name)) continue;
    text += `${name}:${style.getPropertyValue(name)};`;
  }
  for (const child of el.children) freeze(child);
  el.setAttribute('style', text);
  el.removeAttribute('class');
}

function load(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('A poster picture would not load.'));
    img.src = src;
  });
}

let scaling: Promise<boolean> | null = null;
/**
 * Whether this browser scales HTML in an SVG picture by a transform: a 10-pixel
 * square scaled by two must fill the point at 15, 15. Asked once; where it does
 * not, the poster is painted at its own size and enlarged as a picture.
 */
function scalesInside(): Promise<boolean> {
  scaling ??= (async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><foreignObject x="0" y="0" width="40" height="40">'
      + '<div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:40px;height:40px"><div style="position:absolute;left:0;top:0;width:20px;height:20px;transform:scale(2);transform-origin:0 0">'
      + '<div style="position:absolute;left:5px;top:5px;width:10px;height:10px;background:#ff0000"></div></div></div></foreignObject></svg>';
    const img = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
    const c = document.createElement('canvas'); c.width = 40; c.height = 40;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const [r, g, b, a] = ctx.getImageData(25, 25, 1, 1).data;
    return a > 200 && r > 200 && g < 60 && b < 60;
  })().catch(() => false);
  return scaling;
}

/**
 * The poster drawn into a canvas at `scale` of the design's pixel, finished:
 * every element printed, the batter in if he has been rendered, no SHARE key.
 */
export async function paintPoster(section: HTMLElement, ground: string, scale: number): Promise<HTMLCanvasElement> {
  // An off-screen copy inside a recap of its own, so every recap rule still finds it.
  const stage = document.createElement('div');
  stage.className = 'rc rc-still';
  stage.setAttribute('aria-hidden', 'true');
  stage.style.cssText = `position:fixed;left:-${W * 3}px;top:0;width:${W}px;height:${H}px;z-index:-1;background:${ground}`;
  const frame = document.createElement('div');
  frame.className = 'rc-frame';
  frame.style.cssText = `--k:1;height:${H}px`;
  const copy = section.cloneNode(true) as HTMLElement;
  copy.classList.add('is-on');
  // The design's own height: the zones laid back where the frames put them.
  copy.querySelectorAll<HTMLElement>('.rc-zone').forEach(z => { z.style.transform = ''; });
  copy.querySelectorAll('[data-share]').forEach(k => k.remove());
  // A canvas copies without its pixels: the batter goes across as a picture.
  const from = [...section.querySelectorAll('canvas')], to = [...copy.querySelectorAll('canvas')];
  to.forEach((c, i) => {
    const img = document.createElement('img');
    img.src = from[i].toDataURL('image/png');
    img.style.cssText = 'max-width:100%;max-height:100%;display:block;opacity:1';
    c.replaceWith(img);
  });
  frame.append(copy);
  stage.append(frame);
  document.body.append(stage);
  try {
    // Pictures by address (the face on You vs everyone) go in as data: an SVG image fetches nothing.
    await Promise.all([...copy.querySelectorAll('img')].map(async img => {
      if (!img.src.startsWith('data:')) img.src = await asData(img.src).catch(() => img.src);
      await img.decode().catch(() => undefined);
    }));
    freeze(copy);
    copy.style.position = 'absolute'; copy.style.left = '0'; copy.style.top = '0';
    copy.style.width = `${W}px`; copy.style.height = `${H}px`; copy.style.opacity = '1';
    const xml = new XMLSerializer().serializeToString(copy);
    // Drawn at the picture's own size and scaled up by a transform inside it:
    // Safari does not scale a foreignObject's HTML by the SVG's viewBox, and
    // sent the poster out at 60% in the print's top-left corner (on WhatsApp,
    // 1 December 2026).
    const out = document.createElement('canvas');
    out.width = Math.round(W * scale); out.height = Math.round(H * scale);
    const inside = await scalesInside(), k = inside ? scale : 1;
    const w = Math.round(W * k), h = Math.round(H * k);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`
      + `<style>${await faceRules()}</style>`
      + `<foreignObject x="0" y="0" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${w}px;height:${h}px;overflow:hidden;background:${ground}">`
      + `<div style="position:absolute;left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;transform:scale(${k});transform-origin:0 0">${xml}</div></div></foreignObject></svg>`;
    const img = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
    const ctx = out.getContext('2d')!;
    // Safari can draw an SVG image before its faces are in: draw it, give it a moment, draw it again.
    ctx.drawImage(img, 0, 0, out.width, out.height);
    await new Promise(r => setTimeout(r, 60));
    ctx.fillStyle = ground; ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(img, 0, 0, out.width, out.height);
    return out;
  } finally {
    stage.remove();
  }
}

/** The name across the top, as big as fits. */
function fitText(ctx: CanvasRenderingContext2D, text: string, font: (size: number) => string, start: number, width: number): number {
  let size = start;
  ctx.font = font(size);
  while (ctx.measureText(text).width > width && size > 24) { size -= 4; ctx.font = font(size); }
  return size;
}

/**
 * The picture that is sent: a dark wall with the grain on it, the player's
 * name over the print (KABIR'S SEASON '26), the poster as a print with a cream
 * margin and a shadow under it, and the address under it.
 */
export async function posterPicture(section: HTMLElement, ground: string, name: string): Promise<Blob> {
  const printW = Math.round(PRINT_H * W / H);
  const poster = await paintPoster(section, ground, PRINT_H / H);
  const c = document.createElement('canvas');
  c.width = SHARE_W; c.height = SHARE_H;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = INK.ink; ctx.fillRect(0, 0, SHARE_W, SHARE_H);
  try {
    const grain = await load(await asData(GRAIN));
    ctx.globalAlpha = .5;
    ctx.fillStyle = ctx.createPattern(grain, 'repeat')!;
    ctx.fillRect(0, 0, SHARE_W, SHARE_H);
    ctx.globalAlpha = 1;
  } catch { /* A wall with no grain is still a wall. */ }

  const x = (SHARE_W - printW) / 2, y = 210;
  // The print: a shadow on the wall, a cream margin, the poster.
  ctx.save();
  ctx.shadowColor = '#000000b3'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 24;
  ctx.fillStyle = INK.cream;
  ctx.fillRect(x - MARGIN, y - MARGIN, printW + MARGIN * 2, PRINT_H + MARGIN * 2);
  ctx.restore();
  ctx.drawImage(poster, x, y, printW, PRINT_H);

  // Over it, whose season it is.
  const who = `${name.trim().toUpperCase() || 'MY'}${name.trim() ? "'S" : ''} SEASON '26`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  fitText(ctx, who, s => `400 ${s}px Jaro`, 92, SHARE_W - 120);
  ctx.fillStyle = INK.tomato; ctx.fillText(who, SHARE_W / 2 + 5, 150 + 5);
  ctx.fillStyle = INK.cream; ctx.fillText(who, SHARE_W / 2, 150);

  // Under it, where to play.
  const foot = y + PRINT_H + MARGIN;
  ctx.font = `700 26px 'Space Grotesk'`;
  ctx.fillStyle = INK.cream; ctx.globalAlpha = .7;
  ctx.fillText('MY YEAR IN CRICKET, ON', SHARE_W / 2, foot + 70);
  ctx.globalAlpha = 1;
  ctx.font = `400 64px Jaro`; ctx.fillStyle = INK.marigold;
  ctx.fillText('HITMANCRICKET.IN', SHARE_W / 2, foot + 140);

  return new Promise((resolve, reject) => c.toBlob(b => b ? resolve(b) : reject(new Error('No picture.')), 'image/png'));
}

/** A file name for the picture: the player's and the poster's, with its number in the set where it goes in one. */
export function posterFileName(name: string, poster: string, n?: number): string {
  const who = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'my';
  return `${who}-season-26-${n === undefined ? '' : `${String(n).padStart(2, '0')}-`}${poster}.png`;
}

/**
 * Sends the pictures through the phone's share sheet where files can go, and
 * saves them where they cannot. A sheet put away is the player changing their
 * mind. Several go in the one sheet: SHARE MY SEASON sends all eleven.
 */
export async function sendPictures(pictures: Promise<Blob>[], fileNames: string[], text: string): Promise<'shared' | 'saved' | 'cancelled'> {
  const blobs = await Promise.all(pictures);
  const files = blobs.map((blob, i) => new File([blob], fileNames[i], { type: 'image/png' }));
  if (typeof navigator.canShare === 'function' && navigator.canShare({ files })) {
    try {
      await navigator.share({ files, text });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled';
    }
  }
  for (const [i, blob] of blobs.entries()) {
    // A browser drops downloads started too close together: a quarter second apart.
    if (i) await new Promise(r => setTimeout(r, 250));
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href; link.download = fileNames[i];
    document.body.append(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(href), 10_000);
  }
  return 'saved';
}

export const sendPicture = (picture: Promise<Blob>, fileName: string, text: string) => sendPictures([picture], [fileName], text);
