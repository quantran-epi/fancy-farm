import {atSite} from './intervention.js'
import {fieldMember} from './front-scene.js'
import {parties} from './camp-people.js'
import {delivery,deliveryPose,parcelAt,rescuedPose,accompany} from './handoff.js'
import {teamAt} from './teams.js'
import {breachPose,breachTraces} from './breakout.js'
import {guardPose,raidPose,raidProps,supportPose} from './field-scene.js'
import {responsePose,arrivalPose,boardingPose} from './relief-scene.js'
import {perimeterPost,trappedPost,releaseAt,blockerPose,ramp} from './perimeter.js'
import {districts} from './frontier.js'
import {drawPickups,pickupMeshes} from './pickup.js'
import {visiting} from './rescue.js'
// Station coordinates are local metres, Z+ toward the gate. A single rigid
// draw per compound, with crew, crops and weapon joints animated separately.
import {MeshBuilder,outerHeight} from './landscape.js'
import {bases,deck,watchX,watchZ,gunX,gunZ,mountHeight,gateLampX,gateLampY,gateLampZ,cropRows as rows} from './outpost-sites.js'
import {stationMesh,workplace,fromWork} from './outpost-yards.js'
import {floor} from './highlands.js'
import {groundY,camps} from './valley.js'
import {fieldState,deployed} from './outposts.js'
import {drawScout} from './scouts.js'
import {cropMeshes} from './farm.js'

const {sin,cos,PI,min,max,atan2}=Math
const dark=[39,53,62],iron=[76,94,98],trim=[198,217,209],gold=[255,191,44],glass=[88,192,218]
const khaki=[169,160,106],pine=[52,93,80]
const steel=[42,57,71],plate=[86,108,121]
const side=i=>bases[i].driveSide
export function stationLamps(b){
 return [-1,1].map(a=>[b.x+a*gateLampX,floor+b.h+gateLampY,b.z+gateLampZ,'camp'])
}
// Flat views use the same station shell without the extra textured props.
export const baseMesh=stationMesh
export function withOutposts(land){
 const props={...land.props},items=land.items.slice()
 for(const [i,b] of bases.entries()){
   const mesh=baseMesh(i)
   props[mesh.name]=mesh
   items.push([mesh.name,b.x,floor+b.h,b.z,0,1,1,1,0])
 }
 return {...land,props,items}
}

// Keep the same twin gun as the outposts. On the hill its axle pivots
// around local Z, so the barrels can depress toward the river below.
function pivotHead(gun,name){
 const head=gun.build(name)
 for(const v of [head.positions,head.normals]){
   for(let k=0;k<v.length;k+=3){
     const x=v[k];v[k]=v[k+2];v[k+2]=-x
     if(v===head.positions)v[k+1]-=.254
   }
 }
 return head
}
function hillHardware(gun){
 const head=pivotHead(gun,'hillTwin')
 const m=new MeshBuilder()
 m.box(0,-.52,0,1.186,.156,1.05,iron)
 for(const d of [-1,1]){
   m.box(d*.446,-.493,.476,.199,.125,.155,gold)
 }
 m.cone(0,-.452,0,.529,.529,.161,12,dark)
 m.cone(0,-.291,0,.426,.426,.081,12,gold)
 m.cone(0,-.21,0,.366,.315,.218,12,iron)
 return [m.build('hillMount'),head]
}

export function defenseMeshes(){
 const gun=new MeshBuilder(),drone=new MeshBuilder(),rotor=new MeshBuilder()
 gun.box(0,.213,0,.811,.42,.826,iron)
 gun.box(0,.466,-.1,.408,.184,.416,dark)
 gun.box(0,.463,.128,.305,.122,.057,glass)
 for(const a of [-1,1]){
   gun.box(.249*a,.254,.822,.109,.127,1.09,dark)
   gun.box(.249*a,.254,1.38,.161,.172,.24,iron)
   gun.box(.415*a,.211,.13,.081,.458,.772,khaki)
   drone.box(0,0,0,1.47,.071,.087,iron,0,a*.785)
   for(const j of [-1,1])drone.box(.519*a,.058,.519*j,.154,.177,.154,dark)
 }
 drone.box(0,.015,0,.477,.269,.616,pine)
 drone.box(0,.151,0,.357,.061,.53,gold)
 drone.box(0,-.183,.184,.254,.183,.193,dark)
 drone.box(0,-.192,.329,.109,.078,.355,iron)
 drone.box(0,.012,.32,.342,.119,.061,glass)
 rotor.box(0,0,0,.797,.024,.081,dark)
 // Spade grips on the lower-wall gun, clear of the operator's chest.
 for(const side of [-1,1])gun.box(.312*side,.254,-.46,.08,.218,.134,dark)
 const hill=hillHardware(gun)
 for(const a of [-1,1]){
   gun.box(a*.53,.26,-.05,.149,.55,.92,dark)
   gun.box(a*.53,.39,.425,.133,.14,.051,gold)
   for(let k=0;k<3;k++)gun.box(a*.249,.254,.66+k*.17,.15,.15,.06,iron)
 }
 gun.box(0,.55,-.16,.38,.19,.42,iron)
 // Split antenna and armored shields share the existing mobile mesh pool.
 for(const a of [-1,1]){
   gun.box(a*.53,.42,-.027,.16,.35,.82,plate)
   gun.box(a*.245,.254,1.515,.195,.19,.062,dark)
 }
 const radar=new MeshBuilder()
 radar.box(0,.12,0,1.62,.41,.18,steel)
 for(const k of [-1,0,1])radar.box(k*.512,.12,.1,.46,.26,.062,glass)
 radar.box(0,.323,0,1.72,.074,.21,trim)
 return [radar.build('baseRadar'),pivotHead(gun,'baseTurret'),...hill,drone.build('baseDrone'),rotor.build('baseRotor'),...pickupMeshes()]
}

