import * as THREE from 'three';
import { type AfterBall, BODY_LAYER, Batter, type BatterKit, CELEBRATION_MS, CHARGE_MEETS_AT, type Celebration, celebrationLength, type CoverVersion, type Hurt } from '../entities/Batter';
import { ACTION_MS, Bowler, DEATH_ACTION, EXPRESS_ACTION, PACE_ACTION, PACE_ACTION_V2, SPIN_ACTION_V2 } from '../entities/Bowler';
import { Fielder, bodyOf, mixBodies, onField, readyPose, showBody, type Body } from '../entities/Fielder';
import { KEEPER_CHEER, KEEPER_SCALE, KEEPER_UP, STUMPING, stumpingAt } from '../game/stumping';
import { FIGURE_ASSETS } from '../entities/Cricketer';
import { BLAST_FIELD, Field, REPLAY_DEEP, TEST_FIELD, mark, type Mark } from './field';
import { nameOf, type Man } from '../game/super10-field';
import type { Signal } from '../entities/Fielder';
import { GAME } from '../config/gameplay';
import { ballPosition, drawnAt, flightProgress } from '../game/DeliveryTrajectory';
import { KIT, keepingPose, type Kit } from '../entities/Cricketer';
import { WHITES } from '../config/survive';
import { BOARDS, boardsAlong, flightOf, playedOnAt, sectorOf } from './flight';
import { OVERCAST, SKY, Sky, type SkyTime } from './sky';
import { floodAt, groundLevel, type FloodCue, type FloodKind } from './floodlights';
import { ARENA_NIGHT, FILL_POSITION, LIGHTING, RICH, RICH_NIGHT_HAZE, dayArcAt, glows, moon, nightReflections } from './night';
import { WEAR_STAGES, contactShadowTexture, grassTexture, pitchTexture, type Turf } from './turf';
import { BOARD_PANELS, perimeterBoards } from './boards';
import { box, colors, cylinder, forgetMaterials, mat, soft } from './build';
import { buildGround, groundFrom, nightOnly, ownFloodlights, turfOf, type GroundName } from './grounds';
import { Arena, LedStumps, MILESTONE_WORDS, Showboards, screenFrom, type ArenaCue, type ArenaMood, type Scoreboard } from './arena';
import { STUMP_XS, buildWicket } from './wicket';
import { bailPose, fallOf, rollOf, stumpPose, type WicketHit } from './stumpsDown';
import { batFor, bakedNow, stumpsHit, dropPose, fallFor, fallPose, helmetComesOff, helmetFor, helmetPose, loadBaked, type BatKey, type FallChoice, type HelmetKey, type Pose, type Track } from './physicsTracks';
import type { CrowdCelebration, CrowdMoment } from './CrowdCelebration';
import { PerformanceReadout } from './performance';
import { grassBlades } from './grassBlades';
import { grassDetail } from './grassDetail';
import { Fireworks } from './fireworks';
import type { Delivery, ShotOutcome, ShotType } from '../game/types';
import type { Cutout } from '../ui/Milestone';
import { OUTFITS, type BatSkin, type Outfit } from '../game/dressing';
import { SUPER10_GLOVES, type GloveDesign } from '../entities/gloves';
import type { KitPrint } from '../entities/kitPrint';
import { SUPER10_KITS, super10Number, type Super10Kit } from '../game/super10-kits';
import type { CameraPose } from '../game/ShotReel';
import { SPILL_FALL, spillTo } from '../game/catch-cam';
import { introCamera, introSweep, type Film } from '../game/IntroReel';
import { arrivalCamera, type ArrivalAngle } from '../game/arrival';
import type { WalkStyle } from '../entities/Batter';
import { diwaliOn } from '../game/diwali';
import { BROADCAST, CLOSE_CAM, PRO_CAM, broadcastViewFor, closeViewFor, homeViewFor, proViewFor } from './homeView';
import { BALL_LOOK, CLASSIC_FOLLOW, CLOSE_FOLLOW, easeBy, followed, lookPhase, lookToward, partialLook, readBallLook, type LookPhase } from './ballLook';
/** How much further off the broadcast camera stands from the batter than the classic one: the haze moves back by it. */
const BROADCAST_HAZE = Math.hypot(BROADCAST.eye[1] - 1, BROADCAST.eye[2] - 1) - Math.hypot(2.9 - 1, 5.15 + 1);
import { facesBatter, type CameraId } from '../game/camera';
import { batSheet } from '../entities/batSkins';
import { Puff, type Burst } from './puff';
import { ContactShadows } from './polish';
import { pushAt, type Contact } from '../game/contact';

/** How long the arena's fireworks go up for, for a six and for a milestone. */
const ARENA_FIREWORKS = { six: 3000, milestone: 4500 } as const;
/** How much a kit glows in its own colour under the floodlights: see `kitsUnderLights`. */
const KIT_GLOW = 0.32;
/** Where a beaten ball runs out of steam: just short of the stumps. */
const BEATEN_STOP = (GAME.releaseZ - 0.3) / (GAME.releaseZ - GAME.contactZ);
/**
 * The world going quiet around a hundred.
 *
 * Everything but the batter drains towards grey for the second and a half he
 * holds the bat up, so the one thing left in colour is him. It is done inside
 * each material's own shader rather than as a pass over the finished frame: a
 * pass would grey him too, or need a second render to keep him out, and this
 * is one blend at the end of a shader that already runs. At nought it changes
 * nothing, which is every frame but these.
 */
const MUTE = /* glsl */`
  gl_FragColor.rgb = mix(gl_FragColor.rgb,
    vec3(dot(gl_FragColor.rgb, vec3(.2126, .7152, .0722))) * .80 + .04, uMute * .9);
`;
function mutable(material: THREE.Material, amount: { value: number }) {
  if (material.userData.mutable) return;
  material.userData.mutable = true;
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.uniforms.uMute = amount;
    // At the very end of main, after tone mapping and the colour space: the
    // grey is taken of the colour as it will be seen.
    shader.fragmentShader = `uniform float uMute;\n${shader.fragmentShader.replace(/\}\s*$/, `${MUTE}}`)}`;
  };
  const key = material.customProgramCacheKey.bind(material);
  material.customProgramCacheKey = () => `${key()}|mute`;
  material.needsUpdate = true;
}
/**
 * How often a moment's outline is drawn again, not every frame: it boils by
 * its own clock nine times a second, and each drawing reads the picture back
 * off the GPU. It is worked at CSS pixels: at half of them, it came out in
 * steps on an iPhone, whose screen has three pixels to each.
 */
/** How long after the blow that fells him the bat leaves his hands, in a fall that lets it go (`GameScene.fall`): on the jolt, as both hands go to where it hurts. */
const BAT_LET_GO_MS = 110;
const OUTLINE_MS = 1000 / 30;
/** How long the flash of grey round a special stroke lasts, from the hit. */
export const POWER_MS = 1100;
/** How far gone the colour is, a given time into a special stroke: in fast, out slower. */
function powerAt(age: number) {
  if (age < 0 || age >= POWER_MS) return 0;
  return Math.min(THREE.MathUtils.smoothstep(age, 0, 110), 1 - THREE.MathUtils.smoothstep(age, POWER_MS - 380, POWER_MS));
}
/**
 * The swoosh behind the bat on a pulled bouncer: how much of the swing it
 * covers, as a stretch of the bat's own recent past, and how long it is up
 * from the hit. It covers the downswing into the ball and follows the bat on
 * through the finish, thinning out behind as it goes.
 */
/** How long the Marathon's cloud takes to come over. */
const COVER_MS = 3200;
const SWISH_SPAN_MS = 220;
/** How wide the swoosh is at the bat, in metres; it tapers to nothing behind. */
const SWISH_WIDTH = .3;
const SWISH_MS = 560;
const SWISH_SAMPLES = 32;
/**
 * The band is drawn through a curve laid over the bat's samples, this many
 * points to a frame's worth of travel: the toe goes the best part of half a
 * metre in a frame at the bottom of a pull, and drawn straight from sample to
 * sample the band came out as a run of kinks.
 */
const SWISH_SMOOTH = 4;
/** Points round the half-circle that rounds off the end at the bat. */
const SWISH_CAP = 8;
/** How strong the band is at its two edges against its middle: a feathered edge rather than a cut one. */
const SWISH_EDGE = .55;
/** Rows of points the band can need: the cap, and the smoothed path behind it. */
const SWISH_ROWS = SWISH_CAP + 1 + (SWISH_SAMPLES - 1) * SWISH_SMOOTH + 1;
/**
 * The bowled ball's streak: this many ghosts of it, each this many
 * milliseconds behind the last, so it always covers the last seventy of its
 * flight. The Blast's average ball, 829 ms to the bat, gets about the trail it
 * had; the sling bowler's, under 500, a streak half as long again, its ghosts
 * still overlapping into one line. At sixty frames a second a fast ball
 * jumps most of a metre between frames, and the streak is what joins them up.
 * In the ball's own colour, as motion blur is: the pale trail the struck ball
 * has was lost against the strip.
 */
export const STREAK = { ghosts: 14, stepMs: 5, opacity: 0.45 } as const;
const streakSize = (i: number) => 0.115 * (1 - i / 20);

/**
 * The colours the struck ball's tail is drawn in, head to tail. Fire for a
 * special stroke; red for a pulled bouncer, bright at the ball and going to
 * crimson, so it reads apart from the fire's yellow.
 */
const TAILS = {
  fire: [0xffd23f, 0xff7a1f, 0xd7261b],
  pull: [0xff6a55, 0xf01b2c, 0x9c0018],
} as const;
/** How far gone the colour is, a given time into his celebration. */
function muteAt(age: number, lasts = CELEBRATION_MS) {
  if (age < 0 || age >= lasts) return 0;
  const into = THREE.MathUtils.smoothstep(age, 0, 180);
  const out = 1 - THREE.MathUtils.smoothstep(age, lasts - 320, lasts);
  return Math.min(into, out);
}

/** A ground's stands, built once into a group of their own: see `GameScene.stands`. */
interface Stands {
  group: THREE.Group;
  crowd?: CrowdCelebration;
  lamps: THREE.MeshStandardMaterial | null;
  /** Windows, soffits and screens lit only at night. */
  warm: THREE.MeshStandardMaterial[];
  /** What hangs in the scene rather than the mirrored stage, a screen's words, shown only while these stands are up. */
  unmirrored?: THREE.Object3D[];
  /** The brand's screen and LED boards, on a ground that has them (`Showboards`): the arena's, and the canopy's screen with the boards along the rope. */
  show?: Showboards;
  /** The glows on its lamps, which the knockout's floodlights flash and dip with (`floodlights`). */
  glows?: THREE.PointsMaterial[];
}

// The ball and its trail are the only things left that want a bare sphere;
// every figure on the field is a Cricketer, which carries its own primitives.
const SHAPES = { ball: new THREE.SphereGeometry(1, 24, 16) };

/** Super10's men as the field's marks. */
function marksOf(men: readonly Man[]): Mark[] {
  return men.map((man, i) => {
    const name = nameOf(man.angle, man.deep);
    return { name: name[0].toUpperCase() + name.slice(1), spot: mark(man.angle, man.distance), style: i % 2 ? 'hips' : 'loose', deep: man.deep };
  });
}


/**
 * The ball, by format: the Blast's bright red, which Super10 plays with too
 * (a white ball was tried and lost against the pitch: players know a red
 * one), and the Test match's darker Dukes. Each keeps the faint glow of its
 * own colour, which is what holds a ball against the stands in the second it
 * is in the air.
 */
const BALL = {
  blast: { color: 0xe84829, glow: 0x972708, seam: 0xffefd6 },
  test: { color: 0xa81c1c, glow: 0x5c0b07, seam: 0xffefd6 },
  /**
   * How much grass the Test strip keeps, of `pitchTexture`'s nought to one. A
   * little greener, not a green top: at one the whole strip reads as grass.
   */
  testGrass: 0.5,
} as const;

