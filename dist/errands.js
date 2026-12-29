// Field parties are separated from their home camps. Only their own
// offers need a rendezvous. The camps' regular lift orders stay independent.
import {sea} from './coast.js'
import {localDay} from './climate.js'
import {duty} from './watch.js'
import {log} from './life.js'
import {toGate} from './household.js'
import {camps,privateRoutes,privateDocks,trailPoint,davit} from './valley.js'

const meetings=[
 ['Bếp ven đèo','Tổ bếp đang đưa trẻ nhỏ qua đèo, không thể ra tời.',{1:2},{medicine:1,cloth:3}],
 ['Trạm kiểm lâm','Đội tìm người phải giữ lối vào rừng, không thể đến tời.',{0:2},{cloth:2,metal:4,wood:3}],
 ['Khúc cua Dốc Đỏ','Xe cứu hộ gãy trục. Tổ sửa xe không thể kéo hàng đến tời.',{1:2},{metal:3,cloth:2,broken:1,ammo:8}],
 ['Lều y tế ven hồ','Tổ cứu thương đang giữ cáng, không thể rời bệnh nhân đến tời.',{8:2},{medicine:3,cloth:2}],
 ['Cột sóng phía nam','Đội điện báo đang giữ dây ăng-ten, không thể đến tời.',{16:1},{ammo:16,metal:3,broken:1}]
]
const searches={
 medicine:{i:3,title:'Tìm thuốc men',place:'Tủ cứu thương cũ',work:'Kiểm tra túi thuốc',reward:{medicine:2,cloth:1}},
 salvage:{i:2,title:'Tìm vật liệu',place:'Bãi xe bỏ lại',work:'Tháo phụ tùng',reward:{metal:3,cloth:2,broken:1}}
}
export const tripTime=n=>n<60?n+' giây':Math.floor(n/60)+' phút '+n%60+' giây'
const labels={metal:'sắt vụn',cloth:'vải',broken:'súng hỏng',kit:'bộ dụng cụ',medicine:'túi thuốc',ammo:'viên đạn',wood:'củi'}
export const supplies=stock=>Object.entries(stock).filter(([,n])=>n>0).map(([k,n])=>n+' '+labels[k]).join(' · ')
export function fieldOffer(g,i,t){
 const day=localDay(t),index=(day-g.life.firstDay+2)%meetings.length
 if(!Number.isInteger(i)||!meetings[i]||(i!==index&&i!==(index+1)%meetings.length))return null
 const [place,reason,cargo,reward]=meetings[i]
 return {key:'meet'+i,i,day,place,reason,cargo,reward,title:'Gặp '+camps[i].name,work:'Kiểm hàng với '+camps[i].name,
   done:g.guard.trades?.[i]===day}
}
export function orders(g,t){
 return [...Object.entries(searches).map(([key,s])=>({...s,key,day:localDay(t)})),
   ...meetings.map((_,i)=>fieldOffer(g,i,t)).filter(Boolean)]
}
const anchor={x:davit.x,z:davit.z}
const climb=7200,wait=12000
function itinerary(i,cargo){
 const length=privateRoutes[i].at(-1).length
 const distance=length-privateDocks[i].length*(cargo?.63:.74)
 return {length,distance}
}
function plan(b,offer,t){
 const approach=toGate(b,t),gate=approach.at(-1)
 approach.push({...anchor,d:gate.d+Math.hypot(anchor.x-gate.x,anchor.z-gate.z)})
 const gateAt=t+Math.ceil(approach.at(-1).d*720),footAt=gateAt+climb
 const {length,distance}=itinerary(offer.i,offer.cargo)
 const arrival=footAt+Math.ceil(distance*750),back=arrival+wait
 return {...offer,approach,length,distance,byBoat:true,start:t,gateAt,footAt,arrival,back,end:back+arrival-t}
}
export function previewOrder(g,key,t){
 const offer=orders(g,t).find(o=>o.key===key)
 return offer&&plan(g.guard,offer,t)
}
// Rebuild the quote at confirmation. Never accept costs or rewards from
// the modal, and never debit a stale or duplicate request.
export function sendKien(g,key,day,t){
 const b=g.guard
 const shift=duty(b,6,t)
 if(b.errand||shift.resting||shift.eating||shift.visiting)return false
 const j=previewOrder(g,key,t)
 if(!j||j.done||day!==j.day)return false
 if(j.cargo){
   if(Object.entries(j.cargo).some(([k,n])=>!(g.inv[k]>=n)))return false
   for(const [k,n] of Object.entries(j.cargo))g.inv[k]-=n
   b.trades??={}
   b.trades[j.i]=day
 }
 b.errand=j
 log(g.life,'📻 Kiên nhận lệnh xuống núi · '+j.title+' · '+j.place,t)
 return true
}
export function settleErrand(g,t){
 const b=g.guard,j=b.errand
 if(!j)return false
 if(t<j.end){
   // Keep the promised ETA, trade debit and reward for an old mission.
   if(!j.byBoat){
     Object.assign(j,itinerary(j.i,j.cargo),{byBoat:true})
     Object.assign(j.approach.at(-1),anchor)
   }
   return false
 }
 b.materials??={}
 for(const [k,n] of Object.entries(j.reward)){
   const dest=k==='ammo'?b:k==='wood'?g.life:b.materials
   dest[k]=(dest[k]??0)+n
 }
 b.awayMs=(b.awayMs||0)+j.end-j.start
 b.lastTrip={title:j.title,place:j.place,at:j.end,reward:j.reward}
 b.errand=null
 log(g.life,'🎒 Kiên trở về từ '+j.place+' · '+supplies(j.reward),j.end)
 return true
}
export function useSupplies(g,key,t){
 const s=g.guard.materials
 if(!s)return false
 let text
 if(key==='medicine'&&s.medicine>0&&g.life.rest<100){
   s.medicine--;g.life.rest=Math.min(100,g.life.rest+25);text='Minh dùng một túi thuốc hồi sức.'
 }else if(key==='kit'&&s.metal>=2&&s.cloth>=1){
   s.metal-=2;s.cloth--;s.kit=(s.kit||0)+1;text='Đội hậu cần đã chế tạo một bộ dụng cụ.'
 }else if(key==='repair'&&s.kit>0&&s.broken>0){
   s.kit--;s.broken--;g.guard.guns++;text='Đội hậu cần đã khôi phục một khẩu súng.'
 }else return false
 log(g.life,text,t)
 return text
}
const clamp=k=>Math.max(0,Math.min(1,k))
export function missionState(j,t){
 const returning=t>=j.back,work=t>=j.arrival&&!returning
 const at=Math.max(j.start,returning?j.start+j.end-t:t)
 const progress=clamp((at-j.footAt)/(j.arrival-j.footAt))
 const sailing=j.length-progress*j.distance>privateDocks[j.i].length
 const stage=work?'work':at<j.gateAt?'yard':at<j.footAt?'rope':sailing?'boat':'trail'
 const state=work?j.work:stage==='yard'?returning?'Về tới sân':'Ra chỗ treo thuyền':
   stage==='rope'?returning?'Kéo thuyền lên vách':'Hạ thuyền xuống vách':
   stage==='boat'?returning?'Chèo thuyền mang hàng về':'Chèo thuyền qua sông':
   returning?'Đang mang hàng về':'Đang đi tới '+j.place
 const detail=stage==='trail'||stage==='boat'?'Còn '+Math.ceil(j.distance*(returning?progress:1-progress))+' m tới '+(returning?'tời thuyền':j.place)+'.':
   work?'Tôi đã tới '+j.place+'.':stage==='rope'?'Tôi đang giữ dây ròng rọc.':returning?'Tôi sắp về tới sân.':'Tôi đang tới '+j.place+'.'
 return {state,stage,at,returning,work,progress,detail,eta:Math.max(0,Math.ceil((j.end-t)/1000))}
}
// Reverse exactly the same paths and use terrain heights on both legs.
// Audio reports and avatar positions agree even after offline catch-up.
export function fieldPose(j,t){
 const {at,returning,stage,progress,work}=missionState(j,t)
 const turn=returning?Math.PI:0,step=work?0:Math.sin((at-j.start)*.008)
 if(stage==='yard'){
   const d=(at-j.start)/(j.gateAt-j.start)*j.approach.at(-1).d
   const n=j.approach.findIndex(p=>p.d>d),a=j.approach[n-1],b=j.approach[n]
   const f=(d-a.d)/(b.d-a.d)
   const boarding=n===j.approach.length-1?.69*Math.sin(Math.PI*f):0
   return {x:a.x+f*(b.x-a.x),z:a.z+f*(b.z-a.z),y:boarding,a:Math.atan2(b.x-a.x,b.z-a.z)+turn,step,stage,returning}
 }
 if(stage==='rope'){
   const f=clamp((at-j.gateAt)/(j.footAt-j.gateAt))
   const extend=clamp(f/.32),descent=clamp((f-.32)/.68)
   return {x:anchor.x,z:anchor.z+(davit.waterZ-anchor.z)*extend,y:sea*descent,
     a:0,step:0,stage,returning,boat:true}
 }
 const distance=j.length-progress*j.distance
 const pos=trailPoint(j.i,distance,!returning,true)
 const a=pos.yaw+(work&&!j.cargo ? .65*Math.sin((t-j.arrival)/800) : 0)
 return {...pos,a,step,stage,returning,distance}
}
export function traderPose(j,t){
 if(!j.cargo||t<j.arrival-8500||t>j.back+8500)return
 const offset=Math.max(0,j.arrival-t,t-j.back)
 const p=trailPoint(j.i,j.length-j.distance-1.55-offset*.0015,t>j.back,true)
 return {...p,step:Math.sin(offset*.009),coat:camps[j.i].coat}
}
