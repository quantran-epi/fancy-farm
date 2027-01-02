// Adult-only rig. Coordinates relative to the top of the mattress in Minh's
// room. A joint, the hand it supports and the camera all sample the same frame.
import {mai,femur,tibia,skinPose,armJoints,torsoDrop} from './mai-rig.js'
import {smooth} from './rig.js'
const {cos,sin,atan2,hypot,min,max,sqrt,PI}=Math
const x0=-4.121,z0=-1.45,y0=1.003
const mix=(a,b,t)=>a+(b-a)*t
const add=([x,y,z],a,b,c)=>[x+a,y+b,z+c]
const blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t))
const dir=(p,q)=>q.map((v,i)=>v-p[i])
// Same order as transformAxis: pitch, roll, yaw. Offsets on a tilted
// face must rotate with the face, not around the world vertical.
const at=(p,yaw,pitch,u,v,w,roll=0)=>{
 const h=v*sin(pitch)+w*cos(pitch),y=v*cos(pitch)-w*sin(pitch)
 const x=u*cos(roll)-y*sin(roll)
 return add(p,x*cos(yaw)+h*sin(yaw),u*sin(roll)+y*cos(roll),h*cos(yaw)-x*sin(yaw))
}
export const pairMeshes=['Mai','FootA','Minh','Contour','RestContour','Lips','RestLips','Tongue','Anatomy','Cushion','Drop',
 'ArmB','ForeB','ElbowB','ThighB','ShinB','KneeB','PalmBL','PalmBR','FootB']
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
// Flesh rebounds around a joint: the hinge stays put, the tissue past it
// lags behind and overshoots. Small angles keep the wrist on its target.
function soft(target,pivot,amount){
 return dir(pivot,target).map((v,i)=>pivot[i]+v*(1+amount*(i===1?.7:1)))
}
function limb(out,who,k,shoulder,wrist,tip,pole,twist,jiggle=0){
 const big=who==='B',span=big?.306:mai.arm,fore=big?span*.94:mai.forearm
 const [x,y,z]=dir(wrist,tip)
 const [elbow,end]=armJoints(shoulder,wrist,pole,span,fore)
 wrist=end
 if(!big){
   out.push(shoulder,elbow,wrist)
   out.tips[out.length-1]=add(wrist,x,y,z)
   return
 }
 segment(out,'Arm'+who,shoulder,elbow)
 // A capped, rounded forearm overlaps the upper arm at the hinge, so the
 // elbow reads as one continuous limb instead of two pushed-together rods.
 const softWrist=jiggle?soft(wrist,elbow,.5*jiggle):wrist
 part(out,'PairElbow'+who,elbow,0,0,0,1,1,1)
 segment(out,'Fore'+who,elbow,softWrist)
 part(out,'PairPalmB'+(k<0?'R':'L'),softWrist,atan2(-z,x),twist,
   atan2(y,hypot(x,z)),1.12)
}
function leg(out,who,k,hip,knee,ankle,yaw,tip){
 segment(out,'Thigh'+who,hip,knee)
 part(out,'PairKnee'+who,knee,0,0,0,1,1,1)
 segment(out,'Shin'+who,knee,ankle)
 part(out,'PairFoot'+who,ankle,yaw,tip,0,who==='B'?1.10:1)
}
const waist=mai.waist-mai.hip
// Both shapes were sampled from the same rings in Blender. Blend the
// normal and the paint as well as the location, leaving the UV-free
// outer edge embedded in the skin. Reuse one working buffer per mesh.
const targets=new WeakMap()
function shape(geo,id,amount,pressure,side){
 const [,count,,src]=geo['npcPair'+id]
 let m=targets.get(src)
 if(!m){
   const [,n,,base]=geo['npcPairRest'+id]
   if(count!==n)throw Error('Sai số đỉnh '+id)
   const data=new Uint8Array(src)
   const view=b=>new Int16Array(b.buffer,b.byteOffset,n*6)
   const bytes=b=>new Int8Array(b.buffer,b.byteOffset,n*12)
   m={data,base,start:view(base),end:view(src),pos:view(data),a:bytes(base),b:bytes(src),norm:bytes(data)}
   targets.set(src,m)
 }
 if(m.amount===amount&&m.pressure===pressure&&m.side===side)return m.data
 const {data,base,start,end,pos,a,b,norm}=m
 const lips=id==='Lips'
 for(let j=0;j<count;j++){
   const i=j*6,k=j*12,x=end[i],v=lips?end[i+1]:end[i+2]-18
   // Keep the outer rings seated. Pressure rolls the inner rings inward,
   // while a sideways pull loads the leading side before the trailing one.
   const inner=smooth(1-(x*x+v*v)/(lips?1350:2600))
   const pull=side*inner*amount*(1-pressure),flex=inner*pressure*(lips?1:4*(1-pressure))
   // Let the centre yield first. Keep the corners attached to the face
   // while the lower edge follows the jaw a little later.
   const corner=lips?smooth((Math.abs(x)-11)/17):0
   const t=amount+pull*(1-amount)*x/24
   for(let d=0;d<3;d++){
     data[k+9+d]=Math.round(mix(base[k+9+d],src[k+9+d],t))
   }
   pos[i]=Math.round(mix(start[i],x,t)+pull*4-x*flex*(lips?.15:.05))
   pos[i+1]=Math.round(mix(start[i+1],end[i+1],t)+(lips?-.09*v:1.5)*flex)
   pos[i+2]=Math.round(mix(start[i+2],end[i+2],t)+(lips?4:-.14*v)*flex)
   if(lips&&amount){
     const seal=pressure*amount
     pos[i]-=Math.round(corner*x*.035*amount)
     pos[i+1]+=Math.round(corner*amount*(1-.19*v)-seal*v*.09)
     pos[i+2]-=Math.round(corner*amount*.4+seal*inner*.8)
   }
   const nx=mix(a[k+6],b[k+6],t),ny=mix(a[k+7],b[k+7],t),nz=mix(a[k+8],b[k+8],t)
   const scale=t===0||t===1?1:127/max(1,sqrt(nx*nx+ny*ny+nz*nz))
   norm[k+6]=Math.round(nx*scale);norm[k+7]=Math.round(ny*scale);norm[k+8]=Math.round(nz*scale)
 }
 m.amount=amount;m.pressure=pressure;m.side=side
 return data
}
// Bind masks once in the sculpt's local millimetres. All poses are sampled
// from immutable vertices, including after an interrupted change of pose.
function bind([,count,,src],mask){
 let m=targets.get(src)
 if(m)return m
 const data=new Uint8Array(src),weights=[]
 const rest=new Int16Array(src.buffer,src.byteOffset,6*count)
 for(let i=0;i<count*6;i+=6){
   const weight=mask(i,Math.abs(rest[i]),rest[i+1],rest[i+2])
   if(weight)weights.push(weight)
 }
 m={data,weights,rest,src,dst:new Int16Array(data.buffer,0,6*count),
   normal:new Int8Array(src.buffer,src.byteOffset,12*count),norm:new Int8Array(data.buffer,0,12*count)}
 targets.set(src,m)
 return m
}
export function animateFace(geo,face,eyes,closed,open=0,purse=0,feel=0,smile=0){
 face.deformed=expression(geo.npcHeadEvening,closed,open,purse,feel,smile)
 eyes.deformed=eyelids(geo.npcEveningEyes,closed)
}
function expression(block,closed,open,purse,feel,smile){
 const m=bind(block,(i,x,y,z)=>{
   if(y>55||z<36||x>80)return
   const jaw=smooth((-40-y)/57)*smooth((76-x)/42)*smooth((z-36)/35)
   const lips=smooth((26-x)/11)*smooth((z-79)/16)*smooth((16-Math.abs(y+65))/9)
   const cheek=smooth(1-((x-50)/34)**2-((y+27)/27)**2)
   const brow=smooth((y-11)/10)*smooth((55-y)/21)*smooth((69-x)/49)*smooth(x/16)
   const corner=smooth(1-((x-28)/23)**2-((y+62)/17)**2)
   const seam=y+65-2*(x/25)**2
   // The supplied head has open eye sockets. Bring both rims together
   // around the eyeball rather than squashing the iris inside an open hole.
   const lid=smooth((27-Math.abs(y))/17)*smooth((27-Math.abs(x-32))/10)*smooth((z-55)/17)
   const blink=lid*(-3+4*((x-32)/18)**2-y)
   return {i,jaw,lips,cheek,brow,corner,blink,lower:lips*smooth((2-seam)/5),line:lips*smooth(1-Math.abs(seam)/2)}
 })
 if(m.closed===closed&&m.open===open&&m.purse===purse&&m.feel===feel&&m.smile===smile)return m.data
 const {data,weights,rest,src,dst}=m
 for(const {i,jaw,lips,cheek,brow,corner,blink,lower,line} of weights){
   const lift=cheek*feel,part=lower*smile,k=i*2+9
   dst[i]=Math.round(rest[i]*(1-.045*jaw*purse-.105*brow*feel+.06*corner*smile))
   dst[i+1]=Math.round(rest[i+1]+blink*closed+8*brow*feel+3*lift+4*corner*smile-jaw*open*12-4*part-2*jaw*smile)
   dst[i+2]=Math.round(rest[i+2]-lips*smooth(open*1.6)*17+lips*purse*2+2*lift-2*part)
   data[k]=Math.round(src[k]*(1-.39*line*smile))
   data[k+1]=Math.round(src[k+1]*(1-.145*lift-.52*line*smile))
   data[k+2]=Math.round(src[k+2]*(1-.06*lift-.36*line*smile))
 }
 m.closed=closed;m.open=open;m.purse=purse;m.feel=feel;m.smile=smile
 return data
}
function eyelids(block,closed){
 const m=bind(block,(i,x)=>({i,arc:smooth(1-((x-32)/18)**2)}))
 if(m.closed===closed)return m.data
 const {data,weights,rest,src,dst}=m
 const lash=smooth((closed-.64)/.32)
 for(const {i,arc} of weights){
   // Close onto a curved lash line before pitch, so a raised chin doesn't
   // send the eyes down the face. Fade iris highlights only at closure.
   const k=i*2+9
   dst[i+1]=Math.round(mix(rest[i+1],1-4*arc+.12*rest[i+1],closed))
   dst[i+2]=Math.round(rest[i+2]-2*arc*closed)
   data[k]=Math.round(mix(src[k],62,lash))
   data[k+1]=Math.round(mix(src[k+1],31,lash))
   data[k+2]=Math.round(mix(src[k+2],40,lash))
 }
 m.closed=closed
 return data
}
function tongue(block,sweep,curl){
 const m=bind(block,(i,x,y,z)=>{
   const t=min(1,max(0,(z+5)/43))
   if(t)return {i,w:smooth(t),slope:6*t*(1-t)/43}
 })
 const {data,weights,rest,dst,normal,norm}=m
 const dx=14*sweep,dy=10*curl-4*sweep*sweep,dz=-6*sweep*sweep-4*curl
 for(const {i,w,slope} of weights){
   dst[i]=Math.round(rest[i]+w*dx)
   dst[i+1]=Math.round(rest[i+1]+w*dy)
   dst[i+2]=Math.round(rest[i+2]+w*dz)
   // Inverse transpose of the tip offset: highlights travel with the curl.
   const k=2*i+6,x=normal[k],y=normal[k+1],z=(normal[k+2]-slope*(x*dx+y*dy))/(1+slope*dz)
   const scale=127/max(1,sqrt(x*x+y*y+z*z))
   norm[k]=Math.round(x*scale);norm[k+1]=Math.round(y*scale);norm[k+2]=Math.round(z*scale)
 }
 return data
}
// Signed depth relative to the 165 mm tip. The rounded leading edge
// loads the rim first. It settles onto the narrower section behind it.
// The jaw follows the stroke, never a looping playback timer.
function response(g,n,grip){
 // Use the entire unscaled length. Land with zero speed at the root
 // and never drive the two surfaces past that point.
 const u=max(0,min(1,(g+1)*.5))
 const travel=.205*(1-u)*(1-u*u*u)
 const depth=.165-travel
 const load=grip*smooth(depth/.165)
 const touch=grip*smooth(depth/.018)
 const roll=smooth((.205-travel)/.017)*(1-smooth((depth-.001)/.046))
 const lick=n*grip*roll
 const purse=n*touch*smooth((depth-.012)/.026)*(1-smooth((depth-.05)/.03))
 const open=min(1,touch*(1-.14*smooth((depth-.025)/.021)+.14*load)-.09*purse)
 return {travel,depth,load,touch,lick,purse,open}
}
export function compression(g){
 const {touch,load,travel}=response(g,0,1)
 return .18*touch+.32*load+.50*smooth((.052-travel)/.052)
}
export function duetFrame(p,aspect,focus=0){
 const b=p.fold,c=p.recline,n=p.approach-b-c,base=1-p.approach
 const value=(standing,front,back,rest)=>standing*base+front*n+back*b+rest*c
 const g=p.pulse,lean=p.x,w=p.sway,lift=p.prop-p.kneel
 const {bridge,hug}=p
 // Release before a change of support, including a switch interrupted
 // halfway through. A sideways gesture by itself never releases a grasp.
 const grip=smooth((max(b,c,n)-.72)/.28)
 const now=response(g,n,grip)
 const {travel,depth,touch,lick,purse}=now
 const soft=p.soft==null||p.soft===g?now:response(p.soft,n,grip)
 const load=mix(now.load,soft.load,.38)
 const open=now.open+.35*max(0,soft.open-now.open)
 const press=grip*smooth((.052-travel)/.052)
 // Joint velocity proxy from the two easing envelopes. Exactly zero at
 // rest, even at a held endpoint, with no history tied to frame rate.
 const lag=grip*(g-(p.soft??g))
 const feel=min(1,.23*open+.68*load+.18*lick+.28*Math.abs(lag)+.09*load*w)
 const breath=w*(.55+.45*feel)
 const a=p.yaw
 const turn=sin(a)**2,away=.25*turn+.21*base+.14*(1-grip)
 const y=value(.37,.344,.415,.164)+.013*g+.046*turn+.046*p.kneel+.119*bridge+.092*hug-.008*load-.008*press*b
 const z=-value(.70,.530,.355,.346)-away+.043*g-.029*load-.018*press-.13*hug
 const hip=[lean,y,z]
 const recoil=(p.bounce??0)*touch*(1-.6*n)
 const follow=(p.follow??0)*grip*(1-.38*n)
 const baseBow=value(.04,.268,1.354,-1.493)*(1-.87*turn)+.053*g+.016*breath-.082*lag
 const restBow=baseBow+(.46*lift+1.36*hug-.27*bridge)*(1-turn)
 const pelvic=baseBow+(.19*b-.105*n-.106*c+.36*hug+.064*load+.12*lag)*(1-turn)
 // Counter-rotate around the waist. The neck absorbs the small displacement
 // instead of feeding the spring back into the camera or contact point.
 const pivotWaist=at(hip,a,pelvic,0,waist,0)
 const bow=restBow-.024*recoil
 const spine=at(pivotWaist,a,bow,0,-waist,0)
 const tilt=p.tilt*.53+.078*feel*(c-b)+.045*lag
 const root=at(pivotWaist,a,restBow,0,mai.eyes-mai.waist-torsoDrop+.004*w,.019+.015*c)
 const headYaw=a+p.glance*.64-b*(.42+.37*feel)
 const headPitch=restBow+value(-.12,-1.182,-.725,.491)-.064*g+.040*purse-.065*lick-.13*feel*(1-n)+.08*lag
 const head=add(root,-.009*tilt,0,.01*cos(a))
 const visible=smooth((n-.74)/.23)
 const aperture=min(1,visible*open+.51*lick*(1-open))
 const seal=visible*open*min(1,max(0,.65*load+.33*press+.15*lag))
 const mouthY=mai.head*(.065+.006*open+.002*lick)+.002*aperture*(1-load)
 const mouthZ=mai.head*(.103+.006*open+.003*purse-.003*load)-.003*(1-aperture)
 const lipCenter=at(head,headYaw,headPitch,0,-mouthY,mouthZ,tilt)
 // Seat the contact on the lower jaw. At a head-on view the upper
 // vermilion otherwise disappears entirely behind the foreground mesh.
 const seat=visible*touch
 const mouth=at(lipCenter,headYaw,headPitch,0,-n*(.009*aperture+.008*press+(.011-.004*press)*seat),0,tilt)
 const lower=at(hip,a,pelvic,0,-.121+.006*load,.018)
 const contact=blend(lower,mouth,n)
 // A common surface constraint solves both roots. Slide along the
 // contact normal, progressively yielding less near the end of travel.
 const bend=-.075-.025*b+.22*c-press*(.095+.22*n)+.026*recoil
 const normal=[-1.38*lean,.105+.56*n+.055*b-.09*c-.22*lick+.24*press*n,1]
 const reach=travel/hypot(...normal)
 const locked=add(contact,...normal.map(v=>v*reach))
 const offset=at([0,0,0],PI,bend,0,-.055,.095+(.009-.031*n)*press)
 const free=[0,value(.492,.917,.423,.268),value(.035,.006,-.06,-.166)+.125]
 const body=blend(free,dir(offset,locked),grip)
 const pivot=add(body,...offset)
 const axis=blend([0,-.24,-1],normal.map(v=>-v),grip)
 const eye=[.012*lean,value(1.184,1.542,1.066,.887)+.13*turn+.17*(p.kneel+p.prop)+.39*hug-.028*g,value(-.042,-.166,-.207,-.420)+.110*turn+.39*hug]
 const gap=dir(eye,head),far=max(.105,-gap[2])
 const yaw=PI-atan2(gap[0],far)*.78
 const margin=mix(.416,.236,smooth((aspect-.56)/1.28))
 const pitch=atan2(-gap[1],hypot(gap[0],far))+margin*value(.82,.34,1,1)
 // Minh leans in and lowers his gaze. Keep the horizon steady even
 // directly above the contact point. Do not move the planted hands.
 const close=focus*grip
 const gaze=blend(eye,add(pivot,.01+.16*lean,.50+.044*b,-.026),close)
 const aim=dir(gaze,blend(contact,pivot,.18))
 const look=mix(pitch,atan2(-aim[1],-aim[2])-.045,close)
 return {hip,a,bow,spine,pelvic,head,headYaw,headPitch,tilt,body,bend,turn,grip,load,
   lipCenter,mouth,contact,pivot,axis,close,eyePoint:eye,depth,lick,purse,open,feel,breath,lag,recoil,follow,visible,aperture,seal,seat,
   touch:[...add(contact,x0,y0,z0),touch*(.55+.45*load)],
   eye:[x0+gaze[0],z0+gaze[2],mix(yaw,PI,close),y0+gaze[1],look]}
}
export function drawPartner(out,{pair,p},t,geo){
 const {hip,a,bow,spine,pelvic,head,headYaw,headPitch,tilt,grip,load,mouth}=pair
 const b=p.fold,c=p.recline,n=p.approach-b-c
 const {depth,lick,purse,open,feel,breath,lag,visible,aperture}=pair
 const {side}=p
 const torso=part(out,'PairMai',spine,a,bow)
 const bones=torso.bones=[]
 bones.tips=[]
 const lower=part(out,'PairContour',hip,a,pelvic,0,1,1-.05*load*(1-n),1)
 if(geo)lower.deformed=shape(geo,'Contour',open*(1-n),load*(1-n),side*cos(a))
 const face=part(out,'HeadEvening',head,headYaw,headPitch,tilt,mai.head)
 if(visible>.001){
   const lip=at(pair.lipCenter,headYaw,headPitch,0,0,-.014*(1-visible)+.005*(1-aperture)-.0015*aperture,tilt)
   const scale=visible*(.75+.13*aperture+.04*load)
   const rim=part(out,'PairLips',lip,headYaw,headPitch,tilt,scale*(1+.04*aperture+.08*pair.seat),scale,scale)
   if(geo)rim.deformed=shape(geo,'Lips',aperture,min(1,purse+.35*pair.seal),side)
   if(lick>.001){
     const sweep=sin(PI*(depth+.025)/.054)*lick
     const root=at(mouth,headYaw,headPitch,0,-.004-.012*open,-.044+.045*lick,tilt)
     const tip=part(out,'PairTongue',root,headYaw,headPitch+.23+.32*open,tilt,mai.head)
     if(geo)tip.deformed=tongue(geo.npcPairTongue,sweep,lick*(1-open))
   }
 }
 const phase=t%7.9
 const blink=max(smooth((phase-1.6)/.09)*smooth((1.9-phase)/.19),
   smooth((phase-5.8)/.09)*smooth((6.12-phase)/.20))
 const closed=mix(.97*smooth(feel),1,blink)
 const eyes=part(out,'EveningEyes',head,headYaw,headPitch,tilt,mai.head)
 if(geo)animateFace(geo,face,eyes,closed,aperture,purse,feel,feel*(1-visible))
 if(c-p.prop-p.hug>.36){
   const k=smooth((c-p.prop-p.hug-.36)/.64)
   part(out,'PairCushion',[0,.058*k,-1.095],0,0,0,4.37*k,4*k,4.55*k)
 }
 for(const k of [-1,1]){
   const top=at(hip,a,pelvic,k*mai.halfHip,-.014,.014)
   // Keep each bone at its standing length. Slide the knee and foot
   // along the bed as weight shifts instead of scaling a shin to fit.
   const step=(from,side,height,length,angle)=>{
     const dx=side*k,bound=sqrt(length*length-dx*dx)
     const dy=max(-bound,min(bound,height-from[1]))
     const forward=sqrt(max(0,bound*bound-dy*dy))
     // Swing out through a turn instead of shortening a straight link.
     return at(from,a,0,k*(side*cos(angle)+forward*sin(angle)),dy,forward*cos(angle)-side*sin(angle))
   }
   const knee=step(top,.079+.025*b+.125*c-.115*p.bridge+.035*p.hug,
     .069+.088*n+.286*c-.13*p.prop+.105*p.bridge-.17*p.hug+.035*k*p.stride,femur,0)
   const ankle=step(knee,.032+.039*c,.061,tibia,(1-c+.84*p.hug)*PI)
   bones.push(top,knee,ankle)
   const footYaw=a+PI*(1-c)+k*.24,footPitch=.13-.64*c
   bones.tips[bones.length-1]=at(ankle,footYaw,footPitch,0,-.1,0)
   part(out,'PairFootA',ankle,footYaw,footPitch)
 }
 for(const k of [-1,1]){
   const shoulder=at(spine,a,bow,k*mai.halfShoulder,mai.shoulder-mai.hip-torsoDrop,.004)
   const loose=at(hip,a,0,k*.204,.143,.25+.087*n)
   const reach=[-k*.226,.032,-.977]
   const raised=at(hip,a,0,k*.282,.252,-.119)
   const planted=(b-p.kneel)*grip
   const support=at(hip,a,0,k*.268,.035-hip[1],-.388)
   const rest=blend(blend(loose,reach,planted),raised,c*grip)
   const plantedHand=at(hip,a,0,k*.255,.045-hip[1],-.21)
   const embrace=add(pair.eyePoint,k*.185,-.23,.032)
   const wrist=blend(blend(blend(rest,support,p.prop*grip),plantedHand,p.bridge*grip),embrace,p.hug*grip)
   const tip=at(wrist,a,0,-k*(.042+.061*c),-.08+.08*planted+.11*c-.05*p.prop,.13)
   limb(bones,'A',k,shoulder,wrist,tip,[k*cos(a),-.54,-k*sin(a)-.21*cos(a)])
 }
 if(geo)torso.deformed=skinPose(geo.npcPairMai,pair,bones)
}
export function drawFirstPerson(out,{pair,p}){
 const {hip,a,bow,spine,pelvic,head,body,bend,eyePoint,grip,pivot,axis,load}=pair
 // Minh's limbs trail his driving pelvis by the same soft margin as Mai's.
 const jiggle=.055*pair.recoil+.020*pair.lag
 const c=p.recline,n=p.approach-p.fold-c
 part(out,'PairMinh',body,PI,bend)
 part(out,'PairAnatomy',pivot,atan2(axis[0],axis[2]),-atan2(axis[1],hypot(axis[0],axis[2])))
 // One short ballistic spray, sampled from the threshold crossing rather
 // than the meter. Its origin stays put if the player changes pose.
 if(pair.burst){
   const {contact,axis,age}=pair.burst
   for(let i=0;i<12;i++){
     const u=age-.021*i
     if(u<0||u>=.62)continue
     const dx=.65*sin(2.4*i)+.14*axis[0],dy=1.3+.25*cos(1.8*i),dz=.09*axis[2]
     const point=add(contact,dx*u,dy*u-2.7*u*u,dz*u)
     if(point[1]<0)continue
     part(out,'PairDrop',point,atan2(dx,dz),atan2(5.4*u-dy,hypot(dx,dz)),0,1.2*(1-smooth(u/.62)))
   }
 }
 for(const k of [-1,1]){
   const top=at(body,PI,bend,-k*.084,-.037,0)
   const knee=add(body,k*(.186+.104*c),max(.063-body[1],-.335-.021*n+.15*c),-.114-.047*c)
   const ankle=add(knee,k*.029,-.354*n,-.12*n+.323*(1-n))
   leg(out,'B',k,top,knee,ankle,0,.22)
   const shoulder=add(eyePoint,k*.218,-.245,.062)
   // Contact is on the pad of the palm, 6 cm beyond its wrist.
   const temple=at(head,pair.headYaw,pair.headPitch,k*.091,-.018,.005,pair.tilt)
   const flank=at(hip,a,pelvic,-k*(.166+.002*load),-.009,.002)
   const ribs=at(spine,a,bow,k*.127,.286,.012)
   const pad=blend(blend(flank,temple,n),ribs,c)
   const target=add(pad,k*(.025-.004*load),.012-.026*n,.063)
   const rest=add(shoulder,k*.078,-.374,-.257)
   const wrist=blend(rest,target,grip)
   const tip=add(wrist,-k*(.021+.013*c),-.022+.052*n,-.143)
   limb(out,'B',k,shoulder,wrist,tip,[k*.74,-1,.38],(k<0?PI:0)+k*(.12+.16*n),jiggle)
 }
}
