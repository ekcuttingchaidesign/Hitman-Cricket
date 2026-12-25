// Offline rig contact sheet: every stroke sampled across its own clock from a
// chosen camera, tiled into one canvas for frame-by-frame review. Dev tool.
import { REVERSE_MEETS_AT, REVERSE_TOTAL_MS, SCOOP_MEETS_AT, SCOOP_TOTAL_MS } from './entities/scoops';
import * as THREE from 'three';
import { ON_MEETS_AT } from './entities/onDrive';
import { SWEPT_MEETS_AT } from './entities/sweep';
import { Batter, CHARGE_MEETS_AT, HOOK_MEETS_AT, LATE_CUT_MEETS_AT, ON_DRIVE_MEETS_AT, PULL_MEETS_AT, STROKE_DURATION_MS } from './entities/Batter';
import { GAME } from './config/gameplay';
import { ARRIVE, ARRIVE_HEADING } from './game/arrival';

const params = new URLSearchParams(location.search);
const shot = params.get('shot') ?? 'STRAIGHT';
const view = params.get('view') ?? 'side';
// `?times=0,110,230` samples those moments, in one row, rather than the whole clock.
const times = params.get('times')?.split(',').map(Number).filter(Number.isFinite);
const COLS = times?.length || 6, ROWS = times ? 1 : 3, TILE = 300;
const canvas = document.createElement('canvas');
canvas.width = COLS * TILE; canvas.height = ROWS * TILE;
canvas.id = 'sheet';
document.body.append(canvas);
const ctx = canvas.getContext('2d')!;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(TILE, TILE); renderer.setPixelRatio(1);
const scene = new THREE.Scene(); scene.background = new THREE.Color('#16211f');
scene.add(new THREE.HemisphereLight(0xffffff, 0x53634a, 2.6));
const key = new THREE.DirectionalLight(0xffedda, 2.2); key.position.set(-3, 6, -1); scene.add(key);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(10, 12), new THREE.MeshStandardMaterial({ color: 0x6f7a55, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
scene.add(new THREE.GridHelper(10, 20, 0x9aa88c, 0x5e6b52));

const batter = new Batter(); scene.add(batter.root);
const camera = new THREE.PerspectiveCamera(38, 1, .1, 60);
const focus = new THREE.Vector3(GAME.stanceX, .95, GAME.stanceZ + (shot.endsWith('CHARGE') ? .75 : .2));
// side  = square of the wicket on the off side, the reference recording's view
// front = from the bowler, down the pitch
// leg   = square on the leg side
const eye = view === 'front' ? new THREE.Vector3(GAME.stanceX - .1, 1.25, GAME.stanceZ + 4.6)
  : view === 'leg' ? new THREE.Vector3(GAME.stanceX - 4.4, 1.35, GAME.stanceZ + .3)
  : new THREE.Vector3(GAME.stanceX + 4.4, 1.35, GAME.stanceZ + .3);
camera.position.copy(eye); camera.lookAt(focus);

const ballFor = (s: string): {shot: 'STRAIGHT'|'COVER_LONG_OFF'|'LEG'|'SQUARE_CUT'|'LONG_ON'|'SCOOP'|'REVERSE_SCOOP'|'HOOK'|'LATE_CUT'; x: number; y: number; lofted?: boolean; sweeping?: boolean; levelled?: boolean; spinCut?: boolean; version?: 1 | 2 | 3 | 5} => s === 'PULL' ? { shot: 'LEG' as const, x: -.30, y: 1.12 }
  : s === 'SLOG_SWEEP' ? { shot: 'LEG' as const, x: 0, y: .48, sweeping: true }
  : s === 'FLAT_SWEEP' ? { shot: 'LEG' as const, x: 0, y: .48, levelled: true, version: 5 }
  : s === 'SQUARE_DRIVE' ? { shot: 'COVER_LONG_OFF' as const, x: .42, y: .30 }
  : s === 'COVER' ? { shot: 'COVER_LONG_OFF' as const, x: .16, y: .48, version: 1 as const }
  : s === 'CHARGE' ? { shot: 'STRAIGHT' as const, x: 0, y: .54 }
  : s === 'COVER_CHARGE' ? { shot: 'COVER_LONG_OFF' as const, x: 0, y: .54 }
  : s === 'ON_CHARGE' ? { shot: 'LONG_ON' as const, x: 0, y: .54 }
  : s === 'CUT' ? { shot: 'SQUARE_CUT' as const, x: .40, y: .92 }
  : s === 'SPIN_CUT' ? { shot: 'SQUARE_CUT' as const, x: 0, y: .54, spinCut: true }
  : s === 'SPIN_CUT_V2' ? { shot: 'SQUARE_CUT' as const, x: 0, y: .54, spinCut: true, version: 1 as const }
  : s === 'SPIN_CUT_V2_OFF' ? { shot: 'SQUARE_CUT' as const, x: .42, y: .54, spinCut: true, version: 1 as const }
  : s === 'SPIN_CUT_LEG' ? { shot: 'SQUARE_CUT' as const, x: -.19, y: .54, spinCut: true }
  : s === 'HOOK' ? { shot: 'HOOK' as const, x: .42, y: 1.134 }
  : s === 'LATE_CUT' ? { shot: 'LATE_CUT' as const, x: .30, y: .56 }
  : s === 'LATE_CUT_OFF' ? { shot: 'LATE_CUT' as const, x: .14, y: .56 }
  : s === 'HOOK_OFF' ? { shot: 'HOOK' as const, x: .14, y: 1.134 }
  : s === 'LOFTED' ? { shot: 'STRAIGHT' as const, x: 0, y: .54, lofted: true }
  : s === 'ON_LOFT' ? { shot: 'LONG_ON' as const, x: -.2, y: .54, lofted: true }
  : s === 'ON_DRIVE' ? { shot: 'LONG_ON' as const, x: -.2, y: .54 }
  : s === 'SCOOP' ? { shot: 'SCOOP' as const, x: -.07, y: .54 }
  : s === 'REVERSE_SCOOP' ? { shot: 'REVERSE_SCOOP' as const, x: .28, y: .54 }
  : { shot: 'STRAIGHT' as const, x: 0, y: .54 };

const spec = ballFor(shot);
const total = spec.shot === 'SCOOP' ? SCOOP_TOTAL_MS : spec.shot === 'REVERSE_SCOOP' ? REVERSE_TOTAL_MS : STROKE_DURATION_MS;
const frames = COLS * ROWS;
ctx.fillStyle = '#0d1413'; ctx.fillRect(0, 0, canvas.width, canvas.height);
for (let i = 0; i < frames; i++) {
  // Bias the sampling towards the active stroke: the recovery is not the part
  // under review, so it gets the last few tiles rather than half the sheet.
  // The charge is under review end to end — approach, hit and finish — so it
  // is sampled evenly instead.
  const age = times ? times[i] : shot.endsWith('CHARGE') || shot.endsWith('SCOOP') ? i / (frames - 1) * total
    : i / (frames - 1) <= .75 ? (i / (frames - 1)) / .75 * 620 : 620 + ((i / (frames - 1)) - .75) / .25 * (total - 620);
  if (shot === 'ARRIVE') {
    // The new batter's arrival on its own clock (`?times=` or evenly to his guard), the camera on his hips:
    // side on to his walk from its right (`side`), from in front of him (`front`) or behind (`back`).
    const t = times ? times[i] : i / (frames - 1) * ARRIVE.total;
    batter.walkStyle = (params.get('arrivewalk') ?? 'carry') as typeof batter.walkStyle;
    batter.reset(); batter.stage(t, 'arrive'); batter.update(t); batter.drape();
    batter.root.updateMatrixWorld(true);
    const hip = new THREE.Vector3(...batter.inspect().hip as [number, number, number]).add(batter.root.position);
    const ahead = new THREE.Vector3(Math.sin(ARRIVE_HEADING), 0, Math.cos(ARRIVE_HEADING)), right = new THREE.Vector3(ahead.z, 0, -ahead.x);
    const look = new THREE.Vector3(hip.x, .85, hip.z);
    camera.position.copy(look).addScaledVector(view === 'front' ? ahead : view === 'back' ? ahead.clone().negate() : right, 4.4).setY(1.3);
    camera.lookAt(look); renderer.render(scene, camera);
    const col = i % COLS, row = Math.floor(i / COLS);
    ctx.drawImage(renderer.domElement, col * TILE, row * TILE);
    ctx.fillStyle = '#d8f0c8'; ctx.font = '600 15px monospace';
    ctx.fillText(`${Math.round(t)}ms`, col * TILE + 8, row * TILE + 20);
    continue;
  }
  batter.reset(); batter.prepare(1); batter.update(0);
  batter.swing(spec.shot, 0, spec.x, spec.y, GAME.contactZ + (shot.endsWith('CHARGE') ? CHARGE_MEETS_AT : spec.levelled ? SWEPT_MEETS_AT : spec.shot === 'LONG_ON' ? (spec.lofted ? ON_DRIVE_MEETS_AT : ON_MEETS_AT) : spec.shot === 'HOOK' ? HOOK_MEETS_AT : spec.shot === 'SCOOP' ? SCOOP_MEETS_AT : spec.shot === 'REVERSE_SCOOP' ? REVERSE_MEETS_AT : shot === 'PULL' ? PULL_MEETS_AT : spec.shot === 'LATE_CUT' ? LATE_CUT_MEETS_AT : spec.spinCut ? (spec.version === 1 ? -.22 : -.18) : 0), shot.endsWith('CHARGE'), spec.lofted ?? false, spec.sweeping ?? false, spec.levelled ?? false, spec.version ?? 2, spec.spinCut ?? false);
  batter.update(age);
  batter.drape(); renderer.render(scene, camera);
  const col = i % COLS, row = Math.floor(i / COLS);
  ctx.drawImage(renderer.domElement, col * TILE, row * TILE);
  ctx.fillStyle = '#d8f0c8'; ctx.font = '600 15px monospace';
  ctx.fillText(`${Math.round(age)}ms`, col * TILE + 8, row * TILE + 20);
}
ctx.fillStyle = '#ffe9a8'; ctx.font = '700 17px monospace';
ctx.fillText(`${shot} — ${view}`, 8, canvas.height - 10);
document.title = 'ready';
