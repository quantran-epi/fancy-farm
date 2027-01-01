// One clock for the roster, the radio and both 3D views. A short visit
// never moves the eight-hour rotation or advances the patrol odometer.
import {activeOrder,meeting,member,duty,coverage,crewNames,guards,slotOf,partner,onWatch,reliefWindow,guardSleep,guardWake,committed,rationPlan,serve} from './watch.js'
import {HOUR,remaining} from './climate.js'
import {items} from './farm.js'
import {log,eat,enjoy} from './life.js'
const minute=60000
export function offDuty(g,i,t){
 if(committed(g,i))return null
 const q=g.guard.rally
 if(meeting(g.guard,i,t)&&!duty(g.guard,i,t).active)
   return {key:'called',label:q.id===i?'Gặp lão đại':'Bàn giao ca',until:i===q.id?q.until:q.finish,detail:'tôi đã nhận lệnh qua bộ đàm.'}
 const s=duty(g.guard,i,t),m=member(g.guard,i)
 const state=(key,label,until,detail)=>({key,label,until,detail,meal:m.meal})
 if(s.active)return i===7?state('standby','Chờ việc ở Nhà chung',null,'tôi đang đọc sách ở Nhà chung, sẵn sàng nhận việc.'):null
 if(s.eating)return state('eat','Đang ăn',m.eatingUntil,'tôi đang dùng bữa ở Nhà chung.')
 if(s.visiting)return state('visit','Nghỉ trà',m.visitUntil,'tôi đang ngồi ở bàn ăn. Lão đại vào ngồi cùng nhé!')
 if(!s.resting)return null
 const back=' Tôi trở lại sau '+remaining(s.next-t)+'.'
 const paired=guards.includes(i)&&t>=g.guard.relievedAt
 const start=t-s.elapsed
 if(s.elapsed<8*minute)return state('wash','Nghỉ ca · Tắm',start+8*minute,'tôi đang tắm sau ca trực.'+back)
 if(paired?s.elapsed>=guardSleep&&s.elapsed<guardWake:s.elapsed<98*minute)return state('sleep','Nghỉ ca · Ngủ',start+(paired?guardWake:98*minute),'tôi để bộ đàm ở chế độ nghỉ.'+back)
 if(s.hungry&&!s.queued)return state('wait','Chờ bữa',null,'tôi vừa dậy, đang chờ suất ăn của bếp.')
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
 if(t<b.rally?.finish||activeOrder(b,i,t)?.drill||!crewNames[i]||b.raid||committed(g,i)||!duty(b,i,t).active||duty(b,i,t).next<t+10*minute)return false
 if(crewNames.some((_,j)=>duty(b,j,t).visiting)||duty(b,i,t).queued)return false
 if(!guards.includes(i))return true
 // The partner has to be awake and free for the full ten minutes.
 return reliefWindow(b,i,t,10*minute)===t&&member(b,partner(i)).fed>=t+10*minute
}
export function teaBreak(g,i,t){
 const b=g.guard
 if(!crewNames[i]||meeting(b,i,t))return false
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
