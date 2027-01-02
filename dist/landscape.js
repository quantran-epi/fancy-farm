import {roadAt} from './station-roads.js'
import {baseAt} from './outpost-sites.js'
// Vast procedural outer landscape surrounding Minh's valley (±28m core).
// Extends seamlessly to ~272m x 212m with Sa Pa-inspired hills, terraced slopes,
// deep misty chasms, winding rivers, twin waterfalls, highland lakes, a natural
// stone arch, alpine peaks, drifting valley clouds and diverse multi-species forests.
import {shore,sea,beachRise,seaTiles} from './coast.js'
import {mainChannel,northChannel,eastChannel,insideBend} from './river.js'
import {territories} from './territories.js'
import {floor,sites,riverZ,gully,innerRise as elevation,gradePass,shelter,trailAt,drivewayAt} from './highlands.js'

const {sin,cos,abs,min,max,sqrt,hypot,floor:fl,PI}=Math

export const WORLD_BOUNDS={minX:-136,maxX:136,minZ:-76,maxZ:136}
export const INNER_CUT={minX:-27.85,maxX:27.85,minZ:-9.2,maxZ:27.85}

// Seeded deterministic PRNG so geometry and scatter stay identical across runs.
function makeRng(seed=20261227){
 let s=seed>>>0
 return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
}
const clamp=(v,a,b)=>v<a?a:v>b?b:v
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
const mix3=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]

// Fast smooth value noise & fBM for natural landforms.
function hash2(ix,iz){
 let n=Math.imul(ix,374761393)+Math.imul(iz,668265263)
 n=Math.imul(n^(n>>>13),1274126177)
 return ((n^(n>>>16))>>>0)/4294967296
}
function noise2(x,z){
 const ix=fl(x),iz=fl(z),fx=x-ix,fz=z-iz
 const ux=fx*fx*(3-2*fx),uz=fz*fz*(3-2*fz)
 const a=hash2(ix,iz),b=hash2(ix+1,iz),c=hash2(ix,iz+1),d=hash2(ix+1,iz+1)
 return mix(mix(a,b,ux),mix(c,d,ux),uz)
}
function fbm(x,z,oct=4){
 let sum=0,amp=.5,freq=1,norm=0
 for(let i=0;i<oct;i++){
  sum+=amp*noise2(x*freq,z*freq)
  norm+=amp;amp*=.5;freq*=2.04
 }
 return sum/norm
}
function ridged(x,z,oct=4){
 let sum=0,amp=.5,freq=1,norm=0
 for(let i=0;i<oct;i++){
  const n=1-abs(noise2(x*freq,z*freq)*2-1)
  sum+=amp*n*n
  norm+=amp;amp*=.48;freq*=2.12
 }
 return sum/norm
}

// --- Named geographic features ---
export const lakes=[
 {id:'hoTay',name:'Hồ Tây',x:-56,z:48,rx:11.5,rz:8.5,y:floor-1.6},
 {id:'hoSuong',name:'Hồ Sương',x:52,z:48,rx:12.5,rz:9.8,y:floor-1.4},
 {id:'hoVuc',name:'Vũng Thác Nam',x:-4,z:73,rx:9.2,rz:6.8,y:floor-9.8}
]

export const peaks=[
 {name:'Đỉnh Hoàng Liên Tây',x:-62,z:-44,r:34,h:31},
 {name:'Đỉnh Hoàng Liên Bắc',x:6,z:-48,r:38,h:36},
 {name:'Đỉnh Hoàng Liên Đông',x:74,z:-40,r:35,h:33},
 {name:'Đỉnh Mây',x:88,z:82,r:36,h:28},
 {name:'Núi Chòm Tây',x:-94,z:22,r:32,h:25},
 {name:'Đỉnh Lũng Cú Nam',x:-86,z:94,r:34,h:24},
 {name:'Mũi Đá Vôi',x:94,z:-24,r:22,h:19},
 {name:'Sống Núi Xa Nam',x:12,z:116,r:44,h:23}
]

export const stoneArch={x:-4,z:64.5,yaw:.12,span:10.5,height:9.6}

export const waterfalls=[
 {x:-31,z:mainRiverZ(-31),topY:floor-.3,botY:floor-11.2,width:3.8,yaw:-PI/2},
 {x:-25.5,z:-39,topY:floor+14.5,botY:floor+4.5,width:3.1,yaw:.25},
 {x:25.5,z:-39,topY:floor+14.5,botY:floor+4.5,width:3.4,yaw:-.22},
 {x:39.2,z:50.5,topY:floor-1.3,botY:floor-9.6,width:3.2,yaw:-.82},
 {x:-42.8,z:51.0,topY:floor-1.5,botY:floor-10.0,width:3.0,yaw:.78}
]

export const meadows=[
 {name:'Đồng Nai Tây',x:-56,z:65,r:13},
 {name:'Đồng Cỏ Nam',x:2,z:42,r:11},
 {name:'Bãi Hoa Sương Mai',x:66,z:31,r:12},
 {name:'Thềm Ruộng Bậc Thang',x:-34,z:40,r:12},
 {name:'Đồi Cỏ Xa Đông',x:74,z:61,r:11}
]

// Winding outer river centerlines (returns distance to river edge + target water height).
export function mainRiverZ(x){
 const d=abs(x)-28
 return riverZ(x)+smooth(0,9,d)*(sin(Math.sign(x)*d*.085)*4.2+cos(x*.047)*1.8)
}
// Grand southern canyon river sweeping from west chasm -> stone arch -> east chasm
export function southRiverZ(x){
 return 71+sin(x*.052+.6)*9.5+cos(x*.091)*2.8
}
// Eastern tributary flowing from Hồ Sương into the southern river
export function eastStreamX(z){
 return 48-(z-48)*.62+sin(z*.17)*2.6
}
// Western creek feeding Hồ Tây and tumbling into the southern canyon
export function westStreamX(z){
 return -52+(z-48)*.58+cos(z*.15)*2.4
}

// Signed distance to outer deep chasms (negative = inside abyss channel)
export function outerGorgeDist(x,z){
 // Continue both valley gullies outward and curve them gently into the south canyon
 const curve=z>27?smooth(27,82,z)*(10.5+sin(z*.06)*2.5):0
 const gx=abs(x)-(22.059+curve*.35+1.02*sin(z*.414+Math.sign(x||1)*1.93)+.506*cos(z*.613))
 const sideW=z>26?mix(1.83,3.8,smooth(26,75,z)):1.83
 const sideGorge=abs(gx)-sideW
 // Deep curving southern canyon carrying Sông Mây
 const sz=southRiverZ(x)
 const sSpan=mix(3.2,4.8,smooth(4,40,abs(x+4)))
 const southGorge=z>48?abs(z-sz)-sSpan:99
 // Join the west/east chasms cleanly north of the cliff into mountain clefts
 const northFade=z<-10?smooth(-10,-32,z)*12:0
 return min(sideGorge+northFade,southGorge)
}

function lakeDist(x,z){
 let best=99,waterY=floor-1.4,info=null
 for(const l of lakes){
  const w=.08*sin(x*.35+l.z)+.07*cos(z*.42-l.x)
  const d=(hypot((x-l.x)/l.rx,(z-l.z)/l.rz)+w-1)*min(l.rx,l.rz)
  if(d<best){best=d;waterY=l.y;info=l}
 }
 return {d:best,y:waterY,info}
}

// Inner core edge height matching world.js terrain() exactly at the ±28 seam.
function innerSeamSample(x,z){
 const cx=clamp(x,-28,28),cz=clamp(z,-9.2,28)
 if(cz<-9.19)return floor
 const side=gully(cx,cz),stream=abs(cz-riverZ(cx))
 if(side<1.858){
  if(side<.703)return floor-4.797
  const cut=clamp((side-.703)/1.155,0,1)
  return floor-4.797*(1-cut**3)
 }
 if(stream<1.022)return floor-.313-clamp((2.315-side)/.49,0,1)*2.9
 if(stream<1.389||side<2.22)return floor-.292*clamp(1-(stream-1.022)/.367,0,1)
 return floor+elevation(cx,cz)
}

