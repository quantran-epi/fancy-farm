// Only outside settlements have councils. Treaties belong to their signatories,
// while people, their possessions and their memories can move to another site.
import {departure,settleSite} from './site-history.js'
import {HOUR} from './climate.js'
import {districts,civil,settlement,availablePeople,reserveFood} from './frontier.js'
import {adult,leaderOf,rememberPerson} from './residents.js'
import {opinion} from './social.js'
import {record,bond,forgetGroup,validMemory,patrol} from './valley-memory.js'
const {min,max,floor}=Math
const name=i=>districts[i].name
const present=p=>adult(p)&&![9,10,11,12,15].includes(p.action)
const involved=(w,i)=>[w.battle?.from,w.battle?.target,w.battle?.ally,w.envoy?.i].includes(i)||
 w.thread?.cast.some(a=>a.i===i)
function available(g,i,t){
 const w=g.frontier,s=w.groups[i]
 return s.people&&!s.evacuation&&s.owner==null&&!s.captive&&!(s.secured>t)&&
   !involved(w,i)&&g.rescue?.job?.target!==i&&g.outside?.visit?.order.i!==i&&
   !(g.outside?.raid&&(i===2||g.outside.raid.target===i))
}
function cause(w,i,types){
 return w.society?.events.find(e=>e.cast.some(([j])=>i===j)&&types.includes(e.type)&&validMemory(w,e))
}
export function elect(g,i,t){
 const w=g.frontier,s=w.groups[i],town=w.towns[i],old=leaderOf(town)
 if(!available(g,i,t)||!old||!present(old)||t<town.voteAfter)return
 const people=town.list.filter(present)
 if(people.length<3||2*people.length<=town.list.filter(adult).length)return
 const dissent=p=>p!==old&&(opinion(p,old)<=-35||p.resolve<35||s.spirit<33&&opinion(p,old)<15)
 const upset=people.filter(dissent)
 if(2*upset.length<=people.length)return
 const merit=(p)=>p.ability+p.resolve*.45+(p.trait===2?14:0)+
   people.reduce((v,q)=>v+opinion(q,p),0)/people.length
 const candidate=upset.sort((a,b)=>merit(b)-merit(a))[0]
 const votes=upset.filter(p=>p===candidate||opinion(p,candidate)>=opinion(p,old)-12).length
 if(votes*2<=people.length)return
 const takeover=districts[i].hostile&&candidate.trait===2
 const why=upset.some(p=>p.hunger>75)?'Nhiều người thiếu ăn.':s.spirit<33?'Tinh thần trại chỉ còn '+s.spirit+'/100.':'Nhiều người mất lòng tin vào '+old.name+'.'
 town.chief=candidate.id
 town.voteAfter=t+6*HOUR
 s.leader=candidate.name
 s.spirit=min(100,s.spirit+10)
 const e=record(w,t,takeover?'takeover':'election',[i],candidate.name+(takeover?' giành quyền ở ':' được bầu ở ')+name(i),
   votes+'/'+people.length+' người ủng hộ thay '+old.name+'. '+(takeover?'Nhóm cũ mất quyền chỉ huy.':'Cả trại sẽ phân lại ca trực.'),
   cause(w,i,['loss','dispute','raid']),why)
 for(const p of people){
   if(p===old||p===candidate)rememberPerson(p,t,e.title,e.id)
   p.resolve=max(0,min(100,p.resolve+(p===old?-15:dissent(p)?10:0)))
 }
 return e
}
export function allyOf(w,i,t){
 const a=w.towns?.[i]?.ally
 if(!a||!validMemory(w,a)||a.at>t||w.towns[a.other].ally?.id!==a.id)return
 if(bond(w,i,a.other,t)?.value>0)return a.other
}
function diplomacy(g,t){
 const w=g.frontier
 for(const i of civil){
   const town=w.towns[i],a=town.ally
   if(!a)continue
   const j=a.other
   const unrest=town.discontent*2>=town.list.length||w.groups[i].spirit<20
   if(allyOf(w,i,t)===j&&!unrest)continue
   delete town.ally
   if(w.towns[j].ally?.id!==a.id)continue
   delete w.towns[j].ally
   if(!validMemory(w,a))continue
   town.pactAfter=t+6*HOUR
   return record(w,t,'withdraw',[i,j],name(i)+' dừng liên minh với '+name(j),
     unrest?'Người trong trại yêu cầu đưa lực lượng về giữ nhà.':'Hai trại đã mất liên lạc hoặc mất lòng tin.',a)
 }
 const ready=civil.filter(i=>available(g,i,t)&&!w.towns[i].ally&&!(w.towns[i].pactAfter>t)&&
   availablePeople(w.groups[i],t)>=3&&w.groups[i].spirit>=35&&reserveFood(g,i).food>0)
 for(const i of ready){
   const j=ready.find(j=>j>i&&bond(w,i,j,t)?.value>=3)
   if(j==null)continue
   const link=bond(w,i,j,t)
   const e=record(w,t,'alliance',[i,j],name(i)+' liên minh với '+name(j),
     w.groups[i].leader+' và '+w.groups[j].leader+' ưu tiên tiếp tế cho nhau và báo động khi có đột kích.',link)
   for(const [a,b] of [[i,j],[j,i]]){
     const {id,at,title,cast}=e
     w.towns[a].ally={id,at,title,cast,other:b}
     rememberPerson(leaderOf(w.towns[a]),t,title,id)
   }
   return e
 }
}
export function warning(w,i,t){
 const j=allyOf(w,i,t)
 if(j==null)return
 const s=w.groups[j],a=w.towns[j]
 if(s.owner==null&&a.watch>0&&availablePeople(s,t)>=3&&!(s.cautiousUntil>t)){
   if(!involved(w,j)&&!patrol(w,j,t))return j
 }
}
// Five outlying sites can house changing populations. The boat camps have
// fixed family crews and are never emptied to fill an outlying site.
const sites=[5,6,7,8,9]
function mobile(g,i,t){
 const w=g.frontier,s=w.groups[i]
 return available(g,i,t)&&!s.injured&&!(s.pact?.until>t)&&!(s.protectedUntil>t)&&
   !patrol(w,i,t)&&!w.groups.some(v=>v.owner===i||v.captive?.by===i)&&
   !(w.society?.market?.until>t)&&!(w.towns[i].moveAfter>t)&&!(s.returningUntil>t)&&!(s.unloadingUntil>t)
}
const supplies=['food','water','meds','ammo']
function transfer(g,i,j,people,t,split){
 const w=g.frontier,a=w.groups[i],home=w.towns[i]
 const parent=cause(w,i,['election','dispute','takeover','loss','supply','trade','alliance'])
 if(split){
   const b=w.groups[j]=settlement(j,w.groups[j].cycle+1)
   b.people=0;b.tended=t
   for(const k of supplies)b[k]=0
   w.towns[j]={cycle:b.cycle,list:[],chief:people[0].id}
   b.leader=people[0].name
 }
 const b=w.groups[j],dest=w.towns[j]
 for(const k of supplies){
   const n=floor(a[k]*people.length/a.people)
   a[k]-=n;b[k]+=n
 }
 home.list=home.list.filter(p=>!people.includes(p))
 dest.list.push(...people)
 a.people=home.list.length;b.people=dest.list.length
 dest.moveAfter=home.moveAfter=t+12*HOUR
 if(!split){
   departure(w,i,t,'dẫn người sang '+name(j)+'.')
   forgetGroup(w,i)
   delete a.project;delete a.pact;delete a.apprentice
   delete home.ally
   home.chief=0
   a.arrival=t+6*60000
 }else a.spirit=min(100,a.spirit+12)
 const title=split?b.leader+' dẫn '+people.length+' người tách khỏi '+name(i):name(i)+' nhập vào '+name(j)
 const event=record(w,t,split?'split':'merge',split?[i,j]:[j],title,
   (split?'Nhóm chuyển tới khu bỏ trống ở '+name(j)+'. ':'Cả '+people.length+' người mang theo kho dự trữ. ')+name(j)+' hiện có '+b.people+' người.',
   parent,split?'Một nhóm không còn tin vào cách điều hành trại.':'Trại thiếu người giữ cổng, hai bên đã có quan hệ tốt.')
 for(const p of people){
   p.resolve=min(100,p.resolve+10)
   rememberPerson(p,t,title,event.id)
 }
 if(split)settleSite(w,j,t,null,true)
 return event
}
export function relocate(g,t){
 const w=g.frontier
 for(const i of sites){
   if(!mobile(g,i,t))continue
   const s=w.groups[i],town=w.towns[i],chief=leaderOf(town)
   const side=districts[i].hostile,minimum=side?5:3
   const others=sites.filter(j=>i!==j&&districts[j].hostile===side)
   if(s.people<=minimum+1&&s.spirit<40){
     const j=others.find(j=>mobile(g,j,t)&&bond(w,i,j,t)?.value>=2&&w.groups[j].spirit>=55&&
       w.groups[j].people+s.people<=30&&w.groups[j].food>2*w.groups[j].people)
     if(j!=null)return transfer(g,i,j,town.list.slice(),t,false)
   }
   if(s.people<2*minimum)continue
   const j=others.find(j=>!w.groups[j].people&&w.groups[j].arrival>t&&!involved(w,j)&&g.rescue?.job?.target!==j)
   if(j==null)continue
   const bloc=town.list.filter(p=>p!==chief&&present(p)&&!p.family&&!p.partner&&p.name!==s.apprentice&&
     p.name!==s.project?.worker&&(p.resolve<35||opinion(p,chief)<=-35||s.spirit<28&&opinion(p,chief)<0))
     .sort((a,b)=>b.ability-a.ability).slice(0,s.people-minimum)
   if(bloc.length>=minimum&&s.food>=s.people&&s.water>=s.people)return transfer(g,i,j,bloc,t,true)
 }
}
export function council(g,t){
 const w=g.frontier
 const move=relocate(g,t)
 if(move)return move
 for(const {i} of districts){
   const vote=elect(g,i,t)
   if(vote)return vote
 }
 return diplomacy(g,t)
}
