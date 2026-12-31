import {advanceSortie} from './sortie.js'
import {collectFee} from './field-duty.js'
import {stationRoute,boardingTime} from './station-roads.js'
import {decision} from './valley-memory.js'
// Only a visitor physically waiting at the lift can request a new trip.
import {completeOperation,resting} from './operations.js'
import {districts} from './frontier.js'
import {bases} from './outpost-sites.js'
import {syncOutposts,supplyBlock,stationSize,minimumWatch,foodLimit,waterLimit,deployed} from './outposts.js'
import {camps,routes} from './valley.js'
import {waiting,syncOutside} from './outsiders.js'
import {log} from './life.js'
import {supplies} from './errands.js'

import {defendStations} from './station-watch.js'
const gifts=[{cloth:3,medicine:1},{metal:3,cloth:2},{broken:1,metal:3},{medicine:2},{kit:1,metal:1}]
export const newRescue=()=>({call:null,job:null,last:null})
export const stationName=i=>bases[i].name
export const destination=q=>q.guest?districts[q.target].name:stationName(q.target)
export function guestRequest(g,t){
 const v=waiting(g,t)
 if(!v||g.drop||!g.outside.runners[v.order.i])return null
 const target=v.order.i
 if(v.runners[target]?.d!==routes[target].at(-1).length)return null
 return {guest:true,id:v.id,until:v.until,target,blockedRoute:v.blockedRoute,reason:v.reason,work:'Hộ tống và giao 3 suất ăn',reward:gifts[target]}
}
export function missionLoad(q){
 const size=q.blockedRoute?4:3
 return {size,food:size+3,water:size,ammo:6*size}
}
export function rescuers(g,q){
 if(!q?.guest)return []
 const to=camps[q.target],load=missionLoad(q)
 return bases.map(({x,z},source)=>{
   const s=g.outposts[source]
   const blocked=g.guard.raid?.sector===source?'Đang giao tranh':
     resting(s,g.frontier?.last??q.at)?'Đang chữa thương':
     s.crew-load.size<minimumWatch?'Thiếu người trực':
     supplyBlock(s,load)
   const travel=stationRoute(source,q.target,true).travel
   return {source,blocked,...load,travel,duration:travel*2+18000}
 }).sort((a,b)=>Number(!!a.blocked)-Number(!!b.blocked)||a.travel-b.travel)
}
export function dispatchRescue(g,source,id,guest,t){
 const r=g.rescue,q=guest&&guestRequest(g,t)
 if(!q||q.id!==id||r.job||g.power.cut)return false
 const route=rescuers(g,q).find(p=>p.source===source)
 if(!route||route.blocked)return false
 const s=g.outposts[source]
 s.food-=route.food;s.water-=route.water;s.ammo-=route.ammo
 const v=g.outside.visit
 v.phase='return';v.age=0
 g.outside.runners[q.target].report=stationName(source)+' đang tới cứu viện'
 const arrival=t+route.travel
 r.job={...q,source,road:true,travel:route.travel,board:boardingTime,truck:source,size:route.size,start:t,arrival,back:t+route.duration-route.travel,end:t+route.duration,helped:false}
 log(g.life,'M'+(source+1)+' đã cử '+route.size+' người đến '+destination(q)+'.',t)
 return true
}
export function pickupStatus(g,i,t){
 const j=g.rescue.job
 if(j?.truck!==i||t<j.start||t>=j.end)return 'Đỗ tại trạm'
 return t<j.arrival?'Đang đến '+destination(j):t<j.back?'Đỗ ở '+destination(j):supplies(j.reward)?'Đang chở hàng về':'Đang về trạm'
}
export function rescueStage(j,t){
 if(j.road&&t>=j.back&&!supplies(j.reward))return 'Xe M'+(j.source+1)+' đang về trạm'
 if(j.truck===j.source)return t<j.arrival?'Xe M'+(j.source+1)+' đang đến '+destination(j):
   t<j.back?j.work:'Xe M'+(j.source+1)+' đang chở vật phẩm về trạm'
 return t<j.arrival?'Đang đến '+destination(j):t<j.back?j.work:'Đang mang vật phẩm về M'+(j.source+1)
}
export function visiting(j,i,t){
 return j&&!j.guest&&j.target===i&&t>=j.arrival&&t<j.back?(j.size??1):0
}
export function headcount(g,i,t){
 const j=g.rescue?.job
 return (g.outposts[i].crew??stationSize)-deployed(j,i,t)+visiting(j,i,t)
}
function assist(g,j){
 if(j.guest){
   // Replay an accepted hand-off at its deadline, before later meals.
   const r=syncOutside(g,j.back,false).runners[j.target]
   r.food+=3;r.hurt=0;r.failed=false
   decision(g,j.target,j.back,'đưa đội cứu viện tới '+destination(j),2)
   r.report='Đã nhận 3 suất ăn từ '+stationName(j.source)
 }else{
   syncOutposts(g,j.back)
   const s=g.outposts[j.target]
   for(const [k,n] of Object.entries(j.gain))s[k]=Math.min(k==='food'?foodLimit:k==='water'?waterLimit:Infinity,s[k]+n)
 }
 j.helped=true
 log(g.life,'✓ '+destination(j)+' đã được hỗ trợ · '+j.work,j.back)
}
// Deadlines are absolute. Settle even without power, never create missed
// calls offline and never pay a second time on restore or a double tap.
export function syncRescue(g,t,live=false){
 const r=g.rescue??=newRescue(t),j=r.job
 let changed=j?(j.fight?advanceSortie(g,j,t):collectFee(g,j,t)):false
 if(j&&!j.helped&&t>=j.back){
   if(j.operation)completeOperation(g,j)
   else assist(g,j)
   changed=true
 }
 if(j&&t>=j.end){
   // A meal can fall between the hand-off and the return, even offline.
   syncOutposts(g,j.end)
   const stock=g.guard.materials??={}
   for(const [k,n] of Object.entries(j.reward)){
     const dest=k==='ammo'?g.guard:stock
     dest[k]=(dest[k]||0)+n
   }
   if(j.fight&&j.kind===6)g.outposts[j.source].ammo+=Math.max(0,j.spent.ammo-j.fight.used)
   if(j.truck===j.source){
     const s=g.outposts[j.source]
     s.trips=(s.trips||0)+1
   }
   r.last={size:j.size??1,source:j.source,target:j.target,guest:j.guest,reward:j.reward,at:j.end,...(j.operation?{outcome:j.aborted?'Đã rút quân':j.outcome,work:j.work}:{})}
   r.job=null
   log(g.life,'🎒 Tổ '+(j.size??1)+' người của M'+(j.source+1)+' đã về từ '+destination(j)+(supplies(j.reward)?' · Tủ vật tư nhận '+supplies(j.reward):' · Đủ quân số'),j.end)
   changed=true
 }
 // Retire pending radio requests from previous versions, never a paid trip.
 for(const key of ['round','next','clearing','rest','quietUntil']){
   if(key in r){delete r[key];changed=true}
 }
 if(r.call){r.call=null;changed=true}
 return defendStations(g,t,live)||changed
}
