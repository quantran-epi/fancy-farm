import {extendLiveDecisions} from './decision-time.js'
import {initResidents} from './residents.js'
import {syncConflict} from './conflict.js'
import {newFrontier} from './frontier.js'
import {newFleet} from './flight.js'
import {newRescue,syncRescue} from './rescue.js'
import {newOutposts,syncOutposts} from './outposts.js'
import {mill} from './yard-plan.js'
import {settleErrand} from './errands.js'
import {syncSteward} from './steward.js'
import {migrateTrails,alignMooring,pursuit} from './valley.js'
import {newPower,syncPower} from './power.js'
import {herds,breed,upgradeSeasons,restoreFlocks,newFlocks,syncFlocks} from './herds.js'
import {species,fishIds,chooseFish} from './lake.js'
import {flexibleFish,plants,additions} from './catalog.js'
import {initWatch,crewNames} from './watch.js'
import {issueStock} from './armory.js'
import {newGuard,syncGuard,scheduleWatch,awayHours} from './defense.js'
import {DAY,HOUR,skyAt,nextSkyCheck,isRain} from './climate.js'
import {life,alignLife,log} from './life.js'
// All deadlines are absolute. A single harvest or delivery is one transaction.
export const items=[
 ['Cà rốt',15,7],['Lúa mì','🌾',10],['Bắp cải','🥬',9],
 ['Cà chua','🍅',12],['Bí ngô','🎃',18],['Dâu tây','🍓',10],
 ['Trứng gà','🥚'],['Sữa bò','🥛'],['Táo đỏ','🍎'],[species[9][0],'🐟'],
 ['Bánh mì','🍞'],['Salad','🥗'],['Bánh dâu','🍰'],['Súp bí','🥣'],['Cá nướng','🍢'],['Mứt táo','🍯'],['Bột mì','🥣'],['Sữa dâu','🍓'],['Trứng cuộn','🍳'],['Canh rau trứng','🍲'],['Nước táo','🧃'],
 // Keep all existing item IDs stable in saved stock, orders and jobs.
 ['Ngô ngọt','🌽',12],['Khoai tây','🥔',9],['Dưa leo','🥒',5],
 ['Nấm hương','🍄',3],['Ớt chuông','🫑',11],['Dưa hấu','🍉',14],
 ['Ngô nướng','🌽'],['Khoai đút lò','🥔'],['Bánh nhân nấm','🥮'],['Ớt nhồi cá','🫑'],
 ['Dưa leo trộn','🥗'],['Sinh tố dưa hấu','🍉'],['Sữa ngô','🥛'],['Nước táo dưa leo','🥤'],
 ['Súp nấm','🥣'],['Canh khoai cà rốt','🍲'],['Trứng xào ớt','🍳'],['Lẩu cá vườn rau','🍲'],
 ['Salad dâu cà chua','🍓'],['Bánh bí đỏ','🥧']
]
for(const h of herds){
 if(h.product)items[h.item]=[h.product,h.model]
 items[h.meat]=['Thịt '+h.kind,'🥩']
}
for(const id of fishIds)items[id]=[species[id][0],'🐟']
export const crafts=[[10,{16:1},10],[11,{0:1,2:1,3:1},14],[12,{16:1,5:1,6:1,7:1},24],[13,{4:2,7:1},17],[14,{9:2,3:1},18],[15,{8:3},16],[16,{1:3},8],[17,{7:1,5:1},12],[18,{6:2,7:1},9],[19,{2:1,0:1,6:1},16],[20,{8:2},7],
 [27,{21:2},6],[28,{22:2,7:1},14],[29,{16:1,24:2,6:1},18],[30,{25:2,9:1,3:1},20],
 [31,{23:2,0:1},5],[32,{26:2},4],[33,{21:2,7:1},7],[34,{23:1,8:1},5],
 [35,{24:2,7:1},10],[36,{22:2,0:1},11],[37,{6:2,25:1},8],[38,{9:1,2:1,21:1,24:1},24],
 [39,{5:1,3:1},4],[40,{4:1,16:1},15]]
export const cropMeshes={0:'carrot',1:'grain',2:'cabbage',3:'tomato',4:'pumpkin',5:'berry',
 21:'sweetcorn',22:'tater',23:'cuke',24:'shiitake',25:'bellPepper',26:'melon'}
