// A fixed landing on the far bank. Only the posts and awnings remain when
// the fair is over. Drawing this scene never owns or transfers any stock.
import {MeshBuilder} from './landscape.js'
import {peacefulRoutes} from './valley-days.js'
import {parties} from './camp-people.js'
import {drawScout} from './scouts.js'
export const fairSite={x:44,y:-1.93,z:22.5}
const oak=[117,68,46],pine=[191,133,77],cream=[253,229,169]
const fabric=[[15,128,119],[186,58,41],[216,132,30]]
export function marketPier(){
 const b=new MeshBuilder()
 const box=(...a)=>b.box(...a)
 for(let k=-9;k<=9;k++)box(0,-.117,k*.37,11.6,.224,.358,k%3?pine:[173,110,67])
 for(let k=-5;k<=5;k+=2)for(const z of [-3.25,.12,3.25])box(k,-2.61,z,.23,5.27,.23,oak)
 for(const side of [-1,1]){
   for(const z of [-3,0,3])box(5.63*side,.54,z,.14,1.14,.14,oak)
   box(5.63*side,.92,0,.14,.15,6.8,pine)
   for(let j=0;j<4;j++)box(side*4.85,-.109-.26*j,3.57+.36*j,1.32,.23,.38,oak)
 }
 for(let k=0;k<3;k++){
   const x=(k-1)*3.46,cloth=fabric[k]
   for(const side of [-1,1])box(x+1.43*side,1.28,-2.02,.126,2.56,.125,oak)
   box(x,.398,-.714,2.83,.75,.63,oak)
   box(x,.784,-.714,3.06,.09,.78,pine)
   box(x,.456,-.38,2.57,.416,.035,cloth)
   for(let j=-4;j<=4;j++){
     const color=j%2?cream:cloth
     box(x+j*.358,2.48,-2.23,.36,.095,1.94,color,.17)
     box(x+j*.358,2.22,-1.28,.36,.223,.057,color)
   }
   for(let j=-1;j<=1;j++){
     box(x+j*.846,.907,-.715,.766,.156,.525,pine)
     box(x+j*.846,.921,-.468,.791,.217,.06,oak)
   }
 }
 return {...b.build('camp_fair'),radius:9}
}
export function fairGuest(m,index,t){
 const s=(t-m.at)/1000+index*2.7,k=index%3,host=index<3
 const phase=(s%16)*Math.PI/8,walk=host?0:.5+.5*Math.cos(phase)
 const x=fairSite.x+(k-1)*3.46+.32*Math.sin(phase)
 const z=fairSite.z+(host?-1.64:.244+1.92*walk)
 const yaw=host?.184*Math.sin(phase):Math.PI+Math.PI*(.5-.5*Math.tanh(6*Math.sin(phase)))
 const step=host?0:Math.abs(Math.sin(phase))*.82*Math.sin(6.4*s)
 return {x,z,y:fairSite.y,yaw,s,step,phase:host||walk<.08?'work':'move',
   prop:host?['buns','pail','medkit'][k]:'box',exchange:host||walk<.08}
}
export function drawFair(g,frustum,t,pose,fieldMember){
 const {x,y,z}=fairSite,w=g.frontier,m=w.society?.market
 if(!m||!peacefulRoutes(w,t)||!frustum.sees(x,y+1,z,9))return
 for(let k=0;k<3;k++){
   const center=x+(k-1)*3.46
   for(let j=-1;j<=1;j++)pose(['buns','sprout','medkit'][k],center+j*.846,z-.716,.1*j,.52,y+1.02)
   pose('lantern',center+1.31,z-1.29,.1,.76,y+1.48)
 }
 for(const [index,v] of (m.guests??[]).entries()){
   const k=w.towns[v.i].list.findIndex(p=>p.id===v.id&&p.action===15)
   if(k<0)continue
   const member=parties[v.i]?.[k]??fieldMember(v.i,k)
   drawScout({...fairGuest(m,index,t),member},pose)
 }
}
