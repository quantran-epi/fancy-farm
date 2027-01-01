import {chefId,chefName,chefStatus} from './chef.js'
import {rallyState} from './rally.js'
import {offDuty} from './crew.js'
import {items} from './farm.js'
import {farmOutlook,feedReserve} from './provisions.js'
import {missionState,supplies,tripTime} from './errands.js'
// The portable set shares Minh's radio power lease. Its channels belong
// only to the household. No tuning or walking to a camp radio is required.
import {coverage,member,crewNames,posts,duty,isHandler,sentries,slotOf,partner} from './watch.js'
import {bodyguardPost,escortPose,guardActions,salute,accompanying} from './household.js'
import {sectors,threat} from './defense.js'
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
 watch:['Đang trực','tôi đang canh đường lên đồi'],
 scan:['Quan sát bằng ống nhòm','tôi đang dùng ống nhòm quan sát đường lên đồi'],
 time:['Xem giờ đổi ca','tôi đang kiểm tra giờ đổi ca'],
 listen:['Nghe bộ đàm','tôi đang nghe kênh trực của đội tuần'],
 shade:['Che nắng quan sát','tôi đang che nắng để nhìn xuống chân núi'],
 ear:['Lắng nghe dưới vách','tôi đang lắng nghe động tĩnh dưới vách'],
 notes:['Ghi sổ trực','tôi đang ghi sổ bàn giao ca'],
 signal:['Ra hiệu cho đội tuần','tôi đang ra hiệu cho đội tuần bên dưới'],
 belt:['Kiểm tra trang bị','tôi đang kiểm tra đai và túi đồ']
}
const patrolCalls={
 walk:['Đang tuần tra','đang dẫn ba con chó đi tuần'],
 turn:['Đang đổi hướng','đang dẫn đàn chó vòng lại'],
 survey:['Dừng quan sát','đang quan sát mép vách'],
 scent:['Cho chó đánh hơi','đang cho chó đầu đàn lần mùi trên lối đi'],
 sit:['Ra hiệu ngồi','vừa ra hiệu cho cả đàn ngồi chờ'],
 fan:['Dàn đội hình','đang cho chó tỏa ra canh hai bên'],
 whistle:['Huýt sáo gọi chó','vừa huýt sáo gọi đàn chó lại'],
 gather:['Thu dây dắt','đang kéo dây cho đàn chó đi sát lại'],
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
 const b=g.guard,meeting=rallyState(b,i,t)
 if(meeting)return {state:meeting,voice:salute('tôi '+meeting.toLowerCase()+'.'),extra:''}
 if(i===chefId){
   const state=chefStatus(g,t)
   return {state,voice:salute('tôi '+state.toLowerCase()+'.'),extra:''}
 }
 if(!roster.includes(i))return null
 const s=duty(b,i,t),m=member(b,i)
 const reply=(state,detail,extra='')=>{
   if(s.queued){
     extra='Bếp đã để riêng '+items[m.meal][0].toLowerCase()+' cho tôi. '+extra
   }else if(s.hungry&&s.active&&!(i===bodyguardPost&&b.errand)){
     state+=' · Đang chờ cơm'
     detail+=' Tôi đang đợi bếp mang cơm tới.'
     if(isHandler(i))extra='Tôi vẫn đi tuần nhưng chưa thể thả chó. '+extra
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
     const stock=span?'Thức ăn cho đàn còn đủ dùng trong '+remaining(span)+'.':'Đàn vật nuôi đang thiếu thức ăn.'
     const plan=outlook.risk.length?'Trong tuần tới, '+outlook.risk.length+' đàn có thể thiếu thức ăn.':''
     const recent=e?.transfer&&t-e.transfer.at<DAY?e.transfer.text:''
     const meals=pots==null?'':pots?'Bếp đủ nguyên liệu cho '+pots+' bữa. ':'Bếp đang gom nguyên liệu. '
     extra=recent||(!pots&&meals?meals.trim():!span?stock:plan||stock)
   }
   if(pause)return reply(pause.label,pause.detail,extra)
   if(!j||j.cancelled)return reply(state,'tôi '+state.toLowerCase()+'.',extra)
   const [task,where]=j.title.split(' · ')
   const unit=['reap','water'].includes(j.key)?' luống':' việc'
   const place=where&&!/^\d/.test(where)?' ('+where+')':''
   const progress=j.done>0&&j.total>1?' Đã xong '+j.done+' trên '+j.total+unit+'.':''
   return reply(state,'tôi đang '+task.toLowerCase()+place+'.'+progress,extra)
 }
 if(pause)return reply(pause.label,pause.detail,pause.key==='eat'?items[pause.meal][0]:'Nhà chung')
 const raid=b.raid,warning=raid?'Báo động tại '+sectors[raid.sector].name+'.':''
 if(i===bodyguardPost){
   if(b.errand){
     const j=b.errand,p=missionState(j,t)
     const goods=p.returning?'Tôi mang về '+supplies(j.reward)+'.':p.work?
       j.cargo?'Tôi đang kiểm hàng với họ.':'Tôi đang lục tìm trong các thùng đồ.':j.cargo?'Tôi đang giữ hàng của lão đại.':''
     return reply(p.state,p.detail[0].toLowerCase()+p.detail.slice(1)+(goods?' '+goods:''),'Tôi sẽ về sau '+tripTime(p.eta)+'.')
   }
   if(accompanying(b)&&!raid)return reply('Đi cùng Minh','tôi đang đi cùng lão đại.','')
   if(b.lastTrip&&t-b.lastTrip.at<30000)return reply('Đã về sân','tôi đã về từ '+b.lastTrip.place+'.','Đã cất '+supplies(b.lastTrip.reward))
   const [state,line]=guardActions[escortPose(b,t).action]
   return reply(state,line,warning||'Sân nhà yên tĩnh.')
 }
 if(!s.active)return reply('Chưa nhận ca','tôi đang chờ nhận ca.',warning)
 if(isHandler(i)){
   const p=patrolPose(b,t,slotOf(i))
   const zone=slotOf(i)===3?'phía tây':'phía đông'
   const [state,line]=patrolCalls[p.action]
   return reply(state,'tôi '+line+' ở '+zone+'.',
     warning)
 }
 const post=sentries.indexOf(slotOf(i))
 const {action}=towerPose(b,post,t,s)
 const gear=b.armory.watch>30?'':b.armory.watch?'Đội gác chỉ còn '+b.armory.watch+' viên đạn.':'Đội gác đã hết đạn.'
 if(action==='alert'||action==='track'){
   const loaded=action==='alert',target=threat(b,post,t)
   const where=t<target.ashore?'kẻ vượt sông về phía ':t<target.climb?'kẻ vừa lên bờ ở ':'kẻ leo lên '
   return reply(loaded?'Bám mục tiêu':'Hết đạn · Bám mục tiêu',
     (loaded?'tôi đang ngắm ':'tôi hết đạn, đang dùng ống nhòm bám theo ')+where+sectors[raid.sector].name+'.',gear)
 }
 const [label,line]=towerCalls[action]
 return reply((b.armory.watch?'':'Hết đạn · ')+label,line+' ở '+assignment(i)+'.'+(warning?' '+warning:''),gear)
}

