// Both renderers use [mesh, x, y, z, yaw, sx, sy, sz, roll].
// In Blender the rod and arm links run along X, the crank turns around Z.
import {cropMeshes} from './farm.js'
import {isDrink} from './life.js'
import {winch,floor,loweringSeconds} from './valley.js'
const {atan2,cos,sin,hypot,PI,sqrt,max,min}=Math
export const smooth=v=>{v=max(0,min(1,v));return v*v*(3-2*v)}
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
function link(out,name,p,q,s){
 const [x,y,z]=q.map((v,i)=>v-p[i])
 out.push([name,...p,atan2(-z,x),hypot(x,y,z),s,s,atan2(y,hypot(x,z))])
}
// Two equal links meet on the perpendicular bisector. Project the elbow
// hint into that plane to keep the elbows down and out through a full turn.
function reach(out,hero,y,s,side,hand,yaw,roll,length){
 const right=side*cos(hero.a),back=-side*sin(hero.a)
 const shoulder=[hero.x+.327*s*right,y+.796*s,hero.z+.327*s*back]
 const d=hand.map((v,i)=>v-shoulder[i]),span=hypot(...d)
 const pole=[.62*right,-1,.62*back]
 const dot=pole.reduce((a,v,i)=>a+v*d[i],0)/max(1e-8,span*span)
 const bend=pole.map((v,i)=>v-dot*d[i])
 const k=sqrt(max(0,length*length-span*span/4))/max(1e-6,hypot(...bend))
 const elbow=mix(shoulder,hand,.5).map((v,i)=>v+k*bend[i])
 link(out,'upperArm',shoulder,elbow,s)
 link(out,'forearm',elbow,hand,s)
 out.push(['grip',...hand,yaw,s,s,s,roll])
}
export const fishingYaw=PI+.047
export function angler(out,hero,seat,phase,age,t){
 const a=hero.a,s=.928,dx=sin(a),dz=cos(a)
 const cast=phase==='cast'?smooth(age/.852):1
 const haul=phase==='catch'||phase==='miss'?smooth(age/.791):0
 const lift=1-cast+haul,bite=phase==='bite'?sin(t*22):0
 const r=.35+.026*sin(t*3)+.992*lift+.088*bite
 const forward=.447+.135*lift
 const point=(along,up=0)=>{
   const z=forward+along*cos(r)-up*sin(r)
   return [hero.x+dx*z,seat+.661+.115*lift+along*sin(r)+up*cos(r),hero.z+dz*z]
 }
 out.push(['angler',hero.x,seat,hero.z,a,s,s,s,0])
 out.push(['rod',...point(0),a-PI/2,1,1,1,r])
 for(const side of [-1,1])reach(out,hero,seat,s,side,point(side*.124),a-PI/2,r,.354)
 // The end eye is the final point on the curved rod in models.py.
 const tip=point(2.028,-.396)
 const distance=2.21-1.03*lift
 const by=-.105+.024*sin(t*3.7)+bite*.116-(phase==='bite'?.058:0)+1.908*lift+2.158*cast*(1-cast)
 const bobber=[hero.x+dx*distance,by,hero.z+dz*distance]
 link(out,'line',tip,bobber,1)
 out.push(['bobber',...bobber,0,1,1,1,0])
 return bobber
}

export const hoist={x:winch[0],z:6.024,scale:.903}
export const operator={x:.25,z:5.75,a:PI/2}
export function hoistPose(drop){
 const {x,z,scale:s}=hoist,y=.931*s
 const attached=['lowering','approach','pickup','raising'].includes(drop?.phase)
 const descent=drop?.phase==='lowering'?smooth(drop.age/loweringSeconds):drop?.phase==='raising'?1-smooth(drop.age/loweringSeconds):1
 const height=.566+(floor-.566)*descent
 const rewind=drop?.phase==='return'&&!drop.reward?1-smooth(drop.age/1.946):0
 const rope=attached ? .768-height : (.768-floor)*rewind
 const turn=6*PI*(attached?descent:rewind)
 // Project the centre of the wooden grip through the same transform as the crank.
 const handle=[x-.422*s,y+.234*s*cos(turn),z-.234*s*sin(turn)]
 return {crank:['crank',x,y,z,-PI/2,s,s,s,turn],handle,rope:max(.064,rope),height,attached}
}
export function crankArm(out,hero,y,s,handle,weight){
 const rest=[hero.x+.106*s*sin(hero.a)-.363*s*cos(hero.a),y+.44*s,hero.z+.106*s*cos(hero.a)+.363*s*sin(hero.a)]
 reach(out,hero,y,s,-1,mix(rest,handle,weight),0,0,.338)
}

