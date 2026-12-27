import {newGuard} from './defense.js'
import {DAY,HOUR,skyAt} from './climate.js'
import {life,alignLife,log} from './life.js'
// All deadlines are absolute. A single harvest or delivery is one transaction.
export const items=[
 ['Cà rốt',15,3],['Lúa mì','🌾',2],['Bắp cải','🥬',4],
 ['Cà chua','🍅',5],['Bí ngô','🎃',7],['Dâu tây','🍓',6],
 ['Trứng gà','🥚'],['Sữa bò','🥛'],['Táo đỏ','🍎'],['Cá hồ','🐟'],
 ['Bánh mì','🍞'],['Salad','🥗'],['Bánh dâu','🍰'],['Súp bí','🥣'],['Cá nướng','🍢'],['Mứt táo','🍯'],['Bột mì','🥣'],['Sữa dâu','🍓'],['Trứng cuộn','🍳'],['Canh rau trứng','🍲'],['Nước táo','🧃']
]
export const crafts=[[10,{16:1},10],[11,{0:1,2:1,3:1},14],[12,{16:1,5:1,6:1,7:1},24],[13,{4:2,7:1},17],[14,{9:2,3:1},18],[15,{8:3},16],[16,{1:3},8],[17,{7:1,5:1},12],[18,{6:2,7:1},9],[19,{2:1,0:1,6:1},16],[20,{8:2},7]]
export const villagers=['Bà An','Chú Nam','Chị Hạ','Bác Sáu','Cô Linh','Bé Mít','Anh Sơn','Dì Mai']
export const requests=[{0:3},{1:3,6:1},{3:3,2:2},{7:2,4:1},{5:3},{10:1,8:1},{11:1,9:1},{13:1},{12:1},{14:1},{15:2},{1:2,2:2,4:2}]
const exchange=[{1:2},{8:3},{16:1},{5:3},{0:2},{2:3},{4:3},{1:4},{0:4},{3:3},{2:4},{10:2}]
export const receive=(g,i)=>({...exchange[i],...(g.build[0]?{8:(exchange[i][8]||0)+1}:{})})
export const structures=[
 ['Điểm trao đổi',9,4,'Trạm 7 gửi kèm một quả táo mỗi lượt.',-2.29,-2.69],
 ['Vườn táo',12,3,'Mỗi lần hái thêm 2 quả.',-7.87,-.44],
 ['Trại chăn nuôi',14,5,'Gấp đôi sản lượng mỗi đợt.',-6.14,2.26],
 ['Nâng cấp máy','🌾',6,'Giảm một nửa thời gian chế biến.',4.16,-5.29]]
// The three original save keys are retained. They now use identical rules.
export const plotLimit=12
export const modes=['Nhà trên núi','Vườn thứ hai','Vườn thứ ba']
export function start(mode=0,t=Date.now()){
 return {guard:newGuard(t),life:life(t),mode,started:t,inv:[0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0],
 plots:[1,1,3,4,0,0,2,3,5,5,null,null].map(id=>id==null?null:crop(id,t,1)),orders:[0,1,2],next:3,animals:[t-1,t-1],queues:[[],[],[],[]],fruit:0,build:[],drop:null}
}
export const available=(g,req)=>Object.entries(req).every(([id,n])=>g.inv[id]>=n)
export const consume=(g,req)=>{if(!available(g,req))return false;for(let id in req)g.inv[id]-=req[id];return true}
export function deliver(g,i){
 const id=g.orders[i],req=requests[id]
 if(!req||!consume(g,req))return false
 const parcel=receive(g,id)
 for(const [key,n] of Object.entries(parcel))g.inv[key]+=n
 while(g.orders.includes(g.next))g.next=(g.next+1)%requests.length
 g.orders[i]=g.next;g.next=(g.next+1)%requests.length
 return parcel
}
// A day in the seed catalogue means 24 hydrated hours. Grow only during
// the intersection of the elapsed interval and wet soil, even after reload.
function crop(id,t,fraction=0){
 const duration=items[id][2]*DAY
 return {id,duration,grown:Math.round(duration*fraction),last:t,wetUntil:0,wet:false}
}
export function advancePlot(p,t,weather=skyAt){
 if(!p||p.grown>=p.duration||t<p.last)return
 while(p.last<t){
   const next=Math.min(t,(Math.floor(p.last/HOUR)+1)*HOUR)
   if(weather(p.last)===2)p.wetUntil=Math.max(p.wetUntil,next+DAY)
   p.grown+=Math.max(0,Math.min(next,p.wetUntil)-p.last)
   p.last=next
   if(p.grown>=p.duration){p.grown=p.duration;p.wet=false;return}
 }
 if(weather(t)===2)p.wetUntil=Math.max(p.wetUntil,t+DAY)
 p.wet=p.wetUntil>t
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
 if(i>=plotLimit||g.plots[i]!==null||!(id>=0&&id<6)||!Number.isInteger(id))return false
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
 ['Cối xay bột','🌾',[6],4.16,-5.291],
 ['Lò nướng','🔥',[0,2,4],.43,-3.31],
 ['Máy trộn','⚙️',[1,7,10],2.04,-3.31],
 ['Nồi nấu','🍲',[3,5,8,9],3.65,-3.31]]
