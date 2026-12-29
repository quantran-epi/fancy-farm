// Camp models use local metres. Positive Z points to the working gate.
// Keep the central path and the story prop at (+1.982, +1.397) clear.
import {MeshBuilder} from './landscape.js'
import {sites,floor} from './highlands.js'

const {sin,cos,PI,hypot}=Math
const cocoa=[99,56,38],timber=[151,84,48],pine=[208,143,79],cream=[255,237,185]
const shadow=[43,47,56],iron=[78,93,103],steel=[166,188,190],glass=[94,181,202]
const sun=[255,190,45],brick=[193,66,40],leaf=[65,127,75],jade=[32,132,128]
const white=[244,248,235],berry=[222,65,75],night=[56,80,109],lilac=[132,120,187]

// Cylinders perpendicular to the facade, for the wheels, clock and dish.
function wheel(m,x,y,z,r,depth,color,n=12,tip=r){
 const point=(a,d,R)=>[x+R*cos(a),y+R*sin(a),z+d]
 for(let i=0;i<n;i++){
   const a=i*2*PI/n,b=(i+1)*2*PI/n,p=point(a,0,r),q=point(b,0,r)
   const u=point(a,depth,tip),v=point(b,depth,tip)
   m.quad(p,q,v,u,color)
   m.tri([x,y,z+depth],u,v,color)
   m.tri([x,y,z],q,p,color)
 }
}
function roof(m,x,y,z,width,depth,rise,paint,trim){
 const pitch=Math.atan2(rise,depth/2),run=hypot(depth/2,rise)
 for(const s of [-1,1]){
   m.box(x,y+rise*.5,z+s*depth*.25,width,.13,run,paint,s*pitch)
   m.box(x,y,z+s*depth*.5,width+.06,.16,.11,trim)
   for(const end of [-1,1]){
     m.box(x+end*width*.5,y+rise*.5,z+s*depth*.25,.1,.17,run+.09,trim,s*pitch)
   }
 }
 m.box(x,y+rise+.06,z,width+.17,.16,.17,trim)
}
function windowPane(m,x,y,z,w,h){
 m.box(x,y,z,w+.13,h+.15,.1,cocoa)
 m.box(x,y,z+.05,w,h,.063,glass)
 m.box(x,y,z+.09,.05,h,.05,cream)
 m.box(x,y,z+.09,w,.05,.05,cream)
 m.box(x,y-h*.55,z+.095,w+.2,.065,.17,pine)
}
function barrel(m,x,z,r,h,color){
 m.cone(x,0,z,r,r,h,10,color)
 for(const y of [.09,h-.12])m.cone(x,y,z,r+.015,r+.015,.065,10,shadow)
 m.blob(x,h,z,r,.046,r,10,2,steel)
}
function steps(m,x,z,count,w){
 for(let j=0;j<count;j++){
   const h=(count-j)*.15
   m.box(x,h/2,z+j*.195,w,h,.2,j%2?pine:timber)
 }
}
function line(m,x1,y1,x2,y2,z,size,color){
 m.box((x1+x2)*.5,(y1+y2)*.5,z,hypot(x2-x1,y2-y1),size,size,color,0,0,Math.atan2(y2-y1,x2-x1))
}

