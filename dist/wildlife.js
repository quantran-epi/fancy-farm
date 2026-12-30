import {blockerPose} from './perimeter.js'
import {baseAt} from './outpost-sites.js'
// Procedural low-poly wildlife ecosystem inhabiting the outer valleys,
// meadows, chasm rims, alpine ridges, bamboo groves and highland lakes.
// Completely independent of Minh's farm, camps, power grid and zombie horde.
import {shore} from './coast.js'
import {marineMeshes,sampleSea} from './marine.js'
import {floor,sites,shelter,trailAt,drivewayAt,bayZ} from './highlands.js'
import {outerHeight,lakes,meadows,southRiverZ} from './landscape.js'

const {sin,cos,abs,atan2,hypot,PI}=Math

function makeRng(seed=918273){
 let s=seed>>>0
 return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
}
const clamp=(v,a,b)=>v<a?a:v>b?b:v

class CreatureBuilder{
 constructor(){this.pos=[];this.norm=[];this.col=[];this.idx=[]}
 tri(a,b,c,rgb){
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2]
  const vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]
  let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx
  const len=hypot(nx,ny,nz)||1;nx/=len;ny/=len;nz/=len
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
  const sh=k=>[clamp(rgb[0]*k,0,255),clamp(rgb[1]*k,0,255),clamp(rgb[2]*k,0,255)]
  this.quad(v[3],v[2],v[1],v[0],sh(.9))
  this.quad(v[4],v[5],v[6],v[7],sh(1.0))
  this.quad(v[0],v[1],v[5],v[4],sh(.76))
  this.quad(v[2],v[3],v[7],v[6],sh(1.08))
  this.quad(v[1],v[2],v[6],v[5],sh(.96))
  this.quad(v[3],v[0],v[4],v[7],sh(.88))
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

function buildDeerMesh(name,antlers,spotted,scale=1){
 const m=new CreatureBuilder()
 const fur=spotted?[196,132,76]:antlers?[164,104,58]:[184,124,72]
 const belly=[236,222,196]
 const dark=[78,50,36]
 const horn=[218,204,174]
 // Facing +Z
 m.box(0,.78*scale,0,.46*scale,.44*scale,1.08*scale,fur)
 m.box(0,.62*scale,.02*scale,.38*scale,.16*scale,.88*scale,belly)
 if(spotted){
  for(const [sx,sz] of [[-.24,-.22],[.24,-.12],[-.24,.18],[.24,.24]]){
   m.box(sx*scale,.88*scale,sz*scale,.04*scale,.09*scale,.1*scale,belly)
  }
 }
 // Slender neck & head
 m.box(0,1.08*scale,.50*scale,.22*scale,.48*scale,.26*scale,fur,-.35)
 m.box(0,1.32*scale,.68*scale,.24*scale,.22*scale,.38*scale,fur)
 m.box(0,1.27*scale,.88*scale,.12*scale,.12*scale,.14*scale,dark)
 // Ears
 m.box(-.14*scale,1.42*scale,.58*scale,.06*scale,.16*scale,.1*scale,fur,0,0,.45)
 m.box(.14*scale,1.42*scale,.58*scale,.06*scale,.16*scale,.1*scale,fur,0,0,-.45)
 // White fluffy tail
 m.box(0,.88*scale,-.58*scale,.12*scale,.18*scale,.14*scale,belly,.35)
 // Four graceful legs
 for(const [lx,lz] of [[-.15,.36],[.15,.36],[-.15,-.38],[.15,-.38]]){
  m.box(lx*scale,.32*scale,lz*scale,.1*scale,.64*scale,.11*scale,fur)
  m.box(lx*scale,.04*scale,lz*scale,.1*scale,.09*scale,.12*scale,dark)
 }
 if(antlers){
  for(const s of [-1,1]){
   m.box(s*.13*scale,1.56*scale,.56*scale,.045*scale,.34*scale,.045*scale,horn,-.15,0,-s*.36)
   m.box(s*.25*scale,1.72*scale,.52*scale,.04*scale,.26*scale,.04*scale,horn,.2,0,-s*.55)
   m.box(s*.21*scale,1.62*scale,.65*scale,.038*scale,.18*scale,.038*scale,horn,.65,0,-s*.28)
  }
 }
 return m.build(name)
}

