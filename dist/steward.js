// Commands are durable, finite jobs. Tâm never borrows Minh's activity
// slot. Walking, work and the trip back all use the same real clock.
import {recipeIndex,recipeNeeds,station,duration,appleSeason,items,seeds,animalState,grow,feed,milk,plant,water,harvest} from './farm.js'
import {herds,syncFlocks,incubate,butcher,atBarn,stall,pondId} from './herds.js'
import {HOUR,minuteOf} from './climate.js'
import {pickSeed,freeStock,nextFeed,stockKey} from './provisions.js'
import {duty,member,meeting} from './watch.js'
import {log,eat,syncLife} from './life.js'
import {lodge,pen,penGate,aisle,orchard,east} from './yard-plan.js'
import {openKitchen,syncKitchen,supplyGarden,balanceStores,chefAway,mealAfter,serviceTime} from './kitchen.js'
import {ingredients,flexibleFish} from './catalog.js'
import {fishCount} from './lake.js'
import {syncPower} from './power.js'
import {syncGuard} from './defense.js'
import {syncRescue} from './rescue.js'
import {settleErrand,supplyShift} from './errands.js'
import {finishRound} from './mess.js'

export const homeSpot=[lodge.x,lodge.door+.099]
const pathOut=[homeSpot,[lodge.x,lodge.step],[1.57,-2.19]]
const gate=[.34,-1.56],door=[-.31,-3.46],inside=[0,4.44]
export const bedCenter=i=>[[-3.23,-1.37,1.97,3.83][i%4],.4+1.86*Math.floor(i/4)]
const garden=['sow','water','reap']
const names={fruit:'Hái táo',sow:'Gieo và tưới',water:'Tưới cây',reap:'Thu hoạch',feed:'Cho ăn',collect:'Thu sản phẩm',incubate:'Ấp trứng',butcher:'Làm thịt'}
const ordered=[0,1,2,3,7,6,5,4,8,9,10,11]
export function availableBeds(g,key){
 return ordered.filter(i=>{
   const p=g.plots[i]
   return key==='sow'?p===null:key==='water'?p&&!p.wet&&p.grown<p.duration:key==='reap'&&p&&p.grown>=p.duration
 })
}
function eligible(g,key,id,food,t){
 const h=herds[id],f=g.flocks[id]
 if(!h||!f)return false
 if(key==='collect')return h.item!=null&&animalState(g,id,t).status==='ready'
 if(key==='feed')return h.foods.includes(food)&&g.inv[food]>=h.qty&&animalState(g,id,t).status==='hungry'
 if(key==='incubate')return h.hatch&&!f.due&&g.inv[h.item]>0
 return key==='butcher'&&f.adults>2
}
function positions(key,id){
 if(atBarn(id)){
   const {side,z}=stall(id)
   return [[...pathOut,door],[inside,[0,z],[side*.756,z]],side*Math.PI/2]
 }
 if(id===pondId)return [[...pathOut,gate,[.34,5.51],[4.7,5.32],[5.9,4.9],[7.2,4.1],[6.75+east,3.75],[6.624+east,2.919]],null,Math.PI]
 const cow=id===1,meal=key==='feed'
 const point=(cow?(meal?pen.feedCow:pen.milk):(meal?pen.feedHen:pen.eggs)).slice(0,2)
 return [[...pathOut,gate,[-5.3,-1.42],penGate,[aisle,penGate[1]],[aisle,point[1]],point],null,cow?-.81:key==='collect'?3.065:-1.19]
}
function walk(job,route,barn=false){
 for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],[u,v]=route[i],length=Math.hypot(u-x,v-z)
   if(length<.01)continue
   const start=job.end
   job.end+=Math.ceil(length*533)
   job.steps.push({x,z,u,v,a:Math.atan2(u-x,v-z),barn,start,end:job.end})
 }
}
function work(job,at,a,key,extra={}){
 const start=job.end
 job.end+=job.care?7200:key==='collect'?4400:key==='butcher'?5250:2900
 job.steps.push({x:at[0],z:at[1],a,start,end:job.end,key,...extra})
 job.total++
}
function giveOrder(g,{key,id,food,confirmed=false,auto=false,forDish},t=Date.now()){
 if(g.steward||!Object.hasOwn(names,key))return false
 const job={key,id,food,auto,steps:[],end:t,total:0,done:0,skipped:0,index:0}
 if(garden.includes(key)){
   const beds=availableBeds(g,key).filter(i=>!auto||!reserved(g,i))
   if(!beds.length||key==='sow'&&!auto&&!seeds.includes(id))return false
   job.title=names[key]+(key==='sow'&&!auto?' '+items[id][0].toLowerCase():'')+' · '+beds.length+' ô'
   let pos=gate
   walk(job,[...pathOut,gate])
   for(const field of beds){
     const [x,z]=bedCenter(field),a=Math.sign(x)*Math.PI/2
     const at=[x-Math.sign(x)*.702,z]
     walk(job,[pos,[pos[0],z],at])
     const crop=key==='sow'?(auto?requestedSeed(g,job.steps)??pickSeed(g,t,job.steps):id):g.plots[field].id
     work(job,at,a,key,{field,crop})
     if(key==='sow')work(job,at,a,'water',{field,crop})
     pos=at
   }
   walk(job,[pos,[gate[0],pos[1]],gate,...pathOut.slice().reverse()])
 }else if(key==='fruit'){
   if(g.fruit>t)return false
   const route=[...pathOut,gate,[-5.3,-1.42],orchard.slice(0,2)]
   job.title=names.fruit
   walk(job,route);work(job,route.at(-1),orchard[2],key);walk(job,route.reverse())
 }else{
   if(!Number.isInteger(id)||!eligible(g,key,id,food,t)||key==='butcher'&&confirmed!==true)return false
   const h=herds[id]
   job.confirmed=confirmed===true&&!auto
   if(forDish!=null)job.forDish=forDish
   job.title=(key==='collect'?h.verb:names[key])+' · '+h.name
   const [yard,barn,yaw]=positions(key,id)
   walk(job,yard)
   if(barn)walk(job,barn,true)
   work(job,(barn??yard).at(-1),yaw,key,{barn:!!barn,adults:g.flocks[id].adults})
   if(barn)walk(job,barn.reverse(),true)
   walk(job,yard.reverse())
 }
 g.steward=job
 return true
}
function planRound(g,t){
 const {care:c,kitchen:k}=g.estate
 if(t>=k.gardenAt){
   const job={key:'pantry',title:'Chăm ruộng lúa và luống rau bếp',auto:true,steps:[],end:t,total:0,done:0,skipped:0,index:0}
   const route=[...pathOut,gate,[.34,5.92],[2.42,5.92]]
   walk(job,route)
   work(job,route.at(-1),Math.PI,'water',{pantry:true})
   walk(job,route.reverse())
   g.steward=job
   return true
 }
 if(t<c.tidyAt)return false
 const key='linen',title='Dọn phòng và thay khăn'
 const job={key,title,auto:true,care:true,steps:[],end:t,total:0,done:0,skipped:0,index:0}
 // Fresh linens are already inside the lodge.
 work(job,homeSpot,Math.PI,key,{room:true})
 g.steward=job
 return true
}
// Raise one replacement beyond the founding flock. Keep an egg
// for the kitchen and respect any meal already being prepared.
function needsEgg(g,id){
 const h=herds[id],f=g.flocks[id]
 return h.hatch&&!f.due&&f.adults+f.young.length<=h.count&&freeStock(g)[h.item]>1
}
function complete(g,job,step){
 const {key,field,crop,end:t}=step,{id,food}=job
 if(step.pantry)return supplyGarden(g,t)
 if(job.care)return finishRound(g,key,t)
 if(job.auto&&busyWith(g,step,job))return false
 if(key==='fruit'){
   if(g.fruit>t)return false
   g.inv[8]+=3;g.fruit=t+appleSeason
   return true
 }
 if(key==='sow'){
   job.planted=plant(g,field,crop,t)?field:null
   return job.planted===field
 }
 if(key==='water'){
   if(job.key==='sow'&&job.planted!==field||g.plots[field]?.id!==crop)return false
   return water(g,field,t)||g.plots[field].wet
 }
 if(key==='reap')return g.plots[field]?.id===crop&&harvest(g,field,t)
 syncFlocks(g,t)
 if(!eligible(g,key,id,food,t))return false
 if(key==='collect')return milk(g,id,t)
 if(key==='feed')return (!job.auto||freeStock(g)[food]>=herds[id].qty)&&feed(g,id,t,food)
 if(key==='incubate')return (!job.auto||needsEgg(g,id))&&incubate(g,id,t)
 return key==='butcher'&&job.confirmed===true&&!job.auto&&g.flocks[id].adults===step.adults&&butcher(g,id,'Tâm',t)
}
function advanceJob(g,t){
 const job=g.steward
 if(!job)return
 let changed=false
 while(job.index<job.steps.length&&job.steps[job.index].end<=t){
   const step=job.steps[job.index++]
   if(!step.key)continue
   syncMeals(g,step.end)
   if(complete(g,job,step)){
     job.done++
     if(step.key==='butcher'&&job.forDish!=null){
       const {meat,portions}=herds[job.id],k=g.estate.kitchen
       g.inv[meat]-=portions
       k.stores[meat]=(k.stores[meat]||0)+portions
     }
     cookWaiting(g,step.end)
   }
   else job.skipped++
   changed=true
 }
 if(job.index===job.steps.length){
   const report=job.title+' · Xong '+job.done+'/'+job.total+(job.skipped?' · Bỏ qua '+job.skipped+' việc do tình trạng đã đổi':'')
   if(!job.auto)log(g.life,'Tâm báo cáo lão đại · '+report,job.end)
   g.estate.last=report
   g.steward=null
   return report
 }
 return changed
}
function dismiss(g,t){
 const job=g.steward
 if(!job||job.cancelled)return false
 // Anything already delivered stays delivered. Retrace only the walk,
 // including the partial segment where the order was revoked.
 const pose=stewardPose(g,t),current=job.steps[job.index]
 const back={...job,steps:[],index:0,end:t,total:job.done,cancelled:true,title:'Đã dừng · '+job.title}
 if(!current.key)walk(back,[[pose.x,pose.z],[current.x,current.z]],current.barn)
 for(let i=job.index-1;i>=0;i--){
   const s=job.steps[i]
   if(!s.key)walk(back,[[s.u,s.v],[s.x,s.z]],s.barn)
 }
 g.steward=back.steps.length?back:null
 return true
}
// The beds are boxes of soil. Step up on the rim instead of wading through.
const ramp=v=>{v=Math.max(0,Math.min(1,v/.2));return v*v*(3-2*v)}
export function bedStep(x,z){
 let y=0
 for(let i=0;i<12;i++){const [u,v]=bedCenter(i);y=Math.max(y,.2*ramp(.88-Math.abs(x-u))*ramp(.95-Math.abs(z-v)))}
 return y
}
export function stewardPose(g,t){
 const job=g.steward
 let i=job?.index
 while(job&&job.steps[i]?.end<=t)i++
 const s=job?.steps[i]
 if(!s)return {room:true,key:'standby',x:homeSpot[0],z:homeSpot[1],a:0,step:0}
 // Turn on the spot over a few steps, never in one frame.
 const before=job.steps[i-1]?.a??s.a,turn=Math.min(1,(t-s.start)/300),way=s.a-before
 const a=before+Math.atan2(Math.sin(way),Math.cos(way))*turn*turn*(3-2*turn)
 if(s.key)return {...s,a,y:s.barn||s.room?0:bedStep(s.x,s.z),age:(t-s.start)/1000,left:(s.end-t)/1000,id:s.crop??job.id,food:job.food,step:0}
 const f=Math.max(0,(t-s.start)/(s.end-s.start))
 const x=s.x+f*(s.u-s.x),z=s.z+f*(s.v-s.z)
 return {x,z,y:s.barn?0:bedStep(x,z),a,barn:s.barn,step:Math.sin(t*.012)}
}

