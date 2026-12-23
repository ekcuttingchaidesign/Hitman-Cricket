/**
 * The heritage kits on the game's own batter (`heritage-kits.html`): a rail of
 * all eight photographed as the page opens, the one picked on the stage to be
 * turned round by a drag, in his guard, playing a drive or with his bat
 * raised, by day or under the floodlights, and from the game's own camera.
 * The stage is mirrored as the game's is, so he is right-handed. Nothing is
 * scored, sent or counted. `scripts/heritage-artifact.mjs` bundles it into one
 * HTML file.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Batter } from './entities/Batter';
import { GLOVES } from './entities/gloves';
import { GAME } from './config/gameplay';
import { buildWicket } from './scene/wicket';
import { HERITAGE_KITS, type HeritageKit } from './game/heritage-kits';

const KIT_GLOW = .3;
const scene = new THREE.Scene();
const sky = new THREE.HemisphereLight(0xfff6ea, 0x3a3a48, 1.35); scene.add(sky);
const key = new THREE.DirectionalLight(0xfff0dc, 2.5); key.position.set(-4, 7, 4); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2.6, bottom: -2, near: 1, far: 18 }); key.shadow.bias = -.0004;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xcfe0ff, 1.3); rim.position.set(4, 4, -5); scene.add(rim);
const world = new THREE.Group(); world.scale.x = -1; scene.add(world);
const floor = new THREE.MeshStandardMaterial({ color: 0x4f8f3f, roughness: 1 });
const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 72), floor); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; world.add(ground);
const strip = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 24), new THREE.MeshStandardMaterial({ color: 0xd3b683, roughness: 1 })); strip.rotation.x = -Math.PI / 2; strip.position.set(0, .004, -8); strip.receiveShadow = true; world.add(strip);
buildWicket(world, GAME.stumpHeight, 0);
const batter = new Batter(); world.add(batter.root); batter.mirrorStickers(true);

const $ = <T extends Element>(q: string) => document.querySelector<T>(q)!;
const host = $<HTMLDivElement>('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.domElement.setAttribute('role', 'img');
host.append(renderer.domElement);
const camera = new THREE.PerspectiveCamera(28, 1, .02, 120);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 1.2; controls.maxDistance = 8; controls.autoRotateSpeed = 2.4; controls.maxPolarAngle = 1.62;

/** Where the camera stands, from his middle, and the pose it is set for. */
const VIEWS: Record<string, [number, number, number]> = { front: [-3.4, .35, -1.5], back: [3.5, .35, -.5], side: [-.6, .3, 3.7], game: [-.4, 1.3, -5.6] };
type Pose = 'guard' | 'drive' | 'raised';
let view = 'back', night = false, kit: HeritageKit = HERITAGE_KITS[0], pose: Pose = 'guard';

function stand() {
  batter.reset(); batter.prepare(0); batter.update(0);
  if (pose === 'drive') { batter.swing('STRAIGHT', 0, 0, .54, GAME.contactZ, false, true, false, false, 2); batter.update(560); }
  if (pose === 'raised') { batter.celebrate(0, 'aloft'); batter.update(1800); }
  batter.drape(); world.updateMatrixWorld(true);
}
function middle() {
  const at = new THREE.Box3().setFromObject(batter.root).getCenter(new THREE.Vector3());
  at.y = pose === 'raised' ? 1.3 : .88; return at;
}
function aim(cam = camera, from = VIEWS[view]) {
  const at = middle(), eye = new THREE.Vector3(...from);
  eye.multiplyScalar(Math.max(pose === 'raised' ? 1.5 : 1, (pose === 'raised' ? 1.45 : 1) * 1.02 / Math.max(.45, cam.aspect)));
  cam.position.copy(at).add(eye); cam.lookAt(at);
  if (cam === camera) { controls.target.copy(at); controls.update(); }
}
function light() {
  batter.root.traverse(o => {
    if (!(o instanceof THREE.Mesh)) return;
    for (const m of [o.material].flat()) {
      if (!(m instanceof THREE.MeshStandardMaterial) || m.vertexColors) continue;
      if (night) { m.emissive.copy(m.color); m.emissiveIntensity = KIT_GLOW; } else { m.emissive.setHex(0); m.emissiveIntensity = 1; }
    }
  });
  const back = new THREE.Color(night ? '#0b1020' : '#a9cde8');
  scene.background = back; scene.fog = new THREE.Fog(back, 14, 40);
  floor.color.set(night ? '#2f6a35' : '#5f9c45');
  sky.intensity = night ? .95 : 1.35; key.intensity = night ? 2 : 2.5; key.color.set(night ? 0xeaf1ff : 0xfff0dc);
}
function dress(next: HeritageKit) {
  batter.wear({ shirt: next.shirt, helmet: next.helmet, trousers: next.trousers, trim: next.trim, number: next.number });
  batter.wearGloves(GLOVES.find(g => g.id === next.guard) ?? GLOVES[0]);
  batter.printKit(next.print, next.back);
}
function press(name: string, value: string) {
  for (const b of document.querySelectorAll<HTMLButtonElement>(`[data-${name}]`)) b.setAttribute('aria-pressed', String(b.dataset[name] === value));
}
function wear(next: HeritageKit) {
  kit = next; dress(kit); stand(); light(); press('kit', kit.id);
  $('#name').textContent = kit.name; $('#line').textContent = kit.line;
  $('#cloth').innerHTML = [['Shirt', kit.shirt], ['Helmet', kit.helmet], ['Trousers', kit.trousers], ['Trim', kit.trim]].map(([n, c]) => `<li><i style="background:${c}"></i>${n}<b>${c.toUpperCase()}</b></li>`).join('');
  renderer.domElement.setAttribute('aria-label', `The batter in ${kit.name}`);
}

