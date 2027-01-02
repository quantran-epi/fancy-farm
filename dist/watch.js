// Slots 0–5 are permanent places on the map. The original people keep
// those IDs, Kiên and Tâm keep 6 and 7, relief partners use 8–13.
import {HOUR} from './climate.js'
import {meals,isDrink,log} from './life.js'
export const names=['Khải','Lâm','Sơn','Hải','Tuấn','Dũng']
export const staffNames=['Kiên','Tâm']
export const reliefNames=['Phong','Bảo','Nam','Hùng','Vinh','Đạt']
export const crewNames=[...names,...staffNames,...reliefNames]
export const slots=names.map((_,i)=>i)
export const guards=[...slots,...slots.map(i=>i+8)]
export const slotOf=i=>i>=8?i-8:i
export const partner=i=>i>=8?i-8:i+8
export const member=(b,i)=>i>=8?b.relief[i-8]:i<6?b.team[i]:b.staff[i-6]
export const posts=['Chòi Tây','Chòi Đông Nam','Chòi Tây Nam','Đội tuần 1','Chòi Đông Bắc','Đội tuần 2']
export const sentries=[0,1,2,4],handlers=[3,5]
export const isHandler=i=>handlers.includes(slotOf(i))
// Short captions name the permanent job, even during off-duty activities.
export function roleOf(i){
 const slot=slotOf(i)
 if(slot===6)return 'Vệ sĩ'
 if(slot===7)return 'Quản gia'
 return isHandler(i)?'Tuần chó '+(handlers.indexOf(slot)+1):posts[slot].replace('Chòi ','Gác ')
}
export const uniform=i=>'ranger'+[0,1,2,3,2,1,null,null,3,2,0,1,1,3][i]
const cycle=8*HOUR,shift=4*HOUR,minute=60000
const offsets=[2,4,6,8,8,4,1,3]
// One pair changes every forty minutes, including overnight.
const turns=[2,4,6,1,3,5]
export const guardSleep=38*minute,guardWake=188*minute
function nextRest(b,i,t){
 const first=b.watchStart+offsets[i]*HOUR
 return first+Math.max(0,Math.ceil((t-first)/cycle))*cycle
}
export function initWatch(b,t){
 b.watchStart??=t
 b.team??=[]
 while(b.team.length<names.length){
   const i=b.team.length
   b.team.push({joined:t,fed:t+(5+i%4)*HOUR,breakAt:nextRest(b,i,t)})
 }
 b.staff??=staffNames.map((_,i)=>({joined:t,fed:t+(3+i)*HOUR,breakAt:nextRest(b,6+i,t)}))
 if(!b.relief||b.rotation!==2){
   // Freeze the distance already covered by each pack, including pauses
   // in legacy saves. Relief starts now, never in an offline battle.
   const pending=[]
   const distance={}
   for(const i of handlers){
     const m=b.team[i]
     if(!b.rotation&&m.walked!=null)m.walkFrom=m.resumeAt??m.eatingUntil??t
     distance[i]=legacyWalk(m,b.watchStart,t)
   }
   b.relief=slots.map(i=>{
     const m=b.team[i],first=b.watchStart+turns[i]*40*minute
     if(t>b.watchStart)m.oldBreakAt=m.breakAt
     m.breakAt=first
     if(m.eatingUntil>t&&m.mealAt==null){
       pending.push([i,Math.min(120000,m.eatingUntil-t)])
       m.eatingUntil=t
     }
     return {joined:t,breakAt:first-shift,fed:t+(5+(i+2)%4)*HOUR}
   })
   b.routes=distance
   b.relievedAt=t
   b.rotation=2
   // Old simultaneous dinners were already paid for.
   for(const [i,length] of pending)reserve(b,i,t,length)
 }
 if(b.armory)b.armory.issued=sentries.length
 b.stops??={tower:0,stakes:0,dogs:0,wire:0,breach:0}
 if(b.trapped!=null){
   b.retiredTraps=b.trapped
   delete b.trapped
   for(const r of b.raid?.raiders||[]){
     if(r.trapped)r.result='legacy'
     delete r.trapped
   }
 }
 return b
}
function schedule(b,i,t){
 const m=member(b,i),paired=guards.includes(i)&&t>=b.relievedAt
 const age=t-(paired?m.breakAt:m.oldBreakAt??m.breakAt)
 const elapsed=age<0?age:age%cycle
 const rest=paired?shift:2*HOUR,resting=elapsed>=0&&elapsed<rest
 const next=t+(elapsed<0?-elapsed:resting?rest-elapsed:cycle-elapsed)
 return {resting,next,elapsed}
}
function absence(m,t){
 return {eating:t>=(m.mealAt??-Infinity)&&t<m.eatingUntil,
   visiting:t>=(m.visitAt??-Infinity)&&t<m.visitUntil}
}
// The same lookup drives drawing, the radio, the camera and raid events.
// A short tea or meal handover neither resets the clock nor moves a pack.
export function onWatch(b,slot,t){
 if(t<b.relievedAt)return slot
 const id=schedule(b,slot,t).resting?partner(slot):slot
 const {eating,visiting}=absence(member(b,id),t)
 return eating||visiting?partner(id):id
}
export function duty(b,i,t){
 const m=member(b,i),shift=schedule(b,i,t),{eating,visiting}=absence(m,t)
 const queued=t<m.mealAt
 const fed=queued?m.beforeMeal:m.fed,hungry=t>=fed
 let {resting,next,elapsed}=shift
 let active=t>=(m.joined??b.watchStart)&&!resting&&!visiting&&!eating
 if(guards.includes(i)&&t>=b.relievedAt){
   const slot=slotOf(i)
   const regular=shift.resting?partner(i):i
   const current=onWatch(b,slot,t),lead=member(b,regular)
   active=i===current
   resting=resting&&!active
   if(current!==regular)next=Math.min(next,lead.visitUntil>t?lead.visitUntil:lead.eatingUntil)
   else if(lead.mealAt>t)next=Math.min(next,lead.mealAt)
 }
 return {hungry,resting,eating,queued,visiting,active,next,fed,elapsed}
}
export function stationDuty(b,slot,t){
 return duty(b,onWatch(b,slot,t),t)
}
export function coverage(b,t){
 const crew=slots=>slots.map(slot=>onWatch(b,slot,t)).filter(i=>duty(b,i,t).active)
 return {posts:crew(sentries),patrols:crew(handlers)}
}
function legacyWalk(m,origin,t){
 const from=m.walkFrom??m.joined??origin
 const clock=at=>{
   const since=Math.max(0,at-(m.oldBreakAt??m.breakAt))
   return at-Math.floor(since/cycle)*2*HOUR-Math.min(since%cycle,2*HOUR)
 }
 const span=(start,end)=>Math.max(0,clock(Math.min(t,end))-clock(Math.max(from,start)))
 const visit=span(m.visitAt??from,m.visitUntil??from)
 const meal=span(Math.max(m.mealAt??from,m.visitUntil??from),m.eatingUntil??from)
 return (m.walked??0)+Math.max(0,clock(t)-clock(from)-visit-meal-(m.paused||0))
}
// Include the radio acknowledgement so no second job can take a caller.
export function meeting(b,id,t){
 const q=b?.rally
 return !!q&&t>=q.at&&(q.id===id&&t<q.until||q.peer===id&&t<q.finish)
}
export function activeOrder(b,id,t){
 const order=b.focus?.[id]
 return order&&order.start<=t&&t<order.until&&onWatch(b,slotOf(id),t)===id?order:null
}
// A drill stops the handler's feet, not the watch clock. Replacing a
// command banks only its elapsed distance, never the unplayed remainder.
export function paceOffset(q,t){
 if(!q)return 0
 return (q.drill?-1:.32)*Math.max(0,Math.min(q.until,t)-(q.begin??q.start))
}
export function stopDrill(b,i,t){
 const q=b.focus?.[i]
 if(q?.drill&&t<q.until)q.until=Math.max(q.start,t)
}
export function walked(b,t,i){
 const slot=slotOf(i)
 if(t<b.relievedAt)return legacyWalk(b.team[slot],b.watchStart,t)
 let total=b.routes[slot]+t-b.relievedAt
 if(b.focus)for(const id of [slot,partner(slot)]){
   const q=b.focus[id]
   total+=paceOffset(q,t)
 }
 return total
}
// Both partners must be awake throughout a handover. First shower, then
// breakfast and leisure, 150 minutes of sleep, and time to get ready.
export function reliefWindow(b,i,t,length){
 const slot=slotOf(i),start=b.team[slot].breakAt
 let at=t
 for(;;){
   const phase=((at-start)%shift+shift)%shift
   if(phase<8*minute)at+=8*minute-phase
   else if(phase<guardWake&&phase+length>guardSleep)at+=guardWake-phase
   else if(phase+length>shift)at+=shift-phase+8*minute
   else{
     let free=at
     for(const id of [slot,partner(slot)]){
       const peer=member(b,id)
       if(peer.eatingUntil>at&&peer.mealAt<at+length)free=Math.max(free,peer.eatingUntil)
       if(peer.visitUntil>at)free=Math.max(free,peer.visitUntil)
     }
     if(free===at)return at
     at=free
   }
 }
}
function reserve(b,i,t,length){
 const m=member(b,i)
 let start=t
 if(guards.includes(i)&&t>=b.relievedAt)start=reliefWindow(b,i,t,length)
 else{
   const s=schedule(b,i,t)
   if(s.resting)start=Math.max(t,s.next-22*minute)
 }
 if(guards.includes(i))stopDrill(b,i,start)
 m.mealAt=start
 m.eatingUntil=start+length
 m.beforeMeal=m.fed
}
export const inspecting=(b,i)=>!!b.inspection&&(i===6||b.inspection.crew.includes(i))
export const committed=(g,i)=>inspecting(g.guard,i)|| (i===6?!!g.guard.errand:i===7?!!(g.steward||g.estate?.priority):false)
export function rationPlan(g,t,house=false){
 const needs=(house?crewNames.map((_,i)=>i):guards).filter(i=>{
   const m=member(g.guard,i)
   return t>=(m.joined??g.guard.watchStart)&&!committed(g,i)&&m.fed<=t+4*HOUR&&!(t<m.eatingUntil)
 }).sort((i,j)=>member(g.guard,i).fed-member(g.guard,j).fed)
 return {needs,stock:foodStock(g)}
}
function foodStock(g){
 const stock=Object.keys(meals).map(Number).filter(id=>g.inv[id]>0&&!isDrink(id))
 stock.sort((a,b)=>meals[b]-meals[a]||g.inv[b]-g.inv[a])
 return stock
}
// A family pot is already paid for. Never subtract those portions from
// Minh's inventory again. Snacks still come from actual surplus stock.
export function serve(g,id,t,house=false,allowance=null,batch=null){
 const auto=allowance!==null
 if(auto&&(!g.estate?.care||!Number.isInteger(allowance)||allowance<1))return false
 if(batch&&(!auto||!g.estate.kitchen?.portions.includes(batch)||batch.id!==id||!meals[id]))return false
 const {needs,stock}=rationPlan(g,t,house)
 if((!batch&&!stock.includes(id))||!needs.length)return false
 const count=Math.min(needs.length,batch?batch.count:g.inv[id],allowance??Infinity)
 if(!count)return false
 const hours=batch?10:Math.max(2,Math.min(12,Math.ceil(meals[id]/4)))
 const diners=needs.slice(0,count)
 // Serve those already awake before setting later slots for sleeping staff.
 const delay=i=>{
   const s=duty(g.guard,i,t)
   return s.resting?Math.max(0,s.next-22*60000-t):0
 }
 for(const i of diners.sort((a,b)=>delay(a)-delay(b))){
   const m=member(g.guard,i)
   reserve(g.guard,i,t,house?120000:20000)
   m.fed=Math.max(m.mealAt,m.fed)+hours*HOUR
   m.meal=id
   m.dining=house
 }
 if(batch)batch.count-=count
 else g.inv[id]-=count
 if(!auto)log(g.life,'Minh để phần theo ca · '+count+' phần ăn cho '+needs.slice(0,count).map(i=>crewNames[i]).join(', ')+'.')
 return count
}
