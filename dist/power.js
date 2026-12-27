// Electrical energy is stored as integer watt-milliseconds. A 1 W load for
// HOUR ms uses 1 Wh. Both live play and offline catch-up use the same clock.
import {DAY,HOUR,OFFSET,localDay,sunTimes} from './climate.js'
export const hydroWatts=150,capacityWh=600,restartWh=15
export const machineWatts=[275,600,200,425]
export const lighting=[
 ['Nhà ở',24],['Sân, chuồng và kho',28],['Năm trại dưới núi',30]
]
const full=capacityWh*HOUR,reserve=restartWh*HOUR
export function newPower(t){
 return {last:t,charge:full*3/4,cut:false,lights:[0,0,0],radioUntil:0,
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
function lightsAt(p,t){
 const {rise,set}=daylight(t)
 const dark=t<rise||t>=set
 return lighting.map(([,w],i)=>p.lights[i]===1||p.lights[i]===0&&dark?w:0)
}
export function machineRunning(g,i,t){
 return !g.power.cut&&g.queues[i].some(job=>job.start<=t&&t<job.end)
}
export function meter(g){
 const p=g.power,t=p.last
 const lights=p.cut?[0,0,0]:lightsAt(p,t)
 const appliances=machineWatts.map((w,i)=>machineRunning(g,i,t)?w:0)
 const fridge=p.cut?0:30,radio=p.cut?0:t<p.radioUntil?16:4
 const draw=fridge+radio+[...lights,...appliances].reduce((a,b)=>a+b,0)
 return {lights,appliances,fridge,radio,draw,net:hydroWatts-draw,
   wh:p.charge/HOUR,today:p.today/HOUR,used:p.used/HOUR,generated:p.generated/HOUR,
   wait:p.cut?Math.ceil((reserve-p.charge)/hydroWatts):0}
}
function trip(p){
 p.charge=0;p.cut=true;p.interruptions++
}
export function syncPower(g,t=Date.now()){
 const p=g.power??=newPower(t)
 if(t<p.last)return p
 if(!p.cut&&p.charge<=0)trip(p)
 while(p.last<t){
   const at=p.last,{rise,set,midnight}=daylight(at)
   const {draw,net,wait}=meter(g)
   let until=Math.min(t,midnight)
   if(p.cut){
     until=Math.min(until,at+wait)
     // Shift unfinished jobs together, preserving both progress and FIFO.
     // Finished products stay claimable even during a blackout.
     for(const q of g.queues)for(const job of q)if(job.end>at){
       job.start+=until-at;job.end+=until-at
     }
   }else{
     if(at<rise)until=Math.min(until,rise)
     else if(at<set)until=Math.min(until,set)
     if(p.radioUntil>at)until=Math.min(until,p.radioUntil)
     for(const q of g.queues)for(const job of q){
       if(job.start>at)until=Math.min(until,job.start)
       else if(job.end>at)until=Math.min(until,job.end)
     }
     if(net<0)until=Math.min(until,at+Math.ceil(p.charge/-net))
   }
   const ms=until-at,made=ms*hydroWatts,used=Math.min(ms*draw,p.charge+made)
   p.generated+=made;p.used+=used;p.today+=used
   p.charge+=made-used
   if(p.charge>full){p.spilled+=p.charge-full;p.charge=full}
   if(p.cut&&p.charge>=reserve)p.cut=false
   else if(!p.cut&&!p.charge)trip(p)
   if(until===midnight)p.today=0
   p.last=until
 }
 return p
}

export function cycleLight(g,i,t=Date.now()){
 const p=syncPower(g,t)
 if(!lighting[i])return false
 p.lights[i]=(p.lights[i]+1)%3 // automatic, always on, off
 return true
}
export function useRadio(g,active,t=Date.now()){
 const p=syncPower(g,t)
 // Short renewable lease: a closed browser never bills an open call forever.
 p.radioUntil=active&&!p.cut?t+2000:0
 return !p.cut
}
