import {districts,reserveFood} from './frontier.js'
import {campRoute,stationRoute} from './station-roads.js'

// Remember only loot that actually reached each hideout. A new group in
// the same yard cannot inherit another group's robbery.
export function recordTheft(w,i,by,n){
 if(!w||n<=0||!w.groups[i]||!w.groups[by])return
 const s=w.groups[i],cycle=w.groups[by].cycle
 const trail=s.lootTrail=(s.lootTrail||[]).filter(p=>p.n>0&&w.groups[p.by]?.cycle===p.cycle)
 let q=trail.find(p=>p.by===by&&p.cycle===cycle)
 if(!q){q={by,cycle,n:0};trail.push(q)}
 q.n+=n;s.stolen=(s.stolen||0)+n
}
export function trace(g,i,kind){
 const w=g.frontier,s=w.groups[i]
 if(kind!==2&&kind!==3)return
 const valid=q=>q&&q.by!==i&&districts[q.by]?.hostile&&w.groups[q.by]?.people&&
   (q.cycle==null||w.groups[q.by].cycle===q.cycle)
 const q=kind===2?s.captive:s.lootTrail?.find(p=>valid(p)&&p.n>0&&reserveFood(g,p.by)?.food>0)
 if(!valid(q))return
 const site=q.by,cycle=w.groups[site].cycle
 const list=w.towns?.[i]?.list
 const held=list?.findIndex(p=>p.action===10)
 const slot=held>=0?held:list?.findLastIndex(p=>p.age>=18)
 return {site,cycle,...(kind===2?{until:q.until,slot:slot>=0?slot:s.people-1}:{}),
   drive:campRoute(site,i).travel}
}
export const assaultTime=46000,clearRoad=3600,deliveryTime=18000
export function scheduleStops(j,via,i){
 const at=j.arrival+assaultTime
 via.leave=at+clearRoad
 via.drop=via.leave+via.drive
 if(j.support){
   j.support.back=at
   j.support.end=at+j.support.travel
 }
 j.via=via;j.target=i
 j.end=j.back+stationRoute(j.source,i,true).travel
 j.collectAt=at-13300
 j.handoffAt=via.drop+7800
}
// Resolve a single view of the currently occupied yard, for gates,
// defenders, the physical squad, cargo and the observation camera.
export function atSite(j,t){
 const v=j?.via
 if(!v)return j
 if(t<v.leave||j.aborted)return {...j,home:j.target,target:v.site,cycle:v.cycle,back:j.aborted?j.back:v.leave-clearRoad,
   recovery:true}
 if(t<v.drop||!v.taken||v.cancelled)return null
 return {...j,returning:true,arrival:v.drop,fight:null,support:null}
}
export function pickupTarget(g,j){
 const v=j.via,s=g.frontier.groups[j.target],gang=g.frontier.groups[v.site]
 if(!gang?.people||gang.cycle!==v.cycle||!s?.people||s.cycle!==j.cycle)return
 if(j.kind===2){
   const p=s.captive
   if(!p||p.by!==v.site||p.until!==v.until||j.back>=p.until)return
   return p
 }
 return s.lootTrail?.find(p=>p.by===v.site&&p.cycle===v.cycle&&p.n>0)
}
export function collectRescue(g,j){
 const v=j.via,s=g.frontier.groups[j.target],q=pickupTarget(g,j)
 if(j.kind===2&&q)v.taken=1
 if(j.kind===3&&q){
   const store=reserveFood(g,v.site)
   const n=Math.min(4,s.stolen,q.n,store.food)
   if(n>0){
     q.n-=n;store.food-=n;v.taken=n
     s.lootTrail=s.lootTrail.filter(p=>p.n)
   }
 }
 if(!v.taken){
   v.cancelled=true
   j.outcome=j.kind===2?'Không còn ai bị giữ ở đây.':'Kho không còn lương thực để lấy lại.'
 }
}
export function deliverRescue(g,j,t){
 const v=j?.via
 if(!v?.taken||v.cancelled||j.aborted||j.delivered||t<j.handoffAt)return false
 const s=g.frontier.groups[j.target]
 if(!s.people||s.cycle!==j.cycle){v.cancelled=true;j.outcome='Trại đã chuyển đi.';return true}
 if(j.kind===2){
   if(s.captive?.until!==v.until||s.captive.by!==v.site){v.cancelled=true;j.outcome='Người bị bắt đã về.';return true}
   delete s.captive
   s.spirit=Math.min(100,s.spirit+18)
   j.outcome='Đã đưa người bị bắt về trại'
 }else{
   reserveFood(g,j.target).food+=v.taken
   s.stolen=Math.max(0,s.stolen-v.taken)
   j.outcome='Đã trả lại '+v.taken+' phần ăn cho '+districts[j.target].name
 }
 j.delivered=true
 return true
}
