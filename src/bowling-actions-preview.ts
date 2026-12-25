/**
 * Every bowling action in the game, listed and played: the page behind
 * `bowling-actions.html`, bundled by `scripts/bowler-artifact.mjs`. The game's
 * own `Bowler` on the game's own clock, one action at a time or two side by
 * side on the same millisecond. The ball after release is a sample one on the
 * game's trajectory; nothing here is bowled at anybody.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ACTION_MS, Bowler, DEATH_ACTION, DEATH_ACTION_V2, EXPRESS_ACTION, LEFT_ARM_ACTION, PACE_ACTION, PACE_ACTION_V2, PHASES, SEAM_ACTION, EXPRESS_ACTION_V3, SLING_ACTION_V2, SPIN_ACTION_V2, SPIN_ACTION_V3, SPIN_ACTION_V4, type ActionStyle } from './entities/Bowler';
import { SEAM, seamFlight } from './entities/fastBowling';
import { LEFT } from './entities/leftArmFast';
import { RAPID } from './entities/rapidFast';
import { SLING } from './entities/slingFast';
import { LEG_SPIN } from './entities/legSpin';
import { OFF_SPIN } from './entities/offSpin';
import { DEATH } from './entities/deathFast';
import { ballPosition, drawnAt, flightProgress } from './game/DeliveryTrajectory';
import type { Delivery } from './game/types';
import { GAME } from './config/gameplay';
import { buildWicket } from './scene/wicket';

const RELEASE = GAME.runupMs;
type Pose = [string, number];
interface Action { style: ActionStyle; spin?: boolean; name: string; flight: number; still: number; poses: Pose[]; where: string; look: string }

const at = (part: number) => Math.round(part * RELEASE);
const usual = (extra: Pose[] = [], fold = 1000): Pose[] => ([
  ['Run-in', 200], ['Leap', at(PHASES.BOUND) + 90], ['Back foot', at(PHASES.BACK_FOOT)], ['Front foot', at(PHASES.FRONT_FOOT)],
  ['Release', RELEASE], ['Follow-through', fold], ['Run-off', 1500], ...extra,
] as Pose[]).sort((a, b) => a[1] - b[1]);

const ACTIONS: Record<string, Action> = {
  left: {
    style: LEFT_ARM_ACTION, name: 'Fast bowler v2, left-arm', flight: 575, still: LEFT.point,
    poses: [['Run-in', 200], ['Ball lifted', LEFT.carry], ['Leap', LEFT.bound], ['Front arm up', LEFT.point], ['Back foot', LEFT.back], ['Front foot', LEFT.brace], ['Release', LEFT.release], ['Fold', LEFT.fold], ['Follow-through', LEFT.trail], ['Run-off', LEFT.recover]],
    where: "Every mode, in about half the fast bowler's overs, in place of the old v2. One over is always one bowler.",
    look: 'The only left-armer. He lifts the ball beside his head while the other hand is still low, leaps tall with the front arm straight up, then falls well away to his right as the left arm comes over. After the ball he folds deep, with the right arm flung up behind him.',
  },
  astra: {
    style: SEAM_ACTION, name: "Fast bowler v1, Astra's", flight: 575, still: SEAM.point,
    poses: [['Run-in', 200], ['Gather', SEAM.gather], ['Leap', SEAM.bound], ['Back foot', SEAM.back], ['Front arm up', SEAM.point], ['Front foot', SEAM.brace], ['Release', SEAM.release], ['Fold', SEAM.fold], ['Follow-through', SEAM.trail], ['Run-off', SEAM.recover]],
    where: "Every mode, in about half the fast bowler's overs, in place of the old v1. In Super10 he bowls the swing and seam overs.",
    look: 'The hands gather low and rise past the face into the leap. The front arm reaches high, the front leg braces, and the straight bowling arm comes over the top before he folds forward over the front knee. Set beside the old v1, he goes through the ball faster and folds much deeper.',
  },
  pace: {
    style: PACE_ACTION, name: 'Old fast bowler v1', flight: 575, still: at(PHASES.BACK_FOOT), poses: usual(),
    where: "Replaced by Astra's. Kept here to compare.",
    look: "The game's first action. He leaps, turns side-on, comes over the braced front leg, folds and runs on four strides down the pitch.",
  },
  pace2: {
    style: PACE_ACTION_V2, name: 'Old fast bowler v2', flight: 575, still: at(PHASES.BOUND) + 90, poses: usual(),
    where: 'Replaced by the left-armer. Kept here to compare.',
    look: 'The classical side-on quick. He leans into the run, leaps much higher with the front knee driven up, lands arched back, and runs off across the pitch.',
  },
  rapid: {
    style: EXPRESS_ACTION_V3, name: 'Sling bowler v2', flight: 500, still: RAPID.point,
    poses: [['Runs in', -140], ['Sprint', 85], ['Ball up', RAPID.lift], ['Leap', RAPID.leap + 80], ['Back foot', RAPID.back], ['Front arm up', RAPID.point], ['Front leg out', RAPID.kick + 20], ['Front foot', RAPID.brace], ['Release', RAPID.release], ['Fold', RAPID.fold], ['Front arm up behind', RAPID.arm], ['Lands', RAPID.land], ['Run-off', RAPID.recover]],
    where: 'Shares the sling bowler\'s overs with v1, turn about: in Super10 v1 bowls the 5th and v2 the 9th; in a Test Marathon every other sling over is v2\'s. Just as quick.',
    look: 'He sprints in leaning forward, both arms pumping. The ball goes up beside his head, his hands meet by his chin and the right knee drives up into a high leap. The front arm goes straight up and then straight at the batter as the front leg is thrown out ahead. The arm comes over high and straight, and he folds until his back is level, the other arm up behind him.',
  },
  sling2: {
    style: SLING_ACTION_V2, name: 'Sling bowler v1', flight: 500, still: SLING.release,
    poses: [['Runs in', -210], ['Run-in', 20], ['Ball low', SLING.swing], ['Leap', SLING.bound], ['Side-on', SLING.turn], ['Front arm up', SLING.point], ['Front foot', SLING.brace], ['Arm coming round', SLING.level], ['Release', SLING.release], ['Fold', SLING.fold], ['Back leg up', SLING.kick], ['Lands', SLING.land], ['Pulls up', SLING.stop]],
    where: 'Test Marathon, from the 11th over, as the express bowler. Super10, over 5. Shares the overs with v2, turn about.',
    look: 'The ball hangs low and wide as he runs. He turns past side-on in the leap until his back shows, slings a straight arm round while the body falls far to his left. The back leg then kicks up hip high.',
  },
  sling: {
    style: EXPRESS_ACTION, name: 'Old sling bowler', flight: 500, still: at(.95), poses: usual(),
    where: 'Not in the game any more. Kept here to compare.',
    look: 'The arm comes round rather than over, leaning well out, while the body tilts away to his left. After the ball he spins round instead of folding.',
  },
  death2: {
    style: DEATH_ACTION_V2, name: 'Death bowler v2', flight: 600, still: 480,
    poses: [['Runs in', -104], ['Ball in both hands', 152], ['Arm swings out', DEATH.swing], ['Arm up', DEATH.high], ['Leap', DEATH.hop + 40], ['Back foot', DEATH.back], ['Full circle', DEATH.whirl], ['Front leg up', DEATH.kick], ['Front foot', DEATH.brace], ['Release', DEATH.release], ['Fold', DEATH.fold], ['Front arm up', DEATH.arm], ['Lands', DEATH.land], ['Arm out', DEATH.flare]],
    where: 'Super10 overs 8 and 10, and the Super Knockout final over, in place of the old one.',
    look: 'He runs in with the ball in both hands at his belly. The ball arm swings out wide and up before the leap, straight, with the other arm straight out at the batter. Then the front leg goes up in front of him and the ball arm comes once all the way round. After the ball he folds right over, back leg and front arm up behind.',
  },
  death: {
    style: DEATH_ACTION, name: 'Old death bowler', flight: 600, still: 540, poses: usual([['Arm loop', 430]]),
    where: 'Replaced by v2. Kept here to compare.',
    look: 'A short, choppy run. The ball arm swings out wide and up, both arms go high through a low hop, then the arm makes one full straight circle to the ball.',
  },
  spin3: {
    style: SPIN_ACTION_V3, spin: true, name: 'Spinner v1, leg-spin', flight: 930, still: LEG_SPIN.cocked,
    poses: [['Walks in', 112], ['Ball by the ear', LEG_SPIN.cocked], ['Hop', LEG_SPIN.hop], ['Back foot', LEG_SPIN.back], ['Front arm up', LEG_SPIN.point], ['Front foot', LEG_SPIN.brace], ['Release', LEG_SPIN.release], ['Fold', LEG_SPIN.fold], ['Back leg up', LEG_SPIN.kick], ['Lands', LEG_SPIN.land], ['Walks off', LEG_SPIN.walk]],
    where: "Every mode, in about half the spinner's overs, in place of the old v1.",
    look: 'He walks in with the ball curled up beside his ear and the other hand held across his chest. A small hop, a deep crouch side-on, then a high straight arm. After the ball the back leg kicks up above his hips and the front arm flies up behind him.',
  },
  spin4: {
    style: SPIN_ACTION_V4, spin: true, name: 'Spinner v2, off-spin', flight: 930, still: OFF_SPIN.point,
    poses: [['Walks in', 100], ['Hands by the face', OFF_SPIN.cocked], ['Hop', OFF_SPIN.hop + 50], ['Back foot', OFF_SPIN.back], ['Front leg out', OFF_SPIN.point], ['Front foot', OFF_SPIN.brace], ['Release', OFF_SPIN.release], ['Fold', OFF_SPIN.fold], ['Steps through', OFF_SPIN.through], ['Swung round', OFF_SPIN.turned], ['Walks off', OFF_SPIN.land + 100]],
    where: "Every mode, in the other half of the spinner's overs, in place of the old v2.",
    look: 'Both hands come up to his face with the right elbow high, and the right knee lifts out to the side. He turns until his back shows, the front arm folded over his head and the front leg swung out. After the ball he pivots right round to his left.',
  },
  spin: {
    style: PACE_ACTION, spin: true, name: 'Old spinner v1', flight: 930, still: at(PHASES.FRONT_FOOT), poses: usual(),
    where: 'Replaced by the leg-spinner. Kept here to compare.',
    look: "The fast bowler's v1 action off the spinner's short run. He stops after the ball instead of running on.",
  },
  spin2: {
    style: SPIN_ACTION_V2, spin: true, name: 'Old spinner v2', flight: 930, still: 330, poses: usual(),
    where: 'Replaced by the off-spinner. Kept here to compare.',
    look: 'The leg-spinner. The ball is cocked beside his right ear, he hops, bowls with a high arm, then pitches over the front leg with the back leg kicked up behind.',
  },
};

const $ = <E extends HTMLElement = HTMLElement>(s: string) => document.querySelector<E>(s)!;
const all = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const press = (group: string, on: (el: HTMLElement) => boolean) => all(group).forEach(el => el.setAttribute('aria-pressed', String(on(el))));

// The ground, mirrored as `GameScene`'s is, so he is the right-armer the batter faces.
const stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x15211f); scene.fog = new THREE.Fog(0x15211f, 26, 60);
scene.add(new THREE.HemisphereLight(0xf2f6ff, 0x4a5a40, 1.9));
const sun = new THREE.DirectionalLight(0xffe9d2, 2.6);
sun.position.set(5, 11, 11); sun.target.position.set(0, 0, 19); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .01;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 10, bottom: -8, near: 1, far: 34 });
const rim = new THREE.DirectionalLight(0x9fc4ff, 1.1); rim.position.set(-4, 5, 28);
scene.add(sun, sun.target, rim);
const world = new THREE.Group(); world.scale.x = -1; scene.add(world);
const flat = (w: number, d: number, x: number, z: number, color: number, y: number) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; world.add(m);
};
flat(120, 120, 0, 10, 0x2f5a3a, 0);
for (let i = -7; i < 8; i += 2) flat(4, 80, i * 4, 10, 0x35643f, .002);
flat(3.05, 22.4, 0, 9.35, 0xb9a477, .004);
for (const [stumps, toward] of [[0, 1], [18.7, -1]]) {
  flat(3.66, .05, 0, stumps + toward * GAME.creaseZ, 0xf6f3ea, .007); flat(2.64, .05, 0, stumps, 0xf6f3ea, .007);
  for (const x of [-1.32, 1.32]) flat(.05, 2.44, x, stumps + toward * (GAME.creaseZ - .62), 0xf6f3ea, .007);
}
buildWicket(world, GAME.stumpHeight, 0); buildWicket(world, GAME.stumpHeight, 18.7);
const ball = new THREE.Mesh(new THREE.SphereGeometry(.037, 20, 14), new THREE.MeshStandardMaterial({ color: 0xc0341c, roughness: .5 }));
ball.castShadow = true; world.add(ball);

/** One bowler and the action he is bowling. */
class Man {
  readonly bowler = new Bowler();
  id = '';
  private origin = new THREE.Vector3();
  constructor() {
    world.add(this.bowler.root);
    this.bowler.root.traverse(o => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  }
  get from() { return -this.bowler.lead; }
  take(id: string, round: boolean) {
    const a = ACTIONS[id]; this.id = id;
    this.bowler.spinner(!!a.spin); this.bowler.action(a.style); this.bowler.round(round);
    this.origin = this.bowler.releaseOrigin();
  }
  /** Put him, and his ball, at `ms`, and nobody else. */
  show(ms: number, round: boolean) {
    this.bowler.animate(ms); this.bowler.figure.drape();
    const a = ACTIONS[this.id], since = ms - RELEASE;
    ball.visible = since >= 0 && since <= a.flight;
    if (!ball.visible) return;
    const delivery = { style: a.spin ? 'LEG_SPIN' : 'FAST', baseTargetX: a.spin ? -.12 : 0, finalTargetX: a.spin ? .12 : 0, bounceZ: GAME.bounceZ, rise: a.spin ? .8 : GAME.rise, durationMs: a.flight, round } as Delivery;
    const k = flightProgress(delivery, since);
    const p = this.bowler.studied ? seamFlight(delivery, k, this.origin) : round ? drawnAt(delivery, k, this.origin.x) : ballPosition(delivery, k);
    ball.position.set(p.x, p.y, p.z);
  }
  hips() { return new THREE.Vector3(-this.bowler.root.position.x, 0, this.bowler.root.position.z); }
}
const men = [new Man(), new Man()];
const only = (man: Man) => men.forEach(m => { m.bowler.root.visible = m === man; });

// Eyes measured from his hips, on the screen's own axes: he runs towards -z.
const VIEWS: Record<string, [number, number, number]> = {
  front: [-1.6, .5, -6.6], batter: [-.2, .75, -10.5], side: [7, .35, 0], other: [-7, .35, 0], behind: [.6, .9, 6.8], high: [3.4, 5.4, -3.2],
};
const LOOK = 1.12;
const camera = new THREE.PerspectiveCamera(26, 1, .05, 200);
const controls = new OrbitControls(camera, renderer.domElement);
controls.maxPolarAngle = Math.PI * .497; controls.minDistance = 2; controls.maxDistance = 26; controls.enablePan = false;
controls.addEventListener('change', () => { dirty = true; });

let id = 'rapid', versus = '', round = false, view = 'front', follow = true;
let ms = 0, speed = .5, playing = true, dirty = true, previous = performance.now(), hold = 0;
const lastHips = new THREE.Vector3();
function place(name: string) {
  view = name; men[0].show(ms, round); lastHips.copy(men[0].hips());
  controls.target.copy(lastHips).setY(LOOK);
  camera.position.copy(controls.target).add(new THREE.Vector3(...VIEWS[name]));
  controls.update(); press('[data-view]', b => b.dataset.view === name); dirty = true;
}

/** One still, off the same renderer, onto a small canvas. */
const lens = new THREE.PerspectiveCamera(16, 1, .05, 200);
function still(canvas: HTMLCanvasElement, action: string, t: number, eye: [number, number, number]) {
  const w = canvas.width, h = canvas.height, man = men[1];
  man.take(action, false); only(man); man.show(t, false); ball.visible = false;
  const look = man.hips().setY(1.13);
  lens.aspect = w / h; lens.position.copy(look).add(new THREE.Vector3(...eye)); lens.lookAt(look); lens.updateProjectionMatrix();
  renderer.setScissorTest(false); renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.setViewport(0, 0, w, h);
  renderer.render(scene, lens);
  canvas.getContext('2d')!.drawImage(renderer.domElement, 0, 0, w, h);
}
function restore() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  if (versus) men[1].take(versus, round);
  dirty = true;
}

