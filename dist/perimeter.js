import {bases} from './outpost-sites.js'
import {floor} from './highlands.js'
const {sin,cos,atan2,abs,hypot,min,max}=Math
// Walk the two clear aisles between the equipment and the inner wall.
// Keep the observed patch of ground outside the wall, separate from the
// soldier. Old saves held the guard at that exterior contact point.
const lane=(i,side)=>bases[i].x+side*3.79
const postZ=(i,z)=>bases[i].z+min(2.79,max(.83,z-bases[i].z))
const outsideX=(i,side)=>bases[i].x+side*5.1
// Slots 2 and 3 are also
// the logistics and cover seats of the station's pickup.
export function perimeterPost(i,k,now){
 const b=bases[i],side=(k===2?1:-1)*b.driveSide
 const t=now*.001+7.33*i,cycle=t*.57+k*2.4
 return {x:lane(i,side),z:b.z+1.81+.96*sin(cycle),y:floor+b.h+.08,
   yaw:atan2(side*.24,cos(cycle)),side,step:sin(t*8+k)*abs(cos(cycle))}
}
export const ramp=n=>min(1,max(0,n))
export const contactName=q=>bases[q.target].squad[q.contact.slot]
export const contactPlace=q=>'rào '+(q.contact.side>0?'đông':'tây')+' M'+(q.target+1)+' · '+bases[q.target].name
// Lock only the walkers that actually closed both ends of this patrol lane.
// Other packs continue to roam. Their IDs are shared with the renderer.
export function surrounded(i,k,now,walkers){
 const post=perimeterPost(i,k,now),pack=[]
 for(const w of walkers){
   if((w.x-bases[i].x)*post.side<4.7||hypot(w.x-outsideX(i,post.side),w.z-post.z)>5.1||abs(w.y-floor-bases[i].h)>1.7)continue
   if(pack.some(p=>hypot(p.x-w.x,p.z-w.z)<.63))continue
   pack.push(w)
 }
 if(pack.length<3||!pack.some(w=>w.z<post.z-.55)||!pack.some(w=>w.z>post.z+.55))return null
 return {...post,slot:k,pack:pack.sort((a,b)=>a.z-b.z)}
}
export function releaseAt(q){
 return q.released??(q.arrival!=null?q.arrival+15000:q.until)
}
export function blockerPose(q,p,now){
 const c=q.contact,k=c.pack.indexOf(p),s=(now-q.at)*.001
 const f=ramp(s/2),out=ramp((now-releaseAt(q)-k*240)/3200)
 const dz=(k-(c.pack.length-1)/2)*1.02
 const x=p.x+f*(outsideX(q.target,c.side)+c.side*(.82-.12*min(2,abs(dz))+.12*sin(s*3+k)+out*2.35)-p.x)
 const z=p.z+f*(c.z+dz*(1+out*.45)-p.z)
 return {...p,x,z,y:p.y+(c.y-p.y)*f*.82,yaw:atan2(c.x-x,c.z-z)+Math.PI*out,bob:.046*abs(sin(s*4+k)),pitch:.14}
}
export function trappedPost(q,t){
 const c=q.contact,n=perimeterPost(q.target,c.slot,t)
 const f=ramp((t-releaseAt(q)-1300)/4100)
 const z=postZ(q.target,c.z)
 return {...c,x:n.x,y:n.y,z:z+(n.z-z)*f,yaw:f===1?n.yaw:c.side*Math.PI/2,
    step:f>0&&f<1?sin(t*.008):f*n.step}
}
