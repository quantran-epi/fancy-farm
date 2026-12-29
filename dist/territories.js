// Local metres, looking out from the camp. Only the gate and its approach
// are common to the five sites, so existing trips still start at the same spot.
export const gateZ=2.711
function plan(name,ground,ink,walls,stops,trees){
 const outline=[[1,gateZ],...walls,[-1,gateZ]]
 const edges=outline.map(([x,z],i)=>{
   const [u,v]=outline[(i+1)%outline.length],dx=u-x,dz=v-z
   return {x,z,u,v,dx,dz,len:Math.hypot(dx,dz)}
 })
 const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1])
 const left=Math.min(...xs),right=Math.max(...xs),rear=Math.min(...zs),front=Math.max(...zs)
 const area=Math.abs(edges.reduce((a,e)=>a+e.x*e.v-e.z*e.u,0))/2
 return {name,ground,ink,outline,edges,left,right,rear,front,area,stops,trees,
   radius:Math.max(...outline.map(([x,z])=>Math.hypot(x,z)))+.65}
}
export const territories=[
 // A fenced vegetable patch wraps the western side of the kitchen.
 plan('Sân bếp và vườn rau',[183,143,86],'#f2ae45',
   [[3.38,gateZ],[3.38,-3.7],[-3.04,-3.7],[-3.04,-2.37],[-5.47,-2.37],[-5.47,1.43],[-3.75,gateZ]],
   [[.53,.06],[1.46,.26],[.43,1.49],[1.27,1.42],[.91,.86]],
   [[-5.92,-3.59,'apple'],[-3.81,-4.65,'oak'],[3.92,-4.54,'cherry']]),
 // The trail opens into a wedge screened by tall pines.
 plan('Trại tam giác dưới tán thông',[111,148,79],'#295940',
   [[2.32,gateZ],[3.84,-2.63],[.63,-6.82],[-3.11,-3.49],[-2.92,-.25],[-2.14,gateZ]],
   [[.29,.09],[1.35,.063],[.53,1.26],[1.53,.75],[.95,.67]],
   [[-3.83,-1.81,'fir'],[-3.61,-4.44,'fir'],[-2.17,-6.09,'fir'],[1.13,-7.67,'fir'],[3.71,-5.44,'fir'],[4.36,-1.04,'fir']]),
 // A long motor pool with chamfered corners and a recessed checkpoint.
 plan('Bãi xe bọc thép',[101,102,99],'#a12b27',
   [[2.21,3.51],[5.57,3.51],[6.64,2.14],[6.64,-3.72],[5.21,-5.03],[-5.72,-5.03],[-7.18,-3.55],[-7.18,2.19],[-5.96,3.51],[-2.2,3.51]],
   [[.57,.01],[3.31,.07],[.43,1.24],[3.61,.384],[1.32,.56]],
   [[-7.85,-4.26,'fir'],[7.66,-3.03,'oak']]),
 // Three households share a raised crescent around a medical courtyard.
 plan('Xóm nhà sàn và sân thuốc',[178,154,109],'#168d89',
   [[3.11,3.75],[5.89,3.75],[7.26,1.76],[7.26,-2.8],[5.63,-4.03],[3.76,-4.03],[2.48,-6.22],[-2.34,-6.22],[-3.81,-4.34],[-5.86,-4.34],[-7.04,-3.26],[-7.04,1.85],[-5.38,4.28],[-3.47,4.28]],
   [[.64,.09],[3.34,.05],[.54,1.56],[3.82,.484],[1.19,.55]],
   [[-7.76,-2.96,'cherry'],[-5.52,-5.29,'fir'],[-2.31,-7.89,'oak'],[3.11,-7.42,'cherry'],[6.29,-5.16,'fir']]),
 // Compact, clipped rock platform at the end of the southern spur.
 plan('Chốt cứu hộ trên mỏm đá',[131,141,151],'#514b83',
   [[2.35,gateZ],[3.05,1.31],[3.05,-2.46],[1.96,-3.41],[-2.19,-3.41],[-3.09,-2.28],[-3.09,.43],[-1.86,gateZ]],
   [[.64,.04],[1.51,.11],[.38,1.39],[1.01,1.55],[.84,.74]],
   [[-3.78,-2.83,'fir'],[3.3,-4.52,'fir']])
]
// Exact polygon containment plus clearance around every segment, including
// concave corners. Called from terrain generation and the pursuit grid.
export function insidePlot(p,x,z,pad=0){
 const rim=pad+1e-6
 if(x<p.left-rim||x>p.right+rim||z<p.rear-rim||z>p.front+rim)return false
 let inside=false
 for(const e of p.edges){
   if((e.z>z)!==(e.v>z)&&x<e.x+e.dx*(z-e.z)/e.dz)inside=!inside
   const a=x-e.x,b=z-e.z
   const t=Math.max(0,Math.min(1,(a*e.dx+b*e.dz)/(e.len*e.len)))
   if((a-t*e.dx)**2+(b-t*e.dz)**2<=pad*pad+1e-10)return true
 }
 return inside
}