// A bed or pen being worked by Minh has priority over routine maintenance.
function reserved(g,i){
 const a=g.life.activity
 return a&&(a.field===i||a.fields?.includes(i))
}
function busyWith(g,step,job){
 if(step.field!=null)return reserved(g,step.field)
 const a=g.life.activity
 if(!a)return false
 if(job.key==='fruit')return a.key==='fruit'
 return ['milk','eggs','feedCow','feedHen','barnFeed','barnCollect','butcher','incubate'].includes(a.key)&&a.id===job.id
}
// Only the following non-destructive chores are eligible for automation.
// No random catch-up, trade, slaughter or use of Minh's personal action slot.
function planChores(g,t){
 syncFlocks(g,t);grow(g,t)
 const run=(key,id,food)=>giveOrder(g,{key,id,food,auto:true},t)
 if(run('water')||run('reap'))return true
 for(const i of herds.keys()){
   if(!busyWith(g,{},{id:i})&&run('collect',i))return true
 }
 for(const {i,food} of nextFeed(g,t)){
   if(!busyWith(g,{},{id:i})&&run('feed',i,food))return true
 }
 if(g.life.activity?.key!=='fruit'&&run('fruit'))return true
 if(run('sow'))return true
 // Leave the next trip to food distribution until every trough is served.
 if(g.animals.some(end=>!end))return false
 for(const i of herds.keys()){
   if(needsEgg(g,i)&&!busyWith(g,{},{id:i})&&run('incubate',i))return true
 }
 return false
}
// Enlist once when this garden is first opened with a steward. Never
// backdate a new employee across the lifetime of an older save.
export function enlist(g,t=Date.now()){
 g.estate??={enabled:true,next:t,last:'',priority:null}
 return syncSteward(g,t)
}
export function syncSteward(g,t=Date.now()){
 const e=g.estate
 if(!e)return false
 // Never replay new deliveries over the lifetime of a pre-automation save.
 const replay=g.guard.supplyHour!=null
 g.guard.supplyHour??=Math.floor(t/HOUR)
 let changed=openKitchen(g,t)
 // A hand delivery, cancelled order or newly vacated bed can unblock
 // a sleeping steward between hourly rounds.
 if(!g.steward&&e.next>t){
   if(e.enabled&&e.idleKey&&e.idleKey!==stockKey(g))e.next=t
 }
 while(true){
   if(g.steward){
     const end=g.steward.end
     if(advanceJob(g,t))changed=true
     if(g.steward)break
     e.next=end
   }
   if(e.next>t)break
   if(syncMeals(g,e.next,replay))changed=true
   if(e.priority){
     const order=e.priority
     e.priority=null
     if(giveOrder(g,order,e.next)){changed=true;continue}
     e.last='Đã bỏ qua lệnh vì tình trạng đàn hoặc kho đã thay đổi.'
     changed=true
   }
   // Finish accepted orders first. On an empty stomach Tâm still keeps
   // essential farm care running, then returns to the dining room.
   const shift=duty(g.guard,7,e.next),m=member(g.guard,7)
   if(shift.resting||shift.visiting||shift.eating){
     e.next=Math.max(shift.resting?shift.next:0,m.visitUntil||0,m.eatingUntil||0)
     continue
   }
   if(planRound(g,e.next)){changed=true;continue}
   const round=Math.min(e.care.tidyAt,e.kitchen.gardenAt)
   if(!e.enabled){e.next=round;continue}
   if(planChores(g,e.next)||balanceStores(g,e.next)){delete e.idleKey;changed=true;continue}
   e.idleKey=stockKey(g)
   // Rest until a biological deadline, a dry bed, or the next hourly round.
   const deadlines=[g.fruit,...g.animals]
   for(const p of g.plots)if(p)deadlines.push(p.wetUntil,p.last+p.duration-p.grown)
   e.next=Math.min(round,(Math.floor(e.next/HOUR)+1)*HOUR,...deadlines.filter(d=>d>e.next))
 }
 return syncMeals(g,t,replay)||changed
}
export function setAutomatic(g,on,t=Date.now()){
 syncSteward(g,t)
 const e=g.estate
 e.enabled=!!on;e.next=t
 if(!on&&g.steward?.auto&&!g.steward.care&&g.steward.key!=='pantry')dismiss(g,t)
 syncSteward(g,t)
}
export function cancelOrder(g,t=Date.now()){
 syncSteward(g,t)
 g.estate.priority=null
 if(g.steward&&!g.steward.auto)dismiss(g,t)
}
// Manual requests take priority. Only a separately confirmed order can
// remove one adult. The herd and food are checked once more at the pen.
export function orderSteward(g,{key,id,food,confirmed=false,forDish},t=Date.now()){
 syncSteward(g,t)
 const e=g.estate
 if((g.guard.rally?.id===7&&t<g.guard.rally.until)||duty(g.guard,7,t).eating||!e||e.priority||g.steward&&!g.steward.auto||!Object.hasOwn(names,key))return false
 if(key==='butcher'&&confirmed!==true)return false
 if(garden.includes(key)){
   if(!availableBeds(g,key).length||key==='sow'&&!seeds.includes(id))return false
 }else if(key==='fruit'?g.fruit>t:!Number.isInteger(id)||!eligible(g,key,id,food,t))return false
 const order={key,id,food,confirmed:confirmed===true}
 if(forDish!=null){
   if(key!=='butcher'||e.kitchen.waiting!==forDish||!missingDish(g,forDish)[herds[id].meat])return false
   order.forDish=forDish
 }
 if(g.steward){
   dismiss(g,t)
   if(g.steward){e.priority=order;return true}
 }
 return giveOrder(g,order,t)
}