// The visible paddies wrap around the western hillside. Use the same
// contours for mesh elevation, colour and the feet of grazing animals.
function paddy(x,z){
 const u=(x+36)/10,v=(z-32+.046*(x+36)**2+.56*sin(x*.68))/2.55
 const amount=(1-smooth(.6,1,abs(u)))*smooth(-.5,1,v)*(1-smooth(5.8,7,v))
 return {v,amount}
}
const streamLevel=x=>floor-.31-smooth(31,34,abs(x))*(x<0?10.89:10.29)

// Continuous world height outside the ±28m core.
export function outerHeight(x,z){
 const d=shore(x,z)
 if(d<0)return floor+beachRise(d,0,x,z)
 let base=landHeight(x,z)
 const bed=roadAt(x,z),lane=bed&&drivewayAt(x,z)
 // Keep the existing flat gate and footpath to the boats. A parking
 // spur is laid on top of the graded apron, it must not cut into it.
 const apron=bed&&sites.some(c=>abs(c.x-x)<5.5&&abs(c.z+5-z)<4.6)
 if(bed&&!apron&&base>bed.y-.19&&!baseAt(x,z,1.55)&&shelter(x,z,1.56)<0&&(!lane||abs(x-lane.x)>12.3)){
   base=mix(base,bed.y-.19,smooth(4,2.35,bed.distance))
 }
 return d>=1.5?base:floor+beachRise(d,base-floor,x,z)
}
function landHeight(x,z){
 const seamDist=max(0,max(abs(x)-27.85,z-27.85,-9.2-z))
 const seam=innerSeamSample(x,z)
 const outerBlend=smooth(0,11.5,seamDist)
 if(outerBlend<=0)return floor+gradePass(x,z,seam-floor)

 // Rolling foothills + dramatic terraced hills
 const n1=fbm(x*.026+4.1,z*.026-2.3,4)
 const n2=ridged(x*.021-1.7,z*.021+3.4,4)
 const micro=(noise2(x*.14,z*.14)-.5)*.45
 let h=floor+n1*6.2+n2*5.8-1.4+micro

 // Sa Pa style rice terrace carving on sunlit mid slopes
 const terraceZone=smooth(28,44,hypot(x*.85,z-24))*(1-smooth(74,108,hypot(x,z-24)))
 if(terraceZone>.05&&h>floor+.6&&h<floor+7.6&&z>-4){
  const step=1.18,rel=(h-floor)/step
  const flr=fl(rel),frac=rel-flr
  const terraced=floor+(flr+smooth(.18,.58,frac))*step
  // Carve terraces strongly on west-south-east sunlit hillsides
  const terrMask=terraceZone*smooth(.4,.72,fbm(x*.045+12,z*.045+7,2))*(abs(x)>24||z>34?1:.2)
  h=mix(h,terraced,terrMask*.78)
 }

 // Towering Hoang Lien Son mountain backdrop north of cliff (z < -10)
 if(z<-8){
  const northLift=smooth(-9.5,-36,z)
  const backRidge=ridged(x*.032+5,z*.036-8,4)
  const flankWall=1+.35*smooth(20,75,abs(x))
  h=mix(h,floor+northLift*(14+backRidge*19)*flankWall,smooth(-8,-26,z))
 }

 // Sculpted named peaks around the horizon ring
 for(const p of peaks){
  const d=hypot(x-p.x,z-p.z)
  if(d<p.r){
   const u=1-d/p.r
   const ridgeMod=.72+.52*ridged(x*.055+p.x*.1,z*.055+p.z*.1,3)
   const peakH=floor+p.h*u*u*(1.1-.15*u)*ridgeMod
   h=max(h,mix(h,peakH,smooth(0,.35,u)))
  }
 }

 // Gently flatten meadows so deer, wildflowers and bamboo look natural
 for(const m of meadows){
  const d=hypot(x-m.x,z-m.z)
  if(d<m.r){
   const t=smooth(m.r,m.r*.32,d)
   const mBase=m.name==='Đồng Cỏ Nam'?floor+2.1:m.name==='Thềm Ruộng Bậc Thang'?floor+1.9:floor+1.1
   h=mix(h,mBase+micro*.35,t*.78)
  }
 }

 // Deep carved chasms (western, eastern & grand southern canyon)
 const gd=outerGorgeDist(x,z)
 if(gd<7.5){
  const wallT=smooth(7.5,-.8,gd)
  const cliffStrata=.45*sin((x*.23+z*.19)*3.2)
  const canyonDepth=z>48?floor-12.6:floor-11.2
  const rimFloor=mix(h,canyonDepth+cliffStrata*(1-smooth(0,-2,gd)),wallT**1.35)
  h=rimFloor
  if(gd<-1.4)h=min(h,canyonDepth-.6)
 }

 // Stream continues to the west. To the east the bed is tidal.
 if(x< -27){
  const rs=abs(z-mainRiverZ(x))
  if(rs<3.4){
   const rt=smooth(3.4,.9,rs)
   h=mix(h,floor-1.35,rt)
  }
 }

 // Highland lakes & plunge pool
 const ld=lakeDist(x,z)
 if(ld.d<4.2){
  const shore=smooth(4.2,-1.6,ld.d)
  h=mix(h,ld.y-.85,shore)
 }

 // Tributary creeks linking lakes to the southern canyon river
 if(z>46&&z<78){
  const ex=abs(x-eastStreamX(z))
  if(ex<2.8)h=mix(h,floor-3.2-smooth(46,72,z)*6.5,smooth(2.8,.5,ex)*.82)
  const wx=abs(x-westStreamX(z))
  if(wx<2.8)h=mix(h,floor-3.4-smooth(46,72,z)*6.5,smooth(2.8,.5,wx)*.82)
 }

 // Keep the far bank low across the northern channel
 if(z<-9.2&&z>-49&&abs(x)<36){
  h=mix(h,mix(floor,h,smooth(-28,-49,z)),smooth(36,23,abs(x)))
 }

 if(x>-46&&x<-26&&z>24&&z<52){
  const {v,amount}=paddy(x,z)
  h=mix(h,floor+5.7-.72*(fl(v)+smooth(.76,1,v-fl(v))),amount)
 }
 h=mix(seam,h,outerBlend)
 // Cut the stream bed and plunge pools AFTER blending the old map edge.
 // A lip above the pool hides the top edge of the cascade, not its face.
 if(x< -28&&x> -98&&abs(z-12)<14){
  const d=abs(z-mainRiverZ(x))
  const k=smooth(28,30,abs(x))*smooth(4.8,1.35,d)*smooth(98,93,abs(x))
  h=mix(h,streamLevel(x)-1.1,k)
 }
 for(const w of waterfalls){
  const dx=x-w.x,dz=z-w.z
  if(abs(dx)>9||abs(dz)>9)continue
  const c=cos(w.yaw),s=sin(w.yaw),u=dx*c-dz*s,v=dx*s+dz*c
  const channel=smooth(w.width*.5+2.6,w.width*.5,abs(u))*smooth(-2,0,v)*smooth(7,3.5,v)
  h=mix(h,w.botY-1.6,channel)
 }
 return floor+gradePass(x,z,h-floor)
}

