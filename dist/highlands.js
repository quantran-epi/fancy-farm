// Shared by the two terrain meshes, the pathfinder and the actors.
// Each site keeps its radio index. Heights are metres above the valley floor.
import {bases,baseAt} from './outpost-sites.js'
import {territories,insidePlot} from './territories.js'
const {abs,hypot,max,min,cos,sin}=Math
export const floor=-8.85
export const bus=[-16.4,15.5]
export const nearBus=(x,z)=>abs(x-bus[0])<2.33&&abs(z-bus[1])<1.98
const streamZ=x=>11.628+.641*sin(x*.471)+.39*cos(x*.828)
export const riverZ=x=>{
 const t=ramp(1-abs(x-1)/10)
 return streamZ(x)+(13.86-streamZ(x))*t
}
export const gully=(x,z)=>abs(abs(x)-22.059-1.02*sin(z*.414+Math.sign(x)*1.93)-.506*cos(z*.613))

// Trails end at outer moorings. Only the remote ravines and Sông Mây
// have footbridges. No deck joins either bank to the refuge.
export const sites=[
 {x:-68,z:-13,h:6.2,region:'Sườn tây bắc',via:[[-68,-7,6.2],[-60,-2,5.4],[-43,-1,3.6],[-31,4,1.1],[-26,5,.12]]},
 {x:72,z:-14,h:7.4,region:'Rừng đông bắc',via:[[72,-8,7.4],[62,-3,5.6],[45,0,4.4],[32,4,1.33],[26,5,.02]]},
 {x:-60,z:28.5,h:3.2,bridge:4,region:'Bờ bắc Hồ Tây',via:[[-60,34,3.2],[-49,32,3.1],[-46,28,2.6],[-35,24,2.4],[-27,22,1.7],[-17,22,1.7],[-15,22,1.2],[-9,21,.67],[-6,19.9,.16]]},
 {x:59,z:27.5,h:2.3,bridge:4,region:'Ven Hồ Sương',via:[[59,33,2.3],[48,32,2.2],[40,28,2.6],[33,24,2.8],[27,22,2.1],[17,22,2.1],[15,22,1.45],[10,21,.78],[7,20.4,.14]]},
 {x:-1,z:96,h:5.4,bridge:4,region:'Đồi phía nam sông Mây',via:[[-1,102,5.4],[12,102,5.1],[17,97,4.5],[16,93,4],[9,91,3.7],[9,71,3.7],[7,60,3.2],[2,47,2.2],[-3,36,2.6],[0,30,2.7],[0,26,2.25],[1,21,0]]}
]
sites.forEach((c,i)=>{c.plot=territories[i];c.driveSide=i%2?1:-1})
// The loading lanes run parallel to the front wall. A guest camp uses
// the side opposite its footpath. Keep the centre of the gate walkable.
export const bayZ=6.12
export function drivewayAt(x,z){
 for(const b of bases)if(abs(z-b.z-bayZ)<2.11&&abs(x-b.x)<13.37)return b
 for(let i=0;i<sites.length;i++){
   const c=sites[i],u=(x-c.x)*c.driveSide
   if(u>1.48&&u<12.35&&abs(z-c.z-bayZ)<2.11)return c
 }
}
export const terraces=sites.map(c=>[c.region,c.h])
export const passes=sites.map(c=>[[c.x,c.z+2.12,c.h],...c.via])
export const spans=sites.flatMap(({via,bridge},camp)=>{
 if(bridge==null)return []
 // A level section crossing one of the two gorges or the southern river.
 const [x,z,h]=via[bridge],[a,b]=via[bridge+1]
 return [{camp,x:(x+a)/2,z:(z+b)/2,h,length:hypot(x-a,z-b),yaw:x===a?0:Math.PI/2}]
})
export const onSpan=(x,z,pad=0)=>spans.some(b=>b.yaw?
 abs(x-b.x)<=b.length/2+pad&&abs(z-b.z)<.99+pad:
 abs(z-b.z)<=b.length/2+pad&&abs(x-b.x)<.99+pad)
