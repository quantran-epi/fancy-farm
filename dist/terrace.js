import {MeshBuilder} from './landscape.js'
import {smooth,reach} from './rig.js'
import {eat,enjoy,syncLife} from './life.js'

import {home,east} from './yard-plan.js'
const {PI,sin,cos}=Math
const palette={
 teak:0x955439,oak:0xd08a4f,honey:0xf3bf75,walnut:0x542e2c,iron:0x283b46,brass:0xf1b943,
 pine:0x1c6762,lagoon:0x38a5ab,linen:0xffe6b7,clay:0xd75e42,cream:0xfff7de,
 shade:0x234052,foam:0x8ee2dc,ink:0x132737,grass:0x77af64,sage:0x427864
}
// Tiny primitives share the end of the page reserved for the indoor walls.
// The same packed vertices are consumed by WebGL and the CPU renderer.
export function furnishings(){
 const parts=Object.entries(palette).map(([id,hex])=>{
   const m=new MeshBuilder()
   m.box(0,0,0,1,1,1,[hex>>16,hex>>8&255,hex&255])
   return m.build('loft_'+id)
 })
 for(const [name,rgb] of [['timber',[176,104,59]],['lip',[242,178,99]],['water',[71,188,187]]]){
   const m=new MeshBuilder()
   m.cone(0,0,0,.5,.5,1,24,rgb)
   // Add a continuous surface for close-up views, including the CPU path.
   for(let j=0;j<24;j++){
     const a=PI*j/12,b=PI*(j+1)/12
     m.tri([0,1,0],[.5*cos(b),1,.5*sin(b)],[.5*cos(a),1,.5*sin(a)],rgb)
   }
   parts.push(m.build('loft_'+name))
 }
 return parts
}
export function installFurnishings(memory,geo,pack){
 const [start,v,f]=geo.innerCabin
 let ptr=start+v*12+f*6
 for(const mesh of furnishings()){
   const {bytes,count,faces}=pack(mesh)
   if(ptr+bytes.length>65536)throw Error('Hết chỗ cho nội thất')
   new Uint8Array(memory.buffer,ptr,bytes.length).set(bytes)
   geo[mesh.name]=[ptr,count,faces]
   ptr+=bytes.length
 }
 return ptr
}
export const upper=2.79,climbTime=4.91
// The original chimney ended below the deck. Continue the flue behind
// the bath, clear of both the ladder and the field canopy.
export const chimney=[-4.205+home,upper+1.99,-5.454]
const rungX=-6.28+home,rungZ=-1.97
export const foot=[rungX,-1.46]
const sofa=[-5.23+home,-4.08],bath=[-3.65+home,-4.28]
export function veranda(put){
 const block=(name,x,y,z,w,h,d,a=0)=>put('loft_'+name,x+home,z,w,a,upper+y,d,h)
 // Support the platform on the four outside corner posts of the cottage.
 for(const x of [-7.65,-2.99])for(const z of [-6.48,-2.39]){
   block('iron',x,-upper/2,z,.18,upper+.08,.18)
   block('teak',x,.44,z,.12,.92,.12)
   block('iron',x,.93,z,.17,.09,.17)
 }
 block('iron',-5.32,-.18,-4.44,4.96,.23,4.29)
 for(let i=0;i<17;i++)block(i%3?'teak':'walnut',-5.32,-.041,-6.44+i*.249,4.87,.084,.241)
 for(const y of [.16,.83]){
   for(const x of [-7.65,-2.99])block('iron',x,y,-4.44,.093,.089,4.11)
   block('iron',-5.32,y,-6.48,4.71,.09,.09)
   block('iron',-7.18,y,-2.39,.96,.09,.09)
   block('iron',-4.43,y,-2.39,2.88,.09,.09)
 }
 for(const x of [-6.71,-5.85]){
   block('teak',x,.42,-2.39,.108,.89,.11)
   block('iron',x,.45-upper/2,rungZ,.103,upper+.9,.123)
 }
 for(let i=1;i<=9;i++)block(i%2?'honey':'oak',rungX-home,.31*i-upper,rungZ,.85,.069,.125)
 const cx=chimney[0]-home,cz=chimney[2]
 block('clay',cx,.89,cz,.416,1.93,.436)
 for(const y of [.11,1.69])block('linen',cx,y,cz,.516,.122,.528)
 block('walnut',cx,1.89,cz,.48,.154,.48)
 block('ink',cx,1.971,cz,.34,.018,.34)
 // Tensioned canvas, side seams and a rolled front edge. Keep the ladder clear.
 for(const x of [-7.56,-4.69]){
   block('iron',x,1.14,-5.93,.127,2.32,.13)
   block('iron',x,2.252,-4.79,.067,.071,2.52)
 }
 for(let i=0;i<9;i++){
   const x=-7.49+.342*i,y=2.34-.095*sin(PI*i/8)
   block('sage',x,y,-4.79,.343,.055,2.53)
   block('iron',x,y-.045,-3.54,.343,.087,.073)
 }
 const x=sofa[0]-home,z=sofa[1]
 block('pine',x,.286,z,.96,.39,.82)
 block('sage',x,.525,z,.87,.12,.71)
 block('pine',x,.82,z-.38,1.02,.86,.18)
 for(const side of [-1,1])block('pine',x+side*.49,.557,z,.15,.378,.86)
 block('linen',x,.86,z-.232,.68,.52,.19)
 for(const d of [-1,1])block('teak',x+d*.351,.308,z+.824,.06,.62,.27)
 block('honey',x,.648,z+.824,.96,.085,.53)
 block('clay',x,.697,z+.824,.68,.018,.387)
 // Cedar bath with separate water, rim, bands and a step.
 const u=bath[0]-home,v=bath[1]
 for(const [key,y,d,h] of [['timber',0,1.44,.59],['lip',.58,1.49,.051],['water',.63,1.315,.006]])
   block(key,u,y,v,d,h,d)
 for(let j=0;j<20;j++){
   const angle=j*PI/10
   block(j%2?'oak':'teak',u+.68*sin(angle),.362,v+.68*cos(angle),.228,.684,.094,angle)
   block('honey',u+.68*sin(angle),.724,v+.68*cos(angle),.229,.054,.13,angle)
 }
 block('oak',u,.147,v+.845,.71,.29,.31)
 block('linen',u,.668,v-.601,.46,.102,.23)
 for(let i=0;i<2;i++){
   const x=-7.08+i*.62
   block('shade',x,.363,-3.04,.52,.72,.52)
   block('iron',x,.753,-3.04,.635,.111,.66)
   for(let n=-2;n<=2;n++)block('walnut',x+n*.099,.836,-3.04,.048,.039,.607)
 }
 block('brass',-6.76,.617,-3.385,.78,.04,.049)
 for(const x of [-7.22,-3.53]){
   block('clay',x,.201,-6.12,.521,.399,.492)
   put('bush',x+home,-6.12,.79,.71,upper+.35)
 }
 // Fishing shelter. Keep the middle of the pier and the casting arc open.
 for(const x of [6.13,7.74])for(const z of [1.12,2.52])put('loft_teak',x+east,z,.091,0,1.27,.091,2.53)
 for(let i=0;i<8;i++)put(i%2?'loft_pine':'loft_sage',6.03+east+i*.25,1.88,.253,0,2.59,2.07,.122)
 put('loft_oak',7.45+east,1.65,.43,0,.644,.52,.095)
 put('loft_teak',7.45+east,1.65,.089,0,.412,.101,.471)
}
export function terraceOrder(g,id,at){
 const a=g.life.activity
 if(a?.key!=='terrace'||a.pending||a.seat==='spa'||a.served!=null||![7,14].includes(id))return false
 syncLife(g,at)
 if(id===7?!enjoy(g,'coffee'):!eat(g,14,'Cá nướng',false,null,false,true))return false
 a.served=id;a.poured=at
 return true
}
export function roofPose(age,spa=0){
 const climb=smooth((age-.32)/2.43),landing=smooth((age-2.75)/.91)
 const step=smooth((age-3.46)/1.14),sit=smooth((age-4.27)/.64)
 const x=rungX+(sofa[0]-rungX)*step+(bath[0]-sofa[0])*spa
 const z=foot[1]-1.51*landing+(sofa[1]-foot[1]+1.51)*step+(bath[1]-sofa[1])*spa
 const y=upper*climb+.093*sin(landing*PI)
 return [x,z,PI*(1-smooth((age-3.57)/1.21)),y+1.38+.16*step-.236*sit-.392*spa+.42*sin(spa*PI),-.178+.538*step+.165*spa,y]
}
export function rooftop(out,age,spa,a,now,t){
 const [x,z,angle,eye,,y]=roofPose(age,spa)
 const hand=(side,u,h,w)=>reach(out,{x,z,a:angle},eye-1.25,1,side,[x+u,h,z+w],angle,0,.36)
 if(age<2.96){
   for(const side of [-1,1]){
     const step=y/.31+3.11-(side===1?1:0),phase=step/2%1
     const h=.31*(Math.floor(step/2)*2+2*smooth((phase-.55)/.45)+(side===1?1:0))
     hand(side,side*.295,h,rungZ-z+.134*sin(PI*smooth((phase-.55)/.45)))
   }
   return
 }
 if(age<4.55||spa>0&&spa<1)return
 const bathTime=spa===1
 const elapsed=Math.max(0,(now-a?.poured)/1000)||0
 const drink=a?.served===7,fish=a?.served===14
 const serving=drink||fish,raised=serving&&!bathTime&&elapsed<23?smooth(.35-.72*cos(elapsed*1.38)):0
 const u=.14*(1-raised),w=.82-.49*raised,h=upper+.716+.343*raised
 if(serving){
   const scale=drink?.92:Math.max(.02,.96-.047*elapsed)
   if(drink||elapsed<21)out.push([drink?'coffee':'dish14',sofa[0]+u,h,sofa[1]+w,-PI/2,scale,scale,scale,-.42*raised])
 }
 for(const side of [-1,1]){
   if(!bathTime&&serving&&(drink||elapsed<21))hand(side,u+side*.166,h+.097,w)
   else hand(side,side*(bathTime?.316:.356),upper+(bathTime?.732:.836),bathTime?.438:.416)
   if(!bathTime)out.push(['boot',x+.17*side,upper+.531,z+.28,-PI/2,.896,.896,.896,.06*side])
 }
 for(let i=0;i<17;i++){
   const angle=i*7.63,r=.28+.19*sin(i*1.31)
   out.push([i%3?'loft_foam':'loft_lagoon',bath[0]+r*sin(angle),upper+.646+.007*cos(t+i),bath[1]+r*cos(angle),.59*sin(i),.047+.021*sin(i+t),.003,.016,0])
 }
 for(let i=0;i<9;i++){
   const k=(t*.49+i*.272)%1,r=.007+.013*k
   out.push(['oeffae0',bath[0]+.41*sin(i*17+k),upper+.655+.62*k,bath[1]+.34*cos(i*22+k),0,r,r*1.35,r,0])
 }
}
