import * as THREE from 'three';
import type { Kit } from '../entities/Cricketer';
import type { KitPrint } from '../entities/kitPrint';
import { ropeAt } from '../game/super10-field';
import {
  COLLECT_MS, DIVE, Fielder, PICKED_UP, REACTION_MS, RELEASED, Routine, collect, diveReach, furthest, gather, idle, midpointOfHands, onField,
  planCatch, receive, signal, splitStep, still, throwIn, travel, type Action, type Body, type CatchPlan, type Idle, type Signal,
  type Spot,
} from '../entities/Fielder';

/**
 * The fielding side: six men with somewhere to be.
 *
 * Six because that is how many figures the scene already carried — five that
 * stood and a sixth that was moved to the ball — and a seventh is another
 * fifty draw calls the frame budget does not have.
 *
 * Each of them follows a `Routine`, and this is what writes them: waiting on
 * the mark, walking in with the bowler, the split step as the ball arrives,
 * and then either going for it or watching it and walking back. Nobody is
 * ever put anywhere; everywhere a fielder goes, he gets to. And nobody does
 * anything on the same frame as anybody else: each man's walk in, split step
 * and walk back is his own, dealt fresh every ball, because six figures
 * moving in step read as one machine.
 */

export interface Mark { name: string; spot: Spot; style: Idle; deep: boolean }

/** A mark on the field, by its angle from straight and its distance from the bat. */
export function mark(angle: number, distance: number): Spot {
  const a = angle * Math.PI / 180, x = Math.sin(a) * distance, z = Math.cos(a) * distance;
  return { x, z, heading: Math.atan2(-x, -z) };
}

/**
 * The Blast: a slogger's field. Two saving the single on the ring and four
 * back on the rope, because the man at the crease is trying to clear it.
 * Negative angles are the leg side. The rope is forty metres away straight and
 * about thirty-five square, so the deep men stand a few metres inside it.
 * Mid-on and mid-off stand seventeen degrees off straight, where the game's
 * camera sees them on the tallest phone (an iPhone saved to its home screen,
 * `tests/home-view.test.ts`): at twenty-four and twenty-five they were out of
 * that picture, and widening it made the batter smaller.
 */
export const BLAST_FIELD: readonly Mark[] = [
  { name: 'Mid-on', spot: mark(-17, 22), style: 'loose', deep: false },
  { name: 'Mid-off', spot: mark(17, 22), style: 'hips', deep: false },
  { name: 'Long-on', spot: mark(-11, 34), style: 'hips', deep: true },
  { name: 'Long-off', spot: mark(12, 34), style: 'loose', deep: true },
  { name: 'Deep midwicket', spot: mark(-52, 31), style: 'loose', deep: true },
  { name: 'Deep cover', spot: mark(50, 31), style: 'hips', deep: true },
];

/**
 * The men a replay adds behind square, where play has nobody because the
 * game's camera sees nothing there: fine leg, deep square leg, third man and
 * deep point, a few metres inside the rope. Only a replay's cameras see them
 * (`GameScene.replayField`), so a ball sent there is fielded, chased or
 * caught by somebody rather than crossing an empty field.
 */
// Three metres inside the rope, which is twenty behind the bat and
// twenty-eight square (`ropeAt`): at thirty-one they stood in the stand.
export const REPLAY_DEEP: readonly Mark[] = [
  { name: 'Fine leg', spot: mark(-150, ropeAt(-150) - 3), style: 'loose', deep: true },
  { name: 'Deep square leg', spot: mark(-98, ropeAt(-98) - 3), style: 'hips', deep: true },
  { name: 'Third man', spot: mark(148, ropeAt(148) - 3), style: 'hips', deep: true },
  { name: 'Deep point', spot: mark(100, ropeAt(100) - 3), style: 'loose', deep: true },
];

/**
 * The Test match: an attacking field for a batter trying to survive. Four on
 * the ring to stop him getting off strike and catch anything in the air, two
 * back for the one he does middle. Mid-on and long-off stand where the
 * game's camera sees them on the tallest phone, as the Blast's do.
 */
export const TEST_FIELD: readonly Mark[] = [
  { name: 'Midwicket', spot: mark(-66, 18.5), style: 'hips', deep: false },
  { name: 'Mid-on', spot: mark(-16, 19), style: 'loose', deep: false },
  { name: 'Mid-off', spot: mark(15, 19), style: 'loose', deep: false },
  { name: 'Cover', spot: mark(52, 19.5), style: 'hips', deep: false },
  { name: 'Long-on', spot: mark(-12, 33), style: 'loose', deep: true },
  { name: 'Long-off', spot: mark(14, 33), style: 'hips', deep: true },
];

/**
 * The same two fields for a landscape picture (a desktop or a tablet on a
 * web portal, `GameScene.landscape`): the phone's are drawn in to where a
 * phone's narrow picture sees them, which across a wide one bunched them
 * round straight, and the men square of the wicket out of it altogether.
 * Here mid-on and mid-off stand back out at the angles a side sets them, and
 * the men out wide come in to where the picture's edges are, so all six are
 * spread across it. Only the
 * picture: nothing in the Blast or a Test is scored off where they stand.
 */
export const BLAST_FIELD_WIDE: readonly Mark[] = [
  { name: 'Mid-on', spot: mark(-27, 22), style: 'loose', deep: false },
  { name: 'Mid-off', spot: mark(27, 22), style: 'hips', deep: false },
  { name: 'Long-on', spot: mark(-17, 35), style: 'hips', deep: true },
  { name: 'Long-off', spot: mark(18, 35), style: 'loose', deep: true },
  { name: 'Deep midwicket', spot: mark(-40, 33), style: 'loose', deep: true },
  { name: 'Deep cover', spot: mark(40, 33), style: 'hips', deep: true },
];
export const TEST_FIELD_WIDE: readonly Mark[] = [
  { name: 'Midwicket', spot: mark(-44, 18.5), style: 'hips', deep: false },
  { name: 'Mid-on', spot: mark(-26, 19), style: 'loose', deep: false },
  { name: 'Mid-off', spot: mark(25, 19), style: 'loose', deep: false },
  { name: 'Cover', spot: mark(44, 19.5), style: 'hips', deep: false },
  { name: 'Long-on', spot: mark(-17, 33), style: 'loose', deep: true },
  { name: 'Long-off', spot: mark(19, 33), style: 'hips', deep: true },
];

