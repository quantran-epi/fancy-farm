// The household is permanently loyal to Minh. None of these posts belong
// to the valley settlements or have access to their inventories.
import {lanes} from './defense.js'
import {lookout} from './patrol.js'
import {reach,smooth,guardArms,barnWork,stableWork,fieldWork} from './rig.js'
import {stall,herds} from './herds.js'
const {sin,cos,atan2,PI,hypot}=Math
export const bodyguardPost=6
export {staffNames as household} from './watch.js'
export const salute=text=>'Thưa lão đại, '+text
// The inner patrol runs only along the yard, never on the dog walkway.
const path=[[-4.78,-1.51],[-2.82,-1.61],[-.42,-1.64],[.07,-1.14],[.04,2.42],
 [.04,5.64],[.64,5.79],[.73,2.39],[.73,-1.29],[1.23,-1.78],
 [4.19,-1.78],[4.72,-1.5],[4.23,-1.29],[1.04,-1.3],[.26,-1.93],[-3.35,-1.96]]
let loop=0
const legs=path.map(([x,z],i)=>{
 const [u,v]=path[(i+1)%path.length],dx=u-x,dz=v-z
 const length=hypot(dx,dz),start=loop
 loop+=length
 return {x,z,dx,dz,length,start}
})
function point(d){
 d=(d%loop+loop)%loop
 const l=legs.find(l=>l.start+l.length>d)??legs.at(-1)
 const k=(d-l.start)/l.length
 return [l.x+k*l.dx,l.z+k*l.dz]
}
// The animation and radio use the same replayable duty cycle. Every stop
// has a purpose, and a live alarm takes precedence over a routine gesture.
export const guardActions={
 walk:['Tuần tra trong sân','tôi đang tuần tra trong sân.'],
 scan:['Quan sát bằng ống nhòm','tôi đang dùng ống nhòm kiểm tra quanh sân.'],
 listen:['Nghe bộ đàm','tôi đang nghe báo cáo của đội gác.'],
 notes:['Kiểm tra sổ trực','tôi đang xem lại sổ bàn giao ca.'],
 shade:['Nhìn về phía hàng rào','tôi đang kiểm tra hàng rào từ xa.'],
 stretch:['Thả lỏng vai','tôi đang nghỉ chân và thả lỏng vai.'],
 belt:['Kiểm tra trang bị','tôi đang kiểm tra đai đeo và túi đồ.'],
 alert:['Cảnh giới','tôi đang cảnh giới trong sân.']
}
const stops=[[8,4],[21,3],[33,5]]
const gestures=['scan','listen','notes','shade','belt','stretch']
export function escortPose(b,now){
 const {travel,watching,scan,phase,cycle}=lookout((now-b.watchStart-(b.awayMs||0))/1000,39,stops)
 const d=travel*1.13,turn=(phase<13||phase>30?1:-1)*(cycle%2?-1:1)
 const [x,z]=point(d),p=point(d-.33),q=point(d+.33)
 const index=stops.findIndex(([start,len])=>phase>=start&&phase<start+len)
 const intruder=b.raid?.raiders.find(r=>r.start<=now&&r.hit==null&&!r.result&&now<r.stop)
 const target=intruder&&lanes[b.raid.sector][intruder.lane]
 const action=target?'alert':watching?gestures[((cycle%2+2)%2)*3+index]:'walk'
 const [start,len]=stops[index]??[0,0],age=phase-start
 const lift=watching?smooth(Math.min(age,len-age)/.52):0
 const yaw=atan2(q[0]-p[0],q[1]-p[1])
 const swivel=action==='scan'||action==='shade'?scan:.21*scan
 const a=target?atan2(target.x-x,target.z-z):yaw+turn*swivel
 return {x,z,d:d%loop,a,action,lift,watching,step:watching?0:sin(d*7.1)}
}
// Leave the patrol by the shortest stretch of the existing paved loop.
export function toGate(b,t){
 const {x,z,d}=escortPose(b,t),gate=legs[6],delta=(gate.start-d+loop)%loop
 const sign=delta<=loop/2?1:-1
 const distance=sign===1?delta:loop-delta
 const via=legs.map(p=>({x:p.x,z:p.z,d:((p.start-d)*sign+loop)%loop}))
   .filter(p=>p.d>1e-6&&p.d<distance-1e-6).sort((a,b)=>a.d-b.d)
 return [{x,z,d:0},...via,{x:gate.x,z:gate.z,d:distance}]
}
// The rope runs in front of his shoulder. Alternate stationary grips
// on the same line in either direction, with the rifle slung at his side.
function climbRope(out,p){
 const {x,y,z,a}=p,s=.929
 const lineX=x-.19,lineZ=z-.314
 out.push(['rope',lineX,1.52,lineZ,0,1,1.52-y,1,0])
 out.push(['bodyguard',x,y,z,a,s,s,s,0])
 out.push(['rifle',x+.364,y+.77,z+.194,a-Math.PI/2,s,s,s,-1.34])
 for(const side of [-1,1]){
   const phase=(-y/.2+(side>0?1:0))%2
   const grip=[lineX,y+.762+.2*phase-.4*smooth((phase-1.36)/.64),lineZ]
   reach(out,p,y,s,side,grip,a,0,s*.372)
   const lift=sin(phase*PI)
   out.push(['boot',x-side*.151,y+.438+.066*lift,z,a-PI/2,s,s,s,.49+.36*lift])
 }
}
// Boots, shoulders, hands and the carried object use the same basis.
export function walkingStaff(out,p,armed,t){
 if(armed&&p.stage==='rope')return climbRope(out,p)
 const {x,z,a,step}=p,s=armed?.929:.872,c=cos(a),d=sin(a)
 const y=(p.y??0)+.02+.026*Math.abs(step)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const part=(name,u,v,w,angle=0,roll=0,k=1)=>out.push([name,...xyz(u,v,w),a+angle,s*k,s*k,s*k,roll])
 part(armed?'bodyguard':'steward',0,0,0)
 for(const side of [-1,1])part('boot',side*.161,.464,0,-PI/2,side*step*.615)
 const action=p.action??(p.stage==='work'?'inspect':'walk')
 guardArms(out,p,y,s,xyz,part,action,t,armed)
}

// Share hand targets and props with Minh. Substitute Tâm's standing or
// kneeling body only, never the worker transform, food or animal.
export function stewardActor(out,p,t){
 if(!p.key)return walkingStaff(out,p,false,t)
 const start=out.length
 const {key,id,x,z,a,food}=p
 if(['sow','water','reap','fruit'].includes(key))fieldWork(out,p,x,z,a,t)
 else if(id<2&&['collect','feed'].includes(key)){
   const action=key==='feed'?id?'feedCow':'feedHen':id?'milk':'eggs'
   stableWork(out,action,t,food)
 }else{
   const side=p.barn?stall(id).side:1
   const action=key==='feed'?'barnFeed':key==='collect'?'barnCollect':key
   barnWork(out,herds[id],side,z,t,action,[x,z,a],food)
 }
 const body=out[start]
 if(body[0]==='angler')out.push(['seatedLegs',...body.slice(1)])
 body[0]='steward'
}
