import { GAME, SCOOP, SWIPE_ZONES, type SwipeZones } from '../config/gameplay';
import type { ShotType } from './types';
import { swipeAsPlayed } from './camera';
/**
 * The three shot keys, with the arrow keys as the same three. Normalising here
 * rather than in `mapKeys` means combos, held keys and every downstream rule
 * work the same whichever pair of keys a player reaches for.
 */
export function shotKey(key: string): 'A' | 'W' | 'D' | 'S' | null {
  const upper = key.toUpperCase();
  if (upper === 'A' || upper === 'ARROWLEFT') return 'A';
  if (upper === 'W' || upper === 'ARROWUP') return 'W';
  if (upper === 'D' || upper === 'ARROWRIGHT') return 'D';
  if (upper === 'S' || upper === 'ARROWDOWN') return 'S';
  return null;
}
/**
 * The two side keys swapped, for a left-hander. His leg side is on the right
 * of the screen, so the key on the right plays to leg: everything downstream —
 * combos, the block, the scoops — reads the swapped key and needs no rule of
 * its own.
 */
export function mirrorKey(key: 'A' | 'W' | 'D' | 'S' | null): 'A' | 'W' | 'D' | 'S' | null {
  return key === 'A' ? 'D' : key === 'D' ? 'A' : key;
}
export function mapKeys(keys: string[]): ShotType | null {
  const normalized = [...new Set(keys.map(k => k.toUpperCase()))];
  // Defence beats anything it is pressed with: a player reaching for the block
  // has decided not to play a stroke.
  // The block, or with a side key inside the combo window, the scoop that side:
  // the keyboard's two downward diagonals. Without the meter to spend the
  // leg-side one is played as the block it would have been and the off-side
  // one as the late cut — see `playedAs`. At a bouncer he can hook, the first
  // of them is the hook, meter or none.
  if (normalized.includes('S')) return normalized.includes('A') ? 'SCOOP' : normalized.includes('D') ? 'REVERSE_SCOOP' : 'DEFEND';
  if (normalized.includes('A') && normalized.includes('W')) return 'LONG_ON';
  if (normalized.includes('W') && normalized.includes('D')) return 'COVER_LONG_OFF';
  if (normalized.includes('A') && normalized.includes('D')) return null;
  return normalized[0] === 'A' ? 'LEG' : normalized[0] === 'W' ? 'STRAIGHT' : normalized[0] === 'D' ? 'SQUARE_CUT' : null;
}
const SWIPE_SHOTS = ['LEG', 'LONG_ON', 'STRAIGHT', 'COVER_LONG_OFF', 'SQUARE_CUT'] as const;
/**
 * Five scoring sectors measured from straight up, and a 90-degree fan straight
 * down for the block. Straight out to the off is the cut: one flick of the
 * thumb, the same as every other stroke.
 *
 * There used to be a dead sliver either side of the block's fan — between 112.5
 * and 135 degrees — on the reasoning that a sideways drag should be no shot at
 * all. It was a bug in practice. A thumb flicking left across a phone arcs
 * downward as it goes, so a perfectly ordinary leg-side swipe of sixty pixels
 * across and thirty down came out at 117 degrees and played nothing: the batter
 * simply stood there. Twenty-two degrees of drift is nothing to ask of a thumb.
 *
 * The two outer sectors now run all the way to the fan, so every gesture past
 * the minimum distance plays something. The block is untouched — it is the one
 * stroke that has to be reliable, and its fan is exactly where it was.
 */
