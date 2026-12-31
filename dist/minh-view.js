// The rig faces +Z, the camera looks down -Z. Keep the head out of the
// near plane while letting arms and tools use their actual world positions.
import {playSpot,reach} from './rig.js'
import {withPet} from './life.js'
import {ladderPose} from './summit.js'
const {PI,sin,cos,atan2,exp,min,max,abs}=Math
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
 let tag='',time=0,last,manual=false
 return {
   reset(){tag='';last=null;manual=false},
   glance(){manual=true},
   track(id,pose,look,dt,follow=false,reduced=false){
     const [x,z,a,eye,pitch]=pose
     const fresh=tag!==id
     if(fresh){tag=id;time=0;manual=false}
     time+=dt
     const k=reduced||!last||time>.74?1:1-exp(-min(.15,dt)*8)
     if(!manual&&(follow||fresh||time<.8)){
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

// Use distance, never the number of rendered frames, to drive the stride.
// Only the arms and the eye height coast to rest. The collider stops at once.
export function footfall(){
 let weight=0,offset=0
 return {
   swing:0,
   reset(){this.swing=weight=offset=0},
   step(distance,phase,dt,reduced){
     const k=1-exp(-min(dt,.12)*18)
     weight+=(min(1,distance/max(.001,dt*2.1))-weight)*k
     if(weight<.001)weight=0
     this.swing=sin(phase)*weight
     offset=reduced?0:offset+(.016*weight*sin(2*phase)-offset)*k
     if(abs(offset)<.00004)offset=0
     return offset
   }
 }
}

export function firstBody(out,hero,s,y,stride,pitch,held=null){
 const {x,z,a}=hero,c=cos(a),d=sin(a)
 if(pitch>.35)out.push(['o7f5c42',x,y+.007,z,0,.38,.012,.36,0])
 for(const side of [-1,1]){
   const gait=side*stride,u=side*.161*s
   if(pitch>.35)out.push(['boot',x+c*u,y+.464*s,z-d*u,a-PI/2,s,s,s,gait*.55])
   if(held&&side===(held==='time'?1:-1))continue
   if(pitch>.24||abs(stride)>.08){
     const w=.19+.211*gait
     reach(out,hero,y,s,side,[x+c*side*.32+d*w,y+s*(.483+.081*gait),z-d*side*.32+c*w],a,0,.357*s)
   }
 }
}

// An interrupted PWA update can leave an old index alongside a new mesh pack.
// Validate the paired byte ranges before touching the WASM heap.
export function validateVillage(spec,size,limit){
 let end=0
 const missing=new Set(['farmer','torso','sleeve','seated','angler','minhPack','minhCuff','minhGripR','minhGripL','minhThigh','minhShin','minhBoot','minhRadio'])
 const seen=new Set()
 for(const [name,offset,n,f] of spec){
   if(seen.has(name)||offset!==end||!Number.isInteger(n)||n<1||n>65535||!Number.isInteger(f)||f<1)
     throw Error('Sai dữ liệu mô hình '+name)
   seen.add(name)
   missing.delete(name)
   end+=n*12+f*6
   if(end>limit)throw Error(name+' vượt vùng mô hình '+(end-limit)+' byte')
 }
 if(missing.size)throw Error('Thiếu mô hình '+[...missing].join(', '))
 if(end!==size)throw Error('Sai dung lượng mô hình '+(size-end)+' byte')
}

// Bind only Minh's part of the actor list. A serving chef may precede him
// in that range. Other rigs keep the stock limbs and the patient's head.
export function minhParts(parts,start=0,eyes=true){
 if(parts[start]?.[0]==='chef'){
   while(start<parts.length&&!['torso','angler'].includes(parts[start][0]))start++
 }
 const end=parts.length
 let next=start
 for(let i=start;i<end;i++){
   const p=parts[i],id=p[0]
   if(id==='sleepy'&&eyes)continue
   if(id==='boot'){
     leg(parts,p)
     continue
   }
   if(id==='torso'||id==='angler'||id==='seated'){
     const sitting=id!=='torso'
     if(!eyes)bust(parts,p,!sitting)
     if(sitting)parts.push(['angler',...p.slice(1)],['seated',...p.slice(1)])
     continue
   }
   if(id==='upperArm')p[0]='sleeve'
   if(id==='forearm')p[0]='minhCuff'
   if(id==='grip')p[0]=p.side<0?'minhGripR':'minhGripL'
   parts[next++]=p
 }
 for(let i=end;i<parts.length;i++)parts[next++]=parts[i]
 parts.length=next
}

function bust(parts,[,x,y,z,a,w,h,d,r],pack){
 parts.push(['torso',x,y,z,a,w,h,d,r])
 if(pack)parts.push(['minhPack',x,y,z,a,w,h,d,r])
 // Move the neck pivot with the coat's breathing and lateral sway.
 const neck=1.10*h,side=-neck*sin(r)
 parts.push(['farmer',x+cos(a)*side,y+neck*cos(r),z-sin(a)*side,a,w,w,d,r*.55])
}

function leg(parts,[,x,y,z,a,w,h,d,r]){
 const bend=.34*max(0,sin(2*r))
 const shin=r-bend
 const move=(dist,angle)=>{
   const u=dist*h*sin(angle)
   x+=cos(a)*u
   y-=dist*h*cos(angle)
   z-=sin(a)*u
 }
 parts.push(['minhThigh',x,y,z,a,w,h,d,r])
 move(.16,r)
 parts.push(['minhShin',x,y,z,a,w,h,d,shin])
 move(.14,shin)
 parts.push(['minhBoot',x,y,z,a,w,h,d,shin*.28])
}

// Device X and Y are fixed to the phone, even after a screen rotation.
export function gyroTurn(rate,degrees,ms){
 const {beta,gamma}=rate
 if(!Number.isFinite(beta)||!Number.isFinite(gamma)||!(ms>0&&ms<=110))return
 const a=degrees*PI/180,k=ms*PI/180000
 const clamp=v=>abs(v)<1.2?0:Math.max(-175,min(175,v))*k
 const dx=clamp(gamma*cos(a)-beta*sin(a)),dy=clamp(beta*cos(a)+gamma*sin(a))
 if(dx||dy)return [-dx,dy]
}

export function quietView(outing,a,fishing){
 if(outing==='salon')return a?.room==='tv'
 if(outing==='fish')return fishing==='wait'
 if(['deck','glass','lenses','coast','pond','terrace'].includes(outing))return true
 return outing==='routine'&&a&&!a.pending&&['nap','sleep','novel','coffee','eat','flame','pet','dog','lounge','spa','grill','screen'].includes(a.key)
}

// Angular size is derived from the actual station crown. Use the same
// projection as the binoculars, even in landscape or at high magnification.
export function sightedStation(cam,sites,ground){
 if(!cam)return -1
 let best=-1,error=1
 for(const [i,b] of sites.entries()){
   const [x,y,d]=cam.project(b.x,ground+b.h+4,b.z)
   if(d<1)continue
   const score=Math.hypot(x-cam.focal*cam.hw,y-cam.focal*cam.hh)/cam.focal*d/5.5
   if(score<error){best=i;error=score}
 }
 return best
}
