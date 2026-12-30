// A live perspective camera shares the aircraft's position in both renderers.
import {MeshBuilder} from './landscape.js'
import {groundY} from './valley.js'
import {eyeCamera} from './eyes.js'
import {hangar,airPosition,liftTime} from './flight.js'
const {sin,cos,PI,min,max,abs}=Math
const paints=[[255,181,42],[46,198,202],[234,82,61]]
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function droneMeshes(){
 const base=new MeshBuilder(),iron=[46,62,73],edge=[183,205,200]
 base.box(0,-.266,0,3.66,.122,1.32,iron)
 for(const d of [-1,1]){
   base.box(0,-.213,.635*d,3.71,.062,.064,edge)
   for(const k of [-1,1])base.box(1.19*k,-.692,.454*d,.102,.876,.102,iron)
 }
 const shells=paints.map((color,i)=>{
   const u=(i-1)*1.18
   for(let j=0;j<12;j++){
     const a=j*PI/6
     base.box(u+.491*sin(a),-.189,.491*cos(a),.215,.037,.05,color,0,a)
   }
   const m=new MeshBuilder()
   m.box(0,.155,0,.436,.088,.56,color)
   m.box(0,.215,-.052,.276,.045,.282,iron)
   for(const d of [-1,1]){
     m.box(.519*d,.111,.519,.169,.058,.17,color)
     m.box(.285*d,-.115,0,.11,.176,.54,iron)
     m.box(.285*d,-.108,.371,.061,.084,.264,edge)
     m.box(.142*d,-.165,-.021,.049,.215,.054,iron)
     m.box(.142*d,-.278,-.02,.066,.047,.572,edge)
   }
   return m.build('airShell'+i)
 })
 return [base.build('airDeck'),...shells]
}
// Blend the high points of adjacent terrain cells. The camera starts to
// rise before a ridge, instead of jumping when it reaches a vertical wall.
const levels=new Map()
function clearance(x,z){
 const key=x*512+z
 if(!levels.has(key)){
   let high=-4.5
   for(const i of [-2,0,2])for(const j of [-2,0,2])high=max(high,groundY(x+i,z+j))
   if(abs(x)<=12&&abs(z)<=12)high=max(high,0)
   if(abs(x)<=48&&z<=-10&&z>=-27)high=max(high,7)
   levels.set(key,high)
 }
 return levels.get(key)
}
function flightFloor(x,z){
 const u=Math.floor(x/4)*4,v=Math.floor(z/4)*4,a=(x-u)/4,b=(z-v)/4
 const row=y=>clearance(u,y)*(1-a)+clearance(u+4,y)*a
 return row(v)*(1-b)+row(v+4)*b
}
export function aircraftPose(f,t){
 const {x,z}=airPosition(f,t),pad=hangar[f.id]
 const up=smooth(min(t-f.launched,(f.dockAt??Infinity)-t)/liftTime)
 const height=flightFloor(x,z)+f.altitude
 const y=pad.y+(height-pad.y+.076*sin(t*.0038))*up
 return {x,y,z,a:f.yaw+PI,up}
}
export function flightCamera(f,t,w,h){
 const {x,y,z,up}=aircraftPose(f,t)
 const {yaw,pitch,zoom}=f
 if(f.fpv)return eyeCamera({x,z,eye:y-.22},{yaw,pitch,zoom},w,h,false)
 const distance=4.85+1.65*up
 const tilt=pitch+.145,back=cos(tilt)*distance
 return eyeCamera({x:x+back*sin(yaw),z:z+back*cos(yaw),eye:y+distance*sin(tilt)},
   {yaw,pitch,zoom:min(zoom,2.15)},w,h,false)
}
export function drawDrones(g,t,pose,viewing){
 const f=g.fleet?.flight
 const home=hangar[1]
 pose('airDeck',home.x,home.z,0,1,home.y)
 for(const [i,pad] of hangar.entries()){
   const flying=f?.id===i
   const {x,y,z,a=0,up=0}=flying?aircraftPose(f,t):pad
   if(!(flying&&viewing&&f.fpv)){
     const s=.61+.236*up
     pose('baseDrone',x,z,a,s,y)
     pose('airShell'+i,x,z,a,s,y)
     for(let j=0;j<4;j++){
       const angle=a+PI*(.25+j*.5),spin=flying?t*.029*(j%2?1:-1):0
       pose('baseRotor',x+s*.734*sin(angle),z+s*.734*cos(angle),angle+spin,s,y+s*.161)
     }
   }
   if(flying&&f.shot){
     for(const delay of [0,155]){
       const k=(t-f.shot.at-delay)/346
       if(k>=0&&k<=1)pose('offd939',x+(f.shot.x-x)*k,z+(f.shot.z-z)*k,a,.127,y+(f.shot.y-y)*k)
     }
   }
 }
}
