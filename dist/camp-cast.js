// One pose per member. The census, close-up camera and 3D actors all read
// the same slots even when a runner leaves, changes to a boat or comes back.
import {districts} from './frontier.js'
import {receiverPose,rejoin} from './handoff.js'
import {payAtGate,reactToSortie} from './field-scene.js'
import {campDay,defaultDuty} from './camp-life.js'
import {tradeKit} from './work-kit.js'
import {task} from './residents.js'
import {projectRole} from './valley-days.js'
import {raidActors,alarm,gateScene} from './raids.js'
import {parties,gang,raidingPair} from './camp-people.js'
import {runnerPosition,groundY,camps} from './valley.js'
import {expedition} from './expeditions.js'
import {traderPose} from './errands.js'
import {fieldRole,localWorker} from './camp-scene.js'
import {incident} from './incidents.js'
import {witnessRole} from './witness.js'
import {breachAlert} from './breakout.js'
import {residentPose,tendPatient,underAttack,takeCover} from './scouts.js'
import {smooth} from './rig.js'

export function cast(g,i,now,outside=g.outside,event=incident(g,now)){
 const c=camps[i],{x,z}=c,y=groundY(x,z),r=outside?.runners[i]
 const t=now/1000,party=parties[i],d=g.drop||outside?.visit
 const scout=expedition(g,i,now,outside),boat=d?.runners[i]
 const atGate=boat?.d>0,called=d&&(!d.order||d.order.i===i)&&d.phase==='approach'
 const leaving=called?smooth(1+(d.age-boat.wait)/.45):0
 const courier=atGate?runnerPosition(d,i):{x:x-1.027*(1-leaving),z:z+1.425+.695*leaving,y,yaw:.21+.19*Math.sin(t)}
 courier.step=atGate&&!['pickup','raising'].includes(d.phase)?.849*Math.sin(boat.step):0
 courier.s=t;courier.away=atGate
 const peer=g.guard.errand?.i===i&&traderPose(g.guard.errand,now)
 const raid=outside?.raid,alert=alarm(raid,i),scene=alert&&gateScene(raid,now)
 const w=(!alert&&witnessRole(g,i,now))||fieldRole(event,i,now)||projectRole(g,i,now)||localWorker(g,i,now)
 const worker=peer?{...peer,away:true,s:t}:{...w,x:x+w.x,z:z+w.z,y}
 scout.away=scout.d>0
 if(alert&&!scout.away){
   scout.x-=.39*alert;scout.z-=.91*alert
 }
 if(alert&&!peer){
   const angle=1.54*(scene?.gate||0)
   const reach=1.38
   worker.x+=(x-1+reach*Math.cos(angle)-worker.x)*alert
   worker.z+=(z+2.19-reach*Math.sin(angle)-worker.z)*alert
   worker.yaw*=1-alert;worker.s=t;worker.type='shift';worker.phase='move'
   worker.prop=null;worker.brace=alert;worker.duck=.091*alert
   worker.step=Math.sin(t*10)*Math.min(.8,alert*(1-alert)*3+.24*Math.sin(angle*2))
   if(!atGate){
     courier.x-=.36*alert;courier.yaw=.67*alert
     courier.duck=.16*alert;courier.step=.82*Math.sin(t*10)*Math.sin(Math.PI*alert)
   }
 }
 const actors=[scout,courier,worker]
 if(!scout.away){
   scout.wounded=r?.hurt>now
   scout.yaw=.12+.31*Math.sin(t*.61)
 }
 const town=g.frontier?.towns?.[i]
 const tools=[]
 const day=(i===0||i===gang)&&campDay(g,i,party.map((_,k)=>{
   const r=town?.list[k]
   if(k<2||k===2&&w.type!=='shift')return null
   if(i===gang&&r?.action===7){
     tools[k]=tradeKit(r)[1]
     if(!tools[k])return 5
   }
   return r?.action??defaultDuty(k)
 }),now,tools)
 function place(p,k){
   const q=day.at(k)
   if(!q)return
   Object.assign(p,{x:x+q.x,y:y+q.h,z:z+q.z,yaw:q.yaw+q.look,step:q.step,walking:q.walking,sit:q.sit,errand:q.errand})
   if(q.hidden&&!alert){p.sleeping=true;p.absent=true}
 }
 const carrying=scout.type==='rescue'&&(scout.phase==='work'||scout.phase==='back'&&scout.d>.42)
 for(let k=3;k<party.length;k++){
   if(day){
     const p={s:t+k*3,ready:!!party[k].gun,phase:'stand'}
     place(p,k);actors.push(p);continue
   }
   const [u,v,a,prop]=party[k].post
   const hide=party[k].scale<.6?alert:0
   const wave=Math.sin(t*(.51+k*.019)+k),ready=!!party[k].gun
   if(i===3&&k===3&&carrying){
     const x=scout.x+1.268*Math.sin(scout.yaw),z=scout.z+1.268*Math.cos(scout.yaw)
     actors.push({x,z,y:groundY(x,z),yaw:scout.yaw,helper:true,away:true})
   }else actors.push({x:x+u,z:z+v-1.02*hide,y,yaw:a+Math.PI*hide+wave*(ready?.45:.146),s:t+k*3,prop,
     ready,phase:prop?'work':'stand',step:.032*wave})
 }
 if(i===gang&&raid){
   const pair=raidActors(raid,now)
   if(alarm(raid,raid.target)&&outside.runners[raid.target].food>0&&!raid.haul){
     const c=camps[raid.target],x=c.x+.4,z=c.z+2.29
     pair[1].cache={x,z,y:groundY(x,z)}
   }
   raidingPair.forEach((slot,j)=>actors[slot]=pair[j])
 }
 for(const [k,p] of actors.entries()){
   p.member=party[k];p.i=i
   const resident=town?.list[k]
   if(alert&&k>=3&&!p.away&&!p.raiding){
     if(day)p.sit=false
     p.prop=null;p.phase='move';p.duck=alert*(p.ready?.12:.22)
     p.yaw=Math.atan2(x-p.x,z+3.5-p.z)
     if(p.ready)p.aim=alert
     else p.step=.78*Math.sin(t*10+k)*Math.sin(Math.PI*alert)
   }
   const j=g.rescue?.job
   if(j?.kind===2&&j.target===i&&j.via?.slot===k&&!j.aborted){
     if(!j.delivered){p.absent=true;p.away=false;continue}
     rejoin(g,districts[i],k,p,now)
     if(now<j.handoffAt+4400)continue
   }
   if(resident?.action===15||resident?.action===10){
     p.absent=true;p.away=false;continue
   }
   if(!resident||alert||p.boat||p.away||p.raiding||p.helper)continue
   if(k===2&&w.type!=='shift'&&![1,6,9].includes(resident.action))continue
   if(k===0&&p.phase!=='home'&&!p.wounded)continue
   if(k===2&&resident.action===7&&!day)continue
   if(day&&k===2&&p.type==='shift')place(p,k)
   else if(k===2&&p.type==='shift'&&![1,5,9,12].includes(resident.action)){
     // Work on the spot. A handoff or treatment must not drift with the shift route.
     p.x=x+.97;p.z=z+.34;p.yaw=-.207
   }
   const stride=p.step
   residentPose(p,resident,g.frontier.groups[i].handoff?.key)
   if(day&&k>=2){
     if(p.walking){p.step=stride;p.phase='move';p.prop=null}
     else if(p.errand){
       p.prop=errandTools[p.errand][0]
       p.phase='work'
     }else if(i===gang&&p.trade===2&&p.prop==='box'){
       // Alternate carrying, checking the manifest and waiting for a load.
       const part=Math.floor(t/9+k/5)%3
       if(part!==0)p.prop=part===1?'page':null
     }
   }
   if(k===2&&p.type!=='medic'&&p.type!=='seed')p.type='shift'
 }
 const fighting=Math.max(underAttack(g.frontier?.battle,i,now),breachAlert(g.rescue?.job,i,now))
 if(fighting&&!alert)actors.forEach((p,k)=>takeCover(p,c,fighting,k))
 tendPatient(actors,c)
 payAtGate(g,districts[i],worker,2,now)
 receiverPose(g,districts[i],worker,2,now)
 if(g.rescue?.job?.fight)actors.forEach((p,k)=>reactToSortie(g,districts[i],p,k,now))
 return actors
}
const errandTools={water:['pail','Đang lấy nước'],store:['page','Đang kiểm hàng'],grow:['wateringCan','Đang tưới rau'],home:['kindling','Đang gom củi']}
// Match the short camera caption to the rendered person, including duties
// which interrupt a scheduled job. Leave stores, rolls and history private.
export function observedTask(g,i,k,t){
 const p=cast(g,i,t)[k],resident=g.frontier.towns[i].list[k]
 if(p?.sleeping)return 'Đang ngủ'
 if(!p||!resident||p.absent)return 'Đã rời trại'
 if(k===1&&g.outside.visit?.order.i===i){
   const v=g.outside.visit
   return v.phase==='pickup'?'Đang gọi dưới chân đồi':v.phase==='return'?'Đang về trại':p.boat?'Đang chèo thuyền':'Đang ra bến'
 }
 if(p.raiding){
   const r=g.outside.raid
   if(r.phase==='siege')return k===raidingPair[0]?'Đang cảnh giới':p.grab?'Đang lấy hàng':'Đang xô cổng'
   return p.boat?'Đang vượt sông':r.phase==='back'?'Đang rút về':'Đang áp sát trại'
 }
 if(p.receiving)return p.parcel?'Đang nhận lương thực':'Đang ra cổng nhận hàng'
 if(p.underFire)return p.shooting?'Đang bắn trả':p.aim?'Đang giữ cổng':p.shelter>.95?'Đang nấp':'Đang tìm chỗ nấp'
 if(p.brace)return 'Giữ cổng'
 if(p.shooting)return 'Đang đẩy lùi zombie'
 if(p.wounded)return 'Đang hồi phục'
 if(p.errand)return errandTools[p.errand][1]
 if(p.duty===4)return 'Đang tưới rau'
 if(p.duty!=null)return task(resident)
 if(p.duck)return p.aim?'Đang canh cổng':'Đang tìm chỗ nấp'
 if(p.helper)return 'Đang khiêng cáng'
 if(k===0)return p.phase==='work'?p.activity:p.type==='flee'?'Đang rút lui':
   p.phase==='back'?'Đang về trại':p.phase==='out'?'Đang đi theo đường mòn':'Đang ở trại'
 return p.label||task(resident)
}
export function census(g,i,now){
 const n=g.frontier?.groups[i].people??parties[i].length
 if(!n)return 'Không còn người ở'
 const away=cast(g,i,now).filter(p=>p.away||p.absent&&!p.sleeping).length
 return n+' người · '+(n-away)+' ở trại'+(away?' · '+away+' bên ngoài':'')
}
