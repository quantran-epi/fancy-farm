// One clock for the roster, the radio and both 3D views. A short visit
// never moves the eight-hour rotation or advances the patrol odometer.
import {member,duty,coverage,crewNames,guards,slotOf,partner,onWatch,reliefWindow,guardSleep,guardWake,committed,rationPlan,serve} from './watch.js'
import {HOUR,remaining} from './climate.js'
import {items} from './farm.js'
import {log,eat,enjoy} from './life.js'
const minute=60000
export function offDuty(g,i,t){
 if(committed(g,i))return null
 const s=duty(g.guard,i,t),m=member(g.guard,i)
 const state=(key,label,until,detail)=>({key,label,until,detail,meal:m.meal})
 if(s.active)return i===7?state('standby','Chờ việc ở Nhà chung',null,'tôi đang đọc sách ở Nhà chung, sẵn sàng nhận việc.'):null
 if(s.eating)return state('eat','Đang ăn',m.eatingUntil,'tôi đang ăn, cảm ơn lão đại đã để phần.')
 if(s.visiting)return state('visit','Nghỉ trà',m.visitUntil,'tôi đang ngồi ở bàn ăn. Lão đại vào ngồi cùng nhé!')
 if(!s.resting)return null
 const back=' Tôi trở lại sau '+remaining(s.next-t)+'.'
 const paired=guards.includes(i)&&t>=g.guard.relievedAt
 const start=t-s.elapsed
 if(s.elapsed<8*minute)return state('wash','Nghỉ ca · Tắm',start+8*minute,'tôi đang tắm sau ca trực.'+back)
 if(paired?s.elapsed>=guardSleep&&s.elapsed<guardWake:s.elapsed<98*minute)return state('sleep','Nghỉ ca · Ngủ',start+(paired?guardWake:98*minute),'tôi để bộ đàm ở chế độ nghỉ.'+back)
 if(s.hungry&&!s.queued)return state('wait','Cần phần ăn',null,'tôi vừa dậy, xin lão đại để cho tôi một phần ăn.')
 return (Math.floor(start/(8*HOUR))+i)%2?
   state('read','Nghỉ ca · Đọc sách',s.next,'tôi đang đọc dở một cuốn sách.'+back):
   state('play','Nghỉ ca · Xếp cờ',s.next,'tôi đang thử giải thế cờ hôm qua.'+back)
}
export function nextWatch(g,i,t){
 const {posts,patrols}=coverage(g.guard,t)
 const live=[...posts,...patrols,...(offDuty(g,6,t)?[]:[6])]
 return live[(live.indexOf(i)+1)%live.length]??-1
}
export function replacement(g,i,t){
 return guards.includes(i)?onWatch(g.guard,slotOf(i),t):nextWatch(g,i,t)
}
export function canVisit(g,i,t){
 const b=g.guard
 if(!crewNames[i]||b.raid||committed(g,i)||!duty(b,i,t).active||duty(b,i,t).next<t+10*minute)return false
 if(crewNames.some((_,j)=>duty(b,j,t).visiting)||duty(b,i,t).queued)return false
 if(!guards.includes(i))return true
 // The partner has to be awake and free for the full ten minutes.
 return reliefWindow(b,i,t,10*minute)===t&&member(b,partner(i)).fed>=t+10*minute
}
export function teaBreak(g,i,t){
 const b=g.guard
 if(!crewNames[i])return false
 const m=member(b,i),back=duty(b,i,t).visiting
 if(!back&&!canVisit(g,i,t))return false
 m.visitAt=t
 m.visitUntil=back?t:t+10*minute
 if(i===7&&g.estate)g.estate.next=t
 log(g.life,crewNames[i]+(back?' đã kết thúc giờ trà.':' ghé nhà chung nghỉ 10 phút.'),t)
 return true
}
// Table animations are saved separately from autonomous jobs. Rendering or
// re-entering the room never replays the inventory transaction.
export function sitDown(g,id,t){
 const l=g.life
 if(l.activity||t<l.table?.until)return false
 if(id==='coffee'){
   if(!enjoy(g,'coffee',true))return false
   l.table={key:'coffee',until:t+45000}
 }else{
   const {stock,needs}=rationPlan(g,t,true)
   if(!stock.includes(id)||needs.length&&g.inv[id]<2||!eat(g,id,items[id][0],true))return false
   if(needs.length)serve(g,id,t,true)
   l.table={key:'eat',id,until:t+120000}
 }
 return true
}
const stories=[
 ['sáng nay có con sóc chạy dọc lan can chòi Tây. Nó dừng lại đúng chỗ tôi để ca nước.','từ chòi Tây nhìn xuống, bóng núi trôi qua rừng thông như một con thuyền.'],
 ['tôi đang học nhận tiếng chim. Con hay đậu ở chòi Đông Nam hót đúng ba tiếng rồi im.','lúc trời quang, đứng gác phía đông còn thấy đường ray cũ bên kia đèo.'],
 ['tôi vừa khắc thêm một quân mã. Lần tới lão đại cầm quân trắng nhé?','tôi cứ tưởng bộ đàm bị rè. Hóa ra một chú dế chui vào túi áo.'],
 ['con đầu đàn đi hết vòng tuần là quay lại đếm hai đứa kia. Thiếu một đứa là nó ngồi chờ.','tôi vừa dạy cả ba bắt tay. Giờ hễ thấy bánh là sáu cái chân cùng giơ lên.'],
 ['tôi tìm được một chỗ trên chòi Đông Bắc nghe rõ tiếng guồng nước. Nghe một lúc thấy dễ chịu lắm.','giữa mấy phiến đá có một khóm hoa nhỏ. Mai tôi mang sổ lên vẽ lại.'],
 ['ba đứa cứ dừng ở cùng một gốc cây. Hóa ra có tổ chim ngay phía trên.','con bé nhất đàn cứ giấu quả thông dưới ổ nằm. Chắc nó định trồng cả rừng.'],
 ['tôi thích lúc đi ngang bếp nhất. Từ ngoài hiên đã nghe được tiếng nước sôi.','hồi bé tôi hay căng một cái võng dưới tán thông. Ở đây cũng có hai cây vừa khéo.'],
 ['tôi dành một trang sổ chỉ để ghi ngày cây ra lá mới. Lật lại mới thấy vườn mình lớn nhanh thật.','mấy con vịt cứ bám theo đôi ủng của tôi. Để ủng ở bờ ao là chúng ngồi quanh chờ.'],
 ['Khải dạy tôi phân biệt tiếng gió với tiếng chân trên sỏi.','hôm nay mây ở chòi Tây thấp đến mức gần chạm vào tay.'],
 ['tôi để lại cho Lâm một tờ giấy vẽ đường bay của đàn cò.','từ chòi Đông Nam có thể nhìn thấy cả vệt trăng dưới ao.'],
 ['tôi vừa thắng Sơn một ván cờ. Anh ấy đang đòi đấu lại.','tôi thích lúc cả vườn lên đèn ngay sau khi nhận ca.'],
 ['Hải vừa chỉ tôi cách gọi cả ba đứa về bằng một tiếng huýt sáo.','con đi sau cứ ngoái đầu chờ tôi mỗi lần buộc dây giày.'],
 ['Tuấn và tôi chia nhau ghi lại những ngày có sương mù.','tôi thấy nắng chiếu qua kẽ đá, đẹp như hôm đầu lên núi.'],
 ['Dũng đã để dây dắt theo đúng thứ tự từng con.','con nhỏ nhất đi tuần nhanh nhất, về đến nhà lại ngủ đầu tiên.']
]
export function chat(g,i,t){
 const p=offDuty(g,i,t)
 if(!p||['sleep','wash'].includes(p.key))return false
 const l=g.life,day=Math.floor(l.minutes/1440),key='chat'+i
 const story=i===6&&g.guard.lastTrip&&t-g.guard.lastTrip.at<6*HOUR?
   'tôi vẫn nhớ đường về từ '+g.guard.lastTrip.place+'. Thấy mái nhà mình qua rặng cây là nhẹ cả vai.':stories[i][(day+i)%2]
 const line=crewNames[i]+' · “Lão đại, '+story+'”'
 if(l.visits[key]!==day){
   l.visits[key]=day
   l.joy=Math.min(100,l.joy+3)
   log(l,line,t)
 }
 return line
}
