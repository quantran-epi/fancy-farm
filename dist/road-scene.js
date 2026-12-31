import {loadingBays} from './camp-docks.js'
import {roads,roadAt,trunks} from './station-roads.js'
import {MeshBuilder,outerHeight} from './landscape.js'
const {sin,cos,atan2,hypot,ceil,max}=Math
const road=[127,119,99],edge=[217,190,133],girder=[79,79,72],post=[152,108,64]
// Short independent spans so the software renderer can skip distant roads.
export function withRoads(land){
 const props={...land.props},items=land.items.filter(([name,x,,z])=>!name.startsWith('outer')||!roadAt(x,z))
 let serial=0
 for(const [index,points] of roads.entries()){
   for(let i=1;i<points.length;i++){
     const [x,z,y]=points[i-1],[u,v,h]=points[i]
     const dx=u-x,dz=v-z,dy=h-y,length=hypot(dx,dz,dy)
     const yaw=atan2(dx,dz),pitch=-Math.asin(dy/length)
     const m=new MeshBuilder()
     const box=(k,side,up,w,ht,d,color,flat=false)=>m.box(k*dx+side*cos(yaw),k*dy+up,
       k*dz-side*sin(yaw),w,ht,d,color,flat?0:pitch,yaw)
     // Start at the lip of the painted parking bay, leaving its markings clear.
     const bay=index>=trunks-loadingBays.length&&index<trunks&&i>=points.length-2
     const trim=index>=trunks&&i===1?1.96:0
     const span=length-trim,mid=.5+trim/(2*length)
     box(mid,0,-.15,3.36,.29,span+.12,road)
     for(const side of [-1,1])box(mid,side*1.57,-.002,.11,.022,span,edge)
     const n=ceil(length/4)
     for(let j=0;j<n;j++){
       const k=(j+.5)/n,drop=y+dy*k-outerHeight(x+dx*k,z+dz*k)
       if(length>4)box(k,0,.006,.1,.016,1.24,edge)
       if(drop<.53)continue
       for(const side of [-1,1]){
         const depth=max(drop+1,1.6)
         box(k,side*1.28,-depth/2,.28,depth,.32,girder,true)
         if(bay)continue
         box(k,side*1.6,.36,.09,.87,.09,post,true)
         box(k,side*1.6,.73,.115,.115,length/n+.03,post)
       }
     }
     const mesh=m.build('camp_route'+serial++)
     mesh.radius=length+3
     props[mesh.name]=mesh
     items.push([mesh.name,x,y,z,0,1,1,1,0])
   }
 }
 return {...land,props,items}
}
