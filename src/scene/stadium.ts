import * as THREE from 'three';
import { Batch, mat, soft } from './build';
import { CrowdCelebration } from './CrowdCelebration';
import { sectionedCrowd, wholeCrowd } from './crowd';
import { Shade } from './shade';
import { crowdLife, livelyCrowd, type CrowdLife } from './crowdLife';

/**
 * The stadium: one bowl of stands carried right round the ground, which is
 * what every innings is played in.
 *
 * Two tiers of crowd follow the curve of the boundary, with a band of glass
 * boxes between them, under one flat cantilever roof with a deep fascia. Over
 * the middle of the far end, the commentary box; behind it, two floodlight
 * towers; along the roof's edge, a row of lamps. In front of it all, the
 * sightscreen, with the seats behind it covered over in white.
 *
 * **Built for the phone first.** A phone held upright sees about seventeen
 * degrees either side of straight down the pitch, so the far end is all of
 * the ground it ever shows, and everything that makes this a stadium rather
 * than a ring of seats has to be in that stretch: the commentary box over
 * the sightscreen, the edges of the two tower heads at the sides of the
 * frame, the roof lamps across the top. A desktop sees the rest of the bowl.
 *
 * It replaced a Victorian pavilion behind the bowler, which on a phone read
 * as a banquet hall stood in the middle of a stadium; the research behind the
 * change is in the README. A real ground seen from behind the bowler is a
 * sightscreen with a stand full of people behind it, not a building's front.
 *
 * Every piece is laid into one `Batch` and drawn as a mesh a colour, and the
 * crowd is one instanced mesh, so the whole stadium is a couple of dozen draw
 * calls however much of it there is.
 */

export const STADIUM = {
  /** The stands' concrete, painted. */
  concrete: 0xe4dfd2,
  /** Fascias, the roof, the commentary box. */
  paint: 0xf7f4ea,
  steel: 0x8d989c,
  /** The boxes between the tiers, and the commentary box's window. */
  glass: 0x5f7380,
  /** The seats behind the sightscreen, covered over, and the sightscreen itself. */
  cover: 0xf4f3ee,
  /** The roof's underside: see `soffitFinish`. */
  soffit: 0xc4b6dc,
  /** The tunnels into the lower tier. */
  tunnel: 0x3b3936,
  /** The steps under the seats, redone (`rich`): dark, so the crowd stands out from them where it sat cream on cream. */
  deck: 0x4c5661,
  /** The band between the tiers, redone: the home side's navy in place of grey glass. */
  band: 0x1c3f7a,
  /** Lamp housings and tower heads. */
  frame: 0x3a4650,
  /** The lamps: lit, a warm white that glows a little even by day (see `lampFinish`). */
  lamp: 0xfff4d9,
} as const;

/**
 * Who is in the seats. Mostly summer whites and creams, because that is what
 * a full ground on a warm day looks like from the middle — but never only
 * those, or the stands read as empty seats rather than people in them.
 */
/** The redone stadium's crowd (`rich`): a home crowd in the game's navy and orange among the whites, which read against the dark steps. */
const HOME_CROWD = [0xf4f1ea, 0x1f4f8f, 0xff7a2a, 0xe8e2d2, 0x2b6cb5, 0xffffff, 0x163a66, 0xf2b84b, 0xc9d7de, 0xd9412e, 0x2f7d4a] as const;
const CROWD = [0xf2ede1, 0x2f5d46, 0xe0d8c4, 0xc9d7de, 0x4a7a5e, 0xefe2bf, 0xf7f4ec, 0x7d9a8c, 0x2b4a63];

/**
 * How the arena (`arena.ts`) differs from the stadium it is built on: no
 * towers and no bank of lamps on every other section (its light is one ring
 * round the roof's edge, which the arena hangs itself), and, where it has its
 * big screen, no commentary box under it.
 */
