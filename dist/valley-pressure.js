// Plans are proposals, not orders. The winning plan is frozen at departure
// so later stock movements cannot rewrite why a party set out.
import {leaderOf} from './residents.js'
import {civil,gangs,districts,faction} from './frontier.js'
import {circumstances,distance,lastEvent,watchAt} from './valley-life.js'
import {randomValley,society,tie,bond} from './valley-memory.js'
const {min,floor}=Math
const styles={2:[9,0,1,3,6,2],5:[1,7,1,5,8,0],6:[2,6,7,8,0,3],7:[4,1,6,0,9,7]}
const labels=['Cửa kho còn khóa','Nước biến mất','Người dẫn đường mất dấu','Lối ra bị chặn','Kiện hàng thất lạc','Cột mốc bị dời']
const landmarks=['sân bếp','bìa rừng','bãi xe','trạm xá','chân tháp','bến thuyền','chợ','lều gác','giàn phơi lưới','cửa xưởng']
const articles=['box','pail','medkit','lantern','page','binoculars']
const signs={
 0:['Bếp vừa nhóm lại','Bột gạo dính trên dây buộc cửa.','Dưới lớp tro còn một phiếu xuất kho.'],
 1:['Trong rừng im tiếng','Dây chuông của kiểm lâm bị cắt sát gốc cây.','Dấu giày tránh từng bẫy thú dưới tán cây.'],
 3:['Ca trực bỏ trống','Cáng cứu thương được trả về với một quai đứt.','Băng vải buộc trên những cành thấp đánh dấu lối tắt.'],
 4:['Tín hiệu lạc nhịp','Đèn hiệu bỗng nháy sai quy ước của tháp.','Một tấm gương dưới khe nhại lại ánh đèn.'],
 8:['Lưới mắc cạn','Phao lưới bị dạt thành một đường thẳng.','Vết kéo thuyền biến mất dưới tấm lưới phủ lá.'],
 9:['Tiếng máy ngắt quãng','Một chiếc xe vừa rời xưởng lại quay về bằng đường khác.','Dầu máy mới nhỏ thành vệt đến sát bìa đất.']
}
const clues=['Xe rỗng đỗ chờ bên hông kho','Mấy đoạn ống đã được nối liền tới bể chứa','Có người chờ sẵn ở cả hai đầu lối về','Từng lối thoát đều có bóng người','Những thùng hàng rỗng được dùng làm vật chắn','Vạch sơn mới ăn sâu qua cột mốc cũ']
const trace=['vệt bánh xe lún sát cửa kho','dãy can rỗng xếp dọc bờ suối','đôi dép bỏ lại ở ngã rẽ','hàng rào vừa dựng chắn mất lối cũ','hao hụt trên phiếu giao hàng','hàng cọc sơn mới vượt qua đường biên']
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
   const mood=town?.watch==null?0:(leader?.trait===2?7:leader?.trait===0?-6:0)-Math.min(8,town.discontent||0)
   for(const target of [...civil,...band]){
     if(from===target||!available(target))continue
     const s=w.groups[target],v=slots[target]
     if(s.owner!=null)continue
     const route=lastEvent(w,target,t,['supply','gather'])
     const guard=watchAt(w,target,t),past=lastEvent(w,target,t,['loss','held','raid','aftermath'])
     // A refusal exposes a frightened camp more than a stable one. Keep
     // the effect below normal route variation, even across many bidders.
     const approach=v.choice?.refused?2+min(3,s.fear/15):-1.5*(v.choice?.weight??(v.memory?.value||0)/3)
     const feud=bond(w,from,target,t)
     const risk=(v.guarded?40:0)+(guard?12:0)+min(12,v.ready)+a.fear/9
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
     if(v.food>0){
       const hungry=u.missing.food>0
       push(0,(hungry?67:0)+min(13,v.food),
         (hungry?src+' còn '+u.food+' phần ăn cho '+a.people+' người. ':a.leader+' phát hiện kho dự trữ. ')+dest+' đang giữ '+v.food+' phần.',hungry?lastEvent(w,from,t,['loss']):null)
       // An active hand-off, harvest or a well-stocked transport hub,
       // never a fictional delivery from the player's own warehouse.
       if(route||v.food>=v.keep)push(4,route?26:8,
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
 const ally=kind===3?plans.find(p=>p.from!==from&&p.target===target)?.from:undefined
 const size=min(circumstances(g,from,t).ready-1,3+floor(4*randomValley(g)))
 const roll=floor(100*randomValley(g))
 const recent=n.recent??=[]
 recent.unshift({from,target,kind})
 recent.length=min(recent.length,6)
 return {from,target,kind,reason,after,ally,size,roll}
}
export function witnessFor(g,b){
 const w=g.frontier,rank=[]
 for(const i of civil){
   const s=w.groups[i]
   if(!s.people||i===b.target||s.evacuation)continue
   const contact=tie(w,i,b.target,b.at)||tie(w,b.target,i,b.at)
   const c=circumstances(g,i,b.at)
   if(!c.ready)continue
   const specialty=[[0,8],[1,8],[3,4],[4,9],[8,9],[1,4]][b.kind].includes(i)
   const friend=bond(w,i,b.target,b.at)
   const familiar=g.frontier.chronicles?.slice(0,6).some(q=>q.site===i&&q.target===b.target)
   const score=(familiar?-15:0)+(friend?.value>0?friend.value*2:0)+(contact?55:0)-(s.cautiousUntil>b.at?26:0)+(c.choice?.weight||0)*8+(specialty?12:0)+
     s.trust/5-distance(i,b.target)/8-(s.owner!=null?35:0)-c.hurt*3+randomValley(g)*8
   rank.push({i,score,contact,choice:c.choice,friend:friend?.value>0?friend:null})
 }
 return rank.sort((a,b)=>b.score-a.score)[0]
}
// The actors, problem, evidence and consequences belong to this particular
// chain. Authored mysteries remain available on uneventful routes.
export function makeScene(g,b,witness){
 const {i,contact,choice}=witness
 const {groups}=g.frontier,a=groups[b.from],h=groups[i]
 const k=b.kind,site=faction(g,i),dest=faction(g,b.target)
 const parent=b.after||contact||choice||witness.friend
 const c=circumstances(g,i,b.at)
 const need=c.missing.food?'thiếu '+c.missing.food+' phần ăn':c.missing.water?'thiếu '+c.missing.water+' bình nước':
   c.hurt?'có '+c.hurt+' người bị thương':h.captive?'đang tìm người bị bắt':h.owner!=null?'vẫn bị chiếm đóng':c.threatened?'đang lo giữ cổng':''
 if(!parent&&!c.threatened&&!c.hurt&&!c.missing.water&&!c.missing.food)return
 const [mystery,signal,evidence]=signs[i]
 const link=contact?.type==='watch'?'Trong ca gác chung, ':contact?'Trên tuyến tiếp tế, ':
   choice?.refused?'Sau khi Minh từ chối, ':choice?'Sau lần Minh giúp, ':''
 const recent=g.frontier.society?.headlines||[]
 const topic=labels[k].toLowerCase()
 const options=[contact?labels[k]+' ở '+dest:mystery+' · '+topic+' ở '+dest,
   mystery+' · '+trace[k],h.leader+' phát hiện '+trace[k],
   labels[k]+' gần '+landmarks[b.target]+' · '+site+' báo tin',
   dest+' tìm người làm chứng · '+mystery.toLowerCase()]
 const title=options.find(s=>!recent.includes(s))||options[0]
 const hook=signal+' '+link+h.leader+' phát hiện '+trace[k]+'.'+(need?' '+site+' '+need+'.':'')
 const clue=evidence+' '+clues[k]+'. Đội gác đếm được '+b.size+' người của '+a.leader+' gần '+landmarks[b.target]+'.'
 const local=districts[b.target].hostile||h.owner!=null||c.ready<2
 const safe=h.leader+' mở lại lối qua '+landmarks[i]+'. '+(local?
   site+' củng cố cổng trại trong 6 phút.':site+' giúp '+dest+' canh đường trong 6 phút.')
 const quiet=h.leader+' thu người về '+landmarks[i]+'. '+site+' ngừng canh đường ngoài trại trong 5 phút.'
 const scene={title,hook,clue,safe,quiet,local,prop:articles[k],reason:b.reason}
 // Freeze both the witness account and the real party at departure.
 // Only a sighting can distinguish an echo or returning footprints.
 if(contact||c.threatened||c.hurt){
   const account=['vệt giày lẫn vào nhau','tiếng bước chân vọng qua khe','những bóng người khuất sau hàng cây'][b.roll%3]
   const large=b.size>=5
   scene.rumour=true
   scene.hook+=' Từ '+account+', '+h.leader+' đoán có ít nhất năm người trong toán đi đầu.'
   scene.clue=(large?'Tin đúng. ':'Tin báo cao hơn thực tế. ')+scene.clue
 }
 if(parent)scene.after={id:parent.id,title:parent.title}
 return scene
}
