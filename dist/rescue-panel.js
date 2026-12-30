import {bases} from './outpost-sites.js'
import {supplies,tripTime} from './errands.js'
import {destination,distress,rescuers,rescueStage} from './rescue.js'

const timer=ms=>tripTime(Math.max(0,Math.ceil(ms/1000)))
const recovery=({water,food,ammo})=>water?water+' lít nước':food?food+' phần ăn':ammo+' viên đạn'
export function requestCard(g,q,t,btn){
 if(!q)return ''
 const guest=q.guest,busy=g.rescue.job
 const title=guest?'Cử lính tới '+destination(q):destination(q)+' cầu cứu'
 const reason=guest?'Giao 3 phần ăn tại trại và hộ tống người bị nạn.':
   bases[q.target].captain+' báo “Thưa lão đại, '+q.reason[0].toLowerCase()+q.reason.slice(1)+'. Xin một người chi viện!”'
 const choices=rescuers(g,q)
 return '<section class="proposal rescue"><strong>'+title+'</strong><small>Còn '+timer(q.until-t)+' để quyết định</small>'+
   '<p>'+reason+'</p>'+
   (guest?'':'<small>Trạm sẽ thu hồi '+recovery(q.gain)+'</small>')+
   '<div class="bounty">Khi lính về · '+supplies(q.reward)+'</div>'+
   (g.power.cut?'<small>Bộ đàm mất điện. Chờ sạc để cử lính.</small>':busy?
    '<small>Chờ lính M'+(busy.source+1)+' về · '+timer(busy.end-t)+'</small>':
    '<small>Trừ kho trạm cử đi · '+choices[0].food+' phần ăn, 1 lít nước, 6 viên đạn. Hai người ở lại gác.</small>'+
    '<p>Chọn trạm để cử 1 lính · Thời gian cả chuyến</p><div class="responders">'+
    choices.map(({source,blocked,duration})=>btn('<strong>'+(blocked?'':'Cử ')+'M'+(source+1)+' · '+bases[source].captain+'</strong><small>'+
     (blocked||timer(duration))+'</small>',(guest?'rescueGuest':'rescue')+'-'+source+'-'+q.id,'',!!blocked)).join('')+'</div>')+
   (guest?'':btn('Để trạm tự xử lý','refuseSOS-'+q.id,'wide alt'))+'</section>'
}
export function rescueBoard(g,t,btn,i=null){
 const {job:j,last}=g.rescue,q=distress(g,t)
 const involved=j&&(i==null||j.source===i||!j.guest&&j.target===i)
 let card=''
 if(involved){
   const step=t<j.arrival?0:t<j.back?1:2
   card='<section class="proposal rescue"><strong>M'+(j.source+1)+' cứu viện '+destination(j)+'</strong>'+
     '<div class="journey">'+['Lên đường','Cứu viện','Trở về'].map((s,k)=>'<span class="'+(k===step?'current':k<step?'done':'')+'">'+s+'</span>').join('')+'</div>'+
     '<progress aria-label="Chuyến cứu viện" max="'+(j.end-j.start)+'" value="'+Math.max(0,t-j.start)+'"></progress>'+
     '<p>'+rescueStage(j,t)+'</p><small>Về sau '+timer(j.end-t)+' · M'+(j.source+1)+' còn 2 người giữ trạm</small>'+
     '<div class="bounty">Khi lính về · '+supplies(j.reward)+'</div></section>'
 }else if(!q&&i==null){
   card=last?'<section class="proposal rescue"><strong>Lính M'+(last.source+1)+' đã về từ '+destination(last)+'</strong>'+
     '<div class="bounty">Đã nhập tủ · '+supplies(last.reward)+'</div></section>':
     '<div class="note">Chưa có lời cầu cứu. Khi trạm trưởng báo nguy, lão đại có thể cử lính trạm khác tới hỗ trợ và nhận vật phẩm.</div>'
 }
 return card+((i==null||i===q?.target)?requestCard(g,q,t,btn):'')
}
