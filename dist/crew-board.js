// The board follows the same handovers as the tower and patrol cameras,
// including a partner standing in for tea or a meal. Reading it is free.
import {onWatch,partner,sentries,handlers,posts,duty,crewNames,roleOf} from './watch.js'
import {chefId} from './chef.js'
import {reportFrom,stewardPost,householdRadio,callName,assignment} from './intercom.js'
import {bodyguardPost} from './household.js'
import {minuteOf,clockText} from './climate.js'

export function crewBoard(g,t){
 const person=(i,task)=>{
   const {state}=reportFrom(g,i,t,false)
   const portrait='<i aria-hidden="true" class="crewFace" style="background-position:'+ (i===chefId?0:i===7?50:100)+'% 0"></i>'
   return '<button class="houseJob" data-a="person-'+i+'">'+portrait+'<strong>'+callName(i)+' · '+(i===chefId?assignment(i):roleOf(i))+'</strong><span>'+task+'</span><small>'+state+'</small></button>'
 }
 const portrait=i=>{
   const tile=i<6?i:i-2
   return '<i aria-hidden="true" class="watchFace" style="background-position:'+tile%4*100/3+'% '+Math.floor(tile/4)*50+'%"></i>'
 }
 const pair=slot=>{
   const i=onWatch(g.guard,slot,t),j=partner(i)
   const next=clockText(minuteOf(duty(g.guard,i,t).next))
   const post=handlers.includes(slot)?roleOf(slot)+' · 3 con chó':posts[slot]
   return '<section class="postPair"><h3>'+post+'</h3>'+
     '<button data-a="person-'+i+'">'+portrait(i)+'<strong>'+crewNames[i]+'</strong><span>Đang trực</span></button>'+
     '<button data-a="person-'+j+'">'+portrait(j)+'<strong>'+crewNames[j]+'</strong><span>Thay lúc '+next+'</span></button></section>'
 }
 return '<div class="crewBoard">'+
   '<div class="houseJob"><strong>Minh · Lão đại</strong><span>Chỉ huy và giao việc cho '+householdRadio.length+' thành viên.</span></div>'+
   person(chefId,'Nấu cho cả nhà, dọn bàn và mời Minh ăn. Có phòng riêng ở Nhà chung.')+
   person(bodyguardPost,'Tuần tra trong sân, đi lấy vật tư theo lệnh Minh.')+
   person(stewardPost,'Chăm vườn, đàn vật nuôi và cấp nguyên liệu cho Mai. Chỉ làm thịt khi Minh xác nhận.')+
   '<h2>Lính gác chòi</h2><p>Quan sát vách núi, phát hiện và chặn kẻ đột nhập.</p>'+
   sentries.map(pair).join('')+
   '<h2>Người dẫn chó</h2><p>Dẫn đàn đi tuần và thả chó chặn kẻ vượt hàng chông.</p>'+
   handlers.map(pair).join('')+'</div>'
}
