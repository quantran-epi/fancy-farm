import {roadPose} from './station-roads.js'
// The crew cab faces local +X. Only the painted panels and roof number
// differ between stations. Share the chassis and rotating wheels in WASM.
import {districts} from './frontier.js'
import {MeshBuilder} from './landscape.js'
import {bases} from './outpost-sites.js'
import {floor,sites,bayZ} from './highlands.js'
const {cos,sin,PI,min,max}=Math
const ink=[32,43,51],rubber=[36,39,50],steel=[119,149,158],light=[227,236,224]
const white=[255,248,213],glass=[60,117,146],sky=[118,196,205],gold=[255,178,43],red=[234,58,45]
const axle=1.15,radius=.374
function wheel(){
 const m=new MeshBuilder()
 function drum(r,w,paint,n){
   const at=(a,z)=>[r*cos(a),r*sin(a),z]
   for(let k=0;k<n;k++){
     const a=k*2*PI/n,b=(k+1)*2*PI/n
     m.quad(at(a,-w),at(b,-w),at(b,w),at(a,w),paint)
     m.tri([0,0,w],at(a,w),at(b,w),paint)
     m.tri([0,0,-w],at(b,-w),at(a,-w),paint)
   }
 }
 drum(radius,.136,rubber,16)
 drum(.239,.143,steel,12)
 drum(.17,.148,ink,10)
 drum(.083,.166,gold,8)
 for(const s of [-1,1])for(let k=0;k<5;k++){
   const a=k*2*PI/5
   m.box(.15*cos(a),.15*sin(a),s*.156,.152,.041,.018,light,0,0,a)
 }
 return m.build('pickupWheel')
}
function chassis(){
 const m=new MeshBuilder()
 m.box(0,.017,0,3.28,.018,1.47,[80,73,59])
 m.box(0,.414,0,3.54,.214,1.212,ink)
 m.box(-1.17,.639,0,1.35,.18,1.34,steel)
 m.box(-1.17,.742,0,1.24,.04,1.18,ink)
 for(let k=-2;k<=2;k++)m.box(-1.17,.768,k*.195,1.19,.028,.046,steel)
 // A raked windscreen and four separate side windows.
 m.box(.265,1.293,0,1.293,.576,1.287,ink)
 m.box(1.015,1.299,0,.07,.566,1.194,sky,0,0,.442)
 m.box(-.402,1.278,0,.052,.412,1.1,glass)
 for(const s of [-1,1]){
   for(const x of [-.044,.597]){
     m.box(x,1.31,s*.657,.547,.404,.035,glass)
     m.box(x,1.454,s*.678,.533,.083,.016,sky)
     m.box(x-.153,.963,s*.736,.154,.039,.028,ink)
   }
   m.box(.246,.835,s*.724,.019,.421,.023,ink)
   m.box(.871,1.214,s*.779,.044,.048,.27,ink)
   m.box(.913,1.265,s*.866,.161,.142,.104,steel)
   m.box(.913,1.265,s*.866,.174,.088,.119,ink)
   m.box(0,.436,s*.727,1.2,.088,.154,steel)
   m.box(-1.198,1.036,s*.659,1.26,.062,.13,ink)
   m.box(-.553,1.259,s*.623,.085,.498,.069,ink)
   m.box(-.692,1.211,s*.623,.078,.443,.076,ink,0,0,-.566)
   for(const x of [-axle,axle]){
     m.box(x,.743,s*.693,.723,.093,.196,ink)
     for(const d of [-1,1])m.box(x+d*.378,.606,s*.695,.083,.367,.191,ink,0,0,d*.496)
   }
   m.box(1.825,.87,s*.512,.076,.19,.309,white)
   m.box(1.839,.727,s*.561,.07,.067,.184,gold)
   m.box(-1.844,.817,s*.547,.081,.32,.156,red)
   m.box(-1.891,.844,s*.547,.021,.063,.144,light)
   m.box(1.887,.493,s*.481,.078,.102,.162,white)
 }
 m.box(-.55,1.495,0,.104,.085,1.312,ink)
 m.box(.25,1.608,0,1.388,.094,1.407,white)
 m.box(.848,1.695,0,.115,.085,1.087,ink)
 for(let k=-2;k<=2;k++)m.box(.858,1.747,k*.205,.139,.104,.161,k?white:gold)
 for(const s of [-1,1]){
   m.box(1.821*s,.47,0,.15,.199,1.54,ink)
   m.box(1.903*s,.463,0,.043,.133,.78,steel)
   m.box(1.929*s,.462,0,.024,.084,.289,gold)
 }
 m.box(1.816,.828,0,.079,.321,.707,ink)
 for(let k=-1;k<=1;k++)m.box(1.858,.831+k*.082,0,.022,.03,.654,steel)
 m.box(-1.867,.922,0,.042,.062,.356,ink)
 return m.build('pickupBody')
}
function paint(b,i){
 const m=new MeshBuilder(),coat=b.color.map(v=>Math.round(v*255))
 m.box(.682,.79,0,2.231,.535,1.413,coat)
 m.box(1.406,1.076,0,.752,.081,1.393,coat)
 m.box(-1.769,.82,0,.139,.412,1.402,coat)
 for(const s of [-1,1]){
   m.box(-1.164,.797,s*.655,1.272,.436,.119,coat)
   m.box(-.38,1.299,s*.641,.096,.591,.088,coat)
   m.box(1.015,1.307,s*.632,.083,.606,.079,coat,0,0,.442)
 }
 // Read the unit number from above, even with the cab facing away.
 const mask=['','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc'][i+1]
 const d=b.driveSide
 for(const [key,x,z] of [['a',0,-1],['b',1,-.5],['c',1,.5],['d',0,1],['e',-1,.5],['f',-1,-.5],['g',0,0]])
   if(mask.includes(key))m.box(.158+d*x*.242,1.666,d*z*.456,x?.114:.555,.022,x?.463:.101,coat)
 return m.build('pickupPaint'+i)
}
function loadBed(){
 const m=new MeshBuilder()
 m.box(0,.145,0,.924,.299,.964,[142,104,60])
 m.box(0,.331,0,.983,.1,1.014,[215,161,81])
 for(const s of [-1,1])m.box(s*.314,.235,0,.093,.361,1.037,ink)
 m.box(0,.4,0,.413,.069,.544,red)
 m.box(0,.44,0,.289,.021,.095,white)
 m.box(0,.44,0,.095,.021,.351,white)
 return m.build('pickupCargo')
}
export const pickupMeshes=()=>[chassis(),wheel(),loadBed(),...bases.map(paint)]

