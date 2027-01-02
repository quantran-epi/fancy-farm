// Build each perimeter from local materials around the same gate and patrol lanes.
// Local metres: +z faces the gate, u runs toward the watch post, independent of the drive side.
import {MeshBuilder} from './landscape.js'
import {bases,deck,watchX,watchZ,gunX,gunZ,mountHeight,gateLampX,gateLampY,gateLampZ,cropRows,wheelStop} from './outpost-sites.js'
import {floor,bayZ} from './highlands.js'
import {groundY} from './valley.js'
const {sin,cos,PI,abs,min,max,hypot,round,sign}=Math
// The fourth number is the surface in gpu.js. Flat renderers read the colour only.
const steel=[150,155,151,0],dark=[54,58,57,0],drab=[84,89,66,0],panel=[38,46,58,0]
const rock=[152,146,136,1],stone=[146,139,126,10],concrete=[186,181,168,2],basket=[139,125,95,3]
const wood=[124,101,76,4],old=[96,80,62,4],crate=[92,91,64,4],canvas=[121,120,91,5],sack=[156,141,110,5]
const rust=[122,97,82,6],soil=[134,114,89,7],lamp=[250,224,164,8],net=[112,112,80,9],white=[222,219,204,11]
const designs=[dam,forest,quarry,cliffPost,bridgehead,summit,riverBase]
export const detailed=i=>!!designs[i]
const ramp=n=>{const t=min(1,max(0,n));return t*t*(3-2*t)}
const dice=n=>{const s=sin(n*12.9898)*43758.5453;return s-Math.floor(s)}
const tint=(c,k)=>[c[0]*k,c[1]*k,c[2]*k,c[3]]
function noise(x,y,z){
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=ramp(x-a),v=ramp(y-b),w=ramp(z-c)
 let s=0
 for(let k=0;k<8;k++){
   const i=k&1,j=k>>1&1,l=k>>2
   s+=(i?u:1-u)*(j?v:1-v)*(l?w:1-w)*dice((a+i)*7.1+(b+j)*31.7+(c+l)*113.5)
 }
 return 2*s-1
}
// One rounded block serves as a full sandbag or a field stone.
function block(segs,rings,e){
 const pow=(v,k)=>sign(v)*abs(v)**k,p=[],n=[],f=[]
 for(let j=0;j<=rings;j++)for(let i=0;i<segs;i++){
   const b=(j/rings-.5)*PI,a=i/segs*2*PI
   p.push([pow(cos(b),e)*pow(cos(a),e),pow(sin(b),e),pow(cos(b),e)*pow(sin(a),e)])
   n.push([pow(cos(b),2-e)*pow(cos(a),2-e),pow(sin(b),2-e),pow(cos(b),2-e)*pow(sin(a),2-e)])
   if(j<rings){const q=j*segs+i,r=j*segs+(i+1)%segs;f.push(q,q+segs,r,r,q+segs,r+segs)}
 }
 return {p,n,f}
}
const bag=block(8,3,.62),cobble=block(7,3,.5)
function kit(m,d,props){
 const fine=!!props
 const ink=(c,draw)=>{
   const from=m.col.length;draw()
   if(fine)for(let k=from+2;k<m.col.length;k+=3)m.col[k]=min(.99,m.col[k])+c[3]
 }
 const at=([u,y,z])=>[d*u,y,z]
 // Timber shows its grain lengthwise: 4 upright, 12 along x, 13 along z.
 const laid=(c,w,h,l)=>c[3]!==4||h>max(w,l)?c:[c[0],c[1],c[2],w>l?12:13]
 const s={raw:m,fine,
   box(u,y,z,w,h,l,c,rx=0,ry=0,rz=0){ink(laid(c,w,h,l),()=>m.box(d*u,y,z,w,h,l,c,rx,d*ry,d*rz))},
   cone(u,y,z,r,R,h,n,c){ink(c,()=>m.cone(d*u,y,z,r,R,h,n,c))},
   prop(name,u,y,z,a=0,k=1){props?.push([name,d*u,y,z,d*a,k]);return fine},
   // A round timber or pipe between two points.
   pole(a,b,r,c){
     const p=at(a),q=at(b),v=q.map((n,i)=>n-p[i]),l=hypot(...v),n=fine&&r>.03?7:4
     const t=v.map(k=>k/l),e=abs(t[1])>.9?[1,0,0]:[0,1,0]
     const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
     const g=cross(e,t),k=hypot(...g),x=g.map(n=>n/k),y=cross(t,x)
     const rim=(o,i)=>{const h=(i+.5)/n*2*PI;return o.map((n,j)=>n+r*(x[j]*cos(h)+y[j]*sin(h)))}
     ink(laid(c,...v.map(abs)),()=>{for(let i=0;i<n;i++){
       m.quad(rim(p,i),rim(p,i+1),rim(q,i+1),rim(q,i),tint(c,.9+.1*cos(i)))
       m.tri(q,rim(q,i),rim(q,i+1),c);m.tri(p,rim(p,i+1),rim(p,i),c)
     }})
   },
   // A bent surface. Paint may depend on the place.
   sheet(ni,nj,f,c,both=false,skip){
     const g=Array.from({length:ni+1},(_,i)=>Array.from({length:nj+1},(_,j)=>at(f(i,j))))
     for(let i=0;i<ni;i++)for(let j=0;j<nj;j++)if(!skip?.(i,j)){
       const q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]],col=typeof c==='function'?c(i,j):c
       ink(col,()=>{
         if(d>0||both)m.quad(...q,col)
         if(d<0||both)m.quad(...q.toReversed(),col)
       })
     }
   },
   stamp(t,u,y,z,w,h,l,a,c,rough=0,seed=0){
     const from=m.pos.length/3,r=cos(d*a),k=sin(d*a),W=w/2,H=h/2,L=l/2
     ink(c,()=>{
       t.p.forEach((p,i)=>{
         const j=1+rough*(dice(seed+i*3.7)-.5),x=p[0]*W*j,Z=p[2]*L*j
         const n=[t.n[i][0]/W,t.n[i][1]/H,t.n[i][2]/L],q=hypot(...n)||1
         m.pos.push(d*u+x*r+Z*k,y+p[1]*H*j,z+Z*r-x*k)
         m.norm.push((n[0]*r+n[2]*k)/q,n[1]/q,(n[2]*r-n[0]*k)/q)
         m.col.push(c[0]/255,c[1]/255,c[2]/255)
       })
       for(const i of t.f)m.idx.push(from+i)
     })
   },
   // Sandbags laid in bond. Without the photographs each run is a plain block.
   bags(u1,z1,u2,z2,y,rows){
     const l=hypot(u2-u1,z2-z1),a=-Math.atan2(z2-z1,u2-u1),n=max(1,round(l/.44))
     if(!fine){s.box((u1+u2)/2,y+rows*.065,(z1+z2)/2,l,rows*.13,.27,sack,0,a);return}
     for(let j=0;j<rows;j++)for(let k=j%2?-.5:0;k<n-.4;k++){
       const t=max(.25,min(n-.25,k+.5))/n,h=dice(u1*9+z1*5+j*17+k*3),half=k<0||k+1>n
       s.stamp(bag,u1+(u2-u1)*t,y+.066+j*.13,z1+(z2-z1)*t+.03*(h-.5),(half?.5:1)*l/n*1.05,.155,.29,a+.16*(h-.5),tint(sack,.78+.3*h))
     }
   },
   // Dry stone: a dark core with a laid face on both sides.
   dry(u1,z1,u2,z2,thick,h,foot=0){
     const along=abs(u2-u1)>abs(z2-z1),l=along?abs(u2-u1):abs(z2-z1),u=(u1+u2)/2,z=(z1+z2)/2,w=thick-(fine?.16:0)
     s.box(u,(h+foot)/2,z,along?l:w,h-foot,along?w:l,fine?tint(stone,.33):stone)
     if(!fine)return
     for(let y=foot,j=0;y<h-.05;j++){
       const r=min(h-y,.24+.12*dice(j*3+u*7))
       for(let t=0,k=0;t<l-.05;k++){
         const q=dice(j*31+k*7+u*3+z),step=min(l-t,.32+.38*q)
         for(const e of [-1,1]){
           const p=(along?u:z)-l/2+t+step/2,o=e*(thick/2-.09-.03*dice(k*5+j*3+e))
           s.stamp(cobble,along?p:u+o,y+r/2,along?z+o:p,along?step*1.05:.2,r*1.1,along?.2:step*1.05,0,tint(stone,.7+.42*dice(q*91+e)),.24,k*13+j)
         }
         t+=step
       }
       y+=r
     }
   },
   // A wire basket lined with cloth and filled with earth.
   basket(u,y,z,w,h,l,top=true){
     h*=1+.07*max(0,sin(u*5.3+z*3.1+y*2));if(y>0){y-=.13;h+=.13;w-=.015*y;l-=.015*y}
     if(!fine){s.box(u,y+h/2,z,w,h,l,basket);return}
     const k=.84+.2*dice(u*5+z*3+y),n=3
     for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]])s.sheet(n,n,(i,j)=>{
       const t=(i/n-.5)*(b||-a||1),v=j/n,swell=.065*sin(PI*i/n)*sin(PI*(.1+.8*v))*(.7+.6*dice(u+z*3+a+2*b+i))
       return a?[u+a*(w/2+swell),y+v*h,z+(i/n-.5)*-a*l]:[u+(i/n-.5)*b*w,y+v*h,z+b*(l/2+swell)]
     },tint(basket,k))
     for(const a of [-1,1])for(const b of [-1,1])s.box(u+a*w/2,y+h/2,z+b*l/2,.028,h+.03,.028,dark)
     if(top)s.stamp(cobble,u,y+h-.02,z,w*1.02,.26,l*1.02,0,tint(soil,.94),.22,u*7)
   },
   // Strips of cloth on a net, hung between two rails.
   net(a,b,c,e,sag=.3,n=8){
     const p=(i,j)=>{
       const u=i/n,v=j/n,low=sag*4*u*(1-u)*(.4+.6*sin(PI*v))+.07*noise(i*1.7,j*1.3,a[0])
       return [0,1,2].map(k=>(a[k]*(1-u)+b[k]*u)*(1-v)+(e[k]*(1-u)+c[k]*u)*v-(k===1?low:0))
     }
     if(fine)s.sheet(n,n,p,net,true)
   },
   // Painted ammunition boxes with battens and rope.
   ammo(u,y,z,a=0){
     const r=cos(a),k=sin(a),p=(x,h,v,w,H,l,c)=>s.box(u+x*r+v*k,y+h,z+v*r-x*k,w,H,l,c,0,a)
     p(0,.12,0,.34,.22,.68,tint(crate,.86+.24*dice(u*9+y*7+z)))
     for(const v of [-.24,.24])p(0,.121,v,.37,.25,.055,old)
     p(0,.135,.348,.15,.035,.025,sack);p(0,.135,-.348,.15,.035,.025,sack)
   }
 }
 return s
}
// What every post in this army has indoors: radio desk, bunks, rations.
function quarters(s){
 s.box(-1.95,.6,-1.62,.52,.05,1.1,wood)
 for(const a of [-.2,.2])for(const b of [-.48,.48])s.box(-1.95+a,.3,-1.62+b,.05,.6,.05,old)
 s.box(-2.02,.76,-1.42,.27,.27,.46,drab)
 s.box(-1.878,.79,-1.5,.02,.12,.16,dark)
 for(const z of [-1.34,-1.26])s.cone(-1.88,.72,z,.022,.022,.03,6,white)
 s.pole([-2.1,.89,-1.24],[-2.14,1.52,-1.2],.008,dark)
 s.box(-1.9,.632,-1.9,.34,.012,.36,white,0,.2)
 s.cone(-2.05,.625,-2.08,.06,.05,.05,8,dark);s.cone(-2.05,.675,-2.08,.045,.05,.12,8,lamp);s.cone(-2.05,.795,-2.08,.06,.02,.05,8,dark)
 for(const y of [.34,1.06]){
   s.box(-2.86,y,-2.94,1.34,.05,.56,wood)
   if(s.fine){s.stamp(bag,-2.8,y+.08,-2.94,1.2,.13,.52,0,canvas);s.stamp(bag,-3.34,y+.13,-2.94,.26,.12,.4,0,tint(sack,1.1))}
   else s.box(-2.8,y+.07,-2.94,1.2,.09,.5,canvas)
 }
 for(const u of [-3.5,-2.2])for(const z of [-3.2,-2.68])s.box(u,.75,z,.06,1.5,.06,old)
 for(const [y,u] of [[.03,-1.55],[.03,-.95],[.29,-1.5],[.29,-.98],[.55,-1.2]])s.ammo(u,y,-3.04,PI/2)
}
// The same beds on every site. The edging follows what the ground offers.
function garden(s,rocky){
 for(const z of cropRows){
   s.box(-2.31,.128,z,2.06,.239,.77,soil)
   if(rocky&&s.fine)for(let k=0;k<22;k++){
     const t=k<16?(k>>1)/7-.5:0,e=k%2?1:-1,end=k>=16,r=dice(k*7+z)
     s.stamp(cobble,end?-2.31+e*1.03:-2.31+t*2.04,.1,end?z+((k-16>>1)-1)*.27:z+e*.39,end?.13:.29,.23+.05*r,end?.27:.12,0,tint(stone,.6+.3*r),.09,k)
   }else{
     for(const e of [-1,1]){s.box(-2.31,.135,z+e*.405,2.18,.22,.05,wood);s.box(-2.31+e*1.07,.135,z,.05,.22,.8,wood)}
   }
 }
}
function rack(s){
 for(const e of [-1,1])s.box(watchX+e*.86,.62,-1.5,.07,1.24,.07,old)
 for(const y of [.4,1.02])s.box(watchX,y,-1.47,1.74,.07,.06,wood)
 s.box(watchX,.08,-1.43,1.74,.08,.24,old)
 for(let k=0;k<5;k++)s.box(watchX-.58+k*.29,.06,-2.34,.27,.06,1.42,tint(old,.85+.3*dice(k)))
}
function plate(s,d,n,y,z){
 const put=(x,h,w,l,rz=0)=>s.box(d*x,y+h,z+.045,w,l,.014,white,0,0,d*rz)
 s.box(0,y,z,1.1,.54,.06,drab)
 for(const e of [-1,1]){put(-.24+e*.15,0,.07,.34);put(-.24+e*.07,.06,.06,.22,-e*.62)}
 for(const [k,x,h] of [['a',0,1],['b',1,.5],['c',1,-.5],['d',0,-1],['e',-1,-.5],['f',-1,.5],['g',0,0]])
   if(['bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc'][n-1].includes(k))put(.25+x*.1,h*.145,x?.07:.25,x?.19:.07)
}
function gateLamps(s){
 for(const e of [-1,1]){
   s.box(e*1.17,1.62,3.57,.12,3.24,.06,old) // Stops the gap beside the leaf.
   s.box(e*gateLampX,gateLampY+.17,gateLampZ-.06,.24,.05,.24,dark)
   s.cone(e*gateLampX,gateLampY-.1,gateLampZ,.065,.065,.22,8,lamp)
   for(let k=0;k<4;k++)s.pole([e*gateLampX+.085*cos(k*PI/2+.8),gateLampY-.13,gateLampZ+.085*sin(k*PI/2+.8)],[e*gateLampX+.085*cos(k*PI/2+.8),gateLampY+.15,gateLampZ+.085*sin(k*PI/2+.8)],.01,dark)
 }
}
// Platform under one remote gun. The barrels swing above the rim.
function gunSeat(s,e,end,from,metal){
 const u=e*gunX,z=end*gunZ,h=mountHeight(end),top=h-.75,c=metal?steel:old
 if(top-from>.3){
   for(const a of [-1,1])for(const b of [-1,1])s.pole([u+a*.34,from-.1,z+b*.34],[u+a*.58,top-.1,z+b*.58],metal?.045:.075,c)
   for(const a of [-1,1]){
     s.pole([u+a*.36,from,z-.36],[u+a*.57,top-.15,z+.55],.032,c)
     s.pole([u-.36,from,z+a*.36],[u+.55,top-.15,z+a*.57],.032,c)
   }
 }
 for(const a of [-1,1])s.box(u+a*.48,top-.14,z,.12,.14,1.5,c)
 for(let k=0;k<5;k++)s.box(u,top-.035,z-.6+k*.3,1.5,.07,.28,metal?tint(steel,.9):tint(wood,.8+.3*dice(k+u)))
 const r=.65
 s.bags(u-r,z-r,u+r,z-r,top,1);s.bags(u-r,z+r,u+r,z+r,top,1)
 s.bags(u-r,z-.45,u-r,z+.45,top,1);s.bags(u+r,z-.45,u+r,z+.45,top,1)
 s.cone(u,top,z,.36,.27,.5,10,dark)
}
// A roofed lookout. Same floor, rail height and radar mast at every post.
function lookout(s,metal){
 const c=metal?steel:old,x=watchX,z=watchZ
 for(let k=0;k<8;k++)s.box(x-1.19+k*.34,deck-.035,z-.02,.325,.07,2.56,tint(wood,.72+.3*dice(k*3)))
 for(const e of [-1,1]){
   s.bags(x+e*1.2,z-1.1,x+e*1.2,z+1,deck,5)
   for(const v of [-1,1])s.pole([x+e*1.24,deck-.1,z+v*1.17],[x+e*1.24,deck+(v>0?2.2:2.02),z+v*1.17],.055,c)
 }
 s.bags(x-1.02,z+1.08,x+1.02,z+1.08,deck,5)
 s.bags(x-1,z-1.1,x+1,z-1.1,deck,3)
 for(const v of [-1,1])s.pole([x-1.4,deck+(v>0?2.18:2),z+v*1.17],[x+1.4,deck+(v>0?2.18:2),z+v*1.17],.05,c)
 const n=s.fine?28:7,slope=.18/2.34
 s.sheet(n,1,(i,j)=>[x-1.48+i*2.96/n,deck+2.15+(j?1:-1)*1.42*slope+(s.fine?.03*(i%2):0),z+(j?1:-1)*1.42],rust,true)
 s.pole([x,deck+2,z-.15],[x,deck+2.72,z-.15],.05,dark)
}
// Rungs stay close to the wall, outside the patrol lane.
function ladder(s,u,z,y,lean){
 for(const e of [-.19,.19])s.pole([u+e,0,z+lean],[u+e,y+.5,z],.035,old)
 for(let k=1;k<15;k++){const t=k/15;s.pole([u-.19,t*(y+.5),z+lean*(1-t)],[u+.19,t*(y+.5),z+lean*(1-t)],.022,wood)}
}
function ground(s){
 const flat=(u,z,w,l)=>s.sheet(1,1,(i,j)=>[u+(i-.5)*w,.03,z+(.5-j)*l],soil)
 flat(0,.2,9,7.6);flat(0,6.2,11.4,4.4)
}