export interface StandsOptions {
  /** A far end of its own (the pavilion's, `pavilion.ts`): the sections it stands in are left out, and it is built into the same batch and crowd. */
  end?: FarEnd;
  /** A section of stand of its own (the canopy's, `canopy.ts`), in place of the stadium's, in the section's frame. */
  section?: (b: Batch, seat: SeatFn, frame: THREE.Matrix4, section: number, lights: StadiumLights) => void;
  /** Who is in the seats, in place of the stadium's summer whites. */
  crowd?: readonly number[];
  towers?: boolean;
  roofLamps?: boolean;
  commentary?: boolean;
  /**
   * The stadium redone, as the pavilion and the canopy were: dark steps, half
   * as deep so there are twice the rows, the seats closer, a home crowd's
   * colours, a rail along the front of each tier, a lighter stair down every
   * aisle and a navy band between the tiers. Still one batch and one crowd.
   */
  rich?: boolean;
  /**
   * The crowd cut into sections, so only the stands the camera sees are drawn
   * (`crowd.ts`), and the stands and the people in them shaded where little of
   * the sky reaches (`shade.ts`).
   */
  fine?: boolean;
  /** What stands over the ground that is not in the batch, in the light's way when `fine`: the canopy's shells. */
  over?: readonly THREE.BufferGeometry[];
  /** A crowd that is never still (`crowdLife.ts`): its own materials, moved in their shaders. */
  lively?: boolean;
}

/** Somebody in a seat: where, in a stand's frame, and a number that picks their shirt. */
export type SeatFn = (frame: THREE.Matrix4, x: number, y: number, z: number, n: number) => void;
export interface FarEnd {
  /** Whether the bowl's section `section` (nought straight behind the bowler, 28 round) is the end's. */
  skip: (section: number) => boolean;
  build: (b: Batch, seat: SeatFn, lights: StadiumLights) => void;
}

/** The glass: smooth and a little metallic, so it catches the sky where the concrete is faceted and dry. */
const glassFinish = () => new THREE.MeshStandardMaterial({ color: STADIUM.glass, roughness: 0.3, metalness: 0.3 });
/** The lamps, lit. */
const lampFinish = () => new THREE.MeshStandardMaterial({ color: STADIUM.lamp, roughness: 0.4, emissive: 0xfff1c8, emissiveIntensity: 0.9 });
/**
 * The roof's underside. From the crease it is lit by nothing but the grass —
 * the hemisphere light's ground colour and the lower half of the sky's
 * environment map are both green — so in the roof's own white it drew an
 * olive band round the whole ground. It is painted the lilac that the green
 * light turns into a neutral shade, and lifted a little so that shade is a
 * soft grey under a white roof rather than a dark one.
 */
const soffitFinish = () => new THREE.MeshStandardMaterial({ color: STADIUM.soffit, roughness: 0.85, flatShading: true, emissive: 0x4a4744 });

/** The stands stand in a ring this far from the middle of the ground, cut into this many sections. */
export const RING = 39;
export const SECTIONS = 28;
export const CENTRE_Z = 10;
/** How wide a section is at `z` behind its front, so the ring closes as it goes back. */
export const span = (z: number) => 2 * Math.PI * (RING + z) / SECTIONS + 0.12;

/** Rows in each tier, and the upper tier: where its front row stands, how high it starts, how it rakes. */
const LOWER = 5, UPPER = 4;
const UPPER_Z = 3.4, UPPER_Y = 5.3, UPPER_STEP = { z: 1.2, y: 0.6 };
/** Where the roof sits. */
export const EAVES = UPPER_Y + UPPER * UPPER_STEP.y + 1.6;
/** How far either side of the middle the seats behind the sightscreen are covered. */
const COVERED = 3.8;
/** How far apart the redone stadium's seats are across a row. */
const RICH_PITCH = 0.62;
/** Half the width of the aisle down the middle of every section. */
const AISLE = 0.4;

/** A big screen painted in a canvas, which the brand paints (`Showboards` in `arena.ts`): its context and its texture. */
export interface BigScreen { context: CanvasRenderingContext2D; texture: THREE.Texture }

/**
 * What the scene needs to light the stadium up at night: the lamps' material,
 * to turn them up, and where the lamps are, in the stage's frame, to hang a
 * glow on each.
 */