function buildWildlifeMeshes(){
 const meshes=marineMeshes()
 meshes.wildStag=buildDeerMesh('wildStag',true,false,1.16)
 meshes.wildDoe=buildDeerMesh('wildDoe',false,false,1.0)
 meshes.wildFawn=buildDeerMesh('wildFawn',false,true,.66)

 // Sturdy cream mountain goat with curved horns
 {
  const m=new CreatureBuilder()
  const coat=[238,236,226],beard=[212,206,192],hoof=[74,66,60],horn=[138,120,96]
  m.box(0,.62,0,.44,.42,.88,coat)
  m.box(0,.88,.42,.2,.32,.22,coat,-.25)
  m.box(0,1.02,.56,.22,.2,.32,coat)
  m.box(0,.89,.68,.1,.14,.1,beard,.2)
  m.box(0,.68,-.48,.12,.14,.12,coat,-.4)
  for(const s of [-1,1]){
   m.box(s*.09,1.18,.48,.05,.24,.06,horn,-.65,0,-s*.18)
   m.box(s*.11,1.26,.34,.045,.16,.05,horn,-1.1,0,-s*.22)
  }
  for(const [lx,lz] of [[-.15,.28],[.15,.28],[-.15,-.3],[.15,-.3]]){
   m.box(lx,.24,lz,.11,.48,.11,coat)
   m.box(lx,.04,lz,.11,.08,.12,hoof)
  }
  meshes.wildGoat=m.build('wildGoat')
 }

 // Dark bristled forest wild boar
 {
  const m=new CreatureBuilder()
  const hide=[88,68,54],ridge=[62,48,38],snout=[156,112,96],tusk=[238,230,204]
  m.box(0,.48,0,.52,.44,.94,hide)
  m.box(0,.73,-.02,.18,.14,.74,ridge)
  m.box(0,.46,.56,.34,.3,.36,hide)
  m.box(0,.4,.77,.2,.16,.16,snout)
  for(const s of [-1,1]){
   m.box(s*.12,.42,.82,.04,.12,.04,tusk,.3,0,-s*.35)
   m.box(s*.15,.64,.52,.07,.12,.06,ridge)
  }
  for(const [lx,lz] of [[-.18,.3],[.18,.3],[-.18,-.3],[.18,-.3]]){
   m.box(lx,.16,lz,.11,.32,.12,ridge)
  }
  meshes.wildBoar=m.build('wildBoar')
 }

 // Sleek red fox with fluffy white-tipped tail
 {
  const m=new CreatureBuilder()
  const coat=[216,104,42],white=[244,238,224],dark=[64,46,40]
  m.box(0,.44,0,.28,.24,.72,coat)
  m.box(0,.34,.04,.22,.1,.52,white)
  m.box(0,.58,.40,.22,.2,.26,coat)
  m.box(0,.52,.58,.11,.1,.16,coat)
  m.box(0,.52,.66,.06,.06,.06,dark)
  for(const s of [-1,1])m.box(s*.09,.73,.37,.06,.14,.05,dark,0,0,-s*.18)
  // Fluffy angled tail
  m.box(0,.52,-.46,.15,.15,.36,coat,.28)
  m.box(0,.59,-.69,.14,.14,.18,white,.35)
  for(const [lx,lz] of [[-.1,.24],[.1,.24],[-.1,-.26],[.1,-.26]]){
   m.box(lx,.18,lz,.07,.36,.07,dark)
  }
  meshes.wildFox=m.build('wildFox')
 }

 // Soaring golden eagle (body + wings modeled separately for smooth flapping)
 {
  const b=new CreatureBuilder()
  b.box(0,0,0,.32,.22,.82,[98,66,44])
  b.box(0,.04,.46,.22,.18,.26,[236,226,204])
  b.box(0,.01,.62,.1,.09,.14,[236,184,56])
  b.box(0,-.02,-.52,.36,.05,.38,[82,54,36])
  meshes.eagleBody=b.build('eagleBody')

  const w=new CreatureBuilder()
  w.box(.62,0,-.02,1.24,.06,.48,[104,70,46])
  w.box(1.36,0,-.06,.46,.045,.34,[74,50,36])
  meshes.eagleWing=w.build('eagleWing')
 }

 // Smaller forest/mountain bird (body + flapping wing)
 {
  const b=new CreatureBuilder()
  b.box(0,0,0,.16,.14,.42,[68,94,126])
  b.box(0,-.02,.04,.14,.09,.3,[226,232,240])
  b.box(0,0,.26,.06,.05,.09,[226,188,82])
  b.box(0,.02,-.26,.18,.03,.18,[52,72,98])
  meshes.birdBody=b.build('birdBody')

  const w=new CreatureBuilder()
  w.box(.26,0,0,.52,.035,.2,[76,104,136])
  meshes.birdWing=w.build('birdWing')
 }

 // Wild river/lake fish
 {
  const m=new CreatureBuilder()
  m.box(0,0,0,.18,.26,.68,[224,132,76])
  m.box(0,0,-.44,.06,.32,.26,[236,186,120])
  meshes.riverFish=m.build('riverFish')
 }

 // Lightweight fallback stubs for outer zombies & prey carcass (swapped by wilds.bin.gz)
 for(const [i,cloth,flesh] of [[0,[133,73,101],[144,200,135]],[1,[65,110,131],[133,196,155]],[2,[143,104,79],[176,200,120]]]){
  const m=new CreatureBuilder()
  m.box(0,.68,0,.54,.6,.36,cloth)
  m.box(0,1.2,.1,.76,.68,.68,flesh)
  m.box(-.17,.22,0,.18,.44,.2,cloth)
  m.box(.17,.22,0,.18,.44,.2,cloth)
  meshes['wildZombie'+i]=m.build('wildZombie'+i)
 }
 {
  const m=new CreatureBuilder()
  m.box(0,.42,.08,.56,.46,.52,[137,69,105],.5)
  m.box(0,.68,.42,.74,.62,.68,[144,200,135],.6)
  meshes.wildZombieFeed=m.build('wildZombieFeed')
 }
 {
  const m=new CreatureBuilder()
  m.box(0,.22,0,.85,.34,.52,[168,107,66])
  m.box(0,.34,0,.46,.14,.28,[184,76,72])
  meshes.wildCarcass=m.build('wildCarcass')
 }

 return meshes
}

