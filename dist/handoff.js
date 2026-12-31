// A single box moves from the pickup, through two sets of hands and into
// the yard. All coordinates come from the same clock as the walking crew.
import {loadingBays} from './camp-docks.js'
import {smooth} from './rig.js'
const {sin,cos,atan2,PI,min,max}=Math
const mix=(a,b,u)=>a+(b-a)*u
const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u
export const delivery=j=>j?.guest&&!j.stopShort&&(!j.operation||j.kind===0||j.kind===3&&!j.via)
const gate=d=>d.z+(d.i<5?2.71:4)
export function receivingGate(j,i,t){
 if(!j||j.target!==i||t>=j.back||t<j.arrival||!delivery(j))return 0
 return smooth((t-j.arrival-3300)/1900)*smooth((j.back-t-1200)/2100)
}
function handoff(j,d,t){
 const [bx,bz,,side]=loadingBays[d.i],entry=gate(d)
 const a=(t-j.arrival)*.001
 const home=bx+side*1.13,heading=atan2(d.x-home,entry+.68-bz+1.01)
 const travel=smooth((a-2.35)/4.32)
 const face=turn(turn(0,heading,smooth((a-1.7)/1.1)),PI,smooth((a-5.93)/1.16))
 const leave=smooth((a-8.46)/1.12),carry=smooth((a-9.16)/2.73)
 const set=smooth((a-11.76)/1.12)
 const give=smooth((a-6.91)/1.23)
 const holder={x:mix(home,d.x,travel),z:mix(bz-1.08,entry+.67,travel),yaw:face}
 const receiver={x:d.x+.46*carry,z:entry-.27-carry*.96,yaw:PI*leave}
 const reach=.43+.09*give
 const lift=smooth((a-1.34)/.98)
 const box={x:mix(holder.x+reach*sin(face),receiver.x+.38*sin(receiver.yaw),give),
   z:mix(holder.z+reach*cos(face),receiver.z+.38*cos(receiver.yaw),give),
   y:d.y+mix(.72,.36,lift)+.03*sin(a*9)*sin(travel*PI)-.31*set,
   yaw:turn(face,receiver.yaw+PI,give)}
 return {holder,receiver,box,a,set,travel,carry,give}
}
export function parcelAt(j,d,t){
 if(!delivery(j)||j.aborted||t<j.arrival+1250||t>=j.back)return
 return handoff(j,d,t).box
}
export function receiverPose(g,d,p,k,t){
 const j=g.rescue?.job
 if(k!==2||!delivery(j)||j.aborted||j.target!==d.i||t<j.arrival||t>=j.back||
   p.absent||p.away||p.wounded||p.helper||p.raiding||p.boat||p.member?.scale<.61)return
 const {a,receiver:r,box,set,carry}=handoff(j,d,t)
 const blend=smooth((a-2.7)/3.65)*smooth((j.back-t)/4350)
 if(!blend)return
 const going=t>j.back-4350
 const yaw=atan2(r.x-p.x,r.z-p.z)+(going?PI:0)
 p.x=mix(p.x,r.x,blend);p.z=mix(p.z,r.z,blend)
 p.yaw=turn(yaw,r.yaw,smooth((blend-.68)/.32))
 p.phase='move';p.type='shift';p.prop=null;p.duty=undefined;p.ready=false;p.exchange=false
 p.step=.78*sin(a*9.5)*max(sin(PI*blend),sin(PI*carry))
 p.duck=.19*sin(PI*set*.85)*smooth((13.6-a)/.85)
 p.receiving=true
 const grip=smooth((a-7.08)/.8)*smooth((13.2-a)/.65)
 if(grip)p.parcel={...box,grip}
}
export function deliveryPose(j,d,k,t){
 const {holder,box,a,travel,give}=handoff(j,d,min(t,j.recalledAt??t))
 const [bx,bz,,side]=loadingBays[d.i],entry=gate(d)
 const carrier=k===2,leader=k===0
 const hx=carrier?bx+side*1.13:bx+side*(k===0?-1.16:k===1?-.38:.37)
 const hz=bz-1.08
 const stride=smooth((a-.23*k)/4.7)
 const roam=sin(a*1.32+k)
 const tx=d.x+side*(leader?-1.54:k===1?1.53:2.88)+(leader?0:.46*roam)
 const tz=entry+(leader?.56:k===1?.82:1.33)
 const x=carrier?holder.x:mix(hx,tx,stride),z=carrier?holder.z:mix(hz,tz,stride)
 const head=atan2(tx-hx,tz-hz),look=leader?side*1.72+.27*roam:side*.91+.58*roam
 const yaw=carrier?holder.yaw:turn(head,look,smooth((stride-.73)/.27))
 const left=(j.back-t)*.001
 const retreat=j.aborted?smooth((t-j.recalledAt)/max(1,j.back-j.recalledAt)):smooth(1-left/(carrier?4.8:4.4-k*.2))
 const motion=max(sin(PI*retreat),sin(PI*(carrier?travel:stride)))
 const grip=carrier?smooth((a-.4)/.92)*(1-smooth((a-7.84)/.67)):0
 const signal=leader?smooth((a-4.1)/.7)*smooth((7.46-a)/.72)*(1-retreat):0
 const back=atan2(hx-x,hz-z)
 return {x:mix(x,hx,retreat),z:mix(z,hz,retreat),y:d.y+.045,
   s:t*.001+k,yaw:turn(yaw,back,smooth(retreat*4)),phase:'move',
   step:sin(t*.0098+k)*max(motion,leader||carrier?0:.29*Math.abs(cos(a*1.32+k))*(1-retreat)),
   ready:!carrier&&!leader,signal,parcel:grip&&!j.aborted?{...box,grip}:null,
   duck:carrier?.075*sin(give*PI):0,prop:leader&&!signal&&stride===1&&!retreat?'trailRadio':null}
}
export function handoffStatus(j,t){
 const a=t-j.arrival
 if(a<2200)return 'Đang lấy hàng từ thùng xe'
 if(a<6600)return 'Đang mang lương thực đến cổng'
 if(a<8600)return 'Đang trao lương thực cho người trong trại'
 if(a<13200)return 'Người trong trại đang cất lương thực'
 return t>=j.back-4900?'Cả đội đang lên xe':'Đang kiểm tra lối vào'
}
