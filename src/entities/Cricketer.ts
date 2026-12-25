import * as THREE from 'three';
import { compactRigidParts } from './compactParts';
import { BendingLimb } from './BendingLimb';
import { ConnectedJersey } from './ConnectedJersey';
import { ConnectedTrousers } from './ConnectedTrousers';
import { clothMaterial } from './characterMaterials';
import { printable, printTextures, setShoulder, TORSO_SHARE, type KitPrint } from './kitPrint';
import { jerseyGeometry, sewnPatch } from './garment';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Point, UP, segment, solveJoint } from './rig';
import { helmetGeometry, helmetGrilleGeometry, helmetPeakGeometry } from './helmetGeometry';

/**
 * Everyone on the field who is not the batter: the bowler and the fielders.
 *
 * The figure they replace was a stack — a few ellipsoids threaded on the spine,
 * two rigid legs with no knee in them, and one arm that could bend. Stacking is
 * what made it read as low-poly: not the triangle count, which was never low,
 * but the fact that nothing joined onto anything. A shoulder was a ball resting
 * beside a torso, a shin was a tube starting where a thigh stopped, and a leg
 * swung from the hip in one piece like an oar.
 *
 * So this is a skeleton rather than a stack. Every limb is solved between two
 * points and drawn as a tapered segment with a sphere sitting in the joint at
 * each end, which is what closes the surface: the joint sphere is wider than
 * the two segments meeting inside it, so the seam is buried and an elbow reads
 * as a bend rather than as a gap. The taper is the other half — an arm that
 * narrows from shoulder to wrist and a thigh that narrows to the knee carry
 * more of the read than any amount of extra detail bolted on top.
 */
export interface Figure {
  /** Independent joint planes for the seamer. The front shoe can stay
   * facing the pitch while the shoulders turn through the delivery. */
  pace?: {
    elbows: [THREE.Vector3, THREE.Vector3];
    /** The front knee pointed up instead of ahead, 0 to 1 (`Study.kneeLift`). */
    kneeLift?: number;
    feet: [number, number];
    pitch: [number, number];
    gaze: number;
    /** What bends each hand off its forearm's line, added to that direction: nothing, and the wrist is straight. */
    wrists?: [THREE.Vector3, THREE.Vector3];
  };
  root: THREE.Group;
  /** Pelvis centre and upper-chest centre; the spine runs between them. */
  hip: THREE.Vector3;
  chest: THREE.Vector3;
  yaw: number;
  /** Roll about the direction of travel: a bowler falls away on his follow-through. */
  lean: number;
  /** Feet, in the figure's own space. `left` leads for a right-arm bowler. */
  leftFoot: THREE.Vector3;
  rightFoot: THREE.Vector3;
  leftHand: THREE.Vector3;
  rightHand: THREE.Vector3;
  headYaw: number;
  headPitch: number;
  /**
   * Which way the elbows point: nought is down and out, away from the ribs,
   * which is what a hanging or bowling arm does; one is straight back behind
   * him, which is what a running arm does. Left out, nought.
   */
  elbowsBack?: number;
  /**
   * The trunk turned past the feet, in radians. A spine twists along its
   * whole length, so the hips take a third of it and the chest, the arms and
   * the head the rest; the feet and the knees take none. A slinger spins his
   * chest round past the batter in his follow-through while his feet carry
   * on down the pitch; turned as one piece, his legs cross. Left out, nought.
   */
  twist?: number;
  /**
   * The knees and toes turned out, nought to one: a wicketkeeper squats with
   * his knees wide and his gloves down between them. Left out, nought.
   */
  kneesOut?: number;
}

/** How much of a twist the hips take; see `Figure.twist`. */
const HIP_TWIST = 1 / 3;

/** Limb lengths, shared so a bowler and a fielder are the same person. */
export const BUILD = {
  thigh: .44, shin: .45,
  upperArm: .32, foreArm: .34,
  /** Shoulder half-width and its height above the chest anchor. */
  shoulderX: .175, shoulderY: .085,
  hipX: .125,
} as const;
export const ARM_REACH = BUILD.upperArm + BUILD.foreArm;
export const PACE_SHOULDER = .198;
// The bowling wrist passes through straight down. Aim from the inside of
// each forearm so the shortest arc never flips as the ball passes the hip.
const WRIST_FRAMES = [-1, 1].map(side => {
  const from = new THREE.Vector3(side * 4, 0, 1).normalize();
  return { from, rest: new THREE.Quaternion().setFromUnitVectors(UP, from) };
});
/** Hip to upper chest. One number, so every figure is the same person. */
export const SPINE = .46;
/** Hip height stood upright, with the legs very nearly straight. */
export const REST_HIP = .9525;

/**
 * A surface of revolution from a bottom-to-top `[height, radius]` profile,
 * flattened front to back. One of these is a whole trunk — shoulders, ribs,
 * waist and neck in a single unbroken skin — where a stack of ellipsoids leaves
 * a seam at every join and reads as exactly what it is.
 */
function lathe(profile: [number, number][], depth: number, segments = 32) {
  const geometry = new THREE.LatheGeometry(profile.map(([y, r]) => new THREE.Vector2(Math.max(r, .002), y)), segments);
  geometry.scale(1, 1, depth);
  geometry.computeVertexNormals();
  return geometry;
}

