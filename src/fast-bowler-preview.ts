import * as T from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Bowler, ACTION_MS, SEAM_ACTION, PACE_ACTION } from './entities/Bowler';
import { SEAM, seamFlight } from './entities/fastBowling';
import { GAME } from './config/gameplay';
import { buildWicket } from './scene/wicket';
import type { Delivery } from './game/types';

const $ = <E extends HTMLElement=HTMLElement>(s:string) => document.querySelector<E>(s)!;
const frames:string[] = JSON.parse($('#frames').textContent!);
const source = $<HTMLImageElement>('#ref');
const select=$<HTMLSelectElement>('#speed'), seek=$<HTMLInputElement>('#seek');
const marks = [
  [0,198],[153,226],[255,246],[330,262],[411,286],[460,294],[510,302],
  [550,312],[590,321],[652,331],[705,342],[SEAM.brace,351],[800,359],[SEAM.release,368],
  [910,382],[955,390],[1045,404],[1120,420],[1230,440],
];
const mapped = (v:number, from:number) => {
  let i=1;
  while (i<marks.length-1 && marks[i][from]<v) i++;
  const a=marks[i-1], b=marks[i], to=1-from;
  return Math.round(T.MathUtils.lerp(a[to],b[to],T.MathUtils.clamp((v-a[from])/(b[from]-a[from]),0,1)));
};
const phases:[number,string][] = [[0,'Approach'],[SEAM.gather,'Gather'],[SEAM.bound,'Bound'],[SEAM.back,'Back foot'],[SEAM.point,'Lead arm'],[SEAM.brace,'Brace'],[SEAM.release,'Release'],[SEAM.fold,'Fold'],[SEAM.trail,'Follow'],[SEAM.recover,'Recover']];
const kit={shirt:0x1470da,trousers:0x1453bd,trim:0xffb857,cap:0x153358,skin:0xa66a43,shoe:0xf8f8f0};
const example={baseTargetX:0,finalTargetX:-.11,bounceZ:GAME.bounceZ,rise:GAME.rise} as Delivery;
function stage(host:HTMLElement, classic:boolean) {
  const scene=new T.Scene(), world=new T.Group(), camera=new T.PerspectiveCamera(11,1,.02,70);
  const renderer=new T.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  host.prepend(renderer.domElement);
  const orbit=new OrbitControls(camera,renderer.domElement);
  orbit.enablePan=false; orbit.minDistance=4; orbit.maxDistance=28; orbit.maxPolarAngle=1.56;
  orbit.addEventListener('change',()=>dirty=true);
  world.scale.x=-1; scene.add(world);
  scene.background=new T.Color(0x10292e);scene.fog=new T.Fog(0x10292e,18,37);
  const sun=new T.DirectionalLight(0xffefd6,2.35);
  sun.position.set(4,7,13);sun.target.position.set(0,0,20);
  sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.004;
  Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:1,far:26});
  const rim=new T.DirectionalLight(0x9ac8ff,1.8);rim.position.set(-2,3,4);
  scene.add(sun,sun.target,rim,new T.HemisphereLight(0xdbf6ff,0xe2d8c5,1.54));
  function plane(w:number,d:number,x:number,z:number,c:number,y=0) {
    const m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:c,roughness:.98}));
    m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;world.add(m);
  }
  plane(100,100,0,0,0x23453e);
  for(let j=-5;j<=6;j++)plane(4,75,4*j,12,j%2?0x21493f:0x265047,.0005);
  plane(3.05,22.4,0,9.35,0x43695e,.002);
  plane(3.66,.04,0,17.5,0xc9dfd1,.004);plane(2.64,.04,0,18.7,0xc9dfd1,.004);
  for(let i of [-1,1])plane(.04,2.45,i*1.32,18.71,0xc9dfd1,.004);
  buildWicket(world,GAME.stumpHeight,18.7);
  const bowler=new Bowler(kit);
  bowler.action(classic?PACE_ACTION:SEAM_ACTION);
  world.add(bowler.root);
  const ball=new T.Mesh(new T.SphereGeometry(.037,24,18),new T.MeshStandardMaterial({color:0xc0341c,roughness:.5}));
  world.add(ball);
  bowler.runup(1);
  const release=world.worldToLocal(bowler.releasePoint());
  const views=[[.019,.225,-1],[-1,.095,-.04],[-.78,.21,-.81],[0,.14,1]];
  function view(i:number) {
    camera.position.copy(orbit.target).add(new T.Vector3(...views[i]).setLength(14.2));orbit.update();dirty=true;
  }
  new ResizeObserver(()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(!w || !h) return;
    camera.aspect=w/h;
    camera.fov=Math.max(10.95,T.MathUtils.radToDeg(2*Math.atan(.095/camera.aspect)));
    camera.updateProjectionMatrix();renderer.setSize(w,h,false);dirty=true;
  }).observe(host);
  function draw(ms:number) {
    bowler.animate(ms);bowler.figure.drape();
    const shift=new T.Vector3(-bowler.root.position.x,1.105,bowler.root.position.z-.13).sub(orbit.target);
    orbit.target.add(shift);camera.position.add(shift);orbit.update();
    ball.visible=ms>=SEAM.release;
    if (ball.visible) {
      const k=(ms-SEAM.release)/630;
      const pt=seamFlight(example,k,release);
      ball.position.set(pt.x,pt.y,pt.z);
    }
    renderer.render(scene,camera);
  }
  return {view,draw};
}

