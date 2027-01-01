// Each detail mesh has its own source outside the fixed WASM frame buffers.
// WebGL uploads it once. The CPU streams one block at a time into the same
// temporary tail used by valleyCPU, after all projected vertices.
import {mai,femur,tibia,skinDress} from './mai-rig.js'
import {animateFace} from './duet.js'
import {distanceBase} from './detail.js'
import {reach} from './rig.js'
import {leg,sink,knee,squat} from './minh-view.js'
const {cos,sin,hypot,abs,min,max,asin,atan2,sqrt,exp,PI}=Math
export function installCast(bytes,geo){
 const offset=4+new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true)
 if(offset%2||offset>bytes.length)throw Error('Mục lục nhân vật')
 const spec=JSON.parse(new TextDecoder().decode(bytes.subarray(4,offset)))
 const entries=Object.create(null)
 let cursor=0
 for(const [id,start,n,f,pivots] of spec){
   const length=12*n+6*f
   if(!/^(npc|fort)[A-Za-z0-9]+$/.test(id)||id in geo||id in entries||start!==cursor||
      !Number.isInteger(n)||!Number.isInteger(f)||n<1||n>65535||f<1||
      7500000+24*n+length>distanceBase||offset+cursor+length>bytes.length)throw Error('Khối nhân vật '+id)
   const block=bytes.subarray(offset+cursor,offset+cursor+length)
   const indices=new Uint16Array(block.buffer,block.byteOffset+12*n,3*f)
   for(let i=0;i<indices.length;i++)if(indices[i]>=n)throw Error('Đỉnh nhân vật '+id)
   const mesh=entries[id]=[block.byteOffset,n,f,block]
   cursor+=length
   if(pivots!==undefined){
     if(id!=='npcCoatEvening'||!Array.isArray(pivots)||pivots.length!==17||
        !pivots.every(p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isInteger(x)&&abs(x)<2000))||
        offset+cursor+n*4>bytes.length)throw Error('Sai khung xương')
     const joints=bytes.subarray(offset+cursor,offset+cursor+n*4)
     const valid=i=>i<17&&i!==3&&i!==4 // Head and hair have their own mesh.
     for(let i=0;i<joints.length;i+=4)if(!valid(joints[i])||!valid(joints[i+1]))throw Error('Sai chỉ số xương')
     mesh.skin={pivots,joints,data:new Uint8Array(block)}
     cursor+=n*4
   }
 }
 if(!cursor||offset+cursor!==bytes.length)throw Error('Thiếu dữ liệu nhân vật')
 Object.assign(geo,entries)
}
export function castSource(memory,block,tilt=0,n=0){
 const ptr=distanceBase-block.length
 new Uint8Array(memory.buffer,ptr,block.length).set(block)
 // Software has no pitch uniform. Rotate only the temporary copy, including
 // its normals, before the ordinary roll and yaw in the WASM renderer.
 if(tilt){
   const c=cos(tilt),s=sin(tilt),pos=new Int16Array(memory.buffer,ptr,6*n),norm=new Int8Array(memory.buffer,ptr,12*n)
   for(let j=0;j<n;j++){
     const i=j*6,k=j*12,y=pos[i+1],z=pos[i+2],up=norm[k+7],front=norm[k+8]
     pos[i+1]=Math.round(y*c-z*s);pos[i+2]=Math.round(y*s+z*c)
     norm[k+7]=Math.round(up*c-front*s);norm[k+8]=Math.round(up*s+front*c)
   }
 }
 return ptr
}
// Use the sculpted fingers without mixing a guard into Minh's tool batch.
// The small copies also let each skin tone keep its original vertex shading.
export function castHands(geo,buffer,small=false){
 const prefix=small?'npcLite':'npc'
 for(const side of ['L','R'])for(const [tone,gain] of [[1,1,1],[.95,.84,.78],[.8,.64,.58],[.59,.94,1]].entries()){
   const [p,n,f,block]=geo[(small?'npcLiteGrip':'minhGrip')+side]
   const data=new Uint8Array(block?.buffer??buffer,p,n*12+f*6).slice()
   for(let i=0;i<n;i++)for(let c=0;c<3;c++)data[i*12+9+c]*=gain[c]
   geo[prefix+'Palm'+side+tone]=[0,n,f,data]
 }
}
const skin={Mai:0,Tam:1,Kien:2,G0:1,G1:2,G2:0,G3:1,G4:2,G5:1,G8:0,G9:1,G10:2,G11:1,G12:0,G13:2}
// The same headwear travels with a courier or rescue team, including boats.
const headwear=hat=>'V'+hat.replace(/^(look|trail)/,'')
const tones=[0,1,2,0,1,2,0]
const home={chef:'Mai',steward:'Tam',bodyguard:'Kien'}
// Perspective cameras use distance to the actor. The orthographic overview
// has one constant scale. Neither projection changes the actor or their rig.
function detailed([,x,y,z,,s],eyes,scale){
 if(!eyes)return s*scale>43
 return s*eyes.focal>43*hypot(x-eyes.x,y+.95*s-eyes.eye,z-eyes.z)
}
function rig(geo,cloth,face,close){
 const first=close?'npc':'npcLite',second=close?'npcLite':'npc'
 return ready(geo,cloth,face,first)?first:ready(geo,cloth,face,second)?second:null
}
function eveningLeg(out,[,x,y,z,a,s],side,{r,bend,foot}){
 y+=(mai.hip-.464)*s
 const link=(id,length,angle)=>{
   out.push([id,x,y,z,a,s,s,s,angle])
   const along=length*s*sin(angle)
   x+=cos(a)*along
   z-=sin(a)*along
   y-=length*s*cos(angle)
 }
 link('npcEveningThigh',femur,r)
 link('npcEveningShin',tibia,r-bend)
 out.push(['npcEveningShoe',x,y,z,a+.055*side,s,s,s,foot])
}
function step(out,pose,side,prefix,walk=null){
 const start=out.length
 if(walk){
   const [x,z]=walk.aside,r=swing(walk,pose[8],side)
   pose=pose.slice();pose[8]=r
   pose[1]+=x;pose[2]-=(walk.drop+walk.low)*pose[6];pose[3]+=z
   // The first boot drawn is the right one. It swings forward while `dir` is positive.
   let gait=slack(walk,side)
   if(walk.low>0){
     const up=knee(.8*r,gait),down=squat(r,walk),k=min(1,walk.low/.04)
     gait={r:up.r+(down.r-up.r)*k,bend:up.bend+(down.bend-up.bend)*k,foot:up.foot*(1-k)}
   }
   leg(out,pose,side,null,gait)
 }else leg(out,pose,side)
 if(prefix==='npcLite')for(let i=start;i<out.length;i++)out[i][0]=prefix+out[i][0].slice(4)
}
// A point on the upper body, after its bow, sideways roll and yaw.
function joint(body,u,v){
 const [,x,y,z,a,,,,r]=body,bow=body.pitch||0
 const w=v*sin(bow)
 v*=cos(bow)
 const side=u*cos(r)-v*sin(r)
 return [x+cos(a)*side+sin(a)*w,y+v*cos(r)+u*sin(r),z-sin(a)*side+cos(a)*w]
}
const slack=({dir,lift,on,lean,drag,own,foot},side)=>{
 const f=foot[side],k=(side*dir<0?lift:0)*(1-own)+f.lift*own
 return {lift:k*(side===drag?.22:1),on,ease:max(0,side*lean)*(1-on),push:own>.5?f.push:null,land:f.land}
}
// The lower of the two soles carries the body.
const settle=(walk,a,b)=>{walk.drop=min(sink(swing(walk,a,-1),slack(walk,-1)),sink(swing(walk,b,1),slack(walk,1)))}
// Callers only say that somebody walks, each at a tempo of their own. The feet
// follow the ground actually covered: a planted sole stays where it landed, and
// a faster walker takes longer steps. Anyone marching on the spot, or seen for
// the first time, keeps the caller's swing.
const strides=new Map()
function stride(key,r,t,[,x,,z,a,,h]){
 let g=strides.get(key)
 if(!g||t<g.t||t-g.t>1)strides.set(key,g={r,t,x,z,a,dir:1,peak:.3,on:0,phase:0,v:0,own:0,still:0})
 const dt=t-g.t
 if(dt>0){
   const moved=abs(r-g.r)>.0008,dx=x-g.x,dz=z-g.z,far=hypot(dx,dz),ahead=dx*sin(a)+dz*cos(a)
   if(moved){g.dir=r>g.r?1:-1;g.still=0}
   else g.still+=dt
   g.on=min(1,max(0,g.on+(g.still>.12?-4:5)*dt))
   g.peak=max(.12,abs(r),g.peak*(1-.5*dt))
   if(!g.on)g.phase=.6*PI
   // Turning on the spot shuffles the feet as well.
   const move=far>.7?0:far*(ahead<-.3*far?-1:1)+.15*h*abs(sin((a-g.a)/2))
   g.v+=(move/dt-g.v)*(1-exp(-8*dt))
   g.phase+=PI*move/(h*paceOf(g.v))
   g.own+=((g.on>0&&abs(g.v)>.1?1:0)-g.own)*(1-exp(-10*dt))
   Object.assign(g,{r,t,x,z,a})
 }
 const speed=abs(g.v),part=min(1,abs(r)/g.peak),foot={}
 for(const side of [-1,1])foot[side]=tread(g.phase/(2*PI)+(side>0?.5:0),speed,g.on)
 return {dir:g.dir,on:g.on,lift:g.on*sqrt(1-part*part)*min(1,g.peak*2.1),foot,
   own:g.own,tread:(foot[-1].r-foot[1].r)/2,speed:g.own*speed,drop:0,lean:0,low:0,back:0,aside:[0,0]}
}
// Length of one step in body heights.
const paceOf=v=>min(.82,.24+.19*abs(v))
// One leg through a cycle: the planted sole runs back with the ground, then
// swings ahead. Both feet are down for a moment, unless the walk is a run.
function tread(u,speed,on){
 u-=Math.floor(u)
 const down=.6-.18*min(1,max(0,(speed-1.4)/1.1)),air=max(0,(u-down)/(1-down)),far=down*paceOf(speed)
 const at=air?far*(2*air*air*(3-2*air)-1):far*(1-2*u/down)
 return {r:asin(max(-.95,min(.95,2*at)))/.8,lift:on*sin(PI*air)**.7*min(1,.40+.24*speed),
   push:air?max(0,1-5*air):max(0,(u-down+.13)/.13),land:air?max(0,4*air-3):max(0,1-12*u)}
}
const swing=(walk,r,side)=>r+(walk.foot[side].r-r)*walk.own
const ease=(lo,hi,v)=>{v=min(1,max(0,(v-lo)/(hi-lo)));return v*v*(3-2*v)}
const near=(v,k)=>min(k,max(-k,v))
// The jobs only choreograph hands and boots. Let the spine follow: bend to
// low work, turn with the busy hand, sway with each step, breathe at rest.
// The head watches the work, and a visitor who comes close.
function posture(list,i,p,eyes,t,walk){
 const [,x,y,z,a,s,h]=p,c=cos(a),d=sin(a),u=t+x*.9+z*.4
 const hands=[]
 let step=0,turn=0
 for(let j=i+1;j<min(list.length,i+24)&&!leads(list[j]);j++){
   const q=list[j]
   if(q[0]==='boot'&&!step)step=(walk?swing(walk,q[8],-1):q[8])/.6
   if(q[0]!=='grip'||q.swing!=null||q.hold)continue
   if(q.turn)turn=q.turn
   const dx=q[1]-x,dz=q[3]-z
   hands.push([(c*dx-d*dz)/s,(q[2]-y)/h,(d*dx+c*dz)/s,q.side??(hands.length?1:-1)])
 }
 step=near(step,1)
 const rest=1-min(1,abs(step)*3)
 let bow=.03+.05*abs(step),twist=-.10*step,yaw=.09*step,nod=-.02,tilt=.045*rest*sin(.47*u)
 if(hands.length){
   const mid=[0,1,2].map(k=>hands.reduce((sum,q)=>sum+q[k],0)/hands.length)
   const pull=hands.length>1?near(hands[0][2]-hands[1][2],.5)*(hands[0][0]<hands[1][0]?1:-1):0
   bow+=near(.55*(mid[2]-.42)+.42*(.85-mid[1])+.03,.20)+.14
   twist+=near(.46*pull+.36*mid[0],.34)
   const reach=max(.22,mid[2])
   nod=near(.55*atan2(1.34-mid[1],reach),.44)-.5*bow
   yaw+=near(.65*atan2(mid[0],reach),.5)
   bow=max(-.05,bow-.14)-.12*ease(1.25,1.5,min(...hands.map(q=>q[1])))
   // A rifleman stands side on and looks along the barrel.
   if(turn){const aim=min(1,abs(turn)/.6);twist=turn;yaw=-.9*turn;nod=.02;tilt=.21*turn;bow=.03+.07*aim}
 }
 if(eyes&&!turn){
   const dx=eyes.x-x,dz=eyes.z-z,far=hypot(dx,dz)
   const side=atan2(sin(atan2(dx,dz)-a),cos(atan2(dx,dz)-a))
   // Busy people glance up now and then. Idle ones keep looking.
   const wish=hands.length?ease(.72,.9,sin(.83*u)):1
   const k=ease(4.2,2.6,far)*ease(2.1,1.35,abs(side))*wish
   yaw+=(near(side,1.05)-twist-yaw)*k
   nod+=(near(atan2(y+1.45*h-eyes.eye,max(.4,far)),.4)-bow-nod)*k
   tilt+=.07*k*rest*sin(.9*u)
 }
 return {hands,aim:turn?1:0,low:0,bow,twist,yaw,nod,tilt,roll:.05*step+.014*rest*sin(.61*u),breath:.011*sin(1.9*u)}
}
// Arms keep their length. Fold at the hips, then at the knees, until both
// hands get to their job. `seat` is how far a sitter's hips are down already.
const span=.45
function stoop(mood,seat,stand,dip=0){
 const {hands,bow,twist}=mood
 delete mood.hands
 mood.low=dip
 if(!hands.length||mood.aim)return
 const low=ease(.86,.42,min(...hands.map(q=>q[1]))),more=.10+.14*ease(1.25,1,min(...hands.map(q=>q[1])))+.48*low,sunk=max(0,.28*low-dip)*stand
 const far=k=>{
   const b=bow+more*k,ahead=.388*sin(b),up=.7-seat-dip-sunk*k+.388*cos(b)
   return max(...hands.map(([u,v,w,side])=>hypot(u-.212*side*cos(twist)-ahead*sin(twist),v-up,
     w+.212*side*sin(twist)-ahead*cos(twist)+.3*(dip+sunk*k))))
 }
 let k=0
 const reach=far(0),most=far(1)
 if(reach>span&&most<reach){
   k=1
   if(most<span){
     let from=0
     for(let i=0;i<9;i++){const mid=(from+k)/2;if(far(mid)>span)from=mid;else k=mid}
   }
 }
 mood.bow+=more*k;mood.low=dip+sunk*k
 mood.nod=min(mood.nod-.4*more*k,.9-mood.bow)
}
// A body has weight. The spine and the head arrive a moment after the hands.
const habits=new Map()
function follow(key,mood,[,x,,z],t){
 const g=habits.get(key),dt=g?t-g.t:-1
 if(dt>=0&&dt<.5&&hypot(x-g.x,z-g.z)<.6){
   const k=1-exp(-11*dt)
   for(const id in mood)mood[id]=g.mood[id]+(mood[id]-g.mood[id])*k
 }
 habits.set(key,{t,x,z,mood:{...mood}})
}
function pose(body,{bow,twist,roll,breath}){
 const [id,x,y,z,a,s,h,d,r]=body,hip=(id==='npcCoatEvening'?mai.hip:.7)*h
 const out=[id,x-sin(a+twist)*hip*sin(bow),y+hip*(1-cos(bow)),z-cos(a+twist)*hip*sin(bow),a+twist,
   s*(1-.5*breath),h*(1+breath),d*(1+.8*breath),r+roll]
 out.pitch=bow
 out.stance=body
 return out
}
// A holster, anything on the back or a rifle across the chest belongs to the torso, not to the spot it was drawn.
function worn(q,body,held=false){
 const [,x,y,z,a,,h]=body.stance,c=cos(a),d=sin(a)
 const dx=q[1]-x,dz=q[3]-z,v=q[2]-y,w=d*dx+c*dz
 if(!held&&q[0]!=='sidearm'&&(w>(q[0]==='rifle'?.3:-.08)*h||w<-.5*h||v<.3*h||v>1.6*h||abs(c*dx-d*dz)>.5*h))return q
 // Carry the offset behind the spine through the bow as well.
 const bow=body.pitch,turn=body[4]
 const at=joint(body,c*dx-d*dz,v),e=w*cos(bow)
 const out=[q[0],at[0]+sin(turn)*e,at[1]-w*sin(bow),at[2]+cos(turn)*e,q[4]+turn-a,q[5],q[6],q[7],q[8]+body[8]]
 // Nearly upright, the same bow turns the item itself.
 out.pitch=bow*abs(cos(q[4]-a))
 return out
}
function arm(out,body,hand,k,cloth,tone,prefix,walk=null){
 const [,x,y,z,a,s,h]=body.stance??body
 const evening=cloth==='Evening'
 const shoulder=joint(body,k*(evening?mai.halfShoulder:.212)*s,(evening?mai.shoulder:1.088)*h)
 const target=hand.slice(1,4)
 // Only retarget a free arm. Every carried prop already owns a wrist target.
 if(hand.swing!=null){
   const pace=walk?hand.swing-(walk.tread/.615+hand.swing)*walk.own:hand.swing,run=walk?min(1,max(0,walk.speed-1.3)):0
   const w=(.120-k*pace*.23+.10*run)*s,u=k*(.285-.045*max(0,-k*pace)-.05*run)*s
   target[0]=x+u*cos(a)+w*sin(a)
   target[1]=y+s*(.690+.040*pace**2+.10*max(0,-k*pace)**1.5+.14*run)
   target[2]=z+w*cos(a)-u*sin(a)
 }
 const j=out.length
 const pole=evening?[.22*k*cos(a)-sin(a),-.54,-.22*k*sin(a)-cos(a)]:null
 reach(out,{x,z,a},y,s,k,target,hand[4],hand[8],s*(evening?(mai.arm+mai.forearm)/2:.236),shoulder,pole)
 out[j][0]=prefix+'Arm'+cloth
 out[j+1][0]=prefix+'Wrist'+cloth
 const palm=out[j+2]
 if(evening){
   palm[0]=k<0?'npcEveningPalmL':'npcEveningPalmR'
   const wrist=out[j+1],dx=palm[1]-wrist[1],dz=palm[3]-wrist[3]
   palm.pitch=-.57*atan2(dx*sin(a)+dz*cos(a),wrist[2]-palm[2])
   palm[8]=k*.055
 }else{
   palm[0]=prefix+(k<0?'PalmR':'PalmL')+tone
   palm[5]=palm[6]=palm[7]=s*.7
 }
}
function ready(geo,cloth,face,prefix){
 return geo[prefix+'Eyes']&&geo[prefix+'Coat'+cloth]&&geo[prefix+'Head'+face]&&
   geo[prefix+'Arm'+cloth]&&geo[prefix+'Wrist'+cloth]
}
function head(out,body,face,t,prefix,look=null,mood=null){
 const [,x,y,z,a,s,h,,r]=body
 const u=t+face.charCodeAt(0)*.27+x*.08
 const height=face==='Evening'?mai.eyes:1.408,scale=face==='Evening'?mai.head*s:s
 const at=[...joint(body,0,height*h+.004*s*sin(2.6*u)),a+(face==='Evening'?0:.071*sin(1.15*u))]
 // Necks lean forward a little, nobody stands like a tin soldier.
 if(mood){at[0]+=.028*s*sin(a);at[2]+=.028*s*cos(a)}
 if(mood)at[3]+=mood.yaw
 if(look){
   // Original focus, chewing, head turn and lean relative to its neck joint.
   at[0]+=(look[1]-x)*.64
   at[1]+=(look[2]-y-.931*h)*.6
   at[2]+=(look[3]-z)*.64
   at[3]=look[4]
 }
 // The close portrait blinks in two beats: quick closure, softer opening.
 const phase=(u%7.9+7.9)%7.9
 const blink=face==='Evening'?1-.956*max(ease(1.6,1.69,phase)*ease(1.89,1.71,phase),
   ease(5.85,5.94,phase)*ease(6.10,5.97,phase)):min(1,.08+abs((u%4.7+4.7)%4.7-2.2)*12)
 const roll=mood?.5*r+mood.tilt:r,from=out.length
 out.push([prefix+'Head'+face,...at,scale,scale,scale,roll])
 if(face[0]!=='Z')out.push([face==='Evening'?'npcEveningEyes':prefix+'Eyes',...at,scale,scale*blink,scale,roll])
 if(mood)for(let i=from;i<out.length;i++)out[i].pitch=body.pitch+mood.nod
}
// The next person in the draw list. A job can insert a prop between its own parts.
const leads=q=>{
 const name=q[0]
 return q.kit||name.startsWith('coat')||threats[name]||name==='dozing'||name==='maiAsleep'||home[name]||name.startsWith('ranger')||name==='torso'||name.startsWith('minh')
}
// The old raider arm rotates around its shoulder. Reconstruct its hand in
// world space, or use the oar pivot itself when a boat is being rowed.
function raidHand([,x,y,z,a,w,h,,r],oar,standing){
 if(oar?.[0]==='raidOar')return oar
 // On foot only, blend the old downswing up to the new shoulder.
 // A swimmer's elongated stroke, raised rope grip and fall stay in place.
 if(standing&&w===h)y+=.31*h*min(1,max(0,-r*1.5))
 const u=.45*w*cos(r)-.041*h*sin(r)
 return ['grip',x+u*cos(a),y+.45*w*sin(r)+.041*h*cos(r),z-u*sin(a),a,w,h,w,r]
}
const threats={raider:'R0',intruder0:'R1',intruder1:'R2',intruder2:'R3',intruder3:'R4',
 intruder4:'R5',intruder5:'R6',walker0:'Z0',walker1:'Z1',walker2:'Z2'}
