// The household is permanently loyal to Minh. None of these posts belong
// to the valley settlements or have access to their inventories.
import {lookout} from './patrol.js'
import {reach,barnWork,stableWork,fieldWork} from './rig.js'
import {stall,herds} from './herds.js'
const {sin,cos,atan2,PI,hypot}=Math
export const bodyguardPost=6
export const household=['Kiên','Tâm']
export const salute=text=>'Thưa lão đại, '+text
// The inner patrol runs only along the yard, never on the dog walkway.
const path=[[-4.78,-1.51],[-2.82,-1.61],[-.42,-1.64],[.07,-1.14],[.04,2.42],
 [.04,5.64],[.64,5.79],[.73,2.39],[.73,-1.29],[1.23,-1.78],
 [4.19,-1.78],[4.72,-1.5],[4.23,-1.29],[1.04,-1.3],[.26,-1.93],[-3.35,-1.96]]
let loop=0
const legs=path.map(([x,z],i)=>{
 const [u,v]=path[(i+1)%path.length],dx=u-x,dz=v-z
 const length=hypot(dx,dz),start=loop
 loop+=length
 return {x,z,dx,dz,length,start}
})
function point(d){
 d=(d%loop+loop)%loop
 const l=legs.find(l=>l.start+l.length>d)??legs.at(-1)
 const k=(d-l.start)/l.length
 return [l.x+k*l.dx,l.z+k*l.dz]
}
export function escortPose(b,now){
 const {travel,watching,scan,phase,cycle}=lookout((now-b.watchStart)/1000,39,[[8,4],[21,3],[33,5]])
 const d=travel*1.13,turn=(phase<13||phase>30?1:-1)*(cycle%2?-1:1)
 const [x,z]=point(d),p=point(d-.33),q=point(d+.33)
 return {x,z,a:atan2(q[0]-p[0],q[1]-p[1])+turn*scan,watching,step:watching?0:sin(d*7.1)}
}
// Boots, shoulders, hands and the carried object use the same basis.
export function walkingStaff(out,p,armed,t){
 const {x,z,a,step}=p,s=armed?.929:.872,c=cos(a),d=sin(a)
 const y=.02+.026*Math.abs(step)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const part=(name,u,v,w,angle=0,roll=0)=>out.push([name,...xyz(u,v,w),a+angle,s,s,s,roll])
 part(armed?'bodyguard':'steward',0,0,0)
 const tilt=-.17+.036*sin(t*3),h=.936+.011*sin(t*3)
 if(armed)part('rifle',.103,h,.248,-PI/2,tilt)
 for(const side of [-1,1]){
   part('boot',side*.161,.464,0,-PI/2,side*step*.615)
   const hand=armed?(side>0?[.103,h-.104,.248]:[.103,h+.355*sin(tilt),.248+.355*cos(tilt)]):
     [side*.378,.424,.126+side*step*.244]
   reach(out,p,y,s,side,xyz(...hand),a,0,s*.372)
 }
}

// Share hand targets and props with Minh. Substitute Tâm's standing or
// kneeling body only, never the worker transform, food or animal.
export function stewardActor(out,p,t){
 if(!p.key)return walkingStaff(out,p,false,t)
 const start=out.length
 const {key,id,x,z,a,food}=p
 if(['sow','water','reap','fruit'].includes(key))fieldWork(out,p,x,z,a,t)
 else if(id<2&&['collect','feed'].includes(key)){
   const action=key==='feed'?id?'feedCow':'feedHen':id?'milk':'eggs'
   stableWork(out,action,t,food)
 }else{
   const side=p.barn?stall(id).side:1
   const action=key==='feed'?'barnFeed':key==='collect'?'barnCollect':key
   barnWork(out,herds[id],side,z,t,action,[x,z,a],food)
 }
 out[start][0]=out[start][0]==='angler'?'gardener':'steward'
}