// School kitchen. The sheltered serving hatch faces the children’s benches.
function mess(m){
 const x=-.64
 m.box(x,.19,-1.92,3.72,.51,2.29,iron)
 m.box(x,1.16,-2.04,3.57,1.67,1.94,[243,173,62])
 m.box(x,1.31,-1.025,3.15,1.25,.12,cocoa)
 m.box(x,1.24,-.93,2.94,1.08,.12,[81,53,34])
 for(let i=0;i<5;i++){
   m.box(x-.96+i*.463,1.52,-.826,.055,.24,.055,pine)
   m.blob(x-.96+i*.463,1.336,-.826,.097,.15,.079,6,3,i%2?brick:sun)
 }
 m.box(x,.674,-.83,3.52,.18,.64,pine)
 for(let i=0;i<7;i++){
   const u=x-1.34+i*.45
   m.cone(u,.77,-.706,.09,.176,.138,8,white)
   m.blob(u,.907,-.706,.137,.058,.137,6,3,cream)
 }
 roof(m,x,2,-1.94,3.98,2.62,.824,brick,[245,126,47])
 for(let i=0;i<9;i++){
   m.box(x-1.77+.441*i,2.16,-.95,.43,.084,.83,i%2?cream:sun,.556)
   m.box(x-1.77+.441*i,1.846,-.603,.43,.22,.093,i%2?cream:brick)
 }
 m.box(-1.84,2.888,-2.19,.47,1.19,.49,[154,69,48])
 for(const y of [3.06,3.39])m.box(-1.84,y,-2.19,.57,.14,.57,cream)
 m.box(-1.84,3.48,-2.19,.34,.04,.34,shadow)
 // Little schoolhouse wing and a working clock above the blackboard.
 m.box(2.087,1.14,-2.04,1.38,2.32,1.95,cream)
 m.box(2.087,1.32,-1,1.3,1.08,.14,[37,93,72])
 for(let i=0;i<3;i++)m.box(1.97,1.57-i*.2,-.917,.78-i*.16,.036,.04,white)
 m.box(2.087,.765,-.94,1.41,.078,.32,pine)
 roof(m,2.087,2.44,-2,1.734,2.34,.786,brick,sun)
 wheel(m,2.087,2.106,-.937,.42,.125,cocoa)
 wheel(m,2.087,2.106,-.805,.336,.052,cream)
 line(m,2.087,2.106,2.087,2.32,-.732,.049,cocoa)
 line(m,2.087,2.106,2.263,2.02,-.732,.049,cocoa)
 for(const z of [.46,1.21]){
   m.box(-2.21,.389,z,.88,.113,.33,pine)
   for(const x of [-2.54,-1.88])m.box(x,.2,z,.12,.4,.25,cocoa)
 }
}

// Rangers reuse tree trunks as legs. The drinking-water tank is uphill.
function ranger(m){
 const moss=[53,127,86],bark=[113,64,36]
 for(const x of [-2.36,-.1])for(const z of [-2.89,-.96]){
   m.cone(x,-.1,z,.18,.125,3.55,7,bark)
   m.cone(x,.03,z,.255,.22,.31,7,iron)
 }
 for(const z of [-2.83,-1.02]){
   line(m,-2.33,.34,-.12,1.94,z,.129,pine)
   line(m,-2.33,1.94,-.12,.34,z+.05,.129,timber)
 }
 m.box(-1.23,2,-1.961,2.99,.19,2.56,timber)
 m.box(-1.24,2.54,-2.38,2.35,1.04,1.33,pine)
 windowPane(m,-1.24,2.83,-1.697,1.974,.49)
 m.box(-1.23,2.506,-.787,2.945,.098,.114,cream)
 for(let j=0;j<7;j++)m.box(-2.6+j*.456,2.284,-.787,.068,.47,.068,pine)
 roof(m,-1.23,3.31,-1.962,3.16,2.55,.94,moss,[36,85,71])
 for(const x of [-.79,-.24])m.box(x,1.02,-.481,.084,2.18,.1,cocoa,-.286)
 for(let j=0;j<8;j++)m.box(-.515,.146+j*.253,-.219-j*.074,.664,.067,.093,pine)
 for(const [x,z,h] of [[.91,-2.91,3.69],[2.56,-2.47,4.81],[2.746,-.86,2.74]]){
   m.cone(x,0,z,.123,.093,h*.48,7,bark)
   for(let j=0;j<3;j++)m.cone(x,h*(.26+j*.17),z,h*(.206-j*.037),.014,h*.4,8,[33+17*j,100+24*j,72+4*j])
 }
 m.cone(1.51,0,-1.224,.752,.803,1.17,12,[95,128,122])
 for(let j=0;j<3;j++)m.cone(1.51,.1+j*.48,-1.224,.82,.82,.089,12,iron)
 m.blob(1.51,1.142,-1.224,.73,.089,.73,12,2,[74,192,213])
 m.box(1.021,1.695,-1.28,1.22,.13,.16,steel)
 m.box(.482,.873,-1.28,.15,1.75,.16,steel)
 m.box(1.55,1.463,-1.28,.056,.431,.056,glass)
 for(const h of [.93,1.45])m.box(-2.37,h,-.963,.37,.139,.371,[80,201,149])
}

