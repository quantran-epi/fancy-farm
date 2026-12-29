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
import {herds} from './herds.js'
import {kitchenReserve,targetPots} from './kitchen.js'
import {nextFeed,freeStock,reserveDays,feedReserve,farmOutlook} from './provisions.js'
import {items,collect,animalState} from './farm.js'
import {log,dayOf} from './life.js'
import {clockText,minuteOf,remaining,DAY} from './climate.js'

// One explicit release per short ration. Protect Mai's next three meals
// and avoid double-counting food that Tâm can already allocate.
export function feedRequest(g,t){
 const waiting=herds.map((_,i)=>i).filter(i=>animalState(g,i,t).status==='hungry')
 if(!waiting.length)return null
 const stock=freeStock(g),stores=g.estate.kitchen.stores
 const allocated=nextFeed(g,t)
 for(const {i,food} of allocated)stock[food]-=herds[i].qty
 const missing=waiting.filter(i=>!allocated.some(r=>r.i===i))
 if(!missing.length)return null
 const count=missing.length
 if(g.estate.enabled)for(const i of missing){
   for(const id of herds[i].foods){
     const n=herds[i].qty-stock[id]
     if(n>0&&stores[id]>=3+n)return {count,id,n,code:'allowFeed-'+id+'-'+n}
   }
 }
 return {count}
}
// Request one missing ration before the deadline. Leave enough for
// Mai's menu and invalidate the approval if the store has changed.
export function earlyRequest(g,t){
 if(!g.estate.enabled)return
 const {i,span,stock}=feedReserve(g,t)
 if(i<0||!span||!farmOutlook(g,t).risk.some(r=>r.i===i))return
 const h=herds[i],stores=g.estate.kitchen.stores
 for(const id of h.foods){
   const n=h.qty-stock[id]
   if(n>0&&stores[id]>=n+(id===52?targetPots:3))
     return {id,n,span,herd:h.name,code:['allowFeed',id,n,i,stores[id],g.inv[id]].join('-')}
 }
 return {herd:h.name,span}
}
export function allowFeed(g,t,code){
 const req=feedRequest(g,t)??earlyRequest(g,t)
 if(!req?.code||req.code!==code)return false
 const {id,n}=req
 g.estate.kitchen.stores[id]-=n
 g.inv[id]+=n
 g.estate.next=Math.min(g.estate.next,t)
 log(g.life,'Bếp chuyển '+n+' '+items[id][0].toLowerCase()+' cho Tâm lo bữa ăn của đàn.',t)
 return true
}

export function alerts(g,t){
 const {raid,armory}=g.guard
 const issues=[]
 if(raid)issues.push(['Khăn Đỏ · '+sectors[raid.sector].name,'Theo dõi','cliff'])
 if(armory.watch<=30)issues.push(['Đội gác còn '+armory.watch+' viên',armory.rounds?'Cấp đạn':'Xem kho',armory.rounds?'supplyWatch':'armory'])
 if(g.power.cut)issues.push(['Điện đang ngắt','Xem điện','power'])
 if(!g.estate.enabled)issues.push(['Tâm đang tạm dừng chăm trại','Giao Tâm lo','staffAuto'])
 const feed=feedRequest(g,t)
 if(feed){
   const text=feed.count+' đàn thiếu thức ăn'
   if(feed.code)issues.push([text+' · Xin dùng '+feed.n+' '+items[feed.id][0].toLowerCase()+' từ bếp','Duyệt',feed.code])
   else issues.push([text+(g.estate.enabled?' · Tâm chờ vụ thu tiếp theo':''),'Xem đàn','animals'])
 }else{
   const req=earlyRequest(g,t)
   if(req){
     const text='Tâm · '+req.herd+' có thể thiếu thức ăn sau '+remaining(req.span)
     if(req.code)issues.push([text+'. Xin chuyển '+req.n+' '+items[req.id][0].toLowerCase()+' từ bếp.','Duyệt',req.code])
     else issues.push([text+'. Tôi sẽ ưu tiên trồng bù.','Xem kế hoạch','steward'])
   }
 }
 const {missing}=provisions(g,t)
 if(missing)issues.push(['Thiếu '+missing+' phần ăn trong giờ tới','Xem bữa','crew'])
 return issues
}

export function reserveCard(g,t){
 const {span}=feedReserve(g,t),pots=kitchenReserve(g)
 const goal=reserveDays*DAY
 const bar=(label,value,ratio)=>'<div><span>'+label+'</span><b>'+value+'</b><i aria-hidden="true"><i style="width:'+Math.floor(100*ratio)+'%"></i></i></div>'
 return '<section class="foodReserve"><strong>Tự chủ lương thực</strong><span>Mục tiêu '+reserveDays+' ngày</span>'+
   bar('Bếp có thể nấu',pots+'/'+targetPots+' bữa',pots/targetPots)+
   bar('Thức ăn cho đàn',span?remaining(span):'Thiếu ngay',span/goal)+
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
 const b=g.guard,{posts,patrols}=coverage(b,t),k=g.estate.kitchen
 const requests=alerts(g,t)
 const lead=requests.map(([text,action,code])=>'<div class="decision"><strong>'+text+'</strong>'+btn(action,code)+'</div>').join('')
 const card=(i,action)=>{
   if(i==null)return ''
   const {voice,extra}=reportFrom(g,i,t,i===stewardPost)
   return '<article class="dispatch"><strong>'+callName(i)+' · '+assignment(i)+'</strong><p>“'+voice+'”</p>'+
     (extra?'<small>'+extra+'</small>':'')+'<div class="choices">'+action+(reader?btn(reader.id===i?'Dừng đọc':'Nghe','readReport-'+i,'alt'):'')+'</div></article>'
 }
 return (lead||'<div class="note">Không có việc khẩn · '+clockText(minuteOf(t))+'</div>')+
   card(stewardPost,btn('Quản gia','steward','alt')+btn('Xem đàn','animals','alt'))+
   card(chefId,btn('Thực đơn','chef','alt')+btn(k.autoServe===false?'Giao Mai lo':'Tự chọn giờ ăn','autoServe','alt'))+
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
