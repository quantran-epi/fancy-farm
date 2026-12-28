// Keep the six original watch slots stable for old saves and patrol routes. Meals come only from explicit transfers.
// One two-hour break in each eight-hour shift, staggered by two hours.
import {HOUR} from './climate.js'
import {meals,isDrink,log} from './life.js'
export const names=['Khải','Lâm','Sơn','Hải','Tuấn','Dũng']
export const staffNames=['Kiên','Tâm']
export const crewNames=[...names,...staffNames]
export const member=(b,i)=>i<names.length?b.team[i]:b.staff[i-names.length]
export const posts=['Chòi Tây','Chòi Đông Nam','Chòi Tây Nam','Đội tuần 1 · 3 chó','Chòi Đông Bắc','Đội tuần 2 · 3 chó']
// Original save IDs 0–3 are permanent. Tower order is a separate index.
export const sentries=[0,1,2,4],handlers=[3,5]
const cycle=8*HOUR,rest=2*HOUR
const offsets=[2,4,6,8,8,4,1,3]
export const isHandler=i=>handlers.includes(i)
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
 if(!b.rotation){
   // Saves made when the fourth post or second patrol was recruited later
   // can have overlapping breaks. Anchor every role to the household clock.
   const pending=[]
   for(let i=0;i<crewNames.length;i++){
     const m=member(b,i)
     m.breakAt=nextRest(b,i,m.joined??b.watchStart)
     if(isHandler(i)&&m.walked!=null)m.walkFrom=m.resumeAt??m.eatingUntil??t
     if(i<names.length&&m.eatingUntil>t){
       pending.push([i,Math.min(120000,m.eatingUntil-t)])
       m.eatingUntil=t
     }
   }
   // A previous bulk serving was already paid for. Stagger only the
   // remaining time and never debit it again on upgrade.
   for(const [i,length] of pending)reserve(b,i,t,length)
   b.rotation=1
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
export function duty(b,i,t){
 const m=member(b,i),age=t-m.breakAt
 const phase=age<0?age:age%cycle
 const resting=phase>=0&&phase<rest
 const queued=t<m.mealAt,eating=!queued&&t<m.eatingUntil,visiting=t<m.visitUntil
 const fed=queued?m.beforeMeal:m.fed,hungry=t>=fed
 const next=t+(phase<0?-phase:resting?rest-phase:cycle-phase)
 const active=t>=(m.joined??b.watchStart)&&!resting&&!visiting&&!eating
 return {hungry,resting,eating,queued,visiting,active,next,fed,elapsed:phase}
}
export function coverage(b,t){
 const on=i=>duty(b,i,t).active
 return {posts:sentries.filter(on),patrols:handlers.filter(on)}
}
// Project wall time onto the handler's working clock. Hunger never freezes
// the route. Scheduled pauses only subtract the part outside regular rest.
function onShift(m,t){
 const since=Math.max(0,t-m.breakAt)
 return t-Math.floor(since/cycle)*rest-Math.min(since%cycle,rest)
}
export function walked(b,t,i){
 const m=b.team[i],from=m.walkFrom??m.joined??b.watchStart
 const span=(start,end)=>Math.max(0,onShift(m,Math.min(t,end))-onShift(m,Math.max(from,start)))
 const visit=span(m.visitAt??from,m.visitUntil??from)
 const meal=span(Math.max(m.mealAt??from,m.visitUntil??from),m.eatingUntil??from)
 return (m.walked??0)+Math.max(0,onShift(m,t)-onShift(m,from)-visit-meal-(m.paused||0))
}
export function savePosition(b,i,t){
 if(!isHandler(i))return
 const m=member(b,i)
 m.walked=walked(b,t,i)
 m.walkFrom=t
 delete m.paused
}
// Only one extra sentry and one dog handler may leave at a time. When
// the other dog team sleeps, wait until it is physically back on duty.
function reserve(b,i,t,length){
 const m=member(b,i)
 savePosition(b,i,t)
 let start=t
 // Use the first gap, even if a sleeping teammate has a later reservation.
 const peers=i<names.length?(isHandler(i)?handlers:sentries).filter(j=>j!==i):[]
 for(;;){
   let next=start
   const shift=duty(b,i,start)
   if(shift.resting)next=Math.max(next,shift.next-22*60000)
   for(const j of peers){
     const peer=member(b,j)
     if(peer.eatingUntil>start&&peer.mealAt<start+length)next=Math.max(next,peer.eatingUntil)
     if(peer.visitUntil>start)next=Math.max(next,peer.visitUntil)
     if(isHandler(i)){
       const other=duty(b,j,start)
       if(other.resting)next=Math.max(next,other.next)
       else if(start+length>other.next)next=Math.max(next,other.next+rest)
     }
   }
   if(next===start)break
   start=next
 }
 m.mealAt=start
 m.eatingUntil=start+length
 m.beforeMeal=m.fed
}
export const committed=(g,i)=>i===6?!!g.guard.errand:i===7?!!(g.steward||g.estate?.priority):false
export function rationPlan(g,t,house=false){
 const needs=(house?crewNames:names).map((_,i)=>i).filter(i=>{
   const m=member(g.guard,i)
   return !committed(g,i)&&m.fed<=t+4*HOUR&&!(t<m.eatingUntil)
 }).sort((i,j)=>member(g.guard,i).fed-member(g.guard,j).fed)
 return {needs,stock:foodStock(g)}
}
function foodStock(g){
 const stock=Object.keys(meals).map(Number).filter(id=>g.inv[id]>0&&!isDrink(id))
 stock.sort((a,b)=>meals[b]-meals[a]||g.inv[b]-g.inv[a])
 return stock
}
// An assigned steward may only supply the six guards, within the checked
// surplus for this dish. Manual servings can also include Kiên and Tâm.
export function serve(g,id,t,house=false,allowance=null){
 const auto=allowance!==null
 if(auto&&(!g.estate?.care?.enabled||!Number.isInteger(allowance)||allowance<1))return false
 const {needs,stock}=rationPlan(g,t,house&&!auto)
 if(!stock.includes(id)||!needs.length)return false
 const count=Math.min(needs.length,g.inv[id],allowance??Infinity)
 const hours=Math.max(2,Math.min(12,Math.ceil(meals[id]/4)))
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
 g.inv[id]-=count
 if(!auto)log(g.life,'Minh để phần theo ca · '+count+' phần ăn cho '+needs.slice(0,count).map(i=>crewNames[i]).join(', ')+'.')
 return count
}