const SHAPES = {
  ball: new THREE.SphereGeometry(1, 28, 20),
  /**
   * A limb, tapering towards the joint it points at. `segment` puts the top of
   * this at the far end, so the top is the narrow one: an arm is thickest at
   * the shoulder and thinnest at the wrist, and getting that the wrong way
   * round is most of why a limb reads as a stack of parts rather than an arm.
   */
  limb: new THREE.CylinderGeometry(.5, .62, 1, 24, 1),
  tube: new THREE.CylinderGeometry(.5, .5, 1, 20, 1),
  soft: new RoundedBoxGeometry(1, 1, 1, 5, .3),
  collar: new THREE.TorusGeometry(.071, .012, 6, 24).rotateX(Math.PI / 2),
  /**
   * Shoulders down to the waist, and up into the neck, in one piece: the
   * batter's own shirt, held rigid, so a fielder is cut the same as the man
   * he is bowling to.
   */
  shirt: jerseyGeometry(16, 24),
  /** Sewn on the shirt and lying on it, in the torso's own coordinates. */
  placket: sewnPatch(0, .105, .024, .06, 1), badge: sewnPatch(-.087, .015, .035, .043, 1),
  numberLeft: sewnPatch(-.055, -.04, .028, .125, -1), numberRight: sewnPatch(.055, -.04, .028, .125, -1),
  /** The pelvis, wide enough at the top for the shirt to tuck inside it. */
  pelvis: lathe([
    [-.20, .02], [-.185, .098], [-.125, .146], [-.02, .170], [.075, .167],
    [.150, .150], [.200, .092], [.225, .02],
  ], .80),
  /** A head, rather than a ball with a jaw stuck under it. */
  head: lathe([
    [-.160, .02], [-.144, .066], [-.112, .105], [-.058, .129],
    [.011, .139], [.075, .132], [.126, .099], [.158, .02],
  ], .92),
};

/**
 * The keeper's helmet: the batter's geometry, built once and shared, sized
 * from his head to this figure's smaller one and sat on it.
 */
const HELMET = (() => {
  let shell: THREE.BufferGeometry | null = null, peak: THREE.BufferGeometry | null = null, grille: THREE.BufferGeometry | null = null;
  return {
    scale: .88, lift: .02,
    shell: () => shell ??= helmetGeometry(),
    peak: () => peak ??= helmetPeakGeometry(),
    grille: () => grille ??= helmetGrilleGeometry(),
    metal: new THREE.MeshStandardMaterial({ color: 0x2b2e34, roughness: .45, metalness: .6 }),
  };
})();

export interface Kit {
  shirt: number;
  trousers: number;
  skin: number;
  trim: number;
  cap: number;
  shoe: number;
}
export const KIT: Kit = { shirt: 0xe4703a, trousers: 0xf4f0e4, skin: 0xb77950, trim: 0xfbf7ec, cap: 0xe4703a, shoe: 0xfbf7ec };
/**
 * The parts of a kit a figure can be re-dressed in. `flash` is the strip of
 * shirt colour across the toe of the boot — it is the one place a kit colour is
 * used at a different roughness, so it needs naming separately or a change of
 * shirt would leave it behind.
 */
export type DressRole = keyof Kit | 'flash';

const cache = new Map<string, THREE.MeshStandardMaterial>();
function material(color: number, roughness: number) {
  const key = `${color}:${roughness}`;
  if (!cache.has(key)) cache.set(key, new THREE.MeshStandardMaterial({ color, roughness }));
  return cache.get(key)!;
}
/** Shirt and trousers: the same, with the batter's faint weave on them. */
function cloth(color: number, roughness: number) { return clothMaterial(material(color, roughness)); }
/**
 * A printed shirt or pair of trousers (`kitPrint.ts`): the Super10 kits'
 * bolts on the side in the field. Its own material, one a print and garment,
 * shared by every man wearing it, and only on the jersey and the trousers,
 * which carry where each vertex is round him; the sleeves' own meshes keep
 * the plain shirt.
 */
const printedCloth = new WeakMap<KitPrint, Map<string, THREE.MeshStandardMaterial>>();
function printed(color: number, print: KitPrint, part: 'shirt' | 'trousers') {
  let kept = printedCloth.get(print);
  if (!kept) printedCloth.set(print, kept = new Map());
  let cloth = kept.get(`${part}|${color}`);
  if (!cloth) {
    cloth = clothMaterial(new THREE.MeshStandardMaterial({ color, roughness: part === 'shirt' ? .82 : .8 }));
    const uniforms = printable(cloth, part === 'shirt' ? TORSO_SHARE : 1);
    uniforms.uKitPrintOn.value = 1; uniforms.uKitPrint.value = printTextures(print)[part];
    if (part === 'shirt') setShoulder(uniforms, print);
    kept.set(`${part}|${color}`, cloth);
  }
  return cloth;
}

/**
 * How wide each limb is, and the joint balls that close its ends. The taper is
 * .62 of the width at the anchor and .5 at the far joint, so a joint ball takes
 * the radius the two limbs meeting inside it actually arrive with.
 */
const ARM_UPPER = .132, ARM_LOWER = .106, LEG_UPPER = .195, LEG_LOWER = .150;
const ELBOW = ARM_UPPER * .5, KNEE = LEG_UPPER * .5;