// Work in local lateral, vertical and forward coordinates. Each prop shares
// the animated hand target, so camera rotation never separates them.
function worker(out,x,z,a,y,s,t,sit=false){
 const hero={x,z,a},c=cos(a),d=sin(a)
 y+=.012*sin(t*3.4)
 const point=(u,v,w)=>[x+c*u+d*w,y+v,z-d*u+c*w]
 const object=(name,pos,size=1,yaw=0,roll=0,h=size,depth=size)=>{
   out.push([name,...point(...pos),a+yaw,size,h,depth,roll])
 }
 const hold=(side,pos)=>reach(out,hero,y,s,side,point(...pos),a,0,s*.357)
 object(sit?'angler':'torso',[0,0,0],s)
 if(!sit)for(const side of [-1,1])object('boot',[side*.161*s,.464*s,0],s,-PI/2)
 return {point,object,hold}
}
export function stableWork(out,key,t){
 const cow=key==='milk'||key==='feedCow'
 const milking=key==='milk',gather=key==='eggs'
 const [x,z,a]=milking?[-5.14,1.19,-.81]:cow?[-4.74,2.49,-.84]:gather?[-4.94,3.39,3.065]:[-5,3.47,-1.19]
 const {object,hold}=worker(out,x,z,a,.025,.925,t,true)
 if(milking){
   object('pail',[0,0,.755],.95)
   for(const side of [-1,1]){
     const pull=(1+side*sin(t*6))*.5
     hold(side,[side*.129,.461-.134*pull,.718-.047*pull])
     object('offf7ca',[side*.094,.32,.754],.015+.012*pull,0,side*.18,.079+.028*pull)
     object('offffff',[side*.093,.268,.763],.042,0,0,.03+.031*pull)
   }
 }else{
   const rise=.5+.5*sin(t*3.2),u=.084+.206*rise
   const food=gather?'offf7ca':cow?'carrot':'grain'
   hold(1,[u,.432+.299*rise,.62-.218*rise])
   object(food,[u-.065,.431+.321*rise,.704-.218*rise],gather?.097:.55,0,.6*rise,gather?.136:.55)
   hold(-1,[-.302,.552+.056*cos(t*3),.465])
   if(!gather){
     object('cornmeal',[-.268,.535,.479],.473)
     for(let i=0;i<6;i++){
       const r=(t*1.45+i/6)%1
       object(cow?'o87c935':'offd939',[u-.065+.1*sin(i*5)*r,.55-.42*r*r,.68+.392*r],.039)
     }
   }
 }
}

