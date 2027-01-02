// Trees and grass cut from photographed leaves. WebGL only: a vertex colour above
// 1.5 tells the shader that red and green are a place on the foliage sheet.
import {MeshBuilder,outerHeight,terrainColor} from './landscape.js'
import {roadAt} from './station-roads.js'
import {baseAt} from './outpost-sites.js'
import {shelter,drivewayAt,trailAt} from './highlands.js'
import {shore} from './coast.js'
const {sin,cos,hypot,sqrt,max,min,abs,PI}=Math
// Sheet cells: bough, leaf ball, hanging lances, grass.
const cells=[[0,0],[.5,0],[0,.5],[.5,.5]]
function dice(seed){
 return (a=0,b=1)=>a+(b-a)*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const unit=([x,y,z])=>{const l=hypot(x,y,z)||1;return [x/l,y/l,z/l]}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
// One sprig. foot and tip are the bottom and top centre of the picture.
function card(m,cell,kind,foot,tip,side,half,dark,light,core){
 const [u,v]=cells[cell],e=.006,at=(p,k)=>p.map((c,i)=>c+side[i]*half*k)
 const points=[at(foot,-1),at(foot,1),at(tip,1),at(tip,-1)]
 const place=[[u+e,v+.5-e],[u+.5-e,v+.5-e],[u+.5-e,v+e],[u+e,v+e]]
 const start=m.pos.length/3
 points.forEach((p,i)=>{
   m.pos.push(...p)
   // Light the crown as one round volume, not as a stack of flat cards.
   m.norm.push(...unit([p[0]-core[0],p[1]-core[1],p[2]-core[2]]))
   m.col.push(2+place[i][0],place[i][1],kind+min(.98,max(.02,i<2?dark:light)))
 })
 m.idx.push(start,start+1,start+2,start,start+2,start+3)
}
const bark=[92,74,58]
function conifer(name,{kind=0,tall,wide,rings,low=.13,droop=.34,seed}){
 const m=new MeshBuilder(),r=dice(seed)
 m.cone(0,-.5,0,.17,.03,tall*.94+.5,6,bark)
 for(let i=0;i<rings;i++){
   const t=i/(rings-1),y=tall*(low+(.86-low)*t),reach=wide*(1-t)**.8+.28,n=i<rings*.6?6:5
   for(let j=0;j<n;j++){
     const a=(j+r(-.25,.25))/n*2*PI+i*1.9,l=reach*r(.82,1.12),c=cos(a),s=sin(a),sag=l*droop*r(.6,1.3)*(1-t*.7)
     for(const roll of [-.55,.55]){
       const side=unit([-s*cos(roll),sin(roll),c*cos(roll)])
       card(m,0,kind,[0,y+.1,0],[c*l,y-sag,s*l],side,l*.52,.16+.18*t,.56+.34*t,[0,y-wide*.55,0])
     }
   }
 }
 for(const a of [0,PI/2])card(m,0,kind,[0,tall*.74,0],[0,tall*1.03,0],[cos(a),0,sin(a)],tall*.11,.55,.95,[0,tall*.5,0])
 return m.build(name)
}
function broadleaf(name,{kind=1,clumps,trunk=2.1,girth=.2,cards=26,size=.78,seed}){
 const m=new MeshBuilder(),r=dice(seed)
 m.cone(0,-.5,0,girth*1.35,girth*.7,trunk+.5,7,bark)
 const low=min(...clumps.map(c=>c[1]-c[3])),high=max(...clumps.map(c=>c[1]+c[3]))
 for(const [x,y,z,rad] of clumps){
   const len=hypot(x,y-trunk*.8,z)
   if(len>.3)m.tri([-.07,trunk*.75,0],[.07,trunk*.75,0],[x,y,z],bark),m.tri([0,trunk*.75,-.07],[0,trunk*.75,.07],[x,y,z],bark)
   for(let i=0;i<cards;i++){
     const h=1-2*(i+.5)/cards,a=i*2.4+r(-.3,.3),q=sqrt(1-h*h),n=[q*cos(a),h,q*sin(a)]
     const d=rad*r(.62,.98),p=[x+n[0]*d,y+n[1]*d*.82,z+n[2]*d]
     // Tilted off the surface, so the outline breaks up into sprays.
     const face=unit([n[0]+r(-.55,.55),n[1]+r(-.55,.55),n[2]+r(-.55,.55)])
     const side=unit(cross(face,[r(-.5,.5),1,r(-.5,.5)])),up=cross(side,face),half=size*r(.75,1.15)
     const shade=.16+.62*((p[1]-low)/(high-low))**.8+.14*h
     card(m,1,kind,p.map((v,k)=>v-up[k]*half),p.map((v,k)=>v+up[k]*half),side,half,shade-.1,shade+.12,[x*.55,y-rad*.5,z*.55])
   }
 }
 return m.build(name)
}
function lances(name,{kind=2,stalks,drop,size,seed,culm=[126,142,74]}){
 const m=new MeshBuilder(),r=dice(seed)
 for(const [x,z,h,lx,lz] of stalks){
   const at=t=>[x+lx*t*t,h*t,z+lz*t*t]
   for(let i=0;i<5;i++){
     const a=at(i/5),b=at((i+1)/5),w=.045*(1-i/7)
     for(const [u,v] of [[w,0],[0,w]])m.quad([a[0]-u,a[1],a[2]-v],[a[0]+u,a[1],a[2]+v],[b[0]+u,b[1],b[2]+v],[b[0]-u,b[1],b[2]-v],culm)
   }
   for(let i=0;i<9;i++){
     const t=.38+.64*i/9,p=at(t),a=i*2.4+r(0,1),c=cos(a),s=sin(a),l=size*r(.8,1.2)
     card(m,2,kind,[p[0]+c*l*.75,p[1]-drop*l,p[2]+s*l*.75],[p[0]-c*.1,p[1]+.16,p[2]-s*.1],[-s,0,c],l*.6,.45+.3*t,.5+.42*t,[x,h*.45,z])
   }
 }
 return m.build(name)
}
function tuft(name,{kind=3,n,high,wide,lean,seed}){
 const m=new MeshBuilder(),r=dice(seed)
 for(let i=0;i<n;i++){
   const a=i/n*PI+r(-.2,.2),c=cos(a),s=sin(a),k=r(-lean,lean),h=high*r(.8,1.15),x=r(-.16,.16)*wide,z=r(-.16,.16)*wide
   card(m,3,kind,[x,-.05,z],[x-s*k,h,z+c*k],[c,0,s],wide*.5,.30,.86,[0,-2,0])
 }
 return m.build(name)
}
const oak=[[0,3.25,0,1.15],[1.02,2.85,.45,.85],[-.95,2.95,-.42,.9],[.1,2.8,-1.02,.8],[-.25,2.75,1,.82],[.2,4.05,-.1,.8]]
// Notched floating leaves of mixed size and age, a few lapping over others.
function pads(name){
 const m=new MeshBuilder(),r=dice(61),dull=[[62,92,44],[78,104,48],[54,84,46],[104,104,50]]
 for(let i=0;i<13;i++){
   const a=i*2.4,d=.27*sqrt(i),x=d*cos(a),z=d*sin(a),R=r(.11,.24),y=.035+.004*i,open=r(0,6.3),c=dull[i%4]
   const at=(k,s)=>[x+R*s*cos(open+.22+k*.53),y+(s>.9?.012*(k%2):0),z+R*s*sin(open+.22+k*.53)]
   for(let k=0;k<11;k++){
     m.tri([x,y,z],at(k+1,.6),at(k,.6),c.map(v=>v*1.12))
     m.quad(at(k,.6),at(k+1,.6),at(k+1,1),at(k,1),c.map(v=>v*(k%2?.96:1.04)))
   }
 }
 return m.build(name)
}
export function foliage(){
 return [
  conifer('outerPine',{tall:6.6,wide:1.75,rings:12,seed:11}),
  conifer('outerFrostPine',{kind:5,tall:6.2,wide:1.6,rings:11,seed:12}),
  conifer('outerCedar',{tall:5.4,wide:2.35,rings:8,low:.34,droop:.08,seed:13}),
  broadleaf('outerOak',{clumps:oak,seed:21}),
  broadleaf('outerBlossom',{kind:4,clumps:oak.map(([x,y,z,r])=>[x*1.05,y*.88,z*1.05,r*.92]),trunk:1.8,girth:.16,size:.68,seed:22}),
  broadleaf('outerShrub',{clumps:[[0,.42,0,.55],[.5,.3,.2,.36],[-.42,.3,-.25,.4]],trunk:.2,girth:.05,cards:10,size:.44,seed:23}),
  lances('outerBamboo',{stalks:[[-.5,-.2,5.3,-.9,-.2],[.4,.3,5.8,.8,.5],[0,0,6.2,.2,-.7],[-.2,.5,4.9,-.4,1],[.5,-.4,5.1,1,-.5],[-.1,-.55,5.5,-.5,-.9],[.15,.1,5.9,.5,.6]],drop:.55,size:1.05,seed:31}),
  lances('outerWillow',{stalks:Array.from({length:9},(_,i)=>[0,0,3.3+.25*(i%3),1.5*cos(i*2.4),1.5*sin(i*2.4)]),drop:1.7,size:1.1,seed:32,culm:bark}),
  tuft('outerFern',{n:5,high:1.05,wide:1.15,lean:.45,seed:41}),
  tuft('outerGrass',{n:3,high:.46,wide:.72,lean:.16,seed:42}),
  pads('outerLily')
 ]
}
// Tall grass on open ground, thick in places and bare in others.
export function meadow(){
 const r=dice(4242),out=[]
 for(let i=0;i<45000;i++){
   const x=r(-82,82),z=r(-34,92)
   if(abs(x)<28.2&&z>-9.4&&z<28.2||sin(x*.31+2*sin(z*.17))+sin(z*.37-x*.11)<r(-.9,.9))continue
   if(shore(x,z)<1.6||roadAt(x,z)||baseAt(x,z,1)||drivewayAt(x,z)||shelter(x,z,.8)>=0||trailAt(x,z)?.distance<1.1)continue
   const y=outerHeight(x,z),[red,green,blue]=terrainColor(x,z,y,0)
   if(green<max(red,blue)||hypot(outerHeight(x+.5,z)-y,outerHeight(x,z+.5)-y)>.34)continue
   const s=r(.7,1.35)
   out.push(['outerGrass',x,y,z,r(0,6.3),s,s*r(.7,1.25),s,0])
 }
 return out
}
