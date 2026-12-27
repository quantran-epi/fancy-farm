// The shelf follows a curved southern edge, two straight flanks and the
// rock wall behind the house. List vertices clockwise, including both rear
// corners once. Combat, picking and the overview share these coordinates.
import {initWatch,duty,posts,sentries,handlers} from './watch.js'
import {securityLoad} from './power.js'
import {issueStock} from './armory.js'
import {log} from './life.js'
import {edge,floor,horde,winch,leading} from './valley.js'
const {sin,cos,min,max,PI,atan2,hypot,floor:integer}=Math
const clamp=k=>max(0,min(1,k))
function buildRim(){
 const points=[]
 const add=(x,z,y=0)=>points.push({x,z,y})
 for(let i=0;i<=23;i++){
   const [x,z]=edge(PI*(i/23-.5),1.61)
   // Keep the winch's cable clear above the path.
   if(i===12||i===13)add(winch[0]+(i===12?-.856:.856),7.99)
   else add(x,z)
 }
 const west=points[0].x,east=points.at(-1).x,rear=-11.2
 const flank=[-4.04,-6.32,-8.73]
 for(const z of flank)add(east,z)
 for(let i=0;i<=14;i++)add(east+(west-east)*i/14-(i>0&&i<14?.761*(7-i)/6:0),rear)
 for(const z of flank.reverse())add(west,z)
 return points.map((p,index)=>{
   const prev=points.at(index-1),next=points[(index+1)%points.length]
   const a=atan2(prev.z-next.z,next.x-prev.x)
   return {...p,index,a}
 })
}
export const perimeter=buildRim()
// Intersect adjacent parallel offsets. Corners stay joined even at 90 degrees.
export function inward(depth){
 return perimeter.map((p,i)=>{
   const prev=perimeter.at(i-1),next=perimeter[(i+1)%perimeter.length]
   const turn=atan2(p.z-next.z,next.x-p.x),last=atan2(prev.z-p.z,p.x-prev.x)
   const k=depth/(1+cos(last-turn))
   return {...p,x:p.x-k*(sin(last)+sin(turn)),z:p.z-k*(cos(last)+cos(turn))}
 })
}
export function segments(points){
 let start=0
 return points.map((p,i)=>{
   const q=points[(i+1)%points.length],dx=q.x-p.x,dz=q.z-p.z,length=hypot(dx,dz)
   const l={x:(q.x+p.x)/2,z:(q.z+p.z)/2,a:atan2(-dz,dx),length,start}
   start+=length
   return l
 })
}
export const links=segments(perimeter),track=inward(.824),wire=inward(1.678)
export const towers=[track[43],track[21],track[7],{...track[27],a:1.31}]
export const postFor=sector=>[0,2,1,0,3,1,2][sector]
// Retain the first three saved sector IDs. Attackers can climb on open
// faces only, away from tents, the occupied lift and the solid north wall.
export const sectors=[
 {name:'Vách Tây',first:5},
 {name:'Vách Nam',first:8},
 {name:'Vách Đông',first:17},
 {name:'Sườn Tây',first:43},
 {name:'Sườn Đông',first:24},
 {name:'Vách bên hồ',first:14},
 {name:'Vách cạnh tời',first:9}
]
export const lanes=sectors.map(({first})=>[0,1,2].map(i=>perimeter[(first+i)%perimeter.length]))
export function newGuard(t){
 return initWatch({armory:issueStock({}),guns:1,ammo:12,ready:0,down:{},repelled:0,zombies:0,
   next:t+18000,raid:null,seed:Math.floor(Math.random()*4294967296)},t)
}
export const fallTime=1350,feastTime=7300
const endAt=r=>r.hit??r.stop
export const raidEnd=r=>endAt(r)+fallTime+(r.hit==null?feastTime:0)
export function raidStatus(raid,t=Date.now()){
 if(!raid)return 'clear'
 if(raid.raiders.some(r=>r.hit==null&&t<r.stop))return 'climbing'
 return raid.raiders.some(r=>r.hit==null&&t>=r.stop+fallTime&&t<raidEnd(r))?'feeding':'falling'
}
export function climber(raid,r,t){
 if(t<r.start||t>=raidEnd(r))return null
 const lane=lanes[raid.sector][r.lane],{x,z,a}=lane
 const end=endAt(r),up=clamp((min(t,end)-r.start)/(r.stop-r.start))
 const fall=clamp((t-end)/fallTime),step=sin(up*66)
 const y=max(floor,floor+(-1.48-floor)*up+.044*step)*(1-fall*fall)+floor*fall*fall
 return {x:x+sin(a)*fall*.85,z:z+cos(a)*fall*.85,a,y,step,fall,ground:(t-end-fallTime)/1000,active:t<end}
}
export const stopLabel={tower:'Chòi gác',stakes:'Chông nhọn',dogs:'Đội tuần chó',wire:'Rào điện',breach:'Lọt vào sân',legacy:'Vách núi'}
export function threat(b,i,t){
 if(!b.raid||postFor(b.raid.sector)!==i)return
 return b.raid.raiders.find(r=>r.hit==null&&!r.result&&t>=r.start&&t<r.stop)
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
 const {raiders,sector}=b.raid,station=postFor(sector),post=sentries[station]
 let event
 for(const r of raiders){
   if(r.hit!=null||r.result||t<r.start)continue
   const light=securityLoad(g.power,t)
   const detect=r.start+(light.lamps[station]?5400:8900)
   const onDuty=duty(b,post,t).active
   if(t>=detect&&onDuty&&r.seen==null){r.seen=detect;event=posts[post]+' phát hiện kẻ leo vách'}
   if(onDuty&&b.armory.watch&&r.seen!=null&&t>=r.seen+1600&&r.seen+1600<r.stop){
     r.hit=r.seen+1600;r.result='tower';b.stops.tower++;b.armory.watch--
     event=posts[post]+' đã bắn hạ một tên'
   }else if(t>=r.stop){
     r.result=r.lane===0?'stakes':handlers.some(i=>duty(b,i,t).active)?'dogs':light.fence?'wire':'breach'
     b.stops[r.result]++
     event=r.result==='breach'?'Có kẻ lọt vào sân rồi bỏ chạy':stopLabel[r.result]+' đã chặn một tên'
   }
 }
 if(raiders.every(r=>t>=raidEnd(r))){
   const reason=raiders.map(r=>r.result?stopLabel[r.result]:'Minh')
   const summary=[...new Set(reason)].map(s=>s+' ×'+reason.filter(k=>k===s).length).join(' · ')
   log(g.life,sectors[sector].name+' · '+summary+'.')
   b.raid=null;b.next=t+3600000+integer(random()*3600001)
   return 'clear'
 }
 return event
}
export function shoot(g,kind,id,t=Date.now()){
 const b=g.guard
 if(!Number.isInteger(id)||id<0||!b.guns||b.ammo<1||t<b.ready)return false
 if(kind==='raider'){
   const r=b.raid?.raiders[id]
   if(!r||r.hit!=null||r.result||t<r.start||t>=r.stop)return false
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