for(const [id,[name,icon,hours]] of Object.entries(plants)){
 items[id]=[name,icon,hours/24]
 cropMeshes[id]='garden'+id
}
export const seeds=Object.keys(cropMeshes).map(Number).sort((a,b)=>items[a][2]-items[b][2])
// One clock for all 36 seed types, including the kitchen's staggered rows.
const harvestVersion=2
for(const id of seeds)items[id][2]/=8
export const appleSeason=42*HOUR
const openingStock={1:4,16:1,56:10,58:10,63:10}
// The three original save keys are retained. They now use identical rules.
export const plotLimit=12
export const modes=['Nhà trên núi','Vườn thứ hai','Vườn thứ ba']
export function start(mode=0,t=Date.now()){
 const g={frontier:newFrontier(t),fleet:newFleet(),rescue:newRescue(t),outposts:newOutposts(t),harvestVersion,starterMeals:14,seasonsVersion:1,steward:null,estate:null,power:newPower(t),guard:newGuard(t),life:life(t),mode,started:t,inv:items.map((_,i)=>openingStock[i]??0),
 plots:[1,1,3,4,0,0,2,3,5,5,null,null].map(id=>id==null?null:crop(id,t,1)),animals:herds.map(h=>h.item==null?0:t-1),flocks:newFlocks(),queues:[[],[],[],[]],fruit:0,fastMachines:false,drop:null}
 initResidents(g)
 return g
}
export const available=(g,req)=>Object.entries(req).every(([id,n])=>g.inv[id]>=n)
export const consume=(g,req)=>{if(!available(g,req))return false;for(let id in req)g.inv[id]-=req[id];return true}
// A day in the seed catalogue means 24 hydrated hours. Grow only during
// the intersection of the elapsed interval and wet soil, even after reload.
function crop(id,t,fraction=0){
 const duration=items[id][2]*DAY
 return {id,duration,grown:Math.round(duration*fraction),last:t,wetUntil:0,wet:false}
}
export function advancePlot(p,t,weather=skyAt){
 if(!p||p.grown>=p.duration||t<p.last)return
 while(p.last<t){
   const next=Math.min(t,nextSkyCheck(p.last))
   if(isRain(weather(p.last)))p.wetUntil=Math.max(p.wetUntil,next+DAY)
   p.grown+=Math.max(0,Math.min(next,p.wetUntil)-p.last)
   p.last=next
   if(p.grown>=p.duration){p.grown=p.duration;p.wet=false;return}
 }
 if(isRain(weather(t)))p.wetUntil=Math.max(p.wetUntil,t+DAY)
 p.wet=p.wetUntil>t
}
// Estimate assumes the bed stays wet. The ETA slides while growth is paused.
export function harvestPlan(p,t){
 const left=Math.max(0,p.duration-p.grown),at=Math.max(t,p.last)+left
 return {left,at,percent:Math.floor(100*p.grown/p.duration),
   dry:left>0&&!p.wet,waterAgain:left>0&&p.wet&&p.wetUntil<at}
}
export function grow(g,t=Date.now()){
 for(const p of g.plots)advancePlot(p,t)
}
export function water(g,i,t=Date.now()){
 const p=g.plots[i]
 advancePlot(p,t)
 if(!p||t<p.last||p.wet||p.grown>=p.duration)return false
 p.wetUntil=t+DAY;p.wet=true
 return true
}
export function plant(g,i,id,t=Date.now()){
 if(i>=plotLimit||g.plots[i]!==null||!seeds.includes(id))return false
 const p=g.plots[i]=crop(id,t)
 advancePlot(p,t)
 return true
}
export function harvest(g,i,t=Date.now()){
 const p=g.plots[i]
 advancePlot(p,t)
 if(!p||p.grown<p.duration||t<p.last)return false
 g.inv[p.id]+=3;g.plots[i]=null
 return true
}
export const machines=[
 ['Cối xay','🌾',[6],mill.x,mill.z],
 ['Lò nướng','🔥',[0,2,4,11,12,13,14,24],.43,-3.31],
 ['Máy trộn','⚙️',[1,7,10,15,16,17,18,23],2.04,-3.31],
 ['Nồi nấu','🍲',[3,5,8,9,19,20,21,22],3.65,-3.31]]