/** A limb: the tapered shaft, plus the joint balls that close both of its ends. */
interface Limb { upper: THREE.Mesh; lower: THREE.Mesh; joint: THREE.Mesh; cap: THREE.Mesh; end: THREE.Group }

/** How far a part of a waiting man moves before his clothes are fitted to him again, in metres. */
const LAZY = .006;

export class Cricketer {
  readonly root = new THREE.Group();
  private torso = new THREE.Group();
  private hips = new THREE.Group();
  private head = new THREE.Group();
  private arms: Limb[] = [];
  private legs: Limb[] = [];
  /** Handed to the bowler so he can put the ball in his fingers. */
  readonly hands: THREE.Group[] = [];
  private pose: Figure;
  /** Where each limb was anchored last frame, kept so `inspect` can measure it. */
  private shoulders = [new THREE.Vector3(), new THREE.Vector3()];
  private hipJoints = [new THREE.Vector3(), new THREE.Vector3()];

  /** Every mesh that wears a kit colour, and what it is wearing it as. */
  private dressable: THREE.Mesh[] = [];
  /**
   * The bowler's clothes, when he wears the batter's kind: one shirt and one
   * pair of trousers bent to the rig rather than tubes meeting in joint balls.
   * Absent for the fielders, who are too far off for it to show and would pay
   * for it every frame. See `drape`.
   */
  private garments?: { jersey: ConnectedJersey; trousers: ConnectedTrousers; sleeves: BendingLimb[]; legs: BendingLimb[] };
  private draped = true;
  /** The fielders' saving: see `drape`. */
  private lazy = false; private fitted: THREE.Vector3[] = []; private fittedYaw = 0; private fittedLean = 0;
  /** How many times the clothes have been fitted, for the tests. */
  fits = 0;
  private limbStart = new THREE.Vector3();
  private palette: { role: DressRole; mat: THREE.Material }[] = [];
  private athletic = false;
  private leftArm = false;
  private grips: (THREE.Group | undefined)[] = [];

  /** Switch proportions on the existing player so a kit change survives a change of over. */
  paceBuild(on: boolean, leftArm = false) {
    if (on === this.athletic && leftArm === this.leftArm) return;
    this.athletic = on; this.leftArm = leftArm;
    for (const leg of this.legs) {
      if (on) leg.end.scale.set(1.51, 1.32, 1.56);
      else leg.end.scale.setScalar(1);
    }
    const bowls = leftArm ? 0 : 1;
    this.hands[1 - bowls].scale.setScalar(on ? .86 : 1); this.hands[bowls].scale.setScalar(1);
    const hand = this.hands[bowls];
    if (!this.grips[bowls]) {
      const grip = this.grips[bowls] = new THREE.Group();
      // The same fingers on the other hand: across it, everything the other way round.
      const over = leftArm ? -1 : 1;
      const skin = this.dressable.find(m => m.userData.role === 'skin')!.material as THREE.Material;
      const pad = (size: Point, at: Point, angle = 0) => {
        const part = this.mesh(grip, skin, size, 'ball');
        part.userData.role = 'skin';
        part.position.set(at[0] * over, at[1], at[2]);
        part.rotation.z = angle * over;
      };
      pad([.046,.065,.041], [0,.013,0]);
      for (const side of [-1,1]) pad([.012,.045,.014], [side*.025,.078,.027], side*.09);
      pad([.018,.034,.023], [-.038,.053,-.005], .3);
      pad([.019,.029,.025], [.035,.05,.001], -.3);
      hand.add(grip);
    }
    for (const i of [0, 1]) {
      const holds = on && i === bowls, grip = this.grips[i];
      for (const child of this.hands[i].children) if (child.userData.role === 'skin') child.visible = !holds;
      if (grip) grip.visible = holds;
    }
  }

