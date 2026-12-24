// Verify the dressed surfaces in the fast action. Run from the project root.
import {createServer} from 'vite';
import {Box3,Ray,Vector3,Group} from 'three';
const vite=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},server:{middlewareMode:true,hmr:false,watch:null}});
const {Bowler,SEAM_ACTION,LEFT_ARM_ACTION,SLING_ACTION_V2,SPIN_ACTION_V3,SPIN_ACTION_V4,DEATH_ACTION_V2,EXPRESS_ACTION_V3,ACTION_MS}=await vite.ssrLoadModule('/src/entities/Bowler.ts');
const {buildWicket}=await vite.ssrLoadModule('/src/scene/wicket.ts');
const {GAME}=await vite.ssrLoadModule('/src/config/gameplay.ts');
await vite.close();
const b=new Bowler();
// `left` as the second argument checks the left-armer, `sling` the sling bowler's second action, `spin` the leg-spinner, `spin2` the off-spinner, `death` the death bowler, `rapid` the express bowler's other action.
const lefty=process.argv[3]==='left', bowls=lefty?0:1;
b.action(lefty?LEFT_ARM_ACTION:process.argv[3]==='sling'?SLING_ACTION_V2:process.argv[3]==='spin'?SPIN_ACTION_V3:process.argv[3]==='spin2'?SPIN_ACTION_V4:process.argv[3]==='death'?DEATH_ACTION_V2:process.argv[3]==='rapid'?EXPRESS_ACTION_V3:SEAM_ACTION);
const rig=b.figure, jersey=rig.garments.jersey;
const wicket=new Group();
buildWicket(wicket,GAME.stumpHeight,18.7);
wicket.updateMatrixWorld(true);
const parts = new Map();

// Split once, then refit the boxes to the actual dressed vertices each frame.
function tree(triangles) {
  const box = new Box3();
  for (const tri of triangles) box.union(tri.box);
  if (triangles.length <= 6) return { box, triangles };
  const size = box.getSize(new Vector3());
  const axis = size.x > Math.max(size.y,size.z) ? 'x' : size.y > size.z ? 'y' : 'z';
  triangles.sort((a,b) => a.box.min[axis] - b.box.min[axis]);
  const mid = triangles.length >> 1;
  return { box, left: tree(triangles.slice(0,mid)), right: tree(triangles.slice(mid)) };
}

function refit(node) {
  if (node.triangles) {
    node.box.makeEmpty();
    for (const t of node.triangles) node.box.union(t.box);
  } else {
    refit(node.left);
    refit(node.right);
    node.box.copy(node.left.box).union(node.right.box);
  }
}

function part(name, object, include = () => true) {
  const updates = [], triangles = [];
  object.traverseVisible(mesh => {
    if (!mesh.isMesh) return;
    const { index, attributes: { position } } = mesh.geometry;
    const vertices = Array.from({ length: position.count }, () => new Vector3());
    updates.push(() => vertices.forEach((p,i) => p.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld)));
    for (let k = 0; k < (index?.count ?? position.count); k += 3) {
      const ids = [k,k+1,k+2].map(j => index ? index.getX(j) : j);
      if (include(ids)) triangles.push({ points: ids.map(j => vertices[j]), box: new Box3() });
    }
  });
  if (!triangles.length) throw new Error('Empty collision group ' + name);
  let root;
  parts.set(name, () => {
    for (const update of updates) update();
    for (const t of triangles) t.box.setFromPoints(t.points);
    if (root) refit(root);
    else root = tree(triangles);
    return root;
  });
}

const ray = new Ray(), hit = new Vector3();
function crosses(a,b) {
  for (let j = 0; j < 3; j++) {
    ray.origin.copy(a[j]);
    ray.direction.subVectors(a[(j+1)%3], a[j]);
    if (ray.intersectTriangle(...b,false,hit) && hit.distanceToSquared(ray.origin) <= ray.direction.lengthSq()) return true;
  }
  return false;
}
function overlap(a,b) {
  if (!a.box.intersectsBox(b.box)) return false;
  if (!a.triangles) return overlap(a.left,b) || overlap(a.right,b);
  if (!b.triangles) return overlap(a,b.left) || overlap(a,b.right);
  for (const x of a.triangles) for (const y of b.triangles) {
    if (x.box.intersectsBox(y.box) && (crosses(x.points,y.points) || crosses(y.points,x.points))) return true;
  }
  return false;
}


part('head',rig.head);
part('wicket',wicket);
part('ball',b.ball);
const [left,right]=[jersey.armOffset(0),jersey.armOffset(1)];
part('torso',jersey.mesh,ids=>Math.max(...ids)<left);
part('legs',rig.garments.trousers.mesh);
for (const [i,side] of ['L','R'].entries()){
 const start=jersey.armOffset(i),end=i?Infinity:right;
 part(side+'arm',jersey.mesh,ids=>Math.max(...ids)>=start && Math.max(...ids)<end);
 part(side+'sleeve',jersey.mesh,ids=>Math.min(...ids)>=start+4*24 && Math.max(...ids)<end);
 part(side+'shoe',rig.legs[i].end);
 part(side+'hand',i===bowls?rig.grips[i]:rig.hands[i]);
}
const pairs=Object.entries({
 head:'Larm Rarm Lhand Rhand ball torso',
 wicket:'Lshoe Rshoe legs torso Larm Rarm ball Lhand Rhand',
 Lhand:'Rhand Rarm torso legs'+(lefty?'':' ball'),Rhand:'Larm torso legs'+(lefty?' ball':''),
 Larm:'Rarm legs'+(lefty?'':' ball'),Rarm:'legs'+(lefty?' ball':''),Lshoe:'Rshoe',
 torso:'Lsleeve Rsleeve ball',legs:'ball',
}).flatMap(([a,list])=>list.split(' ').map(b=>[a,b]));

// The ball belongs in the bowling hand up to release. Ignore that intentional
// contact, the shoulder seams and the wrist to palm connections.
// `over` or `round` as an argument checks that side alone, so the two can run at once.
let crossed=0;
for(const round of [false,true].filter(r=>!process.argv[2]||(process.argv[2]==='round')===r)) {
  const found=new Map();
  b.round(round);
  for(let ms=-b.lead;ms<=ACTION_MS;ms++) {
    b.animate(ms);
    rig.drape();
    rig.root.updateMatrixWorld(true);
    const frame=Object.fromEntries([...parts].map(([name,update])=>[name,update()]));
    for(const [a,c] of pairs) {
      if(c==='ball' && ms>=GAME.runupMs) continue;
      if(overlap(frame[a],frame[c])) (found.get(a+' and '+c)??found.set(a+' and '+c,[]).get(a+' and '+c)).push(ms);
    }
  }
  crossed+=found.size;
  for(const [pair,at] of found) console.log(`${round?'Round':'Over'} the wicket: ${pair} cross at ${at[0]} to ${at.at(-1)} ms, ${at.length} poses`);
  console.log(round?'Round':'Over','the wicket,',ACTION_MS+b.lead+1,'poses,',pairs.length-found.size,'of',pairs.length,'mesh pairs clear');
}
if(crossed) process.exitCode=1;
