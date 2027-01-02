// All times are real timestamps. Only numeric pose values cross a transition.
// No choice, elapsed time or camera state goes into a save or the radio roster.
import {meetingSpot,chefArrival,walkingPose} from './rally.js'
import {mai,femur,tibia,solveStep} from './mai-rig.js'
import {worker,smooth} from './rig.js'
import {duetFrame,drawPartner,drawFirstPerson,compression} from './duet.js'
const {sin,cos,atan2,PI,max,min}=Math
const mix=(a,b,k)=>a+(b-a)*k
const size=1
const lower=p=>.5*(1-cos(p.bend))+.121*p.approach+.081*p.recline
export const positions=[['near','Blowjob'],['turn','Doggy'],['face','Truyền thống'],['prop','Tựa tay'],['kneel','Quỳ cao'],['bridge','Nâng hông'],['hug','Ngồi ôm']]
export function appointment(g,t,path){
 const inbound=chefArrival(g,t,path)
 // Give the indoor walk its own pace. Keep the outdoor leg and door
 // crossing on the original route and leave all other NPCs untouched.
 const list=inbound.list
 let start=list.length-1
 while(start>0&&list[start-1].p[3]===1)start--
 const origin=list[start].t
 for(let i=start+1;i<list.length;i++){
   const [x,z]=list[i-1].p
   const distance=Math.hypot(list[i].p[0]-x,list[i].p[1]-z)
   list[i].t=list[i-1].t+Math.ceil(distance*1000/1.12)
 }
 inbound.end=list.at(-1).t
 inbound.indoorStart=origin
 return {inbound,mode:'wait',since:t}
}
// Drive both arms and both legs from one distance, independent of frame
// rate. In stance the foot travels backwards exactly as fast as the hip
// moves forwards. Only the free foot lifts and rolls through the step.
function arrival(route,t,p){
 const left=route.end-t,start=route.indoorStart??route.start
 const before=walkingPose(route,max(start,t-120)),after=walkingPose(route,min(t+120,route.end))
 const dx=after.x-before.x,dz=after.z-before.z
 if(Math.hypot(dx,dz)>.001)p.a=atan2(dx,dz)
 const turn=smooth(1-left/460)
 p.a+=atan2(sin(-p.a),cos(p.a))*turn
 const weight=smooth((t-start)/240)*(1-turn)
 const stride=.515,period=2*stride,stance=.54
 const phase=(t-start)*.001*1.12/(period*size)
 const step=weight*cos(2*PI*(phase+.008)),shift=weight*sin(2*PI*phase)
 const feet=[]
 const leg=femur+tibia
 let drop=0
 for(const k of [-1,1]){
   const u=phase+(k>0?.5:0),f=u-Math.floor(u)
   const air=max(0,(f-stance)/(1-stance))
   const ahead=weight*period*(stance/2-f+smooth(air))
   const lift=.061*weight*sin(PI*air)**2
   const foot=-.15*weight*sin(PI*air)*sin(2*PI*air)
   drop=max(drop,leg-Math.sqrt(leg*leg-ahead*ahead)-lift)
   feet.push({ahead,lift,foot})
 }
 drop+=.005*weight
 for(const foot of feet){
   Object.assign(foot,solveStep(foot.ahead,leg-drop-foot.lift))
 }
 return {...p,feet,step,drop,bow:.04+.035*weight,twist:.052*step,
   nod:-.106+.026*weight,glance:-.04*step,tilt:-.026*shift,sway:0}
}
export function choose(q,mode,t,quiet=false){
 if(!q||t<q.inbound.end||mode===q.mode||!positions.some(([key])=>mode===key))return false
 if(q.mode==='wait')q.enter=t+340
 q.from=sample(q,t,quiet)
 q.mode=mode;q.since=t
 return true
}
// Analytic damped spring. Store position and its quadrature at the last
// input, not the last rendered frame. Sampling never advances the gesture.
function spring(input,t,tissue=false){
 if(!input||t>=input.time+(tissue?850:560))return [0,0]
 const dt=max(0,t-input.time)/1000,decay=Math.exp(-(tissue?6:11)*dt)
 const angle=(tissue?19:29)*dt
 const c=cos(angle)*decay,s=sin(angle)*decay
 const x=tissue?input.follow:input.bounce,v=tissue?input.impulse:input.kick
 return [x*c+v*s,v*c-x*s]
}
// An input integrates only its positive travel. Store one sample; repeated
// reads, frame rate, sideways motion and holding a limit cannot add work.
export function climaxState(q,t){
 const elapsed=max(0,t-(q.heatAt??t))
 if(q.climaxAt!=null&&t-q.climaxAt<6000)return {level:1-smooth((t-q.climaxAt-500)/5500),spent:true}
 return {level:max(0,(q.heat??0)-elapsed*(q.depth<-.55?.00032:.00014)),spent:false}
}
export function directVisit(q,depth,side,now,quiet=false){
 if(!q||q.mode==='wait'||![depth,side].every(Number.isFinite))return false
 depth=min(1,max(-1,depth))
 if(Number.isFinite(now)){
   const previous=q.depth??0
   const change=compression(depth)-compression(previous),hit=max(0,change)
   if(depth!==previous){
     const state=climaxState(q,now)
     if(!state.spent){
       const work=.32*hit+.07*max(0,depth-previous)-.075*max(0,previous-depth)
       q.heat=max(0,state.level+work)
       q.heatAt=now
       if(q.heat>=1){
         q.climaxAt=now;q.heat=0
         const frame=!quiet&&q.enter!=null&&visitPose(q,now).pair
         q.burst=frame?{contact:frame.contact,axis:frame.axis}:null
       }
     }
   }
   const {depth:d=0,side:x=0,soft=d}=controls(q,now)
   const [bounce,v]=spring(q.input,now),[follow,speed]=spring(q.input,now,true)
   const kick=min(Math.sqrt(max(0,4-bounce*bounce)),v+1.6*hit)
   // Keep velocity through reversal. Releasing pressure gives a smaller,
   // opposite impulse, bounded by the same energy budget as compression.
   const bound=Math.sqrt(max(0,3-follow*follow))
   const impulse=max(-bound,min(bound,speed+1.7*hit+.58*min(0,change)))
   q.input=quiet?null:{time:now,depth:d,side:x,soft,bounce,kick,follow,impulse}
 }else q.input=null
 q.depth=depth
 q.side=min(1,max(-1,side))
 return true
}
// Time-based easing is independent of pointer frequency. In particular,
// a final drag always settles exactly, without oscillation or autoplay.
function controls(q,t){
 const {input,depth=0,side=0}=q
 if(!input||t>=input.time+160)return q
 const elapsed=max(0,t-input.time)
 const ease=ms=>1-(1-min(1,elapsed/ms))**3
 const u=ease(100)
 // Tissue relaxes a little later than the rigid joint, including on
 // quick reversals. The extra 60 ms never advances the gesture itself.
 return {mode:q.mode,depth:mix(input.depth,depth,u),side:mix(input.side,side,u),
   soft:mix(input.soft,depth,ease(160))}
}
function gaze(q,t){
 const {look}=q
 return look?mix(look.from,+look.down,smooth((t-look.time)/300)):0
}
export function lookDown(q,down,t,quiet=false){
 if(!q||q.mode==='wait')return false
 q.look={down,from:quiet?+down:gaze(q,t),time:t}
 return true
}
function stance({mode,depth=0,side=0,soft=depth},h,quiet){
 const prop=+(mode==='prop'),kneel=+(mode==='kneel')
 const bridge=+(mode==='bridge'),hug=+(mode==='hug')
 const turn=+(mode==='turn')+kneel,face=+(mode==='face')+prop+bridge+hug,near=+(mode==='near')
 const active=face+turn+near
 const wave=depth*active
 const breath=quiet?0:sin(1.72*h)
 return {
   gap:1.25-.775*near-.683*turn-.83*face-.073*wave,
   side,x:.006*breath+.054*side, yaw:PI*turn-.084*side,
   bend:1.14*active+.025*wave, bow:turn*(1.124+.067*wave)+near*(.205+.109*wave)-face*(1.315+.038*wave),
   nod:-.106-.58*near-.398*turn+.516*face+.092*wave-.31*near*max(0,wave),
   tilt:.018*breath+.06*side+.055*near*wave,glance:-.49*turn+.02*breath-.15*side,
   prop,kneel,bridge,hug,stride:0,approach:active,fold:turn,recline:face,pulse:wave,soft:soft*active,sway:breath,
   pitch:.167+.722*near+.665*turn+.915*face+.047*wave,
   eye:1.495-.103*near-.343*turn-.53*face-.032*wave,
   lean:.52*face+.061*turn-.01*wave
 }
}
function sample(q,t,quiet,frameMs=0){
 const h=max(0,(t-q.since)/1000)
 const p=stance(controls(q,t),h,quiet)
 // A slow frame can skip the entire first lobe. Display the missed crest
 // once, without retiming the gesture, the camera or the next impulse.
 const age=t-q.input?.time
 const missed=age>90&&age<420&&age-frameMs<45&&Math.abs(q.input.impulse)>.08
 const impact=missed?q.input.time+60:t
 p.bounce=quiet?0:spring(q.input,impact)[0]
 p.follow=quiet?0:spring(q.input,impact,true)[0]
 if(!q.from||h>=2.25)return p
 const w=smooth(h/2.25),lift=sin(PI*w)
 for(const key in p)if(key!=='follow'&&key!=='bounce')p[key]=mix(q.from[key],p[key],w)
 // Shift weight back while turning so that the two torsos stay clear.
 const turning=min(1,Math.abs(q.from.yaw-(q.mode==='turn'||q.mode==='kneel'?PI:0))/PI)*lift
 p.gap+=.33*turning
 p.lean-=.18*turning
 p.bow*=1-.78*turning
 p.eye+=.17*turning
 p.bend-=.12*turning
 p.stride+=.44*lift*sin(2*PI*w)
 return p
}
export const visitZoom=(w,h,frame)=>min(1,1.72*h/w)*(1+(frame?.pair?.close||0)*1.25)
export function visitPose(q,now,quiet=false,aspect=.5,frameMs=0){
 const {x,z}=meetingSpot
 if(now<q.inbound.end){
   const p=walkingPose(q.inbound,now),seen=p.indoor===1&&now>=q.inbound.start
   return {walk:seen?arrival(q.inbound,now,p):null,eye:[x,z,seen?atan2(p.x-x,p.z-z):0,1.48,.16]}
 }
 const p=sample(q,now,quiet,frameMs)
 if(q.enter!=null&&now>=q.enter){
   const pair=duetFrame(p,aspect,gaze(q,now))
   const age=(now-q.climaxAt)/1000
   if(!quiet&&q.burst&&age>=0&&age<.86)pair.burst={...q.burst,age}
   return {p,pair,eye:pair.eye}
 }
 // The camera remains at Minh's eye. Track the head joint through a turn,
 // and leave space for the hair above the eyes on landscape phones.
 const ahead=size*((mai.eyes-mai.hip)*sin(p.bow)+.028)
 const far=max(.12,p.gap-p.lean-ahead*cos(p.yaw))
 const height=.02+size*(mai.hip-lower(p)+(mai.eyes-mai.hip)*cos(p.bow))
 const horizontal=atan2(p.x+ahead*sin(p.yaw),far)
 const downward=atan2(p.eye-height,far)
 const margin=mix(.406,.228,smooth((aspect-.7)/1.1))
 const pitch=min(max(p.pitch,downward+.06),downward+margin)
 return {p,eye:[x,z-p.lean,PI-.54*horizontal,p.eye,pitch]}
}
// Emit through the normal chef rig. The separate evening mesh uses the
// same shoulders and wrists, with a fitted blouse, updo and lower shoes.
export function visitMai(out,frame,t,geo){
 if(frame.pair)return drawPartner(out,frame,t,geo)
 const p=frame.p,walk=frame.walk
 if(!p&&!walk)return
 const s=size,x=p?meetingSpot.x+p.x:walk.x,z=p?meetingSpot.z-p.gap:walk.z
 const drop=p?lower(p):walk.drop
 const i=out.length
 const {hold}=worker(out,x,z,walk?.a??p.yaw,.02-drop*s,s,t,false,'chef',walk?.step??p.stride)
 // Bring the hip joints in to the trouser seams.
 const a=out[i][4]
 for(const k of [-1,1]){
   const leg=out[i+(k<0?1:2)]
   leg[1]-=k*(.161-mai.halfHip)*s*cos(a);leg[3]+=k*(.161-mai.halfHip)*s*sin(a)
 }
 out[i].evening=true
 out[i].duet=p??walk
 for(const k of [-1,1]){
   const swing=walk?.step??0
   const side=k*mix(.229,.201,p?.fold??0)
   const up=.846+.047*swing*swing+(p ? .178*p.approach-.488*p.fold-.02*p.recline+.017*k*p.sway : 0)
   const f=.054+k*.153*swing+(p ? .185*p.approach+.261*p.fold-.442*p.recline : 0)
   hold(k,[side,up,f])
 }
}
export function visitHands(out,frame){
 if(frame.pair)drawFirstPerson(out,frame)
}