// Append recipes only. A save made on the way to a stove holds an index.
for(const [key,[name,icon,machine,minutes,,,req]] of Object.entries(additions)){
 items[key]=[name,icon]
 machines[machine][2].push(crafts.length)
 crafts.push([Number(key),req,minutes])
}
export const recipeIndex=new Map(crafts.map(([id],i)=>[id,i]))
// Preserve the earned fraction at the last simulation tick. Offline
// catch-up then runs on the new clock, including the permanent kitchen beds.
function upgradeHarvest(g,t){
 if(g.harvestVersion>=harvestVersion)return
 for(const p of [...g.plots,...(g.estate?.kitchen?.rows??[])]){
   if(!p||p.grown==null||!seeds.includes(p.id)||!(p.duration>0))continue
   const duration=items[p.id][2]*DAY
   p.grown=Math.min(duration,Math.floor(p.grown*duration/p.duration))
   p.duration=duration
 }
 const last=Math.min(t,g.life.last??t)
 const oldAppleSeason=(g.harvestVersion===1?7:14)*DAY
 if(g.fruit>last)g.fruit=last+Math.ceil((g.fruit-last)*appleSeason/oldAppleSeason)
 g.harvestVersion=harvestVersion
}
export function migrate(g,t=Date.now()){
 extendLiveDecisions(g,t)
 for(const key of ['coins','xp','gems','score','level','limit','finished','counts','claimed'])delete g[key]
 g.frontier??=newFrontier(t)
 initResidents(g)
 g.fleet??=newFleet()
 g.guard??=newGuard(t)
 issueStock(g.guard);initWatch(g.guard,t)
 // A pre-clock save has no reliable last visit for offline raids.
 if(g.guard.awayHours!==awayHours||!Number.isFinite(g.life?.last)){
   scheduleWatch(g.guard,Number.isFinite(g.life?.last)?Math.min(t,g.life.last):t)
 }
 g.life??=life(t)
 alignLife(g.life,t)
 const seat=g.life.activity
 if(seat?.key==='salon'){if(seat.room==='pool')seat.room='tv';delete seat.pool}
 // The eastern relief handler keeps his ID and shift. Only old, generated
 // journal lines store his display name instead of a roster reference.
 for(const entry of g.life.journal){
   const line=entry[1]
   if(/^Quân (?:· |ghé nhà chung |đã kết thúc giờ trà)/.test(line))
     entry[1]=line.replace(/^Quân/,crewNames[13])
   else if(line.startsWith('Minh để phần theo ca · '))
     entry[1]=line.replace(/ Quân(?=[,.])/g,' '+crewNames[13])
 }
 while(g.inv.length<items.length)g.inv.push(0)
 restoreFlocks(g,t);upgradeSeasons(g,t)
 upgradeHarvest(g,t)
 g.steward??=null;g.estate??=null
 // Automatic care used to be optional. Resume a paused estate on load.
 if(g.estate&&!g.estate.enabled){
   g.estate.enabled=true
   g.estate.next=Math.min(g.estate.next??t,t)
 }
 syncSteward(g,t)
 syncFlocks(g,t)
 if(g.plots.length>plotLimit){
   // Retire the old two-for-two upgrades once. Removing the overflow is
   // also the migration marker, so a second load cannot pay twice.
   const extra=g.plots.splice(plotLimit)
   g.life.wood+=extra.length
   let returned=0
   for(const p of extra)if(p){g.inv[p.id]+=3;returned+=3}
   log(g.life,'Vườn còn 12 ô. Đã hoàn '+extra.length+' củi và cất '+returned+' nông sản từ các ô cũ.')
   const a=g.life.activity
   if(a?.fields){
     a.fields=a.fields.filter(i=>i<plotLimit)
     if(a.fields.length&&a.field>=plotLimit){
       a.field=a.fields[0]
       if(a.key!=='sow')a.id=g.plots[a.field]?.id
       delete a.workingAt
     }
   }
   if(a?.field>=plotLimit||a?.fields?.length===0)g.life.activity=null
 }
 // Retired features only exist in older saves. Keep machine speed and
 // return what was spent on the market, orchard and barn exactly once.
 if(g.build){
   const wood=[4,3,5].reduce((sum,n,i)=>sum+(g.build[i]?n:0),0)
   if(wood){g.life.wood+=wood;log(g.life,'Đã hoàn '+wood+' củi từ các công trình cũ.')}
   g.fastMachines=!!g.build[3]
   delete g.build
 }
 delete g.orders;delete g.next;delete g.life.story;delete g.life.visits.radio
 const activity=g.life.activity
 if(['trade','radio','bench'].includes(activity?.key)||activity?.key==='repair'&&activity.id!==3)g.life.activity=null
 g.plots=g.plots.map(p=>{
   if(!p||p.grown!=null)return p
   const next=crop(p.id,t,Math.max(0,Math.min(1,1-(p.end-t)/p.duration)))
   if(p.wet)next.wetUntil=t+DAY
   return next
 })
 grow(g,t)
 g.drop??=null
 migrateTrails(g.drop,true)
 alignMooring(g.outside?.visit)
 pursuit.restore(g.outside)
 if(!g.queues){
   g.queues=[[],[],[],[]]
   if(g.craft){
     let j=crafts.findIndex(c=>c[0]===g.craft.id)
     g.queues[station(j)].push({...g.craft,start:g.craft.end-crafts[j][2]*1000})
   }
   delete g.craft
 }
 // Bill the old three-lamp circuit until the save is opened. Replaying
 // several deadlines must not install the fourth light partway through.
 g.power??={...newPower(t),turrets:null}
 const legacy=g.power.search
 if(legacy!=null&&!g.power.spotlights)g.power.spotlights=[legacy,legacy,legacy,false]
 syncGuard(g,t)
 const savedTrip=g.rescue?.job
 if(savedTrip?.guest&&savedTrip.truck===savedTrip.source&&!savedTrip.road){
   savedTrip.road=true
   // Keep the original, already paid trip and its deadlines.
   savedTrip.travel=savedTrip.arrival-savedTrip.start
 }
 syncRescue(g,t)
 syncConflict(g,t)
 syncOutposts(g,t)
 settleErrand(g,t)
 const p=syncPower(g,t)
 // An upgraded save must settle its old raids before mounting the guns.
 p.turrets??=p.spotlights.map(()=>true)
 if(legacy!=null){p.spotlights[3]=legacy;delete p.search}
 return g
}
// The renderer holds a reference to the active game. Swap the slot contents
// in place, including the saved revision used to detect another tab's writes.
export function restoreMode(g,mode,data,t=Date.now()){
 const next=data?migrate(data,t):start(mode,t)
 delete g.outside
 Object.assign(g,next,{revision:data?.revision})
}
export const station=i=>machines.findIndex(m=>m[2].includes(i))
export const duration=(g,i)=>Math.round(crafts[i][2]*(g.fastMachines?.5:1)*60000)
export function recipeNeeds(g,i){
 const [id,req]=crafts[i]
 if(!flexibleFish.has(id))return req
 const {9:n,...rest}=req
 const fish=chooseFish(g,n)
 return fish?{...rest,...fish}:req
}
export function produce(g,i,t=Date.now()){
 if(syncPower(g,t).cut)return false
 const q=g.queues[station(i)]
 if(!q||q.length>=2)return false
 const [id]=crafts[i]
 if(!consume(g,recipeNeeds(g,i)))return false
 const begin=Math.max(t,q.at(-1)?.end||0)
 q.push({id,start:begin,end:begin+duration(g,i)})
 return true
}
export function collect(g,t=Date.now(),machine=0){
 syncPower(g,t)
 const q=g.queues[machine]
 if(!q?.length||q[0].chef||q[0].end>t)return false
 const item=q.shift()
 g.inv[item.id]++;return true
}
export const animalDuration=(g,i)=>herds[i].hours*HOUR
export const animalYield=(g,i)=>herds[i].amount??0
export const mealLength=600
export function animalState(g,i,t=Date.now()){
 const end=g.animals[i],span=animalDuration(g,i),remaining=end-t
 let done=end?Math.max(0,Math.min(1,1-remaining/span)):0
 const status=!end||herds[i].item==null&&remaining<=0?'hungry':remaining<=0?'ready':span-remaining<mealLength*1000?'eating':'working'
 return {status,done,end,amount:animalYield(g,i),mealSeconds:status==='eating'?Math.max(0,(span-remaining)/1000):0}
}
export function feed(g,i,t=Date.now(),food=herds[i]?.feed){
 syncFlocks(g,t)
 const h=herds[i]
 if(!h?.foods.includes(food)||g.animals[i]||!consume(g,{[food]:h.qty}))return false
 g.flocks[i].meal=food
 g.animals[i]=t+animalDuration(g,i)
 breed(g,i,t)
 return true
}
export function milk(g,i,t=Date.now()){
 if(herds[i]?.item==null||!g.animals[i]||g.animals[i]>t)return false
 const amount=animalYield(g,i)
 g.inv[herds[i].item]+=amount;g.animals[i]=0;return amount
}
export function canGather(g,t){
 const a=g.life.activity
 return !!a&&a.id<2&&a.key===['eggs','milk'][a.id]&&a.workingAt!=null&&t-a.workingAt>=3000&&animalState(g,a.id,t).status==='ready'
}
export function improveMachines(g){
 if(g.fastMachines||g.life.wood<6)return false
 g.life.wood-=6;g.fastMachines=true
 return true
}
