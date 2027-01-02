// Camp models use local metres. Positive Z points to the working gate.
// Keep the central path and the story prop at (+1.982, +1.397) clear.
import {MeshBuilder} from './landscape.js'
import {gateZ} from './territories.js'
import {sites,floor} from './highlands.js'

const {sin,cos,PI,hypot}=Math
const cocoa=[99,56,38],timber=[151,84,48],pine=[208,143,79],cream=[255,237,185]
const shadow=[43,47,56],iron=[78,93,103],steel=[166,188,190],glass=[94,181,202]
const sun=[255,190,45],brick=[193,66,40],leaf=[65,127,75],jade=[32,132,128]
const white=[244,248,235],berry=[222,65,75],night=[56,80,109],lilac=[132,120,187]

import {yards,layYard} from './camp-yards.js'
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
 for(const [x,z,h] of [[2.66,-2.91,3.34],[2.83,-1.73,3.81],[2.746,-.86,2.74]]){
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
 {id:'school',title:'Bếp trường bỏ hoang',sign:'🍲',build:yards[0].build,angle:.113,pitch:.766,post:[1.21,-2.45],station:yards[0].hearth,tool:'spoon',role:'Chia cơm cho hai con'},
 {id:'spring',title:'Chòi kiểm lâm',sign:'🌲',build:ranger,angle:.319,pitch:.986,post:[2.61,.08],station:[-2.32,.96],tool:'binoculars',role:'Canh mạch nước đầu nguồn'},
 {id:'garage',title:'Sào huyệt Dốc Đỏ',sign:'♠',build:yards[2].build,angle:.184,pitch:.764,post:[.51,-2.73],station:[-.73,-1.95],tool:'hammer',role:'Canh xưởng và kho đạn'},
 {id:'clinic',title:'Trạm xá nhà sàn',sign:'🩺',build:infirmary,angle:-.132,pitch:.824,post:[-2.529,-.273],station:[-2.448,.638],tool:'medkit',role:'Soạn túi thuốc cho đội cáng'},
 {id:'uplink',title:'Tháp cứu hộ',sign:'📡',build:relay,angle:.194,pitch:.907,post:[-2.586,-.112],station:[-.91,-.034],tool:'page',role:'Ghi dấu người mất tích'}
]

