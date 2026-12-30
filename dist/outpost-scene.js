import {responsePose,arrivalPose} from './relief-scene.js'
import {perimeterPost,trappedPost,releaseAt,blockerPose,ramp} from './perimeter.js'
import {districts} from './frontier.js'
import {drawPickups,pickupMeshes} from './pickup.js'
import {visiting} from './rescue.js'
// Station coordinates are local metres, Z+ toward the gate. A single rigid
// draw per compound, with crew, crops and weapon joints animated separately.
import {MeshBuilder} from './landscape.js'
import {bases} from './outpost-sites.js'
import {floor,bayZ} from './highlands.js'
import {groundY,camps} from './valley.js'
import {fieldState,deployed} from './outposts.js'
import {drawScout} from './scouts.js'
import {cropMeshes} from './farm.js'

const {sin,cos,PI,abs,min,max,atan2}=Math
const dark=[39,53,62],iron=[76,94,98],trim=[198,217,209],gold=[255,191,44],glass=[88,192,218]
const khaki=[169,160,106],plank=[146,93,53],wood=[206,146,75],sand=[211,180,119],pine=[52,93,80]
const rows=[.38,1.46,2.54]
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
const deck=3.53,gunX=4.36,gunZ=3.43,axle=3.88
function tower(m,i,d,color){
 const x=2.59*d,z=-1.87
 for(const u of [-1,1])for(const v of [-1,1]){
   m.box(x+u*.98,deck/2,z+v*.953,.19,deck,.19,dark)
   m.box(x+u*.98,.38,z+v*.953,.31,.76,.31,iron)
 }
 for(const u of [-1,1]){
   m.box(x,1.7,z-.93,.13,3.75,.13,iron,0,0,.545*u)
   m.box(x+u,3.9,z,.127,.77,2.12,color)
   m.box(x+u,4.33,z,.165,.11,2.15,trim)
   m.box(x+.99*u,4.84,z-.97,.098,2.52,.098,dark)
   m.box(x+u*.841,5.48,z-.32,.089,1.44,.09,trim,1.03)
 }
 m.box(x,3.41,z,2.42,.24,2.38,iron)
 m.box(x,3.876,z-.996,2.04,.79,.143,iron)
 m.box(x,3.772,z+1.027,2.18,.5,.127,iron)
 m.box(x,4.081,z+1.027,2.22,.095,.17,gold)
 m.box(x,5.747,z-.411,2.54,.152,1.706,color,-.091)
 sign(m,x,3.769,z+1.118,i+1,color)
 // Ladder, telescopic radio mast and swallowtail pennant.
 for(const u of [-1,1])m.box(x-d*1.226,1.82,z+.42+u*.283,.073,3.52,.073,iron)
 for(let k=0;k<11;k++)m.box(x-d*1.226,.31+k*.301,z+.42,.089,.07,.635,trim)
 const pole=x+d*.93
 m.cone(pole,5.67,z-.973,.077,.038,1.891,7,trim)
 for(const h of [6.17,6.45])m.box(pole,h,z-.973,.745,.054,.065,dark)
 m.box(pole,7.55,z-.973,.096,.105,.096,[255,73,45])
 m.box(pole-.609*d,7.074,z-.976,1.182,.577,.053,color)
 for(const a of [-1,1])m.box(pole-.605*d,7.07+a*.082,z-.942,.42,.089,.043,gold,0,0,a*.435)
 // Gun locker under the deck, plus spare magazines in an olive case.
 m.box(x,.793,z+.136,1.743,1.485,.192,iron)
 for(const a of [-1,1])marksman(m,x+a*.692,z+.353)
 for(const a of [-1,1])m.box(x,.811+a*.419,z+.258,1.672,.08,.125,wood)
 m.box(x+d*.656,.327,-.364,.985,.482,.611,pine)
 m.box(x+d*.656,.588,-.364,1.06,.088,.681,khaki)
}
// Set the towers outside the patrol lanes and leave both loading bays clear.
function bastion(m,a,color){
 const x=gunX*a,z=gunZ
 m.box(x,1.48,z,.81,2.96,.85,dark)
 m.box(x,1.53,z+.44,.61,2.53,.09,iron)
 m.box(x+.43*a,1.53,z,.09,2.53,.61,iron)
 m.box(x,.28,z,.99,.56,1.03,iron)
 m.box(x,2.95,z,1.34,.47,1.28,iron)
 m.box(x,3.16,z,1.45,.14,1.42,color)
 m.box(x,3.27,z,1.38,.08,1.36,trim)
 for(const k of [-1,1]){
   m.box(x+.39*k,2.93,z+.659,.2,.14,.08,gold)
   m.box(x+.68*a,2.93,z+.37*k,.08,.14,.2,gold)
 }
 m.cone(x,3.31,z,.52,.42,.26,10,dark)
 m.cone(x,3.57,z,.43,.39,.09,10,gold)
 m.cone(x,3.66,z,.29,.29,.22,10,iron)
}
function fortress(m,i,color){
 const concrete=[133,149,149],steel=[56,73,83],white=[255,239,172]
 // Cast concrete panels with armoured caps, inspection slits and buttresses.
 for(const a of [-1,1]){
   const x=a*4.39
   m.box(x,1.18,0,.31,2.36,7.36,concrete)
   m.box(x,.34,0,.39,.67,7.38,steel)
   m.box(x,2.21,0,.34,.21,7.37,color)
   m.box(x,2.4,0,.43,.12,7.41,iron)
   for(let j=0;j<5;j++){
     const z=-3.59+j*1.72
     m.box(x,1.28,z,.49,2.56,.21,steel)
     m.box(x,2.52,z,.55,.12,.3,trim)
     if(j<4)m.box(x+a*.162,1.76,z+.86,.035,.17,.95,dark)
   }
   const u=a*2.64
   m.box(u,1.14,3.61,2.78,2.28,.32,concrete)
   m.box(u,.34,3.66,2.74,.68,.38,steel)
   m.box(u,2.21,3.61,2.81,.21,.46,iron)
   m.box(u,1.93,3.79,2.77,.24,.087,color)
   m.box(u,1.51,3.78,1.94,.19,.045,dark)
   for(const k of [-1,1]){
     m.box(u+k*.61,1.13,3.82,.13,2.24,.156,iron)
     m.box(u+k*.61,2.39,3.61,.56,.23,.44,concrete)
   }
   bastion(m,a,color)
 }
 m.box(0,1.3,-3.615,8.8,2.6,.27,concrete)
 m.box(0,2.6,-3.615,8.94,.18,.4,iron)
 for(let k=-2;k<=2;k++)m.box(k*1.76,1.38,-3.615,.24,2.76,.43,steel)
 // Recessed armoured gate with identification, marker lamps and chevrons.
 m.box(0,1.1,3.55,2.34,2.2,.14,dark)
 for(const a of [-1,1]){
   m.box(a*.561,1.07,3.68,1.045,2.05,.18,iron)
   for(const h of [.39,1.05,1.71])m.box(a*.561,h,3.81,.91,.51,.09,steel)
   m.box(a*.316,1.07,3.89,.645,.115,.06,gold,0,0,-a*.44)
   m.box(1.24*a,1.35,3.65,.38,2.7,.57,steel)
   m.box(a*1.24,2.17,3.96,.25,.47,.1,gold)
   m.box(a*.858,2.51,3.99,.59,.135,.087,white)
 }
 m.box(0,2.48,3.62,2.56,.45,.64,iron)
 m.box(0,2.73,3.62,3.05,.13,.83,color)
 sign(m,0,2.53,4.01,i+1,color)
}
export function baseMesh(i){
 const m=new MeshBuilder(),d=side(i),color=bases[i].color.map(c=>Math.round(c*255))
 m.box(0,-.107,0,8.96,.29,7.66,[126,128,88])
 m.box(.05,.049,-1,1.17,.052,5.28,[175,152,106])
 fortress(m,i,color)
 for(const z of rows){
   m.box(-2.31*d,.131,z,2.19,.166,.882,wood)
   m.box(-2.31*d,.206,z,2.06,.083,.773,[98,62,43])
 }
 // Two marked bays. Keep the centre path open for the gate sentry.
 for(const a of [-1,1]){
   const u=3.225*a
   m.box(u,.018,bayZ,4.38,.06,2.17,a===d?[145,136,105]:[115,134,113])
   if(a!==d){
     m.box(u,.057,bayZ,1.096,.016,.342,trim)
     m.box(u,.058,bayZ,.342,.016,1.096,trim)
   }
   for(const k of [-1,1]){
     m.box(u,.057,bayZ+k*.986,4.14,.016,.065,trim)
     m.box(u-2.044*a,.059,bayZ+k*.739,.085,.018,.532,trim)
   }
   for(const k of [-1,0,1])m.box(u-1.976*a,.115,bayZ+k*.286,.125,.14,.283,k?gold:iron)
 }
 cabin(m,i,d,color)
 tower(m,i,d,color)
 return {...m.build('camp_base'+i),radius:10.2}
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
 m.box(0,-.52,-.246,1.186,.156,1.586,iron)
 for(const d of [-1,1]){
   m.box(d*.436,-.902,-.443,.134,.147,1.178,dark,.742)
   m.box(d*.446,-.493,.476,.199,.125,.155,gold)
   m.box(d*.47,-.46,-.964,.14,.45,.142,iron)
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
 const hill=hillHardware(gun)
 for(const a of [-1,1]){
   gun.box(a*.53,.26,-.05,.149,.55,.92,dark)
   gun.box(a*.53,.39,.425,.133,.14,.051,gold)
   for(let k=0;k<3;k++)gun.box(a*.249,.254,.66+k*.17,.15,.15,.06,iron)
 }
 gun.box(0,.55,-.16,.38,.19,.42,iron)
 return [pivotHead(gun,'baseTurret'),...hill,drone.build('baseDrone'),rotor.build('baseRotor'),...pickupMeshes()]
}

function uniform(coat,hat,face,gun='gunViper'){
 return {coat:'coat'+coat,arm:'arm'+coat,cuff:'cuff'+coat,hat:'look'+hat,face:'trailFace'+face,scale:.837,gun}
}
const leaders=['Amber','Blue','Denim','Lime','Cloud','Rose','Beanie'].map((hat,i)=>uniform('Storm',hat,i%3))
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
 if(away<1)drawScout({x:x+2.105*d,y:y+.08,z:z+.53,yaw:d*(1.1+.28*sin(t)),s:t,
   member:team[0],phase:'work',prop:'trailRadio'},pose)
 if(away<2)drawScout({x:x+2.97*d,y:y+.08,z:z+.44,yaw:-d*1.16,s:t+.84,
   member:team[1],phase:'work',type:'kit',prop:'medkit'},pose)
 for(let k=max(away,2);k<team.length;k++){
   if(k===2&&recovering){
     drawScout({x:x+2.15*d,z:z-1.04,y:y+.08,s:t,member:team[k],yaw:.14,wounded:true},pose)
     continue
   }
   const pinned=q?.target===i&&q.contact?.slot===k&&now<releaseAt(q)+5500
   const p=pinned?trappedPost(q,now):perimeterPost(i,k,now)
   drawScout({...p,s:t+k,member:team[k],phase:'move',prop:pinned?'trailRadio':null},pose)
 }
}
function onSite(j,site,now,pose){
 for(let k=0;k<(j.size??1);k++){
   const p=j.contact&&j.road?responsePose(j,k,now):arrivalPose(j,site,k,now)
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
// Point both mounts at a gate raid, or just the near mount at walkers.
// One two-round pulse per target. A dry magazine never renders a flash.
function coverGate(pose,b,s,side,now,threat,raid){
 const x=b.x+side*gunX,z=b.z+gunZ,y=floor+b.h+axle,q=s.sweep
 let yaw=side*(.72+.55*sin(now*.00065+side+b.x)),pitch=-.09,kick=0
 if(threat){
   yaw=atan2(threat.u-x,threat.v-z)
   pitch=atan2(groundY(threat.u,threat.v)+.88-y,Math.hypot(threat.u-x,threat.v-z))
   const ms=threat.ms-3000-(side>0?160:0)
   if(ms>=0&&ms<150&&raid.scout?.spent>=(side>0?3:1))kick=1-ms/150
 }else if(q?.contact.side===side&&now<q.released){
   const age=now-q.at-2000,slot=max(0,Math.floor(age/700))
   const w=q.contact.pack[slot]
   if(w){
     const p=blockerPose(q,w,now),angle=atan2(p.x-x,p.z-z)
     const turn=angle-yaw,f=ramp((age+2000)/1500)
     yaw+=atan2(sin(turn),cos(turn))*f
     pitch=f*atan2(p.y+.89-y,Math.hypot(p.x-x,p.z-z))
     if(age>=0&&slot*2<q.spent)kick=max(0,1-age%700/160)
   }
 }
 const dx=sin(yaw)*cos(pitch),dy=sin(pitch),dz=cos(yaw)*cos(pitch)
 const recoil=.104*kick
 pose('baseTurret',x-recoil*dx,z-recoil*dz,yaw-PI/2,1,y-recoil*dy,pitch)
 if(kick>.1)for(const a of [-1,1]){
   const f=1.57-recoil
   pose('offd939',x+dx*f+a*.249*cos(yaw),z+dz*f-a*.249*sin(yaw),yaw,.19*kick,y+dy*f)
 }
}
export function drawOutposts(game,frustum,now,pose){
 drawPickups(game,frustum,now,pose)
 const j=game.rescue?.job
 if(j?.guest&&now>=j.arrival&&now<j.back){
   const c=districts[j.target]
   if(frustum.sees(c.x,c.y+1,c.z+5,4.1))onSite(j,c,now,pose)
 }
 for(const [i,b] of bases.entries()){
   const {x,z}=b,y=floor+b.h,d=side(i)
   if(!frustum.sees(x,y+1.95,z,9.5))continue
   const s=game.outposts?.[i]
   if(!s)continue
   const t=now*.001+7.33*i,raid=game.guard.raid?.sector===i?game.guard.raid:null
   const threat=raid&&perimeterThreat(raid,s,now,x,z,pose)
   for(const a of [-1,1])coverGate(pose,b,s,a,now,threat,raid)
   if(s.order!==1)aircraft(pose,x+2.59*d,y+.296,z-2.394,t,0)
   else if(!raid)aircraft(pose,x+3.27*sin(t*.44),y+4.64+.283*sin(t*2),z+2.13+1.32*cos(t*.44),t,t*.44+1.57)
   for(let k=-1;k<=1;k++)pose('gunViper',x+2.59*d+k*.384,z-1.462,0,.945,y+.64,1.49)
   readyUnit(i,deployed(j,i,now),t,pose,s.wounded?.until>now,now,j?.contact&&j.target===i?j:s.sweep)
   if(visiting(j,i,now))onSite(j,b,now,pose)
   const radio=!!s.sweep||now-s.since<7000&&s.since>s.joined||t%19<4
   drawScout({x:x+2.59*d,z:z-1.701,y:y+deck,yaw:-.27*d+.69*sin(t*.54),s:t,member:leaders[i],
     phase:'work',prop:radio?'trailRadio':'binoculars'},pose)
   // A continuous oval leaves the worker's aisle, gate and gun platform clear.
   const cycle=t*.568,px=x+d*(.633+.385*sin(cycle)),pz=z+.24+1.14*cos(cycle)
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
