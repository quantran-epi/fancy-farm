// The rig faces +Z, the camera looks down -Z. Keep the head out of the
// near plane while letting arms and tools use their actual world positions.
import {playSpot,reach} from './rig.js'
import {withPet} from './life.js'
import {ladderPose} from './summit.js'
import {pen} from './yard-plan.js'
const {PI,sin,cos,acos,atan2,hypot,exp,min,max,abs}=Math
const seat=[3.121,-.704,0,1.48,.465]
const poses={
 eat:seat,coffee:seat,tidy:[4.337,-.985,PI/2,1.74,.58],
 novel:[-1.261,1.965,-.51,1.4,.82],radio:[-2.145,1.994,PI,1.44,.47],
 flame:[-4.087,.064,-PI/2,1.09,.65],
 sleep:[-4.121,-3.109,0,1.47,-.16],nap:[-3.446,2.832,PI/2,1.37,-.12],
 milk:[...pen.milk,1.04,.74],eggs:[...pen.eggs,1.06,.66],feedCow:[...pen.feedCow,1.07,.62],feedHen:[...pen.feedHen,1.07,.64]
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

// Source measurements use metres in Minh.blend. Rotate the shoulder and
// the hand together so the right fingers stay on the pack strap on a turn.
export function minhWalk(out,hero,y,s,step,t,grip=0,handle=null,radio=false){
 const {x,z,a}=hero,c=cos(a),d=sin(a)
 const roll=-.027*step,h=s*(1+.005*sin(t*3.9+x)),base=y-.026*s*step*step
 const point=(u,v,w)=>{
   const side=s*u*cos(roll)-h*v*sin(roll)
   return [x+c*side+d*w*s,base+s*u*sin(roll)+h*v*cos(roll),z-d*side+c*w*s]
 }
 const torso=['torso',x,base,z,a,s,h,s,roll]
 torso.glance=.059*sin(t*1.05)
 out.push(torso)
 for(const k of [-1,1]){
   const shoulder=point(k*.215,1.12,0)
   const palm=k<0?point(-.188,.977,.20):point(.318,.742+.033*step*step,.116-step*.187)
   if(k<0&&grip)for(let i=0;i<3;i++)palm[i]+=(handle[i]-palm[i])*grip
   reach(out,hero,y,s,k,palm,a,roll,.218*s,shoulder)
   if(k>0&&radio&&!grip){
     const size=s*.45/.89
     out.push(['minhRadio',palm[0]+s*(.053*d-.011*c),palm[1]+.032*s,
       palm[2]+s*(.053*c+.011*d),a+.247,size,size,size,.075+roll])
   }
   const u=k*.138*s
   const boot=['boot',x+c*u,base+.464*s,z-d*u,a-PI/2,s,s,s,k*step*.55]
   boot.side=k
   out.push(boot)
 }
}

export function firstBody(out,hero,s,y,stride,pitch,held=null){
 const {x,z,a}=hero,c=cos(a),d=sin(a)
 if(pitch>.35){
   out.push(['o7f5c42',x,y+.007,z,0,.38,.012,.36,0])
   out.push(['minhHem',x+d*.022*s,y,z+c*.022*s,a,1.08*s,s,s,-.024*stride])
 }
 for(const side of [-1,1]){
   const gait=side*stride,u=side*.138*s
   if(pitch>.35){
     const boot=['boot',x+c*u-d*.16*s,y+(.464-.026*stride*stride)*s,z-d*u-c*.16*s,a-PI/2,s,s,s,gait*.55]
     boot.side=side
     boot.down=true
     out.push(boot)
   }
   if(held&&side===(held==='time'?1:-1))continue
   if(pitch>.24||abs(stride)>.08){
     const w=.103-.205*gait
     const point=(u,v,f)=>[x+c*side*u*s+d*f*s,y+v*s,z-d*side*u*s+c*f*s]
     reach(out,hero,y,s*.76,side,point(.32,.688+.064*gait*gait,w),a-.56*side,0,.298*s,point(.228,1.12,-.294))
   }
 }
}

// An interrupted PWA update can leave an old index alongside a new mesh pack.
// Validate the paired byte ranges before touching the WASM heap.
export function validateVillage(spec,size,limit){
 let end=0
 const missing=new Set(['farmer','torso','sleeve','seated','angler','minhPack','minhCuff','minhGripR','minhGripL','minhThigh','minhShin','minhBoot','minhHem','minhRadio'])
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
     leg(parts,p,p.side??0,p.down)
     continue
   }
   if(id==='torso'||id==='angler'||id==='seated'){
     const sitting=id!=='torso'
     if(!eyes)bust(parts,p,!sitting,p.glance??0)
     if(sitting)parts.push(['angler',...p.slice(1)],['seated',...p.slice(1)])
     continue
   }
   if(id==='upperArm')p[0]='sleeve'
   if(id==='forearm')p[0]='minhCuff'
   if(id==='grip')p[0]=p.side<0?'minhGripR':'minhGripL'
   if(!eyes){
     if(id==='upperArm'||id==='forearm') {p[6]*=.7;p[7]*=.7}
     if(id==='grip') {p[5]/=1.55;p[6]/=1.48;p[7]/=1.5}
   }
   parts[next++]=p
 }
 for(let i=end;i<parts.length;i++)parts[next++]=parts[i]
 parts.length=next
}

