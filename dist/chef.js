// Mai keeps her own room and schedule, outside the rotating bunks.
import {minuteOf} from './climate.js'
import {items} from './farm.js'
import {worker} from './rig.js'
export const chefId=14
export const chefName='Mai'
export function chefShift(t){
 const m=minuteOf(t)%1440
 return m>=1320||m<300?'sleep':m<320||m>=1300?'private':m>=1290?'read':'kitchen'
}
export function chefStatus(g,t){
 const shift=chefShift(t)
 if(shift==='sleep')return 'Đang ngủ trong phòng riêng'
 if(shift==='private')return 'Đang thay đồ · Cửa đóng'
 if(shift==='read')return 'Đọc sách trong phòng riêng'
 const k=g.estate?.kitchen
 if(k?.pot)return (k.pot.ready?'Giữ nóng ':g.power.cut?'Chờ điện · ':'Đang nấu ')+items[k.pot.id][0]
 if(k?.plate)return 'Đã dọn '+items[k.plate.id][0]+' cho lão đại'
 return k?.wait||'Chuẩn bị nguyên liệu trong bếp'
}
export function privateRoom(put){
 put('lodgeBase',0,0,5.48,0,-.084,4.77,1.3)
 for(const x of [-1.3,1.3]){
   put('lodgeWindow',x,-2.211)
   for(let i=0;i<10;i++)put('lodgePlank'+(i%3),x,(i-4.5)*.455,1,0,0,1,1,false)
 }
 put('crewBed',-1.67,-.53,1.265,0,.01,1.22,1.12)
 put('quilt1',-1.67,-.153,1.255,0,.542,1.21,1.12)
 put('wovenRug',.26,.79,2.89,0,.008,2.36,1,false)
 put('maiWardrobe',1.725,-1.492)
 put('maiVanity',.12,-1.58)
 put('lodgeSeat',.126,-.61,.85,Math.PI)
 put('lodgeBooks',2.197,.792,.816,-Math.PI/2)
 put('lodgePosy',2.182,.9,1.028,0,1.316)
 put('lodgePosy',-.802,-1.567,.87)
 put('lodgeSeat',.386,1.208,.93,-.63)
}
export function privateActor(out,t){
 const {object,hold}=worker(out,.386,1.208,-.63,.243,.86,t,true,'chef')
 const a=.22+.16*Math.sin(t*2.14)
 object('novel',[0,.68,.51],.96)
 object('page',[0,.758,.51],.92,0,a)
 hold(1,[.23,.738+.052*Math.sin(t*2.14),.521])
 hold(-1,[-.255,.74,.52])
}
export function kitchenActor(out,g,t,now){
 if(chefShift(now)!=='kitchen')return
 const {object,hold}=worker(out,2.82,-1.88,Math.PI,.02,.88,t,false,'chef')
 const sway=.16*Math.sin(3*t)
 object('dish13',[0,.87,.59],1.14)
 object('spoon',[.179+sway,1.12,.56+.123*Math.cos(3*t)],1.1,0,.68)
 hold(-1,[-.24,.93,.56])
 hold(1,[.179+sway,1.12,.56+.123*Math.cos(3*t)])
}