const SEEDS = [.4, 1.9, 3.1, 4.4, 5.2, 6.6, 2.5, 3.7, 5.8, .9];
/**
 * The most men the field can hold: six in play, and a replay's men behind
 * square besides (`REPLAY_DEEP`), or Super10's nine and one more. Those past
 * the marks in use are hidden.
 */
export const MOST_MEN = 10;
/** How far either side of his own mark, seen from the bat, a man in the deep covers the rope. */
const AREA = 35 * Math.PI / 180;
/** And no further than this from where it crosses, whatever the angle. */
const AREA_REACH = 22;
/** How far from a man a ball along the ground can go past him and still have him go for it. */
const NEAR_MISS = 6;
/**
 * The nearest a man chasing a ball along the ground gets to its line, in
 * metres: he runs to beside it on his own side and is beaten there. Sent to a
 * point on the line, he got there as the ball did, and it went through him.
 */
export const CHASE_KEEP = 1.2;
/** The nearest a ball passes a man for him to dive at it, in metres, and the latest after it his hands are down, in ms. */
const DIVE_FROM = .9, DIVE_LATE = 140;
/** The fastest a man gets across, on average, to be down behind a ball rather than dive at it. */
const COLLECT_RUN = 5;
/** How far in front of his feet a ball he collects comes into his hands. */
const COLLECT_AHEAD = .42;
/** Back to the mark once the ball is dead, before each man's own pace is laid on it. */
const WALK_BACK_MS = 1150;

const away = (a: { x: number; z: number }, b: { x: number; z: number }) => Math.hypot(a.x - b.x, a.z - b.z);

/**
 * A number in [0, 1) that is the same every time for the same fielder, ball
 * and question, and unrelated to the next. Dealt rather than drawn from
 * `Math.random`, so a seeded innings plays the same field twice and a check
 * can watch it.
 */
function deal(fielder: number, ball: number, salt: number) {
  const x = Math.sin(fielder * 12.9898 + ball * 78.233 + salt * 37.719) * 43758.5453;
  return x - Math.floor(x);
}

/** Whether the camera can see a point on the field. */
export type Visible = (point: THREE.Vector3) => boolean;

export class Field {
  readonly fielders: Fielder[];
  /**
   * `connected`: the men on the bowler's clean build, one shirt and one pair
   * of trousers bent to the rig, in place of tubes meeting in joint balls,
   * which a replay's and the catch camera's long lenses showed for what they
   * were. Half the meshes a man, and his clothes fitted only when he moves
   * (`lazy`), so nine of them cost less to draw and little more to pose.
   */
  constructor({ connected = false } = {}) {
    this.fielders = Array.from({ length: MOST_MEN }, () => new Fielder(undefined, { connected, lazy: connected }));
    this.routines = this.marks.map((m, i) => new Routine([idle(m.spot, m.style, SEEDS[i % SEEDS.length])]));
  }
  private marks: readonly Mark[] = BLAST_FIELD;
  private routines: Routine[];
  /** Who is under the ball this delivery, and the catch he is taking. */
  private catching: { index: number; plan: CatchPlan; dropped: boolean } | null = null;
  /**
   * Where the ball is once somebody has picked it up — in his hand, in the
   * air on its way in, in the bowler's hands — or null while it still lies
   * where it stopped.
   */
  private gathering: ((t: number) => THREE.Vector3 | null) | null = null;
  /** The bowler's own plan once his action is over and the ball is his business: picking it up, or taking the throw. */
  private bowling: Routine | null = null;
  /** Deliveries walked in for, so every ball deals each man a different walk. */
  private ball = 0;

  dress(kit: Kit, print: KitPrint | null = null) { for (const fielder of this.fielders) fielder.figure.dress(kit, print); }

  /**
   * A new field in the middle of an innings, Super10's between overs: every
   * man put straight on his mark, where the field used to walk there and
   * read as men forever running about the ground. The bowler is left to what
   * he is doing, and signals the change from wherever that has taken him
   * (`bowlerSignal`) when he signals it at all.
   */
  standOn(marks: readonly Mark[]) {
    this.marks = marks; this.joined = 0;
    this.routines = marks.map((m, i) => new Routine([idle(m.spot, m.style, SEEDS[i % SEEDS.length])]));
    this.catching = null; this.gathering = null; this.gatherer = -1;
  }

  /**
   * The bowler setting his field: from wherever he stands, turned to the man
   * he is moving and signalling him there. The ball waits for it (`settled`).
   */
  bowlerSignal(rest: Body, now: number, to: { x: number; z: number }, kind: Signal) {
    const sign = signal({ x: rest.x, z: rest.z, heading: rest.heading }, to, now + 60, kind);
    this.bowling = new Routine([still(rest, now), sign, still(sign.at(sign.end), sign.end)]);
  }

  /**
   * Set the field for an innings. They are put on their marks rather than
   * walked there: this happens on the way out of the mode screen, before
   * anybody is watching.
   */
  /** The field in use. */
  get marksInUse(): readonly Mark[] { return this.marks; }
  setField(marks: readonly Mark[]) {
    if (marks === this.marks) return;
    this.marks = marks; this.joined = 0;
    this.routines = marks.map((m, i) => new Routine([idle(m.spot, m.style, SEEDS[i % SEEDS.length])]));
    this.catching = null; this.gathering = null; this.gatherer = -1; this.bowling = null;
  }