export function houseWork(out,action,t){
 const {key,id}=action
 if(key==='eat'||key==='coffee'){
   const cup=key==='coffee',drink=cup||isDrink(id),bowl=[2,11,13,15,19,31,35,36,38,39].includes(id)
   const lift=smooth(.53-.75*cos(2.31*t)),bite=lift*sin(11*t)
   const {object,hold}=worker(out,3.121,-.704,0,.407+.022*bite,.903,t,true)
   const food=cup?'coffee':'dish'+id
   const u=.164-.133*lift,z=.788-.199*lift
   const y=.651+(drink?.103:.214)*lift+.016*bite
   if(bowl){
     object(food,[0,.716,.783],.914)
     const spoon=[.222+.015*sin(t*3),.991+.012*bite,.747-.211*lift]
     hold(1,spoon)
     object('spoon',spoon,1,0,.39-.293*lift)
     object('of1b36a',[spoon[0]-.198,spoon[1]-.052+.054*lift,spoon[2]+.021],.064,0,0,.038)
     hold(-1,[-.236,.807,.648])
   }else{
     const height=drink?.155:id===12?.122:.093
     object(food,[u,y,z],cup?1.078:.854,drink?-PI/2:.081,drink?-.427*lift:.043*bite)
     hold(1,[u+.163,y+height,z-.023])
     hold(-1,[u-.17,y+height,z-.017])
     if(cup)for(let i=0;i<3;i++){
       const f=(t*.76+i/3)%1
       object('oeffae0',[u+.027*sin(f*8),y+.277+.274*f,z+.033*i],.026*(1-f),0,0,.053*(1-f))
     }
   }
 }else if(key==='tidy'){
   // The basin lip is high relative to Minh's arms. A wooden step keeps
   // his chin above the rim while both hands reach the washing surface.
   out.push(['box',4.337,0,-.985,PI/2,1.436,.719,1.51,0])
   const {object,hold}=worker(out,4.337,-.985,PI/2,.331,.971,t)
   const plate=[.018*cos(2*t),.938+.027*sin(3*t),.717+.063*cos(2*t)]
   const scrub=[plate[0]+.139*sin(7*t),plate[1]+.096,plate[2]+.111*cos(7*t)]
   object('plate',plate,.874,0,.112*sin(t*3))
   object('sponge',scrub,1,0,-.124*cos(t*7))
   hold(-1,[plate[0]-.216,plate[1]+.032,plate[2]-.052])
   hold(1,[scrub[0]+.058,scrub[1]+.049,scrub[2]-.052])
   object('o49c8cf',[-.044,1.079,.88],.026,0,0,.156)
   for(let i=0;i<14;i++){
     const f=(t*1.19+i/14)%1,k=6.28*i*.618
     object(i%3?'offffff':'oeffae0',[scrub[0]+sin(k)*.175,plate[1]+.097+.177*f*f,plate[2]+cos(k)*.17],.061*(1-f)+.007)
   }
 }else if(key==='novel'){
   const turn=smooth((t%3.5-2.42)/.875),h=.657+.021*sin(t*2.91)
   const {object,hold}=worker(out,-1.261,1.965,-.51,.089,.931,t)
   object('novel',[0,h,.527],1.204)
   const r=.204+turn*(PI-.408)
   object('page',[0,h+.065,.53],1.139,0,r)
   hold(1,[.32*cos(r),h+.11+.317*sin(r),.451])
   hold(-1,[-.342,h+.048,.47])
 }else if(key==='radio'){
   const {object,hold}=worker(out,-2.145,1.994,PI,.092,.948,t)
   const tune=sin(t*4.13)
   hold(1,[.16+.049*tune,.946+.067*cos(t*4.13),.667])
   hold(-1,[-.526,1.079+.049*sin(t*2),.072])
   object('offd939',[.105+.116*tune,1.117,.754],.023,0,0,.046)
 }else if(key==='flame'){
   const {object,hold}=worker(out,-4.087,.064,-PI/2,.037,.927,t,true)
   const z=.586+.167*sin(t*2.5),h=.512+.082*cos(t*2.5)
   object('kindling',[0,h,z],1,0,.149*sin(3*t))
   for(const side of [-1,1])hold(side,[side*.248,h,z-.047])
 }
}

export const petSpot=(inside,dog)=>dog?(inside?[1.25,1.61]:[-.241,3.036]):(inside?[.442,2.815]:[.796,3.817])
export function companions(out,inside,key,t){
 const dog=['dog','dogTreat'].includes(key),cat=['pet','treat'].includes(key)
 const treat=['treat','dogTreat'].includes(key)
 const [mx,mz]=petSpot(inside,false),[dx,dz]=petSpot(inside,true)
 const bob=sin(t*5.23)
 const sitting=dog||cos(.41*t)<-.44
 const gait=sitting?0:sin(t*8.3),pace=sitting?0:.34*(cos(.41*t)+.44)
 const x=dx,z=dz-pace,y=.028+.032*Math.abs(gait)
 const a=dog?(inside?-1.77:1.674):.85*sin(.79*t)+.27
 const c=cos(a),d=sin(a)
 function part(name,u,v,w,yaw=0,roll=0,scale=1){
   out.push([name,x+c*u+d*w,y+v,z-d*u+c*w,a+yaw,scale,scale,scale,roll])
 }
 out.push(['o7f5c42',mx,.033,mz,0,.312,.019,.312,0],['o7f5c42',x,.035,z,0,.336,.023,.402,0])
 out.push(['miso',mx,.024+(cat?.057*(1+bob):0),mz,cat?-1.573:-.486+.392*sin(t*1.12),1.118,1.118,1.118,cat?.053*bob:0])
 part('pupBody',0,sitting?-.059:.018,0)
 part('pupTail',0,sitting?.249:.396,-.364,(dog?1.193:.77)*sin(t*(dog?13:6)),.129*sin(8*t))
 part('pupHead',0,(sitting?.687:.761)+(dog?.046*bob:.02*cos(4*t))-(dog&&treat?.149:0),.27,.17*sin(2*t),.136*sin(2.57*t))
 for(const side of [-1,1])for(const front of [-1,1]){
   const step=side*front*gait,folded=front<0&&sitting
   part('pupPaw',side*.167,(folded?.254:.323)+.067*max(0,step),front*(folded?.089:.229)+.117*step,PI/2,folded?-.937:step*.33)
 }
 if(!dog&&!cat)return
 const [px,pz]=petSpot(inside,dog),sign=dog&&!inside?-1:1
 const {object,hold}=worker(out,px-sign*1.023,pz-.176,sign*1.352,.04,.9,t,true)
 const h=treat?.482+.067*bob:(dog?.949:.817)+.059*bob
 const forward=treat?.515+.06*sin(t*3):.779+.113*sin(t*4)
 hold(1,[.028,h,forward])
 hold(-1,[-.311,.452+.04*sin(t*3),.433])
 if(treat)object(dog?'dish10':'trout0',[.034,h+.003,forward+.118],dog?.589:.33,PI/2,.135*bob)
}

