import {loadingBays} from './camp-docks.js'
import {roads,roadAt,trunks} from './station-roads.js'
import {MeshBuilder,outerHeight} from './landscape.js'
const {sin,cos,atan2,hypot,ceil,max,min,tan,abs,PI}=Math
const road=[122,116,104],track=[108,102,91],edge=[232,222,196],concrete=[186,180,166],shade=[150,146,136],
 steel=[104,118,126],gold=[241,185,67],earth=[150,132,88],grass=[108,146,74]
const half=1.68,line=1.52,rail=1.6
const turn=(a,b)=>atan2(sin(b-a),cos(b-a))
// Roads that meet share the same point object, as in the route graph.
const meeting=new Map()
for(const points of roads)for(const [i,p] of points.entries())
 meeting.set(p,(meeting.get(p)??0)+(i>0)+(i<points.length-1))
// Where a bank meets the ground. It never hangs down the face of a cliff.
const toe=(x,z,deck)=>max(outerHeight(x,z)-.06,deck-2)
// Short independent spans so the software renderer can skip distant roads.
// Every bend is a round joint: pavement, edge line and rail follow one arc.
export function withRoads(land){
 const props={...land.props},items=land.items.filter(([name,x,,z])=>!name.startsWith('outer')||!roadAt(x,z))
 let serial=0
 for(const [index,points] of roads.entries()){
   const heading=i=>atan2(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1])
   // How far paint and rails stop short of a point, on either side.
   const inset=(i,side,into)=>{
     if(i===0||i===points.length-1)return meeting.get(points[i])>=2&&i===0?2.05:0
     if(meeting.get(points[i])>2)return 2.05
     const bend=turn(heading(i),heading(i+1))*side
     return bend>0?min(1.5,line*tan(min(1.2,bend)/2)):0
   }
   for(let i=1;i<points.length;i++){
     const [x,z,y]=points[i-1],[u,v,h]=points[i]
     const dx=u-x,dz=v-z,dy=h-y,length=hypot(dx,dz,dy)
     const yaw=atan2(dx,dz),pitch=-Math.asin(dy/length),c=cos(yaw),s=sin(yaw)
     const m=new MeshBuilder()
     const box=(k,side,up,w,ht,d,color,flat=false)=>m.box(k*dx+side*c,k*dy+up,
       k*dz-side*s,w,ht,d,color,flat?0:pitch,yaw)
     // Start at the lip of the painted parking bay, leaving its markings clear.
     const bay=index>=trunks-loadingBays.length&&index<trunks&&i>=points.length-2
     const trim=index>=trunks&&i===1?1.96:0
     const span=length-trim,mid=.5+trim/(2*length)
     box(mid,0,-.15,2*half,.29,span,road)
     for(const side of [-1,1]){
       box(mid,side*.72,-.003,.40,.018,span,track)
       const a=max(trim,inset(i-1,side)),b=inset(i,side)
       if(length-a-b>.2)box((a+length-b)/(2*length),side*line,-.002,.10,.024,length-a-b,edge)
     }
     const clearance=k=>y+dy*k-outerHeight(x+dx*k,z+dz*k)
     const n=max(1,ceil(length/3.2)),open=meeting.get(points[i-1])>2?2.05:0,shut=meeting.get(points[i])>2?2.05:0
     for(let j=0;j<n;j++){
       const k=(j+.5)/n
       if(length>4)box(k,0,.006,.1,.016,1.24,edge)
       const drop=clearance(k)
       // Close to the ground the road rests on a bank. Higher up it is a
       // viaduct with a beam, hammerhead piers and steel rails.
       if(drop<1.5){
         for(const side of [-1,1]){
           const at=(t,w,up)=>{
             const px=t*dx+side*w*c,pz=t*dz-side*w*s
             return [px,up??toe(x+px,z+pz,y+t*dy)-y,pz]
           }
           const t0=j/n,t1=(j+1)/n,low=half+.35+1.35*max(.15,drop)
           const q=[at(t0,half,t0*dy-.03),at(t1,half,t1*dy-.03),at(t1,low),at(t0,low)]
           if(side<0)m.quad(q[0],q[3],q[2],q[1],drop>.9?earth:grass)
           else m.quad(q[0],q[1],q[2],q[3],drop>.9?earth:grass)
         }
       }else{
         box(k,0,-.48,2.1,.42,length/n+.02,shade)
         const depth=drop+1
         box(k,0,-.86,2.9,.34,.62,concrete,true)
         box(k,0,-1.03-depth/2,1.05,depth,.50,concrete,true)
         box(k,0,-drop+.16,1.5,.5,.9,shade,true)
       }
       const along=k*length
       if(drop<.53||bay||along<open||along>length-shut)continue
       for(const side of [-1,1]){
         box(k,side*rail,.30,.08,.66,.08,steel,true)
         box(k,side*rail,.63,.11,.09,.11,gold,true)
       }
     }
     if(clearance(.5)>=.53&&!bay)for(const side of [-1,1]){
       const a=max(trim,inset(i-1,side),open),b=max(inset(i,side),shut)
       if(length-a-b>.3)for(const up of [.34,.52])box((a+length-b)/(2*length),side*rail,up,.05,.10,length-a-b,steel)
     }
     if(i<points.length-1){
       // The joint at the far end: a disc of pavement and the outer arc.
       const next=heading(i+1),bend=turn(yaw,next),cross=meeting.get(points[i])>2
       const drop=clearance(1)
       m.cone(dx,dy-.30,dz,half,half,.285,20,road)
       for(let j=0;j<20;j++){
         const a=j*PI/10,b=(j+1)*PI/10
         m.tri([dx,dy-.008,dz],[dx+half*cos(b),dy-.008,dz+half*sin(b)],[dx+half*cos(a),dy-.008,dz+half*sin(a)],road.map(q=>q*1.06))
       }
       if(drop<1.5){
         const low=half+.35+1.35*max(.15,drop),ring=j=>{
           const a=j*PI/10,px=dx+cos(a)*low,pz=dz+sin(a)*low
           return [[dx+cos(a)*(half-.02),dy-.04,dz+sin(a)*(half-.02)],[px,toe(x+px,z+pz,h)-y,pz]]
         }
         for(let j=0;j<20;j++){
           const [a,b]=ring(j),[e,f]=ring(j+1)
           m.quad(a,e,f,b,drop>.9?earth:grass)
         }
       }
       if(!cross&&abs(bend)>.02){
         const side=bend>0?-1:1,steps=max(1,ceil(abs(bend)/.22))
         for(let j=0;j<steps;j++){
           const a=yaw+bend*(j+.5)/steps,w=2*line*tan(abs(bend)/steps/2)+.02
           m.box(dx+side*line*cos(a),dy-.002,dz-side*line*sin(a),.10,.024,w,edge,0,a)
           if(drop>=.53&&!bay)for(const up of [.34,.52])m.box(dx+side*rail*cos(a),dy+up,dz-side*rail*sin(a),.05,.10,w*1.07,steel,0,a)
         }
       }
     }
     const mesh=m.build('camp_route'+serial++)
     mesh.radius=length+5
     props[mesh.name]=mesh
     items.push([mesh.name,x,y,z,0,1,1,1,0])
   }
 }
 return {...land,props,items}
}
