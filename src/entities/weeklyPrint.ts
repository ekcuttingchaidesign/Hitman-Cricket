/**
 * The twelve weekly kits' cloth, drawn by Astra for the Weekly Slogger's
 * rewards (`src/game/weekly-shelf.ts` has the kits). Each is painted in a
 * canvas in the cloth's own millimetres, round the shirt from the seam at the
 * centre of the back and once more round a sleeve, off a fixed seed, so a kit
 * is the same print every time. `kitPrint.ts` calls it where a print names a
 * `weekly` pattern; the marks, the collar, the hem and the number go over it
 * as they do on every other print.
 */
export const WEEKLY_PATTERNS = ['imperial', 'ghost', 'sakura', 'retro', 'emerald', 'miami', 'redline', 'cyclone', 'outlaw', 'candy', 'solaris', 'prism'] as const;
export interface WeeklyPattern {
  pattern: typeof WEEKLY_PATTERNS[number];
  /** The shirt, its deep second colour, the accent and the light. */
  dyes: readonly [string, string, string, string];
}
type Ctx = CanvasRenderingContext2D;
/** Seeded, so the petals and the ink fall where they did last time. */
const pick = (seed: number) => { let z = seed; return () => ((z = Math.imul(z, 1664525) + 1013904223 >>> 0) / 4294967296); };