export function fieldWork(out,{key,id},x,z,a,t){
 const plot=['sow','water','reap'].includes(key)
 const down=.5+.5*sin(t*3.83)
 const {object,hold}=worker(out,x,z,a,plot?.234:.027,.965,t,plot||key==='wood')
 if(key==='watch'){
   const lift=smooth(1.32+cos(t*1.12)),y=.719+.487*lift
   object('binoculars',[0,y,.659],1)
   for(const side of [-1,1])hold(side,[side*.259,y-.062,.589])
 }else if(key==='water'){
   const u=.145*sin(t*2.6),h=.694+.074*down,z=.578
   object('wateringCan',[u,h,z],1.126,0,.132*sin(t*2.6))
   hold(1,[u+.055,h+.249,z]);hold(-1,[u-.18,h,z])
   for(let i=0;i<13;i++){
     const r=(t*2.36+i/13)%1
     object(i%2?'o49c8cf':'oeffae0',[u+.13*sin(i*5)*r,h+.111-.734*r*r,z+.506+.304*r],.022,0,0,.064)
   }
 }else if(key==='sow'||key==='reap'){
   const take=key==='reap',u=.195*cos(t*3.83),y=.191+.418*down,w=.695-.262*down
   hold(1,[u+.08,y,w]);hold(-1,[-.291,.553,.416])
   object('cornmeal',[-.281,.49,.427],.356)
   if(take)object(cropMeshes[id],[u,y-.12,w+.075],.604,0,.37*down)
   else for(let i=0;i<5;i++){
     const r=(2*t+i/5)%1
     object('offd939',[u+.179*sin(i*4)*r,y*(1-r*r),w+.31*r],.032)
   }
 }else if(key==='wood'||key==='repair'){
   const y=(key==='wood'?.163:.457)+.379*down,z=.737-.295*down
   object('kindling',[0,y,z],1,0,.21*sin(2.5*t))
   for(const side of [-1,1])hold(side,[side*.219,y+.063*side,z])
   if(key==='wood')object('logs',[.077,0,.987],.62)
 }else if(key==='fruit'){
   const rise=smooth(.52+.56*sin(t*2.49)),y=.672+.72*rise,z=.414+.171*rise
   hold(1,[.237,y,z]);hold(-1,[-.168,.615,.49])
   object('dish8',[.179,y+.034,z+.079],1.137)
   object('dish8',[-.167,.691,.518],.958)
 }else if(key==='cook'&&id!==0){
   const u=.182*sin(t*4.16),v=.546+.108*cos(t*4.16)
   object('dish13',[0,.812,.591],1.155)
   hold(-1,[-.229,.937,.554])
   hold(1,[u+.18,1.146,v])
   object('spoon',[u+.18,1.146,v],1.175,0,.726)
 }else{
   const h=.641+.118*down,w=.489+.158*down
   object(key==='collect'&&id!==16?'dish'+id:key==='cook'?'grain':'box',[0,h,w],.88)
   for(const side of [-1,1])hold(side,[side*.193,h+.072,w])
 }
}

export function marksman(out,hero,t,recoil=0){
 const {object,hold}=worker(out,hero.x,hero.z,hero.a,.019,1,t)
 const r=-.32+recoil*.15,w=.245-recoil*.07
 object('rifle',[.105,.903,w],1,-PI/2,r)
 hold(1,[.105,.805,w])
 hold(-1,[.105,.88+.352*sin(r),w+.352*cos(r)])
}
