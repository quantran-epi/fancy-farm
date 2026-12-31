import {teamName,teamAt,totalCrew} from './teams.js'
import {clockText,minuteOf,dateText} from './climate.js'
import {timeLeft} from './decision-time.js'
import {stationChoices} from './sheets.js'
import {reliefStatus} from './relief-scene.js'
import {deployed} from './outposts.js'
import {bases} from './outpost-sites.js'
import {supplies,tripTime} from './errands.js'
import {destination,rescuers,rescueStage,missionLoad,headcount,pickupStatus} from './rescue.js'

const timer=ms=>tripTime(Math.max(0,Math.ceil(ms/1000)))
// Read the same engagement as the guns. The pack remains on screen for
// a few seconds after it turns away, even if the post had no ammunition.
export function fenceReport(s,t){
 const q=s.sweep,h=s.lastSweep
 if(!q&&!h)return ''
 const side=(q?q.contact.side:h.side)<0?'rào tây':'rào đông'
 const count=q?q.contact.pack.length:h.count,spent=q?q.spent:h.spent
 const at=q?q.released:h.at
 if(q&&t<at)return 'Đang giữ '+side+' trước '+count+' zombie'+(spent?'.':' bằng cổng thép.')
 const when=clockText(minuteOf(at))+(dateText(at)===dateText(t)?'':' ngày '+dateText(at))
 return when+' · '+count+' zombie đã rút khỏi '+side+'. '+(spent?'Đã dùng '+spent+' viên.':'Cổng giữ vững, không nổ súng.')
}
export function dutyRoster(g,i,t){
 const b=bases[i],j=g.rescue.job,away=deployed(j,i,t)
 const {wounded:wound,trips,defended,intercepts}=g.outposts[i],rest=wound?.until>t
 const ready=b.squad.slice(away).filter(n=>!rest||n!==wound.name)
 return '<div class="stationCrew"><strong>'+headcount(g,i,t)+' người tại trạm</strong>'+
   '<small class="stationTruck">Bán tải M'+(i+1)+' · 4 chỗ · '+pickupStatus(g,i,t)+(trips?' · '+trips+' chuyến':'')+'</small>'+
   (defended?'<small>Đã chặn '+defended+' lượt đột nhập ở cổng</small>':'')+
   (intercepts?'<small>Drone đã đánh chặn '+intercepts+' lượt trên sông</small>':'')+
   '<small>Chỉ huy '+b.captain+' · Gác cổng '+b.watch[0]+'<br>Tuần tra '+b.watch[1]+' · Tăng gia '+b.watch[2]+'</small>'+
   (rest?'<small>'+wound.name+' · Quân y chăm sóc · '+timer(wound.until-t)+'</small>':'')+
   (ready.length?'<small>Ứng trực · '+ready.join(', ')+'</small>':'')+
   (away?'<small>'+(j.operation?j.work:'Đi cứu viện')+' · '+b.squad.slice(0,away).join(', ')+'</small>':'')+'</div>'
}
export function requestCard(g,q,t,btn,fold,picked){
 if(!q?.guest)return ''
 const busy=g.rescue.job
 const {size,food,water,ammo}=missionLoad(q)
 const wait=g.power.cut?'Bộ đàm mất điện.':busy?'Đợi đội '+teamName(busy)+' về trong '+timer(busy.end-t)+'.':''
 const price=picked?'Hai trạm cử '+(2*size)+' người, mang '+(food*2-3)+' suất ăn, '+(water*2)+' lít nước và '+(ammo*2)+' viên đạn.':'Cử '+size+' người, mang theo '+food+' suất ăn, '+water+' lít nước và '+ammo+' viên đạn.'
 const send=({source,blocked,duration},k,other)=>btn((blocked?'':'Cử ')+'M'+(source+1)+(other!=null?' + M'+(other+1):'')+(blocked||k?' · ':'<br>')+(blocked||'Đi và về '+timer(duration)),
   'rescueGuest-'+source+'-'+q.id+(other!=null?'-'+other:''),k===0?'wide':'alt',!!blocked)
 return '<section class="proposal rescue"><strong>'+destination(q)+' · Còn '+timeLeft(q.until-t)+'</strong>'+
   '<p>Giao 3 suất ăn và hộ tống người gặp nạn. '+(wait||price+' Khi về, đội mang theo '+supplies(q.reward).replaceAll(' · ', ', ')+'.')+'</p>'+
   (wait?'':stationChoices(rescuers(g,q),send,fold,'help'+q.id,picked))+'</section>'
}
export function rescueBoard(g,t,btn,i=null,observe=true){
 const {job:j,last}=g.rescue
 const involved=j&&(i==null||teamAt(j,i)||!j.guest&&j.target===i)
 let card=''
 if(involved){
   const step=t<j.arrival?0:t<j.back?1:2,size=totalCrew(j)
   const status=step===2?'Đang trên đường về':j.road?reliefStatus(j,t):rescueStage(j,t)
   const reward=supplies(j.reward)
   card='<section class="proposal rescue"><strong>'+(j.operation?j.work:'Cứu viện')+' · '+teamName(j)+' → '+destination(j)+'</strong>'+
     '<p>'+status+'. Đội '+size+' người sẽ về trạm sau '+timer(j.end-t)+'.'+(reward?' Nhận '+reward+' khi đội về.':'')+'</p>'+
     '<progress aria-label="'+(j.operation?j.work:'Chuyến cứu viện')+'" max="'+(j.end-j.start)+'" value="'+Math.max(0,t-j.start)+'"></progress>'+
     (observe&&!g.life.activity?(j.road?btn(j.operation?'Theo xe':'Theo đội cứu viện','followRelief-'+j.start,'wide'):step!==2?btn('Xem '+destination(j),(j.operation?'frontLook-':j.guest?'camp-':'lookBase-')+j.target,'wide alt'):
       j.truck===j.source?btn('Xem xe về M'+(j.source+1),'lookBase-'+j.source,'wide alt'):''):'')+'</section>'
 }else if(i==null){
   card=last?'<section class="proposal rescue"><strong>'+teamName(last)+' đã về từ '+destination(last)+'</strong>'+
     '<div class="bounty">'+(last.outcome||(supplies(last.reward)?'Đã nhận '+supplies(last.reward):'Đủ quân số'))+'</div></section>':
     ''
 }
 return card
}
