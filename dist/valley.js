// World coordinates are in metres. The refuge is a ledge in a north wall,
// never an island. Use the same boundary for terrain, agents and picking.
import {channels,request,confirmRequest} from './radio.js'
import {buildPursuit} from './pursuit.js'
import {log} from './life.js'
const {abs,max,hypot,atan2,sin,cos,PI}=Math
export const bus=[-16.4,15.5]
export const nearBus=(x,z)=>abs(x-bus[0])<2.33&&abs(z-bus[1])<1.98
export const floor=-5.86
export const winch=[1.183,8.338]
export const radius=(x,z)=>((abs(x+.192)/9.71)**3.15+(max(0,z+1.835)/8.27)**3.15)**(1/3.15)
export function edge(a,d=0){
 const x=sin(a),z=cos(a),r=1/radius(x-.192,z-1.835)+d
 return [x*r-.192,z*r-1.835]
}
export const camps=[
 {x:-14.8,z:2.5,coat:0,likes:[0,2,4,9,13,19,153,155,156,167],thanks:'Nồi súp tối nay đủ chia cho cả đội rồi.'},
 {x:15.4,z:.1,coat:1,likes:[7,8,11,17,20,151,154],thanks:'Tụi mình nhận được rồi. Đèn xanh ngoài lều là lời cảm ơn nhé.'},
 {x:-9.8,z:18,coat:2,likes:[1,6,10,16,18,168,169,170,171],thanks:'Chuyến đi vừa rồi dài quá. Có bữa ăn này thì ấm bụng rồi.'},
 {x:11.9,z:18.1,coat:3,likes:[3,5,12,14,15,152],thanks:'Bọn mình sẽ chia phần cho cả hai bạn đang trực đêm.'},
 {x:.4,z:22.49,coat:1,likes:[1,5,10,12,17],thanks:'Từ tận đây vẫn trông thấy mái nhà của Minh. Cảm ơn nhé!'}
].map((c,i)=>({...c,name:channels[i].name}))
export const spawn=i=>[camps[i].x,camps[i].z+2.12]
export const gap=(x,z)=>hypot(x-winch[0],z-winch[1])
export const campNear=(x,z,pad=4)=>camps.findIndex(c=>hypot(c.x-x,c.z-z)<pad)
export const valleyPoint=(x,z)=>z> -7.65&&radius(x,z)>1.219&&abs(x)<27&&z<27
// The renderer, patrol placement and route grid share the same banks.
// The stream crosses the valley from one gorge to the other.
export const riverZ=x=>11.628+.641*sin(x*.471)+.39*cos(x*.828)
export const bridges=[-5,1,7]
export const gully=(x,z)=>abs(abs(x)-22.059-1.02*sin(z*.414+Math.sign(x)*1.93)-.506*cos(z*.613))
export const bank=(x,z)=>Math.min(gully(x,z)-1.829,abs(z-riverZ(x))-.981)
export const crossing=(x,z)=>bridges.some(b=>abs(x-b)<.42&&abs(z-riverZ(b))<2.039)
export const grove=(x,z)=>sin(.579*x+z*.323)+cos(.524*z-.27*x)+.714*sin(.799*x-.69*z)
// Elevation relative to the river. The yard of each camp is a level
// terrace. The three bridge decks and the ledge under the lift stay level.
export const terraces=[
 ['Bãi cỏ ven khe',.42],['Đồi thông',1.04],['Thềm đất đỏ',.91],
 ['Đồng lau',.56],['Đồi ăng-ten',2.72]
]
function ramp(x){
 const t=Math.min(1,max(0,x))
 return t*t*(3-2*t)
}
export function elevation(x,z){
 const river=riverZ(x),shore=abs(z-river)
 if(shore<1.32)return 0
 const flank=abs(x),side=gully(x,z)
 if(z<river&&flank<10.86)return 0
 const foot=z<river?ramp((flank-10.86)/.69)*ramp((z+(x<0?1.81:3.77))/.41):1
 if(!foot)return 0
 const bankRise=ramp((shore-1.32)/2.83)
 const wave=.12*sin(x*.9+z*.42)+.11*cos(z*.82-.56*x)
 // Terraced scree, a high eastern spine, and an isolated hill with a mast.
 const ridge=ramp((flank-13+wave)/6)
 const hill=ramp((10.1-hypot(x-.4,z-22.5)+wave)/5.7)
 const ledge=ramp((z-16+1.63*sin(x*.47))/1.12)
 let h=bankRise*(.4+wave+ridge*(x<0?1.78:2.66)+(z>river?.3*ledge+1.28*hill:0))
 for(let i=0;i<camps.length;i++){
   const c=camps[i],dx=abs(x-c.x)-3.31,dz=abs(z-c.z+.28)-3.2
   if(dx>=3.64||dz>=3.64)continue
   const blend=ramp(1-hypot(max(0,dx),max(0,dz))/3.64)
   h+=(terraces[i][1]-h)*blend
 }
 for(const b of bridges){
   const d=hypot(max(0,abs(x-b)-.72),max(0,abs(z-riverZ(b))-2.02))
   h=Math.min(h,d*.57)
 }
 const yard=ramp((3.42-hypot(x-bus[0],z-bus[1]))/1.37)
 h+=(1.14-h)*yard
 return h*foot*ramp((side-1.84)/1.24)*ramp((shore-1.32)/.56)
}
export const groundY=(x,z)=>floor+elevation(x,z)

