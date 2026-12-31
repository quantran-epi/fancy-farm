// One timeline drives the vehicle, the four crew, the radio and the camera.
// Evaluate it at the saved absolute time, including the return after a reload.
import {loadingBays} from './camp-docks.js'
import {breachStatus} from './breakout.js'
import {atSite} from './intervention.js'
import {delivery,handoffStatus} from './handoff.js'
import {raidStatus} from './sortie.js'
import {truckPose} from './pickup.js'
import {floor} from './highlands.js'
import {bases} from './outpost-sites.js'
import {groundY} from './valley.js'
import {districts} from './frontier.js'
import {roadPose} from './station-roads.js'
import {perimeterPost,contactPlace,releaseAt,trappedPost,ramp} from './perimeter.js'
const {sin,cos,atan2,hypot,min,max,ceil}=Math
// Walk from each real post through the middle of the sliding doors.
// Reverse exactly this path when the pickup has parked again.
export function boardingPose(j,k,t){
 const i=j.source,b=bases[i],side=b.driveSide,back=t>=j.back
 const age=min(t-j.start,j.end-t)
 const begin=k*340,span=j.board-1150
 if(age<0||age>=span+begin)return null
 const home=k<2?[side*(k?2.97:2.105),k?.44:.53]:
   [side*(k===2?3.79:-3.79),perimeterPost(i,k,back?j.end:j.start).z-b.z]
 const lane=side*(k%2?.29:-.29)
 const path=[home,[lane,2.43],[lane,4.61],[side*(2.13+k*.68),5.03],[side*(2.13+k*.68),5.37]]
 const p=ramp((age-begin)/span)*3.07
 const n=min(3,Math.floor(p)),[x,z]=path[n],[u,v]=path[n+1],f=n===3?(p-3)/.07:p-n
 return {x:b.x+x+(u-x)*f,z:b.z+z+(v-z)*f,y:b.h+floor+.08,yaw:atan2(u-x,v-z)+(back?Math.PI:0),
   phase:'move',s:t/1000+k,step:p>0?.76*sin(age*.011+k):0,duck:.16*ramp(f)*(n===3)}
}
export function responsePose(j,k,t){
 const b=bases[j.target],c=j.contact,side=c.side
 const elapsed=(t-j.arrival)/1000,left=(j.back-t)/1000
 const lane=k%2?.42:-.36
 const door=b.x-b.driveSide*(3.225+(side===b.driveSide?1:-1)*(k-1.5)*.97)
 const walk=min(ramp((elapsed-k*.42)/7.8),ramp((left-(3-k)*.42)/7.8))
 // Dismount on the gate side. Stay outside the wall and clear both bays.
 const turn=b.z+4.49+lane*.63
 const end=c.z+[1.18,.74,2.35,2.03][k]
 const x=b.x+side*(5.48+lane)
 const horizontal=hypot(x-door,turn-b.z-5.17),vertical=turn-end
 const progress=walk*(horizontal+vertical)
 const u=door+(x-door)*min(1,progress/horizontal)
 const z=progress<horizontal?b.z+5.17+(turn-b.z-5.17)*progress/horizontal:end+(1-walk)*(horizontal+vertical)
 const moving=walk<1,returning=left<elapsed
 const run=moving&&walk>0
 const aiming=!moving&&(k===0||k===3)&&t<releaseAt(j)
 const pulse=((elapsed-9)*1.45+k*.19)%1
 const shooting=aiming&&pulse>=0&&pulse<.19
 const heading=progress<horizontal?atan2(x-door,turn-b.z-5.17):Math.PI
 const aim=aiming?atan2(b.x+side*5.92-u,c.z+(k===3?1:0)-z):atan2(c.x-u,c.z-z)
 return {x:u,z,y:groundY(u,z)+.035,yaw:moving?heading+(returning?Math.PI:0):aim,s:elapsed+k,
   step:run?.84*sin(t*.011+k):0,phase:moving||aiming?'move':'work',
   prop:aiming?null:['trailRadio','medkit','binoculars','binoculars'][k],
   type:k===1?'kit':null,shooting,aim:aiming?1:0,duck:moving?0:k===1?.18:aiming?.12:0,
   kick:shooting?1-pulse/.19:0}
}
// Share the parked truck's actual side and arrival clock. The last soldier
// out has the shortest walk. Each returns to the same door before departure.
export function arrivalPose(j,site,k,t){
 const truck=truckPose(j.source,j,t)
 const side=(truck?.x??site.x+1)>site.x?1:-1
 const age=(t-j.arrival)*.001,left=(j.back-t)*.001
 const duration=3.9-.36*k,delay=k*.28
 const f=ramp((min(age,left)-delay)/duration),returning=left<age
 const u=(truck?.x??(site.x+side*4.45))+side*(k-1.5)*.93
 const v=(truck?.z??(site.z+6.12))-1.01
 const relief=!j.operation,delivery=relief||j.kind===0||j.kind===3
 const patrol=j.operation&&j.kind===1,armed=j.operation&&j.kind>=4
 const line=[-1.42,1.54,-.45,2.74][k]*side
 const near=j.guest?(j.target>=5?4.72:3.84):4.16
 const watch=patrol||armed||k===3
 const scan=age*(armed?1.24:.74)+k*1.74
 const tx=site.x+line+(watch?.39*sin(scan):0)
 const tz=site.z+near+(k===2?0:.53)+(watch?.24*cos(scan):0)
 const heading=atan2(tx-u,tz-v)+(returning?Math.PI:0)
 const aim=watch?Math.PI+.72*sin(scan*.79):atan2(site.x-tx,site.z-tz)
 const face=ramp((f-.71)/.29)
 const x=u+(tx-u)*f,z=v+(tz-v)*f
 const moving=f<1,load=k===2&&delivery
 const prop=load?(j.gain?.water?'pail':'box'):armed?null:
    k===0?'trailRadio':k===1&&!patrol?'medkit':k===2?'binoculars':null
 const handover=load?ramp((age-4)/2.2):0
 return {x,z,y:groundY(x,z),yaw:heading+atan2(sin(aim-heading),cos(aim-heading))*face,s:age+k,
   step:sin(age*9+k)*(moving&&f>0?.81:watch&&!moving?.33:0),
   phase:moving||armed||!prop||load?'move':'work',prop:handover===1?null:prop,
   type:k===1&&!patrol&&!armed?'kit':null,duck:armed&&!moving?.14*(.5+.5*sin(scan)):0,
   aim:armed?face:0,lower:handover,
   delivered:handover===1?{prop,x:tx+.43*sin(aim),z:tz+.43*cos(aim),yaw:aim}:null}
}
// The tab remembers a camera choice only. The saved trip remains the
// sole source of its clock, crew, target and ammunition.
export function resumePickup(j,view,t){
 if(!view||!j?.road||!j.guest||j.start!==view.start||t>=j.end)return null
 return j.support&&j.support.source===view.source&&t<j.support.end?j.support:j
}
export function reliefFocus(j,t,site=false,wing=false){
 const mission=j
 if(wing&&j.support)j=j.support
 if(site&&j.contact)return trappedPost(j,t)
 const truck=roadPose(j,t)
 j=atSite(j,t)
 if(!j||t<j.arrival||t>=j.back)return {...truck,tilt:.12}
 if(j.guest){
   const d=districts[j.target],mix=ramp(min(t-j.arrival,j.back-t)/3950)
   if(mission.breach){
     // Both cameras converge on the lane between the actual dismount
     // side and the raiders. Tilt above the trees, then return to each cab.
     const side=loadingBays[j.target][3]
     const x=d.x+side*(mission.support?3.11:1.86),z=d.z+(d.i>=5?5.42:4.46)
     return {...truck,x:truck.x+(x-truck.x)*mix,z:truck.z+(z-truck.z)*mix,tilt:.12+.15*mix}
   }
   return {...truck,x:truck.x+(d.x-truck.x)*mix*.85,z:truck.z+(d.z+(j.fight?2.81:3.52)-truck.z)*mix,tilt:.12*(1-mix)}
 }
 if(!j.contact)return {...truck,z:truck.z-.93}
 const lead=responsePose(j,0,t),c=trappedPost(j,t)
 const blend=ramp(min(t-j.arrival,j.back-t)/1800),weight=ramp(min(t-j.arrival,j.back-t)/7600)*.5
 const focus=key=>truck[key]+(lead[key]+(c[key]-lead[key])*weight-truck[key])*blend
 return {x:focus('x'),z:focus('z'),y:focus('y'),tilt:.12*(1-blend)}
}
export function reliefStatus(j,t){
 const seconds=end=>ceil((end-t)/1000)+' giây'
 if(j.support&&!j.aborted&&t<j.support.start&&t>=j.start+j.board)return 'M'+(j.support.source+1)+' xuất phát sau '+seconds(j.support.start)
 if(t<j.start+j.board&&!j.aborted)return 'Đội đang lên xe'
 if(j.board&&t>=j.end-j.board)return 'Đội đang về vị trí trực'
 if(j.via&&!j.aborted&&t<j.back){
   const v=j.via
   if(t<j.arrival)return 'Đến '+districts[v.site].name+' sau '+seconds(j.arrival)
   if(v.cancelled)return j.outcome
   if(t>=v.drop){
     if(j.kind===3)return handoffStatus(atSite(j,t),t)
     return t<j.handoffAt?'Đang dìu người được cứu vào trại':'Đã đưa người về an toàn'
   }
   if(t>=v.leave)return (j.kind===2?'Đưa người về ':'Chở hàng về ')+districts[j.target].name+' · '+seconds(v.drop)
   if(t>=j.collectAt+8100)return j.kind===2?'Đã đón được người, chuẩn bị rời trại':'Đã xếp hàng lên xe'
 }
 if(t<j.arrival)return 'Đến '+(j.guest?districts[j.target].name:'M'+(j.target+1))+' sau '+seconds(j.arrival)
 if(t>=j.back)return 'Về M'+(j.source+1)+' sau '+seconds(j.end)
 if(j.fight)return raidStatus(j,t)
 if(j.aborted)return 'Đang rút về xe'
 if(j.breach)return breachStatus(j,t)
 if(delivery(j))return handoffStatus(j,t)
 if(j.guardShift)return t<j.arrival+7000?'Đội đang xuống xe':t<j.collectAt?'Đang bảo vệ cổng · Còn '+seconds(j.collectAt):j.outcome||'Đang nhận tiền công'
 if(!j.contact)return j.work+' · '+seconds(j.back)
 if(t<j.arrival+1800)return 'Tổ cứu viện xuống xe'
 if(t<j.arrival+9300)return 'Tiếp cận '+contactPlace(j)
 if(t<releaseAt(j))return 'Đang mở lối · '+j.contact.pack.length+' zombie'
 if(t<j.back-9300)return 'Trạm đã thoát vây · Kiểm tra hàng rào'
 return 'Tổ cứu viện trở lại xe · '+seconds(j.back)
}