export function reportText(g,i,t,spoken=false){
 const q=g.guard.rally
 if(i===q?.id&&t>=q.inbound.end&&t<q.leave){
   let text
   if(i===chefId){
     const meals=g.estate?.kitchen?kitchenReserve(g):0
     text=meals?'bếp còn đủ nguyên liệu nấu '+meals+' bữa.':'bếp đang thiếu nguyên liệu.'
   }else if(i===stewardPost){
     const span=feedReserve(g,t).span
     text=span?'thức ăn cho đàn còn đủ dùng trong '+remaining(span)+'.':'đàn vật nuôi đang thiếu thức ăn.'
   }else{
     const {posts,patrols}=coverage(g.guard,t)
     text=g.guard.raid?'có kẻ đột nhập từ '+sectors[g.guard.raid.sector].name+'.':
       posts.length+' chòi có người gác, '+patrols.length+' đội chó đang tuần tra.'
   }
   return spoken?salute(text):text[0].toUpperCase()+text.slice(1)
 }
 const {voice,extra,state}=reportFrom(g,i,t)
 if(i===chefId)return state.startsWith('Đang ngủ')?'Mai đang ngủ ở nhà chung.':spoken?voice:state+'.'
 if(state.includes('Nghỉ ca · Ngủ'))return callName(i)+' đang ngủ. Đổi ca sau '+remaining(duty(g.guard,i,t).next-t)+'.'
 if(state.includes('Nghỉ ca · Tắm'))return callName(i)+' đang tắm sau ca trực.'
 const plain=voice.replace(/^Thưa lão đại, /,'')
 const line=spoken?voice:plain[0].toUpperCase()+plain.slice(1)
 if(!extra||extra==='Nhà chung'||state==='Đang ăn'||extra.endsWith('yên tĩnh.')||line.includes(extra))return line
 return line+' '+extra.trim()
}
