// The shelf follows a curved southern edge, two straight flanks and the
// rock wall behind the house. List mounts clockwise, including both rear
// corners once. Combat, picking and the overview share these coordinates.
import {issueStock} from './armory.js'
import {log} from './life.js'
import {edge,floor,horde,winch,leading} from './valley.js'
const {sin,cos,min,max,PI,atan2,hypot,floor:integer}=Math
const clamp=k=>max(0,min(1,k))
export const mechanisms=['Lưới thả','Tấm đẩy','Thanh chắn']
export const trapMeshes=['net','ram','stopBar']
function buildRim(){
 const points=[]
 const add=(x,z,y=0)=>points.push({x,z,y})
 for(let i=0;i<=23;i++){
   const [x,z]=edge(PI*(i/23-.5),1.61)
   // Bracket the moving crate. The connecting cables are behind its path.
   if(i===12||i===13)add(winch[0]+(i===12?-.856:.856),z-.41)
   else add(x,z)
 }
 const west=points[0].x,east=points.at(-1).x,rear=-8.58
 const flank=[-3.78,-5.38,-6.98]
 for(const z of flank)add(east,z)
 for(let i=0;i<=14;i++)add(east+(west-east)*i/14,rear,.99)
 for(const z of flank.reverse())add(west,z)
 return points.map((p,index)=>{
   const prev=points.at(index-1),next=points[(index+1)%points.length]
   const a=atan2(prev.z-next.z,next.x-prev.x)
   return {...p,index,a,id:index%3}
 })
}
export const perimeter=buildRim()
export const links=perimeter.map((p,i)=>{
 const q=perimeter[(i+1)%perimeter.length]
 const dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y
 return {x:(p.x+q.x)/2,z:(p.z+q.z)/2,y:(p.y+q.y)/2,
   a:atan2(-dz,dx),length:hypot(dx,dz,dy),roll:atan2(dy,hypot(dx,dz)),base:p.y>0&&q.y>0}
})
// Retain the first three saved sector IDs. Attackers can climb on open
// faces only, away from tents, the occupied lift and the solid north wall.
export const sectors=[
 {name:'Vách Tây',first:5},
 {name:'Vách Nam',first:8},
 {name:'Vách Đông',first:17},
 {name:'Sườn Tây',first:43},
 {name:'Sườn Đông',first:24},
 {name:'Vách bên hồ',first:14},
 {name:'Vách dưới ghế gỗ',first:9}
]
export const lanes=sectors.map(({first})=>[0,1,2].map(i=>perimeter[(first+i)%perimeter.length]))
export function newGuard(t){
 return {armory:issueStock({}),guns:1,ammo:12,ready:0,down:{},trapped:0,repelled:0,zombies:0,
   next:t+18000,raid:null,seed:Math.floor(Math.random()*4294967296)}
}
export const fallTime=1350,feastTime=7300
const limit=-2.08
export const raidEnd=r=>(r.hit??r.stop)+fallTime+(r.hit==null?feastTime:0)
export function raidStatus(raid,t=Date.now()){
 if(!raid)return 'clear'
 if(raid.raiders.some(r=>r.hit==null&&t<r.stop))return 'climbing'
 return raid.raiders.some(r=>r.hit==null&&t>=r.stop+fallTime&&t<raidEnd(r))?'feeding':'falling'
}
export function climber(raid,r,t){
 if(t<r.start)return null
 const lane=lanes[raid.sector][r.lane],{x,z,a}=lane
 // The climb itself ends below the lip. Even a suspended tab, missed
 // animation or a very large time step cannot put a runner on the farm.
 const end=min(r.hit??Infinity,r.stop)
 const up=clamp((min(t,end)-r.start)/(r.stop-r.start))
 const fall=clamp((t-end)/fallTime)
 if(t>=raidEnd(r))return null
 const step=sin(up*66)
 const y=max(floor,min(limit,floor+(limit-floor)*up+.044*step))*(1-fall*fall)+floor*fall*fall
 const out=fall*.85
 return {x:x+sin(a)*out,z:z+cos(a)*out,a,y,step,fall,ground:(t-end-fallTime)/1000,active:t<end,trap:r.hit==null&&t>=r.stop}
}
export function tickGuard(g,t=Date.now(),random=Math.random){
 const b=g.guard
 if(!b.raid){
   if(t<b.next)return
   const sector=integer(random()*sectors.length),skip=random()<.45?integer(random()*3):-1
   const raiders=[]
   for(let lane=0;lane<3;lane++){
     if(lane===skip)continue
     const start=t+raiders.length*1850
     raiders.push({lane,start,stop:start+18000+integer(random()*9500)})
   }
   b.raid={sector,raiders}
   return 'incoming'
 }
 const {raiders,sector}=b.raid
 let event
 for(const r of raiders){
   if(r.hit==null&&!r.trapped&&t>=r.stop){
     r.trapped=true;b.trapped++;event=mechanisms[lanes[sector][r.lane].id]
   }
 }
 if(raiders.every(r=>t>=raidEnd(r))){
   const n=raiders.filter(r=>r.trapped).length
   const summary=[]
   if(n)summary.push('Bẫy chặn '+n+' tên. Zombie đã ăn thịt '+(n===1?'hắn':'chúng')+' dưới chân vách.')
   if(raiders.length>n)summary.push('Minh đã đẩy lui '+(raiders.length-n)+' tên.')
   log(g.life,sectors[sector].name+' an toàn. '+summary.join(' ')+' Không ai lên được đỉnh.')
   b.raid=null;b.next=t+90000+integer(random()*90001)
   return 'clear'
 }
 return event
}
export function shoot(g,kind,id,t=Date.now()){
 const b=g.guard
 if(!Number.isInteger(id)||id<0||!b.guns||b.ammo<1||t<b.ready)return false
 if(kind==='raider'){
   const r=b.raid?.raiders[id]
   if(!r||r.hit!=null||r.trapped||t<r.start||t>=r.stop)return false
   r.hit=t;b.repelled++
 }else if(kind==='zombie'){
   if(!horde[id]||b.down[id]>t)return false
   b.down[id]=t+300000;b.zombies++
 }else return false
 b.ammo--;b.ready=t+(b.guns>1?280:560)
 return true
}

