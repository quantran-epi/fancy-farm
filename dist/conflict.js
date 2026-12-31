import {onGuard} from './field-duty.js'
import {replyFor,timeLeft} from './decision-time.js'
import {departure,shelter,settleConvoys,settleSite,repairShift,fortification} from './site-history.js'
import {mobilize,presentAlly,loot,ambushScore} from './band-politics.js'
import {council,warning} from './council.js'
import {socialTime} from './social.js'
import {settleResidents,liveShift,syncDuties} from './residents.js'
import {minuteOf,storm,skyAt} from './climate.js'
import {syncDays,peacefulRoutes} from './valley-days.js'
import {chooseBattle} from './valley-pressure.js'
// One live encounter at a time. Resolve an already started siege on return,
// but never replay a pile of missed attacks against an absent player.
import {districts,settlement,faction,reserveFood,availablePeople} from './frontier.js'
import {honor,diplomacy} from './diplomacy.js'
import {beginChapter,finishChapter} from './chronicles.js'
import {syncCommunity,watchAt} from './valley-life.js'
import {forgetGroup,record} from './valley-memory.js'
const {min,max,floor}=Math
const minute=60000
export const battleKinds=['Cướp kho','Giành nguồn nước','Bắt người','Phong tỏa','Đánh đoàn hàng','Tranh địa bàn']
const leaders=['Sơn','Diên','Liên Hoa','Phương','Bách Hà','Trâm','Đức Thành','Châu Anh','Kỳ','Lan Chi','Nhiên','Tân']
export function report(g,t,text){
 const w=g.frontier
 w.history.unshift({at:t,text})
 w.history.length=min(24,w.history.length)
 // Outside history stays in the valley, separate from Minh’s diary.
}
function busy(g,i){
 return g.drop&&i<5||g.outside?.visit?.order.i===i||g.rescue?.job?.guest&&(g.rescue.job.target===i||g.rescue.job.via?.site===i)||
   g.outside?.raid&&(i===2||g.outside.raid.target===i)
}
export function casualties(g,i,n,t){
 const w=g.frontier,s=w.groups[i]
 if(!s.people||n<=0)return 0
 const lost=min(s.people,n)
 s.people-=lost
 s.losses=(s.losses||0)+lost
 s.injured=min(s.injured,s.people)
 s.spirit=max(0,s.spirit-10*lost)
 // Remaining households evacuate together when the camp has no watch.
 if(s.people<(i===2?7:districts[i].hostile?5:3)||s.spirit<=0){
   if(busy(g,i)){s.people=i===2?max(7,s.people):max(3,s.people);s.evacuation=true;settleResidents(w,i);return lost}
   const name=faction(g,i)
   if(s.people>=2&&s.apprentice)s.successor=s.apprentice
   departure(w,i,t,s.people?'rời trại sau khi hàng rào vỡ.':'đã mất địa bàn trong giao tranh.')
   shelter(g,i,t)
   delete s.project
   s.people=0;s.injured=0;s.arrival=t+(4+(s.cycle+i)%4)*minute
   forgetGroup(w,i)
   delete s.owner;delete s.pact;delete s.captive
   for(const v of w.groups){
     if(v.owner===i)delete v.owner
     if(v.captive?.by===i)delete v.captive
   }
   const r=g.outside?.runners[i]
   if(r)Object.assign(r,{escortUntil:0,vacant:true,d:0,phase:'home',food:0,failed:false,hurt:0,pressure:0})
   report(g,t,name+' đã tan rã. Người còn lại rời đi tìm chỗ trú.')
 }
 settleResidents(w,i)
 return lost
}
function rebuild(g,i,at){
 const w=g.frontier,previous=w.groups[i],cycle=previous.cycle+1
 const s=w.groups[i]=settlement(i,cycle)
 s.leader=previous.successor||leaders[(i+cycle*3)%leaders.length]
 s.people=max(3,s.people-(i+cycle)%3)
 s.tended=at
 settleResidents(w,i)
 settleSite(w,i,at,previous)
 const r=g.outside?.runners[i]
 if(r)Object.assign(r,{vacant:false,food:6,meal:at+45000,phase:'home',next:at+3500,cooldown:0,hurt:0,
   d:0,wounds:0,detour:false,report:'Nhóm mới đang sửa cổng',rounds:i===2?4:0})
 if(g.life.contacts)delete g.life.contacts[i]
 report(g,at,faction(g,i)+' · '+s.leader+(previous.successor?' tiếp quản và dẫn ':' dẫn ')+s.people+' người '+(cycle%2&&!previous.successor?'từ nơi khác đến.':'tái lập trại.'))
}
export function battleTitle(b){
 return districts[b.from].name+' → '+districts[b.target].name+' · '+(b.betrayal?'Phản bội đồng minh':b.ambush?'Phục kích đoàn hàng':battleKinds[b.kind])
}
function startBattle(g,t){
 const w=g.frontier
 // Keep the current case playable. Other districts still fight on their
 // own schedule, including while the player is deciding about an escort.
 const plan=chooseBattle(g,t,i=>(!busy(g,i)||onGuard(g.rescue?.job,i,t,w.groups[i].cycle))&&!w.thread?.cast.some(p=>p.i===i))
 if(!plan){w.next=t+12000;return}
 const {from,target,ally}=plan
 w.groups[from].ammo-=4
 const b=w.battle={...plan,at:t,clash:t+55000,end:t+95000,
   sourceCycle:w.groups[from].cycle,targetCycle:w.groups[target].cycle}
 if(ally!=null)b.allyCycle=w.groups[ally].cycle
 mobilize(w,b)
 if(b.ambush)w.groups[target].lastIntercept=b.ambush.id
 w.round=(w.round||0)+1
 const title=battleTitle(b)+(ally!=null?' · Liên minh với '+districts[ally].name:'')
 b.origin=record(w,t,'threat',[from,target],title,b.reason,b.after).id
 report(g,t,'⚠ '+title)
 beginChapter(g,b)
}
// Give both sides time to regroup. After mobilisation, distance between
// clashes depends on attrition, the weather and how many bands can still move.
function regroup(w,b){
 const t=b.end,night=minuteOf(t)%1440
 const tired=w.groups.filter((s,i)=>districts[i].hostile&&(!s.people||s.injured||s.secured>t||s.spirit<45)).length
 const slow=(night<330||night>=1260?4:0)+(skyAt(t)===storm?8:0)+tired*2
 const lull=w.round>2&&(b.roll<18||tired>=3)
 const delay=3+b.roll%5+slow+(lull?25+tired*8:0)
 return t+delay*minute+(b.roll*379%60)*1000
}
function settleBattle(g,b){
 const w=g.frontier,{from,target,kind,ally,roll,end:t}=b,a=w.groups[from],v=w.groups[target]
 w.battle=null
 w.next=regroup(w,b)
 if(!a.people||!v.people||a.cycle!==b.sourceCycle||v.cycle!==b.targetCycle)return
 const muster=availablePeople(v,t)
 const j=g.rescue?.job
 const posted=j?.guardShift?onGuard(j,target,t,v.cycle):j?.operation&&!j.aborted&&j.kind!==6&&j.target===target&&j.arrival<=t&&t<j.back
 const help=(posted&&j.support?85:posted||v.protectedUntil>t?55:0)+(b.support||0)+(honor(g,target,t)?52:0)+(w.scoutedUntil>t?8:0)
 const support=presentAlly(w,b,t)
 a.lastClash=v.lastClash=t
 const attack=b.size*5+(support?11:0)+roll%22+(w.rage||0)
 const watch=watchAt(w,target,t)
 const sentry=watch?null:warning(w,target,t)
 const local=min(4,w.towns[target].watch||0)
 const gate=fortification(v)+(v.reinforced>t?v.gateBonus:0)
 const defense=gate+local+(watch?8:sentry!=null?6:0)+muster*2+v.spirit/6+help+(b.intel||0)+(v.ammo>0?11:0)
 const noise=attack+defense>66
 const surprise=ambushScore(b,w,watch,sentry,help)
 const surge=noise&&roll%3===0
 if(v.ammo>0)v.ammo-=min(4,v.ammo)
 let outcome
 if(defense>=attack+surprise||surge){
   outcome=surge?'Tiếng súng kéo zombie tới, toán cướp tháo chạy':'Giữ được cổng'
   if(b.joint&&support){
     for(const i of [from,ally]){
       const pact=w.groups[i].compact
       pact.defeats=(pact.defeats||0)+1
     }
   }
   a.spirit=max(0,a.spirit-9)
   a.injured=min(a.people,1+roll%2);a.heal=t+minute*3
   if(roll%3===0||help>0)casualties(g,from,1,t)
   v.spirit=min(100,v.spirit+9)
 }else{
   if(b.ambush){
     outcome=loot(g,b,b.ambush.key,min(b.ambush.key==='meds'?1:3,b.ambush.amount??1),support)
   }else if(kind===1){
     outcome=loot(g,b,'water',8,support)
   }else if(kind===2&&v.people>3&&!v.captive){
     v.captive={by:from,cycle:a.cycle,until:t+replyFor.rescue}
     outcome='Một người bị bắt, chờ giải cứu'
   }else if(kind===3||kind===5){
     v.owner=from;v.until=t+replyFor.blockade
     outcome='Bị chiếm đóng '+timeLeft(replyFor.blockade)
   }else{
     outcome=loot(g,b,'food',2+roll%4,support)
   }
   v.injured=min(v.people,1+roll%2);v.heal=t+(v.meds?2:5)*minute
   if(v.meds)v.meds--
   v.spirit=max(0,v.spirit-12);v.fear=min(100,v.fear+11)
   if((v.spirit<22||roll%12===0&&attack-defense>12)&&!busy(g,target))outcome+=' · '+casualties(g,target,1,t)+' người thiệt mạng'
 }
 if(surprise)outcome+=surprise<0?' · Phát hiện phục kích sớm':' · Đoàn hàng bị đánh bất ngờ'
 if(gate)outcome+=' · Cổng gia cố +'+gate
 if(watch)outcome+=' · '+districts[watch.cast[0][0]].name+' báo động sớm'
 if(sentry!=null)outcome+=' · '+districts[sentry].name+' báo động theo liên minh'
 const origin=w.society?.events.find(e=>e.id===b.origin)
 const event=record(w,t,defense>=attack+surprise||surge?'held':'loss',[from,target],battleTitle(b),outcome,origin)
 if(watch)event.via={id:watch.id,title:watch.title}
 if(w.thread?.id===b.at){w.thread.outcome=outcome;w.thread.battleId=event.id}
 report(g,t,battleTitle(b)+' · '+outcome)
}
function sustain(g,t){
 const w=g.frontier
 for(const [i,s] of w.groups.entries()){
   if(!s.people){
     if(t>=s.arrival)rebuild(g,i,s.arrival)
     continue
   }
   if(s.evacuation&&!busy(g,i)){s.spirit=0;casualties(g,i,1,t);continue}
   if(t>=s.heal)s.injured=0
   if(i===2&&g.outside?.runners[i]&&s.secured)g.outside.runners[i].secured=s.secured
   if(t>=s.until)delete s.owner
   if(t>=s.captive?.until){delete s.captive;report(g,t,faction(g,i)+' đã đưa người bị bắt về trại.')}
   const periods=floor((t-(s.tended??w.last))/180000)
   s.tended??=w.last
   if(periods<=0)continue
   s.tended+=periods*180000
   const cut=s.owner!=null
   s.water=max(0,min(4*s.people,s.water+(cut?-2:2)*periods))
   if(i>=5)s.food=max(0,min(s.people*4,s.food+(cut?-2:1)*periods))
   // Recovery starts after fifteen uneventful minutes. Heal morale on
   // the same boundaries on screen and after an absence.
   const peaceful=s.tended-Math.max(s.tended-periods*180000,(s.lastClash??0)+15*minute)
   const rest=floor(peaceful/180000)
   if(rest>0&&!cut&&!s.captive&&s.water&&reserveFood(g,i).food&&w.battle?.target!==i&&w.battle?.from!==i){
     if(s.spirit<70)s.spirit=min(70,s.spirit+rest)
   }
   if(districts[i].hostile)s.ammo=min(districts[i].size*14,s.ammo+periods*3)
   if(cut&&s.water&&w.groups[s.owner]?.people){
     const n=min(periods,s.water);s.water-=n;w.groups[s.owner].water+=n
   }
 }
}
export function syncConflict(g,t,live=false){
 const w=g.frontier
 if(!w||t<w.last)return
 w.next??=w.last+80000
 if(w.battle&&t>=w.battle.end)settleBattle(g,w.battle)
 // Settle the active story before pacts expire or a new group moves in.
 finishChapter(g,t,report)
 diplomacy(g,t,live)
 sustain(g,t)
 settleConvoys(g,t)
 syncDuties(g,t)
 const playing=live&&t-w.last<180000
 if(playing){
   if(liveShift(g,t)){repairShift(g,t);socialTime(g,t);council(g,t)}
   if(syncCommunity(g,t))syncDuties(g,t)
   syncDays(g,t)
 }
 if(playing&&!w.battle&&t>=w.next&&!peacefulRoutes(w,t)){
   startBattle(g,t)
 }
 w.last=t
}