  /**
   * Men the game's view never shows, joined to the field in play for a camera
   * that does (`GameScene.catchField`): each on his mark and waiting, and the
   * men already there left to what they are doing. `leave` takes them off
   * again; a catch one of them was taking goes with him.
   */
  join(extra: readonly Mark[]) {
    this.leave();
    const men = extra.slice(0, Math.max(0, MOST_MEN - this.marks.length)), from = this.routines.length;
    this.joined = men.length;
    this.marks = [...this.marks, ...men];
    this.routines = [...this.routines, ...men.map((m, i) => new Routine([idle(m.spot, m.style, SEEDS[(from + i) % SEEDS.length])]))];
  }
  leave() {
    if (!this.joined) return;
    const keep = this.marks.length - this.joined;
    this.marks = this.marks.slice(0, keep); this.routines = this.routines.slice(0, keep); this.joined = 0;
    if (this.catching && this.catching.index >= keep) this.catching = null;
    // One of them had the ball, picked up off the rope and on its way in to the
    // bowler: the ball goes with him. Left reading his plan after it had gone,
    // the next frame threw and the game stood still (Super10, a ball fielded in
    // the deep out of the game's picture).
    if (this.gatherer >= keep) { this.gathering = null; this.bowling = null; this.gatherer = -1; }
  }
  private joined = 0;
  /** Who has the ball, picked up and on its way in (`throwToBowler`), or -1. */
  private gatherer = -1;

  /** The marks the field stands on now: a replay adds its men behind square to them and puts them back after. */
  get standing() { return this.marks; }
  /** One man's plan, as it stands: for the rig lab, which plans a ball up front and plays it back. */
  routine(i: number) { return this.routines[i]; }

  /**
   * Everyone back on his mark and waiting, and nothing planned: for a game
   * clock that has started again from nought. Every plan is timed on the old
   * clock, so at nought each man is held at the first step of something due
   * half a minute later — and the bowler waits for a field that never comes.
   */
  home() {
    this.routines = this.marks.map((m, i) => new Routine([idle(m.spot, m.style, SEEDS[i % SEEDS.length])]));
    this.catching = null; this.gathering = null; this.gatherer = -1; this.bowling = null;
  }

  /** Pose everyone for this instant. */
  update(now: number) {
    this.fielders.forEach((fielder, i) => {
      const routine = this.routines[i];
      fielder.root.visible = !!routine;
      if (routine) fielder.show(routine.at(now));
    });
  }

  /**
   * Whether everyone is back on his mark and waiting there — what the bowler
   * waits for before he turns at the top of his mark.
   */
  settled(now: number) {
    // And the bowler done signalling a change.
    if (this.bowling && this.bowling.actions[this.bowling.current(now)].name === 'Signalling') return false;
    return this.routines.every((routine, i) => {
      const at = routine.at(now);
      const doing = routine.actions[routine.current(now)].name;
      // Or as good as: the last couple of strides of his walk back are taken
      // while the bowler is running in, as on any ground.
      return away(at, this.marks[i].spot) < .4 && doing.startsWith('Waiting')
        || away(at, this.marks[i].spot) < 2 && doing === 'Walking back';
    });
  }

  /** A fresh delivery: whoever was under the last one is no longer catching it. */
  reset() { this.catching = null; this.gathering = null; this.gatherer = -1; this.bowling = null; }
  /** Which man is taking (or putting down) a catch this ball, by his place in the marks: Super10's map lights him. */
  get catcher() { return this.catching?.index ?? null; }

  /** The bowler's plan for this ball, if he has one. Drawn by the scene on the bowler. */
  bowlerRoutine() { return this.bowling; }

  /**
   * The bowler sets off, and the field walks in with him — each man when he
   * is ready, at his own pace and as far as he feels like. Some of the deep
   * men do not bother.
   */
  walkIn(now: number) {
    this.ball++;
    this.marks.forEach((m, i) => {
      const routine = this.routines[i];
      const body = routine.at(now);
      // Anyone on his mark, whatever he is doing there — the end of the last
      // ball's walk back is dealt to each man separately, so one can still be
      // holding his crouch on the spot for a moment after the bowler sets
      // off. Asking for "waiting" left him stood there while the rest walked
      // in. One still on his way back from the last ball carries on getting
      // there.
      if (away(body, m.spot) > .3) return;
      if (m.deep && deal(i, this.ball, 1) < .3) return;
      const r = (salt: number) => deal(i, this.ball, salt);
      const distance = m.deep ? .8 + r(2) * .9 : 1.3 + r(2) * 1.1;
      const forward = new THREE.Vector3(Math.sin(m.spot.heading), 0, Math.cos(m.spot.heading)).multiplyScalar(distance);
      const walk = travel(m.spot, { x: m.spot.x + forward.x, z: m.spot.z + forward.z },
        now + 60 + r(3) * 480, 900 + r(4) * 650, 'stop', { name: 'Walking in' });
      this.routines[i] = new Routine([...recent(routine, now), walk]);
    });
  }

  /**
   * The ball is on its way: a split step from each of them, near enough to
   * when it reaches the bat — a man reads it a touch early or a touch late —
   * and from wherever his walk in left him.
   */
  set(now: number, contactAt: number) {
    this.routines.forEach((routine, i) => {
      // Walking in, or still waiting on his mark; a man on his way back from
      // the last ball keeps going.
      const last = routine.actions[routine.actions.length - 1];
      const waiting = last.name.startsWith('Waiting') && away(routine.at(now), this.marks[i].spot) < .3;
      if (last.name !== 'Walking in' && !waiting) return;
      const r = (salt: number) => deal(i, this.ball, salt);
      const from = Math.max(now, last.name === 'Walking in' ? last.end : now, contactAt - 300 + (r(5) - .5) * 180);
      const at = routine.at(from);
      const step = splitStep({ x: at.x, z: at.z, heading: this.marks[i].spot.heading }, from, 230 + r(6) * 120);
      this.routines[i] = new Routine([...recent(routine, now), step]);
    });
  }