// Compute biome vertex color matching the warm, vibrant Blender palette of Village.blend.
export function terrainColor(x,z,y,slope){
 const bank=shore(x,z)
 // River gravel under the channel, pale sand again out in the bay.
 if(bank<1.1)return mix3(slope>.57?[149,136,115]:[230,196,133],[76,72,60],smooth(.2,-.6,bank)*(1-smooth(30,50,x+14*(noise2(x*.17,z*.17)-.5))))
 const n=noise2(x*.13+7,z*.13-5)-.5
 const macro=fbm(x*.032-3,z*.032+9,3)
 const distFromCenter=hypot(x,z-12)
 const ld=lakeDist(x,z)
 const gd=outerGorgeDist(x,z)

 // Base palette harmonizing with Village.blend ("Sun orchard")
 const lushGrass=[106,142,78]
 const sunlitMeadow=[156,172,94]
 const autumnSlope=[182,158,92]
 const pineFloor=[74,106,80]
 const cliffRock=[120,108,126]
 const cliffStrata=[176,142,102]
 const darkAbyss=[46,52,72]
 const sandBank=[210,178,126]
 const alpineSlate=[128,126,148]
 const mistyPeak=[182,194,212]

 let col=mix3(lushGrass,sunlitMeadow,smooth(.34,.72,macro))
 // Warm golden sunlit patches in western/eastern mid valleys
 if(z>16&&z<74&&abs(x)>18&&abs(x)<76){
  const warmMask=smooth(.45,.78,fbm(x*.05+21,z*.05-11,2))
  col=mix3(col,autumnSlope,warmMask*.42)
 }
 // Deep cool forest floor under high eastern/northern slopes
 col=mix3(col,pineFloor,smooth(floor+2.2,floor+7.5,y)*smooth(.3,.7,1-macro))

 // Only the worked paddies below carry bands. Wild slopes stay one tone.
 if(x>-46&&x<-26&&z>24&&z<52){
  const {v,amount}=paddy(x,z)
  const band=fl(v)%2?[172,178,88]:[132,160,82]
  col=mix3(col,mix3(band,[124,95,52],smooth(.63,.96,v-fl(v))),amount)
 }

 // Warm sandy/pebble riverbanks and lake shorelines
 const nearWater=ld.d<2.2||abs(z-mainRiverZ(x))<2.4&&abs(x)>27||
  (z>46&&z<78&&(abs(x-eastStreamX(z))<2.1||abs(x-westStreamX(z))<2.1))
 if(nearWater&&y<floor+1.6)col=mix3(col,sandBank,.74)

 // Mauve-slate rocky steep cliff faces with warm sandstone geological strata
 const rockMask=smooth(.34,.70,slope)
 const strataBand=smooth(.25,.78,.5+.5*sin(y*1.42+noise2(x*.08,z*.08)*2.1))
 const rockCol=mix3(cliffRock,cliffStrata,strataBand*.44)
 col=mix3(col,rockCol,rockMask*.92)

 // Deep chasm / abyss plum-slate walls fading into misty canyon depth
 if(gd<4.5){
  const abyssT=smooth(4.5,-2.5,gd)
  col=mix3(col,darkAbyss,abyssT*.84)
 }

 // High alpine mauve limestone & crisp sunlit snowy summits
 if(y>floor+10){
  const high=smooth(floor+10,floor+22,y)
  col=mix3(col,alpineSlate,high*.72)
 }
 if(y>floor+18.5){
  col=mix3(col,mistyPeak,smooth(floor+18.5,floor+29.5,y)*.72)
 }

 // Subtle seamless fade into Village's edge tint near ±28m
 if(distFromCenter<36){
  const seamT=smooth(28,36,distFromCenter)
  const edgeTint=z<-9?[103,116,139]:[122,154,100]
  col=mix3(edgeTint,col,seamT)
 }

 const trail=trailAt(x,z)
 if(trail&&trail.distance<1.4)col=mix3(col,[193,155,98],smooth(1.4,.28,trail.distance))
 const site=shelter(x,z,.36)
 if(site>=0)col=territories[site].ground
 const j=n*18
 return [clamp(col[0]+j,0,255),clamp(col[1]+j*.9,0,255),clamp(col[2]+j*.7,0,255)]
}

// --- Mesh builder producing compact Float32 / Uint16 indexed geometry ---
export class MeshBuilder{
 constructor(){
  this.pos=[]
  this.norm=[]
  this.col=[]
  this.idx=[]
 }
 tri(a,b,c,rgb){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
  const len=hypot(nx,ny,nz)||1
  nx/=len;ny/=len;nz/=len
  const base=this.pos.length/3
  for(const p of [a,b,c]){
   this.pos.push(p[0],p[1],p[2])
   this.norm.push(nx,ny,nz)
   this.col.push(rgb[0]/255,rgb[1]/255,rgb[2]/255)
  }
  this.idx.push(base,base+1,base+2)
 }
 quad(a,b,c,d,rgb){this.tri(a,b,c,rgb);this.tri(a,c,d,rgb)}
 box(cx,cy,cz,sx,sy,sz,rgb,rx=0,ry=0,rz=0){
  const hx=sx*.5,hy=sy*.5,hz=sz*.5
  const rot=p=>{
   let [x,y,z]=p
   if(rz){const c=cos(rz),s=sin(rz);[x,y]=[x*c-y*s,x*s+y*c]}
   if(rx){const c=cos(rx),s=sin(rx);[y,z]=[y*c-z*s,y*s+z*c]}
   if(ry){const c=cos(ry),s=sin(ry);[x,z]=[x*c+z*s,-x*s+z*c]}
   return [cx+x,cy+y,cz+z]
  }
  const v=[
   rot([-hx,-hy,-hz]),rot([hx,-hy,-hz]),rot([hx,hy,-hz]),rot([-hx,hy,-hz]),
   rot([-hx,-hy,hz]),rot([hx,-hy,hz]),rot([hx,hy,hz]),rot([-hx,hy,hz])
  ]
  const shade=(k)=>[clamp(rgb[0]*k,0,255),clamp(rgb[1]*k,0,255),clamp(rgb[2]*k,0,255)]
  this.quad(v[3],v[2],v[1],v[0],shade(.92))
  this.quad(v[4],v[5],v[6],v[7],shade(1.0))
  this.quad(v[0],v[1],v[5],v[4],shade(.75))
  this.quad(v[2],v[3],v[7],v[6],shade(1.06))
  this.quad(v[1],v[2],v[6],v[5],shade(.95))
  this.quad(v[3],v[0],v[4],v[7],shade(.88))
 }
 cone(cx,by,cz,rBot,rTop,h,segs,rgb){
  for(let i=0;i<segs;i++){
   const a0=i/segs*PI*2,a1=(i+1)/segs*PI*2
   const p0=[cx+cos(a0)*rBot,by,cz+sin(a0)*rBot]
   const p1=[cx+cos(a1)*rBot,by,cz+sin(a1)*rBot]
   const p2=[cx+cos(a1)*rTop,by+h,cz+sin(a1)*rTop]
   const p3=[cx+cos(a0)*rTop,by+h,cz+sin(a0)*rTop]
   const k=.92+.1*cos(a0-.7)
   const c=[clamp(rgb[0]*k,0,255),clamp(rgb[1]*k,0,255),clamp(rgb[2]*k,0,255)]
   if(rTop>0.005)this.quad(p0,p3,p2,p1,c)
   else this.tri(p0,p3,p1,c)
   this.tri([cx,by,cz],p0,p1,[c[0]*.72,c[1]*.72,c[2]*.72])
  }
 }
 blob(cx,cy,cz,rx,ry,rz,segs,rings,rgb,jitter=0){
  const rng=makeRng(Math.round(abs(cx*97+cy*31+cz*131)+17))
  const grid=[]
  for(let j=0;j<=rings;j++){
   const phi=(j/rings-.5)*PI,cp=cos(phi),sp=sin(phi)
   const row=[]
   for(let i=0;i<=segs;i++){
    const th=(i%segs)/segs*PI*2
    const jv=jitter&&i<segs&&j>0&&j<rings?(rng()-.5)*jitter:0
    row.push([cx+cp*cos(th)*rx*(1+jv),cy+sp*ry*(1+jv),cz+cp*sin(th)*rz*(1+jv)])
   }
   grid.push(row)
  }
  for(let j=0;j<rings;j++)for(let i=0;i<segs;i++){
   const k=.88+.16*(j/rings)+.06*cos(i/segs*PI*2-.6)
   const c=[clamp(rgb[0]*k,0,255),clamp(rgb[1]*k,0,255),clamp(rgb[2]*k,0,255)]
   this.quad(grid[j][i],grid[j+1][i],grid[j+1][i+1],grid[j][i+1],c)
  }
 }
 build(name){
  return {
   name,
   positions:new Float32Array(this.pos),
   normals:new Float32Array(this.norm),
   colors:new Float32Array(this.col),
   indices:new Uint16Array(this.idx)
  }
 }
}

