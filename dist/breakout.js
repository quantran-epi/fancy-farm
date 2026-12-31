import {smooth} from './rig.js'
import {groundY} from './valley.js'
import {loadingBays} from './camp-docks.js'
import {roadPose} from './station-roads.js'

const {sin,cos,min,max,PI,atan2}=Math
const mix=(a,b,f)=>a+(b-a)*f
const turn=(a,b,f)=>a+atan2(sin(b-a),cos(b-a))*f

// One squad advances in bounds. Each fighter has a lane and a duty.
// Four short, staggered shots correspond to the four rounds spent at launch.
export function frontPose(d,b,k,now){
 const s=now*.001+k,side=k%2?1:-1,edge=d.i>=5?4.82:d.i===3?4.53:d.i===2?4.14:3.59
 if(!b){
   const u=.61*s
   const x=d.x+side*(1.21+.67*sin(u)),z=d.z+edge+.38*cos(u)
   return {x,z,y:groundY(x,z),yaw:Math.atan2(side*.67*cos(u),-.38*sin(u)),s,ready:true,phase:'move',step:.55*sin(8*s)}
 }
 const age=(now-(b.clash??b.at+55000))*.001,approach=age+33-k*1.08
 if(approach<0||now>=b.end)return
 const progress=smooth(approach/(33-k*1.08))
 const rank=Math.floor(k/2),point=k===0,watch=k===b.size-1
 const blockade=b.kind===3,ambush=b.kind===4||b.ambush
 const surge=smooth((age-1-k%3*2)/3)-smooth((age-10-k%3*2)/3)
 const crossing=smooth((age-15-rank)/3)-smooth((age-26-rank)/3)
 const fall=smooth((age-31-rank)/5)
 // Food and water teams approach the stores on opposite sides. A capture
 // closes a narrow cordon, a blockade stays wide, a takeover holds ground.
 const lane=(.63+rank*.94)*[1,1.07,.86,1.33,1.15,1.26][b.kind]
 const focus=[-.65,.82,0,0,.37,0][b.kind]
 const out=1-progress
 const wide=(ambush?2.72:.72)*out+.52*surge+(watch?.49:point?-.36:.19)*crossing
 const x=d.x+side*(lane+wide+.14*sin(s*1.6))+focus*crossing
 const z=d.z+edge+1.21+rank*.59+out*(ambush?2.91:6.88)
   -(blockade?.3:1.04)*surge-(point&&!blockade?1.1:.31)*crossing+fall*(blockade?.42:b.kind===5?.17:2.37)
 const cycle=age-1.4,round=Math.floor(cycle/6.73),pulse=cycle-6.73*round
 const shooting=round>=0&&round<4&&k===round%b.size&&pulse<.235
 const moving=out>0?Math.sin(PI*progress):Math.min(1,4*(surge*(1-surge)+crossing*(1-crossing)+fall*(1-fall)))
 const scanning=watch&&age>4&&!shooting
 const yaw=Math.atan2(d.x+focus-x,d.z+2-z)+(scanning?side*1.48*sin(age*.47):.08*sin(s))
 const observing=watch&&age>24&&age<30
 return {x,z,y:groundY(x,z),yaw,s,phase:observing?'work':'move',ready:!observing,prop:observing?'binoculars':null,
   step:(.16+.67*moving)*sin(s*7.3),aim:progress*(1-fall),duck:progress*(1-moving)*(.12+.07*sin(age+k)),
   shooting,kick:shooting?1-pulse/.235:0}
}

