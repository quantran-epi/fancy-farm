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
const home={chef:'Mai',steward:'Tam',bodyguard:'Kien'}
function detailed(p,eyes){
 const [,x,y,z,,s]=p
 if(!eyes.sees(x,y+.95*s,z,1.3*s))return false
 return s*eyes.focal>43*hypot(x-eyes.x,y+.95*s-eyes.eye,z-eyes.z)
}
function arm(out,body,hand,k,cloth){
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
 out[j][0]='npcArm'+cloth
 out[j+1][0]='npcWrist'+cloth
 out[j+2][0]=k<0?'minhGripR':'minhGripL'
 out[j+2][5]=out[j+2][6]=out[j+2][7]=s*.7
}
function ready(geo,cloth,face){
 return geo.npcEyes&&geo['npcCoat'+cloth]&&geo['npcHead'+face]&&geo['npcArm'+cloth]&&geo['npcWrist'+cloth]
}
function head(out,body,face,t){
 const [,x,y,z,a,s,h,,r]=body
 const u=t+face.charCodeAt(0)*.27+x*.08
 const lift=1.408*h+.004*s*sin(2.6*u),side=-lift*sin(r)
 const at=[x+side*cos(a),y+lift*cos(r),z-side*sin(a),a+.071*sin(1.15*u)]
 const blink=min(1,.08+abs((u%4.7+4.7)%4.7-2.2)*12)
 out.push(['npcHead'+face,...at,s,s,s,r],['npcEyes',...at,s,s*blink,s,r])
}
// Dress the final visible pose only. Game logic, order IDs and hand targets
// remain owned by the actor routines. A failed optional pack keeps the old rig.
export function dressCast(list,geo,eyes,t){
 if(!eyes||!geo.npcEyes)return list
 const out=[]
 for(let i=0;i<list.length;i++){
   const p=list[i],id=p[0]
   if(id==='maiAsleep'&&geo.npcRestMai){
     out.push(['npcRestMai',...p.slice(1)])
     continue
   }
   const cloth=home[id],face=cloth
   if(!cloth||!ready(geo,cloth,face)||!detailed(p,eyes)){
     out.push(p)
     continue
   }
   const seated=list[i+1]?.[0]==='seatedLegs'
   const body=['npcCoat'+cloth,...p.slice(1)]
   if(seated)body[2]-=.226*p[6]
   out.push(body)
   head(out,body,face,t)
   let hands=0,feet=0
   // A job can insert a prop between body and hands, or alternate boots
   // and arms on a rope. Stop at the next person, never process Minh here.
   for(;i+1<list.length&&hands<2;){
     const q=list[i+1],name=q[0]
     if(home[name]||name.startsWith('ranger')||name==='torso'||name.startsWith('minh'))break
     if(name==='boot'&&feet<2){
       leg(out,q,feet++?1:-1)
     }else if(name==='upperArm'&&list[i+2]?.[0]==='forearm'&&list[i+3]?.[0]==='grip'){
       const hand=list[i+3]
       arm(out,body,hand,hand.side??(hands?1:-1),cloth)
       hands++
       i+=2
     }else out.push(q)
     i++
   }
 }
 return out
}
