// One pose per member. The census, close-up camera and 3D actors all read
// the same slots even when a runner leaves, changes to a boat or comes back.
import {parties} from './camp-people.js'
import {runnerPosition,groundY,camps} from './valley.js'
import {expedition} from './expeditions.js'
import {traderPose} from './errands.js'
import {fieldRole,localWorker} from './camp-scene.js'
import {incident} from './incidents.js'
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
 const w=fieldRole(event,i,now)||localWorker(g,i,now)
 const worker=peer?{...peer,away:true,s:t}:{...w,x:x+w.x,z:z+w.z,y}
 const actors=[scout,courier,worker]
 scout.away=scout.d>0
 if(!scout.away){
   scout.wounded=r?.hurt>now
   scout.yaw=.12+.31*Math.sin(t*.61)
 }
 const carrying=scout.type==='rescue'&&(scout.phase==='work'||scout.phase==='back'&&scout.d>.42)
 for(let k=3;k<party.length;k++){
   const [u,v,a,prop]=party[k].post
   const wave=Math.sin(t*(.51+k*.019)+k),ready=!!party[k].gun
   if(i===3&&k===3&&carrying){
     const x=scout.x+1.268*Math.sin(scout.yaw),z=scout.z+1.268*Math.cos(scout.yaw)
     actors.push({x,z,y:groundY(x,z),yaw:scout.yaw,helper:true,away:true})
   }else actors.push({x:x+u,z:z+v,y,yaw:a+wave*(ready?.45:.146),s:t+k*3,prop,
     ready,phase:prop?'work':'stand',step:.032*wave})
 }
 for(const [k,p] of actors.entries()){p.member=party[k];p.i=i}
 return actors
}
export function census(g,i,now){
 const n=parties[i].length,away=cast(g,i,now).filter(p=>p.away).length
 return n+' người · '+(n-away)+' ở trại'+(away?' · '+away+' bên ngoài':'')
}
