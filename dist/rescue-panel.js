import {reliefStatus} from './relief-scene.js'
import {stationSize,deployed} from './outposts.js'
import {bases} from './outpost-sites.js'
import {supplies,tripTime} from './errands.js'
import {destination,distress,rescuers,rescueStage,missionLoad,headcount,pickupStatus} from './rescue.js'

const timer=ms=>tripTime(Math.max(0,Math.ceil(ms/1000)))
const recovery=({water,food,ammo})=>water?water+' lít nước':food?food+' phần ăn':ammo+' viên đạn'
const roles=['Tổ trưởng','Quân y','Tiếp vận','Yểm trợ']
function team(i,size){
 return bases[i].squad.slice(0,size).map((name,k)=>roles[k]+' '+name).join(' · ')
}
export function dutyRoster(g,i,t){
 const b=bases[i],j=g.rescue.job,away=deployed(j,i,t)
 const wound=g.outposts[i].wounded,rest=wound?.until>t
 const ready=b.squad.slice(away).filter(n=>!rest||n!==wound.name),trips=g.outposts[i].trips||0
 return '<div class="stationCrew"><strong>'+headcount(g,i,t)+' người tại trạm</strong>'+
   '<small class="stationTruck">Bán tải M'+(i+1)+' · 4 chỗ · '+pickupStatus(g,i,t)+(trips?' · '+trips+' chuyến':'')+'</small>'+
   '<small>Chỉ huy '+b.captain+' · Gác cổng '+b.watch[0]+'<br>Tuần tra '+b.watch[1]+' · Tăng gia '+b.watch[2]+'</small>'+
   (rest?'<small>'+wound.name+' · Quân y chăm sóc · '+timer(wound.until-t)+'</small>':'')+
   (ready.length?'<small>Ứng trực · '+ready.join(', ')+'</small>':'')+
   (away?'<small>Đi cứu viện · '+b.squad.slice(0,away).join(', ')+'</small>':'')+'</div>'
}
export function requestCard(g,q,t,btn,atScene=false){
 if(!q)return ''
 const guest=q.guest,busy=g.rescue.job
 const {size,food,water,ammo}=missionLoad(q)
 const title=guest?'Cử tổ cứu viện tới '+destination(q):destination(q)+' cầu cứu'
 const reason=guest?'Giao 3 phần ăn tại trại và hộ tống người bị nạn.':
   bases[q.target].captain+' báo “Thưa lão đại! '+q.reason+'. Xin chi viện!”'
 const choices=rescuers(g,q)
 return '<section class="proposal rescue"><strong>'+title+'</strong><small>Còn '+timer(q.until-t)+' để quyết định</small>'+
   '<p>'+reason+'</p>'+
   (q.contact&&!atScene?btn('Xem vị trí','siege-'+q.id,'wide alt'):guest||q.contact?'':'<small>Trạm sẽ nhận '+recovery(q.gain)+'</small>')+
   '<div class="bounty">Khi lính về · '+supplies(q.reward)+'</div>'+
   (g.power.cut?'<small>Bộ đàm mất điện. Chờ sạc để cử lính.</small>':busy?
    '<small>Chờ lính M'+(busy.source+1)+' về · '+timer(busy.end-t)+'</small>':
    '<p>Cử '+size+' người · '+(stationSize-size)+' người ở lại</p>'+
    '<small>'+roles.slice(0,size).join(' · ')+'</small>'+
    '<small>Kho trạm cử đi · −'+food+' phần ăn, −'+water+' lít nước, −'+ammo+' viên đạn</small>'+
    '<p>Chọn trạm · Thời gian cả chuyến bằng xe bán tải</p><div class="responders">'+
    choices.map(({source,blocked,duration})=>btn('<strong>'+(blocked?'':'Cử ')+'M'+(source+1)+' · '+bases[source].captain+'</strong><small>'+
     (blocked||timer(duration))+'</small>',(guest?'rescueGuest':'rescue')+'-'+source+'-'+q.id,'',!!blocked)).join('')+'</div>')+
   (guest?'':btn('Để trạm tự xử lý','refuseSOS-'+q.id,'wide alt'))+'</section>'
}
export function rescueBoard(g,t,btn,i=null,observe=true){
 const {job:j,last}=g.rescue,q=distress(g,t)
 const involved=j&&(i==null||j.source===i||!j.guest&&j.target===i)
 let card=''
 if(involved){
   const step=t<j.arrival?0:t<j.back?1:2,size=j.size??1
   card='<section class="proposal rescue"><strong>M'+(j.source+1)+' cứu viện '+destination(j)+'</strong>'+
     '<small>'+(j.truck===j.source?'Bán tải M'+(j.source+1)+' · ':'')+size+' người đi · '+(g.outposts[j.source].crew-size)+' người ở lại M'+(j.source+1)+'</small>'+
     '<small>'+team(j.source,size)+'</small>'+
     '<div class="journey">'+['Lên đường','Cứu viện','Trở về'].map((s,k)=>'<span class="'+(k===step?'current':k<step?'done':'')+'">'+s+'</span>').join('')+'</div>'+
     '<progress aria-label="Chuyến cứu viện" max="'+(j.end-j.start)+'" value="'+Math.max(0,t-j.start)+'"></progress>'+
     '<p>'+(j.road?reliefStatus(j,t):rescueStage(j,t))+'</p><small>Về sau '+timer(j.end-t)+'</small>'+
     '<div class="bounty">'+(supplies(j.reward)?'Khi lính về · '+supplies(j.reward):j.aborted?'Đã rút quân':j.work)+'</div>'+
     (observe&&!g.life.activity?(j.road?btn('Theo đội cứu viện','followRelief-'+j.start,'wide'):step!==2?btn('Xem '+destination(j),(j.operation?'frontLook-':j.guest?'camp-':'lookBase-')+j.target,'wide alt'):
       j.truck===j.source?btn('Xem xe về M'+(j.source+1),'lookBase-'+j.source,'wide alt'):''):'')+'</section>'
 }else if(!q&&i==null){
   card=last?'<section class="proposal rescue"><strong>Tổ M'+(last.source+1)+' đã về từ '+destination(last)+'</strong>'+
     '<div class="bounty">'+(supplies(last.reward)?'Đã nhập tủ · '+supplies(last.reward):'Đủ quân số')+'</div></section>':
     '<div class="note">Chưa có lời cầu cứu. Khi trạm trưởng báo nguy, lão đại có thể cử lính trạm khác tới hỗ trợ và nhận vật phẩm.</div>'
 }
 return card+((i==null||i===q?.target)?requestCard(g,q,t,btn):'')
}
