/**
 * An unlinked page for looking at the batting rig, one stroke at a time.
 *
 * Isolated from `Game`: it builds a `Batter` and a floor and nothing else, so
 * inspecting a pose cannot submit a score, play music, or touch analytics. It
 * is not linked from the game and exists to be opened directly.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Batter, CHARGE_CLOCK, CHARGE_CONTACT_MS, CHARGE_MEETS_AT, DEFENCE_FRONT_CONTACT_MS, DEFENCE_FRONT_MEETS_AT, HOOK_HOLD_MS, PULL_CONTACT_MS, PULL_HEIGHT, PULL_LOAD_MS, PULL_MEETS_AT, REVERSE_CLOCK, REVERSE_CONTACT_MS, SCOOP_CLOCK, SCOOP_CONTACT_MS, SLOG_CLOCK, SLOG_MEETS_AT, SQUARE_DRIVE_CONTACT_MS, STROKE_CONTACT_MS, STROKE_DURATION_MS, SWEEP_CONTACT_MS } from './entities/Batter';
import { ADVANCE, GAME } from './config/gameplay';
import type { ShotType } from './game/types';

interface Play {
  label: string; shot: ShotType; ballX: number; ballY: number; charging?: boolean; lofted?: boolean; sweeping?: boolean;
  levelled?: boolean;
  phases: readonly (readonly [string, number])[];
  note: string;
}
const DRIVE_PHASES = [['Contact', STROKE_CONTACT_MS], ['Extension', 220], ['Carry', 310], ['Finish', 410], ['Recovery', 700]] as const;
const PLAYS: Record<string, Play> = {
  scoop: {
    label: 'Scoop (new)', shot: 'SCOOP', ballX: -.07, ballY: .54,
    phases: [['Across and down', SCOOP_CLOCK.set], ['Contact', SCOOP_CLOCK.contact], ['Through', SCOOP_CLOCK.through], ['Carry', SCOOP_CLOCK.carry], ['Upright', SCOOP_CLOCK.finish], ['Back across', SCOOP_CLOCK.hold], ['Recovery', SCOOP_CLOCK.across]],
    note: 'From a net session filmed from the off side and from behind the stumps. He gets out of the ball\u2019s way first: the back foot across to the off side and the front foot opened, square to the bowler on a wide base outside the line, and the bat down early in front of him. At the ball it is laid back almost flat, pointing at the bowler with the face up \u2014 a ramp \u2014 and the ball is ridden off it over his leg-side shoulder to fine leg. Then the bat lifts toe first without turning in his hands until it stands upright in front of the front shoulder, the hands at his chin, held while he watches it go. Played off the down-and-to-leg swipe with the meter full at a ball on middle or leg.',
  },
  reverseScoop: {
    label: 'Reverse scoop (new)', shot: 'REVERSE_SCOOP', ballX: .28, ballY: .54,
    phases: [['Out to leg', REVERSE_CLOCK.flip], ['Backlift and stride', REVERSE_CLOCK.lift], ['Down on the knee', REVERSE_CLOCK.down], ['Contact', REVERSE_CONTACT_MS], ['Through', REVERSE_CLOCK.through], ['Up and back', REVERSE_CLOCK.carry], ['Upright', REVERSE_CLOCK.finish], ['Recovery', REVERSE_CLOCK.hold]],
    note: 'From a net session filmed from the bowler\u2019s end, and played as a left-hander would play it. The bat swings out to the leg side outside him and up beside the front shoulder, the hands out in front and his chest open to the bowler, while the front foot strides a long way out to the off and the leg stretches. The back knee goes down as the bat comes past his legs, and the ball is met out beside the front knee with the arms long, the blade level and pointing out to the off, the face open to the sky. It follows the ball up and back over the slips to stand upright out in front of him with the face to the keeper, held on the knee with the leg stretched out. Played off the down-and-to-off swipe with the meter full at a ball on or outside off.',
  },
  charge: {
    label: 'Advance charge (new)', shot: 'STRAIGHT', ballX: 0, ballY: .54, charging: true,
    phases: [['Skip', CHARGE_CLOCK.skip], ['Plant', CHARGE_CLOCK.plant], ['Contact', CHARGE_CONTACT_MS], ['Extension', CHARGE_CLOCK.through], ['Carry', CHARGE_CLOCK.carry], ['Over', CHARGE_CLOCK.over], ['Finish', CHARGE_CLOCK.finish], ['Unwrap', CHARGE_CLOCK.unwrap], ['Walking back', 1000]],
    note: 'Rebuilt from the two recordings. Watch 0–200 ms: the back foot skips up to the front one, then the front foot strides out a stride and a half down the pitch while the bat goes up to the sky over the back shoulder. From there it is a lofted straight drive on the move — met on the full level with the front pad, arms opening out straight up the ground, the blade climbing up over the front shoulder into a wrap with the hands high beside the helmet and the toe hanging down behind his back. The red marker is a stride and a half short of the crease, because that is where he meets it. Play it at match speed and he hits it in three tenths of a second; in the game the clock runs at two thirds speed from the swipe.',
  },
  coverCharge: {
    label: 'Advance charge over cover (new)', shot: 'COVER_LONG_OFF', ballX: 0, ballY: .54, charging: true,
    phases: [['Skip', CHARGE_CLOCK.skip], ['Plant', CHARGE_CLOCK.plant], ['Contact', CHARGE_CONTACT_MS], ['Extension', CHARGE_CLOCK.through], ['Carry', CHARGE_CLOCK.carry], ['High finish', 580], ['Down', 760], ['Walking back', 1000]],
    note: 'The same walk at the ball as the straight charge — skip, stride, bat to the sky — and a different shot from the ball onwards, built from the two cover recordings. The face is opened to cover at contact with the body still closed, the arms extend out towards extra cover with the blade climbing, and the finish is held with the hands together above the helmet and the bat pointing to the sky over the off shoulder. Played off the cover swipe with the meter full; six over extra cover.',
  },
  onCharge: {
    label: 'Advance charge over long-on (new)', shot: 'LONG_ON', ballX: 0, ballY: .54, charging: true,
    phases: [['Skip', CHARGE_CLOCK.skip], ['Plant', CHARGE_CLOCK.plant], ['Contact', CHARGE_CONTACT_MS], ['Extension', CHARGE_CLOCK.through], ['Carry', CHARGE_CLOCK.carry], ['Over', CHARGE_CLOCK.over], ['Finish', CHARGE_CLOCK.finish], ['Unwrap', CHARGE_CLOCK.unwrap], ['Walking back', 1000]],
    note: 'The same walk at the ball, then the mirror of the shot over cover up to the carry, built from the third recording: the face closed towards mid-on at contact, the arms extended out that way with the blade climbing. It finishes the way the straight charge does — over the top and wrapped over the front (left) shoulder, hands high beside it, toe hanging down behind his back — facing mid-on. Played off the long-on swipe with the meter full; six a little squarer than long-on.',
  },
  sweep: {
    label: 'Slog sweep (new)', shot: 'LEG', ballX: 0, ballY: .48, sweeping: true,
    phases: [['Lunge', SLOG_CLOCK.lift], ['Down', SLOG_CLOCK.down], ['Contact', SWEEP_CONTACT_MS], ['Through', SLOG_CLOCK.through], ['To leg', SLOG_CLOCK.carry], ['Beside his head', SLOG_CLOCK.over], ['Finish', SLOG_CLOCK.finish], ['Up again', SLOG_CLOCK.up]],
    note: 'Rebuilt from a broadcast recording in three angles. A long lunge down the pitch with the bat high behind the back shoulder, the back knee going down; the hands come down by the back hip, then out in front of him with the arms long, and the bat sweeps through flat out in front of the front pad, met further down the pitch than any drive, a long way from his body. Then it keeps going round: at the bowler at chest height, up and out over the leg side with the hands out that way, upright beside his head, over the top and down behind it, the chest turned square to the leg side. The swing turns the face, never his wrists. Perfect timing is six over midwicket; good is a four that pitches once before the rope.',
  },
  flat: {
    label: 'Flat sweep (new)', shot: 'LEG', ballX: 0, ballY: .48, levelled: true,
    phases: [['Down on it', 130], ['Contact', SWEEP_CONTACT_MS], ['Through', 390], ['Round', 470], ['Finish', 560], ['Up again', 750]],
    note: 'The orthodox sweep: the slog\u2019s ball and the slog\u2019s body, with no meter and no arc. Put it beside the slog sweep and scrub them together \u2014 everything below the hands is the same stroke, and the difference is the blade, which is held level from contact all the way round instead of climbing over the shoulder. A level blade cannot lift the ball, so this one never goes up: it is four, three, two or one along the ground to square leg, on timing alone. Miss it and the pads are all that is behind the bat.',
  },
  square: {
    label: 'Square drive (new)', shot: 'COVER_LONG_OFF', ballX: .44, ballY: .40,
    phases: [['Contact', SQUARE_DRIVE_CONTACT_MS], ['Flat extension', 240], ['Turn over', 330], ['High finish', 430], ['Recovery', 700]],
    note: 'The off-side drive at a wide, full ball. Watch 130–240 ms: the arms come out straight and punch square with the blade still hanging under them, and only then does it turn over.',
  },
  straight: {
    label: 'Straight drive — four', shot: 'STRAIGHT', ballX: 0, ballY: .54, phases: DRIVE_PHASES,
    note: 'The checked one. Same ball and same contact as the six below; the hands finish high in front of the chest with the blade pointing up the ground after the ball, over a braced front leg.',
  },
  lofted: {
    label: 'Straight drive — six (lofted)', shot: 'STRAIGHT', ballX: 0, ballY: .54, lofted: true, phases: DRIVE_PHASES,
    note: 'Middled: the blade keeps climbing through the line, the chest opens right up, the back foot comes off and the bat finishes over the front shoulder. Played when the timing is perfect — the same rule that scores it as six.',
  },
  onLofted: {
    label: 'On drive — six (lofted, new)', shot: 'LONG_ON', ballX: -.20, ballY: .54, lofted: true, phases: DRIVE_PHASES,
    note: 'Middled, from a broadcast recording: the same ball and the same contact as the on drive below, then the arms open out towards long-on with the blade climbing, the hands keep going up and across to the leg side, and the finish is both arms straight above the helmet with the bat to the sky over the front shoulder, back foot on its toe. Played when the timing is perfect — the same rule that scores it as six. No slow motion: it is a regular stroke.',
  },
  cover: {
    label: 'Cover drive', shot: 'COVER_LONG_OFF', ballX: .12, ballY: .54, phases: DRIVE_PHASES,
    note: 'Inside the square drive’s width, so the same input stays a cover drive. Its elbows now open through the ball too.',
  },
  pull: {
    label: 'Pull', shot: 'LEG', ballX: -.30, ballY: 1.12,
    phases: [['Load', PULL_LOAD_MS], ['Contact', PULL_CONTACT_MS], ['Out front', 255], ['To leg', 315], ['Wrap', 520], ['Turned', 720], ['Recovery', 1100]],
    note: 'Rebuilt from a net clip as the hook is: the bat high, the ball met out in front with the arms long and the face to the bowler, swung round flat to leg, wrapped behind his head and turned on round until his back is to the bowler.',
  },
  cut: {
    label: 'Square cut', shot: 'SQUARE_CUT', ballX: .42, ballY: .92,
    phases: [['Contact', STROKE_CONTACT_MS], ['Finish', 410], ['Recovery', 700]],
    note: 'The back-foot answer to a short, wide ball — the square drive is its front-foot counterpart. The flat face meets the ball, the arms out straight, and the back of the blade lies on the front shoulder at the wrap.',
  },
  glance: {
    label: 'Leg-side flick', shot: 'LEG', ballX: -.30, ballY: .54,
    phases: [['Contact', STROKE_CONTACT_MS], ['Finish', 410], ['Recovery', 700]], note: 'Unchanged.',
  },
  longon: {
    label: 'On drive — along the ground', shot: 'LONG_ON', ballX: -.20, ballY: .54,
    phases: [['Contact', STROKE_CONTACT_MS], ['Finish', 410], ['Recovery', 700]], note: 'Unchanged: the on drive for anything short of perfect timing — four, three, two, one.',
  },
  defend: {
    label: 'Front-foot defence', shot: 'DEFEND', ballX: 0, ballY: .54,
    phases: [['Contact', DEFENCE_FRONT_CONTACT_MS], ['Held', 400]], note: 'A long stride to the pitch of the ball, the bat straight beside the front pad, face down, top elbow up. The back-foot defence is in cover-drive.html.',
  },
};
// Square of the wicket on the off side is the angle both reference recordings
// were filmed from, so it is the one to compare against and the default.
const VIEWS: Record<string, { label: string; eye: [number, number, number]; at: [number, number, number] }> = {
  square: { label: 'Square (off side)', eye: [4.3, 1.9, .35], at: [.05, 1.12, .2] },
  bowler: { label: "Bowler's view", eye: [-.1, 1.6, 5.4], at: [0, 1.05, .2] },
  leg: { label: 'Leg side', eye: [-4.3, 1.9, .35], at: [.05, 1.05, .2] },
  high: { label: 'High three-quarter', eye: [3.4, 3.2, 3.0], at: [0, 1.0, .2] },
  grip: { label: 'Grip close-up', eye: [1.5, 1.5, 1.2], at: [.25, 1.15, .35] },
};

/** The stroke's own contact time, and the height it actually plays the ball at:
 *  everything but the two cross-bat strokes lets a high ball go over the bat. */
