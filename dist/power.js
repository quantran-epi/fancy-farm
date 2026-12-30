import {dockLoad,nextFlightEvent,advanceFleet} from './flight.js'
// Electrical energy is stored as integer watt-milliseconds. A 1 W load for
// HOUR ms uses 1 Wh. Both live play and offline catch-up use the same clock.
import {DAY,HOUR,OFFSET,localDay,sunTimes} from './climate.js'
import {sentries} from './watch.js'
export const beamWatts=6,turretWatts=64
export const hydroWatts=150,capacityWh=600,restartWh=15
export const machineWatts=[275,600,200,425]
export const lighting=[
 ['Nhà ở',24],['Sân vườn',14],['Chuồng trại',6],['Nhà kho',8]
]
const full=capacityWh*HOUR,reserve=restartWh*HOUR
export function newPower(t){
 return {last:t,defense:true,turrets:sentries.map(()=>true),spotlights:sentries.map(()=>true),charge:full*3/4,cut:false,lights:lighting.map(()=>0),radioUntil:0,
   generated:0,used:0,spilled:0,today:0,interruptions:0}
}

// Recompute only when crossing midnight in Vietnam. The lighting schedule
// uses the exact same rounded solar minutes as the in-game weather card.
let calendar
function daylight(t){
 const day=localDay(t)
 if(calendar?.day!==day){
   const midnight=day*DAY-OFFSET,{rise,set}=sunTimes(t)
   calendar={day,rise:midnight+rise*60000,set:midnight+set*60000,midnight:midnight+DAY}
 }
 return calendar
}
export function lightOn(g,i){
 return !g.power.cut&&g.power.lights[i]===1
}
export function nextLightsOff(t){
 const {rise,midnight}=daylight(t)
 return t<rise?rise:daylight(midnight).rise
}
export function machineRunning(g,i,t){
 return !g.power.cut&&g.queues[i].some(job=>job.start<=t&&t<job.end)
}
export function afterDark(t){
 const {rise,set}=daylight(t)
 return t<rise||t>=set
}
export function securityLoad(p,t=p.last){
 // Old saves had three lamps controlled by a single switch. Settle
 // that interval at its old wattage before installing the fourth lamp.
 const enabled=p.spotlights??[p.search,p.search,p.search,false]
 const night=afterDark(t)
 const lamps=enabled.map((on,i)=>!p.cut&&on&&(night||p.dayBeams?.[i])?beamWatts:0)
 // A sleeping mount draws nothing. Only one approach is under attack
 // at a time, and the single running drive has an absolute shutoff.
 const run=p.turretRun
 const turret=!p.cut&&run&&p.turrets?.[run.index]&&t>=run.start&&t<run.until?turretWatts:0
 return {turret,fence:!p.cut&&p.defense?16:0,lamps,spots:lamps.reduce((sum,w)=>sum+w,0)}
}
export function meter(g){
 const p=g.power,t=p.last
 const lights=lighting.map(([,w],i)=>lightOn(g,i)?w:0)
 const appliances=machineWatts.map((w,i)=>machineRunning(g,i,t)?w:0)
 const fridge=p.cut?0:30,radio=p.cut?0:t<p.radioUntil?16:4
 const {fence,spots,turret}=securityLoad(p)
 const docks=dockLoad(g)
 const draw=docks+fence+spots+turret+fridge+radio+[...lights,...appliances].reduce((a,b)=>a+b,0)
 return {docks,turret,fence,spots,lights,appliances,fridge,radio,draw,net:hydroWatts-draw,
   wh:p.charge/HOUR,today:p.today/HOUR,used:p.used/HOUR,generated:p.generated/HOUR,
   wait:p.cut?Math.ceil((reserve-p.charge)/hydroWatts):0}
}
// Forecast at the current draw. Appliance queues and sunrise can change it.
export function powerSummary({wh,net,wait}){
 if(wait>0)return {mode:'outage',flow:'Sạc lại',
   text:'Thiết bị tạm dừng. Có điện lại khi pin đạt '+restartWh+' Wh.',eta:wait}
 if(net===0)return {mode:'balanced',flow:'Cân bằng',text:'Guồng nước cấp vừa đủ điện. Mức pin giữ nguyên.',eta:0}
 if(net<0)return {mode:'draining',flow:'Thiếu',
   text:'Pin đang bù '+(-net)+' W cho các thiết bị.',eta:Math.ceil(wh*HOUR/-net)}
 if(wh>=capacityWh)return {mode:'full',flow:'Dư',
   text:'Pin đã đầy. '+net+' W còn dư không được tích thêm.',eta:0}
 return {mode:'charging',flow:'Dư',
   text:'Guồng nước đủ cấp cho nhà. '+net+' W còn lại đang sạc pin.',eta:Math.ceil((capacityWh-wh)*HOUR/net)}
}
function trip(p){
 delete p.turretRun
 p.charge=0;p.cut=true;p.interruptions++
}
export function syncPower(g,t=Date.now()){
 const p=g.power??=newPower(t)
 // Preserve Minh's four switches from the short-lived nine-zone save.
 // Drop outsiders before computing any offline consumption.
 if(p.lights?.length!==lighting.length){
   const old=p.lights
   p.lights=lighting.map((_,i)=>old?.length===9&&old[i]===1?1:0)
 }
 if(t<p.last)return p
 if(!p.cut&&p.charge<=0)trip(p)
 while(p.last<t){
   const at=p.last,{rise,set,midnight}=daylight(at)
   const {draw,net,wait}=meter(g)
   let until=Math.min(t,nextFlightEvent(g,at),midnight,at<rise?rise:at<set?set:Infinity)
   if(p.cut){
     until=Math.min(until,at+wait)
     // Shift unfinished jobs together, preserving both progress and FIFO.
     // Finished products stay claimable even during a blackout.
     for(const q of g.queues)for(const job of q)if(job.end>at){
       job.start+=until-at;job.end+=until-at
     }
   }else{
     if(p.turretRun?.until>at)until=Math.min(until,p.turretRun.until)
     if(p.radioUntil>at)until=Math.min(until,p.radioUntil)
     for(const q of g.queues)for(const job of q){
       if(job.start>at)until=Math.min(until,job.start)
       else if(job.end>at)until=Math.min(until,job.end)
     }
     if(net<0)until=Math.min(until,at+Math.ceil(p.charge/-net))
   }
   const ms=until-at,made=ms*hydroWatts,used=Math.min(ms*draw,p.charge+made)
   advanceFleet(g,at,until)
   p.generated+=made;p.used+=used;p.today+=used
   p.charge+=made-used
   if(p.charge>full){p.spilled+=p.charge-full;p.charge=full}
   if(p.cut&&p.charge>=reserve)p.cut=false
   else if(!p.cut&&!p.charge)trip(p)
   if(until>=p.turretRun?.until)delete p.turretRun
   if(until===rise){p.lights.fill(0);delete p.dayBeams}
   if(until===midnight)p.today=0
   p.last=until
 }
 // Enable new circuits only after accounting for a pre-upgrade save.
 p.defense??=true
 if(!p.spotlights){p.spotlights=sentries.map(()=>p.search??true);delete p.search}
 return p
}