  /**
   * Off the bat. If it is going up to somebody, a catch is found for it and
   * the fielder it belongs to sets off; everyone else watches it, and when it
   * is dead they wander back to their marks.
   *
   * The catch is put where the camera can see it, along the line of the
   * stroke as near as that allows, and as far from the nearest man as the
   * ball deals — a step, a run or a dive (`findCatch`) — and close enough
   * that he gets there. The answer is where his hands are when it
   * arrives, which is where the flight should finish.
   */
  struck(now: number, deadAt: number, look: (t: number) => THREE.Vector3 | null,
    take?: { angle: number; height: number; arrives: number; dropped: boolean; visible: Visible; at?: THREE.Vector3 }): CatchPlan | null {
    let plan: CatchPlan | null = null;
    let catcher = -1;
    if (take) {
      const spots = this.routines.map(routine => { const at = routine.at(now); return { x: at.x, z: at.z, heading: at.heading }; });
      // Where it was decided it is taken — a boundary rider's catch on the
      // rope — or where somebody can be got under it.
      const found = take.at ? { index: nearestTo(spots, take.at), target: take.at } : this.findCatch(spots, now, take);
      catcher = found.index;
      plan = planCatch(spots[catcher], found.target, now, take.arrives, { dropped: take.dropped, look });
      // His own lead-in, then the plan without the split step it opens with:
      // he has already done that.
      const after = plan.routine.actions.slice(1);
      const end = after[after.length - 1];
      const back = this.homeward(catcher, plan.routine, end.start + (plan.style === 'dive' ? 1400 : 700));
      this.routines[catcher] = new Routine([...recent(this.routines[catcher], now), ...after, ...back], plan.routine.look);
      this.catching = { index: catcher, plan, dropped: take.dropped };
    }
    // Caught, the ball is dead in his hands, and the rest can go back then.
    const over = plan && !take?.dropped ? Math.min(deadAt, plan.catchAt + 250) : deadAt + 200;
    this.routines.forEach((routine, i) => {
      if (i === catcher) return;
      const back = this.homeward(i, routine, over + deal(i, this.ball, 7) * 450);
      this.routines[i] = new Routine([...recent(routine, now), ...back], look);
    });
    return plan;
  }

  /**
   * The ball in the catcher's hands, for as long as he has it: between them
   * as he lands and slides, then up in the right one as he gets up with it.
   */
  held(now: number): THREE.Vector3 | null {
    if (this.gathering) return this.gathering(now);
    if (!this.catching || this.catching.dropped || now < this.catching.plan.catchAt) return null;
    const routine = this.routines[this.catching.index];
    const body = routine.at(now);
    const middle = midpointOfHands(body);
    const rising = routine.actions.find(a => a.name.startsWith('Up') && a.start > this.catching!.plan.catchAt - 1);
    if (!rising || now < rising.start) return middle;
    return middle.lerp(onField(body, body.pose.rightHand), THREE.MathUtils.smoothstep(now, rising.start, rising.start + 500));
  }

  /**
   * Where everyone is and what they are doing, for the browser checks: each
   * man's hips on the field (which is where he really is, mid-dive and all),
   * and who is taking the catch.
   */
  state(now: number) {
    return {
      fielders: this.routines.map((routine, i) => {
        const body = routine.at(now);
        const hip = onField(body, body.pose.hip);
        return { name: this.marks[i].name, deep: this.marks[i].deep, x: +hip.x.toFixed(3), y: +hip.y.toFixed(3), z: +hip.z.toFixed(3),
          action: routine.actions[routine.current(now)].name, home: +away(hip, this.marks[i].spot).toFixed(2),
          plan: routine.actions.map(a => `${a.name}@${Math.round(a.start)}`).join(' > ') };
      }),
      catcher: this.catching ? this.marks[this.catching.index].name : null,
      catchAt: this.catching ? Math.round(this.catching.plan.catchAt) : null,
      style: this.catching?.plan.style ?? null,
      hands: this.catching ? this.catching.plan.hands.toArray().map(v => +v.toFixed(3)) : null,
      held: this.held(now)?.toArray().map(v => +v.toFixed(3)) ?? null,
    };
  }

  /**
   * A line along the ground that does not go through anybody. A ball struck
   * at a man is struck to one side of him or the other, never between his
   * boots; this turns the stroke's angle the least it takes to leave every
   * fielder at least a stride and a half from it, away from whoever it would
   * have hit. Near enough is the point: he dives for it, and it beats him.
   */
  clear(now: number, angle: number, distance: number): number {
    const CLEAR = 1.7, STEP = .25 * Math.PI / 180, MOST = 30 * Math.PI / 180;
    const spots = this.routines.map(routine => routine.at(now));
    /** Whether a line at `a` leaves every man it passes on its way a stride and a half off it. */
    const clearAt = (a: number) => spots.every(at => {
      const along = at.x * Math.sin(a) + at.z * Math.cos(a);
      if (along < 3 || along > distance - .5) return true;
      return Math.abs(at.x * Math.cos(a) - at.z * Math.sin(a)) >= CLEAR;
    });
    // The nearest line either side of the stroke's that is clear of everybody.
    // Nudged away from each man in turn, it was turned onto him (the sign was
    // the wrong way round), and between two men closer together than three
    // strides, away from one was onto the other.
    for (let off = 0; off <= MOST; off += STEP) {
      if (clearAt(angle + off)) return angle + off;
      if (off && clearAt(angle - off)) return angle - off;
    }
    return angle;
  }

