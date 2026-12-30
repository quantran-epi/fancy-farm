import {parties} from './camp-people.js'
import {situation} from './outsiders.js'
import {drawScout,workSite} from './scouts.js'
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
  ['Bếp lửa lưu động','Nấu cháo cho toán trực','Cả toán đã ăn. Họ kể đêm qua nghe chuông trường.','pail','pail','fire'],
  ['Vườn nhỏ bên dốc','Tưới luống rau của lớp','Mấy mầm cải đã nhú cạnh tấm bảng gỗ.','wateringCan','pail','seed'],
  ['Lớp học ngoài trời','Viết lại phép tính lên bảng','Học trò nộp cả bài làm của bạn còn nằm ở trạm xá.','novel','page','class'],
  ['Góc trú chân','Căng mái bạt cho khách bộ hành','Dưới bạt đã có chỗ cho hai chiếc ba lô.','hammer','yarn','shelter'],
  ['Nồi súp bí đỏ','Khuấy súp cho tổ tìm kiếm','Người cuối ca kịp ăn bát súp còn nóng.','pail','plate','meal']
 ],[
  ['Dấu chân ngược','Xem dấu giày dưới tán cây','Có người đi giật lùi để che đường vào trại.','binoculars','page','track'],
  ['Dải vải bị tráo','Buộc lại mốc đường rừng','Nút thắt cũ là của một người thuận tay trái.','yarn','logs','mark'],
  ['Tuần nguồn nước','Soi lòng khe lọc','Vớt được một chiếc còi mắc trong rễ cây.','pail','pail','water'],
  ['Đưa người lạc ra rừng','Gọi tên qua khe đá','Người hái thuốc kể đã trông thấy đèn xe.','lantern','kindling','guide'],
  ['Dấu thú dưới thông','Soi dấu móng guốc qua ống nhòm','Đàn hươu đã qua đèo. Đường mòn yên tĩnh rồi.','binoculars','page','scan'],
  ['Bó lá gửi trạm xá','Hái lá bên gốc thông','Bác sĩ Hà đã chỉ đội cách bó riêng từng loại.','box','box','herb'],
  ['Cành gãy chắn lối','Gom củi bên đường','Đã mở được đường cho người mang cáng.','kindling','logs','timber'],
  ['Chốt đón mưa','Dựng lều ở ngã ba','Tổ dẫn đường đã có chỗ cất bản đồ khô.','hammer','page','shelter']
 ],[
  ['Ca trực gầm cầu','Sửa máy phát dưới gầm cầu','Có một mảnh vé kẹt trong thanh giằng.','hammer','page','repair'],
  ['Đèn hiệu đèo cũ','Thử nối lại đường đèn','Đèn phía đối diện chớp đáp chậm một nhịp.','gear','lantern','signal'],
  ['Kéo máy về xưởng','Kiểm tra cuộn dây đồng','Máy vẫn ấm dù bình xăng đã cạn.','hammer','gear','salvage'],
  ['Tiếp dầu cho chốt gác','Nhóm lửa bên bờ tây','Trên vỏ đèn có khắc một giờ khởi hành.','pail','box','fire'],
  ['Một nhịp cầu tạm','Đóng lại chốt trên ván cầu','Người gùi hàng vừa đi qua mà ván không còn rung.','hammer','kindling','mend'],
  ['Hòm đạn trên xe','Cạy nắp thùng đạn','Trong thùng còn một băng đạn.','hammer','box','latch'],
  ['Kho phụ tùng dã chiến','Xếp hộp ốc vào hòm dụng cụ','Tìm đủ chốt cho cả hai bánh xe kéo.','box','gear','sort'],
  ['Trạm nghỉ cho tài xế','Căng bạt che chỗ vá lốp','Bác tài đã treo một chiếc đèn trước lều.','hammer','lantern','shelter']
 ],[
  ['Cáng tiếp tế','Gom túi cứu thương lên cáng','Đã đưa thuốc về trạm.','medkit','stretcher','rescue'],
  ['Áo ấm qua suối','Đưa áo cho người chờ ở bờ đá','Trong túi áo có sơ đồ đường vòng.','produce152','page','guide'],
  ['Tìm hòm thất lạc','Soi ký hiệu trên hòm','Đã tìm thấy túi thuốc của trạm xá.','lantern','medkit','cache'],
  ['Lấy nước cho trạm','Đánh dấu mực nước dâng','Đêm nay trạm sẽ đổi đường chuyển cáng.','pail','pail','water'],
  ['Ca khám ven hồ','Thay băng cho người gác bến','Người gác đã tự đi được vài bước.','medkit','medkit','medic'],
  ['Vườn thuốc trên đá','Thu lá, gói vào khăn sạch','Đã đem về đủ lá cho buổi trực hôm sau.','medkit','box','herb'],
  ['Cháo ca khuya','Múc cháo cho gia đình bệnh nhân','Họ gửi lại chiếc thìa khắc một bông hoa.','pail','plate','meal'],
  ['Tủ thuốc lưu động','Phân túi cứu thương theo tuyến','Mỗi tổ đã nhận đúng túi ghi tên mình.','medkit','page','kit']
 ],[
  ['Tìm dấu chân','Soi đường về bằng đèn','Đã tìm được đường về.','binoculars','page','signal'],
  ['Người đưa thư cuối','Đổi thư trong hốc cây','Phong bì mới không có tên người gửi.','page','novel','cache'],
  ['Nối dây qua cầu','Sửa máy bên cầu','Tổng đài vừa nhận ba tiếng gõ.','yarn','hammer','repair'],
  ['Tổ đón đoàn xe','Kiểm tra ánh đèn ngoài bãi','Người trực đèo đã về cùng cuộn băng.','lantern','box','guide'],
  ['Sổ người lạc','Kiểm tra danh sách','Sổ còn một trang khô.','novel','page','class'],
  ['Cột mốc bỏ hoang','Dựng cột mốc ở khe núi','Đã đánh dấu được một lối đi mới.','hammer','gear','beacon'],
  ['Ký hiệu ở ngã ba','Ghi ám hiệu lên bảng cho đoàn sau','Tổ chuyển thư đã chép lại từng ký hiệu.','page','novel','class'],
  ['Hộp thư trên đèo','Phân thư theo màu dấu sáp','Phong thư cuối cùng đã có địa chỉ.','box','novel','mail']
 ]
]
const {min,max,sin,cos}=Math
const tools={signal:'lantern',track:null,fire:'kindling',mark:'yarn',water:'pail',medic:'medkit',mail:'page',meal:'spoon',herb:'box',timber:'kindling',repair:'hammer',salvage:'hammer',class:'page',relay:'trailRadio',beacon:'hammer',guide:null}
const reach=[6.93,8.36,13.8,13.7,11.55]
export function expedition(g,i,t=Date.now(),outside=g.outside){
 const period=42000,offset=(g.guard.seed>>>0)%period
 const r=outside?.runners[i]
 const local=(r?.started??t)+offset+i*8143,index=Math.floor(local/period),s=local%period/1000
 // Seven is prime. For a nonzero stride the other seven jobs each
 // appear once before we revisit the anchor, with no repeats at a seam.
 const first=(g.guard.seed>>>(i*3))&7
 let key=Math.imul((index>>>3)^g.guard.seed^i,0x45d9f3b)
 key=Math.imul(key^(key>>>16),0x45d9f3b)>>>0
 const pos=index%8
 const n=(first+(pos===0?0:1+(key+pos*(1+key%6))%7))%8
 const [title,task,report,out,back,type]=missions[i][n]
 if(r){
   const {phase,d,failed}=r,backward=phase==='back',walking=phase==='out'||backward
   const p=trailPoint(i,d,backward),shooting=t<r.flash
   const work=phase==='work',elapsed=max(0,(t-r.since)/1000)
   const prop=shooting?'rifle':failed?null:work&&Object.hasOwn(tools,type)?tools[type]:backward?'box':phase==='home'?null:out
   const label=situation(g,i,t)
   return {...p,i,activity:task,title:phase==='home'?'Trong nơi trú ẩn':failed?'Rút lui':title,type:failed?'flee':type,
     phase,d,s:work?13+elapsed*1.25:elapsed,walking,prop,report:r.report,shooting,kick:shooting?max(0,(r.flash-t)/460):0,
     ready:i===2&&!work&&!failed&&(!backward||shooting),
     yaw:shooting?r.aim:p.yaw,step:walking?sin(d*5.7)*.92:0,label:work?task+' · '+label:label}
 }
 const distance=min(reach[i],routes[i].at(-1).length-2)
 const time=distance/1.42,start=13-time,end=23+time
 const phase=s<start?'prepare':s<13?'out':s<23?'work':s<end?'back':'home'
 const d=distance*max(0,min(1,(s-start)/time,(end-s)/time))
 const p=trailPoint(i,d)
 // Turn at the work site, then turn back inside the gate before the next trip.
 const turn=max(0,min(1,(s-22.18)/.82,(42-s)/1.14))
 p.yaw+=Math.PI*turn*turn*(3-2*turn)
 const walking=phase==='out'||phase==='back'
 const prop=type==='rescue'&&s>=23&&d<=.42?'medkit':phase==='work'&&Object.hasOwn(tools,type)?tools[type]:s<23?out:back
 const label=phase==='work'?task:phase==='home'?report:phase==='back'?'Đang trở về':phase==='out'?'Đang đi theo đường mòn':'Chuẩn bị rời trại'
 return {...p,i,title,type,phase,d,s,label,activity:task,report,walking,prop,step:walking?sin(d*5.7)*.92:0}
}
export function patrolLight(t){
 const m=minuteOf(t)%1440
 return m<330||m>=1080||skyAt(t)>=2
}