  constructor(kit: Kit = KIT, { connected = false, lazy = false } = {}) {
    this.lazy = lazy;
    const skin = material(kit.skin, .86);
    const shirt = cloth(kit.shirt, .82);
    const trousers = cloth(kit.trousers, .8);
    const trim = material(kit.trim, .78);
    const shoe = material(kit.shoe, .7);
    const sole = material(0x3d4046, .85);
    const flash = material(kit.shirt, .7);
    // Recorded before the first mesh is made, because `mesh` reads it to label
    // what it builds. The sole is not here: it is the same dark rubber whatever
    // the kit, so nothing should ever repaint it.
    this.palette = [
      { role: 'skin', mat: skin }, { role: 'shirt', mat: shirt }, { role: 'trousers', mat: trousers },
      { role: 'trim', mat: trim }, { role: 'shoe', mat: shoe }, { role: 'flash', mat: flash },
    ];
    this.root.name = 'Articulated cricketer';
    this.root.add(this.hips, this.torso, this.head);

    if (!connected) {
      // The shirt in one rigid piece, its hem tucked into the pelvis so the
      // join is buried rather than shown.
      this.mesh(this.torso, shirt, [1, 1, 1], 'shirt');
      this.mesh(this.hips, trousers, [1, 1, 1], 'pelvis');
    }
    // The batter's collar, neck, placket, badge and the sewn number on the
    // back, on either kind of shirt: they are cut the same.
    this.mesh(this.torso, trim, [1, 1, .93], 'collar').position.y = .154;
    this.mesh(this.torso, trim, [1, 1, 1], 'placket');
    this.mesh(this.torso, skin, [.115, .17, .115], 'tube').position.y = .205;
    this.mesh(this.torso, trim, [1, 1, 1], 'badge');
    for (const stroke of ['numberLeft', 'numberRight'] as const) this.mesh(this.torso, trim, [1, 1, 1], stroke);

    // Head: one shape, with the cap sitting on it.
    this.mesh(this.head, skin, [1, 1, 1], 'head');
    for (const x of [-.127, .127]) this.mesh(this.head, skin, [.024, .044, .034], 'ball').position.set(x, -.005, -.012);
    const cap = material(kit.cap, .74);
    this.palette.push({ role: 'cap', mat: cap });
    this.mesh(this.head, cap, [.144, .128, .152], 'ball').position.set(0, .050, -.004);
    // The peak: a flattened lobe out over the brow, its back half buried in the
    // dome. A band round a sphere would ring the whole head like a crest.
    const peak = this.mesh(this.head, cap, [.152, .030, .150], 'ball');
    peak.position.set(0, .046, .072); peak.rotation.x = -.18;
    this.mesh(this.head, cap, [.027, .027, .027], 'ball').position.set(0, .164, -.004);

    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      // A hand, small enough to read as a fist at this scale.
      const hand = new THREE.Group(); this.root.add(hand); this.hands.push(hand);
      this.mesh(hand, skin, [.058, .082, .05], 'ball');
      this.mesh(hand, skin, [.026, .048, .03], 'ball').position.set(side * .042, .02, .012);
      // Joint balls are sized to the radius the limbs actually arrive with, so
      // the sphere and the taper meet flush instead of stepping. A joint wider
      // than the limbs inside it is a bead on a string; one narrower is a gap.
      this.arms.push({
        upper: this.mesh(this.root, shirt, [1, 1, 1], 'limb'),
        lower: this.mesh(this.root, skin, [1, 1, 1], 'limb'),
        joint: this.mesh(this.root, skin, [ELBOW, ELBOW, ELBOW], 'ball'),
        cap: this.mesh(this.root, shirt, [.086, .082, .086], 'ball'),
        end: hand,
      });
      // The sleeve hem rides the upper arm, so it travels with the shoulder.
      this.mesh(this.arms[i].upper, trim, [1.04, .075, 1.04], 'tube').position.y = -.30;

      const foot = new THREE.Group(); this.root.add(foot);
      this.mesh(foot, shoe, [.09, .062, .165], 'soft').position.z = .042;
      this.mesh(foot, shoe, [.046, .034, .036], 'ball').position.set(0, -.012, .128);
      this.mesh(foot, sole, [.092, .024, .167], 'soft').position.set(0, -.038, .042);
      this.mesh(foot, flash, [.094, .016, .05], 'soft').position.set(0, .014, 0);
      this.legs.push({
        upper: this.mesh(this.root, trousers, [1, 1, 1], 'limb'),
        lower: this.mesh(this.root, trousers, [1, 1, 1], 'limb'),
        joint: this.mesh(this.root, trousers, [KNEE, KNEE, KNEE], 'ball'),
        cap: this.mesh(this.root, trousers, [.121, .118, .121], 'ball'),
        end: foot,
      });
    }
    // The parts that never move against each other — the cap on the head, a
    // shoe's sole on its upper — are drawn as one mesh a material in each
    // group. Built once, so the saving in draws costs nothing per frame; the
    // limbs, which the rig moves, stay as they are.
    for (const group of [this.torso, this.hips, this.head, ...this.hands, ...this.legs.map(l => l.end)]) {
      const merged = compactRigidParts(group);
      this.dressable = this.dressable.filter(mesh => mesh.parent !== null);
      this.dressable.push(...merged.filter(mesh => mesh.userData.role));
    }
    if (connected) {
      // The tubes and joint balls stay as the rig's controls, unseen; the
      // clothes are drawn over them.
      for (const limb of [...this.arms, ...this.legs]) for (const control of [limb.upper, limb.lower, limb.joint, limb.cap]) control.visible = false;
      const jersey = new ConnectedJersey([shirt, skin], true), pants = new ConnectedTrousers(trousers, true);
      pants.mesh.userData.role = 'trousers'; this.dressable.push(pants.mesh);
      this.garments = {
        jersey, trousers: pants,
        sleeves: [0, 1].map(() => new BendingLimb([shirt, skin], [.087, .061, .045], 24, false, true)),
        legs: [0, 1].map(() => new BendingLimb(trousers, [.109, .072, .057], 16, true)),
      };
      this.root.add(jersey.mesh, pants.mesh);
    }
    this.pose = this.stand();
    this.apply(this.pose);
  }

  /**
   * Every piece of the figure is made here, which is what makes `dress` possible:
   * the role a material was playing is recorded on the mesh as it is built, so a
   * later change of kit can find every shirt panel without a list of them having
   * to be kept by hand and kept in step.
   */
  private mesh(parent: THREE.Object3D, mat: THREE.Material, scale: Point, shape: keyof typeof SHAPES = 'soft') {
    const mesh = new THREE.Mesh(SHAPES[shape], mat);
    const role = this.palette.find(entry => entry.mat === mat)?.role;
    if (role) { mesh.userData.role = role; this.dressable.push(mesh); }
    mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }

  /**
   * A helmet in place of the cap, for the wicketkeeper standing up to the
   * spinner: the batter's shell, peak and grille (`helmetGeometry`), sized to
   * this head, in the cap's colour so `dress` paints it in the side's kit.
   */
  wearHelmet() {
    if (this.helmeted) return;
    this.helmeted = true;
    const cap = this.head.children.find(child => (child as THREE.Mesh).isMesh && child.userData.role === 'cap') as THREE.Mesh | undefined;
    const shell = (cap?.material as THREE.Material | undefined) ?? material(KIT.cap, .74);
    if (cap) cap.visible = false;
    const lid = new THREE.Group();
    lid.scale.setScalar(HELMET.scale); lid.position.y = HELMET.lift;
    this.head.add(lid);
    for (const geometry of [HELMET.shell(), HELMET.peak()]) {
      const mesh = new THREE.Mesh(geometry, shell);
      mesh.userData.role = 'cap'; mesh.castShadow = true; this.dressable.push(mesh); lid.add(mesh);
    }
    lid.add(new THREE.Mesh(HELMET.grille(), HELMET.metal));
  }
  private helmeted = false;

  /**
   * No cap, and a head of hair: the bowler's, since nobody bowls in a cap
   * (he hands it to the umpire). A short crop, full on top and swept up at
   * the front, closer at the back and sides. Its own dark material, which no
   * kit repaints.
   */
  bareHead(colour = 0x1d1713) {
    if (this.haired || this.helmeted) return;
    this.haired = true;
    for (const child of this.head.children) if ((child as THREE.Mesh).isMesh && child.userData.role === 'cap') child.visible = false;
    const hair = material(colour, .92);
    const lock = (scale: Point, at: Point, tip = 0) => {
      const mesh = new THREE.Mesh(SHAPES.ball, hair);
      mesh.scale.set(...scale); mesh.position.set(...at); mesh.rotation.x = tip; mesh.castShadow = true; this.head.add(mesh);
    };
    lock([.146, .082, .15], [0, .1, -.022]);
    lock([.145, .112, .098], [0, .034, -.064]);
    lock([.132, .05, .07], [0, .138, .058], -.42);
    lock([.1, .034, .05], [0, .162, .03], -.2);
  }
  private haired = false;

  /**
   * The wicketkeeper's gear, on the clean build (`connected`): the helmet,
   * keeping gloves over his hands, and keeping pads strapped over his shins,
   * aimed down each shin every pose (`apply`). The gloves are big padded
   * mitts, cream with tan leather palms and a cuff in the side's colour; the
   * pads are shorter and lighter than a batter's, three rolls down the front
   * and a knee roll on top, strapped in the side's colour.
   */
  keep() {
    if (this.pads) return;
    this.wearHelmet();
    const leather = material(0xf1ede2, .64), palm = material(0x9a6a42, .82);
    const strap = this.palette.find(entry => entry.role === 'flash')!.mat;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1, hand = this.hands[i];
      for (const child of hand.children) child.visible = false;
      const glove = new THREE.Group(); glove.name = 'Keeping glove';
      // The hand's frame runs down the forearm (+y on past the wrist); the
      // palm faces -z, the way a keeper offers his gloves to the ball.
      this.mesh(glove, leather, [.142, .2, .084], 'soft').position.set(0, .09, .004);
      this.mesh(glove, palm, [.124, .17, .02], 'soft').position.set(0, .095, -.036);
      // The thumb out at the side.
      const thumb = this.mesh(glove, leather, [.05, .11, .056], 'soft');
      thumb.position.set(-side * .074, .07, -.01); thumb.rotation.z = side * .32;
      this.mesh(glove, strap, [.15, .09, .094], 'soft').position.set(0, -.016, .004);
      this.mesh(glove, strap, [.146, .02, .088], 'soft').position.set(0, .05, .008);
      compactRigidParts(glove);
      hand.add(glove);

      const pad = new THREE.Group(); pad.name = 'Keeping pad';
      // In the pad's frame +y runs up the shin and +z out of its front.
      this.mesh(pad, leather, [.17, .34, .07], 'soft').position.set(0, -.03, 0);
      for (let r = 0; r < 3; r++) this.mesh(pad, leather, [.04, .3, .04], 'tube').position.set(-.046 + r * .046, -.04, .034);
      this.mesh(pad, leather, [.086, .042, .058], 'ball').position.set(0, .15, .014);
      for (const y of [-.13, .06]) this.mesh(pad, strap, [.176, .028, .078], 'soft').position.set(0, y, -.008);
      compactRigidParts(pad);
      this.root.add(pad);
      (this.pads ??= []).push(pad);
    }
    this.dressable = this.dressable.filter(mesh => mesh.parent !== null);
    for (const group of [...this.hands, ...this.pads!]) group.traverse(child => { if ((child as THREE.Mesh).isMesh && child.userData.role && !this.dressable.includes(child as THREE.Mesh)) this.dressable.push(child as THREE.Mesh); });
    this.apply(this.pose);
  }
  private pads?: THREE.Group[];
  private padSide = new THREE.Vector3();
  private padFront = new THREE.Vector3();
  private padUp = new THREE.Vector3();

  /**
   * Put the figure in a different kit.
   *
   * Survive is played in whites, and the alternative to this was building a
   * second batter and a second bowler — or tearing down a scene that holds a
   * stadium and fourteen hundred instanced seats — every time somebody changed
   * their mind on the mode screen. Materials are cached by colour, so two
   * figures in the same kit still share one material each and this costs a
   * handful of assignments.
   */
  dress(kit: Kit, print: KitPrint | null = null) {
    const swatch: Record<DressRole, THREE.Material> = {
      skin: material(kit.skin, .86), shirt: cloth(kit.shirt, .82), trousers: cloth(kit.trousers, .8),
      trim: material(kit.trim, .78), shoe: material(kit.shoe, .7), cap: material(kit.cap, .74),
      flash: material(kit.shirt, .7),
    };
    for (const mesh of this.dressable) {
      const role = mesh.userData.role as DressRole | undefined;
      if (role) mesh.material = swatch[role];
    }
    if (this.garments) this.garments.jersey.mesh.material = [print ? printed(kit.shirt, print, 'shirt') : swatch.shirt, swatch.skin];
    if (this.garments && print) this.garments.trousers.mesh.material = printed(kit.trousers, print, 'trousers');
    if (this.garments) for (const sleeve of this.garments.sleeves) sleeve.mesh.material = [swatch.shirt, swatch.skin];
  }

  /**
   * A man simply standing: feet under his hips, legs all but straight, arms
   * hanging. This is what waiting looks like — a bowler at the top of his mark,
   * or anyone stood still — and the knees are the whole of it. A leg carrying
   * weight at 86% of its length is a crouch, and a figure that crouches while
   * doing nothing reads as braced for something that never comes.
   */
  rest(): Figure { return restPose(this.root); }

  /**
   * A fielder waiting on the ball, which is not the same thing as standing: he
   * is watching a batter about to hit it, so the stance widens and the knees
   * soften ready to move. It is the resting pose bent, rather than a second
   * pose written out beside it — the difference between the two is the crouch
   * and nothing else.
   */
  stand(): Figure { return standPose(this.root); }

  /**
   * Taking a catch: from the waiting crouch to both hands up over the head,
   * eyes on the ball. `reach` runs 0 to 1.
   */
  catchAt(reach: number) {
    const r = THREE.MathUtils.clamp(reach, 0, 1);
    // He comes up out of the ready crouch to take it, so the pose is built from
    // the crouch rather than from a set of numbers of its own: the rise has to
    // be measured against where the knees actually were, or a trailing leg
    // pushed back off a hip that has already lifted runs out of length.
    const pose = this.stand();
    const hipY = pose.hip.y + r * .045;
    pose.hip.y = hipY;
    pose.chest.set(0, hipY + SPINE, .015 - r * .05);
    pose.leftFoot.y += r * .02;
    pose.rightFoot.z -= r * .05;
    for (const [hand, side] of [[pose.leftHand, -1], [pose.rightHand, 1]] as const)
      hand.set(side * .15, THREE.MathUtils.lerp(hipY - .045, hipY + 1.03, r), THREE.MathUtils.lerp(.115, .16, r));
    pose.headPitch = .04 - r * .34;
    this.apply(pose);
  }

  /**
   * Place every part from a pose. Arms and legs are solved between their anchor
   * and their end point, so a limb never overshoots its own length: reaching
   * past it straightens rather than stretching, which is the one thing a stack
   * of fixed-length tubes cannot do.
   */
  apply(pose: Figure) {
    this.pose = pose;
    const { hip, chest } = pose;
    const yaw = new THREE.Quaternion().setFromAxisAngle(UP, pose.yaw);
    const spine = chest.clone().sub(hip);
    if (spine.lengthSq() < .000001) spine.set(0, 1, 0);
    spine.normalize();
    // Lean rolls the whole trunk about the way the body faces, so a bowler
    // falling away over his front leg takes his head and shoulders with him.
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(yaw);
    const roll = new THREE.Quaternion().setFromAxisAngle(forward, pose.lean);
    // The hips turn a third of the twist past the feet, the trunk all of it.
    const twist = pose.twist ?? 0;
    const hipYaw = yaw.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, twist * HIP_TWIST));
    const trunkYaw = yaw.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, twist));
    const trunk = new THREE.Quaternion().setFromUnitVectors(UP, spine.clone().applyQuaternion(roll)).multiply(trunkYaw);
    const chestForward = new THREE.Vector3(0, 0, 1).applyQuaternion(trunkYaw);

    this.hips.position.copy(hip);
    this.hips.quaternion.copy(hipYaw).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), pose.lean * .5));
    this.torso.position.copy(chest);
    this.torso.quaternion.copy(trunk);
    this.head.position.copy(chest).addScaledVector(spine.clone().applyQuaternion(roll), .33);
    this.head.quaternion.copy(trunk).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(pose.headPitch, pose.headYaw, 0)));
    if (pose.pace) this.head.quaternion.slerp(new THREE.Quaternion().setFromEuler(
      new THREE.Euler(pose.headPitch, Math.PI, 0, 'YXZ')), pose.pace.gaze);

    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(trunk);
    const up = spine.clone().applyQuaternion(roll);
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      const arm = this.arms[i];
      const shoulder = chest.clone().addScaledVector(right, side * (pose.pace ? PACE_SHOULDER : BUILD.shoulderX)).addScaledVector(up, BUILD.shoulderY);
      this.shoulders[i].copy(shoulder);
      const hand = i === 0 ? pose.leftHand : pose.rightHand;
      // Elbows bend down and out, away from the ribs. Pushing the hint square to
      // the arm keeps that true when the hand is above the head, where a fixed
      // downward pole would fold the elbow straight through the chest.
      const along = hand.clone().sub(shoulder);
      if (along.lengthSq() < .000001) along.copy(up).negate();
      along.normalize();
      // A runner's elbows drive back past the ribs rather than flaring out:
      // with the outward pole a pumping arm rolls its forearm across his body.
      const back = THREE.MathUtils.clamp(pose.elbowsBack ?? 0, 0, 1);
      const hint = up.clone().negate().addScaledVector(right, side * .55 * (1 - back)).addScaledVector(chestForward, -1.6 * back);
      if (pose.pace) hint.copy(pose.pace.elbows[i]);
      hint.addScaledVector(along, -hint.dot(along));
      if (hint.lengthSq() < .0001) hint.copy(right).multiplyScalar(side);
      hint.normalize();
      const elbow = solveJoint(shoulder, hand, BUILD.upperArm, BUILD.foreArm, shoulder.clone().addScaledVector(hint, .5));
      segment(arm.upper, shoulder, elbow, ARM_UPPER, ARM_UPPER * 1.04);
      segment(arm.lower, elbow, hand, ARM_LOWER, ARM_LOWER * 1.04);
      arm.joint.position.copy(elbow);
      arm.cap.position.copy(shoulder);
      this.garments?.sleeves[i].aim(shoulder, elbow, hand, this.garments.jersey.reference(i, this.torso));
      // The hand keeps the forearm's own direction, so the wrist never snaps.
      arm.end.position.copy(hand);
      const wrist = hand.clone().sub(elbow);
      if (wrist.lengthSq() > .000001) {
        if (pose.pace) {
          const { from, rest } = WRIST_FRAMES[i];
          arm.end.quaternion.setFromUnitVectors(from, pose.pace.wrists ? wrist.normalize().add(pose.pace.wrists[i]).normalize() : wrist.normalize()).multiply(rest);
        } else arm.end.quaternion.setFromUnitVectors(UP, wrist.normalize());
      }

      const leg = this.legs[i];
      const hipJoint = hip.clone().addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(hipYaw), side * BUILD.hipX).addScaledVector(UP, -.04);
      this.hipJoints[i].copy(hipJoint);
      const foot = i === 0 ? pose.leftFoot : pose.rightFoot;
      // Knees lead forward, in the direction the body faces.
      const out = pose.kneesOut ?? 0;
      const bearing = pose.pace?.feet[i] ?? pose.yaw - side * .55 * out;
      const kneeForward = pose.pace ? new THREE.Vector3(Math.sin(bearing),0,Math.cos(bearing)) : forward;
      const knee = solveJoint(hipJoint, foot, BUILD.thigh, BUILD.shin,
        hipJoint.clone().addScaledVector(kneeForward, .8).addScaledVector(UP, i === 0 && pose.pace?.kneeLift ? -.15 + .75 * pose.pace.kneeLift : -.15)
          .addScaledVector(new THREE.Vector3(1, 0, 0).applyQuaternion(hipYaw), side * .8 * out));
      segment(leg.upper, hipJoint, knee, LEG_UPPER, LEG_UPPER * 1.04);
      segment(leg.lower, knee, foot, LEG_LOWER, LEG_LOWER * 1.04);
      leg.joint.position.copy(knee);
      leg.cap.position.copy(hipJoint);
      if (this.garments) {
        // The thigh turns about the hip joint, near enough, or its top rides up over the belt as it lifts.
        this.limbStart.copy(hipJoint).lerp(hip, .32);
        this.garments.legs[i].aim(this.limbStart, knee, foot, this.garments.trousers.reference(i, this.hips, this.limbStart, knee));
      }
      if (this.pads) {
        // The pad down the shin, its face out the front of it: away from the
        // thigh, in the plane of the leg, so it follows the knee out and round.
        const up = this.padUp.copy(knee).sub(foot).normalize();
        const front = this.padFront.copy(foot).sub(hipJoint);
        front.addScaledVector(up, -front.dot(up));
        if (front.lengthSq() < .0001) front.copy(forward).addScaledVector(up, -forward.dot(up));
        front.normalize();
        this.pads[i].quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(this.padSide.crossVectors(up, front), up, front));
        this.pads[i].position.copy(foot).lerp(knee, .5).addScaledVector(front, .062);
      }
      leg.end.position.copy(foot);
      // The foot points along the shin's own fall, so a lifted leg shows a
      // pointed toe and a planted one sits flat.
      const shin = foot.clone().sub(knee);
      const pitch = shin.lengthSq() > .000001 ? Math.asin(THREE.MathUtils.clamp(-shin.clone().normalize().dot(forward), -1, 1)) : 0;
      leg.end.quaternion.setFromAxisAngle(UP, bearing);
      // Flat on the turf while it is planted; tipping with the shin only once lifted.
      const lifted = THREE.MathUtils.smoothstep(foot.y, .065, .20);
      leg.end.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), pose.pace?.pitch[i] ?? (THREE.MathUtils.clamp(pitch, -.9, .9) * lifted)));
    }
    this.draped = false;
  }

  /**
   * The bowler's shirt and trousers fitted to the pose last applied, as the
   * batter's are (`Batter.drape`): once, just before a frame is drawn, however
   * many times the pose was set. Nothing to do for a figure in the plain kit.
   */
  drape() {
    if (this.draped || !this.garments) return;
    this.draped = true;
    if (this.lazy) {
      // A man stood waiting barely moves, and bending his clothes to the rig is
      // the dear part of him: they are left as they hang until some part of him
      // has moved `LAZY` from where they were last fitted.
      const pose = this.pose, now = [pose.hip, pose.chest, pose.leftHand, pose.rightHand, pose.leftFoot, pose.rightFoot];
      const turned = Math.abs(pose.yaw - this.fittedYaw) + Math.abs(pose.lean - this.fittedLean);
      if (this.fitted.length && turned < .01 && now.every((at, i) => at.distanceToSquared(this.fitted[i]) < LAZY * LAZY)) return;
      this.fitted = now.map(at => at.clone()); this.fittedYaw = pose.yaw; this.fittedLean = pose.lean;
      this.fits++;
    }
    const { jersey, trousers, sleeves, legs } = this.garments;
    sleeves.forEach(sleeve => sleeve.draw(this.athletic)); legs.forEach(leg => leg.draw(this.athletic));
    jersey.update(this.torso, sleeves);
    trousers.update(this.hips, legs, this.torso);
  }

  /** The pose last applied, for handing a figure from one kind of control to another. */
  get posed(): Figure { return this.pose; }

  /** Read-only measurements, for tests that check the action rather than watch it. */
  inspect() {
    this.root.updateMatrixWorld(true);
    return {
      hip: this.pose.hip.toArray(), chest: this.pose.chest.toArray(),
      hands: this.arms.map(a => a.end.position.toArray()),
      shoulders: this.shoulders.map(v => v.toArray()),
      elbows: this.arms.map(a => a.joint.position.toArray()),
      knees: this.legs.map(l => l.joint.position.toArray()),
      feet: this.legs.map(l => l.end.position.toArray()),
      armLengths: this.arms.map(a => [a.upper.scale.y, a.lower.scale.y]),
      legLengths: this.legs.map(l => [l.upper.scale.y, l.lower.scale.y]),
      lean: this.pose.lean, yaw: this.pose.yaw,
      // How far each limb is asked to reach, as a fraction of its own length.
      // Past 1 the two-bone solver clamps and the shin stops short of the foot,
      // which on screen is a leg that has come off at the knee — so this is the
      // one number every pose has to stay under.
      armReach: this.arms.map((a, i) => this.shoulders[i].distanceTo(a.end.position) / (BUILD.upperArm + BUILD.foreArm)),
      legReach: this.legs.map((l, i) => this.hipJoints[i].distanceTo(l.end.position) / (BUILD.thigh + BUILD.shin)),
    };
  }
}

