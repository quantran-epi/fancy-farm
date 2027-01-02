import {projectRole} from './valley-days.js'
import {parties} from './camp-people.js'
import {drawEvidence,witnessRole} from './witness.js'
import {drawScout} from './scouts.js'
import {campWork} from './defense.js'
import {incident,actionTime} from './incidents.js'

const {sin,cos,PI}=Math
const tasks={
 latch:['Nắn chốt hòm','hammer'],kit:['Kiểm tra túi thuốc','medkit'],brace:['Sửa chân cáng','hammer'],
 pulley:['Thử tời kéo','gear'],pack:['Gói bánh','buns'],mail:['Xếp thư và vở','page'],bell:['Gõ chuông','hammer'],
 class:['Viết bảng','page'],fire:['Nhóm lại bếp','kindling'],meal:['Khuấy nồi súp','spoon'],
 shelter:['Dựng mái che','hammer'],medic:['Chăm người bệnh','medkit'],water:['Kiểm tra bể','pail'],
 mark:['Buộc mốc dẫn đường','yarn'],mend:['Gia cố thanh gỗ','hammer'],timber:['Gom gỗ','kindling'],
 sort:['Soạn đồ tiếp ứng','box'],cache:['Xếp đồ vào hòm','box'],scan:['Quan sát sườn núi','binoculars'],
 signal:['Ra hiệu bằng đèn','lantern'],relay:['Chép lời nhắn','page'],
 repair:['Sửa thiết bị','hammer'],beacon:['Gia cố cột mốc','hammer']
}
const checks=[
 ['Đọc dấu đường','page'],['Quan sát lối vào','binoculars'],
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
 const pace=active||done?0:Math.sin(phase*2*PI/7)
 const stride=active||done?0:.39*sin(phase*2*PI/7*3)
 const [label,prop]=active?tasks[type]:done?['Cất dụng cụ',elapsed<5?'box':null]:
   checks[(Math.floor((age+side*3)/7)+i)%checks.length]
 return {i,type:active?type:'check',site:done?type:null,phase:'work',s:at+side,step:stride,
   x:.972+.166*pace,z:.326+.126*pace,yaw:active||done?-.207:-.204+.435*pace,
   label,prop,progress:e.progress}
}
export function localWorker(g,i,t){
 const w=campWork(g,i,t)
 return {...w,i,phase:w.work?'work':'walk',type:'shift',s:(t%24000)/1000}
}
export function activityAt(g,i,t=Date.now()){
 const e=incident(g,t),lead=witnessRole(g,i,t),role=fieldRole(e,i,t)
 if(lead)return lead.label
 return role?e.title+' · '+role.label:projectRole(g,i,t)?.label??campWork(g,i,t).label
}
export function drawResident(c,y,worker,pose){
 const {x:dx,z:dz,type}=worker,x=worker.member?dx:c.x+dx,z=worker.member?dz:c.z+dz
 drawScout({...worker,member:parties[worker.i][2],x,y:worker.y??y,z},pose)
 if(worker.duty==null&&type!=='shift')drawEvidence({...worker,x,y,z,type:worker.site??type},pose)
}
