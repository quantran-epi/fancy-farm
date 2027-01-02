import {planHandoff} from './handoff.js'
import {advanceBreach} from './breakout.js'
import {advanceSortie} from './sortie.js'
import {collectFee} from './field-duty.js'
import {teamName,teamAt,totalCrew,depart} from './teams.js'
import {stationRoute} from './station-roads.js'
import {decision} from './valley-memory.js'
// Only a visitor physically waiting at the lift can request a new trip.
import {completeOperation,resting} from './operations.js'
import {districts,reserveFood} from './frontier.js'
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
   const blocked=g.guard.inspection?.source===source&&!g.guard.inspection.parked?'Xe đang đón lão đại':
     g.guard.raid?.sector===source?'Đang giao tranh':
     resting(s,g.frontier?.last??q.at)?'Đang chữa thương':
     s.crew-load.size<minimumWatch?'Thiếu người trực':
     supplyBlock(s,load)
   const travel=stationRoute(source,q.target,true).travel
   return {source,blocked,...load,travel,duration:travel*2+18000}
 }).sort((a,b)=>Number(!!a.blocked)-Number(!!b.blocked)||a.travel-b.travel)
}
export function dispatchRescue(g,source,id,guest,t,second){
 const r=g.rescue,q=guest&&guestRequest(g,t)
 if(!q||q.id!==id||r.job||g.power.cut)return false
 syncOutposts(g,t)
 const routes=rescuers(g,q)
 const plans=(second==null?[source]:[source,second]).map(i=>routes.find(p=>p.source===i))
 if(source===second||plans.some(p=>!p||p.blocked||resting(g.outposts[p.source],t)))return false
 // Only the lead pickup delivers the three food parcels.
 if(plans.length===2)plans[plans[0].travel>=plans[1].travel?1:0].food-=3
 r.job=depart(g,{...q,helped:false},plans,t,18000)
 const v=g.outside.visit
 v.phase='return';v.age=0
 g.outside.runners[q.target].report=teamName(r.job)+' đang tới cứu viện'
 log(g.life,teamName(r.job)+' đã cử '+totalCrew(r.job)+' người đến '+destination(q)+'.',t)
 return true
}
export function pickupStatus(g,i,t){
 const j=teamAt(g.rescue.job,i)
 if(j?.truck!==i||t<j.start||t>=j.end)return 'Đỗ tại trạm'
 if(j.via&&!j.aborted&&t<j.back){
   const v=j.via
   if(t<v.leave)return (t<j.arrival?'Đang đến ':'Đỗ ở ')+districts[v.site].name
   return (t<v.drop?'Đang đến ':'Đỗ ở ')+destination(j)
 }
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
function finishTruck(g,j,team,used){
 if(team.truck!==team.source||team.returned)return
 const s=g.outposts[team.source]
 if(j.breach||j.fight&&(j.kind===6||j.via))s.ammo+=Math.max(0,team.spent.ammo-used)
 s.trips=(s.trips||0)+1
 team.returned=true
}
export function syncRescue(g,t,live=false){
 const r=g.rescue??=newRescue(t),j=r.job
 let changed=j?.breach?advanceBreach(g,j,t):j?(j.fight?advanceSortie(g,j,t):collectFee(g,j,t)):false
 if(planHandoff(g,j,t))changed=true
 if(j&&!j.aborted&&!j.delivered&&t>=j.handoffAt&&j.operation&&(j.kind===0||j.kind===3&&!j.via)){
   const s=g.frontier.groups[j.target]
   if(s.people&&s.cycle===j.cycle){
     const n=j.kind===3?Math.min(s.stolen||0,4):2
     if(j.kind===3){s.stolen-=n;j.outcome='Đã trả lại '+n+' phần ăn cho '+districts[j.target].name}
     reserveFood(g,j.target).food+=n
     j.delivered=true;changed=true
   }
 }
 if(j&&!j.helped&&t>=j.back){
   if(j.operation)completeOperation(g,j)
   else assist(g,j)
   changed=true
 }
 if(j?.support&&!j.support.returned&&t>=j.support.end){
   syncOutposts(g,j.support.end)
   finishTruck(g,j,j.support,(j.fight||j.breach)?.supportUsed||0)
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
   finishTruck(g,j,j,(j.fight||j.breach)?.used||0)
   r.last={size:totalCrew(j),...(j.support?{support:{source:j.support.source}}:{}),source:j.source,target:j.target,guest:j.guest,reward:j.reward,at:j.end,...(j.operation?{outcome:j.aborted?'Đã rút quân':j.outcome,work:j.work}:{})}
   r.job=null
   log(g.life,'🎒 Tổ '+totalCrew(j)+' người của '+teamName(j)+' đã về từ '+destination(j)+(supplies(j.reward)?' · Tủ vật tư nhận '+supplies(j.reward):' · Đủ quân số'),j.end)
   changed=true
 }
 // Retire pending radio requests from previous versions, never a paid trip.
 for(const key of ['round','next','clearing','rest','quietUntil']){
   if(key in r){delete r[key];changed=true}
 }
 if(r.call){r.call=null;changed=true}
 return defendStations(g,t,live)||changed
}
