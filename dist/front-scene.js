import {atSite} from './intervention.js'
import {receiverPose,rejoin} from './handoff.js'
import {payAtGate,reactToSortie} from './field-scene.js'
import {smooth} from './rig.js'
import {withRoads} from './road-scene.js'
import {convoyPose} from './convoys.js'
import {withTrails} from './outer-trails.js'
import {tradeKit} from './work-kit.js'
import {fairSite,marketPier,drawFair} from './fair.js'
import {projectRole} from './valley-days.js'
import {MeshBuilder} from './landscape.js'
import {districts} from './frontier.js'
import {parties} from './camp-people.js'
import {witnessRole,drawEvidence} from './witness.js'
import {drawScout,residentPose,tendPatient,underAttack,takeCover} from './scouts.js'
import {groundY} from './valley.js'
const {sin,cos,PI,abs}=Math
const paints=[[184,53,39],[123,68,142],[69,102,72],[42,147,164],[228,148,37]]
const wood=[151,101,62],sand=[234,192,127],dark=[48,58,66],steel=[101,119,129],gold=[251,212,80],glass=[131,198,211]
function districtMesh(i){
 const m=new MeshBuilder(),color=paints[i-5],dock=i===5||i===8
 const box=(...args)=>m.box(...args)
 const wide=i===5?5.1:i===7?4.2:4.8
 for(let k=-8;k<=8;k++)box(0,-.135,.483*k,wide*2,.26,.47,dock?(k%3?wood:sand):steel)
 for(const side of [-1,1]){
   for(let j=-4;j<=4;j+=2)box(side*(wide-.16),-1.14,j,.22,4.16,.22,dark)
   for(const y of [.37,.87])box(side*(wide-.16),y,0,.12,.11,8,wood)
   box(side*(wide*.52+1),.57,4,wide-2,1.14,.16,color)
 }
 box(0,.63,-4,wide*2,1.26,.22,wood)
 box(-wide+.54,1.99,3.67,.12,4,.12,dark)
 box(-wide+1.15,3.45,3.67,1.18,.8,.09,color)
 box(-wide+1.15,3.5,3.73,.72,.166,.06,gold)
 if(i===7){
   for(const x of [-2.15,1.05])for(const side of [-1,1])
     box(x+side*.78,1,-2.28,.14,2.57,2.61,color,0,0,side*.68)
 }else if(i===6){
   for(const x of [-2.13,1.59]){
     for(const a of [-1,1])box(x+a*1.37,1.1,-2,.13,2.2,.13,dark)
     for(let j=0;j<7;j++)box(x-1.35+j*.45,2.2,-2.3,.46,.18,2.7,j%2?color:sand,.16)
     box(x,.371,-1.92,2.83,.75,.81,wood)
     for(let j=0;j<5;j++)box(x-1.074+j*.54,.93,-1.9,.46,.34,.52,j%2?gold:glass)
   }
 }else{
   box(-1.77,1.11,-2.51,4.97,2.22,2.61,i===9?steel:wood)
   for(const x of [-3.17,-.426])box(x,1.22,-1.17,.87,.74,.09,glass)
   box(-1.77,.89,-1.16,.97,1.78,.13,dark)
   for(const a of [-1,1])box(-1.77,2.39,-2.51+a*.78,5.41,.16,1.76,color,.31*a)
   if(dock){
     box(2.65,.51,-2.66,1.47,.41,2.65,dark)
     for(const a of [-1,1])box(2.65+a*.712,.78,-2.54,.13,.52,2.88,color)
     for(const k of [-1,0,1])box(2.65,.86,-2.56+k*.71,1.4,.14,.36,sand)
     box(2.65,1.02,-3.92,.52,.69,.44,steel)
     for(let k=0;k<4;k++)m.cone(-3.49+k*.81,0,-.7,.36,.31,.74,10,k%2?color:gold)
   }else{
     for(const k of [-1,1])box(2.52+k*1.41,1.45,-2.48,.19,2.91,.18,gold)
     box(2.52,2.84,-2.48,3.04,.23,.38,gold)
     for(let j=0;j<4;j++)m.cone(2.88,.34*j,-3.27,.61,.61,.322,12,dark)
   }
 }
 // Extend the raised deck to the loading bay. Some yards stand four
 // metres above the shore. The squad must not walk over open water.
 for(let l=0;l<7;l++)box(0,-.11,4.26+l*.49,11.3,.21,.483,l%2?wood:sand)
 for(const a of [-5,-2,2,5]){
   box(a,-2.81,7.1,.22,5.37,.22,dark)
   box(a,-.43,5.7,.23,.52,3.55,wood)
 }
 return {...m.build('camp_front'+i),radius:10}
}
export function withFrontier(land){
 const props={...land.props},sites=districts.slice(5)
 const pier=marketPier()
 props[pier.name]=pier
 const cleared=land.items.filter(([name,x,,z])=>!name.startsWith('outer')||abs(x-fairSite.x)>7.2||abs(z-fairSite.z)>5.7)
 const items=cleared.filter(([name,x,,z])=>!name.startsWith('outer')||!sites.some(d=>abs(d.x-x)<6.4&&abs(d.z-z)<5.4))
 items.push([pier.name,fairSite.x,fairSite.y,fairSite.z,0,1,1,1,0])
 for(const {i,x,y,z} of sites){
   const mesh=districtMesh(i)
   props[mesh.name]=mesh
   items.push([mesh.name,x,y,z,0,1,1,1,0])
 }
 return withRoads(withTrails({...land,items,props}))
}
// Appearance is shared read-only rig data. Never cache a living person's
// state, arm targets or animation clock in the outfit.
const wardrobe=[]
export function fieldMember(i,k){
 const hostile=districts[i].hostile,team=parties[hostile?2:i===8?1:4]
 const m=team[(i+k)%team.length]
 if(!hostile||i===2)return m
 const kit=wardrobe[i]??=[]
 return kit[k]??={...m,hat:parties[2][(k+1)%7].hat,gun:i===7?'gunPump':m.gun}
}
function vehicle(pose,x,y,z){
 pose('pickupBody',x,z,0,.86,y)
 for(const dx of [-1,1])for(const dz of [-.62,.62])pose('pickupWheel',x+dx,z+dz,0,.86,y+.32)
 pose('pickupCargo',x-1,z,0,.86,y+.67)
}
export function drawFrontier(g,frustum,now,pose){
 if(!g.frontier)return
 drawFair(g,frustum,now,pose,fieldMember)
 if(g.frontier.convoys)for(const c of g.frontier.convoys){
   for(let k=0;k<c.people.length;k++){
     const p=convoyPose(c,k,now)
     if(!frustum.sees(p.x,p.y+.74,p.z,2.18))continue
     drawScout({...p,member:fieldMember(c.home,c.slots[k])},pose)
   }
 }
 for(const d of districts){
   const {i,x,y,z}=d,s=g.frontier.groups[i]
   if(!frustum.sees(x,y+1,z,10))continue
   if(s.works||!s.people){
     const px=x+(i<5?1.64:2.8),pz=z+(i<5?1.42:2.84),h=i<5?groundY(px,pz):y
     const kind=s.works?.kind
     if(!kind){
       pose('logs',px,pz,.21,.63,h)
       if(s.works?.progress)pose('box',px-.48,pz,-.2,.61,h)
       if(s.works?.progress>=2)pose('hammer',px-.48,pz,1,.78,h+.32)
     }else if(kind==='garden'){
       for(let k=-1;k<=1;k++){
         pose('o573d39',px+k*.3,pz,0,.19,h+.037,0,.067)
         pose('sprout',px+k*.3,pz,.24*k,.31,h+.09)
       }
     }else if(kind==='well'){
       pose('pail',px,pz,0,1,h)
       pose('o49c8cf',px,pz,0,.192,h+.26,0,.028)
     }else{
       pose('box',px,pz,0,.87,h)
       pose('lantern',px,pz,.5,.62,h+.38)
     }
   }
   if((i<5&&i!==2)||!s.people)continue
   if(i===2||i===6||i===9)vehicle(pose,x+2.6,i===2?groundY(x+2.6,z+5):y,z+(i===2?5:2.54))
   if(i===2)continue
   const j=atSite(g.rescue?.job,now),raid=j?.fight&&j.target===i&&now>=j.arrival&&now<j.back
   const alert=underAttack(g.frontier.battle,i,now)
   const lead=!alert&&!raid&&(witnessRole(g,i,now)||projectRole(g,i,now))
   const list=g.frontier.towns?.[i]?.list
   const who=g.frontier.thread?.site===i?g.frontier.thread?.scene?.witness?.id:s.project?.actor
   const seat=lead?Math.max(0,list?.findIndex(p=>p.id===who)??0):-1
   const close=frustum.hw<12
   const pair=[]
   const rescue=g.rescue?.job
   const slot=rescue?.kind===2&&rescue.via&&rescue.target===i&&!rescue.aborted?rescue.via.slot:-1
   const fallback=s.captive&&!list?.some(p=>p.action===10)?(slot>=0?slot:s.people-1):-1
   for(let k=0;k<s.people;k++){
     const p=list?.[k]
     if(p?.action===15||p?.action===10&&!(k===slot&&rescue.delivered)||k===fallback||k===slot&&!rescue.delivered)continue
     if(k===seat&&![6,9].includes(p?.action)){
       const actor={...lead,x:x+lead.x,z:z+lead.z,y,member:fieldMember(i,k)}
       drawScout(actor,pose)
       drawEvidence(actor,pose)
       continue
     }
     const l=k,t=now*.001+l*2.97
     const u=x-3.58+l%6*1.34
     const v=z-.36+Math.floor(l/6)*.935
     // A close camera can see only part of a camp. Cull before building
     // arms and props. The margin includes gait, headgear and held objects.
     const care=p?.action===6||p?.action===9
     if(close&&!(k===2&&j?.target===i)&&!raid&&!alert&&!care&&!frustum.sees(u,y+.74,v,2.18))continue
     const patrol=p?p.action===5||p.action===7&&!tradeKit(p)[1]:k%3!==1,a=sin(t*.89)
     const px=u+(patrol?.38*a:0),pz=v+(patrol?.156*cos(t*.89):0)
     const actor=residentPose({x:px,z:pz,y,yaw:patrol?1.42*cos(t*.89):.28*Math.sin(k*3.78)+.06*a,member:fieldMember(i,k),s:t,
       step:patrol?.66*sin(t*8)*cos(t*.89):0,phase:patrol?'move':'work',prop:patrol?null:d.hostile?'binoculars':'box'},p,s.handoff?.key)
     takeCover(actor,d,alert,k)
     payAtGate(g,d,actor,k,now)
     receiverPose(g,d,actor,k,now)
     rejoin(g,d,k,actor,now)
     if(raid)reactToSortie(g,d,actor,k,now)
     if(care)pair.push(actor)
     else drawScout(actor,pose)
   }
   if(pair.length){
     tendPatient(pair,d)
     for(const actor of pair)if(!close||frustum.sees(actor.x,y+.74,actor.z,2.18))drawScout(actor,pose)
   }
 }
}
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
export function drawConflict(g,frustum,now,pose,person){
 const w=g.frontier
 if(!w)return
 const b=w.battle
 for(const [i,s] of w.groups.entries()){
   const d=districts[i]
   if(!frustum.sees(d.x,d.y,d.z,17))continue
   const combat=b?.target===i&&now<b.end
   if(s.owner==null&&!combat)continue
   const attacking=combat?b.from:s.owner,time=now*.001
   const count=combat?b.size:2
   for(let k=0;k<count;k++){
     const side=combat&&b.joint&&k===count-1&&w.groups[b.ally]?.cycle===b.allyCycle?b.ally:attacking
     const p=frontPose(d,combat?b:null,k,now)
     if(!p||frustum.hw<12&&!frustum.sees(p.x,p.y+.74,p.z,2.18))continue
     drawScout({...p,member:fieldMember(side,k)},pose)
   }
   if(combat&&now>b.clash+12000){
     const advance=Math.min(1,(now-b.clash-12000)/24000)
     for(let j=0;j<3;j++){
       const x=d.x+6.85-advance*4.77+j*.87,z=d.z+9-advance*3.45+.57*j
       person(x,z,groundY(x,z),-2.34,.79,sin(time*6+j)*.71,'walker'+(j%2),'shoe')
     }
   }
 }
}
