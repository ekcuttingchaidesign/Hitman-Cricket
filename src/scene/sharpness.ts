/**
 * How many of the screen's pixels the ground is drawn at, on a phone.
 *
 * It was one and a half to a CSS pixel on every phone, which on a screen of
 * three is drawn at half size and stretched: the helmet's grille, the stumps
 * and the crowd's edges came out soft. At two they are clean, and past two
 * nobody can tell. Two is near twice the pixels, though, so a phone that
 * cannot keep its frames up at two goes back to one and a half, where it
 * always was. The size only ever changes between balls: it makes the picture's
 * buffer again, and that is a frame nobody should have to bat through.
 */
export const SHARP = {
  low: 1.5, high: 2,
  /** Frames a look needs, the gap past which one was dropped, and the share of them that is too many. */
  frames: 100, dropped: 24, most: .12,
  /** A mean frame this long is slow, whatever its worst are. */
  mean: 19.5,
  /** How much quicker one and a half has to be to be worth it: a phone held at thirty to save its battery is no quicker drawn smaller. */
  gain: .9,
  /** Days a phone found too slow stays at one and a half before it is tried again. */
  days: 14,
} as const;

export class Sharpness {
  ratio: number;
  private gaps: number[] = [];
  /** The mean frame at two, while one and a half is on trial against it. */
  private was: number | null = null;
  private settled = false;
  /**
   * `most` is the screen's own ratio; `slow` a phone already found too slow
   * for two; `held` a ratio asked for by name, never moved from. `found` is
   * told when a phone turns out to be too slow.
   */
  constructor(private most: number, { slow = false, held = null as number | null, found = () => {} } = {}) {
    this.ratio = Math.min(most, held ?? (slow ? SHARP.low : SHARP.high));
    this.settled = held !== null || slow || most <= SHARP.low;
    this.found = found;
  }
  private found: () => void;
  /** A frame drawn in play, this long after the last. A long gap is a page put away, not a slow phone. */
  frame(gap: number) { if (!this.settled && gap > 0 && gap < 250 && this.gaps.length < 2000) this.gaps.push(gap); }
  /**
   * Between balls: what to draw the next one at. `special` is a full meter,
   * whose flash lifts the batter off the picture and reads it back off the GPU
   * (`GameScene.cutout`), the dearest second there is: at one and a half.
   */
  next(special = false) {
    if (!this.settled && this.gaps.length >= SHARP.frames) {
      const mean = this.gaps.reduce((a, b) => a + b, 0) / this.gaps.length;
      const slow = mean > SHARP.mean || this.gaps.filter(gap => gap > SHARP.dropped).length / this.gaps.length > SHARP.most;
      if (this.was !== null) {
        // Smaller is no quicker: it was never the pixels, so they may as well be there.
        this.settled = true;
        if (mean > this.was * SHARP.gain) this.ratio = Math.min(this.most, SHARP.high); else this.found();
      } else if (slow) { this.was = mean; this.ratio = SHARP.low; }
      this.gaps.length = 0;
    }
    return special ? Math.min(this.ratio, SHARP.low) : this.ratio;
  }
}

/** Where a phone found too slow for two is written down, as the day it was found. */
const KEPT = 'hitman-sharp-slow';
const today = () => Math.floor(Date.now() / 86_400_000);
export function foundSlow() {
  try { const day = Number(localStorage.getItem(KEPT)); return day > 0 && today() - day < SHARP.days; } catch { return false; }
}
export function rememberSlow() { try { localStorage.setItem(KEPT, String(today())); } catch { /* Found again next visit, then. */ } }
