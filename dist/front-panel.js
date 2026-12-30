import {districts,faction,reserveFood,availablePeople} from './frontier.js'
export function frontPanel(g,t,{btn,note}){
 const w=g.frontier
 return note('Bốn băng nhóm · Sáu cộng đồng · Bảy trạm của Minh')+
  [true,false].map(hostile=>'<h2>'+(hostile?'Băng nhóm':'Cộng đồng')+'</h2>'+
  districts.filter(d=>d.hostile===hostile).map(d=>{
   const i=d.i,s=w.groups[i],stock=reserveFood(g,i)
   return '<article class="frontCard '+(hostile?'band':'')+'"><div><b>'+faction(g,i)+'</b><small>'+s.leader+' · '+s.people+' người</small></div>'+
    btn('Quan sát','frontLook-'+i,'alt')+'<p>'+d.trade+'<br>'+d.gear+'</p>'+
    '<small>'+availablePeople(s,t)+' khỏe · '+stock.food+' phần ăn · '+s.water+' nước · '+s.meds+' thuốc'+(hostile?' · '+s.ammo+' đạn':'')+'</small></article>'
  }).join('')).join('')
}
