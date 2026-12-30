import {decision,decisionAt,reputation} from './valley-memory.js'
import {civil,districts,faction} from './frontier.js'
import {coverage,crewNames} from './watch.js'
import {log} from './life.js'
import {trailPoint,routes,docks} from './valley.js'
const minute=60000,travel=14000,period=6*minute
export const deals=['Từ chối','Cứu miễn phí','Hộ tống một chuyến','Bảo kê 30 phút','Đổi đặc quyền']
export const benefits=[
 ['Bắp cải',2,2,'Thêm lúa giống'],['Dược liệu','medicine',1,'Thêm vải băng bó'],null,
 ['Túi thuốc','medicine',2,'Chữa cho tổ bị thương'],['Linh kiện','metal',2,'Trinh sát đoàn địch'],
 null,null,null,['Cá tươi',9,2,'Thêm bốn con cá'],['Bộ dụng cụ','kit',1,'Tặng phụ tùng']
]
const allowed=(s,t)=>s.pact&&s.pact.cycle===s.cycle&&t<s.pact.until&&s.people
export function guaranteed(s,t){
 return !!(allowed(s,t)&&s.pact.mode>=2)
}
export function atFoot(g,t){
 const e=g.frontier.envoy
 if(!e||t<e.arrive||t>=e.until||e.handled)return null
 const s=g.frontier.groups[e.i]
 return s.people&&s.cycle===e.cycle&&e.guard?e:null
}
export function envoyPoint(e,t){
 const k=Math.max(0,Math.min(1,(t-e.id)/travel,(e.until+travel-t)/travel))
 const lane=e.lane,first=docks[lane].length+1.22,last=routes[lane].at(-1).length
 const p=trailPoint(lane,first+(last-first)*k,t>=e.until)
 // A second mooring east of the cargo hoist.
 p.x+=2.72*k*k
 return p
}
function gain(g,key,n){
 const stock=typeof key==='number'?g.inv:(g.guard.materials??={})
 stock[key]=(stock[key]||0)+n
}
function tribute(g,i,s,p,t){
 const [label,key,qty]=benefits[i]
 if(s.owner!=null||s.water<2||s.spirit<15)return
 if(key==='medicine'&&s.meds<qty)return
 if(key==='medicine')s.meds-=qty
 s.water--
 gain(g,key,qty)
 p.paid=(p.paid||0)+1
 log(g.life,faction(g,i)+' gửi '+qty+' × '+label.toLowerCase()+' theo thỏa thuận bảo kê.',t)
}
function grant(g,i,t){
 const w=g.frontier
 if(i===0)gain(g,1,3)
 if(i===1)gain(g,'cloth',3)
 if(i===3){
   gain(g,'medicine',1)
   for(const s of g.outposts)if(s.wounded)s.wounded.until=Math.min(t,s.wounded.until)
 }
 if(i===4){gain(g,'metal',1);w.scoutedUntil=t+30*minute}
 if(i===8)gain(g,9,4)
 if(i===9)gain(g,'metal',4)
}
export function agree(g,id,mode,t){
 const w=g.frontier,e=atFoot(g,t)
 if(!e||e.id!==id||!Number.isInteger(mode)||!deals[mode])return false
 const i=e.i,s=w.groups[i],r=g.outside?.runners[i]
 if(allowed(s,t))return false
 e.handled=true;e.until=t
 decision(g,i,t,['từ chối bảo hộ ','giúp miễn phí ','nhận hộ tống ','ký bảo kê với ','đổi đặc quyền với '][mode]+faction(g,i),mode?mode===1?2:1:-1)
 if(mode){
   s.trust=Math.min(100,s.trust+(mode===1?24:mode===3?9:14))
   s.fear=Math.max(0,s.fear-8)
   if(mode===1){
     s.injured=0;s.heal=t
     if(r)r.hurt=0
     s.spirit=Math.min(100,s.spirit+12)
     if(w.battle?.target===i)w.battle.support=60
   }else{
     const p=s.pact={mode,start:t,cycle:s.cycle,until:t+(mode===2?6:30)*minute,next:t+period,paid:0}
     if(r){r.escortUntil=p.until;r.escortOnce=mode===2;delete r.usedEscort}
     if(mode===4)grant(g,i,t)
     if(mode===3)tribute(g,i,s,p,t)
   }
 }
 log(g.life,'Lão đại đã quyết định · '+faction(g,i)+' · '+deals[mode],t)
 return true
}
export function honor(g,i,t){
 const s=g.frontier.groups[i],p=s.pact
 if(!guaranteed(s,t)||p.mode===2&&g.outside?.runners[i]?.usedEscort)return false
 if(p.mode===2){
   p.until=t
   if(g.outside?.runners[i])g.outside.runners[i].escortUntil=t
 }
 return true
}
export function diplomacy(g,t,live){
 const w=g.frontier
 for(const i of civil){
   const s=w.groups[i],p=s.pact
   if(!p)continue
   if(p.mode===2&&g.outside?.runners[i]?.usedEscort)p.until=t
   if(p.cycle!==s.cycle||!s.people){delete s.pact;continue}
   while(p.mode===3&&p.next<=t&&p.next<p.until){
     tribute(g,i,s,p,p.next)
     p.next+=period
   }
   if(t>=p.until)delete s.pact
 }
 const e=w.envoy
 if(e){
   const s=w.groups[e.i]
   if(!s.people||s.cycle!==e.cycle||t>=e.until+travel){
     delete w.envoy;w.visitAfter=t+45000
   }else if(live&&t>=e.arrive&&t<e.until&&!e.guard){
     const id=coverage(g.guard,t).posts[0]
     if(id!=null){
       e.guard=crewNames[id]
       log(g.life,e.guard+' báo “Thưa lão đại, đại diện '+faction(g,e.i)+' xin bảo hộ, đang gọi từ thuyền dưới đồi.”',t)
     }
   }
   return
 }
 w.visitAfter??=w.last+16000
 if(!live||t<w.visitAfter)return
 const ready=i=>{
   const d=decisionAt(w,i,t),past=reputation(w,i,t)
   return w.groups[i].people&&!w.groups[i].pact&&g.outside?.visit?.order.i!==i&&
     !(d?.refused&&t-d.at<6*minute)&&
     !(past?.value<=-2&&t-past.at<2*60*minute&&!w.groups[i].captive)&&
     (!(w.groups[i].askedAgain>t)||w.battle?.target===i)
 }
 const start=w.rotation||0
 const i=civil.includes(w.battle?.target)&&ready(w.battle.target)?w.battle.target:
   civil.map((_,j)=>civil[(j+start)%civil.length]).find(ready)
 if(i==null)return
 w.rotation=(civil.indexOf(i)+1)%civil.length
 // Space out routine requests from the same household. A siege is urgent.
 w.groups[i].askedAgain=t+(w.groups[i].fear>=20?15:45)*minute
 w.envoy={i,cycle:w.groups[i].cycle,lane:i<5?i:i===8?3:0,id:t,arrive:t+travel,until:t+travel+2*minute}
}
export function negotiation(g,t,btn){
 const e=atFoot(g,t)
 if(!e)return ''
 const s=g.frontier.groups[e.i],benefit=benefits[e.i]
 return '<article class="frontCard"><div><b>'+faction(g,e.i)+' xin bảo hộ</b><small>'+e.guard+' báo · Còn '+Math.ceil((e.until-t)/1000)+' giây</small></div>'+
 btn('Xem thuyền','envoyView')+
 '<p>“Thưa lão đại, '+s.leader+' cử người chờ dưới chân đồi. Xin lão đại quyết định.”</p>'+
 '<p>Miễn phí giúp họ hồi phục ngay. Hộ tống che chở một trận trong 6 phút. Bảo kê nhận '+benefit[2]+' × '+benefit[0].toLowerCase()+' mỗi 6 phút khi trại đủ sức. Đặc quyền trong 30 phút · '+benefit[3]+'.</p>'+
 '<div class="choices">'+[1,2,3,4,0].map(k=>btn(deals[k],'pact-'+k+'-'+e.id,k===3?'':'alt')).join('')+'</div></article>'
}
