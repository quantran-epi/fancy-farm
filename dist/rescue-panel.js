import {timeLeft} from './decision-time.js'
import {stationChoices} from './sheets.js'
import {reliefStatus} from './relief-scene.js'
import {deployed} from './outposts.js'
import {bases} from './outpost-sites.js'
import {supplies,tripTime} from './errands.js'
import {destination,distress,rescuers,rescueStage,missionLoad,headcount,pickupStatus} from './rescue.js'

const timer=ms=>tripTime(Math.max(0,Math.ceil(ms/1000)))
const recovery=({water,food,ammo})=>water?water+' lít nước':food?food+' suất ăn':ammo+' viên đạn'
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
export function requestCard(g,q,t,btn,atScene=false,fold){
 if(!q)return ''
 const guest=q.guest,busy=g.rescue.job
 const {size,food,water,ammo}=missionLoad(q)
 const why=guest?'Giao 3 suất ăn và hộ tống người gặp nạn.':q.contact?
   q.contact.pack.length+' zombie đang áp sát hàng rào phía '+(q.contact.side>0?'đông.':'tây.'):
   q.reason+'. Cần gửi '+recovery(q.gain)+'.'
 const wait=g.power.cut?'Bộ đàm mất điện.':busy?'Đợi đội M'+(busy.source+1)+' về trong '+timer(busy.end-t)+'.':''
 const price='Cử '+size+' người, mang theo '+food+' suất ăn, '+water+' lít nước và '+ammo+' viên đạn.'
 const send=({source,blocked,duration},k)=>btn((blocked?'':'Cử ')+'M'+(source+1)+' · '+(blocked||'Đi và về '+timer(duration)),
   (guest?'rescueGuest':'rescue')+'-'+source+'-'+q.id,k===0?'wide':'alt',!!blocked)
 return '<section class="proposal rescue">'+(guest?'':'<strong>'+destination(q)+' cầu cứu · Còn '+timeLeft(q.until-t)+'</strong>')+
   '<p>'+why+' '+(wait||price+' Khi về, đội mang theo '+supplies(q.reward).replaceAll(' · ', ', ')+'.')+'</p>'+
   (wait?'':stationChoices(rescuers(g,q),send,fold,'help'+q.id))+
   (q.contact&&!atScene?btn('Xem vị trí','siege-'+q.id,'wide alt'):'')+
   (guest?'':btn('Để trạm tự xử lý','refuseSOS-'+q.id,'wide alt'))+'</section>'
}
export function rescueBoard(g,t,btn,i=null,observe=true,fold){
 const {job:j,last}=g.rescue,q=distress(g,t)
 const involved=j&&(i==null||j.source===i||!j.guest&&j.target===i)
 let card=''
 if(involved){
   const step=t<j.arrival?0:t<j.back?1:2,size=j.size??1
   const status=step===2?'Đang trên đường về':j.road?reliefStatus(j,t):rescueStage(j,t)
   const reward=supplies(j.reward)
   card='<section class="proposal rescue"><strong>'+(j.operation?j.work:'Cứu viện')+' · M'+(j.source+1)+' → '+destination(j)+'</strong>'+
     '<p>'+status+'. Đội '+size+' người sẽ về trạm sau '+timer(j.end-t)+'.'+(reward?' Nhận '+reward+' khi đội về.':'')+'</p>'+
     '<progress aria-label="Chuyến cứu viện" max="'+(j.end-j.start)+'" value="'+Math.max(0,t-j.start)+'"></progress>'+
     (observe&&!g.life.activity?(j.road?btn('Theo đội cứu viện','followRelief-'+j.start,'wide'):step!==2?btn('Xem '+destination(j),(j.operation?'frontLook-':j.guest?'camp-':'lookBase-')+j.target,'wide alt'):
       j.truck===j.source?btn('Xem xe về M'+(j.source+1),'lookBase-'+j.source,'wide alt'):''):'')+'</section>'
 }else if(!q&&i==null){
   card=last?'<section class="proposal rescue"><strong>Tổ M'+(last.source+1)+' đã về từ '+destination(last)+'</strong>'+
     '<div class="bounty">'+(supplies(last.reward)?'Đã nhận '+supplies(last.reward):'Đủ quân số')+'</div></section>':
     ''
 }
 return card+((i==null||i===q?.target)?requestCard(g,q,t,btn,false,fold):'')
}
