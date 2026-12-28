// The straight drive's version two in the game's own batter, mesh against mesh:
//   node scripts/straight-drive-clearance.mjs [--supla | --pickup | --loft | --cover2 | --cover4 | --pull3 | --slog2 | --cut1 | --cut2 | --spincut1 | --spincut2 | --flick4 | --on2 | --sweep2 | --hook2 | --front2 | --back2 | --whirl2 | --charge2 | --square | --squareloft | --scoop | --reverse]
// `--supla` sweeps the Supla shot (`src/entities/supla.ts`) instead, at a stock
// ball and the fuller one on outside leg, leg and middle; `--pickup` the flick's
// other six (`src/entities/pickup.ts`) at the same; `--loft` the straight six's version
// one (`src/entities/lofted.ts`) at the same two on the lines it is hit from;
// `--cover2` and `--cover4` the cover drive's versions two and four (`src/entities/cover.ts`) the same way.
// `--pull3` the pull's version three (`src/entities/pull.ts`) at the bouncer it is played to, and `--slog2` the slog sweep's version two
// (`src/entities/slog.ts`) at the spinner's. `--cut1` and `--cut2` the square cut's two versions (`src/entities/cut.ts`), off a length, at the ribs and at a bouncer; `--spincut1` and `--spincut2` the cut off the spinner's (`src/entities/spinCut.ts`), at every line and both heights of his. `--flick4` the flick's version three (`src/entities/wristFlick.ts`), at a stock ball and the fuller one. `--square` the square drive (`src/entities/squareDrive.ts`), at a length, fuller and a yorker, and `--squareloft` the lofted one (`src/entities/loftedSquare.ts`) at the same. `--front2` and `--back2` the two defences (`src/entities/frontDefence.ts`, `backDefence.ts`), the front one down to a yorker and the back one at a bouncer too. `--scoop` and `--reverse` the two scoops (`src/entities/scoops.ts`), down to a yorker.
// Astra's sweep from the study (branch codex/straight-drive-v2) on the game's
// rig: every millisecond of the stroke at a ball on off, middle and leg, 66
// pairs of rendered surfaces tested triangle against triangle. Intended joins
// (a cuff round its own wrist, a pad round its shin, the handle in the hands)
// are not pairs. A pair that already crosses with him stood in his guard is the
// rig's, not the stroke's, and is reported but not failed; so is the helmet
// against the upper arms in the finish (`KNOWN`), which the study cleared only
// by drawing his head at 85%. Anything else fails.
import { createServer } from 'vite';
import { Box3, Ray, Vector3 } from 'three';