let dirty=true, playing=false, ms=SEAM.release as number, prior=performance.now(), lastFrame=-1;
const rig=stage($('#rig'),false);
let old:ReturnType<typeof stage>|undefined, mode=frames.length?'reference':'current', angle=0;
function choose(next:string) {
  mode=next; document.body.dataset.mode=next;
  if (mode==='current'&&!old) {old=stage($('#old'),true);old.view(angle)}
  document.querySelectorAll<HTMLElement>('[data-compare]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.compare===next)));
  dirty=true;
}
document.querySelectorAll<HTMLElement>('[data-compare]').forEach(b=>{
  if (!frames.length && b.dataset.compare==='reference') b.hidden=true;
  b.onclick=()=>choose(b.dataset.compare!);
});
const cameras=Array.from(document.querySelectorAll<HTMLButtonElement>('nav button'));
cameras.forEach((b,i)=>b.onclick=()=>{
  angle=i; rig.view(i); old?.view(i); cameras.forEach(c=>c.setAttribute('aria-pressed',String(c===b)));
});
choose(mode); cameras[0].click();
const phasesUI=phases.map(([t,label],i)=>{
  const b=document.createElement('button');
  b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small>'+label;
  b.onclick=()=>jump(t);$('#marks').append(b);return b;
});
function play(go:boolean){
  playing=go;prior=performance.now(); $('#play').setAttribute('aria-label',go?'Pause':'Play');
  $('#play').textContent=go?'Ⅱ':'▶';
}
function jump(to:number){play(false); ms=T.MathUtils.clamp(to,0,ACTION_MS);dirty=true}
seek.max=String(ACTION_MS); seek.oninput=()=>jump(+seek.value);
function step(d:number,fine=false) {
  jump(!fine&&mode==='reference'&&(ms<1230||ms===1230&&d<0)?mapped(mapped(ms,0)+d,1):ms+d*(fine?1:8));
}
$('#prev').onclick=()=>step(-1);$('#next').onclick=()=>step(1);
$('#play').onclick=()=>play(!playing);
window.onkeydown=e=>{
  if (e.target===select) return;
  if (e.code==='Space') {e.preventDefault();play(!playing)}
  if (['ArrowLeft','ArrowRight'].includes(e.code)) {e.preventDefault();step(e.code==='ArrowRight'?1:-1,e.shiftKey)}
};
function tick(now:number){
  if(playing){ms=(ms+Math.max(0,now-prior)*Number(select.value))%ACTION_MS;dirty=true}
  prior=now;
  if(dirty){
    const t=Math.round(ms);
    rig.draw(t); if(mode==='current')old!.draw(t);
    if(mode==='reference'){
      const frame=mapped(t,0);
      if(frame!==lastFrame){source.src='data:image/jpeg;base64,'+frames[frame-198];lastFrame=frame}
      $('#source').textContent=t>1230?'Recovery • frame held':(frame/30).toFixed(2)+' s';
    }
    seek.value=String(t);$('time').textContent=t+' ms';
    const i=phases.reduce((v,p,j)=>t>=p[0]?j:v,0);
    phasesUI.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    $('#status').textContent=phases[i][1]+'   /   '+(t===840?'Ball leaves hand':(t-840>0?'+':'')+(t-840)+' ms');
    dirty=false;
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