// --- Spawn wildlife populations across matching natural habitats ---
function createPopulations(){
 const rng=makeRng(405921)
 const between=(a,b)=>a+(b-a)*rng()

 const groundCritters=[]
 // Deer herds (stags, does, fawns) in sunlit meadows
 const deerZones=[
  {x:-56,z:65,r:8.5,n:7},
  {x:2,z:42,r:6.8,n:5},
  {x:66,z:31,r:7.5,n:5},
  {x:-35,z:41,r:6.2,n:4}
 ]
 for(const dz of deerZones){
  for(let i=0;i<dz.n;i++){
   const model=i===0?'wildStag':i%3===2?'wildFawn':'wildDoe'
   groundCritters.push({
    model,cx:dz.x,cz:dz.z,rx:between(dz.r*.35,dz.r),rz:between(dz.r*.35,dz.r),
    speed:between(.11,.22),phase:rng()*PI*2,scale:between(.92,1.12),bobRate:between(2.1,3.2),
    kind:'deer'
   })
  }
 }

 // Mountain goats perched & roaming along high rocky chasm rims & ridges
 const goatZones=[
  {x:-28,z:-18,r:6,n:3},{x:32,z:-18,r:6,n:3},
  {x:84,z:78,r:10,n:4},{x:-84,z:22,r:8,n:3},
  {x:-26,z:54,r:5,n:2},{x:26,z:56,r:5,n:2}
 ]
 for(const gz of goatZones){
  for(let i=0;i<gz.n;i++){
   groundCritters.push({
    model:'wildGoat',cx:gz.x,cz:gz.z,rx:between(2.2,gz.r),rz:between(2.2,gz.r),
    speed:between(.08,.16),phase:rng()*PI*2,scale:between(.9,1.15),bobRate:between(1.8,2.8),
    kind:'goat'
   })
  }
 }

 // Wild boars in pine forests & bamboo edges
 const boarZones=[
  {x:42,z:64,r:7,n:3},{x:72,z:59,r:8,n:3},
  {x:-68,z:26,r:7,n:3},{x:48,z:32,r:6,n:2}
 ]
 for(const bz of boarZones){
  for(let i=0;i<bz.n;i++){
   groundCritters.push({
    model:'wildBoar',cx:bz.x,cz:bz.z,rx:between(2.5,bz.r),rz:between(2.5,bz.r),
    speed:between(.13,.24),phase:rng()*PI*2,scale:between(.88,1.12),bobRate:between(3.2,4.4),
    kind:'boar'
   })
  }
 }

 // Red foxes patrolling riverbanks, boulder fields & meadows
 const foxSites=[[-42,46],[46,35],[18,54],[-16,49],[74,40],[-72,62]]
 for(const [x,z] of foxSites){
  groundCritters.push({
   model:'wildFox',cx:x,cz:z,rx:between(4.0,7.5),rz:between(3.5,6.5),
   speed:between(.22,.36),phase:rng()*PI*2,scale:between(.95,1.16),bobRate:between(4.0,5.2),
   kind:'fox'
  })
 }

 // Soaring eagles riding thermals over deep chasms, peaks & north cliffs
 const eagles=[
  {cx:-24,cz:38,r:16,alt:floor+16,speed:.22,phase:0,scale:1.45},
  {cx:26,cz:34,r:18,alt:floor+17,speed:-.19,phase:2.1,scale:1.52},
  {cx:-4,cz:66,r:19,alt:floor+14,speed:.21,phase:4.0,scale:1.6},
  {cx:84,cz:78,r:22,alt:floor+27,speed:.17,phase:1.1,scale:1.55},
  {cx:6,cz:-34,r:26,alt:floor+29,speed:-.15,phase:3.2,scale:1.65},
  {cx:-58,cz:50,r:17,alt:floor+12,speed:.23,phase:5.2,scale:1.42}
 ]

 // Flocks of mountain birds sweeping across the sunlit valleys
 const birdFlocks=[
  {cx:-10,cz:30,rx:42,rz:24,alt:floor+12,speed:.32,phase:.4,count:5},
  {cx:46,cz:46,rx:32,rz:26,alt:floor+10,speed:-.28,phase:2.3,count:5},
  {cx:-52,cz:52,rx:30,rz:22,alt:floor+11,speed:.26,phase:4.1,count:4}
 ]

 // Fish swimming & leaping in the outer highland lakes and southern river
 const lakeFish=[]
 for(const l of lakes){
  for(let i=0;i<5;i++){
   lakeFish.push({lake:l,r:between(.35,.72),speed:between(.28,.55)*(i%2?1:-1),phase:rng()*PI*2,jumpOffset:between(0,14),scale:between(.8,1.3)})
  }
 }
 for(let i=0;i<6;i++){
  lakeFish.push({river:true,xBase:between(-52,52),speed:between(1.4,2.6),phase:rng()*PI*2,scale:between(.85,1.25)})
 }

 // Daytime butterflies & nighttime fireflies around meadows and lakes
 const insects=[]
 for(let i=0;i<44;i++){
  const home=i<24?meadows[i%meadows.length]:lakes[i%lakes.length]
  const rad=i<24?home.r*.72:home.rx*.95
  insects.push({
   x:home.x+between(-rad,rad),
   z:home.z+between(-rad,rad),
   phase:rng()*PI*2,
   speed:between(.8,1.7),
   hue:i%3===0?'#ffe56b':i%3===1?'#ffb6d2':'#9eeeff'
  })
 }

 // Helper ensuring outer zombies never enter Minh's playable ±29.2m core
 const outsideCore=(x,z)=>!(abs(x)<30.2&&z>-15.5&&z<30.2)
 const pushOutCore=(x,z)=>{
  const i=shelter(x,z,2)
  if(i!==-1){
   const c=sites[i],dx=x-c.x,dz=z-c.z
   const p=c.plot
   if(abs(dx)>abs(dz))x=c.x+(dx>0?p.right+2.4:p.left-2.4)
   else z=c.z+(dz>0?p.front+2.4:p.rear-2.4)
  }
  // Keep room beside the wall for the two patrol lanes, and leave the
  // forecourt clear for a visiting rescue unit and its equipment.
  const b=baseAt(x,z,2.95)
  if(b){
   const dx=x-b.x,dz=z-b.z
   if(abs(dx)/7.4>abs(dz)/6.73)x=b.x+Math.sign(dx)*7.41
   else z=b.z+(dz>0?6.74:-6.74)
  }
  const lane=drivewayAt(x,z)
  if(lane)z=lane.z+bayZ+3.47
  if(outsideCore(x,z))return [x,z]
  const dL=x+30.2,dR=30.2-x,dB=30.2-z,dT=z+15.5
  const m=Math.min(dL,dR,dB,dT)
  if(m===dB)return [x,31.2]
  if(m===dT)return [x,-16.5]
  return [m===dL?-31.2:31.2,z]
 }

 // Outer wild zombies: dense hordes, medium packs & sparse stragglers ("chỗ đông chỗ thưa")
 const outerZombies=[]
 const hordeSpecs=[
  // Dense hordes (8–10 walkers)
  {cx:-24,cz:62,r:9.5,n:9,density:'dense'},
  {cx:88,cz:43,r:8.5,n:8,density:'dense'},
  {cx:-76,cz:36,r:11.0,n:8,density:'dense'},
  {cx:24,cz:96,r:12.0,n:10,density:'dense'},
  // Medium roving packs (4–5 walkers)
  {cx:-44,cz:54,r:7.5,n:5,density:'medium'},
  {cx:64,cz:58,r:8.0,n:5,density:'medium'},
  {cx:-42,cz:-26,r:7.0,n:4,density:'medium'},
  {cx:46,cz:-24,r:7.0,n:4,density:'medium'}
 ]
 for(const hz of hordeSpecs){
  for(let i=0;i<hz.n;i++){
   const modePool=hz.density==='dense'?['shamble','shamble','sprint','idle','stalk']:['shamble','idle','stalk','sprint']
   outerZombies.push({
    variant:i%3,cx:hz.cx,cz:hz.cz,
    rx:between(hz.r*.28,hz.r),rz:between(hz.r*.28,hz.r),
    speed:between(.10,.26),phase:rng()*PI*2,
    scale:between(.92,1.12),density:hz.density,
    baseMode:modePool[i%modePool.length],
    cycleOffset:between(0,40),cycleLen:between(24,42)
   })
  }
 }
 // Sparse lone stragglers scattered widely across the outer map
 const stragglerSpots=[
  [-92,6],[-88,64],[-62,92],[-104,44],[-34,88],[-8,92],
  [54,88],[90,34],[94,68],[86,-12],[12,-34],[-14,-36],
  [-66,-22],[68,-26],[40,36],[-36,34]
 ]
 for(let i=0;i<stragglerSpots.length;i++){
  const [sx,sz]=stragglerSpots[i]
  outerZombies.push({
   variant:i%3,cx:sx,cz:sz,
   rx:between(3.0,6.5),rz:between(3.0,6.5),
   speed:between(.06,.14),phase:rng()*PI*2,
   scale:between(.92,1.12),density:'sparse',
   baseMode:i%3===0?'idle':'shamble',
   cycleOffset:between(0,30),cycleLen:between(28,46)
  })
 }

 // 4 live wildlife hunting & feeding packs (stalk -> chase -> kill -> feed on wildCarcass -> disperse)
 const huntPacks=[
  {id:'westDeer',cx:-56,cz:65,r:8.2,preyModel:'wildDoe',count:4,cycle:58,offset:4},
  {id:'southStag',cx:2,cz:42,r:6.8,preyModel:'wildStag',count:3,cycle:64,offset:26},
  {id:'eastMeadow',cx:77,cz:33,r:7.4,preyModel:'wildDoe',count:4,cycle:60,offset:41},
  {id:'farBoar',cx:74,cz:61,r:7.8,preyModel:'wildBoar',count:3,cycle:68,offset:18}
 ].map(p=>({
  ...p,
  members:Array.from({length:p.count},(_,i)=>({
   variant:(i+p.count)%3,
   ang:(i/p.count)*PI*2+.3,
   scale:between(.95,1.12),
   biteRate:between(4.4,5.8),
   bitePhase:rng()*PI*2
  }))
 }))

 // Small roaming groups on the outer ridges. They exist regardless of
 // radio, patrols or missions and never spawn in response to a request.
 for(const [cx,cz] of [[-88,52],[-54,90],[-58,-14],[33,-13],[50,86],[1,54]]){
   for(let j=0;j<5;j++)outerZombies.push({cx,cz,variant:j%3,density:'medium',
     rx:between(1.6,2.55),rz:between(2.7,4.6),speed:between(.12,.255),phase:rng()*PI*2,
     scale:between(.91,1.07),cycleOffset:between(0,30),cycleLen:between(28,46),ridge:true})
 }
 return {groundCritters,eagles,birdFlocks,lakeFish,insects,outerZombies,huntPacks,pushOutCore}
}

