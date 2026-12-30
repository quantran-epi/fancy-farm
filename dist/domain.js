import {distress,destination} from './rescue.js'
import {waiting} from './outsiders.js'
// The command desk reads the current shift, not the original roster.
// Opening it never starts a job, pays for supplies or calls a camp.
import {coverage} from './watch.js'
import {reportText,callName,assignment,stewardPost} from './intercom.js'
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

export function territory(g,t){
 const {posts,patrols}=coverage(g.guard,t),m=meter(g),{armory,raid}=g.guard
 const {spare,missing}=provisions(g,t),k=g.estate.kitchen
 const {ready,hungry}=attention(g,t)
 const planted=g.plots.filter(Boolean),ripe=planted.filter(p=>p.grown>=p.duration)
 const animals=g.flocks.reduce((n,f)=>n+f.adults+f.young.length,0)
 const metric=(a,label,value,hint)=>'<button data-a="'+a+'"><span>'+label+'</span><strong>'+value+'</strong><small>'+hint+'</small></button>'
 return '<div class="estateHead'+(raid?' alert':'')+'"><span>Ngày '+dayOf(g.life)+' · '+clockText(minuteOf(t))+'</span><strong>'+
 (raid?'Báo động · '+sectors[raid.sector].name:'Bờ sông an toàn')+'</strong></div>'+reserveCard(g,t)+
 '<div class="estateGrid">'+
 metric('guard','Chòi gác',posts.length+'/4',armory.watch+' viên tại chòi')+
 metric('rim','Tuần tra',patrols.length+'/2 đội',patrols.length*3+' con chó đi tuần')+
 metric('power','Pin dự trữ',percent(m.wh)+'%',g.power.cut?'Đã ngắt điện':'Đang dùng '+m.draw+' W')+
 metric('crew','Bữa ăn',spare+' suất',missing?'Thiếu '+missing+' suất trong giờ tới':'Đủ cho giờ tới')+
 metric('loc-0','Vườn rau',planted.length+'/'+g.plots.length+' ô',ripe.length+' ô đã chín')+
 metric('animals','Vật nuôi',animals+' con',ready+' đàn cho sản phẩm · '+hungry+' đàn đói')+
 '</div><div class="estateLinks">'+
 metric('chef','Bếp của Mai',k.plate?'Đã dọn món':k.pot?items[k.pot.id][0]:'Bữa tới lúc '+clockText(minuteOf(k.due)),k.autoServe===false?'Minh chọn giờ ăn':'Mai lo bữa ăn')+
 metric('roles','Nhà chung','Phân công','Xem lịch đổi ca')+'</div>'
}

export function briefing(g,t,btn,reader=null,selected=0){
 const b=g.guard,{posts,patrols}=coverage(b,t)
 const requests=alerts(g,t)
 const topics=[
   [stewardPost,'Tâm','Trang trại','steward'],
   [chefId,'Mai','Thực đơn','chef'],
   [bodyguardPost,'Kiên',b.errand?'Xem nhiệm vụ':'Giao việc','errands'],
   [posts[0],'Chòi gác','Xem chòi','post-'+posts[0]],
   [patrols[0],'Đội tuần','Theo đội','post-'+patrols[0]]
 ]
 const index=topics[selected]?.[0]!=null?selected:0
 const [i,,label,code]=topics[index]
 const tabs=topics.map(([id,name],k)=>id==null?'':'<button data-a="reportTab-'+k+'" aria-pressed="'+(index===k)+'">'+name+'</button>').join('')
 const lead=requests.map(([text,action,key])=>'<div class="decision"><strong>'+text+'</strong>'+btn(action,key)+'</div>').join('')
 const refill=index===3&&b.armory.watch>30&&b.armory.watch<180&&b.armory.rounds?btn('Cấp đạn','supplyWatch','alt'):''
 return lead+'<div class="briefTabs">'+tabs+'</div><article class="dispatch"><strong>'+callName(i)+' · '+assignment(i)+'</strong>'+
   '<p>'+reportText(g,i,t)+'</p><div class="choices">'+btn(label,code)+refill+
   (reader?btn(reader.id===i?'Dừng đọc':'Nghe','readReport-'+i,'alt'):'')+'</div></article>'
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