  /**
   * A ball along the ground, from `from` to `to` over `flightMs`, stopping
   * there unless it is going for four.
   *
   * Anybody it passes within a dive of goes full length at it and misses —
   * the run of the game decided it is not stopped, so it beats him by a hand —
   * and anybody else it passes within `NEAR_MISS` gets across towards it a few
   * strides and is beaten: a man standing still as it went by a few metres
   * from him looked as if he had not seen it.
   * Going for four, the man in the deep nearest where it reaches the rope
   * goes for it too, diving if he can get there and chasing it to the rope
   * if he cannot. Stopping in the field, the nearest man runs to where it
   * stops and picks it up. Everyone else watches it and wanders back.
   *
   * Answers with whether somebody is going to pick it up, which means the
   * ball should stay in sight where it stops until he does.
   */
  ground(now: number, deadAt: number, look: (t: number) => THREE.Vector3 | null,
    path: { from: THREE.Vector3; to: THREE.Vector3; flightMs: number; four: boolean; airborne?: number },
    bowler?: { rest: Body; free: number }): { gathered: boolean } {
    const dir = path.to.clone().sub(path.from).setY(0);
    const length = dir.length();
    if (length < 2) { this.struck(now, deadAt, look); return { gathered: false }; }
    dir.divideScalar(length);
    const spots = this.routines.map(routine => { const at = routine.at(now); return { x: at.x, z: at.z, heading: at.heading }; });
    /** Where along the line it passes him, how far off it he is, and when it gets there. */
    const passing = (spot: Spot) => {
      const along = THREE.MathUtils.clamp((spot.x - path.from.x) * dir.x + (spot.z - path.from.z) * dir.z, 0, length);
      const point = path.from.clone().addScaledVector(dir, along).setY(.12);
      return { point, gap: away(spot, point), at: now + along / length * path.flightMs, along };
    };
    const reachBy = (at: number) => furthest(Math.max(0, at - now - REACTION_MS - DIVE.catch)) + diveReach() * .95;
    /**
     * When his hands get to the line: just after the ball, or as soon as a man
     * can react and get down if that is later still. Struck hard at him, it
     * is past before he is down — which is what being beaten looks like.
     */
    const late = (at: number) => Math.max(at + 10, now + REACTION_MS * .6 + DIVE.catch);
    // A ball that pitches on its way (a scooped, swept or hooked four, one
    // skied off a stroke played to keep it down) is in the air for this much
    // of the way, and nobody dives under it there: where it passes him above
    // his head he chases it instead.
    const landed = (pass: { along: number }) => pass.along >= (path.airborne ?? 0) * length;
    /**
     * Whether a dive at it is one a fielder would make: the ball far enough
     * from him to need one (`DIVE_FROM`: nearer, a dive lands the far side of
     * the line, which was the man diving away from the ball), and his hands
     * down on its line no later than `DIVE_LATE` after it has gone. Struck
     * hard past a man close in, it is by him before he has moved: he turns
     * and goes after it, which is the `NEAR_MISS` below, and does not throw
     * himself at where it was.
     */
    const worthIt = (pass: { gap: number; at: number }) => pass.gap >= DIVE_FROM && now + REACTION_MS * .6 + DIVE.catch <= pass.at + DIVE_LATE;
    /**
     * Where a man going after it runs to: the point on its line, moved back
     * to his own side of it by `CHASE_KEEP`, or as far off it as he already
     * is if that is nearer. Every step of his run is then that far from the
     * line or further, so the ball goes past him, not through him.
     */
    const beside = (spot: Spot, point: THREE.Vector3) => {
      const across = (spot.x - path.from.x) * dir.z - (spot.z - path.from.z) * dir.x;
      const keep = Math.sign(across || 1) * Math.min(CHASE_KEEP, Math.abs(across));
      return point.clone().add(new THREE.Vector3(dir.z * keep, 0, -dir.x * keep));
    };
    const busy = new Set<number>();
    const dives: number[] = [];

    // At it full length, and beaten.
    spots.forEach((spot, i) => {
      const pass = passing(spot);
      // Past him before it stops, and close enough to throw himself at.
      if (pass.along > length - .8 || pass.gap > reachBy(late(pass.at)) || !landed(pass) || !worthIt(pass)) return;
      dives.push(i);
    });
    dives.sort((a, b) => passing(spots[a]).gap - passing(spots[b]).gap);
    // One man goes full length at it, the nearest: two going down either side of every drive was a pantomime.
    for (const i of dives.slice(0, 1)) {
      const pass = passing(spots[i]);
      this.diveAt(i, spots[i], { ...pass, at: late(pass.at) - 40 }, now, look);
      busy.add(i);
    }

    if (path.four) {
      // The man in the deep whose area it is goes after it: the ball going
      // within his part of the rope, and not so far along it that he would be
      // running across from somewhere else. A flick to square leg is deep
      // midwicket's; long-on, nearly straight, has no business with it, and
      // sending the nearest free man regardless had him sprinting across the
      // whole leg side. Nobody's area, nobody goes: it has found the gap.
      const rope = path.from.clone().addScaledVector(dir, Math.min(length, ropeAlong(path.from, dir) - 1.5)).setY(.12);
      const going = Math.atan2(dir.x, dir.z);
      let chaser = -1, best = Infinity;
      spots.forEach((spot, i) => {
        if (busy.has(i) || !this.marks[i].deep) return;
        const mark = this.marks[i].spot;
        const off = Math.abs(Math.atan2(Math.sin(Math.atan2(mark.x, mark.z) - going), Math.cos(Math.atan2(mark.x, mark.z) - going)));
        const d = away(spot, rope);
        if (off > AREA || d > AREA_REACH) return;
        if (d < best) { best = d; chaser = i; }
      });
      if (chaser >= 0) {
        const spot = spots[chaser], pass = passing(spot);
        if (pass.gap <= reachBy(late(pass.at)) && pass.along < length - .8 && landed(pass) && worthIt(pass)) this.diveAt(chaser, spot, { ...pass, at: late(pass.at) - 40 }, now, look);
        else this.chase(chaser, spot, beside(spot, rope), now, path.flightMs * (ropeAlong(path.from, dir) / length), look);
        busy.add(chaser);
      }
    } else if (bowler && Math.abs(path.to.x) < 2.6 && path.to.z > 3 && path.to.z < 18.5) {
      // Stopping on or beside the pitch: it is the bowler's, walking off the
      // end of his follow-through to pick it up.
      this.bowlerPicks(bowler, path.to.clone().setY(.07), now, now + path.flightMs);
    } else {
      // Stopping in the field: the nearest man free goes and picks it up.
      let picker = -1, best = Infinity;
      spots.forEach((spot, i) => {
        if (busy.has(i)) return;
        const d = away(spot, path.to);
        if (d < best) { best = d; picker = i; }
      });
      if (picker >= 0 && best < 28) {
        this.pickUp(picker, spots[picker], path.to.clone().setY(.07), now, now + path.flightMs, look, bowler);
        busy.add(picker);
      }
    }

    // Too far to dive and near enough to try: across towards it, and beaten.
    spots.forEach((spot, i) => {
      if (busy.has(i)) return;
      const pass = passing(spot);
      if (pass.along > length - .8 || pass.gap > NEAR_MISS) return;
      this.chase(i, spot, beside(spot, pass.point), now, Math.max(450, pass.at - now + 250), look);
      busy.add(i);
    });

    // Everyone else watches it go and wanders back once it is dead.
    this.routines.forEach((routine, i) => {
      if (busy.has(i)) return;
      const back = this.homeward(i, routine, deadAt + 200 + deal(i, this.ball, 7) * 450);
      this.routines[i] = new Routine([...recent(routine, now), ...back], look);
    });
    return { gathered: !!this.gathering };
  }

