import {chapterStory,sameCast} from './chronicles.js'
import {workSite} from './scouts.js'
// Use a resident already present at the gate. No additional people, no
// change to a courier on the road or to the crew of a visiting truck.
const tasks={page:'mail',novel:'class',binoculars:'scan',hammer:'repair',trailRadio:'relay',box:'cache',
 medkit:'kit',pail:'water',wateringCan:'water',lantern:'signal',buns:'pack'}
export function witnessRole(g,i,t){
 const w=g.frontier,q=w?.thread
 if(!q||q.site!==i||t<q.id||t>=q.until||!sameCast(w,q))return
 const story=chapterStory(q),s=(t-q.id)*.001
 const prop=q.spotted&&s%12>8?'lantern':story.prop
 const type=tasks[story.prop]
 return {i,x:i>=5?-2.34:.972,z:i>=5?.53:.326,phase:'work',s,step:0,
   yaw:-.13+.095*Math.sin(s*1.1),type,prop,label:story.title,progress:q.spotted?1:.35}
}
export function drawEvidence(actor,pose){
 const {x,y,z,yaw,type,s,progress}=actor
 const a=Math.sin(yaw),b=Math.cos(yaw)
 const point=(f,r)=>[x+f*a+r*b,z+f*b-r*a]
 workSite(type,s,point,()=>y,yaw,pose,progress)
}
