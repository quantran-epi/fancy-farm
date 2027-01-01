import {links,track,wire,gridY,lowerY,lowerShift,lowerRim,gunBays,inward,towers,segments,lanes,threat,postFor,climber,lockMs,burstRounds} from './defense.js'
import {activeOrder,stationDuty,walked,sentries,handlers,isHandler,onWatch,uniform} from './watch.js'
import {lookout} from './patrol.js'
import {afterDark,securityLoad} from './power.js'
import {reach,guardArms,smooth} from './rig.js'
const {sin,cos,atan2,PI,hypot,min,max}=Math
const road=segments(track),fence=segments(wire)
// Ordinary timber rail on the garden side. Only the outer mesh draws power.
export const rail=segments(inward(2.06)),gateIndex=11
const circuit=road.at(-1).start+road.at(-1).length
// `fort` is set once the sculpted wall has arrived. Its parts share one
// origin. Until then, and without WebGL, the timber rampart stands in.
export const fortParts=['fortWest','fortSouth','fortEast','fortDeck','fortQuay','fortPave']
export function ramparts(put,fort=false){
 if(fort)for(const id of fortParts)put(id,0,0)
 else{
   for(const l of links)put('stakeRow',l.x,l.z,l.length,l.a,0,1,1)
   for(const l of road)put('rampartDeck',l.x,l.z,l.length,l.a,-.002,1,1)
   // Square corner landings close the mitres of the planked boardwalk.
   for(const i of [27,41])put('rampartDeck',track[i].x,track[i].z,1.856,0,.006,1,1)
 }
 for(const [i,l] of rail.entries()){
   if(i!==gateIndex)put(fort?'fortFence':'fence',l.x,l.z,l.length/1.803,l.a,0,.82,.72)
 }
 for(const [i,l] of fence.entries()){
   put('razorWire',l.x,l.z,l.length,l.a,gridY,1,1)
   if(i%4===2)put('voltSign',l.x+.05*sin(l.a),l.z+.05*cos(l.a),.74,l.a,gridY+.487)
   if(!fort){
     put('rampartDeck',l.x-.85*sin(l.a),l.z-.85*cos(l.a),l.length,l.a,lowerY,1,1)
     if(gunBays.includes(wire[i].index))put('rampartDeck',l.x+.45*sin(l.a),l.z+.45*cos(l.a),1.55,l.a,lowerY,1,1)
     else put('stakeRow',l.x,l.z,l.length,l.a,lowerY,1,.64)
   }
 }
 for(const p of wire)put('insulator',p.x,p.z,1,p.a,gridY)
 if(fort)for(const {x,z,a} of gunMounts)put('fortBunker',x,z,1,a,lowerY)
 for(const {x,z,a} of towers){
   put(fort?'fortFrame':'watchFrame',x,z,1,a)
   put(fort?'fortRoof':'watchRoof',x,z,1,a,3.889)
 }
}
const pointOn=(l,k)=>[l.x+k*cos(l.a),l.z-k*sin(l.a)]
function point(d){
 d=(d%circuit+circuit)%circuit
 const l=road.find(l=>l.start+l.length>d)??road.at(-1),k=d-l.start-l.length/2
 return pointOn(l,k)
}
export function walkRing(d,side=0){
 const [x,z]=point(d),p=point(d-.285),q=point(d+.285)
 const a=atan2(q[0]-p[0],q[1]-p[1])
 return {x:x+side*cos(a),z:z-side*sin(a),a}
}
// The left hand carries the light. The right keeps hold of the leads
// even during a hand signal. The light pass uses these exact offsets.
function handlerHands(p){
 const {action,lift:k,step,wave,sign}=p
 const lead=[.35,.76+.02*step,.25+.03*step],torch=[-.36,.84-.02*step,.30-.04*step]
 let target=lead,lamp=torch,angle=0
 if(action==='survey'){
   target=[.30,.72,.20];lamp=[-.34,1.07,.42];angle=.48*wave
 }else if(action==='scent'){
   target=[.408,.51,.649];lamp=[-.375,.46,.492];angle=.19*wave
 }else if(action==='sit'){
   target=[.40,1.42+.02*wave,.22];lamp=[-.37,.74,.26]
 }else if(action==='fan'||action==='release'||action==='alert'){
   target=[.54,1.06+.09*wave,.29];lamp=[-.38,.92,.36];angle=-sign*.47
 }else if(action==='whistle'||action==='return'){
   target=[.05,1.33,.38];lamp=[-.37,.74,.22]
 }else if(action==='gather'){
   target=[.20,.62+.07*wave,.36];lamp=[-.22,.62+.07*wave,.34]
 }
 const move=(hand,to)=>hand.map((v,i)=>v+(to[i]-v)*k)
 return {lead:move(lead,target),torch:move(torch,lamp),angle:angle*k}
}
// One height for every lookout and dog handler, torches included.
const tall=.98
export function teamMember(out,i,p,base,step,t,visitor=false){
 const {x,z,a}=p,s=tall,y=base,c=cos(a),d=sin(a)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const body=(name,u,v,w,r=0,roll=0,k=1)=>out.push([name,...xyz(u,v,w),a+r,s*k,s*k,s*k,roll])
 body(uniform(i),0,0,0)
 if(p.lower)out.at(-1).lower=i
 else out.at(-1).crew=i
 if(i>=4)body('watchBadge',0,1.571,.464)
 const handler=!visitor&&isHandler(i)
 for(const sign of [-1,1])body('boot',sign*.161,.464,0,-PI/2,sign*step*.64)
 if(p.grips){
   for(const side of [-1,1])reach(out,p,y,s,side,p.grips(side),a,0,s*.372)
   return
 }
 if(!handler){
   guardArms(out,p,y,s,xyz,body,p.action,t)
   return
 }
 const hands=handlerHands(p)
 body('sidearm',-.313,.597,-.062)
 body('handTorch',...hands.torch,hands.angle)
 if(p.lit)body('torchGlass',...hands.torch,hands.angle)
 let grip
 for(const sign of [-1,1]){
   const pos=sign>0?hands.lead:hands.torch
   const hand=xyz(...pos)
   if(sign>0)grip=hand
   reach(out,p,y,s,sign,hand,a,0,s*.372)
 }
 return grip
}
function hound(out,p,t,moving,grip,alert,base=0){
 const {x,z,a,sit=0,scent=0,look=0,wag=0}=p,c=cos(a),d=sin(a),trot=moving?.75:.51*(p.adjust??0),stride=sin(t*11)*trot
 const s=.736,y=base+(alert?.025-.27*(1-cos(.625*stride)):-.139+.005*sin(t*2.6))
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const part=(name,u,v,w,yaw=0,r=0)=>out.push([name,...xyz(u,v,w),a+yaw,s,s,s,r])
 // Hips descend while the front paws stay planted. All joints, including
 // the lead attachment, follow the same rotated torso, even mid-sit.
 const bend=.55*sit,up=sin(bend),ahead=cos(bend)
 const joint=(v,w)=>[.46-.144*sit+(v-.46)*ahead+w*up,w*ahead-(v-.46)*up]
 part('hound',0,...joint(0,0),-PI/2,bend)
 const nod=.5+.5*sin(9*t)
 const neck=alert?.799+.025*sin(t*4)+.073*sit-(.359+.038*nod)*scent:.644+.018*sin(t*2)
 const turn=look+(.14+.21*scent)*sin(t*(scent?5:2))
 const nape=joint(neck,alert?.365+.105*sit+.225*scent:.462)
 part('houndHead',0,...nape,turn-PI/2,.126*sit-(.681+.098*nod)*scent)
 part('houndTail',0,...joint(.534,-.347),(.15+(moving?.295:0)+.62*wag)*sin(t*(moving?7:wag?13:2)))
 for(const side of [-1,1])for(const end of [-1,1]){
   const tilt=!alert?end*1.264:end<0&&sit?1.29*sit:side*end*stride*.625
   // Diagonal pairs trot. The pair in the air comes forward off the ground.
   const up=alert&&!(end<0&&sit)?.09*trot*max(0,side*end*cos(t*11)):0
   part('houndLeg',side*.132,...joint(.372,end*.26).map((v,i)=>i?v:v+up),-PI/2,tilt)
 }
 if(!grip)return
 const collar=xyz(0,...joint(.6,.28).map((v,i)=>(v+nape[i])/2)),mid=collar.map((v,i)=>(v+grip[i])/2-(i===1?(moving?.119:.046):0))
 for(const [from,to] of [[grip,mid],[mid,collar]]){
   const [x,y,z]=to.map((v,i)=>v-from[i])
   out.push(['lead',...from,atan2(-z,x),hypot(x,y,z),1,1,atan2(y,hypot(x,z))])
 }
}
// The clock follows time on duty. A meal or a break must not make the
// handler teleport ahead when returning to the same boardwalk.
// Opposite arcs leave over eleven metres between handlers, even if
// only one has been fed. Each team turns outward at both ends.
const span=circuit/2-13.5,pace=.86,turnAt=span/pace+5.7
const pauses=[[[6,2.6],[21,3.1]],[[10,2.6],[25,3.1]]]
// Rotate the starting exercise after each set. There is no reroll on load.
const drills=['survey','scent','sit','fan','whistle','gather']
function dogAway(r,id,t){
 return r.responder===id&&t>=r.stop-7200&&t<r.stop+11000
}
function patrolAction(b,t,id,clock,turn){
 const raid=b.raid,away=raid?.raiders.find(r=>dogAway(r,id,t))
 if(away)return t<away.stop+2300?'release':'return'
 if(raid&&threat(b,postFor(raid.sector),t))return 'alert'
 if(turn)return 'turn'
 if(!clock.watching)return 'walk'
 const stop=clock.phase<20?0:1
 const n=clock.cycle*2+stop
 return drills[(n+Math.floor(n/drills.length)+(id===5?3:0))%drills.length]
}
function drillStep(order,t,steps){
 const elapsed=(t-order.begin)/1000
 const phase=min(steps.length-1,Math.floor(elapsed/3))
 const age=elapsed-3*phase
 return {action:steps[phase],age,duration:3,lift:smooth(min(age,3-age)/.55),drill:true}
}
const exercises=['whistle','sit','scent','fan','gather']
const signals=['listen','scan','notes','signal','watch']
export function patrolPose(b,t,i=3){
 const east=i===5,clock=lookout(walked(b,t,i)/1000,40,pauses[+east])
 const sign=clock.cycle%2?-1:1
 const progress=min(span,clock.moving*pace)
 const d=(east?circuit/2:0)-.9+sign*(progress-span/2)
 const u=max(0,(clock.phase-turnAt)/(40-turnAt)),turn=u*u*(3-2*u)
 const p=walkRing(d),active=stationDuty(b,i,t).active
 const walking=active&&!clock.watching&&!u
 const action=active?patrolAction(b,t,i,clock,u):'rest'
 const [start,duration]=pauses[+east][clock.phase<20?0:1]
 const age=clock.phase-start
 const urgent=action==='alert'||action==='release'||action==='return'
 const lift=urgent?1:clock.watching?smooth(min(age,duration-age)/.48):0
 const wave=sin(clock.phase*4.8)
 const scan=action==='survey'?clock.scan:action==='fan'?.52*clock.scan:.14*clock.scan
 p.a+=(sign<0?PI:0)-sign*(turn*PI+scan)
 const order=activeOrder(b,onWatch(b,i,t),t)
 if(!b.raid&&order?.drill&&t>=order.begin){
   const phase=drillStep(order,t,exercises)
   const wave=sin((t-order.begin)*.0048)
   p.a+=sign*phase.lift*(phase.action==='scent'?.25:phase.action==='fan'?-.24:0)
   return {...p,d,sign,turn:0,...phase,walking:false,step:0,dir:sign,lit:afterDark(t),wave}
 }
 return {...p,d,sign,turn,walking,action,lift,wave,age,duration,lit:active&&afterDark(t),
   step:walking?sin(progress*9.6):0,dir:sign*cos(PI*turn)}
}
export const patrolDistance=(b,t,i)=>patrolPose(b,t,i).d
export function patrolFocus(b,t,i){
 const p=patrolPose(b,t,i)
 const lead=dogPose(p,2)
 return {x:(p.x+lead.x)*.5,z:(p.z+lead.z)*.5}
}
// Keep the whole formation in shot during their staggered about-turn.
// A fixed bearing and scale avoid oscillation at corners. Reserve room
// for the bottom controls, especially on a phone in landscape.
export function patrolCamera(b,t,i,w,h){
 const {x,z}=patrolFocus(b,t,i),yaw=i===3?-1.11:1.11,pitch=.88
 const bottom=h<500?134:w<600?172:122
 const unit=max(1,min(w/4.85,(h-bottom)/5.43,141))
 const along=(min(bottom/2,h*.185)/unit-.43*cos(pitch))/sin(pitch)
 return {x:x+sin(yaw)*along,z:z+cos(yaw)*along,yaw,pitch,unit}
}
export function dogPose(p,i){
 const u=min(1,max(0,(p.turn-[0,.17,.34][i])/.66))
 const {action,age,duration,sign}=p
 // Stagger the response, then recover formation before walking resumes.
 const k=smooth(min(age-.13*i,duration-age)/.46)
 const sit=action==='sit'?k:0
 const scent=action==='scent'&&i===2?k:0
 const fan=action==='fan'?k:0,gather=action==='gather'?k:0
 const back=action==='whistle'?k:0
 const d=p.d+sign*([1.19,1.54,2.33][i]-.26*gather+.12*scent)*cos(PI*u)
 const side=[-.27,.27,0][i]*(1+.54*fan)+[-.08,.10,-.35][i]*sin(PI*u)
 const q=walkRing(d,side),outward=i===1?1:-1
 q.a+=(sign<0?PI:0)+sign*outward*u*PI
 q.a+=sign*outward*(.42*fan+1.66*back)
 const look=sign*outward*(.62*fan+.92*back+.32*sit)-(action==='survey'?sign*.82*k:0)
 const adjust=(fan+back+gather+scent)*(1-k)*4
 return {...q,d,sit,scent,look,wag:back+.4*gather,adjust}
}
// Run along the planks, not across the fields. A dispatched dog stays
// attached to its original patrol roster, then rejoins the moving lead.
export function intercept(raid,id,dog,at,d){
 const r=raid?.raiders.find(r=>r.responder===id&&r.lane===dog+1)
 if(!r||!dogAway(r,id,at))return
 const elapsed=at-r.stop
 const start=road[lanes[raid.sector][r.lane].index].start
 const dest=start-.574
 const delta=(dest-d)%circuit
 const path=delta>circuit/2?delta-circuit:delta< -circuit/2?delta+circuit:delta
 const portion=min(1,1+elapsed/7200,(11000-elapsed)/8700)
 const p=walkRing(d+path*portion)
 if(portion===1)p.a+=.466*sin(elapsed*.009)
 else if((elapsed>2300)===(path>0))p.a+=PI
 return p
}
// Sweep between the outermost assigned lanes, then track a detected
// climber. The lookout, lamp mesh and projected beam share one bearing.
export const sightlines=towers.map((p,i)=>{
 const angles=lanes.filter((_,s)=>postFor(s)===i).flat().map(q=>atan2(q.x-p.x,q.z-p.z))
 return [min(p.a-.45,...angles),max(p.a+.45,...angles)]
})
// Post indices differ from roster IDs. Offset the routine and cadence at
// each tower. Radio and animation replay the same phase after a reload.
const towerRoutine=['scan','time','listen','shade','notes','signal','belt']
export function towerPose(b,post,now,state=stationDuty(b,sentries[post],now)){
 if(!state.active)return {action:'rest',lift:0}
 if(threat(b,post,now))return {action:b.armory.watch?'alert':'track',lift:1}
 const order=activeOrder(b,onWatch(b,sentries[post],now),now)
 if(order?.drill&&!b.raid)return drillStep(order,now,signals)
 if(order)return {action:'scan',lift:smooth(min(now-order.start,order.until-now)/550)}
 const age=(now-(b.team[sentries[post]].joined??b.watchStart))/1000
 const length=6.5+.43*post,elapsed=age+post*1.23
 const phase=elapsed%length,remaining=length-phase-1.6
 if(remaining<=0)return {action:'watch',lift:0}
 const index=(Math.floor(elapsed/length)+post*2)%towerRoutine.length
 const action=towerRoutine[index]
 return {action:action==='shade'&&afterDark(now)?'ear':action,lift:smooth(min(phase,remaining)/.58)}
}
function bearing(b,i,t,now){
 const p=towers[i],target=threat(b,i,now)
 if(target&&stationDuty(b,sentries[i],now).active){
   const aim=climber(b.raid,target,now)
   return atan2(aim.x-p.x,aim.z-p.z)
 }
 const [lo,hi]=sightlines[i]
 return lo+(hi-lo)*(.5+.5*sin(t*.338+i))
}
// One handler per half of the lower walk. Turn in place before
// walking back; the dog curves around its handler instead of cutting through.
const gallery=segments(inward(-.26))
const half=(gallery.at(-1).start+gallery.at(-1).length)/2
function alongGallery(d){
 const l=gallery.find(l=>l.start+l.length>=d)??gallery.at(-1)
 return pointOn(l,d-l.start-l.length/2)
}
function galleryPoint(d){
 const [x,z]=alongGallery(d),p=alongGallery(d-.36),q=alongGallery(d+.36)
 return {x,z,a:atan2(q[0]-p[0],q[1]-p[1])}
}
export function lowerPatrol(t,i){
 const phase=(max(0,t)+i*19)%72,back=phase>=36,age=phase%36
 const turn=smooth((age-32)/4),dir=back?-1:1
 const distance=(half-6)*min(1,age/32)
 const d=i*half+(back?half-3-distance:3+distance)
 const p=galleryPoint(d),dog=galleryPoint(d+dir*1.32*cos(PI*turn))
 const side=.43*sin(PI*turn)
 dog.x+=side*cos(dog.a);dog.z-=side*sin(dog.a)
 p.a+=(back?PI:0)+dir*PI*turn
 dog.a+=(back?PI:0)+dir*PI*turn
 return {p,dog,step:sin(distance*9.6)*smooth(age/.4)*smooth((32-age)/.4)}
}
const outer=segments(lowerRim)
export const gunMounts=gunBays.map(i=>{
 const {x,z,a}=outer[i]
 return {x:x+.59*sin(a),z:z+.59*cos(a),y:lowerY+.99,a}
})
export function gunPose(g,i,now){
 const {x,y,z,a}=gunMounts[i],p=g.power,b=g.guard
 const run=p.turretRun,live=run?.index===i&&securityLoad(p,now).turret
 const target=live&&b.raid?.raiders.find(r=>r.start===run.target)
 const fired=target?.result==='turret',age=fired?now-target.hit:Infinity
 const ready=p.turrets?.[i]&&!p.cut&&b.armory.rounds>=burstRounds
 const down=ready?-.096:-.489
 const rest={x,y,z,yaw:a,pitch:down,kick:0,ready}
 if(!target||target.hit!=null&&!fired)return rest
 const q=climber(b.raid,target,min(now,target.hit??now))
 if(!q)return rest
 const dx=q.x-x,dz=q.z-z,dy=(q.aimY??q.y+.761)-y
 const lift=smooth(min((now-run.start)/lockMs,(run.until-now)/1150))
 const turn=atan2(dx,dz)-a
 const yaw=a+atan2(sin(turn),cos(turn))*lift
 const pitch=down+(atan2(dy,hypot(dx,dz))-down)*lift
 const kick=age>=0&&age<burstRounds*145?(.5+.5*cos(2*PI*age/145))**2:0
 return {x,y,z,yaw,pitch,kick,q,ready}
}
function machineGun(out,g,i,now){
 const {x,y,z,yaw,pitch,kick,ready}=gunPose(g,i,now),a=gunMounts[i].a
 out.push(['hillMount',x,y,z,a,.78,.78,.78,0])
 const dx=sin(yaw)*cos(pitch),dy=sin(pitch),dz=cos(yaw)*cos(pitch)
 const recoil=.104*kick
 out.push(['hillTwin',x-dx*recoil,y-dy*recoil,z-dz*recoil,yaw-PI/2,.78,.78,.78,pitch])
 out.push([ready?'o49c8cf':'o4c5367',x+.422*sin(a),y-.287,z+.422*cos(a),a,.068,.068,.068,0])
 if(kick>.1)for(const d of [-1,1]){
   const f=1.226-recoil,s=.184*kick
   out.push(['offd939',x+dx*f+d*.194*cos(yaw),y+dy*f,z+dz*f-d*.194*sin(yaw),yaw,s,s,s,0])
 }
}
// Separate uniformed detail, not copies of the named guards on the radio.
export function lowerWatch(out,g,t,now){
 const relief=8*lowerShift(g.guard,now)
 for(const i of [0,1]){
   const {p,dog,step}=lowerPatrol((now-g.guard.watchStart)/1000,i)
   const lead=teamMember(out,handlers[i]+relief,{...p,lower:true,lift:0,step},lowerY,step,t)
   hound(out,dog,t+i,true,lead,true,lowerY)
 }
 for(const [i,id] of sentries.entries()){
   // Target the back corners of the breech, after both depression and recoil.
   const {x,y,z,yaw,pitch,kick}=gunPose(g,i,now),c=cos(yaw),s=sin(yaw)
   const d=.38+.104*kick,u=d*cos(pitch)
   const grips=side=>[x-u*s+side*.243*c,y-d*sin(pitch),z-u*c-side*.243*s]
   teamMember(out,id+relief,{x:x-.76*s,z:z-.76*c,a:yaw,lower:true,grips},lowerY,0,t)
 }
}
export function watchParty(out,g,t,now,cutaway=-1,greet=null,guests=[],fort=false,kien=null){
 const gate=rail[gateIndex]
 let slide=kien?.stage==='yard'?smooth((1.45-hypot(kien.x-gate.x,kien.z-gate.z))/.82):0
 for(const p of guests)if(!p.indoor&&p.action==='walk')slide=max(slide,smooth((1.25-hypot(p.x-gate.x,p.z-gate.z))/.62))
 const offset=slide*gate.length
 out.push([fort?'fortFence':'fence',gate.x-offset*cos(gate.a),0,gate.z+offset*sin(gate.a)-.10,gate.a,gate.length/1.803,.72,.82,0])
 const b=g.guard,raid=b.raid,{lamps}=securityLoad(g.power,now)
 for(const [i,p] of towers.entries()){
   machineGun(out,g,i,now)
   if(i===cutaway)continue
   const id=onWatch(b,sentries[i],now),state=stationDuty(b,sentries[i],now),sweep=bearing(b,i,t,now)
   const pose=towerPose(b,i,now,state)
   if(state.active){
     const shot=raid?.raiders.find(r=>r.result==='tower'&&postFor(raid.sector)===i&&now>=r.hit&&now-r.hit<400)
     const guard={...p,...pose,a:sweep,kick:shot?Math.exp((shot.hit-now)/90):0}
     if(pose.drill){
       const order=activeOrder(b,id,now),age=(now-order.begin)*.001
       const face=atan2(-p.x,-p.z),turn=smooth(min(age-7.6,14.6-age)/1.33)
       guard.a+=atan2(sin(face-sweep),cos(face-sweep))*turn
     }
     teamMember(out,id,greet&&!pose.drill?greet(id,guard):guard,2.125,0,t)
   }
   const lamp=[p.x+.803*sin(p.a),2.766,p.z+.803*cos(p.a),lamps[i]?sweep:p.a,1,1,1,0]
   out.push(['sweepLamp',...lamp])
   if(lamps[i])out.push(['beamLens',...lamp])
 }
 for(const id of handlers){
   const p=patrolPose(b,now,id),s=stationDuty(b,id,now)
   const lead=onWatch(b,id,now)
   const grip=s.active?teamMember(out,lead,p,.045,p.step,t):null
   for(let i=0;i<3;i++){
     const dog=dogPose(p,i),sent=intercept(raid,id,i,now,dog.d)
     const first=out.length
     hound(out,sent??dog,t+i+id,p.walking||!!(s.active&&p.turn)||!!sent,sent?null:grip,s.active||!!sent)
     if(s.active)for(let j=first;j<out.length;j++)out[j].handler=lead
   }
 }
}
// Both cameras use the same firing interval, mount and target. Drawing a
// tracer must never cause another shot or consume a second round.
export function watchTraces(g,now,emit,cutaway=-1){
 const raid=g.guard.raid
 if(!raid)return
 const i=postFor(raid.sector)
 const gun=gunPose(g,i,now)
 if(gun.kick>.22){
   const {x,y,z,yaw,pitch,q}=gun,f=1.16*cos(pitch)
   emit([x+sin(yaw)*f,y+sin(pitch)*1.16,z+cos(yaw)*f],[q.x,q.aimY??q.y+.761,q.z],true)
 }
 if(i===cutaway)return
 const p=towers[i]
 for(const r of raid.raiders){
   if(r.result!=='tower'||r.hit==null||now<r.hit||now-r.hit>540)continue
   const q=climber(raid,r,r.hit)
   if(q)emit([p.x,2.871,p.z],[q.x,q.aimY??q.y+.763,q.z],false)
 }
}
export function watchLight(pen,project,scale,g,t,now,cutaway=-1){
 const {fence,lamps}=securityLoad(g.power,now)
 const b=g.guard
 pen.save()
 if(fence){
   pen.fillStyle='#8affff'
   for(const p of wire){
     const [x,y]=project(p.x,gridY+.834,p.z)
     const r=max(1,scale*.033)
     pen.beginPath();pen.arc(x,y,r,0,2*PI);pen.fill()
   }
 }
 for(const [i,p] of towers.entries()){
   if(i===cutaway)continue
   const a=bearing(b,i,t,now)
   const x=p.x+.803*sin(p.a),z=p.z+.803*cos(p.a)
   if(lamps[i]){
     const [u,v]=project(x+.28*sin(a),2.98,z+.28*cos(a))
     const [dx,dy]=project(x+5.8*sin(a),-5.7,z+5.8*cos(a))
     const k=atan2(dy-v,dx-u),r=scale*1.04
     const light=pen.createLinearGradient(u,v,dx,dy)
     light.addColorStop(0,'#ffffd394');light.addColorStop(1,'#fff7a61f')
     pen.fillStyle=light;pen.beginPath();pen.moveTo(u,v)
     pen.lineTo(dx-r*sin(k),dy+r*cos(k));pen.lineTo(dx+r*sin(k),dy-r*cos(k));pen.fill()
     pen.fillStyle='#ffe29744';pen.beginPath();pen.ellipse(dx,dy,r,r*.63,0,0,2*PI);pen.fill()
     pen.fillStyle='#fffed5';pen.beginPath();pen.arc(u,v,max(1.7,scale*.11),0,2*PI);pen.fill()
   }
 }
 watchTraces(g,now,(a,b,turret)=>{
   const [u,v]=project(...a),[dx,dy]=project(...b)
   pen.strokeStyle=turret?'#ffe49b':'#ffd568';pen.lineWidth=turret?1.5:2
   pen.beginPath();pen.moveTo(u,v);pen.lineTo(dx,dy);pen.stroke()
 },cutaway)
 if(afterDark(now))for(const id of handlers){
   const p=patrolPose(b,now,id)
   if(!p.lit)continue
   const {torch:[lx,ly,lz],angle}=handlerHands(p)
   const c=cos(p.a+angle),d=sin(p.a+angle)
   const x=p.x+tall*(lx*cos(p.a)+lz*sin(p.a)+.281*d)
   const z=p.z+tall*(lz*cos(p.a)-lx*sin(p.a)+.281*c)
   const [u,v]=project(x,.045+tall*ly,z)
   const [dx,dy]=project(x+3.46*d,.06,z+3.46*c)
   const k=atan2(dy-v,dx-u),r=scale*.54
   const light=pen.createLinearGradient(u,v,dx,dy)
   light.addColorStop(0,'#fffbc2aa');light.addColorStop(1,'#fff9ac26')
   pen.fillStyle=light;pen.beginPath();pen.moveTo(u,v)
   pen.lineTo(dx-r*sin(k),dy+r*cos(k));pen.lineTo(dx+r*sin(k),dy-r*cos(k));pen.fill()
   pen.fillStyle='#fff5a757';pen.beginPath();pen.ellipse(dx,dy,r,r*.56,0,0,2*PI);pen.fill()
   pen.fillStyle='#fffed7';pen.beginPath();pen.arc(u,v,max(1.7,scale*.085),0,2*PI);pen.fill()
 }
 pen.restore()
}