const KNOWN = new Set(['head×Rarm', 'head×Larm']);
const vite = await createServer({ configFile: false, optimizeDeps: { noDiscovery: true }, server: { middlewareMode: true, hmr: false, ws: false, watch: null } });
const { Batter, PUNCH_HOLD_MS, PUNCH_MEETS_AT, STROKE_DURATION_MS, STRAIGHT_V2_MEETS_AT } = await vite.ssrLoadModule('/src/entities/Batter.ts');
const { SUPLA_MEETS_AT, SUPLA_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/supla.ts');
const { PICKUP_MEETS_AT, PICKUP_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/pickup.ts');
const { LOFTED_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/lofted.ts');
const { COVER_TOTAL_MS, COVER_MEETS_AT } = await vite.ssrLoadModule('/src/entities/cover.ts');
const { PULL_V3_MEETS_AT, PULL_V3_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/pull.ts');
const { REVERSE_MEETS_AT, REVERSE_TOTAL_MS, SCOOP_MEETS_AT, SCOOP_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/scoops.ts');
const { SLOG_V2_MEETS_AT, SLOG_V2_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/slog.ts');
const { CUT_V2_MEETS_AT, CUT_V2_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/cut.ts');
const { SPIN_CUT_MEETS_AT, SPIN_CUT_V2_MEETS_AT, SPIN_CUT_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/spinCut.ts');
const { WRIST_MEETS_AT, WRIST_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/wristFlick.ts');
const { SQUARE_DRIVE_TOTAL_MS, SQUARE_MEETS_AT } = await vite.ssrLoadModule('/src/entities/squareDrive.ts');
const { LOFT_SQUARE_TOTAL_MS, LOFT_SQUARE_MEETS_AT } = await vite.ssrLoadModule('/src/entities/loftedSquare.ts');
const CLIPS = { on: await vite.ssrLoadModule('/src/entities/onDrive.ts'), sweep: await vite.ssrLoadModule('/src/entities/sweep.ts'), hook: await vite.ssrLoadModule('/src/entities/hook.ts'), whirl: await vite.ssrLoadModule('/src/entities/whirl.ts'), front: await vite.ssrLoadModule('/src/entities/frontDefence.ts'), back: await vite.ssrLoadModule('/src/entities/backDefence.ts'), punch: await vite.ssrLoadModule('/src/entities/punch.ts') };
const { STEP_OUT_MEETS_AT, STEP_OUT_TOTAL_MS } = await vite.ssrLoadModule('/src/entities/stepOut.ts');
const { GAME } = await vite.ssrLoadModule('/src/config/gameplay.ts');
await vite.close();

function tree(t) {
  const box = new Box3(); for (const x of t) box.union(x.box);
  if (t.length <= 6) return { box, triangles: t };
  const s = box.getSize(new Vector3()), a = s.x > Math.max(s.y, s.z) ? 'x' : s.y > s.z ? 'y' : 'z';
  t.sort((p, q) => p.box.min[a] - q.box.min[a]); const m = t.length >> 1;
  return { box, left: tree(t.slice(0, m)), right: tree(t.slice(m)) };
}
function refit(n) {
  if (n.triangles) { n.box.makeEmpty(); for (const t of n.triangles) n.box.union(t.box); }
  else { refit(n.left); refit(n.right); n.box.copy(n.left.box).union(n.right.box); }
}
const ray = new Ray(), hit = new Vector3();
function crosses(a, b) {
  for (let j = 0; j < 3; j++) {
    ray.origin.copy(a[j]); ray.direction.subVectors(a[(j + 1) % 3], a[j]);
    if (ray.intersectTriangle(...b, false, hit) && hit.distanceToSquared(ray.origin) <= ray.direction.lengthSq()) return true;
  }
  return false;
}
function overlap(a, b) {
  if (!a.box.intersectsBox(b.box)) return false;
  if (!a.triangles) return overlap(a.left, b) || overlap(a.right, b);
  if (!b.triangles) return overlap(a, b.left) || overlap(a, b.right);
  for (const x of a.triangles) for (const y of b.triangles)
    if (x.box.intersectsBox(y.box) && (crosses(x.points, y.points) || crosses(y.points, x.points))) return true;
  return false;
}
const PAIRS = Object.entries({
  head: 'chest Larm Rarm Lhand Rhand Lcuff Rcuff handle blade', blade: 'Larm Rarm Lcuff Rcuff Lpad Rpad pants chest Lshoe Rshoe Lhand Rhand',
  handle: 'Larm Rarm Lcuff Rcuff chest pants Lpad Rpad', Larm: 'Rarm Rcuff Rhand pants Lpad Rpad', Rarm: 'Lcuff Lhand pants Lpad Rpad',
  Lhand: 'Rhand Rcuff chest pants Lpad Rpad', Rhand: 'Lcuff chest pants Lpad Rpad', Lcuff: 'Rcuff chest pants Lpad Rpad', Rcuff: 'chest pants Lpad Rpad',
  chest: 'Lsleeve Rsleeve', Lpad: 'Rpad Rshoe', Rpad: 'Lshoe', Lshoe: 'Rshoe',
}).flatMap(([a, list]) => list.split(' ').map(b => [a, b]));

/** The surfaces of one batter, refitted to where they are drawn each time it is read. */
function surfaces(rig) {
  const parts = new Map();
  const part = (name, object, include = () => true) => {
    const updates = [], triangles = [];
    object.traverseVisible(mesh => {
      if (!mesh.isMesh) return;
      const { index, attributes: { position } } = mesh.geometry;
      const v = Array.from({ length: position.count }, () => new Vector3());
      updates.push(() => v.forEach((p, i) => p.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld)));
      for (let k = 0; k < (index?.count ?? position.count); k += 3) {
        const ids = [k, k + 1, k + 2].map(j => index ? index.getX(j) : j);
        if (include(ids)) triangles.push({ points: ids.map(j => v[j]), box: new Box3() });
      }
    });
    if (!triangles.length) throw new Error('Empty collision group ' + name);
    let root;
    parts.set(name, () => { for (const u of updates) u(); for (const t of triangles) t.box.setFromPoints(t.points); if (root) refit(root); else root = tree(triangles); return root; });
  };
  part('head', rig.head); part('blade', rig.blade); part('handle', rig.bat.children[0]); part('pants', rig.connectedTrousers.mesh);
  const jersey = rig.connectedJersey, [left, right] = [jersey.armOffset(0), jersey.armOffset(1)];
  part('chest', jersey.mesh, ids => Math.max(...ids) < left);
  for (const [i, side] of ['L', 'R'].entries()) {
    part(side + 'hand', rig.arms[i].glove); part(side + 'cuff', rig.arms[i].cuff); part(side + 'pad', rig.legs[i].pad); part(side + 'shoe', rig.legs[i].shoe);
    const start = jersey.armOffset(i), end = i ? Infinity : right;
    part(side + 'arm', jersey.mesh, ids => Math.max(...ids) >= start && Math.max(...ids) < end);
    // Not the four shoulder rings blended into the torso.
    part(side + 'sleeve', jersey.mesh, ids => Math.min(...ids) >= start + 4 * 24 && Math.max(...ids) < end);
  }
  return () => {
    rig.drape(); rig.root.updateMatrixWorld(true);
    const frame = Object.fromEntries([...parts].map(([name, read]) => [name, read()]));
    return PAIRS.filter(([a, b]) => overlap(frame[a], frame[b])).map(([a, b]) => a + '×' + b);
  };
}

const still = new Batter(); still.update(0);
const resting = new Set(surfaces(still)());
let failed = false;
const six = process.argv.includes('--supla') ? 1 : process.argv.includes('--pickup') ? 2 : 0, loft = process.argv.includes('--loft'), cover = process.argv.includes('--cover2') ? 2 : process.argv.includes('--cover4') ? 4 : 0;
const cross = process.argv.includes('--pull3') ? 'pull' : process.argv.includes('--slog2') ? 'slog' : '', scoop = process.argv.includes('--scoop') ? 'SCOOP' : process.argv.includes('--reverse') ? 'REVERSE_SCOOP' : '';
const cut = process.argv.includes('--cut2') ? 4 : process.argv.includes('--cut1') ? 3 : 0;
const spinCut = process.argv.includes('--spincut2') ? 2 : process.argv.includes('--spincut1') ? 1 : 0;
// The on drive, the orthodox sweep and the hook off slow-motion clips (`CLIP_STROKES`): [the input, its balls, where it is met, how long it runs].
const clip = { on2: ['LONG_ON', [.62, .54, .37, .14].flatMap(y => [-.42, -.14, .08].map(x => [x, y])), CLIPS.on.ON_MEETS_AT, CLIPS.on.ON_TOTAL_MS], sweep2: ['LEG', [.567, .48].flatMap(y => [-.41, -.14, 0, .14, .26].map(x => [x, y])), CLIPS.sweep.SWEPT_MEETS_AT, CLIPS.sweep.SWEPT_TOTAL_MS],
  hook2: ['HOOK', [1.134, 1.19].flatMap(y => [.14, .28, .42].map(x => [x, y])), CLIPS.hook.HOOKED_MEETS_AT, CLIPS.hook.HOOKED_TOTAL_MS],
  whirl2: ['STRAIGHT', [.19, .10, .35].flatMap(y => [-.30, -.14, 0, .17].map(x => [x, y])), CLIPS.whirl.WHIRL_MEETS_AT, CLIPS.whirl.WHIRL_TOTAL_MS],
  front2: ['DEFEND', [.54, .37, .10].flatMap(y => [-.30, 0, .30].map(x => [x, y])), CLIPS.front.BLOCKED_MEETS_AT, CLIPS.front.BLOCKED_TOTAL_MS],
  back2: ['DEFEND', [.81, 1.13].flatMap(y => [-.30, 0, .30].map(x => [x, y])), CLIPS.back.STOOD_MEETS_AT, CLIPS.back.STOOD_TOTAL_MS],
  punch2: ['COVER_LONG_OFF', [.81, 1.13].flatMap(y => [-.08, .14, .42].map(x => [x, y])), CLIPS.punch.PUNCHED_MEETS_AT, CLIPS.punch.PUNCHED_TOTAL_MS] }[process.argv.find(a => /^--(on|sweep|hook|whirl|front|back|punch)2$/.test(a))?.slice(2)];
// Version one of the sweep and of the punch, back beside their second (`SWEEP_ODDS`, `PUNCH_ODDS`).
const first = process.argv.includes('--sweep1') ? ['LEG', [.567, .48].flatMap(y => [-.30, 0, .26].map(x => [x, y])), 0, 700]
  : process.argv.includes('--punch1') ? ['COVER_LONG_OFF', [.81, 1.13].flatMap(y => [-.08, .14, .42].map(x => [x, y])), PUNCH_MEETS_AT, 700 + PUNCH_HOLD_MS] : null;
// The charge over cover's version two (`src/entities/stepOut.ts`), and `--stranded` the same beaten and stumped.
const charge = process.argv.includes('--charge2'), stranded = process.argv.includes('--stranded');
const wrist = process.argv.includes('--flick4');
const squareLoft = process.argv.includes('--squareloft'), square = squareLoft || process.argv.includes('--square');
const end = charge ? STEP_OUT_TOTAL_MS : first ? first[3] : clip ? clip[3] : squareLoft ? LOFT_SQUARE_TOTAL_MS : square ? SQUARE_DRIVE_TOTAL_MS : wrist ? WRIST_TOTAL_MS : spinCut ? SPIN_CUT_TOTAL_MS : cut ? CUT_V2_TOTAL_MS : scoop ? { SCOOP: SCOOP_TOTAL_MS, REVERSE_SCOOP: REVERSE_TOTAL_MS }[scoop] : cross ? { pull: PULL_V3_TOTAL_MS, slog: SLOG_V2_TOTAL_MS }[cross] : cover ? COVER_TOTAL_MS : loft ? LOFTED_TOTAL_MS : six ? [SUPLA_TOTAL_MS, PICKUP_TOTAL_MS][six - 1] : STROKE_DURATION_MS;
const balls = charge ? [.577, .524].flatMap(y => [-.17, 0, .17].map(x => [x, y])) : first ? first[1] : clip ? clip[1] : square ? [.54, .37, .19].flatMap(y => [.30, .42, .60].map(x => [x, y])) : wrist ? [.54, .37].flatMap(y => [-.42, -.14, 0].map(x => [x, y])) : spinCut ? [.54, .81].flatMap(y => [-.30, 0, .42].map(x => [x, y])) : cut ? [.54, .81, 1.13].flatMap(y => [cut === 3 ? .14 : .26, .42, .60].map(x => [x, y])) : scoop ? [.565, .37, .18, .46, .27].flatMap(y => (scoop === 'SCOOP' ? [-.30, -.07, .17] : [.05, .28, .62]).map(x => [x, y])) : cross === 'pull' ? [1.16, 1.19].flatMap(y => [-.42, -.14, 0].map(x => [x, y])) : cross ? [.567, .59].flatMap(y => [-.41, -.14, 0, .14, .41].map(x => [x, y])) : cover ? [.568, .485, .368].flatMap(y => [-.14, 0, .14, .29].map(x => [x, y])) : loft ? [.54, .37].flatMap(y => [-.28, 0, .28].map(x => [x, y])) : six ? [.56, .37].flatMap(y => [-.42, -.14, 0].map(x => [x, y])) : [.54, .37, .10].flatMap(y => [-.17, 0, .17].map(x => [x, y]));
// `--only=0,3`: just those of its balls, so a sweep can be split between runs side by side.
const only = process.argv.find(a => a.startsWith('--only='))?.slice(7).split(',').map(Number);
for (const [x, y] of only ? only.map(n => balls[n]) : balls) {
  const rig = new Batter(); rig.prepare(1); rig.update(0);
  if (charge) { rig.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + STEP_OUT_MEETS_AT, true, false, false, false, 5); if (stranded) rig.afterBall('down', 200); }
  else if (first) rig.swing(first[0], 0, x, y, GAME.contactZ + first[2], false, false, false, first[0] === 'LEG');
  else if (clip) rig.swing(clip[0], 0, x, y, GAME.contactZ + clip[2], false, false, false, clip[0] === 'LEG', 5, false, false, clip[0] === 'STRAIGHT');
  else if (square) rig.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + (squareLoft ? LOFT_SQUARE_MEETS_AT : SQUARE_MEETS_AT), false, squareLoft);
  else if (wrist) rig.swing('LEG', 0, x, y, GAME.contactZ + WRIST_MEETS_AT, false, false, false, false, 4);
  else if (spinCut) rig.swing('SQUARE_CUT', 0, x, y, GAME.contactZ + (spinCut === 2 ? SPIN_CUT_V2_MEETS_AT : SPIN_CUT_MEETS_AT), false, false, false, false, spinCut === 2 ? 1 : 2, true);
  else if (cut) rig.swing('SQUARE_CUT', 0, x, y, GAME.contactZ + CUT_V2_MEETS_AT, false, false, false, false, cut);
  else if (scoop) rig.swing(scoop, 0, x, y, GAME.contactZ + { SCOOP: SCOOP_MEETS_AT, REVERSE_SCOOP: REVERSE_MEETS_AT }[scoop]);
  else if (six) rig.swing('LEG', 0, x, y, GAME.contactZ + [SUPLA_MEETS_AT, PICKUP_MEETS_AT][six - 1], false, true, false, false, six);
  else if (cross) rig.swing('LEG', 0, x, y, GAME.contactZ + { pull: PULL_V3_MEETS_AT, slog: SLOG_V2_MEETS_AT }[cross], false, false, cross === 'slog', false, 4);
  else if (cover) rig.swing('COVER_LONG_OFF', 0, x, y, GAME.contactZ + COVER_MEETS_AT, false, false, false, false, cover);
  else if (loft) rig.swing('STRAIGHT', 0, x, y, GAME.contactZ, false, true, false, false, 1);
  else rig.swing('STRAIGHT', 0, x, y, GAME.contactZ + STRAIGHT_V2_MEETS_AT, false, false, false, false, 3);
  const read = surfaces(rig), seen = new Map();
  for (let ms = 0; ms <= end; ms++) {
    rig.update(ms);
    for (const pair of read()) { const s = seen.get(pair) ?? { first: ms, last: ms }; s.last = ms; seen.set(pair, s); }
  }
  for (const [pair, { first, last }] of seen) {
    const why = resting.has(pair) ? 'in his guard too' : KNOWN.has(pair) ? 'known: the helmet at full size' : 'NEW';
    if (why === 'NEW') failed = true;
    console.log(`x=${x} y=${y}  ${pair}  ${first}-${last} ms  (${why})`);
  }
}
console.log(failed ? 'A new crossing: see NEW above.' : `Nothing new across ${PAIRS.length} pairs, ${end + 1} poses, ${(only ?? balls).length} balls.`);
process.exit(failed ? 1 : 0);
