// Where each resident is and why. Duties pick a place, one person per place.
// Between places people walk the yard's trodden lane, then stay and work.
import {yards} from './camp-yards.js'
import {minuteOf} from './climate.js'
const {hypot,atan2,sin,cos,min,max,floor,sign}=Math
// Indexed by the resident's action in residents.js.
const placeOf=['learn','rest','eat','water','grow','guard','ward','work','home','ward','ward','store','rest','learn','learn','rest','work']
const errands=['water','store','grow','home']
const kinds=['work','home','learn','rest','eat','grow','store','water','guard','ward']
export const spots=[yards[0],null,yards[2]].map(y=>{
 if(!y)return []
 const all=[]
 for(const kind of kinds)y[kind].forEach(([x,z,yaw,h=0,sit=false],j)=>{
   all.push({kind,x,z,yaw,h,sit,id:all.length,tool:kind==='work'?y.stations?.[j]:null})
 })
 return all
})
const asleep=(action,t)=>action===1&&(minuteOf(t)%1440>=1260||minuteOf(t)%1440<330)
// Claims a place for everybody. A full kind spills into its neighbours.
export function assign(i,actions,tools=[]){
 const all=spots[i],taken=new Set(),out=[]
 const claim=(k,kind,tool)=>{
   const some=all.filter(s=>(!tool||s.tool===tool)&&(kind?s.kind===kind:!['ward','guard'].includes(s.kind))&&!taken.has(s.id))
   if(!some.length)return null
   const s=some[kind==='ward'||kind==='guard'?0:k%some.length];taken.add(s.id);return s
 }
 // The ward goes to patients before anyone rests there.
 for(const duty of [9,6])actions.forEach((a,k)=>{if(a===duty)out[k]=claim(k,'ward')})
 if(yards[i].stations)actions.forEach((a,k)=>{
   if(a===7&&tools[k])out[k]=claim(k,'work',tools[k])
 })
 actions.forEach((a,k)=>{if(a!=null)out[k]??=claim(k,placeOf[a])})
 actions.forEach((a,k)=>{if(a!=null)out[k]??=claim(k,null)??claim(k,'guard')??claim(k,'ward')??all[k%all.length]})
 return {out,taken}
}
function nearest(lane,x,z){
 let best=0,d=1e9
 lane.forEach(([a,b],k)=>{const q=hypot(a-x,b-z);if(q<d){d=q;best=k}})
 return best
}
function route(i,a,b){
 if(hypot(a.x-b.x,a.z-b.z)<.05)return []
 const lane=yards[i].lane,from=nearest(lane,a.x,a.z),to=nearest(lane,b.x,b.z),path=[]
 for(let k=from;;k+=sign(to-from)){path.push(lane[k]);if(k===to)break}
 path.push([b.x,b.z])
 return path
}
const memory=new WeakMap(),pace=.95,bucket=32000
// `key` is the save being played, so two games never share footsteps.
export function campDay(key,i,actions,now,tools=[]){
 let camps=memory.get(key)
 if(!camps)memory.set(key,camps=[])
 const c=camps[i]??={signature:null,plan:null,walk:[]}
 if(!actions.length)actions=Array.from({length:i?18:5},(_,k)=>defaultDuty(k))
 const signature=actions.join()+'|'+tools.join()
 if(c.signature!==signature)Object.assign(c,{signature,plan:assign(i,actions,tools)})
 const {out,taken}=c.plan,turn=floor(now/bucket),n=actions.length
 // A few people at a time fetch water, carry stores or tend the rows.
 const runs=new Map(),free=spots[i].filter(s=>errands.includes(s.kind)&&!taken.has(s.id))
 for(let j=0;j<min(free.length,max(1,floor(n/5)));j++){
   const k=((turn*3+j*5)%n+n)%n
   if([0,7,8,13,14].includes(actions[k])&&!runs.has(k))runs.set(k,free[((turn+j)%free.length+free.length)%free.length])
 }
 return {
   at(k){
     const s=runs.get(k)??out[k],hidden=asleep(actions[k],now)&&k<yards[i].beds
     let w=c.walk[k]
     if(!s)return null
     const dt=w?(now-w.now)/1000:-1
     if(!w||dt<0||dt>4)w=c.walk[k]={x:s.x,z:s.z,h:s.h,yaw:s.yaw,to:s,path:[],gone:0,now}
     else{
       w.now=now
       if(w.to!==s){w.path=route(i,w,s);w.to=s;w.turn=w.yaw}
       let step=pace*dt
       if(w.path.length&&w.h>0)w.h=max(0,w.h-step)
       else while(step>0&&w.path.length){
         const stepLeft=step,[x,z]=w.path[0],d=hypot(x-w.x,z-w.z)
         if(d>.02)w.turn=atan2(x-w.x,z-w.z)
         if(d<=step){w.x=x;w.z=z;w.path.shift();step-=d}
         else{w.x+=(x-w.x)*step/d;w.z+=(z-w.z)*step/d;step=0}
         w.gone+=min(d,stepLeft)
       }
       if(!w.path.length)w.h=min(s.h,w.h+step)
       const aim=w.path.length?w.turn:s.yaw,turn=atan2(sin(aim-w.yaw),cos(aim-w.yaw))
       w.yaw+=turn*min(1,dt*5)
     }
     const walking=w.path.length>0||w.h<s.h
     return {x:w.x,z:w.z,h:w.h,yaw:w.yaw,walking,hidden:hidden&&!walking,errand:runs.get(k)?.kind,kind:s.kind,sit:s.sit&&!walking,
       step:walking?.62*sin(w.gone*7.5):0,
       // Small shifts of weight, not pacing.
       look:walking?0:(s.kind==='guard'?.55*sin(now/5200+k*2.1):.07*sin(now/3100+k))}
   }
 }
}
// Default trades for groups that have no roster yet.
export const defaultDuty=k=>[7,8,7,5,2,4,1][k%7]
