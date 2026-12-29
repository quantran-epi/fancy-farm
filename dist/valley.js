// World coordinates are in metres. The refuge is a ledge in a north wall,
// never an island. Use the same boundary for terrain, agents and picking.
import {insideBend,onSouthBridge,southBridge} from './river.js'
import {shore,beachRise} from './coast.js'
import {channels,request,confirmRequest} from './radio.js'
import {buildPursuit} from './pursuit.js'
import {log} from './life.js'
const {abs,max,hypot,atan2,sin,cos,PI}=Math
import {sites,passes,terraces,spans,onSpan,shelter,trailAt,bus,nearBus,floor,riverZ,bridges,gully,innerRise} from './highlands.js'
import {outerHeight,outerGorgeDist,mainRiverZ,lakes} from './landscape.js'
export {bus,nearBus,floor,riverZ,bridges,gully,terraces,spans,shelter}
export const winch=[1.183,8.338]
export const radius=(x,z)=>((abs(x+.192)/9.71)**3.15+(max(0,z+1.835)/8.27)**3.15)**(1/3.15)
export function edge(a,d=0){
 const x=sin(a),z=cos(a),r=1/radius(x-.192,z-1.835)+d
 return [x*r-.192,z*r-1.835]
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
export const valleyPoint=(x,z)=>z> -7.65&&radius(x,z)>1.219&&abs(x)<27&&z<27
const beyond=(x,z)=>abs(x)>28||z>28||z< -9.2
export function bank(x,z){
 if(!beyond(x,z))return Math.min(shore(x,z),gully(x,z)-1.829,x< -18?abs(z-riverZ(x))-.981:100)
 let margin=Math.min(shore(x,z),outerGorgeDist(x,z))
 if(abs(x)>27)margin=Math.min(margin,abs(z-mainRiverZ(x))-1.84)
 for(const l of lakes)margin=Math.min(margin,(hypot((x-l.x)/l.rx,(z-l.z)/l.rz)-1.06)*Math.min(l.rx,l.rz))
 return margin
}
export const crossing=(x,z)=>onSpan(x,z)||onSouthBridge(x,z)
export const grove=(x,z)=>sin(.579*x+z*.323)+cos(.524*z-.27*x)+.714*sin(.799*x-.69*z)
export function elevation(x,z){
 if(onSouthBridge(x,z))return southBridge.h
 if(onSpan(x,z))return trailAt(x,z).h
 if(beyond(x,z)){
  const path=trailAt(x,z)
  if(path?.distance<=1.6&&shelter(x,z,6)<0&&!onSpan(x,z,4))return path.h
  return outerHeight(x,z)-floor
 }
 return beachRise(shore(x,z),innerRise(x,z),x,z)
}
export const groundY=(x,z)=>floor+elevation(x,z)
const junction=i=>passes[i].at(-1).slice(0,2)
const blocked=(x,z)=>bank(x,z)<.388&&!crossing(x,z)
function scatter(){
 let state=90210
 const r=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const out=[]
 const paths=camps.flatMap((_,i)=>{
   const p=[junction(i),...[[[-12.4,8.5],[-4,9]],[[12.9,8.7],[6,9]],[[-6,20],[1,19],[1,9]],[[7,20],[1,19],[1,9]],[[1,22],[1,9]]][i],winch]
   return p.slice(1).map(([x,z],j)=>[...p[j],x-p[j][0],z-p[j][1]])
 })
 for(let j=0;j<27000&&out.length<159;j++){
   // Spread the displaced walkers onto the far banks, not the refuge.
   const outer=out.length>=88
   let x=outer?r()*80-40:r()*52.8-26.4,z=r()*(outer?45:33.5)-7.216
   if(insideBend(x,z)||trailAt(x,z)?.distance<2||nearBus(x,z)||(!valleyPoint(x,z)&&!beyond(x,z))||shelter(x,z,1.55)>=0||gap(x,z)<2.68||bank(x,z)<.954||grove(x,z)>1.679)continue
   if(paths.some(([a,b,u,v])=>{
     const k=max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
     return (x-a-k*u)**2+(z-b-k*v)**2<1.673**2
   }))continue
   if(out.length<29&&j<900&&radius(x,z)>2.44)continue
   if(out.some(o=>hypot(x-o.x,z-o.z)<(j<6000?1.454:1.246)))continue
   out.push({x,z,y:groundY(x,z),a:r()*PI*2,phase:r()*6,s:.731+r()*.249,style:out.length%3})
 }
 // Keep the original total of 174. A small patrol on each approach
 // makes escort possible before the runners reach the central valley.
 for(const path of passes){
  const [x,z]=path[1],[a,b]=path[2],len=hypot(a-x,b-z),dx=(a-x)/len,dz=(b-z)/len
  for(const [along,side] of [[4.9,2.51],[5.7,-2.24],[10.3,2.45]]){
   const u=x+along*dx-side*dz,v=z+along*dz+side*dx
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
// One route per camp. Occupied cells include tents, supplies and the
// cliff. Higher costs near the complete zombie patrol arcs encourage detours.
const stride=.5,width=109,rows=71
const index=(x,z)=>Math.round((z+8)/stride)*width+Math.round((x+27)/stride)
const point=k=>[(k%width)*stride-27,Math.floor(k/width)*stride-8]
function buildRoutes(){
 const cost=new Float32Array(rows*width).fill(Infinity),heights=new Float32Array(rows*width)
 for(let k=0;k<cost.length;k++){
   const [x,z]=point(k)
   if(!valleyPoint(x,z)&&gap(x,z)>1.327)continue
   if(blocked(x,z)||nearBus(x,z))continue
   let d=9
   for(const o of horde)d=Math.min(d,(x-o.x)**2+(z-o.z)**2)
   heights[k]=elevation(x,z)
   if(d>1.19**2)cost[k]=1+max(0,2.394-Math.sqrt(d))*3.165
 }
 const goal=index(...winch),dist=new Float32Array(cost.length).fill(Infinity),parent=new Int32Array(cost.length).fill(-1)
 const open=new Set([goal])
 dist[goal]=0
 while(open.size){
   let k=-1
   for(const i of open)if(k<0||dist[i]<dist[k])k=i
   open.delete(k)
   for(const dz of [-width,0,width])for(const dx of [-1,0,1]){
     const n=k+dx+dz
     if(!Number.isFinite(cost[n])||!Number.isFinite(cost[k+dx])||!Number.isFinite(cost[k+dz]))continue
     const distance=dx&&dz?1.414:1
     const grade=abs(heights[n]-heights[k])/(stride*distance)
     const next=dist[k]+cost[n]*distance*(1+grade*grade*2+max(0,grade-.57)*20)
     if(next+.0001>=dist[n])continue
     dist[n]=next;parent[n]=k;open.add(n)
   }
 }
 return camps.map((_,i)=>{
   const path=[spawn(i)]
   // Sample the actual route to the junction, then take the costed path
   // to the winch. Share these points with patrols, chase and save logic.
   for(const [u,v] of passes[i].slice(1)){
    const [x,z]=path.at(-1),count=Math.ceil(hypot(u-x,v-z)/stride)
    // A waypoint at the midpoint of each level deck keeps escort and
    // scouting animations on the same crossing for odd-length spans.
    const steps=count+(onSpan((u+x)/2,(v+z)/2)?count%2:0)
    for(let n=1;n<=steps;n++)path.push([x+(u-x)*n/steps,z+(v-z)*n/steps])
   }
   let k=index(...junction(i))
   if(!Number.isFinite(dist[k]))throw Error('Không tìm được đường đến trại '+i)
   while(k!==goal){k=parent[k];path.push(point(k))}
   path.push(winch)
   let length=0
   return path.map(([x,z],j)=>{
     if(j)length+=hypot(x-path[j-1][0],z-path[j-1][1],groundY(x,z)-groundY(...path[j-1]))
     return {x,z,length}
   })
 })
}
export const routes=buildRoutes()
const pursuit=buildPursuit(horde,routes,groundY,(x,z)=>
 !insideBend(x,z)&&(valleyPoint(x,z)||beyond(x,z))&&bank(x,z)>.45&&shelter(x,z,.55)<0&&!nearBus(x,z)&&gap(x,z)>2.08)
export const chaseSpace=pursuit.reserved
export function walkerPose(drop,id,t){
 const o=horde[id],a=drop?.pursuit?.actors[id]
 const [x,z,yaw,step]=wander(o,t)
 if(!a)return [x,z,yaw,step]
 const k=a.blend,delta=a.yaw-yaw
 return [x+(a.x-x)*k,z+(a.z-z)*k,yaw+atan2(sin(delta),cos(delta))*k,
   step*(1-k)+(a.walking?.8*sin(a.step):0)*k]
}
function track(g,d,dt){
 const positions=new Map()
 if(d.phase==='approach'||d.phase==='return'){
   for(const [i,r] of d.runners.entries()){
     // Return to wandering before the courier reaches the gate.
     if(r.d<=1.78||d.order&&d.order.i!==i)continue
     const p=runnerPosition(d,i)
     if(shelter(p.x,p.z,.69)<0&&gap(p.x,p.z)>1.65)positions.set(i,p)
   }
 }
 pursuit.step(d,positions,g.guard.down,dt)
}
const nearTrails=routes.map((path,i)=>{
 const [x,z]=junction(i)
 return path.slice(path.findIndex(q=>q.x===x&&q.z===z))
})
export const roadNear=(x,z,d=.96)=>trailAt(x,z)?.distance<d||nearTrails.some(path=>path.some(p=>abs(x-p.x)<d&&abs(z-p.z)<d))
export const capacity=6
export const count=cargo=>Object.values(cargo).reduce((n,v)=>n+v,0)
export function quote(n,deal){
 if(!Number.isInteger(n)||n<1||n>capacity)return null
 if(deal==='ammo')return {guns:0,ammo:n*2}
 if(deal==='rifle'&&n>=4)return {guns:1,ammo:4+(n-4)*2}
 return null
}
export const receipt=({guns,ammo})=>(guns?guns+' súng và ':'')+ammo+' viên đạn'
export function pack(g,cargo,t=Date.now(),deal='gift'){
 const keys=Object.keys(cargo)
 if(g.drop||!keys.length||count(cargo)>capacity||keys.some(k=>String(+k)!==k||!Number.isInteger(+k)||!Number.isInteger(cargo[k])||cargo[k]<1||!(g.inv[k]>=cargo[k])))return false
 const reward=quote(count(cargo),deal)
 if(deal!=='gift'&&!reward)return false
 for(const k of keys)g.inv[k]-=cargo[k]
 const delivery=g.life.deliveries||0
 g.drop={wideValley:true,coastal:true,riverBend:true,last:t,reward,cargo:{...cargo},phase:'loading',age:0,winner:-1,runners:camps.map((c,i)=>{
   const needs=keys.some(k=>c.likes.includes(+k))
   // A long-distance runner sets a faster pace. Keep all five groups
   // competitive on a general drop, including the far bank of Sông Mây.
   const speed=routes[i].at(-1).length/(needs?19.6:21.9)*(1+.083*cos(delivery*5+i))
   const wait=((i+delivery)%camps.length)*1.02+(needs?0:1.62)+(g.life.lastCamp===i?5:0)
   return {d:0,wait,speed,step:0}
 })}
 return true
}
// Only the camp that answered Minh's call sends a courier. Freeze the
// quote before the walk, even if midnight passes on the way to the hoist.
export function dispatch(g,i,kind,day,t=Date.now()){
 const order=request(g,i,kind,t)
 if(!order||order.done||order.day!==day||!pack(g,order.cargo,t))return false
 g.drop.order=order;g.drop.reward=order.reward
 g.drop.runners[i].wait=0
 return true
}
// Older saves measured d from the old gates. Preserve the progress of
// each runner, including any handoff or payment already made at the lift.
// Cached pursuit node numbers depend on the old terrain and cannot be reused.
const oldLengths=[19.281622,20.11394,24.717901,23.581101,30.45436]
const coastalLengths=[78.32265622595452,80.68272080365556,82.15340133531748,74.52586274586196,127.72929777596887]
export function migrateTrails(d){
 if(!d)return
 // Reset only cached navigation for in-flight couriers from the inland map.
 if(!d.coastal){
  if(d.pursuit)d.pursuit.actors={}
  for(const r of d.runners)delete r.pressure
  d.coastal=true
 }
 if(d.wideValley&&d.riverBend)return
 const lengths=d.wideValley?coastalLengths:oldLengths
 for(const [i,r] of d.runners.entries()){
  const length=routes[i].at(-1).length
  r.d=length*Math.min(1,max(0,r.d/lengths[i]))
  if(i===d.winner&&['pickup','raising'].includes(d.phase))r.d=length
  r.speed=d.wideValley?r.speed*length/lengths[i]:Math.min(5.6,r.speed*length/lengths[i])
  delete r.pressure
 }
 if(d.pursuit)d.pursuit.actors={}
 d.wideValley=true;d.riverBend=true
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
export function trailPoint(i,d,returning=false){
 const path=routes[i],distance=Math.min(d,path.at(-1).length)
 let first=1,last=path.length-1
 while(first<last){
   const middle=(first+last)>>1
   if(path[middle].length<distance-.000001)first=middle+1
   else last=middle
 }
 const a=path[first-1],b=path[first]
 const t=(distance-a.length)/(b.length-a.length)
 const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t
 return {x,z,y:groundY(x,z),yaw:atan2(b.x-a.x,b.z-a.z)+(returning?PI:0)}
}
export function leading(drop){
 if(drop.order)return drop.order.i
 // Once walking starts, follow actual progress along the route. Resolve
 // ties consistently so that the camera does not bounce between scouts.
 let best=Infinity,id=0
 for(const [i,r] of drop.runners.entries()){
   const eta=max(0,r.wait-drop.age)+(routes[i].at(-1).length-r.d)/r.speed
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
   if(!back&&d.age<r.wait)continue
   if(back&&r.d===0)continue
   const prev=r.d
   const stride=r.speed*dt*(r.pressure?1.14:1)
   r.d=back?max(0,r.d-stride*.924):Math.min(routes[i].at(-1).length,r.d+stride)
   let p=runnerPosition(d,i)
   if(used.some(o=>hypot(o.x-p.x,o.z-p.z)<.978)){
     r.d=prev;p=runnerPosition(d,i)
   }
   used.push(p);r.step+=abs(prev-r.d)*6.42
   if(!back&&gap(p.x,p.z)<.713){
     d.winner=i;d.phase='pickup';d.age=0;return 'found'
   }
 }
 if(back&&d.runners.every(r=>r.d===0)){
   const l=g.life
   l.deliveries=(l.deliveries||0)+1;l.lastCamp=d.winner
   l.rescued??={};l.rescued[d.winner]=(l.rescued[d.winner]||0)+count(d.cargo)
   const c=camps[d.winner]
   l.lastCargo={...d.cargo};l.lastReward=d.reward??null;l.lastReply=d.order?.reply??null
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
