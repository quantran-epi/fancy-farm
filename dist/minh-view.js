// The rig faces +Z, the camera looks down -Z. Keep the head out of the
// near plane while letting arms and tools use their actual world positions.
import {playSpot} from './rig.js'
import {withPet} from './life.js'
import {ladderPose} from './summit.js'
const {PI,sin,cos,atan2,exp,min,abs}=Math
const seat=[3.121,-.704,0,1.48,.465]
const poses={
 eat:seat,coffee:seat,tidy:[4.337,-.985,PI/2,1.74,.58],
 novel:[-1.261,1.965,-.51,1.4,.82],radio:[-2.145,1.994,PI,1.44,.47],
 flame:[-4.087,.064,-PI/2,1.09,.65],
 sleep:[-4.121,-3.109,0,1.47,-.16],nap:[-3.446,2.832,PI/2,1.37,-.12],
 milk:[-5.14,1.19,-.81,1.04,.74],eggs:[-4.94,3.39,3.065,1.06,.66],
 feedCow:[-4.74,2.49,-.84,1.07,.62],feedHen:[-5,3.47,-1.19,1.07,.64]
}
export function actionEye(key,hero,inside,target,side=0){
 if(poses[key])return poses[key]
 if(withPet(key)){
   const p=playSpot(inside,key)
   return [p.x,p.z,p.a,1.04,key==='dogBall'?.34:.55]
 }
 if(target)return [...target,['water','reap','sow','wood'].includes(key)?1.32:1.52,key==='fruit'?-.12:.68]
 return [hero.x,hero.z,side?side*PI/2:hero.a,1.08,.64]
}
export function climbEye(age,yaw){
 const {x,z,y,a,land}=ladderPose(age,yaw)
 return [x,z+.37*(1-land),a,y+1.247,-.18+.455*land]
}
const delta=a=>atan2(sin(a),cos(a))
// Only steer during a walk or the initial settling into a new pose.
// After that a swipe is free to look around without fighting auto-centre.
export function eyeRig(){
 let tag='',time=0,last
 return {
   reset(){tag='';last=null},
   track(id,pose,look,dt,follow=false,reduced=false){
     const [x,z,a,eye,pitch]=pose
     const fresh=tag!==id
     if(fresh){tag=id;time=0}
     time+=dt
     const k=reduced||!last||time>.74?1:1-exp(-min(.15,dt)*8)
     if(follow||fresh||time<.8){
       const blend=follow&&!reduced?1-exp(-min(dt,.16)*9):k
       look.yaw+=delta(a-PI-look.yaw)*blend
       look.pitch+=(pitch-look.pitch)*blend
       if(fresh)look.zoom=1
     }
     const pos=(v,key)=>follow||k===1?v:last[key]+(v-last[key])*k
     last={x:pos(x,'x'),z:pos(z,'z'),eye:pos(eye,'eye')}
     return last
   },
   walk(hero,eye,look,dt,reduced){
     if(tag&&tag!=='free'&&last&&!reduced){
       if(abs(last.eye-eye)>.015||Math.hypot(last.x-hero.x,last.z-hero.z)>.12){
         return this.track('rise',[hero.x,hero.z,look.yaw+PI,eye,.12],look,dt)
       }
     }
     tag='free'
     return last={x:hero.x,z:hero.z,eye}
   }
 }
}
