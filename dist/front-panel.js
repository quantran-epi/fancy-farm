import {convoyStatus} from './convoys.js'
import {dateText,minuteOf,clockText} from './climate.js'
import {compact} from './band-politics.js'
import {allyOf} from './council.js'
import {rosterCard} from './roster.js'
import {reputation,bond} from './valley-memory.js'
import {watchAt} from './valley-life.js'
import {latestNews,homeNews} from './valley-reports.js'
import {deals,negotiation} from './diplomacy.js'
import {chapterCard} from './chronicle-panel.js'
import {battleTitle} from './conflict.js'
const wait=ms=>Math.max(0,Math.ceil(ms/1000))+' giây'
function battlePanel(g,t,btn){
 const w=g.frontier
 const b=w.battle
 return (b?'<article class="frontCard band"><div><b>'+battleTitle(b)+'</b><small>'+b.size+' người · '+(t<b.clash?'Áp sát sau '+wait(b.clash-t):'Giao tranh · '+wait(b.end-t))+'</small></div>'+btn('Xem','frontLook-'+b.target)+(b.reason?'<p>'+b.reason+'</p>':'')+'</article>':'')+
  chapterCard(g,t,btn)
}
import {districts,faction,reserveFood,availablePeople} from './frontier.js'
function heritage(w,i,sheets){
 const pages=w.places?.[i],q=w.groups[i].works
 const progress=q?'<small class="workName">'+(q.done?q.label:'Sửa trại · '+q.progress+'/3 ca'+(q.worker?' · '+q.worker:''))+'</small>':''
 if(!pages?.length||!sheets)return progress
 return progress+'<div class="residents">'+sheets.fold('history'+i,'Lịch sử địa bàn · '+pages.length,()=>pages.map(e=>
   '<section class="villager"><small>'+dateText(e.at)+' '+clockText(minuteOf(e.at))+' · Đợt '+(e.cycle+1)+'</small>'+e.text+'</section>').join(''))+'</div>'
}
export function frontPanel(g,t,{btn,note,sheets}){
 const w=g.frontier
 const j=g.rescue?.job
 const home=homeNews(g,t,btn)
 const travelers=(w.convoys??[]).map(c=>'<article class="frontCard"><div><b>Sơ tán · '+districts[c.from].name+' → '+districts[c.to].name+
   '</b><small>'+convoyStatus(c,t)+'</small></div>'+btn('Theo đoàn','convoy-'+c.id,'alt')+'</article>').join('')
 const report=battlePanel(g,t,btn),visit=negotiation(g,t,btn)
 const briefing=w.thread||w.battle?report+visit+home:visit+home+report
 return (j?.operation?btn('M'+(j.source+1)+' · '+j.work+' · Theo dõi','operation-'+j.target,'wide'):'')+travelers+briefing+(latestNews(w)||note('Bốn băng nhóm · Sáu cộng đồng · Bảy trạm của Minh'))+
  [false,true].map(hostile=>'<h2>'+(hostile?'Băng nhóm':'Cộng đồng')+'</h2>'+
  districts.filter(d=>d.hostile===hostile).map(d=>{
   const i=d.i,s=w.groups[i],stock=reserveFood(g,i)
   const support=watchAt(w,i,t)
   const memory=reputation(w,i,t)
   const contact=districts.map(({i:j})=>({j,value:bond(w,i,j,t)?.value||0}))
     .sort((a,b)=>Math.abs(b.value)-Math.abs(a.value))[0]
   const ally=allyOf(w,i,t)
   const deal=hostile&&compact(w,i,t)
   const ties=[deal?'Giao ước với '+districts[deal.other].name+' · '+Math.ceil((deal.until-t)/60000)+' phút':'',ally!=null?'Liên minh với '+districts[ally].name:'',memory?(memory.value>0?'Còn nhớ ơn':memory.value<0?'Còn dè chừng':'Vẫn nhớ')+' · '+memory.title:'',
     contact.value&&contact.j!==ally?(contact.value>0?'Thân với ':'Hiềm khích với ')+districts[contact.j].name:'',
     support?districts[support.cast[0][0]].name+' cùng canh đường · '+wait(support.until-t):'',
     s.cautiousUntil>t?'Ngừng gác ngoài trại · '+wait(s.cautiousUntil-t):''].filter(Boolean)
   const status=s.people?(s.owner!=null?'Bị '+districts[s.owner].name+' chiếm · '+wait(s.until-t):s.captive?'Có người bị bắt':s.leader+' · '+s.people+' người'):'Nhóm mới đến sau '+wait(s.arrival-t)
   return '<article class="frontCard '+(hostile?'band':'')+'"><div><b>'+faction(g,i)+'</b><small>'+status+'</small></div>'+
    '<div class="frontButtons">'+btn('Xem','frontLook-'+i,'alt')+btn('Chỉ huy','operation-'+i,'',!s.people)+'</div>'+'<p>'+d.trade+'<br>'+d.gear+'</p>'+
    (s.people&&s.project?'<small class="workName">'+s.project.worker+' · '+s.project.title+'</small>':'')+
    '<small>'+availablePeople(s,t)+' khỏe · '+stock.food+' phần ăn · '+s.water+' nước · '+s.meds+' thuốc'+(hostile?' · '+s.ammo+' đạn':'')+'</small><small>Tinh thần '+s.spirit+' · Tin Minh '+s.trust+' · Sợ '+s.fear+(s.secured>t?' · Minh kiểm soát '+wait(s.secured-t):s.protectedUntil>t?' · Có bảo vệ '+wait(s.protectedUntil-t):'')+'</small>'+(s.people&&ties.length?'<small>'+ties.join('<br>')+'</small>':'')+(s.pact?'<small>🛡 '+deals[s.pact.mode]+' · '+wait(s.pact.until-t)+' · Đã nhận '+s.pact.paid+' lần</small>':'')+rosterCard(w,i,sheets,t)+heritage(w,i,sheets)+'</article>'
  }).join('')).join('')+'<h2>Diễn biến</h2>'+w.history.map(e=>'<p>'+e.text+'</p>').join('')
}