export interface StadiumLights {
  createCrowd?: (reducedMotion: boolean) => CrowdCelebration;
  /** Every seat with somebody in it, and the clock their movement runs off, where the crowd is lively. */
  seats?: THREE.Matrix4[];
  life?: CrowdLife;
  lamps: THREE.MeshStandardMaterial;
  roof: THREE.Vector3[];
  towers: THREE.Vector3[];
  /** Small lamps — downlights under a roof or a deck — each with a small glow at night. */
  spots?: THREE.Vector3[];
  /** Materials lit only at night (their emissive at one), dark by day: windows, soffits, downlights. */
  warm?: THREE.MeshStandardMaterial[];
  /** Pieces to hang in the scene's own frame, not the mirrored stage: anything with words on it. One marked `userData.nightOnly` is shown after dark alone. */
  unmirrored?: THREE.Object3D[];
  /** Textures painted for the ground, to be disposed of with the scene. */
  textures?: THREE.Texture[];
  /** The ground's big screen, where it has one the brand's moments can play on. */
  screen?: BigScreen;
}

/** Builds the stadium onto `world`, the stage's own frame: the bowler's end is +z. */
export function stadium(world: THREE.Object3D, options: StandsOptions = {}): StadiumLights {
  const { end, section: own, rich = false, crowd: shirts = rich ? HOME_CROWD : CROWD, towers = true, roofLamps = true, commentary: box = true, lively = false, fine = false, over = [] } = options;
  const b = new Batch();
  const lights: StadiumLights = { lamps: lampFinish(), roof: [], towers: [] };
  const seats: THREE.Matrix4[] = [];
  const colours: number[] = [];
  const seat = (frame: THREE.Matrix4, x: number, y: number, z: number, n: number) => {
    seats.push(frame.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)));
    colours.push(shirts[n % shirts.length]);
  };

  for (let section = 0; section < SECTIONS; section++) {
    if (end?.skip(section)) continue;
    const a = section / SECTIONS * Math.PI * 2;
    const frame = new THREE.Matrix4().compose(
      new THREE.Vector3(Math.sin(a) * RING, 0, CENTRE_Z + Math.cos(a) * RING),
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a),
      new THREE.Vector3(1, 1, 1),
    );
    if (own) own(b, seat, frame, section, lights);
    else stand(b, seat, frame, section, lights, roofLamps, rich);
  }
  sightscreen(b);
  if (box) commentary(b);
  if (towers) floodlights(b, lights);
  end?.build(b, seat, lights);

  b.finish(STADIUM.glass, glassFinish());
  b.finish(STADIUM.lamp, lights.lamps);
  b.finish(STADIUM.soffit, soffitFinish());
  // The stands stand beyond the shadow map's edge, so they cast nothing that
  // could land on the field: they are left out of the shadow pass altogether.
  const shade = fine ? new Shade() : null;
  const shades = new Float32Array(seats.length).fill(1);
  if (shade) {
    b.shades(shade); over.forEach(geometry => shade.add(geometry));
    seats.forEach((seat, i) => { const e = seat.elements; shades[i] = shade.at(e[12], e[13], e[14], 0, 1, 0); });
  }
  b.build(world, { casts: false, shade });

  // Recognisable seated silhouettes, still two draws for the whole audience.
  // The head shares each body's transform and stays shadow-free in the stands.
  const body = new THREE.CylinderGeometry(.23, .27, .43, 6).scale(1, 1, .78);
  // Seated torsos never expose their undersides. Keep the shoulders capped.
  body.setDrawRange(0, body.groups[2].start);
  // A lively crowd has materials of its own, which its shader moves: the shared ones are drawn on boxes too.
  const bodyFinish = lively ? new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .85, flatShading: true }) : mat(0xffffff);
  if (fine) {
    const material = new THREE.MeshStandardMaterial({ roughness: .85, flatShading: true, vertexColors: true });
    if (lively) { lights.life = crowdLife(); lights.seats = seats; livelyCrowd([material], lights.life); }
    const seating = sectionedCrowd(world, seats, colours, shades, material);
    lights.createCrowd = reducedMotion => new CrowdCelebration(world, seating, seats, reducedMotion);
    return lights;
  }
  const headFinish = lively ? new THREE.MeshStandardMaterial({ color: 0xe0b692, roughness: .72 }) : soft(0xe0b692);
  if (lively) { lights.life = crowdLife(); lights.seats = seats; livelyCrowd([bodyFinish, headFinish], lights.life); }
  const crowd = new THREE.InstancedMesh(body, bodyFinish, seats.length);
  const heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.15, 0).translate(0, .32, 0), headFinish, seats.length);
  seats.forEach((matrix, i) => { crowd.setMatrixAt(i, matrix); crowd.setColorAt(i, new THREE.Color(colours[i])); });
  seats.forEach((matrix, i) => heads.setMatrixAt(i, matrix));
  crowd.instanceMatrix.needsUpdate = true; heads.instanceMatrix.needsUpdate = true;
  world.add(crowd, heads);
  lights.createCrowd = reducedMotion => new CrowdCelebration(world, wholeCrowd(crowd, heads), seats, reducedMotion);
  return lights;
}

