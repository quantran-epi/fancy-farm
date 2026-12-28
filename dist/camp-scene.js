import {drawScout,workSite} from './scouts.js'
import {campWork} from './defense.js'
import {incident,actionTime} from './incidents.js'

const {sin,cos,PI}=Math
const tasks={
 class:['Viết bảng','page'],fire:['Nhóm lại bếp','kindling'],meal:['Khuấy nồi súp','spoon'],
 shelter:['Dựng mái che','hammer'],medic:['Chăm người bệnh','medkit'],water:['Kiểm tra bể','pail'],
 mark:['Buộc mốc dẫn đường','yarn'],mend:['Gia cố thanh gỗ','hammer'],timber:['Gom gỗ','kindling'],
 sort:['Chia từng phần','box'],cache:['Xếp đồ vào hòm','box'],scan:['Quan sát sườn núi','binoculars'],
 signal:['Ra hiệu bằng đèn','lantern'],relay:['Gọi trại bạn','trailRadio'],
 repair:['Sửa thiết bị','hammer'],beacon:['Chỉnh ăng-ten','trailRadio']
}
const checks=[
 ['Dò sóng','trailRadio'],['Quan sát lối vào','binoculars'],
 ['Đánh dấu trên bản đồ','page'],['Kiểm tra hành trang','box']
]
// Use the second resident, leaving the workbench, patrol and supply courier
// available. The route stays in the open strip to the right of the gate.
export function fieldRole(e,i,t){
 if(e.lead!==i&&e.other!==i)return null
 const side=e.lead===i?0:1
 const age=(t-e.start)/1000
 const seconds=(t-e.at)/1000
 const done=e.stage==='done'
 const elapsed=seconds-actionTime/1000
 if(done&&elapsed>=9)return null
 const type=e.branch?.[side+1]
 const active=e.stage==='work'
 const at=active?seconds:done?elapsed:age
 const phase=(age+side*3)%7
 const pace=active?0:Math.sin(phase*2*PI/7)
 const stride=active?0:.39*sin(phase*2*PI/7*3)
 const [label,prop]=active?tasks[type]:done?['Báo tin về trại',elapsed<5?'trailRadio':null]:
   checks[(Math.floor((age+side*3)/7)+i)%checks.length]
 return {i,type:active?type:'check',phase:'work',s:at+side,step:stride,
   x:.91+.207*pace,z:.54+.143*pace,yaw:active?-.334:-.204+.435*pace,
   label,prop,progress:e.progress}
}
export function activityAt(g,i,t=Date.now()){
 const e=incident(g,t),role=fieldRole(e,i,t)
 return role?e.title+' · '+role.label:campWork(g,i,t).label
}
export function drawResident(c,y,worker,pose){
 const {x:dx,z:dz,yaw,progress,type,s}=worker,x=c.x+dx,z=c.z+dz
 const point=(f,r)=>[x+f*sin(yaw)+r*cos(yaw),z+f*cos(yaw)-r*sin(yaw)]
 drawScout({...worker,x,y,z},pose)
 workSite(type,s,point,()=>y,yaw,pose,progress)
}
