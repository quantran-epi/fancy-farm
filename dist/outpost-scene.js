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
import {detailed,stationMesh,workplace,fromWork} from './outpost-yards.js'
import {floor,bayZ} from './highlands.js'
import {groundY,camps} from './valley.js'
import {fieldState,deployed} from './outposts.js'
import {drawScout} from './scouts.js'
import {cropMeshes} from './farm.js'

const {sin,cos,PI,abs,min,max,atan2}=Math
const dark=[39,53,62],iron=[76,94,98],trim=[198,217,209],gold=[255,191,44],glass=[88,192,218]
const khaki=[169,160,106],plank=[146,93,53],wood=[206,146,75],sand=[211,180,119],pine=[52,93,80]
const side=i=>i%2?-1:1
function sign(m,x,y,z,n,color){
 m.box(x,y,z,.74,.88,.08,dark)
 m.box(x,y,z+.05,.68,.82,.05,color)
 const mask=['','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc'][n]
 for(const [segment,u,v] of [['a',0,1],['b',1,.5],['c',1,-.5],['d',0,-1],['e',-1,-.5],['f',-1,.5],['g',0,0]])
   if(mask.includes(segment))m.box(x+.161*u,y+.296*v,z+.086,u?.075:.34,u?.32:.076,.032,[255,250,212])
}
function cabin(m,i,d,color){
 const x=-1.92*d,z=-1.99,style=i%3
 m.box(x,1,z,3.87,1.94,2.46,style===0?khaki:style===1?wood:pine)
 for(const a of [-1,1]){
   m.box(x+a*1.89,1,z+.01,.12,2.04,2.52,iron)
   m.box(x+a*.74,.668,-.69,1.3,.1,.14,dark)
 }
 m.box(x+d*.69,.852,-.708,.93,1.66,.13,dark)
 m.box(x+d*.69,.852,-.63,.78,1.57,.048,color)
 m.box(x+d*.44,.81,-.576,.09,.09,.09,gold)
 m.box(x-d*.83,1.164,-.681,1.33,.74,.17,dark)
 for(const a of [-1,1])m.box(x-d*.83+a*.31,1.164,-.583,.54,.61,.053,glass)
 m.box(x,1.81,-.664,3.82,.097,.29,color)
 if(style===1){
   for(const a of [-1,1])m.box(x,2.26,z+a*.72,4.33,.14,1.69,color,a*.54)
   m.box(x,2.72,z,4.41,.15,.16,iron)
 }else{
   m.box(x,2,z,4.2,.18,2.82,color)
   for(let j=-3;j<=3;j++)m.box(x+j*.57,2.115,z,.055,.058,2.76,trim)
   if(style===2){
     m.cone(x-d,2.13,z,.54,.54,.21,10,dark)
     m.blob(x-d,2.36,z,.533,.58,.533,10,5,trim)
   }
 }
 // Independent solar panels on the hut, unconnected to the hill.
 const a=style===1?.54:.19,h=style===1?2.4:2.31
 for(const offset of [-.48,.48]){
   m.box(x+d*(.54+offset),h,z+.64,.96,.1,1.42,trim,a)
   for(const k of [-1,0,1])m.box(x+d*(.54+offset),h+.061-k*.432*sin(a),z+.68+k*.432*cos(a),.89,.04,.39,[39,75,114],a)
 }
 // Water collector and covered cistern.
 const u=-3.58*d
 m.cone(u,.1,-.029,.422,.415,1.14,12,[56,132,171])
 for(const y of [.23,.96,1.18])m.cone(u,y,-.029,.446,.446,.081,12,dark)
 m.cone(u,1.25,-.029,.44,.076,.14,12,trim)
 m.box(u,.56,.451,.084,.089,.22,iron)
}
// Two long rifles with optics sit in the open rack beside the carbines.
function marksman(m,x,z){
 m.box(x,.398,z,.126,.486,.17,plank)
 m.box(x,.747,z,.102,.53,.139,dark)
 m.box(x,1.24,z,.058,.69,.061,iron)
 m.box(x,1.557,z,.089,.175,.09,dark)
 m.box(x,.96,z+.077,.082,.099,.127,iron)
 m.box(x,.945,z+.156,.087,.426,.083,dark)
 m.box(x,1.158,z+.156,.091,.047,.091,glass)
 m.box(x,.662,z-.098,.081,.162,.19,khaki)
}
// All elevations are relative to the plateau. Guard and guns use these
// same anchors, including on the mirrored sites.
const wall=3.65
const steel=[42,57,71],concrete=[158,169,165],plate=[86,108,121],ivory=[255,246,202]
export function stationLamps(b){
 return [-1,1].map(a=>[b.x+a*gateLampX,floor+b.h+gateLampY,b.z+gateLampZ,'camp'])
}
function tower(m,i,d,color){
 const x=watchX*d,z=watchZ
 // Lattice observation tower. The upper room is open toward the gate.
 for(const u of [-1,1]){
   for(const v of [-1,1]){
     m.box(x+u*1.06,deck/2,z+v*.94,.23,deck,.23,steel)
     m.box(x+u*1.06,.46,z+v*.94,.38,.92,.38,plate)
     m.box(x+u*1.06,deck+1.07,z+v*.94,.14,2.15,.14,iron)
   }
   m.box(x,2.44,z-.94,.161,5.07,.16,iron,0,0,.428*u)
   m.box(x+u*1.05,2.5,z,.155,4.86,.16,plate,u*.397)
   m.box(x+u*1.13,deck+.39,z,.15,.81,2.13,color)
   m.box(x+u*1.13,deck+.84,z,.18,.11,2.18,trim)
   m.box(x+u*.91,deck+1.88,z+.95,.115,.78,.125,gold,0,0,u*.62)
 }
 m.box(x,deck-.24,z,2.75,.42,2.59,plate)
 m.box(x,deck-.04,z,2.78,.09,2.64,trim)
 m.box(x,deck+.5,z-1.04,2.19,1,.15,steel)
 m.box(x,deck+.32,z+1.11,2.39,.64,.22,steel)
 m.box(x,deck+.67,z+1.11,2.5,.12,.26,gold)
 m.box(x,deck+2.15,z-.24,2.88,.23,2.14,steel)
 m.box(x,deck+2.32,z-.24,2.92,.145,2.18,color)
 for(const k of [-1,1])m.box(x+k*.91,deck+2.11,z+.87,.63,.15,.08,ivory)
 sign(m,x,deck+.13,z+1.244,i+1,color)
 // Ladder and a high-contrast pennant above the rotating radar.
 for(const v of [-1,1])m.box(x-d*1.26,deck/2,z+.41+v*.29,.08,deck,.08,iron)
 for(let k=0;k<15;k++)m.box(x-d*1.26,.3+k*.319,z+.41,.085,.073,.64,trim)
 const pole=x+1.08*d
 m.cone(pole,deck+2.36,z-.92,.066,.049,2.31,8,trim)
 m.box(pole,deck+4.69,z-.92,.15,.18,.15,[255,80,40])
 m.box(pole-.93*d,deck+4.03,z-.92,1.84,.87,.063,color)
 for(const a of [-1,1])m.box(pole-.92*d,deck+4.03+a*.132,z-.87,.68,.147,.05,gold,0,0,a*.47*d)
 m.cone(x,deck+2.37,z-.15,.29,.13,.39,8,steel)
 // The arms rack stays on the ground under the raised deck.
 m.box(x,.793,z+.136,1.743,1.485,.192,iron)
 for(const a of [-1,1]){
   marksman(m,x+a*.692,z+.353)
   m.box(x,.811+a*.419,z+.258,1.672,.08,.125,wood)
 }
 m.box(x+d*.656,.327,-.364,.985,.482,.611,pine)
 m.box(x+d*.656,.588,-.364,1.06,.088,.681,khaki)
}