/** The seats across a row `w` wide, either side of the aisle down the middle. */
function across(w: number, skip: (x: number) => boolean, place: (x: number) => void, pitch = 0.71) {
  const count = Math.floor((w - 0.4) / pitch);
  for (let col = 0; col < count; col++) {
    const x = -(count - 1) * pitch / 2 + col * pitch;
    if (Math.abs(x) < AISLE || skip(x)) continue;
    place(x);
  }
}

/**
 * One section of the stand, in that section's frame. Every other section has
 * a tunnel into the middle of its lower tier, so the ring has the rhythm a
 * real stand has rather than one unbroken band of crowd.
 */
function stand(b: Batch, seat: (frame: THREE.Matrix4, x: number, y: number, z: number, n: number) => void, frame: THREE.Matrix4, section: number, lights: StadiumLights, lamps: boolean, rich = false) {
  const { concrete, paint, steel, cover, tunnel, deck } = STADIUM;
  const glass = rich ? STADIUM.band : STADIUM.glass;
  const behindTheBowler = section === 0, tunnelled = section % 2 === 1;
  let n = section * 31;

  // Redone: every step half as deep, so twice the rows, on dark steps with a light stair down the aisle.
  if (rich) for (let row = 0; row < LOWER * 2; row++) {
    const top = 0.525 + row * 0.35, z = -2.05 + row * 0.7, w = span(z);
    b.box(w, top, 0.7, deck, 0, top / 2, z, frame);
    b.box(AISLE * 2 - 0.1, 0.06, 0.7, concrete, 0, top + 0.03, z, frame);
    const inTunnel = tunnelled && row >= 2 && row <= 5;
    across(w, x => (behindTheBowler && Math.abs(x) < COVERED) || (inTunnel && Math.abs(x) < 1.2), x => seat(frame, x, top + 0.3, z, n++), RICH_PITCH);
  }
  // The lower tier, raking back from the rope.
  else for (let row = 0; row < LOWER; row++) {
    const top = 0.7 + row * 0.7, z = -1.7 + row * 1.4, w = span(z);
    b.box(w, top, 1.4, concrete, 0, top / 2, z, frame);
    const inTunnel = tunnelled && row >= 1 && row <= 2;
    across(w, x => (behindTheBowler && Math.abs(x) < COVERED) || (inTunnel && Math.abs(x) < 1.2), x => seat(frame, x, top + 0.3, z, n++));
  }
  if (tunnelled) {
    // The tunnel mouth: dark inside, a white lintel over it.
    b.box(1.7, 1.25, 1.6, tunnel, 0, 0.7 + 0.62, -1.7 + 1.5 * 1.4, frame);
    b.box(2.1, 0.2, 0.3, paint, 0, 0.7 + 1.35, -1.7 + 1.5 * 1.4 - 0.65, frame);
  }
  if (behindTheBowler) {
    // The seats behind the sightscreen, covered over in white.
    const rise = Math.atan2(0.7, 1.4);
    b.box(COVERED * 2 + 0.2, 0.12, Math.hypot(LOWER * 1.4, LOWER * 0.7), cover, 0, 0.75 + LOWER * 0.35, -2.4 + LOWER * 0.7, frame, -rise);
  }

  // Between the tiers, a band of glass boxes with white edges.
  const back = -1.7 + LOWER * 1.4, wb = span(back);
  b.box(wb, 0.3, 1, paint, 0, 0.7 * LOWER + 0.15, back - 0.2, frame);
  const band = UPPER_Y - 0.7 * LOWER - 0.55;
  b.box(wb, band, 0.15, glass, 0, 0.7 * LOWER + 0.3 + band / 2, back - 0.3, frame);
  b.box(wb, 0.4, 2.2, paint, 0, UPPER_Y - 0.35, UPPER_Z - 0.6, frame);
  b.box(wb, UPPER_Y, 1, concrete, 0, UPPER_Y / 2, back + 0.6, frame);

  if (rich) {
    // A rail along the front of each tier.
    b.box(span(-2.4), 0.07, 0.07, steel, 0, 1.25, -2.42, frame);
    b.box(wb, 0.07, 0.07, steel, 0, UPPER_Y + 0.75, UPPER_Z - 1.65, frame);
    for (let row = 0; row < UPPER * 2; row++) {
      const z = UPPER_Z - 0.3 + row * 0.6, y = UPPER_Y - 0.15 + row * 0.3, w = span(z);
      b.box(w, 0.5, 0.6, deck, 0, y - 0.25, z, frame);
      b.box(AISLE * 2 - 0.1, 0.06, 0.6, concrete, 0, y + 0.03, z, frame);
      across(w, () => false, x => seat(frame, x, y + 0.3, z, n++), RICH_PITCH);
    }
  }
  // The upper tier, overhanging the boxes.
  else for (let row = 0; row < UPPER; row++) {
    const z = UPPER_Z + row * UPPER_STEP.z, y = UPPER_Y + row * UPPER_STEP.y, w = span(z);
    b.box(w, 0.5, UPPER_STEP.z, concrete, 0, y - 0.25, z, frame);
    across(w, () => false, x => seat(frame, x, y + 0.3, z, n++));
  }

  // The back wall, the masts the roof hangs from, and the roof.
  const rear = UPPER_Z + UPPER * UPPER_STEP.z;
  b.box(span(rear), EAVES, 0.4, concrete, 0, EAVES / 2, rear, frame);
  for (const x of [-span(rear) / 2 + 0.3, span(rear) / 2 - 0.3]) b.post(0.12, EAVES + 1.2, steel, x, (EAVES + 1.2) / 2, rear - 0.2, frame);
  roof(b, frame, rear, lights, lamps && section % 2 === 0);
}