// WebGL draws the dense sculpt once its pack arrives. Same joints, same pose.
// Until then, and on the CPU renderer, Minh keeps the light parts.
const dense=new Map(['farmer','torso','sleeve','angler','seated','minhPack','minhCuff','minhGripR','minhGripL',
 'minhThigh','minhShin','minhBoot','minhHem','minhRadio'].map(id=>{
   const name=id.replace(/^minh/,'')
   return [id,'npcMinh'+name[0].toUpperCase()+name.slice(1).toLowerCase()]
 }))
export function sculptMinh(parts,geo){
 if(!geo.npcMinhFarmer)return parts
 return parts.map(p=>{
   const id=dense.get(p[0])
   return id?Object.assign([id,...p.slice(1)],{pitch:p.pitch}):p
 })
}

function bust(parts,[,x,y,z,a,w,h,d,r],pack,glance){
 if(!pack)y-=.2*h
 parts.push(['torso',x,y,z,a,w,h,d,r])
 if(pack)parts.push(['minhPack',x,y,z,a,w,h,d,r])
 // Move the neck pivot with the coat's breathing and lateral sway.
 const neck=1.30*h,side=-neck*sin(r)
 parts.push(['farmer',x+cos(a)*side,y+neck*cos(r),z-sin(a)*side,a+glance,w,w,d,r*.55])
}

// Straight on the planted foot, folded while it swings. The heel lands first
// and the toes push off last.
export function knee(r,{lift,on,ease,push=null,land}){
 if(push==null){push=min(1,max(0,(-r-.16)/.24))*(1-lift);land=min(1,max(0,(r-.24)/.2))*(lift>.05?1:0)}
 return {r:r+.5*lift+.07*ease,bend:.05+1.5*lift+.16*ease+.34*push*on,foot:on*(-.42*lift-.5*push+.26*land)}
}
// How far the hips sink for this leg to touch the ground, in body heights.
export function sink(r,gait){
 const k=knee(.8*r,gait)
 return .5-.25*(cos(k.r)+cos(k.r-k.bend))
}
// A planted foot below sunken hips: two equal links meet at the knee, in front.
export function squat(r,{drop,low,back}){
 const ahead=.5*sin(.8*r)+back,down=.5-drop-low
 const fold=acos(min(1,hypot(ahead,down)/.5)),lean=atan2(ahead,down)
 return {r:lean+fold,bend:2*fold,foot:0}
}
// `gait` is set for a living walker: `lift` raises a swinging foot, `on` says
// how much of this is a walk, `ease` slackens the resting knee.
export function leg(parts,[,x,y,z,a,w,h,d,r],side,down,gait=null){
 // Retarget the shared .464 m hip to the .70 m seam on Minh's coat.
 y+=(.70-.464)*h
 r*=.8
 let bend=.34*max(0,sin(2*r)),foot=null
 if(gait)({r,bend,foot}=gait.r==null?knee(r,gait):gait)
 const shin=r-bend
 const move=(dist,angle)=>{
   const u=dist*h*sin(angle)
   x+=cos(a)*u
   y-=dist*h*cos(angle)
   z-=sin(a)*u
 }
 // The eyes sit in front of the hips. Keep the soles in place as the
 // knees come into view below the jacket.
 let thigh=r,length=.25
 if(down){
   const forward=.25*sin(r)+.16,drop=.25*cos(r)-.105
   y-=.105*h
   thigh=atan2(forward,drop)
   length=Math.hypot(forward,drop)
 }
 parts.push(['minhThigh',x,y,z,a,w*.85,h*length/.16,d*.85,thigh])
 move(length,thigh)
 parts.push(['minhShin',x,y,z,a,w*.82,h*.25/.14,d*.82,shin])
 move(.25,shin)
 parts.push(['minhBoot',x,y,z,a+.19*side,w,h*.2/.164,d,foot??shin*.28])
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
