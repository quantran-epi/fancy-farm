import {blockerPose} from './perimeter.js'
import {baseAt} from './outpost-sites.js'
// Wildlife ecosystem inhabiting the outer valleys,
// meadows, chasm rims, alpine ridges, bamboo groves and highland lakes.
// Completely independent of Minh's farm, camps, power grid and zombie horde.
import {shore} from './coast.js'
import {marineMeshes,sampleSea} from './marine.js'
import {floor,sites,shelter,trailAt,drivewayAt,bayZ} from './highlands.js'
import {outerHeight,lakes,meadows,southRiverZ} from './landscape.js'
import {layLoop,onLoop,roam} from './roam.js'

const {sin,cos,abs,atan2,hypot,min,max,PI}=Math

function makeRng(seed=918273){
 let s=seed>>>0
 return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
}
// How each body bends, read by the vertex shader in gpu.js. Metres at rest.
// Walkers [1, belly, rump, stride, neck height, neck depth, neck reach]: legs
//   swing below the belly between rump and neck, the head dips to graze.
// Swimmers [2 sideways | 3 up and down, where it starts, length of the tail, sweep].
// Flappers [4, shoulder, 0 along X | 1 along Z].
const flex={
 wildStag:[1,.62,-.85,.42,.95,.35,.55],wildDoe:[1,.55,-.8,.42,.85,.3,.5],wildFawn:[1,.3,-.5,.42,.5,.15,.3],
 wildGoat:[1,.37,-.7,.42,.62,.33,.35],wildBoar:[1,.32,-.66,.42,.5,.3,.4],wildFox:[1,.22,-.34,.5,.38,.28,.25],
 riverFish:[2,.2,.63,.1],dolphin:[3,.25,1.4,.2],whale:[3,.4,3.1,.34],
 eagleBody:[4,.16,0],birdBody:[4,.07,0],seaTurtle:[4,.24,1]
}
// The drawn ground cuts across hollows. Feet follow it, not the exact curve.
const seat=(x,z)=>max(outerHeight(x,z),(outerHeight(x+.7,z)+outerHeight(x-.7,z)+outerHeight(x,z+.7)+outerHeight(x,z-.7))/4)
// Phase gained per metre, so that the hooves do not slide.
const gait=name=>PI/2/(flex[name][1]*sin(flex[name][3]))

