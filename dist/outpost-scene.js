import {responsePose} from './relief-scene.js'
import {perimeterPost,trappedPost,releaseAt} from './perimeter.js'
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
function tower(m,i,d,color){
 const x=2.59*d,z=-1.87
 for(const u of [-1,1])for(const v of [-1,1])m.box(x+u*.98,1.05,z+v*.953,.158,2.25,.16,dark)
 for(const u of [-1,1]){
   m.box(x,1.1,z-.93,.13,2.72,.13,iron,0,0,.773*u)
   m.box(x+u,2.58,z,.127,.77,2.12,color)
   m.box(x+u,3.01,z,.165,.11,2.15,trim)
   m.box(x+.99*u,3.52,z-.97,.098,2.52,.098,dark)
   m.box(x+u*.841,4.16,z-.32,.089,1.44,.09,trim,1.03)
 }
 m.box(x,2.09,z,2.42,.24,2.38,iron)
 m.box(x,2.556,z-.996,2.04,.79,.143,iron)
 m.box(x,2.452,z+1.027,2.18,.5,.127,iron)
 m.box(x,2.761,z+1.027,2.22,.095,.17,gold)
 m.box(x,4.427,z-.411,2.54,.152,1.706,color,-.091)
 sign(m,x,2.449,z+1.118,i+1,color)
 // Ladder, telescopic radio mast and swallowtail pennant.
 for(const u of [-1,1])m.box(x-d*1.226,1.21,z+.42+u*.283,.073,2.38,.073,iron)
 for(let k=0;k<7;k++)m.box(x-d*1.226,.31+k*.301,z+.42,.089,.07,.635,trim)
 const pole=x+d*.93
 m.cone(pole,4.35,z-.973,.077,.038,1.891,7,trim)
 for(const h of [4.85,5.13])m.box(pole,h,z-.973,.745,.054,.065,dark)
 m.box(pole,6.23,z-.973,.096,.105,.096,[255,73,45])
 m.box(pole-.609*d,5.754,z-.976,1.182,.577,.053,color)
 for(const a of [-1,1])m.box(pole-.605*d,5.75+a*.082,z-.942,.42,.089,.043,gold,0,0,a*.435)
 // Gun locker under the deck, plus spare magazines in an olive case.
 m.box(x,.793,z+.136,1.743,1.485,.192,iron)
 for(const a of [-1,1])marksman(m,x+a*.692,z+.353)
 for(const a of [-1,1])m.box(x,.811+a*.419,z+.258,1.672,.08,.125,wood)
 m.box(x+d*.656,.327,-.364,.985,.482,.611,pine)
 m.box(x+d*.656,.588,-.364,1.06,.088,.681,khaki)
}
export function baseMesh(i){
 const m=new MeshBuilder(),d=side(i),color=bases[i].color.map(c=>Math.round(c*255))
 m.box(0,-.107,0,8.96,.29,7.66,[126,128,88])
 m.box(.05,.049,-1,1.17,.052,5.28,[175,152,106])
 for(const a of [-1,1]){
   m.box(4.356*a,.437,0,.162,.836,7.45,iron)
   m.box(4.356*a,.887,0,.2,.093,7.45,khaki)
   for(let j=-3;j<=3;j++)m.box(a*4.352,.56,j*1.176,.193,1.17,.189,dark)
   for(const j of [-1,1])m.box(3.32*a,.578,j*3.61,1.91,1.097,.277,color)
   for(const j of [-1,1])m.box((2.99+j*1.29)*a,.597,3.59,.183,1.15,.306,dark)
   // Face the low front wall with staggered sandbags.
   for(let j=0;j<3;j++)for(let k=0;k<4;k++)
     m.box(a*(1.316+.831*k+(j%2)*.13),.21+j*.292,3.52,.796,.272,.482,j===1?khaki:sand)
 }
 m.box(0,.49,-3.617,8.746,.936,.161,iron)
 m.box(0,.477,3.571,2,.879,.16,dark)
 for(let j=-3;j<=3;j++)m.box(.262*j,.49,3.687,.225,.751,.077,iron)
 m.box(0,.931,3.6,1.99,.084,.226,gold)
 for(const a of [-1,1]){
   m.box(a*1.021,.672,3.574,.175,1.347,.26,dark)
   m.box(a*1.021,1.36,3.574,.135,.116,.172,gold)
 }
 for(const z of rows){
   m.box(-2.555*d,.131,z,2.72,.166,.882,wood)
   m.box(-2.555*d,.206,z,2.59,.083,.773,[98,62,43])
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
 for(const [h,r] of [[.04,.764],[.268,.534],[.78,.354]])m.cone(2.71*d,h,2.366,r,r,h===.268?.532:.234,10,h===.268?iron:dark)
 return {...m.build('camp_base'+i),radius:9.33}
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
function hillHardware(gun){
 const head=gun.build('hillTwin')
 for(const v of [head.positions,head.normals]){
   for(let k=0;k<v.length;k+=3){
     const x=v[k];v[k]=v[k+2];v[k+2]=-x
     if(v===head.positions)v[k+1]-=.254
   }
 }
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
 return [gun.build('baseTurret'),...hillHardware(gun),drone.build('baseDrone'),rotor.build('baseRotor'),...pickupMeshes()]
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
 if(away<2)drawScout({x:x+3.57*d,y:y+.08,z:z+.656,yaw:-d*1.16,s:t+.84,
   member:team[1],phase:'work',type:'kit',prop:'medkit'},pose)
 for(let k=max(away,2);k<team.length;k++){
   if(k===2&&recovering){
     drawScout({x:x+2.15*d,z:z-1.04,y:y+.08,s:t,member:team[k],yaw:.14,wounded:true},pose)
     continue
   }
   const pinned=q?.target===i&&q.contact?.slot===k&&now<releaseAt(q)+5500
   const p=pinned?trappedPost(q,now):perimeterPost(i,k,now)
   drawScout({...p,s:t+k,member:team[k],phase:'move',prop:pinned?'trailRadio':k===2?'box':null},pose)
 }
}
const fieldKit=['trailRadio','medkit','box',null]
function onSite(j,site,now,pose){
 const {x,z}=site,t=(now-j.arrival)*.001,left=(j.back-now)*.001
 const f=min(1,t/1.4,left/1.4),walk=1-f,team=squads[j.source]
 for(let k=0;k<(j.size??1);k++){
   if(j.contact&&j.road){
     drawScout({...responsePose(j,k,now),member:team[k]},pose)
     continue
   }
   const side=k%2?1:-1,u=x+side*(k<2?1.38:2.93)
   const v=z+(j.guest?4.75:4.46)+walk*.34+(k>1?.08:0)
   const a=PI+side*(k<2?.34:.7)+(k===3?-2.24:0)
   const face=left<1.4?a+PI*walk:a
   drawScout({x:u,z:v,y:groundY(u,v),yaw:face,s:t+k,member:team[k],
     step:sin(t*9+k)*walk,phase:walk||k===3?'move':'work',
     type:k===1?'medic':null,prop:fieldKit[k]},pose)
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
export function drawOutposts(game,frustum,now,pose){
 drawPickups(game,frustum,now,pose)
 const j=game.rescue?.job
 if(j?.guest&&now>=j.arrival&&now<j.back){
   const c=districts[j.target]
   if(frustum.sees(c.x,c.y+1,c.z+5,4.1))onSite(j,c,now,pose)
 }
 for(const [i,b] of bases.entries()){
   const {x,z}=b,y=floor+b.h,d=side(i)
   if(!frustum.sees(x,y+1.24,z,7.48))continue
   const s=game.outposts?.[i]
   if(!s)continue
   const t=now*.001+7.33*i,raid=game.guard.raid?.sector===i?game.guard.raid:null
   const threat=raid&&perimeterThreat(raid,s,now,x,z,pose)
   const firing=threat&&raid.scout?.spent>0&&threat.ms>=3000&&threat.ms<3460
   const kick=firing?.5+.5*cos((threat.ms-3000)*.053):0
   const tx=x+2.71*d,tz=z+2.366,aim=threat?atan2(threat.u-tx,threat.v-tz):sin(t*.54)*.94
   pose('baseTurret',tx-.074*kick*sin(aim),tz-.074*kick*cos(aim),aim,1,y+1.011)
   if(kick>.35)for(const k of [-1,1])pose('offd939',tx+1.52*sin(aim)+k*.249*cos(aim),tz+1.52*cos(aim)-k*.249*sin(aim),aim,.176*kick,y+1.269)
   if(s.order!==1)aircraft(pose,x+2.59*d,y+.296,z-2.394,t,0)
   else if(!raid)aircraft(pose,x+3.27*sin(t*.44),y+4.64+.283*sin(t*2),z+2.13+1.32*cos(t*.44),t,t*.44+1.57)
   for(let k=-1;k<=1;k++)pose('gunViper',x+2.59*d+k*.384,z-1.462,0,.945,y+.64,1.49)
   const r=game.rescue
   readyUnit(i,deployed(j,i,now),t,pose,s.wounded?.until>now,now,j?.contact?j:r?.call?.contact?r.call:r?.clearing)
   if(visiting(j,i,now))onSite(j,b,now,pose)
   const radio=game.rescue?.call?.target===i||now-s.since<7000&&s.since>s.joined||t%19<4
   drawScout({x:x+2.59*d,z:z-1.701,y:y+2.213,yaw:-.27*d+.69*sin(t*.54),s:t,member:leaders[i],
     phase:'work',prop:radio?'trailRadio':'binoculars'},pose)
   // A continuous oval leaves the worker's aisle, gate and gun platform clear.
   const cycle=t*.568,px=x+d*(.633+.385*sin(cycle)),pz=z+.24+1.14*cos(cycle)
   drawScout({x:px,y:y+.08,z:pz,yaw:threat?atan2(threat.u-px,threat.v-pz):atan2(d*.385*cos(cycle),-1.14*sin(cycle)),
     member:soldier,s:t,step:sin(t*8),phase:'move'},pose)
   const gx=x+.72*d,gz=z+2.88
   drawScout({x:gx,y:y+.08,z:gz,yaw:threat?atan2(threat.u-gx,threat.v-gz):.54*sin(t*.91),s:t,
     member:sentry,phase:'guard',ready:true},pose)
   const work=t*(s.order===2?.423:.283),wz=z+1.46+1.113*sin(work)
   const watering=abs(cos(work))<.74
   drawScout({x:x-.677*d,y:y+.073,z:wz,yaw:-d*1.571,member:gardener,s:t,step:watering?0:.58*cos(t*7),
     phase:watering?'work':'move',prop:'wateringCan',type:'water'},pose)
   if(watering)for(let k=0;k<4;k++){
     const f=(t*1.87+k*.25)%1
     pose('o49c8cf',x-d*(1.31+.29*f),wz+.29*d,0,.037,y+.663-.444*f*f,0,.067)
   }
   for(const [j,bed] of fieldState(s,now).entries())for(let k=-1;k<=1;k++){
     const size=.329+.518*bed.progress
     pose(bed.progress<.18?'sprout':cropMeshes[bed.id],x-2.555*d+k*.742,z+rows[j],k*.769,size,y+.247)
   }
 }
}
