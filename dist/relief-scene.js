// One timeline drives the vehicle, the four crew, the radio and the camera.
// Evaluate it at the saved absolute time, including the return after a reload.
import {bases} from './outpost-sites.js'
import {groundY} from './valley.js'
import {roadPose} from './station-roads.js'
import {contactName,releaseAt,trappedPost,ramp} from './perimeter.js'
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
 const shooting=!moving&&(k===0||k===3)&&t<releaseAt(j)+500
 const heading=progress<horizontal?atan2(x-door,turn-b.z-5.17):Math.PI
 const aim=shooting?atan2(c.x+side*1.7-u,c.z+(k===3?1:0)-z):atan2(c.x-u,c.z-z)
 return {x:u,z,y:groundY(u,z)+.035,yaw:moving?heading+(returning?Math.PI:0):aim,s:elapsed+k,
   step:run?.84*sin(t*.011+k):0,phase:moving||shooting?'move':'work',
   prop:shooting?null:['trailRadio','medkit','box','binoculars'][k],
   type:k===1?'medic':null,shooting,kick:shooting?max(0,cos(12*elapsed+k))**8:0}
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
 if(t<j.arrival+9300)return 'Tiếp cận '+contactName(j)+' ngoài rào'
 if(t<releaseAt(j))return 'Đang mở lối · '+j.contact.pack.length+' zombie'
 if(t<j.back-9300)return contactName(j)+' đã thoát vây · Quân y kiểm tra'
 return 'Tổ cứu viện trở lại xe · '+seconds(j.back)
}