// --- Build seamless chunked outer terrain ---
function buildOuterTerrain(){
 const chunks=[]
 // Trees darken the ground they stand on. Buckets of 8 m keep the lookup short.
 const under=new Map(),key=(x,z)=>fl(x/8)+','+fl(z/8)
 for(const [name,x,,z,,s] of scenery().items){
  const r=/Pine|Cedar|Oak|Blossom|Bamboo|Willow/.test(name)?1.9*s:/Shrub|Boulder/.test(name)?.9*s:0
  if(r)for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
   const k=key(x+i*8,z+j*8)
   if(!under.has(k))under.set(k,[])
   under.get(k).push([x,z,r])
  }
 }
 const shade=(x,z)=>(under.get(key(x,z))??[]).reduce((k,[u,v,r])=>k*(1-.42*Math.exp(-((x-u)**2+(z-v)**2)/(r*r))),1)
 const tileSize=34,segs=24
 const xs=[-136,-102,-68,-34,0,34,68,102]
 const zs=[-76,-42,-8,26,60,94,128]
 for(const x0 of xs)for(const z0 of zs){
  const x1=x0+tileSize,z1=min(WORLD_BOUNDS.maxZ,z0+tileSize)
  const north=z0===-42&&(x0===-34||x0===0)
  const detail=z0===26&&x0>=-68&&x0<0?4:north||z0===-8&&x0>=0&&x0<102?3:1
  const nz=Math.round((z1-z0)/tileSize*segs)*detail
  const cols=segs+1,rows=nz+1
  const hGrid=new Float32Array(cols*rows)
  let anyOutside=false
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=x0+(x1-x0)*i/segs,z=z0+(z1-z0)*j/nz
   if(detail>1&&(i===0||i===segs)&&j%detail){
    const base=z0+fl(j/detail)*tileSize/segs
    hGrid[j*cols+i]=mix(outerHeight(x,base),outerHeight(x,base+tileSize/segs),j%detail/detail)
   }else hGrid[j*cols+i]=outerHeight(x,z)
   if(x<INNER_CUT.minX||x>INNER_CUT.maxX||z<INNER_CUT.minZ||z>INNER_CUT.maxZ)anyOutside=true
  }
  if(!anyOutside)continue
  const pos=[],norm=[],col=[],idx=[]
  const stepX=(x1-x0)/segs,stepZ=(z1-z0)/nz
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   const x=x0+i*stepX,z=z0+j*stepZ,y=hGrid[j*cols+i]
   // Central differences for smooth, crisp terrain shading
   const hL=outerHeight(x-stepX*.5,z),hR=outerHeight(x+stepX*.5,z)
   const hD=outerHeight(x,z-stepZ*.5),hU=outerHeight(x,z+stepZ*.5)
   let nx=hL-hR,ny=stepX,nzv=(hD-hU)*stepX/stepZ
   const len=hypot(nx,ny,nzv)||1
   nx/=len;ny/=len;nzv/=len
   const slope=1-ny,dim=shade(x,z)
   const [r,g,b]=terrainColor(x,z,y,slope).map(v=>v*dim)
   pos.push(x,y,z)
   norm.push(nx,ny,nzv)
   col.push(r/255,g/255,b/255)
  }
  for(let j=0;j<nz;j++)for(let i=0;i<segs;i++){
   const cx=x0+(i+.5)*stepX,cz=z0+(j+.5)*stepZ
   // Remove only complete cells to keep a narrow overlap at the seam.
   if(abs(cx)+stepX*.5<28&&cz-stepZ*.5>-9.2&&cz+stepZ*.5<28)continue
   const a=j*cols+i,b=a+cols
   idx.push(a,b,a+1,b,b+1,a+1)
  }
  if(!idx.length)continue
  chunks.push({
   name:`outer_${x0}_${z0}`,
   cx:(x0+x1)*.5,cz:(z0+z1)*.5,radius:hypot(x1-x0,z1-z0)*.58,
   positions:new Float32Array(pos),
   normals:new Float32Array(norm),
   colors:new Float32Array(col),
   indices:new Uint16Array(idx)
  })
 }
 return chunks
}

