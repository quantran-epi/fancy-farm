// Camp frequencies use the same stable indices as the route grid. Each side
// of the conversation can be fulfilled once per Sa Pa calendar day.
import {chooseFish} from './lake.js'
import {localDay} from './climate.js'
import {log} from './life.js'
export const channels=[
 {
  name:'Bếp Lửa',frequency:'88,2',speaker:'Cô Mận',role:'Bếp trưởng',icon:'🍲',
  story:'Cô từng nấu cơm cho trường nội trú. Hôm sơ tán, cô dắt sáu học trò theo đường bếp sau. Cả nhóm dựng lại bếp trường trên sườn núi và vẫn dọn thừa một bát chờ thầy giáo trở về.',
  updates:['Tối qua có tiếng gõ ba nhịp bên kia suối. Đúng ám hiệu của thầy chủ nhiệm.','Thầy đã về cùng hai em nhỏ. Từ hôm nay cả bếp có thêm một tay thái rau!'],
  trade:[[{0:3},{ammo:8,guns:0},'Cô đổi hộp đạn trong xe tiếp tế lấy cà rốt nấu súp.'],[{1:4},{ammo:5,guns:1},'Cô còn khẩu súng của bác bảo vệ. Đổi cho cô ít lúa mì làm bánh nhé.']],
  aid:[[{1:2},'Mấy đứa nhỏ chưa có gì ăn sáng. Minh chia cho cô ít lúa mì được không?','Sáng mai mỗi đứa có một chiếc bánh còn nóng.'],[{2:2},'Nồi canh tối nay chỉ còn nước dùng. Cho cô xin hai bắp cải nhé.','Bọn trẻ vừa húp cạn nồi canh.']]
 },
 {
  name:'Thông Xanh',frequency:'90,5',speaker:'Anh Lâm',role:'Kiểm lâm',icon:'🌲',
  story:'Ba kiểm lâm và một người dẫn đường đang giữ bể nước đầu nguồn. Họ để lại những dải vải xanh trên cây cho người lạc rừng tìm về trại.',
  updates:['Có người buộc một dải vải lên gốc cây đổ. Đội anh đang lần theo dấu chân.','Tìm được hai người hái thuốc rồi. Họ chỉ cho cả đội một mạch nước mới.'],
  trade:[[{8:3},{ammo:9,guns:0},'Đội tuần rừng cần táo mang theo. Anh có đạn khô để đổi.'],[{7:2,8:2},{ammo:6,guns:1},'Bọn anh dư một súng gác rừng. Đổi lấy sữa và táo cho chuyến đi xa.']],
  aid:[[{7:1},'Bạn dẫn đường vừa về sau một đêm mắc mưa. Còn chút sữa nào không Minh?','Cậu ấy đã uống hết sữa nóng và ngủ rồi.'],[{10:1},'Đội tìm người cần lương khô. Nhờ Minh gửi một ổ bánh mì.','Đội đã ăn bánh trước khi vào rừng.']]
 },
 {
  name:'Dốc Đỏ',frequency:'93,1',speaker:'Chị Vy',role:'Thợ máy',icon:'🔧',
  story:'Vy và bốn tài xế mắc kẹt khi đường đèo sạt lở. Họ tháo phụ tùng từ xe tải để dựng tời, sửa cổng và giữ cây cầu gỗ phía tây thông suốt.',
  updates:['Máy phát nổ được vài nhịp rồi tắt. Nhưng tụi chị đã bắt được sóng từ một đoàn xe khác.','Đèn trên cầu đã sáng. Tối nay xe cứu trợ có thể nhìn thấy đường vào trại.'],
  trade:[[{1:4},{guns:1,ammo:6},'Tụi chị tìm thấy một thùng súng trong xe hộ tống. Cần lúa mì cho ca trực.'],[{6:3},{guns:0,ammo:10},'Chị có hộp đạn dự phòng. Đổi ba quả trứng cho tổ sửa cầu nhé.']],
  aid:[[{0:2},'Đội sửa cầu phải trực xuyên đêm. Minh gửi ít cà rốt cho tụi chị nấu cháo nhé?','Tổ sửa cầu vừa ăn xong. Mọi người gửi lời cảm ơn!'],[{16:1},'Bột trong xe bị ướt hết rồi. Cho chị xin một túi bột mì nhé.','Chị nướng bánh trên nắp máy phát, thơm cả trại.']]
 },
 {
  name:'Sương Mai',frequency:'96,4',speaker:'Bác sĩ Hà',role:'Trạm xá dã chiến',icon:'🩺',
  story:'Hà cùng hai điều dưỡng đưa bệnh nhân khỏi phòng khám trước khi sương phủ kín con dốc. Trạm xá nhà sàn ven Hồ Sương giờ là nơi người ở cả năm trại tới thay băng.',
  updates:['Bác vừa tháo nẹp cho cô gái bị thương ở bờ suối. Cô ấy cứ hỏi khi nào được về dẫn đường.','Cô ấy đi được rồi, sáng nay còn mang cả bó lá thuốc về cho trạm.'],
  trade:[[{5:3},{guns:0,ammo:9},'Bác có đạn của đoàn hộ tống để đổi dâu tây cho bữa phụ.'],[{3:3,2:1},{guns:1,ammo:5},'Trạm dư một khẩu súng. Minh đổi ít rau tươi cho bếp bệnh nhân được không?']],
  aid:[[{8:2},'Người mới tỉnh vẫn chưa ăn được cơm. Bác cần táo để ép nước.','Người bệnh uống được cả cốc rồi, Minh ạ.'],[{7:1},'Ca đêm cần sữa ấm cho bệnh nhân vừa tỉnh.','Sữa đến kịp lúc thay ca. Cảm ơn Minh.']]
 },
 {
  name:'Đồi Xa',frequency:'101,7',speaker:'Tuấn',role:'Điện báo viên',icon:'📡',
  story:'Tuấn và hai chị em thợ điện đưa máy phát thanh lên đồi khi thị trấn mất sóng. Mỗi tối họ đọc tên người thất lạc, rồi lặng nghe xem có ai trả lời.',
  updates:['Có người gọi đúng tên em gái mình trên tần số cũ. Mình phải dựng ăng-ten cao hơn.','Đã nối được sóng với em mình rồi! Tụi mình sẽ tiếp âm cho trại khác tìm người thân.'],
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
 log(l,'📻 '+channels[i].name+' · '+channels[i].speaker+' gọi Minh. “'+reply+'”')
}
