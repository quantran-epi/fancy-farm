// Stops consume wall time, never walking distance. Replaying a saved
// timestamp gives the same stance without ticking an animation counter.
export function lookout(seconds,period,stops){
 const cycle=Math.floor(seconds/period),phase=seconds-cycle*period
 let moving=phase,span=period
 for(const [start,duration] of stops){
   span-=duration
   moving-=Math.min(duration,Math.max(0,phase-start))
 }
 for(const [start,duration] of stops){
   if(phase>=start&&phase<start+duration){
     const u=(phase-start)/duration
     return {cycle,phase,moving,travel:cycle*span+moving,watching:true,
       scan:Math.sin(Math.PI*u)*(1.24+.37*Math.sin(2*Math.PI*u))}
   }
 }
 return {cycle,phase,moving,travel:cycle*span+moving,watching:false,scan:0}
}
