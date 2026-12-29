// River details use the same centre lines, water height and deck spans as
// navigation. Static masonry is cached with the terrain on CPU and GPU.
import {mainChannel,eastChannel,southBridge} from './river.js'
import {spans,floor} from './highlands.js'
import {shore,sea} from './coast.js'
const {sin,cos,atan2,hypot}=Math
const falls=[mainChannel[0],eastChannel[0]]
const slate=[98,103,118],lightRock=[154,147,139],moss=[112,159,64]
const foam=[209,248,244],blue=[78,187,205]

function crags(m,x,z){
 // Stagger the shelves behind the falling water and tuck them into the cliff.
 for(const side of [-1,1]){
  for(let j=0;j<4;j++){
   const px=x+side*(2.22+j*.96),pz=z-.42+.23*sin(j*12+side)
   const h=6.55+sin(j*2.62+side)*.94
   m.cone(px,sea-1,pz,1.37,1.08,h+1,7,j%2?slate:lightRock)
   m.blob(px,sea+h,pz,1.11,.57,1.09,8,4,lightRock,.16)
   m.blob(px+.07,sea+h+.31,pz+.17,.96,.29,.89,8,4,moss,.12)
   for(let n=0;n<3;n++)
    m.blob(px+.07,sea+h*.32*n,pz+.4,1.05,.92,1.04,7,4,n%2?lightRock:slate,.27)
  }
  for(let j=0;j<6;j++){
   const r=.87-j*.094
   const px=x+side*(1.77+.47*sin(j*1.69)),pz=z+1+j*.51
   m.blob(px,sea+.09,pz,r,r*1.13,r*.96,7,4,j%2?slate:lightRock,.21)
   if(j<3)m.blob(px,sea+r,pz,.78*r,.24*r,.68*r,6,3,moss,.11)
  }
 }
}
function supports(m,{x,z,yaw,length,h}){
 const sections=Math.ceil(length/4)
 for(let j=1;j<sections;j++){
  const d=length*(j/sections-.5),u=x+d*sin(yaw),v=z+d*cos(yaw),top=floor+h
  const foot=top-3.36
  for(const side of [-1,1]){
   const a=u+.76*side*cos(yaw),b=v-.76*side*sin(yaw)
   m.cone(a,foot,b,.217,.157,3.2,8,[111,69,54])
   for(let n=0;n<2;n++)m.cone(a,top-.52-n*.16,b,.18,.18,.089,8,[182,134,78])
   m.blob(a,sea-.14,b,.373,.336,.356,7,4,slate,.21)
  }
  m.box(u,top-.311,v,2.24,.203,.33,[142,85,52],0,yaw)
 }
}
export function riverStructures(Builder){
 const chunks=[]
 function place(name,cx,cz,radius,build){
  const m=new Builder()
  build(m)
  chunks.push({...m.build(name),cx,cz,radius})
 }
 for(const [x,z] of falls)place('headwater'+x,x,z,9,m=>crags(m,x,z))
 for(const deck of [spans[0],spans[1],southBridge])
  place('piers'+deck.x,deck.x,deck.z,deck.length*.55+3,m=>supports(m,deck))
 return chunks
}

export function addCascades(m){
 for(const [x,z] of falls){
  const crest=x<0?8.69:7.38
  let prev
  for(const [h,d,w] of [[crest+.14,-3,1.07],[crest,-1.11,1.36],[crest-.39,-.56,1.32],
     [crest-1,-.25,1.28],[crest*.39,.24,1.16],[.52,.46,1.38],[.11,.82,1.62],[-.06,1.91,1.89]]){
   const row=Array.from({length:16},(_,i)=>[x+w*(i/7.5-1),sea+h,z+d+.126*sin(i*4.66+x)])
   if(prev)for(let i=0;i<15;i++){
    const rgb=h<.53||i%6===1?foam:i%3===0?blue:[135,222,228]
    m.quad(row[i],row[i+1],prev[i+1],prev[i],rgb)
   }
   prev=row
  }
  for(let i=0;i<18;i++){
   const r=.278+.082*sin(i*5.1)
   m.blob(x+1.37*cos(i*2.48),sea+.06,z+.93+.42*sin(i*1.13),r*1.4,r,r*1.5,6,3,foam,.21)
  }
 }
}

// Distance along the flow, independent of frame rate. A fleck can cross
// several bends and drift under a bridge before dissolving in the inlet.
function current(channel){
 let distance=0
 const path=channel.slice(1).map(([u,v,w],i)=>{
  const [x,z,r]=channel[i],dx=u-x,dz=v-z,len=hypot(dx,dz)
  distance+=len
  return {x,z,dx,dz,r,dr:w-r,len,end:distance,yaw:atan2(-dz,dx)}
 })
 return {path,distance}
}
const currents=[current(mainChannel),current(eastChannel)]
export function riverMotion(out,t,camera){
 for(const [k,{path,distance}] of currents.entries()){
  const [x,z]=falls[k]
  if(!camera||camera.sees(x,sea+3,z,6)){
   for(let i=0;i<15;i++){
    const f=(i*.61+t*1.59)%1,d=.047+.032*sin(i)
    out.push(['seaDrop',x+1.31*sin(i*2.33),sea+.14+2.91*f*(1-f),z+.96+f*.96,0,d,d*1.37,d,0])
   }
  }
  const n=k?21:53
  for(let i=0;i<n;i++){
   const s=(i*8.93+t*(.93+.167*sin(i*3.41)))%distance
   const p=path.find(q=>q.end>s)
   const f=1+(s-p.end)/p.len
   const off=(p.r+f*p.dr)*.71*sin(i*8.11)
   const u=p.x+f*p.dx+off*sin(p.yaw),v=p.z+f*p.dz+off*cos(p.yaw)
   if((camera&&!camera.sees(u,sea,v,.45))||shore(u,v)>-.32)continue
   const width=.183+.111*sin(t*2+i)
   out.push(['seaGlint',u,sea+.019,v,p.yaw,width,1,.025+width*.031,0])
  }
 }
}
