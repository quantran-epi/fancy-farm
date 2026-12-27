import {log} from './life.js'

// item is the recurring product. Meat is a separate, confirmed transaction.
// Birth, hatch and growth times are game minutes, accelerated for play.
export const herds=[
 {name:'Gà Mơ',icon:'🐔',kind:'gà',count:4,foods:[1,21,52,56],qty:2,hours:24,item:6,amount:3,verb:'Nhặt trứng',hatch:5,grow:15,meat:151,portions:2},
 {name:'Bò Sữa',icon:'🐄',kind:'bò',count:3,foods:[0,2,4,21],qty:2,hours:24,item:7,amount:2,verb:'Vắt sữa',birth:30,grow:60,meat:168,portions:6},
 {name:'Heo Hồng',model:'pig',kind:'heo',count:3,foods:[21,57,4,0],qty:2,hours:4,birth:12,litter:3,grow:30,meat:153,portions:4,size:.88},
 {name:'Cừu Bông',model:'sheep',kind:'cừu',count:3,foods:[63,2,0,4],qty:2,hours:18,item:152,product:'Len cừu',amount:3,verb:'Xén lông',birth:18,grow:36,meat:169,portions:3,size:.84},
 {name:'Vịt Cỏ',model:'duck',kind:'vịt',count:4,foods:[52,21,56,63],qty:1,hours:6,item:154,product:'Trứng vịt',amount:3,verb:'Nhặt trứng',hatch:7,grow:20,meat:167,portions:2,size:.75},
 {name:'Ngỗng Tuyết',model:'goose',kind:'ngỗng',count:3,foods:[64,63,2,1],qty:2,hours:12,item:155,product:'Trứng ngỗng',amount:2,verb:'Nhặt trứng',hatch:10,grow:24,meat:170,portions:3,size:.81},
 {name:'Cút Nâu',model:'quail',kind:'chim cút',count:5,foods:[1,52,21,56],qty:1,hours:4,item:156,product:'Trứng cút',amount:6,verb:'Nhặt trứng',hatch:3,grow:10,meat:171,portions:1,size:.58}
]
// Old saves and pending actions without a selection use the first ration.
for(const h of herds)h.feed=h.foods[0]
export const barnIds=[2,3,5,6]
export const pondId=4
export const stall=i=>({side:i<4?-1:1,z:(i===2||i===5?-1:0)*2.86})
export const productSource=new Map(herds.filter(h=>h.item!=null).map(h=>[h.item,h]))
export const meatSource=new Map(herds.map(h=>[h.meat,h]))
export const newFlocks=()=>herds.map(h=>({adults:h.count,young:[],due:0}))
export const atBarn=i=>barnIds.includes(i)
export const herdJob=key=>['barnFeed','barnCollect','incubate','butcher'].includes(key)

export function restoreFlocks(g,t){
 if(g.flocks)return
 // Old saves had two outdoor herds, then six stalls in the first barn.
 // Preserve compatible stock and timers once before reusing the retired IDs.
 const old=g.animals??[]
 if(old.length===8){
   g.inv[7]+=(g.inv[151]||0)+(g.inv[153]||0)
   g.inv[151]=g.inv[153]=0
   const a=g.life.activity
   if(a&&herdJob(a.key)){
     if(a.id===2||a.id===4)g.life.activity=null
     else if(a.id>=5)a.id--
   }
   if(g.drop?.cargo)for(const k of [151,153])if(g.drop.cargo[k]){
     g.drop.cargo[7]=(g.drop.cargo[7]||0)+g.drop.cargo[k]
     delete g.drop.cargo[k]
   }
 }
 g.animals=herds.map((h,i)=>h.item==null?0:old[i>=4?i+1:i]??t-1)
 g.flocks=newFlocks()
}
export function syncFlocks(g,t=Date.now()){
 for(const [i,f] of g.flocks.entries()){
   const h=herds[i]
   if(f.due&&t>=f.due){
     const babies=h.litter??1
     for(let j=0;j<babies;j++)f.young.push(f.due+h.grow*60000)
     log(g.life,h.name+(h.hatch?' vừa nở ':' vừa sinh ')+babies+' con non.')
     f.due=0
   }
   if(f.young.length&&f.young[0]<=t){
     const n=f.young.length
     f.young=f.young.filter(end=>end>t)
     f.adults+=n-f.young.length
     log(g.life,h.name+' có thêm '+(n-f.young.length)+' con trưởng thành.')
   }
   if(h.item==null&&g.animals[i]<=t)g.animals[i]=0
 }
}
export function breed(g,i,t){
 const h=herds[i],f=g.flocks[i]
 if(!h.birth||f.due||f.adults<2)return false
 f.due=t+h.birth*60000
 return true
}
export function incubate(g,i,t){
 const h=herds[i],f=g.flocks[i]
 if(!h?.hatch||f.due||!(g.inv[h.item]>0))return false
 g.inv[h.item]--
 f.due=t+h.hatch*60000
 return true
}
export function butcher(g,i){
 const h=herds[i],f=g.flocks[i]
 if(!h||!f||f.adults<=2)return false
 f.adults--
 g.inv[h.meat]+=h.portions
 log(g.life,'Minh làm thịt 1 '+h.kind+', cất '+h.portions+' phần thịt. Còn '+f.adults+' con trưởng thành.')
 return true
}