let wildPopulation
const population=()=>wildPopulation??=createPopulations()
export function roamingZombie(id,now,camera){
 const pops=population(),z=pops.outerZombies[id],t=now*.001
 const cycle=((t+z.cycleOffset)%z.cycleLen)/z.cycleLen
 // Periodically shift behavior so crowds feel unpredictable and alive
 const behavior=cycle<.18?'idle':cycle<.34&&z.density!=='sparse'?'sprint':cycle<.52?'stalk':'shamble'
 let x,zPos,yaw,pitch,bob=0,scaleY=z.scale
 if(z.ridge){
  const a=t*z.speed+z.phase
  ;[x,zPos]=pops.pushOutCore(z.cx+cos(a)*z.rx,z.cz+sin(a)*z.rz)
  yaw=atan2(-sin(a)*z.rx,cos(a)*z.rz)
  pitch=.09*sin(t*3+z.phase)
  bob=.056*abs(sin(t*3+z.phase))
 }else if(behavior==='idle'){
  const a=z.phase+Math.floor((t+z.cycleOffset)/z.cycleLen)*1.7
  ;[x,zPos]=pops.pushOutCore(z.cx+cos(a)*z.rx*.55,z.cz+sin(a)*z.rz*.55)
  yaw=a+sin(t*.7+z.phase)*.65
  pitch=.06*sin(t*.9+z.phase)
  scaleY=z.scale*(1+.02*sin(t*1.6+z.phase))
 }else{
  const mult=behavior==='sprint'?1.95:behavior==='stalk'?.62:1.0
  const a=t*z.speed*mult+z.phase
  const rx=z.rx*(behavior==='stalk'?.65:1.0)
  const rz=z.rz*(behavior==='stalk'?.65:1.0)
  const rawX=z.cx+cos(a)*rx,rawZ=z.cz+sin(a)*(behavior==='sprint'?rz*.82:rz)
  ;[x,zPos]=pops.pushOutCore(rawX,rawZ)
  const dx=-sin(a)*rx,dz=cos(a)*rz
  yaw=atan2(dx,dz)+sin(t*2.1+z.phase)*.16
  const rate=behavior==='sprint'?7.2:behavior==='stalk'?2.4:3.6
  bob=abs(sin(t*rate+z.phase))*(behavior==='sprint'?.14:.06)
  pitch=behavior==='stalk'?.22:behavior==='sprint'?.18:.07*sin(t*rate+z.phase)
  if(behavior==='stalk')scaleY=z.scale*.92
 }
 if(camera&&!camera.across(x,zPos,3)||shore(x,zPos)<.65||trailAt(x,zPos)?.distance<1.42)return null
 const y=outerHeight(x,zPos)
 return {id,x,z:zPos,y,yaw,scaleY,pitch,bob}
}
export function outerWalkers(now){
 return population().outerZombies.map((_,id)=>roamingZombie(id,now)).filter(Boolean)
}

