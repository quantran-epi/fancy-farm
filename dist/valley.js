import {decision} from './valley-memory.js'
// World coordinates are in metres. The refuge is an island. Use the same boundary for terrain, agents and picking.
import {insideBend,westExpansion} from './river.js'
import {plateau,radius} from './yard-plan.js'
import {shore,sea,beachRise} from './coast.js'
import {channels,request,confirmRequest} from './radio.js'
import {buildPursuit} from './pursuit.js'
import {log} from './life.js'
const {abs,max,hypot,atan2,sin,cos,PI}=Math
import {sites,passes,terraces,spans,onSpan,shelter,trailAt,bus,nearBus,floor,riverZ,gully,innerRise} from './highlands.js'
import {outerHeight,outerGorgeDist,mainRiverZ,lakes} from './landscape.js'
export {bus,nearBus,floor,riverZ,gully,terraces,spans,shelter}
export const winch=[1.183,8.338]
// Separate winches. Outsiders pick up at water level and never set foot on the hill.
export const pickup=[winch[0],12.18]
// Minh's own way out: a plank over the wall, a rope ladder that is only let down
// while someone uses it, and a guarded pier with his boat. Guests stop at the winch.
export const jetty={x:-.277,z:9.29,ladderZ:10.35,waterZ:12.18,deck:-8.82}
export {radius}
export function edge(a,d=0){
 const x=sin(a),z=cos(a),r=1/radius(x-.192,z-1.835)+d
 return [x*r+plateau.x,z*r+plateau.z]
}
export const camps=[
 {coat:0,likes:[0,2,4,9,13,19,153,155,156,167],thanks:'Nồi súp tối nay đủ chia cho cả đội rồi.'},
 {coat:1,likes:[7,8,11,17,20,151,154],thanks:'Tụi mình nhận được rồi. Đèn xanh bên chòi là lời cảm ơn nhé.'},
 {coat:2,likes:[1,6,10,16,18,168,169,170,171],thanks:'Chuyến đi vừa rồi dài quá. Có bữa ăn này thì ấm bụng rồi.'},
 {coat:3,likes:[3,5,12,14,15,152],thanks:'Bọn mình sẽ chia phần cho cả hai bạn đang trực đêm.'},
 {coat:1,likes:[1,5,10,12,17],thanks:'Từ tận đây vẫn trông thấy mái nhà của Minh. Cảm ơn nhé!'}
].map((c,i)=>({...c,...sites[i],name:channels[i].name}))
export const spawn=i=>passes[i][0].slice(0,2)
export const gap=(x,z)=>hypot(x-winch[0],z-winch[1])
export const campNear=(x,z,pad=4)=>camps.findIndex(c=>hypot(c.x-x,c.z-z)<pad)
// How far the outer bank keeps from the hill. It does not move with the wall.
const clearing=(x,z)=>((abs(x+.192)/9.71)**3.15+(max(0,z+1.835)/8.27)**3.15)**(1/3.15)
export const valleyPoint=(x,z)=>z> -7.65&&clearing(x,z)>1.219&&abs(x)<27&&z<27
const beyond=(x,z)=>abs(x)>28||z>28||z< -9.2
export function bank(x,z){
 if(!beyond(x,z))return Math.min(shore(x,z),gully(x,z)-1.829,x< -18?abs(z-riverZ(x))-.981:100)
 let margin=Math.min(shore(x,z),outerGorgeDist(x,z))
 if(abs(x)>27)margin=Math.min(margin,abs(z-mainRiverZ(x))-1.84)
 for(const l of lakes)margin=Math.min(margin,(hypot((x-l.x)/l.rx,(z-l.z)/l.rz)-1.06)*Math.min(l.rx,l.rz))
 return margin
}
export const crossing=onSpan
export const grove=(x,z)=>sin(.579*x+z*.323)+cos(.524*z-.27*x)+.714*sin(.799*x-.69*z)
export function elevation(x,z){
 if(onSpan(x,z))return trailAt(x,z).h
 if(beyond(x,z)){
  const path=trailAt(x,z)
  if(path?.distance<=1.6&&shelter(x,z,6)<0&&!onSpan(x,z,4))return path.h
  return outerHeight(x,z)-floor
 }
 return beachRise(shore(x,z),innerRise(x,z),x,z)
}
export const groundY=(x,z)=>floor+elevation(x,z)
// From each outer landing the last leg is strictly afloat. Locate the
// waterline on the real terrain instead of hard-coding a beach height.
const channelsIn=[
 [[-21,5],[-18,6.8],[-15.5,10.2],[-10.7,13.2],[-6.7,14.86],[-4,15.32],[-1.45,15.25]],
 [[22,5],[21.8,9.4],[19,12.35],[15.4,13.35],[9.54,13.4],[4.27,14]],
 [[-6,16.9],[-4.28,15.8],[-1.48,15.18]],
 [[7,16.9],[5.76,15.75],[3.77,15.16]],
 [[1,16.8]]
]
function shoreline([x,z],[u,v]){
 let lo=0,hi=1
 for(let n=0;n<22;n++){
   const f=(lo+hi)/2
   if(shore(x+(u-x)*f,z+(v-z)*f)>0)lo=f
   else hi=f
 }
 return [x+(u-x)*lo,z+(v-z)*lo]
}
function buildRoute(trail,i,personal=false,outer=null){
 const path=[]
 const add=(x,z,boat)=>{
   const last=path.at(-1),y=boat?sea:groundY(x,z)
   const length=last?last.length+hypot(x-last.x,z-last.z,y-last.y):0
   path.push({x,z,y,length,boat})
 }
 const join=([u,v],boat)=>{
   const {x,z}=path.at(-1),count=Math.ceil(hypot(u-x,v-z)/.46)
   const steps=count+(onSpan((u+x)/2,(v+z)/2)?count%2:0)
   for(let n=1;n<=steps;n++)add(x+(u-x)*n/steps,z+(v-z)*n/steps,boat)
 }
 add(...spawn(i),false)
 for(const point of trail.slice(1))join(point,false)
 const water=outer?outer.slice(1):channelsIn[i].slice()
 if(outer)join(outer[0],false)
 if(personal){
   // Moor separately when a supply run and Kiên's mission overlap.
   const [u,v]=water[0],offset=[-2.2,-1.87,2.16,-2.16,-2.15][i]
   const [x,z]=trail.at(-1)
   const outer=i<2?[x+i*.46,z+offset]:[x+offset,z]
   water[0]=i<2?[u,v+offset]:[u+offset,v]
   join(outer,false)
 }
 join(shoreline([path.at(-1).x,path.at(-1).z],water[0]),false)
 for(const point of water)join(point,true)
 // Leave the covered slip straight before turning. Guests approach the winch independently.
 if(personal)join([jetty.x,14.75],true)
 else if(!outer&&i!==4)join([pickup[0],14.75],true)
 if(!outer)join(personal?[jetty.x,jetty.waterZ]:pickup,true)
 return path
}
// Separate outer moorings. These trails end on open water and do not
// contain a link to either of the winches below the refuge.
export const outerRoute=(i,points)=>buildRoute(passes[i],i,false,points)
export const routes=passes.map((trail,i)=>buildRoute(trail,i))
export const privateRoutes=passes.map((trail,i)=>buildRoute(trail,i,true))
export const privateDocks=privateRoutes.map(path=>path.findLast(p=>!p.boat))
export const docks=routes.map(path=>path.findLast(p=>!p.boat))
const landings=[...docks,...privateDocks]
export const roadNear=(x,z,d=.96)=>trailAt(x,z)?.distance<d||landings.some(p=>abs(x-p.x)<d+1&&abs(z-p.z)<d+1)
// The refuge includes the dry beach below the cliff, not just the garden.
const outerBank=(x,z,margin)=>!insideBend(x,z)&&bank(x,z)>margin
function scatter(){
 let state=90210
 const r=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const out=[]
 for(let j=0;j<27000&&out.length<159;j++){
   // Spread the displaced walkers onto the far banks, not the refuge.
   const outer=out.length>=88
   let x=outer?r()*80-40:r()*52.8-26.4,z=r()*(outer?45:33.5)-7.216
   if(!outerBank(x,z,.954-westExpansion(x,z))||trailAt(x,z)?.distance<2||nearBus(x,z)||(!valleyPoint(x,z)&&!beyond(x,z))||shelter(x,z,1.55)>=0||gap(x,z)<2.68||grove(x,z)>1.679)continue
   if(roadNear(x,z,1.36))continue
   if(out.length<29&&j<900&&clearing(x,z)>2.44)continue
   if(out.some(o=>hypot(x-o.x,z-o.z)<(j<6000?1.454:1.246)))continue
   out.push({x,z,a:r()*PI*2,phase:r()*6,s:.731+r()*.249,style:out.length%3})
 }
 // Saved walker IDs depend on rejection order. Shift the bank strip only after sampling.
 for(const p of out){
   p.x-=westExpansion(p.x,p.z)
 }
 // The dead drift together. Each closes on the nearest pack as far as open ground allows.
 const packs=[]
 for(const p of out)if(packs.every(q=>hypot(p.x-q.x,p.z-q.z)>11))packs.push(p)
 const free=(p,x,z)=>outerBank(x,z,.954)&&!nearBus(x,z)&&(valleyPoint(x,z)||beyond(x,z))&&shelter(x,z,1.55)<0&&
   gap(x,z)>=2.68&&!roadNear(x,z,2)&&out.every(o=>o===p||hypot(x-o.x,z-o.z)>1.454)
 for(let n=0;n<3;n++)for(const p of out){
   const q=packs.reduce((a,b)=>hypot(p.x-b.x,p.z-b.z)<hypot(p.x-a.x,p.z-a.z)?b:a)
   for(const k of [.7,.45,.25]){
     const x=p.x+(q.x-p.x)*k,z=p.z+(q.z-p.z)*k
     if(p!==q&&free(p,x,z)){p.x=x;p.z=z;break}
   }
 }
 for(const p of out)p.y=groundY(p.x,p.z)
 // Keep the original total of 174. A small patrol on each approach
 // makes escort possible before the runners reach the central valley.
 for(const path of passes){
  const [x,z]=path[1],[a,b]=path[2],len=hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len
  for(const [along,side] of [[4.9,2.51],[5.7,-2.24],[10.3,2.45]]){
   // Follow the same shoulder past any extended stockade before
   // placing a patrol. Reserve its full idle sway as well as body width.
   let u=x+along*dx-side*dz,v=z+along*dz+side*dx
   while(shelter(u,v,1.22)>=0){u+=.5*dx;v+=.5*dz}
   out.push({x:u,z:v,y:groundY(u,v),a:r()*PI*2,phase:r()*6,s:.8+r()*.15,style:out.length%3})
  }
 }
 return out
}
export const horde=scatter()
export function wander(o,t){
 const f=t*.578+o.phase
 const w=.372*sin(f),a=o.a+.193*sin(.44*t+o.phase)
 return [o.x+sin(a)*w,o.z+cos(a)*w,a+PI*(.5-.5*Math.tanh(4*cos(f))),.56*cos(f)*sin(f*4.86)]
}
export const pursuit=buildPursuit(horde,routes.map(path=>path.filter(p=>!p.boat)),groundY,(x,z)=>
 outerBank(x,z,.45)&&(valleyPoint(x,z)||beyond(x,z))&&shelter(x,z,.55)<0&&!nearBus(x,z)&&gap(x,z)>2.08)