// The escort scope only accepts walkers still chasing the courier in
// this shot. All three views share the existing ammo and cooldown ledger.
export function escortTarget(drop,id){
 if(!['approach','return'].includes(drop?.phase))return false
 const i=drop.phase==='return'?drop.winner:leading(drop)
 return i>=0&&drop.pursuit?.actors[id]?.target===i
}
export function coverShot(g,id,t=Date.now()){
 if(!escortTarget(g.drop,id)||!shoot(g,'zombie',id,t))return false
 const d=g.drop,r=d.runners[d.pursuit.actors[id].target]
 r.pressure=max(0,r.pressure-1)
 delete d.pursuit.actors[id]
 return true
}

// Workers take a different shift every 24 seconds. Shuffle by garden, camp
// and block to keep the same scene on reload, also while the app is closed.
// The first worker stays at the local workbench. The runner uses the
// open aisle to its right, clear of the workbench, story prop and dispatch.
const stops=[[.59,.081],[1.377,.373],[.41,1.39],[1.068,1.676],[.958,.953]]
const shared=[
 ['Đưa phần ăn cho người gác','buns',0,2],
 ['Kiểm tra chốt cổng','hammer',1,3],
 ['Chuẩn bị thùng trao đổi','box',0,3],
 ['Đổi ca trực đèn','lantern',2,1]
]
const shifts=[
 [
  ['Gõ chuông gọi học trò','hammer',2,1],['Bưng bánh mới ra lò','buns',0,3],
  ['Thu bát sau bữa cơm','plate',3,0],['Chuyển sách cho lớp ghép','novel',2,1],
  ['Chép lại bảng điểm danh','page',0,1],['Chẻ củi cho bếp sáng','kindling',3,0],
  ['Gói cơm cho đội tìm người','box',4,2],['Mang cháo xuống điểm hẹn','pail',0,2]
 ],[
  ['Lấy mẫu nước đầu nguồn','pail',1,0],['Đổi dải vải dẫn đường','yarn',0,3],
  ['Ghi mực nước trong bể','page',1,4],['Kiểm tra chân thang gác','hammer',2,0],
  ['Dò khói phía rừng thông','binoculars',3,1],['Chuyển cọc đánh dấu lối','logs',0,2],
  ['Thử đèn báo sương','lantern',1,3],['Mang bản đồ cho đội rừng','page',0,2]
 ],[
  ['Lắp bánh răng vào tời','gear',0,1],['Thử máy phát dự phòng','hammer',1,4],
  ['Tháo phụ tùng xe tải','gear',3,0],['Đo lại nhịp cầu Hồ Tây','page',2,1],
  ['Chuyển thùng ốc vít','box',3,1],['Tìm chỗ rò dầu dưới gầm xe','lantern',1,0],
  ['Chọn ván thay mặt cầu','logs',0,2],['Tráng xô đựng dầu máy','pail',2,4]
 ],[
  ['Khử trùng cáng trước ca','pail',0,1],['Chia thuốc theo giường','medkit',1,0],
  ['Cập nhật sổ trực trạm','novel',0,4],['Chuyển gạc cho đội cứu hộ','box',0,2],
  ['Đun nước rửa dụng cụ','pail',1,4],['Mang súp cho người bệnh','plate',2,1],
  ['Soạn túi sơ cứu dã ngoại','medkit',3,0],['Bàn giao phiếu chuyển trạm','page',0,3]
 ],[
  ['Ghi tên người mất liên lạc','page',3,0],['Chỉnh hướng thu sóng','gear',0,1],
  ['Kiểm tra đèn trên cột sóng','binoculars',2,1],['Ghi giờ phát lại bản tin','novel',1,0],
  ['Căng lại dây néo ăng-ten','hammer',4,3],['Đưa thư qua sông Mây','box',0,2],
  ['Đọc mã đèn từ đồi phía bắc','lantern',1,3],['Chuyển sổ tần số cho ca đêm','novel',0,3]
 ]
].map(list=>list.concat(shared))
export function campWork(g,i,t=Date.now()){
 const tasks=shifts[i]
 const shift=t/24000+i*.197,slot=integer(shift),u=shift-slot
 let seed=(g.guard.seed+Math.imul(i+1,2654435761)+Math.imul(integer(slot/tasks.length),2246822519))>>>0
 const order=tasks.slice()
 for(let j=order.length-1;j>0;j--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const k=integer(seed/4294967296*(j+1))
   ;[order[k],order[j]]=[order[j],order[k]]
 }
 const [label,prop,from,to]=order[slot%tasks.length]
 // Leave and return to the common meeting point between jobs.
 const path=[stops[4],stops[from],stops[to],stops[from],stops[to],stops[4]]
 const j=integer(u*5),[a,b]=path[j],[c,d]=path[j+1],p=clamp((u*5-j)*1.32)
 const work=p===1&&j<4
 return {label,prop,x:a+(c-a)*p,z:b+(d-b)*p,yaw:Math.atan2(c-a,d-b),
   step:work?0:sin(p*17)*.71,bob:work?.076*sin(t*.013):.021*sin(p*34),work}
}