/**
 * The two standing poses, out here so a pose can be built without a figure to
 * hang it on: the fielders' planner works out where a man will be a second from
 * now, and building a whole set of meshes to ask that would be absurd. `root` is
 * only carried along — nothing in a pose reads it.
 */
export function restPose(root: THREE.Group): Figure {
  return {
    root,
    hip: new THREE.Vector3(0, REST_HIP, 0), chest: new THREE.Vector3(0, REST_HIP + SPINE, .012),
    yaw: 0, lean: 0,
    leftFoot: new THREE.Vector3(-.115, .05, .025), rightFoot: new THREE.Vector3(.115, .05, -.025),
    leftHand: new THREE.Vector3(-.205, REST_HIP - .055, .06), rightHand: new THREE.Vector3(.205, REST_HIP - .055, .06),
    headYaw: 0, headPitch: .03,
  };
}

export function standPose(root: THREE.Group): Figure {
  const pose = restPose(root);
  const crouch = .052;
  pose.hip.y -= crouch;
  pose.chest.set(0, pose.hip.y + SPINE, .015);
  pose.leftFoot.set(-.185, .05, .06);
  pose.rightFoot.set(.185, .05, -.06);
  pose.leftHand.set(-.245, pose.hip.y - .045, .115);
  pose.rightHand.set(.245, pose.hip.y - .045, .115);
  pose.headPitch = .04;
  return pose;
}