// Plain distances into the cliff. The face, the roof and the caves share
// every edge point, and one warp moves them all, so the shell stays closed.
const caves=[[-3.55,-.45,2.1,-3.5],[.6,3.2,3.25,-3.55]]
function cliffPost(s,d,b){
 const m=s.raw
 const cut=a=>s.fine?a.flatMap((v,k)=>k<a.length-1?[v,(v+a[k+1])/2]:[v]):a
 const us=cut([-7,-6.5,-6,-5.5,-5.05,-4.6,-4.1,-3.55,-3.05,-2.5,-2,-1.5,-1,-.45,.1,.6,1.1,1.6,2.15,2.7,3.2,3.65,4.1,4.6,5.05,5.5,6,6.5,7])
 const ys=cut([0,.55,1.05,1.6,2.1,2.65,3.25,4,4.72]),face=-.85
 const zs=cut([face,-1.3,-1.8,-2.3,-2.85,-3.4,-4,-4.6,-5.2,-5.8,-6.4,-7,-7.7,-8.5])
 const land=(u,z)=>groundY(b.x+d*u,b.z+z)-floor-b.h
 const height=(u,z)=>{
   const a=abs(u),back=ramp((-3.35-z)/1.5)
   const mid=u>.2?4.68+3.5*back:4.5+.45*min(2.4,face-z)+2.5*back+.3*noise(u*.9,3,z*.9)
   const side=min(4.05,2.15+(face-z)*.9)
   const h=mid+(side-mid)*ramp((a-3.35)/.65),soilY=land(u,z)
   const edge=ramp((a-5.15)/1.75),rear=ramp((-6.2-z)/2.1)
   return h+(soilY-.35-h)*max(edge,rear)
 }
 const warp=([u,y,z])=>{
   const inside=caves.some(([a,b,h])=>u>a-.12&&u<b+.12&&y<h+.12)&&z>-3.6,brow=u<.3?.8*ramp((y-2.3)/1.6)*ramp((u+4.1)/.7)*ramp((.3-u)/.8)*(z>-1?1:0):0,bend=2.9*ramp((abs(u)-4.95)/1.9)*min(1,max(0,(z+8.5)/7.65)),seat=abs(abs(u)-gunX)<1&&abs(z+gunZ)<1||u>.3&&u<3.7&&y>4.5&&z>-3.4
   const k=inside?.07:seat?.1:.34,f=.95
   const crack=.16*abs(noise(u*1.9,y*2.3+z,z*1.7))
   return [u+k*noise(u*f+4,y*f,z*f),y+(y>.01?.55*k*noise(u*f,y*f+9,z*f):-.05),z+k*noise(u*f,y*f,z*f+17)+brow-bend-(inside?0:crack)]
 }
 const shade=(u,y,z)=>{
   // Years of lamp and stove smoke above the quarters.
   const smoke=u<0&&z>-1.6?ramp(1-hypot((u+2.3)*.62,max(0,y-2.1)*.72))*ramp((y-1.5)/.6):0
   const deep=z<-1&&y<3.3&&abs(u)<3.6?.62:1
   return tint(rock,(.86+.22*noise(u*.7,y*1.9,z*.7))*deep*(1-.68*smoke))
 }
 const lift=(u,y)=>abs(u)<3.6&&y<=3.25?y:y*height(u,face)/4.72
 const open=(i,j)=>caves.some(([a,b,h])=>us[i]>=a&&us[i+1]<=b&&ys[j+1]<=h)
 // Paint runs from corner to corner. Normals stay close to
 // the curve, so the rock is broken stone, neither paper folds nor clay.
 const grid=(nu,nv,f,paint,out,skip)=>{
   const sub=(a,b)=>a.map((v,k)=>v-b[k]),unit=n=>{const l=hypot(...n)||1;return n.map(v=>v/l)}
   const cross=(u,v)=>unit([u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]])
   const face=(n)=>n[0]*out[0]*d+n[1]*out[1]+n[2]*out[2]<0?n.map(v=>-v):n
   const G=Array.from({length:nu+1},(_,i)=>Array.from({length:nv+1},(_,j)=>{const [u,y,z]=warp(f(i,j));return [d*u,y,z]}))
   const N=G.map((row,i)=>row.map((_,j)=>face(cross(sub(G[min(nu,i+1)][j],G[max(0,i-1)][j]),sub(row[min(nv,j+1)],row[max(0,j-1)])))))
   for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)if(!skip?.(i,j))for(const t of (i+j)%2?[[0,0,1,0,1,1],[0,0,1,1,0,1]]:[[0,0,1,0,0,1],[1,0,1,1,0,1]]){
     const c=[0,2,4].map(k=>[i+t[k],j+t[k+1]]),q=c.map(([a,b])=>G[a][b]),raw=cross(sub(q[1],q[0]),sub(q[2],q[0])),n=face(raw),from=m.pos.length/3
     c.forEach(([a,b],k)=>{
       const tone=paint(a,b)
       m.pos.push(...q[k]);m.norm.push(...unit(n.map((v,e)=>.13*v+.87*N[a][b][e])))
       m.col.push(tone[0]/255,tone[1]/255,tone[2]/255+(s.fine?1:0))
     })
     m.idx.push(from,...(n[0]*raw[0]+n[1]*raw[1]+n[2]*raw[2]>0?[from+1,from+2]:[from+2,from+1]))
   }
 }
 grid(us.length-1,ys.length-1,(i,j)=>[us[i],lift(us[i],ys[j]),face],(i,j)=>shade(us[i],ys[j],face),[0,0,1],open)
 grid(us.length-1,zs.length-1,(i,j)=>[us[i],height(us[i],zs[j]),zs[j]],(i,j)=>shade(us[i],5,zs[j]),[0,1,0])
 for(const [a,b,h,end] of caves){
   const U=us.filter(u=>u>=a&&u<=b),Y=ys.filter(y=>y<=h),n=s.fine?6:3,z=j=>face+(end-face)*j/n
   grid(n,Y.length-1,(i,j)=>[a,Y[j],z(i)],(i,j)=>shade(a,Y[j],z(i)),[1,0,0])
   grid(n,Y.length-1,(i,j)=>[b,Y[j],z(n-i)],(i,j)=>shade(b,Y[j],z(n-i)),[-1,0,0])
   grid(U.length-1,n,(i,j)=>[U[i],h,z(n-j)],(i,j)=>shade(U[i],h,z(n-j)),[0,-1,0])
   grid(U.length-1,Y.length-1,(i,j)=>[U[i],Y[j],end],(i,j)=>shade(U[i],Y[j],end),[0,0,1])
 }
 // Timber sets hold the brow of the quarters and the store.
 for(const [z,posts] of [[-.72,[-3.4,-1.86,-.5]],[-2.3,[-3.36,-.56]]]){
   for(const u of posts)s.pole([u,0,z],[u,2,z],.1,old)
   s.pole([-3.72,2.05,z],[-.2,2.07,z],.12,wood)
 }
 for(let k=0;k<9;k++)s.box(-3.3+k*.35,2.18,-1.5,.3,.05,1.8,tint(old,.8+.35*dice(k)))
 for(const u of [.72,3.1])s.pole([u,0,-.72],[u,3.1,-.72],.11,old)
 s.pole([.4,3.18,-.72],[3.42,3.16,-.72],.13,wood)
 for(const e of [-1,1])s.pole([watchX+e*1.19,2.45,-.68],[watchX+e*.62,3.1,-.7],.06,old)
 s.bags(-3.28,-.66,-2,-.66,0,5)
 quarters(s);rack(s);lookout(s,false)
 for(const u of [.75,1.93,3.1])s.pole([u,deck-.16,-3],[u,deck-.16,-.5],.09,old)
 // Stovepipe along the blackened face.
 s.pole([-2.72,.6,-1.15],[-2.72,2.3,-1.02],.05,dark);s.pole([-2.72,2.3,-1.02],[-2.72,2.42,-.3],.05,dark);s.pole([-2.72,2.4,-.3],[-2.72,3.5,.16],.055,rust);s.cone(-2.72,3.5,.16,.11,.03,.09,8,rust)
 if(!s.prop('barrel_03',-2.72,.02,-1.15,0,.66))s.cone(-2.72,.02,-1.15,.2,.2,.6,9,dark)
 ladder(s,3.55,-.66,deck-.35,.34)
 // Stone walls run out from the rock, with sandbags where they were raised.
 for(const e of [-1,1]){
   s.dry(e*4.47,-1.15,e*4.47,3.1,.78,2.02);s.bags(e*4.62,-.9,e*4.62,3.05,2,4);s.bags(e*4.34,-.7,e*4.34,3.05,2,3)
   s.dry(e*2.3,3.73,e*4.05,3.73,.6,2.02);s.bags(e*2.4,3.84,e*4,3.84,2,4);s.bags(e*2.4,3.6,e*4,3.6,2,3)
   s.dry(e*1.18,3.73,e*2.32,3.73,.62,3.28)
   s.dry(e*4.05,3.58,e*4.95,3.58,1,3.05)
   gunSeat(s,e,1,3,false);gunSeat(s,e,-1,3.95,false)
   s.pole([e*1.5,3.2,4],[e*1.5,0,4.02],.085,old)
   for(let k=0;k<4;k++){
     const r=dice(k*9+e*3)
     if(s.fine)s.stamp(cobble,e*(5.35+.5*r),.12,-1.6+k*.34-r,.5+.5*r,.4+.3*r,.5,k,tint(stone,.72),.16,k)
     if(s.fine)s.stamp(cobble,e*(1.7+k*.95+.3*r),.13,7.75+.25*r,.5+.3*r,.4+.2*r,.48,k*2,tint(stone,.56+.14*r),.1,k+20)
   }
   if(s.fine)for(const [u,z,w,h] of [[5.75,-1.3,1.5,.95],[6.05,-2.6,1.25,.7],[5.6,-4.1,1.7,1.05],[6,-5.4,1.3,.75],[5.55,-6.6,1.5,.9]])
     s.stamp(cobble,e*(u+.2*sin(z*3+e)),.1+h*.22,z,w,h,w*.85,0,tint(stone,.62+.16*dice(z*7+u)),.2,u+z)
   s.pole([e*wheelStop,.13,bayZ-.95],[e*wheelStop,.13,bayZ+.95],.1,old)
 }
 s.pole([-2,3.36,3.73],[2,3.36,3.73],.14,wood);s.pole([-1.8,3.6,3.7],[1.8,3.6,3.7],.1,old)
 plate(s,d,4,3.62,3.95)
 // Nets tie the walls back to the rock.
 s.net([1.3,4.2,-.72],[4.5,3.1,-.72],[4.6,2.7,2.95],[1.5,2.75,2.95],.28)
 s.pole([1.5,0,3],[1.5,2.75,2.95],.045,old)
 s.net([-4.5,3.5,-.6],[-.2,3.7,-.3],[-.35,2.95,1],[-4.45,2.7,1],.16);s.pole([-.35,2.95,1],[-.35,3.34,3.66],.012,sack)
 s.net([-4.1,2.75,4.03],[-2.4,2.7,4.05],[-2.5,1.1,4.17],[-4,.9,4.19],-.05,5)
 for(const [u,y,z,a] of [[2.9,.03,.84,0],[3.28,.03,.84,0],[2.9,.03,1.56,0],[3.28,.03,1.56,0],[3.28,.29,.86,0],[2.93,.29,1.55,0],[3.28,.29,1.57,.05],[3.28,.55,1.5,.1]])s.ammo(u,y,z,a)
 s.prop('metal_toolbox',2.9,.29,.86,PI/2-.2,.9)
 if(!s.prop('stone_fire_pit',2.35,.02,3.04,.4,.46))s.cone(2.35,.03,3.04,.33,.3,.16,9,stone)
 s.prop('pot_enamel_01',2.35,.22,3.04,.6,1.2)
 if(!s.prop('barrel_03',-3.66,.02,-.2,1,.84))s.cone(-3.66,.02,-.2,.26,.26,.78,10,steel)
 s.prop('wooden_bucket_01',-3.62,.02,.26,.3,.6)
 s.prop('compost_bag_02',-1.72,.02,3.17,.1,.72);s.prop('compost_bag_02',-2.2,.02,3.2,1.5,.7)
 garden(s,true)
}