const raidTone=[1,2,0,2,1,0,0]
// On the rope: one fist holds while the other reaches past it, the knees draw
// up, then the legs push. The gripping hand stays at its spot on the rope.
function climbing(out,list,i,key,t,prefix){
 const p=list[i],[,x,y,z,a,s]=p,u=p.climb/(2*PI),push=.5-.5*cos(2*p.climb)
 const body=pose([prefix+'Coat'+key,...p.slice(1)],{bow:.10-.10*push,twist:.20*sin(p.climb),roll:.05*sin(p.climb),breath:0})
 out.push(body)
 head(out,body,key,t,prefix,null,{yaw:-.15*sin(p.climb)+.25*sin(t*.9),nod:-.30,tilt:0})
 const number=+key[1],sleeve=number?'sleeveRaid'+(number-1):'climbArm'
 for(const k of [-1,1]){
   const f=(u+(k>0?.5:0))%1,hold=f<.68,far=hold?1-f/.68:ease(.68,1,f)
   const h=1.0+.44*far,w=.27+(hold?0:-.07*sin(PI*(f-.68)/.32)),side=k*(.03+(hold?0:.07*sin(PI*(f-.68)/.32)))
   arm(out,body,['grip',x+s*(side*cos(a)+w*sin(a)),y+s*h,z+s*(w*cos(a)-side*sin(a)),a,s,s,s,.2*k],k,key,raidTone[number],prefix)
 }
 let boots=0
 for(;i+1<list.length;i++){
   const q=list[i+1]
   if(q[0]==='boot'&&boots<2){
     const from=out.length,side=boots++?1:-1
     // Ankles cross around the rope.
     leg(out,q,side,null,{r:1.20-.50*push+.06*side,bend:1.75-.75*push,foot:.35})
     if(prefix==='npcLite')for(let j=from;j<out.length;j++)out[j][0]=prefix+out[j][0].slice(4)
   }else if(q[0]!==sleeve)break
 }
 return i
}
// Nine sculpted walkers. Some swap clothes, so a pack is never a row of twins.
const wardrobe=[0,1,2,3,4,5,6,7,8].map(k=>[k,k]).concat([[0,5],[1,8],[2,4],[3,7],[5,2],[6,0],[8,1],[0,6],[2,8]])
const dressed=n=>{
 const [face,cloth]=wardrobe[n%wardrobe.length]
 return clay.has('npcLiteCoatZ'+cloth)&&clay.has('npcLiteHeadZ'+face)?['Z'+face,'Z'+cloth]:null
}
// Down on both knees at a carcass: tear with one hand, bring it up, chew.
function gnawing(out,p,t,prefix,face,cloth){
 const [,x,y,z,a,s]=p,u=(t*.34+p.who*.37)%1,up=ease(.30,.52,u)*(1-ease(.84,1,u)),tug=up?0:.05*sin(t*9)
 const low=.34,back=.10,stance=['',x-sin(a)*back*s,y-low*s,z-cos(a)*back*s,a,s,s,s,0]
 const body=pose([prefix+'Coat'+cloth,...stance.slice(1)],{bow:.98-.34*up+tug,twist:.16*sin(u*2*PI),roll:.03*sin(t*1.3),breath:0})
 out.push(body)
 head(out,body,face,t,prefix,null,{yaw:.12*sin(t*.8+p.who),nod:-.18+.10*up+.07*sin(t*11)*up,tilt:.10*sin(t*.6)})
 const at=(u,v,w)=>['grip',x+s*(u*cos(a)+w*sin(a)),y+v*s,z+s*(w*cos(a)-u*sin(a)),a,s,s,s,0]
 for(const k of [-1,1]){
   const lift=k<0?up:.12*up
   arm(out,body,at(k*(.17-.11*lift),.14+.46*lift+(k>0?tug:0),.46-.05*lift),k,cloth,3,prefix)
   const from=out.length
   leg(out,['shoe',x+k*.12*s*cos(a)-sin(a)*back*s,y+(.464-low)*s,z-k*.12*s*sin(a)-cos(a)*back*s,a,s,s,s,0],k,null,{r:1.15,bend:2.25,foot:.5})
   if(prefix==='npcLite')for(let j=from;j<out.length;j++)out[j][0]=prefix+out[j][0].slice(4)
 }
}
function hazard(out,list,i,key,t,prefix,lively,counts){
 const p=list[i]
 if(lively&&p.climb!=null)return climbing(out,list,i,key,t,prefix)
 const skin=lively&&p.who!=null&&dressed(p.who),face=skin?skin[0]:key
 if(skin)key=skin[1]
 if(lively&&p.mode==='feed'){gnawing(out,p,t,prefix,face,key);return i}
 let body=[prefix+'Coat'+key,...p.slice(1)]
 const [,x,y,z,a,s]=body
 const undead=key[0]==='Z',number=+key[1]
 let mood=null,walk=null
 const sole=list[i+1]
 if(lively&&(sole?.[0]==='shoe'||sole?.[0]==='boot'&&abs(p[8])<.1&&abs(sole[8])<.95)){
   const order=(counts.get(key)||0)+1
   counts.set(key,order)
   walk=stride(p.who!=null?'walker'+p.who:key+order,sole[8],t,p)
   if(undead)walk.drag=(p.who??number)%3?(p.who??number)%2?1:-1:0
   settle(walk,sole[8],list.slice(i+2).find(q=>q[0]===sole[0])?.[8]??-sole[8])
   body[2]-=walk.drop*s
 }
 if(lively&&undead){
   // Shoulders lead, the head lolls after them and snaps up now and then.
   // Each one is broken in its own way: hunched, tipped aside or stiff.
   const own=p.who??number,u=t*(1.1+.13*(own%5))+own*2.1,jerk=ease(.86,.97,sin(u*.61)),hunt=p.mode==='sprint'||p.mode==='siege'
   const way=own%2?1:-1,stepping=walk?walk.tread*walk.on:0
   mood={bow:[.26,.12,.19,.34][own%4]+.03*sin(2*u)+(hunt?.14:0),twist:.10*sin(u)-.22*stepping,roll:way*[.03,.10,.06][own%3]+.05*sin(u+.6)+.10*stepping,breath:0,
     yaw:-.10*sin(u)+(hunt?.06:.30)*sin(u*.37),nod:(hunt?-.16:.10)+.06*sin(2*u+.9)-.22*jerk,tilt:way*[.22,.10,.30][own%3]+.10*sin(u*.5)*(1-.8*jerk)}
   body=pose(body,mood)
 }
 out.push(body)
 head(out,body,face,t,prefix,null,mood)
 if(undead){
   const swing=sin(t*3.4+number+x*.3)+p[8]*11,own=p.who??number,hunt=p.mode==='sprint'||p.mode==='siege'
   for(const k of [-1,1]){
     let u=s*k*(.245+.041*swing),w=s*(.402-.076*k*swing),h=y+s*(.986+.123*k*swing+.041*number),turn=a-PI/2
     let hand=['grip',x+u*cos(a)+w*sin(a),h,z-u*sin(a)+w*cos(a),turn,s,s,s,-.24]
     if(mood){
       // Dead weight hangs and swings late. Only a chase brings the claws up.
       const q=t*(1.1+.13*(own%5))+own*2.1,lag=walk?-.5*k*walk.tread*walk.on:0
       const raised=hunt?1:[0,k<0?.75:0,k>0?.55:.1,.35][own%4],claw=hunt?.07*sin(q*4+k):.02*sin(q*1.7+k)
       const side=.30-.10*raised,rest=[side*k,.60+.44*raised+claw,.13+.26*raised+lag*(1-raised)+.05*sin(q+k)]
       // Hands belong to the crooked spine above them, not to the ground.
       const at=joint(['',...body.stance.slice(1,4),a,1,1,1,body[8]*.7],rest[0]*s,rest[1]*s)
       const ahead=s*(rest[2]+.62*sin(mood.bow)*(.3+.5*rest[1]))
       hand=['grip',at[0]+ahead*sin(a),at[1]-.05*s*mood.bow,at[2]+ahead*cos(a),turn,s,s,s,-.24-.5*(1-raised)]
     }
     arm(out,body,hand,k,key,3,prefix)
     if(list[i+1]?.[0]==='shoe'){
       const shoe=list[++i].slice()
       shoe[2]+=(.464-.396)*s
       // One leg still works. The other is dragged along.
       step(out,shoe,k,prefix,walk)
     }
   }
   return i
 }
 // The bank, rope, skiff and fall poses interleave feet and sleeves in
 // different orders. Consume only this actor's matching parts.
 const sleeve=number?'sleeveRaid'+(number-1):'climbArm'
 let arms=0,boots=0
 for(;i+1<list.length;){
   const q=list[i+1]
   if(q[0]==='boot'&&boots<2){
     if(abs(p[8])>.6||abs(q[8])>.95)out.push(q)
     else step(out,q,boots?1:-1,prefix,walk)
     boots++
   }else if(q[0]===sleeve&&arms<2){
     const next=list[i+2]
     arm(out,body,raidHand(q,next,abs(p[8])<.1),arms?1:-1,key,raidTone[number],prefix)
     arms++
     if(next?.[0]==='raidOar'){
       out.push(next)
       i++
     }
   }else break
   i++
 }
 return i
}
// Dress the final visible pose only. Game logic, order IDs and hand targets
// remain owned by the actor routines. The two detail levels share every joint.
export function dressCast(list,geo,eyes,t,scale=0,lively=false){
 if(!geo.npcLiteEyes&&!geo.npcEyes&&!geo.npcHeadEvening)return list
 const out=[],counts=new Map()
 for(let i=0;i<list.length;i++){
   const p=list[i],id=p[0]
   if(p.patient||id==='maiAsleep'||id==='dozing'){
     const key=p.patient?'G8':id==='maiAsleep'?'Mai':p.crew===6?'Kien':p.crew===7?'Tam':'G'+p.crew
     const full='npcRest'+key,lite='npcLiteRest'+key
     const rest=geo[full]&&(!geo[lite]||detailed(p,eyes,scale))?full:lite
     out.push(geo[rest]?[rest,...p.slice(1)]:p)
     continue
   }
   const threat=threats[id]
   if(threat){
     const prefix=rig(geo,threat,threat,detailed(p,eyes,scale))
     if(prefix)i=hazard(out,list,i,threat,t,prefix,lively,counts)
     else out.push(p)
     continue
   }
   const watch=(p.crew!=null||p.lower!=null)&&id.startsWith('ranger')
   const kit=p.kit
   const cloth=p.evening?'Evening':kit?id.slice(4):watch?'Watch'+id.slice(6):home[id]
   if(!cloth){
     out.push(p)
     continue
   }
   const face=kit?(kit.captain!=null?'M'+kit.captain:headwear(kit.hat)):watch?'G'+(p.lower??p.crew):cloth
   const tone=p.evening?0:kit?(tones[kit.captain]??+kit.face.slice(-1)):(skin[face]??1)
   const look=kit&&(list[i+1]?.[0]===kit.face?list[i+1]:list[i+2]?.[0]===kit.face?list[i+2]:null)
   const prefix=p.evening?'npc':rig(geo,cloth,face,detailed(p,eyes,scale))
   if(!prefix){
     out.push(p)
     continue
   }
   const first=out.length,order=(counts.get(face)||0)+1
   counts.set(face,order)
   const seated=list[i+1]?.[0]==='seatedLegs'
   let body=[prefix+'Coat'+cloth,...p.slice(1)]
   if(seated)body[2]-=.226*p[6]
   let walk=null,dip=0
   const key=face+order
   if(lively&&!p.duet){
     const mine=list.slice(i+1,i+24),last=mine.findIndex(leads)
     const [boot,other]=(last<0?mine:mine.slice(0,last)).filter(q=>q[0]==='boot')
     if(other){
       walk=stride(key,boot[8],t,p)
       settle(walk,boot[8],other[8])
       // Callers crouch by pushing the coat down over the boots. Bend the knees instead.
       const down=(boot[2]-p[2])/p[6]-.464
       if(down>.03){dip=min(.3,down);body[2]+=down*p[6]}
     }
   }
   const duet=p.duet
   const mood=duet?{bow:duet.bow,twist:duet.twist??0,roll:duet.tilt*.32,breath:.006*duet.sway,
     nod:duet.nod,yaw:duet.glance,tilt:duet.tilt}:lively?posture(list,i,dip?body:p,eyes,t,walk):null
   // Lookouts, readers and riflemen already choose where to look.
   if(mood&&look&&!mood.aim){
     mood.yaw=.35*mood.yaw+near(look[4]-p[4],1)
     mood.nod+=near((look[2]-p[2])/p[6]-.931,.08)*-1.6
   }
   if(duet)body=pose(body,mood)
   else if(mood){
     if(walk){
       // Weight settles on one leg, then the other, every few seconds.
       walk.lean=ease(.1,.7,abs(sin(.34*t+p[1])))*(sin(.34*t+p[1])<0?-1:1)
       const idle=(1-walk.on)*walk.lean
       body[1]-=.022*idle*p[5]*cos(p[4]);body[3]+=.022*idle*p[5]*sin(p[4])
       mood.roll+=.022*idle;mood.tilt-=.03*idle
       mood.bow+=walk.on*(.11+.10*max(0,walk.speed-1));mood.nod-=walk.on*.07
     }
     stoop(mood,seated?.226:0,walk?1-walk.on:0,dip)
     follow(key,mood,p,t)
     if(walk){
       // The seat goes back as the knees go forward.
       walk.low=mood.low;walk.back=.3*mood.low
       walk.aside=[-sin(p[4])*walk.back*p[5],-cos(p[4])*walk.back*p[5]]
       body[1]+=walk.aside[0];body[2]-=(walk.drop+walk.low)*p[6];body[3]+=walk.aside[1]
     }
     body=pose(body,mood)
   }
   out.push(body)
   head(out,body,face,t,prefix,mood?null:look,mood)
   let hands=0,feet=0
   const end=i+24
   // A job can insert a prop between body and hands, or alternate boots
   // and arms on a rope. Stop at the next person, never process Minh here.
   for(;i+1<list.length&&hands<2&&i<end;){
     const q=list[i+1],name=q[0]
     if(leads(q))break
     if(kit&&(name===kit.face||name===kit.hat)){
       // The new sculpt combines the hair and headwear.
     }else if(name==='watchBadge'&&watch){
       // Its chevrons are built into the cap of the close model.
     }else if(name==='boot'&&feet<2){
       const side=feet++?1:-1
       if(p.evening){
         const bend=(duet.bend??0)+side*(duet.stride??0)*.19
         eveningLeg(out,q,side,duet.feet?.[feet-1]??{r:bend,bend:2*bend,foot:-1.36*(duet.approach??0)})
       }else step(out,q,side,prefix,walk)
     }else if(name===(kit?.arm??'upperArm')&&list[i+2]?.[0]===(kit?.cuff??'forearm')&&list[i+3]?.[0]==='grip'){
       const hand=list[i+3]
       arm(out,body,hand.hold&&mood?Object.assign(worn(hand,body,true),{side:hand.side}):hand,hand.side??(hands?1:-1),cloth,tone,prefix,walk)
       hands++
       i+=2
     }else out.push(mood?worn(q,body,q.hold):q)
     i++
   }
   if(p.evening&&geo.npcCoatEvening.skin){
     // Retarget the same IK joints as the private rig. Render one stitched
     // dress instead of overlapping rigid pieces at elbows and knees.
     const face=out[first+1],eyes=out[first+2]
     const closed=1-eyes[6]/eyes[5]
     eyes[6]=eyes[5]
     if(closed>0)animateFace(geo,face,eyes,closed)
     body.bones=out.splice(first+3)
     skinDress(geo.npcCoatEvening,body,face,duet)
   }
   // All visible parts, down to the moving hands, belong to this person.
   if(!kit&&p.lower==null&&(watch||home[id])){
     const person=watch?p.crew:id==='chef'?14:id==='steward'?7:6
     for(let j=first;j<out.length;j++)if(out[j][0].startsWith('npc'))out[j].person=person
   }
 }
 return out
}