let cached=null,cachedPacked=false
export function createWildlife(packed=null){
 const hasPacked=Boolean(packed&&Object.keys(packed).length)
 if(cached&&(!hasPacked||cachedPacked))return cached
 const meshes=buildWildlifeMeshes()
 if(hasPacked){
  for(const k of Object.keys(meshes)){
   if(packed[k])meshes[k]=packed[k]
  }
 }
 const pops=population()

 function sample(t,camera,field){
  const list=[]
  sampleSea(list,t,camera)
  // Walking / grazing land wildlife
  for(const c of pops.groundCritters){
   const a=t*c.speed+c.phase
   // Gentle figure-eight / elliptical loop so creatures stay grounded and varied
   const x=c.cx+cos(a)*c.rx
   const z=c.cz+sin(a)*(c.kind==='fox'?c.rz*sin(a*.5):c.rz)
   if(shore(x,z)<.58||(camera&&!camera.across(x,z,4))||baseAt(x,z,2.95)||drivewayAt(x,z)||shelter(x,z,1.5)>=0)continue
   const dx=-sin(a)*c.rx*c.speed
   const dz=c.kind==='fox'
    ?c.rz*(cos(a)*sin(a*.5)+.5*sin(a)*cos(a*.5))*c.speed
    :cos(a)*c.rz*c.speed
   const yaw=atan2(dx,dz)
   const y=outerHeight(x,z)
   const hop=c.kind==='deer'||c.kind==='fox'?abs(sin(t*c.bobRate+c.phase))*.09:abs(sin(t*c.bobRate+c.phase))*.05
   const pitch=sin(t*c.bobRate*.5+c.phase)*.03
   list.push([c.model,x,y+hop,z,yaw,c.scale,c.scale*(1+.025*sin(t*2+c.phase)),c.scale,pitch])
  }

  // Soaring golden eagles with articulated flapping wings
  for(const e of pops.eagles){
   const a=t*e.speed+e.phase
   const x=e.cx+cos(a)*e.r,z=e.cz+sin(a)*e.r
   const y=e.alt+sin(t*.42+e.phase)*1.8
   if(camera&&!camera.sees(x,y,z,5))continue
   const dx=-sin(a)*e.speed,dz=cos(a)*e.speed
   const yaw=atan2(dx,dz)
   const flap=sin(t*2.1+e.phase)>.45?sin(t*6.5+e.phase)*.48:.08*sin(t*1.2+e.phase)
   list.push(['eagleBody',x,y,z,yaw,e.scale,e.scale,e.scale,0])
   list.push(['eagleWing',x,y+.05*e.scale,z,yaw,e.scale,e.scale,e.scale,flap])
   list.push(['eagleWing',x,y+.05*e.scale,z,yaw+PI,e.scale,e.scale,e.scale,flap])
  }

  // Flocks of mountain birds flying in V-formation
  for(const f of pops.birdFlocks){
   const a=t*f.speed+f.phase
   const lx=f.cx+cos(a)*f.rx,lz=f.cz+sin(a)*f.rz
   const ly=f.alt+sin(t*.55+f.phase)*1.4
   if(camera&&!camera.sees(lx,ly,lz,f.count+3))continue
   const dx=-sin(a)*f.rx*f.speed,dz=cos(a)*f.rz*f.speed
   const yaw=atan2(dx,dz),sx=sin(yaw),cx=cos(yaw)
   for(let j=0;j<f.count;j++){
    const side=j===0?0:(j%2?1:-1),row=Math.ceil(j/2)
    const ox=side*row*1.25,oz=-row*1.1
    const bx=lx+ox*cx+oz*sx,bz=lz-ox*sx+oz*cx
    const by=ly+sin(t*2.2+j)*.28
    const flap=sin(t*8.4+j*.9+f.phase)*.58
    list.push(['birdBody',bx,by,bz,yaw,1.0,1.0,1.0,0])
    list.push(['birdWing',bx,by+.03,bz,yaw,1.0,1.0,1.0,flap])
    list.push(['birdWing',bx,by+.03,bz,yaw+PI,1.0,1.0,1.0,flap])
   }
  }

  // Swimming & breaching fish in highland lakes and grand southern river
  for(const fi of pops.lakeFish){
   if(fi.lake){
    const l=fi.lake,a=t*fi.speed+fi.phase
    const x=l.x+cos(a)*l.rx*fi.r,z=l.z+sin(a)*l.rz*fi.r
    const dx=-sin(a)*fi.speed,dz=cos(a)*fi.speed
    const jump=(t+fi.jumpOffset)%12.5
    const breach=jump<.95?sin(jump/.95*PI)*1.25:0
    const y=l.y-.08+breach
   if(camera&&!camera.sees(x,y,z,2))continue
    list.push(['riverFish',x,y,z,atan2(dx,dz),fi.scale,fi.scale,fi.scale,breach>0?.4*cos(jump/.95*PI):0])
   }else{
    const x=((fi.xBase+t*fi.speed+60)%120)-60
    const z=southRiverZ(x)+sin(t*.7+fi.phase)*1.6
    const y=floor-10.12+.05*sin(t*2+fi.phase)
   if(camera&&!camera.sees(x,y,z,2))continue
    list.push(['riverFish',x,y,z,PI*.5,fi.scale,fi.scale,fi.scale,0])
   }
  }

  // The camera and radio read the same live walkers, even after reloading.
  const clock=field?.now??t*1000,r=field?.rescue
  const locks=new Map()
  const bind=q=>{if(q?.contact)for(const p of q.contact.pack)locks.set(p.id,{q,p})}
  bind(r?.job)
  if(field?.outposts)for(const s of field.outposts)bind(s.sweep)
  for(const [id,z] of pops.outerZombies.entries()){
   const bound=locks.get(id)
   const p=bound?blockerPose(bound.q,bound.p,clock):roamingZombie(id,clock,camera)
   if(bound)p.y=outerHeight(p.x,p.z)
   if(!p||camera&&!camera.across(p.x,p.z,3))continue
   list.push(['wildZombie'+z.variant,p.x,p.y+p.bob,p.z,p.yaw,z.scale,p.scaleY,z.scale,p.pitch])
  }

  // 4 live hunt packs cycling smoothly: stalk -> chase prey -> feed on carcass -> disperse
  for(const hp of pops.huntPacks){
   const u=((t+hp.offset)%hp.cycle)/hp.cycle
   // Deterministic kill/carcass spot inside the meadow
   const kAng=Math.floor((t+hp.offset)/hp.cycle)*1.9+hp.offset*.17
   const [kx,kz]=pops.pushOutCore(hp.cx+cos(kAng)*hp.r*.42,hp.cz+sin(kAng)*hp.r*.42)
   if(camera&&!camera.across(kx,kz,18))continue
   const ky=outerHeight(kx,kz)
   if(u<.36){
    // STALK: prey grazes calmly while zombies slowly close in around it
    const pa=u/.36*PI*1.1+kAng
    const [px,pz]=pops.pushOutCore(kx+cos(pa)*2.2,kz+sin(pa)*2.2)
    const py=outerHeight(px,pz)
    list.push([hp.preyModel,px,py+abs(sin(t*2.2+hp.offset))*.05,pz,atan2(-sin(pa),cos(pa)),1.02,1.02,1.02,.04*sin(t*2)])
    const dist=7.6-4.2*(u/.36)
    for(const mb of hp.members){
     const a=mb.ang+t*.09
     const [zx,zz]=pops.pushOutCore(px+cos(a)*dist,pz+sin(a)*dist)
     const zy=outerHeight(zx,zz)
     list.push(['wildZombie'+mb.variant,zx,zy+abs(sin(t*2.6+mb.bitePhase))*.05,zz,atan2(px-zx,pz-zz),mb.scale,mb.scale*.93,mb.scale,.20])
    }
   }else if(u<.54){
    // CHASE: prey bolts fast toward the center; pack sprints in hot pursuit
    const ct=(u-.36)/.18
    const sAng=kAng+1.8
    const sx=hp.cx+cos(sAng)*hp.r*.78,sz=hp.cz+sin(sAng)*hp.r*.78
    const [px,pz]=pops.pushOutCore(sx+(kx-sx)*ct,sz+(kz-sz)*ct)
    const py=outerHeight(px,pz)
    const pyaw=atan2(kx-sx,kz-sz)
    list.push([hp.preyModel,px,py+abs(sin(t*9.5+hp.offset))*.26,pz,pyaw,1.02,1.02,1.02,.12*sin(t*9.5)])
    for(const mb of hp.members){
     const trail=4.8-3.5*ct
     const [zx,zz]=pops.pushOutCore(px-sin(pyaw)*trail+cos(mb.ang)*1.3,pz-cos(pyaw)*trail+sin(mb.ang)*1.3)
     const zy=outerHeight(zx,zz)
     list.push(['wildZombie'+mb.variant,zx,zy+abs(sin(t*7.8+mb.bitePhase))*.14,zz,atan2(px-zx,pz-zz),mb.scale,mb.scale,mb.scale,.24])
    }
   }else if(u<.90){
    // FEED: prey lies as wildCarcass while pack crouches & gnaws around it
    list.push(['wildCarcass',kx,ky-.04,kz,kAng*.6,1.05,1.05,1.05,0])
    for(const mb of hp.members){
     const r=1.18
     const [zx,zz]=pops.pushOutCore(kx+cos(mb.ang)*r,kz+sin(mb.ang)*r)
     const zy=outerHeight(zx,zz)
     const chomp=abs(sin(t*mb.biteRate+mb.bitePhase))
     list.push(['wildZombieFeed',zx,zy-.02,zz,atan2(kx-zx,kz-zz),mb.scale,mb.scale*(.94+.07*chomp),mb.scale,.12+.22*chomp])
    }
   }else{
    // DISPERSE: carcass gone, zombies straighten up and drift back into the treeline
    const dt=(u-.90)/.10
    for(const mb of hp.members){
     const dist=1.4+dt*6.8
     const [zx,zz]=pops.pushOutCore(kx+cos(mb.ang)*dist,kz+sin(mb.ang)*dist)
     const zy=outerHeight(zx,zz)
     list.push(['wildZombie'+mb.variant,zx,zy+abs(sin(t*3.2+mb.bitePhase))*.06,zz,mb.ang,mb.scale,mb.scale,mb.scale,.08])
    }
   }
  }

  return list
 }

 function zombieSnapshot(t){
  const modes=new Set()
  let carcassCount=0,feedCount=0,standingCount=0
  for(const z of pops.outerZombies){
   const cycle=((t+z.cycleOffset)%z.cycleLen)/z.cycleLen
   modes.add(cycle<.18?'idle':cycle<.34&&z.density!=='sparse'?'sprint':cycle<.52?'stalk':'shamble')
   standingCount++
  }
  const carcasses=[],feeders=[]
  for(const hp of pops.huntPacks){
   const u=((t+hp.offset)%hp.cycle)/hp.cycle
   if(u<.36)modes.add('stalk')
   else if(u<.54)modes.add('chase')
   else if(u<.90){
    modes.add('feed')
    const kAng=Math.floor((t+hp.offset)/hp.cycle)*1.9+hp.offset*.17
    const [kx,kz]=pops.pushOutCore(hp.cx+cos(kAng)*hp.r*.42,hp.cz+sin(kAng)*hp.r*.42)
    carcasses.push([kx,kz])
    carcassCount++
    for(const mb of hp.members){
     const [zx,zz]=pops.pushOutCore(kx+cos(mb.ang)*1.18,kz+sin(mb.ang)*1.18)
     feeders.push([zx,zz,kx,kz])
     feedCount++
    }
   }else modes.add('shamble')
  }
  return {modes:[...modes],carcassCount,feedCount,standingCount,carcasses,feeders}
 }

 cached={meshes,pops,sample,zombieSnapshot}
 cachedPacked=hasPacked
 return cached
}
