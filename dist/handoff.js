// A single box moves from the pickup, through two sets of hands and into
// the yard. All coordinates come from the same clock as the walking crew.
import {atSite} from './intervention.js'
import {loadingBays} from './camp-docks.js'
import {smooth} from './rig.js'
const {sin,cos,atan2,PI,min,max}=Math
const mix=(a,b,u)=>a+(b-a)*u
const turn=(a,b,u)=>a+atan2(sin(b-a),cos(b-a))*u
export const delivery=j=>j?.guest&&!j.stopShort&&(!j.operation||j.kind===0||j.kind===3&&(!j.via||j.returning))
// Check the roster once on arrival. An absent worker cannot take a
// parcel, and may not be duplicated while trading in someone else's yard.
export function planHandoff(g,j,t){
 if(!j?.guest||j.aborted||j.dropAtGate!=null||t<(j.via?.drop??j.arrival)||t>=j.back)return false
 if(j.operation&&j.kind!==0&&j.kind!==3)return false
 const i=j.target,w=g.frontier,p=w.towns?.[i]?.list?.[2]
 j.dropAtGate=w.groups[i].people<3||!!p&&[6,9,10,15].includes(p.action)||g.guard.errand?.i===i
 return true
}
const gate=d=>d.z+(d.i<5?2.71:4)
export function receivingGate(j,i,t){
 j=atSite(j,t)
 if(!j||j.target!==i||t>=j.back||t<j.arrival||!(delivery(j)||j.returning))return 0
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
 const give=j.dropAtGate?0:smooth((a-6.91)/1.23)
 const holder={x:mix(home,d.x,travel),z:mix(bz-1.08,entry+.67,travel),yaw:face}
 const receiver={x:d.x+.46*carry,z:entry-.27-carry*.96,yaw:PI*leave}
 const reach=.43+.09*give
 const lift=smooth((a-1.25)/1.04),ground=j.kind===3&&!j.via
 const box={x:mix(holder.x+reach*sin(face),receiver.x+.38*sin(receiver.yaw),give),
   z:mix(holder.z+reach*cos(face),receiver.z+.38*cos(receiver.yaw),give)+(ground?0:.65*(1-lift)),
   y:d.y+mix(ground?.04:.812,.36,lift)+.03*sin(a*9)*sin(travel*PI)-.31*(j.dropAtGate?smooth((a-6.92)/.91):set),
   yaw:turn(face,receiver.yaw+PI,give)}
 return {holder,receiver,box,a,set,travel,carry,give}
}
export function parcelAt(j,d,t){
 if(!delivery(j)||j.aborted||t<j.arrival+(j.kind===3&&!j.via?0:1250)||t>=j.back)return
 return handoff(j,d,t).box
}
export function receiverPose(g,d,p,k,t){
 const j=atSite(g.rescue?.job,t)
 if(k!==2||!delivery(j)||j.dropAtGate||j.aborted||j.target!==d.i||t<j.arrival||t>=j.back||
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
   ready:!carrier&&!leader&&(k!==1||!!j.operation),signal,parcel:grip&&!j.aborted?{...box,grip}:null,
   duck:carrier&&j.dropAtGate&&a>6?.25*smooth((a-6.96)/.84)*smooth((9.09-a)/.97):carrier&&j.kind===3&&!j.via?.26*smooth(a/1.2)*smooth((2.3-a)/1.02):carrier?.075*sin(give*PI):0,prop:leader&&!signal?'trailRadio':k===1&&!j.operation?'medkit':null}
}
export function handoffStatus(j,t){
 const a=t-j.arrival
 if(a<2200)return j.kind===3&&!j.via?'Đang nhặt lại thùng lương thực':'Đang lấy hàng từ thùng xe'
 if(a<6600)return 'Đang mang lương thực đến cổng'
 if(j.dropAtGate)return a<8200?'Đang đặt thùng ở cổng':'Đã để lương thực ở cổng'
 if(a<8600)return 'Đang trao lương thực cho người trong trại'
 if(a<13200)return 'Người trong trại đang cất lương thực'
 return t>=j.back-4900?'Cả đội đang lên xe':'Đang kiểm tra lối vào'
}

// The hostage keeps their original clothes and slot. The guide goes in
// first, offers a hand and walks alongside until the passenger boards.
export function rescuedPose(j,d,t){
 const [bx,bz,,side]=loadingBays[d.i],entry=gate(d)
 const a=(t-(j.returning?j.arrival:j.collectAt))*.001
 const path=(x0,z0,x1,z1,u,yaw)=>({
   x:mix(x0,x1,u),z:mix(z0,z1,u),yaw:turn(atan2(x1-x0,z1-z0),yaw,smooth((u-.78)/.22)),
   step:sin(a*9)*.66*sin(PI*u),y:d.y+.05,s:t*.001,phase:'move',type:'shift',ready:false,prop:null})
 if(j.returning){
   if(a<.67||a>=7.8)return
   if(a<5.9)return path(bx-side*.62,bz-1.1,d.x+.21,entry+.38,smooth((a-.67)/5.23),PI)
   return path(d.x+.21,entry+.38,d.x+.21,entry-.83,smooth((a-5.9)/1.9),PI)
 }
 if(j.aborted||j.via.cancelled||a>7.9)return
 if(a<3.65){
   const p=path(d.x+.21,entry-1.58,d.x+.21,entry+.67,smooth((a-.08)/3.57),side*PI/2)
   p.duck=.24*(1-smooth((a+1.21)/1.25))
   p.signal=.56*smooth((a+1.9)/1.2)*(1-smooth(a/.91))
   return p
 }
 return path(d.x+.21,entry+.67,bx-side*.62,bz-1.09,smooth((a-3.65)/4.25),0)
}
export function accompany(j,d,k,t){
 const p=deliveryPose(j,d,k,t)
 if(k!==1)return {...p,parcel:null}
 const [bx,bz,,side]=loadingBays[d.i],a=(t-j.arrival)*.001
 const f=smooth((a-.4)/5.38)*smooth((j.back-t)/5e3)
 const x=bx+side*.46,z=bz-1.12
 const heading=atan2(d.x-x,gate(d)-z)
 return {...p,x:mix(x,d.x-.54,f),z:mix(z,gate(d)+.36,f),
   yaw:turn(heading+(a>10?PI:0),PI,smooth((f-.77)/.23)),
   prop:null,signal:.65*f,step:sin(a*9.1)*.77*sin(PI*f),ready:false}
}
// Once the escort reaches the inside of the gate, return the slot to
// the ordinary resident controller without snapping across the yard.
export function rejoin(g,d,k,p,t){
 const j=g.rescue?.job
 if(!j?.via||j.kind!==2||j.target!==d.i||j.via.slot!==k||!j.delivered||t<j.handoffAt||t>=j.handoffAt+4400)return
 const f=smooth((t-j.handoffAt)/4400),x=d.x+.21,z=gate(d)-.83
 p.yaw=turn(atan2(p.x-x,p.z-z),p.yaw,smooth((f-.7)/.3))
 p.x=mix(x,p.x,f);p.z=mix(z,p.z,f);p.prop=null;p.duty=undefined;p.phase='move'
 p.step=.66*sin(t*.009)*sin(PI*f)
}