/** Paints a pattern over a `w` by `h` piece of cloth: the torso all the way round, or a sleeve. */
export function paintWeekly(g: Ctx, art: WeeklyPattern, w: number, h: number, sleeve: boolean, mirror: boolean) {
  const colours = [...art.dyes], i = WEEKLY_PATTERNS.indexOf(art.pattern);
  const [body, deep, accent, light] = colours;
  g.save()
  // Use the same millimetre coordinates as the game's cloth. The seam is the centre back.
  const W=sleeve?355:1080,H=sleeve?182:531
  g.scale(w/W,h/H)
  const rnd=pick(sleeve?89:42)
  const shape=(d:string,color:string|CanvasGradient,alpha=1)=>{
   g.globalAlpha=alpha;g.fillStyle=color;g.fill(new Path2D(d));g.globalAlpha=1
  }
  const band=(x:number,y:number,a:number,b:number,color:string|CanvasGradient,alpha=1)=>{
   g.globalAlpha=alpha;g.fillStyle=color;g.fillRect(x,y,a,b);g.globalAlpha=1
  }
  const grad=(x:number,y:number,stops:string[])=>{
   const v=g.createLinearGradient(0,0,x,y);stops.forEach((c,n)=>v.addColorStop(n/(stops.length-1),c));return v
  }
  const local=(x:number,y:number,angle:number,draw:()=>void)=>{
   g.save();g.translate(x,y);g.rotate(angle);draw();g.restore()
  }
  const gold=grad(W,0,[accent,light,accent,accent,light,accent,light,accent,accent])
  const both=(center:number,draw:()=>void)=>{
   for(const dir of [-1,1]){g.save();g.translate(center,0);g.scale(dir,1);draw();g.restore()}
  }
  const flower=(x:number,y:number,r:number,col:string)=>{
   local(x,y,rnd()*2,()=>{g.scale(r/40,r/40)
    for(let j=0;j<5;j++){
     shape('M0 2 Q-30 -17 -10 -39 L0 -32 L10 -39 Q30 -17 0 2',col)
     shape('M0 0 Q-11 -14 -4 -23 L0 -16 L7 -23 Q13 -11 0 0',body,.75)
     g.rotate(Math.PI*.4)
    }
    g.fillStyle=deep;g.beginPath();g.arc(0,0,5,0,7);g.fill()
   })
  }
  if(i===0){
   // Faceted jacquard and stepped, gold shoulder plates.
   for(let y=-60;y<H;y+=60)for(let x=0;x<W;x+=60){
    local(x,y,0,()=>shape('M0 0H60L0 60Z',light,.028+rnd()*.06))
   }
   const plate=()=>{
    shape('M28 0H270V278L190 232L151 125L92 96Z',deep)
    shape('M50 0H265V149L179 88L100 57Z',gold)
    shape('M92 0H260V97L162 42Z',body,.88)
    shape('M120 85L266 174V207L167 137Z M153 153L264 226V248L180 188Z',gold)
    shape('M275 245L166 428L153 531H246Z',deep)
    shape('M270 276L185 432L173 531H204L202 438Z',gold)
   }
   if(sleeve){band(0,0,W,H,deep);for(let x=0;x<365;x+=90)local(x,0,0,()=>shape('M0 0H74L38 105L27 62Z M39 0H83L49 69Z',gold))}
   else {for(const x of [0,540,1080])both(x,plate)
    both(540,()=>shape('M0 139L129 87L110 117L0 173Z M0 184L91 140L66 174L0 205Z',gold))
    band(0,505,W,10,gold)}
  }else if(i===1){
   // Silver plumes sweep across the two hips.
   band(0,0,W,H,grad(0,H,[body,body,deep]))
   for(let j=0;j<(sleeve?12:32);j++){
    const x=rnd()*W, y=H*(.36+rnd()*.88)
    local(x,y,-.35+rnd()*.65,()=>{g.scale(sleeve?.47:1,sleeve?.47:1)
     shape('M-210 77C-32 6 -174 -101 105 -116Q214 -131 223 -194Q223 -87 48 -83C-99 -81 34 6 -210 77',j%3===0?body:light,.19+rnd()*.46)})
   }
   if(!sleeve)for(const x of [0,540,1080])both(x,()=>{
    shape('M85 0L254 0L212 52L152 67Z M169 531Q156 343 267 281L220 531Z',accent)
    shape('M118 0L238 0L164 43Z M147 531Q151 332 255 261Q153 312 134 531Z',light)
   })
  }else if(i===2){
   band(0,0,W,H,grad(0,H,[accent,body,body,light]))
   const branch=()=>{
    shape('M-35 580 Q12 415 87 308L59 217L96 290Q134 229 164 139L170 49L176 127L249 25L173 157L153 231L242 170L142 252Q89 351 76 412L186 349L235 265L197 350L283 310L173 375L64 435L48 549Z',deep)
    const blooms=[[82,313,39],[55,237,31],[165,135,55],[176,58,32],[224,74,23],[120,282,24],[199,199,27],[236,174,32],[48,437,48],[88,394,30],[181,355,45],[225,317,22],[249,288,30],[19,492,33]]
    blooms.forEach(([x,y,r],n)=>flower(x,y,r,n%4?accent:light))
   }
   if(sleeve){for(let j=0;j<9;j++)flower(rnd()*W,rnd()*H,17+rnd()*21,j%3?accent:light)}
   else {local(220,0,0,branch);local(865,0,0,()=>{g.scale(-1,1);branch()})
    local(267,60,0,()=>{g.scale(-.62,.9);branch()});local(806,55,0,()=>{g.scale(.69,.93);branch()})}
   for(let j=0;j<(sleeve?6:52);j++)local(rnd()*W,rnd()*H,rnd()*6,()=>shape('M0 9Q-16 0 -6 -13L0 -9L4 -15Q14 1 0 9',j%2?light:accent,.84))
  }else if(i===3){
   const throwback=()=>{
    shape('M-270 0H270V105L118 185L-92 65L-270 256Z',deep)
    shape('M-270 127L-103 21L115 146L270 67V120L116 205L-103 74L-270 205Z',accent)
    shape('M-270 214L-92 91L-129 158L-270 252Z M33 178L114 228L272 136L250 195L115 267Z',light)
    shape('M-270 529V356L-114 440L270 261V531Z',deep)
    shape('M-270 286L-105 387L270 233L-101 444L-270 338Z M-130 531L270 318V392L44 531Z',accent)
    shape('M95 531L270 401V449L180 531Z',body)
    for(let j=0;j<7;j++)local(-241+j*26,454+j*11,.54,()=>band(0,-36,11,72,body))
   }
   if(sleeve){g.scale(.66,.35);local(270,0,0,throwback)}
   else {local(540,0,0,throwback)
    for(const x of [0,1080])both(x,()=>{
     shape('M0 0H270V168L166 98H0Z M0 531V448L270 322V531Z',deep)
     shape('M0 69L129 70L270 141V173L122 102H0Z M0 442L270 287V338L0 473Z',accent)
    })}
  }else if(i===4){
   band(0,0,W,H,grad(0,H,[deep,body,body,deep]))
   for(let row=0;row<=H/50+1;row++)for(let x=0;x<=W;x+=108)local(x+row%2*54,row*50,0,()=>{
    shape('M0 -50L54 0L0 50L-54 0Z',deep,.53)
    shape('M0 -43L47 0H0L-47 0L0 43Z',light,.16)
    shape('M0 -43L47 0L0 43L-47 0Z',body,.50)
    shape('M0 -12L10 0L0 12L-10 0Z',accent,.7)
   })
   if(!sleeve)for(const x of [0,540,1080])both(x,()=>{
    shape('M0 0H264L182 90L135 54L0 155Z M233 135L163 389L231 531H270V162Z',deep)
    shape('M0 145L137 40L183 76L253 0H270L182 107L137 69L0 181Z M240 87L175 365L247 531H215L155 369Z',gold)
    shape('M0 178L126 90L0 197Z',light)
   })
   if(sleeve)band(0,95,W,19,gold)
  }else if(i===5){
   band(0,0,W,H,grad(0,H,[accent,body,body,light]))
   const palm=(x:number,y:number,k:number)=>{
    local(x,y,0,()=>{g.scale(k,k)
     shape('M-7 -5Q-2 154 -99 408H-49Q24 121 5 -5Z',deep)
     for(const d of [-1,1])for(let j=0;j<4;j++)local(0,0,-.98+j*.49,()=>{
      g.scale(d*(1-j*.06),1)
      shape('M0 0Q110 -94 206 37L147 9L151 31L114 4L124 26L73 1L78 16L44 4L48 14Z',deep)
     })
    })
   }
   if(sleeve){palm(93,72,.45);palm(241,80,.38)}
   else{
    circ(g,540,303,104,light)
    for(let j=0;j<5;j++)band(430,301+j*22,220,4+j*2,body)
    palm(307,200,1.04);palm(730,305,.83);palm(885,152,.75);palm(148,288,.68)
    shape('M0 463Q130 417 280 484T561 470T807 477T1080 463V531H0Z',deep)
    band(0,495,W,14,accent)
   }
  }else paintPulse(i-6,colours,{g,W,H,sleeve,rnd,shape,band,grad,local,both})
  if(!sleeve){
   // A small woven club insignia and contrasting collar insert.
   local(540,i===0?263:190,0,()=>{
    g.scale(mirror?-1:1,1)
    shape('M-31 -31H31V9L0 32L-31 9Z',i===1?accent:deep)
    shape('M-16 -19H-5V-6H6V-19H17V7L6 15V4H-5V15L-16 7Z',i===0||i===4||i===10?accent:light)
   })
   for(const x of [0,1080])local(x,103,0,()=>{
    g.scale(mirror?-1:1,1);g.font='italic 900 28px Saira, "Arial Black", Impact, sans-serif';g.textAlign='center'
    g.lineWidth=5;g.strokeStyle=i===1?body:deep;g.strokeText('HITMAN',0,0);g.fillStyle=i===1||i===10?accent:i===11?'#F3FBFF':light;g.fillText('HITMAN',0,0)
   })
  }
  g.restore()
}
function circ(g: Ctx,x:number,y:number,r:number,c:string){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}