export function migrate(g,t=Date.now()){
 for(const key of ['coins','xp','gems','score','level','limit','finished','counts','claimed'])delete g[key]
 g.guard??=newGuard(t)
 g.life??=life(t)
 alignLife(g.life,t)
 while(g.inv.length<items.length)g.inv.push(0)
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
 if(g.life.activity?.key==='repair'&&g.life.activity.id===4)g.life.activity=null
 g.plots=g.plots.map(p=>{
   if(!p||p.grown!=null)return p
   const next=crop(p.id,t,Math.max(0,Math.min(1,1-(p.end-t)/p.duration)))
   if(p.wet)next.wetUntil=t+DAY
   return next
 })
 grow(g,t)
 g.drop??=null
 if(!g.queues){
   g.queues=[[],[],[],[]]
   if(g.craft){
     let j=crafts.findIndex(c=>c[0]===g.craft.id)
     g.queues[station(j)].push({...g.craft,start:g.craft.end-crafts[j][2]*1000})
   }
   delete g.craft
 }
 return g
}
// The renderer holds a reference to the active game. Swap the slot contents
// in place, including the saved revision used to detect another tab's writes.
export function restoreMode(g,mode,data,t=Date.now()){
 const next=data?migrate(data,t):start(mode,t)
 Object.assign(g,next,{revision:data?.revision})
}
export const station=i=>machines.findIndex(m=>m[2].includes(i))
export const duration=(g,i)=>Math.round(crafts[i][2]*(g.build[3]?.5:1)*60000)
export function produce(g,i,t=Date.now()){
 const q=g.queues[station(i)]
 if(!q||q.length>=2)return false
 const [id,req]=crafts[i]
 if(!consume(g,req))return false
 const begin=Math.max(t,q.at(-1)?.end||0)
 q.push({id,start:begin,end:begin+duration(g,i)})
 return true
}
export function collect(g,t=Date.now(),machine=0){
 const q=g.queues[machine]
 if(!q?.length||q[0].end>t)return false
 const item=q.shift()
 g.inv[item.id]++;return true
}
export const animalDuration=(g,i)=>DAY
export const animalYield=(g,i)=>(i===0?3:2)*(g.build[2]?2:1)
export function animalState(g,i,t=Date.now()){
 const end=g.animals[i],span=animalDuration(g,i),remaining=end-t
 let done=end?Math.max(0,Math.min(1,1-remaining/span)):0
 const status=!end?'hungry':remaining<=0?'ready':done<1/144?'eating':'working'
 return {status,done,end,amount:animalYield(g,i)}
}
export function feed(g,i,t=Date.now()){
 if(g.animals[i]||!consume(g,{[1-i]:2}))return false
 g.animals[i]=t+animalDuration(g,i)
 return true
}
export function milk(g,i,t=Date.now()){
 if(!g.animals[i]||g.animals[i]>t)return false
 const amount=animalYield(g,i)
 g.inv[6+i]+=amount;g.animals[i]=0;return amount
}
export function canGather(g,t){
 const a=g.life.activity
 return !!a&&a.key===['eggs','milk'][a.id]&&a.workingAt!=null&&t-a.workingAt>=3000&&animalState(g,a.id,t).status==='ready'
}
export function build(g,i){
 const wood=structures[i]?.[2]
 if(!wood||g.life.wood<wood||g.build[i])return false
 g.life.wood-=wood
 g.build[i]=true
 return true
}