// An open repair bay salvaged from the stranded convoy at the west lake.
function workshop(m){
 const rust=[164,63,35],paint=[45,133,175]
 m.box(0,.019,-1.923,5.631,.124,2.61,[113,108,97])
 m.box(.907,1.036,-2.875,3.561,2.005,.193,rust)
 for(const x of [-.809,2.535])for(const z of [-2.8,-.646]){
   m.box(x,1.117,z,.165,2.244,.165,iron)
   for(let j=0;j<4;j++)m.box(x,.259+.178*j,z,.198,.17,.198,j%2?shadow:sun)
 }
 for(let j=0;j<14;j++)m.box(-.887+j*.281,2.27,-2.006,.284,.112,2.318,j%3?rust:brick,.13)
 m.box(.943,2.137,-.799,3.97,.162,.115,steel)
 // A cut-down recovery truck, parked side-on.
 m.box(.812,.504,-1.553,3.09,.328,1.065,shadow)
 m.box(.185,.814,-1.583,1.933,.439,1.073,paint)
 m.box(1.687,1.101,-1.577,.935,1.084,1.047,paint)
 m.box(1.674,1.373,-1.033,.682,.431,.042,glass)
 m.box(1.694,1.684,-1.553,1.05,.135,1.157,cream)
 for(const x of [-.114,1.832]){
   wheel(m,x,.463,-1.284,.396,.409,shadow)
   wheel(m,x,.463,-.851,.183,.055,steel)
 }
 m.box(.242,1.11,-1.624,1.67,.105,.914,pine)
 // Braced hoist, suspended pulley and a striped safety stop.
 for(const z of [-2.43,-1.11]){
   line(m,-2.72,.07,-2.065,3.54,z,.163,sun)
   line(m,-1.413,.07,-2.065,3.54,z,.163,sun)
   m.box(-2.065,1.121,z,1,.121,.169,iron)
 }
 m.box(-2.06,3.547,-1.489,.327,.318,2.851,sun)
 line(m,-2.11,3.397,-2.11,1.901,-.224,.045,shadow)
 wheel(m,-2.11,1.891,-.24,.199,.211,shadow)
 wheel(m,-2.11,1.891,-.022,.109,.045,sun)
 m.box(-2.11,1.624,-.112,.08,.235,.113,iron)
 m.box(-2.208,1.504,-.112,.241,.082,.113,iron)
 barrel(m,-2.561,.589,.282,.709,brick)
 barrel(m,-2.366,1.313,.324,.843,iron)
}