function draw() {
  const W = stage.clientWidth, H = stage.clientHeight, panes = versus ? 2 : 1, w = W / panes;
  men[0].show(ms, round);
  const hips = men[0].hips();
  if (follow) { const by = hips.clone().sub(lastHips); camera.position.add(by); controls.target.add(by); }
  lastHips.copy(hips);
  controls.update();
  camera.aspect = w / H;
  // Kept wide enough for his arms where a pane is narrow.
  camera.fov = Math.max(26, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(11)) / camera.aspect)));
  camera.updateProjectionMatrix();
  renderer.setScissorTest(true);
  for (let i = 0; i < panes; i++) {
    const man = men[i]; only(man); man.show(ms, round);
    const by = i && follow ? man.hips().sub(hips) : new THREE.Vector3();
    camera.position.add(by); camera.updateMatrixWorld();
    renderer.setViewport(i * w, 0, w, H); renderer.setScissor(i * w, 0, w, H);
    renderer.render(scene, camera);
    camera.position.sub(by); camera.updateMatrixWorld();
  }
}

const scrub = $<HTMLInputElement>('#scrub'); scrub.max = String(ACTION_MS);
const poseAt = (t: number) => ACTIONS[id].poses.reduce((k, p, i) => t >= p[1] ? i : k, 0);
function read() {
  scrub.value = String(Math.round(ms));
  $('#phase').textContent = ACTIONS[id].poses[poseAt(ms)][0]; $('#time').textContent = `${Math.round(ms)} ms`;
  all('.frame').forEach((f, i) => f.classList.toggle('on', i === poseAt(ms)));
}
function play(on: boolean) { playing = on; hold = 0; $('#play').textContent = on ? 'Pause' : 'Play'; }
function seek(t: number) { play(false); ms = Math.max(men[0].from, Math.min(ACTION_MS, t)); dirty = true; }

