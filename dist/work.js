// Save the intent while Minh walks. Inventory, props and deadlines change
// in one transaction only after the renderer confirms he reached the spot.
import {DAY} from './climate.js'
import {beginActivity,syncLife} from './life.js'
import {build,collect,deliver,feed,harvest,items,plant,produce,water} from './farm.js'

const delay={
 reap:1650,fruit:1650,sow:1400,water:1400,feedHen:1050,feedCow:1050,
 cook:1350,collect:1050,repair:1800,trade:1150,wood:1600,tidy:1500,flame:1100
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

// Alternate direction by row. Only visit beds ripe when the tour starts.
export function harvestRoute(plots){
 const width=4,fields=[]
 for(let i=0;i<plots.length;i+=width){
   const row=[]
   for(let j=i;j<i+width;j++)if(eligiblePlot(plots[j],'reap'))row.push(j)
   fields.push(...(i/width%2?row.reverse():row))
 }
 return fields
}

function apply(g,a,t){
 const {key,id}=a
 switch(key){
 case 'reap':case 'sow':case 'water':{
   if(a.tour){
     if(!harvest(g,a.field,t))return false
     a.done++
     if(a.done===a.fields.length)return {message:'+'+a.done*3+' nông sản vào kho'}
     a.field=a.fields[a.done]
     a.id=g.plots[a.field].id
     delete a.workingAt
     return {next:true}
   }
   let count=0
   for(const i of a.fields){
     if(key==='reap'?harvest(g,i,t):key==='water'?water(g,i,t):plant(g,i,id,t))count++
   }
   if(!count)return false
   if(key==='reap')return {message:'+'+count*3+' '+(count>1?'nông sản':items[id][0].toLowerCase())+' vào kho'}
   return {message:(key==='sow'?'Đã gieo ':'Đã tưới ')+count+' ô'}
 }
 case 'fruit':{
   if(g.fruit>t)return false
   const n=g.build[1]?5:3
   g.inv[8]+=n;g.fruit=t+DAY
   return {message:'+'+n+' quả táo vào kho'}
 }
 case 'feedHen':case 'feedCow':
   return feed(g,key==='feedHen'?0:1,t)&&{message:key==='feedHen'?'Gà đang ăn thóc':'Bò đang ăn cà rốt'}
 case 'trade':{
   const goods=deliver(g,id)
   return goods&&{goods}
 }
 case 'cook':return produce(g,a.recipe,t)&&{message:'Đã thêm vào hàng chờ'}
 case 'collect':return collect(g,t,a.machine)&&{message:'+1 '+items[id][0].toLowerCase()+' vào kho'}
 case 'repair':return build(g,id)&&{message:'Đã nâng cấp'}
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
 const immediate=['milk','eggs','sleep','nap','fish','bench'].includes(a.key)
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