// Arched canvas ward, raised floor and divided triage bay on the damp shore.
function infirmary(m){
 const mint=[94,194,177],deep=[29,112,113]
 for(const x of [-2.61,.2,2.423])for(const z of [-2.84,-.766])m.box(x,.17,z,.23,.548,.23,cocoa)
 m.box(0,.391,-1.917,5.523,.189,2.488,timber)
 steps(m,-1.161,-.595,3,1.111)
 const x=-1.089,y=1.542,z=-1.927,r=1.467
 m.box(x,1.04,z,2*r,1.121,2.23,mint)
 for(let j=0;j<10;j++){
   const a=PI*j/10,b=PI*(j+1)/10
   const point=(theta,d)=>[x+r*cos(theta),y+r*sin(theta),z+d]
   const edge=point(a,1.197),next=point(b,1.197)
   m.quad(edge,next,point(b,-1.197),point(a,-1.197),j%2?white:[217,240,223])
   m.tri([x,y-.02,z+1.197],edge,next,white)
   m.tri([x,y-.02,z-1.197],point(b,-1.197),point(a,-1.197),mint)
   line(m,edge[0],edge[1],next[0],next[1],z+1.22,.092,deep)
 }
 m.box(x,1.115,-.762,1.027,1.278,.16,[25,78,85])
 m.box(x,1.787,-.663,1.432,.118,.342,deep)
 for(const side of [-1,1])m.box(x+.646*side,1.118,-.619,.318,1.24,.111,white,0,0,.146*side)
 // Medical sign in the camp's own colours.
 m.box(x,2.375,-.671,.267,.841,.104,jade)
 m.box(x,2.375,-.666,.848,.259,.11,jade)
 for(const u of [.64,2.593])for(const v of [-2.797,-.765])m.box(u,1.237,v,.083,1.774,.083,steel)
 m.box(1.618,2.218,-2.041,2.249,.131,1.921,deep,.095)
 for(const v of [-2.398,-1.301]){
   m.box(1.631,.694,v,1.763,.13,.625,iron)
   m.box(1.634,.814,v,1.744,.128,.619,white)
   m.box(1.142,.902,v,.784,.093,.636,mint)
   m.box(2.296,.976,v,.303,.142,.533,cream)
 }
 m.box(2.496,1.42,-.677,.063,1.724,.061,steel)
 m.box(2.362,2.183,-.677,.316,.067,.063,steel)
 m.box(2.237,1.862,-.677,.203,.489,.128,glass)
 for(let j=0;j<5;j++)m.box(-2.113+j*.443,.03,1.298,.372,.092,.563,pine)
}

// A relay cabin and a faceted receiving dish on the windy southern ridge.
function relay(m){
 const navy=[55,65,108]
 m.box(.83,.243,-1.906,3.43,.539,2.124,iron)
 m.box(.83,1.248,-1.941,3.33,1.655,2.137,lilac)
 for(let i=0;i<9;i++)m.box(-.751+.386*i,1.229,-.864,.062,1.55,.067,night)
 m.box(.131,1.13,-.761,.906,1.501,.17,navy)
 m.box(.104,1.357,-.642,.62,.46,.059,glass)
 windowPane(m,1.548,1.378,-.741,1.301,.782)
 steps(m,.124,-.615,2,.947)
 m.box(.833,2.101,-1.947,3.772,.205,2.457,cream)
 // Segmented cells of the relay team's own solar collector.
 for(let j=0;j<2;j++){
   const x=.033+1.619*j
   m.box(x,2.639,-1.88,1.562,.083,1.739,steel,.425)
   for(let u=0;u<4;u++)for(let v=0;v<4;v++)
     m.box(x+(u-1.5)*.373,2.688-(v-1.5)*.174,-1.867+(v-1.5)*.382,.344,.034,.388,(u+v)%3?night:navy,.425)
   for(const k of [-1,1])m.box(x+k*.639,2.549,-2.478,.089,.716,.093,iron)
 }
 m.cone(-1.857,0,-1.788,.531,.18,2.41,9,iron)
 const point=(a,r)=>{
   const u=r*cos(a),v=r*sin(a),h=.347*r*r
   return [-1.857+u,2.716+.75*v+.661*h,-1.788-.661*v+.75*h]
 }
 for(let j=0;j<16;j++){
   const a=PI*j/8,b=PI*(j+1)/8
   for(let ring=0;ring<3;ring++){
     const r=.013+ring*.38,R=r+.38
     const p=point(a,r),q=point(a,R),u=point(b,R),v=point(b,r)
     m.quad(p,q,u,v,j%2?white:[197,219,232])
     m.quad(v,u,q,p,iron)
   }
 }
 m.box(-1.857,3.05,-1.409,.105,.101,1.124,iron,-.723)
 m.blob(-1.857,3.441,-.959,.153,.146,.179,8,4,sun)
 m.box(2.438,2.911,-2.809,.062,2.431,.062,steel)
 for(let j=0;j<5;j++)m.box(2.257-j*.315,3.962-.1*j,-2.809,.343,.35-.039*j,.209,j%2?white:berry,0,0,.281)
}