// Hand-sculpted stand-ins share every joint with the cast above. WebGL swaps
// them in once both clay packs arrive. Palms borrow Minh's, in each skin tone.
const girth={Mai:.93,Kien:1.04,Watch1:1.03,Watch2:.98}
// Minh's clay palms in the three skin tones, in the order of `skin` above.
const clay=new Map(),tint=[[1.052,1.073,1.17],[.967,.947,.906],[.862,.795,.717],[.70,1.08,1.15]]
// Hands follow the face, whoever happens to wear it.
const palms={Vy:2,Hawk:1,Beanie:0,Blade:0,Shade:1,Fang:2,Punk:1,Sun:0,Denim:1,Rose:0,Blue:1,Knit:0,Buns:0,Silver:1,Braids:1,Amber:0,Cloud:1,Lime:1,Hat0:0,Hat1:1,Hat3:0}
// Distant sleeves: merge the vertices that share a cell of a coarse grid.
export function thinned([start,n,f,block],cells=7){
 const from=new DataView(block.buffer,start),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9]
 const read=(i,k)=>from.getInt16(i*12+k*2,true)
 for(let i=0;i<n;i++)for(let k=0;k<3;k++){lo[k]=min(lo[k],read(i,k));hi[k]=max(hi[k],read(i,k))}
 const step=max(1,(hi[0]-lo[0])/cells),wide=max(1,(hi[1]-lo[1])/4),ids=new Map(),to=[],sums=[]
 for(let i=0;i<n;i++){
   const key=[0,1,2].map(k=>Math.round((read(i,k)-lo[k])/(k?wide:step))).join()
   if(!ids.has(key)){ids.set(key,sums.length);sums.push(new Array(10).fill(0))}
   const q=sums[to[i]=ids.get(key)]
   for(let k=0;k<3;k++){q[k]+=read(i,k);q[3+k]+=from.getInt8(i*12+6+k);q[6+k]+=from.getUint8(i*12+9+k)}
   q[9]++
 }
 const faces=[]
 for(let i=0;i<f;i++){
   const t=[0,1,2].map(k=>to[from.getUint16(n*12+i*6+k*2,true)])
   if(t[0]!==t[1]&&t[1]!==t[2]&&t[0]!==t[2])faces.push(t)
 }
 const data=new Uint8Array(sums.length*12+faces.length*6),out=new DataView(data.buffer)
 for(const [i,q] of sums.entries()){
   const long=hypot(q[3],q[4],q[5])||1
   for(let k=0;k<3;k++){out.setInt16(i*12+k*2,Math.round(q[k]/q[9]),true);out.setInt8(i*12+6+k,Math.round(127*q[3+k]/long));out.setUint8(i*12+9+k,Math.round(q[6+k]/q[9]))}
 }
 for(const [i,t] of faces.entries())for(let k=0;k<3;k++)out.setUint16(sums.length*12+i*6+k*2,t[k],true)
 return [0,sums.length,faces.length,data]
}
export function installClay(geo){
 if(!geo.npcMinhGripl)return // No hands or seat without Minh's pack. Keep the older cast.
 for(const id of Object.keys(geo))if(id.startsWith('npcClay')){
   clay.set('npc'+id.slice(7),id)
   if(/^npcClay(Arm|Wrist)/.test(id)&&geo['npcClayLiteCoat'+id.replace(/^npcClay(Arm|Wrist)/,'')]){
     const small='npcClayLite'+id.slice(7)
     geo[small]??=thinned(geo[id])
     clay.set('npcLite'+id.slice(7),small)
   }
 }
 for(const [tone,gain] of tint.entries())for(const side of ['L','R']){
   const id='Palm'+side+tone
   if(geo['npcClay'+id])continue
   const [p,n,f,block]=geo['npcMinhGrip'+side.toLowerCase()]
   const data=new Uint8Array(block.buffer,p,n*12+f*6).slice()
   for(let i=0;i<n;i++)for(let c=0;c<3;c++)data[i*12+9+c]=min(255,data[i*12+9+c]*gain[c])
   geo['npcClay'+id]=[0,n,f,data]
 }
}
// Tools and animals in clay, on the grips and joints of the meshes they replace.
const stand={handTorch:'GearTorch',torchGlass:'GearBeam',sidearm:'GearHolster',rifle:'GearRifle',binoculars:'GearBinoculars',
 gunViper:'GearViper',gunDrum:'GearDrum',gunPump:'GearPump',medkit:'GearMedkit',lantern:'GearLantern',hammer:'GearHammer',trailRadio:'GearRadio',
 pail:'GearPail',wateringCan:'GearCan',spoon:'GearSpoon',novel:'GearBook',log:'GearLog',leaf:'GearPage'}
