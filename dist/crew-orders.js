// Short assignments belong to the person who acknowledged them. Changing
// watch never reassigns a personal order to the next soldier.
import {paceOffset,meeting,activeOrder,guards,onWatch,isHandler,slotOf,duty} from './watch.js'
import {assignment,callName,householdRadio,reportFrom} from './intercom.js'
import {offDuty} from './crew.js'
import {accompanying} from './household.js'
import {availableBeds} from './steward.js'
import {chefId,chefShift} from './chef.js'
import {choices} from './kitchen.js'
import {items} from './farm.js'
import {patrolPose} from './watch-scene.js'
export function focusWatch(g,id,t,start,drill=false){
 const b=g.guard
 if(meeting(b,id,t)||!guards.includes(id)||b.raid||onWatch(b,slotOf(id),t)!==id)return false
 const old=activeOrder(b,id,t)
 if(!!old===start)return false
 let begin=t
 if(drill&&start){
   if(isHandler(id)){
     // Finish a turn first, so a pack never freezes across the boardwalk.
     const slot=slotOf(id)
     while(begin<t+8500&&!patrolPose(b,begin,slot).walking)begin+=100
     if(begin>=t+8500)return false
   }
   if(begin+15000>=duty(b,id,t).next)return false
 }
 const focus=b.focus??={}
 if(isHandler(id)){
   const slot=slotOf(id),prior=focus[id]
   b.routes[slot]+=paceOffset(prior,t)
 }
 if(start)focus[id]=drill?{start:t,begin,until:begin+15000,drill:true}:{start:t,until:Math.min(t+180000,duty(b,id,t).next)}
 else delete focus[id]
 return true
}
export function personalOrders(g,id,t,yard){
 if(!householdRadio.includes(id))return
 const actions=[]
 const add=(label,action)=>actions.push([label,action])
 const active=guards.includes(id)&&onWatch(g.guard,slotOf(id),t)===id
 const task=active&&activeOrder(g.guard,id,t)
 const pause=id!==chefId&&offDuty(g,id,t)
 let state=reportFrom(g,id,t,false).state
 if(meeting(g.guard,id,t))return {name:callName(id),role:assignment(id),state,actions}
 if(task?.drill&&!g.guard.raid)state=(t<task.begin?'Đang đưa đàn chó vào hàng':state)+' · '+Math.ceil((task.until-t)/1000)+' giây'
 else if(task&&!g.guard.raid)state=(isHandler(id)?'Đang tuần nhanh':'Đang dùng ống nhòm quan sát')+' · '+Math.ceil((task.until-t)/1000)+' giây'
 if(active&&!g.guard.raid){
   if(task)add('Trở lại ca thường','normal')
   else{
     add(isHandler(id)?'Tuần nhanh 3 phút':'Quan sát kỹ 3 phút','focus')
     if(duty(g.guard,id,t).next>t+24000)add(isHandler(id)?'Tập lệnh cho đàn chó':'Kiểm tra rồi báo hiệu','drill')
   }
 }else if(id===6&&!pause&&!g.guard.errand&&!g.guard.raid){
   if(yard)add(accompanying(g.guard)?'Về tuần tra':'Đi cùng tôi',accompanying(g.guard)?'retire':'follow')
   add('Đi tìm thuốc','medicine')
   add('Tìm vật liệu','salvage')
 }else if(id===7&&(!pause||pause.key==='standby')&&!g.estate?.priority&&(!g.steward||g.steward.auto)){
   if(availableBeds(g,'reap').length)add('Thu hoạch rau','reap')
   if(availableBeds(g,'water').length)add('Tưới rau','water')
   if(g.fruit<=t)add('Hái táo','fruit')
 }else if(id===chefId&&chefShift(t)==='kitchen'){
   const k=g.estate?.kitchen
   if(k&&!k.plate&&!k.pot&&!g.power.cut){
     const dish=choices(g)[0]
     if(dish!=null)add('Nấu '+items[dish][0].toLowerCase(),'dish-'+dish)
   }
 }
 return {name:callName(id),role:assignment(id),state,actions}
}
