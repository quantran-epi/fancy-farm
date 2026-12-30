// A project starts with an available worker and a local problem. These are
// work recipes (and the props used to show them), never a sequence of plots.
import {adult,leaderOf,rememberPerson} from './residents.js'
import {districts,reserveFood} from './frontier.js'
import {opinion} from './social.js'
import {reputation,validMemory} from './valley-memory.js'
import {DAY,HOUR} from './climate.js'
const {min,max,floor}=Math
const jobs={
 water:['Lọc nước','water','pail','bình nước sạch'],
 food:['Kiếm thức ăn','sort','box','phần ăn'],
 meds:['Sơ chế dược liệu','kit','medkit','túi thuốc'],
 gate:['Gia cố cổng','mend','hammer','điểm phòng thủ'],
 study:['Luyện tay nghề','class','page','điểm tay nghề']
}
const free=p=>adult(p)&&p.hunger<65&&p.fatigue<80&&![9,10,11,12,15].includes(p.action)
export function jobPose(p){return [p.title,...jobs[p.job].slice(1,3)]}
export function proposal(g,i,t){
 const w=g.frontier,s=w.groups[i],town=w.towns[i],chief=leaderOf(town)
 const r=reserveFood(g,i),floorFood=i<5?4:s.people*2
 const risks=s.fear+(100-s.spirit)/2+(s.lastClash>t-HOUR?30:0)
 const bids=[]
 for(const p of town.list){
   if(!free(p))continue
   const base=p.ability/8+(p.trait===3?4:0)+opinion(chief,p)/12-p.fatigue/7
   function bid(job,value,reason){
     if(value<=0)return
     const score=base+value-(s.project?.job===job?9:0)
     bids.push({job,score,p,reason})
   }
   if(s.water<3*s.people)bid('water',50+10*(3-s.water/s.people)+(p.action===3?15:0),
     'Bể còn '+s.water+' bình cho '+s.people+' người.')
   if(r.food<floorFood)bid('food',65+20*(1-r.food/floorFood)+(p.skill===8||p.action===4?12:0),
     'Kho còn '+r.food+' phần ăn cho '+s.people+' người.')
   if(s.meds<2+s.injured)bid('meds',55+20*s.injured+(p.skill===3||p.action===6?16:0),
     'Trại có '+s.injured+' người bị thương và '+s.meds+' túi thuốc.')
   if(risks>=25&&!(s.reinforced>t))bid('gate',min(85,risks)+(p.action===5||p.trait===0?10:0),
     'Mức lo sợ '+s.fear+'/100, tinh thần '+s.spirit+'/100.')
   if(p.ability<90)bid('study',(90-p.ability)/2+(p.trait===4?10:0),
     p.name+' muốn nâng tay nghề hiện ở mức '+p.ability+'/100.')
 }
 return bids.sort((a,b)=>b.score-a.score)[0]
}
function latest(w,i,job){
 const types=job==='gate'?['held','loss','raid','threat']:job==='study'?['home','visit','alliance']:['supply','gather','trade','loss']
 return w.society?.events.find(e=>types.includes(e.type)&&validMemory(w,e)&&e.cast.some(([k])=>k===i)&&
   (!e.goods||e.goods===job))
}
export function startJob(g,i,t,bid,write){
 const w=g.frontier,s=w.groups[i],{job,p,reason}=bid,choice=reputation(w,i,t)
 const parent=latest(w,i,job)||choice||s.project?.pages.at(-1)
 const [title]=jobs[job]
 const shifts=max(1,4-floor(p.ability/30)-(choice?.value>0?1:0)+(choice?.value<0?1:0))
 s.project={cycle:s.cycle,job,title,worker:p.name,actor:p.id,phase:0,start:t,due:t+shifts*300000,
   shifts,done:0,pages:[]}
 const e=write(g,i,t,'home',title+' ở '+districts[i].name,reason+' '+p.name+' nhận việc, dự kiến '+shifts+' ca.',parent)
 rememberPerson(p,t,e.title,e.id)
 return e
}
export function jobStatus(w,i,p){
 const worker=w.towns[i].list.find(q=>q.id===p.actor)
 if(!worker)return 'Đang tìm người thay'
 if(!free(worker))return 'Đợi '+worker.name+' trở lại'
 if(p.phase===0)return 'Đang làm'
 if(p.phase===1)return 'Đợi người học'
 return 'Đang truyền nghề'
}
export function finishJob(g,i,t,write,neighbour){
 const w=g.frontier,s=w.groups[i],p=s.project,local=w.towns[i].list
 const worker=local.find(q=>q.id===p.actor),last=p.pages.at(-1)
 if(!worker){
   p.phase=3;p.due=t+HOUR
   return write(g,i,t,'home',p.title+' tạm dừng',p.worker+' không còn ở trại. Nhóm sẽ xem lại nhu cầu trước khi giao việc mới.',last)
 }
 if(!free(worker)){p.due=t+300000;return}
 if(!p.phase){
   if(p.done<p.shifts){p.due=t+300000;return}
   const r=reserveFood(g,i),qty=1+floor(worker.ability/30)
   const gear=jobs[p.job][3]
   let n=qty
   if(p.job==='gate'){
     n=qty+2;s.gateBonus=n;s.reinforced=t+6*HOUR
   }else if(p.job==='study'){
     n=min(qty+2,100-worker.ability);worker.ability+=n
   }else{
     const store=p.job==='food'?r:s
     const limit=p.job==='meds'?s.injured+3:p.job==='food'&&i<5?8:4*s.people
     n=min(qty,max(0,limit-store[p.job]))
     store[p.job]+=n
   }
   p.phase=1;p.due=t+(6+floor(worker.fatigue/5))*HOUR
   const detail=n?worker.name+' hoàn tất '+p.done+' ca, tăng '+n+' '+gear+(p.job==='gate'?' trong 6 giờ.':'.'):
     'Kho đã đầy trước khi '+worker.name+' xong việc. Không nhập thêm.'
   const e=write(g,i,t,'home',p.title+' · Kết quả',detail,last)
   rememberPerson(worker,t,detail,e.id)
   return e
 }
 const near=neighbour(g,i,t)
 const peers=where=>w.towns[where].list.filter(q=>q!==worker&&free(q)&&q.ability<worker.ability&&opinion(q,worker)>-35)
   .sort((a,b)=>a.ability-b.ability)
 const teacher=worker.name
 if(p.phase===1){
   const j=near!=null&&peers(near).length?near:i
   const next=peers(j)[0]
   if(next){
     p.phase=2;p.school=j;p.student=next.id;p.due=t+HOUR*(1+floor((100-worker.ability)/20))
     return write(g,i,t,j===i?'home':'visit',teacher+' hướng dẫn '+next.name,
       next.name+' ở '+districts[j].name+' muốn học cách '+p.title.toLowerCase()+'.',last,j===i?undefined:j)
   }
 }
 p.phase=3;p.due=t+DAY
 const j=p.school,student=w.towns[j]?.list.find(q=>q.id===p.student)
 if(!student||!free(student)||j!==i&&j!==near||student.ability>=worker.ability){
   return write(g,i,t,'home',p.title+' · Kết thúc',teacher+' trở lại công việc thường ngày. Chưa có người học phù hợp.',last)
 }
 const increase=min(worker.ability-student.ability,3+floor(worker.ability/20))
 student.ability+=increase
 if(j===i)s.apprentice=student.name
 const text=student.name+' học cùng '+teacher+', tay nghề tăng '+increase+' điểm lên '+student.ability+'/100.'
 const e=write(g,i,t,j===i?'home':'visit',student.name+' học xong việc',text,last,j===i?undefined:j)
 for(const q of [student,worker])rememberPerson(q,t,text,e.id)
 return e
}
