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

export function alerts(g,t){
 const {raid,armory}=g.guard
 const issues=[]
 if(raid)issues.push(['Khăn Đỏ · '+sectors[raid.sector].name,'Theo dõi','cliff'])
 const sos=distress(g,t)
 if(sos&&!g.power.cut)issues.push([destination(sos)+' cầu cứu · '+sos.reason,sos.contact?'Xem vị trí':'Cử lính',sos.contact?'siege-'+sos.id:'stations'])
 const j=g.rescue.job
 if(j?.road)issues.push(['M'+(j.source+1)+' · '+j.work,'Theo đội','followRelief-'+j.start])
 const v=waiting(g,t)
 if(v)issues.push([v.guard+' báo có thuyền cầu cứu dưới chân đồi.','Xem yêu cầu','visitor'])
 if(armory.watch<=30)issues.push(['Đội gác còn '+armory.watch+' viên',armory.rounds?'Cấp đạn':'Xem kho',armory.rounds?'supplyWatch':'armory'])
 if(g.power.cut)issues.push(['Điện đang ngắt','Xem điện','power'])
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