function riverBase(s,d,b){
 // Two tiers of baskets on every side, a third where the guns stand.
 for(const e of [-1,1]){
   for(let k=0;k<6;k++){
     const z=-2.56+k*1.03
     s.basket(e*4.52,-.05,z,.8,1.25,1);s.basket(e*4.52,1.25,z,.76,1.1,.98)
   }
   s.bags(e*4.66,-2.9,e*4.66,2.95,2.4,2)
   for(const u of [2.78,3.63]){s.basket(e*u,-.05,3.74,.83,1.25,.5);s.basket(e*u,1.25,3.74,.82,1.1,.48)}
   s.bags(e*2.4,3.74,e*3.95,3.74,2.4,2)
   for(const end of [-1,1]){
     for(let y=-.05;y<(end<0?4:3);y+=1.2)s.basket(e*4.53,y,end*3.63,.84,1.18,.84,y>2)
     gunSeat(s,e,end,end<0?4.72:3.5,true)
   }
   // Gate posts from an older flood wall, chipped along the edge.
   s.box(e*1.76,1.68,3.73,1.16,3.36,.62,concrete);s.box(e*1.76,.3,3.73,1.2,.7,.68,tint(concrete,.9))
   s.box(e*1.76,3.4,3.73,1.24,.12,.7,tint(concrete,.94))
   for(let k=0;k<3;k++)s.box(e*(1.35+k*.3),3.5+.12*dice(k),3.73+.1*dice(k+3),.018,.3,.018,rust,.2,0,.3*(k-1))
   // Revetments keep blast off the parked truck.
   for(let k=0;k<3;k++)s.basket(e*(2.3+k*1.08),-.06,7.72,1.04,.95,.66)
   s.box(e*wheelStop,.14,bayZ,.2,.2,1.9,concrete)
 }
 for(let k=0;k<8;k++){
   const u=-3.55+k*1.014
   s.basket(u,-.05,-3.84,1,1.25,.7);s.basket(u,1.25,-3.84,.98,1.1,.68)
   if(k>0&&k<7)s.basket(u,2.4,-3.86,.96,1,.62)
 }
 s.box(0,3.52,3.73,2.7,.44,.5,concrete);s.box(0,3.8,3.73,2.8,.1,.58,tint(concrete,.9));plate(s,d,7,3.6,4.03)
 // Command hut in board-marked concrete, one bay open to the yard.
 const h=2.12
 s.box(-1.97,h/2,-3.24,3.75,h,.2,concrete)
 for(const u of [-3.75,-.2])s.box(u,h/2,-2.02,.2,h,2.4,concrete)
 s.box(-2.68,.5,-.9,1.95,1,.2,concrete);s.box(-2.68,1.79,-.9,1.95,.66,.2,concrete)
 for(const u of [-3.48,-1.88])s.box(u,1.23,-.9,.35,.48,.2,concrete)
 s.box(-.47,h/2,-.9,.44,h,.2,concrete);s.box(-1.2,2,-.9,1.06,.26,.2,concrete)
 s.box(-2.68,1.5,-.74,1.28,.03,.34,rust,.5);for(const u of [-3.1,-2.68,-2.26])s.pole([u,.98,-.9],[u,1.48,-.9],.012,dark)
 s.box(-1.97,h+.12,-2.06,4.02,.24,2.72,concrete)
 s.bags(-3.85,-.84,-.15,-.84,h+.24,2);s.bags(-3.85,-3.2,-.15,-3.2,h+.24,2);s.bags(-3.84,-2.9,-3.84,-1.1,h+.24,2)
 s.bags(-3.5,-.66,-2.05,-.66,0,5)
 for(const e of [-.5,.5]){s.box(-1.3+e,h+.54,-2,.94,.05,1.3,panel,.32);s.box(-1.3+e,h+.38,-2.5,.05,.34,.05,steel)}
 for(const [u,z,y] of [[-3.3,-2.7,3],[-2.7,-2.9,2.3]])s.pole([u,h+.2,z],[u+.1,h+y,z-.05],.014,dark)
 s.pole([-2.95,h+.2,-1.5],[-2.95,h+.9,-1.5],.04,steel)
 if(s.fine)s.sheet(10,3,(i,j)=>{const a=i/10*2*PI,r=.14*j;return [-2.95+r*cos(a),h+1+r*sin(a)*.86+.2*r,-1.42+1.6*r*r-.3*r*sin(a)]},tint(steel,1.5),true)
 quarters(s);rack(s);lookout(s,true)
 // Watch post: a concrete back wall, two columns and braced steel.
 s.box(watchX,2.38,-3.22,2.72,4.76,.2,concrete)
 for(const u of [.68,3.18])s.box(u,2.38,-2.66,.2,4.76,.92,concrete)
 for(const u of [1.28,2.98]){s.box(u,2.38,-.72,.24,4.76,.24,concrete);s.box(u,.14,-.72,.36,.28,.36,tint(concrete,.85))}
 s.box(watchX,4.87,watchZ-.04,2.78,.24,2.68,concrete)
 s.pole([1.28,2.6,-.72],[2.98,4.7,-.72],.035,steel);s.pole([2.98,2.6,-.72],[1.28,4.7,-.72],.035,steel);s.pole([1.28,2.55,-.72],[2.98,2.55,-.72],.035,steel)
 ladder(s,3.5,-.62,deck-.35,.3)
 s.net([.5,deck+2.3,-.3],[3.4,deck+2.3,-.3],[3.62,deck+1.5,.12],[.3,deck+1.45,.14],.1,6)
 // Generator with its service side toward the mechanic.
 const g=(u,y,z,w,H,l,c,rx=0)=>s.box(3+u,y,1.5+z,w,H,l,c,rx)
 g(0,.1,0,.72,.12,1.3,dark);g(0,.5,-.08,.58,.66,.94,drab);g(0,.86,-.08,.62,.05,1,tint(drab,.8));g(0,.48,.5,.5,.58,.2,dark)
 for(let k=0;k<6;k++)g(-.3,.3+k*.055,-.3,.02,.025,.38,dark)
 g(-.3,.58,.18,.03,.26,.3,steel);for(const z of [.1,.19,.28])g(-.32,.62,z,.02,.055,.055,white)
 s.pole([3.15,.86,1.2],[3.15,1.34,1.2],.035,rust);s.pole([3.15,1.32,1.2],[3.24,1.44,1.14],.035,rust)
 s.pole([2.72,.1,.95],[2.5,.045,-.5],.018,dark);s.pole([2.5,.045,-.5],[1.3,.045,-1.05],.018,dark)
 const drum=(u,y,z,a=0,k=.84)=>{if(!s.prop('barrel_03',u,y,z,a,k))s.cone(u,y,z,.27*k/.84,.27*k/.84,.93*k,10,steel)}
 drum(-3.6,.02,-.3,2);drum(3.1,.02,.42,1,.8)
 for(let k=0;k<2;k++)s.prop('metal_jerrycan',2.68,.02,.46+k*.21,.2+k*.2,.85)
 for(const [u,y] of [[1.62,.03],[2.36,.03],[2.36,.29],[1.68,.29],[2.02,.55]])s.ammo(u,y,3.13,PI/2)
 s.prop('metal_toolbox',2.44,.02,.86,.5,.9)
 s.prop('wooden_bucket_01',-3.62,.02,.22,.3,.6);s.prop('compost_bag_02',-1.72,.02,3.15,.1,.72)
 garden(s,false)
 // Fuel and stores behind the rear wall, and the radio mast.
 for(const u of [-2.9,-2.3])for(const z of [-4.75,-5.35])drum(u+.06*z,-.02,z,u*z)
 if(s.prop('wooden_crate_02',1.7,-.02,-4.85,PI/2+.1)){s.prop('wooden_crate_02',1.75,.44,-4.9,PI/2);s.prop('wooden_crate_02',2.75,-.02,-5,.2)}
 for(const k of [0,1,2])s.prop('old_tyre',3.9,-.02+.17*k,-5.1,0,1)
 for(let k=0;k<4;k++)s.basket(-3.9+k*1.05,-.2,-6.25,1,1.15,.72)
 const foot=[[-.35,-4.7],[.35,-4.7],[0,-5.3]],mast=(k,y)=>{const [u,z]=foot[k%3],t=1-.72*max(0,y)/10;return [u*t,y,-4.9+(z+4.9)*t]}
 for(let k=0;k<3;k++){
   s.pole(mast(k,-.3),mast(k,10),.03,steel)
   for(let y=0;y<10;y+=1)s.pole(mast(k,y),mast(k+1,y+1),.013,steel)
   s.pole(mast(k,7.5),[[-3.6,2.6,-4],[3.6,2.6,-4],[0,0,-7.2]][k],.008,dark)
 }
 s.pole([0,10,-4.95],[0,11.6,-4.95],.018,dark)
 for(const y of [8.2,9.2]){s.pole([-.75,y,-4.9],[.75,y,-4.9],.014,steel);for(let k=0;k<5;k++)s.pole([-.7+k*.35,y-.3,-4.9],[-.7+k*.35,y+.3,-4.9],.01,steel)}
 // Driftwood from the last high water.
 for(const [u,z,a,l] of [[5.45,-2.6,.3,1.9],[5.75,-3.1,.75,1.4],[-5.5,-2.2,-.4,1.6],[1.2,-6.5,1.3,2.2]])
   s.pole([u-l/2*sin(a),.06,z-l/2*cos(a)],[u+l/2*sin(a),.16,z+l/2*cos(a)],.09,tint(wood,1.2))
}
// A common footprint keeps the moving crew, drone and truck on their saved routes.
function garrison(s,d,n,frame,wall,foot,rocky=false){
 const timber=frame===old
 quarters(s);garden(s,rocky);rack(s);lookout(s,!timber)
 for(const e of [-1,1]){
   for(const end of [-1,1]){
     const u=e*gunX,z=end*gunZ,h=mountHeight(end)-.75
     s.box(u,foot/2-.06,z,1,foot+.12,1,wall)
     s.box(u,foot,z,1.12,.12,1.12,frame)
     gunSeat(s,e,end,foot,!timber)
     for(const a of [-1,1])s.pole([u+.39*a,foot,z-.38],[u+.54*a,h-.12,z+.5],.043,frame)
   }
   s.box(e*wheelStop,.135,bayZ,.2,.19,1.88,frame)
   s.box(e*1.47,1.7,3.7,.56,3.4,.66,wall)
   s.box(e*1.47,3.32,3.7,.66,.16,.76,frame)
   s.box(e*2.89,foot/2,3.72,2.32,foot,.48,wall)
   s.bags(e*1.82,3.72,e*3.92,3.72,foot,2)
   const u=watchX+1.22*e
   for(const z of [-2.95,-.69]){
     s.box(u,2.5,z,.19,5,.19,frame)
     s.box(u,.19,z,.31,.38,.31,wall)
   }
   s.pole([u,.52,-2.95],[u,4.95,-.69],.068,frame)
   s.pole([u,.52,-.69],[u,4.95,-2.95],.068,frame)
   s.box(watchX,4.91,watchZ+e,2.87,.2,.17,frame)
   s.pole([watchX+e*1.21,2.57,-.69],[watchX-e*1.21,4.9,-.69],.057,frame)
 }
 ladder(s,3.48,-.68,deck-.36,.26)
 s.box(0,3.59,3.72,3.6,.38,.56,frame)
 plate(s,d,n,3.6,4.04)
 // Radio room with a service window. The door lines up with the operator's aisle.
 s.box(-1.97,1.08,-3.42,3.68,2.16,.17,wall)
 for(const u of [-3.74,-.21])s.box(u,1.08,-2.14,.16,2.16,2.55,wall)
 s.box(-2.7,.48,-.94,2.02,.96,.18,wall)
 for(const u of [-3.57,-1.84,-.47])s.box(u,1.07,-.94,u===-.47?.45:.29,2.14,.19,frame)
 s.box(-1.98,2.03,-.94,3.62,.26,.21,wall)
 s.box(-2.7,1,-.94,1.9,.085,.37,frame)
 s.box(-2.7,1.76,-.94,1.88,.32,.19,wall)
 s.box(-2.7,1.23,-.98,.05,.63,.06,frame)
 // A field kit beside the medic. Preserve the path to the truck on the gate side.
 s.box(3,.61,1.47,.72,.09,1.31,wood)
 for(const u of [2.73,3.27])for(const z of [.96,1.97])s.box(u,.315,z,.07,.63,.07,frame)
 s.box(2.95,.82,1.21,.47,.33,.46,drab)
 for(const [h,l] of [[.19,.055],[.055,.19]])s.box(2.709,.82,1.21,.017,h,l,white)
 s.prop('metal_toolbox',3,.66,1.78,PI/2,.75)
 s.prop('wooden_bucket_01',-3.45,.03,-.35,.42,.8)
 for(const u of [1.64,2.35])s.ammo(u,.04,3.11,PI/2)
 s.ammo(1.99,.29,3.11,PI/2)
}
function handrail(s,u1,z1,u2,z2,y,c){
 const count=Math.ceil(hypot(u2-u1,z2-z1)/1.42)
 for(let j=0;j<=count;j++){
   const x=u1+(u2-u1)*j/count,z=z1+(z2-z1)*j/count
   s.pole([x,y,z],[x,y+.86,z],.032,c)
 }
 for(const h of [.4,.86])s.pole([u1,y+h,z1],[u2,y+h,z2],.027,c)
}
// M1. A pair of sluice drives and return pipes face the lake to the east.
function dam(s,d){
 garrison(s,d,1,dark,concrete,3.03)
 const oxide=[72,116,112,0]
 for(const e of [-1,1]){
   s.box(e*4.53,1.48,0,.56,3.12,6.27,concrete)
   s.box(e*4.55,3.13,0,.68,.18,6.24,tint(concrete,.8))
   for(let j=-2;j<=2;j++){
     s.box(e*4.9,1.45,j*1.17,.46,3.26,.33,tint(concrete,.85),0,0,e*.09)
     s.box(e*4.99,.25,j*1.17,.53,.65,.54,tint(concrete,.72))
   }
   for(const u of [2,2.5,3,3.5])s.box(e*u,1.4,3.98,.16,2.84,.16,tint(concrete,.82))
   s.box(e*3,3.52,3.7,2.02,.11,.66,dark)
   s.pole([e*1.49,3.88,3.69],[e*1.49,4.58,3.69],.04,steel)
   s.cone(e*1.49,4.58,3.69,.09,.09,.17,7,lamp)
 }
 s.box(0,1.49,-3.9,8.14,3.18,.6,concrete)
 s.box(0,3.16,-4.11,8.17,.21,1.3,dark)
 handrail(s,-3.61,-4.67,3.61,-4.67,3.26,steel)
 for(const u of [-2.51,0,2.51]){
   s.box(u,1.43,-4.24,2.12,2.88,.24,oxide)
   for(let k=0;k<6;k++)s.box(u,.2+k*.49,-4.39,2.12,.094,.12,dark)
   for(const e of [-1,1])s.box(u+e*1.12,1.69,-4.26,.26,3.56,.88,concrete)
   s.box(u,3.58,-4.15,1,.58,.62,oxide)
   s.pole([u,3.73,-4.13],[u,4.82,-4.13],.049,steel)
   s.cone(u,4.76,-4.13,.144,.144,.13,8,dark)
 }
 s.box(-1.98,2.25,-2.16,4.1,.19,2.98,concrete)
 handrail(s,-3.92,-.78,-.18,-.78,2.34,dark)
 for(const z of [-1.89,.13]){
   s.pole([5.58,-.17,z],[5.58,2.03,z],.405,oxide)
   s.pole([5.58,2.03,z],[5.14,2.54,z],.403,oxide)
   s.pole([5.14,2.54,z],[4.52,2.54,z],.4,oxide)
   for(const y of [.34,1.26,1.86])s.cone(5.58,y,z,.46,.46,.1,12,dark)
   for(const x of [5.08,5.41])s.box(x,.32,z+.55,.15,.74,.19,concrete)
 }
 // Pump controls and the water-level gauge.
 s.box(-3.45,2.76,-2.16,.6,.85,.86,oxide)
 for(let j=0;j<7;j++)s.box(-3.45,2.48+j*.09,-1.72,.44,.032,.045,dark)
 s.box(-5.1,1.35,.58,.09,2.7,.28,white)
 for(let k=0;k<13;k++)s.box(-5.152,.15+.2*k,.58,.026,.052,k%5?.14:.28,dark)
 for(const u of [-3.65,-2.95])s.prop('barrel_03',u,0,-5.02,.13,.73)
}
// M2. Squared logs on a dry plinth, pitched roof and a net over the workbench.
function forest(s,d){
 garrison(s,d,2,old,wood,2.64,true)
 for(const e of [-1,1]){
   const u=e*4.51
   s.box(u,.29,0,.61,.74,6.39,stone)
   for(let k=0;k<10;k++){
     const c=tint(old,.78+.42*dice(k+u))
     s.pole([u,.77+k*.227,-3.25],[u,.77+k*.227,3.23],.155,c)
     s.pole([1.73*e,.36+k*.222,3.98],[4.2*e,.36+k*.222,3.98],.127,c)
   }
   for(const z of [-2.58,-1.28,0,1.28,2.58]){
     s.pole([u+e*.19,-.16,z],[u+e*.19,3.18,z],.113,wood)
     s.pole([u+e*.89,-.15,z],[u+e*.21,2.35,z],.093,old)
     for(const y of [.78,2.48])s.cone(u+e*.19,y,z,.126,.126,.11,6,dark)
   }
   for(const h of [1.4,2.2])s.pole([e*1.46,h,4.02],[e*(4.36-h),3.56,4.02],.097,old)
   s.box(e*.84,3.97,3.71,1.97,.12,1.05,tint(drab,.7),0,0,-e*.25)
   s.net([e*1.79,3.38,3.97],[e*4.13,3.38,3.97],[e*4.37,2.39,4.48],[e*1.83,2.03,4.26],.38)
 }
 for(let k=0;k<12;k++)s.pole([-4.13,.03+.24*k,-3.91],[4.13,.03+.24*k,-3.91],.164,tint(wood,.65+.25*dice(k)))
 for(const u of [-3.72,-1.83,0,1.83,3.72])s.pole([u,-.1,-4.06],[u,3.04,-4.06],.13,old)
 for(const e of [-1,1]){
   const roof=(u,t)=>[-1.99+e*t*2.15,3.31-t*1.15,u]
   s.sheet(1,1,(i,j)=>roof(-3.77+i*3.29,j),tint(drab,.76),true)
   for(let j=0;j<11;j++)s.pole(roof(-3.74+j*.32,0),roof(-3.74+j*.32,1),.043,old)
   for(const z of [-3.72,-.53])s.pole(roof(z,0),roof(z,1),.109,wood)
 }
 s.pole([-1.99,3.31,-3.86],[-1.99,3.31,-.41],.12,old)
 s.box(-1.98,2.19,-.95,3.78,.18,.2,old)
 for(let j=0;j<7;j++)s.box(-1.99,2.31+.14*j,-.95,3.41-.5*j,.145,.12,tint(wood,.74+.28*dice(j)))
 s.pole([-3.36,2.11,-2.68],[-3.36,3.58,-2.68],.092,dark)
 s.cone(-3.36,3.57,-2.68,.16,.045,.12,7,rust)
 s.net([1.2,4.86,-.53],[3.67,4.86,-.53],[3.67,2.48,2.95],[1.2,2.48,2.95],.38,10)
 for(const x of [1.2,3.67])s.pole([x,2.48,2.95],[x,3.2,3.66],.045,old)
 // Bark still on the reserve logs. Cut ends face the access road.
 for(let r=0;r<3;r++)for(let j=0;j<5-r;j++){
   const u=5.27+j*.34+r*.17,y=.19+r*.273,z=1.88+.21*dice(j*5+r)
   s.pole([u,y,-1.54],[u,y,z],.176,tint(old,.66+.24*dice(j)))
   s.pole([u,y,z],[u,y,z+.019],.14,tint(wood,1.44))
 }
 for(const x of [-3.39,-2.65,-1.91])s.prop('wooden_crate_02',x,.02,-4.91,dice(x)*.26,.81)
 s.prop('wooden_ladder_02',-4.96,.04,2.94,1.33,.62)
}
// M3. A quarry crane, cut blocks and a shed built from the old rail stock.
function quarry(s,d){
 garrison(s,d,3,dark,stone,2.88,true)
 const ochre=[171,123,56,0]
 for(const e of [-1,1]){
   for(let j=0;j<5;j++)for(let k=0;k<5;k++){
     const z=-2.52+k*1.26,h=.58+.04*dice(j+k)
     s.stamp(cobble,e*4.59,j*.57+.22,z,.98,h*1.17,1.46,.05*sin(7*j+k),tint(stone,.68+.36*dice(e+4*k+5*j)),.14,j*5+k)
   }
   for(const z of [-2.89,0,2.89])s.box(e*4.13,1.56,z,.19,3.26,.18,dark)
   for(const h of [.41,2.72])s.box(e*4.98,h,0,.19,.15,6.63,rust)
   for(let j=0;j<4;j++)for(let k=0;k<3;k++)
     s.stamp(cobble,e*(2.1+k*.75),.35+j*.712,3.96,.87,.79,.39,0,tint(stone,.69+.32*dice(j+k*6)),.14,12*j+k)
   s.box(e*1.62,1.71,4.05,.16,3.52,.16,ochre)
   s.box(e*2.3,3.52,3.82,1.7,.19,.26,dark)
 }
 s.box(0,1.46,-3.87,8.08,3.15,.56,stone)
 // The old cut face steps down at the ends, clear of the corner mounts.
 for(let k=-5;k<=5;k++){
   const u=.74*k,h=3+1.16*cos(k*.64)+dice(k)*.51
   s.stamp(cobble,u,h*.45-.2,-4.63,1.36,h*1.38,1.38,.14*k,tint(rock,.8+.24*dice(k)),.33,5*k)
 }
 for(let k=0;k<6;k++)s.box(-3.7+.68*k,2.28,-2.03,.66,.12,3.1,rust,.1)
 for(const u of [-3.65,-2.28,-.28])s.box(u,2.14,-2.06,.13,.14,3.16,dark,.1)
 // Lattice boom over the stockpile, with counterweight, winch and lifting tackle.
 const x=-2.37,z=-2.91
 s.box(x,2.41,z,1.34,.27,1.06,dark)
 s.cone(x,2.5,z,.53,.48,.46,10,ochre)
 for(const e of [-1,1]){
   const v=z+e*.22
   s.pole([x-.36,2.85,v],[x,6,v],.068,ochre)
   s.pole([x+.36,2.85,v],[x,6,v],.068,ochre)
   for(let j=0;j<6;j++){
     const h=2.98+j*.48,w=.35-.049*j
     s.pole([x-e*w,h,v],[x+e*(w-.049),h+.48,v],.033,dark)
   }
   s.box(x-.62,5.55,v,5.64,.17,.135,ochre)
   s.pole([x-3.36,5.59,v],[x,6.53,v],.026,dark)
   s.pole([x,6.53,v],[x+2.09,5.58,v],.026,dark)
   s.pole([x,5.62,v],[x,6.58,v],.051,ochre)
   s.pole([x-3.05,5.39,v],[x-3.05,2.52,v],.019,dark)
 }
 s.box(x+1.63,5.23,z,.95,.62,.69,concrete)
 s.box(x-3.05,5.49,z,.42,.34,.72,dark)
 s.box(x-3.05,2.44,z,.42,.26,.58,ochre)
 for(const e of [-1,1])s.pole([x-3.05,2.37,z],[x-3.05+e*.35,1.75,z+e*.34],.024,steel)
 for(const e of [-1,1])for(let j=0;j<4;j++){
   const u=e*5.68,v=-2.96+j*1.46,y=groundY(bases[2].x+d*u,bases[2].z+v)-floor-bases[2].h
   for(let k=0;k<(j%2?1:2);k++)s.box(u,y+.4+k*.8,v,1.02,.79,1.26,tint(stone,1-.15*dice(j+k)),0,.06*sin(k))
 }
 s.prop('old_tyre',5.66,.04,2.59,1,.97)
 s.prop('metal_jerrycan',2.98,.03,-.18,-.3,.98)
}
// M5. Carry the timber bridge truss through the gate, square-pinned to stone piers.
function bridgehead(s,d){
 garrison(s,d,5,old,stone,2.76)
 for(const e of [-1,1]){
   s.box(e*4.6,1.27,0,.69,2.72,6.24,old)
   for(let j=0;j<5;j++){
     const z=-3.08+j*1.22
     s.box(e*4.6,.426,z,.95,1.14,.51,tint(stone,.84))
     s.box(e*4.96,1.92,z,.24,2.47,.28,wood)
     s.pole([e*4.99,.99,z],[e*4.99,2.63,z+1.22],.104,wood)
     s.pole([e*4.98,2.63,z],[e*4.98,.99,z+1.22],.087,old)
     for(const y of [1.09,2.64])s.box(e*5.09,y,z,.066,.25,.26,dark)
   }
   for(const y of [.92,2.76])s.box(e*4.89,y,0,.37,.23,6.33,wood)
   handrail(s,e*4.43,-2.92,e*4.43,2.91,2.61,old)
   for(const y of [.68,1.46,2.24]){
     s.box(e*2.92,y,4.04,2.39,.13,.14,old)
     for(const k of [-1,1])s.pole([e*2.84,y-.31,4.054],[e*(2.84+k*.89),y+.32,4.054],.067,wood)
   }
   s.box(e*1.55,2.43,3.74,.31,4.98,.46,wood)
   for(const y of [.45,2.98,4.26])s.box(e*1.55,y,3.74,.36,.148,.52,dark)
   s.pole([e*1.59,4.61,3.78],[e*3.91,3.21,3.73],.103,old)
   s.pole([e*1.55,4.53,3.76],[e*4.56,2.71,1.94],.035,dark)
   s.cone(e*1.55,4.92,3.74,.085,.09,.27,8,lamp)
   s.cone(e*1.55,5.19,3.74,.17,.044,.118,7,old)
   s.box(e*2.6,.154,7.76,2.86,.32,.33,old)
   for(const u of [1.31,3.86]){
     s.cone(e*u,.01,7.76,.178,.129,.92,8,wood)
     s.cone(e*u,.76,7.76,.166,.165,.12,8,rust)
   }
 }
 s.box(0,4.57,3.74,3.36,.164,.39,old)
 for(let j=-2;j<=2;j++){
   s.box(j*.581,4.228,3.73,.105,.68,.27,wood)
   s.pole([j*.581-.26,3.87,3.78],[j*.581+.26,4.51,3.78],.055,old)
 }
 s.box(0,1.41,-3.85,8.14,3,.57,wood)
 for(let j=-5;j<=5;j++)s.box(j*.73,1.46,-4.145,.161,3.07,.19,old)
 for(const e of [-1,1]){
   s.box(-1.95+e*1.036,2.54,-2.09,2.222,.13,3.17,tint(wood,.74),0,0,-e*.355)
   for(let j=0;j<=8;j++)s.box(-1.95+e*.252*j,2.996-j*.094,-2.09,.079,.075,3.23,old)
 }
 for(let j=0;j<5;j++)s.box(-1.95,2.192+j*.145,-.938,3.53-j*.662,.15,.12,tint(old,.77+.2*dice(j)))
 // Replacement deck beams and a hand winch are stocked on the landward side.
 for(let j=0;j<6;j++)s.box(-2.17,.11+j*.178,-4.81,3.32+.11*sin(j),.167,.58,j%2?wood:old)
 for(const x of [-3.31,-1.02])s.box(x,.55,-4.81,.066,1.092,.618,dark)
 s.pole([1.3,.52,-4.81],[2.62,.52,-4.81],.32,sack)
 for(const u of [1.4,2.52]){
   s.pole([u-.037,.52,-4.81],[u+.037,.52,-4.81],.538,old)
   s.box(u,.29,-4.81,.16,.65,.17,dark)
 }
 s.prop('wooden_crate_02',3.49,.01,-4.85,PI/2,.84)
 s.prop('metal_jerrycan',-3.33,.04,3.17,.09,.91)
}

