// All times are real timestamps. Only numeric pose values cross a transition.
// No choice, elapsed time or camera state goes into a save or the radio roster.
import {meetingSpot,chefArrival,walkingPose} from './rally.js'
import {reach,worker,smooth} from './rig.js'
const {sin,cos,atan2,PI,max,min}=Math
const mix=(a,b,k)=>a+(b-a)*k
const size=1.06
const lower=p=>.5*(1-cos(p.bend))+.121*p.approach+.081*p.recline
export const positions=[['near','Blowjob'],['turn','Doggy'],['face','Truyền thống']]
export function appointment(g,t,path){
 return {inbound:chefArrival(g,t,path),mode:'wait',since:t}
}
export function choose(q,mode,t,quiet=false){
 if(!q||t<q.inbound.end||mode===q.mode||!positions.some(([key])=>mode===key))return false
 q.from=sample(q,t,quiet)
 q.mode=mode;q.since=t
 return true
}
// Offset is a hand position, not a playback clock. A pointer release leaves
// the two characters at their last offset. Only breathing uses wall time.
export function directVisit(q,depth,side){
 if(!q||q.mode==='wait'||![depth,side].every(Number.isFinite))return false
 q.depth=Math.min(1,max(-1,depth))
 q.side=Math.min(1,max(-1,side))
 return true
}
function stance({mode,depth=0,side=0},h,quiet){
 const turn=+(mode==='turn'),face=+(mode==='face'),near=+(mode==='near')
 const active=face+turn+near
 const wave=depth*active
 const breath=quiet?0:sin(1.72*h)
 return {
   gap:1.25-.775*near-.683*turn-.83*face-.073*wave,
   x:.006*breath+.054*side, yaw:PI*turn-.084*side,
   bend:1.14*active+.025*wave, bow:turn*(1.124+.067*wave)+near*(.205+.109*wave)-face*(1.315+.038*wave),
   nod:-.106-.58*near-.398*turn+.516*face+.092*wave-.31*near*max(0,wave),
   tilt:.018*breath+.06*side+.055*near*wave,glance:-.49*turn+.02*breath-.15*side,
   stride:0,approach:active,fold:turn,recline:face,pulse:wave,sway:breath,
   pitch:.167+.722*near+.665*turn+.915*face+.047*wave,
   eye:1.495-.103*near-.343*turn-.53*face-.032*wave,
   lean:.52*face+.061*turn-.01*wave
 }
}
function sample(q,t,quiet){
 const h=max(0,(t-q.since)/1000)
 const p=stance(q,h,quiet)
 if(!q.from||h>=2.25)return p
 const w=smooth(h/2.25),lift=sin(PI*w)
 for(const key in p)p[key]=mix(q.from[key],p[key],w)
 // Shift weight back while turning so that the two torsos stay clear.
 const turning=min(1,Math.abs(q.from.yaw-(q.mode==='turn'?PI:0))/PI)*lift
 p.gap+=.33*turning
 p.lean-=.18*turning
 p.bow*=1-.78*turning
 p.eye+=.17*turning
 p.bend-=.12*turning
 p.stride+=.44*lift*sin(2*PI*w)
 return p
}
export const visitZoom=(w,h)=>min(1,1.72*h/w)
export function visitPose(q,now,quiet=false,aspect=.5){
 const {x,z}=meetingSpot
 if(now<q.inbound.end){
   const p=walkingPose(q.inbound,now),seen=p.indoor&&now>=q.inbound.start
   if(seen){
     const turn=smooth(1-(q.inbound.end-now)/420)
     p.a+=atan2(sin(-p.a),cos(p.a))*turn
     p.step*=1-turn
   }
   return {walk:seen?p:null,eye:[x,z,seen?atan2(p.x-x,p.z-z):0,1.48,.16]}
 }
 const p=sample(q,now,quiet)
 // The camera remains at Minh's eye. Track the head joint through a turn,
 // and leave space for the hair above the eyes on landscape phones.
 const ahead=size*(.708*sin(p.bow)+.028)
 const far=max(.12,p.gap-p.lean-ahead*cos(p.yaw))
 const height=.02+size*(.70-lower(p)+.708*cos(p.bow))
 const horizontal=atan2(p.x+ahead*sin(p.yaw),far)
 const downward=atan2(p.eye-height,far)
 const margin=mix(.406,.228,smooth((aspect-.7)/1.1))
 const pitch=min(max(p.pitch,downward+.06),downward+margin)
 return {p,eye:[x,z-p.lean,PI-.54*horizontal,p.eye,pitch]}
}
// Emit through the normal chef rig. The separate evening mesh uses the
// same shoulders and wrists, with a fitted blouse, updo and lower shoes.
export function visitMai(out,frame,t){
 const p=frame.p,walk=frame.walk
 if(!p&&!walk)return
 const s=size,x=p?meetingSpot.x+p.x:walk.x,z=p?meetingSpot.z-p.gap:walk.z
 const drop=p?lower(p):0
 const i=out.length
 const {hold}=worker(out,x,z,walk?.a??p.yaw,.02-drop*s,s,t,false,'chef',walk?.step??p.stride)
 // Bring the hip joints in to the trouser seams.
 const a=out[i][4]
 for(const k of [-1,1]){
   const leg=out[i+(k<0?1:2)]
   leg[1]-=k*.069*s*cos(a);leg[3]+=k*.069*s*sin(a)
 }
 out[i].evening=true
 if(p)out[i].duet=p
 for(const k of [-1,1]){
   if(walk){hold(k,[k*.29,.762,.076-k*.18*walk.step]);continue}
   const side=k*mix(.259,.201,p.fold)
   const up=.704+.186*p.approach-.526*p.fold-.012*p.recline
   const f=.087+.185*p.approach+.261*p.fold-.442*p.recline
   hold(k,[side,up+.017*k*p.sway,f])
 }
}
export function visitHands(out,frame){
 const p=frame.p
 if(!p)return
 const {x,z}=meetingSpot,actor={x,z,a:PI}
 const k=p.approach,chest=p.eye-.304
 for(const side of [-1,1]){
   const lift=.734+.201*k-.492*p.fold-.584*p.recline
   const width=.307-.136*k+.029*p.fold+.087*p.recline
   const forward=.128+.301*k+.07*p.fold+.445*p.recline
   const target=[x-side*width+p.x*k,lift+.022*side*p.sway,z-forward+.037*p.pulse]
   reach(out,actor,0,.66,side,target,PI-side*.77,.18*side,.31,[x-side*.241,chest,z-p.lean+.064])
 }
}
