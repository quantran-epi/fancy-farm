import {loadingBays} from './camp-docks.js'
import {roads,roadAt,trunks} from './station-roads.js'
import {MeshBuilder,outerHeight,terrainColor} from './landscape.js'
const {sin,cos,tan,atan2,hypot,ceil,max,min,PI}=Math
const rut=[146,112,74],wood=[142,100,62],plank=[166,122,78],log=[104,74,50]
const half=1.68,rail=1.6
// A cart track: two ruts, grass on the crown and a ragged edge that loses itself in the verge.
const rows=[-1,-.74,-.36,0,.36,.74,1]
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k)
const rough=(x,z)=>{const n=sin(x*12.9898+z*78.233)*43758.5453;return n-Math.floor(n)}
// Roads that meet share the same point object, as in the route graph.
const meeting=new Map()
for(const points of roads)for(const [i,p] of points.entries())
 meeting.set(p,(meeting.get(p)??0)+(i>0)+(i<points.length-1))
// Where a bank meets the ground. It never hangs down the face of a cliff.
const toe=(x,z,deck)=>max(outerHeight(x,z)-.06,deck-2)
// Colours run from vertex to vertex, so a track has no cut edge.
function blend(m,a,b,c,d,tints){
 m.quad(a,b,c,d,rut)
 const [e,f,g,h]=tints
 m.col.splice(-18,18,...[e,f,g,e,g,h].flatMap(t=>t.map(v=>v/255)))
}
// Short independent spans so the software renderer can skip distant roads.
// At a bend both pieces are cut along the same line and the ruts run through.
export function withRoads(land){
 const props={...land.props},items=land.items.filter(([name,x,,z])=>!name.startsWith('outer')||!roadAt(x,z))
 let serial=0
 const worn=new Set()
 for(const [index,points] of roads.entries()){
   // Rails stop short of a fork.
   const inset=i=>meeting.get(points[i])>2?2.05:0
   for(let i=1;i<points.length;i++){
     const [x,z,y]=points[i-1],[u,v,h]=points[i]
     const dx=u-x,dz=v-z,dy=h-y,length=hypot(dx,dz,dy)
     const yaw=atan2(dx,dz),pitch=-Math.asin(dy/length),c=cos(yaw),s=sin(yaw)
     const m=new MeshBuilder(),timber=new MeshBuilder()
     const box=(k,side,up,w,ht,d,color,flat=false)=>timber.box(k*dx+side*c,k*dy+up,
       k*dz-side*s,w,ht,d,color,flat?0:pitch,yaw)
     const bay=index>=trunks-loadingBays.length&&index<trunks&&i>=points.length-2
     const trim=index>=trunks&&i===1?1.96:0
     const clearance=k=>y+dy*k-outerHeight(x+dx*k,z+dz*k)
     const spans=[...Array(max(1,ceil(length/3.2))).keys()].map((_,j,all)=>clearance((j+.5)/all.length)>=1.5)
     const cut=(a,b,d)=>{
       if(!a||!d||meeting.get(b)>2)return 0
       const turn=atan2(d[0]-b[0],d[1]-b[1])-atan2(b[0]-a[0],b[1]-a[1])
       return tan(max(-1.1,min(1.1,atan2(sin(turn),cos(turn))/2)))
     }
     const into=cut(points[i-2],points[i-1],points[i]),out=cut(points[i-1],points[i],points[i+1])
     const reach=(a,b)=>.45*hypot(a[0]-b[0],a[1]-b[1])
     const nearCut=i>1?min(reach(points[i-2],points[i-1]),reach(points[i-1],points[i])):0
     const farCut=i<points.length-1?min(reach(points[i],points[i+1]),reach(points[i-1],points[i])):0
     const at=(t,w,up,bend=false)=>{
       const k=!bend?0:t<.001?max(-nearCut,min(nearCut,w*into)):t>.999?-max(-farCut,min(farCut,w*out)):0
       return [t*dx+w*c+k*s,t*dy+up,t*dz-w*s+k*c]
     }
     const ground=([px,py,pz])=>terrainColor(x+px,z+pz,y+py,0)
     // Hug the soil where a hummock stands above the survey line.
     const lay=(t,w)=>{const p=at(t,w,0,true);p[1]=max(p[1],outerHeight(x+p[0],z+p[2])-y+.035);return p}
     const n=spans.length,open=inset(i-1),shut=inset(i)
     for(let j=0;j<n;j++){
       const t0=max(j/n,trim/length),t1=(j+1)/n,k=(j+.5)/n,along=k*length,drop=clearance(k)
       if(t1<=t0)continue
       // Ragged only between the joints, so neighbouring pieces still meet.
       const ragged=(t,side)=>t<.01||t>.99?half:half-.34*rough(x+dx*t+side,z+dz*t)
       if(!spans[j]){
         const line=t=>rows.map((w,q)=>{
           const p=lay(t,w*ragged(t,Math.sign(w))),soil=ground(p)
           return [p,q%6===0||t>.999&&index<trunks&&meeting.get(points[i])<2?soil:q===3?mix(soil,rut,.25):mix(soil,rut,.82+.18*rough(x+dx*t,q))]
         })
         const a=line(t0),b=line(t1)
         for(let q=0;q<6;q++)blend(m,a[q][0],b[q][0],b[q+1][0],a[q+1][0],[a[q][1],b[q][1],b[q+1][1],a[q+1][1]])
         for(const side of [-1,1]){
           const low=half+.35+1.35*max(.15,drop)
           const foot=t=>{const p=at(t,side*low,0,true);p[1]=toe(x+p[0],z+p[2],y+t*dy)-y;return p}
           const e=side<0?0:6,q=[a[e][0],b[e][0],foot(t1),foot(t0)],o=side<0?[0,3,2,1]:[0,1,2,3]
           blend(m,...o.map(k=>q[k]),o.map(k=>ground(q[k])))
         }
       }else{
         // Over a ravine the track runs on a log trestle with a plank deck.
         const count=max(1,Math.round((t1-t0)*length/.42))
         for(let q=0;q<count;q++)box(t0+(t1-t0)*(q+.5)/count,0,-.05,2*half+.24*rough(q,x+j),.09,(t1-t0)*length/count-.045,(q+j)%3?plank:wood)
         for(const side of [-1,1])box((t0+t1)/2,side*1.05,-.24,.24,.28,(t1-t0)*length+.02,log)
         const depth=drop+.9
         box(k,0,-.5,3.1,.26,.3,log,true)
         for(const side of [-1,1])timber.box(k*dx+side*1.28*c,k*dy-.5-depth/2,k*dz-side*1.28*s,.26,depth,.26,log,0,yaw,side*.05)
         for(let d=1.6;d<depth-1;d+=3.1)for(const side of [-1,1])timber.box(k*dx,k*dy-.5-d,k*dz,3.3,.13,.13,wood,0,yaw,side*.62)
       }
       if(drop<1.5||bay||along<open||along>length-shut)continue
       for(const side of [-1,1]){
         box(k,side*rail,.34,.11,.78,.11,log,true)
         box((t0+t1)/2,side*rail,.66,.08,.08,(t1-t0)*length+.04,wood)
         box((t0+t1)/2,side*rail,.34,.06,.06,(t1-t0)*length+.04,wood)
       }
     }
     // Forks wear down to a bare patch. A trestle needs a round landing at each bend.
     for(const [k,p] of [[0,points[i-1]],[1,points[i]]]){
       const fork=meeting.get(p)>2,deck=clearance(k)>=1.5
       if(worn.has(p)||!fork&&!deck&&!spans[k?n-1:0]||!fork&&meeting.get(p)<2)continue
       worn.add(p)
       const px=k*dx,py=k*dy,pz=k*dz,up=deck?-.02:.02
       const spot=(a,d)=>{const u=px+d*cos(a),v=pz+d*sin(a);return [u,deck?py+up:max(py+up,outerHeight(x+u,z+v)-y+.05),v]}
       const tone=deck?plank:mix(ground([px,py,pz]),rut,.88)
       for(let j=0;j<20;j++)(deck?timber:m).tri(spot(0,0),spot((j+1)*PI/10,deck?half:1.3),spot(j*PI/10,deck?half:1.3),tone)
       if(deck)timber.cone(px,py-.3,pz,half,half,.24,14,log)
     }
     for(const [name,part] of [['camp_route',m],['camp_trestle',timber]])if(part.idx.length){
       const mesh=part.build(name+serial)
       mesh.radius=length+5
       props[mesh.name]=mesh
       items.push([mesh.name,x,y,z,0,1,1,1,0])
     }
     serial++
   }
 }
 return {...land,props,items}
}
