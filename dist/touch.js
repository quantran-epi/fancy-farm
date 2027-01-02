// Finger taps use the visible model at this pixel. Work in the model's
// local millimetres, sharing the packed vertices with both renderers.
import {towers} from './defense.js'
import {gunMounts} from './watch-scene.js'
import {sentries,onWatch} from './watch.js'
import {pondId} from './herds.js'

const {sin,cos,abs,hypot,max}=Math
export function touchRay(cam,u,v){
 const dx=u/cam.focal-cam.hw,dy=v/cam.focal-cam.hh
 const along=cam.cp-dy*cam.sp
 return [dx*cam.cy-along*cam.sy,-dy*cam.cp-cam.sp,-dx*cam.sy-along*cam.cy]
}
export function intersection(cam,ray,o,mesh,buffer,limit){
 const [ptr,n,count,block]=mesh
 const mem=block?.buffer??buffer
 const data=new Int16Array(mem,ptr,n*6),faces=new Uint16Array(mem,ptr+n*12,count*3)
 const [,x,y,z,a,s,h,w,r]=o
 const c=cos(a),d=sin(a),l=cos(r),m=sin(r)
 const local=(u,v,k)=>{
   const f=c*u-d*k
   return [1000*(l*f+m*v)/s,1000*(l*v-m*f)/h,1000*(d*u+c*k)/w]
 }
 const [ox,oy,oz]=local(cam.x-x,cam.eye-y,cam.z-z)
 const [dx,dy,dz]=local(...ray)
 // Two-sided Möller–Trumbore. Do not allocate a vector per triangle.
 for(let i=0;i<faces.length;i+=3){
   const a=6*faces[i],b=6*faces[i+1],c=6*faces[i+2]
   const x=data[a],y=data[a+1],z=data[a+2]
   const ax=data[b]-x,ay=data[b+1]-y,az=data[b+2]-z
   const bx=data[c]-x,by=data[c+1]-y,bz=data[c+2]-z
   const px=dy*bz-dz*by,py=dz*bx-dx*bz,pz=dx*by-dy*bx
   const det=ax*px+ay*py+az*pz
   if(abs(det)<1e-7)continue
   const tx=ox-x,ty=oy-y,tz=oz-z
   const u=(px*tx+py*ty+pz*tz)/det
   if(u<0||u>1)continue
   const qx=ty*az-tz*ay,qy=tz*ax-tx*az,qz=tx*ay-ty*ax
   const v=(dx*qx+dy*qy+dz*qz)/det
   if(v<0||u+v>1)continue
   const k=(bx*qx+by*qy+bz*qz)/det
   if(k>.06&&k<limit)limit=k
 }
 return limit
}
const action={
 cottage:'home',redBarn:'visitBarn',barnHour:'visitBarn',barnMinute:'visitBarn',weatherCock:'weather',
 crewHouse:'lodge',warehouse:'warehouse',storeLeft:'warehouse',storeRight:'warehouse',
 mill:'station-0',blades:'station-0',oven:'station-1',mixer:'station-2',kettle:'station-3',
 gunCabinet:'armory',ammoCase:'armory',logs:'hearth',novel:'book',coffee:'meal',serving:'meal',
 dock:'fish',winch:'drop',riverPlant:'hydro',summitDeck:'summit',lamp:'lights',
 airDeck:'drones',baseDrone:'drones',baseRotor:'drones',apple:'fruit',cherry:'wood',tree:'wood',oak:'wood',fir:'wood',
 razorWire:'guard',stakeRow:'guard',fortWest:'guard',fortSouth:'guard',fortEast:'guard',fortDeck:'guard',fortQuay:'guard',
 fortHouse:'home',fortBarn:'visitBarn',fortLodge:'lodge',fortKitchen:'cookhouse',fortStore:'warehouse',fortMill:'station-0',fortBlades:'station-0',fortLook:'summit',fortLamp:'lights',
 fortPosts:'animals',fortGate:'animals',insulator:'guard',voltSign:'power',
 bodyguard:'bodyguard',steward:'steward',chef:'chef'
}
function interior(x,y,z){
 if(z>3.68&&abs(x)<.97&&y<2.68)return 'door'
 if(y<.09||y>2.86)return
 if(x>4.34&&z< -2.34)return 'fridge'
 if(x>4.34&&z<.79)return 'wash'
 if(x< -4.44&&z> -1.62&&z<1.19)return 'hearth'
 if(x< -2.21&&z<-.62)return 'bed'
 if(x<-.23&&z< -2.67)return 'book'
 if(x<-.83&&z>2.22)return 'sofa'
 if(hypot(x+2.454,z-1.08)<.425)return 'radio'
 if(hypot(x+2.65,z-1.15)<1.25)return 'book'
 if(abs(x-3.16)<1.39&&abs(z-.59)<1.967)return 'meal'
}
export function touched(part,hit,b,now){
 const [name,x,,z]=part
 const point=(key,id=-1)=>({key,id})
 if(part.person!=null)return point('person',part.person)
 if(part.bed!=null)return point('plot',part.bed)
 if(part.handler!=null)return point('person',part.handler)
 if(['watchFrame','watchRoof','fortFrame','fortRoof'].includes(name)){
   const j=towers.findIndex(p=>p.x===x&&p.z===z)
   if(j>=0)return point('person',onWatch(b,sentries[j],now))
 }
 if(name==='hillMount'||name==='hillTwin'||name==='fortBunker'){
   const j=gunMounts.findIndex(p=>hypot(x-p.x,z-p.z)<.3)
   if(j>=0)return point('gunControl',j)
 }
 if(name==='sweepLamp'||name==='beamLens')return point('lights')
 if(name.startsWith('pup'))return point('dog')
 if(name.startsWith('cat'))return point('pet')
 if(name.startsWith('dairy')||name==='fodder')return point('herd',1)
 if(name.startsWith('pullet')||name==='cornmeal'||name==='eggs')return point('herd',0)
 if(name==='crewDoor')return point(x<0?'cookhouse':'lodge')
 if(name==='trough')return point('herd',z>3.4?0:1)
 if(name==='duck'||name==='duckHead')return point('herd',pondId)
 if(name.startsWith('rackGun'))return point('armory')
 if(name.startsWith('airShell'))return point('drones')
 if(name.startsWith('dish'))return point('meal')
 if(name.startsWith('loft_')&&x< -2.8&&z< -1.5)return point('terrace')
 if(['cabin','innerCabin','lounge','kitchen'].includes(name)){
   const key=interior(...hit)
   return key?point(key):null
 }
 return Object.hasOwn(action,name)?point(action[name]):null
}
export function fingerTarget(cam,u,v,sets,geo,buffer,radius,guard,now){
 const ray=touchRay(cam,u,v),[dx,dy,dz]=ray
 const length2=dx*dx+dy*dy+dz*dz
 let closest=24,part
 for(const set of sets)for(const o of set){
   const [name,x,y,z,,s,h,w]=o
   if(y< -1.7||abs(z)>14||abs(x)>14||!geo[name]||!s||!h||!w)continue
   const a=x-cam.x,b=y-cam.eye,c=z-cam.z
   const dot=(a*dx+b*dy+c*dz)/length2
   const r=radius(name)*max(abs(s),abs(h),abs(w))
   if(dot< -r||dot>closest+r||(a-dot*dx)**2+(b-dot*dy)**2+(c-dot*dz)**2>r*r)continue
   const k=intersection(cam,ray,o,geo[name],buffer,closest)
   if(k<closest){closest=k;part=o}
 }
 const floor=dy<-.01?-cam.eye/dy:Infinity
 const pos=k=>[cam.x+k*dx,cam.eye+k*dy,cam.z+k*dz]
 const point=part&&touched(part,pos(closest),guard,now)
 return {point,depth:closest,ground:floor<closest+.27&&floor<13?pos(floor):null}
}
