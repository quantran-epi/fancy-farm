import {breachDuration,beginBreach,advanceBreach} from './breakout.js'
import {trace,scheduleStops,assaultTime,clearRoad,deliveryTime} from './intervention.js'
import {raidOrder,canRaid,beginSortie,advanceSortie} from './sortie.js'
import {approach,shiftLength} from './field-duty.js'
import {teamName,totalCrew,depart,recallTeams} from './teams.js'
import {stationRoute} from './station-roads.js'
import {tripTime} from './errands.js'
import {timeLeft} from './decision-time.js'
import {stationChoices} from './sheets.js'
import {decision} from './valley-memory.js'
// Campaigns reserve the same four seats, supplies and vehicle as relief.
import {districts,reserveFood} from './frontier.js'
import {report,casualties} from './conflict.js'
import {chapterMission,spotClue} from './chronicles.js'
import {bases} from './outpost-sites.js'
import {syncOutposts,minimumWatch,supplyBlock} from './outposts.js'
import {airPosition,flyTo} from './flight.js'

export const operations=['Hộ tống','Bảo kê','Giải cứu','Lấy lại lương thực','Giải vây','Chiếm căn cứ','Cướp trại']
const {min,max,ceil,hypot}=Math
export const resting=(s,t)=>s.wounded?.until>t
export function choicesAt(g,i){
 const w=g.frontier,s=w.groups[i]
 if(!s?.people)return []
 const raid=canRaid(s,w.last)?[raidOrder]:[]
 const besieged=s.owner!=null||w.battle?.target===i&&!w.battle.repelled
 return districts[i].hostile?(s.secured>w.last?[]:[...raid,5]):[1,...raid,0,...(s.captive?[2]:[]),...(s.stolen?[3]:[]),...(besieged?[4]:[])]
}
// Deadlines apply at hand-off, before the drive home. A zero deadline
// denotes a standing order, e.g. an escort unrelated to a witness.
export function operationDeadline(w,i,kind){
 const s=w.groups[i],q=w.thread
 if(q&&(kind===0&&q.site===i||kind===5&&q.from===i))return q.until
 if(kind===2)return s.captive?.until??0
 if(kind===4)return s.owner!=null?s.until??0:w.battle?.target===i?w.battle.end:0
 return 0
}
export function planOperation(g,i,kind,source,t){
 const w=g.frontier,b=bases[source],s=g.outposts[source],d=districts[i]
 if(!s||!b||!d||!choicesAt(g,i).includes(kind))return null
 if(kind===raidOrder&&!canRaid(w.groups[i],t))return null
 const size=kind===0||kind===3?3:4
 const via=trace(g,i,kind)
 const travel=stationRoute(source,via?.site??i,true).travel
 const duration=via?assaultTime+clearRoad+via.drive+deliveryTime:kind===1?shiftLength+2*approach:kind===raidOrder&&!d.hostile?29000:kind>=5?46000:kind===4?breachDuration(w,i,t+travel):23000
 const food=size+(kind===1?4:0),water=food,ammo=size*(kind>=4?12:6)
 const deadline=operationDeadline(w,i,kind),finish=t+travel+duration
 const late=deadline>0&&finish>=deadline
 const blocked=kind===2&&!via?'Người bị bắt đã rời đi':kind===3&&!via&&w.groups[i].lootTrail?'Bọn cướp đã dùng hết đồ':kind===raidOrder&&!w.groups[i].meds&&!w.groups[i].ammo?'Kho trống':kind===1&&!w.groups[i].meds?'Trại hết thuốc':late?'Không kịp':g.rescue.job?'Xe đang làm nhiệm vụ':g.power.cut?'Mất điện bộ đàm':
  g.guard.raid?.sector===source?'Đang giao tranh':
  resting(s,t)?'Đang chữa thương':s.crew-size<minimumWatch?'Thiếu quân trực':
  supplyBlock(s,{food,water,ammo})
 return {source,travel,duration,food,water,ammo,size,blocked,deadline,finish,late,via}
}
export function deploy(g,i,cycle,kind,source,t,expected,second){
 const w=g.frontier,r=g.rescue
 if(!w.groups[i]||w.groups[i].cycle!==cycle||r.job||t<w.last)return false
 if(expected!=null&&expected!==operationDeadline(w,i,kind))return false
 syncOutposts(g,t)
 const plans=(second==null?[source]:[source,second]).map(k=>Number.isInteger(k)&&planOperation(g,i,kind,k,t))
 if(source===second||plans.some(p=>!p||p.blocked))return false
 const {via}=plans[0]
 r.job=depart(g,{operation:true,kind,target:via?.site??i,cycle,work:operations[kind],reward:{},helped:false},plans,t,plans[0].duration)
 const first=via?.site??i
 if(kind>=5||via)beginSortie(r.job,reconAt(g,first,t)||w.groups[first].surveyed>t)
 if(kind===4)beginBreach(w,r.job)
 if(via)scheduleStops(r.job,via,i)
 if(kind===0||kind===3&&!via)r.job.handoffAt=r.job.collectAt=r.job.arrival+7800
 if(kind===1)Object.assign(r.job,{guardShift:true,collectAt:r.job.back-approach})
 report(g,t,teamName(r.job)+' báo “Rõ, lão đại! Tổ '+totalCrew(r.job)+' người đi '+operations[kind].toLowerCase()+' tại '+districts[i].name+'.”')
 return true
}
export function withdraw(g,id,t){
 const j=g.rescue.job
 if(g.power.cut||!j?.operation||j.aborted||j.start!==id||t<j.start||t>=j.back||t>=j.collectAt)return false
 if(j.fight)advanceSortie(g,j,t)
 if(j.breach)advanceBreach(g,j,t)
 recallTeams(g,j,t)
 j.outcome='Đã rút quân'
 if(g.frontier.groups[j.target].cycle===j.cycle&&!(j.kind===raidOrder&&j.fight?.rounds))decision(g,j.target,t,'rút quân khỏi '+districts[j.target].name,-1)
 report(g,t,teamName(j)+' nhận lệnh rút khỏi '+districts[j.target].name+'.')
 return true
}
export function reconAt(g,i,t){
 const f=g.fleet.flight,d=districts[i]
 if(!f||f.dockAt||!d||t<f.launched+1800)return false
 const p=airPosition(f,t)
 return hypot(p.x-d.x,p.z-d.z)<=10
}
export function surveyDistricts(g,t){
 const f=g.fleet.flight
 if(!f||f.dockAt)return false
 let found=false
 for(const {i} of districts)if(reconAt(g,i,t)){
   g.frontier.groups[i].surveyed=t+600000
   if(spotClue(g,i,t))found=true
 }
 return found
}
export function sendRecon(g,i,t){
 const f=g.fleet.flight,d=districts[i]
 if(!f||!d||!flyTo(f,d.x,d.z,t))return false
 f.pitch=1.46;f.zoom=1
 return true
}
export function completeOperation(g,j){
 const w=g.frontier,s=w.groups[j.target],at=j.back,i=j.target
 j.helped=true
 if(s.cycle!==j.cycle||!s.people||j.aborted)return
 if(j.via&&!j.delivered){
   j.outcome||='Đội đã về, chưa giao được hàng.'
   return
 }
 if(j.kind===raidOrder||j.fight?.cancelled||j.breach?.cancelled){
   report(g,at,teamName(j)+' · '+districts[i].name+' · '+j.outcome)
   return
 }
 chapterMission(g,j)
 const surveyed=reconAt(g,i,at)||s.surveyed>at
 const b=w.battle
 // A pending save from an older version can still contain a late crew.
 // Reopening it after expiry must not revive a captive or a blockade.
 if(j.kind===2&&at>=s.captive?.until||j.kind===4&&s.owner!=null&&at>=s.until){
   report(g,at,teamName(j)+' · '+districts[i].name+' · Đã quá hạn can thiệp')
   return
 }
 const effective=j.delivered|| (j.kind===2?!!s.captive:j.kind===3?s.stolen>0:true)
 let result='Đã hoàn thành'
 switch(j.kind){
   case 0:
     if(!j.delivered)reserveFood(g,i).food+=2
     s.protectedUntil=at+180000
     result=j.dropAtGate?'Đã để 2 phần ăn ở cổng':'Đã đưa 2 phần ăn qua cổng'
     break
   case 1:
     if(j.guardShift)result=j.outcome
     else{s.protectedUntil=at+300000;result='Đã hoàn tất ca gác'}
     break
   case 2:
     if(j.delivered){result=j.outcome;break}
     if(!s.captive){result='Người bị bắt đã về';break}
     delete s.captive;s.spirit=min(100,s.spirit+18);result='Đã đưa người về trại'
     break
   case 3:{
     if(j.delivered){result=j.outcome;break}
     const n=min(s.stolen||0,4)
     reserveFood(g,i).food+=n;s.stolen=(s.stolen||0)-n
     result='Hoàn trả '+n+' phần ăn'
     break
   }
   case 4:
     if(!j.breach||j.breach.battle==null&&s.owner===j.breach.by)delete s.owner
     s.protectedUntil=at+240000
     if(b?.target===i&&at<=b.end)b.support=70
     result='Đã giải vây'
     break
   case 5:{
     // Older saved missions did not reserve the medicine at pickup.
     if(!j.fight?.seized){
       const n=min(3,s.meds)
       s.meds-=n
       if(n)j.reward={medicine:n}
     }
     s.secured=at+12*60000
     s.fear=min(100,s.fear+24)
     casualties(g,i,2,at)
     if(b?.from===i&&at<=b.end)b.support=80
     for(const v of w.groups){
       if(v.owner===i)delete v.owner
       if(v.captive?.by===i)delete v.captive
     }
     result='Đã chiếm căn cứ, khống chế 12 phút'
     break
   }
 }
 if(effective)decision(g,i,at,'ra lệnh '+operations[j.kind].toLowerCase()+' tại '+districts[i].name,j.kind===5?-2:2)
 if(!districts[i].hostile&&effective)s.trust=min(100,s.trust+10)
 if(j.kind>=4||j.kind===2){
   const unit=g.outposts[j.source]
   const name=bases[j.source].squad[2]
   if(!j.support&&!surveyed&&(j.kind===5||((w.round||0)+i+j.source)%2===0)){
     unit.wounded={name,until:j.end+240000}
     result+=' · '+name+' bị thương, quân y đang chăm sóc'
   }
 }
 j.outcome=result
 report(g,at,'M'+(j.source+1)+' · '+districts[i].name+' · '+result)
}
export function medevac(g,source,until,t){
 const s=g.outposts[source],stock=g.guard.materials
 if(!s||!resting(s,t)||s.wounded.until!==until||!(stock?.medicine>=1))return false
 stock.medicine--
 report(g,t,'Quân y đã điều trị cho '+s.wounded.name+' của M'+(source+1)+'.')
 s.wounded.until=t
 return true
}
export function commandPanel(g,t,i,kind,btn,fold,expected,picked){
 const crew=picked?8:4
 const s=g.frontier.groups[i],j=g.rescue.job,choices=choicesAt(g,i)
 const watch=j?.road?btn('Theo xe '+teamName(j),'followRelief-'+j.start):btn('Xem trại','frontLook-'+i,'alt')+btn('Trinh sát','reconSite-'+i,'alt',!!g.life.activity||!!g.fleet.flight?.dockAt)
 const deadline=operationDeadline(g.frontier,i,kind)
 const stale=expected!=null&&expected!==deadline||deadline>0&&t>=deadline
 const mission=choices.includes(kind)&&!j&&!stale
 const routes=mission?bases.map((_,k)=>planOperation(g,i,kind,k,t)):[]
 const p=routes[0],tooLate=p&&routes.every(r=>r.late)
 const timer=end=>tripTime(max(0,ceil((end-t)/1000)))
 const progress=j&&(!j.operation?'Đang cứu viện · Về sau '+timer(j.end):t<j.arrival?'Đang tới '+districts[j.via?.site??j.target].name+' · Đến sau '+timer(j.arrival):
    t<j.back?j.work+' · Xong sau '+timer(j.back):(j.aborted?'Đã rút quân':'Đang về trạm')+' · Còn '+timer(j.end))
 const info=j?teamName(j)+' · '+progress+(j.outcome?'. '+j.outcome:''):
    stale?'Cơ hội này đã khép lại. Chọn lệnh khác hoặc xem bản đồ.':
    tooLate?'Không còn trạm nào kịp hoàn thành nhiệm vụ.':
    p&&kind===1?(s.meds?crew+' lính sẽ bảo vệ trại trong 3 phút. Cuối ca, trại trả 1 túi thuốc nếu còn. Rút sớm sẽ mất tiền công.':'Trại đã hết thuốc để trả công.'):
    p&&kind===raidOrder?(!s.ammo&&!s.meds?'Kho trại đang trống.':
      crew+' lính sẽ vào trại lấy '+[s.meds?'thuốc':'',s.ammo?'đạn':''].filter(Boolean).join(' và ')+'. '+
      (districts[i].hostile&&s.ammo?(picked?'Một tổ vào kho, một tổ yểm trợ. Quân ta chắc thắng.':'Quân ta chắc thắng. Lính vẫn có thể bị thương.'):'Người trong trại sẽ mất lòng tin ở Minh.')):
    p&&kind===5?crew+' lính sẽ chiếm cổng, giải thoát người bị giữ và ngăn băng này đi cướp trong 12 phút.':
    p?.via&&kind===2?'Đến '+districts[p.via.site].name+' cứu người rồi đưa về '+districts[i].name+'.':
    p?.via&&kind===3?'Đến '+districts[p.via.site].name+' lấy lại lương thực rồi chở về '+districts[i].name+'.':
    p&&kind===2?(picked?'Một tổ đưa người bị bắt về trại, một tổ bảo vệ đường về.':'Đưa người bị bắt về trại. Đội cứu người có thể bị thương.'):
    p&&kind===3?(s.lootTrail?'Không còn hàng ở trại cướp.':'Tìm số lương thực thất lạc gần cổng và trả cho trại.'):
    p&&kind===4?'Đẩy lui kẻ tấn công, mở đường cho người trong trại.':
    p?(picked?6:3)+' lính mang 2 suất ăn vào trại và bảo vệ lối vào trong 3 phút. Mỗi trạm cấp 18 viên đạn.':'Hiện chưa cần điều quân.'
 const left=mission&&deadline?' Còn '+(deadline-t<=120000?timer(deadline):timeLeft(deadline-t))+'.':''
 const send=({source:k,travel,finish,blocked},n,other)=>btn((blocked?'':kind===raidOrder?'Cướp trại · ':'Cử ')+'M'+(k+1)+(other!=null?' + M'+(other+1):'')+(blocked||n?' · ':'<br>')+(blocked||
   (deadline?'Xong sau '+timer(finish):'Đến sau '+timer(t+travel))),
   'deployUnit-'+k+'-'+i+'-'+s.cycle+'-'+kind+'-'+deadline+(other!=null?'-'+other:''),n===0?'wide':'alt',!!blocked)
 const tabs=!j&&choices.length>1?'<div class="choices">'+choices.map(n=>btn(operations[n],'opKind-'+n,n===kind&&!stale?'':'alt')).join('')+'</div>':
   mission&&!deadline?'<strong>'+operations[kind]+'</strong>':''
 if(j)return '<p>'+info+'</p><div class="choices">'+watch+
   (j.operation&&!j.aborted&&t<j.back&&!(t>=j.collectAt)?btn('Rút quân','retreat-'+j.start,'alt'):'')+'</div>'
 return tabs+'<p>'+info+left+'</p>'+(mission&&!tooLate&&!(kind===1&&!s.meds||kind===raidOrder&&!s.meds&&!s.ammo)?stationChoices(routes,send,fold,'unit'+i,picked):'')+
   '<div class="choices">'+watch+btn('Bản đồ','valleyMap','alt')+'</div>'
}
