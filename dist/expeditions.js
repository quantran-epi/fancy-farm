// Patrols share the couriers' surveyed paths. There is no hidden combat or
// debit to the pantry while the player is tending the farm or offline.
import {camps,routes,trailPoint,groundY} from './valley.js'
import {skyAt,minuteOf} from './climate.js'

export const campProps=['schoolBell','trailPost','generator','stretcher','aerial']
// title, task at the far end, report, prop on departure, return prop, action
export const missions=[
 [
  ['Bữa cơm vắng chủ','Đặt cơm ở khúc cua','Bát sạch trơn. Dưới đá có một mẩu phấn.','buns','plate','cache'],
  ['Điểm danh sau sương','Dò theo tiếng huýt sáo','Một người gùi sách đã tìm thấy đường về.','lantern','novel','guide'],
  ['Chuyến học đêm','Rọi từng dấu phấn trên đá','Có thêm một dấu gạch bên cạnh tên thầy.','lantern','page','signal'],
  ['Bếp lửa lưu động','Nấu cháo cho toán trực','Cả toán đã ăn. Họ kể đêm qua nghe chuông trường.','pail','pail','fire']
 ],[
  ['Dấu chân ngược','Đo vết giày dưới tán cây','Có người đi giật lùi để che đường vào trại.','binoculars','page','track'],
  ['Dải vải bị tráo','Buộc lại mốc đường rừng','Nút thắt cũ là của một người thuận tay trái.','yarn','logs','mark'],
  ['Tuần nguồn nước','Soi lòng khe lọc','Vớt được một chiếc còi mắc trong rễ cây.','pail','pail','water'],
  ['Đưa người lạc ra rừng','Gọi tên qua khe đá','Người hái thuốc kể đã trông thấy đèn xe.','lantern','kindling','guide']
 ],[
  ['Ca trực gầm cầu','Gõ kiểm tra ván rỗng','Có một mảnh vé kẹt trong thanh giằng.','hammer','page','repair'],
  ['Đèn hiệu đèo cũ','Thử nối lại đường đèn','Đèn phía đối diện chớp đáp chậm một nhịp.','gear','lantern','signal'],
  ['Kéo máy về xưởng','Kiểm tra cuộn dây đồng','Máy vẫn ấm dù bình xăng đã cạn.','hammer','gear','salvage'],
  ['Tiếp dầu cho chốt gác','Châm đèn bên bờ tây','Trên vỏ đèn có khắc một giờ khởi hành.','pail','box','fire']
 ],[
  ['Cáng cứu thương','Cố định cáng, chuẩn bị vượt dốc','Đã đưa người bị thương về trạm.','medkit','stretcher','rescue'],
  ['Áo ấm qua suối','Đưa áo cho người chờ ở bờ đá','Trong túi áo có sơ đồ đường vòng.','produce152','page','guide'],
  ['Tìm hòm thất lạc','Soi ký hiệu trên hòm','Đã tìm thấy túi thuốc của trạm xá.','lantern','medkit','cache'],
  ['Lấy nước cho trạm','Đánh dấu mực nước dâng','Đêm nay trạm sẽ đổi đường chuyển cáng.','pail','pail','water']
 ],[
  ['Đo vùng mất sóng','Xoay ăng-ten tìm hướng sóng','Tiếng gọi bắt nguồn từ dưới chân đồi.','binoculars','page','signal'],
  ['Người đưa thư cuối','Đổi thư trong hốc cây','Phong bì mới không có tên người gửi.','page','novel','cache'],
  ['Nối dây qua cầu','Tìm đoạn dây bị đứt','Tổng đài vừa nhận ba tiếng gõ.','yarn','hammer','repair'],
  ['Tổ đón đoàn xe','Kiểm tra ánh đèn ngoài bãi','Người trực đèo đã về cùng cuộn băng.','lantern','box','guide']
 ]
]
const {min,max,sin,cos,PI}=Math
const reach=[6.93,8.36,13.8,13.7,11.55]
export function expedition(g,i,t=Date.now()){
 const period=42000,offset=(g.guard.seed>>>0)%period
 const local=t+offset+i*8143,index=Math.floor(local/period),s=local%period/1000
 // Shuffle the other three jobs each round. Keeping the first job fixed
 // prevents adjacent repeats across rounds, even after time offline.
 const first=(g.guard.seed>>>(i*3))&3
 let key=Math.imul((index>>>2)^g.guard.seed^i,0x45d9f3b)
 key=Math.imul(key^(key>>>16),0x45d9f3b)
 const pos=index%4,offsetInRound=pos===0?0:1+((key>>>1)+pos*(1+(key&1)))%3
 const n=(first+offsetInRound)%4
 const [title,task,report,out,back,type]=missions[i][n]
 const distance=min(reach[i],routes[i].at(-1).length-2)
 const time=distance/1.42,start=13-time,end=23+time
 const phase=s<start?'prepare':s<13?'out':s<23?'work':s<end?'back':'home'
 const d=distance*max(0,min(1,(s-start)/time,(end-s)/time))
 const p=trailPoint(i,d,phase==='back'||phase==='home')
 const walking=phase==='out'||phase==='back'
 const label=phase==='work'?task:phase==='home'?report:phase==='back'?'Đang trở về':phase==='out'?'Đang đi theo đường mòn':'Chuẩn bị rời trại'
 return {...p,i,title,type,phase,d,s,label,report,walking,prop:s<20?out:back,step:walking?sin(d*5.7)*.92:0}
}
export function patrolLight(t){
 const m=minuteOf(t)%1440
 return m<330||m>=1080||skyAt(t)===2||skyAt(t)===3
}

