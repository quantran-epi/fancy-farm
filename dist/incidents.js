// Outer index is the lead settlement. The first field in each row is its partner.
// A branch describes work at BOTH sites and the outcome observed afterwards.
import {minuteOf,skyAt} from './climate.js'
import {log} from './life.js'
import {channels} from './radio.js'

export const stories=[
 [
  [1,'Tiếng còi tan lớp','Có tiếng còi ở bìa rừng. Là người đi lạc hay gió luồn qua cây?',
   ['Gõ chuông','bell','scan','Hai người hái củi nghe chuông, vẫy khăn từ đồi thông.'],
   ['Đánh dấu lối','signal','mark','Một bác đưa thư đã lần theo dải vải về tận bếp.']],
  [2,'Bếp tắt giữa bữa','Ống khói bị nghẹt. Nồi súp vẫn còn trên bếp.',
   ['Khơi bếp','fire','relay','Thợ máy chỉ cách mở cửa gió. Cả lớp đã ăn súp nóng.'],
   ['Dựng bếp phụ','meal','shelter','Bữa cơm dọn dưới mái bạt. Bác tài mang cả bát sang.']],
  [3,'Chiếc bát thứ bảy','Một học trò vừa khỏi ốm chưa về kịp giờ cơm.',
   ['Gói cơm','pack','medic','Hộp cơm đến tận giường. Em gửi lại bức vẽ cô Mận.'],
   ['Nấu cháo','meal','water','Em ăn hết bát cháo rồi tự rửa chiếc thìa nhỏ.']],
  [4,'Lớp học trên sóng','Mấy em ở xa không sang lớp được. Làm sao học cùng nhau?',
   ['Phát bài giảng','class','relay','Đài thu được tiếng cả hai sườn núi cùng đọc bài.'],
   ['Gửi vở','mail','class','Túi vở đã tới đài. Trang đầu là sơ đồ đường đến lớp.']]
 ],[
  [0,'Đàn hươu lạc lối','Một đàn hươu đang đi xuống luống rau của trường.',
   ['Dẫn về rừng','mark','bell','Nghe chuông, hươu men theo lối kiểm lâm mở sẵn.'],
   ['Che luống rau','scan','shelter','Hươu đi vòng qua bạt. Cả lớp đếm được hai hươu con.']],
  [2,'Gỗ đổ ngang dốc','Cành thông chắn lối xe kéo. Đường vòng vẫn còn hẹp.',
   ['Dọn cành','timber','mend','Đã kê lại bánh xe. Củi khô được xếp ở chốt gác.'],
   ['Mở đường vòng','mark','signal','Tài xế theo hai đèn vàng đi qua bãi đá an toàn.']],
  [3,'Nước đục đầu nguồn','Bể nước vừa đổi màu. Trạm xá còn một vòi dự phòng.',
   ['Kiểm tra bể','water','kit','Đã tìm thấy lá mục ở đầu lọc. Trạm chuyển sang bể dự phòng.'],
   ['Tìm mạch khác','scan','water','Đội rừng đánh dấu một mạch mới để trạm tới lấy mẫu.']],
  [4,'Bóng người dưới tán lá','Có người đang vẫy áo ở triền dốc mất sóng.',
   ['Soi sườn núi','scan','beacon','Đèn đài rọi trúng tấm áo. Tổ tuần đã thấy người mắc kẹt.'],
   ['Nối bộ đàm','relay','relay','Người lạc đọc được số trên cột mốc. Đội rừng đã tới đón.']]
 ],[
  [0,'Xe bột mắc kẹt','Xe tải của bếp trường vừa tuột dây kéo.',
   ['Sửa tời','pulley','pack','Tời quay lại. Bao bột cuối cùng vừa được xếp lên kệ.'],
   ['Chia bao nhỏ','sort','meal','Các bác tài gùi bột về từng lượt. Đổi lại là súp nóng.']],
  [1,'Cầu kêu trong gió','Mặt cầu lỏng một chốt. Có người đang tới từ rừng.',
   ['Chèn ván','mend','timber','Kiểm lâm giữ đầu cầu. Thợ máy đã thay được thanh giằng.'],
   ['Chặn hai đầu','signal','mark','Mọi người đổi đường. Tổ cầu có cả buổi để kiểm tra.']],
  [3,'Chiếc cáng gãy chân','Một bên cáng bị nghiêng. Bệnh nhân đang phải chờ.',
   ['Gia cố cáng','brace','medic','Cáng đã đứng vững. Đội y tế đưa người bệnh đi ngay.'],
   ['Dựng trạm tạm','shelter','kit','Bác sĩ đã mở điểm khám ngay bên xưởng.']],
  [4,'Máy nổ im bặt','Máy phát dự phòng của đài ngừng giữa bản tin.',
   ['Sửa máy','repair','relay','Điện đài đã ổn định. Bản tin tiếp tục từ cái tên thứ chín.'],
   ['Dùng đèn hiệu','signal','beacon','Tín hiệu đèn từ xưởng xác nhận cả đoàn đã qua dốc.']]
 ],[
  [0,'Người gác vừa tỉnh','Người gác ở trạm xá nhớ món ăn của bếp cũ.',
   ['Nhờ nấu súp','medic','meal','Ăn hết súp, anh nhận ra cô Mận là bạn học cũ.'],
   ['Gửi lời hỏi','relay','class','Tiếng học trò hát qua máy làm người gác bật cười.']],
  [1,'Lối về trạm xá','Đội khiêng cáng cần một điểm nghỉ trên đường rừng.',
   ['Dựng lều','medic','shelter','Đội cáng được thay phiên dưới mái lều mới.'],
   ['Chọn đường gần','signal','scan','Từ chòi cao đã thấy đường tắt qua vạt sim.']],
  [2,'Hòm thuốc kẹt khóa','Chốt hòm bị cong. Đội trực cần lấy cuộn băng bên trong.',
   ['Nắn chốt','kit','latch','Nắp hòm đã mở. Những cuộn băng vẫn khô nguyên.'],
   ['Mượn túi xe','medic','kit','Túi sơ cứu trên xe đã đủ dùng cho ca trực.']],
  [4,'Cuốn sổ mất tên','Một người vừa nhập trạm chỉ nhớ tên con sông quê mình.',
   ['Đọc tên sông','class','relay','Một gia đình nhận ra tên bến cũ và gọi lại ngay.'],
   ['Đối chiếu thư','mail','class','Đài tìm được tấm thiệp vẽ đúng khúc sông bác kể.']]
 ],[
  [0,'Lời chúc sinh nhật','Đài vừa nhận được một lời nhắn cho cô giáo.',
   ['Phát trực tiếp','relay','class','Bọn trẻ hát theo giọng cô từ đầu bên kia thung lũng.'],
   ['Làm bữa tiệc','signal','pack','Ba nhịp đèn vừa tắt thì chiếc bánh cũng được mang ra.']],
  [1,'Sóng lạ từ rừng','Một chuỗi tiếng gõ cứ lặp lại ở cùng một tần số.',
   ['Dò nguồn sóng','beacon','scan','Hóa ra bộ đàm bỏ quên trên ngọn cây vẫn đang phát.'],
   ['Gọi đáp','relay','signal','Người gõ tín hiệu đã nhìn thấy đèn dẫn đường của tổ rừng.']],
  [2,'Đèn xe nháy dồn','Tài xế báo có zombie gần lối vào bãi xe.',
   ['Báo đường tránh','relay','mark','Đoàn xe vòng qua sườn tây, không đánh động bầy zombie.'],
   ['Soi bãi xe','scan','signal','Đèn từ xưởng soi rõ lối sau. Tất cả tài xế đã vào được cổng.']],
  [3,'Mất liên lạc với đội cáng','Đường dây vừa đứt. Trạm xá chưa biết đội cáng đã về đâu.',
   ['Dựng trạm thu','beacon','relay','Đã bắt được tiếng gọi của đội cáng từ bờ hồ phía bắc.'],
   ['Hẹn bằng đèn','signal','shelter','Đội cáng nhận ra ánh đèn trên mái lều và đã đến trạm.']]
 ]
]