/**
 * A wicketkeeper squatting up at the stumps, as one does for a spinner: down
 * on his haunches, the hips just over the heels, the knees a little out and
 * the toes with them (wider, the thighs splayed out flat to the sides and the
 * trousers' seat hung between them like a sling), the back leant forward over the thighs and the head
 * up on the ball, the gloves together low in front between the knees,
 * fingers down, palms to the bowler.
 */
export function keepingPose(root: THREE.Group): Figure {
  const pose = restPose(root);
  const lean = .5;
  pose.hip.set(0, .56, -.06);
  pose.chest.set(0, pose.hip.y + SPINE * Math.cos(lean), pose.hip.z + SPINE * Math.sin(lean));
  pose.leftFoot.set(-.23, .07, .1); pose.rightFoot.set(.23, .07, .1);
  pose.leftHand.set(-.075, .34, .44); pose.rightHand.set(.075, .34, .44);
  pose.kneesOut = .25;
  pose.headPitch = -.9;
  return pose;
}

/**
 * The primitives and materials every figure shares. They outlive any one scene,
 * so a scene tearing itself down has to leave them alone: disposing them takes
 * the geometry out from under every other cricketer still standing.
 */
export const FIGURE_ASSETS = {
  shapes: Object.values(SHAPES) as THREE.BufferGeometry[],
  materials: cache,
};
