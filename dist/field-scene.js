import {atSite} from './intervention.js'
import {shoulder} from './station-roads.js'
import {fireAt} from './sortie.js'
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

// The approach, cover, entry, pickup and exit are sampled at absolute time.
// An early recall freezes the current goal and walks back from that point.
export function raidGate(j,i,t){
 j=atSite(j,t)
 if(!j?.fight?.won||j.target!==i||t>=j.back)return 0
 return smooth((t-j.collectAt+7760)/1650)*smooth((j.back-t-4700)/2600)
}
const swivel=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*k
const wallX=[-.84,.84,-1.74,1.74]
const alleys=[-2.45,.34,2.18,-1.28]
function guardLine(f,k){
 const n=f.slots?.indexOf(k)
 return wallX[n]??0
}
function fieldPoint(j,d,k,t){
 const [bx,bz,,side]=loadingBays[d.i]
 const home=[bx+side*(k-1.5)*.71,bz-1.03]
 const f=j.fight,gate=gateDepth(d.i),a=(t-j.arrival)*.001
 const march=smooth((a-.24*k)/5.1)
 const advance=smooth((a-7-k*2)/2.3)-smooth((a-15-k*1.4)/2.4)
 const lane=d.i<5?1.68-advance*.82+(k===3?.63:0):.91-advance*.38+(k===3?.24:0)
 let x=d.x+alleys[k]+(k%2?.62:-.62)*advance,z=d.z+gate+lane
 // The front pair pass through the gate in single file. The second
 // soldier collects the box and carries it to the open bed.
 const enter=f.won&&k<2?smooth((t-j.collectAt+6200-k*580)/3950):0
 const exit=smooth((t-j.collectAt-810)/2750)
 const inside=enter*(1-exit)
 const line=enter*(1-smooth((t-j.collectAt-3470)/2300))
 x=walk(x,d.x+(k?.34:-.39),line)
 z=walk(z,d.z+gate-(k?.86:.45),inside)
 x=walk(home[0],x,march);z=walk(home[1],z,march)
 if(k===1&&f.won&&t>=j.collectAt){
   const cargo=smooth((t-j.collectAt-3200)/3860)
   if(j.kind===2&&j.via){
     // Leave space for the passenger right beside the guide.
     const out=smooth((t-j.collectAt)/3650),board=smooth((t-j.collectAt-3650)/4250)
     x=walk(d.x+.34+.63*out,bx+side*.39,board)
     z=walk(d.z+gate-.86+1.59*out,bz-1.09,board)
   }else{
     x=walk(x,bx+side*1.137,cargo);z=walk(z,bz-1.01,cargo)
   }
 }
 return {x,z,home,march,advance,inside}
}
export function raidPose(j,d,k,t){
 const f=j.fight,at=min(t,j.recalledAt??Infinity),p=fieldPoint(j,d,k,at)
 const {home,march,advance}=p
 const remaining=j.back-t
 const retreat=smooth(1-remaining/max(1,min(4900-k*240,j.back-(j.recalledAt??j.arrival))))
 const x=walk(p.x,home[0],retreat),z=walk(p.z,home[1],retreat)
 const shot=fireAt(j,k,t)
 const wounded=f.hurt&&k===2
 const returning=retreat>0||j.aborted
 const carry=f.won&&k===1&&f.loaded&&(Object.keys(j.reward).length||j.kind===3&&j.via?.taken)&&t<j.collectAt+8100&&!j.aborted
 const age=(t-j.arrival)*.001,behind=t-j.collectAt
 const onFoot=march<1||returning
 const target=f.slots?.[k%f.slots.length]
 const before=fieldPoint(j,d,k,at-120)
 const after=fieldPoint(j,d,k,at+120)
 const stride=Math.hypot(after.x-before.x,after.z-before.z)
 const heading=returning?atan2(home[0]-p.x,home[1]-p.z):atan2(after.x-before.x,after.z-before.z)
 const aim=atan2(d.x+guardLine(f,shot?.target??target)-x,d.z+gateDepth(d.i)-.61-z)
 let yaw=!shot&&(returning||stride>.013)?heading:aim
 const grab=k===1&&f.won&&f.hasCrate&&behind<0&&!j.aborted?smooth((behind+1460)/1270):0
 const lift=carry?smooth(behind/930):0
 const load=carry?smooth((behind-6900)/1150):0
 let parcel
 if(carry||grab){
   const [bx,bz,,side]=loadingBays[d.i]
   const spin=smooth((behind-430)/740),turn=smooth((behind-6440)/660)
   const forward=stride>.001?heading:0
   yaw=grab?swivel(yaw,PI,grab):swivel(swivel(PI,forward,spin),0,turn)
   const tx=walk(d.x+.34,x+.43*sin(yaw),lift),tz=walk(d.z+gateDepth(d.i)-1.33,z+.43*cos(yaw),lift)
   parcel={x:walk(tx,bx+side*1.137,load),z:walk(tz,bz,load),yaw,
     y:d.y+.03+.35*lift+.432*load,grip:grab||1}
 }
 const fight=!returning&&march===1&&f.won==null&&f.slots?.length>0
 return {x,z,y:d.y+.048,yaw,s:age+k,phase:'move',wounded:wounded&&!shot,
   step:min(1,returning?.88:stride*5.4)*sin(age*10+k),duck:fight?.18-.103*advance:carry?.26*(1-lift):.26*grab,
   aim:fight?1:0,grab,parcel,
   lift:carry?lift:null,ready:!onFoot&&!carry,signal:j.kind===2&&k===1&&behind>0&&behind<2400?sin(PI*behind/2400):0,...shot}
}
// The garage has a workbench and six barrels to the west and a freight
// container to the east. Keep a clear lane through the middle of the yard.
const garageCover=[
 [-1.28,-.62],[-2.57,-.38],[1.31,-.62],
 [-1.55,1.89],[1.55,1.89],[-2.64,1.71],[2.64,1.71],
 [-5.58,1.84],[-4.51,1.82],[-3.56,1.81],[-2.57,.68],
 [-1.38,1.05],[2.44,-.53],[3.67,1.66],[4.75,1.81],
 [4.47,.58],[5.56,.78],[3.31,.57]
]
function coverSlot(i,k,slots,slot){
 if(i===2&&garageCover[k])return garageCover[k]
 if(i<5)return
 // Split large groups between the two side walls. Keep the front row
 // nearest the gate free for the four fighters when they drop back.
 const n=slot>=0?slot:k+4-(slots||[]).reduce((n,v)=>n+(v<k),0)
 const side=n%2?1:-1
 if(n<4)return [side*(n<2?1.33:2.39),3.02]
 const rank=Math.floor((n-4)/2)
 if(rank===9)return [side*3.46,3.02]
 if(rank>9)return [side*(1.35+.98*((rank-10)%3)),-.83-.9*Math.floor((rank-10)/3)]
 return [side*(1.32+1.06*(rank%3)),.14+.96*Math.floor(rank/3)]
}
export function reactToSortie(g,d,p,k,t){
 const j=atSite(g.rescue?.job,t),f=j?.fight
 if(!f||j.target!==d.i||j.cycle!==g.frontier.groups[d.i].cycle||t<j.arrival||t>=j.back||
    p.away||p.absent||p.raiding||p.helper||p.wounded||f.cancelled||[6,9,10,15].includes(p.duty))return
 const a=(t-j.arrival)*.001,slot=f.slots?.indexOf(k)??-1
 const armed=slot>=0&&p.member?.gun
 const push=smooth((a-.36*(k%4))/4.17)*smooth((j.back-t)/3200)
 const flee=f.won?smooth((t-j.collectAt+7600-270*slot)/2840):0
 const targetZ=d.z+gateDepth(d.i)-.61
 const spot=coverSlot(d.i,k,f.slots,slot)
 const hx=spot?d.x+spot[0]:p.x+(p.x>d.x?.24:-.24)
 const hz=spot?d.z+spot[1]:min(p.z,d.z+.48)-.48
 const tx=armed?walk(d.x+wallX[slot],hx,flee):hx
 const tz=armed?walk(targetZ,hz,flee):hz
 const dx=tx-p.x,dz=tz-p.z
 p.x=walk(p.x,tx,push);p.z=walk(p.z,tz,push)
 const shot=fireAt(j,k,t,true)
 const target=raidPose(j,d,shot?.target??k%j.size,t)
 const backing=t>j.back-3200,heading=atan2(dx,dz)+(backing?PI:0)
 const watch=atan2(target.x-p.x,target.z-p.z)
 const dash=armed?sin(PI*flee):0
 const turn=armed?atan2(hx-d.x-wallX[slot],hz-targetZ):watch
 p.yaw=swivel(heading,swivel(watch,turn,dash),smooth((push-.6)/.4))
 p.aim=armed&&!f.won&&!j.aborted?push:0
 p.shelter=push*(armed?flee:1)
 p.duck=push*(armed?.15+.119*sin(a*3+k)**2:.24)-.102*dash
 p.step=.81*sin(a*9+k)*(sin(PI*push)+dash*.75)
 p.phase='move';p.prop=null;p.type='shift';p.duty=undefined;p.exchange=false
 p.ready=!!p.aim;p.underFire=true
 if(shot)Object.assign(p,shot)
}
export function raidProps(j,d,t,pose){
 const f=j.fight
 if(!f||f.cancelled||j.aborted)return
 if(f.won&&f.hasCrate&&!f.loaded)pose('box',d.x+.34,d.z+gateDepth(d.i)-1.33,PI,.61,d.y+.03)
 if(f.loaded&&t<j.collectAt+8100){
   const box=raidPose(j,d,1,t).parcel
   if(box)pose('box',box.x,box.z,box.yaw,.61,box.y)
 }
 for(const q of f.shots){
   const age=t-q.at
   if(age<0||age>258)continue
   const index=q.enemy?q.target:q.k
   const team=index>=j.size&&j.support?supportPose(null,j,d,index-j.size,q.at):raidPose(j,d,index,q.at)
   const wall={x:d.x+guardLine(f,q.enemy?q.k:q.target),z:d.z+gateDepth(d.i)-.61}
   const [a,b]=q.enemy?[wall,team]:[team,wall]
   const u=min(1,age/125)
   if(u<1)pose('loft_brass',walk(a.x,b.x,.28+.72*u),walk(a.z,b.z,.28+.72*u),atan2(b.x-a.x,b.z-a.z),.34,d.y+.63,0,.031,.031)
   else for(let n=-1;n<=1;n++)pose('oeffae0',b.x+n*.17,b.z+.13*n,0,.052*(258-age)/133,d.y+.48+.002*(age-125)+n*.087)
 }
}

