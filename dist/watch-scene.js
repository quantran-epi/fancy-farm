import {links,track,wire,towers,segments,lanes,threat,postFor,climber} from './defense.js'
import {duty,walked,sentries,handlers,isHandler} from './watch.js'
import {securityLoad} from './power.js'
import {reach} from './rig.js'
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
 const bite=.5+.5*sin(t*3.1)
 const tray=.649+.266*bite,forward=.612-.066*bite
 const lead=rest?xyz(.266,.42,.254):xyz(.39,.73,.356)
 const lift=.935+.011*sin(t*3)
 for(const sign of [-1,1]){
   body('boot',sign*.161,.464,0,-PI/2,rest?1.06:sign*step*.64)
   const pos=eating?[sign*.231,tray+.054,forward-.041]:rest?[sign*.29,.529,.329]:handler?
     [sign*.39,.73,sign>0?.356:-.013+.25*step]:[.105,sign>0?.846:.939,sign>0?.234:.63]
   reach(out,p,y,s,sign,xyz(...pos),a,0,s*.372)
 }
 if(eating)body('buns',0,tray,forward,0,0,.474)
 else if(!handler&&!rest)body('rifle',.105,lift,.241,-PI/2,-.09,1.14)
 return lead
}
function hound(out,p,t,moving,grip){
 const {x,z,a}=p,c=cos(a),d=sin(a),stride=moving?sin(t*11):0
 const s=.736,y=moving?.025+.024*Math.abs(stride):-.139+.005*sin(t*2.6)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const part=(name,u,v,w,yaw=0,r=0)=>out.push([name,...xyz(u,v,w),a+yaw,s,s,s,r])
 part('hound',0,0,0)
 part('houndHead',0,moving?.799+.028*sin(t*4):.644+.018*sin(t*2),moving?.365:.462,.148*sin(t*2))
 part('houndTail',0,.534,-.347,moving?.445*sin(t*7):.15*sin(t*2))
 for(const side of [-1,1])for(const end of [-1,1])part('houndLeg',side*.132,.372,end*.26,-PI/2,moving?side*end*stride*.625:end*1.264)
 if(!grip)return
 const collar=xyz(0,.711,.312),mid=collar.map((v,i)=>(v+grip[i])/2-(i===1?(moving?.119:.046):0))
 for(const [from,to] of [[grip,mid],[mid,collar]]){
   const [x,y,z]=to.map((v,i)=>v-from[i])
   out.push(['lead',...from,atan2(-z,x),hypot(x,y,z),1,1,atan2(y,hypot(x,z))])
 }
}
// The clock follows time on duty. A meal or a break must not make the
// handler teleport ahead when returning to the same boardwalk.
export function patrolDistance(b,t,i=3){
 return 11+(i===5?circuit/2:0)+walked(b,t,i)*.00086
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
export function watchParty(out,g,t,now,cutaway=-1){
 const b=g.guard,raid=b.raid,{lamps}=securityLoad(g.power,now)
 for(const [i,p] of towers.entries()){
   if(i===cutaway)continue
   const id=sentries[i],state=duty(b,id,now),target=threat(b,i,now)
   const aim=target&&state.active?lanes[raid.sector][target.lane]:null
   const a=aim?atan2(aim.x-p.x,aim.z-p.z):state.active?p.a+.451*sin(t*.638+i):p.a-.35
   teamMember(out,id,{...p,a},2.125,0,!state.active,state.eating,t)
   const sweep=state.active?a:p.a+.451*sin(t*.638+i)
   const lamp=[p.x+.803*sin(p.a),2.766,p.z+.803*cos(p.a),lamps[i]?sweep:p.a,1,1,1,0]
   out.push(['sweepLamp',...lamp])
   if(lamps[i])out.push(['beamLens',...lamp])
 }
 for(const id of handlers){
   const d=patrolDistance(b,now,id),p=walkRing(d),s=duty(b,id,now)
   const grip=teamMember(out,id,p,.045,s.active?sin(t*8.3+id):0,!s.active,s.eating,t)
   for(const [i,delta] of [1.19,1.54,2.33].entries()){
     const sent=intercept(raid,id,i,now,d+delta)
     hound(out,sent??walkRing(d+delta,[-.265,.265,0][i]),t+i+id,s.active||!!sent,sent?null:grip)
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
   const target=threat(b,i,now)
   const aim=target&&duty(b,sentries[i],now).active?lanes[raid.sector][target.lane]:null
   const a=aim?atan2(aim.x-p.x,aim.z-p.z):p.a+.451*sin(t*.638+i)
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
 pen.restore()
}
