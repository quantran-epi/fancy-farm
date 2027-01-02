// One meeting on Minh's side of the river. Paths are saved as timed
// waypoints so returning from a background tab never replays a handover.
import {activeOrder,guards,member,slotOf,partner,duty,onWatch,isHandler,sentries} from './watch.js'
import {track,segments,towers} from './defense.js'
import {gateIndex,patrolPose,walkRing} from './watch-scene.js'
import {offDuty} from './crew.js'
import {chefId,chefShift,diningRound,serving} from './chef.js'
import {lodge,kitchen,home as plot} from './yard-plan.js'
import {escortPose,accompanying,accompany} from './household.js'
import {machines} from './farm.js'

const {sin,cos,PI,hypot,atan2,min,max}=Math
const ring=segments(track),length=ring.at(-1).start+ring.at(-1).length
const entry=ring[gateIndex].start+ring[gateIndex].length/2
// Indexed by room: Minh's house, then the kitchen. Both doors look alike from inside.
const threshold=[,[.05,3.49,0,1],[.05,3.49,0,2]],porch=[,[-4.98+plot,-1.71],[kitchen.x,kitchen.step]],yard=[.05,5.91]
const home=[lodge.x,lodge.step],door=[lodge.x,lodge.door+.11,.14]
const crossing=[ring[gateIndex].x,ring[gateIndex].z]
const pace=1.86
const metres=(a,b)=>(a[3]||0)!==(b[3]||0)?.48:hypot(a[0]-b[0],a[1]-b[1],(a[2]||0)-(b[2]||0))*((a[2]||b[2])?1.35:1)
const duration=route=>Math.ceil(route.slice(1).reduce((n,p,i)=>n+metres(route[i],p),0)*1000/pace)
function journey(points,start,end=start+duration(points)){
 const list=[{p:points[0],t:start}]
 let total=0
 for(let i=1;i<points.length;i++){
   const d=metres(points[i-1],points[i])
   if(d<.001)continue
   total+=d;list.push({p:points[i],t:total})
 }
 for(let i=1;i<list.length;i++)list[i].t=start+(end-start)*list[i].t/total
 return {list,start,end}
}
function boardwalk(b,id,at){
 const tower=towers[sentries.indexOf(slotOf(id))]
 const d=tower?ring[tower.index].start:patrolPose(b,at,slotOf(id)).d
 const delta=((d-entry)%length+length)%length,sign=delta>length/2?-1:1
 const distance=sign===1?delta:length-delta
 const route=ring.map(l=>((l.start-entry)*sign%length+length)%length)
   .filter(l=>l>0&&l<distance).sort((x,y)=>x-y).map(l=>{
     const p=walkRing(entry+sign*l)
     return [p.x,p.z]
   })
 const p=walkRing(d)
 route.push([p.x,p.z])
 if(tower)route.push([p.x,p.z,2.125])
 return route
}
// Find the first reachable rendezvous on the moving patrol, without
// pausing the dogs or changing their position when the lead changes hands.
function meetWatch(b,id,from,start){
 let path,at
 for(let ms=500;ms<=60000;ms+=250){
   at=start+ms
   path=from.concat(boardwalk(b,id,at))
   if(duration(path)<=ms)return journey(path,start,at)
 }
 throw Error('Lối ra chòi quá dài')
}
export function callBlock(g,id,t){
 const b=g.guard,q=b.rally
 if(!Number.isInteger(id)||id<0||id>14)return 'Không liên lạc được.'
 if(q&&t<q.finish)return 'Đang có người đến gặp Minh.'
 if(g.power.cut)return 'Bộ đàm đang mất điện.'
 if(b.raid)return 'Đội đang chặn kẻ đột nhập.'
 if(guards.includes(id)&&activeOrder(b,id,t)?.drill)return 'Chờ hoàn thành lệnh.'
 if(id===chefId){
   if(chefShift(t)!=='kitchen'||chefShift(t+150000)!=='kitchen')return 'Mai đang nghỉ hoặc sắp hết ca.'
   if(g.estate?.kitchen?.pot||serving(g,t)||diningRound(g,t))return 'Mai đang lo bữa ăn.'
   return ''
 }
 const state=duty(b,id,t),pause=offDuty(g,id,t)
 if(id===6&&accompanying(b))return 'Kiên đang đi cùng Minh.'
 if(id===6&&b.errand)return 'Kiên đang làm nhiệm vụ.'
 if(id===7&&(g.steward||g.estate?.priority))return 'Tâm đang làm dở việc.'
 if(['sleep','wash','eat','visit'].includes(pause?.key))return pause.label+'.'
 if(state.next-t<150000||state.queued)return 'Sắp đổi ca hoặc đến giờ ăn.'
 if(guards.includes(id)&&state.active){
   const peer=duty(b,partner(id),t)
   if(peer.eating||peer.queued||peer.visiting||peer.hungry||peer.elapsed<480000)return 'Chưa có người thay ca.'
 }
 return ''
}
export function rallyState(b,id,t){
 const q=b.rally
 if(!q||t<q.at||t>=q.finish)return ''
 if(q.peer===id)return t<q.swap?'Đang đến thay ca':t<q.until?'Đang trực thay':'Đang về Nhà chung'
 if(q.id!==id||t>=q.until)return ''
 if(q.stand!=null&&t>=q.stand&&t<q.leave)return 'Đang gác tại chỗ'
 return t<q.swap?'Đang chờ bàn giao':t<q.inbound.end?'Đang đến gặp lão đại':t<q.leave?'Đang chờ lệnh':'Đang về vị trí'
}
function connect(route,path,to){
 const a=route.at(-1)
 const inside=+(to[3]||0)
 for(const [x,z] of path(a[0],a[1],to[0],to[1],inside).slice().reverse())route.push([x,z,0,inside])
 const p=route.at(-1)
 if(hypot(p[0]-to[0],p[1]-to[1])<.37)route.push(to)
 return route
}
function toYard(route,path,to){
 enterRoom(route,path,0)
 return connect(route,path,to)
}
function enterRoom(route,path,room){
 const from=route.at(-1)[3]||0
 if(from===room)return
 if(from){connect(route,path,threshold[from]);route.push(porch[from])}
 if(room){connect(route,path,porch[room]);route.push(threshold[room])}
}
function planReturn(b,q,path,leave){
 const back=q.inbound.list.map(o=>o.p).reverse()
 let trip,relief
 if(q.peer!=null){
   const gate=back.findIndex(p=>p[0]===crossing[0]&&p[1]===crossing[1])
   trip=meetWatch(b,q.id,back.slice(0,gate+1),leave)
   const reverse=boardwalk(b,q.id,trip.end).reverse().concat(q.homeward)
   relief=journey(reverse,trip.end)
 }else if(q.patrol){
   const first=back[0],at=leave+13000,p=escortPose(b,at)
   trip=journey(toYard([first],path,[p.x,p.z]),leave,at)
 }else trip=journey(back,leave)
 Object.assign(q,{leave,outbound:trip,relief,until:trip.end,finish:relief?.end??trip.end})
}
// In-memory invitation. Use the same floor grid and threshold as a
// public visit, without changing a sentry's relief or the public timer.
export const meetingSpot={x:.25,z:.5}
export function chefArrival(g,t,path){
 const shift=chefShift(t),k=g.estate.kitchen
 const visitor=visitors(g.guard,t,meetingSpot).find(p=>p.id===chefId)
 const lodgeStart=shift!=='kitchen'||diningRound(g,t)
 const route=visitor?[[visitor.x,visitor.z,visitor.y,+visitor.indoor]]:
   lodgeStart?[door,home]:[[machines[k.pot?.machine??3][3],-2.14,0,2]]
 if(route[0][3]!==1){
   enterRoom(route,path,1)
   // Walk around Minh when coming in from the lodge.
   connect(route,path,[1.25,1.5,0,1])
   connect(route,path,[1.25,-.75,0,1])
 }
 connect(route,path,[meetingSpot.x,meetingSpot.z-1.25,0,1])
 const start=t+(shift==='sleep'?2800:lodgeStart?1100:480)
 return journey(route,start)
}
export function summon(g,id,t,goal,path){
 const b=g.guard
 if(callBlock(g,id,t)||!goal||![goal.x,goal.z,goal.yaw].every(Number.isFinite))return false
 const q={at:t,id,swap:t+900,goal}
 let route
 if(guards.includes(id)&&onWatch(b,slotOf(id),t)===id){
   q.peer=partner(id)
   const start=connect([door,home],path,yard)
   if(start.at(-1)!==yard)return false
   start.push(crossing)
   q.homeward=start.slice().reverse()
   q.relieve=meetWatch(b,id,start,q.swap)
   q.swap=q.relieve.end
   route=q.relieve.list.map(o=>o.p).reverse()
   const exit=route.findIndex(p=>hypot(p[0]-yard[0],p[1]-yard[1])<.01)
   if(exit<0)return false
   route.splice(exit+1)
 }else if(id===6&&!offDuty(g,6,t)){
   q.patrol=true
   const p=escortPose(b,q.swap)
   route=[[p.x,p.z]]
 }else if(id===chefId)route=[[machines[3][3],-2.14,0,2]]
 else route=[door,home]
 const inside=+goal.indoor
 enterRoom(route,path,inside)
 // Stop an arm's length in front of Minh, even if he has since moved.
 const base=route.at(-1)
 let target,score=Infinity
 for(const turn of [0,.79,-.79,1.57,-1.57,PI]){
   const x=goal.x-1.47*sin(goal.yaw+turn),z=goal.z-1.47*cos(goal.yaw+turn)
   const leg=connect([base],path,[x,z,0,inside])
   const p=leg.at(-1),range=hypot(p[0]-goal.x,p[1]-goal.z)
   const cost=hypot(x-p[0],z-p[1])+Math.abs(turn)*.45
   if(range>=.94&&range<2.35&&cost<score){target=leg;score=cost}
   if(score<.05)break
 }
 if(!target)return false
 route.push(...target.slice(1))
 q.inbound=journey(route,q.swap)
 planReturn(b,q,path,q.inbound.end+45000)
 if(id!==chefId){
   if(q.finish>=duty(b,id,t).next)return false
   const m=member(b,id)
   m.visitAt=q.swap;m.visitUntil=q.until
   if(id===7&&g.estate)g.estate.next=q.until
 }
 b.rally=q
 return true
}
// A second instruction can only be acknowledged by the person who
// actually reached the meeting point. Keep the relief on duty until the
// full return trip ends, even on a moving dog patrol.
export function fieldOrder(g,id,t){
 const b=g.guard,q=b.rally
 if(!q||q.id!==id||t<q.inbound.end||t>=q.leave||q.stand!=null||b.raid||q.goal.indoor)return
 if(id===6&&q.patrol&&!b.errand)return 'follow'
 if(!guards.includes(id))return
 // Budget both walks back before a shift change or a reserved meal.
 for(const i of q.peer==null?[id]:[id,q.peer]){
   const m=member(b,i)
   if(duty(b,i,q.until).next<=t+300000||m.mealAt>t&&m.mealAt<=t+300000)return
 }
 return 'post'
}
export function assignHere(g,id,t,key,path){
 if(!key||fieldOrder(g,id,t)!==key)return false
 const b=g.guard,q=b.rally,m=member(b,id)
 if(key==='follow'){
   const p=walkingPose(q.inbound,t)
   if(!accompany(b,true,t,{x:p.x,z:p.z,a:p.a}))return false
   m.visitUntil=t
   delete b.rally
 }else{
   q.stand=t
   planReturn(b,q,path,t+180000)
   m.visitUntil=q.until
 }
 return true
}
export function dismiss(g,id,t,path){
 const b=g.guard,q=b.rally
 if(!q||id!==q.id||t>=q.leave)return false
 if(t<q.inbound.end){
   if(id!==chefId)return false
   if(t<=q.swap){delete b.rally;return true}
   const p=walkingPose(q.inbound,t)
   q.inbound.list=q.inbound.list.filter(k=>k.t<t)
   q.inbound.list.push({p:[p.x,p.z,p.y,+p.indoor],t});q.inbound.end=t
 }
 planReturn(b,q,path,t)
 if(id!==chefId)member(b,id).visitUntil=q.until
 if(id===7&&g.estate)g.estate.next=q.until
 return true
}
export function walkingPose(route,t){
 const list=route.list
 let i=1
 while(i<list.length-1&&list[i].t<t)i++
 const a=list[i-1],b=list[i]??a,f=min(1,max(0,(t-a.t)/(b.t-a.t||1)))
 const room=a.p[3]||0,jump=room!==(b.p[3]||0)
 const lerp=k=>jump?(f<.5?a.p[k]:b.p[k])||0:(a.p[k]||0)*(1-f)+(b.p[k]||0)*f
 const up=(b.p[2]||0)-(a.p[2]||0)
 const phase=(t-route.start)*.011
 return {x:lerp(0),z:lerp(1),y:lerp(2),indoor:jump?(f<.5?room:b.p[3]||0):room,
   a:atan2(b.p[0]-a.p[0],b.p[1]-a.p[1]),step:jump?0:.78*sin(phase),
   action:Math.abs(up)>1?'climb':'walk',lift:Math.abs(up)>1?1:0}
}
export function visitors(b,t,hero){
 const q=b.rally
 if(!q||t<q.at||t>=q.finish)return []
 const out=[]
 if(q.peer!=null){
   const leg=t<q.swap?q.relieve:t>=q.until?q.relief:null
   if(leg&&t>=leg.start)out.push({...walkingPose(leg,t),id:q.peer})
 }
 if(t>=q.swap&&t<q.until){
   const p=walkingPose(t<q.leave?q.inbound:q.outbound,t)
   if(t>=q.inbound.end&&t<q.leave){
     const a=(t-q.inbound.end)*.001
     p.step=0;p.a=atan2(hero.x-p.x,hero.z-p.z)
     p.action=a<1.82?'signal':'watch';p.lift=a<1.82?sin(PI*a/1.82):0
     if(q.stand!=null&&t>=q.stand){
       const seconds=(t-q.stand)*.001,phase=seconds%12
       const face=q.goal.yaw+PI+.92*sin(seconds*.51)
       p.a+=atan2(sin(face-p.a),cos(face-p.a))*min(1,seconds/.84)
       p.action=phase<3?'watch':phase<8?'scan':'listen'
       p.lift=max(0,min(1,(phase-(phase<8?3:8))/.63,((phase<8?8:12)-phase)/.63))
     }
   }
   out.push({...p,id:q.id})
 }
 return out
}