function choose(next: string, first = false) {
  id = next; const a = ACTIONS[id];
  if (versus === id) versus = '';
  men[0].take(id, round);
  press('[data-action]', b => b.dataset.action === id);
  { const list = $('#list'), card = $(`[data-action="${id}"]`); list.scrollLeft = card.offsetLeft - list.offsetLeft - 40; }
  $('#name').textContent = a.name; $('#where').textContent = a.where; $('#look').textContent = a.look;
  const frames = $('#frames');
  frames.replaceChildren(...a.poses.map(([name, t]) => {
    const b = document.createElement('button'); b.className = 'frame'; b.type = 'button';
    const c = document.createElement('canvas'); c.width = 264; c.height = 320; c.setAttribute('aria-hidden', 'true');
    still(c, id, t, [9.6, .3, -1.2]);
    const s = document.createElement('span'), n = document.createElement('b'), i = document.createElement('i');
    n.textContent = name; i.textContent = `${t} ms`; s.append(n, i); b.append(c, s);
    b.onclick = () => seek(t); return b;
  }));
  frames.scrollLeft = 0;
  if (!first) { try { history.replaceState(null, '', `#${id}`); } catch { /* a frame that will not */ } }
  compare(versus); ms = men[0].from; scrub.min = String(ms); hold = 0; place(view);
}
function compare(next: string) {
  versus = next; restore();
  const select = $<HTMLSelectElement>('#versus');
  select.replaceChildren(new Option('Nobody', ''), ...Object.entries(ACTIONS).filter(([k]) => k !== id).map(([k, a]) => new Option(a.name, k)));
  select.value = versus;
  $('#left').textContent = versus ? ACTIONS[id].name : ''; $('#right').textContent = versus ? ACTIONS[versus].name : '';
  stage.classList.toggle('two', !!versus);
}

