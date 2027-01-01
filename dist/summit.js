// Shared by the ladder mesh in tools/watch.py, pathfinding and the camera.
import {reach,smooth} from './rig.js'
const {PI,sin,cos,max,min}=Math
export const summit={x:-3.44,z:-3.35,height:3.72}
export const ladder=[summit.x,summit.z+1.1]
export const ascent=4.8
const deckZ=ladder[1]-1.14,eyeLevel=1.247
const directions=['Bắc','Đông Bắc','Đông','Đông Nam','Nam','Tây Nam','Tây','Tây Bắc']
// The optical axis passes through the same point whether the binoculars
// are up or down. Keep both focal lengths independent of the yard camera.
export function summitOptics(){
 let bare=1,glass=3,raised=false
 const look={yaw:.16-PI,pitch:.275,zoom:bare}
 return {
   look,
   raise(up){raised=up},
   magnify(factor){
     if(raised)glass=max(2,min(8,glass*factor))
     else bare=max(.86,min(1.65,bare*factor))
   },
   focus(dt,instant=false){
     const target=raised?glass:bare,diff=target-look.zoom
     if(!diff)return false
     look.zoom=instant||Math.abs(diff)<.003?target:target-diff*Math.exp(-dt*16)
     return true
   },
   position(){
     // Lean towards the rail when looking down, staying inside the posts.
     const lean=.14+.42*smooth((look.pitch-.38)/.83)
     return {x:summit.x-sin(look.yaw)*lean,z:deckZ-cos(look.yaw)*lean,eye:summit.height+.015+eyeLevel}
   },
   heading(){
     const angle=(Math.round(-look.yaw*180/PI)%360+360)%360
     return directions[Math.round(angle/45)%8]+' · '+angle+'°'
   }
 }
}
// Play the same motion in reverse on the way down. Each hand holds a
// stationary rung while the other hand reaches two steps higher.
export function ladderPose(age,yaw){
 const {x,z,height}=summit
 const step=max(0,min(12,(age-.24)*12/3.25))
 const land=smooth((age-3.49)/.71),turn=smooth((age-3.86)/.72)
 const raise=smooth((age-4.18)/.62),y=.015+step*.31+.072*sin(land*PI)
 const a=PI+(yaw-PI)*turn
 return {x,z:ladder[1]+(deckZ-ladder[1])*land,a,y,step,land,raise}
}
export function onLadder(out,age,t,yaw){
 const p=ladderPose(age,yaw)
 const {x,a,y,step,land,raise}=p,{height}=summit
 const s=.94,c=cos(a),d=sin(a)
 const xyz=(u,v,w)=>[x+c*u+d*w,y+v,p.z+c*w-d*u]
 const body=(id,u,v,w,angle=0,roll=0)=>out.push([id,...xyz(u,v,w),a+angle,s,s,s,roll])
 const breath=.009*sin(3.2*t)*raise
 body('torso',0,breath,0)
 const lens=.736+(eyeLevel-.736)*raise+breath
 for(const side of [-1,1]){
   const phase=(step+(side>0?1:0))%2
   const lift=sin(phase*PI)*(1-land)
   body('boot',side*.151,.436+.067*max(0,lift),0,-PI/2,.34*(1-land)+.303*lift)
   const rung=min(height+.71,.31*(step-phase+3+2*smooth(phase-.8))-.033)
   const palm=xyz(side*.243,lens-.06,.541)
   const grip=[x-side*.245,rung,p.z-.282]
   const hand=grip.map((v,i)=>v+(palm[i]-v)*land)
   reach(out,p,y,s,side,hand,a,0,.36)
 }
 if(land>.98)body('binoculars',0,lens,.605)
}