  /** Full length at a ball going past him, a hand short of it, and up with his hands on his head. */
  private diveAt(i: number, spot: Spot, pass: { point: THREE.Vector3; gap: number; at: number }, now: number,
    look: (t: number) => THREE.Vector3 | null) {
    const toward = new THREE.Vector3(spot.x - pass.point.x, 0, spot.z - pass.point.z);
    if (toward.lengthSq() < .0001) toward.set(1, 0, 0);
    toward.normalize();
    // Where his hands get to: short of the line, and just after it has gone.
    // Never past his own feet: a ball passing close had him diving away from it.
    const target = pass.point.clone().addScaledVector(toward, Math.min(.45, pass.gap * .4)).setY(.25);
    const plan = planCatch(spot, target, now, pass.at, { dropped: true, ground: true, look });
    const after = plan.routine.actions.slice(1);
    const end = after[after.length - 1];
    const back = this.homeward(i, plan.routine, end.start + 1400);
    this.routines[i] = new Routine([...recent(this.routines[i], now), ...after, ...back], plan.routine.look);
  }

  /**
   * After it, towards the rope: too far to dive, so he runs it down as hard
   * as he can and pulls up as it goes over — wherever that leaves him. He
   * does not carry on to where it crossed: that was the bowler kept waiting
   * at the top of his mark while a man jogged back from the far end of the
   * rope.
   */
  private chase(i: number, spot: Spot, rope: THREE.Vector3, now: number, reachesRopeIn: number,
    look: (t: number) => THREE.Vector3 | null) {
    const routine = this.routines[i];
    const duration = Math.max(500, reachesRopeIn - REACTION_MS + 350);
    const toward = new THREE.Vector3(rope.x - spot.x, 0, rope.z - spot.z);
    // As far as a man covers in that time, pulling up at the end of it.
    const going = Math.min(toward.length() - .8, furthest(duration) * .75);
    toward.normalize();
    const end = { x: spot.x + toward.x * going, z: spot.z + toward.z * going };
    const run = travel(spot, end, now + REACTION_MS, duration, 'stop', { name: 'Chasing it' });
    const stopped: Spot = { x: end.x, z: end.z, heading: Math.atan2(toward.x, toward.z) };
    const pause = idle(stopped, 'hips', SEEDS[i], run.end + 80);
    const back = this.homeward(i, new Routine([run, pause]), run.end + 450);
    this.routines[i] = new Routine([...recent(routine, now), run, pause, ...back], look);
  }

  /**
   * To where it has stopped, down to pick it up, and — with a bowler to throw
   * to — up into a throw to him, which he turns and takes. Then back to his
   * mark without it, which is quicker than bringing it.
   */
  private pickUp(i: number, spot: Spot, ball: THREE.Vector3, now: number, stops: number,
    look: (t: number) => THREE.Vector3 | null, bowler?: { rest: Body; free: number }) {
    const toward = new THREE.Vector3(ball.x - spot.x, 0, ball.z - spot.z);
    const distance = toward.length();
    toward.normalize();
    // A stride short of it, facing it, and the ball off his right foot.
    const right = new THREE.Vector3(toward.z, 0, -toward.x);
    const stand = { x: ball.x - toward.x * .58 - right.x * .12, z: ball.z - toward.z * .58 - right.z * .12 };
    const heading = Math.atan2(toward.x, toward.z);
    const going = Math.max(0, distance - .58);
    // As quick as he can get there, and not before it has stopped.
    // A run from standing to standing peaks at half again its average, so
    // this is as quick as a man can be about it.
    const duration = Math.max(going / 5.3 * 1000, stops + 120 - now - REACTION_MS, 300);
    const run = travel(spot, stand, now + REACTION_MS, duration, 'stop', { name: 'After it' });
    const there: Spot = { x: stand.x, z: stand.z, heading };
    const pick = gather(there, run.end, ball);
    const pickedAt = run.end + PICKED_UP;
    this.throwToBowler(i, stand, [run, pick], pickedAt, pickedAt + 180, now, look, bowler);
  }