for (const b of all('[data-action]')) {
  still(b.querySelector('canvas')!, b.dataset.action!, ACTIONS[b.dataset.action!].still, [-4.2, .3, -9.2]);
  b.onclick = () => { choose(b.dataset.action!); play(true); stage.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); };
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
$<HTMLSelectElement>('#versus').onchange = e => compare((e.target as HTMLSelectElement).value);
$('#play').onclick = () => { if (!playing && ms >= ACTION_MS) ms = men[0].from; play(!playing); };
$('#back').onclick = () => seek(Math.round(ms) - 10); $('#fwd').onclick = () => seek(Math.round(ms) + 10);
scrub.oninput = () => seek(+scrub.value);
all('[data-speed]').forEach(b => { b.onclick = () => { speed = +b.dataset.speed!; press('[data-speed]', o => o === b); }; });
all('[data-view]').forEach(b => { b.onclick = () => place(b.dataset.view!); });
all('[data-side]').forEach(b => { b.onclick = () => { round = b.dataset.side === 'round'; men[0].take(id, round); if (versus) men[1].take(versus, round); press('[data-side]', o => o === b); place(view); }; });
$('#follow').onclick = () => { follow = !follow; $('#follow').setAttribute('aria-pressed', String(follow)); if (follow) place(view); };
addEventListener('keydown', e => {
  if (e.target instanceof HTMLSelectElement || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); $('#play').click(); }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); seek(Math.round(ms) + (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 50 : 10)); }
});
const asked = () => location.hash.slice(1);
addEventListener('hashchange', () => { if (asked() in ACTIONS && asked() !== id) choose(asked()); });

choose(asked() in ACTIONS ? asked() : id, true);
if (reduced) seek(SEAM.point);
new ResizeObserver(restore).observe(stage);

function frame(now: number) {
  const dt = Math.min(64, now - previous); previous = now;
  if (playing) {
    if (ms < ACTION_MS) ms = Math.min(ACTION_MS, ms + dt * speed);
    else if ((hold += dt) > 700) { ms = men[0].from; hold = 0; }
    dirty = true;
  }
  if (dirty) { dirty = false; draw(); read(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