// The second team secures the flank, leaving the gate clear for the lead
// pair. The radio operator and rear guard cover the handoff at the bay.
export function supportPose(g,j,d,k,t){
 const team=j.support,side=loadingBays[d.i][3],age=(t-j.arrival)*.001
 const end=(j.back-t)*.001
 const time=Math.min(age,end)
 const pct=smooth((time-k*.16)/5.35)
 const p=shoulder(team,k,min(1,pct/.62))
 const w=smooth((pct-.62)/.38)
 const threat=j.guardShift&&watchThreat(g,j,t)
 const wave=threat?Math.floor((t-threat.start)/1900):-1
 const fired=threat?t-threat.start-wave*1900:0
 const shot=j.fight?fireAt(j,j.size+k,t):null
 const patrol=j.guardShift&&k===0&&!threat
 const cover=j.fight&&j.fight.won==null&&j.fight.slots?.length
 const armed=!!(cover||threat||j.kind===4)
 const x=walk(p.x,d.x+side*(3.35+.82*k+(patrol?.38*cos(age):0)),w)
 const z=walk(p.z,d.z+gateDepth(d.i)+.42+(k%2)*.66,w)
 const focus=shot?.target??j.fight?.slots?.[k]
 const tx=d.x+(threat?threat.x:j.fight?guardLine(j.fight,focus):0)
 const tz=d.z+(threat?threat.z:gateDepth(d.i)-.61)
 const move=pct>0&&pct<1
 const turn=armed||shot?atan2(tx-x,tz-z):side*(k>1?1.2:-.6)+.43*sin(age*.83+k)
 const shooting=!!threat&&wave>=0&&wave<team.spent.ammo&&wave%4===k&&fired<240
 return {x,z,y:walk(p.y,d.y+.06,w),s:age+k,phase:'move',ready:!move,
   yaw:!move?turn:atan2(-side,-.26)+(end<age?PI:0),
   step:sin(age*10+k)*(move?.9:patrol?.42:0),duck:armed&&!move?.18:0,
   aim:armed&&!move?1:0,shooting,kick:shooting?1-fired/240:0,
   prop:!move&&!armed&&k===3?'trailRadio':null,...shot}
}
