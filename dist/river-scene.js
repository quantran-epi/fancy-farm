// River details use the same centre lines and water height as
// navigation, including the open reach behind the island.
import {mainChannel,eastChannel,northChannel} from './river.js'
import {shore,sea} from './coast.js'
const {sin,cos,atan2,hypot}=Math

// Distance along the flow, independent of frame rate. A fleck can cross
// several bends and pass the moorings before dissolving in the inlet.
function current(channel){
 let distance=0
 const path=channel.slice(1).map(([u,v,w],i)=>{
  const [x,z,r]=channel[i],dx=u-x,dz=v-z,len=hypot(dx,dz)
  distance+=len
  return {x,z,dx,dz,r,dr:w-r,len,end:distance,yaw:atan2(-dz,dx)}
 })
 return {path,distance}
}
const currents=[current(mainChannel),current(eastChannel),current(northChannel)]
export function riverMotion(out,t,camera){
 for(const [k,{path,distance}] of currents.entries()){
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
