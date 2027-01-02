// Mai keeps her own room and schedule, outside the rotating bunks.
import {meeting} from './watch.js'
import {minuteOf} from './climate.js'
import {home,kitchen} from './yard-plan.js'
import {items,machines} from './farm.js'
import {worker,smooth,houseWork,keyed,leafing} from './rig.js'
import {serviceTime,chefAway} from './kitchen.js'
export const chefId=14
export const chefName='Mai'
// Petite, with her eyes at 1.34 m, still clear of the 1.06 m table.
// Keep the same standing height from the stove to the guest's seat.
const standing=.95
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
 if(serving(g,t))return 'Đang phục vụ lão đại món '+items[k.plate.id][0].toLowerCase()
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
   const {hold}=worker(out,suite.x+.126,-.61,Math.PI,.15,standing,t,true,'chef')
   // Smooth the hair down one side, stroke after stroke.
   hold(-1,keyed(t,2.6,[[0,-.24,1.20,.20],[1,-.28,.88,.18],[1.4,-.36,.86,.26],[2,-.31,1.16,.28]]))
   hold(1,[.221,.82,.42])
   return
 }
 const {object,hold}=worker(out,suite.x+.386,1.208,-.63,.2,standing,t,true,'chef')
 const {turn,hand}=leafing(t,.79,.50)
 object('novel',[0,.72,.50],.96)
 object('page',[0,.79,.50],.92,0,turn)
 hold(1,hand)
 hold(-1,[-.255,.77,.47])
}
// A short service round at the end of the shared table. An overnight
// portion is set aside in advance and does not wake Mai.
export function diningRound(g,now){
 if(chefAway(g)||meeting(g.guard,chefId,now)||serving(g,now))return null
 const c=g.estate?.care,p=g.estate?.kitchen?.pot
 if(!c?.servedAt||!c.food||chefShift(now)!=='kitchen'||p)return null
 const start=c.servedAt+12000,end=start+8200
 return now>=start&&now<end?{start,end,food:c.food,key:'supper'}:null
}
// A personal serving uses the same paid plate as the manual table option.
// The chef and dish change hands once, including after a reload mid-walk.
export function serving(g,now){
 const p=g.estate?.kitchen?.plate
 if(chefAway(g)||g.life.activity||chefShift(now)!=='kitchen')return null
 if(p?.bring!=null&&now>=p.bring)return {...p,serving:p.bring}
 return p?.serving!=null&&now>=p.serving?p:null
}
export function serveActor(out,g,t,now,place,hero,firstPerson=false){
 const p=serving(g,now)
 if(!p)return false
 const {sin,cos,PI,atan2}=Math,phase=Math.min(1,(now-p.serving)/serviceTime)
 const seated=place==='lodge',yard=place==='yard'
 const [sx,sz,mx,mz]=yard?[kitchen.x,-1.9,.31,-1.53]:seated?[-2.95,4.27,-2.88,3.61]:place==='house'?[.05,3.49,.05,2.1]:[2.39,.085,1.66,-.82]
 const face=atan2(hero.x-mx,hero.z-mz)
 const ex=hero.x-sin(face)*1.24,ez=hero.z-cos(face)*1.24
 const first=Math.hypot(mx-sx,mz-sz),last=Math.hypot(ex-mx,ez-mz)
 const travel=smooth(phase/.56),distance=(first+last)*travel
 const a=Math.min(1,distance/first),b=Math.max(0,(distance-first)/Math.max(.01,last))
 const x=sx+(mx-sx)*a+(ex-mx)*b,z=sz+(mz-sz)*a+(ez-mz)*b
 const turn=smooth((distance-first+.25)/.5),startYaw=atan2(mx-sx,mz-sz)
 const yaw=startYaw+atan2(sin(face-startYaw),cos(face-startYaw))*turn
 const stride=sin(distance*4.8)*sin(PI*travel)
 const offer=smooth((phase-.56)/.12),accepted=phase>=.68
 const chef=worker(out,x,z,yaw,.028,standing,t,false,'chef',stride)
 const h=1.057-.085*offer,w=.55+.136*offer,lower=smooth((phase-.68)/.13)
 if(!accepted)chef.object('dish'+p.id,[0,h,w],.9)
 for(const side of [-1,1])chef.hold(side,[side*(.212+.09*lower),h+.045-.36*lower,w-.07-.43*lower])
 if(firstPerson)return true
 if(seated){
   if(accepted)houseWork(out,{key:'eat',id:p.id},t,hero)
   else{
     const guest=worker(out,hero.x,hero.z,hero.a,.246,.859,t,true)
     for(const side of [-1,1])guest.hold(side,[side*.25,.71,.484])
   }
 }else{
   const s=yard?1.073:.94,take=smooth((phase-.5)/.18)
   const guest=worker(out,hero.x,hero.z,face+PI,.04,s,t)
   const bite=accepted?sin(PI*(phase-.68)/.32)**2:0
   const lift=.96+(.91*s-.91)*take+.126*bite
   if(accepted){
     guest.object('dish'+p.id,[0,lift,.55],.9)
     guest.object('spoon',[.19,lift+.106+.217*bite,.59-.265*bite],.95,0,.24+.52*bite)
   }
   for(const side of [-1,1]){
     const spoon=accepted&&side===1
     guest.hold(side,[side*(.334-.14*take),.64+(lift-.61)*take+(spoon?.08+.217*bite:0),.12+.38*take-(spoon?.21*bite:0)])
   }
 }
 return true
}
// One shared timestamp owns the handoff. The table animation takes over
// at precisely the point where Mai lets go, even after a reload.
export const coffeeTravel=3450
export function offerCoffee(g,now){
 const a=g.life.activity,k=g.estate?.kitchen
 if(a?.key!=='coffee'||a.pending||a.poured!=null||!k||k.pot||k.plate)return false
 for(const t of [now,now+2*coffeeTravel]){
   if(chefShift(t)!=='kitchen'||diningRound(g,t))return false
 }
 a.poured=now+coffeeTravel
 return true
}
export function coffeeRound(out,a,t,now){
 if(a?.key!=='coffee'||!a.poured)return false
 const elapsed=now-a.poured
 if(Math.abs(elapsed)>=coffeeTravel)return false
 const {sin,PI,abs,atan2}=Math,phase=1-abs(elapsed)/coffeeTravel
 const walk=smooth((phase-.07)/.71),stride=sin(walk*19)*sin(walk*PI)
 // Bend the walk around the occupied chair, facing Minh at the corner.
 const x=3.65-1.326*walk-4.48*walk*(1-walk),z=-2.14+2.585*walk
 const angle=atan2(-1.326-4.48*(1-2*walk),2.585),turn=smooth((phase-.56)/.22)
 const face=atan2(.802,-.36)
 const start=elapsed<0?-PI:PI,end=elapsed<0?angle:angle+PI
 const yaw=start+(end-start)*smooth(phase/.22)+(face-end)*turn
 const {object,hold}=worker(out,x,z,yaw,.02,standing,t,false,'chef',stride)
 const lower=smooth((phase-.78)/.22),release=elapsed<0?0:smooth(elapsed/640)
 const y=1.11-.072*lower,w=.72+(Math.hypot(.802,.36)-.72)*lower
 if(elapsed<0)object('coffee',[0,y,w],1.078,-PI/2-face)
 for(const side of [-1,1])hold(side,[side*(.176+.142*release),y+.074-.53*release,w-.045-.54*release])
 return true
}
export function kitchenActor(out,g,t,now){
 if(serving(g,now))return
 const k=g.estate?.kitchen,p=k?.pot,plate=k?.plate
 if(plate){
   const eating=['eat','coffee'].includes(g.life.activity?.key)&&!g.life.activity.pending
   out.push(['dish'+plate.id,eating?3.66:3.126,1.058,.085,0,.89,.89,.89,0])
 }
 if(chefAway(g)||meeting(g.guard,chefId,now)||chefShift(now)!=='kitchen'||diningRound(g,now))return
 if(coffeeRound(out,g.life.activity,t,now))return
 const {sin,cos,PI}=Math
 const dx=machines[p?.machine??3][3]
 if(p?.ready&&now>=p.due-8000){
   // Walk down the aisle, turn to face the table and lower the dish.
   const phase=(now-p.due+8000)/8000,walk=smooth((phase-.06)/.71),lower=smooth((phase-.77)/.23)
   const stride=sin(phase*36)*sin(walk*PI)
   const x=dx+(2.4-dx)*walk,z=-2.14+2.225*walk
   const a=Math.atan2(2.4-dx,2.225)*(1-smooth((phase-.58)/.19))+PI/2*smooth((phase-.58)/.19)
   const {object,hold}=worker(out,x,z,a,.02,standing,t,false,'chef',stride)
   const y=1.16-.122*lower,w=.5+.226*lower
   object('dish'+p.id,[0,y,w],.89)
   for(const side of [-1,1])hold(side,[side*.199,y+.037,w-.072])
   return
 }
 const {object,hold}=worker(out,dx,-2.14,PI,.02,standing,t,false,'chef')
 const cooking=p&&!p.ready&&!g.power.cut,time=cooking?t:.62*t
 const bowl=p?.id??13
 if(p?.machine===1){
   // Slide the baking tray in and bring it back for a check.
   const [w]=keyed(time,7,[[0,.70],[1.1,.47],[3.2,.45],[4.4,.72],[6.2,.72]])
   object('dish'+bowl,[0,.94,w],.96)
   for(const side of [-1,1])hold(side,[side*.21,.978,w-.087])
 }else{
   object('dish'+bowl,[0,.97,.59],1.05)
   // Stir, knock the spoon on the rim, taste, then season with the other hand.
   const [u,v,w,roll,round]=keyed(time,10,[[0,.12,1.18,.50,.68,1],[4,.12,1.18,.50,.68,1],[4.4,.17,1.30,.48,.5,0],[4.6,.17,1.23,.48,.5,0],[4.8,.17,1.29,.48,.5,0],[5,.17,1.23,.48,.5,0],
     [5.7,.19,1.32,.37,.1,0],[6.6,.19,1.33,.36,.1,0],[7.4,.12,1.18,.50,.68,1]])
   const spoon=[u+.085*round*sin(5.2*t),v+.01*round*sin(10.4*t),w+.05*round*cos(5.2*t)]
   object('spoon',spoon,1.08,0,roll);hold(1,spoon)
   const pinch=keyed(time,10,[[0,-.24,1,.53],[6.9,-.24,1,.53],[7.4,-.33,.92,.30],[8,-.10,1.27,.47],[9,-.07,1.25,.49],[9.5,-.24,1,.53]])
   hold(-1,pinch)
   const since=(time%10+10)%10-8
   if(since>0&&since<1.2)for(let i=0;i<9;i++){
     const f=(t*2.6+i/9)%1
     object('offffff',[pinch[0]+.05*sin(i*5),pinch[1]-.04-.24*f*f,pinch[2]+.05+.03*cos(i*3)],.008)
   }
 }
}
