import {chefId,chefName,chefStatus} from './chef.js'
import {offDuty} from './crew.js'
import {items} from './farm.js'
import {farmOutlook,feedReserve} from './provisions.js'
import {missionState,supplies,tripTime} from './errands.js'
// The portable set shares Minh's radio power lease. Its channels belong
// only to the household. No tuning or walking to a camp radio is required.
import {member,crewNames,posts,duty,isHandler,sentries,slotOf,partner} from './watch.js'
import {bodyguardPost,escortPose,guardActions,salute} from './household.js'
import {sectors,threat} from './defense.js'
import {securityLoad} from './power.js'
import {patrolPose,towerPose} from './watch-scene.js'
import {remaining,DAY} from './climate.js'
import {kitchenReserve} from './kitchen.js'

export const stewardPost=bodyguardPost+1
export const roster=[bodyguardPost,stewardPost,...[3,5,...sentries].flatMap(i=>[i,partner(i)])]
// The lodge roster still has fourteen sleepers. Mai has a separate room in the lodge.
export const householdRadio=[chefId,...roster]
export const callName=i=>i===chefId?chefName:crewNames[i]
export const assignment=i=>i===chefId?'Đầu bếp':posts[slotOf(i)]??(i===bodyguardPost?'Vệ sĩ':'Quản gia')
const towerCalls={
 watch:['Đang trực','tôi đang canh vách núi'],
 scan:['Soi ống nhòm','tôi đang dùng ống nhòm rà các lối leo'],
 time:['Xem giờ đổi ca','tôi đang kiểm tra giờ đổi ca'],
 listen:['Nghe bộ đàm','tôi đang nghe kênh trực của đội tuần'],
 shade:['Che nắng quan sát','tôi đang che nắng để nhìn xuống chân núi'],
 ear:['Lắng nghe dưới vách','tôi đang lắng nghe động tĩnh dưới vách'],
 notes:['Ghi sổ trực','tôi đang ghi sổ bàn giao ca'],
 signal:['Ra hiệu cho đội tuần','tôi đang ra hiệu cho đội tuần bên dưới'],
 belt:['Kiểm tra trang bị','tôi đang kiểm tra đai và túi đồ']
}
const patrolCalls={
 walk:['Đang tuần tra','đang tuần cùng ba chó'],
 turn:['Đang đổi hướng','đang dẫn đàn chó vòng lại'],
 survey:['Dừng quan sát','đang quan sát mép vách'],
 scent:['Cho chó đánh hơi','đang cho chó đầu đàn lần mùi trên lối đi'],
 sit:['Ra hiệu ngồi','vừa ra hiệu cho ba chó ngồi chờ'],
 fan:['Dàn đội hình','đang cho chó tỏa ra canh hai bên'],
 whistle:['Huýt sáo gọi chó','đang huýt sáo để cả đàn nhìn về phía tôi'],
 gather:['Thu dây dắt','đang thu ngắn dây để giữ đội hình'],
 alert:['Cảnh giới','đang giữ đàn chó sẵn sàng'],
 release:['Chó đang chặn địch','đã thả chó chặn kẻ đột nhập'],
 return:['Gọi chó trở về','đang gọi chó trở về đội hình']
}
export function staffProgress(g,t){
 const pause=offDuty(g,stewardPost,t)
 if(pause)return pause.label
 const j=g.steward
 if(!j)return 'Chờ việc ở Nhà chung'
 if(j.cancelled)return g.estate?.priority?'Đang về nhận lệnh của lão đại':'Đang về Nhà chung'
 const left=Math.max(0,j.end-t)
 return j.title+' · '+(j.done+j.skipped)+'/'+j.total+' · '+(left<60000?Math.ceil(left/1000)+' giây':remaining(left))
}
export function reportFrom(g,i,t,details=true){
 const b=g.guard
 if(i===chefId){
   const state=chefStatus(g,t)
   return {state,voice:salute('tôi '+state.toLowerCase()+'.'),extra:'Bếp nhà Minh · Phòng riêng ở Nhà chung'}
 }
 if(!roster.includes(i))return null
 const s=duty(b,i,t),m=member(b,i)
 const reply=(state,detail,extra='')=>{
   if(s.queued){
     const when=remaining(m.mealAt-t)
     extra='Đã để '+items[m.meal][0].toLowerCase()+' · Ăn sau '+when+'. '+extra
   }else if(s.hungry&&s.active&&!(i===bodyguardPost&&b.errand)){
     state+=' · Chờ phần ăn'
     detail+=' Tôi đang chờ suất ăn từ bếp.'
     if(isHandler(i))extra='Vẫn tuần tra, chưa thể thả chó. '+extra
   }
   return {state,voice:salute(detail),extra}
 }
 const pause=offDuty(g,i,t)
 if(i===stewardPost){
   const j=g.steward,state=staffProgress(g,t)
   const outlook=details?farmOutlook(g,t):null
   let extra=''
   if(outlook){
     const span=feedReserve(g,t).span,e=g.estate
     const pots=e?.kitchen?kitchenReserve(g):null
     const stock=span?'Kho đủ nuôi đàn '+remaining(span)+'. ':'Tôi đang lo thức ăn cho đàn. '
     const plan=outlook.risk.length?'Tôi sẽ lo bù thức ăn cho '+outlook.risk.length+' đàn.':outlook.title+'.'
     const recent=e?.transfer&&t-e.transfer.at<DAY?' '+e.transfer.text:''
     const meals=pots==null?'':pots?'Bếp đủ nguyên liệu cho '+pots+' bữa. ':'Bếp đang gom nguyên liệu. '
     extra=meals+stock+'Dự báo 7 ngày · '+plan+recent
   }
   if(pause)return reply(pause.label,pause.detail,extra)
   return reply(state,j&&!j.cancelled?'tôi đang '+j.title.toLowerCase()+'. Đã xong '+j.done+' trên '+j.total+' việc.':'tôi '+state.toLowerCase()+'.',extra)
 }
 if(pause)return reply(pause.label,pause.detail,pause.key==='eat'?items[pause.meal][0]:'Nhà chung')
 const raid=b.raid,warning=raid?'Báo động tại '+sectors[raid.sector].name+'.':''
 if(i===bodyguardPost){
   if(b.errand){
     const j=b.errand,p=missionState(j,t)
     const goods=p.returning?'Tôi mang về '+supplies(j.reward)+'.':p.work?
       j.cargo?'Tôi đang kiểm hàng với họ.':'Tôi đang lục tìm trong các thùng đồ.':j.cargo?'Tôi đang giữ hàng của lão đại.':''
     return reply(p.state,p.detail[0].toLowerCase()+p.detail.slice(1)+(goods?' '+goods:''),j.title+' · Về sau '+tripTime(p.eta))
   }
   if(b.lastTrip&&t-b.lastTrip.at<30000)return reply('Đã về sân','tôi đã về từ '+b.lastTrip.place+'.','Đã cất '+supplies(b.lastTrip.reward))
   const [state,line]=guardActions[escortPose(b,t).action]
   return reply(state,line,warning||'Sân nhà yên tĩnh.')
 }
 if(!s.active)return reply('Chưa nhận ca','tôi đang chờ nhận ca.',warning)
 if(isHandler(i)){
   const p=patrolPose(b,t,slotOf(i))
   const zone=slotOf(i)===3?'phía tây':'phía đông'
   const [state,line]=patrolCalls[p.action]
   return reply(state,'tôi ở '+zone+', '+line+'.',
     (warning?warning+' ':'')+'Súng lục · Đèn pin '+(p.lit?'bật':'tắt'))
 }
 const post=sentries.indexOf(slotOf(i)),on=securityLoad(g.power,t).lamps[post]
 const {action}=towerPose(b,post,t,s)
 const gear='Đèn rọi '+(on?'bật':'tắt')+' · Đội gác còn '+b.armory.watch+' viên đạn'
 if(action==='alert'||action==='track'){
   const loaded=action==='alert',target=threat(b,post,t)
   const where=t<target.ashore?'kẻ vượt sông về phía ':t<target.climb?'kẻ vừa lên bờ ở ':'kẻ leo lên '
   return reply(loaded?'Bám mục tiêu':'Hết đạn · Bám mục tiêu',
     (loaded?'tôi đang ngắm ':'tôi hết đạn, đang dùng ống nhòm bám theo ')+where+sectors[raid.sector].name+'.',gear)
 }
 const [label,line]=towerCalls[action]
 return reply((b.armory.watch?'':'Hết đạn · ')+label,line+' ở '+assignment(i)+'.'+(warning?' '+warning:''),gear)
}
