// The household is permanently loyal to Minh. None of these posts belong
// to the valley settlements or have access to their inventories.
import {lanes} from './defense.js'
import {lookout} from './patrol.js'
import {reach,smooth,slung,guardArms,barnWork,stableWork,fieldWork} from './rig.js'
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
// Kiên stands a little over Minh's 1.07, Tâm a little under. Mai is petite.
export const stature={Kien:1.09,Tam:1.03,Mai:.95}
// Kiên rides the suspended tender. He braces against its front sling.
function holdSling(out,p){
 const {x,y,z,a}=p,s=stature.Kien
 out.push(['bodyguard',x,y,z,a,s,s,s,0])
 const [u,v,w,,roll]=slung
 out.push(['rifle',x+s*u,y+s*v,z+s*w,0,s,s,s,roll])
 for(const side of [-1,1]){
   out.push(['boot',x+side*.15,y+.485,z,a-PI/2,s,s,s,0])
   reach(out,p,y,s,side,[x+side*.12,y+.79,z+.81],a,0,.43)
 }
}
// Boots, shoulders, hands and the carried object use the same basis.
export function walkingStaff(out,p,armed,t,chef=false){
 if(armed&&p.stage==='rope')return holdSling(out,p)
 const {x,z,a,step}=p,s=chef?stature.Mai:armed?stature.Kien:stature.Tam,c=cos(a),d=sin(a)
 const y=(p.y??0)+.02+.026*Math.abs(step)
 const xyz=(u,v,w)=>[x+s*(c*u+d*w),y+s*v,z+s*(c*w-d*u)]
 const part=(name,u,v,w,angle=0,roll=0,k=1)=>out.push([name,...xyz(u,v,w),a+angle,s*k,s*k,s*k,roll])
 part(chef?'chef':armed?'bodyguard':'steward',0,0,0)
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

// A short acknowledgement on entry, once per encounter. Never divert a
// lookout during an alarm or take tools out of a working character's hand.
export function greetings(){
 const people=new Map()
 return function greet(id,p,hero,now,danger=false,range=2.3){
   if(!hero||danger||p.key||p.stage||p.action==='alert')return p
   const dx=hero.x-p.x,dz=hero.z-p.z,d=hypot(dx,dz)
   let state=people.get(id)
   if(!state){state={near:false,since:-Infinity};people.set(id,state)}
   if(d>range+.8)state.near=false
   if(!state.near&&d<range){
     state.near=true
     if(now-state.since>45000)state.since=now
   }
   const age=(now-state.since)/1000
   if(age<0||age>1.72||d>range+.8)return p
   const lift=smooth(age/.34)*smooth((1.72-age)/.5)
   const turn=atan2(dx,dz)-p.a
   return {...p,a:p.a+atan2(sin(turn),cos(turn))*lift,action:'signal',lift}
 }
}

// Local only. Going inside, a change of shift or a real incident takes
// priority. The guard walks back to the moving patrol instead of warping.
const escorts=new WeakMap()
export const accompanying=b=>!!escorts.get(b)?.following
export function accompany(b,follow,now,from=null){
 const state=escorts.get(b)
 if(follow&&!b.errand&&!b.raid){
   escorts.set(b,{pos:from??state?.pos??escortPose(b,now),following:true,path:[],next:0,phase:0})
   return true
 }
 if(state){state.following=false;state.next=0}
 return false
}
export function endEscort(b){escorts.delete(b)}
export function escortStep(b,hero,now,dt,routeTo){
 const normal=escortPose(b,now),s=escorts.get(b)
 if(!s)return normal
 if(b.errand||b.raid){endEscort(b);return normal}
 const p=s.pos,goal=s.following?hero:normal,d=hypot(goal.x-p.x,goal.z-p.z)
 if(!s.following&&d<.18){endEscort(b);return normal}
 const distance=s.following?1.18:0
 let moved=0
 if(d>distance){
   if(now>=s.next){
     s.path=routeTo(p,goal)
     s.next=now+400
   }
   let budget=Math.min(.16,dt)*Math.min(2.95,1.3+d)
   while(budget>0&&s.path.length){
     const [x,z]=s.path.at(-1),dx=x-p.x,dz=z-p.z,len=hypot(dx,dz)
     if(len<.001){s.path.pop();continue}
     const left=hypot(goal.x-p.x,goal.z-p.z)-distance
     if(left<=.001)break
     const amount=Math.min(len,budget,left)
     p.x+=dx*amount/len;p.z+=dz*amount/len
     p.a=atan2(dx,dz);budget-=amount;moved+=amount
   }
 }
 if(moved<.001)p.a=atan2(goal.x-p.x,goal.z-p.z)
 s.phase+=moved*5.2
 return {...p,action:'walk',step:moved?sin(s.phase):0,watching:false,lift:0}
}
