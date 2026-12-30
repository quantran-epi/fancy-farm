import {task,personality,speciality,leaderOf} from './residents.js'
import {dateText,minuteOf,clockText} from './climate.js'

function relations(p,town){
 const contacts=[]
 for(const other of town.list){
   if(other.id===p.id)continue
   const score=p.ties?.[other.id]?.trust
   if(p.partner===other.id)contacts.push((p.union==='married'?'Kết hôn với ':'Đang hẹn hò với ')+other.name)
   else if(score>=45)contacts.push('Thân với '+other.name)
   else if(score<=-35)contacts.push('Bất hòa với '+other.name)
 }
 return contacts.slice(0,3).join(' · ')
}
function profile(p,town,project){
 const note=p.log[0],friends=relations(p,town)
 const title=p.id===town.chief?'Trưởng nhóm · '+personality(p):p.age<18?'Học trò':personality(p)
 const working=project?.actor===p.id&&project.phase===0&&p.action===7
 const action=working?project.title+' · '+project.done+'/'+project.shifts+' ca':task(p)
 return '<section class="villager"><b>'+p.name+' · '+p.age+' tuổi</b>'+
  '<small>'+title+' · '+action+'</small>'+
  '<span>Độ no '+(100-p.hunger)+'% · Sức lực '+(100-p.fatigue)+'%</span>'+
  '<span>Nghề '+speciality(p)+' '+p.ability+' · Tinh thần '+p.resolve+'</span>'+
  (friends?'<small>'+friends+'</small>':'')+
  (note?'<p>'+dateText(note.at)+' '+clockText(minuteOf(note.at))+' · '+note.text+'</p>':'')+'</section>'
}
export function rosterCard(w,i,sheets){
 const town=w.towns?.[i],s=w.groups[i]
 if(!town?.list.length||town.cycle!==s.cycle||!sheets)return ''
 return '<div class="residents">'+sheets.fold('roster'+i,'Cư dân · '+town.list.length+' người',()=>{
   const order=[leaderOf(town),...town.list.filter(p=>p.id!==town.chief)]
   return order.map(p=>profile(p,town,s.project)).join('')
 })+'</div>'
}