for(const id of ['pupHead','pupBody','pupPaw','pupTail','catHead','catNap','catBody','catPaw','catTail','hound','houndHead','houndLeg','houndTail','houndNeck'])
 stand[id]='ClayPet'+id[0].toUpperCase()+id.slice(1)
export function installGear(geo){
 for(const [id,name] of Object.entries(stand))if(geo['npc'+name])clay.set(id,'npc'+name)
}
export function clayCast(parts){
 if(!clay.size)return parts
 const out=[]
 let who='',face='',writing=false,book=null,coat=null,dog=null
 for(const p of parts){
   // A guard's loose page is the duty log. Mai turns a real one in her book.
   const id=p[0]==='page'&&/Kien|Watch/.test(who)&&clay.has('log')?'log':p[0]
   if(id==='page'&&book&&clay.has('leaf')){
     // The leaf turns on the spine of the open book.
     const q=[clay.get('leaf'),...p.slice(1)]
     q[2]=book[2]+.02*book[6]
     out.push(q)
     continue
   }
   if(stand[id]&&clay.has(id)){
     const q=[clay.get(id),...p.slice(1)]
     q.pitch=p.pitch
     // Keep the lifted chest of a sitting pup above its front paws.
     if(id==='pupBody'&&p.pitch){q[1]-=.33*p.pitch*sin(p[4]);q[3]-=.33*p.pitch*cos(p[4])}
     out.push(q)
     if(id==='rifle'&&p[8]>.5)out.push(Object.assign(['npcGearSling',...p.slice(1)],{pitch:p.pitch}))
     // A dog handler has no rifle. The chest strap is a shoulder belt instead.
     if(id==='sidearm'&&coat)out.push(Object.assign(['npcGearCrossbelt',...coat.slice(1)],{pitch:coat.pitch}))
     // A long gun always hangs on a strap, also while it is in the hands.
     const lean=coat?.pitch?.7*coat[6]*sin(coat.pitch):0
     if(id.startsWith('gun')&&coat&&!coat.strap&&hypot(p[1]-coat[1]-lean*sin(coat[4]),p[3]-coat[3]-lean*cos(coat[4]))<.7*coat[5]){
       coat.strap=true
       out.push(Object.assign(['npcGearStrap',...coat.slice(1)],{pitch:coat.pitch}))
     }
     writing=id==='log'
     if(id==='novel')book=q
     if(id==='hound')dog=p
     if(id==='houndHead'&&dog&&clay.has('houndNeck')){
       // The neck and its collar run from the shoulders to wherever the head is.
       const [,x,y,z,a,s,,,r]=dog,c=cos(a),d=sin(a),u=s*(.28*cos(r)-.6*sin(r))
       const from=[x+c*u,y+s*(.28*sin(r)+.6*cos(r)),z-d*u]
       const ahead=(p[1]-from[0])*c-(p[3]-from[2])*d,up=p[2]-from[1]
       out.push([clay.get('houndNeck'),...from,a,hypot(ahead,up)/.217,s,s,atan2(up,ahead)])
     }
     continue
   }
   if(id==='seatedLegs'){
     // Minh's kneeling trousers and boots, on the same seat.
     for(const part of ['npcMinhAngler','npcMinhSeated'])out.push([part,...p.slice(1)])
     continue
   }
   if(!id.startsWith('npc')){out.push(p);continue}
   if(id.startsWith('npcCoat')||id.startsWith('npcLiteCoat')){who=id.slice(id[3]==='L'?11:7);writing=false;book=coat=null}
   let to=clay.get(id),shut=false
   if(id==='npcLiteEyes'&&face.startsWith('Lite'))continue // Sculpted in.
   if(id==='npcEyes'&&face){
     // The sculpt has its own eyes. Only a blink needs a lid.
     if(p[6]>p[5]*.5)continue
     to=clay.get('npcLids'+face);shut=true
   }else if(id.startsWith('npcPalm')&&clay.has('npcCoat'+who))to='npcClay'+(face[0]==='V'?id.slice(3,-1)+palms[face.slice(1)]:id.slice(3))
   if(id.startsWith('npcHead'))face=to?id.slice(7):''
   else if(id.startsWith('npcLiteHead'))face=to?'Lite'+id.slice(11):''
   if(!to){out.push(p);continue}
   const q=p.slice()
   q[0]=to
   if(shut)q[6]=q[5]
   if(id.startsWith('npcCoat')){q[5]*=girth[who]??1;q[7]*=girth[who]??1;coat=q}
   q.pitch=p.pitch
   out.push(q)
   if(writing&&id.startsWith('npcPalmL')){out.push(['npcGearPencil',...q.slice(1,5),1,1,1,0]);writing=false}
 }
 return out
}
