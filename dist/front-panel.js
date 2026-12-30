import {deals,negotiation} from './diplomacy.js'
import {chapters} from './chronicles.js'
import {battleTitle} from './conflict.js'
const wait=ms=>Math.max(0,Math.ceil(ms/1000))+' giây'
function chapterCard(w,t,btn){
 const q=w.thread??w.chronicles?.[0]
 if(!q)return ''
 const story=chapters[q.index],site=q.cast[2].name
 const status=q.text?'Kết cục':q.outcome?'Lần theo dấu vết':'Tin từ chòi gác'
 const action=q.text?'':btn('Chỉ huy','operation-'+q.site)
 return '<article class="frontCard"><div><b>'+story.title+'</b><small>'+status+' · '+site+'</small></div>'+action+
   '<p>'+(q.text??(q.spotted?story.clue:story.hook))+'</p>'+
   (q.text?'<small>'+q.change+'</small>':'<small>'+wait(q.until-t)+' · '+(q.spotted?'Đã ghi hình. Chọn Hộ tống tại ':'Trinh sát bằng drone hoặc chọn Hộ tống tại ')+
    site+' để mở lối.</small>')+'</article>'
}
function battlePanel(w,t,btn){
 const b=w.battle
 return (b?'<article class="frontCard band"><div><b>'+battleTitle(b)+'</b><small>'+b.size+' người · '+(t<b.clash?'Áp sát sau '+wait(b.clash-t):'Giao tranh · '+wait(b.end-t))+'</small></div>'+btn('Xem','frontLook-'+b.target)+'</article>':'')+
  chapterCard(w,t,btn)
}
import {districts,faction,reserveFood,availablePeople} from './frontier.js'
export function frontPanel(g,t,{btn,note}){
 const w=g.frontier
 const j=g.rescue?.job
 return (j?.operation?btn('M'+(j.source+1)+' · '+j.work+' · Theo dõi','operation-'+j.target,'wide'):'')+battlePanel(w,t,btn)+negotiation(g,t,btn)+note('Bốn băng nhóm · Sáu cộng đồng · Bảy trạm của Minh')+
  [true,false].map(hostile=>'<h2>'+(hostile?'Băng nhóm':'Cộng đồng')+'</h2>'+
  districts.filter(d=>d.hostile===hostile).map(d=>{
   const i=d.i,s=w.groups[i],stock=reserveFood(g,i)
   const status=s.people?(s.owner!=null?'Bị '+districts[s.owner].name+' chiếm · '+wait(s.until-t):s.captive?'Có người bị bắt':s.leader+' · '+s.people+' người'):'Nhóm mới đến sau '+wait(s.arrival-t)
   return '<article class="frontCard '+(hostile?'band':'')+'"><div><b>'+faction(g,i)+'</b><small>'+status+'</small></div>'+
    '<div class="frontButtons">'+btn('Xem','frontLook-'+i,'alt')+btn('Chỉ huy','operation-'+i,'',!s.people)+'</div>'+'<p>'+d.trade+'<br>'+d.gear+'</p>'+
    '<small>'+availablePeople(s,t)+' khỏe · '+stock.food+' phần ăn · '+s.water+' nước · '+s.meds+' thuốc'+(hostile?' · '+s.ammo+' đạn':'')+'</small><small>Tinh thần '+s.spirit+' · Tin Minh '+s.trust+' · Sợ '+s.fear+(s.secured>t?' · Minh kiểm soát '+wait(s.secured-t):s.protectedUntil>t?' · Có bảo vệ '+wait(s.protectedUntil-t):'')+'</small>'+(s.pact?'<small>🛡 '+deals[s.pact.mode]+' · '+wait(s.pact.until-t)+' · Đã nhận '+s.pact.paid+' lần</small>':'')+'</article>'
  }).join('')).join('')+'<h2>Diễn biến</h2>'+w.history.map(e=>'<p>'+e.text+'</p>').join('')
}