// A family pot costs the recipe plus one rice crate. Prep batches go to stock.
function dishBill(g,id){
 const stock=freeStock(g),k=g.estate.kitchen,req={...recipeNeeds({inv:stock},recipeIndex.get(id))}
 if(!ingredients.has(id))req[52]=(req[52]||0)+1
 const missing={},bill=[]
 for(const [key,n] of Object.entries(req)){
   const part=+key,take=Math.min(n,k.stores[part]||0),rest=n-take
   const have=part===9&&flexibleFish.has(id)?fishCount({inv:stock}):stock[part]
   if(rest>have)missing[part]=rest-have
   bill.push({part,take,rest})
 }
 return {bill,missing}
}
export function missingDish(g,id){return dishBill(g,id).missing}
function requestedSeed(g,steps){
 const id=g.estate.kitchen.waiting
 if(id==null)return
 return Object.keys(missingDish(g,id)).map(Number).find(n=>seeds.includes(n)&&
   !g.plots.some(p=>p?.id===n)&&!steps.some(s=>s.crop===n))
}
function cookWaiting(g,t){
 const k=g.estate.kitchen,id=k.waiting,i=recipeIndex.get(id)
 if(i==null||k.pot||chefAway(g)||meeting(g.guard,14,t))return false
 const m=minuteOf(t)%1440,machine=station(i),prep=ingredients.has(id),a=g.life.activity
 if(m<320||m>=1270||!prep&&k.plate||g.queues[machine].length||
    a?.pending&&a.key==='cook'&&station(a.recipe)===machine)return false
 const {bill,missing}=dishBill(g,id)
 if(Object.keys(missing).length||syncPower(g,t).cut)return false
 for(const {part,take,rest} of bill){
   if(take)k.stores[part]-=take
   if(rest){g.inv[part]-=rest;k.spent[part]=(k.spent[part]||0)+rest}
 }
 const end=t+duration(g,i)
 g.queues[machine].push({id,start:t,end,chef:!prep})
 if(!prep){
   k.pot={id,machine,due:t}
   k.recent=[...k.recent.filter(n=>n!==id),id]
   if(t>=k.due-1200000)k.due=mealAfter(t+1200000)
   k.next=Math.min(k.next,end)
 }
 delete k.waiting
 return true
}
export function askMai(g,id,t){
 if(!recipeIndex.has(id))return false
 syncSteward(g,t)
 const k=g.estate.kitchen
 if(k.pot||k.plate&&!ingredients.has(id))return false
 if(k.waiting!=null){
   if(!ingredients.has(id)||!missingDish(g,k.waiting)[id])return false
   const waiting=k.waiting
   k.waiting=id
   const ok=cookWaiting(g,t)
   k.waiting=waiting
   return ok
 }
 k.waiting=id
 cookWaiting(g,t)
 return true
}
export function cancelDish(g,id,t){
 syncSteward(g,t)
 const e=g.estate,k=e.kitchen
 if(id==null||k.waiting!==id)return false
 delete k.waiting
 if(e.priority?.forDish===id)e.priority=null
 if(g.steward?.forDish===id&&!g.steward.done)dismiss(g,t)
 return true
}
export function bringDish(g,at,t){
 syncSteward(g,t)
 const k=g.estate.kitchen,p=k.plate,m=minuteOf(t)%1440
 if(!p||p.at!==at||p.bring!=null||p.serving!=null||g.life.activity||g.life.table?.until>t||
    m<320||m>=1289||chefAway(g)||meeting(g.guard,14,t)||g.life.hunger>=99.5)return false
 p.bring=t
 return true
}
function syncMeals(g,t,replay){
 const k=g.estate.kitchen,p=k.plate
 let changed=false
 if(p?.bring!=null&&t>=p.bring){
   const end=p.bring+serviceTime
   if(g.life.activity||g.life.table?.until>t||chefAway(g)||meeting(g.guard,14,t)){
     delete p.bring;changed=true
   }else if(t>=end){
     syncLife(g,end)
     delete p.bring
     if(eat(g,p.id,items[p.id][0],false,p.at,true))k.lastService={id:p.id,at:end}
     changed=true
   }
 }
 // Replay the same hour boundaries between kitchen/field events on reload.
 // Only supplies already returned by this hour may fund this shift.
 const b=g.guard
 while(replay&&b.supplyHour<Math.floor(t/HOUR)){
   const at=(b.supplyHour+1)*HOUR
   syncKitchen(g,at)
   syncGuard(g,at);syncPower(g,at)
   if(b.errand?.end<=at||b.inspection?.end<=at)settleErrand(g,at)
   if(g.rescue?.job?.end<=at)syncRescue(g,at)
   supplyShift(g,at)
   b.supplyHour++
   changed=true
 }
 if(syncKitchen(g,t))changed=true
 return cookWaiting(g,t)||changed
}
