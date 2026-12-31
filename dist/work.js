import {storageFor} from './warehouse.js'
import {herds,incubate,butcher} from './herds.js'
// Save the intent while Minh walks. Inventory, props and deadlines change
// in one transaction only after the renderer confirms he reached the spot.
import {beginActivity,syncLife} from './life.js'
import {appleSeason,improveMachines,collect,feed,harvest,items,milk,plant,produce,water} from './farm.js'

const delay={
 reap:1650,fruit:1650,sow:1400,water:1400,feedHen:1050,feedCow:1050,
 incubate:1750,butcher:2280,barnFeed:1460,barnCollect:2440,
 cook:1350,collect:1050,repair:1800,wood:1600,tidy:1500,flame:1100
}
export const brief=key=>Object.hasOwn(delay,key)

export function planWork(g,key,options={},t=Date.now()){
 syncLife(g,t)
 if(g.life.activity)return false
 g.life.activity={...options,key,pending:true}
 return true
}

export function eligiblePlot(p,key){
 if(key==='sow')return p===null
 if(!p)return false
 return key==='reap'?p.grown>=p.duration:key==='water'&&!p.wet&&p.grown<p.duration
}

// Alternate direction by row. Snapshot only the beds that need work.
export function gardenRoute(plots,key){
 const width=4,fields=[]
 for(let i=0;i<plots.length;i+=width){
   const row=[]
   for(let j=i;j<i+width;j++)if(eligiblePlot(plots[j],key))row.push(j)
   fields.push(...(i/width%2?row.reverse():row))
 }
 return fields
}

export const harvestRoute=plots=>gardenRoute(plots,'reap')

// A single bed yields three units, enough for any one feeding. Prefer
// the crop closest to harvest, without changing stock or queuing work.
export function feedPlot(g,i,food=herds[i]?.feed){
 const h=herds[i]
 if(!h?.foods.includes(food)||g.inv[food]>=h.qty)return null
 let field=-1,left=Infinity
 for(const [j,p] of g.plots.entries()){
   if(p?.id!==food||p.duration-p.grown>=left)continue
   left=p.duration-p.grown;field=j
 }
 if(field===-1){
   field=g.plots.indexOf(null)
   return {field,key:field<0?'full':'sow'}
 }
 return {field,key:left<=0?'reap':g.plots[field].wet?'wait':'water'}
}

function recordHarvest(a,id){
 const location=storageFor(id)
 a.stored=a.stored&&a.stored!==location?'kho và tủ lạnh':location
}
function apply(g,a,t){
 const {key,id}=a
 switch(key){
 case 'reap':case 'sow':case 'water':{
   if(a.tour){
     // A combined order still has two real actions at each selected bed.
     // Save the phase before moving so a reload cannot plant twice.
     if(a.wateringSeed){
       if(key!=='water'||g.plots[a.field]?.id!==id)return false
       water(g,a.field,t) // Rain between the two steps also counts.
       delete a.wateringSeed
       a.key='sow'
     }else if(key==='sow'){
       if(!plant(g,a.field,id,t))return false
       if(a.irrigate&&eligiblePlot(g.plots[a.field],'water')){
         a.key='water';a.wateringSeed=true
         delete a.workingAt
         return {next:true}
       }
     }else{
       const ok=key==='reap'?harvest(g,a.field,t):water(g,a.field,t)
       // A shower can finish some or all of the remaining watering.
       if(ok&&key==='reap')recordHarvest(a,id)
       if(!ok&&key!=='water')return false
       if(!ok)a.skipped=(a.skipped??0)+1
     }
     a.done++
     while(a.key==='water'&&a.done<a.fields.length&&!eligiblePlot(g.plots[a.fields[a.done]],key)){
       a.done++;a.skipped=(a.skipped??0)+1
     }
     if(a.done===a.fields.length){
       const n=a.done-(a.skipped??0)
       const message=key==='reap'?'+'+n*3+' nông sản vào '+a.stored:a.key==='sow'?'Đã gieo '+n+' ô'+(a.irrigate?' · Đủ ẩm':''):a.skipped?'Cây đã đủ nước':'Đã tưới '+n+' ô'
       return {message}
     }
     a.field=a.fields[a.done]
     if(a.key!=='sow')a.id=g.plots[a.field].id
     delete a.workingAt
     return {next:true}
   }
   let count=0
   for(const i of a.fields){
     const crop=g.plots[i]?.id
     if(key==='reap'?harvest(g,i,t):key==='water'?water(g,i,t):plant(g,i,id,t)){
       if(key==='reap')recordHarvest(a,crop)
       count++
     }
   }
   if(!count)return false
   if(key==='reap')return {message:'+'+count*3+' '+(count>1?'nông sản':items[id][0].toLowerCase())+' vào '+a.stored}
   return {message:(key==='sow'?'Đã gieo ':'Đã tưới ')+count+' ô'}
 }
 case 'fruit':{
   if(g.fruit>t)return false
   const n=3
   g.inv[8]+=n;g.fruit=t+appleSeason
   return {message:'+'+n+' quả táo vào tủ lạnh'}
 }
 case 'incubate':return incubate(g,id,t)&&{message:'Đã đặt trứng vào ổ ấp'}
 case 'butcher':return butcher(g,id)&&{message:'+'+herds[id].portions+' phần thịt '+herds[id].kind+' vào tủ lạnh'}
 case 'feedHen':case 'feedCow':case 'barnFeed':{
   const i=key==='feedHen'?0:key==='feedCow'?1:id
   if(key==='barnFeed'&&!(i>=2))return false
   return feed(g,i,t,a.food)&&{message:herds[i].name+' đang ăn '+items[g.flocks[i].meal][0].toLowerCase()}
 }
 case 'barnCollect':{
   const n=id>=2&&milk(g,id,t)
   return n&&{message:'+'+n+' '+herds[id].product.toLowerCase()+' vào '+storageFor(herds[id].item)}
 }
 case 'cook':return produce(g,a.recipe,t)&&{message:'Đã thêm vào hàng chờ'}
 case 'collect':return collect(g,t,a.machine)&&{message:'+1 '+items[id][0].toLowerCase()+' vào '+storageFor(id)}
 case 'repair':return improveMachines(g)&&{message:'Máy chạy nhanh gấp đôi'}
 default:{
   // beginActivity handles daily rewards, stories, meals and continuous rest.
   const {pending,workingAt,...options}=a
   g.life.activity=null
   if(!beginActivity(g,key,options,t))return false
   if(key==='wood')return {message:'+3 củi'}
   if(key==='tidy')return {message:'Đã rửa sạch bát đĩa'}
   if(key==='flame')return {message:'Đã thêm củi vào lò'}
   return {}
 }
 }
}

export function advanceWork(g,arrived,t=Date.now()){
 const a=g.life.activity
 if(!a?.pending||!arrived)return
 if(a.workingAt==null)a.workingAt=t
 // The existing egg / milk mechanic measures three seconds at the barn
 // before the player can store the produce. Do not count the walk twice.
 const immediate=['milk','eggs','sleep','nap','fish','watch','terrace','salon'].includes(a.key)
 if(t-a.workingAt<(a.tour?540:delay[a.key]??(immediate?0:900)))return
 syncLife(g,t)
 const result=apply(g,a,t)
 if(result?.next)return result
 if(!result){g.life.activity=null;return {failed:true}}
 // Persist the applied state with the matching inventory, never a pending
 // copy. Legacy saves have no pending flag and must not be charged again.
 if(g.life.activity===a){
   delete a.pending
   a.since=t
 }
 g.life.activity.workingAt=a.workingAt
 return result
}
