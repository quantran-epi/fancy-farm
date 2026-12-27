// The household is permanently loyal to Minh. None of these posts belong
// to the valley settlements or have access to their inventories.
import {reach} from './rig.js'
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
 const d=(now-b.watchStart)*.00113
 const [x,z]=point(d),p=point(d-.33),q=point(d+.33)
 return {x,z,a:atan2(q[0]-p[0],q[1]-p[1]),step:sin(d*7.1)}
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