// --- Spawn wildlife populations across matching natural habitats ---
function createPopulations(){
 const rng=makeRng(405921)
 const between=(a,b)=>a+(b-a)*rng()

 // Each place keeps the first few animals. The draws for the rest still run,
 // so the walkers generated further down keep their posts.
 const groundCritters=[]
 // Deer herds (stags, does, fawns) in sunlit meadows
 const deerZones=[
  {x:-56,z:65,r:8.5,n:7,keep:3},
  {x:2,z:42,r:6.8,n:5,keep:0},
  {x:66,z:31,r:7.5,n:5,keep:3},
  {x:-35,z:41,r:6.2,n:4,keep:0}
 ]
 for(const dz of deerZones){
  for(let i=0;i<dz.n;i++){
   const model=i===0?'wildStag':i%3===2?'wildFawn':'wildDoe'
   const deer={
    model,cx:dz.x,cz:dz.z,rx:between(dz.r*.35,dz.r),rz:between(dz.r*.35,dz.r),
    speed:between(.11,.22),phase:rng()*PI*2,scale:between(.92,1.12),bobRate:between(2.1,3.2),
    kind:'deer'
   }
   if(i<dz.keep)groundCritters.push(deer)
  }
 }

 // Mountain goats perched & roaming along high rocky chasm rims & ridges
 const goatZones=[
  {x:-28,z:-18,r:6,n:3,keep:1},{x:32,z:-18,r:6,n:3,keep:0},
  {x:84,z:78,r:10,n:4,keep:3},{x:-84,z:22,r:8,n:3,keep:0},
  {x:-26,z:54,r:5,n:2,keep:0},{x:26,z:56,r:5,n:2,keep:0}
 ]
 for(const gz of goatZones){
  for(let i=0;i<gz.n;i++){
   const goat={
    model:'wildGoat',cx:gz.x,cz:gz.z,rx:between(2.2,gz.r),rz:between(2.2,gz.r),
    speed:between(.08,.16),phase:rng()*PI*2,scale:between(.9,1.15),bobRate:between(1.8,2.8),
    kind:'goat'
   }
   if(i<gz.keep)groundCritters.push(goat)
  }
 }

 // Wild boars in pine forests & bamboo edges
 const boarZones=[
  {x:42,z:64,r:7,n:3,keep:0},{x:72,z:59,r:8,n:3,keep:0},
  {x:-68,z:26,r:7,n:3,keep:0},{x:48,z:32,r:6,n:2,keep:2}
 ]
 for(const bz of boarZones){
  for(let i=0;i<bz.n;i++){
   const boar={
    model:'wildBoar',cx:bz.x,cz:bz.z,rx:between(2.5,bz.r),rz:between(2.5,bz.r),
    speed:between(.13,.24),phase:rng()*PI*2,scale:between(.88,1.12),bobRate:between(3.2,4.4),
    kind:'boar'
   }
   if(i<bz.keep)groundCritters.push(boar)
  }
 }

 // Red foxes patrolling riverbanks, boulder fields & meadows
 const foxSites=[[-42,46],[46,35],[18,54],[-16,49],[74,40],[-72,62]]
 for(const [i,[x,z]] of foxSites.entries()){
  const fox={
   model:'wildFox',cx:x,cz:z,rx:between(4.0,7.5),rz:between(3.5,6.5),
   speed:between(.22,.36),phase:rng()*PI*2,scale:between(.95,1.16),bobRate:between(4.0,5.2),
   kind:'fox'
  }
  if(i%3===0)groundCritters.push(fox)
 }

 // Soaring eagles riding thermals over deep chasms, peaks & north cliffs
 const eagles=[
  {cx:26,cz:34,r:18,alt:floor+17,speed:-.19,phase:2.1,scale:1.52},
  {cx:6,cz:-34,r:26,alt:floor+29,speed:-.15,phase:3.2,scale:1.65}
 ]

 // Flocks of mountain birds sweeping across the sunlit valleys
 const birdFlocks=[
  {cx:-10,cz:30,rx:42,rz:24,alt:floor+12,speed:.32,phase:.4,count:4},
  {cx:-52,cz:52,rx:30,rz:22,alt:floor+11,speed:.26,phase:4.1,count:3}
 ]

 // Fish swimming & leaping in the outer highland lakes and southern river
 const lakeFish=[]
 for(const l of lakes){
  for(let i=0;i<5;i++){
   const fish={lake:l,r:between(.35,.72),speed:between(.28,.55)*(i%2?1:-1),phase:rng()*PI*2,jumpOffset:between(0,14),scale:between(.8,1.3)}
   if(i<3)lakeFish.push(fish)
  }
 }
 for(let i=0;i<6;i++){
  const fish={river:true,xBase:between(-52,52),speed:between(.5,1.1),phase:rng()*PI*2,scale:between(.85,1.25)}
  if(i<3)lakeFish.push(fish)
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
   outerZombies.push({
    variant:i%3,way:i%2?1:-1,cx:hz.cx,cz:hz.cz,
    rx:between(hz.r*.28,hz.r),rz:between(hz.r*.28,hz.r),
    speed:between(.10,.26),phase:rng()*PI*2,
    scale:between(.92,1.12),density:hz.density,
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
   variant:i%3,way:i%2?1:-1,cx:sx,cz:sz,
   rx:between(3.0,6.5),rz:between(3.0,6.5),
   speed:between(.06,.14),phase:rng()*PI*2,
   scale:between(.92,1.12),density:'sparse',
   cycleOffset:between(0,30),cycleLen:between(28,46)
  })
 }

 // 4 live wildlife hunting & feeding packs (stalk -> chase -> kill -> feed on wildCarcass -> disperse)
 const huntPacks=[
  {id:'westDeer',cx:-56,cz:65,r:8.2,preyModel:'wildDoe',count:4,cycle:58,offset:4},
  {id:'southStag',cx:2,cz:42,r:6.8,preyModel:'wildStag',count:3,cycle:64,offset:26},
  {id:'eastMeadow',cx:77,cz:33,r:7.4,preyModel:'wildDoe',count:4,cycle:60,offset:41},
  {id:'farBoar',cx:72,cz:59,r:8,preyModel:'wildBoar',count:3,cycle:68,offset:18}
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
 for(const [cx,cz] of [[-87.1,53.6],[-53.1,91.6],[-57.1,-12.4],[52.1,-9.6],[50.9,87.6],[.1,57.4]]){
   for(let j=0;j<5;j++)outerZombies.push({cx,cz,variant:j%3,way:j%2?1:-1,density:'medium',
     rx:between(1.3,1.6),rz:between(3.2,4.6),speed:between(.12,.255),phase:rng()*PI*2,
     scale:between(.91,1.07),cycleOffset:between(0,30),cycleLen:between(28,46),ridge:true})
 }
 return {groundCritters,eagles,birdFlocks,lakeFish,insects,outerZombies,huntPacks,pushOutCore}
}

// Metres a second, and the share of the time spent on it.
const habits={
 deer:[['graze',.48,0],['walk',.30,.55],['graze',.14,0],['trot',.08,2.1]],
 goat:[['graze',.55,0],['walk',.30,.45],['graze',.15,0]],
 boar:[['root',.36,0],['walk',.40,.60],['root',.14,0],['trot',.10,1.7]],
 fox:[['watch',.22,0],['walk',.38,.85],['watch',.12,0],['trot',.28,2.0]]
}
// How far the head comes down to feed, in radians. A fox keeps watch.
const bow={deer:1.45,goat:1.05,boar:.42,fox:0}
let wildPopulation
const population=()=>wildPopulation??=createPopulations()
// Mostly standing and drifting. Now and then something sets one off.
const drift=[['idle',.26,0],['shamble',.34,.34],['stalk',.20,.20],['idle',.10,0],['sprint',.10,1.05]]
const alone=[['idle',.40,0],['shamble',.38,.30],['stalk',.22,.18]]
const grounds=new WeakMap()
function ground(c,trail){
 if(!grounds.has(c))grounds.set(c,layLoop(c.cx,c.cz,c.rx,c.rz,c.ridge?1.45:trail))
 return grounds.get(c)
}
// The packs beside a station keep pacing its fence.
const prowl=[['shamble',.42,.42],['stalk',.16,.24],['shamble',.42,.42]]
const planOf=z=>z.ridge?prowl:z.density==='sparse'?alone:drift
function modeAt(z,t){
 let u=((t+z.cycleOffset)%z.cycleLen)/z.cycleLen
 for(const [mode,share] of planOf(z))if((u-=share)<0)return mode
 return 'idle'
}
export function roamingZombie(id,now,camera){
 const pops=population(),z=pops.outerZombies[id],t=now*.001
 if(camera&&!camera.across(z.cx,z.cz,18))return null
 const loop=ground(z,1.9)
 if(!loop)return null
 const p=roam(loop,planOf(z),z.cycleLen,t+z.cycleOffset+z.phase*40,z.way),{x,z:zPos,mode}=p
 if(camera&&!camera.across(x,zPos,3))return null
 const yaw=p.yaw+(mode==='idle'?.5*sin(t*.31+z.phase):0),bob=.05*min(1,p.speed*2)*abs(sin(p.d*5))
 const pitch=mode==='sprint'?.18:mode==='stalk'?.22:.07*sin(t*.9+z.phase)
 return {id,x,z:zPos,y:outerHeight(x,zPos),yaw,scaleY:z.scale,pitch,bob,mode}
}
export function outerWalkers(now){
 return population().outerZombies.map((_,id)=>roamingZombie(id,now)).filter(Boolean)
}

const undead=(p,who,mode,y)=>Object.assign(p,{who,mode,ground:y})
const ramp=(a,b,v)=>{v=min(1,max(0,(v-a)/(b-a)));return v*v*(3-2*v)}
const quarry=[['graze',.40,0],['trot',.16,2.6],['graze',.20,0],['walk',.24,.5]]
function hunt(hp,t){
 const loop=hp.loop===undefined?hp.loop=layLoop(hp.cx,hp.cz,hp.r,hp.r,1.9,2):hp.loop
 if(!loop||loop.length<9)return null
 const s=t+hp.offset,n=Math.floor(s/hp.cycle),u=s/hp.cycle-n
 const prey=roam(loop,quarry,hp.cycle,s),kx=loop.x,kz=loop.z
 // Where the animal stood grazing decides the direction of this attempt.
 const [gx,gz]=onLoop(loop,roam(loop,quarry,hp.cycle,n*hp.cycle).d),far=hypot(gx-kx,gz-kz)||1
 const out=ramp(0,.38,u)*.45+ramp(.38,.54,u)*.50,back=ramp(.56,.72,u),k=out*(1-back)
 const members=hp.members.map(mb=>{
   const ax=kx+1.18*cos(mb.ang),az=kz+1.18*sin(mb.ang)
   // Fan out a little on the way, always inside the clearing.
   const side=.35*cos(mb.ang*2),reach=max(.5,1-1.5/far)
   const bx=kx+(gx-kx)*reach-(gz-kz)/far*side,bz=kz+(gz-kz)*reach+(gx-kx)/far*side
   const feeding=k<.004,ahead=u<.55?1:-1
   return {x:ax+(bx-ax)*k,z:az+(bz-az)*k,feeding,yaw:feeding?atan2(kx-ax,kz-az):atan2((bx-ax)*ahead,(bz-az)*ahead)}
 })
 return {prey,kx,kz,u,members}
}
let cached=null,cachedPacked=false
export function createWildlife(packed=null){
 const hasPacked=Boolean(packed&&Object.keys(packed).length)
 if(cached&&(!hasPacked||cachedPacked))return cached
 const meshes=marineMeshes()
 for(const [name,mesh] of Object.entries(packed??{}))if(!name.startsWith('outer'))meshes[name]=flex[name]?{...mesh,flex:flex[name]}:mesh
 const pops=population()

 function sample(t,camera,field){
  const list=[]
  sampleSea(list,t,camera)
  // Walking / grazing land wildlife
  for(const c of pops.groundCritters){
   if(camera&&!camera.across(c.cx,c.cz,c.rx+12))continue
   const loop=ground(c,0)
   if(!loop)continue
   const p=roam(loop,habits[c.kind],c.cycleLen??=26+(c.phase*7.3)%19,t+c.phase*37,c.speed*50%2<1?1:-1)
   if(camera&&!camera.across(p.x,p.z,4))continue
   // Hooves only leave the ground while they cover it. A standing animal
   // grazes for a while, then lifts its head to look around.
   const going=min(1,p.speed*1.6),pace=p.d*gait(c.model)/c.scale
   const graze=(1-going)*bow[c.kind]*ramp(-.35,.2,sin(t*.37+c.phase))
   list.push([c.model,p.x,seat(p.x,p.z),p.z,p.yaw+(1-going)*.25*sin(t*.23+c.phase),c.scale,c.scale,c.scale,0,pace,going,graze])
  }

  // Soaring golden eagles with articulated flapping wings
  for(const e of pops.eagles){
   const a=t*e.speed+e.phase
   const x=e.cx+cos(a)*e.r,z=e.cz+sin(a)*e.r
   const y=e.alt+sin(t*.42+e.phase)*1.8
   if(camera&&!camera.sees(x,y,z,5))continue
   const dx=-sin(a)*e.speed,dz=cos(a)*e.speed
   const yaw=atan2(dx,dz)
   // Long glides on wings held slightly high, a few slow beats in between.
   const beat=ramp(.55,.8,sin(t*.6+e.phase)),lean=.28*Math.sign(e.speed)
   list.push(['eagleBody',x,y,z,yaw,e.scale,e.scale,e.scale,lean*(1-beat),t*5.2+e.phase,.05+.45*beat,.1])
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
    const beat=ramp(-.5,.1,sin(t*.7+j*1.9+f.phase))
    list.push(['birdBody',bx,by,bz,yaw,1,1,1,0,t*7.4+j*.9+f.phase,.08+.5*beat,.06])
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
    const y=l.y-.1+.06*sin(t*.8+fi.phase)+breach
   if(camera&&!camera.sees(x,y,z,2))continue
    list.push(['riverFish',x,y,z,atan2(dx,dz),fi.scale,fi.scale,fi.scale,0,t*(breach>0?17:6)+fi.phase,1,0])
   }else{
    const x=((fi.xBase+t*fi.speed+60)%120)-60
    const z=southRiverZ(x)+sin(t*.7+fi.phase)*1.6
    const y=floor-10.12+.05*sin(t*2+fi.phase)
   if(camera&&!camera.sees(x,y,z,2))continue
    list.push(['riverFish',x,y,z,PI*.5,fi.scale,fi.scale,fi.scale,0,t*7+fi.phase,1,0])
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
   list.push(undead(['wildZombie'+z.variant,p.x,p.y+p.bob,p.z,p.yaw,z.scale,z.scale,z.scale,p.pitch],id,bound?'siege':p.mode,p.y))
  }

  // The pack rises from a carcass, creeps up on a grazing animal, loses the
  // race and shuffles back to its meal. Nobody appears out of thin air.
  for(const [n,hp] of pops.huntPacks.entries()){
   if(camera&&!camera.across(hp.cx,hp.cz,20))continue
   const h=hunt(hp,t)
   if(!h)continue
   const {prey:p,kx,kz,u}=h
   list.push([hp.preyModel,p.x,seat(p.x,p.z),p.z,p.yaw,1,1,1,0,p.d*gait(hp.preyModel),min(1,p.speed*1.6),p.speed<.1?(hp.preyModel==='wildBoar'?bow.boar:bow.deer)*ramp(-.35,.2,sin(t*.5)):0])
   list.push(['wildCarcass',kx,outerHeight(kx,kz)-.03,kz,hp.offset,1,1,1,0])
   for(const [j,mb] of hp.members.entries()){
    const q=h.members[j],y=outerHeight(q.x,q.z),chomp=abs(sin(t*mb.biteRate+mb.bitePhase))
    list.push(undead(q.feeding
     ?['wildZombieFeed',q.x,y-.02,q.z,q.yaw,mb.scale,mb.scale*(.94+.07*chomp),mb.scale,.12+.22*chomp]
     :['wildZombie'+mb.variant,q.x,y,q.z,q.yaw,mb.scale,mb.scale,mb.scale,.16],200+n*8+j,q.feeding?'feed':u<.36?'stalk':u<.54?'sprint':'shamble',y))
   }
  }

  return list
 }

 function zombieSnapshot(t){
  const modes=new Set()
  let carcassCount=0,feedCount=0,standingCount=0
  for(const z of pops.outerZombies){modes.add(modeAt(z,t+z.phase*40));standingCount++}
  const carcasses=[],feeders=[]
  for(const hp of pops.huntPacks){
   const h=hunt(hp,t)
   if(!h)continue
   modes.add(h.u<.38?'stalk':h.u<.54?'chase':'shamble')
   carcasses.push([h.kx,h.kz]);carcassCount++
   for(const q of h.members)if(q.feeding){modes.add('feed');feeders.push([q.x,q.z,h.kx,h.kz]);feedCount++}
  }
  return {modes:[...modes],carcassCount,feedCount,standingCount,carcasses,feeders}
 }

 cached={meshes,pops,sample,zombieSnapshot}
 cachedPacked=hasPacked
 return cached
}
