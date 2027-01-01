// Tâm tends staggered rows of rice and vegetables reserved for the kitchen.
// Only ripe rows yield food, using the same hydrated hours as Minh's plots.
import {meeting} from './watch.js'
import {DAY,HOUR,OFFSET,localDay,minuteOf} from './climate.js'
import {advancePlot,items,crafts,recipeIndex,station,duration} from './farm.js'
import {herds} from './herds.js'
import {freeStock,reserveDays,feedReserve,farmOutlook} from './provisions.js'
import {syncPower} from './power.js'
import {syncGuard} from './defense.js'
import {log,eat,syncLife} from './life.js'
import {shareMeals} from './mess.js'

const minute=60000,lead=20*minute
const rice=52
export const targetPots=reserveDays*3
const vegetables=[24,58,70,25,3,66,61,59,22,57,2,0,4,21,54,68,65,63,23,5]
export const menu=[18,35,163,99,19,161,109,165,28,164,11,100,166,36,37,108,13,119,103,31,27,39]
export function mealAfter(t){
 const start=localDay(t)*DAY-OFFSET
 return start+([7,12,18,31].find(h=>start+h*HOUR>t))*HOUR
}
export function openKitchen(g,t){
 const e=g.estate
 if(e.kitchen)return false
 // Old saves might still have a porter on the way. No stock changed
 // before delivery, and previously delivered portions stay with the team.
 if(g.steward?.key==='supper'){g.steward=null;e.next=t}
 e.care??={served:0,cleaned:0}
 delete e.care.enabled
 delete e.care.waiting
 e.care.tidyAt=t+2*HOUR
 const rows=[]
 for(const id of [rice,...vegetables]){
   const n=id===rice?17:2,duration=items[id][2]*DAY
   for(let i=0;i<n;i++)rows.push({id,duration,grown:Math.ceil(duration*(i+1)/n),last:t,wetUntil:t+DAY,wet:true})
 }
 e.kitchen={rows,stores:{},spent:{},gardenAt:t+minute,next:t,due:mealAfter(t-HOUR),portions:[],recent:[],cooked:0,harvests:0}
 // Prepared soup belongs to a new home only. Consume it through the
 // normal service queue, with the same shift handovers as a cooked pot.
 if(g.starterMeals){
   e.kitchen.portions.push({id:35,count:g.starterMeals,at:t})
   delete g.starterMeals
 }
 e.next=Math.min(e.next??t,t)
 return true
}
// Recheck once supplies actually move, even between kitchen rounds.
function checkExtraMeal(g,t){
 const k=g.estate.kitchen
 if(!k.plate&&!k.pot&&g.life.hunger<=35)k.next=Math.min(k.next,t)
}
export function supplyGarden(g,t){
 const k=g.estate.kitchen
 for(const p of k.rows){
   advancePlot(p,t)
   if(p.grown>=p.duration){
     const id=p.id
     k.stores[id]=(k.stores[id]||0)+3
     p.grown=0;k.harvests++
     // Surplus produce goes back to the personal pantry and feed stores.
     if(k.stores[id]>(id===rice?targetPots+3:9)){k.stores[id]-=3;g.inv[id]+=3}
   }
   p.last=t;p.wet=true;p.wetUntil=t+DAY
 }
 k.gardenAt=t+12*HOUR
 checkExtraMeal(g,t)
 return true
}
// One rice crate plus a recipe makes a family pot. Prefer a different
// dish each time. Never draw animal feed from the main inventory.
function options(g,k=g.estate.kitchen,stock=freeStock(g),forecast=false){
 const orders=[]
 for(const id of menu){
   const i=recipeIndex.get(id),machine=station(i)
   const a=g.life.activity
   if(!forecast&&(g.queues[machine].length||a?.pending&&a.key==='cook'&&station(a.recipe)===machine))continue
   const needs={...crafts[i][1],[rice]:1},bill=[]
   for(const [key,n] of Object.entries(needs)){
     const part=+key,fromGarden=Math.min(k.stores[part]||0,n),rest=n-fromGarden
     if(rest&&(stock[part]<=rest||herds.some(h=>h.foods.includes(part))))break
     bill.push({part,fromGarden,rest})
   }
   if(bill.length===Object.keys(needs).length)orders.push({id,i,machine,bill})
 }
 return orders.sort((a,b)=>k.recent.indexOf(a.id)-k.recent.indexOf(b.id))
}
// Estimate family pots from ingredients on hand, using Mai's real menu,
// inventory exclusions and rotation. A paid pot is counted only once.
// Cooking time, electricity and upcoming crops are separate live signals.
export function kitchenReserve(g,stores=g.estate.kitchen.stores){
 const k=g.estate.kitchen,stock=freeStock(g)
 const plan={stores:{...stores},recent:k.recent}
 let pots=k.pot?1:0
 while(pots<targetPots&&plan.stores[rice]){
   const choice=options(g,plan,stock,true)[0]
   if(!choice)break
   for(const {part,fromGarden,rest} of choice.bill){
     if(fromGarden)plan.stores[part]-=fromGarden
     stock[part]-=rest
   }
   plan.recent=[...plan.recent.filter(n=>n!==choice.id),choice.id]
   pots++
 }
 return pots
}
// Tâm reconciles the two household inventories between trips. Actual
// feeding still requires a trip to the pen. Never open a camp's stock.
export function balanceStores(g,t){
 const e=g.estate,{stores}=e.kitchen
 const {span,stock,short}=feedReserve(g,t)
 function move(id,n,i){
   stores[id]=(stores[id]||0)-n
   g.inv[id]+=n
   const text=n>0?'Tâm chuyển '+n+' '+items[id][0].toLowerCase()+' từ bếp cho đàn '+herds[i].name+'.':
     'Tâm bổ sung '+(-n)+' thùng lúa từ kho cho bếp.'
   e.transfer={at:t,text}
   checkExtraMeal(g,t)
   log(g.life,text,t)
   return true
 }
 // Only use rice left after the full week of animal meals.
 if(!short){
   const n=Math.min(3-(stores[rice]||0),stock[rice])
   return n>0&&move(rice,-n)
 }
 // Plant first. Bridge a gap in the next day only when no standing
 // crop will cover it in time. The next round replays the updated stock.
 if(span>DAY)return false
 const risk=span?farmOutlook(g,t).risk:null
 for(const i of short){
   if(risk&&!risk.some(r=>r.i===i&&r.at<=t+span))continue
   const h=herds[i]
   for(const id of h.foods){
     const n=h.qty-stock[id],left=(stores[id]||0)-n
     const floor=id===rice?(span?targetPots:3):(span?3:1)
     if(n<=0||left<floor)continue
     // Keep every projected pot for advance transfers. When an animal
     // is already hungry, protect at least the next day's family meals.
     const keep=Math.min(kitchenReserve(g),span?targetPots:3)
     if(kitchenReserve(g,{...stores,[id]:left})<keep)continue
     return move(id,n,i)
   }
 }
 return false
}
export function choices(g){return options(g).map(o=>o.id)}
function startPot(g,t,id,due){
 const k=g.estate.kitchen
 if(k.pot||g.power.cut)return false
 const choice=options(g).find(o=>id==null||o.id===id)
 if(!choice)return false
 const {machine,i,bill}=choice
 for(const {part,fromGarden,rest} of bill){
   if(fromGarden)k.stores[part]-=fromGarden
   if(rest){g.inv[part]-=rest;k.spent[part]=(k.spent[part]||0)+rest}
 }
 const end=t+duration(g,i)
 g.queues[machine].push({id:choice.id,start:t,end,chef:true})
 k.pot={id:choice.id,machine,due}
 k.recent=[...k.recent.filter(n=>n!==choice.id),choice.id]
 delete k.wait
 return true
}
export function storePlate(g,at){
 const k=g.estate?.kitchen
 if(!k?.plate||k.plate.at!==at||g.life.activity?.plateAt===at)return false
 g.inv[k.plate.id]++
 k.plate=null
 return true
}
export function orderDish(g,id,t){
 const k=g.estate.kitchen,m=minuteOf(t)%1440
 if(chefAway(g)||meeting(g.guard,14,t)||m<320||m>=1270||k.pot||k.plate||!menu.includes(id))return false
 syncGuard(g,t);syncPower(g,t)
 const scheduled=t>=k.due-lead
 if(!startPot(g,t,id,t))return false
 if(scheduled)k.due=mealAfter(t+lead)
 k.next=Math.min(k.next,g.queues[k.pot.machine][0].end)
 return true
}
function setTable(g,t){
 const k=g.estate.kitchen,{id}=k.pot
 // Never replace a plate between Minh accepting and reaching the table.
 if(k.plate&&g.life.activity?.plateAt===k.plate.at&&g.life.activity.pending)return false
 // An unclaimed dish becomes a staff portion. Keep the latest two pots.
 if(k.plate)k.portions.push({id:k.plate.id,count:1,at:t})
 k.plate={id,at:t}
 k.portions.unshift({id,count:14,at:t})
 k.portions=k.portions.filter(b=>t-b.at<DAY).slice(0,3)
 k.cooked++;k.pot=null
 if(k.autoServe===false)log(g.life,'Mai mời lão đại dùng bữa · '+items[id][0]+'.',t)
 return true
}
// Only Minh's paid portion is eligible. Keep it on the same clock as
// the stove so an offline catch-up serves each meal at most once.
export const serviceTime=9000
export function setService(g,on,t){
 const k=g.estate.kitchen
 k.autoServe=on
 if(k.plate)delete k.plate.serving
 k.next=Math.min(k.next,t)
}
function serveMinh(g,t){
 const k=g.estate.kitchen,p=k.plate
 if(!p||k.autoServe===false)return false
 const l=g.life,m=minuteOf(t)%1440
 const available=!meeting(g.guard,14,t)&&!l.activity&&!(l.table?.until>t)&&!k.pot&&m>=320&&m<1290
 if(available)syncLife(g,t)
 if(!available||l.hunger>80){
   if(p.serving==null)return false
   delete p.serving
   return true
 }
 if(p.serving==null){
   if(m>=1289)return false
   p.serving=t
   return true
 }
 if(t<p.serving+serviceTime)return false
 if(!eat(g,p.id,items[p.id][0],false,p.at,true)){
   delete p.serving
   return false
 }
 k.lastService={id:p.id,at:t}
 return true
}
function step(g,t){
 const k=g.estate.kitchen
 // Resolve raids before changing hunger, and bill the old appliance
 // queue through this instant before starting or removing a job.
 syncGuard(g,t)
 syncPower(g,t)
 if(meeting(g.guard,14,t)){
   k.next=g.guard.rally.until
   return false
 }
 let next=t+10*minute,changed=false
 const m=minuteOf(t)%1440,awake=m>=320&&m<1290
 if(k.pot){
   const p=k.pot,q=g.queues[p.machine],job=q[0]
   if(!p.ready&&job?.chef&&job.end<=t){
     q.shift();p.ready=true;p.due=Math.max(p.due,t+8000);changed=true
   }
   if(p.ready&&t>=p.due&&awake)changed=setTable(g,t)||changed
   else if(!p.ready&&job?.end>t)next=Math.min(next,job.end)
   else if(p.due>t)next=Math.min(next,p.due)
 }
 // On a depleted save, don't wait until tomorrow's breakfast. Pay for
 // one extra pot on the normal stove without moving the next mealtime.
 if(!k.pot&&!k.plate&&awake&&m<1270&&k.due-t>HOUR&&k.autoServe!==false&&
    !g.life.activity&&!(g.life.table?.until>t)&&!(k.lastService?.at>t-2*HOUR)){
   syncLife(g,t)
   if(g.life.hunger<=35&&startPot(g,t,null,t)){
     log(g.life,'Mai chuẩn bị bữa phụ cho lão đại · '+items[k.pot.id][0]+'.',t)
     next=Math.min(next,g.queues[k.pot.machine][0].end)
     changed=true
   }
 }
 if(!k.pot&&t>=k.due-lead){
   if(t>k.due+2*HOUR){k.due=mealAfter(t);delete k.wait}
   else if(awake&&startPot(g,t,null,k.due)){
     k.due=mealAfter(k.due)
     next=Math.min(next,g.queues[k.pot.machine][0].end)
     changed=true
   }else{
     k.wait=g.power.cut?'Chờ điện':'Chờ nguyên liệu hoặc máy trống'
     next=Math.min(next,t+minute)
   }
 }
 if(k.due-lead>t)next=Math.min(next,k.due-lead)
 if(serveMinh(g,t))changed=true
 if(k.plate&&k.autoServe!==false&&awake){
   const start=k.plate.serving
   next=Math.min(next,start==null?t+minute:start+serviceTime)
 }
 if(shareMeals(g,t))changed=true
 k.next=next
 return changed
}
// A local interruption never becomes a saved order or a shift in the
// public roster. The appliance queue still runs on its own power clock.
const away=new WeakSet()
export const chefAway=g=>away.has(g.estate?.kitchen)
export function pauseChef(g){
 const k=g.estate.kitchen
 if(away.has(k))return false
 away.add(k)
 // Put down an offered portion. Never eat it on Minh's behalf while away.
 if(k.plate)delete k.plate.serving
 return true
}
export function resumeChef(g,t){
 const k=g.estate.kitchen
 if(away.delete(k))k.next=t
}
export function syncKitchen(g,until){
 const k=g.estate.kitchen
 if(away.has(k))return false
 let changed=false
 while(k.next<=until)if(step(g,k.next))changed=true
 return changed
}