// M6. Wind-scoured ridge, cold-weather hut, parabolic receiver and anemometer.
function summit(s,d,b){
 const armour=[105,115,110,0]
 garrison(s,d,6,steel,concrete,2.91,true)
 for(const e of [-1,1]){
   s.box(e*4.54,1.26,0,.76,2.72,6.31,tint(concrete,.84))
   s.box(e*4.55,2.72,0,.87,.22,6.25,dark)
   for(let j=-3;j<=3;j++){
     const z=j*.893,u=5.21*e,h=2.58+.33*cos(1.77*j)
     const y=min(-.12,groundY(b.x+d*u,b.z+z)-floor-b.h-.63)
     s.stamp(cobble,u,(h+y)/2,z,1.48,h-y,1.42,.31*sin(j),tint(rock,.76+.18*dice(j+e)),.31,3*j)
     s.box(e*4.54,3.04,z,.154,.58,.82,armour,0,.05*j,e*.21)
   }
   for(let j=0;j<4;j++){
     const u=e*(2.016+j*.572)
     s.box(u,1.65,4,.51,2.65,.139,armour)
     for(const y of [.58,2.53])s.box(u,y,4.09,.37,.079,.081,dark)
   }
   s.box(e*2.86,3.24,3.92,2.32,.17,.79,dark)
   s.pole([e*1.43,3.45,3.7],[e*2.28,3.97,3.46],.073,steel)
   s.box(e*1.5,3.96,3.68,1.73,.11,.94,armour,.145)
   s.prop('metal_jerrycan',e*3.16,.03,3.13,e*.14,.82)
 }
 s.box(0,1.47,-3.92,8.14,3.21,.67,concrete)
 for(const y of [.42,1.63,2.81])s.box(0,y,-4.31,8.48,.17,.17,dark)
 s.box(-1.99,2.28,-2.1,4.05,.246,2.92,dark)
 for(let k=0;k<9;k++)s.box(-3.89+k*.47,2.434,-2.1,.068,.079,2.93,steel)
 // The receiver is supported above the roof, behind both gate turrets.
 const x=-2.12,z=-2.41
 s.cone(x,2.39,z,.66,.41,.39,10,concrete)
 s.cone(x,2.78,z,.18,.15,1.84,9,dark)
 for(const e of [-1,1])s.pole([x+e*.78,2.41,z],[x,4.13,z],.059,steel)
 const rim=(k,r)=>{
   const a=PI*k/12,h=r*sin(a),v=.328*r*r
   return [x+r*cos(a),4.63+.77*h+.638*v,z-.638*h+.77*v]
 }
 s.sheet(24,5,(k,j)=>rim(k,.044+j*.266),(i,j)=>tint(concrete,.94+.05*((i+j)%2)),true)
 for(let k=0;k<24;k++){
   s.pole(rim(k,1.374),rim(k+1,1.374),.035,steel)
   if(k%3===0)for(let m=0;m<3;m++)s.pole(rim(k,.46*m),rim(k,.46*(m+1)),.027,dark)
   if(k%8===0)s.pole(rim(k,1.21),[x,5.36,z+.883],.021,dark)
 }
 s.pole([x,5.318,z+.83],[x,5.427,z+.966],.115,armour)
 // Survey mast with directional vanes on the back wall.
 s.pole([.22,-.16,-4.48],[.22,8.82,-4.48],.075,steel)
 for(const y of [4.95,6.84])s.pole([-.47,y,-4.48],[.91,y,-4.48],.028,dark)
 for(const u of [-.46,.91])s.pole([u,6.28,-4.48],[u,7.37,-4.48],.022,dark)
 for(let j=0;j<3;j++){
   const a=j*2*PI/3,u=.22+.43*sin(a),v=-4.48+.43*cos(a)
   s.pole([.22,8.47,-4.48],[u,8.47,v],.023,steel)
   s.cone(u,8.38,v,.085,.124,.145,7,armour)
 }
 s.cone(.22,8.8,-4.48,.085,.074,.156,7,lamp)
 s.prop('wooden_crate_02',1.63,.02,-4.94,.26,.76)
}

