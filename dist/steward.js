// Commands are durable, finite jobs. Tâm never borrows Minh's activity
// slot. Walking, work and the trip back all use the same real clock.
import {items,seeds,animalState,grow,feed,milk,plant,water,harvest} from './farm.js'
import {herds,syncFlocks,incubate,butcher,atBarn,stall,pondId} from './herds.js'
import {DAY,HOUR} from './climate.js'
import {log} from './life.js'

export const homeSpot=[1.57,-2.19]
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
   return [[homeSpot,door],[inside,[0,z],[side*.756,z]],side*Math.PI/2]
 }
 if(id===pondId)return [[homeSpot,gate,[.34,5.9],[4.45,5.9],[5.83,5.36],[6.75,3.75],[6.624,2.919]],null,Math.PI]
 const cow=id===1,meal=key==='feed'
 const point=cow?(meal?[-4.74,2.49]:[-5.14,1.19]):(meal?[-5,3.47]:[-4.94,3.39])
 return [[homeSpot,gate,[-4.75,-1.42],[-4.775,point[1]],point],null,cow?-.81:key==='collect'?3.065:-1.19]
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
 job.end+=key==='collect'?4400:key==='butcher'?5250:2900
 job.steps.push({x:at[0],z:at[1],a,start,end:job.end,key,...extra})
 job.total++
}
function giveOrder(g,{key,id,food,confirmed=false,auto=false},t=Date.now()){
 if(g.steward||!Object.hasOwn(names,key))return false
 const job={key,id,food,auto,steps:[],end:t,total:0,done:0,skipped:0,index:0}
 if(garden.includes(key)){
   const beds=availableBeds(g,key).filter(i=>!auto||!reserved(g,i))
   if(!beds.length||key==='sow'&&!auto&&!seeds.includes(id))return false
   job.title=names[key]+(key==='sow'&&!auto?' '+items[id][0].toLowerCase():'')+' · '+beds.length+' ô'
   let pos=gate
   walk(job,[homeSpot,gate])
   for(const field of beds){
     const [x,z]=bedCenter(field),a=Math.sign(x)*Math.PI/2
     const at=[x-Math.sign(x)*.702,z]
     walk(job,[pos,[pos[0],z],at])
     const crop=key==='sow'?(auto?pickSeed(g,job.steps):id):g.plots[field].id
     work(job,at,a,key,{field,crop})
     if(key==='sow')work(job,at,a,'water',{field,crop})
     pos=at
   }
   walk(job,[pos,[gate[0],pos[1]],gate,homeSpot])
 }else if(key==='fruit'){
   if(g.fruit>t)return false
   const route=[homeSpot,gate,[-4.75,-1.42],[-7.064,-1.069]]
   job.title=names.fruit
   walk(job,route);work(job,route.at(-1),-.916,key);walk(job,route.reverse())
 }else{
   if(!Number.isInteger(id)||!eligible(g,key,id,food,t)||key==='butcher'&&confirmed!==true)return false
   const h=herds[id]
   job.confirmed=confirmed===true&&!auto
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
function complete(g,job,step){
 const {key,field,crop,end:t}=step,{id,food}=job
 if(job.auto&&busyWith(g,step,job))return false
 if(key==='fruit'){
   if(g.fruit>t)return false
   g.inv[8]+=3;g.fruit=t+14*DAY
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
 if(key==='feed')return feed(g,id,t,food)
 if(key==='incubate')return incubate(g,id,t)
 return key==='butcher'&&job.confirmed===true&&!job.auto&&g.flocks[id].adults===step.adults&&butcher(g,id,'Tâm',t)
}
function advanceJob(g,t){
 const job=g.steward
 if(!job)return
 let changed=false
 while(job.index<job.steps.length&&job.steps[job.index].end<=t){
   const step=job.steps[job.index++]
   if(!step.key)continue
   if(complete(g,job,step))job.done++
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
export function stewardPose(g,t){
 const job=g.steward
 let i=job?.index
 while(job&&job.steps[i]?.end<=t)i++
 const s=job?.steps[i]
 if(!s)return {x:homeSpot[0],z:homeSpot[1],a:-.32,step:0}
 if(s.key)return {...s,id:s.crop??job.id,food:job.food,step:0}
 const f=Math.max(0,(t-s.start)/(s.end-s.start))
 return {x:s.x+f*(s.u-s.x),z:s.z+f*(s.v-s.z),a:s.a,barn:s.barn,step:Math.sin(t*.012)}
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
// Estimate days of feed left from actual portions, crop times and standing
// crops. Prefer the quickest accepted ration for a depleted herd.
function pickSeed(g,steps){
 const projected=g.inv.slice()
 for(const p of g.plots)if(p)projected[p.id]+=3
 for(const s of steps)if(s.key==='sow')projected[s.crop]+=3
 // One short-cycle food crop for Minh, even when all the pens need feed.
 if(projected[23]<3)return 23
 // Budget a common crop once, including all mouths that rely on it.
 // Older, slower alternatives remain available to eat, not guaranteed supply.
 const demand=new Map()
 for(const h of herds){
   const seed=h.foods.reduce((a,b)=>items[b][2]<items[a][2]?b:a)
   const daily=h.qty*24/h.hours
   demand.set(seed,(demand.get(seed)??0)+daily)
 }
 let seed,least=Infinity
 for(const [id,daily] of demand){
   // Start slower crops earlier. Multiple beds can be sown in one visit.
   const slack=projected[id]/daily-items[id][2]
   if(slack<least){least=slack;seed=id}
 }
 // With three spare days beyond every next harvest, stock the kitchen.
 if(least>=3){
   for(const id of [1,5,24,3,2,4,21,0,26,23])if(projected[id]<3)return id
 }
 return seed
}
// Only the following non-destructive chores are eligible for automation.
// No random catch-up, trade, slaughter or use of Minh's personal action slot.
function planChores(g,t){
 syncFlocks(g,t);grow(g,t)
 const run=(key,id,food)=>giveOrder(g,{key,id,food,auto:true},t)
 if(run('water')||run('reap'))return true
 for(const [i,h] of herds.entries()){
   if(busyWith(g,{},{id:i}))continue
   if(run('collect',i))return true
   if(animalState(g,i,t).status==='hungry'){
     const food=h.foods.filter(id=>g.inv[id]>=h.qty).sort((a,b)=>g.inv[b]-g.inv[a])[0]
     if(food!=null&&run('feed',i,food))return true
   }
 }
 if(g.life.activity?.key!=='fruit'&&run('fruit'))return true
 return run('sow')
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
 let changed=false
 while(true){
   if(g.steward){
     const end=g.steward.end
     if(advanceJob(g,t))changed=true
     if(g.steward)break
     e.next=end
   }
   if(e.next>t)break
   if(e.priority){
     const order=e.priority
     e.priority=null
     if(giveOrder(g,order,e.next)){changed=true;continue}
     e.last='Đã bỏ qua lệnh vì tình trạng đàn hoặc kho đã thay đổi.'
     changed=true
   }
   if(!e.enabled)break
   if(planChores(g,e.next)){changed=true;continue}
   // Rest until a biological deadline, a dry bed, or the next weather hour.
   const deadlines=[g.fruit,...g.animals]
   for(const p of g.plots)if(p)deadlines.push(p.wetUntil,p.last+p.duration-p.grown)
   e.next=Math.min((Math.floor(e.next/HOUR)+1)*HOUR,...deadlines.filter(d=>d>e.next))
 }
 return changed
}
export function setAutomatic(g,on,t=Date.now()){
 syncSteward(g,t)
 const e=g.estate
 e.enabled=!!on;e.next=t
 if(!on&&g.steward?.auto)dismiss(g,t)
 syncSteward(g,t)
}
export function cancelOrder(g,t=Date.now()){
 syncSteward(g,t)
 g.estate.priority=null
 if(g.steward&&!g.steward.auto)dismiss(g,t)
}
// Manual requests take priority. Only a separately confirmed order can
// remove one adult. The herd and food are checked once more at the pen.
export function orderSteward(g,{key,id,food,confirmed=false},t=Date.now()){
 syncSteward(g,t)
 const e=g.estate
 if(!e||e.priority||g.steward&&!g.steward.auto||!Object.hasOwn(names,key))return false
 if(key==='butcher'&&confirmed!==true)return false
 if(garden.includes(key)){
   if(!availableBeds(g,key).length||key==='sow'&&!seeds.includes(id))return false
 }else if(key==='fruit'?g.fruit>t:!Number.isInteger(id)||!eligible(g,key,id,food,t))return false
 const order={key,id,food,confirmed:confirmed===true}
 if(g.steward){
   dismiss(g,t)
   if(g.steward){e.priority=order;return true}
 }
 return giveOrder(g,order,t)
}
