// Adult-only rig. Coordinates relative to the top of the mattress in Minh's
// room. A joint, the hand it supports and the camera all sample the same frame.
import {mai,femur,tibia} from './mai-rig.js'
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
export const pairMeshes=['Mai','Minh','Contour','RestContour','Lips','RestLips','Tongue','Anatomy','Cushion',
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
 // Ease into extension instead of flipping at the square-root singularity.
 const r=l1*l1-along*along
 const reach=.5*(r+sqrt(r*r+.000004))
 const side=sqrt(reach)/max(.001,hypot(...n))
 return a.map((v,i)=>v+d[i]*along+n[i]*side)
}
function limb(out,who,k,shoulder,wrist,tip,pole,twist){
 const big=who==='B',span=big?.306:mai.arm,fore=big?span*.94:mai.forearm
 const [x,y,z]=dir(wrist,tip)
 const length=hypot(...dir(shoulder,wrist))
 // Constrain the moving target during transitions, never disconnect
 // the shoulder. Planted targets lie inside the reach of both links.
 const limit=(span+fore)*.99
 if(length>limit)wrist=blend(shoulder,wrist,limit/length)
 const elbow=hinge(shoulder,wrist,pole,span,fore)
 segment(out,'Arm'+who,shoulder,elbow)
 segment(out,'Fore'+who,elbow,wrist)
 part(out,'PairPalm'+who+((big?-k:k)>0?'R':'L'),wrist,atan2(-z,x),twist,
   atan2(y,hypot(x,z)),big?1.12:.98)
}
function leg(out,who,k,hip,knee,ankle,yaw,tip){
 segment(out,'Thigh'+who,hip,knee)
 segment(out,'Shin'+who,knee,ankle)
 part(out,'PairFoot'+who,ankle,yaw,tip,0,who==='B'?1.10:1)
}
// Only the lower part of the continuous torso flexes. Always bend from the
// original millimetre coordinates, never from last frame's rounded result.
// The packed index buffer, paint and rest pose are shared across sessions.
const waist=mai.waist-mai.hip
const skins=new WeakMap()
function skin([,count,,src],angle,load){
 let mesh=skins.get(src)
 if(!mesh){
   const data=new Uint8Array(src),rows=[]
   const pos=new Int16Array(src.buffer,src.byteOffset,6*count)
   for(let i=0;i<count;i++){
     const y=pos[i*6+1]
     if(y>=292)continue
     const prev=rows.at(-1)
     if(prev?.y===y&&prev.end===i)prev.end++
     else rows.push({y,start:i,end:i+1})
   }
   mesh={rows,data,pos,n:new Int8Array(src.buffer,src.byteOffset,count*12),
     dst:new Int16Array(data.buffer,0,6*count),norm:new Int8Array(data.buffer,0,count*12)}
   skins.set(src,mesh)
 }
 if(mesh.angle===angle&&mesh.load===load)return mesh.data
 const {rows,data,pos,n,dst,norm}=mesh
 for(const {y,start,end} of rows){
   const t=min(1,max(0,(292-y)/212)),a=angle*smooth(t),d=-angle*6*t*(1-t)/212
   const c=cos(a),s=sin(a),h=y-waist*1000
   const squash=load*smooth((-y-48)/68)
   for(let j=start;j<end;j++){
     const i=j*6,k=j*12,z=pos[i+2],v=h+6*squash
     dst[i]=Math.round(pos[i]*(1+.032*squash))
     dst[i+1]=Math.round(waist*1000+v*c-z*s)
     dst[i+2]=Math.round(v*s+z*c)
     // Inverse transpose of the bend, including its varying slope.
     const x=n[k+6],w=n[k+8],u=(n[k+7]-d*h*w)/(1-d*z)
     const scale=127/max(1,sqrt(x*x+u*u+w*w))
     norm[k+6]=Math.round(scale*x)
     norm[k+7]=Math.round(scale*(u*c-w*s))
     norm[k+8]=Math.round(scale*(u*s+w*c))
   }
 }
 mesh.angle=angle;mesh.load=load
 return data
}
// Both shapes were sampled from the same rings in Blender. Blend the
// normal and the paint as well as the location, leaving the UV-free
// outer edge embedded in the skin. Reuse one working buffer per mesh.
const targets=new WeakMap()
function shape(geo,id,amount){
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
 if(m.amount===amount)return m.data
 const {data,base,start,end,pos,a,b,norm}=m
 for(let j=0;j<count;j++){
   for(let i=j*6,k=j*12;i<j*6+3;i++,k++){
     pos[i]=Math.round(mix(start[i],end[i],amount))
     norm[k+6]=Math.round(mix(a[k+6],b[k+6],amount))
     data[k+9]=Math.round(mix(base[k+9],src[k+9],amount))
   }
 }
 m.amount=amount
 return data
}
function jaw([,count,,src],open,purse){
 let m=targets.get(src)
 if(!m){
   const data=new Uint8Array(src),weights=[]
   const rest=new Int16Array(src.buffer,src.byteOffset,6*count)
   for(let i=0;i<count*6;i+=6){
     const x=Math.abs(rest[i]),y=rest[i+1],z=rest[i+2]
     if(y>=-40||z<36||x>76)continue
     const weight=smooth((-40-y)/57)*smooth((76-x)/42)*smooth((z-36)/35)
     const lips=smooth((46-x)/25)*smooth((z-83)/16)*smooth((29-Math.abs(y+65))/14)
     weights.push({i,weight,lips})
   }
   m={data,weights,rest,dst:new Int16Array(data.buffer,0,6*count)}
   targets.set(src,m)
 }
 const {data,weights,rest,dst}=m
 if(m.open===open&&m.purse===purse)return data
 for(const {i,weight,lips} of weights){
   dst[i]=Math.round(rest[i]*(1-.045*weight*purse))
   dst[i+1]=Math.round(rest[i+1]-weight*open*10)
   dst[i+2]=Math.round(rest[i+2]-lips*open*14+weight*purse*4)
 }
 m.open=open;m.purse=purse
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
 const roll=smooth((depth+.040)/.017)*(1-smooth((depth-.001)/.046))
 const lick=n*grip*roll
 const purse=n*touch*smooth((depth-.012)/.026)*(1-smooth((depth-.05)/.03))
 const open=min(1,touch*(1-.14*smooth((depth-.025)/.021)+.14*load)-.09*purse)
 return {travel,depth,load,touch,lick,purse,open}
}
export function duetFrame(p,aspect,focus=0){
 const b=p.fold,c=p.recline,n=p.approach-b-c,base=1-p.approach
 const value=(standing,front,back,rest)=>standing*base+front*n+back*b+rest*c
 const g=p.pulse,lean=p.x,w=p.sway
 // Release before a change of support, including a switch interrupted
 // halfway through. A sideways gesture by itself never releases a grasp.
 const grip=smooth((max(b,c,n)-.72)/.28)
 const now=response(g,n,grip)
 const {travel,depth,touch,lick,purse}=now
 const soft=p.soft==null||p.soft===g?now:response(p.soft,n,grip)
 const load=mix(now.load,soft.load,.38)
 const open=now.open+.35*max(0,soft.open-now.open)
 const press=grip*smooth((.052-travel)/.052)
 const a=p.yaw
 const turn=sin(a)**2,away=.25*turn+.21*base+.14*(1-grip)
 const y=value(.37,.344,.415,.164)+.013*g+.046*turn-.008*load-.008*press*b
 const z=-value(.70,.530,.355,.346)-away+.043*g-.029*load-.018*press
 const hip=[lean,y,z]
 const bow=value(.04,.268,1.354,-1.493)*(1-.87*turn)+.053*g+.009*w
 const pelvic=bow+(.19*b-.105*n-.106*c+.064*load)*(1-turn)
 const spine=at(at(hip,a,pelvic,0,waist,0),a,bow,0,-waist,0)
 const tilt=p.tilt*.53
 const root=at(spine,a,bow,0,mai.eyes-mai.hip+.004*w,.019+.015*c)
 const headYaw=a+p.glance*.64,headPitch=bow+value(-.12,-1.182,-.725,.491)-.064*g+.040*purse-.065*lick
 const head=add(root,-.009*tilt,0,.01*cos(a))
 const mouthY=mai.head*(.065+.006*open+.002*lick)
 const mouth=at(head,headYaw,headPitch,mouthY*sin(tilt),-mouthY*cos(tilt),mai.head*(.103+.006*open+.003*purse-.003*load))
 const lower=at(hip,a,pelvic,0,-.121+.006*load,.018)
 const contact=blend(lower,mouth,n)
 // A common surface constraint solves both roots. Slide along the
 // contact normal, progressively yielding less near the end of travel.
 const bend=-.075-.025*b+.22*c-press*(.095+.22*n)
 const normal=[-1.38*lean,.105+.56*n+.055*b-.09*c-.22*lick+.24*press*n,1]
 const reach=travel/hypot(...normal)
 const locked=add(contact,...normal.map(v=>v*reach))
 const offset=at([0,0,0],PI,bend,0,-.055,.095+(.009-.031*n)*press)
 const free=[0,value(.492,.917,.423,.268),value(.035,.006,-.06,-.166)+.125]
 const body=blend(free,dir(offset,locked),grip)
 const pivot=add(body,...offset)
 const axis=blend([0,-.24,-1],normal.map(v=>-v),grip)
 const eye=[.012*lean,value(1.184,1.542,1.066,.887)+.13*turn-.028*g,value(-.042,-.166,-.207,-.420)+.110*turn]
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
   mouth,contact,pivot,axis,close,eyePoint:eye,depth,lick,purse,open,
   touch:[...add(contact,x0,y0,z0),touch*(.55+.45*load)],
   eye:[x0+gaze[0],z0+gaze[2],mix(yaw,PI,close),y0+gaze[1],look]}
}
export function drawPartner(out,{pair,p},t,geo){
 const {hip,a,bow,spine,pelvic,head,headYaw,headPitch,tilt,grip,load,mouth}=pair
 const b=p.fold,c=p.recline,n=p.approach-b-c
 const torso=part(out,'PairMai',spine,a,bow)
 if(geo)torso.deformed=skin(geo.npcPairMai,pelvic-bow,load*(1-n))
 const {depth,lick,purse,open}=pair
 const lower=part(out,'PairContour',hip,a,pelvic,0,1,1-.05*load*(1-n),1)
 if(geo)lower.deformed=shape(geo,'Contour',open*(1-n))
 const face=part(out,'HeadEvening',head,headYaw,headPitch,tilt,mai.head)
 const visible=smooth((n-.74)/.23)
 if(visible>.001){
   const aperture=min(1,visible*open+.51*lick*(1-open))
   const lip=at(mouth,headYaw,headPitch,0,0,-.014*(1-visible))
   const rim=part(out,'PairLips',lip,headYaw,headPitch,tilt,visible*(mai.head+.11*aperture))
   if(geo){
     face.deformed=jaw(geo.npcHeadEvening,aperture,purse)
     rim.deformed=shape(geo,'Lips',aperture)
   }
   if(lick>.001){
     const sweep=sin(PI*(depth+.025)/.054)
     const root=at(mouth,headYaw,headPitch,.009*sweep*lick,-.002-.013*open,-.007+.010*lick)
     part(out,'PairTongue',root,headYaw+.66*sweep,headPitch+.17+.38*open,tilt+.72*sweep,lick)
   }
 }
 const phase=t%7.9
 const blink=1-.96*max(smooth((phase-1.6)/.09)*smooth((1.9-phase)/.19),
   smooth((phase-5.8)/.09)*smooth((6.12-phase)/.20))
 part(out,'EveningEyes',head,headYaw,headPitch,tilt,mai.head,mai.head*blink,mai.head)
 if(c>.36){
   const k=smooth((c-.36)/.64)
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
   const knee=step(top,.079+.025*b+.125*c,.069+.088*n+.286*c+.035*k*p.stride,femur,0)
   const ankle=step(knee,.032+.039*c,.061,tibia,(1-c)*PI)
   leg(out,'A',k,top,knee,ankle,a+PI*(1-c)+k*.24,.13-.64*c)
   const shoulder=at(spine,a,bow,k*mai.halfShoulder,mai.shoulder-mai.hip,.004)
   const loose=at(hip,a,0,k*.204,.143,.25+.087*n)
   const reach=[-k*.226,.032,-.977]
   const raised=at(hip,a,0,k*.282,.252,-.119)
   const planted=b*grip
   const wrist=blend(blend(loose,reach,planted),raised,c*grip)
   const tip=at(wrist,a,0,-k*(.042+.061*c),-.08+.08*b+.11*c,.13)
   limb(out,'A',k,shoulder,wrist,tip,[k*cos(a),-.54,-k*sin(a)-.21*cos(a)],mix(k*.35,-PI/2,planted))
 }
}
export function drawFirstPerson(out,{pair,p}){
 const {hip,a,bow,spine,pelvic,head,body,bend,eyePoint,grip,pivot,axis,load}=pair
 const c=p.recline,n=p.approach-p.fold-c
 part(out,'PairMinh',body,PI,bend)
 part(out,'PairAnatomy',pivot,atan2(axis[0],axis[2]),-atan2(axis[1],hypot(axis[0],axis[2])))
 for(const k of [-1,1]){
   const top=at(body,PI,bend,-k*.084,-.037,0)
   const knee=add(body,k*(.186+.104*c),max(.063-body[1],-.335-.021*n+.15*c),-.114-.047*c)
   const ankle=add(knee,k*.029,-.354*n,-.12*n+.323*(1-n))
   leg(out,'B',k,top,knee,ankle,0,.22)
   const shoulder=add(eyePoint,k*.218,-.245,.062)
   // Contact is on the pad of the palm, 6 cm beyond its wrist.
   const temple=at(head,pair.headYaw,pair.headPitch,k*.091,-.018,.005)
   const flank=at(hip,a,pelvic,-k*(.166+.002*load),-.009,.002)
   const ribs=at(spine,a,bow,k*.127,.286,.012)
   const pad=blend(blend(flank,temple,n),ribs,c)
   const target=add(pad,k*(.025-.004*load),.012-.026*n,.063)
   const rest=add(shoulder,k*.078,-.374,-.257)
   const wrist=blend(rest,target,grip)
   const tip=add(wrist,-k*(.021+.013*c),-.022+.052*n,-.143)
   limb(out,'B',k,shoulder,wrist,tip,[k*.74,-1,.38],(k<0?PI:0)+k*(.12+.16*n))
 }
}