// Where the radio operator, the medic and a casualty stand, in u and z.
// The first leg of boardingPose still starts from the common positions.
const places=[{u:-1.25,z:-1.6,turn:-PI/2},{u:2.15,z:1.5,turn:PI/2},{u:2.15,z:-.2,turn:.14}]
const common=[{u:2.105,z:.53},{u:2.97,z:.44}]
export const workplace=(i,k)=>detailed(i)?places[k]:null
// Blend the first leg of the boarding walk, from the new place to the gate lane.
export function fromWork(i,k,p){
 const w=workplace(i,k),b=bases[i],q=common[k],turn=2.43
 // The patrol on the store side walks round the stacks, not through them.
 if(w&&k===2){
   const u=(p.x-b.x)*b.driveSide,z=p.z-b.z,f=(3.79-u)/4.08
   if(z>2.8||f<=0||f>.999)return p
   const from=(z-turn*f)/(1-f),rise=turn-from,s=f*(abs(rise)+4.08),along=s<abs(rise)
   const old=Math.atan2(-4.08*b.driveSide,rise),now=along?(rise<0?PI:0):-PI/2*b.driveSide
   return {...p,x:b.x+b.driveSide*(along?3.79:3.79+abs(rise)-s),z:b.z+(along?from+sign(rise)*s:turn),yaw:p.yaw+now-old}
 }
 if(!w||!q||k>1)return p
 const f=min(1,max(0,(p.z-b.z-q.z)/(turn-q.z)))
 return {...p,x:p.x+b.driveSide*(w.u-q.u)*(1-f),z:p.z+(w.z-q.z)*(1-f)}
}
export function stationMesh(i,props){
 const m=new MeshBuilder(),b=bases[i],s=kit(m,b.driveSide,props)
 ground(s);gateLamps(s);designs[i](s,b.driveSide,b)
 if(m.pos.length/3>65535)throw Error('Quá nhiều đỉnh trong trạm')
 return {...m.build('camp_base'+i),radius:13.5,station:i+1,deskX:-1.9*b.driveSide}
}
// Same packing as the two camps: two UVs and a photograph number in the paint.
export function detailedStations(models){
 return bases.map((_,i)=>{
   const props=[],base=stationMesh(i,props),m=new MeshBuilder()
   for(const [name,x,y,z,a,k] of props){
     const {positions:p,normals:n,colors:c,indices}=models[name],start=m.pos.length/3,s=sin(a),r=cos(a)
     for(let j=0;j<p.length;j+=3){
       m.pos.push(x+k*(r*p[j]+s*p[j+2]),y+k*p[j+1],z+k*(r*p[j+2]-s*p[j]))
       m.norm.push(r*n[j]+s*n[j+2],n[j+1],r*n[j+2]-s*n[j])
       const bits=round(c[j+2]*255)
       m.col.push((c[j]*255+(bits&1)*256)/511,1-(c[j+1]*255+(bits&2)*128)/511,bits>>2)
     }
     for(const j of indices)m.idx.push(start+j)
   }
   if(m.pos.length/3>65535)throw Error(`Trạm quá nhiều đỉnh: ${m.pos.length/3}`)
   return [base,m.build(base.name+'_tools')]
 })
}
