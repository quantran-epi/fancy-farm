import {offDuty} from './crew.js'
import {orders,fieldOffer,supplies,missionState,tripTime} from './errands.js'
import {available} from './farm.js'
import {clockText,minuteOf} from './climate.js'

export function fieldPanels({note,row,link,wide,btn,reqText}){
 function missionCard(g,t){
   const j=g.guard.errand,p=missionState(j,t)
   const detail=p.returning?'Đang mang về':j.cargo?'Sẽ đổi lấy':'Dự kiến tìm được'
   return '<section class="proposal"><strong>'+j.title+'</strong>'+
     '<p>'+p.state+' · Về sau '+tripTime(p.eta)+'</p>'+
     '<progress aria-label="Hành trình của Kiên" max="'+(j.end-j.start)+'" value="'+Math.max(0,t-j.start)+'"></progress>'+
     (j.cargo&&!p.returning?'<small>Đang mang · '+reqText(j.cargo)+'</small>':'')+
     '<small>'+detail+' · '+supplies(j.reward)+'</small></section>'+
     wide('Gọi Kiên qua bộ đàm','contact-6')+wide('Theo dõi Kiên','post-6',true)
 }
 function invitation(g,o){
   const active=g.guard.errand?.key===o.key&&g.guard.errand.day===o.day
   if(active)return link('📻',o.title,'errands','Kiên đang đi')
   if(o.done)return note('✓ '+o.title+' · Đã đổi hôm nay')
   return '<section class="proposal"><strong>'+o.title+' · '+o.place+'</strong>'+
     '<p>'+o.reason+'</p><small>Gửi · '+reqText(o.cargo)+'</small><small>Nhận · '+supplies(o.reward)+'</small>'+
     (g.guard.errand?link('🎒','Kiên đang bận','errands','Xem chuyến đi'):wide('Xem chuyến đi','task-'+o.key))+'</section>'
 }
 function meet(g,i,t){
   const offer=fieldOffer(g,i,t)
   return offer?invitation(g,offer):''
 }
 function desk(g,t){
   const b=g.guard,last=b.lastTrip
   if(b.errand)return missionCard(g,t)
   const pause=offDuty(g,6,t)
   if(pause)return note('Kiên · '+pause.label)+wide('Nhà chung','crew')
   const list=orders(g,t)
   return (last&&t-last.at<30000?note('Kiên đã về · '+supplies(last.reward)):'')+
     (t>=b.staff[0].fed?link('🍽️','Kiên đang chờ bữa','crew','Kiên sẽ đi được sau khi ăn'):link('🛡️','Theo dõi Kiên','post-6','Trong sân'))+list.filter(o=>!o.cargo).map(o=>link(o.key==='medicine'?'🩹':'🧰',o.title,'task-'+o.key,o.place)).join('')+
     '<h2>Kiên đề xuất đổi hàng</h2>'+list.filter(o=>o.cargo).map(o=>invitation(g,o)).join('')+
     (last&&t-last.at>=30000?note('Chuyến gần nhất · '+last.place+' · '+clockText(minuteOf(last.at))+'<br>'+supplies(last.reward)):'')+
     link('🧰','Tủ vật tư','supplies','Đội hậu cần')
 }
 function check(g,j,t){
   const pause=offDuty(g,6,t)
   if(pause)return note('Kiên · '+pause.label)+wide('Nhà chung','crew')
   const ready=!j.cargo||available(g,j.cargo)
   return (t>=g.guard.staff[0].fed?note('Kiên đang đói. Khi xác nhận, Kiên sẽ ưu tiên lệnh của lão đại.'):'')+note(j.place+' · Khoảng '+tripTime(Math.ceil((j.end-j.start)/1000)))+
     (j.cargo?row('📦','Hàng gửi · Có / cần',reqText(j.cargo,true)): '')+
     row('🎒','Khi Kiên về',supplies(j.reward))+
     '<p>Kiên sẽ hạ thuyền riêng bằng ròng rọc, chèo qua sông rồi đi bộ. Khi về, Kiên kéo thuyền lên vách. Minh có thể gọi bộ đàm suốt chuyến đi.'+(j.cargo?' Trừ hàng khi xác nhận.':'')+'</p>'+
     btn(ready?'Xác nhận cử Kiên đi':'Chưa đủ hàng','sendKien','wide',!ready)
 }
 function cabinet(g){
   const s=g.guard.materials??{}
   const stock=supplies({metal:s.metal,cloth:s.cloth,broken:s.broken})
   return note('Hậu cần · '+(stock||'Kiên có thể tìm thêm vật liệu dưới núi.')+'<small role="status" id="materialUpdate"></small>')+
     row('🩹','Túi thuốc · '+(s.medicine||0),'Hồi 25 sức lực · Hiện có '+Math.round(g.life.rest)+'/100',btn('Dùng','stock-medicine','',!s.medicine||g.life.rest>=100))+
     row('🧰','Bộ dụng cụ · '+(s.kit||0),'Cần 2 sắt vụn và 1 vải',btn('Duyệt chế tạo','stock-kit','',!(s.metal>=2&&s.cloth>=1)))+
     row('🔧','Sửa súng hỏng','Cần 1 súng hỏng và 1 bộ dụng cụ',btn('Duyệt sửa','stock-repair','',!s.broken||!s.kit))+
     link('🎒',g.guard.errand?'Chuyến đi của Kiên':'Giao việc cho Kiên','errands')
 }
 return {desk,meet,check,cabinet}
}
