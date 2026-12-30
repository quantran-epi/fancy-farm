import {allyOf} from './council.js'
import {leaderOf} from './residents.js'
import {civil,districts,faction,reserveFood,availablePeople} from './frontier.js'
import {society,tie,tradeTie,decisionAt,record,connect,validMemory,randomValley,bond,reputation} from './valley-memory.js'
const {min,max,hypot}=Math
const trades=['bếp trường','đội kiểm lâm','bãi xe','trạm xá','đài quan sát','bến thuyền','kho chợ','đội săn','bến cá','xưởng sửa xe']
const jobs=['mở bếp chung','dẫn đường rừng','','dựng điểm sơ cứu','lập chốt quan sát','','','','canh bến','sửa cổng']
const rates={food:2,water:1,meds:4}
const units={food:'phần ăn',water:'bình nước',meds:'túi thuốc'}
const keyFor={0:'food',1:'meds',3:'meds',8:'food',9:'water'}
export function circumstances(g,i,t){
 const w=g.frontier,s=w.groups[i],r=g.outside?.runners[i]
 const food=reserveFood(g,i).food,keep=r?3:Math.max(3,s.people)
 const hurt=max(t<s.heal?s.injured:0,r?.hurt>t?1:0)
 const treated=t<s.heal&&s.treatedUntil===s.heal
 return {i,food,keep,water:s.water,meds:s.meds,hurt,ready:min(availablePeople(s,t),max(0,s.people-hurt-(s.captive?1:0))),
   missing:{food:max(0,keep-food),water:max(0,2*s.people-s.water),meds:hurt&&!s.meds&&(!treated||r?.hurt>t)?1:0},
   spare:{food:max(0,food-keep-1),water:max(0,s.water-2*s.people-1),meds:max(0,s.meds-1-hurt)},
   threatened:s.owner!=null||!!s.captive||s.fear>=20||s.spirit<50||r?.failed||r?.pressure>0,
   guarded:s.protectedUntil>t||s.pact?.until>t&&s.pact.cycle===s.cycle&&s.pact.mode>=2,
   choice:decisionAt(w,i,t),memory:reputation(w,i,t)}
}
// Plan a medical buffer before someone is wounded. A town under pressure
// keeps more back. This is a bid for a swap, never an emergency aid request.
export function reserveMeds(w,i,t){
 const s=w.groups[i],leader=leaderOf(w.towns?.[i])
 const exposed=s.fear>=20||s.lastClash>t-3600000||s.captive
 const share=exposed ? .85 : leader?.trait===0 ? .75 : .5
 return max(2+(t<s.heal?s.injured:0),Math.ceil(s.people*share))
}
export function distance(a,b){
 return hypot(districts[a].x-districts[b].x,districts[a].z-districts[b].z)
}
export function lastEvent(w,i,t,types,match){
 return w.society?.events.find(e=>e.at<=t&&t-e.at<1200000&&e.cast.some(([j])=>i===j)&&
   (!types||types.includes(e.type))&&validMemory(w,e)&&(!match||match(e)))
}
export function watchAt(w,i,t){
 for(const k of civil){
   const edge=tie(w,k,i,t)
   if(edge?.type==='watch'&&w.groups[k].owner==null&&!(w.groups[k].cautiousUntil>t)&&availablePeople(w.groups[k],t)>1)return edge
 }
}
// Build possible projects from shortages first, then rank partners by
// profession, distance, prior contact, unsettled debts and safety.
export function communityPlans(g,t){
 const w=g.frontier,plans=[]
 const camps=civil.filter(i=>w.groups[i].people&&!w.groups[i].evacuation).map(i=>circumstances(g,i,t))
 for(const need of camps){
   const i=need.i,s=w.groups[i]
   const recent=lastEvent(w,i,t,['loss','raid','decision','rescue','supply','watch'])
   const supported=watchAt(w,i,t)
   // Medicine brought in after the attack can still shorten recovery.
   // A single treatment finishes this injury, regardless of reloads.
   if(s.injured&&s.heal>t+60000&&s.meds&&s.treatedUntil!==s.heal){
     const medicine=lastEvent(w,i,t,['supply','trade','gather'],e=>
       e.goods==='meds'&&e.cast.at(-1)[0]===i||e.payment?.key==='meds'&&e.cast[0][0]===i)
     if(medicine||i===3||need.choice?.weight>0||supported){
       plans.push({type:'care',i,score:medicine?142:92,parent:medicine||supported||need.choice||recent,
        reason:s.injured+' người bị thương, còn '+Math.ceil((s.heal-t)/1000)+' giây mới có thể trở lại.'})
     }
   }
   const other=camps.filter(v=>v.i!==i&&v.ready>=2&&w.groups[v.i].owner==null&&w.battle?.target!==v.i)
   for(const donor of other){
     const j=donor.i,h=w.groups[j]
     const reverse=tradeTie(w,i,j,t),old=tradeTie(w,j,i,t)
     const debt=reverse?.type==='supply'&&!reverse.repaid
     const close=max(0,10-distance(i,j)/18)
     const link=bond(w,i,j,t)
     const friendly=donor.choice?.weight??(donor.memory?.value||0)/3
     const leader=leaderOf(w.towns?.[j])
     const willing=w.towns?.[j]?.watch==null?0:(leader?.trait===1?7:leader?.trait===0?-4:0)+(leader?.esteem||0)
     const priority=willing+(allyOf(w,j,t)===i?14:0)+close+2*(link?.value||0)+friendly*4+(need.choice?.weight||0)*2+h.trust/16+(debt?13:0)-(old&&t-old.at<210000?22:0)
     const parent=debt?reverse:donor.choice&&!donor.choice.refused?donor.choice:need.choice||recent||link||donor.memory
     for(const key of Object.keys(units)){
       const qty=min(need.missing[key],donor.spare[key],key==='water'?5:key==='food'?3:1)
       if(!qty)continue
       // Returning porters need to rest. An urgent medical run can still
       // take priority over an ordinary shipment of food or water.
       if(key!=='meds'&&(h.returningUntil>t||s.unloadingUntil>t))continue
       const score=90+priority+(keyFor[j]===key?13:0)+(key==='meds'?45:need[key]===0?30:0)+qty
       const reason=key==='meds'?need.hurt+' người bị thương, trại hết thuốc.':
         'Kho '+districts[i].name+' còn '+need[key]+' '+units[key]+' cho '+s.people+' người.'
       // When both sides lack something, compare a fair exchange with
       // gifts and other offers. Only trade reserves above each safety floor.
       if(!debt&&!old&&!reverse&&need.ready>=2&&s.owner==null&&w.battle?.target!==i&&
          !(s.returningUntil>t||h.unloadingUntil>t||s.unloadingUntil>t||h.returningUntil>t)){
         for(const k of Object.keys(units)){
           if(!need.spare[k]||k===key)continue
           const shortage=donor.missing[k]
           const restock=!shortage&&k==='meds'&&w.towns?.[j]?.watch!=null&&donor.meds<reserveMeds(w,j,t)
           if(!shortage&&!restock)continue
           const lot=max(rates[key],rates[k]),give=lot/rates[key],pay=lot/rates[k]
           if(need.spare[k]<pay||donor.spare[key]<give)continue
           // The same swap can be proposed from either side. Emergency
           // gifts below retain their separate, less restrictive threshold.
           if(key==='meds'&&donor.meds-give<reserveMeds(w,j,t))continue
           if(k==='meds'&&need.meds-pay<reserveMeds(w,i,t))continue
           const payment={key:k,qty:pay}
           const why=restock?'muốn dự trữ '+reserveMeds(w,j,t)+' túi thuốc, hiện còn '+donor.meds:
             'thiếu '+shortage+' '+units[k]
           plans.push({i,j,key,qty:give,payment,score:score+(restock?12:23),parent,type:'trade',
             reason:reason+' '+districts[j].name+' '+why+'.'})
         }
       }
       plans.push({i,j,key,qty,score,parent,reason,debt,type:'supply'})
     }
     if(!debt&&(h.restPatrol>t||s.watchEnded>t))continue
     if(h.cautiousUntil>t||supported||civil.some(k=>tie(w,j,k,t)?.type==='watch')||donor.hurt||Object.values(donor.missing).some(Boolean))continue
     if(!debt&&!need.threatened&&!(donor.choice?.weight>0)&&!(need.choice?.weight>0))continue
     const reason=debt?districts[j].name+' vẫn nhớ chuyến hàng trước.':
       s.captive?'Có người bị bắt, lối vào trại vắng người canh.':
       g.outside?.runners[i]?.failed?'Người đi kiếm ăn phải bỏ hàng chạy về.':
       g.outside?.runners[i]?.pressure>0?'Zombie đang đuổi theo người của trại.':s.owner!=null?'Đường vào trại đang bị chặn.':
       need.threatened?'Đội tuần phát hiện đường về không an toàn.':
       donor.choice?.weight>0?'Nhờ Minh hỗ trợ, '+h.leader+' có thể cử người sang giúp.':
       'Còn '+donor.ready+' người khỏe ở '+districts[j].name+', đủ để chia ca.'
     plans.push({i,j,type:'watch',score:(debt?63:need.threatened?44:10)+priority,parent,reason,debt})
   }
   // A stranded community looks for a local solution even if every
   // potential partner is gone. This is work in its own territory.
   for(const key of Object.keys(units)){
     if(!need.missing[key]||!need.ready)continue
     plans.push({type:'gather',i,key,qty:min(2,need.missing[key]),score:55,parent:recent,
       reason:'Thiếu '+need.missing[key]+' '+units[key]+' so với mức dự trữ của trại.'})
   }
 }
 return plans
}
function stock(g,i,key){
 return key==='food'?reserveFood(g,i):g.frontier.groups[i]
}
function applyPlan(g,p,t){
 const w=g.frontier,{i,j,type,key,qty,parent,reason,debt}=p,s=w.groups[i]
 const to=faction(g,i),from=j==null?'':faction(g,j)
 let title,detail
 if(type==='care'){
   s.meds--
   const earlier=Math.floor((s.heal-t-45000)/1000)
   s.treatedUntil=s.heal=t+45000
   title=to+' mở điểm chữa thương'
   detail=s.leader+' dùng 1 túi thuốc. Người bị thương có thể trở lại sau 45 giây, sớm hơn '+earlier+' giây.'
 }else if(type==='gather'){
   const verb={food:'tìm củ rừng',water:'hứng nước suối',meds:'hái lá thuốc'}
   stock(g,i,key)[key]+=qty
   title=to+' tự '+verb[key]
   detail=s.leader+' mang về '+qty+' '+units[key]+'.'
 }else if(type==='trade'){
   const {key:k,qty:n}=p.payment
   const give=stock(g,j,key),pay=stock(g,i,k)
   if(give[key]<qty||pay[k]<n)return
   give[key]-=qty;stock(g,i,key)[key]+=qty
   pay[k]-=n;stock(g,j,k)[k]+=n
   s.returningUntil=w.groups[j].returningUntil=t+8*60000
   s.unloadingUntil=w.groups[j].unloadingUntil=t+4*60000
   title=from+' đổi hàng với '+to
   detail=w.groups[j].leader+' giao '+qty+' '+units[key]+' và nhận '+n+' '+units[k]+' từ '+s.leader+'. Hai bên đã nhận đủ hàng.'
 }else if(type==='supply'){
   const src=stock(g,j,key),dst=stock(g,i,key)
   src[key]-=qty;dst[key]+=qty
   if(key!=='meds'){
     w.groups[j].returningUntil=t+8*60000
     s.unloadingUntil=t+4*60000
   }
   title=from+(debt?' trả ơn ':' tiếp tế ')+to
   detail=w.groups[j].leader+' chuyển '+qty+' '+units[key]+' từ '+trades[j]+'. '+to+' có '+dst[key]+', '+from+' còn '+src[key]+'.'
 }else{
   title=from+' '+jobs[j]+' giúp '+to
   detail='Hai đội thay phiên cảnh giới trong 6 phút. Nếu bị tấn công, '+to+' được báo động sớm.'
 }
 const event=record(w,t,type,j==null?[i]:[j,i],title,detail,parent,reason)
 if(key){event.goods=key;event.qty=qty}
 if(type==='trade'||type==='supply'){
   // Cargo is already posted once above. The carriers only stage the handover.
   for(const k of [i,j]){
     const porter=w.towns[k].list.findLast((p,n)=>n>=2&&p.age>=18&&![6,9,10,12,15].includes(p.action)&&p.id!==w.groups[k].project?.actor)
     if(porter)w.groups[k].handoff={at:t,until:t+30000,id:porter.id,key:k===i?key:p.payment?.key??key}
   }
 }
 if(type==='trade'){event.payment=p.payment;return event}
 if(j!=null){
   if(debt)tradeTie(w,i,j,t).repaid=true
   connect(w,event,type==='watch'?6:18)
   if(type==='watch'){
     w.groups[j].restPatrol=t+45*60000
     s.watchEnded=t+30*60000
   }
   if(type==='supply'&&debt)tradeTie(w,j,i,t).repaid=true
 }
 return event
}
export function syncCommunity(g,t){
 const w=g.frontier,n=society(w)
 if(t<n.next)return
 const plans=communityPlans(g,t)
 n.next=t+65000+Math.floor(30000*randomValley(g))
 if(!plans.length)return
 // A narrow jitter breaks ties without drowning out an actual emergency.
 for(const p of plans)p.score+=7*randomValley(g)
 const p=plans.reduce((a,b)=>a.score>b.score?a:b)
 return applyPlan(g,p,t)
}