type Ink=string|CanvasGradient
type Draw=()=>void
type Tools={
 g:CanvasRenderingContext2D; W:number; H:number; sleeve:boolean
 rnd:()=>number
 shape:(path:string,ink:Ink,alpha?:number)=>void
 band:(x:number,y:number,w:number,h:number,ink:Ink,alpha?:number)=>void
 grad:(x:number,y:number,colors:string[])=>CanvasGradient
 local:(x:number,y:number,angle:number,draw:Draw)=>void
 both:(center:number,draw:Draw)=>void
}
function paintPulse(id:number,colors:string[],t:Tools){
 const [body,deep,accent,light]=colors
 const {g,W,H,sleeve,rnd,shape,band,grad,local,both}=t
 const disk=(x:number,y:number,r:number,ink:Ink)=>{
  g.fillStyle=ink;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
 }
 if(id===0){
  // Dry ink following the shoulder-to-hip sweep.
  band(0,0,W,H,grad(0,H,[accent,body,body,accent]))
  const slash=()=>{
   shape('M-279 0H-129Q-39 224 300 444L187 405L282 498L158 441L235 531H108Q-67 379 -279 119Z',deep)
   shape('M-186 0Q-30 235 214 378Q-26 264 -157 76L-112 165L-206 36Z',light)
   shape('M-280 20Q-125 305 168 496L21 416L89 486Q-121 332 -280 108Z',body)
   shape('M-309 138Q-175 348 69 507L-107 396L-69 456Q-239 314 -309 211Z',deep)
   for(let j=0;j<85;j++){
    const x=rnd()*560-280,y=270+x*.9+(rnd()-.5)*270
    local(x,y,.82-x*.0009,()=>band(-30,0,30+rnd()*105,2+rnd()*6,j%7===0?light:j%4===0?body:deep))
    disk(x,y+rnd()*112-40,rnd()*6,deep)
   }
  }
  if(sleeve){g.scale(.68,.37);local(256,-58,0,slash)}
  else for(const x of [0,540,1080])local(x,0,0,()=>{if(x!==540)g.scale(-1,1);slash()})
 }else if(id===1){
  band(0,0,W,H,grad(0,H,[accent,body,body,deep]))
  const storm=()=>{
   for(let j=0;j<3;j++){
    g.rotate(Math.PI*2/3)
    shape('M0 0C-200 -135 45 -373 349 -178C76 -293 -108 -132 0 0Z',deep)
    shape('M0 0C-118 -144 82 -301 349 -178C220 -221 -52 -194 0 0Z',accent)
    shape('M-31 -53C-64 -174 118 -264 289 -197Q32 -239 -31 -53Z',light)
    shape('M-46 5C-185 -84 -76 -244 25 -248Q-176 -140 -46 5Z',accent)
   }
   disk(0,0,44,deep)
   disk(0,0,32,accent)
   disk(0,0,20,body)
   disk(0,0,12,light)
  }
  if(sleeve){local(178,60,.35,()=>{g.scale(.51,.51);storm()})}
  else {
   for(const x of [-91,449,989])local(x,335,.26,storm)
   both(540,()=>shape('M0 0H278L184 98Q79 24 0 114Z',accent))
  }
 }else if(id===2){
  // Broken spray-painted letters and stencilled hazard bars.
  const tag=()=>{
   shape('M-280 31L-38 98L-147 0H35L141 50L256 0H274V204L116 133L206 248L-7 149L-270 231Z',deep)
   shape('M-260 181L-45 25L-86 120L167 31L114 93L265 49L96 145L117 88L-182 204L-133 125Z',accent)
   shape('M-250 34L-151 54L-250 108L-155 79L-121 103L-201 145L-266 92L-202 63Z M110 0L204 142L230 117L270 244L167 157L182 151Z',light)
   for(let j=0;j<125;j++){
    const x=rnd()*540-270,y=rnd()*230
    const ink=j%5===0?light:j%3===0?accent:deep
    disk(x,y,1+rnd()**4*9,ink)
    if(j%8===0){const len=rnd()*119;band(x,y,4,len,ink);disk(x+2,y+len,3,ink)}
   }
  }
  if(sleeve){band(0,0,W,H,deep);g.scale(.67,.65);local(270,0,0,tag)}
  else {
   for(const x of [0,540,1080])local(x,0,0,tag)
   shape('M0 489L253 359L190 438L467 388L310 483L810 354L754 426L967 378L835 469L1080 489V531H0Z',deep)
   for(const x of [0,540,1080])local(x,484,-.16,()=>{
    for(let n=-6;n<6;n++)local(n*36,0,.5,()=>band(0,-15,20,34,accent))
   })
  }
 }else if(id===3){
  // Two full ribbon waves join at centre back.
  band(0,0,W,H,light)
  if(sleeve)g.scale(W/540,.64)
  for(let y=-460;y<910;y+=200)local(0,y,0,()=>{
   for(const [dy,height,ink] of [[0,84,body],[12,9,light],[103,59,accent],[172,9,deep]] as const){
    local(0,dy,0,()=>{
     g.beginPath();g.moveTo(0,0)
     for(let x=0;x<1080;x+=540)g.bezierCurveTo(x+175,-390,x+365,390,x+540,0)
     g.lineTo(1080,height)
     for(let x=1080;x>0;x-=540)g.bezierCurveTo(x-175,height+390,x-365,height-390,x-540,height)
     g.fillStyle=ink;g.fill()
    })
   }
  })
 }else if(id===4){
  band(0,0,W,H,grad(0,H,[deep,body,light]))
  const sun=()=>{
   for(let j=0;j<24;j++){
    g.rotate(Math.PI/12)
    shape('M0 0L-47 -600H47Z',j%2===0?accent:light)
    shape('M0 0L-42 -600H-20Z',deep,.34)
    shape('M0 0L65 -600H77Z',accent)
   }
   for(const [r,ink] of [[153,deep],[139,accent],[121,deep],[105,grad(0,-114,[accent,'#FFF6A5'])]] as const)disk(0,0,r,ink)
   shape('M0 -105L18 -32L86 -7L18 18L0 84L-18 18L-86 -7L-18 -32Z',deep)
   shape('M0 -71L9 -19L53 -7L9 5L0 57L-9 5L-53 -7L-9 -19Z',light)
   disk(0,-7,13,'#FFF6A5')
  }
  if(sleeve)local(178,157,0,()=>{g.scale(.49,.49);sun()})
  else for(const x of [0,540,1080])local(x,x===540?490:474,0,()=>{
   g.beginPath();g.rect(-270,-540,540,650);g.clip();sun()
  })
 }else{
  // Interlocking triangular facets with long reflective edges.
  band(0,0,W,H,grad(W,H,[light,body,deep,body,light]))
  const crystal=()=>{
   shape('M0 0L94 144L0 306L-94 144Z',deep)
   shape('M0 0L-32 170L-94 144Z',grad(0,170,[accent,body]))
   shape('M0 0L94 144L-32 170Z',grad(0,156,[body,light]))
   shape('M0 0L22 142L-32 170Z',light,.59)
   shape('M94 144L-32 170L0 306Z',grad(0,300,[deep,body,accent]))
   shape('M-94 144L-32 170L0 306Z',body)
   shape('M-94 144L0 0L-77 137L-32 170Z M94 144L0 306L62 173L-32 170Z',accent)
   shape('M0 0L15 24L58 105Z M-94 144L-68 135L-32 170Z','#FCFFFF')
  }
  if(sleeve)g.scale(W/540,.53)
  for(let row=-1;row<4;row++)for(let col=-1;col<=6;col++){
   local(col*180+row%2*90,row*153-30,0,()=>{
    if((col+row)%2===0)g.scale(-1,1)
    crystal()
   })
  }
 }
}