// Preserve parking-lane timing for legacy saves and guest deliveries.
const rollTime=3400,parkedX=3.225
export function truckPose(i,j,t){
 if(j?.support?.source===i)j=j.support
 const active=j?.truck===i&&j.source===i&&j.start<=t&&t<j.end
 if(active&&j.road)return roadPose(j,t)
 let at=bases[i],side=at.driveSide,offset=parkedX,position=0,visiting=false
 if(active){
   const home=min(t-j.start,j.end-t)
   if(home<rollTime)position=home/rollTime
   else{
     const away=max(j.arrival-t,t-j.back,0)
     if(away>=rollTime||j.preArrival)return null
     visiting=true
     at=j.operation&&j.target>=sites.length?{...districts[j.target],h:districts[j.target].y-floor,driveSide:1}:(j.guest?sites:bases)[j.target]
     side=j.guest?at.driveSide:-at.driveSide
     if(j.guest)offset=4.45
     position=away/rollTime
   }
 }
 const run=((visiting?9.01:10.9)-offset)*position*position
 const facing=visiting?-side:side
 return {x:at.x+side*(offset+run),z:at.z+bayZ,y:floor+at.h+(visiting&&j.guest?0:.058*max(0,1-run/2)),a:facing===1?0:PI,
   spin:(visiting?run:-run)/radius,active,visiting,cargo:active&&(t<j.arrival||t>=j.back)}
}
export function drawPickups(g,frustum,t,pose){
 for(let i=0;i<bases.length;i++){
   const p=truckPose(i,g.rescue?.job,t)
   if(!p||!frustum.sees(p.x,p.y+.87,p.z,2.27))continue
   const {x,y,z,a,spin,active,cargo,pitch=0}=p
   const part=(key,along,up,side,size=1,roll=0)=>{
     const dx=along*cos(pitch)-up*sin(pitch)
     pose(key,x+dx*cos(a)+side*sin(a),z-dx*sin(a)+side*cos(a),a,size,y+along*sin(pitch)+up*cos(pitch),pitch+roll)
   }
   part('pickupBody',0,0,0)
   part('pickupPaint'+i,0,0,0)
   for(const u of [-axle,axle])for(const v of [-.719,.719])part('pickupWheel',u,radius,v,1,spin)
   if(cargo)part('pickupCargo',-1.137,.782,0)
   if(active)part('offd939',.864,1.806,0,.077+.059*(.5+.5*sin(.008*t)))
 }
}
