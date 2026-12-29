// The original dollhouse is open on the south and east. Only draw these
// planks, rafters, windows and the inside of the front door at eye level.
// Pack once in the unused page below the model library at 65,536.
export function cabinInterior(memory){
 const vertices=[],indices=[]
 function box(x,y,z,w,h,d,hex){
   const rgb=[hex>>16,hex>>8&255,hex&255]
   const lengths=[w,h,d],pos=[x,y,z]
   for(let axis=0;axis<3;axis++)for(const side of [-1,1]){
     const a=(axis+1)%3,b=(axis+2)%3,i=vertices.length
     const normal=[0,0,0];normal[axis]=side*127
     for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       const xyz=[...pos]
       xyz[axis]+=side*lengths[axis]/2
       xyz[a]+=side*u*lengths[a]/2
       xyz[b]+=v*lengths[b]/2
       vertices.push([...xyz,...normal,...rgb])
     }
     indices.push(i,i+1,i+2,i,i+2,i+3)
   }
 }
 const wood=0x975436,trim=0x693e34,cream=0xffe0a0
 for(let i=0;i<12;i++){
   const y=.157+i*.31,c=[0xf6c17e,0xffd696,0xffcd8a][i%3]
   box(0,y,4.295,11.94,.31,.19,c)
   box(5.878,y,0,.19,.31,8.69,c)
 }
 box(0,3.86,0,12.1,.29,8.8,0xfce1ae)
 for(const x of [-4.4,-2.2,0,2.2,4.4])box(x,3.64,0,.17,.23,8.6,wood)
 for(const y of [.16,3.6]){
   box(0,y,4.24,11.92,.26,.27,wood)
   box(5.87,y,0,.27,.26,8.6,wood)
 }
 for(const x of [-5.81,-.86,.96,5.81])box(x,1.88,4.12,.22,3.82,.28,trim)
 box(.05,2.69,4.09,2.16,.24,.32,wood)
 for(let i=0;i<6;i++)box(-.6+.26*i,1.29,4.115,.255,2.58,.143,i%2?0x337e83:0x3f9496)
 for(const y of [.36,2.29])box(.05,y,4.02,1.58,.14,.09,0x24545b)
 box(.57,1.18,4,.18,.32,.093,trim)
 box(.57,1.18,3.91,.134,.134,.13,0xffb43e)
 for(const x of [-3.32,3.35]){
   box(x,2.17,4.14,2.12,1.81,.143,wood)
   box(x,2.17,4.05,1.9,1.59,.094,0x82cfdd)
   for(const j of [-1,0,1])box(x+j*.922,2.17,3.97,.081,1.62,.089,cream)
   box(x,2.18,3.97,1.92,.085,.08,cream)
   box(x,1.27,3.99,2.36,.135,.4,wood)
   for(const side of [-1,1]){
     box(x+side*1.06,2.31,3.9,.31,1.55,.13,0xd86446)
     box(x+side*1.06,2.01,3.83,.331,.11,.049,cream)
   }
   box(x,3.11,3.94,2.52,.16,.16,trim)
 }
 const start=16384,end=start+vertices.length*12
 if(end+indices.length*2>65536)throw Error('Cabin mesh exceeds page')
 const v=new DataView(memory.buffer)
 let p=start
 for(const a of vertices){
   for(let j=0;j<3;j++,p+=2)v.setInt16(p,Math.round(a[j]*1000),true)
   for(let j=3;j<9;j++)v.setUint8(p++,a[j])
 }
 new Uint16Array(memory.buffer,end,indices.length).set(indices)
 return [start,vertices.length,indices.length/3]
}
