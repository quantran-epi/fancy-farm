// Sculpt in local metres, nose along +X. Both renderers rotate pitch before
// heading, so the nose, the spout and the tail follow the same diving arc.
import {MeshBuilder} from './landscape.js'
import {riverMotion} from './river-scene.js'
import {sea} from './coast.js'
const {PI,sin,cos,atan2,hypot,abs,max,min}=Math
const ink=[17,40,60],white=[236,255,249],foam=[174,242,239]
const smooth=v=>{const k=max(0,min(v,1));return k*k*(3-2*k)}

// Closed, ridged fins. The web tapers from a thick leading edge to the tip.
function fin(m,rim,high,low,c){
 for(const [i,a] of rim.entries()){
  const b=rim[(i+1)%rim.length]
  m.tri(a,b,high,c);m.tri(b,a,low,c.map(v=>v*.87))
 }
}
function eyes(m,x,y,w,r){
 for(const s of [-1,1]){
  m.blob(x,y,s*w,r,r,r*.63,7,4,ink)
  m.blob(x+r*.36,y+r*.4,s*(w+r*.45),r*.32,r*.31,r*.2,5,3,white)
 }
}
function cetacean(large){
 const m=new MeshBuilder()
 const back=large?[42,69,100]:[37,96,142],side=large?[79,117,149]:[74,165,199]
 const groups=large?
   [[-2.5,.04,.06,.04],[-2.1,.04,.17,.16],[-1.34,.04,.36,.34],[-.62,0,.59,.55],[.24,-.04,.72,.67],
    [1,-.04,.72,.74],[1.7,-.09,.6,.66],[2.15,-.09,.43,.49],[2.4,-.03,.24,.33],[2.53,.02,.01,.01]]:
   [[-1.05,-.09,.045,.035],[-.79,-.034,.115,.092],[-.47,.02,.19,.166],[.04,.05,.285,.253],
    [.39,.047,.27,.24],[.62,.046,.21,.202],[.735,.018,.145,.15],[.78,-.02,.082,.091],
    [1,-.039,.055,.053],[1.065,-.041,.012,.008]]
 let prev
 for(const [x,y,r,w] of groups){
  const ring=Array.from({length:14},(_,i)=>[x,y+r*cos(i*PI/7),w*sin(i*PI/7)])
  if(prev)for(let i=0;i<14;i++){
   const j=(i+1)%14,h=cos((i+.5)*PI/7)
   const c=h>.52?back:h>-.18?side:h>-.6?[160,213,223]:white
   m.quad(prev[i],prev[j],ring[j],ring[i],c)
  }
  const end=x===groups[0][0]
  if(end||x===groups.at(-1)[0])for(const [i,a] of ring.entries()){
   const b=ring[(i+1)%14]
   m.tri([x,y,0],end?b:a,end?a:b,side)
  }
  prev=ring
 }
 const s=large?2.14:1
 const dorsal=large?-.4:-.08
 const at=(x,y,z=0)=>[(x+dorsal)*s,y*s,z*s]
 fin(m,[at(-.18,.19),at(-.14,.36),at(-.2,.53),at(-.044,.48),at(.2,.243)],
  at(-.03,.309,.064),at(-.03,.309,-.064),back)
 for(const sign of [-1,1]){
  const arm=(x,y,z)=>[s*x,s*y,sign*s*z]
  fin(m,[arm(.45,.01,.16),arm(.29,-.13,.5),arm(.015,-.2,.71),arm(-.1,-.215,.73),arm(.13,-.08,.199)],
    arm(.225,-.073,.394),arm(.21,-.177,.39),large?[106,160,182]:back)
  const tail=(x,z)=>[x*s-(large?.262:0),large?.04:-.09,s*z*sign]
  fin(m,[tail(-.87,0),tail(-1,.29),tail(-1.23,.49),tail(-1.19,.237),tail(-1.18,.073),tail(-1.106,0)],
   [s*-1.06-(large?.26:0),large?.133:-.039,sign*.149*s],[s*-1.061-(large?.26:0),large?-.05:-.144,sign*.17*s],back)
  if(large)for(let i=0;i<8;i++){
   const u=(i%4)*.18
   m.blob(.23+u,.5-.113*(i>>2),sign*(.428+.06*u+.118*(i>>2)),.063,.043,.044,5,3,[134,188,201])
  }
 }
 if(large){
  eyes(m,1.68,-.039,.644,.103)
  m.blob(1,.672,0,.102,.018,.121,7,3,ink)
  for(let j=-3;j<=3;j++)m.blob(1.05,-.732+.028*j*j,.18*j,.476,.025,.023,5,3,[178,209,211])
 }else eyes(m,.609,.059,.193,.051)
 return m
}
function turtle(){
 const m=new MeshBuilder()
 m.blob(.44,.084,0,.207,.164,.17,9,6,[128,192,98])
 eyes(m,.522,.146,.135,.047)
 m.blob(.594,.052,0,.078,.046,.103,6,4,[255,206,110])
 m.blob(0,-.025,0,.49,.138,.393,12,5,[252,198,100])
 m.blob(0,.03,0,.474,.225,.38,12,6,[68,102,52])
 m.blob(.02,.229,0,.201,.057,.15,6,4,[162,185,61])
 for(let i=0;i<8;i++){
  const a=i*PI/4
  m.blob(cos(a)*.279,.16,sin(a)*.222,.13,.065,.1,6,4,i%2?[117,166,60]:[140,182,63])
 }
 for(const k of [-1,1])m.blob(-.376,0,k*.242,.185,.046,.093,8,3,[95,152,84])
 return m
}
export function marineMeshes(){
 const meshes={}
 const add=(name,m)=>meshes[name]=m.build(name)
 add('dolphin',cetacean(false));add('whale',cetacean(true));add('seaTurtle',turtle())
 for(const k of [-1,1]){
  const paddle=new MeshBuilder()
  fin(paddle,[[.1,0,0],[.088,.021,k*.22],[-.128,-.01,k*.45],[-.21,-.016,k*.469],[-.109,0,k*.09]],
    [-.018,.059,k*.178],[-.04,-.044,k*.178],[115,179,94])
  add(k===1?'leftPaddle':'rightPaddle',paddle)
 }
 const drop=new MeshBuilder()
 drop.blob(0,0,0,1,1,1,5,3,white);add('seaDrop',drop)
 const ring=new MeshBuilder()
 for(let i=0;i<40;i++){
  if(i%10===0)continue
  const p=(n,r)=>[cos(n*PI/20)*r,0,sin(n*PI/20)*r]
  const w=.068+.034*sin(i*3.5)
  ring.quad(p(i,1),p(i,1-w),p(i+1,1-w),p(i+1,1),i%3?foam:white)
 }
 add('seaRing',ring)
 // Slivers of sunlight and the soft blue shape visible through clear water.
 const glint=new MeshBuilder()
 glint.quad([-1,0,0],[0,0,1],[1,0,0],[.13,0,-1],foam)
 add('seaGlint',glint)
 const shade=new MeshBuilder()
 for(let i=0;i<14;i++){
  const pt=j=>[cos(PI*j/7),0,sin(PI*j/7)]
  shade.tri([0,0,0],pt(i+1),pt(i),[25,136,163])
 }
 add('seaShade',shade)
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
 const r=s*(.24+.74*smooth((h+.47)/.46))
 if(h>-.55)out.push(['seaShade',x,sea+.008,z,a,r,1,r*.295,0])
 if(h> -1.31*s)out.push(['dolphin',x,sea+h,z,a,s,s,s,tilt])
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
 out.push(['whale',x,sea+h*s,z,a,s,s,s,tilt])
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
 out.push(['seaTurtle',u,sea+h,v,a,s,s,s,.068*sin(t*1.5)])
 for(const k of [-1,1]){
  const px=u+s*(cos(a)*.226+sin(a)*k*.247),pz=v+s*(cos(a)*k*.247-sin(a)*.226)
  out.push([k===1?'leftPaddle':'rightPaddle',px,sea+h+.016,pz,a+k*.44*sin(t*2),s,s,s,.23*cos(t*2)])
 }
 if(h>-.1)out.push(['seaRing',u,sea+.013,v,a,s*(.83+.055*cos(t*2)),1,s*.528,0])
}
// Keep glints in small visible shoals to bound mobile draw cost.
function glitter(out,t,x,z,rx,rz){
 for(let i=0;i<24;i++){
  const k=sin(t*1.54+4.72*i+x*.35)
  if(k<.4)continue
  const w=(k-.4)*.51
  out.push(['seaGlint',x+rx*sin(i*5.472)+.11*sin(t*.8+i),sea+.012,z+rz*cos(i*1.697),.15,w,1,w*.13,0])
 }
}
export function sampleSea(out,t,camera){
 riverMotion(out,t,camera)
 const near=(x,z,r)=>!camera||camera.sees(x,sea,z,r)
 if(near(22,13,8)){
  glitter(out,t,22.6,12.5,5.8,3.67)
  porpoise(out,t,22.64,12.52,4.78,1.68,11,1.12)
  porpoise(out,t-1.29,22.64,12.63,4.58,1.79,11,.86)
  porpoise(out,t-2.84,22.64,12.54,4.74,1.87,11,.95)
 }
 if(near(18,-1,9)){
  glitter(out,t,19.2,-.56,3.1,1.68)
  paddle(out,t,17.66,-.24,1.18)
  paddle(out,t+.95,20.58,-.66,.76)
  porpoise(out,t-1.86,21.26,-3.35,3.27,.82,10.3,.81)
 }
 if(near(82,10,12)){
  glitter(out,t,82,7.8,8.7,6.1)
  glitter(out,t,81.6,15.7,8.9,2.4)
  whale(out,t,82.14,8.76,14,1.43)
  whale(out,t+7,81.66,12.64,14,1.04)
 }
 if(near(46,12,11))whale(out,t+5.2,46,11.3,18,1.04)
 if(near(57,14,9))porpoise(out,t+1,57,13.9,4.8,2.36,12.4,1.18)
}