/** Dust kicked up where the ball pitches, in the strip's own colour, and the chips off a middled bat. */
const DUST: Burst = { count: 9, colour: '#ead9b4', speed: 1.5, lift: 1.1, life: 420, size: .11, gravity: 2.2 };
const CHIPS: Omit<Burst, 'count' | 'toward'> = { colour: '#fff3cf', speed: 3.4, lift: .9, life: 380, size: .085, gravity: 5 };
export class GameScene {
  readonly renderer: THREE.WebGLRenderer;
  /** Frame rate and draw calls on screen, for judging the graphics on a phone: `?perf=1`. */
  private performanceReadout?: PerformanceReadout;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(53, 1, 0.1, 180);
  private world = new THREE.Group();
  /** Fireworks in the sky behind the far stand: see `fireworks`. */
  private bursts = new Fireworks(this.world);
  private batter = Object.assign(new Batter(), { alive: true, springy: true });
  private bowler = new Bowler();
  /**
   * What the bowler stands in: nothing, while he bowls — his action places
   * him itself — and the man on the turf once he has a ball to field, when he
   * is driven by the same rig as the fielders.
   */
  private bowlerHolder = new THREE.Group();
  /** The fielding side: six men who wait, walk in, and go for the ball. See `Field`. */
  private field = new Field({ connected: new URLSearchParams(location.search).get('polish') !== '0' });
  /** The game's clock as of the last frame drawn, for the calls that are not handed it. */
  private clock = 0;
  /** Whether this delivery has been let go yet, so the split step is timed once. */
  private released = false;
  /** A ball along the ground that a fielder is going to pick up, so it stays in sight where it stops. */
  private gathered = false;
  private ball: THREE.Mesh;
  /** The strip's material, and the two surfaces it is laid with: see `testLook`. */
  private pitch!: THREE.MeshStandardMaterial;
  private dryPitch!: THREE.Texture;
  /** Each turf's outfield and dry strip, painted the first time a ground laid with it is put up (`turfOf`). */
  private turfs = new Map<Turf, THREE.Texture>();
  private outfield!: THREE.MeshStandardMaterial;
  private blades!: THREE.MeshStandardMaterial;
  private greenPitch: THREE.Texture | null = null;
  /** The Test strip worn to the current stage, painted when the stage comes; null while it is fresh. */
  private wornPitch: THREE.Texture | null = null;
  private wearStage = 0;
  private anisotropy = 1;
  private shadow: THREE.Mesh;
  private bounceRing: THREE.Mesh;
  /** Dust where the ball pitches and chips off a middled bat (`contact.ts`). */
  private dust = new Puff(); private chips = new Puff(); private dusted = false;
  /** The picture's finish (`polish.ts`): the dark under his boots and the corners let fall away. Off on `?polish=0`. */
  private readonly polished = new URLSearchParams(location.search).get('polish') !== '0';
  private contact = new ContactShadows();
  private readonly vignette = document.createElement('div');
  /** How far the camera pushes in on the ball just struck, in degrees, and the game's own field of view to come back to. */
  private pushBy = 0; private homeFov = 50; private pushed = false;
  private catchRing: THREE.Mesh;
  private chargeRing: THREE.Mesh;
  private bails: THREE.Mesh[] = [];
  /**
   * Both wickets, plain and LED, built once: the LED pair stands for a
   * Super10 innings (`brand`) and on the arena, the plain pair everywhere
   * else. `bails` and `stumps` are the batter's of whichever is up.
   */
  private wickets = {
    plain: { meshes: [] as THREE.Mesh[], bails: [] as THREE.Mesh[], stumps: [] as THREE.Mesh[], timber: [] as THREE.Mesh[], loose: [] as THREE.Group[] },
    led: { meshes: [] as THREE.Mesh[], bails: [] as THREE.Mesh[], stumps: [] as THREE.Mesh[], timber: [] as THREE.Mesh[], loose: [] as THREE.Group[] },
  };
  /** How the batter's wicket is going, once the ball has hit it (`stumpsDown.ts`); and the ball that will, from `hit`. */
  private fallen: WicketHit | null = null;
  /**
   * Baked physics on (`?physics=1`): the wicket goes, and a helmet comes off,
   * as Rapier worked them out (`physicsTracks.ts`), played back on the same
   * clock as everything else. Only the picture: which way the wicket goes is
   * still `fallOf`'s.
   */
  private physics = false;
  /** The recording the wicket is going by, when the baked physics are on and one was made for its fall. */
  private fallTrack: FallChoice | null = null;
  /** The helmet knocked off: its pieces, the recording, when, and where his head was. */
  private shed: { helmet: THREE.Group; track: Track<HelmetKey>; at: number; start: Pose; yaw: number } | null = null;
  usePhysics(on: boolean) { this.physics = on; if (on) void loadBaked(); }
  get physicsOn() { return this.physics && !!bakedNow(); }
  private wicketBall = { kph: 0, yorker: false, spun: false };
  private led!: LedStumps;
  /** A Super10 innings: its stumps are the LED stumps, and the screen and the boards play its moments. */
  private branded = false;
  /** His own stumps, the ones between the camera and him: drawn back over a moment's back layer with him. */
  private stumps: THREE.Mesh[] = [];
  /**
   * The layers a Test innings' moment puts between the picture and the HUD:
   * the doodle's back layer, then him cut back out over it with his outline.
   * See `cutout`.
   */
  private readonly underlay = document.createElement('div');
  private readonly cutCanvas = document.createElement('canvas');
  private cut: {
    spec: Cutout; until: number; him: Set<THREE.Object3D>; stumps: Set<THREE.Object3D>; sil: HTMLCanvasElement;
    /** The outline's rings as last drawn (`OUTLINE_MS`), each a canvas and where it goes on the cut-out's, in its pixels. */
    rings: { canvas: HTMLCanvasElement; x: number; y: number; w: number; h: number }[];
    /** Which of the outline's beats they were drawn on. */
    beat: number;
  } | null = null;
  private trail: THREE.Mesh[] = [];
  /**
   * The bowled ball's streak (`STREAK`): ghosts of it set apart in time, not in
   * share of the flight, so the faster the ball the longer the streak.
   */
  private streak: THREE.Mesh[] = [];
  /** The ball's seam, recoloured with the ball (`testLook`). */
  private seam!: THREE.Mesh;
  /**
   * The fire behind a ball struck with a special stroke: yellow at the ball,
   * red at the tail, glowing rather than lit, and flickering. Drawn instead of
   * the ordinary trail on those balls, and on a pulled bouncer, recoloured
   * red (see `TAILS`); on no others.
   */
  private fire: THREE.Mesh[] = [];
  /** The batter's follow-through (`followThrough.ts`), off on `?follow=0`; and how far it has him from the stroke's own pose, for the checks. */
  set followThrough(strength: number) { this.batter.springy = strength > 0; this.batter.springiness = strength; }
  get followShown() { return this.batter.followShown; }
  /** Off with `?contact=0`: the dust at the pitch goes with the rest of the contact pack. */
  contactFx = true;
  /**
   * The bat has met the ball (`contact.ts`): the camera pushes in on it and
   * chips come off the blade the way it went. Called on the frame of contact.
   */
  struck(contact: Contact, now: number) {
    if (this.reducedMotion) return;
    this.pushBy = contact.push;
    if (!contact.chips) return;
    const toward = this.hitEnd.clone().sub(this.hitOrigin).setY(0);
    if (toward.lengthSq() > 0) toward.normalize();
    this.chips.throw(this.hitOrigin, now, { ...CHIPS, count: contact.chips, toward });
  }
  /** What the contact pack is showing, for the checks: the pieces up and how far in the camera is, in degrees. */
  get contactShown() { return { dust: this.dust.shown, chips: this.chips.shown, push: +(this.homeFov - this.camera.fov).toFixed(2) }; }
  /** Which tail the struck ball has: fire, the pull's, or the ordinary trail. */
  private blaze: keyof typeof TAILS | null = null;
  /**
   * The swoosh behind the bat on a pulled bouncer: a band laid along the path
   * the toe of the bat has taken over the last stretch of the swing, turned to
   * face the camera. Not a ribbon strung down the blade: a pull swings the bat
   * flat at chest height, and the sheet that sweeps out is seen edge-on from
   * behind him — a hairline. Where the bat has been is kept every frame,
   * because by the time the ball is hit the downswing that hit it is history.
   */
  private swish!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private batPath: { at: number; toe: THREE.Vector3 }[] = [];
  private swishedAt = -Infinity;
  /** The swoosh's colours, at the bat and behind it: the pull's pen (see `PULL_PENS`). */
  private swishHead = new THREE.Color(0x2f8bff);
  private swishTail = new THREE.Color(0xffffff);
  private resizeObserver: ResizeObserver;
  private hitStart = 0;
  private hitOrigin = new THREE.Vector3();
  private incomingPosition = new THREE.Vector3();
  private contactDelay = 0;
  private hitEnd = new THREE.Vector3();
  private hitOutcome: ShotOutcome | null = null;
  private bailsBrokeAt = 0;
  /** The moment the ball breaks the wicket, for the stumps' rattle. Once a ball. */
  onStumps: (() => void) | null = null;
  private flightMs: number = GAME.hitAnimationMs;
  private hitHeight = 0;
  /** Where in a skied ball's flight it is spilled, or 0 when it is not. */
  private dropAt = 0;
  /** Where a ball put down on the rope runs on to, over it: see `struckAt`. */
  private spillEnd: THREE.Vector3 | null = null;
  private bounceAt = 0;
  /**
   * Where in the flight the ball arrives at whoever is under it. One for
   * everything nobody catches; short of it when there is a fielder, because a
   * sine arc that only comes down on the final frame had him closing his hands
   * on a ball still nine metres above his head.
   */
  private takeAt = 1;
  /** The ball off the inside edge into his stumps: drawn on its own path (`playedOnAt`). */
  private choppedOn = false;
  /**
   * When the run-up started. The bowler's whole action runs off this one clock,
   * so nothing about how fast the ball is bowled can reach it.
   */
  private actionStartedAt = Infinity;
  private bowling = false;
  private runupProgress = 0;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private sky = new Sky();
  /** Which ground's stands are up: see `grounds.ts` and `stands`. */
  private current: GroundName = groundFrom(location.search);
  get ground() { return this.current; }
  /**
   * Every ground's stands built so far, each in a group of its own: the one
   * in use is shown and the rest kept, hidden, for when the lights change
   * back (the Blast at night is the pavilion's, by day the stadium's).
   */
  private built = new Map<GroundName, Stands>();
  /** Day or night: see `time`. */
  private now: SkyTime = 'day';
  private hemisphere = new THREE.HemisphereLight(LIGHTING.day.hemisphere.sky, LIGHTING.day.hemisphere.ground, LIGHTING.day.hemisphere.intensity);
  private sun = new THREE.DirectionalLight(LIGHTING.day.key.colour, LIGHTING.day.key.intensity);
  private fill = new THREE.DirectionalLight(LIGHTING.night.fill.colour, 0);
  /** What lights up after dark: the boards' material, the stadium's lamps, the moon and the glows. */
  private boardsMaterial: THREE.MeshStandardMaterial | null = null;
  private lamps: THREE.MeshStandardMaterial | null = null;
  private night: THREE.Object3D[] = [];
  /** The lights the ground reflects after dark: see `nightReflections`. */
  private reflections = nightReflections(this.ground !== 'arena');
  /** The arena's lights, stumps and torches: see `arena.ts`. */
  private arena: Arena | null = null;
  /** The screen and the boards of the stands in use, which every moment is cued through, or null on a ground with none. */
  private show: Showboards | null = null;
  private environment: THREE.WebGLRenderTarget;
  /** Painted once at start-up; the scene's traversal finds materials, not their maps. */
  private textures: THREE.Texture[] = [];
  /** How grey everything but the batter is: see `MUTE`. */
  private mute = { value: 0 };
  private celebratedAt = -Infinity;
  /** The stands on their feet for a boundary or a milestone; the stadium's only, the bowl has none. */
  private crowd?: CrowdCelebration;
  /** How long the celebration under way greys the ground for. */
  private celebratedFor = CELEBRATION_MS;
  private poweredAt = -Infinity;
  constructor(private container: HTMLElement) {
    // Alpha, so a pass of him alone can be lifted off a clear background: see `cutout`.
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    const mobile = window.matchMedia('(pointer: coarse)').matches;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // Neutral rather than ACES: it rolls off the sunlit whites without shifting
    // the kit colours, which are the club's and are not the renderer's to change.
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.setClearColor(SKY.horizon);
    container.prepend(this.renderer.domElement);
    this.underlay.className = 'stage-underlay'; this.cutCanvas.className = 'stage-cut';
    this.cutCanvas.style.display = 'none'; this.cutCanvas.setAttribute('aria-hidden', 'true');
    this.renderer.domElement.after(this.underlay, this.cutCanvas);
    if (this.polished) {
      this.vignette.className = 'stage-vignette'; this.vignette.setAttribute('aria-hidden', 'true');
      this.cutCanvas.after(this.vignette);
    }
    this.renderer.domElement.setAttribute('aria-label', '3D cricket ground viewed from behind the batter');
    // The haze is the sky's own horizon, so the far stands sink into it rather
    // than into a grey that belongs to nothing.
    this.scene.fog = new THREE.Fog(SKY.horizon, 48, 125);
    this.scene.add(this.sky.mesh);
    this.environment = this.sky.environment(this.renderer);
    this.scene.environment = this.environment.texture;
    this.scene.environmentIntensity = 0.75;
    // Mirror the stage so the batter's leg side (negative X) reads left on screen.
    this.world.scale.x = -1; this.scene.add(this.world); this.batter.mirrorStickers(true);
    this.camera.fov = 50;
    this.camera.position.set(0, 2.9, -5.15); this.camera.lookAt(0, 1.05, 9);
    // The sky now lights the scene through the environment map; this is what is
    // left of the old fill, warm from above so the shade does not go cold.
    this.scene.add(this.hemisphere);
    // The sun by day, the floodlights behind the batter's end by night: the one that casts.
    const sun = this.sun; sun.position.set(-15, 30, -8); sun.castShadow = true;
    // Under Pro Cam his body is out of the picture but still casts (`Batter.firstPerson`).
    sun.shadow.camera.layers.enable(BODY_LAYER);
    sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048); sun.shadow.camera.left = -28; sun.shadow.camera.right = 28;
    sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -20;
    // Under the richer light the shadow map is spent on the square and the ring, not the whole ground: nearly
    // twice as sharp under the batter and the bowler. The men further out have the soft patch under them (`under`).
    if (this.polished) { sun.shadow.camera.left = -16; sun.shadow.camera.right = 16; sun.shadow.camera.top = 30; sun.shadow.camera.bottom = -10; } sun.shadow.normalBias = 0.025;
    this.scene.add(sun);
    // The far towers' light, catching the batter's edges after dark; nothing by day.
    // Always in the scene, so switching to night recompiles no shader.
    this.fill.position.set(...FILL_POSITION); this.scene.add(this.fill);
    this.createGround();
    this.led = new LedStumps(this.anisotropy); this.textures.push(this.led.wrap);
    for (const kind of ['plain', 'led'] as const) { this.wicket(0, kind); this.wicket(18.7, kind); }
    this.raiseStumps();
    // The stage starts mirrored for a right-hander: the LED stumps' wrap is turned over with it.
    this.led.mirror(true);
    this.bowlerHolder.add(this.bowler.root);
    this.world.add(this.batter.root, this.bowlerHolder, ...this.field.fielders.map(f => f.root), this.keeper.root);
    this.keeper.root.visible = false;
    this.ball = new THREE.Mesh(SHAPES.ball, soft(BALL.blast.color, 0.34));
    this.ball.scale.setScalar(0.115); this.ball.castShadow = true; this.world.add(this.ball);
    (this.ball.material as THREE.MeshStandardMaterial).emissive.setHex(BALL.blast.glow);
    (this.ball.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.2;
    this.seam = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.07, 10, 32), soft(BALL.blast.seam));
    this.ball.add(this.seam);
    this.shadow = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshBasicMaterial({ color: 0x243828, transparent: true, opacity: 0.35, depthWrite: false }));
    this.shadow.rotation.x = -Math.PI / 2; this.world.add(this.shadow);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffe4a6, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false });
    this.bounceRing = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.19, 24), ringMat);
    this.bounceRing.rotation.x = -Math.PI / 2; this.world.add(this.bounceRing);
    this.world.add(this.dust.points, this.chips.points);
    if (this.polished) this.world.add(this.contact.mesh);
    this.catchRing = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.66, 32), ringMat.clone());
    this.catchRing.rotation.x = -Math.PI / 2; this.catchRing.visible = false; this.world.add(this.catchRing);
    // The shockwave under a charged hit.
    this.chargeRing = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.62, 48), new THREE.MeshBasicMaterial({ color: 0xffdb96, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    this.chargeRing.rotation.x = -Math.PI / 2; this.chargeRing.visible = false; this.world.add(this.chargeRing);
    for (let i = 0; i < 9; i++) {
      const dot = new THREE.Mesh(this.ball.geometry, new THREE.MeshBasicMaterial({ color: 0xfff5cd, transparent: true, opacity: (1 - i / 9) * 0.32, depthWrite: false }));
      dot.scale.setScalar(0.115 * (1 - i / 12)); this.world.add(dot); this.trail.push(dot);
    }
    for (let i = 0; i < STREAK.ghosts; i++) {
      const dot = new THREE.Mesh(this.ball.geometry, new THREE.MeshBasicMaterial({ color: BALL.blast.color, transparent: true, opacity: (1 - i / STREAK.ghosts) * STREAK.opacity, depthWrite: false }));
      dot.scale.setScalar(streakSize(i)); dot.visible = false; this.world.add(dot); this.streak.push(dot);
    }
    // Solid colours rather than light added on: added light over a pale sky
    // comes out white, and this is meant to read as yellow going to red.
    const hot = new THREE.Color(0xffd23f), mid = new THREE.Color(0xff7a1f), cold = new THREE.Color(0xd7261b);
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const dot = new THREE.Mesh(this.ball.geometry, new THREE.MeshBasicMaterial({
        color: t < .5 ? hot.clone().lerp(mid, t * 2) : mid.clone().lerp(cold, (t - .5) * 2),
        transparent: true, opacity: 0.9 - t * 0.75, depthWrite: false,
      }));
      dot.visible = false; this.world.add(dot); this.fire.push(dot);
    }
    // Everything built so far, bar him, can be greyed for his hundred. Done
    // once, here, so the shaders are compiled with it before the first frame.
    const his = this.his;
    this.batter.root.traverse(object => { if (object instanceof THREE.Mesh) [object.material].flat().forEach(m => his.add(m)); });
    // And the ball he hit, and its trail: a special stroke greys the ground
    // while the ball is still in the air, and the eye wants to follow it.
    for (const mesh of [this.ball, ...this.trail, ...this.streak, ...this.fire]) [mesh.material].flat().forEach(m => his.add(m));
    this.greyable(this.scene);
    this.relight(); this.finish();
    // After the greying is wired, so a hundred never greys the swoosh.
    this.swish = this.createSwish();
    this.reset();
    this.resizeObserver = new ResizeObserver(this.resize); this.resizeObserver.observe(container); this.resize();
    // The arena is lit from the first frame: there is no day there to start in.
    if (nightOnly(this.ground)) this.time('night');
    if (new URLSearchParams(location.search).get('perf') === '1') this.performanceReadout = new PerformanceReadout(container);
  }
  /**
   * The band for the swoosh: rows of three points across it — an edge, the
   * middle, the other edge — strung along the toe's path, with a half-circle
   * of rows rounding off the end at the bat. Laid out once and moved each
   * frame. Flat colour, untouched by the lights or the tone mapping, so it
   * reads as drawn on rather than lit, and fading out to both edges so it has
   * no hard one.
   */
  private createSwish() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SWISH_ROWS * 3 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SWISH_ROWS * 3 * 4), 4).setUsage(THREE.DynamicDrawUsage));
    const index: number[] = [];
    for (let row = 0; row < SWISH_ROWS - 1; row++) {
      const a = row * 3, b = a + 3;
      index.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
    geometry.setIndex(index);
    const swish = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    }));
    // Its points move every frame, so a bounding sphere worked out once is wrong.
    swish.frustumCulled = false; swish.visible = false;
    this.world.add(swish);
    return swish;
  }
  /** Where the bat is now, kept for the swoosh; then the swoosh drawn through it. */
  private traceBat(now: number) {
    const bat = this.batter.bat;
    bat.updateWorldMatrix(true, false);
    // Kept in the ground's own frame, which the swoosh is drawn in: the ground
    // is mirrored (see `world`), and a point in the scene's frame drawn inside
    // it lands on the far side of him.
    this.batPath.unshift({ at: now, toe: this.world.worldToLocal(bat.localToWorld(new THREE.Vector3(0, -.8, 0))) });
    while (this.batPath.length > SWISH_SAMPLES || (this.batPath.length > 2 && now - this.batPath[this.batPath.length - 1].at > SWISH_SPAN_MS)) this.batPath.pop();
    const age = now - this.swishedAt;
    this.swish.visible = age >= 0 && age < SWISH_MS && this.batPath.length > 1;
    if (!this.swish.visible) return;
    const fade = 1 - THREE.MathUtils.smoothstep(age, SWISH_MS * .5, SWISH_MS);
    const position = this.swish.geometry.getAttribute('position') as THREE.BufferAttribute;
    const colour = this.swish.geometry.getAttribute('color') as THREE.BufferAttribute;
    const camera = this.world.worldToLocal(this.camera.getWorldPosition(new THREE.Vector3()));

    // The path, smoothed: a curve through the samples, newest first.
    const toes = this.batPath.map(({ toe }) => toe);
    const steps = (toes.length - 1) * SWISH_SMOOTH;
    const curve = toes.length > 2 ? new THREE.CatmullRomCurve3(toes, false, 'centripetal') : null;
    const path = Array.from({ length: steps + 1 }, (_, j) => curve ? curve.getPoint(j / steps) : toes[0].clone().lerp(toes[1], j / steps));

    // Across the path and across the line of sight at each point, so the band
    // shows its face whichever way the bat is going. Held over from the last
    // point where the bat is still, which has no way it is going.
    const sides: THREE.Vector3[] = [];
    const side = new THREE.Vector3(0, 1, 0);
    path.forEach((point, j) => {
      const along = path[Math.max(j - 1, 0)].clone().sub(path[Math.min(j + 1, steps)]);
      const across = along.cross(camera.clone().sub(point));
      if (across.lengthSq() > 1e-10) side.copy(across.normalize());
      sides.push(side.clone());
    });

    let row = 0;
    const c = new THREE.Color();
    const put = (centre: THREE.Vector3, across: THREE.Vector3, half: number, f: number) => {
      c.copy(this.swishHead).lerp(this.swishTail, Math.min(1, f * 1.6));
      // Solid at the bat and gone at the tail; softer at both edges than down the middle.
      const alpha = (1 - f) ** 1.5 * fade;
      for (const [k, at, strength] of [[0, half, SWISH_EDGE], [1, 0, 1], [2, -half, SWISH_EDGE]] as const) {
        position.setXYZ(row * 3 + k, centre.x + across.x * at, centre.y + across.y * at, centre.z + across.z * at);
        colour.setXYZW(row * 3 + k, c.r, c.g, c.b, alpha * strength);
      }
      row++;
    };

    // The end at the bat, rounded: a half-circle as wide as the band there,
    // its far edge on the toe itself so it never runs out ahead of the bat.
    const head = SWISH_WIDTH / 2;
    const forward = path[0].clone().sub(path[1]);
    const reach = forward.length();
    forward.normalize();
    const radius = Math.min(head, reach * steps * .5);
    const middle = path[0].clone().addScaledVector(forward, -radius);
    for (let k = 0; k <= SWISH_CAP; k++) {
      const turn = k / SWISH_CAP * Math.PI / 2;
      put(middle.clone().addScaledVector(forward, radius * Math.cos(turn)), sides[0], radius * Math.sin(turn), 0);
    }
    // Then the path behind it, from where the half-circle leaves off.
    let travelled = 0;
    path.forEach((point, j) => {
      if (j) travelled += point.distanceTo(path[j - 1]);
      if (travelled <= radius) return;
      const f = j / steps;
      put(point, sides[j], SWISH_WIDTH / 2 * (1 - f) ** .5, f);
    });
    position.needsUpdate = true; colour.needsUpdate = true;
    this.swish.geometry.setDrawRange(0, Math.max(0, row - 1) * 12);
  }
  /** The struck ball's tail, in the colours of `TAILS[kind]`. */
  private tail(kind: keyof typeof TAILS) {
    this.blaze = kind;
    const [hot, mid, cold] = TAILS[kind].map(hex => new THREE.Color(hex));
    this.fire.forEach((dot, i) => {
      const t = i / (this.fire.length - 1);
      (dot.material as THREE.MeshBasicMaterial).color.copy(t < .5 ? hot.clone().lerp(mid, t * 2) : mid.clone().lerp(cold, (t - .5) * 2));
    });
  }
  private createGround() {
    const anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const grass = grassTexture(70, 10, GAME.boundaryRadius, anisotropy, 'classic', this.polished);
    // Relief only, the colour left to the turf: a blade's light and shade,
    // tiled, and fading into the flat as the mipmaps take over.
    const blades = grassDetail(140, anisotropy);
    this.outfield = new THREE.MeshStandardMaterial({ map: grass, normalMap: blades, normalScale: new THREE.Vector2(0.65, 0.65), roughness: 0.95 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 96), this.outfield); ground.rotation.x = -Math.PI / 2;
    // The outfield lay 47mm under the strip's top, so from a replay's low camera the strip was a slab set down
    // on the grass, with a dark side and the batter's shadow broken over its edge. Laid just under the top,
    // it is one surface. Everything else stands by the strip's top, as it did.
    ground.position.set(0, this.polished ? 0.008 : -0.035, 10); ground.receiveShadow = true; this.world.add(ground);
    // The strip, its wear painted on rather than built from boxes.
    const surface = pitchTexture(2.8, 32, 4.3, anisotropy, { batting: 0, bowling: 18.7 }, 0, 0, this.polished);
    this.pitch = new THREE.MeshStandardMaterial({ map: surface, roughness: 0.9 });
    this.dryPitch = surface; this.anisotropy = anisotropy;
    this.turfs.set('classic', grass);
    // Polished, the strip is its top alone, see-through at its edges (`feathered`), so the grass grows in
    // over them: drawn first of everything see-through, under the shadows and the marks laid on it.
    let strip: THREE.Mesh;
    if (this.polished) {
      this.pitch.transparent = true; this.pitch.depthWrite = false;
      strip = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 32), this.pitch);
      strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.0125, 4.3); strip.renderOrder = -2;
    } else { strip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.025, 32), this.pitch); strip.position.set(0, 0, 4.3); } strip.receiveShadow = true; this.world.add(strip);
    this.textures.push(grass, blades, surface);
    // And standing blades either side of the strip near the bat, one draw.
    const standing = grassBlades(grass);
    this.blades = standing.material as THREE.MeshStandardMaterial;
    if (this.polished) standing.position.y = 0.043;
    this.world.add(standing);
    // Popping creases, 1.2m in front of each wicket, with return creases running
    // back past the stumps.
    [GAME.creaseZ, 18.7 - GAME.creaseZ].forEach(z => {
      const behind = z < 2 ? -0.75 : 0.75;
      // Painted on the strip, not laid on it: they stood 19mm proud of it, which a replay's low camera showed as raised bars.
      const [thick, at] = this.polished ? [0.002, 0.0137] : [0.015, 0.024];
      box(this.world, 3.1, thick, 0.045, colors.white, 0, at, z);
      [-1.1, 1.1].forEach(x => box(this.world, 0.045, thick, 1.5, colors.white, x, at, z + behind));
    });
    const boundary = new THREE.Mesh(new THREE.TorusGeometry(GAME.boundaryRadius, 0.055, 5, 128), mat(colors.white));
    boundary.rotation.x = Math.PI / 2; boundary.position.set(0, 0.06, 10); this.world.add(boundary);
    this.createStadium(anisotropy);
    // A soft patch under everyone but the batter, who is close enough to the
    // camera that the sun's own shadow does the job.
    const contact = contactShadowTexture(); this.textures.push(contact);
    const patch = new THREE.MeshBasicMaterial({ map: contact, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const plane = new THREE.PlaneGeometry(1.15, 1.15);
    const under = () => { const mesh = new THREE.Mesh(plane, patch); mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.016; return mesh; };
    this.bowler.figure.root.add(under());
    // A fielder's goes on the man standing on the turf, not on the figure that
    // tips over in a dive, and follows his hips wherever they go.
    for (const fielder of [...this.field.fielders, this.keeper]) { fielder.patch = under(); fielder.root.add(fielder.patch); }
    this.field.update(0);
  }
  private createStadium(anisotropy: number) {
    // The boards along the foot of the stands. Added to the scene rather than
    // the mirrored stage, or every sponsor would read backwards.
    const boards = perimeterBoards(BOARDS, 1.2, 1.5, 10, anisotropy);
    this.scene.add(boards.group); this.textures.push(boards.texture);
    boards.group.traverse(object => {
      if (object instanceof THREE.Mesh && (object.material as THREE.MeshStandardMaterial).emissiveMap) this.boardsMaterial = object.material as THREE.MeshStandardMaterial;
    });
    // The night's own: the moon. Each ground brings its own glows.
    const theMoon = moon(this.camera.position);
    this.scene.add(theMoon.sprite); this.night.push(theMoon.sprite); this.textures.push(theMoon.texture);
    this.raise(this.current);
  }
  /**
   * The stands for `name` up, in place of the ones that were: built the
   * first time they are asked for, and from then on only shown. The ground,
   * the strip and the boards along the rope are every ground's, and stay.
   */
  stands(name: GroundName) {
    if (name === this.current && this.built.has(name)) return;
    this.raise(name);
  }
  private raise(name: GroundName) {
    let stands = this.built.get(name);
    if (!stands) { stands = this.buildStands(name); this.built.set(name, stands); }
    for (const [other, built] of this.built) built.group.visible = other === name;
    // The stands going out of sight leave the boards along the rope as they found them.
    if (this.show && this.show !== stands.show) this.show.rest();
    this.current = name;
    this.crowd = stands.crowd; this.lamps = stands.lamps; this.show = stands.show ?? null;
    this.lay(turfOf(name));
    this.show?.branded(this.cued !== null);
    this.warmShow();
    if (diwaliOn()) this.show?.warmDiwali();
    this.raiseStumps();
    this.lightStands();
  }
  private buildStands(name: GroundName): Stands {
    const group = new THREE.Group(); group.name = `Stands: ${name}`;
    this.world.add(group);
    const screen = screenFrom(location.search);
    const lights = buildGround(name, group, { screen, rich: this.polished });
    const stands: Stands = { group, lamps: lights?.lamps ?? null, warm: lights?.warm ?? [] };
    if (name === 'arena') {
      this.arena = new Arena(this.scene, screen, this.anisotropy);
      if (lights?.life && lights.seats) this.arena.crowd(lights.life, lights.seats, this.scene);
      if (this.boardsMaterial) this.arena.boards(this.boardsMaterial, BOARD_PANELS);
      this.textures.push(...this.arena.textures);
      stands.show = this.arena.show;
    } else if (lights?.screen) {
      // A ground with a big screen plays the brand's moments on it and on the boards along the rope, which keep their sponsors between them.
      stands.show = new Showboards(lights.screen);
      if (this.boardsMaterial) stands.show.ring(this.boardsMaterial, BOARD_PANELS, true);
    }
    if (lights) {
      stands.crowd = lights.createCrowd?.(this.reducedMotion);
      if (stands.crowd) this.textures.push(...stands.crowd.textures);
      // A glow on every lamp the ground has, in its own group, so they go with it.
      const glow = glows(lights.roof, lights.towers, lights.spots);
      group.add(...glow.points); this.night.push(...glow.points); this.textures.push(glow.texture);
      stands.glows = glow.points.map(points => points.material as THREE.PointsMaterial);
      for (const points of glow.points) points.visible = this.now === 'night';
      // The arena's floodlights answer the game, glows and all.
      this.arena?.glows(glow.points[0].material as THREE.PointsMaterial);
      lights.unmirrored?.forEach(object => this.scene.add(object));
      if (lights.unmirrored) stands.unmirrored = lights.unmirrored;
      this.textures.push(...lights.textures ?? []);
    }
    if (!ownFloodlights(name)) for (const [x, z] of [[-29, 35], [29, 35], [-32, -13], [32, -13]]) {
      cylinder(group, 0.19, 18, 0x839697, x, 9, z);
      box(group, 4, 2, 0.3, 0x304953, x, 17.5, z);
      for (let row = 0; row < 2; row++) for (let col = 0; col < 5; col++) box(group, 0.55, 0.55, 0.1, 0xfff4d9, x - 1.5 + col * 0.75, 17.1 + row * 0.8, z - 0.21);
    }
    // Stands built after the scene was put together are greyed for a hundred as the rest of it is.
    if (this.his.size) { this.greyable(group); stands.unmirrored?.forEach(object => this.greyable(object)); }
    return stands;
  }
  /**
   * The outfield and its standing blades in `turf`'s colours, painted the
   * first time it is asked for. The strip is every ground's own.
   */
  private lay(turf: Turf) {
    let grass = this.turfs.get(turf);
    if (!grass) {
      grass = grassTexture(70, 10, GAME.boundaryRadius, this.anisotropy, turf, this.polished);
      this.turfs.set(turf, grass); this.textures.push(grass);
    }
    this.outfield.map = grass; this.blades.map = grass;
  }
  /** For the checks: which turf is down. */
  get turf(): Turf { return [...this.turfs].find(([, grass]) => grass === this.outfield.map)?.[0] ?? 'classic'; }
  /** The stands in use lit for the time it is: their crowd, their lamps and their warm windows. */
  private lightStands() {
    this.unflood();
    const night = this.now === 'night', light = this.lighting;
    this.crowd?.setNight(night);
    if (this.lamps) this.lamps.emissiveIntensity = light.lamps;
    for (const [name, built] of this.built) {
      for (const material of built.warm) material.emissiveIntensity = night ? 1 : 0;
      built.unmirrored?.forEach(object => { object.visible = name === this.current && (night || !object.userData.nightOnly); });
      built.show?.lit(light.boards);
    }
  }
  /** How far through its day a Test is, or null where the day stands still: see `dayAt`. */
  private dayProgress: number | null = null; private dayDim = 1;
  /**
   * A Test's day moved on to `progress` of the way from morning to evening
   * (`DAY_ARC`), or null to put the day back as every other innings has it.
   * Nothing by night, on the arena, or with the finish off.
   */
  dayAt(progress: number | null, dim = 1) {
    if (!this.polished || this.now !== 'day') progress = null;
    if (progress === this.dayProgress && dim === this.dayDim) return;
    this.dayDim = dim;
    const was = this.dayProgress; this.dayProgress = progress;
    if (progress === null) { if (was !== null) { const palette = this.sky.time(this.now); this.scene.fog!.color.set(palette.horizon); this.renderer.setClearColor(palette.horizon); this.relight(); } return; }
    const day = dayArcAt(progress);
    this.sun.position.set(...day.sun); this.sun.color.set(day.colour); this.sun.intensity = day.key * dim * (1 - this.sky.cover * OVERCAST.sun);
    // `dim` is the dusk and the dawn between one day and the next: the same light, turned down.
    this.hemisphere.color.set(day.sky); this.hemisphere.intensity = day.hemisphere * (.45 + .55 * dim);
    this.sky.tint(day.zenith, day.horizon); this.scene.fog!.color.set(day.horizon); this.renderer.setClearColor(day.horizon);
  }
  /** Where the Test's day has got to, for the checks. */
  get dayShown() { return this.dayProgress; }
  /** The lights as the time of day and the ground have them. */
  private relight() {
    this.unflood();
    const light = this.lighting;
    this.scene.environmentIntensity = light.environment;
    this.hemisphere.color.set(light.hemisphere.sky); this.hemisphere.groundColor.set(light.hemisphere.ground);
    this.hemisphere.intensity = light.hemisphere.intensity;
    this.sun.color.set(light.key.colour); this.sun.intensity = light.key.intensity * (1 - this.sky.cover * OVERCAST.sun); this.sun.position.set(...light.key.position);
    this.fill.color.set(light.fill.colour); this.fill.intensity = light.fill.intensity;
  }
  /**
   * Super Knockout's floodlights answering the room (`floodlights.ts`): a
   * flash at a cut, a dip into the final. Cued by the game on its clock, and
   * laid each frame over the night's own levels — the lamps, their glows and
   * the light on the ground, the last by half as much — which are taken as
   * they stand when it begins and given back when it ends. Night only: by
   * day there is no floodlight to answer.
   */
  private floodCue: FloodCue | null = null;
  private floodBase: { lamps: number; sun: number; fill: number; hemi: number; env: number; glows: [THREE.PointsMaterial, number, number][] } | null = null;
  private floodLevel = 1;
  floodlights(kind: FloodKind | null, at = 0) { this.floodCue = kind ? { kind, at } : null; }
  /** What the floodlights are doing, for the checks. */
  get floodShown() { return { kind: this.floodCue?.kind ?? null, level: +this.floodLevel.toFixed(3) }; }
  private flood(now: number) {
    const level = this.now === 'night' ? floodAt(this.floodCue, now, this.reducedMotion) : 1;
    if (level === this.floodLevel) return;
    this.floodLevel = level;
    if (level === 1) { this.restoreFlood(); return; }
    const glowing = this.built.get(this.current)?.glows ?? [];
    this.floodBase ??= { lamps: this.lamps?.emissiveIntensity ?? 0, sun: this.sun.intensity, fill: this.fill.intensity, hemi: this.hemisphere.intensity, env: this.scene.environmentIntensity,
      glows: glowing.map(material => [material, material.opacity, material.size]) };
    const base = this.floodBase, ground = groundLevel(level);
    if (this.lamps) this.lamps.emissiveIntensity = base.lamps * level;
    this.sun.intensity = base.sun * ground; this.fill.intensity = base.fill * ground; this.hemisphere.intensity = base.hemi * ground; this.scene.environmentIntensity = base.env * ground;
    for (const [material, opacity, size] of base.glows) { material.opacity = Math.min(1, opacity * level); material.size = size * Math.max(.6, level); }
  }
  private restoreFlood() {
    const base = this.floodBase;
    if (!base) return;
    if (this.lamps) this.lamps.emissiveIntensity = base.lamps;
    this.sun.intensity = base.sun; this.fill.intensity = base.fill; this.hemisphere.intensity = base.hemi; this.scene.environmentIntensity = base.env;
    for (const [material, opacity, size] of base.glows) { material.opacity = opacity; material.size = size; }
    this.floodBase = null;
  }
  /** The night's levels set afresh (the lights or the stands changed): the floodlights take them up from there. */
  private unflood() { this.restoreFlood(); this.floodLevel = 1; }
  /** The corners, by the time of day (`polish.ts`). */
  private finish() {
    if (this.polished) this.vignette.classList.toggle('is-night', this.now === 'night');
  }
  /** What the finish is showing, for the checks: the dark under each boot, and whether the corners are the night's. */
  get polishShown() {
    const alpha = this.contact.mesh.geometry.getAttribute('dark') as THREE.BufferAttribute;
    return { on: this.polished, boots: this.polished ? [alpha.getX(0), alpha.getX(4)].map(a => +a.toFixed(3)) : [0, 0], night: this.vignette.classList.contains('is-night') };
  }
  /** The batter's materials and the ball's, which a hundred never greys: see `greyable`. */
  private his = new Set<THREE.Material>();
  /** Everything under `root` but him and the ball made greyable for his hundred: the scene at first, and stands built later. */
  private greyable(root: THREE.Object3D) {
    root.traverse(object => {
      if (object instanceof THREE.Mesh) [object.material].flat().forEach(m => { if (!this.his.has(m)) mutable(m, this.mute); });
    });
  }
  private get lighting() { return this.now === 'night' && this.current === 'arena' ? ARENA_NIGHT : (this.polished ? RICH : LIGHTING)[this.now]; }
  private wicket(z: number, kind: 'plain' | 'led') {
    const { timber, bails, lights, loose } = buildWicket(this.world, GAME.stumpHeight, z, kind === 'led' ? { wrap: this.led.wrap } : undefined, z === 0);
    const set = this.wickets[kind];
    set.meshes.push(...timber, ...bails);
    if (z === 0) { set.bails.push(...bails); set.stumps.push(...timber, ...bails); set.timber.push(...timber); set.loose.push(...(loose ?? [])); }
    if (lights) this.led.wire(lights, z === 0);
  }
  /** Whether the LED stumps are up: a Super10 innings, and the arena whatever is played on it. */
  private get ledUp() { return this.branded || this.current === 'arena'; }
  /** The wickets that go with the innings and the ground up, and the bails the ball breaks theirs. */
  private raiseStumps() {
    if (!this.led) return;
    const led = this.ledUp;
    for (const mesh of this.wickets.plain.meshes) mesh.visible = !led;
    for (const mesh of this.wickets.led.meshes) mesh.visible = led;
    const up = this.wickets[led ? 'led' : 'plain'];
    this.bails = up.bails; this.stumps = up.stumps;
  }
  /**
   * A Super10 innings, or not: the LED stumps go up for it, and the screen
   * and the boards along the rope play its moments, on whatever ground has
   * them. Any other innings at the canopy keeps its plain stumps, and its
   * screen shows the score and nothing more.
   */
  brand(on: boolean) {
    if (on === this.branded) return;
    this.branded = on;
    if (!on && this.current !== 'arena') this.show?.rest();
    this.show?.branded(this.cued !== null);
    this.warmShow();
    this.raiseStumps();
  }
  /** A screen and boards that will play moments made ready for them before the first: see `Showboards.warm`. */
  private warmShow() {
    const show = this.cued;
    if (!show || this.warmed.has(show)) return;
    this.warmed.add(show);
    for (const face of show.warm()) this.renderer.initTexture(face);
  }
  private warmed = new WeakSet<Showboards>();
  /**
   * Every material in the scene compiled now, hidden ones too, under the
   * lights the innings is played in (`compile` walks every mesh, and lights
   * only the visible ones). Called once an innings is dressed and lit: before
   * it, the first ball of a visit compiled five shaders while it was in the
   * air and at the shot, and the first wicket, six and replay more, each a
   * stall Safari on an iPhone shows as a hitch. Where the browser compiles
   * off the main thread (`compileAsync`, KHR_parallel_shader_compile) it does
   * so; elsewhere it is one wait at the start of the innings, not mid-ball.
   */
  prewarm() {
    try {
      const renderer = this.renderer as THREE.WebGLRenderer & { compileAsync?: (scene: THREE.Object3D, camera: THREE.Camera) => Promise<unknown> };
      if (renderer.compileAsync) void renderer.compileAsync(this.scene, this.camera).catch(() => {});
      else renderer.compile(this.scene, this.camera);
    } catch { /* Compiled as it is first drawn, then, as it always was. */ }
  }
  /** The screen and the boards the moments go to: the stands' own, in a Super10 innings or on the arena. */
  private get cued() { return this.branded || this.current === 'arena' ? this.show : null; }
  private resize = () => {
    const { width, height } = this.container.getBoundingClientRect();
    this.renderer.setSize(width, height);
    this.camera.aspect = width / height;
    const { eye, at, fov } = this.playView;
    this.camera.fov = this.homeFov = fov;
    if (!this.cinema) this.camera.position.set(...eye);
    this.camera.lookAt(...at);
    this.camera.updateProjectionMatrix();
    // The judge stands where the classic camera does whatever the player watches through.
    const home = this.homeView;
    this.judge.aspect = width / height; this.judge.fov = home.fov;
    this.judge.position.set(...home.eye); this.judge.lookAt(...home.at);
    this.judge.updateProjectionMatrix(); this.judge.updateMatrixWorld();
  };
  /** The game's own view, kept still beside the camera: what is in the picture is judged from it (`inShot`). */
  private readonly judge = new THREE.PerspectiveCamera(53, 1, 0.1, 180);
  /** The game's own view for this screen's shape: where every film's camera hands back to. */
  /** The game's own view from behind the bat, for this picture's shape: see `homeViewFor`. */
  get homeView(): CameraPose { return homeViewFor(this.camera.aspect); }
  /**
   * The camera the player watches through (`src/game/camera.ts`): the classic
   * view, or the broadcast one from behind the bowler's arm. The films land on
   * the classic view and hand back to this one.
   */
  private view: CameraId = 'classic';
  get cameraId() { return this.view; }
  /** Pro Cam has him drawn from his own eyes this frame (`Batter.firstPerson`). */
  get firstPerson() { return this.batter.firstPersonShown; }
  /** Under Pro Cam, how far the bat's handle is from the lens and whether it is drawn: for the checks. */
  get proBat() { return this.batter.firstPersonShown ? { from: +this.batFromLens.toFixed(2), shown: this.batter.batShown } : null; }
  private batFromLens = 0;
  get playView(): CameraPose {
    const aspect = this.camera.aspect;
    if (this.view === 'pro') return this.inMoment ? closeViewFor(aspect) : proViewFor(aspect);
    return this.view === 'broadcast' ? broadcastViewFor(aspect) : this.view === 'close' ? closeViewFor(aspect) : this.homeView;
  }
  /** The camera looks at the batter from in front: the screen is the field turned half round. */
  get facing() { return facesBatter(this.view); }
  /**
   * The haze, starting where it did for the classic view's distance from the
   * batter: the broadcast camera stands forty metres off, and the night's
   * haze, thirty from the lens, had him in a fog.
   */
  private haze(time: SkyTime, colour?: THREE.ColorRepresentation) {
    const [near, far] = this.polished && time === 'night' ? RICH_NIGHT_HAZE : [48, 125] as const;
    const shift = this.facing ? BROADCAST_HAZE : 0;
    const was = this.scene.fog as THREE.Fog | null;
    this.scene.fog = new THREE.Fog(colour ?? was?.color ?? SKY.horizon, near + shift, far + shift);
  }
  /**
   * The ball and its trail and streak drawn `near` of the three times its size
   * they are drawn from behind the bat; smaller again under the broadcast
   * camera, which comes nearer the bowler's hand than the classic one ever does.
   */
  /**
   * Pro Cam: the camera at his eyes, eased after them (`PRO_CAM.follow`
   * milliseconds) so a stroke's jolt is not the picture's, and looking down
   * the pitch at a fixed point, never where his head turns. A jump, a new
   * batter in his guard, is cut to rather than followed.
   */
  private eyesView(now: number) {
    // Behind and over his eyes, in the stage's frame: the keeper's way is -z whichever hand he bats.
    const at = this.world.localToWorld(this.world.worldToLocal(this.batter.eyes(this.eyesAt)).add(this.eyesBack.set(0, PRO_CAM.above, -PRO_CAM.behind)));
    const dt = Math.max(0, now - this.eyesClock);
    this.eyesClock = now;
    if (!this.eyesHeld || this.eyesHeld.distanceTo(at) > .8 || dt > 500) this.eyesHeld = at.clone();
    else this.eyesHeld.lerp(at, 1 - Math.exp(-dt / PRO_CAM.follow));
    this.camera.position.copy(this.eyesHeld);
    // Down the pitch, or after the ball he has just hit, as his head goes with it (`ballLook.ts`).
    this.camera.lookAt(this.lookAfterBall(now, this.eyesHeld, this.world.localToWorld(this.eyesAim.set(...PRO_CAM.aim)), BALL_LOOK.turn));
    // The bat and gloves only while they are out at arm's length: within `PRO_CAM.clear` of the lens the
    // near plane cut through them, and what was left read as a glove chopped in two.
    this.batFromLens = this.batter.bat.getWorldPosition(this.eyesAt).distanceTo(this.eyesHeld);
    // Nor while his eyes are on the ball he has hit: turned after it, the follow-through's bat and gloves
    // filled the picture and hid the ball.
    const watching = (this.lookPhase === 'follow' || this.lookPhase === 'hold') && now - this.hitStart >= BALL_LOOK.batGone;
    this.batter.firstPerson(true, this.batFromLens > PRO_CAM.clear && !watching);
  }
  private readonly eyesAt = new THREE.Vector3();
  /**
   * The camera after the ball off the bat (`src/scene/ballLook.ts`): where
   * the look is turned, from `eye`, given where it rests (`aim`, a point in
   * the scene), eased on `turn` while it follows the ball. Pro Cam and Close
   * both look through this; only one of them a frame.
   */
  private lookAfterBall(now: number, eye: THREE.Vector3, aim: THREE.Vector3, turn: number, share?: number): THREE.Vector3 {
    const dt = now - this.lookClock;
    this.lookClock = now;
    const phase = this.followPhase(now);
    this.lookTarget.copy(aim).sub(eye).normalize();
    let tau: number = BALL_LOOK.back;
    if (phase === 'follow' || phase === 'hold') {
      // Where it is, or where it was last drawn: over the rope it is gone, and the look stays where it went out.
      if (this.ball.visible) this.world.localToWorld(this.lookBall.copy(this.ball.position));
      const toward = lookToward(this.lookBall.x - eye.x, this.lookBall.y - eye.y, this.lookBall.z - eye.z);
      // Classic turns only part of the way, about its own line (`partialLook`).
      if (share !== undefined) this.lookTarget.set(...partialLook([this.lookTarget.x, this.lookTarget.y, this.lookTarget.z], toward, share));
      else this.lookTarget.set(...toward);
      tau = turn;
    }
    if (!this.lookHeld || dt > 500 || dt < 0) this.lookHeld = this.lookTarget.clone();
    else this.lookHeld.lerp(this.lookTarget, easeBy(dt, tau)).normalize();
    this.lookPhase = phase;
    return this.lookPoint.copy(eye).addScaledVector(this.lookHeld, 20);
  }
  /** Where the camera is with a ball it follows, or null for none. */
  private followPhase(now: number): LookPhase | null {
    if (!this.ballLook.on || !this.ballFollowed || !this.hitOutcome || now < this.hitStart) return null;
    return lookPhase(now - this.hitStart, this.flightMs);
  }
  /**
   * Close, going after the ball: lifted up and back towards `CLOSE_FOLLOW.eye`
   * while it follows one, and down again after, the
   * look turning after it from wherever the camera has got to.
   */
  private closeFollow(now: number) {
    const dt = now - this.liftClock;
    this.liftClock = now;
    const phase = this.followPhase(now);
    const up = phase === 'follow' || phase === 'hold' ? 1 : 0;
    this.lifted = dt > 500 || dt < 0 ? up : this.lifted + (up - this.lifted) * easeBy(dt, up ? CLOSE_FOLLOW.lift : CLOSE_FOLLOW.drop);
    const k = this.lifted * this.lifted * (3 - 2 * this.lifted);
    const [x0, y0, z0] = CLOSE_CAM.eye, [x1, y1, z1] = CLOSE_FOLLOW.eye;
    this.camera.position.set(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, z0 + (z1 - z0) * k);
    this.camera.lookAt(this.lookAfterBall(now, this.liftEye.copy(this.camera.position), this.liftAim.set(...CLOSE_CAM.at), BALL_LOOK.closeTurn));
  }
  /**
   * The Dynamic camera (`CLASSIC_FOLLOW`): Classic's view, stood where it always is, the
   * look turned part of the way after the ball and eased back down the pitch.
   * Never while a moment is drawn round him (`moment`), nor after a ball that
   * brings one (`letBallGo`).
   */
  private classicFollow(now: number) {
    const [x, y, z] = this.playView.eye, at = this.playView.at;
    this.camera.position.set(x, y, z);
    this.camera.lookAt(this.lookAfterBall(now, this.liftEye.copy(this.camera.position), this.liftAim.set(...at), CLASSIC_FOLLOW.turn, CLASSIC_FOLLOW.share));
  }
  /**
   * The ball just struck is not gone after, under any camera: one that
   * brings a celebration, which is his, and which a camera turned away would
   * come back to halfway through.
   */
  letBallGo() { this.ballFollowed = false; }
  /** What the camera is doing about the ball off the bat, for the checks. */
  get ballLookShown() {
    const yaw = this.lookHeld ? Math.round(Math.atan2(this.lookHeld.x, this.lookHeld.z) / Math.PI * 180) : 0;
    return { on: this.ballLook.on, followed: this.ballFollowed, phase: this.lookPhase, yaw, lift: +this.lifted.toFixed(2) };
  }
  private readonly ballLook = readBallLook();
  private ballFollowed = false;
  private lookPhase: LookPhase | null = null;
  private lookHeld: THREE.Vector3 | null = null;
  private lookClock = 0; private liftClock = 0; private lifted = 0; private sizedFar = false;
  private readonly lookTarget = new THREE.Vector3();
  private readonly lookBall = new THREE.Vector3();
  private readonly lookPoint = new THREE.Vector3();
  private readonly liftEye = new THREE.Vector3();
  private readonly liftAim = new THREE.Vector3();
  private readonly eyesAim = new THREE.Vector3();
  private readonly eyesBack = new THREE.Vector3();
  private eyesHeld: THREE.Vector3 | null = null;
  private eyesClock = 0;
  private sizeBall(near: number) {
    const k = near * (this.cinema ? 1 : this.facing ? BROADCAST.ball : this.view === 'pro' ? PRO_CAM.ball : 1);
    this.ball.scale.setScalar(0.115 * k);
    this.trail.forEach((dot, i) => dot.scale.setScalar(0.115 * (1 - i / 12) * k));
    this.streak.forEach((dot, i) => dot.scale.setScalar(streakSize(i) * k));
  }
  /**
   * A moment drawn round him (the special stroke's flash, a pulled bouncer's,
   * a milestone's celebration), for `lasts` milliseconds. From his own eyes
   * (Pro Cam) there is nobody on the screen to draw it round, so the picture
   * cuts to Close for it, as television cuts to another camera for a
   * celebration, and back to his eyes after. It is put there at once, before
   * the doodle asks where he stands on the screen.
   */
  moment(lasts: number) {
    if (this.view === 'dynamic') {
      // Dynamic is put back on its line at once, so the doodle is drawn round him where he stands.
      // And that ball is let go: turning after it once the moment is over would swing the picture round from nowhere.
      this.stillUntil = performance.now() + lasts;
      this.lookHeld = null; this.ballFollowed = false;
      this.resize();
      return;
    }
    if (this.view !== 'pro') return;
    this.momentUntil = performance.now() + lasts;
    this.batter.firstPerson(false);
    this.resize();
  }
  private momentUntil = 0;
  /** Dynamic held on its own line until then, for a moment drawn round him. */
  private stillUntil = 0;
  private get inMoment() { return this.view === 'pro' && performance.now() < this.momentUntil; }
  /** The camera is his eyes this frame: Pro Cam, with no film and no moment cutting away. */
  private get eyesOn() { return this.view === 'pro' && !this.cinema && !this.inMoment; }
  private eyesWere = false;
  useCamera(id: CameraId) {
    if (id === this.view) return;
    this.view = id;
    this.lookHeld = null; this.lifted = 0;
    if (!this.cinema) this.sizeBall(1);
    this.placeKeeper();
    this.haze(this.now);
    this.resize();
  }
  /**
   * Put both figures into whites, or back into colours. The ball is left alone:
   * it is red in both, which is the one thing a Test match and this game's
   * limited-overs innings have always agreed on.
   */
  /**
   * Day or night. Repaints the sky and takes its environment map again,
   * moves and recolours the lights, turns the lamps and the boards up, and
   * puts the moon and the glows out. The ground is the same ground: nothing is
   * built or rebuilt, and no shader changes, so it can be switched from the
   * pause menu between balls.
   */
  time(time: SkyTime) {
    if (nightOnly(this.ground)) time = 'night';
    if (time === this.now) return;
    this.now = time;
    // Day breaking on a show takes it down: there are none by day.
    if (time !== 'night') this.bursts.stop();
    const palette = this.sky.time(time), light = this.lighting;
    this.haze(time, palette.horizon);
    this.renderer.setClearColor(palette.horizon);
    this.environment.dispose();
    this.environment = this.sky.environment(this.renderer, time === 'night' ? this.reflections : []);
    this.scene.environment = this.environment.texture;
    this.relight();
    this.finish();
    if (this.boardsMaterial) this.boardsMaterial.emissiveIntensity = light.boards;
    for (const object of this.night) object.visible = time === 'night';
    this.lightStands();
    this.kitsUnderLights();
    // A Test's day picks up where it had got to, on the lights just set.
    { const at = this.dayProgress; this.dayProgress = null; this.dayAt(at, this.dayDim); }
  }
  /**
   * The kits under the floodlights. Lit only by a warm key from behind and a
   * cool fill from the far end, a navy shirt went to black and an orange one
   * to brown: floodlit cricket is a riot of colour, and this was a dim one. So
   * at night every figure's own colours are lifted a little by glowing in
   * themselves — the shirt's colour, not white, so a kit stays its colour and
   * only gets brighter. Called again whenever a kit changes, since the glow is
   * the kit's own colour.
   */
  private kitsUnderLights() {
    const night = this.now === 'night';
    const roots = [this.batter.root, this.bowler.root, ...this.field.fielders.map(f => f.root), this.keeper.root];
    for (const root of roots) root.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return;
      for (const material of [object.material].flat()) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        // The gloves and pads carry their colours in their vertices and the
        // material's own is white: lit in that they glowed grey, so they keep
        // the day's glow (none) under the floodlights.
        if (material.vertexColors) continue;
        const day = material.userData.dayGlow ??= { colour: material.emissive.getHex(), intensity: material.emissiveIntensity };
        if (night) { material.emissive.copy(material.color); material.emissiveIntensity = KIT_GLOW; }
        else { material.emissive.setHex(day.colour); material.emissiveIntensity = day.intensity; }
      }
    });
  }
  /** Whether the ground is lit for night. For the checks. */
  get lit() { return this.now; }
  /** He has taken one too many. Nothing stands him back up but a new innings. */
  /**
   * He goes down. With the baked physics on (and its recordings come) he lets
   * the bat go on the jolt, both hands going where it hurts, and it falls as
   * the engine had it (`dropBat`); without them he keeps hold of it, as he
   * always did, and goes down leaning on it.
   */
  fall(now: number, where?: Hurt) {
    const drops = !!(this.physics && bakedNow()?.bats.length);
    this.batter.fall(now, where, drops);
    this.batDropAt = drops ? now + BAT_LET_GO_MS : 0;
  }
  /**
   * A left-hander at the crease. The stage is mirrored once already so that a
   * right-hander's leg side reads left; this takes the mirror off, and the
   * batter, his field and the ball's flight all come out the other way round.
   * Everything the game knows stays in the one frame — the line, the stance,
   * the leg side — so not a rule has to know he is left-handed.
   *
   * The bowler is mirrored back on his own, inside it: the same right-arm
   * bowler, now bowling across him rather than at him.
   */
  leftHanded(on: boolean) {
    this.world.scale.x = on ? 1 : -1;
    this.led.mirror(!on);
    this.batter.mirrorStickers(!on);
    this.bowlerHolder.scale.x = on ? -1 : 1;
  }
  get mirrored() { return this.world.scale.x > 0; }
  /** The next man in, at his guard. The last one may be lying where he fell. */
  newBatter() { this.batter.reset(); }
  /** What the batter does once the ball is done with (`Batter.afterBall`), and when he will be back in his guard. */
  afterBall(kind: AfterBall, now: number) { return this.batter.afterBall(kind, now); }
  /**
   * `?actions=1`: the stroke that earns `kind` played at no ball, and then
   * `kind` itself. When he will be back in his guard.
   */
  rehearse(kind: AfterBall, now: number) {
    const [shot, height, lofted, swept] = REHEARSED[kind];
    this.batter.swing(shot, now, 0, height, GAME.contactZ, false, lofted, swept);
    return this.batter.afterBall(kind, now);
  }
  /** The stroke he played, for choosing what he does after it. */
  get stroke() { return this.batter.played; }
  /**
   * The stands for a four or six struck, or a milestone: arms up and placards
   * across the far end. A boundary does not cut short a bigger moment still
   * up, and the next ball sits them down (`reset`) rather than waiting on them.
   */
  /**
   * Fireworks for `ms` from `now`, in the sky beyond the far stand: one burst
   * over the middle on a screen taller than it is wide, one either side on a
   * wide one. Only after dark, in whatever game asks; none with reduced motion.
   */
  fireworks(now: number, ms: number) {
    if (this.reducedMotion || this.now !== 'night') return;
    this.bursts.show(now, ms, this.camera.aspect >= 1);
  }
  get fireworksUp() { return this.bursts.up; }
  cheer(kind: CrowdMoment, now: number, mark = 0, streak = 1, name = '') {
    this.crowd?.trigger(kind, now, mark, streak, name);
    const show = this.cued;
    if (show) {
      if (kind === 'hit-four' || kind === 'hit-six') show.cue(kind === 'hit-six' ? 'six' : 'four', now);
      else show.cue('milestone', now, MILESTONE_WORDS[kind]);
    }
    // Diwali week: every six on a big screen, the brand's or the game's own, is the Diwali six.
    if (kind === 'hit-six' && diwaliOn()) this.show?.diwaliSix(now);
    if (!show) return;
    // Fireworks off the far end for a six and a milestone: the arena is always night.
    if (this.arena && kind !== 'hit-four') this.fireworks(now, kind === 'hit-six' ? ARENA_FIREWORKS.six : ARENA_FIREWORKS.milestone);
  }
  /** The brand's mood: calm, Power Surge's gold or the death overs' red. Nothing on a ground without its boards. */
  arenaMood(mood: ArenaMood) { this.cued?.mood(mood); }
  /** A moment the screen and the boards light up for that the crowd has no part in: a wicket, Power Surge, the death overs. The wave and the stumps are the arena's alone. */
  arenaCue(kind: ArenaCue | 'wave' | 'stumps' | 'diwali', now: number, word?: string) {
    if (kind === 'wave') this.arena?.wave(now);
    else if (kind === 'diwali') this.show?.diwaliSix(now);
    else if (kind === 'stumps') this.led.light(now);
    else this.cued?.cue(kind, now, word);
  }
  /** What the big screen shows between moments, where it shows the score. */
  scoreboard(board: Scoreboard) { this.show?.scoreboard(board); }
  /** For the checks: the mood and what the screen and the boards show, with the arena's lamps and torches there, or null on a ground with neither. */
  get arenaState() { return this.arena?.state ?? this.show?.state ?? null; }
  /** For the checks: whether the LED stumps are up. */
  get ledStumps() { return this.ledUp; }
  /** Whether the stands in use have a big screen: the call over the field comes down off it. */
  get bigScreen() { return this.show?.hasScreen ?? false; }
  /** Whether the moments play on it (Super10's): a boundary's word is then left to it. */
  get screenMoments() { return this.cued?.hasScreen ?? false; }
  /** Whether this is the arena, which is played at night whatever the lights say. */
  get arenaGround() { return this.arena !== null; }
  get crowdState() { return this.crowd?.state ?? { kind: null, spectators: 0, banners: 0 }; }
  /**
   * A moment: his hundred or six sixes, the bat to the sky and the world gone
   * grey round him; or his fifty, `mild`, the bat raised and the colours left
   * where they are.
   */
  celebrate(now: number, kind: Celebration = 'hundred') {
    this.batter.celebrate(now, kind);
    // The fifty keeps the ground in its colours; the rest grey it for as long as they last.
    this.celebratedAt = kind === 'fifty' ? -Infinity : now;
    this.celebratedFor = celebrationLength(kind);
  }
  /**
   * A moment's layers under the HUD, for `lasts` milliseconds: `back`, the
   * doodle's layer that goes behind him, and `spec`, how he is cut back out
   * over it — outline rings stamped round his silhouette, his stumps with
   * him where they stand in front of him, and the ball with its tail for a
   * doodle that goes up while it is still in the air (the special stroke's
   * flash). Each frame he is rendered once more on his own, onto a clear
   * background, and that picture is laid over the back layer, so the doodle
   * goes behind him without a 3D card in the scene. Called with nothing, it
   * takes them down.
   */
  cutout(back?: HTMLElement, spec?: Cutout, lasts = 0) {
    this.underlay.replaceChildren(...(back ? [back] : []));
    if (back) window.setTimeout(() => back.remove(), lasts);
    if (!spec) { this.cut = null; this.cutCanvas.style.display = 'none'; return; }
    const him = new Set<THREE.Object3D>(), stumps = new Set<THREE.Object3D>(spec.stumps ? this.stumps : []);
    this.batter.root.traverse(o => him.add(o));
    if (spec.ball) for (const o of [this.ball, ...this.trail, ...this.streak, ...this.fire]) him.add(o);
    this.cut = { spec, until: performance.now() + lasts, him, stumps, sil: document.createElement('canvas'), rings: [], beat: -1 };
  }
  /**
   * Him, and his stumps with him, into the cut-out's canvas, with the outline
   * rings under. Every picture of him is a render more and a read back off the
   * GPU, which an iPhone pays for by stopping to hand it over: the outline is
   * drawn again only on its own beat (`OUTLINE_MS`), and him alone only for
   * it, where the stumps go with him; between, he and they are one render.
   */
  private drawCutout() {
    const cut = this.cut!, now = performance.now(), left = cut.until - now;
    if (left <= 0) { this.cutout(); return; }
    const gl = this.renderer.domElement, canvas = this.cutCanvas;
    if (canvas.width !== gl.width || canvas.height !== gl.height) { canvas.width = gl.width; canvas.height = gl.height; }
    const context = canvas.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = '';
    canvas.style.opacity = String(Math.min(1, left / 300));

    const hidden: THREE.Object3D[] = [];
    const only = (keep: (o: THREE.Object3D) => boolean) => this.scene.traverse(o => {
      if (o.visible && !keep(o) && ((o as THREE.Mesh).isMesh || (o as THREE.Points).isPoints || (o as THREE.Line).isLine || (o as THREE.Sprite).isSprite)) { o.visible = false; hidden.push(o); }
    });
    const clear = this.renderer.getClearColor(new THREE.Color()), alpha = this.renderer.getClearAlpha();
    const shadows = this.renderer.shadowMap.autoUpdate;
    this.renderer.setClearColor(0x000000, 0);
    // The shadow map is the last frame's: drawn again for him alone, he would
    // be lit as if nothing else stood on the ground.
    this.renderer.shadowMap.autoUpdate = false;
    const beat = Math.floor(now / OUTLINE_MS), outlining = beat !== cut.beat;
    try {
      if (outlining || !cut.stumps.size) {
        only(o => cut.him.has(o));
        this.renderer.render(this.scene, this.camera);
        if (outlining) { this.outline(gl); cut.beat = beat; }
      }
      for (const ring of cut.rings) context.drawImage(ring.canvas, 0, 0, ring.canvas.width, ring.canvas.height, ring.x, ring.y, ring.w, ring.h);
      if (cut.stumps.size) {
        if (hidden.length) hidden.forEach(o => { if (cut.stumps.has(o)) o.visible = true; });
        else only(o => cut.him.has(o) || cut.stumps.has(o));
        this.renderer.render(this.scene, this.camera);
      }
      context.drawImage(gl, 0, 0);
    } finally {
      hidden.forEach(o => { o.visible = true; });
      this.renderer.setClearColor(clear, alpha);
      this.renderer.shadowMap.autoUpdate = shadows;
    }
  }
  /**
   * The outline rings, biggest first: his silhouette stamped round a circle
   * of each ring's radius and filled with its colour, into a canvas of each
   * ring's own (`cut.rings`). Worked at CSS pixels in a
   * box round him rather than across the whole screen, and the stamps are
   * jittered afresh nine times a second so the line boils like the pen's.
   */
  private outline(gl: HTMLCanvasElement) {
    const cut = this.cut!, at = this.batterOnScreen(), ratio = gl.width / Math.max(1, at.width);
    const s = Math.max(40, (at.feet.y - at.head.y) / 1.78);
    const x0 = Math.max(0, Math.min(at.head.x, at.feet.x) - s * 2.1), x1 = Math.min(at.width, Math.max(at.head.x, at.feet.x) + s * 2.1);
    const y0 = Math.max(0, at.head.y - s * 1.5), y1 = Math.min(at.height, at.feet.y + s * .45);
    const w = Math.ceil(x1 - x0), h = Math.ceil(y1 - y0);
    if (w <= 0 || h <= 0) return;
    if (cut.sil.width !== w || cut.sil.height !== h) { cut.sil.width = w; cut.sil.height = h; }
    const sil = cut.sil.getContext('2d');
    if (!sil) return;
    sil.clearRect(0, 0, w, h);
    sil.drawImage(gl, x0 * ratio, y0 * ratio, w * ratio, h * ratio, 0, 0, w, h);
    let seed = Math.floor(performance.now() / 110) * 7919 >>> 0;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    cut.spec.rings.forEach(({ r, colour, dx = 0, dy = 0 }, i) => {
      const slot = cut.rings[i] ??= { canvas: document.createElement('canvas'), x: 0, y: 0, w: 0, h: 0 };
      const canvas = slot.canvas;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const ring = canvas.getContext('2d');
      if (!ring) return;
      ring.globalCompositeOperation = 'source-over';
      ring.clearRect(0, 0, w, h);
      for (const [count, reach] of [[16, 1], [8, .55]] as const) for (let j = 0; j < count; j++) {
        const a = (j + random() * .3) / count * Math.PI * 2, rr = r * reach * (1 + (random() - .5) * .16);
        ring.drawImage(cut.sil, Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ring.globalCompositeOperation = 'source-in';
      ring.fillStyle = colour;
      ring.fillRect(0, 0, w, h);
      Object.assign(slot, { x: (x0 + dx) * ratio, y: (y0 + dy) * ratio, w: w * ratio, h: h * ratio });
    });
  }
  /**
   * A special stroke on a full meter, from the moment it is hit: the same
   * grey as his hundred, round him and the ball, for about a second.
   */
  power(now: number) { this.poweredAt = now; this.tail('fire'); }
  /**
   * A bouncer pulled and hit, from the moment it is hit: a swoosh behind the
   * bat, from `head` at the bat to `tail` behind it, and a red streak behind
   * the ball. No grey — it is a great shot, not a special one.
   */
  pull(now: number, swish: { head: string; tail: string }) {
    this.swishedAt = now; this.tail('pull');
    this.swishHead.set(swish.head); this.swishTail.set(swish.tail);
  }
  /** Whether the swoosh behind the bat is up this frame. For the checks. */
  get swishing() { return this.swish.visible; }
  /** Which tail the struck ball has, for the checks: 'fire', 'pull', or null. */
  get tailKind() { return this.blaze; }
  /** How many of the bowled ball's streak's ghosts are showing, and how far the streak reaches behind the ball in metres. For the checks. */
  get streakShown() {
    const on = this.streak.filter(dot => dot.visible);
    return { ghosts: on.length, length: on.length ? Number(this.ball.position.distanceTo(on[on.length - 1].position).toFixed(2)) : 0 };
  }
  /** How much of the fire trail is showing this frame. For the checks. */
  get burning() { return this.fire.filter(dot => dot.visible).length; }
  /** How grey the ground is this frame, nought to one. For the checks. */
  get muted() { return this.mute.value; }
  /**
   * Where he stands on the screen, in CSS pixels of the canvas: his feet, the
   * top of his helmet, and the height the bat reaches held up to the sky. The
   * doodles that go up round his hundred are drawn to these.
   */
  private readonly screenSize = new THREE.Vector2();
  batterOnScreen() {
    // The size the renderer was given, not the canvas measured: measuring makes the page lay itself out there and then.
    const { width, height } = this.renderer.getSize(this.screenSize);
    this.batter.root.updateWorldMatrix(true, false);
    // The camera as it stands now, not as it was last drawn: handed back by the
    // walk-on a moment ago, it still held the film's last shot, and the
    // coachmarks' lanes were drawn from where the batter stood in that.
    this.camera.updateMatrixWorld();
    // From his own eyes (Pro Cam) he is behind the lens: what is drawn round him is put where the classic view has him.
    const camera = this.eyesOn ? this.judge : this.camera;
    const at = (y: number) => {
      const p = this.batter.root.localToWorld(new THREE.Vector3(0, y, 0)).project(camera);
      return { x: (p.x + 1) / 2 * width, y: (1 - p.y) / 2 * height };
    };
    return { feet: at(0), head: at(1.78), bat: at(2.75), width, height };
  }

  whites(on: boolean) {
    const kit = on ? WHITES : this.sideKit;
    this.testLook(on);
    this.inWhites = on;
    this.batter.dress(on ? 'whites' : 'home');
    this.wearLook();
    this.bowler.figure.dress(kit);
    // The fielding side too. Leaving them in coloured clothing while the two
    // men in the middle wore whites read as a bug rather than as a mode.
    this.field.dress(kit); this.keeper.figure.dress(kit);
    // And set the field for the game: the Test match's attacking ring, or
    // the Blast's men back on the rope.
    this.field.setField(on ? TEST_FIELD : BLAST_FIELD);
    this.kitsUnderLights();
  }

  /**
   * The Test match's ball and strip. A Dukes rather than the Blast's bright
   * red — deep cherry, its cream seam standing out the more for it — and a
   * strip with grass left on it. The green one is painted the first time a
   * Test is played and kept, so a player who only ever bats in the Blast never
   * pays for it; swapping the map is all either costs after that, and it
   * changes no shader.
   */
  private testLook(on: boolean) {
    const ball = this.ball.material as THREE.MeshStandardMaterial;
    const look = on ? BALL.test : BALL.blast;
    ball.color.setHex(look.color); ball.emissive.setHex(look.glow);
    this.streak.forEach(dot => (dot.material as THREE.MeshBasicMaterial).color.setHex(look.color));
    this.seam.material = soft(look.seam);
    if (on && !this.greenPitch) {
      this.greenPitch = pitchTexture(2.8, 32, 4.3, this.anisotropy, { batting: 0, bowling: 18.7 }, BALL.testGrass, 0, this.polished);
      this.textures.push(this.greenPitch);
    }
    this.pitch.map = on ? this.greenPitch! : this.dryPitch;
    this.dropWear();
  }
  /** The ball's colour, for the checks. */
  get ballColour() { return `#${(this.ball.material as THREE.MeshStandardMaterial).color.getHexString()}`; }
  /** Which strip is down, for the checks. */
  get greenTop() { return this.pitch.map === this.greenPitch; }
  /** How worn the Test strip is, as a stage of `WEAR_STAGES`, for the checks. */
  get worn() { return this.wearStage; }

  /**
   * The Marathon's strip, worn to a stage: repainted as each level comes — the
   * swing, the express bowler, Level 3 — so what the bowling is doing can be
   * seen in the surface it is doing it off. One worn strip is kept at a time;
   * the last is thrown away when the next is painted.
   */
  wear(stage: number) {
    const at = Math.max(0, Math.min(WEAR_STAGES.length - 1, Math.round(stage)));
    if (at === this.wearStage || !this.greenPitch || this.pitch.map === this.dryPitch) return;
    this.dropWear();
    this.wearStage = at;
    if (!at) return;
    this.wornPitch = pitchTexture(2.8, 32, 4.3, this.anisotropy, { batting: 0, bowling: 18.7 }, BALL.testGrass, WEAR_STAGES[at], this.polished);
    this.pitch.map = this.wornPitch;
  }
  private dropWear() {
    if (this.wornPitch) {
      if (this.pitch.map === this.wornPitch) this.pitch.map = this.greenPitch;
      this.wornPitch.dispose();
      this.wornPitch = null;
    }
    this.wearStage = 0;
  }

  /**
   * The Marathon's cloud cover: the sky greys over and the sun dims as the
   * ball starts to swing, which is the weather every cricket fan already links
   * with it. Drawn in over a few seconds, not switched — weather comes over —
   * and the environment map retaken once when it has, rather than every frame
   * on the way. `instant` is for a new innings, which starts under clear sky.
   */
  private cover = { from: 0, to: 0, at: 0 };
  overcast(on: boolean, instant = false) {
    const to = on ? 1 : 0;
    if (to === this.cover.to && (!instant || this.sky.cover === to)) return;
    this.cover = { from: instant ? to : this.sky.cover, to, at: this.clock };
    if (instant) this.clouding(to, true);
  }
  /** How clouded over it is now, nought to one, for the checks. */
  get clouded() { return Math.round(this.sky.cover * 100) / 100; }
  private clouding(amount: number, settled: boolean) {
    this.sky.overcast(amount);
    this.sun.intensity = (this.dayProgress === null ? this.lighting.key.intensity : dayArcAt(this.dayProgress).key * this.dayDim) * (1 - amount * OVERCAST.sun);
    if (!settled) return;
    this.environment.dispose();
    this.environment = this.sky.environment(this.renderer, this.now === 'night' ? this.reflections : []);
    this.scene.environment = this.environment.texture;
  }

  /** The batter alone, into a Rivals kit. The fielding side keeps its colours. */
  kit(kit: BatterKit) { this.batter.dress(kit); this.kitsUnderLights(); }
  /**
   * What the player picked in the Dressing Room: worn from the next time the
   * batter is dressed for an innings, and the bat taken up at once. In the
   * Test match he keeps his whites, as a Test is played, and takes the kit's
   * helmet and his own bat out with him.
   *
   * In Super10 he bats in a Super10 kit instead (`super10`, from
   * `super10-kits.ts`), printed, with its own gloves and pads, his own bat
   * still in his hands; the side in the field wears any other team's,
   * printed too, and the LED stumps take the colourway that goes with his.
   */
  dressBatter(outfit: Outfit, bat: BatSkin, guard: GloveDesign<string>, super10: Super10Kit | null = null) {
    this.look = { outfit: super10 ?? outfit, bat, guard: super10 ? SUPER10_GLOVES[super10.guard] : guard };
    if (super10) {
      // Any of the other teams, drawn afresh each innings.
      const others = SUPER10_KITS.filter(kit => kit.id !== super10.id);
      const side = others[Math.floor(Math.random() * others.length)];
      this.fieldingKit = side.id;
      this.sideKit = this.kitOf({ ...side, helmet: side.cap ?? side.helmet });
      this.sidePrint = side.print;
      this.led.colourway(super10.stumps);
    } else {
      this.pickSide(outfit.id);
      this.sidePrint = null;
      this.led.colourway('violet');
    }
    this.super10Kit = super10;
    this.shirt = super10 ? super10Number(0) : null;
    this.batter.printKit(super10?.print ?? null, this.shirt);
    this.mated = null;
    this.batter.wearGloves(this.look.guard);
    this.wearLook();
    this.hold(bat);
  }
  /** Puts `bat` in his hands, its sheet once it has loaded. */
  private hold(bat: BatSkin) {
    const asked = ++this.batAsked;
    this.batter.holdBat(bat.grip, null);
    void batSheet(bat.id).then(sheet => {
      if (asked !== this.batAsked) return;
      this.batter.holdBat(bat.grip, sheet);
      this.kitsUnderLights();
    });
  }
  /**
   * A Blast teammate in for the player (`blast-squad.ts`): the player's kit,
   * with his own guard and bat and his number on his back, printed over the
   * kit's colours (and over its print, where it has one). Null puts the
   * player's own gear back. The look the innings is counted in is the
   * player's still (`look`): this is only what the man in is wearing.
   */
  teammate(mate: { guard: GloveDesign<string>; bat: BatSkin; number: string } | null) {
    if (!this.look || this.super10Kit) return;
    this.mated = mate; this.shirt = mate?.number ?? null;
    this.batter.wearGloves(mate?.guard ?? this.look.guard);
    this.wearLook();
    this.hold(mate?.bat ?? this.look.bat);
  }
  private mated: { guard: GloveDesign<string>; bat: BatSkin; number: string } | null = null;
  private look: { outfit: Outfit | Super10Kit; bat: BatSkin; guard: GloveDesign<string> } | null = null;
  /** The Super10 kit he is batting in, if he is. */
  private super10Kit: Super10Kit | null = null;
  /** The number on a Super10 batter's back, for the man walking out (`super10Number`). Nothing outside Super10. */
  shirtNumber(number: string) { if (this.super10Kit) { this.batter.printKit(this.super10Kit.print, number); this.shirt = number; } }
  /** The number on his back, in a Super10 kit; for the checks. */
  shirt: string | null = null;
  /** What he went out in, `kit/bat/guard`, for the checks. */
  get wearing() { return this.look ? `${this.look.outfit.id}/${(this.mated ?? this.look).bat.id}/${(this.mated ?? this.look).guard.id}` : null; }
  private inWhites = false;
  /** Which bat was asked for last, so a sheet arriving late cannot put back the one before. */
  private batAsked = 0;
  private wearLook() {
    if (!this.look) return;
    const { outfit } = this.look;
    this.batter.wear(this.inWhites ? { helmet: outfit.helmet } : outfit);
    // A room kit with a print (the Diwali kit) wears it, but not in whites; a Super10 kit's is put on in `dressBatter`.
    // A Blast teammate's number goes on his back over the kit's print, or over plain cloth where it has none.
    const print = !this.inWhites && 'print' in outfit ? outfit.print ?? null : null;
    if (!this.super10Kit) this.batter.printKit(this.mated && !this.inWhites ? { chest: [], back: [], ...print, number: print?.number ?? outfit.number } : print, this.mated?.number ?? null);
    if (!this.inWhites) { this.bowler.figure.dress(this.sideKit, this.sidePrint); this.field.dress(this.sideKit, this.sidePrint); this.keeper.figure.dress(this.sideKit, this.sidePrint); }
    this.kitsUnderLights();
  }
  /**
   * The fielding side's kit: one of the Dressing Room's, drawn afresh each
   * time the batter is dressed for an innings, and never the one he is
   * wearing, so the two sides are always told apart. They wore the game's
   * orange whatever he had on, which put him in the same shirt as the men
   * fielding against him whenever he wore Papaya. In whites both sides are
   * in whites, as a Test is played.
   */
  private sideKit: Kit = KIT;
  /** And its print, where it is a Super10 kit. */
  private sidePrint: KitPrint | null = null;
  /** The fielding side's kit, as a Dressing Room id, for the checks. */
  fieldingKit: string | null = null;
  private pickSide(except: string) {
    // Never a printed or limited kit: the Diwali kit is the batter's to wear, not the fielders'.
    const choices = OUTFITS.filter(o => o.id !== except && !o.print && !o.limited);
    const outfit = choices[Math.floor(Math.random() * choices.length)];
    this.fieldingKit = outfit.id;
    this.sideKit = this.kitOf(outfit);
  }
  /** A kit's colours as the figures wear them. */
  private kitOf(outfit: Pick<Outfit, 'shirt' | 'trousers' | 'helmet' | 'trim'>): Kit {
    const hex = (colour: string) => new THREE.Color(colour).getHex();
    return { ...KIT, shirt: hex(outfit.shirt), trousers: hex(outfit.trousers), cap: hex(outfit.helmet), trim: hex(outfit.trim) };
  }

  /** A new ball. `carryOn`: see `Batter.reset`. */
  reset(carryOn = false) {
    this.cutout();
    this.crowd?.settle(this.clock);
    this.celebratedAt = -Infinity; this.poweredAt = -Infinity; this.mute.value = 0; this.blaze = null; this.swishedAt = -Infinity; this.swish.visible = false;
    this.lure = 0;
    this.dusted = false; this.pushBy = 0; this.chips.stop();
    this.hitOutcome = null; this.ballFollowed = false; this.bailsBrokeAt = 0; this.flightMs = GAME.hitAnimationMs; this.hitHeight = 0; this.dropAt = 0; this.bounceAt = 0; this.takeAt = 1; this.ball.visible = false; this.shadow.visible = false; this.bounceRing.visible = false; this.catchRing.visible = false; this.chargeRing.visible = false;
    this.trail.forEach(t => t.visible = false); this.streak.forEach(t => t.visible = false); this.fire.forEach(f => f.visible = false); this.batter.reset(carryOn);
    this.bails.forEach((b, i) => { b.position.set(i ? 0.073 : -0.073, GAME.stumpHeight + 0.02, 0); b.rotation.set(0, 0, 0); });
    this.standStumps();
    this.helmetBack();
    this.batter.root.visible = true;
    this.field.reset(); this.released = false; this.gathered = false;
    // Out of the holder's hands and back into his own.
    this.bowlerHolder.position.set(0, 0, 0); this.bowlerHolder.rotation.set(0, 0, 0); this.bowler.root.quaternion.identity();
    this.bowler.reset(); this.bowling = false; this.actionStartedAt = Infinity; this.runupProgress = 0;
  }
  /**
   * Called each frame of the run-up. It only starts the action's clock — the
   * pose itself is set in `render`, off that clock, so the run-up and the
   * follow-through are one continuous timeline rather than two that have to be
   * talked into lining up at the join.
   */
  /**
   * The bowler waiting at the top of his mark (the keeper's card): his action's
   * clock started again every frame, so it sets off from the start of his run
   * when he is let go, in step with the ball.
   */
  holdAtMark() {
    this.runup(0);
    this.actionStartedAt = Infinity;
  }
  runup(t: number) {
    // The bowler sets off and the field walks in with him.
    if (!this.bowling) this.field.walkIn(this.clock);
    this.bowling = true; this.runupProgress = t;
    this.batter.runup(t);
  }
  /**
   * Which bowler is at the top of the mark. Set after `reset` and before the
   * action starts, because `reset` puts the ball back in the quick bowler's
   * hand and the spinner has to take it again each ball of his over.
   */
  spinner(on: boolean) { this.spinning = on; this.bowler.spinner(on); this.placeKeeper(); }
  /** Whether the spinner is on: the keeper stands up to him. */
  private spinning = false;
  /**
   * And whose action he bowls it with: the express bowler's in his overs (the
   * Marathon's, and Super10's sling bowler), Super10's death bowler's in his,
   * and the fast bowler's in everyone else's. Set beside `spinner`, every
   * ball, so an over can never inherit the last one's.
   */
  express(on: boolean, death = false, second = false) { this.bowler.action(death ? DEATH_ACTION : on ? EXPRESS_ACTION : second ? (this.spinning ? SPIN_ACTION_V2 : PACE_ACTION_V2) : PACE_ACTION); }
  /**
   * Super10's field: the six men drawn of its nine, put on their marks at the
   * start of an innings, and stood on the new ones when it changes in it.
   */
  super10Field(men: readonly Man[], changed: boolean) {
    const marks = marksOf(men);
    if (changed) this.field.standOn(marks); else this.field.setField(marks);
  }
  /**
   * A replay's field: every man there is, so a ball sent behind square is
   * fielded there — Super10's nine, given as `men`, or the field in play and
   * the replay's men behind square (`REPLAY_DEEP`) — each judged able to go
   * for it wherever it is (`everywhere`), since nothing in a replay has to
   * match the game's view. Null puts the field in play back as it was.
   */
  replayField(on: boolean, men: readonly Man[] | null = null) {
    if (on) {
      this.playing ??= this.field.standing;
      this.field.standOn(men ? marksOf(men) : [...this.playing, ...REPLAY_DEEP]);
    } else if (this.playing) { this.field.standOn(this.playing); this.playing = null; }
    this.everywhere = on;
  }
  private playing: readonly Mark[] | null = null;
  private everywhere = false;
  /**
   * The catch camera's field (`Game.catchCam`), set before the ball is struck
   * so the catch is planned on it: the men the game's view never shows joined
   * to the field in play — the replay's men behind square (`REPLAY_DEEP`), or
   * Super10's men not drawn, given as `men` — and every man able to go for
   * the ball wherever it is, since the camera going with it sees him there.
   * Off takes them off again and leaves the rest where they are.
   */
  catchField(on: boolean, men: readonly Man[] | null = null) {
    if (on) this.field.join(men ? marksOf(men) : REPLAY_DEEP); else this.field.leave();
    this.everywhere = on;
  }
  /**
   * Where the ball last struck is going, in the game's frame: off the bat,
   * where it finishes (on the rope, in the stands, in a man's hands), and how
   * long after the bat met it it gets there. For a replay's second camera.
   */
  struckTo() {
    if (!this.hitOutcome) return null;
    const v = (p: THREE.Vector3) => [p.x, p.y, p.z] as [number, number, number];
    return { from: v(this.hitOrigin), to: v(this.hitEnd), arrives: this.flightMs * this.takeAt };
  }
  /**
   * The bowler setting his field: turned, from wherever he stands, to the man
   * he moves, and waving him back, beckoning him in or pointing. The next ball
   * waits for it.
   */
  bowlerSignals(kind: Signal, man: Man) {
    const routine = this.field.bowlerRoutine();
    // Off his routine, wherever it has taken him; off his mark, where `reset`
    // put him, with the holder's mirror for a left-hander.
    const rest = routine ? routine.at(this.clock)
      : bodyOf(this.bowler.figure.posed, this.bowlerHolder.position.x + this.bowlerHolder.scale.x * this.bowler.root.position.x, this.bowlerHolder.position.z + this.bowler.root.position.z);
    const to = mark(man.angle, man.distance);
    this.field.bowlerSignal(rest, this.clock, to, kind);
  }
  /** Which action is at the top of the mark, for the checks. */
  get bowlerAction() {
    const style = this.bowler.actionStyle;
    return style === EXPRESS_ACTION ? 'express' : style === DEATH_ACTION ? 'death' : style === PACE_ACTION_V2 ? 'pace2' : style === SPIN_ACTION_V2 ? 'spin2' : 'pace';
  }
  /**
   * And which side of the stumps he bowls it from: round the wicket in the
   * Marathon's overs that are, over it in everyone else's. Set beside
   * `express`, every ball, for the same reason.
   */
  round(on: boolean) { this.bowler.round(on); }
  get bowlerSide() { return this.bowler.isRound ? 'round' : 'over'; }
  /** Where the ball leaves his hand across the pitch, in the stage's frame: mirrored with him for a left-hander. */
  private get releaseX() { return this.bowlerHolder.scale.x * this.bowler.releaseX(); }
  /** Where the ball is drawn: from his hand, round the wicket. See `drawnAt`. */
  private flight(delivery: Delivery, progress: number) {
    return delivery.round ? drawnAt(delivery, progress, this.releaseX) : ballPosition(delivery, progress);
  }
  /** And at any point of a flight, by asking rather than by catching the frame: for the checks. */
  drawnBall(delivery: Delivery, progress: number) {
    const p = this.flight(delivery, progress);
    return [p.x, p.y, p.z].map(v => +v.toFixed(4));
  }
  /**
   * Past the bat, the ball eases through to the stumps over the rest of the
   * late-swing window instead of running on at full speed. That window is worth
   * most of a second, so extrapolating it flew the ball through the stumps and
   * out behind the camera, only to snap back when the delivery was finally
   * judged — which is what made the stumps break long after the ball.
   */
  private flightAt(delivery: Delivery, progress: number) {
    if (progress <= 1) return progress;
    const window = (GAME.timing.poor + GAME.comboMs) / delivery.durationMs;
    return 1 + Math.min(1, (progress - 1) / window) * (BEATEN_STOP - 1);
  }
  /** The ball in flight, `progress` along it (`flightProgress`), `since` milliseconds out of his hand. */
  delivery(delivery: Delivery, progress: number, since: number) {
    this.batter.prepare(progress); this.batter.runup(1);
    // Out of his hand: the field times its split step to the ball reaching the bat.
    if (!this.released) { this.released = true; this.field.set(this.clock, this.clock + Math.max(0, 1 - progress) * delivery.durationMs); }
    this.ball.visible = this.shadow.visible = true;
    const pos = this.flight(delivery, this.flightAt(delivery, progress)); this.ball.position.set(pos.x, pos.y, pos.z);
    this.groundShadow(this.ball.position, true);
    // The streak: where the ball was a few milliseconds ago and a few before
    // that, the same span of time behind every ball. Set a share of the flight
    // apart, as the struck ball's trail is, the fastest ball's streak covered two
    // frames of its travel and the eye saw it jump from frame to frame.
    // Stepped back in time and then along the flight's own curve, which is not
    // the clock's: a slower ball leaves at nearly full pace and dies late.
    this.streak.forEach((dot, i) => {
      const before = since - (i + 1) * STREAK.stepMs;
      const behind = flightProgress(delivery, before);
      dot.visible = progress > 0.03 && before > 0;
      if (!dot.visible) return;
      const p = this.flight(delivery, this.flightAt(delivery, behind)); dot.position.set(p.x, p.y, p.z);
    });
    const bounce = (GAME.releaseZ - delivery.bounceZ) / (GAME.releaseZ - GAME.contactZ);
    const age = (progress - bounce) * delivery.durationMs;
    this.bounceRing.visible = age > 0 && age < 260;
    if (age > 0 && age < 120 && !this.dusted && !this.reducedMotion && this.contactFx) {
      this.dusted = true;
      this.dust.throw(new THREE.Vector3(pos.x, .03, delivery.bounceZ), this.clock, DUST);
    }
    if (this.bounceRing.visible) { this.bounceRing.position.set(pos.x, 0.037, delivery.bounceZ); this.bounceRing.scale.setScalar(1 + age / 65); (this.bounceRing.material as THREE.MeshBasicMaterial).opacity = 1 - age / 260; }
    // Nothing to do for the bowler here. His action has been running since the
    // first step of the run-up and finishes on its own clock, so how long this
    // particular ball takes to reach the bat never touches it — which is the
    // whole of the disguise a slower ball is bowled behind.
  }
  /**
   * Where along the flight the ball is met. The crease, for every stroke but
   * one: the charge goes down the pitch to it and meets it a stride and a
   * half short of where it would otherwise have arrived.
   */
  private static meetsAt(charging: boolean) {
    return charging ? 1 - CHARGE_MEETS_AT / (GAME.releaseZ - GAME.contactZ) : 1;
  }
  /** How far along its flight the ball the bat was swung at is met, when that is short of the crease without a charge. */
  private meeting = 1;
  swing(shot: ShotType, now: number, delivery: Delivery, charging = false, lofted = false, sweeping = false, levelled = false, version: CoverVersion = 2, meets = 1, spinCut = false, spinPull = false, helicopter = false) {
    this.meeting = charging ? 1 : meets;
    const contact = this.flight(delivery, charging ? GameScene.meetsAt(true) : meets);
    this.batter.swing(shot, now, contact.x, contact.y, contact.z, charging, lofted, sweeping, levelled, version, spinCut, spinPull, helicopter);
  }
  hit(outcome: ShotOutcome, shot: ShotType | undefined, delivery: Delivery, now: number) {
    this.streak.forEach(dot => dot.visible = false);
    this.hitStart = outcome.madeBatContact ? Math.max(now, this.batter.strikeAt) : now;
    this.contactDelay = this.hitStart - now;
    this.incomingPosition.copy(this.ball.position);
    this.hitOutcome = outcome;
    this.wicketBall = { kph: delivery.speedKph, yorker: delivery.style === 'YORKER', spun: delivery.style === 'OFF_SPIN' || delivery.style === 'LEG_SPIN' || delivery.style === 'ARM_BALL' };
    const p = this.flight(delivery, outcome.advance ? GameScene.meetsAt(true) : this.meeting); this.hitOrigin.set(p.x, p.y, p.z);
    this.meeting = 1;
    // Which way it goes: `sectorOf`, out of this file so the Super10 field
    // reads the same line the ball is drawn along. A ball a boundary rider
    // stopped or caught goes to him, wherever that is.
    let angle = sectorOf(outcome, shot) * Math.PI / 180;
    const caught = outcome.wicketType === 'CAUGHT';
    /**
     * A ball that hit him rather than the bat. It has spent itself on his body,
     * so it drops where he stands — it does not carry on through to the keeper,
     * which is what it used to do and what made a blow to the ribs look like a
     * ball he had simply missed.
     */
    const struckBody = !!outcome.hit;
    // Everything about where the ball goes and how long it takes lives in
    // `flightOf`, out of this file, so it can be tested without a browser.
    const flight = flightOf(outcome);
    const playedOn = outcome.wicketType === 'BOWLED' && outcome.madeBatContact;
    const toAFielder = (caught || !!outcome.dropped) && outcome.aerial;
    this.dropAt = flight.dropAt;
    this.bounceAt = flight.bounceAt;
    this.takeAt = flight.takeAt;
    this.flightMs = flight.flightMs;
    this.hitHeight = flight.height;
    // A ball going to a fielder is swept off the straight, so the take does not
    // happen directly behind the bowler where nothing can be seen of it.
    const rope = outcome.fielder;
    if ((caught || toAFielder) && Math.abs(angle) < 0.2 && !rope) angle = 0.22;
    // A ball off the body drops away on the leg side, at his feet.
    if (struckBody || outcome.padded) angle = -0.85;
    // Along the ground and into the field: never between a fielder's boots.
    // Turned the least it takes to pass him by a stride and a half, which is
    // close enough that he dives for it and it beats him.
    const along = !rope && outcome.madeBatContact && !outcome.aerial && !caught && !outcome.edged && !playedOn && !outcome.defended && !outcome.padded
      && !struckBody && !outcome.advance && flight.height < 1 && outcome.runs >= 1;
    // A four that pitches on its way to the rope — scooped, swept, hooked, or
    // skied off a stroke played to keep it down — is fielded as one along the
    // ground is once it lands: passed by a stride and a half, the man there
    // diving or chasing it to the rope. It went past the men behind the bat
    // close enough to touch while they stood and watched.
    const bounced = !rope && outcome.madeBatContact && outcome.runs === 4 && flight.bounceAt > 0 && !caught && !outcome.dropped
      && !struckBody && !outcome.advance;
    if (along || bounced) angle = this.field.clear(this.hitStart, angle, flight.distance);
    this.gathered = false; this.spillEnd = null;
    // A four stops at the boards, wherever it was hit. Its flight runs forty-
    // four metres from the bat, which is the boards straight; square they are
    // thirty-three away and behind him twenty-five, and a scooped four went on
    // through them into the stand as if it were a six.
    const reach = outcome.runs === 4 && !rope ? Math.min(flight.distance, boardsAlong(angle) - .6) : flight.distance;
    this.hitEnd.set(Math.sin(angle) * reach, flight.endY, Math.cos(angle) * reach);
    // Played on and edged are both placed rather than swept out along the
    // stroke's angle: one finishes in his own stumps, the other in the keeper's
    // gloves before the stroke is over.
    if (playedOn) this.hitEnd.set(0.1, flight.endY, -1.5);
    this.choppedOn = playedOn;
    if (outcome.edged) this.hitEnd.set(0.58, flight.endY, -1.6);
    // Up to the spinner the keeper is in the picture, squatting where that
    // edge finished: it goes into his gloves instead, and stays there.
    if (this.edgeTaken()) this.hitEnd.copy(this.keeperGloves(this.hitStart + this.flightMs));
    // The take lines up with the fielder's hands closing — see `takeAt`.
    this.takeAt = outcome.spilled ? flight.takeAt : (caught || outcome.dropped) && !outcome.edged ? 0.86 : 1;
    // An edge is taken behind the stumps with nobody in the frame: the ball
    // simply deflects off the face and dies back past him. A fielder placed
    // there stands between the camera and the batter and fills the shot.
    // Somebody goes for every other ball that goes up to the field, whether he
    // holds it or not — the fielder best placed, from where he is standing,
    // running and diving if he has to. The flight is bent to finish in his
    // hands, wherever they get to, so he is never put under it.
    const look = () => (this.ball.visible ? this.ball.position.clone() : null);
    const deadAt = this.hitStart + this.flightMs;
    if (outcome.returned && this.bowling) {
      // Back at the bowler, who holds it: the rest go home, and the flight ends in his hands once he is out of his action.
      this.field.struck(this.hitStart, deadAt, look);
      const bowler = this.bowlerAtRest(), arrives = Math.max(this.hitStart + flight.flightMs, bowler.free + 260);
      this.flightMs = arrives - this.hitStart; this.takeAt = 1;
      this.hitHeight = flight.height + Math.max(0, this.flightMs - flight.flightMs) / 1000 * 3;
      this.hitEnd.copy(this.field.bowlerCatches(bowler, arrives, look));
    } else if (rope) this.toRider(caught, flight.endY, deadAt, look, rope.how === 'saved');
    else if ((caught || outcome.dropped) && !outcome.edged) {
      const plan = this.field.struck(this.hitStart, deadAt, look, {
        angle, height: flight.endY, arrives: this.hitStart + this.flightMs * this.takeAt, dropped: !!outcome.dropped,
        visible: point => this.inShot(point),
      });
      if (plan) this.hitEnd.copy(plan.hands);
      this.catchRing.position.set(this.hitEnd.x, 0.04, this.hitEnd.z); this.catchRing.visible = true;
      // Put down on the rope: off his hands and on over it.
      if (outcome.spilled) this.spillEnd = new THREE.Vector3(...spillTo([this.hitEnd.x, this.hitEnd.y, this.hitEnd.z]));
    } else if (along || bounced) {
      this.gathered = this.field.ground(this.hitStart, deadAt, look,
        { from: this.hitOrigin.clone(), to: this.hitEnd.clone(), flightMs: this.flightMs, four: outcome.runs === 4, airborne: bounced ? flight.bounceAt : 0 },
        this.bowling ? this.bowlerAtRest() : undefined).gathered;
    } else this.field.struck(this.hitStart, deadAt, look);
    this.bounceRing.visible = false;
    if (outcome.advance) this.chargeRing.position.set(this.hitOrigin.x, 0.045, this.hitOrigin.z);
    // Under Pro Cam and Close the camera goes after it (`ballLook.ts`), from where it leaves the bat.
    this.ballFollowed = followed(outcome, Math.hypot(this.hitEnd.x - this.hitOrigin.x, this.hitEnd.z - this.hitOrigin.z));
    this.world.localToWorld(this.lookBall.copy(this.hitOrigin));
    // Hold the call back until a skied ball is taken, put down, or clears the rope.
    return { contactAt: this.hitStart, presentAt: this.hitStart + (outcome.aerial ? this.flightMs * 0.88 : 0), endAt: this.hitStart + this.flightMs };
  }
  /**
   * A ball a Super10 fielder got to. It goes along its own line to his depth,
   * and in the picture he gets across to it: a catch high on the rope, or a
   * ball collected down behind its line or stopped full length, and thrown in. Out of it — he is at deep point,
   * and the camera behind the bat sees twenty degrees either side of
   * straight — it flies out of the frame towards him, the field watches it
   * go, and the call and the side label say who.
   */
  private toRider(caught: boolean, height: number, deadAt: number, look: (t: number) => THREE.Vector3 | null, saving = false) {
    if (!this.inShot(this.hitEnd.clone().setY(1.2))) { this.field.struck(this.hitStart, deadAt, look); return; }
    if (caught) {
      const plan = this.field.struck(this.hitStart, deadAt, look, {
        angle: Math.atan2(this.hitEnd.x, this.hitEnd.z), height, arrives: this.hitStart + this.flightMs * this.takeAt, dropped: false,
        visible: () => true, at: this.hitEnd.clone().setY(height),
      });
      if (plan) this.hitEnd.copy(plan.hands);
      this.catchRing.position.set(this.hitEnd.x, 0.04, this.hitEnd.z); this.catchRing.visible = true;
      return;
    }
    // Along the ground to him: down behind it and collected, or stopped full
    // length — every save on the rope is — and thrown in to the bowler.
    const taken = this.field.fielded(this.hitStart, deadAt, look,
      { from: this.hitOrigin.clone(), to: this.hitEnd.clone(), flightMs: this.flightMs, dive: saving },
      this.bowling ? this.bowlerAtRest() : undefined);
    if (taken) { this.hitEnd.copy(taken.hands); this.gathered = true; }
    else this.field.struck(this.hitStart, deadAt, look);
  }
  /**
   * The bails leave when the ball reaches them, not on a fixed delay. Called
   * from both halves of `result` — a ball that beat the bat and a ball the
   * batter dragged back onto his own stumps both end with the timber going.
   */
  private breakBails(now: number, struck = this.ball.position.z <= 0, bowled = true) {
    if (!this.bailsBrokeAt && struck) {
      this.bailsBrokeAt = now; this.onStumps?.();
      // Bowled, the ball takes a stump with the bails, by where it hit and what it was (`stumpsDown.ts`):
      // the batched wicket is swapped for its three stumps on their own.
      this.fallen = bowled ? fallOf(this.ball.position.x, this.ball.position.y, this.wicketBall.kph, this.wicketBall.yorker, !!this.hitOutcome?.madeBatContact, this.wicketBall.spun) : null;
      const baked = this.physics ? bakedNow() : null;
      this.fallTrack = this.fallen && baked ? fallFor(baked, this.fallen) : null;
      if (this.fallen) {
        const set = this.wickets[this.ledUp ? 'led' : 'plain'];
        set.timber.forEach(mesh => mesh.visible = false);
        set.loose.forEach(group => group.visible = true);
      }
    }
    if (!this.bailsBrokeAt) return;
    const since = now - this.bailsBrokeAt, fallen = this.fallen;
    if (!fallen) {
      const flung = Math.min(1, since / 620);
      this.bails.forEach((bail, i) => {
        bail.position.z = -flung * 1.9;
        bail.position.y = Math.max(0.05, GAME.stumpHeight + 0.02 + flung * 0.9 - flung * flung * 1.6);
        bail.rotation.x = flung * 11; bail.rotation.z = flung * (i ? 5 : -5);
      });
      return;
    }
    const track = this.fallTrack;
    if (track) {
      this.bails.forEach((bail, i) => { const p = fallPose(track, 3 + i, since); bail.position.set(p.x, p.y, p.z); bail.quaternion.set(p.qx, p.qy, p.qz, p.qw); });
      this.wickets[this.ledUp ? 'led' : 'plain'].loose.forEach((group, i) => {
        const p = fallPose(track, i, since);
        group.position.set(p.x, p.y, p.z); group.quaternion.set(p.qx, p.qy, p.qz, p.qw);
      });
      return;
    }
    this.bails.forEach((bail, i) => {
      const p = bailPose(fallen, i, since, { x: i ? 0.073 : -0.073, y: GAME.stumpHeight + 0.02 });
      bail.position.set(p.x, p.y, p.z); bail.rotation.set(p.rx, p.ry, p.rz);
    });
    this.wickets[this.ledUp ? 'led' : 'plain'].loose.forEach((group, i) => {
      const p = stumpPose(fallen, i, since);
      group.position.set(STUMP_XS[i] + p.x, p.y, p.z); group.rotation.set(p.rx, 0, p.rz);
    });
  }
  /** The batter's wicket stood up again: the batched stumps back, the loose ones hidden on their marks. */
  private standStumps() {
    this.fallen = null; this.fallTrack = null;
    for (const kind of ['plain', 'led'] as const) this.wickets[kind].loose.forEach((group, i) => { group.visible = false; group.position.set(STUMP_XS[i], 0, 0); group.rotation.set(0, 0, 0); });
    this.wickets[this.ledUp ? 'led' : 'plain'].timber.forEach(mesh => mesh.visible = true);
  }
  /** How the wicket fell, for the checks: the fall and the stump it took, or null. */
  get wicketFall() { return this.fallen ? { fall: this.fallen.fall, struck: this.fallen.struck, yorker: this.fallen.yorker, baked: !!this.fallTrack } : null; }

  /**
   * A blow on the helmet. With the baked physics on, it comes off — always
   * for the blow that fells him, one in three of the others, off the ball's
   * own speed — and goes by the recording made nearest the way his head was
   * turned, from where his head was, tipping off and rocking to rest on the
   * pitch until the next ball, when he has it back on. Without them, or
   * before the recordings have come, nothing happens: the blow is his
   * routine's alone, as it always was.
   */
  helmetBlow(now: number, kph: number, felled: boolean) {
    const baked = this.physics ? bakedNow() : null;
    if (!baked || this.shed || !helmetComesOff(felled, rollOf(kph, 7), kph)) return false;
    const { helmet, head } = this.batter.helmetOff();
    // His head as the stage sees it: the stage itself is mirrored for a right-hander.
    this.world.updateWorldMatrix(true, false);
    const local = new THREE.Matrix4().copy(this.world.matrixWorld).invert().multiply(head);
    const at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
    local.decompose(at, turn, size);
    const face = new THREE.Vector3(0, 0, 1).applyQuaternion(turn);
    const yaw = Math.atan2(face.x, face.z);
    const across = rollOf(kph, 8) < .5 ? -.04 : .04, pace = Math.min(1, Math.max(0, (kph - 120) / 30));
    const track = helmetFor(baked, yaw, across, pace);
    if (!track) { this.batter.helmetOn(); return false; }
    if (helmet.parent !== this.world) this.world.add(helmet);
    helmet.visible = true;
    this.shed = { helmet, track, at: now, yaw, start: { x: at.x, y: at.y, z: at.z, qx: turn.x, qy: turn.y, qz: turn.z, qw: turn.w } };
    this.moveHelmet(now);
    return true;
  }
  private moveHelmet(now: number) {
    const shed = this.shed;
    if (!shed) return;
    const p = helmetPose(shed.track, Math.max(0, now - shed.at), shed.start, shed.yaw);
    shed.helmet.position.set(p.x, p.y, p.z); shed.helmet.quaternion.set(p.qx, p.qy, p.qz, p.qw);
    // From his own eyes it starts at the lens: out of the picture until it is clear of it, still casting its shadow.
    const layer = this.eyesOn && now - shed.at < 260 ? BODY_LAYER : 0;
    shed.helmet.traverse(o => o.layers.set(layer));
  }
  /** Back on his head, and the one on the pitch gone; and the same for his bat. */
  private helmetBack() {
    if (this.shed) this.shed.helmet.visible = false;
    this.shed = null;
    this.batter.helmetOn();
    if (this.dropped) this.dropped.bat.removeFromParent();
    this.dropped = null; this.batDropAt = 0;
    this.batter.batOn();
  }
  /** When the bat leaves his hands in a fall that lets it go (`fall`), or 0. */
  private batDropAt = 0;
  private dropped: { bat: THREE.Group; track: Track<BatKey>; at: number; yaw: number; start: Pose } | null = null;
  /**
   * The bat out of his hands: a copy where his was, its toe's tilt off
   * straight down picking the recording nearest it that keeps clear of his
   * stumps (`batFor`), turned to the way the toe pointed.
   */
  private dropBat(now: number) {
    const baked = bakedNow();
    if (!baked || this.dropped) return;
    const { bat, at: matrix } = this.batter.batOff();
    this.world.updateWorldMatrix(true, false);
    const local = new THREE.Matrix4().copy(this.world.matrixWorld).invert().multiply(matrix);
    const at = new THREE.Vector3(), turn = new THREE.Quaternion(), size = new THREE.Vector3();
    local.decompose(at, turn, size);
    const toe = new THREE.Vector3(0, -1, 0).applyQuaternion(turn);
    const tilt = Math.acos(THREE.MathUtils.clamp(-toe.y, -1, 1)), yaw = Math.atan2(toe.x, toe.z);
    const start = { x: at.x, y: at.y, z: at.z, qx: turn.x, qy: turn.y, qz: turn.z, qw: turn.w };
    const track = batFor(baked, tilt, .7, start, yaw);
    if (!track) { this.batter.batOn(); return; }
    bat.scale.copy(size);
    this.world.add(bat);
    this.dropped = { bat, track, at: now, yaw, start };
    this.moveBat(now);
  }
  private moveBat(now: number) {
    if (this.batDropAt && now >= this.batDropAt && !this.dropped) { this.batDropAt = 0; this.dropBat(now); }
    const d = this.dropped;
    if (!d) return;
    const p = dropPose(d.track, Math.max(0, now - d.at), d.start, d.yaw);
    d.bat.position.set(p.x, p.y, p.z); d.bat.quaternion.set(p.qx, p.qy, p.qz, p.qw);
  }
  /** Where the dropped bat is, for the checks. */
  get batDropped() { const d = this.dropped; return d ? { ms: Math.round(this.clock - d.at), y: +d.bat.position.y.toFixed(3), x: +d.bat.position.x.toFixed(2), z: +d.bat.position.z.toFixed(2), stumps: stumpsHit(d.track, d.start, d.yaw), tilt: d.track.key.tilt } : null; }
  /** Where the knocked-off helmet is, for the checks. */
  get helmetShed() { return this.shed ? { ms: Math.round(this.clock - this.shed.at), y: +this.shed.helmet.position.y.toFixed(3) } : null; }

  /** Where a struck ball sits at `t` through its flight; also drives the trail. */
  private struckAt(t: number, into: THREE.Vector3) {
    // Measured against the take rather than against the end of the animation, so
    // a ball with somebody under it is in his hands when his hands close and
    // waits there rather than still falling.
    if (this.choppedOn) { playedOnAt(t, this.flightMs, this.hitOrigin, into); return into; }
    const flown = Math.min(1, t / this.takeAt);
    into.lerpVectors(this.hitOrigin, this.hitEnd, flown);
    // One arc, or two with the turf in between. A ball that reaches the rope on
    // the bounce comes down inside the ground and goes on lower and flatter,
    // which is the whole of what makes it read as a four rather than a six.
    into.y += this.bounceAt > 0
      ? (flown < this.bounceAt
        ? Math.sin(flown / this.bounceAt * Math.PI) * this.hitHeight
        : Math.sin((flown - this.bounceAt) / (1 - this.bounceAt) * Math.PI) * this.hitHeight * .30)
      : Math.sin(flown * Math.PI) * this.hitHeight;
    // A dropped catch. The ball is in his hands and then it is not: past the
    // take it leaves them and goes to the turf, accelerating, just beyond him.
    if (this.dropAt > 0 && t > this.dropAt && this.spillEnd) {
      // Put down on the rope: off his hands to the turf, and on, bouncing
      // lower each time, over the rope (`spillTo`).
      const u = Math.min(1, (t - this.dropAt) / (1 - this.dropAt));
      into.lerpVectors(this.hitEnd, this.spillEnd, 1 - (1 - u) * (1 - u));
      into.y = u < SPILL_FALL
        ? THREE.MathUtils.lerp(this.hitEnd.y, 0.12, (u / SPILL_FALL) ** 2)
        : 0.12 + Math.abs(Math.sin((u - SPILL_FALL) / (1 - SPILL_FALL) * Math.PI * 3)) * 0.5 * (1 - u);
      return into;
    }
    if (this.dropAt > 0 && t > this.dropAt) {
      const fall = Math.min(1, (t - this.dropAt) / (1 - this.dropAt));
      into.y = THREE.MathUtils.lerp(this.hitEnd.y, 0.12, fall * fall);
      into.z += fall * 0.6;
    }
    return into;
  }
  result(now: number) {
    const result = this.hitOutcome; if (!result) return;
    if (now < this.hitStart) {
      const approach = 1 - (this.hitStart - now) / this.contactDelay;
      // The charge is resolved the moment it is played, with the ball still in
      // the air and the batter still in his crease, and the ball is drawn to
      // where he meets it over the whole of his run at it. Eased, so it does
      // not set off at a new pace on the frame of the swipe.
      this.ball.position.lerpVectors(this.incomingPosition, this.hitOrigin, result.advance ? THREE.MathUtils.smoothstep(approach, 0, 1) : approach);
      this.groundShadow(this.ball.position, true);
      this.trail.forEach(dot => dot.visible = false);
      this.fire.forEach(dot => dot.visible = false);
      return;
    }
    const t = Math.min(1, (now - this.hitStart) / this.flightMs);
    if (result.advance) {
      const age = now - this.hitStart;
      this.chargeRing.visible = age >= 0 && age < 760;
      this.chargeRing.scale.setScalar(1 + age / 105);
      (this.chargeRing.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.85 - age / 760);
    }
    if (result.madeBatContact || result.hit) {
      this.struckAt(t, this.ball.position);
      // A ball he did not hold, and a ball that came off the body, both finish
      // on the ground in shot rather than winking out at the end of a flight.
      // Played on, the stumps go when the ball gets there, the same as any other
      // ball that finishes in them.
      if (result.wicketType === 'BOWLED') this.breakBails(now);
      // Caught, it stays in his hands: `render` carries it with him.
      // And along the ground, it lies where it stopped until somebody picks it up.
      this.ball.visible = t < 1 || !!result.dropped || !!result.hit || (result.wicketType === 'CAUGHT' && !result.edged) || this.gathered
        || (this.edgeTaken() && this.keeperRise(now) >= KEEPER_CHEER.shown);
      // Held, it goes with his gloves as he gets up out of his crouch and throws them up.
      if (t >= 1 && this.edgeTaken()) this.ball.position.copy(this.keeperGloves(now));
      // The streak behind the ball is most of what sells a struck shot. A ball
      // off the body is not a struck shot, and a tail behind it says it was.
      this.trail.forEach((dot, i) => {
        const behind = t - (i + 1) * 0.019;
        // Not behind a ball that has stopped: the streak is for one moving.
        dot.visible = !this.blaze && !result.hit && this.ball.visible && behind > 0 && t < 1;
        if (dot.visible) this.struckAt(behind, dot.position);
      });
      // Struck with a special stroke, the ball burns instead: closer-set and
      // smaller as they go, each one breathing a little so the tail flickers.
      this.fire.forEach((dot, i) => {
        // Close enough that they overlap into one streak rather than a string
        // of beads, even on a six going away at full pelt.
        const behind = t - (i + 1) * 0.0018;
        dot.visible = !!this.blaze && this.ball.visible && behind > 0;
        if (!dot.visible) return;
        this.struckAt(behind, dot.position);
        dot.scale.setScalar(0.13 * (1 - i / 32) * (1 + 0.18 * Math.sin(now * 0.045 + i * 1.7)));
      });
    } else {
      this.trail.forEach(dot => dot.visible = false);
      this.fire.forEach(dot => dot.visible = false);
      // Carry on from where the ball actually is rather than resetting it to the
      // crease, so a beaten stroke never rewinds the delivery.
      const from = this.incomingPosition;
      if (result.wicketType === 'STUMPED' || this.gathering()) {
        // Into the keeper's gloves, and with them onto the stumps: the bails go
        // when his gloves get there (`stumping.ts`), not when the ball passes.
        const at = stumpingAt(now - this.hitStart, this.flightMs);
        const gloves = this.keeperGloves(now);
        const into = Math.min(1, (now - this.hitStart) / Math.max(1, at.take));
        if (into < 1) this.ball.position.lerpVectors(from, gloves, into * into * (3 - 2 * into));
        else this.ball.position.copy(gloves);
        const stumped = result.wicketType === 'STUMPED';
        if (stumped && at.bails) this.breakBails(now, true, false);
        // Drawn down the pitch to it and beaten, he turns for his crease and
        // is still out of it when the bails go.
        // Charged at it, the charge has taken him down the pitch already.
        if (stumped && !result.steppedOut) this.lure = STUMPING.out * (into * into * (3 - 2 * into)) - STUMPING.back * at.whip;
        // In his gloves between his knees it showed between his legs: drawn
        // again once he is on his way up with it (`keeperRise`).
        this.ball.visible = stumped ? at.rise < .5 : into < 1 || this.keeperRise(now) >= KEEPER_CHEER.shown;
        this.groundShadow(this.ball.position, this.ball.visible);
        return;
      }
      const stopZ = result.wicketType === 'LBW' ? from.z : -1.3;
      this.ball.position.set(from.x, Math.max(0.1, from.y - t * 0.3), THREE.MathUtils.lerp(from.z, stopZ, Math.min(1, t * 5)));
      // The bails leave when the ball reaches them, not on a fixed delay.
      if (result.wicketType === 'BOWLED') this.breakBails(now);
      if (result.wicketType === 'LBW') {
        this.batter.root.position.x = THREE.MathUtils.lerp(GAME.stanceX, this.hitOrigin.x - 0.13, Math.min(1, t * 8));
        this.batter.root.rotation.z = Math.sin(Math.min(1, t * 4) * Math.PI) * 0.13;
      }
      this.ball.visible = t < 0.8;
    }
    this.groundShadow(this.ball.position, this.ball.visible);
  }
  /** A high ball keeps a wide, faint shadow under it so its flight stays legible. */
  private groundShadow(ball: THREE.Vector3, visible: boolean) {
    this.shadow.position.set(ball.x, 0.03, ball.z);
    this.shadow.scale.setScalar(1 + Math.max(0, ball.y) * 0.22);
    (this.shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0.07, 0.35 - Math.max(0, ball.y) * 0.021);
    this.shadow.visible = visible;
  }
  /**
   * The walk-on (`IntroReel.ts`): `film` from `now` on the game's clock, or
   * null to put it away and hand the camera, the batter and the bowler back.
   * `introAt` pins its clock to one moment, for the checks.
   */
  walkOn(now: number | null, film: Film | 'arrive' = 'bat', style: WalkStyle = 'carry', angle: ArrivalAngle = 'behind') {
    if (now === null) {
      if (!Number.isFinite(this.introFrom)) return;
      this.introFrom = -Infinity; this.introPinned = null;
      this.batter.stage(null); this.batter.sweep(null);
      this.cinematic(null);
      return;
    }
    this.introFrom = now; this.introPinned = null; this.introFilm = film;
    // The new batter's arrival (`arrival.ts`): the walk tracked, then onto the game's view.
    // It opens on a cut, so the wicket is tidied away under it: the bails back on, the ball gone, the field on its marks.
    if (film === 'arrive') { this.reset(); this.batter.walkStyle = style; this.cinematic(at => arrivalCamera(this.introClock(at), this.homeView, angle)); return; }
    // The duel is framed on where he stands at the top of his mark, as the
    // stage has him: he is mirrored back on his own inside it, so his own
    // position is the other side of the stumps from where he is drawn.
    this.scene.updateMatrixWorld(true);
    const { x, y, z } = this.world.worldToLocal(this.bowler.root.getWorldPosition(new THREE.Vector3())), mark = [x, y, z] as const;
    this.cinematic(at => introCamera(film, this.introClock(at), this.homeView, mark, this.world.scale.x));
  }
  introAt(t: number | null) { this.introPinned = t; }
  private introFrom = -Infinity;
  private introPinned: number | null = null;
  private introFilm: Film | 'arrive' = 'bat';
  private introClock(now: number) { return this.introPinned ?? now - this.introFrom; }
  /**
   * A film's camera in place of the game's (`ShotReel.ts`): asked each frame
   * where to stand, in the game's frame, and handed the ball where it is now
   * (or was last drawn), so it can follow it. Mirrored with the ground for a right-hander. Null puts
   * the game's own camera back where it was.
   */
  private cinema: ((now: number, ball: readonly [number, number, number] | null) => CameraPose) | null = null;
  cinematic(view: ((now: number, ball: readonly [number, number, number] | null) => CameraPose) | null) {
    this.cinema = view;
    if (!view) {
      this.resize();
      this.sizeBall(1);
    }
  }
  render(now: number) {
    // A new innings starts the game's clock again from nought, and every plan
    // the field has is timed on the old one: put them back on their marks.
    if (now + 1 < this.clock) this.field.home();
    this.clock = now;
    this.crowd?.update(now);
    this.bursts.update(now);
    const frame = this.show?.update(now, this.reducedMotion, this.bowling);
    if (frame) this.arena?.update(now, frame, this.reducedMotion);
    if (this.ledUp) this.led.update(now, this.bailsBrokeAt ? now - this.bailsBrokeAt : -1, this.reducedMotion);
    if (Number.isFinite(this.introFrom)) {
      const t = this.introClock(now), film = this.introFilm;
      this.batter.stage(t, film); this.batter.sweep(film === 'arrive' ? null : introSweep(film, t));
    }
    this.flood(now);
    this.batter.update(now);
    this.moveHelmet(now); this.moveBat(now);
    const eyes = this.eyesOn;
    // Into his eyes or out of them (a moment cutting to Close and back): the lens and the pose set again.
    if (eyes !== this.eyesWere) { this.eyesWere = eyes; if (!this.cinema) this.resize(); }
    this.batter.firstPerson(eyes);
    // Nothing nearer the lens than a forearm is drawn from his eyes (`PRO_CAM.near`).
    const near = eyes ? PRO_CAM.near : .1;
    if (this.camera.near !== near) { this.camera.near = near; this.camera.updateProjectionMatrix(); }
    if (this.lure) this.batter.root.position.z = GAME.stanceZ + this.lure;
    this.field.update(now);
    if (this.keeper.root.visible) this.keeper.show(this.keeperAt(now));
    // Held, the ball goes where his hands go: through the slide, and up with
    // him when he stands.
    const held = this.field.held(now);
    if (held && this.ball.visible) { this.ball.position.copy(held); this.groundShadow(this.ball.position, true); }
    this.traceBat(now);
    // Fielding the ball he bowled: driven by his plan, standing in his holder.
    const bowling = this.field.bowlerRoutine();
    if (bowling && now >= bowling.actions[0].start) showBody(this.bowlerHolder, this.bowler.figure, bowling.at(now));
    else if (this.bowling) {
      // Anchor the action's clock to how far into the run-up the game already
      // is, rather than to the frame this happened to be noticed on: started a
      // frame late, the arm reaches the top a frame after the ball has gone.
      if (!Number.isFinite(this.actionStartedAt)) this.actionStartedAt = now - this.runupProgress * GAME.runupMs;
      this.bowler.animate(now - this.actionStartedAt);
    }
    const outcome = this.hitOutcome, since = now - this.hitStart;
    // A skied ball shakes the same whatever it becomes, so the camera cannot
    // give the result away before the fielder has settled under it.
    const power = !this.reducedMotion && outcome && since >= 0
      ? outcome.advance ? 0.062 : outcome.aerial ? 0.020 : outcome.runs === 6 ? 0.030 : outcome.runs === 4 ? 0.017 : outcome.isWicket ? 0.022 : 0
      : 0;
    const shake = power * Math.max(0, 1 - since / (outcome?.advance ? 620 : 300));
    if (this.cinema) {
      // Where the ball is, or was last drawn: a camera following it keeps looking where it went.
      const ball = [this.ball.position.x, this.ball.position.y, this.ball.position.z] as const;
      const { eye, at, fov } = this.cinema(now, ball), side = this.world.scale.x;
      this.camera.position.set(eye[0] * side + Math.sin(now * 0.085) * shake, eye[1] + Math.sin(now * 0.13) * shake * 0.6, eye[2]);
      this.camera.lookAt(at[0] * side, at[1], at[2]);
      if (this.camera.fov !== fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
      // The ball is drawn three times its size so it reads from behind the
      // batter; a film's camera comes far nearer than that, so it is drawn
      // smaller the nearer it is, down to near its own size, the trail with it.
      const near = Math.min(1, Math.max(.4, this.camera.position.distanceTo(this.world.localToWorld(this.ball.position.clone())) / 10));
      this.sizeBall(near);
    } else {
      if (eyes) {
        this.eyesView(now);
        // Followed out into the field, the ball is drawn bigger the further it goes, up to the classic view's size.
        const far = !!this.lookPhase && this.ball.visible;
        if (far) this.sizeBall(Math.min(1 / PRO_CAM.ball, Math.max(1, this.camera.position.distanceTo(this.world.localToWorld(this.lookPoint.copy(this.ball.position))) / 6)));
        else if (this.sizedFar) this.sizeBall(1);
        this.sizedFar = far;
      } else if (this.ballLook.on && (this.view === 'close' || this.inMoment)) this.closeFollow(now);
      else if (this.ballLook.on && this.view === 'dynamic' && performance.now() >= this.stillUntil) this.classicFollow(now);
      else {
        const [x, y] = this.playView.eye;
        this.camera.position.x = x;
        this.camera.position.y = y;
      }
      this.camera.position.x += Math.sin(now * 0.085) * shake;
      this.camera.position.y += Math.sin(now * 0.13) * shake * 0.6;
      // Pushed in on a ball well hit, and let back out (`pushAt`). Only the
      // picture: who goes for the ball is judged from a camera of its own.
      // In proportion to the lens: the broadcast camera's is an eighth of the classic one's.
      const push = outcome && this.pushBy ? this.pushBy * pushAt(since) * this.homeFov / this.homeView.fov : 0;
      if (push > 0 || this.pushed) {
        this.pushed = push > 0;
        this.camera.fov = this.homeFov - push; this.camera.updateProjectionMatrix();
      }
    }
    this.dust.update(now); this.chips.update(now);
    if (this.polished) {
      // His boots where they are drawn this frame, in the stage's own (mirrored) frame.
      this.batter.root.updateWorldMatrix(true, true);
      this.contact.place(this.batter.soles.map(sole => { const at = this.world.worldToLocal(sole); return { x: at.x, z: at.z, height: at.y }; }));
    }
    this.sky.mesh.position.copy(this.camera.position);
    if (this.sky.cover !== this.cover.to) {
      const k = Math.min(1, Math.max(0, (now - this.cover.at) / COVER_MS));
      this.clouding(THREE.MathUtils.lerp(this.cover.from, this.cover.to, k * k * (3 - 2 * k)), k >= 1);
    }
    this.mute.value = Math.max(muteAt(now - this.celebratedAt, this.celebratedFor), powerAt(now - this.poweredAt));
    this.batter.drape(); this.bowler.figure.drape(); if (this.keeper.root.visible) this.keeper.figure.drape();
    for (const fielder of this.field.fielders) if (fielder.root.visible) fielder.figure.drape();
    if (this.cut) this.drawCutout();
    this.renderer.render(this.scene, this.camera);
    this.performanceReadout?.update(this.renderer);
  }
  inspectBatter() { return this.batter.inspect(); }
  /**
   * Where the bowler will be standing, and how, once his follow-through is
   * over — and when that is. The ball he has just bowled may be his to field.
   */
  private bowlerAtRest() {
    this.bowler.animate(ACTION_MS);
    const rest = bodyOf(this.bowler.figure.posed, this.bowler.root.position.x, this.bowler.root.position.z);
    // Back to where he really is this frame.
    this.bowler.animate(this.clock - this.actionStartedAt);
    return { rest, free: this.actionStartedAt + ACTION_MS };
  }

  /** Whether the field is back on its marks, so the next ball can be bowled. */
  get fieldSettled() { return this.field.settled(this.clock); }
  /** The drawn man going for a catch this ball, by his place among the marks `super10Field` was given. */
  get catcher() { return this.field.catcher; }
  /**
   * The ball, its shadow, its streak and the bounce out of sight for this
   * frame: a replay shows the stroke from the swing, and the ball only once
   * the bat meets it (`Game.replayFrame`).
   */
  hideBall() {
    this.ball.visible = this.shadow.visible = this.bounceRing.visible = false;
    this.streak.forEach(dot => dot.visible = false); this.dust.stop();
  }
  /**
   * The wicketkeeper, in a helmet (`wearHelmet`). Stood back to pace, the game's
   * own camera stands where he would be, so in play he is drawn only in the
   * spinner's overs, when he is up: squatting outside off stump, level with
   * the stumps (`KEEPER_UP`), clear of the lens's line to the batter, moving
   * across to take a ball that beats the bat. A film's camera — a replay, the
   * catch and stumping cameras — puts him in whoever is bowling (`keeperIn`).
   * Crouched until the ball has been played and standing up out of it after.
   */
  private readonly keeper = (() => {
    const keeper = new Fielder(undefined, { connected: true }); keeper.figure.keep();
    keeper.root.scale.setScalar(KEEPER_SCALE);
    return keeper;
  })();
  keeperIn(on: boolean) { this.keeperFilmed = on; this.placeKeeper(); }
  /** A film's camera wants him (`keeperIn`); the spinner's overs have him in the game's own picture as well. */
  private keeperFilmed = false;
  private placeKeeper() {
    this.keeper.root.visible = this.keeperFilmed || this.spinning || this.facing;
    if (this.keeper.root.visible) this.keeper.show(this.keeperAt(this.clock));
  }
  /**
   * A ball that beat the bat with the keeper up: it goes into his gloves, not
   * on past him, he having moved across to it. Not one that hit the stumps or
   * the pad in front of them.
   */
  private gathering() {
    const result = this.hitOutcome;
    return this.spinning && !!result && !result.madeBatContact && !result.hit && result.wicketType !== 'BOWLED' && result.wicketType !== 'LBW';
  }
  /** An edge caught behind with the keeper up: it finishes in his gloves, not on through him. */
  private edgeTaken() { return this.spinning && !!this.hitOutcome?.edged; }
  private keeperAt(now: number): Body {
    const up = this.spinning;
    const home = { x: up ? KEEPER_UP.x : .45, z: up ? KEEPER_UP.z : -11, heading: 0 };
    const since = this.hitOutcome ? now - this.hitStart : -Infinity;
    // Across to the ball's line by the time it reaches him.
    const gather = this.gathering() ? Math.min(1, Math.max(0, since / Math.max(1, stumpingAt(0, this.flightMs).take))) : 0;
    const spot = { ...home, x: THREE.MathUtils.lerp(home.x, this.incomingPosition.x, gather * gather * (3 - 2 * gather)) };
    // Down on his haunches, knees wide, gloves together low between them (`keepingPose`).
    const crouch = keepingPose(this.keeper.figure.root);
    const stand = readyPose(.45);
    const body = (pose: typeof crouch, at = spot): Body => ({ ...at, pitch: 0, anchor: pose.hip.clone(), pose });
    // Stumped: he stays down, gathers it, lunges and whips the bails off with
    // both gloves, and only then stands (`stumping.ts`). His hands are in his
    // own frame, which with no turn is the field's less where he squats.
    if (this.hitOutcome?.wicketType === 'STUMPED') {
      const { whip, rise } = stumpingAt(since, this.flightMs);
      const lunged = { ...spot, z: spot.z + STUMPING.lunge };
      const strike = keepingPose(this.keeper.figure.root);
      strike.hip.set(0, .56, 0); strike.chest.set(-.08, .56 + .4, .3);
      strike.rightFoot.set(.3, .1, .3); strike.kneesOut = .5;
      // In his own frame, which is drawn at `KEEPER_SCALE`: the stumps are further off in it.
      const toStumps = -lunged.z / KEEPER_SCALE, across = -lunged.x / KEEPER_SCALE, top = (GAME.stumpHeight - .02) / KEEPER_SCALE;
      strike.leftHand.set(across - .06, top, toStumps - .02);
      strike.rightHand.set(across + .06, top, toStumps - .02);
      strike.headPitch = .15;
      const down = mixBodies(body(crouch), body(strike, lunged), whip);
      return mixBodies(down, body(stand, lunged), rise);
    }
    const rising = this.keeperRise(now);
    // An edge held: up out of his crouch with both gloves thrown up over his
    // head, the ball in them, then down to his sides as the batter goes.
    if (this.edgeTaken()) {
      const cheer = readyPose(.15);
      cheer.leftHand.set(-.19, cheer.hip.y + 1.04, .1); cheer.rightHand.set(.19, cheer.hip.y + 1.04, .1);
      cheer.headPitch = -.35;
      const lowered = Math.min(1, Math.max(0, (since - this.flightMs - KEEPER_CHEER.lowerFrom) / KEEPER_CHEER.lowerMs));
      return mixBodies(mixBodies(body(crouch), body(cheer), rising), body(stand), lowered * lowered * (3 - 2 * lowered));
    }
    return mixBodies(body(crouch), body(stand), rising);
  }
  /**
   * How far up out of his crouch the keeper is, 0 to 1, eased: a ball he took
   * gets him up once it is in his gloves, one struck as soon as it is. Down
   * there his gloves are between his knees, and the ball in them showed
   * between his legs to the camera behind him, so it is drawn only once he is
   * on his way up (`KEEPER_CHEER.shown`).
   */
  private keeperRise(now: number) {
    const since = this.hitOutcome ? now - this.hitStart : -Infinity;
    const from = this.gathering() ? stumpingAt(0, this.flightMs).take + 250 : this.edgeTaken() ? this.flightMs + KEEPER_CHEER.after : 120;
    const rising = Math.min(1, Math.max(0, (since - from) / (this.edgeTaken() ? KEEPER_CHEER.upMs : 520)));
    return rising * rising * (3 - 2 * rising);
  }
  /** Between his gloves, out on the field, as `keeperAt` has them: where a ball he has taken is. */
  private keeperGloves(now: number) {
    const body = this.keeperAt(now), base = new THREE.Vector3(body.x, 0, body.z);
    // He is drawn at `KEEPER_SCALE` about his spot, and his gloves with him.
    return onField(body, body.pose.leftHand).add(onField(body, body.pose.rightHand)).multiplyScalar(.5).sub(base).multiplyScalar(KEEPER_SCALE).add(base);
  }
  /**
   * Where the keeper stands in the picture, a box round him in its pixels, or
   * null when he is not drawn: for the coach card that tells of him
   * (`KEEPER_STEP`). From his joints as `keeperAt` has them, at his scale,
   * his helmet's crown above his chest and his boots under his feet.
   */
  keeperOnScreen() {
    if (!this.keeper.root.visible) return null;
    const { width, height } = this.renderer.getSize(this.screenSize);
    this.world.updateWorldMatrix(true, false);
    this.camera.updateMatrixWorld();
    const body = this.keeperAt(this.clock), base = new THREE.Vector3(body.x, 0, body.z);
    const { pose } = body;
    const crown = pose.chest.clone().add(new THREE.Vector3(0, .5, 0));
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const point of [pose.hip, crown, pose.leftFoot, pose.rightFoot, pose.leftHand, pose.rightHand]) {
      const field = onField(body, point).sub(base).multiplyScalar(KEEPER_SCALE).add(base);
      const p = this.world.localToWorld(field).project(this.camera);
      const x = (p.x + 1) / 2 * width, y = (1 - p.y) / 2 * height;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    // His joints, not his outline: the shoulders, the pads and the boots stand a little past them.
    const pad = (x1 - x0) * .18;
    return { x: x0 - pad, y: y0, w: x1 - x0 + pad * 2, h: y1 - y0 + pad };
  }
  /** How far down the pitch a batter about to be stumped has come, metres (`STUMPING.out`). */
  private lure = 0;
  /** When the stumping's take and bails fall, on the game's clock, for the camera that watches it. */
  stumpingTimes() {
    const at = stumpingAt(0, this.flightMs);
    return { take: this.hitStart + at.take, bails: this.hitStart + at.take + STUMPING.whipFrom + STUMPING.whipMs * STUMPING.bailsAt };
  }
  /** The field back on its marks at once, as a replay's cut finds it and leaves it. */
  homeField() { this.field.home(); }
  /** How far the man furthest from his mark is from it, in metres, for the checks: nobody walks to a new field. */
  get fieldAway() { return Math.max(0, ...this.field.state(this.clock).fielders.map(f => f.home)); }
  /** Whether the bowler is signalling a field change, for the checks. */
  get signalling() { const routine = this.field.bowlerRoutine(); return !!routine && routine.actions[routine.current(this.clock)].name === 'Signalling'; }
  /** The batter tapping his bat down between balls, which the bowler waits out. */
  get batterTapping() { return this.batter.tapping; }
  /** The field as of the last frame, for `field-check.mjs`. */
  get fieldState() {
    const state = this.field.state(this.clock);
    const hands = state.hands ? new THREE.Vector3(...state.hands) : null;
    return { ...state, ball: this.ball.visible ? this.ball.position.toArray().map(v => +v.toFixed(3)) : null, inShot: hands ? this.inShot(hands) : null };
  }
  /**
   * Whether a point on the field is on the screen this player is holding, and
   * clear of its edges and the scoreboard: a phone held upright sees a wedge
   * of the ground a third as wide as a laptop does, and a catch is put where
   * it can be seen.
   */
  private inShot(point: THREE.Vector3) {
    if (this.everywhere) return true;
    this.world.updateMatrixWorld();
    // Judged from the game's own view whatever the camera is doing: a replay
    // tells the scene the same ball again under its own camera, and the man
    // who goes for it must be the one who went for it the first time.
    // And from the classic view under any camera the player watches through, so
    // the field does the same whichever it is.
    const p = this.world.localToWorld(point.clone()).project(this.cinema || (this.view !== 'classic' && this.view !== 'dynamic') ? this.judge : this.camera);
    return p.z < 1 && Math.abs(p.x) < .8 && p.y > -.7 && p.y < .55;
  }
  inspectBowler() {
    const b = this.bowler.figure.inspect();
    return { z: this.bowler.root.position.z, handY: b.hands[1][1], handZ: b.hands[1][2], hipY: b.hip[1],
      // Across the pitch, in the stage's frame: where he runs in, and where the ball leaves his hand.
      x: this.bowlerHolder.scale.x * this.bowler.root.position.x, releaseX: this.releaseX, side: this.bowlerSide };
  }
  dispose() {
    this.performanceReadout?.dispose();
    this.resizeObserver.disconnect();
    const geometries = new Set<THREE.BufferGeometry>(); const mats = new Set<THREE.Material>();
    this.scene.traverse(object => { if (object instanceof THREE.Mesh) {
      if (object instanceof THREE.InstancedMesh) object.dispose();
      geometries.add(object.geometry); (Array.isArray(object.material) ? object.material : [object.material]).forEach(m => mats.add(m));
    } });
    // The shared character primitives outlive any one scene; the rest is ours.
    // That now covers the figures too — bowler and fielders are built from one
    // set of geometries and one set of materials, and freeing either would take
    // them out from under the next scene to be built.
    Object.values(SHAPES).forEach(shape => geometries.delete(shape));
    FIGURE_ASSETS.shapes.forEach(shape => geometries.delete(shape));
    FIGURE_ASSETS.materials.forEach(material => mats.delete(material));
    // The sky's own, and what was painted for the ground.
    geometries.delete(this.sky.mesh.geometry); mats.delete(this.sky.mesh.material as THREE.Material); this.sky.dispose();
    this.environment.dispose(); this.textures.forEach(t => t.dispose()); this.wornPitch?.dispose();
    geometries.forEach(g => g.dispose()); mats.forEach(m => m.dispose()); forgetMaterials(); this.renderer.dispose();
  }
}

/** The stroke `?actions=1` plays for each: the one each follows in an innings. */
const REHEARSED: Record<AfterBall, [ShotType, number, boolean, boolean]> = {
  admire: ['COVER_LONG_OFF', .54, false, false], watch: ['STRAIGHT', .54, true, false], twirl: ['LEG', 1.1, false, false],
  brush: ['LEG', .48, false, true], shadow: ['COVER_LONG_OFF', .54, false, false], scrub: ['COVER_LONG_OFF', .54, false, false],
  sky: ['COVER_LONG_OFF', .54, false, false], lean: ['STRAIGHT', .54, false, false], down: ['COVER_LONG_OFF', .54, false, false],
  ribs: ['DEFEND', .54, false, false], sting: ['DEFEND', .54, false, false], dazed: ['DEFEND', .54, false, false],
};
