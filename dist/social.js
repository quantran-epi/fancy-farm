// Social ties are directional. A high opinion of someone need not be mutual.
import {DAY,HOUR} from './climate.js'
import {adult,leaderOf,rememberPerson,variation} from './residents.js'
import {record} from './valley-memory.js'
import {districts} from './frontier.js'
const {abs,min,max,floor}=Math
export const opinion=(a,b)=>a?.ties?.[b?.id]?.trust||0
function meet(p,other,delta,t){
 const links=p.ties??={}
 const edge=links[other.id]??={trust:0,met:t}
 edge.trust=max(-100,min(100,edge.trust+delta))
 edge.last=t
 if(Object.keys(links).length>6){
   const old=Object.keys(links).filter(k=>+k!==other.id&&+k!==p.partner).sort((a,b)=>links[a].last-links[b].last)[0]
   delete links[old]
 }
 return edge
}
function interested(p,q,t,proposal){
 const link=p.ties?.[q.id]
 if(!link||!adult(p)||!adult(q)||p.family&&p.family===q.family||abs(p.age-q.age)>18)return false
 if(p.resolve<45||p.hunger>80||p.fatigue>90||p.partner&&p.partner!==q.id)return false
 const preference=variation(p.id*947+q.id*43+p.trait)%100
 const threshold=(proposal?80:55)+(p.trait===5?14:p.trait===0?8:0)
 return preference>=24&&link.trust>=threshold&&t-link.met>=DAY
}
function story(w,i,a,b,t,type,title,detail){
 const parent=w.society?.events.find(e=>e.pair?.includes(a.id)&&e.pair.includes(b.id))
 const e=record(w,t,type,[i],title,detail,parent)
 e.pair=[a.id,b.id]
 for(const p of [a,b])rememberPerson(p,t,title,e.id)
 return e
}
export function spendTime(w,i,a,b,t){
 const town=w.towns[i],s=w.groups[i]
 if(!a||!b||a===b||!town.list.includes(a)||!town.list.includes(b))return
 const chief=leaderOf(town)
 const friction=(p,q)=>p.hunger>75&&(q.action===2||q===chief)||p.resolve<30&&q===chief
 const tension=friction(a,b)||friction(b,a)
 const joint=a.action===b.action&&[0,4,5,7,14].includes(a.action)
 const gain=(p,q)=>friction(p,q)?-12:tension?-4:joint?10:q.trait===1||q.action===6?8:4
 const before=min(opinion(a,b),opinion(b,a))
 const ab=meet(a,b,gain(a,b),t),ba=meet(b,a,gain(b,a),t)
 const trust=min(ab.trust,ba.trust)
 const duo=a.name+' và '+b.name
 if(trust<=-35&&before>-35){
   return story(w,i,a,b,t,'dispute',duo+' bất hòa',
     (a.hunger>75||b.hunger>75?'Hai người tranh cãi về cách chia khẩu phần':'Hai người bất đồng về cách điều hành')+' ở '+districts[i].name+'.')
 }
 if(trust>=45&&before<45&&a.partner!==b.id){
   if(!ab.friend){
     ab.friend=ba.friend=true
     for(const p of [a,b])rememberPerson(p,t,duo+' trở nên thân thiết.')
   }
 }
 if(a.partner===b.id&&b.partner===a.id&&a.union==='dating'&&trust<=0){
   for(const p of [a,b]){delete p.partner;delete p.union;delete p.since}
   return story(w,i,a,b,t,'separation',duo+' chia tay','Hai người không còn tin tưởng nhau sau nhiều lần xích mích.')
 }
 const proposal=a.partner===b.id&&b.partner===a.id&&a.union==='dating'&&b.union==='dating'
 if(!proposal&&(a.partner||b.partner)||s.owner!=null||w.battle?.target===i||s.evacuation)return
 if(!interested(a,b,t,proposal)||!interested(b,a,t,proposal))return
 if(proposal&&t-max(a.since,b.since)<3*DAY)return
 for(const [p,q] of [[a,b],[b,a]]){
   p.partner=q.id;p.union=proposal?'married':'dating';p.since=t
   p.resolve=min(100,p.resolve+6)
 }
 return story(w,i,a,b,t,proposal?'marriage':'dating',duo+(proposal?' kết hôn':' bắt đầu hẹn hò'),
   proposal?'Hai người quyết định lập gia đình ở '+districts[i].name+'.':
     'Sau '+floor((t-max(ab.met,ba.met))/DAY)+' ngày quen nhau, cả hai muốn dành thêm thời gian cho nhau.')
}
function free(p){return ![1,9,10,11,12,15].includes(p.action)}
export function socialTime(g,t){
 const w=g.frontier
 for(const [i,town] of w.towns.entries()){
   const s=w.groups[i]
   if(!s.people||s.evacuation||t<town.talkAt||w.battle?.target===i||w.battle?.from===i)continue
   const local=town.list.filter(free)
   town.talkAt=t+(12+variation(i+floor(t/HOUR))%18)*60000
   const occupied=new Set()
   for(const a of local){
     if(occupied.has(a))continue
     let best=-Infinity,b
     for(const q of local){
       if(a===q||occupied.has(q))continue
       const draw=variation(a.id*537+q.id*71+floor(t/60000))%32
       const score=draw+opinion(a,q)/6+(a.partner===q.id?44:0)+(a.action===q.action?8:0)+
         (a.hunger>75&&q.id===town.chief?60:0)+(a.family&&a.family===q.family?8:0)
       if(score>best){b=q;best=score}
     }
     if(!b)break
     occupied.add(a);occupied.add(b)
     spendTime(w,i,a,b,t)
   }
 }
}