// Every boundary follows its surveyed edge. The rotating leaf uses the
// same construction as the walls and has its hinge at local (0,0).
function fence(m,i,x,z,u,v,gate=false){
 const len=hypot(u-x,v-z),a=Math.atan2(z-v,u-x),c=cos(a),s=sin(a)
 const base=[timber,cocoa,iron,timber,night][i],trim=[sun,leaf,brick,jade,lilac][i]
 const front=gate||Math.min(z,v)>1.29
 const high=gate?.86:front?.59:[.99,1.25,1.59,.96,.92][i]
 const bar=(d,y,w,h,depth,col,roll=0,f=0)=>m.box(x+d*c+f*s,y,z-d*s+f*c,w,h,depth,col,0,a,roll)
 const rail=(y,h,d,col)=>bar(len/2,y,len+.018,h,d,col)
 if(i===0||i===2){
   const school=i===0,n=Math.ceil(len/(school?.21:.76)),w=len/n
   const boards=[[123,96,71],[98,80,68],[136,103,74],[112,89,63],[98,102,88]]
   const panels=[[132,66,44],[112,60,43],[94,99,95],[115,68,51],[88,93,94]]
   for(let j=0;j<n;j++){
     const d=(j+.5)*w,t=sin(x*4+z+j*4.3),h=school?1.7+.18*t:1.98+.066*t
     const door=school&&j%13===5&&j+3<n
     if(door){
       bar(d+w, .89,w*2.96,1.78,.064,[96,107,100])
       for(const y of [.52,1.32])bar(d+w,y,w*2.44,.61,.085,[79,85,72])
       bar(d+.04,.84,.05,.07,.16,steel);j+=2
     }else{
       bar(d,h*.5,w*(school?.926:1.01),h,school?.064:.045,(school?boards:panels)[j%5],school?t*.013:0,t*.019)
       if(!school){
         for(const side of [-1,1])bar(d+side*w*.43,h/2,.032,h,.084,iron)
         if(j%5===2)for(let k=0;k<4;k++)bar(d,1.29+.062*k,.45,.033,.094,shadow)
       }
     }
   }
   for(const y of [.32,1.38])bar(len/2,y,len,.101,.056,school?boards[1]:iron,0,-.064)
   const count=Math.ceil(len/1.68)
   for(let j=0;j<count;j++)bar((j+.04)*len/count,school?.92:1.15,.115,school?1.84:2.3,.141,school?boards[1]:iron)
   if(!school){
     for(const y of [2.12,2.24])rail(y,.019,.019,iron)
     for(let j=0;j<n;j++)for(const s of [-1,1])bar((j+.46)*w,2.23,.14,.019,.02,iron,s*.86)
   }
   return
 }
 if(i===1){
   const n=Math.ceil(len/.315)
   for(let k=0;k<n;k++){
     const d=len*(k+.5)/n,h=high+.174*sin(k*1.74)**2
     m.cone(x+d*c,-.04,z-d*s,.181,.148,h,6,k%2?timber:cocoa)
     m.cone(x+d*c,h-.04,z-d*s,.149,.002,.239,6,pine)
   }
   rail(high*.45,.105,.35,[208,167,91])
 }else if(i===3){
   rail(.122,.235,.242,pine)
   for(const y of [.48,.98])rail(high*y,.126,.14,gate?jade:white)
   if(gate)for(const dir of [-1,1])bar(1,.54,1.92,.106,.149,cream,dir*.33)
 }else{
   rail(high*.51,high,.327,night)
   rail(high+.028,.093,.37,steel)
   const n=Math.ceil(len/.45)
   for(let k=0;k<n;k++)bar(len*(k+.5)/n,high*.8,len/n,.109,.34,k%2?sun:shadow)
 }
 const count=Math.ceil(len/1.64)
 for(let j=0;j<count;j++){
   const d=j*len/count
   if(j===0&&x===1&&z===gateZ)continue
   bar(d,high*.56,.165,high*1.15+.234,.186,base)
   bar(d,high*1.12+.13,.215,.124,.216,trim)
 }
}
export function gateMesh(i){
 const m=new MeshBuilder()
 fence(m,i,0,0,1.99,0,true)
 return m.build('entry_'+i)
}
function perimeter(m,i){
 const p=sites[i].plot
 for(const e of p.edges){
   // The origin is in the kernel of all five plots. A triangle fan gives
   // the coarse terrain a crisp edge and a walkable, level surface.
   if(yards[i]&&e!==p.edges.at(-1)){
     const n=Math.floor(e.len*3)
     for(let j=0;j<n;j++){
       const t=(j+.5)/n,r=.17+.16*sin(j*17+e.x),x=e.x+e.dx*t+e.dz*r/e.len,z=e.z+e.dz*t-e.dx*r/e.len
       if(Math.abs(x)<1.16)continue
       for(let k=0;k<6;k++){
         const a=k*2.4+x,h=.1+.16*sin(j*7+k)**2
         m.tri([x-.019,.01,z],[x+.017,.01,z+.025],[x+.126*sin(a),h,z+.13*cos(a)],k%2?[86,91,49]:[99,107,65])
       }
       if(j%3===2)m.box(x,.04,z,.083,.038,.15,j%2?[123,116,98]:[78,65,48],.12,t*27)
     }
   }
   m.tri([0,.014,0],[e.x,.014,e.z],[e.u,.014,e.v],p.ground)
   if(e!==p.edges.at(-1))fence(m,i,e.x,e.z,e.u,e.v)
 }
 if(yards[i])return
 for(const x of [-1.05,1.05])m.box(x,.467,gateZ,.151,.95,.16,[timber,cocoa,iron,timber,night][i])
 for(let k=0;k<5;k++)m.box(.025*sin(k*3),.032,2.481-k*.429,1.29,.055,.395,[pine,timber,steel,pine,iron][i],0,.029*sin(k*7))
}
function planters(m,x,z,n){
 for(let k=0;k<n;k++){
   const u=x+.96*k
   m.box(u,.127,z,.897,.211,2.45,cocoa)
   for(const dir of [-1,1])m.box(u+.416*dir,.184,z,.071,.25,2.55,pine)
   for(let j=0;j<4;j++){
     const v=z-.877+.577*j
     for(const dir of [-1,1])m.box(u+dir*.12,.37,v,.24,.207,.317,dir===1?leaf:[123,174,48],0,.27,.51*dir)
     m.blob(u,.411,v,.143,.147,.156,6,3,k%2?[244,132,34]:[178,210,76])
   }
 }
}
function laundry(m,x,z){
 for(const u of [x-1.17,x+1.17])m.box(u,.821,z,.086,1.642,.093,timber)
 m.box(x,1.512,z,2.41,.037,.037,cocoa)
 for(let j=0;j<4;j++){
   const u=x-.824+j*.552
   m.box(u,1.246,z,.421,.555,.069,[cream,berry,glass,sun][j],-.126)
   m.box(u,1.029,z+.029,.43,.055,.08,white)
 }
}
function bivouac(m){
 const x=.81,z=-4.702,w=2.249,h=1.91
 for(let j=-3;j<=3;j++)m.box(x+j*.323,.076,z+.24,.311,.103,1.876,timber)
 for(const side of [-1,1]){
   m.box(x+side*w*.25,h*.5+.129,z,hypot(w*.5,h),.085,1.582,[238,122,35],0,0,-side*Math.atan2(h,w/2))
   m.box(x+side*w*.25,h*.5+.115,z+.789,hypot(w*.5,h),.11,.086,cream,0,0,-side*Math.atan2(h,w/2))
 }
 m.tri([x-w/2,.14,z+.754],[x+w/2,.14,z+.754],[x,h+.128,z+.754],shadow)
 m.box(x,.23,z+.78,.81,.169,.34,leaf)
 m.box(x,h+.131,z,.105,.103,1.82,timber)
 for(let j=0;j<6;j++)m.box(.419,.053,-3.609+j*.418,.736,.075,.322,pine)
 for(let j=0;j<3;j++){
   const u=3.075-j*.213,v=-2.17+j*1.031
   m.blob(u,.124,v,.467,.473,.537,6,3,[94,105,92])
 }
}
function cottage(m,x,z,paint,trim){
 for(const a of [-1,1])for(const b of [-1,1])m.box(x+1.068*a,.312,z+.793*b,.16,.686,.16,cocoa)
 m.box(x,.57,z+.187,2.849,.16,2.436,pine)
 m.box(x,1.347,z,2.56,1.377,1.787,[227,182,116])
 m.box(x-.586,1.259,z+.925,.72,1.223,.09,paint)
 windowPane(m,x+.518,1.452,z+.914,.773,.589)
 roof(m,x,2.026,z,2.95,2.26,.838,paint,trim)
 steps(m,x-.59,z+1.526,4,.904)
 for(let j=-2;j<=2;j++)m.box(x+j*.48,2.482,z+.566,.055,.08,1.39,trim,.641)
}
function hamlet(m){
 cottage(m,-4.916,-2.537,[175,76,51],[253,155,68])
 cottage(m,.015,-4.96,[50,105,143],[103,187,206])
 cottage(m,4.89,-2.412,[175,111,43],[251,201,84])
 for(const dir of [-1,1]){
   for(let j=0;j<7;j++)m.box(dir*(1.717+.53*j),.047,.325,.491,.069,1.004,pine)
   for(let j=0;j<4;j++)m.box(3.014*dir,.043,-.381-j*.823,.813,.064,.762,timber)
 }
 planters(m,5.946,1.526,1)
 laundry(m,-4.58,1.397)
 barrel(m,-6.338,.989,.317,.88,jade)
 barrel(m,-6.122,1.759,.364,.904,iron)
 for(const [x,z] of [[-2.76,2.05],[3.49,1.709]]){
   m.box(x,.376,z,1.368,.115,.445,timber)
   for(const side of [-1,1])m.box(x+side*.483,.161,z,.115,.329,.232,cocoa)
 }
}
function ridge(m){
 // Stone revetment outside the steel barrier and a high-visibility rescue mark.
 for(const e of sites[4].plot.edges.slice(0,-1)){
   const n=Math.ceil(e.len/.8)
   for(let j=0;j<n;j++){
     const t=(j+.5)/n
     if(Math.abs(e.x+e.dx*t)<1.41)continue
     m.blob(e.x+e.dx*t-e.dz/e.len*.28,-.084,e.z+e.dz*t+e.dx/e.len*.28,.568,.358+.18*sin(j*4.1)**2,.585,6,3,iron)
   }
 }
 const x=-1.731,z=.675
 m.blob(x,.038,z,.893,.026,.891,18,2,[64,83,99])
 for(let j=0;j<14;j++){
   const a=j*PI/7
   m.box(x+cos(a)*.793,.074,z+sin(a)*.793,.36,.025,.098,j%2?sun:cream,0,PI/2-a)
 }
 for(const dir of [-1,1])m.box(x+dir*.24,.076,z,.143,.029,.832,cream)
 m.box(x,.078,z,.476,.033,.16,cream)
}
export function campMesh(i,props){
 const s=settlements[i],m=new MeshBuilder()
 perimeter(m,i)
 if(yards[i]){
   layYard(m,i,props)
   return {...m.build('camp_'+s.id),radius:sites[i].plot.radius}
 }
 s.build(m)
 const extras=[null,bivouac,null,hamlet,ridge]
 extras[i](m)
 // Different worktables share nothing with the farm's stock or power grid.
 const [x,z]=s.station
 if(i===3||i===4){
   m.box(x,.519,z,.87,.114,.64,i===3?white:pine)
   for(const side of [-1,1])m.box(x+side*.34,.252,z,.084,.51,.543,iron)
   if(i===4){
     m.box(x,.788,z,.436,.386,.316,night)
     m.box(x,.78,z+.162,.366,.138,.048,glass)
     m.box(x-.203,1.217,z,.035,.604,.035,steel)
   }
 }
 return {...m.build('camp_'+s.id),radius:sites[i].plot.radius}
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

// People are posed by camp-cast. Leave the work tools on the benches
// when a worker moves away, instead of spawning another worker here.
export function drawLocal(i,c,y,t,pose){
 const {station:[x,z],tool}=settlements[i],u=c.x+x,v=c.z+z
 if(yards[i]){
   const [a,b]=yards[i].hearth
   pose('fire',c.x+a,c.z+b,0,i?.66:.51,y+(i?.87:.16),.09*cos(t*9),.68+.118*sin(t*11))
   pose(tool,u,v,.17+.08*sin(t),.61,y+(i?.86:.72),.14)
   return
 }
 if(i===4){
   pose('stretcher',c.x+1.81,c.z+1.66,1.39,.71,y+.136)
   pose('medkit',c.x+1.86,c.z+1.66,1.39,.53,y+.32)
 }
 pose(tool,u,v,.19+.053*sin(t*.82),.61,y+.418,.14)
}
// Keep photo props in one batch per yard. Paint bytes carry two UVs and a layer.
export function detailedCamps(models){
 return [0,2].map(i=>{
   const props=[],base=campMesh(i,props),m=new MeshBuilder()
   for(const [name,x,y,z,a,k] of props){
     const {positions:p,normals:n,colors:c,indices}=models[name]
     const start=m.pos.length/3,s=sin(a),r=cos(a)
     if(start+p.length/3>65535)throw Error('Quá nhiều đỉnh trong trại')
     for(let j=0;j<p.length;j+=3){
       m.pos.push(x+k*(r*p[j]+s*p[j+2]),y+k*p[j+1],z+k*(r*p[j+2]-s*p[j]))
       m.norm.push(r*n[j]+s*n[j+2],n[j+1],r*n[j+2]-s*n[j])
       const bits=Math.round(c[j+2]*255)
       m.col.push((c[j]*255+(bits&1)*256)/511,1-(c[j+1]*255+(bits&2)*128)/511,bits>>2)
     }
     for(const j of indices)m.idx.push(start+j)
   }
   return [base,m.build(base.name+'_tools')]
 })
}