export function shelter(x,z,pad=0){
 return camps.findIndex(c=>abs(x-c.x)<3.14+pad&&z-c.z<2.766+pad&&z-c.z> -3.33-pad)
}
const blocked=(x,z)=>bank(x,z)<.388&&!crossing(x,z)
function scatter(){
 let state=90210
 const r=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
 const out=[]
 const paths=camps.flatMap((_,i)=>{
   const [a,b]=spawn(i)
   const p=[[a,b],[a,b+1.79],...[[[-12.4,8.5],[-4,9]],[[12.9,8.7],[6,9]],[[ -5,20.7],[-5,9]],[[7,21.2],[7,9]],[[4.885,26.2],[5,18],[1,15],[1,9]]][i],winch]
   return p.slice(1).map(([x,z],j)=>[...p[j],x-p[j][0],z-p[j][1]])
 })
 for(let j=0;j<27000&&out.length<174;j++){
   let x=r()*52.8-26.4,z=r()*33.5-7.216
   if(nearBus(x,z)||!valleyPoint(x,z)||shelter(x,z,1.55)>=0||gap(x,z)<2.68||bank(x,z)<.954||grove(x,z)>1.679)continue
   if(paths.some(([a,b,u,v])=>{
     const k=max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
     return (x-a-k*u)**2+(z-b-k*v)**2<1.673**2
   }))continue
   if(out.length<29&&j<900&&radius(x,z)>2.11)continue
   if(out.some(o=>hypot(x-o.x,z-o.z)<(j<6000?1.454:1.246)))continue
   out.push({x,z,y:groundY(x,z),a:r()*PI*2,phase:r()*6,s:.731+r()*.249,style:out.length%3})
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
   const c=camps[shelter(x,z,.559)]
   if(c&&(abs(x-c.x)>.54||z-c.z<1.63))continue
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
   let k=index(...path[0])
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
 valleyPoint(x,z)&&bank(x,z)>.45&&shelter(x,z,.55)<0&&!nearBus(x,z)&&gap(x,z)>2.08)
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
export const roadNear=(x,z,d=.96)=>routes.some(path=>path.some(p=>abs(x-p.x)<d&&abs(z-p.z)<d))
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
 g.drop={last:t,reward,cargo:{...cargo},phase:'loading',age:0,winner:-1,runners:camps.map((c,i)=>{
   const needs=keys.some(k=>c.likes.includes(+k))
   const speed=(needs?2.788:1.936)*(1+.083*cos(delivery*5+i))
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
 const j=Math.max(1,path.findIndex(p=>p.length>=distance-.000001)),a=path[j-1],b=path[j]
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
 // Legacy shipments finish with their original timing and route.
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
 for(let i=0,steps=Math.min(Math.floor(elapsed/1000),3600);i<steps&&g.drop;i++){
   event=advance(g,1/30)||event
 }
 return event
}