export const interval=150000,replyWindow=94000,actionTime=22000

// Absolute time, not a per-frame queue. Visiting another mode or resuming
// after a week of idle play does not roll a new event or generate mail.
function schedule(g,slot){
 const seed=g.guard.seed>>>0
 const lead=(seed%5+slot*(1+(seed>>>6)%4))%5
 const n=((seed>>>12)+Math.floor(slot/5))%4
 const [other,title,prompt,...branches]=stories[lead][n]
 return {lead,other,title,prompt,branches}
}
// Climate at the beginning of a slot is immutable across all save modes.
// Cache only weather, never a garden's choices or its timetable.
let forecastAt,forecast
// After the first trial, a resident can share the craft learned in their
// current household. Keep both actors and the work props in the existing
// signal system. Only use a page already written when the slot opened.
const lessons={
 0:[
  ['Mẻ bánh mang đi','Đổi cách ủ bột','meal','pack','Hai bếp đã thử cùng một công thức.','Gói men khô','pack','sort','Hai nhà đều để dành được một ít men.'],
  ['Những con chữ đầu tiên','Học tên các bến','class','mark','Người học nhận ra biển chỉ đường đầu tiên.','Học qua thư','mail','class','Lá thư hồi âm được viết bằng nét chữ còn run.']],
 1:[
  ['Nối máng qua khe','Dẫn nước','water','mend','Nước chảy qua máng mới, không còn tràn ra lối đi.','Che đầu máng','shelter','water','Tấm phên đã giữ lá rụng khỏi miệng máng.'],
  ['Nút dây dẫn lối','Đánh mốc','mark','scan','Hai trại thống nhất cách buộc dây ở ngã rẽ.','Soi mốc cũ','signal','mark','Ánh đèn rọi đúng sợi dây buộc thấp.']],
 3:[
  ['Học thay ca','Tập băng bó','medic','kit','Người học đã tự quấn được băng bằng một tay.','Chép sổ trực','mail','class','Hai bên đã ghi đủ tên người trực đêm.'],
  ['Giỏ cây thuốc','Tập giâm cành','water','mark','Những cành giâm được gắn thẻ cẩn thận.','Che mưa','shelter','water','Mấy giỏ cây đã được đưa vào hiên.']],
 4:[
  ['Hộp thư trên đèo','Ghi địa chỉ','mail','mark','Lá thư đã có đường về nhà.','Sắp thư theo bến','sort','mail','Từng xấp thư được buộc theo tên bến.'],
  ['Đèn ở ngã ba','Sửa chụp đèn','repair','scan','Người ở chân dốc đã thấy ánh đèn.','Thử tín hiệu','signal','beacon','Bên kia đã đáp lại đúng ba nhịp sáng.']]
}
function dailyLesson(w,spec,start,slot){
 const {lead,other}=spec,p=w.groups[lead].project
 if(!p||p.job||!lessons[lead]||!p.pages[1]||p.pages[1].at>start||other===2)return
 // Rotate local lessons with ordinary incidents, including after a reload.
 if((Math.floor(slot/20)+lead+other)%2===0&&!w.groups[other].cycle&&!w.groups[lead].cycle)return
 const [title,a,x,y,done,b,u,v,sheltered]=lessons[lead][p.which]
 const partner=w.groups[other].leader
 return {lead,other,title:title+' · '+channels[other].name,
   prompt:p.worker+' rủ '+partner+' cùng thử.',lesson:true,
   branches:[[a,x,y,done],[b,u,v,sheltered]]}
}
export function archiveIncident(g,t=Date.now()){
 const slot=Math.floor(t/interval),start=slot*interval,deadline=start+replyWindow
 const base=schedule(g,slot),record=g.life.signal,w=g.frontier
 const free=i=>{
   const s=w.groups[i],b=w.battle,r=g.outside?.raid
   return s.people&&!s.evacuation&&s.owner==null&&!s.captive&&b?.target!==i&&b?.from!==i&&
     w.thread?.site!==i&&!(r&&(r.target===i||i===2))&&!(i===2&&s.secured>t)
 }
 const replied=record?.slot===slot&&record.sent<=t
 if(!replied&&w&&(!free(base.lead)||!free(base.other)))return {slot,paused:true,lead:-1,other:-1}
 const spec=(!replied&&w&&dailyLesson(w,base,start,slot))||base
 const at=replied?record.sent:deadline
 const stage=t<at?'ask':t<at+actionTime?'work':'done'
 if(forecastAt!==start){forecastAt=start;forecast=skyAt(start)}
 const sky=forecast,minute=minuteOf(start)%1440
 const dark=minute<330||minute>=1080
 const choice=stage==='ask'?null:replied?record.choice:sky>=2||dark?1:0
 const branch=choice==null?null:spec.branches[choice]
 return {...spec,slot,start,deadline,end:start+interval,stage,at,choice,replied,branch,
   progress:Math.max(0,Math.min(1,(t-at)/actionTime)),sky,dark}
}
// Only ongoing, two-sided work on the visible boat routes can light up
// the map. The ledger already owns the transfer. Observing never pays twice.
const fieldJobs={
 watch:['scan','signal'],alliance:['relay','mark'],visit:['class','mail'],
 food:['pack','cache'],water:['water','mend'],meds:['kit','medic']
}
export function incident(g,t=Date.now()){
 const w=g.frontier,r=g.life.signal
 if(r?.slot===Math.floor(t/interval)&&t>=r.sent)return archiveIncident(g,t)
 const idle={paused:true,lead:-1,other:-1}
 const e=w?.society?.field
 if(!e||t<e.at||t>=e.at+interval)return idle
 const [[lead],[other]]=e.cast
 for(const [i,cycle] of e.cast){
   const s=w.groups[i],b=w.battle,raid=g.outside?.raid
   if(!s.people||s.cycle!==cycle||s.evacuation||s.owner!=null||s.captive||
     b?.target===i||b?.from===i||w.thread?.site===i||raid?.target===i)return idle
 }
 const roles=fieldJobs[e.goods||e.type]
 if(!roles)return idle
 const at=e.at,elapsed=t-at
 return {lead,other,slot:e.id,start:at,deadline:at,end:at+interval,at,field:true,
   stage:elapsed<actionTime?'work':'done',progress:Math.min(1,elapsed/actionTime),
   title:e.title,prompt:e.reason,branch:[e.title,...roles,e.detail]}
}
export function settleSignal(g,t=Date.now()){
 const r=g.life.signal
 if(!r||r.reported||t<r.sent+actionTime)return false
 const {lead,other,title,branches}=schedule(g,r.slot)
 r.reported=true
 log(g.life,'📋 '+channels[lead].name+' và '+channels[other].name+' · '+title+' · '+branches[r.choice][3],r.sent+actionTime)
 return true
}
