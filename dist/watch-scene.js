import {links,track,wire,towers,segments,lanes,threat,postFor,climber} from './defense.js'
import {duty,walked,sentries,handlers,isHandler} from './watch.js'
import {lookout} from './patrol.js'
import {afterDark,securityLoad} from './power.js'
import {reach,guardArms,smooth} from './rig.js'
const {sin,cos,atan2,PI,hypot,min,max}=Math
const road=segments(track),fence=segments(wire)
const circuit=road.at(-1).start+road.at(-1).length
export function ramparts(put){
 for(const l of links)put('stakeRow',l.x,l.z,l.length,l.a,0,1,1)
 for(const l of road)put('rampartDeck',l.x,l.z,l.length,l.a,-.002,1,1)
 // Square corner landings close the mitres of the planked boardwalk.
 for(const i of [27,41])put('rampartDeck',track[i].x,track[i].z,1.856,0,.006,1,1)
 for(const [i,l] of fence.entries()){
   put('razorWire',l.x,l.z,l.length,l.a,0,1,1)
   put('insulator',wire[i].x,wire[i].z,1,l.a)
   if(i%4===2)put('voltSign',l.x,l.z,.74,l.a,.487)
 }
 for(const {x,z,a} of towers){
   put('watchFrame',x,z,1,a)
   put('watchRoof',x,z,1,a,3.889)
 }
}
function point(d){
 d=(d%circuit+circuit)%circuit
 const l=road.find(l=>l.start+l.length>d)??road.at(-1),k=d-l.start-l.length/2
 return [l.x+k*cos(l.a),l.z-k*sin(l.a)]
}
export function walkRing(d,side=0){
 const [x,z]=point(d),p=point(d-.285),q=point(d+.285)
 const a=atan2(q[0]-p[0],q[1]-p[1])
 return {x:x+side*cos(a),z:z-side*sin(a),a}
}
function teamMember(out,i,p,base,step,rest,eating,t){
 const {x,z,a}=p,s=.796,y=base+(rest?-.086:.024*Math.abs(step)),c=cos(a),d=sin(a)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const body=(name,u,v,w,r=0,roll=0,k=1)=>out.push([name,...xyz(u,v,w),a+r,s*k,s*k,s*k,roll])
 if(rest)body('campStool',0,.107,-.071)
 body('ranger'+[0,1,2,3,2,1][i],0,0,0)
 if(i>=4)body('watchBadge',0,1.571,.464)
 const handler=isHandler(i)
 for(const sign of [-1,1])body('boot',sign*.161,.464,0,-PI/2,rest?1.06:sign*step*.64)
 if(!handler&&!rest){
   guardArms(out,p,y,s,xyz,body,p.action,t)
   return
 }
 const bite=.5+.5*sin(t*3.1)
 const tray=.649+.266*bite,forward=.612-.066*bite
 if(handler){
   body('sidearm',-.313,.597,-.062)
   const torch=rest?[-.337,.523,.341]:[-.39,.814,.327]
   body('handTorch',...torch)
   if(p.lit)body('torchGlass',...torch)
 }
 const lead=eating?xyz(.231,tray+.054,forward-.041):rest?xyz(.266,.42,.254):xyz(.39,.73,.356)
 for(const sign of [-1,1]){
   const pos=eating?[sign*.231,tray+.054,forward-.041]:rest?[sign*.29,.529,.329]:
     [sign*.39,sign>0?.73:.814,sign>0?.356:.327]
   reach(out,p,y,s,sign,xyz(...pos),a,0,s*.372)
 }
 if(eating)body('buns',0,tray,forward,0,0,.474)
 return lead
}
function hound(out,p,t,moving,grip,alert=moving){
 const {x,z,a}=p,c=cos(a),d=sin(a),stride=moving?sin(t*11):0
 const s=.736,y=alert?.025+.024*Math.abs(stride):-.139+.005*sin(t*2.6)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const part=(name,u,v,w,yaw=0,r=0)=>out.push([name,...xyz(u,v,w),a+yaw,s,s,s,r])
 part('hound',0,0,0)
 part('houndHead',0,alert?.799+.028*sin(t*4):.644+.018*sin(t*2),alert?.365:.462,(alert&&!moving?.61:.148)*sin(t*2))
 part('houndTail',0,.534,-.347,moving?.445*sin(t*7):.15*sin(t*2))
 for(const side of [-1,1])for(const end of [-1,1])part('houndLeg',side*.132,.372,end*.26,-PI/2,alert?side*end*stride*.625:end*1.264)
 if(!grip)return
 const collar=xyz(0,.711,.312),mid=collar.map((v,i)=>(v+grip[i])/2-(i===1?(moving?.119:.046):0))
 for(const [from,to] of [[grip,mid],[mid,collar]]){
   const [x,y,z]=to.map((v,i)=>v-from[i])
   out.push(['lead',...from,atan2(-z,x),hypot(x,y,z),1,1,atan2(y,hypot(x,z))])
 }
}
// The clock follows time on duty. A meal or a break must not make the
// handler teleport ahead when returning to the same boardwalk.
// Opposite arcs leave at least nine metres between handlers, even if
// only one has been fed. Each team turns outward at both ends.
const span=circuit/2-9,pace=.86,turnAt=span/pace+5.7
const pauses=[[[6,2.6],[21,3.1]],[[10,2.6],[25,3.1]]]
export function patrolPose(b,t,i=3){
 const east=i===5,clock=lookout(walked(b,t,i)/1000,40,pauses[+east])
 const sign=clock.cycle%2?-1:1
 const progress=min(span,clock.moving*pace)
 const d=(east?circuit/2:0)-.9+sign*(progress-span/2)
 const u=max(0,(clock.phase-turnAt)/(40-turnAt)),turn=u*u*(3-2*u)
 const p=walkRing(d),active=duty(b,i,t).active
 p.a+=(sign<0?PI:0)-sign*(turn*PI+clock.scan)
 const walking=active&&!clock.watching&&!u
 return {...p,d,sign,turn,walking,lit:active&&afterDark(t),
   step:walking?sin(progress*9.6):0,dir:sign*cos(PI*turn)}
}
export const patrolDistance=(b,t,i)=>patrolPose(b,t,i).d
export function patrolFocus(b,t,i){
 const p=patrolPose(b,t,i)
 return walkRing(p.d+p.dir)
}
function dogPose(p,i){
 const u=min(1,max(0,(p.turn-[0,.17,.34][i])/.66))
 const d=p.d+p.sign*[1.19,1.54,2.33][i]*cos(PI*u)
 const side=[-.29,.29,0][i]+[-.31,.31,-.54][i]*sin(PI*u)
 const q=walkRing(d,side)
 q.a+=(p.sign<0?PI:0)+p.sign*(i===1?1:-1)*u*PI
 return {...q,d}
}
// Run along the planks, not across the fields. A dispatched dog stays
// attached to its original patrol roster, then rejoins the moving lead.
export function intercept(raid,id,dog,at,d){
 const r=raid?.raiders.find(r=>r.responder===id&&r.lane===dog+1)
 if(!r)return
 const elapsed=at-r.stop
 if(elapsed< -7200||elapsed>=11000)return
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
export function towerPose(b,post,now,state=duty(b,sentries[post],now)){
 if(!state.active)return {action:'rest',lift:0}
 if(threat(b,post,now))return {action:b.armory.watch?'alert':'track',lift:1}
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
 if(target&&duty(b,sentries[i],now).active){
   const aim=lanes[b.raid.sector][target.lane]
   return atan2(aim.x-p.x,aim.z-p.z)
 }
 const [lo,hi]=sightlines[i]
 return lo+(hi-lo)*(.5+.5*sin(t*.338+i))
}
export function watchParty(out,g,t,now,cutaway=-1){
 const b=g.guard,raid=b.raid,{lamps}=securityLoad(g.power,now)
 for(const [i,p] of towers.entries()){
   if(i===cutaway)continue
   const id=sentries[i],state=duty(b,id,now),sweep=bearing(b,i,t,now)
   const pose=towerPose(b,i,now,state)
   teamMember(out,id,{...p,...pose,a:state.active?sweep:p.a-.35},2.125,0,!state.active,state.eating,t)
   const lamp=[p.x+.803*sin(p.a),2.766,p.z+.803*cos(p.a),lamps[i]?sweep:p.a,1,1,1,0]
   out.push(['sweepLamp',...lamp])
   if(lamps[i])out.push(['beamLens',...lamp])
 }
 for(const id of handlers){
   const p=patrolPose(b,now,id),s=duty(b,id,now)
   const grip=teamMember(out,id,p,.045,p.step,!s.active,s.eating,t)
   for(let i=0;i<3;i++){
     const dog=dogPose(p,i),sent=intercept(raid,id,i,now,dog.d)
     hound(out,sent??dog,t+i+id,p.walking||!!(s.active&&p.turn)||!!sent,sent?null:grip,s.active||!!sent)
   }
 }
}
export function watchLight(pen,project,scale,g,t,now,cutaway=-1){
 const {fence,lamps}=securityLoad(g.power,now)
 const b=g.guard,raid=b.raid
 pen.save()
 if(fence){
   pen.fillStyle='#8affff'
   for(const p of wire){
     const [x,y]=project(p.x,.82,p.z)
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
   if(raid&&postFor(raid.sector)===i){
     for(const r of raid.raiders){
       if(r.result!=='tower'||now-r.hit>540)continue
       const q=climber(raid,r,r.hit)
       const [u,v]=project(p.x,2.871,p.z)
       const [dx,dy]=project(q.x,q.y+.763,q.z)
       pen.strokeStyle='#ffd568';pen.lineWidth=2;pen.beginPath();pen.moveTo(u,v);pen.lineTo(dx,dy);pen.stroke()
     }
   }
 }
 if(afterDark(now))for(const id of handlers){
   const p=patrolPose(b,now,id)
   if(!p.lit)continue
   const c=cos(p.a),d=sin(p.a),x=p.x+.796*(.608*d-.39*c),z=p.z+.796*(.608*c+.39*d)
   const [u,v]=project(x,.693+.024*Math.abs(p.step),z)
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
