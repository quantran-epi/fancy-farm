// The same shoreline drives the terrain, swimming, landing and damage.
// Distances run outwards from the foot of a rope. Bend the eastern
// approaches round the rocks in the inlet and at the falls, and the southern
// one clear of Minh's boathouse.
import {shore,sea} from './coast.js'
import {floor} from './highlands.js'
const {sin,cos,PI,min,max,round}=Math
const clamp=t=>min(1,max(0,t))
const smooth=t=>clamp(t)**2*(3-2*clamp(t))
export function riverRoute({x,z,a},sector,lane){
 const heading=sector===1?-.68:sector===2?[.53,.676,.697][lane]:
   sector===4?.731:sector===3?[-1.155,-1.27,-1.31][lane]:a
 const dx=sin(heading),dz=cos(heading)
 const depth=d=>-shore(x+d*dx,z+d*dz)
 let lo=0,hi=0
 while(hi<7&&depth(hi)<=0)hi+=.125
 for(let i=0;i<18;i++){
   const mid=(lo+hi)/2
   if(depth(mid)>0)hi=mid
   else lo=mid
 }
 // Allow room for the stern on narrow bends. On open water the group
 // enters from the channel rather than crossing the entire bay.
 let start=hi+2
 while(start<hi+5.35&&depth(start+.1)>1.08)start+=.1
 return {x,z,dx,dz,heading,bank:hi,start}
}
export function embark(route,start,via){
 const ashore=start+(via==='boat'?8200:14300)
 const climb=ashore+round(660+route.bank*517)
 return {via,ashore,climb}
}
export const hitInWater=r=>r.hit!=null&&r.hit<r.ashore
export const sinkTime=2800
// The crag flares from just under the wire down to its toe. Height of the rock
// d metres out from the wall, where the water starts at `bank`.
export const flare={top:-6.75,inset:.36,power:1.6}
export const scarp=(d,bank)=>floor+(flare.top-floor)*(1-((d+flare.inset)/(bank+flare.inset))**(1/flare.power))
export function approach(route,r,t,size){
 const {x,z,dx,dz,heading,bank,start}=route
 const at=min(t,r.hit??t),elapsed=(at-r.start)/1000,boat=r.via==='boat'
 const active=r.hit==null||t<r.hit
 const phase=elapsed*(boat?4.6:6.1)+r.lane*1.23
 const a=heading+PI
 if(at<r.ashore){
   const age=active?0:(t-r.hit)/sinkTime
   const sink=smooth((age-.06)/.89)
   // Leave the bow in shallow water while the raider steps over it.
   const off=boat?1-clamp((r.ashore-at)/930):0
   const left=clamp((r.ashore-at-(boat?930:0))/(r.ashore-r.start-(boat?930:0)))
   const bow=boat?.88:0
   const hull=bank+bow+(start-bank-bow)*left
   const d=hull-bow*off
   const px=x+d*dx,pz=z+d*dz
   const bob=.038*sin(phase)
   const emerge=boat?off:clamp(1-(d-bank)/.86)
   const waterline=sea+(boat?-.077:-.846*size)+bob
   const y=waterline+(sea-waterline)*emerge+sin(PI*off)*.203-sink*1.97
   return {x:px,z:pz,y,a,stage:r.via,phase,active,age,sink,off,emerge,
     hullX:x+hull*dx,hullZ:z+hull*dz,aimY:y+size*(boat?.97:1.26),ground:-1}
 }
 // Scramble up the sloping rock before the rope pays out.
 const walk=clamp((at-r.ashore)/(r.climb-r.ashore-610))
 const d=bank*(1-walk),px=x+d*dx,pz=z+d*dz
 const y=sea+(scarp(d,bank)-sea)*smooth(min(1,walk*8))
 return {x:px,z:pz,y,a,stage:'bank',phase,step:active?sin(PI*walk*6)*.9:0,active,ground:-1,
   rope:smooth((at-r.climb+610)/610),aimY:y+.86*size}
}

// Local +Z points at the beach. The hull stops in the shallows before
// the rider climbs out. Oars pivot at the hands on each power stroke.
export function beachedSkiff(pose,route,now){
 const {x,z,dx,dz,heading,bank}=route
 pose('raidSkiff',x+dx*(bank+.88),z+dz*(bank+.88),heading+PI,1,sea+.012*sin(now*.003))
}
export function crossingPose(pose,p,[body,arm,s]){
 const {x,z,y,a,phase,active,age,sink,off}=p
 const boat=p.stage==='boat',dx=sin(a),dz=cos(a)
 const stroke=(1-off)*(1-smooth(age*3.3))
 const roll=.076*sin(phase)*stroke+sink*.94
 if(boat)pose('raidSkiff',p.hullX,p.hullZ,a,1,sea+.034*sin(phase)-1.21*sink,roll*.69)
 if(sink<.98){
   pose(body,x,z,a,s,y,roll)
   for(const side of [-1,1]){
     const swing=boat?-.43+.38*sin(phase):phase+(side===1?0:PI)
     const angle=boat?swing*stroke-.98*(1-stroke):swing
     const reach=boat?.45:.61
     const sx=x+dz*.331*s*side,sz=z-dx*.331*s*side
     const sy=y+s*(boat?.801:.906)+roll*side*.21
     pose(arm,sx,sz,a-PI/2,s,sy,angle,s,s*reach/.45)
     if(boat){
       const ahead=s*reach*cos(angle)
       const handY=sy+s*(reach*sin(angle)+.041*cos(angle))
       const yaw=a+(side===1?0:PI)+side*.58*sin(phase)
       pose('raidOar',sx+dx*ahead,sz+dz*ahead,yaw,1,handY,-.54-.26*cos(phase)-sink)
     }else if(p.emerge<.52){
       // The feet break the surface alternately behind the swimmer.
       pose('boot',x-dx*.74+dz*side*.14,z-dz*.74-dx*side*.14,a-PI/2,s*.78,
         sea-.128+.139*sin(phase*2)*side-sink*2,1.31)
     }
   }
 }
 // Trailing foam, then an expanding splash centred on the actual hit.
 if(active){
   for(const side of [-1,1]){
     const k=.5+.5*sin(phase+(boat?0:side*PI/2))
     const spread=side*(boat?1.046:.444)
     pose('ripple',x+dz*spread,z-dx*spread,a,.125+.174*k,sea+.037,0,1,.33)
     for(let i=0;i<4;i++){
       const f=(phase*.12+.25*i)%1,r=side*((boat?.427:.287)+f*.41)
       pose('oeffae0',x+dz*r-dx*f*1.25,z-dx*r-dz*f*1.25,a,.074*(1-f),sea+.036+.094*k*(1-f))
     }
   }
 }else{
   for(let i=0;i<2;i++){
     const f=age*1.32-.21*i
     if(f>0&&f<1)pose('ripple',x,z,a,.24+f*1.05,sea+.051,0,1-f)
   }
   for(let i=0;i<11;i++){
     const k=age*3.61-.11*(i%3),r=.19+.76*k
     if(k>0&&k<1)pose('oeffae0',x+r*sin(i*2.4),z+r*cos(i*2.4),a,.114*(1-k),sea+.043+(.52+.23*sin(i))*sin(PI*k))
   }
 }
}