  /**
   * A ball a Super10 fielder gets to along the ground, by the field's rules:
   * the man nearest where it is going. With time to get across behind it he
   * gets down and collects it in both hands as it comes (`collect`), as a man
   * in the ring or one cutting it off on the rope does; without, or saving it
   * on the rope (`dive`), he runs and goes full length and stops it in his
   * hands, then gets up. Either way he throws it in to the bowler. Answers with where his hands take it, for the ball's path
   * to finish there.
   */
  fielded(now: number, deadAt: number, look: (t: number) => THREE.Vector3 | null,
    path: { from: THREE.Vector3; to: THREE.Vector3; flightMs: number; dive?: boolean }, bowler?: { rest: Body; free: number }): { hands: THREE.Vector3 } | null {
    const dir = path.to.clone().sub(path.from).setY(0);
    if (dir.lengthSq() < 1) return null;
    dir.normalize();
    const spots = this.routines.map(routine => { const at = routine.at(now); return { x: at.x, z: at.z, heading: at.heading }; });
    const i = nearestTo(spots, path.to), spot = spots[i];
    const arrives = now + path.flightMs;
    // Behind its line and facing back up it, the ball coming into his hands.
    const stand = { x: path.to.x + dir.x * COLLECT_AHEAD, z: path.to.z + dir.z * COLLECT_AHEAD };
    const behind: Spot = { ...stand, heading: Math.atan2(-dir.x, -dir.z) };
    const time = arrives - COLLECT_MS - now - REACTION_MS;
    const going = Math.hypot(stand.x - spot.x, stand.z - spot.z);
    let before: Action[], hands: THREE.Vector3, had: number, has: number;
    if (!path.dive && time > 180 && going / (time / 1000) <= COLLECT_RUN) {
      const run = travel(spot, stand, now + REACTION_MS, time, 'stop', { name: 'Getting across' });
      const down = collect(behind, arrives, path.to.clone().setY(.08));
      before = [run, down];
      hands = midpointOfHands(down.at(arrives));
      had = arrives; has = arrives + 420;
    } else {
      // Too far to get behind it: full length at it, and it stays in his hands.
      const plan = planCatch(spot, path.to.clone().setY(.2), now, arrives, { ground: true, look });
      before = plan.routine.actions.slice(1);
      hands = plan.hands; had = plan.catchAt;
      has = before[before.length - 1].start + 950;
    }
    this.throwToBowler(i, stand, before, had, has, now, look, bowler, true);
    this.routines.forEach((routine, j) => {
      if (j === i) return;
      const back = this.homeward(j, routine, deadAt + 200 + deal(j, this.ball, 7) * 450);
      this.routines[j] = new Routine([...recent(routine, now), ...back], look);
    });
    return { hands };
  }

  /**
   * The ball he has, in to the bowler: `before` is what he did to get it,
   * `had` when it is in his hands and `has` when he is up to throw. Up into a
   * throw turned to the bowler, who turns and takes it; then back to his mark
   * without it, which is quicker than bringing it. With no bowler to throw to
   * he walks back with it. `both`: held in both hands until the throw.
   */
  private throwToBowler(i: number, at: { x: number; z: number }, before: Action[], had: number, has: number, now: number,
    look: (t: number) => THREE.Vector3 | null, bowler?: { rest: Body; free: number }, both = false) {
    const routine = this.routines[i];
    this.gatherer = i;
    const holding = (t: number) => {
      const plan = this.routines[i];
      if (!plan) return null;
      const body = plan.at(t);
      return both && t < has ? midpointOfHands(body) : onField(body, body.pose.rightHand);
    };
    if (!bowler) {
      this.gathering = t => (t < had ? null : holding(t));
      const back = this.homeward(i, new Routine(before), has + 900);
      this.routines[i] = new Routine([...recent(routine, now), ...before, ...back], t => (t < had ? look(t) : null));
      return;
    }
    // Up into the throw, turned to the bowler.
    const target = new THREE.Vector3(bowler.rest.x, 1.2, bowler.rest.z);
    const thrower: Spot = { x: at.x, z: at.z, heading: Math.atan2(target.x - at.x, target.z - at.z) };
    const throwing = throwIn(thrower, has);
    const releasedAt = has + RELEASED;
    const from = (b => onField(b, b.pose.rightHand))(throwing.at(releasedAt));
    // The bowler faces him and has his hands out where it is coming.
    const catcher: Spot = { x: bowler.rest.x, z: bowler.rest.z, heading: Math.atan2(at.x - bowler.rest.x, at.z - bowler.rest.z) };
    const hands = midpointOfHands(receive(catcher, 0, 1000).at(1000));
    const span = from.distanceTo(hands);
    const arrives = releasedAt + 120 + span / 26 * 1000;
    const loft = Math.min(3, span * .09);
    const taking = receive(catcher, Math.max(bowler.free, releasedAt - 650), arrives);
    this.bowling = new Routine([still(bowler.rest, bowler.free), taking], t => (t < arrives ? this.held(t) : null));
    const back = this.homeward(i, new Routine([...before, throwing]), releasedAt + 450);
    this.routines[i] = new Routine([...recent(routine, now), ...before, throwing, ...back], t => (t < had ? look(t) : null));
    this.gathering = t => {
      if (t < had) return null;
      if (t < releasedAt) return holding(t);
      if (t < arrives) {
        const u = (t - releasedAt) / (arrives - releasedAt);
        const p = from.clone().lerp(hands, u);
        p.y += Math.sin(u * Math.PI) * loft;
        return p;
      }
      return midpointOfHands(this.bowling!.at(t));
    };
  }

  /**
   * Caught and bowled: the bowler, out of his follow-through, turned to the
   * bat with his hands out, and the ball in them from `arrives`. Answers with
   * where his hands are then, which the flight is bent to finish in.
   */
  bowlerCatches(bowler: { rest: Body; free: number }, arrives: number, look: (t: number) => THREE.Vector3 | null) {
    const catcher: Spot = { x: bowler.rest.x, z: bowler.rest.z, heading: Math.atan2(-bowler.rest.x, -bowler.rest.z) };
    const taking = receive(catcher, Math.max(bowler.free, arrives - 650), arrives);
    this.bowling = new Routine([still(bowler.rest, bowler.free), taking], t => (t < arrives ? look(t) : null));
    this.gatherer = -1;
    this.gathering = t => (t < arrives ? null : midpointOfHands(this.bowling!.at(t)));
    return midpointOfHands(taking.at(arrives));
  }

