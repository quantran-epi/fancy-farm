// The place remembers who lived here. Entries contain values, never a
// reference to a town, an active agreement, an inventory or a past battle.
import {districts,reserveFood} from './frontier.js'
import {leaderOf,adult,rememberPerson} from './residents.js'
import {record,bond} from './valley-memory.js'
const name=i=>districts[i].name
function page(w,i,t,type,text,event){
 const ledger=w.places??={}
 const history=ledger[i]??=[]
 history.unshift({at:t,cycle:w.groups[i].cycle,type,text,id:event?.id})
 history.length=Math.min(8,history.length)
}
export function departure(w,i,t,reason){
 const s=w.groups[i],town=w.towns[i]
 const keeper=s.successor&&town.list.find(p=>p.name===s.successor)
 if(keeper)s.trained={skill:keeper.skill,ability:keeper.ability}
 page(w,i,t,'depart',s.leader+' '+reason+(s.works?.done?' Tại đây từng có '+s.works.label.toLowerCase()+'.':''))
 delete s.works
}
// Evacuees travel as actual residents, without copying stock or contracts.
// A vacant camp or an entire family stays on the original resettlement path.
export function shelter(g,i,t){
 const w=g.frontier,s=w.groups[i],list=w.towns[i].list
 if(i<5||s.people<2||s.spirit>0||w.society?.market?.until>t)return
 const home=p=>p.id!==w.towns[i].chief&&p.name!==s.successor&&adult(p)&&
   !p.family&&!p.partner&&![9,10,11,12,15].includes(p.action)
 const evac=list.slice(0,s.people).filter(home).slice(0,2)
 if(!evac.length)return
 const options=districts.slice(5).filter(d=>{
   const j=d.i,b=w.groups[j]
   return j!==i&&d.hostile===districts[i].hostile&&b.people&&b.people+evac.length<=30&&!b.evacuation&&
    b.owner==null&&!b.captive&&b.spirit>=45&&b.food>b.people&&b.water>b.people&&
    w.battle?.target!==j&&w.battle?.from!==j&&w.battle?.ally!==j&&g.rescue?.job?.target!==j&&
    !(b.secured>t)&&!(bond(w,i,j,t)?.value<0)
 }).sort((a,b)=>(bond(w,i,b.i,t)?.value||0)-(bond(w,i,a.i,t)?.value||0)||w.groups[b.i].food-w.groups[a.i].food)
 if(!options.length)return
 const j=options[0].i,b=w.groups[j],dest=w.towns[j]
 const title=name(j)+' đón người từ '+name(i)
 const e=record(w,t,'refuge',[j],title,evac.map(p=>p.name).join(', ')+' tới nơi trú mới. '+b.leader+' nhận thêm '+evac.length+' người vào trại.')
 for(const p of evac){
   list.splice(list.indexOf(p),1)
   delete p.ties;delete p.resume
   p.action=1
   rememberPerson(p,t,title,e.id)
   dest.list.push(p)
 }
 b.people=dest.list.length
 page(w,j,t,'refuge',e.detail,e)
}
export function settleSite(w,i,t,old,split=false){
 const s=w.groups[i],chief=leaderOf(w.towns[i])
 if(!chief)return
 const past=w.places?.[i]?.find(q=>q.type==='depart')
 const heir=old?.successor&&chief.name===old.successor
 if(heir&&old.trained){
   chief.skill=old.trained.skill
   chief.ability=Math.max(chief.ability,old.trained.ability)
 }
 const title=chief.name+(heir?' trở lại ':' dựng lại ')+name(i)
 const detail=(past?past.text+' ':'')+(heir?'Người học nghề cũ quay về dẫn nhóm mới. ':
   split?'Nhóm tách trại chọn nơi này làm nhà. ':'Những người mới tới tìm thấy nền nhà cũ. ')+
   'Họ cần ba ca để sửa lại nơi ở.'
 const e=record(w,t,'settle',[i],title,detail)
 s.works={cycle:s.cycle,progress:0,source:{id:e.id,title},label:'Khung nhà'}
 page(w,i,t,'settle',title+'. '+s.people+' người bắt đầu sửa trại.',e)
 if(!split)rememberPerson(chief,t,detail,e.id)
}
export const fortification=s=>s.works?.done&&s.works.kind==='gate'?4:0
export function repairShift(g,t){
 const w=g.frontier
 for(const {i} of districts){
   const s=w.groups[i],q=s.works
   if(!q||q.done||q.cycle!==s.cycle||!s.people||s.evacuation||s.owner!=null||s.captive||
     w.battle?.target===i||w.battle?.from===i||g.outside?.raid?.target===i||!s.water||!reserveFood(g,i).food)continue
   const p=w.towns[i].list.find(p=>p.action===16)
   if(!p)continue
   q.worker=p.name
   if(++q.progress<3)continue
   q.done=t
   const unsafe=s.fear>=20||s.lastClash>t-3600000||districts[i].hostile
   q.kind=unsafe?'gate':i<5||s.water<3*s.people?'well':'garden'
   q.label=unsafe?'Chốt gác gia cố':q.kind==='well'?'Bể hứng nước':'Vườn ươm'
   s.spirit=Math.min(100,s.spirit+8)
   const detail=p.name+' hoàn tất ba ca. '+(unsafe?'Trại được cộng 4 phòng thủ.':
     q.kind==='well'?'Người lấy nước mang về thêm một bình mỗi ca có việc.':
     'Đội kiếm ăn có thêm một phần mỗi ca có thu hoạch.')
   const e=record(w,t,'rebuilt',[i],name(i)+' · '+q.label,detail,q.source)
   page(w,i,t,'rebuilt',e.title+' do '+p.name+' xây.',e)
   rememberPerson(p,t,e.title,e.id)
   p.action=7
 }
}
