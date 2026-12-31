import {teamAt} from './teams.js'
import {bases} from './outpost-sites.js'
import {DAY,HOUR,skyAt,isRain} from './climate.js'

export const orders=[
 ['Giữ trạm','Tuần tra, bảo vệ trạm và chăm ruộng.'],
 ['Chặn từ xa','Điều drone đánh chặn trên sông, tiếp tục giữ trạm.'],
 ['Tăng gia','Tăng sản lượng đến 50%, vẫn trực chiến tại trạm.']
]
export const equipment='4 tháp súng máy nòng đôi · Chòi chỉ huy có radar · 6 súng trường tấn công · 2 súng bắn tỉa · 1 drone vũ trang'
const crops=[0,2,1,3,22,21],days=[2,3,4,3,3,4]
export const stationSize=1+bases[0].watch.length+bases[0].squad.length
export const minimumWatch=1+bases[0].watch.length
export const foodLimit=216,waterLimit=144
// Jobs saved before the expansion already paid for one soldier.
export function deployed(j,i,t){
 const team=teamAt(j,i)
 return team&&t>=team.start&&t<team.end?(team.size??1):0
}
// Hold one day of food and water for the whole roster before volunteering.
export function supplyBlock(s,{food,water,ammo}){
 if(s.food<food+3*s.crew)return 'Giữ suất ăn dự trữ'
 if(s.water<water+4*s.crew)return 'Giữ nước dự trữ'
 return s.ammo<ammo+6?'Thiếu đạn':''
}
const shift=6*HOUR
export function newOutposts(t){
 return bases.map((_,i)=>({
   joined:t,since:t,order:0,ammo:24000,defended:0,intercepts:0,
   crew:stationSize,tended:t,water:88,food:96,harvests:0,
   beds:[0,1,2].map(j=>({seed:(i+j*2)%crops.length,age:j*18*HOUR,extra:0}))
 }))
}
// Each detachment has its own well, seed stock and pantry. Charge work
// only for real time spent on a particular order, including partial shifts.
function tend(s,until,away=0){
 const elapsed=until-s.tended
 if(elapsed<=0)return
 const old=s.crew==null,crew=(s.crew??3)-away
 const shifts=Math.floor((until-s.joined)/shift)-Math.floor((s.tended-s.joined)/shift)
 s.tended=until
 if(shifts){
   // When stocks run low, the grower gathers food between harvests
   // and draws extra water locally. Never charge Minh or another post.
   if(!old&&s.food<3*s.crew)s.food+=2*s.crew
   if(!old&&s.water<4*s.crew)s.water+=14
   const rain=isRain(skyAt(until))
   const well=old?6:14
   s.water=Math.min(old?90:waterLimit,s.water+well+(rain?3:0)-crew-(rain?0:3))
   if(Math.floor((until-s.joined)/shift)%4!==0)s.food=Math.max(0,s.food-crew)
 }
 for(const bed of s.beds){
   const duration=days[bed.seed]*DAY
   bed.age+=elapsed
   if(s.order===2)bed.extra+=elapsed
   if(bed.age>=duration){
     const yieldSize=old?12:36
     s.food=Math.min(old?120:foodLimit,s.food+yieldSize+Math.floor(yieldSize*.5*bed.extra/duration))
     s.harvests++
     bed.seed=(bed.seed+1)%crops.length
     bed.age-=duration
     bed.extra=0
   }
 }
}
export function syncOutposts(g,t){
 g.outposts??=newOutposts(t)
 for(const [i,s] of g.outposts.entries()){
   const first=s.joined+(Math.floor((s.tended-s.joined)/shift)+1)*shift
   for(let at=first;at<=t;at+=shift)tend(s,at,deployed(g.rescue?.job,i,at))
   if(s.crew==null){
     // Settle old shifts at their old rates first. New recruits bring
     // their own provisions once, including when the store was empty.
     s.crew=stationSize
     s.food+=(stationSize-3)*9
     s.water+=(stationSize-3)*4
   }
 }
}
export function fieldState(s,t){
 return s.beds.map(({seed,age})=>{
   const duration=days[seed]*DAY,work=age+Math.max(0,t-s.tended)
   return {id:crops[seed],progress:Math.min(1,work/duration),left:Math.max(0,duration-work)}
 })
}
export function issueOrder(g,i,order,t){
 const s=g.outposts?.[i]
 if(!s||!Number.isInteger(order)||!orders[order]||s.order===order||t<s.since||t<s.tended)return false
 syncOutposts(g,t)
 tend(s,t)
 s.since=t;s.order=order
 return true
}
// A lookout from the same hostile wave probes the station fence. The
// encounter shares the raid clock, including the single 48h offline cadence.
export function secureBase(g,raid,t){
 const s=g.outposts?.[raid.sector],start=raid.raiders[0]?.start
 if(!s||start<s.joined||start==null||raid.scout)return
 const at=start+3000
 if(t<at)return
 const spent=Math.min(4,s.ammo)
 s.ammo-=spent
 raid.scout={at,spent}
 if(spent){
   s.defended++
   s.lastDefense=at
 }
}
export function intercept(g,sector,at){
 const s=g.outposts?.[sector]
 if(!s||s.order!==1||s.since>at||s.ammo<2)return false
 s.ammo-=2
 s.intercepts++
 s.lastIntercept=at
 return true
}