// Use the attackers already at the gate. A new owner, group or battle
// cannot inherit shots or a victory from a dispatch sent to someone else.
export function breachDuration(w,i,arrival){
 const b=w.battle
 // A patrol can arrive before the first raider comes into view.
 return 23000+(b?.target===i&&w.groups[i].owner==null?max(0,b.at+17300-arrival):0)
}
export function beginBreach(w,j){
 const s=w.groups[j.target],b=w.battle,combat=b?.target===j.target&&s.owner==null
 const by=combat?b.from:s.owner
 j.breach={by,contact:j.back-23000,cycle:w.groups[by]?.cycle,count:combat?b.size:2,
   battle:combat?b.at:null,until:combat?b.end:s.until,shots:[],used:0,supportUsed:0,cursor:0}
 j.collectAt=j.breach.contact+12000
}
function present(w,j){
 const s=w.groups[j.target],q=j.breach,b=w.battle,a=w.groups[q.by]
 if(!s?.people||s.cycle!==j.cycle||!a?.people||a.cycle!==q.cycle)return false
 if(q.battle!=null)return b?.at===q.battle&&b.from===q.by&&b.target===j.target&&b.end>j.back
 return s.owner===q.by&&s.until===q.until&&!(s.until<=j.back)
}
export function advanceBreach(g,j,t){
 const q=j.breach,w=g.frontier
 if(!q||j.aborted||j.helped||t<j.arrival||q.cancelled||q.clear)return false
 if(!present(w,j)){
   q.cancelled=true;j.outcome='Trước cổng đã yên. Đội đang về xe.'
   return true
 }
 let changed=false
 const a=w.groups[q.by]
 // Account for individual shots, including recalls in mid-burst.
 while(q.cursor<16){
   const n=Math.floor(q.cursor/4),slot=q.cursor%4
   const at=q.contact+5200+n*1910+[0,320,610,930][slot]
   if(t<at)break
   const target=n%q.count,shooter=n%j.size
   // An attack already spent four rounds when it left home. Only a
   // blockading patrol needs to draw new ammunition for this exchange.
   if(!slot){
     if(q.battle==null&&a.ammo>0){
       a.ammo--
       q.shots.push({at,k:target,target:shooter,enemy:true})
     }
   }else if(slot===3){
     if(j.support&&q.supportUsed<j.support.spent.ammo){
       q.shots.push({at,k:j.size+n%j.support.size,target});q.supportUsed++
     }
   }else if(q.used<j.spent.ammo){
     q.shots.push({at,k:shooter,target});q.used++
   }
   q.cursor++;changed=true
 }
 if(t>=j.collectAt){
   q.clear=true
   if(q.battle!=null){w.battle.support=70;w.battle.repelled=true}
   changed=true
 }
 return changed
}
export function breachAlert(j,i,t){
 if(!j?.breach||j.target!==i||j.breach.cancelled||j.aborted||t>=j.back)return 0
 return smooth((t-j.arrival-800)/2100)*smooth((j.collectAt+2600-t)/3700)
}
export function breachStatus(j,t){
 const a=t-j.breach.contact
 if(t>=j.arrival+4900&&a<4900&&!j.breach.cancelled)return 'Đội đang theo dõi lối vào'
 if(j.breach.cancelled)return j.outcome
 if(a<5100)return 'Đội đang tản ra hai bên cổng'
 if(a<12000)return 'Đang đẩy lùi toán cướp'
 if(a<15100)return 'Bọn cướp đang rút lui'
 return a<18000?'Đã thông đường vào trại':'Cả đội đang trở lại xe'
}
function firing(j,k,t,enemy=false){
 const q=j.breach.shots.find(s=>!!s.enemy===enemy&&s.k===k&&s.at<=t&&s.at+220>t)
 return q&&!j.aborted&&!j.breach.cancelled?{shooting:true,kick:1-(t-q.at)/220,target:q.target}:null
}
// On a bend the rear pickup's doors follow its parked heading, not the
// tangent several steps along the road. Use the same side on the way back.
const parkedSupport=new WeakMap()
function wingLane(team,d,k,x,z){
 let bay=parkedSupport.get(team)
 if(!bay){
   const truck=roadPose(team,team.arrival),u=cos(truck.a),v=sin(truck.a)
   const sign=(d.x+loadingBays[d.i][3]*7-truck.x)*v+(d.z+4-truck.z)*u<0?-1:1
   bay={truck,u,v,sign}
   parkedSupport.set(team,bay)
 }
 const {truck,u,v,sign}=bay
 const along=(1.5-k)*.74,across=1.17*sign
 const home={x:truck.x+u*along+v*across,z:truck.z-v*along+u*across}
 const shift=sign*max(0,1.15-sign*((x-truck.x)*v+(z-truck.z)*u))
 return {home,x:x+shift*v,z:z+shift*u}
}
function point(j,d,n,t){
 const wing=n>=j.size,k=wing?n-j.size:n
 const [bx,bz,,side]=loadingBays[d.i]
 const a=(t-j.arrival)*.001
 const step=smooth((a-.16*k)/4.27),advance=j.breach.cancelled?0:smooth((t-j.collectAt-80-360*k)/2990)

 const shift=sin(PI*smooth((t-j.breach.contact-5000-k*1430)/3280))
 // The two southern camps have deep yards. Stagger the team along
 // the narrow fence side of the pickup so the cab never hides a gunner.
 const deep=d.i>=5
 const flank=deep?3.22+.67*k:3.49+.51*k
 const x=d.x+side*(wing?5.97+.81*k:flank-.25*shift-(2.64+.21*k)*advance)
 const lineZ=deep?4.26+(k%2?0:.5)+.15*shift:3.04+1.84-.56*k+.23*shift
 const z=d.z+(wing?(deep?4.32:3.48)+.53*(k%2):lineZ+(k%2?.65:-.46)*advance)
 const lane=wing?wingLane(j.support,d,k,x,z):{home:{x:bx+side*(k-1.5)*.71,z:bz-1.12},x,z}
 const {home}=lane
 return {x:mix(home.x,lane.x,step),z:mix(home.z,lane.z,step),home}
}
function enemyPoint(j,d,b,k,t){
 const start=j.collectAt+k*255
 const p=frontPose(d,b,k,min(t,start))
 if(!p)return
 const walk=max(0,(t-start)*.001),side=loadingBays[d.i][3]
 // Break contact away from the parked vehicles. First clear the fence,
 // then run past the trees instead of vanishing next to the gate.
 const x=p.x-side*min(23,walk*2.39),z=p.z+min(10,walk*(1.06+k%2*.35))
 return {...p,x,z,y:groundY(x,z),walk,side}
}
export function breachPose(j,d,b,n,t){
 const at=min(t,j.recalledAt??Infinity),a=(at-j.breach.contact)*.001
 const p=point(j,d,n,at),prev=point(j,d,n,at-100),next=point(j,d,n,at+100)
 const retreat=smooth(1-(j.back-t)/max(1,min(4850,j.back-(j.recalledAt??j.arrival))))
 const x=mix(p.x,p.home.x,retreat),z=mix(p.z,p.home.z,retreat)
 const shot=firing(j,n,t)
 const enemy=enemyPoint(j,d,b,shot?.target??n%j.breach.count,at)
 const watch=atan2((enemy?.x??d.x)-x,(enemy?.z??d.z)-z)
 const aim=j.breach.cancelled?0:smooth((a-3.45)/1.15)*smooth((14.36-a)/2.21)*(1-retreat)
 const move=min(1,Math.hypot(next.x-prev.x,next.z-prev.z)*5)
 const face=turn(atan2(next.x-prev.x,next.z-prev.z),watch,max(aim,1-move))
 const yaw=turn(face,atan2(p.home.x-p.x,p.home.z-p.z),smooth(retreat*6))
 const signal=n===0&&!j.aborted&&j.breach.clear&&a>14.91&&a<17.82?sin(PI*(a-14.91)/2.91):0
 return {x,z,y:groundY(x,z)+.04,yaw,s:t*.001+n,phase:'move',ready:!signal,
   step:.85*sin(t*.010+n)*max(move*(1-retreat),sin(PI*retreat)),
   duck:aim*(.18-.122*move),aim,signal,...shot}
}
export function scatter(j,d,b,k,t){
 const q=j?.breach
 if(!q||j.target!==d.i||t<j.arrival||t>=j.back||j.aborted||q.cancelled||q.battle!==(b?.at??null))
   return b?.repelled?undefined:frontPose(d,b,k,t)
 const p=enemyPoint(j,d,b,k,t)
 if(!p||p.walk>9)return
 const shot=firing(j,k,t,true),target=point(j,d,shot?.target??k%j.size,t)
 const aim=smooth((t-j.arrival-1900)/2400)
 const face=turn(p.yaw,atan2(target.x-p.x,target.z-p.z),aim)
 const flee=smooth(p.walk/.46)
 return {...p,yaw:turn(face,-p.side*1.06,flee),prop:null,phase:'move',ready:true,
   aim:aim*(1-flee),duck:.122*aim*(1-flee),step:mix(p.step,.96*sin(t*.012+k),flee),
   shooting:!!(shot||b&&p.shooting&&!p.walk),kick:shot?.kick??p.kick}
}
export function breachTraces(j,d,b,t,pose){
 if(j.breach.cancelled||j.aborted)return
 for(const q of j.breach.shots){
   const ms=t-q.at
   if(ms<0||ms>215)continue
   const soldier=point(j,d,q.enemy?q.target:q.k,q.at)
   const raider=enemyPoint(j,d,b,q.enemy?q.k:q.target,q.at)
   if(!raider)continue
   const [p,r]=q.enemy?[raider,soldier]:[soldier,raider]
   const u=min(1,.29+ms/170)
   const x=mix(p.x,r.x,u),z=mix(p.z,r.z,u)
   if(u<1)pose('loft_brass',x,z,atan2(r.x-p.x,r.z-p.z),.28,groundY(x,z)+.58,0,.035,.035)
   else pose('oeffae0',x,z,0,.069*(215-ms)/95,groundY(x,z)+.49+.001*(ms-120))
 }
}
