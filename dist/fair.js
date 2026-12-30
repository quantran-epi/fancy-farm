// A fixed landing on the far bank. Only the posts and awnings remain when
// the fair is over. Drawing this scene never owns or transfers any stock.
import {MeshBuilder} from './landscape.js'
import {peacefulRoutes} from './valley-days.js'
import {parties} from './camp-people.js'
import {drawScout} from './scouts.js'
import {smooth} from './rig.js'
import {fairSite,marketPath,onPath,ferryAt} from './outer-trails.js'
import {rowBoat} from './boats.js'
import {sea} from './coast.js'
export {fairSite}
const oak=[117,68,46],pine=[191,133,77],cream=[253,229,169]
const fabric=[[15,128,119],[186,58,41],[216,132,30]]
export function marketPier(){
 const b=new MeshBuilder()
 const box=(...a)=>b.box(...a)
 for(let k=-9;k<=9;k++)box(0,-.117,k*.37,11.6,.224,.358,k%3?pine:[173,110,67])
 for(let k=-5;k<=5;k+=2)for(const z of [-3.25,.12,3.25])box(k,-2.61,z,.23,5.27,.23,oak)
 for(const side of [-1,1]){
   for(const z of [-3,0,3])box(5.63*side,.54,z,.14,1.14,.14,oak)
   // Leave the west side open where the ferry gangway meets the aisle.
   if(side<0){
     box(-5.63,.92,-1.35,.14,.15,4.1,pine)
     box(-5.63,.92,2.85,.14,.15,1.1,pine)
   }else box(5.63,.92,0,.14,.15,6.8,pine)
   for(let j=0;j<4;j++)box(side*4.85,-.109-.26*j,3.57+.36*j,1.32,.23,.38,oak)
 }
 for(let k=0;k<3;k++){
   const x=(k-1)*3.46,cloth=fabric[k]
   for(const side of [-1,1])box(x+1.235*side,1.28,-2.02,.126,2.56,.125,oak)
   box(x,.398,-.714,2.54,.75,.63,oak)
   box(x,.784,-.714,2.69,.09,.78,pine)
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
// Delegates carry a crate from their own gate. They use the aisle between
// counters and leave early enough to get home before the truce expires.
const speed=1.58,aisle=8700
function insidePier(m,index,t,elapsed,back){
 const v=m.guests[index],k=index%3
 const anchor=fairGuest(m,index,t+(back?-1:1)*(aisle-elapsed))
 const x=fairSite.x+(k===0?-1.73:1.73)
 const stops=[[39.15,23.96],[x,23.96],[x,anchor.z],[anchor.x,anchor.z]]
 const lengths=stops.slice(1).map(([u,v],n)=>Math.hypot(u-stops[n][0],v-stops[n][1]))
 let d=lengths.reduce((a,b)=>a+b)*elapsed/aisle
 let n=0
 while(n<2&&d>lengths[n])d-=lengths[n++]
 const [a,b]=stops[n],[u,z]=stops[n+1],p=d/(lengths[n]||1)
 return {x:a+(u-a)*p,z:b+(z-b)*p,y:fairSite.y,yaw:Math.atan2(u-a,z-b)+(back?Math.PI:0),
   step:.78*Math.sin(t*.008+v.id),phase:'move',s:t*.001,prop:'box'}
}
export function fairPosition(m,index,t){
 const v=m.guests[index],path=marketPath(v.i)
 const back=m.until-t<t-m.at,elapsed=back?m.until-t:t-m.at
 const road=1000*path.length/speed,left=road+aisle-elapsed
 if(left<=0)return {...fairGuest(m,index,t),stage:'stall'}
 const actor=elapsed>=road?insidePier(m,index,t,elapsed-road,back):
   {...onPath(path,elapsed*.001*speed,back,t),prop:'box'}
 // Look down past the awnings as the path descends to sea level.
 if(v.i===1&&actor.deck)actor.tilt=.36*smooth((fairSite.y-actor.y)/3.5)
 return {...actor,stage:back?'back':'out',seconds:Math.ceil(left/1000)}
}
export function fairTravelers(w,t){
 if(!peacefulRoutes(w,t))return []
 const m=w.society.market
 return (m.guests??[]).flatMap((v,index)=>{
   const slot=w.towns[v.i].list.findIndex(p=>p.id===v.id&&p.action===15)
   if(slot<0)return []
   return [{...v,slot,...fairPosition(m,index,t)}]
 })
}
export function fairStatus(p){
 if(p.stage==='stall')return 'Đang trao hàng ở bến'
 return (p.boat?'Chèo thuyền · ':'')+(p.stage==='back'?'Về trại':'Tới chợ')+' sau '+p.seconds+' giây'
}
export function drawFair(g,frustum,t,pose,fieldMember){
 const {x,y,z}=fairSite,w=g.frontier
 if(!peacefulRoutes(w,t))return
 if(frustum.sees(x,y+1,z,9))for(let k=0;k<3;k++){
   const center=x+(k-1)*3.46
   for(let j=-1;j<=1;j++)pose(['buns','sprout','medkit'][k],center+j*.846,z-.716,.1*j,.52,y+1.02)
   pose('lantern',center+1.31,z-1.29,.1,.76,y+1.48)
 }
 const h=sea+.022*Math.sin(t*.003)
 for(const p of fairTravelers(w,t)){
   if(p.i===1){
     const boat=ferryAt(p.z)
     if(frustum.sees(boat.x,h,boat.z,2.5)){
       for(const name of ['tender','campHull'])pose(name,boat.x,boat.z,0,1,h)
     }
   }
   if(!frustum.sees(p.x,p.y+.75,p.z,2.5))continue
   const member=parties[p.i]?.[p.slot]??fieldMember(p.i,p.slot)
   if(!p.boat){drawScout({...p,member},pose);continue}
   pose('box',p.x-.67*Math.sin(p.yaw),p.z-.67*Math.cos(p.yaw),p.yaw,.54,h+.28)
   const parts=[]
   rowBoat(parts,p,{a:p.yaw,y:h},t,p.i,true,false,member)
   for(const [mesh,x,y,z,a,w,h,d,roll] of parts)pose(mesh,x,z,a,d,y,roll,h,w)
 }
}