// A manual daytime start takes effect immediately. Sunrise resets it to
// evening operation. A disabled switch stays disabled until re-enabled.
export function switchBeam(g,index,on,t=Date.now()){
 if(index!==null&&(!Number.isInteger(index)||index<0||index>=sentries.length))return false
 const p=syncPower(g,t)
 if(on&&p.cut)return false
 const {rise,set}=daylight(t)
 p.dayBeams??=sentries.map(()=>false)
 for(let i=0;i<sentries.length;i++)if(index===null||index===i){
   p.spotlights[i]=on
   p.dayBeams[i]=on&&t>=rise&&t<set
 }
 return true
}
export function cycleLight(g,i,t=Date.now()){
 const p=syncPower(g,t)
 if(!Number.isInteger(i)||!lighting[i]||p.cut&&!p.lights[i])return false
 p.lights[i]=1-p.lights[i]
 return true
}
export function switchAll(g,on,t=Date.now()){
 const p=syncPower(g,t)
 if(on&&p.cut)return false
 p.lights.fill(on?1:0)
 return true
}
export function useRadio(g,active,t=Date.now()){
 const p=syncPower(g,t)
 // Short renewable lease: a closed browser never bills an open call forever.
 p.radioUntil=active&&!p.cut?t+2000:0
 return !p.cut
}
