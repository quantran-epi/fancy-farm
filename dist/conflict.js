// One live encounter at a time. Resolve an already started siege on return,
// but never replay a pile of missed attacks against an absent player.
import {districts,gangs,civil,settlement,faction,reserveFood,availablePeople} from './frontier.js'
import {honor,diplomacy} from './diplomacy.js'
import {beginChapter,finishChapter} from './chronicles.js'
import {syncCommunity,watchAt} from './valley-life.js'
import {forgetGroup,record} from './valley-memory.js'
import {log} from './life.js'
const {min,max,floor}=Math
const minute=60000
export const battleKinds=['Cướp kho','Giành nguồn nước','Bắt người','Phong tỏa','Đánh đoàn hàng','Tranh địa bàn']
const leaders=['Sơn','Diên','Liên Hoa','Phương','Bách Hà','Trâm','Đức Thành','Châu Anh','Kỳ','Lan Chi','Nhiên','Tân']
export function report(g,t,text){
 const w=g.frontier
 w.history.unshift({at:t,text})
 w.history.length=min(24,w.history.length)
 log(g.life,text,t)
}
function busy(g,i){
 return g.drop&&i<5||g.outside?.visit?.order.i===i||g.rescue?.job?.guest&&g.rescue.job.target===i||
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
   if(busy(g,i)){s.people=i===2?max(7,s.people):max(3,s.people);s.evacuation=true;return lost}
   const name=faction(g,i)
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
 return lost
}
function rebuild(g,i,at){
 const w=g.frontier,previous=w.groups[i],cycle=previous.cycle+1
 const s=w.groups[i]=settlement(i,cycle)
 s.leader=leaders[(i+cycle*3)%leaders.length]
 s.people=max(3,s.people-(i+cycle)%3)
 s.tended=at
 const r=g.outside?.runners[i]
 if(r)Object.assign(r,{vacant:false,food:6,meal:at+45000,phase:'home',next:at+3500,cooldown:0,hurt:0,
   d:0,wounds:0,detour:false,report:'Nhóm mới đang sửa cổng',rounds:i===2?4:0})
 if(g.life.contacts)delete g.life.contacts[i]
 report(g,at,faction(g,i)+' · '+s.leader+' dẫn '+s.people+' người '+(cycle%2?'từ nơi khác đến.':'tái lập trại.'))
}
export function battleTitle(b){
 return districts[b.from].name+' → '+districts[b.target].name+' · '+battleKinds[b.kind]
}
function startBattle(g,t){
 const w=g.frontier,n=w.round||0,seed=g.guard.seed>>>0
 const ready=i=>w.groups[i].people>0&&!busy(g,i)
 const options=gangs.filter(i=>ready(i)&&!(w.groups[i].secured>t)&&w.groups[i].ammo>=4&&availablePeople(w.groups[i],t)>=3)
 if(!options.length){w.next=t+12000;return}
 const from=options[(n+seed)%options.length],kind=n%battleKinds.length
 const allies=options.filter(i=>i!==from)
 const pool=(kind===5&&allies.length?allies:civil.filter(ready))
 if(!pool.length){w.next=t+12000;return}
 const target=pool[(floor(seed/32)+n*5+floor(n/6))%pool.length]
 const s=w.groups[from]
 const size=min(availablePeople(s,t)-1,3+(seed+n)%4)
 const ally=kind===3?allies[0]:undefined
 s.ammo-=4
 w.battle={from,target,kind,size,ally,at:t,clash:t+55000,end:t+95000,roll:((seed%997)+n*73)%100}
 w.round=n+1
 report(g,t,'⚠ '+battleTitle(w.battle)+(ally!=null?' · Liên minh với '+districts[ally].name:''))
}
function settleBattle(g,b){
 const w=g.frontier,{from,target,kind,ally,roll,end:t}=b,a=w.groups[from],v=w.groups[target]
 w.battle=null
 w.next=t+(155+roll)*1000
 if(!a.people||!v.people||a.cycle!==b.sourceCycle||v.cycle!==b.targetCycle)return
 const muster=availablePeople(v,t)
 const j=g.rescue?.job
 const posted=j?.operation&&!j.aborted&&j.target===target&&j.arrival<=t&&t<j.back
 const help=(posted||v.protectedUntil>t?55:0)+(b.support||0)+(honor(g,target,t)?52:0)+(w.scoutedUntil>t?8:0)
 const attack=b.size*5+(ally!=null?11:0)+roll%22+(w.rage||0)
 const watch=watchAt(w,target,t)
 const defense=(watch?8:0)+muster*2+v.spirit/6+help+(b.intel||0)+(v.ammo>0?11:0)
 const noise=attack+defense>66
 const surge=noise&&roll%3===0
 if(v.ammo>0)v.ammo-=min(4,v.ammo)
 let outcome
 if(defense>=attack||surge){
   outcome=surge?'Tiếng súng kéo zombie tới, toán cướp tháo chạy':'Giữ được cổng'
   a.spirit=max(0,a.spirit-9)
   a.injured=min(a.people,1+roll%2);a.heal=t+minute*3
   if(roll%3===0||help>0)casualties(g,from,1,t)
   v.spirit=min(100,v.spirit+9)
 }else{
   const dest=reserveFood(g,target),home=reserveFood(g,from)
   if(kind===1){
     const n=min(8,v.water);v.water-=n;a.water+=n
     outcome='Mất '+n+' nước sạch'
   }else if(kind===2&&v.people>3&&!v.captive){
     v.captive={by:from,until:t+12*minute}
     outcome='Một người bị bắt, chờ giải cứu'
   }else if(kind===3||kind===5){
     v.owner=from;v.until=t+8*minute
     outcome='Bị chiếm đóng 8 phút'
   }else{
     const n=min(dest.food,2+roll%4)
     dest.food-=n;home.food+=n;v.stolen=(v.stolen||0)+n
     outcome='Bị cướp '+n+' phần ăn'
   }
   v.injured=min(v.people,1+roll%2);v.heal=t+(v.meds?2:5)*minute
   if(v.meds)v.meds--
   v.spirit=max(0,v.spirit-12);v.fear=min(100,v.fear+11)
   if((roll%4===0||v.spirit<22)&&!busy(g,target))outcome+=' · '+casualties(g,target,1,t)+' người thiệt mạng'
 }
 if(watch)outcome+=' · '+districts[watch.cast[0][0]].name+' báo động sớm'
 const event=record(w,t,defense>=attack||surge?'held':'loss',[from,target],battleTitle(b),outcome,watch)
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
 const playing=live&&t-w.last<180000
 if(playing)syncCommunity(g,t)
 if(playing&&!w.battle&&t>=w.next){
   startBattle(g,t)
   if(w.battle){
     const b=w.battle
     b.sourceCycle=w.groups[b.from].cycle;b.targetCycle=w.groups[b.target].cycle
     beginChapter(g,b)
   }
 }
 w.last=t
}