  /** The bowler off the end of his follow-through, to a ball stopped on the pitch, to pick it up. */
  private bowlerPicks(bowler: { rest: Body; free: number }, ball: THREE.Vector3, now: number, stops: number) {
    const from: Spot = { x: bowler.rest.x, z: bowler.rest.z, heading: bowler.rest.heading };
    const toward = new THREE.Vector3(ball.x - from.x, 0, ball.z - from.z);
    const distance = toward.length();
    toward.normalize();
    const right = new THREE.Vector3(toward.z, 0, -toward.x);
    const stand = { x: ball.x - toward.x * .58 - right.x * .12, z: ball.z - toward.z * .58 - right.z * .12 };
    const start = Math.max(bowler.free, now + 300);
    const duration = Math.max(Math.max(0, distance - .58) / 4.5 * 1000, stops + 100 - start, 300);
    const walk = travel(from, stand, start, duration, 'stop', { name: 'After it' });
    const pick = gather({ x: stand.x, z: stand.z, heading: Math.atan2(toward.x, toward.z) }, walk.end, ball);
    const pickedAt = walk.end + PICKED_UP;
    this.bowling = new Routine([still(bowler.rest, bowler.free), walk, pick]);
    this.gatherer = -1;
    this.gathering = t => (t < pickedAt ? null : (b => onField(b, b.pose.rightHand))(this.bowling!.at(t)));
  }

  /**
   * Where a skied ball comes down, and who it comes down to.
   *
   * Points are tried along the stroke's line and then either side of it,
   * at catching distances — as far round as it takes to find one in shot,
   * since a square drive sliced up off the toe can go anywhere, and a phone
   * held upright sees only twenty degrees either side of straight. A point has to
   * be in shot. Then the nearest man to it has to be able to get there — a
   * sprint and a dive — and the best of them is the one that makes him go
   * the share of that the ball has dealt: a step or two, a run, or the whole
   * of it and a dive. Nothing in shot that anyone can reach (a field set deep
   * and a short hang can do it) falls back to the stroke's own line and the
   * best-placed man, and the flight is bent to wherever he gets to.
   */
  private findCatch(spots: Spot[], now: number, take: { angle: number; height: number; arrives: number; visible: Visible }) {
    const reach = furthest(Math.max(0, take.arrives - now - REACTION_MS - DIVE.catch)) + diveReach() * .95;
    // How far he has to go for it, dealt a ball at a time: half are taken
    // where he stands or a step or two from it, a third on the run, and only
    // the rest at full stretch. Every one a sprint and a dive read as staged.
    const kind = deal(0, this.ball, 11);
    const running = kind < .5 ? .12 : kind < .85 ? .5 : .78;
    let best: { index: number; target: THREE.Vector3; score: number } | null = null;
    const toward = (angle: number, distance: number) =>
      new THREE.Vector3(Math.sin(angle) * distance, take.height, Math.cos(angle) * distance);
    for (let swing = 0; swing <= 90; swing += 2) {
      for (const side of swing ? [1, -1] : [1]) {
        const angle = take.angle + side * swing * Math.PI / 180;
        for (let distance = 15; distance <= 28; distance += 1) {
          const target = toward(angle, distance);
          if (!take.visible(target)) continue;
          let index = 0, gap = Infinity;
          spots.forEach((spot, i) => { const d = away(spot, target); if (d < gap) { gap = d; index = i; } });
          if (gap > reach * .9) continue;
          const score = Math.abs(gap - reach * running) + swing * .12 + Math.abs(distance - 20) * .15;
          if (!best || score < best.score) best = { index, target, score };
        }
      }
    }
    if (best) return best;
    const target = toward(take.angle, 19);
    let index = 0, gap = Infinity;
    spots.forEach((spot, i) => { const d = away(spot, target); if (d < gap) { gap = d; index = i; } });
    // As far as he can get: the flight is bent to meet him there.
    if (gap > reach) {
      const spot = spots[index], t = reach / gap;
      target.set(spot.x + (target.x - spot.x) * t, target.y, spot.z + (target.z - spot.z) * t);
    }
    return { index, target };
  }

  /** From wherever this routine leaves him at `from`, back to his mark and waiting there. */
  private homeward(i: number, routine: Routine, from: number): Action[] {
    const { spot, style } = this.marks[i];
    const there = routine.at(from);
    const distance = away(there, spot);
    if (distance < .15) return [idle(spot, style, SEEDS[i], from)];
    // A step or two he takes backwards, eyes on the bat; further than that he
    // turns and jogs.
    const near = distance < 4;
    const pace = .85 + deal(i, this.ball, 8) * .4;
    // A long way out, a brisk jog: from standing to standing it peaks at half
    // again this, which is a stride under a sprint.
    const duration = (near ? WALK_BACK_MS : Math.max(WALK_BACK_MS, distance / 4.8 * 1000)) * Math.min(pace, near ? 2 : 1);
    const back = travel({ x: there.x, z: there.z, heading: there.heading }, spot, from, duration, 'stop',
      { face: near ? spot.heading : undefined, name: 'Walking back' });
    return [back, idle(spot, style, SEEDS[i], from + duration)];
  }
}

/** Which of these men is nearest a point. */
function nearestTo(spots: Spot[], point: { x: number; z: number }) {
  let index = 0, gap = Infinity;
  spots.forEach((spot, i) => { const d = away(spot, point); if (d < gap) { gap = d; index = i; } });
  return index;
}

/** How far along a line from `from` the rope is: thirty metres round a point ten up the pitch. */
function ropeAlong(from: THREE.Vector3, dir: THREE.Vector3) {
  const cx = from.x, cz = from.z - 10;
  const b = cx * dir.x + cz * dir.z, c = cx * cx + cz * cz - 30 * 30;
  return -b + Math.sqrt(Math.max(0, b * b - c));
}

/**
 * What a routine is doing at `now`, and the action before it if it is still
 * fading in: everything a new routine needs to carry on from it smoothly, and
 * nothing older, so a routine does not grow a ball at a time all innings.
 */
function recent(routine: Routine, now: number): Action[] {
  const i = routine.current(now);
  const current = routine.actions[i];
  return i > 0 && now - current.start < current.blend ? routine.actions.slice(i - 1, i + 1) : [current];
}
