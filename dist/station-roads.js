// A single road network for station pickups, scenery, the atlas and ETA.
// Coordinates are [x,z,deck height]. Never connect this network to the hill.
import {bases} from './outpost-sites.js'
import {bayZ,floor} from './highlands.js'
const {hypot,min,max,atan2,cos,sin,PI}=Math
const junctions=bases.map(b=>[b.x,b.z+10.7,floor+b.h+.058])
junctions[3][2]=-.89
junctions[4]=[43,-21,3.0]
const junction=[-9,86,-2.58]
function apron(i,side){
 const b=bases[i],x=b.x,z=b.z+bayZ,y=floor+b.h+.058
 if(i===4)return [[x+3.225*side,z,y],[x+8.5*side,z,y],[x+9.4*side,z-2,y],
   [x+9.4*side,-12,-2.4],[x+9*side,-20,2.68],[x+6*side,-21,3],junctions[i]]
 const h=junctions[i][2]
 return [[x+3.225*side,z,y],[x+6.7*side,z,y],[x+7.7*side,z+1.25,y],
   [x+7.6*side,z+3.17,h],[x+6*side,z+4.58,h],junctions[i]]
}
const spine=[
 [4,[37,-21,3],
   [28,-20,2],[17,-20,2],[0,-21,2.2],[-19,-20,2],[-34,-21,2],[-37,-13,-.3],[-37,-5,-1.582],[-42,-2.3,-.89],3],
 [3,[-54,-2.3,-.89],[-60,-2.3,-.47],[-70,3,-.36],[-71,19,-1.4],[-70,31,-1.75],
   [-73,39,-2.9],[-76,43,-3.92],[-87,44,-4.1],[-90,51,-4.6],[-89,59,-5.332],[-86.5,63.7,-5.332],[-84,63.7,-5.332],0],
 [0,[-76,68,-4.6],[-73,84,-3.27],[-62,88,-2.6],[-55,90,-2.4],[-55,97,-2.47],[-53,101.7,-2.472],[-50,101.7,-2.472],1],
 [1,[-38,101.7,-2.472],[-34,97,-2.04],[-34,89,-2.15],[-30,86,-2.46],7],
 [7,[6,86,-2.45],[18,86,-2.19],[35,86,-2],[48,88,-.752],[49,95,-.752],[54,97.7,-.752],5],
 [5,[66,97.7,-.752],[71,97.7,-.752],[76,92,1.25],[76,79,-1.3],[78,60,-1.46],2],
 [6,[-9,78,-3.12],7]
]
const nodes=[...junctions,junction]
const graph=nodes.map(()=>[])
export const roads=[]
export const trunks=spine.length
for(const route of spine){
 const a=route[0],b=route.at(-1),mid=route.slice(1,-1)
 graph[a].push({to:b,mid})
 graph[b].push({to:a,mid:mid.slice().reverse()})
 roads.push([nodes[a],...mid,nodes[b]])
}
for(let i=0;i<7;i++)for(const side of [-1,1])roads.push(apron(i,side))

