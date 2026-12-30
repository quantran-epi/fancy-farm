import {contactName,contactPlace} from './perimeter.js'
import {timeLeft} from './decision-time.js'
import {atFoot} from './diplomacy.js'
import {capacityWh,meter} from './power.js'
import {distress,destination} from './rescue.js'
import {waiting} from './outsiders.js'
// The command desk reads the current shift, not the original roster.
// Opening it never starts a job, pays for supplies or calls a camp.
import {provisions} from './mess.js'
import {sectors} from './defense.js'
import {kitchenReserve,targetPots} from './kitchen.js'
import {reserveDays,feedReserve} from './provisions.js'
import {items,collect} from './farm.js'
import {log} from './life.js'
import {remaining,DAY} from './climate.js'

// Priority order, action and stable event identity. This is a projection
// of live state only. There is no inbox, extra save field or event history.
export function alerts(g,t){
 const {raid,armory}=g.guard,issues=[]
 const add=(text,label,action,tone,id=action)=>issues.push([text,label,action,tone,id])
 if(raid)add('Đột nhập · '+sectors[raid.sector].name,'Quan sát','cliff','danger','raid'+raid.start)
 const sos=distress(g,t)
 if(sos&&!g.power.cut){
   const left=timeLeft(sos.until-t)
   if(sos.contact)add(contactName(sos)+' · '+contactPlace(sos)+' · '+sos.contact.pack.length+' zombie · '+left,
     'Xem vị trí','siege-'+sos.id,'danger','sos'+sos.id)
   else add(destination(sos)+' cầu cứu · '+left+' · '+sos.reason,'Điều quân','dispatchTeam','request','sos'+sos.id)
 }
 const v=waiting(g,t),envoy=atFoot(g,t)
 if(v)add(v.guard+' báo thuyền cầu cứu · '+timeLeft(v.until-t),'Xem yêu cầu','visitor','request','boat'+v.id)
 if(envoy)add(envoy.guard+' báo có người xin bảo hộ · '+timeLeft(envoy.until-t),'Xem đề nghị','front','request','pact'+envoy.id)
 const i=g.outposts.findIndex(m=>m.wounded?.until>t)
 if(i>=0&&!g.power.cut)add('M'+(i+1)+' · '+g.outposts[i].wounded.name+' bị thương','Quân y','medical','warning','wound'+g.outposts[i].wounded.until)
 if(g.power.cut)add('Cạn pin · Đang chờ thủy điện sạc','Xem điện','power','warning')
 const k=g.estate?.kitchen,p=k?.plate
 if(p&&k.autoServe===false&&!p.serving)add('Mai mời dùng bữa · '+items[p.id][0],'Ăn uống','meal','meal','meal'+p.at)
 if(armory.watch<=30)add('Chòi gác còn '+armory.watch+' viên','Phòng thủ','guard','warning')
 const m=meter(g)
 if(!g.power.cut&&m.net<0&&m.wh<capacityWh*.1)add('Pin còn dưới 10%','Giảm đèn','lights','warning')
 if(k&&provisions(g,t).missing)add('Không đủ suất cho ca tới','Dự trữ','reserve','warning')
 return issues
}

export function reserveCard(g,t){
 const {span}=feedReserve(g,t),pots=kitchenReserve(g)
 const goal=reserveDays*DAY
 const bar=(label,value,ratio)=>'<div><span>'+label+'</span><b>'+value+'</b><i aria-hidden="true"><i style="width:'+Math.floor(100*ratio)+'%"></i></i></div>'
 return '<section class="foodReserve"><strong>Tự chủ lương thực</strong><span>Mục tiêu '+reserveDays+' ngày</span>'+
   bar('Bếp có thể nấu',pots+'/'+targetPots+' bữa',pots/targetPots)+
   bar('Thức ăn cho đàn',span?remaining(span):'Tâm đang bù',span/goal)+
   '<small>Đội còn '+provisions(g,t).spare+' suất ăn đã nấu sẵn.</small></section>'
}

// Automatic machines free their slots when done. Mai's family pots use
// their own schedule. Do not steal a pickup already in progress in a save.
export function storeBatches(g,t){
 let changed=false
 for(const [i,q] of g.queues.entries()){
   const a=g.life.activity
   if(a?.key==='collect'&&a.machine===i)continue
   while(q[0]&&!q[0].chef&&q[0].end<=t){
     const {id}=q[0]
     if(!collect(g,t,i))break
     log(g.life,'Đã cất '+items[id][0].toLowerCase()+' sau khi chế biến.',t)
     changed=true
   }
 }
 return changed
}
