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
export const isHandler=i=>handlers.includes(i)
export function initWatch(b,t){
 b.watchStart??=t
 b.team??=[]
 while(b.team.length<names.length){
   const i=b.team.length
   // The second handler rests four hours apart from Hải.
   b.team.push({joined:t,fed:t+(5+i%4)*HOUR,breakAt:t+[2,4,6,8,8,4][i]*HOUR})
 }
 // Do not charge the two new diners for time before this update.
 b.staff??=staffNames.map((_,i)=>({joined:t,fed:t+(3+i)*HOUR,breakAt:t+(1+2*i)*HOUR}))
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
 const phase=age<0?age:age%(8*HOUR)
 const resting=phase>=0&&phase<2*HOUR
 const hungry=t>=m.fed,eating=t<m.eatingUntil,visiting=t<m.visitUntil
 const next=t+(phase<0?-phase:resting?2*HOUR-phase:8*HOUR-phase)
 return {hungry,resting,eating,visiting,active:!visiting&&t>=(m.joined??b.watchStart)&&!hungry&&!resting&&!eating,next,fed:m.fed,elapsed:phase}
}
// Count only duty time between two waypoints. A meal can overlap both a
// hunger pause and a scheduled break. Integrate their union just once.
function onShift(m,t){
 const since=Math.max(0,t-m.breakAt)
 return t-Math.floor(since/(8*HOUR))*2*HOUR-Math.min(since%(8*HOUR),2*HOUR)
}
export function walked(b,t,i){
 const m=b.team[i],until=Math.min(t,m.fed)
 if(m.walked!=null)return m.walked+Math.max(0,onShift(m,until)-onShift(m,m.resumeAt??m.eatingUntil))
 // Preserve the position in saves made before the first waypoint.
 return Math.max(0,onShift(m,until)-(m.joined??b.watchStart)-(m.paused||0)+Math.max(0,(m.eatingUntil||0)-t))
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
export function serve(g,id,t,house=false){
 const {needs,stock}=rationPlan(g,t,house)
 if(!stock.includes(id)||!needs.length)return false
 const count=Math.min(needs.length,g.inv[id])
 const hours=Math.max(2,Math.min(12,Math.ceil(meals[id]/4)))
 for(const i of needs.slice(0,count)){
   const m=member(g.guard,i)
   if(isHandler(i))m.walked=walked(g.guard,t,i)
   delete m.paused
   m.fed=Math.max(t,m.fed)+hours*HOUR
   m.eatingUntil=t+(house?120000:20000);m.meal=id
   m.dining=house
   m.resumeAt=Math.max(m.eatingUntil,m.visitUntil||0)
 }
 g.inv[id]-=count
 log(g.life,'Minh chia '+count+' phần ăn cho '+needs.slice(0,count).map(i=>crewNames[i]).join(', ')+'.')
 return count
}
