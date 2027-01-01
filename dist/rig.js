// Both renderers use [mesh, x, y, z, yaw, sx, sy, sz, roll].
// In Blender the rod and arm links run along X, the crank turns around Z.
import {cropMeshes} from './farm.js'
import {pen} from './yard-plan.js'
import {isDrink,isBowl,withPet} from './life.js'
import {winch,pickup,loweringSeconds} from './valley.js'
import {sea} from './coast.js'
const {atan2,cos,sin,hypot,PI,sqrt,max,min,abs}=Math
export const smooth=v=>{v=max(0,min(1,v));return v*v*(3-2*v)}
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
// A looping motion through key poses, [moment, ...values], the first at 0. It
// eases out of every turning point and runs straight through the rest.
export function keyed(t,period,rows){
 t=(t%period+period)%period
 const n=rows.length
 let i=n-1
 while(rows[i][0]>t)i--
 const at=j=>{const turn=Math.floor(j/n),r=rows[j-turn*n];return [r[0]+turn*period,...r.slice(1)]}
 const [a,b,c,d]=[i-1,i,i+1,i+2].map(at),h=c[0]-b[0],u=(t-b[0])/h
 const slope=(p,q)=>p*q>0?2*p*q/(p+q):0
 return b.slice(1).map((v,k)=>{
   k++
   const s=(c[k]-v)/h,m=slope((v-a[k])/(b[0]-a[0]),s)*h,w=slope(s,(d[k]-c[k])/(d[0]-c[0]))*h
   return v+u*(m+u*(3*(c[k]-v)-2*m-w+u*(m+w-2*(c[k]-v))))
 })
}
function link(out,name,p,q,s){
 const [x,y,z]=q.map((v,i)=>v-p[i])
 out.push([name,...p,atan2(-z,x),hypot(x,y,z),s,s,atan2(y,hypot(x,z))])
}
// Two equal links meet on the perpendicular bisector. Project the elbow
// hint into that plane to keep the elbows down and out through a full turn.
export function reach(out,hero,y,s,side,hand,yaw,roll,length,anchor,elbowPole){
 const right=side*cos(hero.a),back=-side*sin(hero.a)
 const shoulder=anchor??[hero.x+.327*s*right,y+.796*s,hero.z+.327*s*back]
 const d=hand.map((v,i)=>v-shoulder[i]),span=hypot(...d)
 const pole=elbowPole??[.62*right,-1,.62*back]
 const dot=pole.reduce((a,v,i)=>a+v*d[i],0)/max(1e-8,span*span)
 const bend=pole.map((v,i)=>v-dot*d[i])
 const k=sqrt(max(0,length*length-span*span/4))/max(1e-6,hypot(...bend))
 const elbow=mix(shoulder,hand,.5).map((v,i)=>v+k*bend[i])
 link(out,'upperArm',shoulder,elbow,s)
 link(out,'forearm',elbow,hand,s)
 const palm=['grip',...hand,yaw,s,s,s,roll]
 palm.side=side
 out.push(palm)
}
// A slung rifle lies flat on the back, muzzle over the left shoulder.
export const slung=[-.12,.73,-.235,0,1.01]
// On patrol the rifle lies across the chest, muzzle down to the left, both
// hands on it. Hands that are needed elsewhere leave it hanging on its strap.
export const carried=(free=0)=>{
 const yaw=-.74-.10*free,roll=-.50-.22*free,at=[-.165+.02*free,.90-.13*free,.235+.015*free]
 const line=(d,drop)=>[at[0]+d*cos(yaw)*cos(roll)+drop*sin(-roll)*cos(yaw),at[1]+d*sin(roll)+drop*cos(roll),at[2]-d*sin(yaw)*cos(roll)-drop*sin(-roll)*sin(yaw)]
 return {at,yaw,roll,right:line(-.005,-.055),left:line(.19,-.005)}
}
// Kiên and the tower crew share the same shoulders and handheld props.
export function guardArms(out,p,y,s,xyz,part,action,t,armed=true){
 if(action==='track')action='scan'
 const {a,step=0}=p
 const lift=p.lift??1,breath=.008*sin(t*2)
 const ready=armed&&action==='alert',kick=p.kick??0
 const climbing=action==='climb',busy=!!gestures[action]||action==='scan'
 const hold=armed&&!ready&&!p.stage&&!climbing?carried(busy?smooth(lift*2.5):0):null
 if(armed){
   if(ready)part('rifle',-.115,1.10+breath,.31-.05*kick,-PI/2,-.05+.09*kick)
   // On an errand the supplies take up the back.
   else if(p.stage)part('rifle',.10,.90,.25,PI,-.8)
   else if(hold){part('rifle',...hold.at,hold.yaw,hold.roll);out.at(-1).hold=true}
   else part('rifle',...slung)
   // Something to sort through at the end of an errand.
   if(action==='inspect'&&p.stage)part('box',0,0,.50,0,0,.62)
 }
 // Raise and lower props along with their grips. The rest of the walk
 // leaves both hands free and the barrel pointed up behind the shoulder.
 // Binoculars come all the way up to the eyes, a hand to the ear or brow.
 const lens=.72+.70*lift+breath,forward=.408+.03*lift
 const page=.53+.33*lift+breath
 if(action==='scan'&&lift>.025)part('binoculars',0,lens,forward,0,0,.62*smooth(lift*3))
 if(action==='notes'&&lift>.025)part('page',-.150,page,.42,0,-.08,smooth(lift*3))
 // Nobody starts a gesture on the same beat as the next post.
 const act=gestures[action]?.(t+p.x*.7+p.z*.3)
 for(const side of [-1,1]){
   const hang=hold?side<0?hold.right:hold.left:[side*.33,.62+breath,.063+side*step*.2]
   let hand=hang
   // Stock in the shoulder, the far hand under the barrel, chest turned away.
   if(ready)hand=side<0?[-.110,1.04+breath,.305-.05*kick]:[-.105,1.085+breath,.49-.05*kick]
   else if(action==='climb')hand=[side*.334,1.03+side*step*.39,.392]
   else if(action==='scan')hand=[side*.172,lens-.065,forward-.075]
   else if(action==='notes'&&side<0)hand=[-.113,page+.012,.385]
   else if(act)hand=act[side]
   if(lift<1&&hand!==hang&&!ready)hand=hand.map((v,i)=>hang[i]+(v-hang[i])*lift)
   reach(out,p,y,s,side,xyz(...hand),a,0,s*.372)
   if(hand===hang&&hold)out.at(-1).hold=true
   else if(hand===hang)out.at(-1).swing=step
   if(ready)out.at(-1).turn=-.62
 }
 // The handset goes up to the ear in the fist.
 if(action==='listen'&&lift>.05){
   const q=out.findLast(q=>q[0]==='grip'&&q.side<0),k=.8*s*smooth(lift*3)
   out.push(['minhRadio',q[1],q[2]+.05*s,q[3],a+2.2,k,k,k,0])
 }
}
// Hands of a guard between two looks at the valley, [right, left] by side.
const gestures={
 notes:t=>{
   // Two lines, then the pencil goes to the chin for a thought.
   const [u,v,w]=keyed(t,5.2,[[0,-.06,.98,.42],[1.3,.09,.975,.42],[1.5,-.05,.955,.42],[2.9,.10,.95,.42],[3.3,.10,1.24,.36],[4.5,.11,1.25,.36],[4.9,-.05,.99,.42]])
   const ink=w>.415?.006*sin(t*26):0
   return {1:[u+ink,v+ink,w]}
 },
 listen:t=>({[-1]:[-.30,1.43+.008*sin(t*3),.13],1:keyed(t,4.4,[[0,.28,.74,.24],[1.6,.30,.76,.22],[2.0,.16,1.02,.34],[2.5,.20,.98,.38],[3.0,.15,1.03,.33],[3.5,.28,.75,.24]])}),
 shade:t=>({[-1]:[-.30,.74,.10],1:keyed(t,3.6,[[0,.16,1.52,.33],[1.6,.19,1.51,.32],[2.6,.14,1.53,.33]])}),
 signal:t=>({[-1]:[-.31,.70,.14],1:[.43+.11*sin(t*6.2),1.45-.05*sin(t*6.2)**2,.20+.02*sin(t*3.1)]}),
 time:t=>({[-1]:keyed(t,3.2,[[0,-.03,1.02,.35],[1.4,-.02,1.05,.33],[2.4,-.04,1.01,.35]]),
   1:keyed(t,3.2,[[0,.13,1.00,.36],[.5,.07,1.05,.38],[.7,.10,1.03,.39],[.9,.07,1.05,.38],[2.3,.15,.98,.35]])}),
 ear:t=>({[-1]:[-.30,.72,.12],1:[.29,1.44+.008*sin(t*3),.12]}),
 belt:t=>{
   // Hitch it up twice, then pat the pouches.
   const [u,v,w]=keyed(t,3.8,[[0,.20,.70,.25],[.35,.20,.77,.25],[.7,.20,.70,.25],[1.05,.20,.78,.25],[1.5,.25,.69,.22],[1.9,.28,.74,.24],[2.1,.27,.70,.20],[2.3,.28,.74,.24],[2.5,.27,.70,.20],[3.2,.24,.72,.24]])
   return {[-1]:[-u,v,w],1:[u,v,w]}
 },
 stretch:t=>{
   // Out to the sides, all the way up, hold, then let them drop.
   const [u,v,w]=keyed(t,4.6,[[0,.34,.66,.06],[.9,.62,1.14,.05],[1.7,.22,1.52,.06],[2.7,.19,1.55,.02],[3.4,.60,1.10,.04],[4.0,.36,.68,.02]])
   return {[-1]:[-u,v,w],1:[u,v,w]}
 },
 inspect:t=>({[-1]:keyed(t,2.8,[[0,-.20,.52,.42],[.5,-.10,.40,.50],[.9,-.22,.44,.46],[1.4,-.06,.38,.52],[2.1,-.16,.66,.38]]),
   1:keyed(t,2.8,[[0,.16,.44,.46],[.6,.22,.50,.40],[1.3,.10,.40,.50],[2.1,.08,.68,.38]])})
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
 const tension=phase==='bite'?.27+.137*sin(t*17):phase==='catch'?.34*(1-haul):0
 out.push(['rod',...point(0),a-PI/2,1,1+tension,1,r])
 for(const side of [-1,1])reach(out,hero,seat,s,side,point(side*.124),a-PI/2,r,.354)
 // The end eye is the final point on the curved rod in models.py.
 const tip=point(2.028,-.396*(1+tension))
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
 const rewind=drop?.phase==='return'&&!drop.reward?1-smooth(drop.age/1.946):0
 const travel=attached?descent:rewind
 const head=winch[1]+(pickup[1]-winch[1])*smooth(travel/.5)
 const height=.566+(sea+.32-.566)*smooth((travel-.18)/.82)
 const rope=attached||rewind>0 ? .768-height : .064
 const turn=6*PI*(attached?descent:rewind)
 // Project the centre of the wooden grip through the same transform as the crank.
 const handle=[x-.422*s,y+.234*s*cos(turn),z-.234*s*sin(turn)]
 return {z:head,crank:['crank',x,y,z,-PI/2,s,s,s,turn],handle,rope:max(.064,rope),height,attached}
}
export function crankArm(out,hero,y,s,handle,weight){
 const rest=[hero.x+.106*s*sin(hero.a)-.363*s*cos(hero.a),y+.44*s,hero.z+.106*s*cos(hero.a)+.363*s*sin(hero.a)]
 reach(out,hero,y,s,-1,mix(rest,handle,weight),0,0,.338)
}

