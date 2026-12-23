/**
 * What the share pictures are painted with (`KnockoutCard.ts`, `WeekCard.ts`):
 * the game's faces as canvas fonts, tracked capitals, a rounded box, and a
 * picture loaded once.
 */
const UI = "Satoshi, 'Segoe UI', Arial, sans-serif";
export const ui = (weight: number, size: number) => `${weight} ${size}px ${UI}`;
export const display = (size: number) => `400 ${size}px Jaro, Impact, sans-serif`;

const cache = new Map<string, Promise<HTMLImageElement | null>>();
export function load(src: string) {
  let found = cache.get(src);
  if (!found) {
    found = new Promise<HTMLImageElement | null>(resolve => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = src;
    });
    cache.set(src, found);
  }
  return found;
}

export type Ctx = CanvasRenderingContext2D;

/** Tracked capitals, where the canvas can space letters; drawn untracked where it cannot. */
export function tracked(c: Ctx, em: number, size: number) {
  (c as Ctx & { letterSpacing?: string }).letterSpacing = `${(em * size).toFixed(2)}px`;
}

export function pill(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