export const shelter=(x,z,pad=0)=>sites.findIndex(c=>insidePlot(c.plot,x-c.x,z-c.z,pad))
function ramp(x){
 const t=min(1,max(0,x))
 return t*t*(3-2*t)
}
// Query just the local segments, including their cut-and-fill shoulders.
const cells=new Map()
const key=(x,z)=>Math.floor(x/8)*128+Math.floor(z/8)
for(const path of passes)for(let i=1;i<path.length;i++){
 const [x,z,h]=path[i-1],[a,b,c]=path[i],dx=a-x,dz=b-z
 const segment={x,z,h,dx,dz,dh:c-h,len:dx*dx+dz*dz}
 for(let u=Math.floor((min(x,a)-6)/8);u<=Math.floor((max(x,a)+6)/8);u++)
  for(let v=Math.floor((min(z,b)-6)/8);v<=Math.floor((max(z,b)+6)/8);v++){
   const k=u*128+v
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(segment)
  }
}
export function trailAt(x,z){
 const local=cells.get(key(x,z))
 if(!local)return null
 let d=36,h
 for(const s of local){
  const a=x-s.x,b=z-s.z,t=max(0,min(1,(a*s.dx+b*s.dz)/s.len))
  const ds=(a-t*s.dx)**2+(b-t*s.dz)**2
  if(ds<d){d=ds;h=s.h+s.dh*t}
 }
 return d<36?{distance:Math.sqrt(d),h}:null
}
export function gradePass(x,z,h){
 const path=z<12&&abs(x)<10.86?null:trailAt(x,z)
 if(path){
  // Keep the bed below the deck. Build up both abutments at the ends.
  const bridge=spans.find(b=>b.yaw?abs(x-b.x)<b.length/2&&abs(z-b.z)<5:abs(z-b.z)<b.length/2&&abs(x-b.x)<5)
  let surface=path.h
  if(bridge){
   const inset=bridge.length/2-abs(bridge.yaw?x-bridge.x:z-bridge.z)
   surface+=ramp((inset-.35)/1.7)*(min(h,path.h-.54)-surface)
  }
  h+=(surface-h)*ramp((4.6-path.distance)/3)*(z<12?ramp((abs(x)-10.86)/1.56):1)
 }
 for(const c of sites){
  const a=x-c.x,b=z-c.z,p=c.plot
  if(abs(a)>13||abs(b)>13)continue
  // One terrain cell of level shoulder around each yard keeps the
  // coarse outer mesh flat even where the retaining wall turns.
  const lane=a*c.driveSide
  const d=min(hypot(max(0,p.left-1.6-a,a-p.right-1.6),max(0,p.rear-1.6-b,b-p.front-1.6)),
    hypot(max(0,1.6-lane,lane-10.48),max(0,abs(b-bayZ)-2.05))*1.6)
  h+=(c.h-h)*ramp(1-d/4)
 }
 // Leave a one-cell apron for the coarse outer terrain. No trails
 // or outside camp IDs are added to the seven private stations.
 const base=baseAt(x,z,11.1)
 if(base){
   const dx=abs(x-base.x),dz=z-base.z,along=(x-base.x)*base.driveSide
   const d=min(hypot(max(0,dx-6.05),max(0,abs(dz)-5.38)),
     hypot(max(0,-10.48-along,along-12.39),max(0,abs(dz-bayZ)-2.05)))
   h+=(base.h-h)*ramp(1-d/2.9)
 }
 return h
}
function naturalRise(x,z){
 const river=riverZ(x),shore=abs(z-river)
 if(shore<1.32)return 0
 const flank=abs(x),side=gully(x,z)
 if(z<river&&flank<10.86)return 0
 const foot=z<river?ramp((flank-10.86)/.69)*ramp((z+(x<0?1.81:3.77))/.41):1
 if(!foot)return 0
 const bankRise=ramp((shore-1.32)/2.83)
 const wave=.12*sin(x*.9+z*.42)+.11*cos(z*.82-.56*x)
 // Terraced scree, a high eastern spine, and an isolated hill with a mast.
 const ridge=ramp((flank-13+wave)/6)
 const hill=ramp((10.1-hypot(x-.4,z-22.5)+wave)/5.7)
 const ledge=ramp((z-16+1.63*sin(x*.47))/1.62)
 let h=bankRise*(.4+wave+ridge*(x<0?1.78:2.66)+(z>river?.3*ledge+1.28*hill:0))
 const yard=ramp((3.42-hypot(x-bus[0],z-bus[1]))/1.37)
 h+=(1.14-h)*yard
 return h*foot*ramp((side-1.84)/1.24)*ramp((shore-1.32)/.56)
}
export const innerRise=(x,z)=>gradePass(x,z,naturalRise(x,z))
