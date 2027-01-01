// Each detail mesh has its own source outside the fixed WASM frame buffers.
// WebGL uploads it once. The CPU streams one block at a time into the same
// temporary tail used by valleyCPU, after all projected vertices.
import {distanceBase} from './detail.js'
import {reach} from './rig.js'
import {leg} from './minh-view.js'
const {cos,sin,hypot,abs,min,max,PI}=Math
export function installCast(bytes,geo){
 const offset=4+new DataView(bytes.buffer,bytes.byteOffset).getUint32(0,true)
 if(offset%2||offset>bytes.length)throw Error('Mục lục nhân vật')
 const spec=JSON.parse(new TextDecoder().decode(bytes.subarray(4,offset)))
 const entries=Object.create(null)
 let cursor=0
 for(const [id,start,n,f] of spec){
   const length=12*n+6*f
   if(!/^npc[A-Za-z0-9]+$/.test(id)||id in geo||id in entries||start!==cursor||
      !Number.isInteger(n)||!Number.isInteger(f)||n<1||n>65535||f<1||
      7500000+24*n+length>distanceBase||offset+cursor+length>bytes.length)throw Error('Khối nhân vật '+id)
   const block=bytes.subarray(offset+cursor,offset+cursor+length)
   const indices=new Uint16Array(block.buffer,block.byteOffset+12*n,3*f)
   for(let i=0;i<indices.length;i++)if(indices[i]>=n)throw Error('Đỉnh nhân vật '+id)
   entries[id]=[block.byteOffset,n,f,block]
   cursor+=length
 }
 if(!cursor||offset+cursor!==bytes.length)throw Error('Thiếu dữ liệu nhân vật')
 Object.assign(geo,entries)
}
export function castSource(memory,block){
 const ptr=distanceBase-block.length
 new Uint8Array(memory.buffer,ptr,block.length).set(block)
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
function step(out,pose,side,prefix){
 const start=out.length
 leg(out,pose,side)
 if(prefix==='npcLite')for(let i=start;i<out.length;i++)out[i][0]=prefix+out[i][0].slice(4)
}
function arm(out,body,hand,k,cloth,tone,prefix){
 const [,x,y,z,a,s,h,,r]=body
 const xp=k*.212*s*cos(r)-1.088*h*sin(r)
 const shoulder=[x+cos(a)*xp,y+1.088*h*cos(r)+k*.212*s*sin(r),z-sin(a)*xp]
 const target=hand.slice(1,4)
 // Only retarget a free arm. Every carried prop already owns a wrist target.
 if(hand.swing!=null){
   const u=k*.305*s,w=(.094-k*hand.swing*.202)*s
   target[0]=x+u*cos(a)+w*sin(a)
   target[1]=y+s*(.673+.045*hand.swing**2)
   target[2]=z+w*cos(a)-u*sin(a)
 }
 const j=out.length
 reach(out,{x,z,a},y,s,k,target,hand[4],hand[8],s*.236,shoulder)
 out[j][0]=prefix+'Arm'+cloth
 out[j+1][0]=prefix+'Wrist'+cloth
 out[j+2][0]=prefix+(k<0?'PalmR':'PalmL')+tone
 out[j+2][5]=out[j+2][6]=out[j+2][7]=s*.7
}
function ready(geo,cloth,face,prefix){
 return geo[prefix+'Eyes']&&geo[prefix+'Coat'+cloth]&&geo[prefix+'Head'+face]&&
   geo[prefix+'Arm'+cloth]&&geo[prefix+'Wrist'+cloth]
}
function head(out,body,face,t,prefix,look=null){
 const [,x,y,z,a,s,h,,r]=body
 const u=t+face.charCodeAt(0)*.27+x*.08
 const lift=1.408*h+.004*s*sin(2.6*u),side=-lift*sin(r)
 const at=[x+side*cos(a),y+lift*cos(r),z-side*sin(a),a+.071*sin(1.15*u)]
 if(look){
   // Original focus, chewing, head turn and lean relative to its neck joint.
   at[0]+=(look[1]-x)*.64
   at[1]+=(look[2]-y-.931*h)*.6
   at[2]+=(look[3]-z)*.64
   at[3]=look[4]
 }
 const blink=min(1,.08+abs((u%4.7+4.7)%4.7-2.2)*12)
 out.push([prefix+'Head'+face,...at,s,s,s,r])
 if(face[0]!=='Z')out.push([prefix+'Eyes',...at,s,s*blink,s,r])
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
function hazard(out,list,i,key,t,prefix){
 const p=list[i],body=[prefix+'Coat'+key,...p.slice(1)]
 const [,x,y,z,a,s]=body
 const undead=key[0]==='Z',number=+key[1]
 out.push(body)
 head(out,body,key,t,prefix)
 if(undead){
   const swing=sin(t*3.4+number+x*.3)+p[8]*11
   for(const k of [-1,1]){
     const u=s*k*(.245+.041*swing),w=s*(.402-.076*k*swing)
     const h=y+s*(.986+.123*k*swing+.041*number)
     const hand=['grip',x+u*cos(a)+w*sin(a),h,z-u*sin(a)+w*cos(a),a-PI/2,s,s,s,-.24]
     arm(out,body,hand,k,key,3,prefix)
     if(list[i+1]?.[0]==='shoe'){
       const shoe=list[++i].slice()
       shoe[2]+=(.464-.396)*s
       step(out,shoe,k,prefix)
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
     else step(out,q,boots?1:-1,prefix)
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
export function dressCast(list,geo,eyes,t,scale=0){
 if(!geo.npcLiteEyes&&!geo.npcEyes)return list
 const out=[]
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
     if(prefix)i=hazard(out,list,i,threat,t,prefix)
     else out.push(p)
     continue
   }
   const watch=p.crew!=null&&id.startsWith('ranger')
   const kit=p.kit
   const cloth=kit?id.slice(4):watch?'Watch'+id.slice(6):home[id]
   if(!cloth){
     out.push(p)
     continue
   }
   const face=kit?(kit.captain!=null?'M'+kit.captain:headwear(kit.hat)):watch?'G'+p.crew:cloth
   const tone=kit?(tones[kit.captain]??+kit.face.slice(-1)):(skin[face]??1)
   const look=kit&&(list[i+1]?.[0]===kit.face?list[i+1]:list[i+2]?.[0]===kit.face?list[i+2]:null)
   const prefix=rig(geo,cloth,face,detailed(p,eyes,scale))
   if(!prefix){
     out.push(p)
     continue
   }
   const first=out.length
   const seated=list[i+1]?.[0]==='seatedLegs'
   const body=[prefix+'Coat'+cloth,...p.slice(1)]
   if(seated)body[2]-=.226*p[6]
   out.push(body)
   head(out,body,face,t,prefix,look)
   let hands=0,feet=0
   const end=i+24
   // A job can insert a prop between body and hands, or alternate boots
   // and arms on a rope. Stop at the next person, never process Minh here.
   for(;i+1<list.length&&hands<2&&i<end;){
     const q=list[i+1],name=q[0]
     if(q.kit||name.startsWith('coat')||threats[name]||name==='dozing'||name==='maiAsleep'||home[name]||name.startsWith('ranger')||name==='torso'||name.startsWith('minh'))break
     if(kit&&(name===kit.face||name===kit.hat)){
       // The new sculpt combines the hair and headwear.
     }else if(name==='watchBadge'&&watch){
       // Its chevrons are built into the cap of the close model.
     }else if(name==='boot'&&feet<2){
       step(out,q,feet++?1:-1,prefix)
     }else if(name===(kit?.arm??'upperArm')&&list[i+2]?.[0]===(kit?.cuff??'forearm')&&list[i+3]?.[0]==='grip'){
       const hand=list[i+3]
       arm(out,body,hand,hand.side??(hands?1:-1),cloth,tone,prefix)
       hands++
       i+=2
     }else out.push(q)
     i++
   }
   // All visible parts, down to the moving hands, belong to this person.
   if(!kit&&(watch||home[id])){
     const person=watch?p.crew:id==='chef'?14:id==='steward'?7:6
     for(let j=first;j<out.length;j++)if(out[j][0].startsWith('npc'))out[j].person=person
   }
 }
 return out
}
