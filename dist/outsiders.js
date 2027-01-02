import {replyFor} from './decision-time.js'
import {peacefulRoutes} from './valley-days.js'
import {decision} from './valley-memory.js'
// World time, independent of the camera and Minh's resources. Positions
// use the same trail, shore, pursuit grid and saved zombie IDs as a drop.
import {camps,trailPoint,routes,docks,pursuit,shelter,horde} from './valley.js'
import {onGuard} from './field-duty.js'
import {alarm,advanceRaid,raidEncounter,raidPoint,robberyStatus} from './raids.js'
import {gang} from './camp-people.js'
import {request} from './radio.js'
import {coverage,crewNames} from './watch.js'
import {log} from './life.js'
const {min,max,hypot}=Math
const step=100,dt=step/1000
const startFood=[3,6,5,4,5],rationTime=[49,54,45,36,59]
function init(t){
 return {last:t,nextVisit:t+15000,down:{},pursuit:{start:t,elapsed:0,actors:{}},
  runners:camps.map((_,i)=>({phase:'home',d:0,since:t,next:t+900+i*1400,food:startFood[i],
    meal:t+1000*rationTime[i],trip:0,wounds:0,lost:0,rounds:i===2?4:0,cooldown:0,report:'Đang kiểm tra kho lương thực'}))}
}
export function waiting(g,t){
 const v=g.outside?.visit
 return v?.phase==='pickup'&&t>=v.arrived&&t<v.until?v:null
}
export function turnAway(g,id,t){
 const v=waiting(g,t)
 if(!v||id!==v.id)return false
 decision(g,v.order.i,t,'từ chối tiếp tế cho '+camps[v.order.i].name,-1)
 v.phase='return';v.age=0
 g.outside.runners[v.order.i].report='Thuyền quay về tay không'
 return true
}
function launch(g,o,t){
 if(g.drop||o.visit||t<o.nextVisit)return
 let best=Infinity,i=-1
 for(const [k,r] of o.runners.entries()){
   if(g.frontier?.envoy?.i===k||r.vacant||r.d||r.phase!=='home'||r.cooldown>t||r.food>2&&!r.failed)continue
   if(request(g,k,'aid',t).done&&request(g,k,'trade',t).done)continue
   const score=r.food-(r.hurt>t?3:0)+(r.cooldown?1:0)
   if(score<best){best=score;i=k}
 }
 if(i<0)return
 const r=o.runners[i]
 o.visit={boathouse:true,id:t,cycle:g.frontier?.groups[i].cycle,order:{i},phase:'approach',age:0,winner:-1,guest:true,
   blockedRoute:r.hurt<=t&&r.food>2,
   reason:r.hurt>t?'Có người bị thương khi kiếm ăn':r.food<=0?'Đã hết lương thực':r.food<=2?'Sắp hết lương thực':'Zombie chặn đường tiếp tế',
   runners:camps.map(()=>({d:0,wait:0,step:0}))}
 r.cooldown=t+300000
}
function transit(g,o,v,t,publish){
 const i=v.order.i,r=v.runners[i],group=o.runners[i],end=routes[i].at(-1).length
 v.age+=dt
 if(v.phase==='pickup'){
   if(t>=v.until){v.phase='return';v.age=0;group.report='Đã hết thời gian chờ dưới vách'}
   return
 }
 const back=v.phase==='return',old=r.d
 const speed=old>docks[i].length?2.72:group.detour?4.2:r.injured?2.25:3.19
 r.d=max(0,min(end,old+dt*speed*(back?-1:1)))
 r.step+=Math.abs(r.d-old)*6.42
 if(!back&&r.d===end){
   const post=coverage(g.guard,t).posts[0]
   if(post==null||!publish){v.phase='return';return}
   v.phase='pickup';v.age=0;v.arrived=t;v.until=t+replyFor.visitor;v.guard=crewNames[post]
   group.visited=t;group.detour=false
   v.message=v.guard+' báo “Thưa lão đại, nhóm '+camps[i].name+' đang gọi dưới chân đồi. '+v.reason+'.”'
   log(g.life,v.message,t)
 }else if(back&&!r.d){
   o.nextVisit=t+25000;delete o.visit
 }
}
function state(r,phase,t){
 r.phase=phase;r.since=t
}
function wound(r,t,i){
 r.wounds++;r.hurt=t+(i===3?14000:41000)
 r.report=i===3?'Các nhà thay nhau băng bó':'Bị thương, rút về băng bó'
}
function forage(r,i,t,blocked,town){
 if(r.vacant)return
 if(t>=r.meal){
   r.meal+=rationTime[i]*1000
   if(r.food>0&&town)town.served=min(town.list.length,(town.served||0)+1)
   r.food=max(0,r.food-1)
 }
 if(r.phase==='home'){
   if(blocked||r.next>t||r.hurt>t||r.food>=7)return
   state(r,'out',t)
   r.started=t;r.trip++;r.failed=false;r.loot=0
   // Short searches yield less. A group that lost a party avoids the
   // ambush site on its next outing and tries a longer run later.
   r.goal=r.cautious?5.1:10.6+(r.trip*7+i*11)%8
   r.cautious=false
 }
 if(r.phase==='out'){
   r.d=min(r.goal,r.d+dt*(i===1?2.12:1.44))
   if(r.d===r.goal)state(r,'work',t)
 }else if(r.phase==='work'){
   if(t-r.since>=8000){
     r.loot=r.goal<6?1:3
     state(r,'back',t)
   }
 }else if(r.phase==='back'){
   r.d=max(0,r.d-dt*(r.failed?2.69:i===1?2.08:1.66))
   if(!r.d){
     state(r,'home',t)
     if(!r.failed){
       r.food=max(r.food,min(10,r.food+r.loot))
       r.report='Đã mang về '+r.loot+' phần ăn'
       if(i===2)r.rounds=min(4,r.rounds+1)
     }
     r.next=t+(r.food<2?6500:14000)+((r.trip*2347+513*i)%9000)
   }
 }
}
function danger(g,o,t){
 const targets=new Map(),down={...g.guard.down}
 for(const [id,until] of Object.entries(o.down)){
   if(until<=t)delete o.down[id]
   else down[id]=max(down[id]||0,until)
 }
 // A walker cannot pursue two different people at once.
 for(const id in g.drop?.pursuit?.actors)down[id]=t+1000
 for(const [i,r] of o.runners.entries()){
   const v=o.visit?.order.i===i?o.visit.runners[i]:null
   const d=v?v.d:r.d
   if(d<=1.78||d>docks[i].length)continue
   const p=trailPoint(i,d)
   if(shelter(p.x,p.z,.69)<0)targets.set(i,p)
 }
 const raidSlot=o.runners.length
 if(o.raid){
   const p=raidPoint(o.raid)
   if(!p.boat&&shelter(p.x,p.z,.69)<0)targets.set(raidSlot,p)
 }
 pursuit.step(o.raid?{pursuit:o.pursuit,runners:[...o.runners,o.raid]}:o,targets,down,dt)
 for(const [id,a] of Object.entries(o.pursuit.actors)){
   const i=a.target,p=targets.get(i)
   if(!p||a.blend<.85)continue
   const r=o.runners[i],dist=hypot(p.x-a.x,p.z-a.z,p.y-a.y)
   if(dist>2.25)continue
   if(i===raidSlot){raidEncounter(o,id,a,p,t,dist);continue}
   if(o.visit?.order.i===i){
     const v=o.visit,m=v.runners[i]
     if(dist<1.26)m.exposure=(m.exposure||0)+1
     if(!m.injured&&m.exposure>=10){
       wound(r,t,i);m.injured=true
     }
     if(v.phase==='approach'&&m.exposure>=16){
       v.phase='return';r.detour=true;r.lost++;r.failed=true;r.report='Người đi cầu cứu bị chặn, phải quay về'
     }
     continue
   }
   if(r.failed)continue
   if(i===2&&r.rounds&&dist<=1.99){
     r.rounds--;o.down[id]=t+35000;r.flash=t+460;r.aim=Math.atan2(a.x-p.x,a.z-p.z)
     r.report='Băng Dốc Đỏ nổ súng mở đường'
     delete o.pursuit.actors[id];continue
   }
   if(dist>(i===0?2.25:i===1?1.86:1.46))continue
   r.lost++;r.failed=true;r.cautious=true;r.loot=0
   r.report='Bỏ đồ, chạy về sau cổng'
   if(dist<=1.46)wound(r,t,i)
   state(r,'back',t)
 }
}
// Keep only the final two ticks for drawing. The interpolation cache is
// not part of the save, combat, inventory or the arrival check at the lift.
const previous=new WeakMap()
function remember(o){
 const actors={}
 for(const [id,a] of Object.entries(o.pursuit.actors))actors[id]={...a}
 const v=o.visit
 previous.set(o,{actors,raid:o.raid&&{id:o.raid.id,d:o.raid.d},distances:o.runners.map(r=>r.d),
   guest:v&&{id:v.id,...v.runners[v.order.i]}})
}
export function outsideFrame(o,t){
 const prev=previous.get(o)
 if(!prev||t<o.last||t>=o.last+step)return o
 const k=(t-o.last)/step,blend=(a,b)=>a+(b-a)*k
 const runners=o.runners.map((r,i)=>r.d===prev.distances[i]?r:{...r,d:blend(prev.distances[i],r.d)})
 let visit=o.visit
 if(visit&&visit.id===prev.guest?.id&&visit.phase!=='pickup'){
   const i=visit.order.i,r=visit.runners[i]
   visit={...visit,runners:visit.runners.slice()}
   visit.runners[i]={...r,d:blend(prev.guest.d,r.d),step:blend(prev.guest.step,r.step)}
 }
 const actors={}
 for(const [id,a] of Object.entries(o.pursuit.actors)){
   const b=prev.actors[id]||{...horde[id],blend:0,step:0,yaw:horde[id].a}
   const turn=a.yaw-b.yaw
   actors[id]={...a,x:blend(b.x,a.x),y:blend(b.y,a.y),z:blend(b.z,a.z),
    yaw:b.yaw+k*Math.atan2(Math.sin(turn),Math.cos(turn)),step:blend(b.step,a.step),blend:blend(b.blend,a.blend)}
 }
 let raid=o.raid
 if(raid&&prev.raid?.id===raid.id)raid={...raid,d:blend(prev.raid.d,raid.d)}
 return {...o,runners,visit,raid,pursuit:{...o.pursuit,actors}}
}
export function syncOutside(g,t=Date.now(),visible=true){
 const o=g.outside??=init(t)
 for(const i of [0,1,2,3,4])if(g.frontier?.groups[i].people===0)o.runners[i].vacant=true
 const boat=o.visit
 if(boat){
   const i=boat.order.i
   if(o.runners[i].vacant||boat.cycle!=null&&boat.cycle!==g.frontier?.groups[i].cycle)delete o.visit
 }
 if(!visible||t-o.last>180000)previous.delete(o)
 if(t-o.last>180000){
   // Even the longest trip takes under 140 s. Finish an active trip
   // in fixed steps once, without launching raids on an absent player.
   if(o.raid)syncOutside(g,o.last+150000,false)
   // Long absence: return everyone to shelter, consume their own food
   // but keep a moored boat until its original deadline. Never issue a new request here.
   for(const [i,r] of o.runners.entries()){
     const ms=rationTime[i]*1000,n=max(0,1+Math.floor((t-r.meal)/ms))
     r.food=max(0,r.food-n);r.meal+=n*ms
     state(r,'home',t);r.d=0;r.next=t+2000+i*1900;r.pressure=0
   }
   if(!waiting(g,t))delete o.visit
   o.last=t;o.nextVisit=t+15000;o.pursuit={start:t,elapsed:0,actors:{}};o.down={}
 }
 while(t-o.last>=step){
   if(visible&&t-o.last<2*step)remember(o)
   o.last+=step
   const at=o.last,live=visible
   if(live)launch(g,o,at)
   if(o.visit)transit(g,o,o.visit,at,live)
   for(const [i,r] of o.runners.entries()){
     const reserved=o.visit?.order.i===i||g.drop&&(!g.drop.order||g.drop.order.i===i)
     forage(r,i,at,reserved||alarm(o.raid,i),g.frontier?.towns?.[i])
   }
   advanceRaid(o,at,dt,live&&!peacefulRoutes(g.frontier,at),g.guard.seed,onGuard(g.rescue?.job,o.raid?.target,at,g.frontier?.groups[o.raid?.target]?.cycle),g.frontier)
   danger(g,o,at)
 }
 return o
}
export function situation(g,i,t){
 const r=g.outside?.runners[i]
 if(!r)return 'Đang kiểm tra kho lương thực'
 if(r.vacant)return 'Khu đất bỏ trống · đang chờ nhóm mới'
 const v=g.outside.visit
 const state=v?.order.i===i?(v.phase==='pickup'?'Đang gọi dưới chân đồi':v.phase==='return'?'Thuyền đang về':'Đang đi cầu cứu'):
  r.hurt>t&&!r.d?'Băng bó trong trại':r.failed?r.report:r.pressure?'Zombie đang truy đuổi':r.phase==='home'?r.report:r.phase==='back'?'Đang mang đồ về':'Đang tìm thức ăn'
 const raid=g.outside.raid
 const threat=raid&&(i===gang||i===raid.target)?robberyStatus(g.outside)+' · ':''
 return threat+state+' · '+r.food+' phần ăn'+(i===2?' · '+r.rounds+' viên đạn':'')
}