export const settlements=[
 {id:'school',title:'Bếp trường bỏ hoang',sign:'🍲',build:mess,angle:.24,pitch:.679,post:[-2.64,-.34],station:[-.78,.49],tool:'spoon',role:'Chia cơm cho hai con'},
 {id:'spring',title:'Chòi kiểm lâm',sign:'🌲',build:ranger,angle:-.307,pitch:.674,post:[2.61,.08],station:[-1.91,.52],tool:'binoculars',role:'Canh mạch nước đầu nguồn'},
 {id:'garage',title:'Sào huyệt Dốc Đỏ',sign:'🔧',build:workshop,angle:.251,pitch:.586,post:[2.59,-.05],station:[-1.575,.472],tool:'hammer',role:'Canh xưởng và kho đạn'},
 {id:'clinic',title:'Trạm xá nhà sàn',sign:'🩺',build:infirmary,angle:-.234,pitch:.611,post:[-2.529,-.273],station:[-2.448,.638],tool:'medkit',role:'Soạn túi thuốc cho đội cáng'},
 {id:'uplink',title:'Tháp cứu hộ',sign:'📡',build:relay,angle:-.373,pitch:.702,post:[-2.586,-.112],station:[-.94,.378],tool:'page',role:'Ghi dấu người mất tích'}
]

// All entrances keep the two-metre gap used by the delivery routes.
// The north retaining wall, side panels and railings use local materials.
function perimeter(m,i){
 const base=[timber,cocoa,iron,timber,night][i],trim=[sun,leaf,brick,jade,lilac][i]
 function segment(x,z,len,side,front=false){
   const box=(u,y,w,h,d,c)=>m.box(x+(side?0:u),y,z+(side?u:0),side?d:w,h,side?w:d,c)
   const high=front?.53:i===1?1.15:.922
   box(0,.092,len,.21,.159,base)
   if(i===0){
     // Stone skirting and cream wooden pickets.
     const n=Math.round(len/.318)
     for(let k=0;k<n;k++)box(len*((k+.5)/n-.5),high*.51,.229,high+.117,.094,cream)
     box(0,high*.644,len,.109,.152,timber)
   }else if(i===1){
     const n=Math.round(len/.258)
     for(let k=0;k<n;k++){
       const u=len*((k+.5)/n-.5),h=high+.16*sin(k*1.74)**2
       const a=x+(side?0:u),b=z+(side?u:0)
       m.cone(a,-.031,b,.157,.126,h,6,k%2?timber:cocoa)
       m.cone(a,h-.031,b,.126,.011,.183,6,pine)
     }
   }else if(i===2){
     const n=Math.round(len/.519)
     for(let k=0;k<n;k++)box(len*((k+.5)/n-.5),high*.48,len/n+.002,high,.124,k%3?iron:trim)
     box(0,high,len,.116,.167,steel)
   }else if(i===3){
     // Low washed railings and a boardwalk edge.
     for(const h of [.4,.92])box(0,h*high,len,.121,.124,white)
     box(0,.103,len,.12,.263,pine)
   }else{
     box(0,high*.574,len,.448,.147,night)
     box(0,high,len,.082,.164,steel)
   }
   const count=Math.ceil(len/1.56)
   for(let k=0;k<=count;k++){
     const u=len*(k/count-.5)
     box(u,high*.53,.173,high+.21,.175,base)
     box(u,high*1.06+.113,.219,.123,.218,trim)
   }
 }
 segment(0,-3.279,6,false)
 for(const s of [-1,1]){
   segment(3*s,-.284,5.99,true)
   segment(2*s,2.711,2,false,true)
 }
 for(let k=0;k<4;k++)m.box(.05*sin(k*3),.024,2.375-k*.408,1.186,.062,.36,[pine,timber,steel,pine,iron][i],0,.08*sin(k*7))
}
export function campMesh(i){
 const s=settlements[i],m=new MeshBuilder()
 s.build(m)
 perimeter(m,i)
 // Different worktables share nothing with the farm's stock or power grid.
 const [x,z]=s.station
 if(i===2||i===3||i===4){
   m.box(x,.519,z,.87,.114,.64,i===3?white:pine)
   for(const side of [-1,1])m.box(x+side*.34,.252,z,.084,.51,.543,iron)
   if(i===4){
     m.box(x,.788,z,.436,.386,.316,night)
     m.box(x,.78,z+.162,.366,.138,.048,glass)
     m.box(x-.203,1.217,z,.035,.604,.035,steel)
   }
 }
 return m.build('camp_'+s.id)
}

