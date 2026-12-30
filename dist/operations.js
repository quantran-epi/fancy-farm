import {decision} from './valley-memory.js'
// Campaigns reserve the same four seats, supplies and vehicle as relief.
import {districts,reserveFood} from './frontier.js'
import {report,casualties} from './conflict.js'
import {chapterMission,spotClue} from './chronicles.js'
import {bases} from './outpost-sites.js'
import {syncOutposts,minimumWatch} from './outposts.js'
import {airPosition,flyTo} from './flight.js'

export const operations=['Hộ tống','Đóng quân','Giải cứu','Thu hồi hàng','Giải vây','Chiếm căn cứ']
const {min,max,ceil,hypot}=Math
export const resting=(s,t)=>s.wounded?.until>t
export function choicesAt(g,i){
 const w=g.frontier,s=w.groups[i]
 if(!s?.people)return []
 return districts[i].hostile?(s.secured>w.last?[]:[5]):[0,1,...(s.captive?[2]:[]),...(s.stolen?[3]:[]),...(s.owner!=null||w.battle?.target===i?[4]:[])]
}
export function planOperation(g,i,kind,source,t){
 const w=g.frontier,b=bases[source],s=g.outposts[source],d=districts[i]
 if(!s||!b||!d||!choicesAt(g,i).includes(kind))return null
 const size=kind===0||kind===3?3:4
 const travel=(8+ceil(hypot(d.x-b.x,d.z-b.z)/6.5))*1000
 const duration=kind===1?180000:kind===5?46000:23000
 const food=size+(kind===1?4:0),water=food,ammo=size*(kind>=4?12:6)
 const blocked=g.rescue.job?'Xe đang làm nhiệm vụ':g.power.cut?'Mất điện bộ đàm':
  g.guard.raid?.sector===source?'Đang giao tranh':g.rescue.call?.target===source?'Trạm đang cầu cứu':
  resting(s,t)?'Đang chữa thương':s.crew-size<minimumWatch?'Thiếu quân trực':
  s.food<food+s.crew||s.water<water+s.crew?'Thiếu nhu yếu phẩm':s.ammo<ammo+6?'Thiếu đạn':''
 return {source,travel,duration,food,water,ammo,size,blocked}
}
export function deploy(g,i,cycle,kind,source,t){
 const w=g.frontier,r=g.rescue
 if(!w.groups[i]||w.groups[i].cycle!==cycle||r.job||t<w.last)return false
 syncOutposts(g,t)
 const plan=planOperation(g,i,kind,source,t)
 if(!plan||plan.blocked)return false
 const {size,travel,duration,food,water,ammo}=plan,s=g.outposts[source]
 s.food-=food;s.water-=water;s.ammo-=ammo
 const arrival=t+travel,back=arrival+duration
 r.job={operation:true,kind,source,target:i,cycle,truck:source,guest:true,start:t,arrival,back,end:back+travel,
   size,work:operations[kind],reward:{},spent:{food,water,ammo},helped:false}
 report(g,t,bases[source].captain+' báo “Rõ, lão đại! Tổ '+size+' người đi '+operations[kind].toLowerCase()+' tại '+districts[i].name+'.”')
 return true
}
export function withdraw(g,id,t){
 const j=g.rescue.job
 if(g.power.cut||!j?.operation||j.start!==id||t<j.start||t>=j.back)return false
 const travel=min(t-j.start,j.arrival-j.start)
 j.preArrival=t<j.arrival;j.back=t;j.arrival=min(t,j.arrival);j.end=t+max(1000,travel)
 j.aborted=true;j.helped=true;j.reward={}
 if(g.frontier.groups[j.target].cycle===j.cycle)decision(g,j.target,t,'rút quân khỏi '+districts[j.target].name,-1)
 report(g,t,'M'+(j.source+1)+' nhận lệnh rút khỏi '+districts[j.target].name+'.')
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
 chapterMission(g,j)
 const surveyed=reconAt(g,i,at)||s.surveyed>at
 const b=w.battle
 const effective=j.kind===2?!!s.captive:j.kind===3?s.stolen>0:true
 let result='Đã hoàn thành'
 switch(j.kind){
   case 0:
     reserveFood(g,i).food+=2
     s.protectedUntil=at+180000
     result='Đã đưa 2 phần ăn qua cổng'
     break
   case 1:
     s.protectedUntil=at+300000;result='Đã lập vòng tuần tra 5 phút'
     break
   case 2:
     if(!s.captive){result='Người bị bắt đã về';break}
     delete s.captive;s.spirit=min(100,s.spirit+18);result='Đã đưa người về trại'
     break
   case 3:{
     const n=min(s.stolen||0,4)
     reserveFood(g,i).food+=n;s.stolen=(s.stolen||0)-n
     result='Hoàn trả '+n+' phần ăn'
     break
   }
   case 4:
     delete s.owner;s.protectedUntil=at+240000
     if(b?.target===i&&at<=b.end)b.support=70
     result='Đã giải vây'
     break
   case 5:{
     const n=min(3,s.meds)
     s.meds-=n
     if(n)j.reward={medicine:n}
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
   if(!surveyed&&(j.kind===5||((w.round||0)+i+j.source)%2===0)){
     unit.wounded={name,until:j.end+240000}
     result+=' · '+name+' bị thương, quân y đang chăm sóc'
   }
 }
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
export function commandPanel(g,t,i,kind,btn){
 const w=g.frontier,d=districts[i],s=w.groups[i]
 const choices=choicesAt(g,i)
 const j=g.rescue.job
 const medical=g.outposts.map((m,k)=>resting(m,t)?'<p>M'+(k+1)+' · '+m.wounded.name+' hồi phục sau '+ceil((m.wounded.until-t)/1000)+' giây.</p>'+
   btn('Duyệt 1 túi thuốc','healUnit-'+k+'-'+m.wounded.until,'alt',!(g.guard.materials?.medicine>0)):'').join('')
 return '<p>'+d.name+' · '+s.people+' người · '+(s.surveyed>t?'Đã trinh sát':'Chưa trinh sát')+'</p>'+
   '<div class="choices">'+btn('Drone trinh sát','reconSite-'+i,'alt',!!g.life.activity||!!g.fleet.flight?.dockAt)+btn('Xem địa bàn','frontLook-'+i,'alt')+'</div>'+
   medical+(j?'<p>Xe M'+(j.source+1)+' · '+j.work+' · Trở về sau '+ceil((j.end-t)/1000)+' giây</p>'+
   (j.operation&&t<j.back?btn('Rút quân','retreat-'+j.start,'wide alt'):''):
   '<div class="choices">'+choices.map(n=>btn(operations[n],'opKind-'+n,n===kind?'':'alt')).join('')+'</div>'+
   (!choices.includes(kind)?'<p>Chưa có nhiệm vụ thích hợp.</p>':'<p>Chọn trạm để điều quân bằng bộ đàm. Giữ lại ít nhất bốn người trực.</p>'+
    bases.map((b,k)=>planOperation(g,i,kind,k,t)).sort((a,b)=>a.travel-b.travel).map(p=>{
      const k=p.source
      return '<article class="frontCard"><div><b>M'+(k+1)+' · '+bases[k].captain+'</b><small>'+p.size+' người · Đến sau '+p.travel/1000+' giây · '+p.food+' phần ăn · '+p.water+' nước · '+p.ammo+' đạn</small></div>'+
       btn(p.blocked||'Cử đi','deployUnit-'+k+'-'+i+'-'+s.cycle+'-'+kind,'',!!p.blocked)+'</article>'
    }).join('')))+btn('Thế lực thung lũng','front','wide alt')
}
