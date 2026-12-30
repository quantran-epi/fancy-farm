// Stable camp IDs preserve the route grid, journal and trade history.
// Only an actual guest at the foot of the cliff can present these quotes.
import {chooseFish} from './lake.js'
import {localDay} from './climate.js'
import {log} from './life.js'
export const channels=[
 {
  name:'Bếp Lửa',group:'Gia đình cô Mận',speaker:'Cô Mận',role:'Mẹ của hai con',icon:'🍲',
  story:'Bà Tư trông hai cháu bên bếp trường. Chú Phúc đi kiếm thức ăn, cô Mận nhận phần chèo thuyền. Hễ thấy zombie tới gần là bỏ gùi chạy.',
  updates:['Cả nhà đã chèn lại cửa bếp bằng bàn học.','Hai đứa trẻ phụ bố gói cơm cho mẹ mang đi.'],
  trade:[[{0:3},{ammo:8,guns:0},'Cô đổi hộp đạn trong xe tiếp tế lấy cà rốt nấu súp.'],[{1:4},{ammo:5,guns:1},'Cô còn khẩu súng của bác bảo vệ. Đổi cho cô ít lúa mì làm bánh nhé.']],
  aid:[[{1:2},'Mấy đứa nhỏ chưa có gì ăn sáng. Minh chia cho cô ít lúa mì được không?','Sáng mai mỗi đứa có một chiếc bánh còn nóng.'],[{2:2},'Nồi canh tối nay chỉ còn nước dùng. Cho cô xin hai bắp cải nhé.','Bọn trẻ vừa húp cạn nồi canh.']]
 },
 {
  name:'Thông Xanh',group:'Nhóm bạn leo núi',speaker:'Anh Lâm',role:'Người dẫn đường',icon:'🌲',
  story:'Bốn người bạn lạc đoàn trên đèo. Họ trú ở chòi kiểm lâm, thay nhau canh suối và chạy tiếp sức về trại khi bị phát hiện.',
  updates:['Cả nhóm đã gom đủ bạt che mưa.','Lâm tìm lại được chiếc ba lô của bạn dưới khe.'],
  trade:[[{8:3},{ammo:9,guns:0},'Nhóm đi rừng cần táo mang theo. Anh có đạn khô để đổi.'],[{7:2,8:2},{ammo:6,guns:1},'Bọn anh dư một súng gác rừng. Đổi lấy sữa và táo cho chuyến đi xa.']],
  aid:[[{7:1},'Bạn dẫn đường vừa về sau một đêm mắc mưa. Còn chút sữa nào không Minh?','Cậu ấy đã uống hết sữa nóng và ngủ rồi.'],[{10:1},'Đội tìm người cần lương khô. Nhờ Minh gửi một ổ bánh mì.','Đội đã ăn bánh trước khi vào rừng.']]
 },
 {
  name:'Dốc Đỏ',group:'Băng xã hội đen',speaker:'Chị Vy',role:'Thủ lĩnh Dốc Đỏ',icon:'🔧',
  story:'Vy và sáu đàn em chiếm xưởng ven đèo, dùng xe tải chặn cổng. Họ bắn mở đường bằng số đạn nhặt được. Cạn đạn thì cả băng phải tháo chạy.',
  updates:['Đàn em của Vy đã đẩy được xe chắn cửa.','Vy đổi ca gác để bảo vệ kho phụ tùng.'],
  trade:[[{1:4},{guns:1,ammo:6},'Tụi chị tìm thấy một thùng súng trong xe hộ tống. Cần lúa mì cho ca trực.'],[{6:3},{guns:0,ammo:10},'Chị có hộp đạn dự phòng. Đổi ba quả trứng cho tổ sửa cầu nhé.']],
  aid:[[{0:2},'Bọn chị phải trực xuyên đêm. Minh gửi ít cà rốt cho tụi chị nấu cháo nhé?','Người gác cổng vừa ăn xong. Mọi người gửi lời cảm ơn!'],[{16:1},'Bột trong xe bị ướt hết rồi. Cho chị xin một túi bột mì nhé.','Chị nướng bánh trên nắp máy phát, thơm cả trại.']]
 },
 {
  name:'Sương Mai',group:'Ba gia đình chung trại',speaker:'Bác sĩ Hà',role:'Bác sĩ của ba nhà',icon:'🩺',
  story:'Ba nhà Hà, Liên và Vân cùng ở trạm xá ven hồ, mỗi nhà hai người lớn và một con nhỏ. Các nhà góp gạo, chia nhau gác. Họ cần nhiều lương thực nhưng bác sĩ Hà giúp chữa thương nhanh.',
  updates:['Ba nhà vừa ghép thêm một giường cho người bị thương.','Bọn trẻ đã chuyển vào gian trong của nhà sàn.'],
  trade:[[{5:3},{guns:0,ammo:9},'Bác có đạn của đoàn hộ tống để đổi dâu tây cho bữa phụ.'],[{3:3,2:1},{guns:1,ammo:5},'Trạm dư một khẩu súng. Minh đổi ít rau tươi cho bếp bệnh nhân được không?']],
  aid:[[{8:2},'Người mới tỉnh vẫn chưa ăn được cơm. Bác cần táo để ép nước.','Người bệnh uống được cả cốc rồi, Minh ạ.'],[{7:1},'Ca đêm cần sữa ấm cho bệnh nhân vừa tỉnh.','Sữa đến kịp lúc thay ca. Cảm ơn Minh.']]
 },
 {
  name:'Đồi Xa',group:'Tổ cứu hộ mắc kẹt',speaker:'Tuấn',role:'Trưởng đội cứu hộ',icon:'📡',
  story:'Ba nhân viên cứu hộ trú trong tháp quan sát cũ. Họ giữ sổ người thất lạc, dùng lương thực dè sẻn và đánh dấu lối tránh đàn zombie.',
  updates:['Tuấn thấy dấu giày bên kia đèo.','Tổ cứu hộ đã dựng lại mái lều dưới chân tháp.'],
  trade:[[{9:2},{guns:0,ammo:8},'Đổi giúp mình hai con cá nhé. Hòm đạn trên tháp vẫn còn nguyên.'],[{1:3,6:1},{guns:1,ammo:7},'Mình đổi súng gác và đạn lấy lúa mì với trứng cho tổ trực đài.']],
  aid:[[{16:1},'Bọn mình phải trực đến sáng. Cậu còn bột mì để tụi mình làm bánh không?','Tụi mình vừa chia bánh, không ai phải bỏ ca.'],[{5:2},'Em út nhớ vườn dâu trước nhà. Cậu có thể gửi xuống hai quả không?','Nó cất hạt dâu lại rồi. Mai cả trại sẽ thử gieo.']]
 }
]
export function contact(g,i){
 const c=channels[i],record=g.life.contacts?.[i],n=record?.completed||0
 return {...c,n,news:n?c.updates[Math.min(n-1,c.updates.length-1)]:null,reply:record?.reply}
}
export function request(g,i,kind,t=Date.now()){
 const c=channels[i],day=localDay(t)
 if(!c||!Number.isInteger(i)||!['trade','aid'].includes(kind))return null
 const index=(day-g.life.firstDay)%2
 const [cargo,offer,msg]=c[kind][Math.abs(index)]
 const trade=kind==='trade'
 const shipment=cargo[9]?chooseFish(g,cargo[9]):null
 return {i,day,kind,cargo:shipment??{...cargo},anyFish:!!cargo[9],reward:trade?{...offer}:null,
   message:trade?msg:offer,reply:trade?'Đã nhận đủ hàng. Minh kiểm tra thùng gửi lên nhé!':msg,
   done:g.life.contacts?.[i]?.[kind]===day}
}
export function confirmRequest(l,order){
 const {i,kind,day,reply}=order
 l.contacts??={}
 const record=l.contacts[i]??={completed:0}
 if(record[kind]===day)return
 record[kind]=day;record.completed++;record.reply=reply
 log(l,'🛶 '+channels[i].name+' · Đã giao hàng dưới chân đồi. “'+reply+'”')
}
