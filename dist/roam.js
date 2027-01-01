// Animals and the dead live on real ground: every creature has one closed walk
// around its home, laid clear of walls, rivers, lakes and cliffs. Its place on
// that walk depends only on the clock, so nobody jumps when the game reopens.
import {shore} from './coast.js'
import {baseAt} from './outpost-sites.js'
import {floor as bank,shelter,drivewayAt,trailAt} from './highlands.js'
import {lakes,outerHeight,scenery} from './landscape.js'
import {districts} from './frontier.js'
import {fairSite} from './outer-trails.js'
const {sin,cos,atan2,hypot,min,max,floor,PI}=Math
const rays=20,steps=100
const wet=(x,z)=>lakes.some(l=>hypot((x-l.x)/l.rx,(z-l.z)/l.rz)<1.22)
// Trunks, rocks and the yards of the later arrivals, by how far they reach.
const girth={outerPeakCrag:3.8,outerRiverRock:1.25,outerBoulder:1.5,outerFrostPine:.7,outerPine:.7,outerBamboo:.7,outerShrub:.6,outerWaterfallLedge:3}
let solids
const cell=(x,z)=>(floor(x/4)+64)*256+floor(z/4)+64
function solid(x,z){
 if(!solids){
   solids=new Map()
   for(const [name,a,,b,,s] of scenery().items){
     if(/Lily|Fern|Islet|Arch/.test(name))continue
     const r=(girth[name]??.45)*s+.45
     for(let u=a-r;u<a+r+4;u+=4)for(let v=b-r;v<b+r+4;v+=4){
       const k=cell(min(u,a+r),min(v,b+r));if(!solids.has(k))solids.set(k,new Set());solids.get(k).add([a,b,r].join())
     }
   }
   for(const [k,list] of solids)solids.set(k,[...list].map(v=>v.split(',').map(Number)))
 }
 return solids.get(cell(x,z))?.some(([a,b,r])=>hypot(x-a,z-b)<r)
}
const yard=(x,z)=>districts.some((d,i)=>i>4&&Math.abs(x-d.x)<6.9&&z-d.z>-5.8&&z-d.z<8.8)||Math.abs(x-fairSite.x)<8&&Math.abs(z-fairSite.z)<6.5
export function openGround(x,z,trail=0){
 if(Math.abs(x)<30.2&&z>-15.5&&z<30.2||yard(x,z)||solid(x,z))return false
 return shelter(x,z,2)<0&&!baseAt(x,z,3)&&!drivewayAt(x,z)&&shore(x,z)>.9&&!wet(x,z)&&!(trail&&trailAt(x,z)?.distance<trail)&&
   // Everything lower than the river bank is a river bed or the foot of a gorge.
   outerHeight(x,z)>bank-.9
}
// Distance along one ray before a wall, water or a step too steep to climb.
function open(cx,cz,dx,dz,far,trail){
 let h=outerHeight(cx,cz)
 for(let r=.7;r<=far+.7;r+=.7){
   const x=cx+dx*r,z=cz+dz*r,y=outerHeight(x,z)
   if(!openGround(x,z,trail)||Math.abs(y-h)>.55)return max(0,r-1.2)
   h=y
 }
 return far
}
export function layLoop(cx,cz,rx,rz,trail=0,room=0){
 let home=null
 // Move the home to the nearest open spot with some room around it.
 for(let k=0;k<700&&!home;k++){
   const r=1.1*Math.sqrt(k),a=k*2.4,x=cx+r*cos(a),z=cz+r*sin(a)
   if(!openGround(x,z,trail))continue
   const reach=[...Array(rays)].map((_,i)=>{
     const q=2*PI*i/rays,far=1/hypot(cos(q)/rx,sin(q)/rz)
     return open(x,z,cos(q),sin(q),far,trail)
   })
   if(room?reach.some(v=>v<room):k<699&&reach.filter(v=>v<.9).length>rays/5)continue
   home={x,z,reach}
 }
 if(!home)return null
 // The narrowest neighbour decides, then round off the corners.
 let r=home.reach.map((v,i,all)=>min(v,all[(i+1)%rays],all[(i+rays-1)%rays]))
 for(let n=0;n<3;n++)r=r.map((v,i,all)=>min(v,.25*all[(i+1)%rays]+.25*all[(i+rays-1)%rays]+.5*v))
 const points=[],at=i=>{
   const u=i/steps*rays,j=floor(u)%rays,f=u-floor(u),k=f*f*(3-2*f),d=r[j]+(r[(j+1)%rays]-r[j])*k,q=2*PI*i/steps
   return [home.x+d*cos(q),home.z+d*sin(q)]
 }
 // A thin obstacle can fall between two rays. Pull both ends of that arc in together.
 for(let i=0;i<steps;i++){
   const j=floor(i*rays/steps),k=(j+1)%rays
   const [a,b]=at(i),[x,z]=at(i+1)
   if(!openGround(a,b,trail)||!openGround((a+x)/2,(b+z)/2,trail)){
     r[j]=max(0,r[j]-.25);r[k]=max(0,r[k]-.25)
     i=j*steps/rays-1
   }
 }
 let length=0,last=null
 for(let i=0;i<=steps;i++){
   const [x,z]=at(i)
   if(last)length+=hypot(x-last[0],z-last[1])
   points.push([x,z,length]);last=[x,z]
 }
 return {x:home.x,z:home.z,points,length}
}
export function onLoop(loop,d){
 const {points,length}=loop
 if(length<.5)return [loop.x,loop.z]
 d=((d%length)+length)%length
 let a=0,b=points.length-1
 while(b-a>1){const m=(a+b)>>1;if(points[m][2]>d)b=m;else a=m}
 const p=points[a],q=points[b],f=(d-p[2])/(q[2]-p[2]||1)
 return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]
}
// `plan` lists [mode, share of the cycle, metres a second]. Speeds ease in and out.
export function journey(plan,length,t){
 const n=floor(t/length),u=t/length-n
 let whole=0,done=0,from=0,mode=plan[0][0],speed=0
 for(const [name,share,v] of plan){
   const ms=share*length
   // A sine-shaped start and stop covers the same ground without a jolt.
   if(u>=from&&u<from+share){
     const f=(u-from)/share
     mode=name;done=whole+v*ms*(f-sin(2*PI*f)/(2*PI));speed=v*(1-cos(2*PI*f))
   }
   whole+=v*ms;from+=share
 }
 return {d:n*whole+done,mode,speed}
}
export function roam(loop,plan,cycle,t,way=1){
 const {d,mode,speed}=journey(plan,cycle,t)
 const [x,z]=onLoop(loop,way*d),[a,b]=onLoop(loop,way*(d+.35)),[u,v]=onLoop(loop,way*(d-.35))
 return {x,z,yaw:atan2(a-u,b-v),mode,speed,d}
}
