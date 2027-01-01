// A tree of footpaths on the far bank. Two paths sharing a node share
// everything beyond that junction. No connection to either of Minh's lifts.
import {floor,groundY} from './valley.js'
import {MeshBuilder} from './landscape.js'
import {sea} from './coast.js'
const {hypot,sin,cos,atan2,min,max,ceil}=Math
export const fairSite={x:44,y:floor+3.93,z:22.5}
// Raised paths use the same anchors for foot placement and for their mesh.
// The eastern inlet has two separate landings, with open water between them.
const gorge=[[-46,1,floor+4.15],[-46,2.1,floor+5.08],[-46,12,floor+5.76]]
const southwest=[[-34,96,floor+3.44],[-14,96,floor+5.16]]
const southeast=[[16,96,floor+4.42],[36,96,floor+3.55]]
const north=[[53,2,floor+4.84],[53,4.45,floor+4.95],[46.3,6.94,sea+.16]]
const pier=[39.15,23.96,fairSite.y]
const south=[[46.3,15,sea+.16],[37.05,15.18,floor+3.83],[37.05,pier[1],fairSite.y],pier]
// The hull stays just off the gangway. A passenger crosses the bow on foot.
const bow=1.14
export function ferryAt(z){
 return {x:south[0][0],z:max(north.at(-1)[1]+bow,min(south[0][1]-bow,z))}
}
const fish=[[41,101.75,floor+4.23],[41,103.6,floor+4.09]]
const shop=[[-59,105.75,floor+3.76],[-59,107.1,floor+3.80]]
const red=[[-35,47.75,floor+3.69],[-35,48.77,floor+3.00],[-32.9,48.77,floor+2.14]]
const wolves=[[-81,2.75,floor+7.00],[-81,4.57,floor+5.93]]
const bazaar=[[68,109.75,floor+4.65],[68,111.18,floor+4.01]]
const raised=[gorge,southwest,southeast,north,south,fish,shop,red,wolves,bazaar]
const landing=[39.15,27,floor+2.71],steps=[39.15,25.84,floor+3.93]
const east=[[0,26],[7,23],[17,22],[27,22],[33,24],landing,steps,pier]
const west=[...gorge,[-46,19],[-46,28],[-35,24],[-27,22],[-17,22],[-15,22],[-9,21],[-5,24],...east]
const ridge=[[16,93],[9,91],[9,71],[7,60],[2,47],[-3,36],[0,30],...east]
const spur=[[12,102],[17,97],...ridge]
const northern=[[-60,-2],[-49,-1],...west]
const eastBank=[[37,103.3],[35.7,100],...southeast.slice().reverse(),...ridge]
const walks={
 0:[[-68,-9.7],[-68,-7],...northern],
 1:[[72,-10.7],[72,-8],[62,-3],[54,0],...north,...south],
 3:[[59,31.8],[59,33],[48,32],[42,29],landing,steps,pier],
 4:[[-1,99.3],[-1,102],...spur],
 5:[...red,[-31,46],[-30.4,40],[-31,30],...west.slice(5)],
 6:[...bazaar,[58,109],[43,108],...eastBank],
 7:[...wolves,[-73,1],...northern],
 8:[...fish,...eastBank],
 9:[...shop,[-52,104],[-41,102],[-35,99],...southwest,[-7,101],...spur]
}
const routes=new Map()
function makePath(points){
 let length=0
 const legs=[]
 for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1]
   const deck=a.length===3&&b.length===3,boat=a===north.at(-1)&&b===south[0]
   const size=hypot(dx,dz,deck?b[2]-a[2]:0)
   legs.push({a,b,dx,dz,deck,boat,at:length,size,yaw:atan2(dx,dz)})
   length+=size
 }
 return {legs,length}
}
export function marketPath(i){
 if(!routes.has(i))routes.set(i,makePath(walks[i]))
 return routes.get(i)
}
// Stop at the first shared junction, then take the destination path
// backwards. Never route displaced people through stalls or the hill.
export function refugePath(from,to){
 const key=from+'-'+to
 if(!routes.has(key)){
   const a=walks[from],b=walks[to],join=a.find(p=>b.includes(p))
   routes.set(key,makePath([...a.slice(0,a.indexOf(join)),...b.slice(0,b.indexOf(join)+1).reverse()]))
 }
 return routes.get(key)
}
// Derive travel from the absolute clock, not the number of rendered frames.
export function onPath(path,d,back,t){
 d=max(0,min(d,path.length))
 const j=path.legs.findIndex(l=>d<=l.at+l.size)
 const l=path.legs[j],k=(d-l.at)/l.size
 const x=l.a[0]+k*l.dx,z=l.a[1]+k*l.dz
 let y=l.deck?l.a[2]+(l.b[2]-l.a[2])*k:groundY(x,z)
 if(!l.deck){
   // Feather the last step between a platform and the sloping shore.
   const edge=k<.5?l.a:l.b,r=min(k,1-k)*l.size
   if(edge.length===3&&r<.7)y+=(edge[2]-y)*(1-r/.7)
 }
 const next=path.legs[j+(k<.5?-1:1)]
 const turn=next?next.yaw-l.yaw:0
 const yaw=l.yaw+(back?Math.PI:0)+atan2(sin(turn),cos(turn))*.5*max(0,1-min(k,1-k)*l.size/.65)
 const boat=l.boat&&z===ferryAt(z).z
 return {x,z,y,yaw,s:t*.001,phase:'move',step:boat?0:.82*sin((back?-d:d)*5.14),boat,deck:l.deck}
}
function trestle(points,index){
 const m=new MeshBuilder(),[x,z,y]=points[0],wood=[139,84,51],rail=[100,67,44]
 let radius=0
 const {legs}=makePath(points)
 for(const [i,l] of legs.entries()){
   const h=l.b[2]-l.a[2],angle=-Math.asin(h/l.size),slats=ceil(l.size/.38)
   const box=(along,across,up,w,height,depth,color,pitch=0)=>{
     m.box(l.a[0]-x+along*l.dx+across*cos(l.yaw),l.a[2]-y+along*h+up,
       l.a[1]-z+along*l.dz-across*sin(l.yaw),w,height,depth,color,pitch,l.yaw)
   }
   for(let j=0;j<slats;j++)box((j+.5)/slats,0,-.068,1.54,.132,l.size/slats-.013,j%3?[187,132,78]:wood,angle)
   for(const side of [-1,1]){
     box(.5,.58*side,-.19,.106,.17,l.size,wood,angle)
     if(points===fish||points===shop)continue
     // At a bend the adjoining rails would otherwise cross the footpath.
     const bend=other=>other&&cos(other.yaw-l.yaw)<.85
     const margin=.78/hypot(l.dx,l.dz)
     const start=bend(legs[i-1])||l.a===south[0]?margin:0
     const end=bend(legs[i+1])||l.b===pier||l.b===north.at(-1)?1-margin:1
     const length=(end-start)*l.size
     if(length<.6)continue
     const posts=ceil(length/2.6)
     for(let k=0;k<=posts;k++)box(start+(end-start)*k/posts,.71*side,.32,.105,1.36,.105,rail)
     for(const u of [.49,.93])box((start+end)/2,.71*side,u,.075,.068,length,wood,angle)
   }
   radius+=l.size
 }
 return {mesh:{...m.build('camp_walk'+index),radius:radius+2},x,y,z}
}
export function withTrails(land){
 const seen=new Set()
 const legs=Object.keys(walks).flatMap(i=>marketPath(+i).legs.filter(l=>{
   if(seen.has(l.a))return false
   seen.add(l.a)
   return true
 }))
 const props={...land.props},items=land.items.filter(([name,x,,z])=>!name.startsWith('outer')||!legs.some(l=>{
   const dx=x-l.a[0],dz=z-l.a[1]
   const k=max(0,min(1,(dx*l.dx+dz*l.dz)/(l.dx*l.dx+l.dz*l.dz)))
   return (dx-l.dx*k)**2+(dz-l.dz*k)**2<1.18**2
 }))
 for(const [index,points] of raised.entries()){
   const {mesh,x,y,z}=trestle(points,index)
   items.push([mesh.name,x,y,z,0,1,1,1,0])
   props[mesh.name]=mesh
 }
 return {...land,props,items}
}
