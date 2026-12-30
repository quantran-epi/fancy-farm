// Plans are proposals, not orders. The winning plan is frozen at departure
// so later stock movements cannot rewrite why a party set out.
import {compact,partnerFor} from './band-politics.js'
import {minuteOf,skyAt,storm} from './climate.js'
import {leaderOf,adult,task,variation} from './residents.js'
import {civil,gangs,districts,faction} from './frontier.js'
import {circumstances,distance,lastEvent,watchAt} from './valley-life.js'
import {randomValley,society,tie,bond} from './valley-memory.js'
const {min,floor}=Math
const styles={2:[9,0,1,3,6,2],5:[1,7,1,5,8,0],6:[2,6,7,8,0,3],7:[4,1,6,0,9,7]}
const goals=['lấy lương thực','chiếm nguồn nước','bắt người','phong tỏa','chặn hàng','giành địa bàn']
const landmarks=['sân bếp','bìa rừng','bãi xe','trạm xá','chân tháp','bến thuyền','chợ','lều gác','giàn phơi lưới','cửa xưởng']
const articles=['box','pail','medkit','lantern','page','binoculars']
export function proposals(g,t,ready=()=>true){
 const w=g.frontier,n=w.society
 const available=i=>w.groups[i].people&&!w.groups[i].evacuation&&ready(i)
 const slots=districts.map(({i})=>circumstances(g,i,t))
 const band=gangs.filter(i=>available(i)&&w.groups[i].owner==null&&!(w.groups[i].secured>t)&&
   w.groups[i].ammo>=4&&slots[i].ready>=3)
 const plans=[]
 // A recent encounter makes that same route less attractive. There is
 // no fixed sequence: real shortages can outweigh fatigue.
 const recent=n?.recent??[]
 for(const from of band){
   const a=w.groups[from],u=slots[from],town=w.towns?.[from]
   const leader=leaderOf(town)
   // A weakened group can stay home rather than launch a scheduled raid.
   // Food or water emergencies and a change of leadership can alter that choice.
   if(town?.watch!=null&&!u.missing.food&&!u.missing.water&&
      (a.spirit<25||town.discontent*2>a.people||leader?.trait===0&&u.hurt>0))continue
   const mood=town?.watch==null?0:(leader?.trait===2?7:leader?.trait===0?-6:0)-Math.min(8,town.discontent||0)
   for(const target of [...civil,...band]){
     if(from===target||!available(target))continue
     const s=w.groups[target],v=slots[target]
     if(s.owner!=null)continue
     const route=lastEvent(w,target,t,['supply','gather','trade'])
     const guard=watchAt(w,target,t),past=lastEvent(w,target,t,['loss','held','raid','aftermath'])
     // A refusal exposes a frightened camp more than a stable one. Keep
     // the effect below normal route variation, even across many bidders.
     const approach=v.choice?.refused?2+min(3,s.fear/15):-1.5*(v.choice?.weight??(v.memory?.value||0)/3)
     const feud=bond(w,from,target,t)
     const agreement=compact(w,from,t)
     const partner=agreement?.other===target
     // Repeated failed campaigns can turn even a well-fed ally against
     // its partner. A target with nothing to steal is never a candidate.
     const grudge=partner&&agreement.defeats>=2
     const betrayal=partner&&((u.missing.food||grudge)&&v.spare.food?'food':(u.missing.water||grudge)&&v.spare.water?'water':null)
     if(partner&&!betrayal||!partner&&feud?.value>=2)continue
     const risk=(s.reinforced>t?s.gateBonus:0)+(v.guarded?40:0)+(guard?12:0)+min(12,v.ready)+a.fear/9
     const base=25+mood-distance(from,target)/16+approach-risk+s.fear/10+(70-s.spirit)/12-
       recent.slice(0,2).reduce((p,r)=>p+(r.from===from?6:0)+(r.target===target?12:0),0)
     const push=(kind,score,reason,parent)=>{
       const repeated=recent.some(r=>r.target===target&&r.kind===kind)
       const cooldown=recent.findIndex(r=>r.kind===kind)
       const rest=cooldown===-1?16:-(6-cooldown)*6
       const cause=parent||v.choice||guard||(v.threatened||v.hurt?past:null)||v.memory
       plans.push({from,target,kind,score:base+styles[from][kind]+score+rest-(repeated?20:0),reason,
         ...(cause?{after:{id:cause.id,title:cause.title,type:cause.type}}:{})})
     }
     const src=faction(g,from),dest=faction(g,target)
     if(betrayal){
       const unit=betrayal==='food'?'phần ăn':'bình nước'
       push(betrayal==='food'?0:1,93+min(12,u.missing[betrayal]),(grudge?src+' thua '+agreement.defeats+' lần khi cùng xuất quân':src+' thiếu '+u.missing[betrayal]+' '+unit)+
         ' trong khi đồng minh '+dest+' dư '+v.spare[betrayal]+'. '+a.leader+' quyết định phá giao ước.',agreement)
       plans.at(-1).betrayal=true
       continue
     }
     if(districts[target].hostile){
       const rival=lastEvent(w,target,t,['loss','held'])
       const edge=rival?.cast.some(([i])=>i===from)
       const revenge=feud?.value<0&&feud.cast[1][0]===from
       const ambition=a.people>=s.people||s.injured||edge||revenge
       if(ambition)push(5,10+(edge?12:0)+min(9,v.hurt*3)+(revenge?-feud.value*2:0),
         (revenge?a.leader+' muốn giành lại lối đi sau lần bị '+s.leader+' tấn công. ':'')+
         src+' có '+u.ready+' người khỏe, '+dest+' còn '+v.ready+'. Hai băng cùng muốn giữ lối qua '+landmarks[target]+'.',edge?rival:revenge?feud:null)
       continue
     }
     // Intercept an identifiable recent route rather than inventing a
     // shipment. Both sides of barter have a different incoming cargo.
     const shipment=lastEvent(w,target,t,['trade','supply'],e=>t-e.at<8*60000&&
       !!(e.cast[1]?.[0]===target?e.goods:e.payment?.key))
     if(shipment){
       const inbound=shipment.cast[1][0]===target
       const key=inbound?shipment.goods:shipment.payment.key
       const other=shipment.cast[inbound?0:1][0]
       if(v[key]>0&&(!s.lastIntercept||s.lastIntercept!==shipment.id)){
         const goods={food:'lương thực',water:'nước',meds:'thuốc'}[key]
         push(4,33+(u.missing[key]?40:0),a.leader+' phát hiện tuyến '+faction(g,other)+' → '+dest+
          ' vừa chuyển '+goods+'. Toán phục kích chờ đoàn khuân hàng trở về.',shipment)
         const amount=inbound?shipment.qty:shipment.payment.qty
         plans.at(-1).ambush={key,other,id:shipment.id,...(amount>0?{amount}:{})}
       }
     }
     if(v.food>0){
       const hungry=u.missing.food>0
       push(0,(hungry?67:0)+min(13,v.food),
         (hungry?src+' còn '+u.food+' phần ăn cho '+a.people+' người. ':a.leader+' phát hiện kho dự trữ. ')+dest+' đang giữ '+v.food+' phần.',hungry?lastEvent(w,from,t,['loss']):null)
       // An active hand-off, harvest or a well-stocked transport hub,
       // never a fictional delivery from the player's own warehouse.
       if(!shipment&&(route||v.food>=v.keep))push(4,route?26:8,
         route?'Người của '+a.leader+' đang bám theo dấu xe trên tuyến tiếp tế.':
          dest+' có '+v.food+' phần ăn. '+a.leader+' cho người đón đường chở hàng.',route)
     }
     if(v.water>0)push(1,(u.missing.water>0?72:0)+min(12,v.water/3),
       (u.missing.water?src+' còn '+u.water+' bình nước cho '+a.people+' người. ':a.leader+' muốn kiểm soát nguồn nước. ')+'Bể của '+dest+' có '+v.water+' bình.')
     if(!s.captive&&s.people>3&&v.ready>=2)push(2,10+min(11,u.hurt*4)+(s.meds>0?2:0),
       a.leader+' muốn giữ người dẫn đường ở '+landmarks[target]+'. '+s.leader+' còn '+v.ready+' người khỏe để chia ca.')
     if(u.ready>=4&&band.length>1)push(3,7+min(12,s.fear/4)+(past?.type==='loss'?10:0),
       dest+' có '+s.injured+' người bị thương, tinh thần còn '+s.spirit+'/100. '+src+' muốn khóa đường tiếp viện.',past)
   }
 }
 return plans
}
export function chooseBattle(g,t,ready){
 const plans=proposals(g,t,ready)
 if(!plans.length)return
 const w=g.frontier,n=society(w)
 for(const p of plans)p.score+=16*randomValley(g)
 const selected=plans.reduce((a,b)=>a.score>b.score?a:b)
 const {from,target,kind,reason,after}=selected
 const ally=partnerFor(w,selected,plans,t)
 const size=min(circumstances(g,from,t).ready-1,3+floor(4*randomValley(g)))
 const roll=floor(100*randomValley(g))
 const recent=n.recent??=[]
 recent.unshift({from,target,kind})
 recent.length=min(recent.length,6)
 return {from,target,kind,reason,after,ally,size,roll,
   ...(selected.ambush?{ambush:selected.ambush}:{}),...(selected.betrayal?{betrayal:true}:{})}
}
export function witnessFor(g,b){
 const w=g.frontier,rank=[]
 for(const i of civil){
   const s=w.groups[i]
   if(!s.people||i===b.target||s.evacuation)continue
   const contact=tie(w,i,b.target,b.at)||tie(w,b.target,i,b.at)
   const c=circumstances(g,i,b.at)
   if(!c.ready)continue
   const crew=w.towns[i].list
   // Pick someone currently in camp. Lookouts and scouts know the roads.
   const merit=p=>(p.action===5?25:0)+(p.skill===4?15:0)+p.ability/4-p.fatigue/6
   const person=crew.filter(p=>adult(p)&&![9,10,11,12,15].includes(p.action))
     .sort((a,b)=>merit(b)-merit(a))[0]
   if(!person)continue
   const specialty=[[0,8],[1,8],[3,4],[4,9],[8,9],[1,4]][b.kind].includes(i)
   const friend=bond(w,i,b.target,b.at)
   const familiar=g.frontier.chronicles?.slice(0,6).some(q=>q.site===i&&q.target===b.target)
   const score=(familiar?-15:0)+(friend?.value>0?friend.value*2:0)+(contact?55:0)-(s.cautiousUntil>b.at?26:0)+(c.choice?.weight||0)*8+(specialty?12:0)+
     s.trust/5-distance(i,b.target)/8-(s.owner!=null?35:0)-c.hurt*3+randomValley(g)*8
   rank.push({i,person,score:score+(w.towns[i].watch==null?0:merit(person)/4),contact,choice:c.choice,friend:friend?.value>0?friend:null})
 }
 return rank.sort((a,b)=>b.score-a.score)[0]
}
// The actors, problem, evidence and consequences belong to this particular
// chain. Snapshot the reason and witness even on the first quiet day.
export function makeScene(g,b,witness){
 const {i,contact,choice,person}=witness
 const {groups}=g.frontier,a=groups[b.from],h=groups[i]
 const k=b.kind,site=faction(g,i),dest=faction(g,b.target)
 const parent=b.after||contact||choice||witness.friend
 const c=circumstances(g,i,b.at)
 const need=c.missing.food?'thiếu '+c.missing.food+' phần ăn':c.missing.water?'thiếu '+c.missing.water+' bình nước':
   c.hurt?'có '+c.hurt+' người bị thương':h.captive?'đang tìm người bị bắt':h.owner!=null?'vẫn bị chiếm đóng':c.threatened?'đang lo giữ cổng':''
 const link=contact?.type==='watch'?'Trong ca gác chung, ':contact?'Trên tuyến tiếp tế, ':
   choice?.refused?'Sau khi Minh từ chối, ':choice?'Sau lần Minh giúp, ':''
 const recent=g.frontier.society?.headlines||[]
 const goal=goals[k],area=landmarks[b.target]
 const options=[person.name+' báo tin từ '+site+' · '+dest,
   a.leader+' muốn '+goal+' ở '+dest,
   person.name+' phát hiện người của '+a.leader+' gần '+area,
   site+' báo động · '+faction(g,b.from)+' tiến về '+dest]
 const title=options.find(s=>!recent.includes(s))||options[1]
 const hook=link+person.name+' thấy một toán người tiến về '+area+'. '+b.reason+
   (need?' '+site+' '+need+'.':'')
 const clue='Drone ghi nhận '+b.size+' người của '+a.leader+' đi từ '+faction(g,b.from)+' về phía '+area+' để '+goal+'.'
 const local=districts[b.target].hostile||h.owner!=null||c.ready<2
 const safe=h.leader+' mở lại lối qua '+landmarks[i]+'. '+(local?
   site+' củng cố cổng trại trong 6 phút.':site+' giúp '+dest+' canh đường trong 6 phút.')
 const quiet=h.leader+' thu người về '+landmarks[i]+'. '+site+' ngừng canh đường ngoài trại trong 5 phút.'
 const scene={title,hook,clue,safe,quiet,local,prop:articles[k],reason:b.reason,
   witness:{id:person.id,name:person.name,work:task(person)},size:b.size,goal}
 // Freeze both the witness account and the real party at departure.
 // Only a sighting can distinguish an echo or returning footprints.
 const minute=minuteOf(b.at)%1440,sky=skyAt(b.at)
 const dark=minute<330||minute>=1140,bad=sky===3||sky===storm
 if(contact||c.threatened||c.hurt||bad||dark){
   const account=bad?(sky===3?'Qua màn sương':'Giữa cơn dông'):dark?'Trong bóng tối':
     person.fatigue>70?'Cuối ca làm mệt mỏi':contact?'Từ phía đường liên trại':'Từ trong trại'
   const clarity=person.ability+(person.skill===4?20:0)+(person.action===5?10:0)-person.fatigue/3-
     (bad?25:0)-(dark?18:0)
   const sample=variation(person.id*73+floor(b.at/1000)+b.roll*17)
   const error=sample%100<Math.max(10,min(94,clarity+30))?0:((sample>>>9)%2?1:-1)*(clarity<20?2:1)
   const estimate=scene.estimate=Math.max(1,b.size+error)
   scene.rumour=true
   scene.hook+=' '+account+', '+person.name+' ước chừng có '+estimate+' người.'
   scene.clue=(estimate===b.size?'Tin đúng. ':estimate>b.size?'Tin báo cao hơn thực tế. ':'Tin báo thấp hơn thực tế. ')+scene.clue
 }
 if(parent)scene.after={id:parent.id,title:parent.title}
 return scene
}