// Keep authored structures separate from the random vegetation pass. One
// rigid mesh per site is shared by the CPU and WebGL without extra downloads.
export function withSettlements(land){
 const props={...land.props},items=land.items.slice()
 for(const [i,s] of sites.entries()){
   const mesh=campMesh(i)
   props[mesh.name]=mesh
   items.push([mesh.name,s.x,floor+s.h,s.z,0,1,1,1,0])
 }
 return {...land,items,props}
}

export function drawLocal(i,c,y,t,pose,person,r,now){
 // Behind the stockade, leave the centre clear for the running scout.
 const x0=c.x,z0=c.z
 if(i===0||i===3){
   const count=i===0?2:3
   for(let j=0;j<count;j++){
     const px=x0+1.35+j*.48,pz=z0+1.76-.19*(j%2)
     person(px,pz,y,-1.8+.31*sin(t+j),j===2?.78:.53+j*.047,.064*sin(t*2+j),'scout'+((j+i+1)%4),'boot')
     pose('buns',px-.185,pz-.09,0,.19,y+.31+.028*cos(t+j))
   }
 }else if(i===2){
   person(x0-1.91,z0+1.61,y,.25,.916,0,'scout2','boot')
   pose('rifle',x0-1.76,z0+1.86,1.54,.817,y+.684,.33)
   pose('armoryBox',x0-2.26,z0+1.97,.27,.72,y)
 }else if(i===1){
   person(x0+1.94,z0+1.52,y,.44+.43*sin(t*.59),.827,0,'scout1','boot')
   pose('binoculars',x0+2.08,z0+1.81,.44,.56,y+.947)
 }else{
   pose('stretcher',x0+1.81,z0+1.66,1.39,.71,y+.136)
   pose('medkit',x0+1.86,z0+1.66,1.39,.53,y+.32)
 }
 if(r?.hurt>now&&!r.d){
   pose('sleepy',x0-1.41,z0+1.04,-.82,.625,y+.15+.017*sin(t*3))
   pose('medkit',x0-1.82,z0+1.46,.43,.538,y)
 }
 const {station:[x,z],tool}=settlements[i],u=c.x+x,v=c.z+z
 const a=t*(.83+i*.076)+i*1.37,phase=sin(a),lift=sin(a*4.31)
 const near=i===1,work=i===2,yaw=near?-.699+.488*phase:-1.487
 person(u+(near?.15:.734),v+(near?.29:.053*phase),y,yaw,.79,.04*lift,'scout'+(c.coat+1)%4,'boot')
 if(i===0){
   pose('fire',u,v,0,.764,y+.242,.114*cos(a*9),.806+.151*sin(a*11))
   pose(tool,u+.383,v+.147*phase,0,.91,y+.77+.061*lift,.277*phase)
 }else if(near){
   pose(tool,u-.091+.15*phase,v+.539,yaw,.689,y+.947+.048*lift)
 }else{
   pose(tool,u+.378,v,1.64,.611,y+.897+(work?.213:.051)*lift,(work?.711:.164)*lift)
   if(work)pose('gear',u-.119,v,.33*a,.65,y+.661)
   if(i===3)pose('page',u-.165,v,0,.521,y+.618)
 }
}
