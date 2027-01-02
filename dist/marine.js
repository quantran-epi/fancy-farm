// Animals come from fauna.bin.gz in metres, nose along +X. Both renderers rotate pitch before
// heading, so the nose, the spout and the tail follow the same diving arc.
import {MeshBuilder} from './landscape.js'
import {riverMotion} from './river-scene.js'
import {sea} from './coast.js'
const {PI,sin,cos,atan2,hypot,abs,max,min}=Math
const white=[196,208,210],foam=[128,152,160]
const smooth=v=>{const k=max(0,min(v,1));return k*k*(3-2*k)}

export function marineMeshes(){
 const meshes={}
 const add=(name,m)=>meshes[name]=m.build(name)
 const drop=new MeshBuilder()
 drop.blob(0,0,0,1,1,1,5,3,white);add('seaDrop',drop)
 const ring=new MeshBuilder()
 // Broken, uneven arcs that thin out to nothing.
 for(let i=0;i<96;i++){
  const w=j=>max(0,.5+.5*sin(j*PI/48*5+1.3*sin(j*PI/48*3)))*(.035+.02*sin(j*PI/48*17))
  const p=(j,r)=>[cos(j*PI/48)*r,0,sin(j*PI/48)*r]
  if(w(i)+w(i+1)<.012)continue
  ring.quad(p(i,1),p(i,1-w(i)),p(i+1,1-w(i+1)),p(i+1,1),foam)
 }
 add('seaRing',ring)
 // A torn streak of foam for bow waves and wakes.
 const streak=new MeshBuilder()
 streak.quad([-1,0,0],[0,0,1],[1,0,0],[.13,0,-1],foam)
 add('seaGlint',streak)
 return meshes
}

// A smooth circuit with the long, fast stretches going across the bay.
// Base every wake on the position at contact, never on the camera clock.
function swim(t,period,x,z,rx,rz){
 const speed=2*PI/period,a=speed*t
 const dx=rx*cos(a)*speed,dz=-rz*sin(a)*speed
 return [x+rx*sin(a),z+rz*cos(a),atan2(-dz,dx),hypot(dx,dz)]
}
function splash(out,x,z,age,s){
 if(age<0||age>1.42)return
 for(const delay of [0,.21]){
  const k=age-delay
  if(k<0||k>1.21)continue
  const r=(.27+1.02*k)*s
  out.push(['seaRing',x,sea+.024-.022*k**3,z,k,r,1,r*.81,0])
 }
 for(let i=0;i<11;i++){
  const a=2.4*i,u=age/(.46+.155*sin(i))
  if(u>=1)continue
  const r=s*(.23+.64*u),d=s*(.039+.046*(1-u))
  out.push(['seaDrop',x+cos(a)*r,sea+s*(3.51+1.12*sin(i))*u*(1-u),z+sin(a)*r,0,d,d*1.6,d,0])
 }
}
function porpoise(out,t,cx,cz,rx,rz,period,s){
 const path=time=>swim(time,period,cx,cz,rx,rz)
 const [x,z,a,v]=path(t)
 const age=t-Math.round(t*2/period)*period/2
 const jump=1.46*s-4.36*age*age
 const depth=-.48*s+.24*s*sin(t*3.17)
 const h=max(jump,-1.43*s+smooth((abs(age)-.82)/.46)*(depth+1.43*s))
 const k=smooth((1.19-abs(age))/.32)
 const tilt=atan2(-8.72*age,v)*k+.083*cos(t*3.17)*(1-k)
 if(h> -1.31*s)out.push(['dolphin',x,sea+h,z,a,s,s,s,tilt,t*6.3,1,0])
 const contact=Math.sqrt(1.46*s/4.36)
 for(const dt of [-contact,contact]){
  if(age<dt||age>dt+1.42)continue
  const [px,pz]=path(t-age+dt)
  splash(out,px,pz,age-dt,dt<0?s*.64:s)
 }
}
function whale(out,t,cx,cz,period,s){
 const age=t%period
 const [x,z,a]=swim(t-4.5,period*2,cx,cz,4.76,2)
 const up=smooth(age/2.2),down=smooth((age-5.4)/3.2)
 const h=-1.69+up*1.64-2.95*down+.052*sin(age*3)
 const tilt=.27*(1-up)-1.03*smooth((age-4.4)/3.26)
 if(age>8.8)return
 out.push(['whale',x,sea+h*s,z,a,s,s,s,tilt,t*1.7,1,0])
 // A broken bow wave spreads behind the whale as its back emerges.
 if(h>-.56){
  const radius=s*smooth((h+.56)*2.34)
  for(const k of [-1,1])for(let i=0;i<8;i++){
   const v=.97-i*.36+.04*sin(t*4+i)
   const w=k*(.648-.28*h+.084*i+.055*sin(i*2+t*3))
   const r=radius*(.147+.08*cos(t*3+i*4))
   out.push(['seaGlint',x+radius*(cos(a)*v+sin(a)*w),sea+.023,z+radius*(cos(a)*w-sin(a)*v),a+.19*k,r,1,r*.235,0])
  }
 }
 // The whale rolls forward under its flukes as it sounds.
 for(const [when,offset] of [[1.35,1],[7.76,-1.38]]){
  const [u,w,yaw]=swim(t-age+when-4.5,period*2,cx,cz,4.76,2)
  splash(out,u+cos(yaw)*offset*s,w-sin(yaw)*offset*s,age-when,s*1.36)
 }
 if(age<=2.1||age>=4.4)return
 for(let i=0;i<34;i++){
  const dt=age-2.1-i*.032
  if(dt<0||dt>1.18)continue
  const f=dt/1.18,ang=i*2.39996,r=s*(.062+.93*f*f)
  const d=s*(.063+.045*(1-f))
  const top=(.557+f*(1-f)*(7.2+sin(i)*2.34)-.65*f)*s
  out.push(['seaDrop',x+s*cos(a)+r*cos(ang),sea+top,z-s*sin(a)+r*sin(ang),0,d,d*(2.3-f),d,0])
 }
}
function paddle(out,t,x,z,s){
 const [u,v,a]=swim(t,23,x,z,1.53,.8)
 const h=.016+.039*sin(t*2)-.62*smooth((cos(t*.65)-.49)*2)
 if(h<-.35)return
 out.push(['seaTurtle',u,sea+h,v,a,s,s,s,.068*sin(t*1.5),t*2,.42,-.08])
 if(h>-.1)out.push(['seaRing',u,sea+.013,v,a,s*(.83+.055*cos(t*2)),1,s*.528,0])
}
export function sampleSea(out,t,camera){
 riverMotion(out,t,camera)
 const near=(x,z,r)=>!camera||camera.sees(x,sea,z,r)
 if(near(22,13,8)){
  porpoise(out,t,22.64,12.52,4.78,1.68,11,1.12)
  porpoise(out,t-1.29,22.64,12.63,4.58,1.79,11,.86)
 }
 if(near(18,-1,9)){
  paddle(out,t,17.66,-.24,1.18)
  paddle(out,t+.95,20.58,-.66,.76)
 }
 if(near(82,10,12)){
  whale(out,t,82.14,8.76,14,1.43)
 }
 if(near(46,12,11))whale(out,t+5.2,46,11.3,18,1.04)
 if(near(57,14,9))porpoise(out,t+1,57,13.9,4.8,2.36,12.4,1.18)
}
