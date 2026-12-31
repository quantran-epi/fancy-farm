// A single record drives ammunition, injuries, movement and the report.
// Replay only missing volleys after a pause. Rendering is read-only.
import {collectRescue,pickupTarget,deliverRescue} from './intervention.js'
import {districts} from './frontier.js'
import {bases} from './outpost-sites.js'
import {decision} from './valley-memory.js'
import {supplies} from './errands.js'
const {min,max,floor}=Math
export const raidOrder=6
export function canRaid(s,t){
 return s?.people&&!(s.pact?.cycle===s.cycle&&s.pact.until>t)&&!(s.protectedUntil>t)&&!(s.secured>t)
}
export function beginSortie(j,scouted){
 j.fight={shots:[],rounds:0,used:0,scouted}
 j.collectAt=j.back-13300
}
const wave=2400
export function advanceSortie(g,j,t){
 const f=j.fight
 if(!f||j.aborted||t<j.arrival)return false
 if(f.loaded)return deliverRescue(g,j,t)
 const target=j.via?.site??j.target,s=g.frontier.groups[target],raid=j.kind===raidOrder
 if(!s?.people||s.cycle!==(j.via?.cycle??j.cycle)||j.via&&!pickupTarget(g,j)||raid&&!canRaid(s,j.arrival)){
   f.loaded=true;f.cancelled=true
   if(j.via)j.via.cancelled=true
   j.outcome='Không còn mục tiêu. Đội đang về trạm.'
   return true
 }
 let changed=false
 const first=j.arrival+6300
 if(!f.slots){
   const list=g.frontier.towns?.[target]?.list
   f.slots=[]
   if(districts[target].hostile&&s.ammo>0){
     for(let k=3;k<s.people&&f.slots.length<4;k++){
       if([6,9,10,15].includes(list?.[k]?.action)||target===2&&g.outside?.raid&&[5,6].includes(k))continue
       f.slots.push(k)
     }
   }
   f.scouted||=s.surveyed>j.arrival
   changed=true
 }
 while(f.rounds<(f.slots.length?8:1)&&t>=first+f.rounds*wave){
   const k=f.rounds++,at=first+k*wave
   if(!k&&raid){
     s.trust=max(-100,s.trust-30);s.fear=min(100,s.fear+16);s.lastClash=at
     decision(g,j.target,at,'cướp trại '+districts[j.target].name,-3)
   }
   // Keep the last round in the store if it is the only loot.
   const reserve=raid&&!s.meds?1:0
   const incoming=f.slots.length?min(2,max(0,s.ammo-reserve)):0
   const shots=incoming?min(3,j.spent.ammo-f.used):0
   s.ammo-=incoming;f.used+=shots
   const gunner=f.slots[k%f.slots.length]
   for(let n=0;n<shots;n++)f.shots.push({at:at+260*n,k:k%j.size,target:gunner})
   if(j.support&&shots){
     f.supportUsed=(f.supportUsed||0)+2
     for(const ms of [660,860])f.shots.push({at:at+ms,k:j.size+k%j.support.size,target:gunner})
   }
   for(let n=0;n<incoming;n++)f.shots.push({at:at+1020+290*n,k:gunner,target:k%j.size,enemy:true})
   // Minh's team always takes the gate. Scouting still reduces injuries.
   const roll=(Math.imul((floor(j.start/1000)+j.source*43+j.target*97)^Math.imul(k+1,1597334677),2654435761)>>>13)%100
   if(raid&&incoming&&!f.hurt&&roll<(j.support?(f.scouted?0:3):f.scouted?4:14)){
     f.hurt=true
     g.outposts[j.source].wounded={name:bases[j.source].squad[2],until:j.end+240000}
   }
   changed=true
 }
 if(f.won===false){f.won=true;changed=true} // Unfinished attack saved under the old rules.
 if(f.rounds&&t>=j.collectAt-7800&&f.won==null){
   f.won=true
   f.hasCrate=j.kind===5?s.meds>0:raid?!!(s.meds||s.ammo):j.kind===3
   if(raid){
     if(f.slots.length){
       s.injured=min(s.people,s.injured+1);s.heal=max(s.heal||0,j.back+360000)
     }
     s.spirit=max(1,s.spirit-9)
   }
   changed=true
 }
 if(t>=j.collectAt){
   f.loaded=true
   if(j.via){
     collectRescue(g,j)
     deliverRescue(g,j,t)
   }
   if((raid||j.kind===5)&&f.won){
     const medicine=min(3,s.meds),ammo=raid?min(24,s.ammo):0
     if(j.kind===5)f.seized=true
     if(medicine){j.reward.medicine=medicine;s.meds-=medicine}
     if(ammo){j.reward.ammo=ammo;s.ammo-=ammo}
   }
   if(raid){
     const goods=supplies(j.reward)
     j.outcome=goods?'Đã lấy '+goods:'Đã chiếm kho nhưng không còn hàng'
     if(f.hurt)j.outcome+='. '+bases[j.source].squad[2]+' bị thương'
   }
   changed=true
 }
 return changed
}
export function fireAt(j,k,t,enemy=false){
 const shot=j.fight?.shots.find(q=>!!q.enemy===enemy&&q.k===k&&t>=q.at&&t<q.at+220)
 return shot?{shooting:true,aim:1,kick:1-(t-shot.at)/220,target:shot.target}:null
}
export function raidStatus(j,t){
 const a=t-j.arrival,f=j.fight
 if(j.aborted)return 'Đang rút về xe'
 if(f.cancelled)return j.outcome
 if(a<6300)return 'Đội đang áp sát cổng'
 if(f.won==null)return f.slots?.length?'Hai bên đang đấu súng':'Người trong trại đang tìm chỗ trú'
 if(j.kind===2)return f.loaded?'Đang đưa người lên xe':'Đang mở đường cứu người'
 if(!f.loaded)return 'Đội đã vào trại, đang kiểm tra kho'
 if(j.kind===3&&j.via?.taken)return 'Đang chuyển lương thực lên xe'
 if(t<j.collectAt+8100&&Object.keys(j.reward).length)return 'Đang chuyển hàng lên xe'
 return j.outcome||'Cả đội đang lên xe'
}