// A reader turns a leaf every few seconds and goes back to the edge of the page.
export function leafing(t,y,z){
 const f=(t%5.6+5.6)%5.6,turn=.2+smooth((f-4)/.75)*(PI-.4),k=smooth((f-3.4)/.5)*(1-smooth((f-4.8)/.6))
 return {turn,hand:mix([.28,y-.02,z-.05],[.262*cos(turn),y+.246*sin(turn),z-.08],k)}
}

// Work in local lateral, vertical and forward coordinates. Each prop shares
// the animated hand target, so camera rotation never separates them.
export function worker(out,x,z,a,y,s,t,sit=false,body=null,stride=0){
 const hero={x,z,a},c=cos(a),d=sin(a)
 const point=(u,v,w)=>[x+c*u+d*w,y+v,z-d*u+c*w]
 const object=(name,pos,size=1,yaw=0,roll=0,h=size,depth=size)=>{
   const part=[name,...point(...pos),a+yaw,size,h,depth,roll]
   out.push(part)
   return part
 }
 const hold=(side,pos)=>reach(out,hero,y,s,side,point(...pos),a,0,s*.357)
 object(body??(sit?'angler':'torso'),[0,0,0],s)
 if(sit&&body)object('seatedLegs',[0,0,0],s)
 if(!sit)for(const side of [-1,1])object('boot',[side*.161*s,.464*s,0],s,-PI/2,side*stride*.56)
 return {point,object,hold}
}
export function stableWork(out,key,t,foodId){
 const cow=key==='milk'||key==='feedCow'
 const milking=key==='milk',gather=key==='eggs'
 const [x,z,a]=milking?pen.milk:cow?pen.feedCow:gather?pen.eggs:pen.feedHen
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
   const food=gather?'offf7ca':cropMeshes[foodId]??(cow?'carrot':'grain')
   hold(1,[u,.432+.299*rise,.62-.218*rise])
   object(food,[u-.065,.431+.321*rise,.704-.218*rise],gather?.097:.55,0,.6*rise,gather?.136:.55)
   const pail=[-.34,.552+.03*cos(t*3),.465]
   hold(-1,pail)
   if(gather)object('harvestBasket',[pail[0],pail[1]-.342,pail[2]],.91)
   else{
     seedPail(object,pail)
     for(let i=0;i<6;i++){
       const r=(t*1.45+i/6)%1
       object(cow?'o87c935':'offd939',[u-.065+.1*sin(i*5)*r,.55-.42*r*r,.68+.392*r],.039)
     }
   }
 }
}