function bastion(m,side,end,color){
 const x=side*gunX,z=end*gunZ,h=mountHeight(end)
 // Recessed pillars leave a full patrol lane on the inside of the wall.
 m.box(x,(h-.7)/2,z,.88,h-.7,.91,steel)
 m.box(x+side*.43,2,z,.1,3.47,.66,plate)
 m.box(x,2,z+end*.46,.67,3.47,.12,plate)
 m.box(x,.38,z,1.07,.76,1.1,iron)
 m.box(x,h-1.18,z,1.36,.66,1.35,plate)
 m.box(x,h-.96,z,1.63,.37,1.61,steel)
 m.box(x,h-.72,z,1.71,.135,1.69,color)
 m.box(x,h-.63,z,1.72,.064,1.7,trim)
 for(const k of [-1,1]){
   m.box(x+.431*k,h-.964,z+.825*end,.31,.16,.075,gold)
   m.box(x+side*.83,h-.964,z+.431*k,.075,.16,.31,gold)
 }
 m.cone(x,h-.6,z,.65,.51,.23,12,iron)
 m.cone(x,h-.37,z,.51,.51,.085,12,gold)
 m.cone(x,h-.285,z,.39,.39,.22,10,steel)
}
function fortress(m,i,color){
 for(const a of [-1,1]){
   const x=a*4.39,u=a*2.68
   m.box(x,wall/2,0,.39,wall,7.32,concrete)
   m.box(x,.48,0,.47,.96,7.37,steel)
   m.box(x,wall-.62,0,.43,.34,7.32,color)
   m.box(x,wall,0,.53,.21,7.41,steel)
   for(let j=-2;j<=2;j++){
     const z=j*1.76
     m.box(x,1.91,z,.57,3.82,.26,plate)
     m.box(x,3.83,z,.64,.18,.36,trim)
     if(j<2){
       m.box(x+a*.2,2.41,z+.88,.056,.26,1.12,dark)
       m.box(x,wall+.21,z+.88,.48,.44,.77,concrete)
     }
   }
   m.box(u,wall/2,3.61,2.77,wall,.39,concrete)
   m.box(u,.51,3.61,2.78,1.02,.48,steel)
   m.box(u,wall,3.61,2.84,.23,.55,steel)
   m.box(u,wall-.62,3.81,2.64,.34,.06,color)
   m.box(u,2.41,3.81,2.37,.27,.074,dark)
   for(const k of [-1,1]){
     m.box(u+k*.66,1.87,3.83,.21,3.74,.25,plate)
     m.box(u+k*.66,wall+.2,3.61,.78,.48,.56,concrete)
     m.box(u+k*.66,.61,3.94,.29,1.22,.26,iron)
     bastion(m,a,k,color)
   }
 }
 m.box(0,wall/2,-3.615,8.8,wall,.38,concrete)
 m.box(0,wall,-3.615,8.94,.21,.51,steel)
 m.box(0,wall-.62,-3.82,8.8,.34,.06,color)
 for(let k=-2;k<=2;k++){
   m.box(k*1.76,1.87,-3.615,.25,3.74,.55,plate)
   m.box(k*1.76,wall+.19,-3.615,.8,.47,.53,concrete)
 }
 // Recessed double blast doors, a steel lintel and the station code.
 for(const a of [-1,1]){
   m.box(a*gateLampX,1.93,3.67,.42,3.86,.7,steel)
   m.box(a*gateLampX,gateLampY,gateLampZ,.28,.55,.18,ivory)
   for(let k=0;k<3;k++)m.box(a*gateLampX,.38+.35*k,4.04,.32,.13,.07,gold,0,0,-a*.48)
 }
 m.box(0,3.8,3.65,3.24,.92,.8,plate)
 m.box(0,4.31,3.65,3.34,.16,.91,color)
 m.box(0,3.85,4.09,2.16,1.08,.15,steel)
 for(const a of [-1,1]){
   m.box(-.394+a*.332,3.85,4.19,.109,.734,.076,ivory)
   m.box(-.394+a*.163,4,4.19,.116,.49,.076,ivory,0,0,-a*.66)
 }
 sign(m,.482,3.85,4.17,i+1,color)
}
export function baseMesh(i){
 if(detailed(i))return stationMesh(i)
 const m=new MeshBuilder(),d=side(i),color=bases[i].color.map(c=>Math.round(c*255))
 m.box(0,-.107,0,8.96,.29,7.66,[126,128,88])
 m.box(.05,.049,-1,1.17,.052,5.28,[175,152,106])
 fortress(m,i,color)
 for(const z of rows){
   m.box(-2.31*d,.131,z,2.19,.166,.882,wood)
   m.box(-2.31*d,.206,z,2.06,.083,.773,[98,62,43])
 }
 // Two bays of packed earth with a log for a wheel stop. Keep the centre path open for the gate sentry.
 for(const a of [-1,1]){
   const u=3.225*a
   m.box(u,.018,bayZ,4.38,.06,2.17,[150,120,82])
   for(const k of [-1,1])m.box(u,.052,bayZ+k*.56,4.2,.016,.36,[126,97,64])
   m.box(u-1.976*a,.115,bayZ,.16,.15,1.9,wood)
 }
 cabin(m,i,d,color)
 tower(m,i,d,color)
 return {...m.build('camp_base'+i),radius:11.4}
}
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
   return w&&{x:x+w.u*d,z:z+w.z,yaw:d*w.turn+.1*sin(t*.6)}
 }
 if(away<1)drawScout({x:x+2.105*d,y:y+.08,z:z+.53,yaw:d*(1.1+.28*sin(t)),...at(0),s:t,
   member:team[0],phase:'work',prop:'trailRadio'},pose)
 if(away<2)drawScout({x:x+2.97*d,y:y+.08,z:z+.44,yaw:-d*1.16,...at(1),s:t+.84,
   member:team[1],phase:'work',...(i===6?{prop:'hammer'}:{type:'kit',prop:'medkit'})},pose)
 for(let k=max(away,2);k<team.length;k++){
   if(k===2&&recovering){
     drawScout({x:x+2.15*d,z:z-1.04,y:y+.08,s:t,member:team[k],yaw:.14,wounded:true,...at(2)},pose)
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
     if(detailed(i)){
       const [leaf,strap]=i===3?['loft_walnut','loft_iron']:['loft_sage','loft_iron']
       pose(leaf,u,z+3.7,0,.13,y+1.62,0,3.16,1.115)
       for(const h of [.4,1.62,2.84])for(const e of [-1,1])pose(strap,u,z+3.7+e*.075,0,.03,y+h,0,.13,1.1)
       continue
     }
     pose('loft_iron',u,z+3.7,0,.21,y+1.59,0,3.18,1.115)
     for(const h of [.46,1.19,1.92,2.65])pose('loft_shade',u,z+3.84,0,.11,y+h,0,.57,.965)
     for(const h of [1.29,1.87])pose('loft_brass',u-a*.09,z+3.921,0,.065,y+h,-a*.46,.21,1.026)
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
   const cycle=t*.568,px=x+d*(.633+.385*sin(cycle)),pz=z+(detailed(i)?.91+.99*cos(cycle):.24+1.14*cos(cycle))
   drawScout({x:px,y:y+.08,z:pz,yaw:threat?atan2(threat.u-px,threat.v-pz):atan2(d*.385*cos(cycle),-1.14*sin(cycle)),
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
