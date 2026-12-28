// Mai keeps her own room and schedule, outside the rotating bunks.
import {minuteOf} from './climate.js'
import {items,machines} from './farm.js'
import {worker,smooth} from './rig.js'
export const chefId=14
export const chefName='Mai'
// The private room meets the east side of the lodge, by the reading nook.
// Both the full lodge and close-up use the same floor and moving partition.
export const suite={x:7.91,z:0,doorX:5.29,doorZ:1.53}
const bedX=suite.x-1.67
export function inSuite(x,z){
 return x>=suite.doorX-.13&&x<=suite.x+2.74&&Math.abs(z-suite.z)<=2.39
}
export function chefShift(t){
 const m=minuteOf(t)%1440
 return m>=1320||m<300?'sleep':m<320||m>=1300?'private':m>=1290?'read':'kitchen'
}
const doorShut=shift=>shift==='sleep'||shift==='private'
export function roomStatus(t){
 const shift=chefShift(t)
 if(shift==='sleep')return 'Cửa đóng · Mai đang ngủ'
 if(shift==='private')return 'Cửa đóng · Mai ở bàn gương'
 return shift==='read'?'Cửa mở · Mai đang đọc sách':'Cửa mở · Mai đang làm việc'
}
export function chefStatus(g,t){
 const shift=chefShift(t)
 if(shift==='sleep')return 'Đang ngủ trong phòng riêng'
 if(shift==='private')return 'Đang chỉnh trang ở bàn gương'
 if(shift==='read')return 'Đọc sách trong phòng riêng'
 const k=g.estate?.kitchen
 if(diningRound(g,t))return 'Đang chia phần tại Nhà chung'
 if(k?.pot?.ready&&t>=k.pot.due-8000)return 'Mang món ra bàn cho lão đại'
 if(k?.pot)return (k.pot.ready?'Giữ nóng ':g.power.cut?'Chờ điện · ':'Đang nấu ')+items[k.pot.id][0]
 if(k?.plate)return 'Đã dọn '+items[k.plate.id][0]+' cho lão đại'
 return k?.wait||'Chuẩn bị nguyên liệu trong bếp'
}
export function privateRoom(place){
 const put=(name,x,z,...rest)=>place(name,suite.x+x,suite.z+z,...rest)
 place('maiJamb',suite.doorX,suite.doorZ)
 put('lodgeBase',0,0,5.48,0,-.084,4.77,1.3)
 for(const x of [-1.3,1.3]){
   put('lodgeWindow',x,-2.211)
   for(let i=0;i<10;i++)put('lodgePlank'+(i%3),x,(i-4.5)*.455,1,0,0,1,1,false)
 }
 put('crewBed',-1.67,-.53,1.265,0,.01,1.22,1.12)
 put('wovenRug',.26,.79,2.89,0,.008,2.36,1,false)
 put('maiWardrobe',1.725,-1.492)
 put('maiVanity',.12,-1.58)
 put('lodgeSeat',.126,-.61,.85,Math.PI)
 put('lodgeBooks',2.197,.792,.816,-Math.PI/2)
 put('lodgePosy',2.182,.9,1.028,0,1.316)
 put('lodgePosy',-.802,-1.567,.87)
 put('lodgeSeat',.386,1.208,.93,-.63)
}
// Only moving parts belong to the live pass. Time changes can slide the
// door or switch poses without rebuilding the house or resetting the view.
export function privateActor(out,t,now){
 const shift=chefShift(now),asleep=shift==='sleep'
 const breath=asleep?.012*Math.sin(t*1.79):0
 out.push(['maiDoor',suite.doorX+.102,0,suite.doorZ-(doorShut(shift)?0:1.42),0,1,1,1,0])
 out.push(['quilt1',bedX,.542,-.153,0,1.255,asleep?2.76+breath*5:1.12,1.21,0])
 if(shift==='kitchen')return
 if(asleep){
   out.push(['maiAsleep',bedX,.904+breath,-1.196,.074,1.07,1.07,1.07,0])
   return
 }
 if(shift==='private'){
   const {hold}=worker(out,suite.x+.126,-.61,Math.PI,.221,.8,t,true,'chef')
   hold(-1,[-.411,.981+.085*Math.sin(t*2.2),.119])
   hold(1,[.221,.751,.443])
   return
 }
 const {object,hold}=worker(out,suite.x+.386,1.208,-.63,.243,.86,t,true,'chef')
 const a=.22+.16*Math.sin(t*2.14)
 object('novel',[0,.68,.51],.96)
 object('page',[0,.758,.51],.92,0,a)
 hold(1,[.23,.738+.052*Math.sin(t*2.14),.521])
 hold(-1,[-.255,.74,.52])
}
// A short service round at the end of the shared table. An overnight
// portion is set aside in advance and does not wake Mai.
export function diningRound(g,now){
 const c=g.estate?.care,p=g.estate?.kitchen?.pot
 if(!c?.servedAt||!c.food||chefShift(now)!=='kitchen'||p)return null
 const start=c.servedAt+12000,end=start+8200
 return now>=start&&now<end?{start,end,food:c.food,key:'supper'}:null
}
export function kitchenActor(out,g,t,now){
 const k=g.estate?.kitchen,p=k?.pot,plate=k?.plate
 if(plate){
   const eating=g.life.activity?.key==='eat'&&!g.life.activity.pending
   out.push(['dish'+plate.id,eating?3.66:3.126,1.058,.085,0,.89,.89,.89,0])
 }
 if(chefShift(now)!=='kitchen'||diningRound(g,now))return
 const {sin,cos,PI}=Math
 const dx=machines[p?.machine??3][3]
 if(p?.ready&&now>=p.due-8000){
   // Walk down the aisle, turn to face the table and lower the dish.
   const phase=(now-p.due+8000)/8000,walk=smooth((phase-.06)/.71),lower=smooth((phase-.77)/.23)
   const stride=sin(phase*36)*sin(walk*PI)
   const x=dx+(2.4-dx)*walk,z=-2.14+2.225*walk
   const a=Math.atan2(2.4-dx,2.225)*(1-smooth((phase-.58)/.19))+PI/2*smooth((phase-.58)/.19)
   const {object,hold}=worker(out,x,z,a,.02+.021*Math.abs(stride),.88,t,false,'chef',stride)
   const y=1.16-.122*lower,w=.5+.226*lower
   object('dish'+p.id,[0,y,w],.89)
   for(const side of [-1,1])hold(side,[side*.199,y+.037,w-.072])
   return
 }
 const {object,hold}=worker(out,dx,-2.14,PI,.02,.88,t,false,'chef')
 const cooking=p&&!p.ready&&!g.power.cut,beat=cooking?3.82:1.72
 const sway=.14*sin(beat*t),lift=.081*cos(beat*t)
 const bowl=p?.id??13
 if(p?.machine===1){
   // Slide the baking tray in and bring it back for a check.
   const w=.57+.15*sin(beat*t)
   object('dish'+bowl,[0,.94,w],.96)
   for(const side of [-1,1])hold(side,[side*.21,.978,w-.087])
 }else{
   object('dish'+bowl,[0,.97,.59],1.05)
   const spoon=[.149+sway,1.23+lift*.46,.56+lift]
   object('spoon',spoon,1.08,0,.68)
   hold(-1,[-.24,1,.56]);hold(1,spoon)
 }
}
