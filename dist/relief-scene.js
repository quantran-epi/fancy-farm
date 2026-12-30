// One timeline drives the vehicle, the four crew, the radio and the camera.
// Evaluate it at the saved absolute time, including the return after a reload.
import {truckPose} from './pickup.js'
import {bases} from './outpost-sites.js'
import {groundY} from './valley.js'
import {roadPose} from './station-roads.js'
import {contactPlace,releaseAt,trappedPost,ramp} from './perimeter.js'
const {sin,cos,atan2,hypot,min,max,ceil}=Math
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
export function reliefFocus(j,t,site=false){
 if(site&&j.contact)return trappedPost(j,t)
 const truck=roadPose(j,t)
 if(t<j.arrival||t>=j.back)return {...truck,tilt:.12}
 if(!j.contact)return {...truck,z:truck.z-.93}
 const lead=responsePose(j,0,t),c=trappedPost(j,t)
 const blend=ramp(min(t-j.arrival,j.back-t)/1800),weight=ramp(min(t-j.arrival,j.back-t)/7600)*.5
 const focus=key=>truck[key]+(lead[key]+(c[key]-lead[key])*weight-truck[key])*blend
 return {x:focus('x'),z:focus('z'),y:focus('y'),tilt:.12*(1-blend)}
}
export function reliefStatus(j,t){
 const seconds=end=>ceil((end-t)/1000)+' giây'
 if(t<j.arrival)return 'Đến M'+(j.target+1)+' sau '+seconds(j.arrival)
 if(t>=j.back)return 'Về M'+(j.source+1)+' sau '+seconds(j.end)
 if(!j.contact)return j.work+' · '+seconds(j.back)
 if(t<j.arrival+1800)return 'Tổ cứu viện xuống xe'
 if(t<j.arrival+9300)return 'Tiếp cận '+contactPlace(j)
 if(t<releaseAt(j))return 'Đang mở lối · '+j.contact.pack.length+' zombie'
 if(t<j.back-9300)return 'Trạm đã thoát vây · Kiểm tra hàng rào'
 return 'Tổ cứu viện trở lại xe · '+seconds(j.back)
}
