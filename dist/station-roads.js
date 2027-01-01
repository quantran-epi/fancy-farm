// A single road network for station pickups, scenery, the atlas and ETA.
// Coordinates are [x,z,deck height]. Never connect this network to the hill.
import {loadingBays} from './camp-docks.js'
import {bases} from './outpost-sites.js'
import {bayZ,floor} from './highlands.js'
const {hypot,min,max,atan2,cos,sin,PI}=Math
const junctions=bases.map(b=>[b.x,b.z+10.7,floor+b.h+.058])
junctions[3][2]=floor+4.97
junctions[4]=[43,-21,floor+8.86]
const junction=[-9,86,floor+3.28]
function apron(i,side){
 const b=bases[i],x=b.x,z=b.z+bayZ,y=floor+b.h+.058
 if(i===4)return [[x+3.225*side,z,y],[x+8.5*side,z,y],[x+9.4*side,z-2,y],
   [x+9.4*side,-12,floor+3.46],[x+9*side,-20,floor+8.54],[x+6*side,-21,floor+8.86],junctions[i]]
 const h=junctions[i][2]
 return [[x+3.225*side,z,y],[x+6.7*side,z,y],[x+7.7*side,z+1.25,y],
   [x+7.6*side,z+3.17,h],[x+6*side,z+4.58,h],junctions[i]]
}
const spine=[
 [4,[37,-21,floor+8.86],
   [28,-28,floor+7.86],[17,-30,floor+7.86],[0,-31,floor+8.06],[-19,-30,floor+7.86],[-34,-25,floor+7.86],[-37,-13,floor+5.56],[-37,-5,floor+4.278],[-42,-2.3,floor+4.97],3],
 [3,[-54,-2.3,floor+4.97],[-60,-2.3,floor+5.39],[-70,3,floor+5.50],[-71,19,floor+4.46],[-70,31,floor+4.11],
   [-73,39,floor+2.96],[-76,43,floor+1.94],[-87,44,floor+1.76],[-90,51,floor+1.26],[-89,59,floor+0.528],[-86.5,63.7,floor+0.528],[-84,63.7,floor+0.528],0],
 [0,[-76,68,floor+1.26],[-73,84,floor+2.59],[-62,88,floor+3.26],[-55,90,floor+3.46],[-55,97,floor+3.39],[-53,101.7,floor+3.388],[-50,101.7,floor+3.388],1],
 [1,[-38,101.7,floor+3.388],[-34,97,floor+3.82],[-34,89,floor+3.71],[-30,86,floor+3.40],7],
 [7,[6,86,floor+3.41],[18,86,floor+3.67],[35,86,floor+3.86],[48,88,floor+5.108],[49,95,floor+5.108],[54,97.7,floor+5.108],5],
 [5,[66,97.7,floor+5.108],[71,97.7,floor+5.108],[76,92,floor+7.11],[76,79,floor+4.56],[78,60,floor+4.40],2],
 [6,[-9,78,floor+2.74],7]
]
const nodes=[...junctions,junction]
export const roads=spine.map(r=>[nodes[r[0]],...r.slice(1,-1),nodes[r.at(-1)]])
// Each spur starts on a real trunk vertex. It ends with a straight,
// level bay. Extend the pavement under both axles of a parked pickup.
const links=[
 [roads[1][3],[-76,-2,floor+6.02],[-77,-5,floor+6.23],[-76,-6.88,floor+6.23]],
 [junctions[4],[54,-23,floor+8.86],[72,-24,floor+8.24],[83,-20,floor+7.56],[84,-11,floor+7.43],[81,-7.88,floor+7.43]],
 [roads[1][5],[-70,33,floor+3.66],[-68,34.62,floor+3.23]],
 [roads[5][5],[72,55,floor+4.25],[73,36,floor+2.55],[70,33.62,floor+2.33]],
 [junction,[-13,92,floor+4.54],[-13,99,floor+5.43],[-11,102.12,floor+5.43]],
 [roads[1][6],[-65,43,floor+3.19],[-57,46,floor+3.40],[-49,50.12,floor+3.72]],
 [roads[5][2],[77,102,floor+4.81],[78,109,floor+4.68],[76,112.12,floor+4.68]],
 [roads[1][3],[-74,5.12,floor+7.03]],
 [roads[4][3],[31,92,floor+4.04],[31,101,floor+4.26],[33,104.12,floor+4.26]],
 [roads[2][3],[-63,93,floor+3.29],[-69,98,floor+3.54],[-71,104,floor+3.79],[-68,108.12,floor+3.79]]
]
const graph=new Map()
function connect(a,b){
 if(!graph.has(a))graph.set(a,[])
 graph.get(a).push(b)
}
for(const [i,path] of links.entries()){
 const [x,z,y,d]=loadingBays[i]
 const stop=[x,z,y]
 nodes.push(stop)
 roads.push([...path,stop,[x-2.05*d,z,y]])
}
for(const path of roads)for(let i=1;i<path.length;i++){
 connect(path[i-1],path[i]);connect(path[i],path[i-1])
}
export const trunks=roads.length
for(let i=0;i<7;i++)for(const side of [-1,1])roads.push(apron(i,side))
function through(a,b,prev){
 if(a===b)return [a]
 for(const next of graph.get(a)){
   if(next===prev)continue
   const rest=through(next,b,a)
   if(rest)return [a,...rest]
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
export const boardingTime=5600
export function campRoute(from,to){
 const key='camp'+from+','+to
 if(!cache.has(key))buildRoute(key,through(nodes[from+8],nodes[to+8]),false)
 return cache.get(key)
}
export function stationRoute(from,to,guest=false){
 const key=from*20+to+(guest?8:0)
 if(cache.has(key))return cache.get(key)
 const via=through(nodes[from],nodes[guest?8+to:to])
 // The approach and trunk share a short section at some junctions.
 // Cancel retraced edges before smoothing so the truck never U-turns there.
 return buildRoute(key,[...apron(from,bases[from].driveSide).slice(0,-1),...via,
    ...(guest?[]:apron(to,-bases[to].driveSide).slice(0,-1).reverse())],guest)
}
function buildRoute(key,vertices,guest){
 const points=[]
 for(const node of vertices){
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
 const route={legs,length,travel:Math.ceil(4+length/6.5)*1000+(guest?boardingTime:0)}
 cache.set(key,route)
 return route
}
function atDistance(route,d){
 d=max(0,min(route.length,d))
 const l=route.legs.find(p=>p.at+p.size>=d)??route.legs.at(-1)
 return mix(l.a,l.b,(d-l.at)/l.size)
}
export function tripRoad(j,t){
 const v=j.via
 if(!v)return stationRoute(j.source,j.target,!!j.guest)
 if(j.aborted||t<v.leave)return stationRoute(j.source,v.site,true)
 if(t<j.back)return campRoute(v.site,j.target)
 return stationRoute(j.source,j.target,true)
}
export function roadPose(j,t){
 const route=tripRoad(j,t),v=j.via
 const middle=v&&!j.aborted&&t>=v.leave&&t<j.back
 if(middle)j={...j,start:v.leave,arrival:v.drop,travel:v.drive,board:0}
 else if(v&&!j.aborted&&t>=j.back)j={...j,travel:j.end-j.back}
 const length=route.length-(j.stopShort||0)
 const board=j.board||0,back=t>=j.back
 const elapsed=(back?(j.end-t)*(j.preArrival?(j.back-j.start)/max(1,j.end-j.back):1):t-j.start)-board
 const duration=max(1,(j.travel??(back?j.end-j.back:j.arrival-j.start))-board)
 const f=max(0,min(1,elapsed/duration))
 // Ease over the first and last second of travel. Reverse into the same
 // bay at home, turning the cab only once it has cleared the parking area.
 const edge=min(.14,1200/duration)
 const ramp=p=>p<edge?p*p/(2*edge):p-edge*.5
 // The rear truck leaves a larger gap through bends and closes it
 // progressively on the last stretch of pavement at the camp.
 const progress=p=>{
   const run=length*(p<.5?ramp(p)/(1-edge):1-ramp(1-p)/(1-edge))
   if(!j.stopShort)return run
   const u=min(1,(length-run)/8)
   return run-min(3.55,run*.23)*u*u*(3-2*u)
 }
 const d=progress(f)
 const [x,z,y]=atDistance(route,d)
 const a=atDistance(route,d-1.12),b=atDistance(route,d+1.12)
 const turnAt=j.preArrival?max(0,(j.back-j.start-board)/duration):1
 const turn=progress(turnAt)
 const flip=middle?max(0,1-d/4):back?max(0,min(1,d/4,(turn-d)/4)):0
 const yaw=atan2(a[1]-b[1],b[0]-a[0])+PI*flip
 const pitch=atan2(b[2]-a[2],hypot(b[0]-a[0],b[1]-a[1]))*cos(PI*flip)
 return {x,z,y,a:yaw,pitch,distance:d,spin:(back?d-2*turn:-d)/.374,active:true,
   visiting:d>=length-.05,cargo:v?!!(j.kind===3&&v.taken&&!j.aborted&&t>=j.collectAt+8100&&t<v.drop+1250):j.guest&&!j.stopShort&&(!j.operation||j.kind===0)&&!back?t<j.arrival+1250:j.operation?!j.aborted&&((back||j.fight&&t>=j.collectAt+8100)?Object.keys(j.reward).length>0:t<j.arrival&&j.kind===0):t<j.arrival||back}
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

// The second squad walks along the shoulder, past both parked vehicles.
// Follow the road height even on the steep spur below Bầy Sói.
export function shoulder(team,k,progress){
 const route=stationRoute(team.source,team.target,true)
 const offset=team.stopShort+(k-1.5)*.75
 const d=route.length-offset*(1-progress)
 const [x,z,y]=atDistance(route,d)
 const a=atDistance(route,d-.25),b=atDistance(route,d+.25)
 const side=loadingBays[team.target][3],yaw=atan2(b[1]-a[1],b[0]-a[0])
 const lane=side*(1.12+.22*(k%2))
 return {x:x-sin(yaw)*lane,z:z+cos(yaw)*lane,y:y+.05}
}