const contactOf = (play: Play) => play.sweeping || play.levelled ? SWEEP_CONTACT_MS
  : play.shot === 'SCOOP' ? SCOOP_CONTACT_MS : play.shot === 'REVERSE_SCOOP' ? REVERSE_CONTACT_MS
  : play.shot === 'LEG' && play.ballY > PULL_HEIGHT ? PULL_CONTACT_MS
  : play.charging ? CHARGE_CONTACT_MS
  : play.shot === 'DEFEND' ? DEFENCE_FRONT_CONTACT_MS
  : play.shot === 'COVER_LONG_OFF' && play.ballX >= .30 && play.ballY <= .70 ? SQUARE_DRIVE_CONTACT_MS
  : STROKE_CONTACT_MS;
/** How far down the pitch from the drives' point the stroke meets the ball. */
const meetsOf = (play: Play) => play.charging ? CHARGE_MEETS_AT : play.sweeping ? SLOG_MEETS_AT : play.shot === 'LEG' && play.ballY > PULL_HEIGHT ? PULL_MEETS_AT : play.shot === 'DEFEND' ? DEFENCE_FRONT_MEETS_AT : 0;
const ballHeight = (play: Play) => play.ballY > .85 && (play.shot === 'LEG' || play.shot === 'SQUARE_CUT')
  ? play.ballY : Math.min(play.ballY, .62);