/** A flat cantilever roof over a section, its fascia, and three lamps along its edge. */
function roof(b: Batch, frame: THREE.Matrix4, rear: number, lights: StadiumLights, lit: boolean) {
  const { paint, steel, soffit, frame: housing, lamp } = STADIUM;
  const depth = rear + 3.2, middle = rear - depth / 2 + 0.2, w = span(middle) + 0.1;
  b.box(w, 0.35, depth, paint, 0, EAVES + 0.3, middle, frame, -0.04);
  b.box(w, 0.08, depth, soffit, 0, EAVES + 0.08, middle, frame, -0.04);
  b.box(w, 0.9, 0.3, steel, 0, EAVES + 0.3, middle - depth / 2, frame);
  b.box(w, 0.2, 0.32, paint, 0, EAVES + 0.8, middle - depth / 2, frame);
  // A bank of lamps on every other section, tipped down at the field: the
  // floodlights a phone sees across the top of its frame. Three a section,
  // all the way round, was a string of fairy lights rather than a stadium's.
  if (!lit) return;
  const edge = middle - depth / 2 + 0.5;
  for (const x of [0]) {
    b.box(1.5, 0.5, 0.5, housing, x, EAVES + 1.15, edge, frame, 0.5);
    b.box(1.3, 0.34, 0.06, lamp, x, EAVES + 1.1, edge - 0.28, frame, 0.5);
    lights.roof.push(new THREE.Vector3(x, EAVES + 1.05, edge - 0.45).applyMatrix4(frame));
  }
}

