// Adult-only rig. Coordinates relative to the top of the mattress in Minh's
// room. A joint, the hand it supports and the camera all sample the same frame.
import {smooth} from './rig.js'
const {cos,sin,atan2,hypot,min,max,sqrt,PI}=Math
const x0=-4.121,z0=-1.45,y0=1.003
const mix=(a,b,t)=>a+(b-a)*t
const add=([x,y,z],a,b,c)=>[x+a,y+b,z+c]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const dir=(p,q)=>q.map((v,i)=>v-p[i])
const at=(p,yaw,pitch,u,v,w)=>{
 const h=v*sin(pitch)+w*cos(pitch)
 return add(p,u*cos(yaw)+h*sin(yaw),v*cos(pitch)-w*sin(pitch),h*cos(yaw)-u*sin(yaw))
}
const themes=['A','B']
export const pairMeshes=['Mai','Minh','HipsA','HipsB','Anatomy','Cushion',
 ...themes.flatMap(t=>['Arm'+t,'Fore'+t,'Thigh'+t,'Shin'+t,'Palm'+t+'L','Palm'+t+'R','Foot'+t])]
function part(out,id,[x,y,z],yaw=0,bow=0,roll=0,w=1,h=w,d=w){
 const p=['npc'+id,x+x0,y+y0,z+z0,yaw,w,h,d,roll]
 p.pitch=bow
 out.push(p)
 return p
}
function segment(out,name,a,b,scale=1){
 const [x,y,z]=dir(a,b)
 part(out,'Pair'+name,a,atan2(-z,x),0,atan2(y,hypot(x,z)),hypot(x,y,z),scale,scale)
}
// Solve the hinge in the plane of a pole vector. The same wrist is the
// distal end of the forearm and the origin of the hand, even mid-turn.
function hinge(a,b,pole,l1,l2){
 const ray=dir(a,b),len=max(.001,hypot(...ray)),d=ray.map(v=>v/len)
 const dot=d.reduce((s,v,i)=>s+v*pole[i],0)
 const n=pole.map((v,i)=>v-d[i]*dot)
 const along=min(len*.61,max(len*.39,(len*len+l1*l1-l2*l2)/(2*len)))
 const reach=max(0,l1*l1-along*along)
 const side=sqrt(reach)/max(.001,hypot(...n))
 return a.map((v,i)=>v+d[i]*along+n[i]*side)
}
function limb(out,who,k,shoulder,wrist,tip,pole,twist){
 const big=who==='B',span=big?.306:.254
 const elbow=hinge(shoulder,wrist,pole,span,span*.94)
 segment(out,'Arm'+who,shoulder,elbow)
 segment(out,'Fore'+who,elbow,wrist)
 const [x,y,z]=dir(wrist,tip)
 part(out,'PairPalm'+who+(k>0?'R':'L'),wrist,atan2(-z,x),twist,
   atan2(y,hypot(x,z)),big?1.12:.98)
}
function leg(out,who,k,hip,knee,ankle,yaw,tip){
 segment(out,'Thigh'+who,hip,knee)
 segment(out,'Shin'+who,knee,ankle)
 part(out,'PairFoot'+who,ankle,yaw,tip,0,who==='B'?1.10:1)
}
export function duetFrame(p,aspect){
 const b=p.fold,c=p.recline,n=p.approach-b-c,base=1-p.approach
 const value=(standing,front,back,rest)=>standing*base+front*n+back*b+rest*c
 const g=p.pulse,lean=p.x,w=p.sway
 const turn=sin(p.yaw)**2,away=.25*turn+.21*base
 const y=value(.37,.328,.378,.168)+.016*g+.046*turn
 const z=-value(.70,.530,.355,.346)-away+.062*g
 const hip=[lean,y,z],a=p.yaw
 const bow=value(.04,.268,1.354,-1.493)*(1-.87*turn)+.053*g+.009*w
 const tilt=p.tilt*.53
 const root=at(hip,a,bow,0,.676+.004*w,.019)
 const headYaw=a+p.glance*.64,headPitch=bow+value(-.12,-.644,-.725,.491)-.064*g
 const head=add(root,-.009*tilt,0,.01*cos(a))
 const body=[-.012*lean,value(.492,.917,.423,.268)+.004*g,value(.035,.006,-.060,-.166)-.014*g]
 const eye=[.012*lean,value(1.184,1.532,1.066,.887)+.13*turn-.028*g,value(-.042,-.128,-.207,-.420)+.110*turn]
 const gap=dir(eye,head),far=max(.105,-gap[2])
 const yaw=PI-atan2(gap[0],far)*.78
 const margin=mix(.416,.236,smooth((aspect-.56)/1.28))
 const pitch=atan2(-gap[1],hypot(gap[0],far))+margin*value(.82,.34,1,1)
 return {hip,a,bow,head,headYaw,headPitch,tilt,body,turn,eyePoint:eye,
   eye:[x0+eye[0],z0+eye[2],yaw,y0+eye[1],pitch]}
}
export function drawPartner(out,{pair,p},t){
 const {hip,a,bow,head,headYaw,headPitch,tilt,turn}=pair
 const b=p.fold,c=p.recline,n=p.approach-b-c
 const pelvic=.33*bow-.82*c
 part(out,'PairHipsA',hip,a,pelvic)
 part(out,'PairMai',hip,a,bow,0,1,1+.006*p.sway,1)
 part(out,'HeadEvening',head,headYaw,headPitch,tilt,1.045)
 const phase=t%7.9
 const blink=1-.96*max(smooth((phase-1.6)/.09)*smooth((1.9-phase)/.19),
   smooth((phase-5.8)/.09)*smooth((6.12-phase)/.20))
 part(out,'EveningEyes',head,headYaw,headPitch,tilt,1.045,1.045*blink,1.045)
 // The head rests on a cushion only in the reclining pose.
 if(c>.36){
   const k=smooth((c-.36)/.64)
   part(out,'PairCushion',[0,.058*k,-1.095],0,0,0,4.37*k,4*k,4.55*k)
 }
 for(const k of [-1,1]){
   const top=at(hip,a,pelvic,k*.085,-.004,0)
   const knee=at(hip,a,0,k*(.158+.055*b+.135*c),.068-hip[1]+.066*n+.294*c+.035*k*p.stride,.095+.148*n+.068*c)
   const ankle=at(hip,a,0,k*(.19+.17*c),.058-hip[1],-.231+.159*n+.703*c)
   leg(out,'A',k,top,knee,ankle,a+PI*(1-c)+k*.24,.13-.64*c)
   const shoulder=at(hip,a,bow,k*.163,.414,.004)
   const loose=at(hip,a,0,k*.204,.143,.25+.087*n)
   const reach=at(hip,a,0,k*.209,.026-hip[1],.59)
   const raised=at(hip,a,0,k*.282,.252,-.119)
   const wrist=blend(blend(loose,reach,b*(1-turn)),raised,c*(1-turn))
   const tip=at(wrist,a,0,-k*(.042+.061*c),-.08+.08*b+.11*c,.13)
   limb(out,'A',k,shoulder,wrist,tip,[k*cos(a),-.54,-k*sin(a)-.21*cos(a)],k*.35)
 }
}
export function drawFirstPerson(out,{pair,p}){
 const {hip,a,bow,head,body,eyePoint,turn}=pair
 const b=p.fold,c=p.recline,n=p.approach-b-c
 const bend=-.075-.025*b+.22*c
 part(out,'PairHipsB',body,PI,bend*.23)
 part(out,'PairMinh',body,PI,bend,0,1,1.05,1)
 const pivot=add(body,0,-.057,-.082)
 const contact=at(head,pair.headYaw,pair.headPitch,0,-.068,.103)
 const axis=dir(pivot,blend(add(hip,0,-.074,.06*b-.07*c),contact,n))
 part(out,'PairAnatomy',pivot,PI+atan2(-axis[0],-axis[2]),-atan2(axis[1],max(.10,-axis[2])))
 for(const k of [-1,1]){
   const top=add(body,k*.089,-.04,0)
   const knee=add(body,k*(.186+.104*c),-.335-.021*n+.15*c,-.114-.047*c)
   const ankle=add(knee,k*.029,-.354*n,-.12*n+.323*(1-n))
   leg(out,'B',k,top,knee,ankle,0,.22)
   // Put the palms on the two moving shoulder/waist anchors. Release
   // before crossing sides, then settle onto the new contact points.
   const shoulder=add(eyePoint,k*.218,-.245,.062)
   const temple=add(head,k*.118,-.052,.065)
   const waist=add(hip,k*.161,.056,.024)
   const clavicle=at(hip,a,bow,k*.19,.292,.105)
   const target=blend(blend(waist,temple,n),clavicle,c)
   const rest=add(shoulder,k*.078,-.374,-.257)
   const release=max(turn,1-p.approach)
   let wrist=blend(target,rest,release)
   const length=hypot(...dir(shoulder,wrist))
   if(length>.59)wrist=blend(shoulder,wrist,.59/length)
   const tip=add(wrist,-k*(.018+.03*c),-.014+.055*n-.011*b,-.143)
   limb(out,'B',k,shoulder,wrist,tip,[k*.74,-1,.38],k*(.54+.77*n))
 }
}