// --- Build continuous rivers, canyon rapids, lakes & twin waterfalls ---
// Keep CPU colours. WebGL reads horizontal velocity and bank proximity
// instead of a flat normal; negative bank values mark the falling sheets.
// Red encodes a linear combination so the shader can recover the
// strength of broken water after interpolation, without a fourth buffer.
function waterColor(bank,foam){
 return [.093+.267*bank+.64*foam,.265+.205*bank+.52*foam,.25+.11*bank+.57*foam]
}
function tidalWater(){
 const paths=[mainChannel,northChannel,eastChannel].flatMap(path=>path.slice(1).map(([u,v],i)=>{
  const [x,z]=path[i],dx=u-x,dz=v-z,len=hypot(dx,dz)
  return {x,z,dx:dx/len,dz:dz/len,len}
 }))
 const tiles=seaTiles(MeshBuilder)
 for(const tile of tiles){
  const p=tile.positions,flow=tile.flow=new Float32Array(p.length)
  for(let i=0;i<p.length;i+=3){
   const x=p[i],z=p[i+2],bank=(1-smooth(0,4.6,-shore(x,z)))*(insideBend(x,z)?.3:1) // no shelf under the wall
   let u=0,v=0
   if(x<26)for(const seg of paths){
    const a=x-seg.x,b=z-seg.z,d=clamp(a*seg.dx+b*seg.dz,0,seg.len)
    const weight=1/(3+(a-d*seg.dx)**2+(b-d*seg.dz)**2)**2
    u+=weight*seg.dx;v+=weight*seg.dz
   }
   const bay=smooth(15,26,x),speed=.69*(1-.84*bank)/(hypot(u,v)||1)
   flow[i]=mix(u*speed,.23,bay);flow[i+1]=mix(v*speed,.045,bay);flow[i+2]=bank
   tile.colors.set(waterColor(bank,0),i)
  }
 }
 return tiles
}
function buildOuterWater(){
 const m=new MeshBuilder(),flow=[]
 const rocks=scenery().items.filter(a=>a[0]==='outerRiverRock')
 function vertex(x,y,z,u,v,bank,foam=0){
  const id=m.pos.length/3
  m.pos.push(x,y,z);m.norm.push(0,1,0)
  m.col.push(...waterColor(bank,foam));flow.push(u,v,bank)
  return id
 }
 function join(a,b){
  for(let i=1;i<a.length;i++)m.idx.push(a[i-1],a[i],b[i],a[i-1],b[i],b[i-1])
 }
 // Continuous depth from the still centre to the littoral shelf.
 for(const l of lakes){
  let prev
  for(const r of [0,.3,.5,.64,.75,.84,.92,1,1.06]){
   const row=[]
   for(let i=0;i<=40;i++){
    const a=i*PI/20
    row.push(vertex(l.x+cos(a)*l.rx*r,l.y,l.z+sin(a)*l.rz*r,0,0,min(1,r**4)))
   }
   if(prev)join(prev,row)
   prev=row
  }
 }

 function ribbon(points,halfWidth,speed){
  let previous
  for(let i=0;i<points.length;i++){
   const a=points[max(0,i-1)],b=points[min(points.length-1,i+1)]
   const dx=b[0]-a[0],dz=b[2]-a[2],len=hypot(dx,dz)||1
   const [x,y,z]=points[i],row=[]
   for(let k=-6;k<=6;k++){
    const offset=k/6*halfWidth,bank=(k/6)**2
    const px=x-offset*dz/len,pz=z+offset*dx/len
    let u=dx/len*speed*(1-.84*bank),v=dz/len*speed*(1-.84*bank),foam=0
    for(const [,rx,ry,rz] of rocks){
     if(abs(rx-px)>3||abs(ry-y)>1||abs(rz-pz)>3)continue
     const ax=px-rx,az=pz-rz,w=1-smooth(1.15,2.92,hypot(ax,az))
     u-=az*w*.48;v+=ax*w*.48;foam=max(foam,w)
    }
    row.push(vertex(px,y,pz,u,v,bank,foam))
   }
   if(previous)join(previous,row)
   previous=row
  }
 }

 // Grand southern river (Sông Mây) winding across the deep canyon bottom
 const southPts=[]
 for(let x=-126;x<=126;x+=1)southPts.push([x,floor-10.2,southRiverZ(x)])
 ribbon(southPts,4.8,.92)

 // Western & eastern chasm floor rivers joining the grand southern river
 for(const sign of [-1,1]){
  const pts=[]
  for(let z=-6;z<=80;z+=2.5){
   const curve=z>27?smooth(27,82,z)*(10.5+sin(z*.06)*2.5):0
   const cx=sign*(22.059+curve*.35+1.02*sin(z*.414+sign*1.93)+.506*cos(z*.613))
   pts.push([cx,floor-10.1,z])
  }
  ribbon(pts,2.2,.72)
 }

 // Only the west branch continues as a narrow stream.
 {
  const pts=[]
  for(let d=0;d<=68;d++){
   const x=-(28+d)
   if(d===4){ribbon(pts,1.33,1.05);pts.length=0}
   if(d===4||d===5)continue // the falling sheet spans this gap
   pts.push([x,streamLevel(x),mainRiverZ(x)])
  }
  ribbon(pts,1.8,.74)
 }

 // Tributaries from lakes into southern river
 const eastTrib=[],westTrib=[]
 for(let z=49;z<=74;z+=2.0){
  const t=smooth(49,72,z)
  eastTrib.push([eastStreamX(z),mix(floor-1.45,floor-10.0,t),z])
  westTrib.push([westStreamX(z),mix(floor-1.65,floor-10.0,t),z])
 }
 ribbon(eastTrib,1.65,.68)
 ribbon(westTrib,1.6,.68)

 // The crest rolls over the ledge; the sheet fans out as it drops.
 for(const wf of waterfalls){
  const c=cos(wf.yaw),s=sin(wf.yaw),hw=wf.width*.5,h=wf.topY-wf.botY
  let prev
  for(const r of [0,.55,1,1.65,2.45,3.6]){
   const row=[]
   for(let i=0;i<=36;i++){
    const a=i*PI/18,dx=cos(a),dz=sin(a)
    row.push(vertex(wf.x+s*1.8+dx*r,wf.botY,wf.z+c*1.8+dz*r,dx*.64,dz*.64,(r/3.6)**3,1-smooth(1.12,3.15,r)))
   }
   if(prev)join(prev,row)
   prev=row
  }
  prev=null
  for(let j=-1;j<=14;j++){
   const row=[],t=max(0,j/14),drop=t*t
   for(let i=-12;i<=12;i++){
    const f=i/12,u=f*hw*(1+.18*drop),out=j<0?-.85:1.18*t+(.04+.18*t)*sin(i*2.31)*t
    const id=vertex(wf.x+u*c+out*s,wf.topY-h*drop,wf.z-u*s+out*c,f,drop,-1)
    const shade=.49+.19*t+.08*sin(i*2.1+j*.32)
    m.col.splice(id*3,3,shade,shade+.11,shade+.13)
    row.push(id)
   }
   if(prev)join(row,prev)
   prev=row
  }
 }
 return {...m.build('outerWater'),flow:new Float32Array(flow)}
}