function through(i,j,prev){
 if(i===j)return [nodes[i]]
 for(const {to,mid} of graph[i]){
   if(to===prev)continue
   const rest=through(to,j,i)
   if(rest)return [nodes[i],...mid,...rest]
 }
}
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
function roundBends(path){
 const smooth=[path[0]]
 for(let i=1;i<path.length-1;i++){
   const a=path[i-1],b=path[i],c=path[i+1]
   const l=distance(a,b),r=distance(b,c),d=min(1.64,l*.42,r*.42)
   const u=mix(b,a,d/l),v=mix(b,c,d/r)
   for(let n=0;n<=5;n++){
     const k=n/5
     smooth.push(mix(mix(u,b,k),mix(b,v,k),k))
   }
 }
 return [...smooth,path.at(-1)]
}
const cache=new Map()
export function stationRoute(from,to){
 const key=from*10+to
 if(cache.has(key))return cache.get(key)
 const via=through(from,to)
 // The approach and trunk share a short section at some junctions.
 // Cancel retraced edges before smoothing so the truck never U-turns there.
 const points=[]
 for(const node of [...apron(from,bases[from].driveSide).slice(0,-1),...via,
    ...apron(to,-bases[to].driveSide).slice(0,-1).reverse()]){
   if(points.length>=2&&distance(points.at(-2),node)<.01)points.pop()
   else points.push(node)
 }
 // Take the short outside turn where an exit apron meets the same
 // side of the road. Avoid driving back through the junction twice.
 for(let k=1;k<points.length-1;k++){
   const a=points[k-1],b=points[k],c=points[k+1]
   const near=distance(a,b)*distance(b,c)
   if(near>0&&((a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]))/near>.59){
     points.splice(k--,1)
   }
 }
 const path=roundBends(points)
 let length=0
 const legs=[]
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],size=distance(a,b)
   if(size<.0001)continue
   legs.push({a,b,at:length,size})
   length+=size
 }
 const route={legs,length,travel:Math.ceil(4+length/6.5)*1000}
 cache.set(key,route)
 return route
}
function atDistance(route,d){
 d=max(0,min(route.length,d))
 const l=route.legs.find(p=>p.at+p.size>=d)??route.legs.at(-1)
 return mix(l.a,l.b,(d-l.at)/l.size)
}
export function roadPose(j,t){
 const route=stationRoute(j.source,j.target)
 const back=t>=j.back,elapsed=back?j.end-t:t-j.start,duration=back?j.end-j.back:j.arrival-j.start
 const f=max(0,min(1,elapsed/duration))
 // Ease over the first and last second of travel. Reverse into the same
 // bay at home, turning the cab only once it has cleared the parking area.
 const edge=min(.14,1200/duration)
 const ramp=p=>p<edge?p*p/(2*edge):p-edge*.5
 const d=route.length*(f<.5?ramp(f)/(1-edge):1-ramp(1-f)/(1-edge))
 const [x,z,y]=atDistance(route,d)
 const a=atDistance(route,d-1.12),b=atDistance(route,d+1.12)
 const flip=back?min(1,d/4,(route.length-d)/4):0
 const yaw=atan2(a[1]-b[1],b[0]-a[0])+PI*flip
 const pitch=atan2(b[2]-a[2],hypot(b[0]-a[0],b[1]-a[1]))*cos(PI*flip)
 return {x,z,y,a:yaw,pitch,spin:(back?d-2*route.length:-d)/.374,active:true,
   visiting:d>=route.length-.05,cargo:t<j.arrival||back}
}
// Spatial index shared by terrain cutting and decoration clearance.
const cells=new Map()
const cell=(x,z)=>Math.floor(x/8)*128+Math.floor(z/8)
for(const path of roads)for(let i=1;i<path.length;i++){
 const [x,z,y]=path[i-1],[a,b,c]=path[i]
 const dx=a-x,dz=b-z,leg={x,z,y,dx,dz,dy:c-y,inv:1/(dx*dx+dz*dz)}
 for(let u=Math.floor((min(x,a)-4)/8);u<=Math.floor((max(x,a)+4)/8);u++)
  for(let v=Math.floor((min(z,b)-4)/8);v<=Math.floor((max(z,b)+4)/8);v++){
   const key=u*128+v
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(leg)
  }
}
export function roadAt(x,z){
 const local=cells.get(cell(x,z))
 if(!local)return null
 let best=16,y
 for(const l of local){
   const u=x-l.x,v=z-l.z,k=min(1,max(0,(u*l.dx+v*l.dz)*l.inv))
   const d=(u-l.dx*k)**2+(v-l.dz*k)**2
   if(d<best){best=d;y=l.y+l.dy*k}
 }
 return best<16?{distance:Math.sqrt(best),y}:null
}
