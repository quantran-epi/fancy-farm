import {task,personality,speciality,leaderOf} from './residents.js'
import {dateText,minuteOf,clockText} from './climate.js'
import {civil} from './frontier.js'
import {reserveMeds} from './valley-life.js'

function medicine(w,i,t){
 if(!civil.includes(i))return ''
 const s=w.groups[i],goal=reserveMeds(w,i,t),gap=goal-s.meds
 const hurt=t<s.heal?s.injured:0
 const stock=gap>0?'Thiếu '+gap+' túi':gap===0?'Vừa đủ':'Dư '+(-gap)+' túi'
 return '<div class="medReserve'+(gap>0?' low':'')+'"><b>Tủ thuốc · '+s.meds+' túi</b>'+
   '<small>Mức dự phòng '+goal+' túi · '+stock+'</small>'+
   (hurt?'<small>'+hurt+' người bị thương · Còn '+Math.ceil((s.heal-t)/1000)+' giây hồi phục</small>':'')+'</div>'
}

function memory(note){
 return '<p>'+dateText(note.at)+' '+clockText(minuteOf(note.at))+' · '+note.text+'</p>'
}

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
function profile(p,town,project,sheets){
 const [note,...earlier]=p.log,friends=relations(p,town)
 const title=p.id===town.chief?'Trưởng nhóm · '+personality(p):p.age<18?'Học trò':personality(p)
 const working=project?.actor===p.id&&project.phase===0&&p.action===7
 const action=working?project.title+' · '+project.done+'/'+project.shifts+' ca':task(p)
 return '<section class="villager"><b>'+p.name+' · '+p.age+' tuổi</b>'+
  '<small>'+title+' · '+action+'</small>'+
  '<span>Độ no '+(100-p.hunger)+'% · Sức lực '+(100-p.fatigue)+'%</span>'+
  '<span>Nghề '+speciality(p)+' '+p.ability+' · Tinh thần '+p.resolve+'</span>'+
  (friends?'<small>'+friends+'</small>':'')+
  (note?memory(note):'')+
  (earlier.length?sheets.fold('memory'+p.id,'Ký ức trước đó · '+earlier.length,()=>earlier.map(memory).join('')):'')+'</section>'
}
export function rosterCard(w,i,sheets,t=w.last){
 const town=w.towns?.[i],s=w.groups[i]
 if(!town?.list.length||town.cycle!==s.cycle||!sheets)return ''
 return '<div class="residents">'+sheets.fold('roster'+i,'Cư dân · '+town.list.length+' người',()=>{
   const order=[leaderOf(town),...town.list.filter(p=>p.id!==town.chief)]
   return medicine(w,i,t)+order.map(p=>profile(p,town,s.project,sheets)).join('')
 })+'</div>'
}