// --- Handcrafted low-poly natural flora & landmark meshes ---
function buildPropLibrary(){
 const lib={}

 // Tall alpine pine / fir tree
 {
  const m=new MeshBuilder()
  m.cone(0,0,0,.22,.11,2.2,6,[106,76,54])
  m.cone(0,1.25,0,1.65,.18,2.1,7,[39,108,74])
  m.cone(0,2.5,0,1.35,.16,1.95,7,[48,126,82])
  m.cone(0,3.65,0,.98,.08,1.7,7,[59,144,89])
  m.cone(0,4.65,0,.56,0,1.2,6,[76,162,98])
  lib.outerPine=m.build('outerPine')
 }

 // Snow/mist-dusted highland pine for tall northern peaks
 {
  const m=new MeshBuilder()
  m.cone(0,0,0,.22,.12,2.2,6,[92,72,62])
  m.cone(0,1.3,0,1.6,.2,2.0,7,[44,88,92])
  m.cone(0,2.5,0,1.3,.16,1.9,7,[58,108,112])
  m.cone(0,3.65,0,.95,.09,1.65,7,[96,142,148])
  m.cone(0,4.6,0,.54,0,1.15,6,[194,214,224])
  lib.outerFrostPine=m.build('outerFrostPine')
 }

 // Lush broadleaf oak tree
 {
  const m=new MeshBuilder()
  m.cone(0,0,0,.28,.16,2.3,6,[114,82,56])
  m.blob(0,3.1,0,1.65,1.28,1.58,8,5,[92,168,66],.12)
  m.blob(.95,2.75,.55,1.02,.86,.98,7,4,[112,184,72],.1)
  m.blob(-.88,2.85,-.48,1.08,.88,1.02,7,4,[76,148,58],.1)
  m.blob(.15,3.85,-.22,.96,.78,.94,7,4,[132,198,84],.08)
  lib.outerOak=m.build('outerOak')
 }

 // Warm golden-amber autumn maple
 {
  const m=new MeshBuilder()
  m.cone(0,0,0,.26,.14,2.25,6,[106,74,52])
  m.blob(0,3.05,0,1.62,1.24,1.54,8,5,[224,152,58],.12)
  m.blob(.88,2.72,-.48,1.0,.82,.96,7,4,[238,182,72],.1)
  m.blob(-.85,2.8,.5,1.04,.84,.96,7,4,[196,112,48],.1)
  lib.outerMaple=m.build('outerMaple')
 }

 // Wild highland blossom (pink cherry/peach)
 {
  const m=new MeshBuilder()
  m.cone(0,0,0,.24,.12,2.1,6,[98,66,58])
  m.blob(0,2.95,0,1.55,1.18,1.45,8,5,[246,162,182],.12)
  m.blob(.88,2.6,.48,.96,.76,.92,7,4,[255,194,208],.1)
  m.blob(-.82,2.7,-.46,.92,.76,.9,7,4,[226,132,162],.1)
  lib.outerBlossom=m.build('outerBlossom')
 }

 // Graceful lakeside bamboo cluster
 {
  const m=new MeshBuilder()
  const stalks=[[-.38,-.18,4.9,.07],[.36,.22,5.3,-.06],[0,0,5.7,.03],[-.18,.44,4.4,-.09],[.44,-.32,4.7,.08]]
  for(const [sx,sz,h,lean] of stalks){
   m.cone(sx,0,sz,.09,.055,h,5,[128,176,78])
   m.blob(sx+lean*2.5,h*.94,sz,.66,.54,.62,6,3,[144,198,86],.16)
   m.blob(sx+lean*1.5,h*.72,sz+.24,.48,.36,.44,5,3,[114,174,72],.14)
  }
  lib.outerBamboo=m.build('outerBamboo')
 }

 // Stratified angular highland boulder
 {
  const m=new MeshBuilder()
  m.blob(0,.55,0,1.45,1.08,1.25,7,4,[118,122,126],.24)
  m.blob(.5,.32,.48,.85,.62,.78,6,3,[102,116,96],.2)
  lib.outerBoulder=m.build('outerBoulder')
 }

 // Riverside ferns & reeds cluster
 {
  const m=new MeshBuilder()
  for(let i=0;i<6;i++){
   const a=i/6*PI*2,lean=.45
   m.box(cos(a)*.35,.48,sin(a)*.35,.16,1.02,.08,i%2?[116,178,76]:[184,178,96],sin(a)*lean,a,cos(a)*lean)
  }
  lib.outerFern=m.build('outerFern')
 }

 // Dramatic natural stone bridge/arch spanning the southern chasm river
 {
  const m=new MeshBuilder()
  const segs=13,span=stoneArch.span,h=stoneArch.height
  for(let i=0;i<segs;i++){
   const u0=i/segs*2-1,u1=(i+1)/segs*2-1
   const x0=u0*span,x1=u1*span
   const y0=h*(1-u0*u0)-2.2,y1=h*(1-u1*u1)-2.2
   const thick=1.8+abs(u0)*2.8
   const w=2.9+abs(u0)*1.3
   const cx=(x0+x1)*.5,cy=(y0+y1)*.5,dx=x1-x0,dy=y1-y0
   const rz=Math.atan2(dy,dx)
   const shade=abs(u0)>.65?[96,104,110]:[122,124,118]
   m.box(cx,cy-thick*.32,0,hypot(dx,dy)+.5,thick,w,shade,0,0,rz)
   // Mossy green cap along top of the natural arch
   m.box(cx,cy+thick*.24,0,hypot(dx,dy)+.45,.42,w*.88,[96,144,78],0,0,rz)
  }
  // Sturdy cliff abutments anchored into canyon bottom
  m.box(-span-2.4,-2.5,0,6.2,11.5,5.8,[86,92,102])
  m.box(span+2.4,-2.5,0,6.2,11.5,5.8,[86,92,102])
  lib.outerArch=m.build('outerArch')
 }

 // Soft low-poly valley cloud bank drifting in chasms and around mountain peaks
 {
  const m=new MeshBuilder()
  const c=[246,250,255]
  m.blob(0,0,0,4.2,1.15,2.6,8,4,c,.08)
  m.blob(3.1,-.15,.55,3.0,.92,2.1,7,4,c,.08)
  m.blob(-3.2,-.2,-.45,3.2,.88,2.2,7,4,c,.08)
  m.blob(.9,.62,-.3,2.4,.85,1.8,7,3,[255,255,255],.06)
  lib.outerCloud=m.build('outerCloud')
 }

 // Fallback stubs for the 8 new Blender-sculpted mountain/river/forest models
 {
  const m=new MeshBuilder();m.cone(0,-1.5,0,3.8,1.2,10.5,7,[120,108,126]);lib.outerPeakCrag=m.build('outerPeakCrag')
 }
 {
  const m=new MeshBuilder();m.blob(0,.35,0,1.2,.65,1.0,7,4,[130,117,129],.18);lib.outerRiverRock=m.build('outerRiverRock')
 }
 {
  const m=new MeshBuilder();m.box(0,-.2,0,5.0,1.4,2.6,[112,102,120]);lib.outerWaterfallLedge=m.build('outerWaterfallLedge')
 }
 {
  const m=new MeshBuilder();m.cone(0,0,0,.28,.16,2.3,6,[162,89,52]);m.blob(0,2.8,0,1.85,.6,1.72,8,4,[45,150,88],.1);lib.outerCedar=m.build('outerCedar')
 }
 {
  const m=new MeshBuilder();m.cone(0,0,0,.28,.16,2.3,6,[162,89,52]);m.blob(0,3.0,0,1.6,1.2,1.5,8,4,[87,178,52],.1);lib.outerAppleWild=m.build('outerAppleWild')
 }
 {
  const m=new MeshBuilder();m.cone(0,0,0,.28,.16,2.3,6,[124,84,56]);m.blob(0,3.2,0,1.5,1.0,1.4,8,4,[137,205,51],.12);lib.outerWillow=m.build('outerWillow')
 }
 {
  const m=new MeshBuilder();m.blob(0,.45,0,.75,.55,.72,7,4,[85,172,53],.12);lib.outerShrub=m.build('outerShrub')
 }
 {
  const m=new MeshBuilder();m.cone(0,0,0,.65,.65,.08,8,[88,184,70]);lib.outerLily=m.build('outerLily')
 }

 // Limestone islets with a dark tidal notch and a cap of shrubs.
 {
  const m=new MeshBuilder()
  let ring
  for(const [y,r,tint] of [[-.8,1.36],[.06,1.07,[61,108,115]],[.21,.87,[93,119,123]],
     [.34,.99,[143,153,143]],[1.35,.72,[167,161,140]],[1.56,.6,[109,148,76]],[1.61,0,[136,175,69]]]){
   const next=Array.from({length:11},(_,i)=>{
    const a=i*2*PI/11,k=r*(1+.146*sin(i*4.7)+.067*cos(i*2.1+y))
    return [cos(a)*k+y*.13,y+(y>.25?.12*r*sin(i*1.6):0),sin(a)*k*.84]
   })
   if(ring)for(let i=0;i<11;i++){
    const j=(i+1)%11
    const c=tint.map(v=>v*(.95+.099*cos(4.2*i)))
    if(!r)m.tri(ring[i],next[i],ring[j],c)
    else m.quad(ring[i],next[i],next[j],ring[j],c)
   }
   ring=next
  }
  m.blob(.44,1.62,-.16,.37,.32,.36,7,4,[73,139,82],.16)
  m.blob(.09,1.61,.12,.34,.21,.28,7,4,[121,170,61],.17)
  lib.outerIslet=m.build('outerIslet')
 }
 return lib
}