function uniform(coat,hat,face,gun='gunViper'){
 return {coat:'coat'+coat,arm:'arm'+coat,cuff:'cuff'+coat,hat:'look'+hat,face:'trailFace'+face,scale:.837,gun}
}
export const leaders=['Amber','Blue','Denim','Lime','Cloud','Rose','Beanie'].map((hat,i)=>({
 ...uniform('Storm',hat,i%3),captain:i
}))
const soldier=uniform('Indigo','Shade',1),gardener=uniform('Hike','Denim',0)
const sentry=uniform('Storm','Beanie',2,'gunPump')
const squads=bases.map((_,i)=>[
 uniform('Rescue',leaders[i].hat.slice(4),1),
 uniform('Medic','Cloud',2),
 uniform('Hike','Amber',0),
 uniform('Indigo','Lime',2)
])
// The same people and equipment reappear at the destination. Keep the
// visitor lane, turret and centre of the gate clear on both sides.
function readyUnit(i,away,t,pose,recovering,now,q){
 const {x,z,h}=bases[i],d=side(i),y=floor+h
 const team=squads[i]
 const at=k=>{
   const w=workplace(i,k)
   return {x:x+w.u*d,y:y+.08,z:z+w.z,yaw:d*w.turn+.1*sin(t*.6)}
 }
 if(away<1)drawScout({...at(0),s:t,
   member:team[0],phase:'work',prop:'trailRadio'},pose)
 if(away<2)drawScout({...at(1),s:t+.84,
   member:team[1],phase:'work',...(i===6?{prop:'hammer'}:{type:'kit',prop:'medkit'})},pose)
 for(let k=max(away,2);k<team.length;k++){
   if(k===2&&recovering){
     drawScout({...at(2),s:t,member:team[k],wounded:true},pose)
     continue
   }
   const pinned=q?.target===i&&q.contact?.slot===k&&now<releaseAt(q)+5500
   const p=pinned?trappedPost(q,now):perimeterPost(i,k,now)
   drawScout({...p,s:t+k,member:team[k],phase:'move',prop:pinned?'trailRadio':null},pose)
 }
}
function onSite(g,j,site,now,pose){
 if(j.via&&j.kind===2){
   const slot=j.via.slot,i=j.home??j.target,p=rescuedPose(j,site,now)
   if(p)drawScout({...p,member:parties[i]?.[slot]??fieldMember(i,slot)},pose)
 }
 const box=parcelAt(j,site,now)
 if(box)pose('box',box.x,box.z,box.yaw,.607,box.y)
 if(j.fight)raidProps(j,site,now,pose)
 if(j.breach){
   const b=j.breach.battle!=null?g.frontier.battle:null
   breachTraces(j,site,b,now,pose)
   const team=(unit,offset)=>{
     for(let k=0;k<unit.size;k++){
       const p=breachPose(j,site,b,k+offset,now)
       drawScout({...p,member:squads[unit.source][k]},pose)
     }
   }
   team(j,0)
   if(j.support)team(j.support,j.size)
   return
 }
 if(j.support)for(let k=0;k<j.support.size;k++){
   const p=supportPose(g,j,site,k,now)
   drawScout({...p,member:squads[j.support.source][k]},pose)
 }
 for(let k=0;k<(j.size??1);k++){
   const p=j.returning&&j.kind===2?accompany(j,site,k,now):delivery(j)?deliveryPose(j,site,k,now):j.fight?raidPose(j,site,k,now):j.guardShift?guardPose(g,j,site,k,now):j.contact&&j.road?responsePose(j,k,now):arrivalPose(j,site,k,now)
   drawScout({...p,member:squads[j.source][k]},pose)
   const cargo=p.delivered
   if(cargo)pose(cargo.prop,cargo.x,cargo.z,cargo.yaw,.62,groundY(cargo.x,cargo.z))
 }
}
function aircraft(pose,x,y,z,t,a){
 pose('baseDrone',x,z,a,1,y)
 for(let j=0;j<4;j++){
   const angle=a+PI*(.25+j*.5)
   pose('baseRotor',x+.734*sin(angle),z+.734*cos(angle),a+t*25*(j%2?1:-1),1,y+.161)
 }
}
export function riverDrone(pose,raid,station,now,position){
 if(station?.order!==1)return
 const target=raid.raiders.find(r=>now>=r.start&&(!r.hit&&now<r.start+3600||r.result==='outpost'&&now<r.hit+411))
 if(!target)return
 const p=position(raid,target,now)
 if(!p||!(p.stage==='boat'||p.stage==='swim'))return
 const t=now/1000,a=p.a+.63,dist=1.29+.22*sin(t*3)
 const x=p.x-dist*sin(a),z=p.z-dist*cos(a),y=p.y+2.41+.14*cos(t*4)
 aircraft(pose,x,y,z,t,a)
 if(target.result==='outpost'){
   const f=min(1,(now-target.hit)/350)
   pose('offd939',x+(p.x-x)*f,z+(p.z-z)*f,a,.108,y+(p.y+.45-y)*f)
 }
}
function perimeterThreat(raid,s,now,x,z,pose){
 const ms=now-raid.raiders[0].start
 if(ms<0||ms>5600||s.joined>raid.raiders[0].start)return
 const down=raid.scout?.spent>0,fall=down?min(1,(ms-3000)/561):0
 const step=sin(ms*.012)*(1-fall),advance=min(1,ms/3000)
 const v=z+7.46-advance*2.82+(!down?max(0,ms-3000)*.00152:0)
 const u=x+.369*sin(min(ms,3000)*.0012),h=groundY(u,v),a=down||ms<=3000?PI:0
 const roll=fall*PI*.5
 pose('intruder1',u,v,a-PI/2,.83,h+.241*fall,-roll)
 for(const k of [-1,1]){
   pose('boot',u+.132*k,v+.367*fall,a-PI/2,.83,h+.385-.144*fall,roll+k*.67*step)
   pose('sleeveRaid1',u+.295*k,v+.648*fall,a-PI/2,.83,h+.662-.398*fall,roll-k*.52*step)
 }
 return {u,v,ms}
}
// Front mounts cover the gate. Each side splits the sorted pack between
// rear and front. If a raid starts mid-sweep the rear mount covers the
// entire flank. Only one mount fires each prepaid pulse, even on reload.
function coverWall(pose,b,s,side,end,now,threat,raid){
 const x=b.x+side*gunX,z=b.z+end*gunZ,y=floor+b.h+mountHeight(end),q=s.sweep
 let yaw=side*((end>0?.73:PI-.73)+.49*sin(now*.00065+side+b.x+end)),pitch=-.09,kick=0,rounds=0
 if(threat&&end>0){
   yaw=atan2(threat.u-x,threat.v-z)
   pitch=atan2(groundY(threat.u,threat.v)+.88-y,Math.hypot(threat.u-x,threat.v-z))
   const ms=threat.ms-3000-(side>0?160:0)
   rounds=(raid.scout?.spent??0)-(side>0?2:0)
   if(ms>=0&&ms<150&&rounds>0)kick=1-ms/150
 }else if(q?.contact.side===side&&now<q.released){
   const age=now-q.at-2000,slot=max(0,Math.floor(age/700))
   const pack=q.contact.pack,split=threat?pack.length:Math.floor(pack.length/2)
   const index=end<0?min(slot,split-1):max(slot,split)
   if(pack[index]){
     const p=blockerPose(q,pack[index],now),angle=atan2(p.x-x,p.z-z)
     const turn=angle-yaw,f=ramp((age+2000)/1500)
     yaw+=atan2(sin(turn),cos(turn))*f
     pitch=f*atan2(outerHeight(p.x,p.z)+.89-y,Math.hypot(p.x-x,p.z-z))
     rounds=q.spent-slot*2
     if(age>=0&&index===slot&&rounds>0)kick=max(0,1-age%700/160)
   }
 }
 const dx=sin(yaw)*cos(pitch),dy=sin(pitch),dz=cos(yaw)*cos(pitch)
 const recoil=.104*kick
 pose('baseTurret',x-recoil*dx,z-recoil*dz,yaw-PI/2,1,y-recoil*dy,pitch)
 if(kick>.1)for(const a of rounds===1?[-1]:[-1,1]){
   const f=1.66-recoil
   pose('offd939',x+dx*f+a*.249*cos(yaw),z+dz*f-a*.249*sin(yaw),yaw,.19*kick,y+dy*f)
 }
}
export function drawOutposts(game,frustum,now,pose){
 drawPickups(game,frustum,now,pose)
 const j=game.rescue?.job
 const local=atSite(j,now)
 if(local?.guest&&now>=local.arrival&&now<local.back){
   const c=districts[local.target]
   if(frustum.sees(c.x,c.y+1,c.z+5,11))onSite(game,local,c,now,pose)
 }
 for(const [i,b] of bases.entries()){
   const {x,z}=b,y=floor+b.h,d=side(i)
   if(!frustum.sees(x,y+3.5,z,10))continue
   const s=game.outposts?.[i]
   if(!s)continue
   const t=now*.001+7.33*i,raid=game.guard.raid?.sector===i?game.guard.raid:null
   const threat=raid&&perimeterThreat(raid,s,now,x,z,pose)
   for(const a of [-1,1])for(const end of [-1,1])coverWall(pose,b,s,a,end,now,threat,raid)
   pose('baseRadar',x+watchX*d,z+watchZ-.15,t*1.22,1,y+deck+2.79)
   if(s.order!==1)aircraft(pose,x+watchX*d,y+.296,z+watchZ-.55,t,0)
   else if(!raid)aircraft(pose,x+2.8*sin(t*.44),y+6.51+.283*sin(t*2),z+2.84+1.55*cos(t*.44),t,t*.44+1.57)
   for(let k=-1;k<=1;k++)pose('gunViper',x+watchX*d+k*.384,z+watchZ+.408,0,.945,y+.64,1.49)
   const team=teamAt(j,i),age=team?.board?min(now-team.start,team.end-now):-1
   const open=age>0?ramp(age/690)*ramp((team.board-age)/800):0
   for(const a of [-1,1]){
     const u=x+a*(.57+1.12*open)
     pose(i===1||i===3||i===4?'loft_walnut':'loft_sage',u,z+3.7,0,.13,y+1.68,0,3.3,1.115)
     for(const h of [.4,1.68,2.96])for(const e of [-1,1])pose('loft_iron',u,z+3.7+e*.075,0,.03,y+h,0,.13,1.1)
   }
   if(age>=0&&age<team.board&&now<team.end)for(let k=0;k<team.size;k++){
     const p=boardingPose(team,k,now)
     if(p)drawScout({...fromWork(i,k,p),member:squads[i][k]},pose)
   }
   readyUnit(i,deployed(j,i,now),t,pose,s.wounded?.until>now,now,j?.contact&&j.target===i?j:s.sweep)
   if(visiting(j,i,now))onSite(game,j,b,now,pose)
   const radio=!!s.sweep||now-s.since<7000&&s.since>s.joined||t%19<4
   drawScout({x:x+watchX*d,z:z+watchZ+.21,y:y+deck,yaw:-.27*d+.69*sin(t*.54),s:t,member:leaders[i],
     phase:'work',prop:radio?'trailRadio':'binoculars'},pose)
   // A continuous oval leaves the worker's aisle, gate and gun platform clear.
   const cycle=t*.568,px=x+d*(.633+.385*sin(cycle)),pz=z+.91+.99*cos(cycle)
   drawScout({x:px,y:y+.08,z:pz,yaw:threat?atan2(threat.u-px,threat.v-pz):atan2(d*.385*cos(cycle),-.99*sin(cycle)),
     member:soldier,s:t,step:sin(t*8),phase:'move',aim:threat?1:0},pose)
   const gx=x+.72*d,gz=z+2.88
   drawScout({x:gx,y:y+.08,z:gz,yaw:threat?atan2(threat.u-gx,threat.v-gz):.54*sin(t*.91),s:t,
     member:sentry,phase:'guard',ready:true,aim:threat?1:0},pose)
   const work=t*(s.order===2?.423:.283)%(2*PI),row=work*2/PI
   const path=[0,1,2,1,0],slot=Math.floor(row),travel=ramp((row-slot-.48)/.52)
   const wz=z+rows[path[slot]]+(rows[path[slot+1]]-rows[path[slot]])*travel
   const watering=travel===0
   drawScout({x:x-.677*d,y:y+.073,z:wz,yaw:watering?-d*1.571:slot<2?0:PI,member:gardener,s:t,step:watering?0:.58*cos(t*7),
     phase:watering?'work':'move',prop:'wateringCan',type:'water'},pose)
   if(watering)for(let k=0;k<4;k++){
     const f=(t*1.87+k*.25)%1
     pose('o49c8cf',x-d*(1.31+.29*f),wz+.29*d,0,.037,y+.663-.444*f*f,0,.067)
   }
   for(const [j,bed] of fieldState(s,now).entries())for(let k=-1;k<=1;k++){
     const size=.329+.518*bed.progress
     pose(bed.progress<.18?'sprout':cropMeshes[bed.id],x-2.31*d+k*.61,z+rows[j],k*.769,size,y+.247)
   }
 }
}