export function drawExpedition(p,pose,person,dim){
 const {x,y,z,yaw,step,s,type,prop,phase}=p
 const work=phase==='work'&&p.duty==null,returning=phase==='back'&&p.d>.42
 const dx=sin(yaw),dz=cos(yaw)
 const point=(f,r=0)=>[x+f*dx+r*dz,z+f*dz-r*dx]
 const carry=type==='rescue'&&(returning||work)
 const scout=(f,front)=>{
   const [px,pz]=point(f),py=groundY(px,pz)
   pose('o4c5367',px,pz,0,.29,py+.014,0,.016)
   drawScout({...p,member:parties[p.i][front?3:0],x:px,y:py,z:pz,front,carry},pose)
   return py
 }
 scout(0,false)
 if(carry){
   const h=(y+scout(1.268,true))/2+.024*Math.abs(step)+.018*sin(s*4.1)
   const [u,v]=point(.634)
   pose('stretcher',u,v,yaw,.711,h+.156)
   pose('medkit',u,v,yaw,.61,h+.373)
 }
 if(work&&type==='guide')pose('lantern',...point(.897,.17),yaw,.584,y+.03)
 if(dim&&prop!=='lantern')pose('lantern',...point(-.126,-.324),yaw,.517,y+.435+.03*step)
 if(work){
   // Equipment stays on the ground while the worker turns to head home.
   const a=trailPoint(p.i,p.d).yaw
   const site=(f,r)=>[x+f*sin(a)+r*cos(a),z+f*cos(a)-r*sin(a)]
   workSite(type,s,site,groundY,a,pose,(s-13)/10)
 }
}