// --- Populate hundreds of biome-matched trees, bamboo, boulders, ferns & clouds ---
let scattered
export function scenery(){
 if(!scattered){
   scattered=scatterWorld()
   // Guards keep a clear field of view: nothing grows along a station fence.
   scattered.items=scattered.items.filter(([name,x,,z])=>/Arch|Ledge|Crag/.test(name)||!baseAt(x,z,7))
 }
 return scattered
}
// The one place in the valley where the cherries grow. It reads as a landmark from the wall.
export const orchardHill={x:-58,z:30,r:15}
function scatterWorld(){
 const rng=makeRng(771883)
 const between=(a,b)=>a+(b-a)*rng()
 const items=[]
 const clouds=[]

 // Place iconic natural stone arch spanning the grand southern river
 items.push(['outerArch',stoneArch.x,floor-2.6,stoneArch.z,stoneArch.yaw,1,1,1,0])

 // Place sculpted cliff ledges framing every waterfall lip
 for(const wf of waterfalls){
  const wx=wf.x-sin(wf.yaw)*.65,wz=wf.z-cos(wf.yaw)*.65
  if(abs(wx)<29.2&&wz>-14.5&&wz<29.2)continue
  for(const side of [-1,1]){
   const edge=side*wf.width*.72
   items.push(['outerWaterfallLedge',wx+cos(wf.yaw)*edge,wf.topY-1.04,wz-sin(wf.yaw)*edge,wf.yaw,.38,.86,.64,0])
  }
 }

 // Place broad sculpted mountain rock outcrops fused organically into peak ridges
 for(const p of peaks){
  for(let i=0;i<2;i++){
   const a=i*PI+p.x*.13
   const dist=i===0?p.r*.08:p.r*.34
   const px=p.x+cos(a)*dist,pz=p.z+sin(a)*dist
   if(abs(px)<29.2&&pz>-14.5&&pz<29.2)continue
   const py=outerHeight(px,pz)
   const sx=i===0?between(1.65,2.25):between(1.2,1.6)
   const sy=sx*between(.68,.92)
   // From the deck, the lower faces used to overhang the narrow ridges.
   // Sink the shoulders into the slope and keep the peak's silhouette.
   const width=sx*.68
   // Seat it on its lowest side, or a narrow summit wears it like a mushroom cap.
   const seat=min(py,3+min(...[0,1,2,3].map(k=>outerHeight(px+cos(k*PI/2)*4*width,pz+sin(k*PI/2)*4*width))))
   items.push(['outerPeakCrag',px,seat-4.3*sy,pz,rng()*PI*2,width,sy,width*between(.9,1.15),0])
  }
 }
 // Flanking broad granite outcrops along the northern mountain wall
 for(const [sx,sz,sc] of [[-46,-28,1.35],[-18,-32,1.45],[20,-31,1.5],[48,-26,1.3],[-40,72,1.15],[36,74,1.18]]){
  const sy=outerHeight(sx,sz)
  items.push(['outerPeakCrag',sx,sy-2.4,sz,rng()*PI*2,sc*1.12,sc*between(.72,.92),sc,0])
 }

 // Place foaming river rapids rocks along Sông Mây & below plunge pools
 for(let x=-108;x<=108;x+=11){
  const rx=x+between(-2.4,2.4)
  if(abs(rx+4)<9)continue // Keep stone arch channel wide and dramatic
  const rz=southRiverZ(rx)+between(-2.6,2.6)
  items.push(['outerRiverRock',rx,floor-10.32,rz,rng()*PI*2,between(.85,1.55),between(.75,1.25),between(.85,1.55),0])
 }
 for(const wf of waterfalls){
  if(abs(wf.x)<29.2&&wf.z>-14.5&&wf.z<29.2)continue
  const px=wf.x+sin(wf.yaw)*2.5,pz=wf.z+cos(wf.yaw)*2.5
  items.push(['outerRiverRock',px,wf.botY-.25,pz,rng()*PI*2,between(1.05,1.45),between(.85,1.15),between(1.05,1.45),0])
 }

 // Floating water-lily & lotus clusters in calm highland lake bays
 for(const l of lakes){
  const cnt=l.id==='hoVuc'?4:8
  for(let i=0;i<cnt;i++){
   const a=i/cnt*PI*2+between(-.25,.25)
   const lx=l.x+cos(a)*l.rx*between(.42,.74),lz=l.z+sin(a)*l.rz*between(.42,.74)
   if(abs(lx)<29.2&&lz>-14.5&&lz<29.2)continue
   items.push(['outerLily',lx,l.y-.02,lz,rng()*PI*2,between(.85,1.35),1.0,between(.85,1.35),0])
  }
 }

 // Scatter diverse forests, cedars, wild apples, willows, bamboo, blossoms, shrubs & boulders
 const total=2100
 for(let i=0;i<total;i++){
  const x=between(-124,124),z=between(-62,126)
  // Never spawn inside the playable ±28.8m farm/valley core or on the cliff face
  if(abs(x)<29.2&&z>-14.5&&z<29.2)continue
  if(waterfalls.some(w=>hypot(x-w.x,z-w.z)<5.2))continue
  if(abs(x)>27&&abs(x)<45&&abs(z-mainRiverZ(x))<4.1)continue
  // Keep meadows open for clear sightlines and wildlife herds (allow flowering shrubs near edges)
  const inMeadow=meadows.find(m=>hypot(x-m.x,z-m.z)<m.r*.78)
  if(inMeadow){
   if(hypot(x-inMeadow.x,z-inMeadow.z)>inMeadow.r*.62&&rng()<.32){
    const my=outerHeight(x,z)
    items.push(['outerShrub',x,my-.08,z,rng()*PI*2,between(.85,1.35),between(.85,1.25),between(.85,1.35),0])
   }
   continue
  }
  const gd=outerGorgeDist(x,z)
  const ld=lakeDist(x,z)
  // Keep river channels and lakes free of trees
  if(gd<1.6||ld.d<.9)continue
  if(abs(x)>27&&abs(z-mainRiverZ(x))<2.4)continue
  if(z>46&&z<78&&(abs(x-eastStreamX(z))<2.3||abs(x-westStreamX(z))<2.3))continue

  const y=outerHeight(x,z)
  const hL=outerHeight(x-.8,z),hR=outerHeight(x+.8,z)
  const hD=outerHeight(x,z-.8),hU=outerHeight(x,z+.8)
  const slope=hypot(hR-hL,hU-hD)/1.6
  const density=fbm(x*.048+3,z*.048-7,3)
  if(slope>.92&&rng()>.25)continue

  // Shoreline willows, bamboo, reeds & flowering shrubs
  if(ld.d>=.9&&ld.d<6.5){
   const model=ld.d<2.5&&rng()<.48?'outerFern':ld.d<3.4&&rng()<.28?'outerWillow':x>10&&rng()<.68?'outerBamboo':rng()<.6?'outerShrub':'outerWillow'
   const s=model==='outerFern'?between(1.0,1.65):model==='outerShrub'?between(.9,1.4):model==='outerBamboo'?between(.9,1.45):between(.78,1.28)
   items.push([model,x,y-.08,z,rng()*PI*2,s,s*between(.9,1.18),s,0])
   continue
  }

  // Rocky chasm rims & steep slopes get boulders, cedars & gnarled pines
  if(gd<5.2||slope>.52){
   const r=rng()
   if(r<.50)items.push(['outerBoulder',x,y-.22,z,rng()*PI*2,between(.8,1.95),between(.7,1.4),between(.8,1.8),0])
   else if(r<.72)items.push(['outerCedar',x,y-.12,z,rng()*PI*2,between(.8,1.25),between(.88,1.18),between(.8,1.25),0])
   else items.push(['outerPine',x,y-.12,z,rng()*PI*2,between(.75,1.25),between(.85,1.2),between(.75,1.25),0])
   continue
  }

  // High altitude alpine peaks -> frost pines, cedars and dark firs
  if(y>floor+10.5){
   if(density<.34&&rng()<.6)continue
   const model=y>floor+16.5?'outerFrostPine':rng()<.28?'outerCedar':'outerPine'
   items.push([model,x,y-.12,z,rng()*PI*2,between(.88,1.55),between(.9,1.35),between(.88,1.55),0])
   continue
  }

  // Stands and glades: a wood is dense or absent, and each keeps to its own kind.
  const cherry=hypot(x-orchardHill.x,z-orchardHill.z)<orchardHill.r
  if(!cherry&&density<.47&&rng()<.95)continue
  const roll=rng()
  let model
  if(cherry)model=roll<.8?'outerBlossom':'outerShrub'
  else if(z<-10)model=roll<.74?'outerPine':'outerCedar'
  else if(x>28&&z>24&&z<76)model=roll<.72?'outerBamboo':'outerShrub'
  else if(y>floor+5||x>34)model=roll<.66?'outerPine':roll<.9?'outerCedar':'outerShrub'
  else model=roll<.78?'outerOak':roll<.93?'outerShrub':'outerPine'

  const s=model==='outerShrub'?between(.9,1.45):between(.82,1.52)
  items.push([model,x,y-.12,z,rng()*PI*2,s,s*between(.88,1.18),s,0])
 }

 for(let i=0;i<26;i++){
  const a=i*2.4,r=orchardHill.r*Math.sqrt((i+.5)/26),x=orchardHill.x+cos(a)*r,z=orchardHill.z+sin(a)*r,s=between(.8,1.25)
  if(lakeDist(x,z).d>1.2&&outerGorgeDist(x,z)>2)items.push(['outerBlossom',x,outerHeight(x,z)-.12,z,a,s,s,s,0])
 }

 // Extra dedicated lakeside willows, boulders, blossoms & ferns for postcard framing
 for(const l of lakes){
  for(let i=0;i<16;i++){
   const a=i/16*PI*2+between(-.15,.15)
   const bx=l.x+cos(a)*(l.rx+between(.9,2.9)),bz=l.z+sin(a)*(l.rz+between(.9,2.9))
   if(abs(bx)<29.2&&bz>-14.5&&bz<29.2)continue
   const by=outerHeight(bx,bz)
   if(i%4===0)items.push(['outerWillow',bx,by-.1,bz,rng()*PI*2,between(.88,1.22),between(.9,1.15),between(.88,1.22),0])
   else if(i%4===1)items.push(['outerShrub',bx,by-.1,bz,rng()*PI*2,between(.82,1.15),between(.85,1.1),between(.82,1.15),0])
   else if(i%4===2)items.push(['outerBoulder',bx,by-.24,bz,rng()*PI*2,between(.65,1.35),between(.5,1.0),between(.65,1.25),0])
   else items.push(['outerFern',bx,by-.05,bz,rng()*PI*2,between(.9,1.4),between(.9,1.35),between(.9,1.4),0])
  }
 }

 // Cluster bamboo on the east bank, keeping an opening toward the lake.
 for(let i=0;i<24;i++){
  const x=between(63,72),z=between(48,61),y=outerHeight(x,z)
  if(lakeDist(x,z).d<.9||outerGorgeDist(x,z)<4||abs(z-55)<1.4)continue
  const size=between(.72,1.18)
  items.push(['outerBamboo',x,y-.13,z,rng()*PI*2,size,size,size,0])
 }

 // Drifting valley & peak clouds floating softly over deep chasms & northern range
 for(let i=0;i<22;i++){
  const high=i%3===0
  const x=between(-115,115),z=high?between(-62,10):between(24,116)
  const y=high?between(floor+18,floor+29):between(floor-7.2,floor-2.6)
  clouds.push({x,y,z,yaw:between(-.3,.3),sx:between(1.4,3.1),sy:between(.8,1.4),sz:between(1.2,2.4),speed:between(.35,.9),phase:rng()*PI*2})
 }

 const dry=items.filter(([name,x,,z])=>{
   if(shore(x,z)<=1.05||shelter(x,z,2.1)>=0||trailAt(x,z)?.distance<2.12)return false
   if(baseAt(x,z,2.4)||drivewayAt(x,z))return false
   if(z< -20&&z> -55&&abs(x)<50&&name!=='outerWaterfallLedge'){
     const r=name==='outerPeakCrag'?3:.5
     if(abs(outerHeight(x,z+r)-outerHeight(x,z-r))>r*1.8)return false
   }
   // Keep the approach in front of a station visible above its gate.
   return name==='outerArch'||!baseAt(x,z-6.1,3.93)
 })
 for(const [x,z,w,h] of [[31,15.4,.95,.74],[32.1,15.8,.46,.33],[39,8.24,1.23,1.17],
    [40.29,8.05,.51,.56],[54.8,6.1,1.78,1.91],[56.6,7.7,.95,.96],[58,7.52,.56,.43],
    [66.3,17.8,1.32,2.1],[77.1,17.8,1.48,1.53],[78.38,17.17,.65,.68],[86,3.48,2.72,3.5],[89,3.18,1.32,1.37],[107,22,3.78,3.6]])
  dry.push(['outerIslet',x,sea,z,x,w,h,w,0])
 return {items:dry,clouds}
}

