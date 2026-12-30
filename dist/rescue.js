import {stationRoute} from './station-roads.js'
import {decision} from './valley-memory.js'
// One shared radio channel for field relief. A guest can only ask through
// the guard at the lift. A station captain may request help over the radio.
import {completeOperation,resting} from './operations.js'
import {districts} from './frontier.js'
import {bases} from './outpost-sites.js'
import {syncOutposts,stationSize,minimumWatch,foodLimit,waterLimit,deployed} from './outposts.js'
import {camps,routes} from './valley.js'
import {waiting,syncOutside} from './outsiders.js'
import {log} from './life.js'
import {supplies} from './errands.js'

import {scanStations,finishAlert} from './station-watch.js'
const gifts=[{cloth:3,medicine:1},{metal:3,cloth:2},{broken:1,metal:3},{medicine:2},{kit:1,metal:1}]
export const newRescue=()=>({call:null,job:null,last:null})
export const stationName=i=>'M'+(i+1)+' · '+bases[i].name
export const destination=q=>q.guest?districts[q.target].name:stationName(q.target)
export function distress(g,t){
 const q=g.rescue?.call
 return q&&t>=q.at&&t<q.until&&(q.contact||q.item&&g.outposts[q.target][q.item]<=g.outposts[q.target].crew)?q:null
}
export function guestRequest(g,t){
 const v=waiting(g,t)
 if(!v||g.drop||!g.outside.runners[v.order.i])return null
 const target=v.order.i
 if(v.runners[target]?.d!==routes[target].at(-1).length)return null
 return {guest:true,id:v.id,until:v.until,target,blockedRoute:v.blockedRoute,reason:v.reason,work:'Hộ tống và giao 3 phần ăn',reward:gifts[target]}
}
export function missionLoad(q){
 const size=q.blockedRoute?4:3
 return {size,food:size+(q.guest?3:q.gain?.food??0),water:size+(q.gain?.water??0),ammo:6*size}
}
export function rescuers(g,q){
 const to=(q.guest?camps:bases)[q.target]
 const load=missionLoad(q)
 return bases.flatMap(({x,z},source)=>{
   if(!q.guest&&source===q.target)return []
   const s=g.outposts[source]
   const blocked=g.guard.raid?.sector===source?'Đang giao tranh':
     resting(s,g.frontier?.last??q.at)?'Đang chữa thương':
     s.crew-load.size<minimumWatch?'Thiếu người trực':
     g.rescue.call?.target===source?'Đang cầu cứu':
     s.food<load.food+s.crew?'Thiếu phần ăn':s.water<load.water+s.crew?'Thiếu nước':
     s.ammo<load.ammo+6?'Thiếu đạn':''
   // Four seats, one vehicle per station. Allow for loading at the gate.
   const travel=q.guest?1000*(8+Math.ceil(Math.hypot(to.x-x,to.z-z)/6.5)):stationRoute(source,q.target).travel
   return [{source,blocked,...load,travel,duration:travel*2+(q.contact?29000:18000)}]
 }).sort((a,b)=>Number(!!a.blocked)-Number(!!b.blocked)||a.travel-b.travel)
}
export function dispatchRescue(g,source,id,guest,t){
 const r=g.rescue,q=guest?guestRequest(g,t):distress(g,t)
 if(!q||q.id!==id||r.job||g.power.cut)return false
 const route=rescuers(g,q).find(p=>p.source===source)
 if(!route||route.blocked)return false
 const s=g.outposts[source]
 s.food-=route.food;s.water-=route.water;s.ammo-=route.ammo
 if(guest){
   const v=g.outside.visit
   v.phase='return';v.age=0
   g.outside.runners[q.target].report=stationName(source)+' đang tới cứu viện'
 }else r.call=null
 const arrival=t+route.travel
 r.job={...q,source,road:!guest,truck:source,size:route.size,start:t,arrival,back:t+route.duration-route.travel,end:t+route.duration,helped:false}
 log(g.life,'📻 '+bases[source].captain+' báo “Rõ, lão đại! Đã cử tổ '+route.size+' người đi xe bán tải M'+(source+1)+' tới '+destination(q)+'. Còn '+(s.crew-route.size)+' người tại trạm.”',t)
 return true
}
export function declineRescue(g,id,t){
 const q=distress(g,t)
 if(!q||q.id!==id||g.power.cut)return false
 g.rescue.call=null;finishAlert(g.rescue,q,t)
 log(g.life,stationName(q.target)+' nhận lệnh tự xử lý sự cố.',t)
 return true
}
export function pickupStatus(g,i,t){
 const j=g.rescue.job
 if(j?.truck!==i||t<j.start||t>=j.end)return 'Đỗ tại trạm'
 return t<j.arrival?'Đang đến '+destination(j):t<j.back?'Đỗ ở '+destination(j):'Đang chở hàng về'
}
export function rescueStage(j,t){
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
   r.report='Đã nhận 3 phần ăn từ '+stationName(j.source)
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
 let changed=false
 if(j&&!j.helped&&t>=j.back){
   if(j.operation)completeOperation(g,j)
   else assist(g,j)
   changed=true
 }
 if(j&&t>=j.end){
   // A meal can fall between the hand-off and the return, even offline.
   syncOutposts(g,j.end)
   const stock=g.guard.materials??={}
   for(const [k,n] of Object.entries(j.reward))stock[k]=(stock[k]||0)+n
   if(j.truck===j.source){
     const s=g.outposts[j.source]
     s.trips=(s.trips||0)+1
   }
   r.last={size:j.size??1,source:j.source,target:j.target,guest:j.guest,reward:j.reward,at:j.end}
   r.job=null
   if(!j.guest)finishAlert(r,j,j.end)
   log(g.life,'🎒 Tổ '+(j.size??1)+' người của M'+(j.source+1)+' đã về từ '+destination(j)+(supplies(j.reward)?' · Tủ vật tư nhận '+supplies(j.reward):' · Đủ quân số'),j.end)
   changed=true
 }
 // Unaccepted messages in older saves belonged to the retired round
 // counter. A paid journey above still completes at its original cost.
 if('round' in r||'next' in r){delete r.round;delete r.next;changed=true}
 if(r.clearing&&t>=r.clearing.released+5600){delete r.clearing;changed=true}
 if(r.call&&!distress(g,t)){
   const q=r.call
   if(t>=q.until&&(q.contact||q.item)){
     log(g.life,stationName(q.target)+' đã tự xử lý sau khi hết hạn cầu cứu.',q.until)
     finishAlert(r,q,q.until)
   }
   r.call=null;changed=true
 }
 const signal=scanStations(g,t,live)
 if(!signal)return changed
 const q=r.call={...signal,id:t,at:t,until:t+120000,guest:false}
 log(g.life,'📻 '+bases[q.target].captain+' báo “Thưa lão đại, '+stationName(q.target)+' cần chi viện. '+q.reason+'.”',t)
 return true
}