export const chaseSpace=pursuit.reserved
export function walkerPose(drop,id,t){
 const o=horde[id],a=drop?.pursuit?.actors[id]
 const [x,z,yaw,step]=wander(o,t)
 if(!a)return [x,z,yaw,step]
 const k=a.blend,delta=a.yaw-yaw
 const px=x+(a.x-x)*k,pz=z+(a.z-z)*k
 if(!outerBank(px,pz,0))return [x,z,yaw,step]
 return [px,pz,yaw+atan2(sin(delta),cos(delta))*k,
   step*(1-k)+(a.walking?.8*sin(a.step):0)*k]
}
function track(g,d,dt){
 const positions=new Map()
 if(d.phase==='approach'||d.phase==='return'){
   for(const [i,r] of d.runners.entries()){
     // Return to wandering before the courier reaches the gate.
     if(r.d<=1.78||d.order&&d.order.i!==i)continue
     const p=runnerPosition(d,i)
     if(!p.boat&&shelter(p.x,p.z,.69)<0)positions.set(i,p)
   }
 }
 const o=g.outside
 if(!o)return pursuit.step(d,positions,g.guard.down,dt)
 const down={...g.guard.down}
 for(const [id,until] of Object.entries(o.down))down[id]=max(down[id]||0,until)
 pursuit.step(d,positions,down,dt)
 for(const a of Object.values(d.pursuit.actors)){
   const i=a.target,p=positions.get(i),r=d.runners[i]
   if(!p||r.wounded||hypot(a.x-p.x,a.z-p.z,a.y-p.y)>1.39)continue
   r.exposure=(r.exposure||0)+dt
   if(r.exposure<.36)continue
   r.wounded=true
   const group=o.runners[i]
   group.wounds++;group.hurt=d.pursuit.start+d.pursuit.elapsed*1000+(i===3?14000:41000)
   group.report='Người nhận hàng bị thương trên đường mòn'
 }
}
export const capacity=6
export const count=cargo=>Object.values(cargo).reduce((n,v)=>n+v,0)
export function quote(n,deal){
 if(!Number.isInteger(n)||n<1||n>capacity)return null
 if(deal==='ammo')return {guns:0,ammo:n*2}
 if(deal==='rifle'&&n>=4)return {guns:1,ammo:4+(n-4)*2}
 return null
}
export const receipt=({guns,ammo})=>(guns?guns+' khẩu súng và ':'')+ammo+' viên đạn'
export function pack(g,cargo,t=Date.now(),deal='gift'){
 if(g.outside?.visit||g.outside?.runners.every(r=>r.vacant))return false
 return reserve(g,cargo,t,deal)
}
function reserve(g,cargo,t,deal='gift'){
 const keys=Object.keys(cargo)
 if(g.drop||!keys.length||count(cargo)>capacity||keys.some(k=>String(+k)!==k||!Number.isInteger(+k)||!Number.isInteger(cargo[k])||cargo[k]<1||!(g.inv[k]>=cargo[k])))return false
 const reward=quote(count(cargo),deal)
 if(deal!=='gift'&&!reward)return false
 for(const k of keys)g.inv[k]-=cargo[k]
 const delivery=g.life.deliveries||0
 g.drop={boathouse:true,wideValley:true,coastal:true,riverBend:true,byBoat:true,last:t,reward,cargo:{...cargo},phase:'loading',age:0,winner:-1,runners:camps.map((c,i)=>{
   const needs=keys.some(k=>c.likes.includes(+k))
   // A long-distance runner sets a faster pace. Keep all five groups
   // competitive on a general drop, including the far bank of Sông Mây.
   const duration=(needs?19.6:21.9)/(1+.083*cos(delivery*5+i))
   const water=routes[i].at(-1).length-docks[i].length
   // Leave time to see short crossings. The complete trip keeps its ETA.
   const rowing=Math.min(duration*.46,water/2.23)
   const speed=docks[i].length/(duration-rowing),boatSpeed=water/rowing
   const wait=((i+delivery)%camps.length)*1.02+(needs?0:1.62)+(g.life.lastCamp===i?5:0)
   return {d:0,wait,speed,boatSpeed,step:0,...(g.outside?.runners[i].vacant?{skip:true}:{})}
 })}
 return true
}
// Never take an order at a distance. Transfer the same hull to the lift
// controller without starting a second courier or opening a route uphill.
export function dispatch(g,i,kind,day,t=Date.now(),id){
 const o=g.outside,v=o?.visit,end=routes[i]?.at(-1).length
 if(!v||id!==v.id||v.phase!=='pickup'||v.order.i!==i||!(v.arrived<=t&&t<v.until)||v.runners[i].d!==end)return false
 const order=request(g,i,kind,t)
 if(!order||order.done||order.day!==day||!reserve(g,order.cargo,t))return false
 g.drop.order=order;g.drop.reward=order.reward
 Object.assign(g.drop.runners[i],{wait:0,d:end,step:v.runners[i].step})
 o.nextVisit=t+90000
 delete o.visit
 return true
}
// Older saves measured d from the old gates. Preserve the progress of
// each runner, including any handoff or payment already made at the lift.
// Cached pursuit node numbers depend on the old terrain and cannot be reused.
const oldLengths=[19.281622,20.11394,24.717901,23.581101,30.45436]
const coastalLengths=[78.32265622595452,80.68272080365556,82.15340133531748,74.52586274586196,127.72929777596887]
const bridgeLengths=[77.56695864370886,79.44856176971228,79.79744776848787,75.79393964998512,122.5703775675524]
// Pre-boathouse routes share the land leg. Remap the distance and
// speed on water only, retaining the ETA and the winch handoff.
const oldWinch=[80.04113999776455,83.72287680153272,72.9883031966631,69.4912898571388,117.87293477333029]
export function alignMooring(d){
 if(!d||d.boathouse)return
 for(const [i,r] of d.runners.entries()){
   const end=routes[i].at(-1).length,start=docks[i].length
   if(end===oldWinch[i])continue
   const ratio=(end-start)/(oldWinch[i]-start)
   if(r.d>start)r.d=start+Math.min(1,(r.d-start)/(oldWinch[i]-start))*(end-start)
   if(r.boatSpeed!=null)r.boatSpeed*=ratio
   if((i===d.winner||i===d.order?.i)&&['pickup','raising'].includes(d.phase))r.d=end
 }
 d.boathouse=true
}
export function migrateTrails(d,restore=false){
 if(!d)return
 // Reject stale chase positions on reload before they can be targeted or
 // put pressure on a courier. Keep valid runners, cargo and payments.
 if(restore)pursuit.restore(d)
 // Reset only cached navigation for in-flight couriers from the inland map.
 if(!d.coastal){
  if(d.pursuit)d.pursuit.actors={}
  for(const r of d.runners)delete r.pressure
  d.coastal=true
 }
 if(d.wideValley&&d.riverBend&&d.byBoat)return alignMooring(d)
 const lengths=!d.wideValley?oldLengths:d.riverBend?bridgeLengths:coastalLengths
 for(const [i,r] of d.runners.entries()){
  const length=routes[i].at(-1).length
  r.d=length*Math.min(1,max(0,r.d/lengths[i]))
  if(i===d.winner&&['pickup','raising'].includes(d.phase))r.d=length
  r.speed=d.wideValley?r.speed*length/lengths[i]:Math.min(5.6,r.speed*length/lengths[i])
  delete r.pressure
 }
 if(d.pursuit)d.pursuit.actors={}
 d.wideValley=true;d.riverBend=true;d.byBoat=true;d.boathouse=true
}
export const loweringSeconds=2.95
export function release(g,t=Date.now()){
 if(g.drop?.phase!=='loading')return false
 g.drop.phase='lowering';g.drop.age=0;g.drop.last=t
 g.drop.pursuit={start:t,elapsed:0,actors:{}}
 return true
}
export function runnerPosition(drop,i){
 return trailPoint(i,drop.runners[i].d,drop.phase==='return')
}
export function trailPoint(i,d,returning=false,personal=false){
 return pathPoint((personal?privateRoutes:routes)[i],d,returning,(personal?privateDocks:docks)[i].length)
}
export function pathPoint(path,d,returning,launch,landing=Infinity){
 const distance=Math.min(d,path.at(-1).length)
 let first=1,last=path.length-1
 while(first<last){
   const middle=(first+last)>>1
   if(path[middle].length<distance-.000001)first=middle+1
   else last=middle
 }
 const a=path[first-1],b=path[first]
 const t=(distance-a.length)/(b.length-a.length)
 const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
 const boat=distance>launch&&distance<landing
 return {x,z,y:boat?sea:groundY(x,z),boat,yaw:atan2(b.x-a.x,b.z-a.z)+(returning?PI:0)}
}
export function leading(drop){
 if(drop.order)return drop.order.i
 // Once walking starts, follow actual progress along the route. Resolve
 // ties consistently so that the camera does not bounce between scouts.
 let best=Infinity,id=0
 for(const [i,r] of drop.runners.entries()){
   if(r.skip)continue
   const walk=max(0,docks[i].length-r.d)
   const sail=routes[i].at(-1).length-max(r.d,docks[i].length)
   const eta=max(0,r.wait-drop.age)+walk/r.speed+sail/(r.boatSpeed??r.speed)
   if(eta<best){id=i;best=eta}
 }
 return id
}
export function advance(g,dt){
 const d=g.drop
 if(!d||d.phase==='loading'||!(dt>0))return
 migrateTrails(d)
 if(d.pursuit)track(g,d,dt)
 d.age+=dt
 if(d.phase==='lowering'&&d.age<loweringSeconds)return
 if(d.phase==='lowering'){d.phase='approach';d.age=0;return 'landed'}
 if(d.phase==='pickup'){
   if(d.age<.86)return
   if(d.reward){d.phase='raising';d.age=0;return 'exchange'}
   d.phase='return';d.age=0;return 'carrying'
 }
 if(d.phase==='raising'){
   if(d.age<loweringSeconds)return
   // Persist payment and the phase transition together. A resumed return
   // trip can never credit the same crate a second time.
   g.guard.guns+=d.reward.guns;g.guard.ammo+=d.reward.ammo
   log(g.life,camps[d.winner].name+' gửi lên '+receipt(d.reward)+' bằng ròng rọc.')
   d.phase='return';d.age=0;return 'paid'
 }
 const back=d.phase==='return'
 // Inbound single-file traffic on a shared trail. Outbound runners
 // reverse in the same order, with the handoff happening only once.
 const runners=d.runners.map((_,i)=>i).sort((a,b)=>{
   const left=i=>routes[i].at(-1).length-d.runners[i].d
   return back?left(b)-left(a):left(a)-left(b)
 })
 const used=[]
 for(const i of runners){
   if(d.order&&i!==d.order.i)continue
   const r=d.runners[i]
   if(r.skip||!back&&d.age<r.wait)continue
   if(back&&r.d===0)continue
   const prev=r.d
   const speed=r.d>docks[i].length?r.boatSpeed??r.speed:r.speed
   const stride=speed*dt*(r.pressure?.95:1)*(r.wounded?.81:1)
   r.d=back?max(0,r.d-stride*.924):Math.min(routes[i].at(-1).length,r.d+stride)
   let p=runnerPosition(d,i)
   if(used.some(o=>hypot(o.x-p.x,o.z-p.z)<(o.boat&&p.boat?2.12:.978))){
     r.d=prev;p=runnerPosition(d,i)
   }
   used.push(p);r.step+=abs(prev-r.d)*6.42
   if(!back&&p.boat&&routes[i].at(-1).length-r.d<.96){
     d.winner=i;d.phase='pickup';d.age=0;return 'found'
   }
 }
 if(back&&d.runners.every(r=>r.d===0)){
   const l=g.life
   l.deliveries=(l.deliveries||0)+1;l.lastCamp=d.winner
   l.rescued??={};l.rescued[d.winner]=(l.rescued[d.winner]||0)+count(d.cargo)
   const c=camps[d.winner]
   l.lastCargo={...d.cargo};l.lastReward=d.reward??null;l.lastReply=d.order?.reply??null
   const group=g.outside?.runners[d.winner]
   if(group){
     group.food=Math.min(10,group.food+count(d.cargo))
     group.report='Vừa nhận '+count(d.cargo)+' phần tiếp tế'
     group.failed=false
   }
   decision(g,d.winner,d.last??g.frontier?.last,(d.reward?'đổi hàng với ':'gửi tiếp tế cho ')+c.name,1)
   if(d.order)confirmRequest(l,d.order)
   else log(l,c.name+' nhận '+count(d.cargo)+' phần. “'+c.thanks+'”')
   l.joy=Math.min(100,l.joy+10)
   g.drop=null
   return 'home'
 }
}

// Step courier traffic at 30 Hz on both slow and fast screens. Retain the
// fractional tick across saves. A completed shipment stops the loop even if
// the player was away for months. A saved walk gets time to reach the winch.
export function syncDelivery(g,t=Date.now(),resume=false){
 const d=g.drop
 if(!d)return
 d.last??=t
 if(d.phase==='loading'){
   if(!resume||t-d.last<9000)return
   release(g,d.last+9000)
 }
 if(t<=d.last)return
 const elapsed=(d.remainder||0)+(t-d.last)*30
 d.last=t;d.remainder=elapsed%1000
 let event
 for(let i=0,steps=Math.min(Math.floor(elapsed/1000),5400);i<steps&&g.drop;i++){
   event=advance(g,1/30)||event
 }
 return event
}
