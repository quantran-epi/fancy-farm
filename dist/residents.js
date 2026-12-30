import {tradeKit} from './work-kit.js'
// Stable identities belong to people. A post on the map is just an address.
import {parties} from './camp-people.js'
import {districts,reserveFood} from './frontier.js'
import {minuteOf,skyAt,storm} from './climate.js'

const {min,max,floor}=Math
const first=['Bình','Hoa','Trung','Đan','Nguyên','Khánh','Hải','Anh','Ly','Hiếu','Lan','Hiền','Tâm','Phong','Sáng','Nhi','Dương','Hương','Hùng','Lộc','Ngân','Bảo','Nam','Thảo','Trà','Tuệ','Vinh','Hà','Cúc','Hồng','Vũ']
const middle=['Minh','Thanh','Ngọc','Thiên','Hà','An','Hoài','Khánh','Gia','Tường']
const craft=['bếp','lâm nghiệp','cơ khí','y tế','trinh sát','đường sông','buôn bán','săn bắt','đánh cá','sửa xe']
const traits=['Thận trọng','Hào hiệp','Tham vọng','Kiên nhẫn','Hiếu kỳ','Độc lập']
const duties=['Học nghề','Đang nghỉ','Dùng bữa','Đi lấy nước','Kiếm thức ăn','Giữ cổng','Chăm người ốm','Làm nghề','Chăm gia đình','Đang hồi phục','Bị bắt','Đi giao hàng','Lên đường','Tổ chức ca trực','Đang đi học','Đi chợ phiên','Sửa lại nơi ở']
export const task=p=>p.action===7?tradeKit(p)[0]:duties[p.action]
export const personality=p=>traits[p.trait]
export const leaderOf=town=>town?.list.find(p=>p.id===town.chief)
export const adult=p=>p.age>=18
const cap=n=>max(0,min(100,n))
export function variation(key){
 let x=key|0
 x=Math.imul(x^(x>>>16),0x7feb352d)
 x=Math.imul(x^(x>>>15),0x846ca68b)
 return (x^(x>>>16))>>>0
}
export function rememberPerson(p,at,text,id){
 if(!p||p.log[0]?.id===id&&id!=null)return
 p.log.unshift({at,text,...(id!=null?{id}:{})})
 p.log.length=min(p.log.length,4)
}
function recruit(w,s,i,k){
 const id=++w.nextPerson,code=variation(w.birth+id*73471),chief=k===1
 const member=parties[i]?.[k]
 const kid=member?.scale<.6
 const old=!s.cycle&&member
 const name=chief?s.leader:old?member.name:k===2&&s.project?s.project.worker:
   !s.cycle&&k===2&&i===8?'Mộc':!s.cycle&&k===2&&i===9?'Sơn Ca':
   middle[(i+s.cycle)%10]+' '+first[(k+s.cycle*11)%first.length]
 const family=!s.cycle&&(i===0?'bep':i===3?'mai'+(k<6?floor(k/2):k-6):'')
 const age=kid?6+code%10:old&&name==='Bà Tư'?67:chief?32+code%25:19+code%37
 return {id,name,age,family,trait:(code>>>5)%traits.length,skill:i,ability:20+(code>>>10)%57,
   hunger:8+code%29,fatigue:(code>>>12)%44,resolve:chief?75:52+code%32,
   action:kid?14:chief?13:7,log:[],esteem:0}
}
export function settleResidents(w,i){
 if(!w.towns)return
 const s=w.groups[i]
 let town=w.towns[i]
 if(!town||town.cycle!==s.cycle){
   town=w.towns[i]={cycle:s.cycle,list:[],chief:0}
 }
 const list=town.list
 if(!s.people){list.length=0;town.chief=0;return}
 while(list.length<s.people){
   const p=recruit(w,s,i,list.length)
   list.push(p)
   if(list.length===2)town.chief=p.id
 }
 // Keep children, the current leader and indispensable specialists when
 // choosing casualties. Outside soldiers only. No reference to Minh's roster.
 while(list.length>s.people){
   let at=list.findLastIndex((p,k)=>k>2&&adult(p)&&p.id!==town.chief&&p.name!==s.apprentice)
   if(at<0)at=list.findLastIndex(p=>adult(p)&&p.id!==town.chief&&p.name!==s.apprentice)
   if(at<0)at=list.length-1
   const [lost]=list.splice(at,1)
   for(const p of list)if(p.ties)delete p.ties[lost.id]
   for(const p of list)if(p.partner===lost.id||p.family&&p.family===lost.family){
     if(p.partner===lost.id){delete p.partner;delete p.union}
     p.resolve=cap(p.resolve-18)
     rememberPerson(p,s.lastClash??w.last,'Mất người thân trong đợt giao tranh.')
   }
 }
 if(!leaderOf(town)){
   const head=list.find(adult)||list[0]
   town.chief=head.id
   s.leader=head.name
 }
}
export function initResidents(g){
 const w=g.frontier
 if(w.towns)return
 w.towns=[]
 w.birth=g.started??w.last
 w.nextPerson=0
 w.thinkAt=w.last+3*60000
 for(const {i} of districts)settleResidents(w,i)
 const family=w.towns[0]
 if(!family.cycle&&family.list.length>=2){
   const [a,b]=family.list
   a.partner=b.id;b.partner=a.id;a.union=b.union='married'
 }
}
export function personalEvent(w,e,value){
 if(!w.towns)return
 for(const [i,cycle] of e.cast){
   const town=w.towns[i]
   if(!town||cycle!==town.cycle)continue
   const first=leaderOf(town)
   const witness=e.type==='care'?town.list.find(p=>p.action===6):
     town.list.find(p=>p.action===5||p.action===6)||town.list[2]
   for(const p of new Set([first,witness])){
     if(!p)continue
     // Keep the actual exchange or treatment after the bulletin rolls off.
     const detail=e.type==='trade'||e.type==='care'
     rememberPerson(p,e.at,detail&&e.detail?e.detail:e.title,e.id)
     if(value)p.esteem=max(-10,min(10,p.esteem+value))
     p.resolve=cap(p.resolve+(value||0)+(e.type==='loss'&&i===e.cast[1][0]?-8:0))
   }
 }
}
// One work shift every five minutes. Needs compete for time. A medical
// emergency, a meal or a protected child can take priority over production.
export function chooseTask(p,c){
 if(c.captive)return 10
 if(c.hurt)return 9
 if(c.away)return 12
 if(c.project&&p.hunger<65&&p.fatigue<80)return 7
 if(p.hunger>=65&&c.canEat)return 2
 if(!adult(p))return c.dark||p.fatigue>=60?1:14
 const scores=[
   [1,p.fatigue+(c.dark?24:0)],
   [3,c.lowWater?89:0],
   [4,c.lowFood?78+(p.skill===8?11:0):0],
   [5,c.danger?93+(p.trait===0?8:0):c.unwatched?58:0],
   [6,c.wounds?75+(p.skill===3?20:p.trait===1?13:0):0],
   [8,c.dependents&&p.family?40+(p.trait===1?19:0):0],
   [13,c.chief?56:0],
   [0,p.ability<50?40+(p.trait===4?18:0):0],
   [7,34+p.ability/5+(p.trait===3?9:0)]
 ]
 return scores.reduce((a,b)=>a[1]>=b[1]?a:b)[0]
}
// Reconcile the roster at the same instant as a clash, release, return or
// recovery. No food, fatigue, progress, dice or shift time is consumed here.
function interrupts(g,i,t){
 const w=g.frontier,s=w.groups[i],town=w.towns[i],list=town.list,r=g.outside?.runners[i]
 if(!list.length)return
 const captive=s.captive?list.findLast(adult):null
 const away=k=>k===0&&r?.d>0||k===1&&(g.outside?.visit?.order.i===i||g.drop?.runners?.[i]?.d>0)||
    i===2&&g.outside?.raid&&(k===5||k===6)
 const count=s.heal>t?s.injured:0
 const market=w.society?.market
 const guest=market&&t>=market.at&&t<market.until&&market.cast.every(([j,c])=>w.groups[j].people&&w.groups[j].cycle===c)?
    market.guests?.find(v=>v.i===i)?.id:null
 const carrier=s.handoff?.until>t&&s.handoff.at<=t?s.handoff.id:null
 if(!count&&!captive&&!guest&&!carrier&&!(r?.hurt>t)&&!r?.d&&!away(1)&&!away(5)&&
    !list.some(p=>p.action===6||p.action>=9&&p.action<=12||p.action===15))return
 const fallen=new Set()
 // Keep the same people across shifts and saves. Prefer people actually
 // inside and leave the scout free to bring back food.
 if(count)for(const p of list){
   if(fallen.size>=count)break
   const k=list.indexOf(p)
   if(p.action===9&&p!==captive&&adult(p)&&!away(k)&&!(k===0&&r))fallen.add(p)
 }
 for(let k=list.length-1;k>=0&&fallen.size<count;k--){
   const p=list[k]
   if(p!==captive&&adult(p)&&!away(k))fallen.add(p)
 }
 if(r?.hurt>t&&!away(0))fallen.add(list[0])
 let medic,changed=false
 for(let k=0;k<list.length;k++){
   const p=list[k]
   const next=p===captive?10:away(k)?12:fallen.has(p)?9:p.id===guest?15:p.id===carrier?11:0
   if(next&&p.action!==next){
     if(![6,9,10,11,12,15].includes(p.action))p.resume=p.action
     p.action=next;changed=true
   }else if(!next&&([9,10,11,12,15].includes(p.action)||p.action===6&&(!fallen.size||medic))){
     p.action=p.resume??(p.id===town.chief?13:adult(p)?7:14)
     delete p.resume
     changed=true
   }
   if(p.action===6)medic=p
 }
 if(!medic&&fallen.size){
   medic=list.filter(p=>adult(p)&&![1,2,5,9,10,11,12,15].includes(p.action)&&p.id!==s.project?.actor)
     .sort((a,b)=>Number(b.skill===3)-Number(a.skill===3)||b.ability-a.ability)[0]
   if(medic){medic.resume=medic.action;medic.action=6;changed=true}
 }
 if(changed&&town.watch!=null){
   town.watch=list.filter(p=>p.action===5).length
   town.medic=medic?1:0
 }
}
export function syncDuties(g,t){
 for(const {i} of districts)interrupts(g,i,t)
}
// Work credit is earned only on live shifts. Waiting offline does not
// turn a missed meal or an interrupted job into a completed one.
function workShift(w,i,p,t){
 const project=w.groups[i].project
 if(!project?.job||project.actor!==p.id||project.phase||p.action!==7)return
 project.done=min(project.shifts,project.done+1)
 if(project.done===project.shifts)project.due=t
}
const step=300000
export function liveShift(g,t){
 const w=g.frontier
 if(t<w.thinkAt)return false
 w.thinkAt=t+step
 const clock=minuteOf(t)%1440,dark=clock<330||clock>=1260
 for(const {i} of districts){
   const s=w.groups[i],town=w.towns[i],r=g.outside?.runners[i]
   if(!s.people||s.evacuation)continue
   const list=town.list,food=reserveFood(g,i)
   const danger=s.owner!=null||w.battle?.target===i||g.outside?.raid?.target===i
   interrupts(g,i,t)
   let guard=0,care=0,produce=0,water=0
   const dependents=list.some(p=>!adult(p))
   const wounds=list.some(p=>p.action===9)
   const builder=s.works&&!s.works.done&&!danger&&!s.captive&&food.food&&s.water&&
     list.findLast((p,k)=>adult(p)&&(!r||k>=2)&&p.hunger<65&&p.fatigue<80&&![6,9,10,11,12,15].includes(p.action))
   const queue=list.slice().sort((a,b)=>b.hunger-a.hunger)
   for(const p of queue){
     const action=p===builder?16:[11,15].includes(p.action)?p.action:chooseTask(p,{captive:p.action===10,hurt:p.action===9,away:p.action===12,
       project:(s.project?.job?s.project.actor===p.id:s.project?.worker===p.name)&&s.project.phase===0&&!danger&&!s.captive&&food.food&&s.water,
       dark,danger,unwatched:!guard,wounds:!care&&wounds,dependents,
       lowWater:s.water+water<2*s.people,lowFood:food.food+produce<(r?3:s.people),
       chief:p.id===town.chief,canEat:r?town.served>0:food.food>0})
     delete p.resume
     p.action=action
     if(!danger&&!s.captive&&food.food&&s.water&&!(skyAt(t)===storm&&[1,4,8].includes(i)))workShift(w,i,p,t)
     if(action===10)continue
     if(action===2){
       if(r)town.served--
       else food.food--
       p.hunger=max(0,p.hunger-63)
       if(s.water>0)s.water--
     }else p.hunger=cap(p.hunger+2+(action===4||action===5?2:0))
     p.fatigue=cap(p.fatigue+([1,9].includes(action)?-35:action===2?-9:6))
     if(action===5)guard++
     if(action===6)care++
     if(action===4&&!danger&&skyAt(t)!==storm)produce++
     if(action===3&&s.owner==null)water++
     if(action===0)p.ability=min(100,p.ability+1)
     if(p.hunger>=85||p.fatigue>=95)p.resolve=cap(p.resolve-5)
     else if(action===2||action===1)p.resolve=cap(p.resolve+3)
   }
   // The five gate runners gather their own food on the existing trails.
   // They also pay for meals at the gate. Never charge their store twice.
   if(s.works?.done){
     if(s.works.kind==='well'&&water)water++
     if(s.works.kind==='garden'&&produce)produce++
   }
   if(!r&&produce&&food.food<4*s.people)food.food=min(4*s.people,food.food+produce)
   if(water)s.water=min(4*s.people,s.water+water)
   town.watch=guard
   town.medic=care
   town.discontent=list.filter(p=>adult(p)&&p.resolve<35).length
   if(care&&s.meds&&s.heal>t+120000&&s.treatedUntil!==s.heal)s.heal-=30000
 }
 return true
}
export const speciality=p=>craft[p.skill]