const stage = document.querySelector<HTMLDivElement>('#stage')!;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
stage.append(renderer.domElement);

const scene = new THREE.Scene(); scene.background = new THREE.Color('#16211f');
scene.add(new THREE.HemisphereLight(0xffffff, 0x53634a, 2.5));
const key = new THREE.DirectionalLight(0xffedda, 2.4);
key.position.set(-3, 6, -1); key.castShadow = true; scene.add(key);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 16), new THREE.MeshStandardMaterial({ color: 0x6f7a55, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(14, 28, 0x9aa88c, 0x5b6850); grid.position.y = .002; scene.add(grid);

const batter = new Batter(); scene.add(batter.root);
// Where the ball is met, so the blade can be checked against it rather than eyeballed.
const marker = new THREE.Mesh(new THREE.SphereGeometry(.036, 16, 12), new THREE.MeshStandardMaterial({ color: 0xd43b32 }));
scene.add(marker);

const camera = new THREE.PerspectiveCamera(40, 1, .1, 80);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const shotPicker = document.querySelector<HTMLSelectElement>('#shot')!;
const viewPicker = document.querySelector<HTMLSelectElement>('#view')!;
const phaseBar = document.querySelector<HTMLDivElement>('#phases')!;
const scrub = document.querySelector<HTMLInputElement>('#scrub')!;
const playButton = document.querySelector<HTMLButtonElement>('#play')!;
const speedPicker = document.querySelector<HTMLSelectElement>('#speed')!;
const readout = document.querySelector<HTMLOutputElement>('#time')!;
const note = document.querySelector<HTMLParagraphElement>('#note')!;

for (const [value, play] of Object.entries(PLAYS)) {
  shotPicker.append(new Option(play.label, value));
}
for (const [value, view] of Object.entries(VIEWS)) {
  viewPicker.append(new Option(view.label, value));
}

let playing = true, age = 0, previous = performance.now();
const current = () => PLAYS[shotPicker.value];

function placeCamera() {
  const view = VIEWS[viewPicker.value];
  camera.position.set(GAME.stanceX + view.eye[0], view.eye[1], GAME.stanceZ + view.eye[2]);
  controls.target.set(GAME.stanceX + view.at[0], view.at[1], GAME.stanceZ + view.at[2]);
  followed = 0;
  controls.update();
}

function buildPhases() {
  phaseBar.replaceChildren();
  for (const [label, time] of current().phases) {
    const button = document.createElement('button');
    button.className = 'phase'; button.textContent = `${label} · ${time}ms`;
    button.onclick = () => { playing = false; playButton.textContent = 'Play'; age = time; };
    phaseBar.append(button);
  }
}

function restart() {
  const play = current();
  // The charge keeps travelling after the stroke, so its scrub covers the walk
  // back to the crease as well.
  scrub.max = String(play.charging ? STROKE_DURATION_MS + ADVANCE.walkBackMs : play.shot === 'LEG' && play.ballY > PULL_HEIGHT ? STROKE_DURATION_MS + HOOK_HOLD_MS : STROKE_DURATION_MS);
  batter.reset(); batter.prepare(1); batter.update(0);
  batter.swing(play.shot, 0, play.ballX, play.ballY, GAME.contactZ + meetsOf(play), play.charging ?? false, play.lofted ?? false, play.sweeping ?? false, play.levelled ?? false, play.shot === 'COVER_LONG_OFF' ? 1 : 2);
  note.textContent = play.note;
  buildPhases();
}

function frame(now: number) {
  const step = now - previous; previous = now;
  const limit = Number(scrub.max);
  if (playing) age = (age + step * Number(speedPicker.value)) % (limit + 260);
  const shown = Math.min(age, limit);
  batter.update(shown);
  scrub.value = String(Math.round(shown));

  const play = current();
  // Where the ball is, not where the blade is: a marker that rides the bat
  // proves nothing about whether the two ever met.
  marker.position.set(play.ballX, ballHeight(play), GAME.contactZ + meetsOf(play));
  marker.visible = shown <= contactOf(play) + 160;

  const pose = batter.inspect();
  const variation = pose.levelled ? 'flat sweep'
    : pose.sweeping ? 'slog sweep'
    : pose.squaring ? 'square drive'
    : pose.lofted ? 'lofted drive'
    : pose.pulling ? 'pull'
    : pose.cutting ? 'standing cut'
    : pose.charging ? 'charge'
    : 'base stroke';
  readout.textContent = `${Math.round(shown)} ms · ${variation}`;
  const phase = [...play.phases].reverse().find(([, t]) => shown >= t);
  for (const button of phaseBar.children) {
    button.classList.toggle('on', !!phase && button.textContent!.startsWith(phase[0]));
  }

  // The charge runs a metre down the pitch, so the camera goes with him —
  // eye and target together, which keeps the view the user chose.
  const follow = pose.downPitch * .8;
  camera.position.z += follow - followed; controls.target.z += follow - followed; followed = follow;
  controls.update();
  batter.drape(); renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
let followed = 0;

function resize() {
  const { clientWidth: width, clientHeight: height } = stage;
  renderer.setSize(width, height, false);
  camera.aspect = width / Math.max(1, height); camera.updateProjectionMatrix();
}

shotPicker.onchange = () => { age = 0; restart(); };
viewPicker.onchange = placeCamera;
scrub.oninput = () => { playing = false; playButton.textContent = 'Play'; age = Number(scrub.value); };
playButton.onclick = () => { playing = !playing; playButton.textContent = playing ? 'Pause' : 'Play'; };
addEventListener('resize', resize);

shotPicker.value = 'scoop';
restart(); placeCamera(); resize();
requestAnimationFrame(frame);