export function houseWork(out,action,t,seat=null,mealAge=0){
 const {key,id}=action
 if(key==='eat'||key==='coffee'){
   const cup=key==='coffee',drink=cup||isDrink(id),bowl=isBowl(id)
   const waiting=cup&&(action.pending||mealAge<0)
   const pickup=cup&&action.poured?smooth((mealAge-.24)/.8):1
   const age=action.poured?Math.max(0,mealAge-1.04):mealAge
   const left=1-smooth(age/23)
   // Minh eats to the camera. Everyone else scoops, lifts, chews and looks up.
   const lift=(seat?keyed(t,4.2,[[0,0],[.5,0],[1.3,1],[1.9,1],[2.7,0]])[0]:smooth(.53-.75*cos(2.31*(action.poured?age:mealAge||t))))*smooth(left*10)
   const bite=seat?0:lift*sin(11*t)
   const {object,hold}=seat?worker(out,seat.x,seat.z,seat.a,.267+.014*bite,.859,t,true,seat.body):
     worker(out,3.121,-.704,0,.407+.022*bite,.903,t,true)
   const food=cup?'coffee':'dish'+id
   if(waiting){
     for(const side of [-1,1])hold(side,[side*.246,.562,.394])
     return
   }
   const u=.005+.159*pickup-.133*lift,z=.789-.001*pickup-(seat?.33:.199)*lift
   const y=.651+(seat?.30:drink?.103:.214)*lift+.016*bite
   if(bowl){
     object(food,[0,.716,.783],.914,0,0,.914*(.62+.38*left))
     const stir=seat?smooth(1-3*lift):0
     const spoon=seat?[.212+.03*stir*sin(t*7),.945+.085*lift-.02*stir,.72-.33*lift+.02*stir*cos(t*7)]:[.222+.015*sin(t*3),.991+.012*bite,.747-.211*lift]
     hold(1,spoon)
     object('spoon',spoon,1,0,.39-.293*lift)
     if(left>.05)object('of1b36a',[spoon[0]-.198,spoon[1]-.052+.054*lift,spoon[2]+.021],.064,0,0,.038)
     hold(-1,[-.236,.807,.648])
   }else{
     const height=drink?.155:id===12?.122:.093
     if(drink||left>.015)object(food,[u,y,z],cup?1.078:drink?.854:.854*(.45+.55*left),drink?-PI/2:.081,drink?-.427*lift:.043*bite)
     const ready=cup&&action.poured?smooth(mealAge/.64):1
     for(const side of [-1,1])hold(side,[
       side*.246*(1-ready)+(u+(side===1?.163:-.17))*ready,
       .562+(y+height-.562)*ready,.394+(z-(side===1?.023:.017)-.394)*ready])
     if(cup&&!mealAge)for(let i=0;i<3;i++){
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
// Give the throw room along the path between the beds.
export function playSpot(inside,key){
 const dog=key.startsWith('dog'),sign=dog&&!inside?-1:1
 const [px,pz]=petSpot(inside,dog),ball=key==='dogBall'
 const x=px-sign*1.023,z=pz+(ball?.509:-.176)
 return {x,z,a:ball?atan2(px-x,pz-1.12-z):sign*1.352,goal:pz-(ball?1.12:0)}
}
// Keep all joints, toys and shadows in the same frame as the animal.
// The idle clock is continuous. Games use time since Minh reached the pet.
export function companions(out,inside,key,t,age=t,treatId=9,visitor=null){
 const dog=withPet(key)&&key.startsWith('dog'),cat=withPet(key)&&!dog
 const [mx,mz]=petSpot(inside,false),[dx,dz]=petSpot(inside,true)
 const ball=key==='dogBall',spin=key==='dogSpin',paw=key==='dogPaw'
 const feather=key==='feather',yarn=key==='yarn',treat=['treat','dogTreat'].includes(key)
 const bob=sin(age*5.23),cycle=age%2.8
 const arc=u=>max(0,4*u*(1-u))
 function joints(x,y,z,a,r){
   const c=cos(a),d=sin(a)
   out.push(['o7f5c42',x,.028,z,0,r,.019,r*1.11,0])
   return (name,u,v,w,yaw=0,roll=0)=>{
     const p=[x+c*u+d*w,y+v,z-d*u+c*w]
     if(name)out.push([name,...p,a+yaw,1,1,1,roll])
     return p
   }
 }
 // Bắp follows the ball, bounds up at the catch, and flicks it back.
 const notice=(x,z)=>{
   if(!visitor)return [0,0]
   const u=visitor.x-x,w=visitor.z-z
   return [smooth((2.35-hypot(u,w))/1.55),atan2(u,w)]
 }
 const [hello,bearing]=notice(dx,dz),[rub,facing]=notice(mx,mz)
 const sniff=dog||hello>.3?0:smooth((cos(.41*t)-.27)*3),sit=dog?+(!ball&&!spin):smooth(-(cos(.41*t)+.44)*5)
 // A paw leaves the ground while it swings ahead, not at the end of its reach.
 const trot=(dog?age:t)*(spin?16:8.3),gait=(1-sit)*sin(trot)
 const pace=dog?0:(1-hello)*.34*max(0,cos(.41*t)+.44)
 const leap=ball?.266*arc((cycle-.67)/.89):0
 const away=ball?smooth(age/.68):0
 const turn=spin?2*PI*smooth((cycle-.4)/1.71):0
 const wag=.85*sin(.79*t)+.27
 const yaw=dog?(inside?-1:1)*(1.738-1.184*away)+turn:wag+hello*atan2(sin(bearing-wag),cos(bearing-wag))
 const pup=joints(dx,.028+.014*(1-sit)*Math.abs(cos(trot))+leap,dz-pace-1.12*away-(cat&&!inside?.29:0),yaw,.336)
 pup('pupBody',0,.018-.077*sit,0)
 // The clay body drops its hips and lifts its chest.
 if(sit)out.at(-1).pitch=-.3*sit
 pup('pupTail',0,(.396-.147*sit),-.364,(dog?1.193:.77+.44*hello)*sin(t*(dog?13:6)+hello*sin(7*t)),.129*sin(8*t))
 const head=(.761-.074*sit)+(dog?.046*bob:.02*cos(4*t))-(dog&&treat?.149:0)-.282*sniff
 pup('pupHead',0,head,.27+.121*sniff,.17*sin(2*t),.136*sin(2.57*t)+.21*hello)
 const shake=paw?smooth((.48-cos(3*age))*1.78):0
 let pawTip
 for(const side of [-1,1])for(const front of [-1,1]){
   const step=side*front*gait,folded=front<0?sit:0
   const reachOut=front>0&&side===1?shake:0
   const h=(.323-.069*folded)+.067*(1-sit)*max(0,side*front*cos(trot))+reachOut*(.112+.04*bob)
   const z=front*(.229-.14*folded)+.117*step
   const angle=step*.33-.937*folded-1.34*reachOut
   pup('pupPaw',side*.167,h,z,PI/2,angle)
   if(reachOut)pawTip=pup('',.167,h-.266*cos(angle)-.059,z-.266*sin(angle))
 }

 // Miso pads along the path, curls up for a nap and wakes to play.
 const nap=cat?0:smooth((-cos(.296*t)-.42)*3.2)
 const roam=cat?0:(1-rub)*max(0,sin(t*.296))**2
 const stride=roam*sin(t*9.1),bat=yarn?sin(age*3.52):0
 const spring=feather?arc((age%1.92-.415)/.796):0
 const rest=-.486+.392*sin(t*1.12)
 const angle=cat?-1.73:rest+rub*(1-nap)*atan2(sin(facing-rest),cos(facing-rest))
 const lean=rub*(1-nap)*.114*sin(4*t)
 const kitty=joints(mx-.197*roam+lean*cos(angle),.027+.012*roam*Math.abs(cos(t*9.1))+.444*spring,mz+.306*roam-lean*sin(angle),angle,.312)
 kitty('catBody',0,-.061*nap+.015*sin(3*t),0)
 kitty('catTail',0,.343-.21*nap,-.357,(cat?1.15:.76)*sin(4*t),.23*sin(5*t)-1.39*nap)
 const look=.504-.184*nap+(cat?.041*bob:.019*cos(4*t))-(cat&&treat?.114:0)
 kitty(nap>.82?'catNap':'catHead',0,look,.205,bat*.36+.13*sin(t*2),.124*sin(2.6*t)+.17*nap)
 for(const side of [-1,1])for(const front of [-1,1]){
   const step=side*front*stride,swipe=front>0?max(spring,max(0,side*bat)):0
   kitty('catPaw',side*.133,.234+.053*roam*max(0,side*front*cos(t*9.1))+.19*spring,front*.175+.096*step+.096*swipe,PI/2,step*.3-1.62*swipe-.81*nap)
 }
 if(yarn)kitty('yarn',bat*.24,.126,.473+.112*cos(7.04*age),0,-bat*2)
 if(!dog&&!cat)return

 const {x,z,a}=playSpot(inside,key)
 const {object,hold,point}=worker(out,x,z,a,.04,.9,age,true)
 hold(-1,[-.311,.452+.04*sin(age*3),.433])
 if(ball){
   const hand=[.253,.569+.193*max(0,sin((cycle+.16)*3.48)),.425]
   hold(1,hand)
   const u=cycle<1.12?min(1,max(0,(cycle-.285)/.835)):max(0,1-(cycle-1.12)/.835)
   const p=mix(point(...hand),pup('',0,head-.083,.683),u)
   p[1]+=.495*arc(u)
   out.push(['fetchBall',...p,0,1,1,1,u*7])
 }else if(paw){
   const rest=[.192,.256,.454]
   const p=pawTip?mix(point(...rest),pawTip,shake):point(...rest)
   reach(out,{x,z,a},point(0,0,0)[1],.9,1,p,a,0,.322)
 }else if(feather){
   const hand=[.105+.148*sin(age*3.27),.728+.503*spring+.039*bob,.545]
   hold(1,hand)
   object('featherToy',[hand[0],hand[1]+.11,.59],1.16,-a,.39*bob)
 }else if(spin)hold(1,[.13+.188*cos(turn),.96+.19*sin(turn),.413])
 else if(yarn)hold(1,[.117+.17*bat,.247+.06*bob,.383+.075*sin(7.04*age)])
 else{
   const h=treat?.482+.067*bob:(dog?.949:.817)+.059*bob
   const forward=treat?.515+.06*sin(age*3):.779+.113*sin(age*4)
   hold(1,[.028,h,forward])
   if(treat)object(dog?'dish10':'fish'+treatId,[.034,h+.003,forward+.118],dog?.589:.33,PI/2,.135*bob)
 }
}

// A small pail of grain hangs from the left fist by its handle.
function seedPail(object,[u,v,w]){
 object('pail',[u,v-.204,w],.6)
 object('cornmeal',[u,v-.145,w],.2)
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
   hold(1,[u+.08,y,w]);hold(-1,[take?-.291:-.34,.553,.416])
   if(take){
     object('harvestBasket',[-.291,.211,.416],.91)
     object(cropMeshes[id],[-.291,.366,.416],.363)
   }else seedPail(object,[-.34,.553,.416])
   if(take)object(cropMeshes[id],[u+.06,y-.20,w+.035],.604,0,.37*down)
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
   object('dish8',[.205,y+.055,z+.075],.56)
   object('dish8',[-.155,.665,.545],.5)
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
 hold(-1,[.105,.90+.27*sin(r),w+.27*cos(r)])
}

// Local +X points toward the feeding rail. Each hoof and the neck have
// separate pivots so the animal can look around, graze or take short steps.
export function livestock(out,h,side,z,t,feeding,ready,working,adults=h.count){
 const {model,size,item}=h,bird=side>0
 const count=min(adults,bird?6:4)
 for(let j=0;j<count;j++){
   const s=size*(bird?.89:.79)*(j===0?1:.954),phase=t*(bird?1.87:.89)+(item??h.meat)+j*2.76
   const f=working?0:sin(phase*.72),walk=working?0:cos(phase*.72)
   const a=(side>0?PI:0)+(working?0:.26*f)+side*.16
   const x=side*((bird?2.08:2.37)+(j>=(bird&&count>4?3:2)?1.065:0)+(feeding||working?-.077:.094*f))
   const pz=z+(bird&&count>4?((j%3)-1)*.743:j%2?-.545:.545)+.073*walk
   const cs=cos(a),sn=sin(a),step=sin(phase*5)*walk
   function part(name,u,v,w,roll=0,scale=s,height=scale){
     out.push([name,x+(cs*u+sn*w)*s,.047+v*s,pz+(-sn*u+cs*w)*s,a,scale,height,scale,roll])
   }
   const bob=.01*sin(phase*3)
   part('o7f5c42',0,.012,0,0,s*(bird?.354:.593),.013)
   part(model,0,bob,0,0,s,model==='sheep'&&!ready?.867*s:s)
   const nod=feeding?.79+.18*sin(t*6+j):.18*sin(phase*1.84)+.04
   part(model+'Head',bird?.178:.409,(bird?.456:.803)+bob,0,-nod)
   for(const v of [-1,1])for(const u of bird?[0]:[-1,1]){
     const swing=step*v*(u||1)
     part(model+'Leg',u*.37,(bird?.221:.418)+.062*abs(walk)*max(0,v*(u||1)*cos(phase*5)*(walk<0?-1:1)),v*(bird?.114:.22),.27*swing)
   }
 }
 if(feeding)out.push([bird?'cornmeal':'fodder',side*1.617,.075,z,PI/2,.89,.79,.75,0])
 if(ready&&bird)for(let j=-1;j<=1;j++)out.push(['produce'+item,1.584+.116*j,.096,z+.918+.119*cos(4*j),0,.908,.91,.88,.13*j])
}

export function barnWork(out,h,side,z,t,key,spot,foodId=h.feed){
 const [x,pz,yaw]=spot??[side*.756,z,side*PI/2]
 const {object,hold}=worker(out,x,pz,yaw,.025,.936,t,true)
 const up=.5+.5*sin(t*5.2)
 if(key==='butcher'||key==='incubate'){
   // Pack the portion or line a nest. The inventory changes after this motion.
   object(key==='butcher'?'box':'hay',[0,.08,.636],.432)
   hold(-1,[-.227,.46,.564])
   const pos=[.13,.366+.216*up,.596]
   hold(1,pos)
   if(key==='incubate')object('offf7ca',pos,.078,0,0,.103)
   else object('page',pos,.318,0,.31*up)
 }else if(key==='barnFeed'){
   hold(-1,[-.276,.544,.415]);object('pail',[-.276,.300,.415],.78)
   hold(1,[.127,.414+up*.269,.473+up*.237])
   object(cropMeshes[foodId],[.127,.438+up*.273,.516+up*.238],.42)
   for(let i=0;i<6;i++){
     const k=(t*1.5+i/6)%1
     object(side>0?'offd939':'o87c935',[.127-.32*k+.12*sin(i*3),.72-.46*k*k,.664+.228*k],.043)
   }
 }else if(side>0){
   hold(-1,[-.26,.409,.427]);object('box',[-.236,.246,.423],.545)
   const p=[.264-.36*up,.286+.362*up,.741-.34*up]
   hold(1,p);object('produce'+h.item,p,.612)
 }else if(h.model==='sheep'){
   hold(-1,[-.224,.656,.651])
   const p=[.127,.578+.19*up,.706]
   hold(1,p);object('clippers',p,.913,-1.24,.28*up)
   object('produce152',[-.34,.062,.589],1.04)
 }else{
   object('pail',[0,.055,.667],.847)
   for(const k of [-1,1]){
     const pull=sin(t*6)*k
     hold(k,[k*.123,.524+.078*pull,.696])
     object('offffff',[k*.122,.381,.709],.018,0,0,.078+.038*pull)
   }
 }
}
