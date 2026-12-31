import {loadingBays} from './camp-docks.js'
import {watchThreat,approach} from './field-duty.js'
import {smooth} from './rig.js'
const {sin,cos,atan2,PI,min,max}=Math
export const gateDepth=i=>i<5?2.71:4
const walk=(a,b,k)=>a+(b-a)*k
// The team crosses on the camp side of the truck. The front pair cover
// opposite approaches. The other two watch the gate and collect the fee.
export function guardPose(g,j,d,k,t){
 const [bx,bz,,side]=loadingBays[d.i]
 const age=(t-j.arrival)*.001,left=(j.back-t)*.001
 const x0=bx+side*(k-1.5)*.7,z0=bz-.99
 const threat=watchThreat(g,j,t),post=gateDepth(d.i)
 const patrol=k<2,dir=k%2?1:-1
 const phase=age*.55+k*1.7
 const receipt=k===2?smooth((t-j.collectAt+3700)/2650):0
 const shift=patrol&&!threat?.92*sin(phase):0
 const tx=d.x+dir*(patrol?2.43+shift:1.06)*(1-receipt)
 const tz=d.z+post+(patrol?1.1+.27*cos(phase):.77)
 const f=smooth((min(age,left)-.24*k)/5.5)
 const x=walk(x0,tx,f),z=walk(z0,tz,f)
 const moving=f<1,scan=patrol?dir*1.34*cos(phase):.52*sin(phase)
 const toward=atan2(tx-x0,tz-z0)+(left<age?PI:0)
 const at=threat?atan2(d.x+threat.x-x,d.z+threat.z-z):walk(scan,PI,receipt)
 const strike=threat?(t-max(j.arrival+approach,threat.start)):-1
 const burst=Math.floor(strike/1900),ms=strike-1900*burst
 const shooting=!!(threat&&!moving&&burst>=0&&burst<j.spent.ammo&&burst%4===k&&ms<240)
 const prop=k===2&&j.paid?'medkit':(!moving&&!threat&&!receipt?k===2?'trailRadio':k===3?'binoculars':null:null)
 const pace=moving?(f>0?.84:0):patrol&&!threat?.65*Math.abs(cos(phase)):0
 return {x,z,y:d.y+.035,s:age+k,yaw:moving?toward:at,phase:prop&&!moving?'work':'move',
   step:pace*sin(age*9.2+k),prop,aim:threat?1:0,shooting,kick:shooting?1-ms/240:0,duck:threat?.17:0}
}
// Use the resident who is actually there. Never clone a courier who has
// gone to the river or borrow someone from a different settlement.
export function payAtGate(g,d,p,k,t){
 const j=g.rescue?.job
 if(!j?.guardShift||j.aborted||j.target!==d.i||j.cycle!==g.frontier.groups[d.i].cycle||
    k!==2||p.absent||p.away||p.helper||p.wounded||p.raiding||p.member?.scale<.6)return
 const ms=t-j.collectAt
 if(ms< -4300||ms>=3000)return
 const f=smooth((ms+4300)/3150)*smooth((3000-ms)/2600)
 p.x=walk(p.x,d.x,f);p.z=walk(p.z,d.z+gateDepth(d.i)-.33,f)
 p.yaw=ms>500?PI:0;p.phase='move';p.type='shift';delete p.duty
 p.prop=ms<0&&g.frontier.groups[d.i].meds?'medkit':null
 p.step=.76*sin(t*.009)*sin(PI*f)
}