export function mapSwipe(dx: number, dy: number, coverLean = 0, scoops = false, hook = false, zones: SwipeZones = SWIPE_ZONES.test): ShotType | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy) || Math.hypot(dx, dy) < GAME.swipeDistance) return null;
  const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
  // Where the block's fan starts, either side of straight down.
  const block = 180 - zones.block;
  if (Math.abs(angle) >= block) return 'DEFEND';
  // At a bouncer he can hook, the whole leg side under the on drive is the
  // hook, meter or none: the ball's line has already picked it over the pull,
  // so the thumb need not find a narrow band at speed. At any other bouncer
  // the same swipes are the pull, below.
  if (hook && angle <= -67.5) return 'HOOK';
  // With a meter to spend, the two downward diagonals are the scoops: down
  // and to leg the scoop, down and to off the reverse. Straight down is still
  // the block, and the fan above them is untouched.
  if (scoops && Math.abs(angle) >= SCOOP.sector.from) return angle < 0 ? 'SCOOP' : 'REVERSE_SCOOP';
  // Without one, down and to off is the late cut, an ordinary stroke: the
  // cut keeps the swipe above it, which a flick out to the off curls into.
  if (angle >= zones.lateCut) return 'LATE_CUT';
  // On a ball he can charge, the cover and long-on sectors each reach a few
  // degrees further towards vertical. Those two charges are asked for with a
  // diagonal, and a thumb that starts straight up and curls was committing
  // inside the straight sector's 22.5 degrees before it got there. Only those
  // two boundaries move, and only by this much: the straight charge keeps the
  // rest.
  if (coverLean > 0 && angle >= 22.5 - coverLean && angle < 22.5) return 'COVER_LONG_OFF';
  if (coverLean > 0 && angle <= coverLean - 22.5 && angle > -22.5) return 'LONG_ON';
  // The leg side runs round to the block: down and to leg is the leg-side
  // stroke too, the pull at a bouncer.
  return SWIPE_SHOTS[Math.min(4, Math.max(0, Math.round(angle / 45) + 2))];
}
export class InputManager {
  private held = new Set<string>();
  private pending: { keys: string[]; time: number } | null = null;
  private used = false;
  /** The thumb down: where, and once it has moved far enough to be a swipe, when (`crossed`). */
  private gesture: { id: number; x: number; y: number; crossed?: number } | null = null;
  /**
   * `now` is handed the event's own `timeStamp` so the shot is timed by when the
   * player actually pressed rather than by the frame that noticed. A rounded
   * timestamp costs nothing while the tightest window is forty milliseconds
   * wide, but Survive's is half that and a sixty-hertz frame is sixteen — so
   * without this the narrow windows would read as a lottery rather than as a
   * demand on the player.
   */
  /**
   * `coverLean` says how far, in degrees, the cover sector reaches towards
   * vertical right now: `ADVANCE.coverLean` on a ball he can charge, nothing
   * otherwise. See `mapSwipe`.
   */
  /** `scoops` says whether the downward diagonals are the scoops right now: the meter is full. */
  /** `hooks` says whether down and to leg is the hook right now: a bouncer he can hook is on its way. */
  /**
   * `mirrored` says a left-hander is in. The screen is mirrored for him, so a
   * swipe or a side key is read the other way round: his pull is a swipe to
   * the right, exactly where his leg side now is.
   */
  /** `zones` says where the swipes split in this mode: see `SWIPE_ZONES`. */
  /**
   * `mouse` is where the bat is on the page, for aiming with the cursor
   * (`click`); null where the mouse plays nothing, which is everywhere but
   * the portal build.
   */
  /**
   * `facing` says the camera looks at the batter from in front (Broadcast):
   * the swipe is read turned half round, so the ball goes the way the thumb
   * went on the picture (`swipeAsPlayed`). The keys are left as they are.
   */
  constructor(private active: () => boolean, private now: (at?: number) => number, private shoot: (shot: ShotType, time: number, swipe?: number) => void, private surface?: HTMLElement, private coverLean: () => number = () => 0, private scoops: () => boolean = () => false, private mirrored: () => boolean = () => false, private hooks: () => boolean = () => false, private zones: () => SwipeZones = () => SWIPE_ZONES.test, private facing: () => boolean = () => false, private mouse: (() => { x: number; y: number } | null) | null = null) {
    window.addEventListener('keydown', this.down);
    window.addEventListener('keyup', this.up);
    surface?.addEventListener('pointerdown', this.pointerDown);
    surface?.addEventListener('pointermove', this.pointerMove, { passive: false });
    surface?.addEventListener('pointerup', this.pointerUp);
    surface?.addEventListener('pointercancel', this.pointerCancel);
    surface?.addEventListener('lostpointercapture', this.pointerCancel);
  }
  /**
   * The mouse, where it is played with (`mouse`, the portal build on a
   * desktop): the cursor aims and a click swings. The stroke is the one a
   * swipe from the bat towards the cursor would play, so it goes where the
   * cursor is, and the click is the timing, as a key's press is. A click on
   * the bat itself is the straight drive. `mouse` answers where the bat is,
   * in the page's pixels, or null while there is nothing to aim from.
   */
  /** How this innings' shots were played: by a key, a click or a swipe. The game reads it and resets it. */
  readonly played = { key: 0, click: 0, swipe: 0 };
  private click(event: PointerEvent) {
    if (!this.mouse || event.button !== 0) return;
    if (!this.active() || this.used || this.pending) return;
    if (event.target instanceof Element && event.target.closest('button, a, dialog, .modal-overlay, .intro-panel, [data-hold]')) return;
    const from = this.mouse();
    if (!from) return;
    const { across, down } = swipeAsPlayed(event.clientX - from.x, event.clientY - from.y, this.mirrored(), this.facing());
    const shot = mapSwipe(across, down, this.coverLean(), this.scoops(), this.hooks(), this.zones()) ?? 'STRAIGHT';
    const near = Math.hypot(across, down) < GAME.swipeDistance;
    this.used = true; this.pending = null; this.played.click++;
    this.shoot(shot, this.now(event.timeStamp), near ? undefined : Math.atan2(across, -down) * 180 / Math.PI);
  }
  private pointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse') { this.click(event); return; }
    if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
    if (!event.isPrimary) { this.cancelGesture(); return; }
    if (!this.active() || this.used || this.pending) return;
    if (event.target instanceof Element && event.target.closest('button, a, dialog, .modal-overlay, .intro-panel, [data-hold]')) return;
    this.gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
    this.surface?.setPointerCapture(event.pointerId);
  };
  private pointerMove = (event: PointerEvent, lifted = false) => {
    if (!this.gesture || event.pointerId !== this.gesture.id) return;
    if (!this.active() || this.used) { this.cancelGesture(); return; }
    event.preventDefault();
    const { across, down } = swipeAsPlayed(event.clientX - this.gesture.x, event.clientY - this.gesture.y, this.mirrored(), this.facing());
    const far = Math.hypot(across, down);
    if (!Number.isFinite(far) || far < GAME.swipeDistance) return;
    // Timed where it always was, the moment the thumb had moved far enough to
    // be a swipe: reading the direction further on must not make it late.
    this.gesture.crossed ??= this.now(event.timeStamp);
    // But which way it went is read further on, past the first curl of the
    // flick, or where the thumb lifted if that came first (`swipeRead`).
    if (!lifted && far < GAME.swipeRead) return;
    const shot = mapSwipe(across, down, this.coverLean(), this.scoops(), this.hooks(), this.zones());
    if (!shot) return;
    // Commit at recognition: resting a thumb cannot bank an earlier shot, and
    // a longer swipe adds no delay after its direction is already clear.
    const time = this.gesture.crossed;
    // And where it pointed, in degrees off straight up the batter's way round:
    // Super10 steers the stroke with it (`steer`). Keys have none.
    const swipe = Math.atan2(across, -down) * 180 / Math.PI;
    this.used = true; this.pending = null; this.played.swipe++; this.cancelGesture(); this.shoot(shot, time, swipe);
  };
  private pointerUp = (event: PointerEvent) => {
    this.pointerMove(event, true); // Some devices coalesce a quick flick into pointerup.
    if (event.pointerId === this.gesture?.id) this.cancelGesture();
  };
  private pointerCancel = () => this.cancelGesture();
  private cancelGesture() {
    const id = this.gesture?.id; this.gesture = null;
    if (id !== undefined && this.surface?.hasPointerCapture(id)) this.surface.releasePointerCapture(id);
  }
  /** The key as this batter plays it: the side keys swapped for a left-hander. */
  private side(key: ReturnType<typeof shotKey>) { return this.mirrored() ? mirrorKey(key) : key; }
  private down = (event: KeyboardEvent) => {
    const key = this.side(shotKey(event.key));
    if (!key || !this.active()) return;
    event.preventDefault();
    if (event.repeat || this.held.has(key) || this.used) return;
    this.held.add(key);
    const time = this.now(event.timeStamp);
    if (this.pending && time - this.pending.time > GAME.comboMs) this.flush(time);
    if (this.used) return;
    if (!this.pending) {
      this.pending = { keys: [key], time };
      // Defence pairs with nothing, so it commits at once rather than waiting
      // out the combo window. A block is a late decision by nature, and those
      // hundred milliseconds were enough to miss the ball being judged. With
      // a meter to spend it pairs with a side key for the scoops, so it waits
      // like the rest — the press is still timed from the key, not the wait.
      // So it does at a bouncer he can hook, where S and A are the hook.
      if (key === 'S' && !this.scoops() && !this.hooks()) this.resolve('DEFEND');
    }
    else {
      const pair = [...this.pending.keys, key];
      const mapped = mapKeys(pair);
      if (mapped) this.resolve(mapped);
    }
  };
  private up = (event: KeyboardEvent) => { const key = this.side(shotKey(event.key)); if (key) this.held.delete(key); };
  private resolve(shot: ShotType) {
    if (!this.pending) return;
    const time = this.pending.time; // Preserve initial press; combo recognition adds no timing penalty.
    this.used = true; this.pending = null; this.played.key++; this.shoot(shot, time);
  }
  flush(time: number) {
    if (this.pending && time - this.pending.time >= GAME.comboMs) this.resolve(mapKeys(this.pending.keys)!);
  }
  cancel() { this.held.clear(); this.pending = null; this.cancelGesture(); }
  reset() { this.cancel(); this.used = false; }
  dispose() {
    this.cancel(); window.removeEventListener('keydown', this.down); window.removeEventListener('keyup', this.up);
    this.surface?.removeEventListener('pointerdown', this.pointerDown);
    this.surface?.removeEventListener('pointermove', this.pointerMove);
    this.surface?.removeEventListener('pointerup', this.pointerUp);
    this.surface?.removeEventListener('pointercancel', this.pointerCancel);
    this.surface?.removeEventListener('lostpointercapture', this.pointerCancel);
  }
}