export function drawExpedition(p,pose,person,dim){
 const {x,y,z,yaw,step,s,type,prop,phase}=p
 const work=phase==='work',back=phase==='back',swing=sin(6.3*s)
 const dx=sin(yaw),dz=cos(yaw),coat=camps[p.i].coat
 const point=(f,r=0)=>[x+f*dx+r*dz,z+f*dz-r*dx]
 const carry=type==='rescue'&&(back&&p.d>.42||work)
 const bent=work&&['repair','track','cache','water','mark'].includes(type)
 const walk=(f,r,skin,stride)=>{
   const [px,pz]=point(f,r),py=groundY(px,pz)
   pose('o4c5367',px,pz,0,.29,py+.014,0,.016)
   person(px,pz,py-(bent?.145:0),yaw,.786,stride,'scout'+skin,'boot')
 }
 walk(0,0,coat,step)
 if(carry){
   walk(.976,0,(coat+1)%4,step)
   const [u,v]=point(.488)
   pose('stretcher',u,v,yaw,.711,y+.156+.02*step)
   pose('sleepy',u,v,yaw,.498,y+.476)
 }else{
   const raise=prop==='binoculars'?.944:prop==='lantern'?.603:prop==='page'?.674:.413
   const lift=work&&type==='repair'?.21*swing:work&&type==='signal'?.22*sin(s*3):.02*step
   pose(prop,...point(.382),yaw,prop==='page'||prop==='buns'?.48:.68,y+raise+lift-(bent?.217:0),work?swing*.19:0)
 }
 if((work||back&&p.d>.42)&&type==='guide')walk(-.8,0,(coat+1)%4,step*.87)
 if(dim&&prop!=='lantern')pose('lantern',...point(.15,-.331),yaw,.552,y+.428)
 if(!work)return
 const [a,b]=point(.838),floor=groundY(a,b)
 if(type==='signal'||type==='mark'){
   pose('trailPost',a,b,yaw,.618,floor)
   if(type==='signal'&&s%2<.91)pose('offd939',a,b,0,.177,floor+1.317)
 }else if(type==='fire'){
   pose('cookfire',a,b,0,.71,floor)
   pose('fire',a,b,0,.54,floor+.132,.16*swing,.614+.091*swing)
 }else if(type==='water'){
   pose('waterButt',a,b,0,.606,floor)
   pose('o49c8cf',a,b,0,.235,floor+.519+.023*swing,0,.038)
 }else if(type==='salvage'||type==='repair'){
   pose('generator',a,b,yaw,.711,floor)
   if(swing>.33)for(let k=0;k<4;k++)pose('offd939',a+.166*cos(k+s),b+.134*sin(k+s),0,.034,floor+.605+.142*sin(k*2+s))
 }else if(type==='cache')pose('crate',a,b,yaw,.69,floor)
 else if(type==='track')for(let k=0;k<5;k++)pose('o573d39',...point(.5+k*.179,.122*cos(k*PI)),yaw,.075,floor+.018,0,.019)
}