/** The sightscreen, behind the bowler's arm: tall enough for his hand, with a capping rail. */
function sightscreen(b: Batch) {
  const z = CENTRE_Z + RING - 3.3;
  b.box(12.5, 3.3, 0.3, STADIUM.cover, 0, 1.65, z);
  b.box(12.7, 0.12, 0.42, STADIUM.steel, 0, 3.32, z);
}

/**
 * The commentary box, on the roof over the middle of the far end: the one
 * place a phone is always looking. A white box, its front a band of glass
 * raked out at the ground the way a broadcast booth's is, a dark line of
 * shade under it, and two dishes on the roof turned up at the sky.
 */
function commentary(b: Batch) {
  const { paint, glass, frame, steel } = STADIUM;
  const front = CENTRE_Z + RING - 3, y = EAVES + 0.6;
  b.box(14, 3.2, 4, paint, 0, y + 1.6, front + 2.6);
  b.box(13.4, 1.7, 0.2, glass, 0, y + 1.7, front + 0.55, undefined, 0.22);
  b.box(14.2, 0.3, 0.9, paint, 0, y + 2.85, front + 0.75);
  b.box(14.2, 0.25, 0.9, frame, 0, y + 0.55, front + 0.75);
  for (const x of [-4.5, 5]) {
    b.post(0.06, 0.9, steel, x, y + 3.6, front + 3.3);
    // The dish: a disc turned to the camera and tipped up, on a feed arm.
    b.add(new THREE.CircleGeometry(0.85, 16).rotateY(Math.PI).rotateX(0.7).translate(x, y + 4.25, front + 3.1), paint);
    b.add(new THREE.CylinderGeometry(0.88, 0.5, 0.18, 16).rotateX(-Math.PI / 2 + 0.7).translate(x, y + 4.2, front + 3.25), steel);
  }
}

/**
 * Floodlight towers: a tapering steel mast and a head of lamps in a frame,
 * turned to the middle of the ground and tipped down at it.
 *
 * A real ground puts its towers at the corners, which a phone never sees. The
 * far pair stands in behind the end stand instead, close enough in that a
 * phone catches the edge of each head at the sides of its frame and a
 * desktop sees them whole; a matching pair stands behind the near end, out
 * of shot, so the ground is lit from both.
 */
const TOWERS = [[-19, 58], [19, 58], [-19, -38], [19, -38]] as const;
const MAST = 14;
function floodlights(b: Batch, lights: StadiumLights) {
  const { steel, frame: housing, lamp } = STADIUM;
  const centre = new THREE.Vector3(0, 0, CENTRE_Z);
  for (const [x, z] of TOWERS) {
    const at = new THREE.Vector3(x, 0, z);
    const yaw = Math.atan2(at.x - centre.x, at.z - centre.z);
    const frame = new THREE.Matrix4().compose(at, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, 1));
    b.add(new THREE.CylinderGeometry(0.3, 0.6, MAST, 8).translate(0, MAST / 2, 0), steel, frame);
    const head = new THREE.Matrix4().multiplyMatrices(frame, new THREE.Matrix4().compose(
      new THREE.Vector3(0, MAST + 1.6, -0.8), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.45), new THREE.Vector3(1, 1, 1)));
    b.box(6.6, 4, 0.5, housing, 0, 0, 0, head);
    for (let row = 0; row < 4; row++) for (let col = 0; col < 6; col++) {
      b.box(0.82, 0.68, 0.12, lamp, -2.6 + col * 1.04, -1.38 + row * 0.92, -0.3, head);
    }
    b.box(1.1, 1.1, 1.1, housing, 0, MAST, 0, frame);
    lights.towers.push(new THREE.Vector3(0, 0, -0.9).applyMatrix4(head));
  }
}