// Unpack Blender-format wilds.bin.gz (<I indexLen><json index><buf>) into Float32/Uint16 meshes
// matching the outerProgram shader attributes without touching WASM linear memory.
export function unpackWilds(bytes){
 const u8=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes)
 const view=new DataView(u8.buffer,u8.byteOffset,u8.byteLength)
 if(u8.byteLength<4)throw Error('Thiếu dữ liệu wilds.bin')
 const len=view.getUint32(0,true)
 if(len%4||4+len>u8.byteLength)throw Error('Mục lục wilds.bin không hợp lệ')
 const spec=JSON.parse(new TextDecoder().decode(u8.subarray(4,4+len)))
 const bodyOff=4+len
 const bodyLen=u8.byteLength-bodyOff
 const out={}
 for(const [name,offset,vertCount,faceCount] of spec){
  if(vertCount<=0||faceCount<=0)throw Error(`Mô hình ${name} rỗng`)
  const end=offset+vertCount*12+faceCount*6
  if(offset<0||end>bodyLen)throw Error(`Mô hình ${name} vượt phạm vi`)
  const positions=new Float32Array(vertCount*3)
  const normals=new Float32Array(vertCount*3)
  const colors=new Float32Array(vertCount*3)
  let p=bodyOff+offset
  for(let i=0;i<vertCount;i++){
   const k=i*3
   positions[k]=view.getInt16(p,true)*.001
   positions[k+1]=view.getInt16(p+2,true)*.001
   positions[k+2]=view.getInt16(p+4,true)*.001
   normals[k]=view.getInt8(p+6)/127
   normals[k+1]=view.getInt8(p+7)/127
   normals[k+2]=view.getInt8(p+8)/127
   colors[k]=u8[p+9]/255
   colors[k+1]=u8[p+10]/255
   colors[k+2]=u8[p+11]/255
   p+=12
  }
  const idxCount=faceCount*3
  const indices=new Uint16Array(idxCount)
  for(let i=0;i<idxCount;i++){
   const idx=view.getUint16(p,true)
   if(idx>=vertCount)throw Error(`Chỉ số đỉnh ${name} lỗi`)
   indices[i]=idx
   p+=2
  }
  out[name]={name,positions,normals,colors,indices}
 }
 return out
}

let cached=null,cachedPacked=false
export function createLandscape(packed=null){
 const hasPacked=Boolean(packed&&Object.keys(packed).length)
 if(cached&&(!hasPacked||cachedPacked))return cached
 const terrainChunks=buildOuterTerrain()
 const waterMesh=buildOuterWater()
 const props=buildPropLibrary()
 if(hasPacked){
  for(const k of Object.keys(props)){
   if(packed[k])props[k]=packed[k]
  }
 }
 const {items,clouds}=scenery()
 cached={terrainChunks,waterMesh,seaTiles:tidalWater(),props,items,clouds,
  sampleClouds(t){
   return clouds.map(c=>{
    const x=((c.x+t*c.speed+136)%272)-136
    const y=c.y+sin(t*.24+c.phase)*.35
    return ['outerCloud',x,y,c.z,c.yaw,c.sx,c.sy,c.sz,0]
   })
  }
 }
 cachedPacked=hasPacked
 return cached
}

// Scenic camera overlook presets for the expanded natural world.
export const scenicOverlooks=[
 ['Hồ Sương',52,48,.76,'🌊','Hồ núi xanh thẳm & rừng trúc'],
 ['Đại vực phía nam',-4,66,.58,'⛰️','Cầu đá tự nhiên trên sông Mây'],
 ['Thác Bạc',-31,mainRiverZ(-31),1.18,'💧','Thác đổ xuống hẻm vực tây',-1.44,1.02,floor-5.4],
 ['Ruộng bậc thang',-36,41,1.12,'🌾','Sườn đồi bậc thang Sa Pa'],
 ['Đỉnh Mây',86,78,.48,'🏔️','Núi cao & đại bàng lượn gió'],
 ['Hồ Tây',-56,48,.78,'🦌','Hồ gương & đàn hươu gặm cỏ'],
 ['Rừng trúc',65,55,1.42,'🎋','Khóm trúc bên dòng suối đông'],
 ['Toàn cảnh',0,34,.27,'🌄','Toàn bộ núi non & thung lũng']
]
