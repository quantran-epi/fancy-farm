import {distress,destination} from './rescue.js'
import {waiting} from './outsiders.js'
// The command desk reads the current shift, not the original roster.
// Opening it never starts a job, pays for supplies or calls a camp.
import {coverage} from './watch.js'
import {reportFrom,callName,assignment,stewardPost} from './intercom.js'
import {bodyguardPost} from './household.js'
import {chefId} from './chef.js'
import {provisions} from './mess.js'
import {meter} from './power.js'
import {percent} from './electric-panel.js'
import {attention} from './care.js'
import {sectors} from './defense.js'
import {kitchenReserve,targetPots} from './kitchen.js'
import {reserveDays,feedReserve} from './provisions.js'
import {items,collect} from './farm.js'
import {log,dayOf} from './life.js'
import {clockText,minuteOf,remaining,DAY} from './climate.js'

export function alerts(g,t){
 const {raid,armory}=g.guard
 const issues=[]
 if(raid)issues.push(['Khăn Đỏ · '+sectors[raid.sector].name,'Theo dõi','cliff'])
 const sos=distress(g,t)
 if(sos&&!g.power.cut)issues.push([destination(sos)+' cầu cứu · '+sos.reason,sos.contact?'Xem vị trí':'Cử lính',sos.contact?'siege-'+sos.id:'stations'])
 const j=g.rescue.job
 if(j?.road)issues.push(['M'+(j.source+1)+' · '+j.work,'Theo đội','followRelief-'+j.start])
 const v=waiting(g,t)
 if(v)issues.push([v.message,'Xem khách','visitor'])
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
   '<small>Đội còn '+provisions(g,t).spare+' phần ăn. Ước tính từ kho cho 3 bữa mỗi ngày, chưa tính vụ sắp thu.</small></section>'
}

export function territory(g,t){
 const {posts,patrols}=coverage(g.guard,t),m=meter(g),{armory,raid}=g.guard
 const {spare,missing}=provisions(g,t),k=g.estate.kitchen
 const {ready,hungry}=attention(g,t)
 const planted=g.plots.filter(Boolean),ripe=planted.filter(p=>p.grown>=p.duration)
 const animals=g.flocks.reduce((n,f)=>n+f.adults+f.young.length,0)
 const metric=(a,label,value,hint)=>'<button data-a="'+a+'"><span>'+label+'</span><strong>'+value+'</strong><small>'+hint+'</small></button>'
 return '<div class="estateHead'+(raid?' alert':'')+'"><span>Ngày '+dayOf(g.life)+' · '+clockText(minuteOf(t))+'</span><strong>'+
 (raid?'Báo động · '+sectors[raid.sector].name:'Bờ trong an toàn trước zombie')+'</strong></div>'+reserveCard(g,t)+
 '<div class="estateGrid">'+
 metric('guard','Chòi gác',posts.length+'/4',armory.watch+' viên tại chòi')+
 metric('rim','Tuần tra',patrols.length+'/2 đội',patrols.length*3+' chó đang tuần')+
 metric('power','Pin dự trữ',percent(m.wh)+'%',g.power.cut?'Đã ngắt điện':'Đang dùng '+m.draw+' W')+
 metric('crew','Bữa ăn',spare+' phần',missing?'Thiếu '+missing+' phần trong 1 giờ tới':'Đủ cho giờ tới')+
 metric('loc-0','Vườn rau',planted.length+'/'+g.plots.length+' ô',ripe.length+' ô đã chín')+
 metric('animals','Vật nuôi',animals+' con',ready+' đàn cho sản phẩm · '+hungry+' đàn đói')+
 '</div><div class="estateLinks">'+
 metric('chef','Bếp của Mai',k.plate?'Đã dọn món':k.pot?items[k.pot.id][0]:'Bữa tới lúc '+clockText(minuteOf(k.due)),k.autoServe===false?'Minh chọn giờ ăn':'Mai lo bữa ăn')+
 metric('roles','Nhà chung','Phân công','Xem lịch đổi ca')+'</div>'
}

export function briefing(g,t,btn,reader=null){
 const b=g.guard,{posts,patrols}=coverage(b,t)
 const requests=alerts(g,t)
 const lead=requests.map(([text,action,code])=>'<div class="decision"><strong>'+text+'</strong>'+btn(action,code)+'</div>').join('')
 const card=(i,action)=>{
   if(i==null)return ''
   const {voice,extra}=reportFrom(g,i,t,i===stewardPost)
   return '<article class="dispatch"><strong>'+callName(i)+' · '+assignment(i)+'</strong><p>“'+voice+'”</p>'+
     (extra?'<small>'+extra+'</small>':'')+'<div class="choices">'+action+(reader?btn(reader.id===i?'Dừng đọc':'Nghe','readReport-'+i,'alt'):'')+'</div></article>'
 }
 return (lead||'<div class="note">Không có việc khẩn · '+clockText(minuteOf(t))+'</div>')+
   card(stewardPost,btn('Chi tiết trang trại','steward','alt'))+
   card(chefId,btn('Thực đơn','chef','alt'))+
   card(bodyguardPost,btn(b.errand?'Xem nhiệm vụ':'Giao việc','errands','alt'))+
   card(posts[0],btn('Xem chòi','post-'+posts[0],'alt')+
     (b.armory.watch>30&&b.armory.watch<180&&b.armory.rounds?btn('Cấp đạn','supplyWatch') :''))+
   card(patrols[0],btn('Theo dõi đội tuần','post-'+patrols[0],'alt'))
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