function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(host.clientWidth, host.clientHeight, false);
  camera.aspect = host.clientWidth / Math.max(1, host.clientHeight); camera.updateProjectionMatrix();
}

/** Each kit from behind, as the game sees him, photographed for its key on the rail. */
function photograph() {
  const cam = new THREE.PerspectiveCamera(24, 3 / 4, .02, 120);
  renderer.setPixelRatio(1); renderer.setSize(240, 320, false);
  for (const k of HERITAGE_KITS) {
    dress(k); stand(); light();
    aim(cam, [2.9, .3, -2.3]);
    renderer.render(scene, cam);
    const shot = document.createElement('canvas'); shot.width = 240; shot.height = 320;
    shot.getContext('2d')!.drawImage(renderer.domElement, 0, 0);
    $(`[data-kit="${k.id}"]`).prepend(shot);
  }
}

$('#rail').innerHTML = HERITAGE_KITS.map(k => `<button data-kit="${k.id}" aria-pressed="false"><span>${k.name}</span></button>`).join('');
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-kit]')) b.onclick = () => { wear(HERITAGE_KITS.find(k => k.id === b.dataset.kit)!); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); };
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-view]')) b.onclick = () => { view = b.dataset.view!; press('view', view); aim(); };
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-pose]')) b.onclick = () => { pose = b.dataset.pose as Pose; press('pose', pose); stand(); aim(); };
for (const b of document.querySelectorAll<HTMLButtonElement>('[data-light]')) b.onclick = () => { night = b.dataset.light === 'night'; press('light', b.dataset.light!); light(); };
const spin = $<HTMLButtonElement>('#spin');
spin.onclick = () => { controls.autoRotate = !controls.autoRotate; spin.setAttribute('aria-pressed', String(controls.autoRotate)); };
addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const at = HERITAGE_KITS.indexOf(kit), next = HERITAGE_KITS[(at + (e.key === 'ArrowRight' ? 1 : -1) + HERITAGE_KITS.length) % HERITAGE_KITS.length];
  $<HTMLButtonElement>(`[data-kit="${next.id}"]`).click();
});

// The numbers' lettering first, so no photograph is taken with a stand-in for it.
void document.fonts.load('italic 900 80px Saira').catch(() => {}).then(() => {
  photograph(); resize(); new ResizeObserver(() => { resize(); }).observe(host);
  wear(kit); aim();
  (window as unknown as { __kits: object }).__kits = {
    ready: true,
    set: (id: string, v: string, p: Pose, dark = false) => { pose = p; view = v; night = dark; wear(HERITAGE_KITS.find(k => k.id === id)!); aim(); },
    /** The camera anywhere, for the checks: an eye as an offset from his shoulders. */
    look: (eye: [number, number, number]) => { const at = middle(); at.y += .3; camera.position.copy(at).add(new THREE.Vector3(...eye)); controls.target.copy(at); controls.update(); },
  };
  (function frame() { controls.update(); renderer.render(scene, camera); requestAnimationFrame(frame); })();
});
