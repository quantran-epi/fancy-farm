import {machines,animalState,items} from './farm.js'
import {gpuRenderer} from './gpu.js'
const {cos,sin,PI,abs,min,max,sqrt,hypot,round}=Math;
let seed=19758
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const between=(a,b)=>a+(b-a)*rand(), choice=a=>a[Math.floor(rand()*a.length)]
export const clamp=(v,a,b)=>Math.min(b,Math.max(v,a))
let canvas=document.querySelector('#world'),ctx=null,gpu=null,qualityLevel=1,visible=[],liveActors=[]
const fx=document.querySelector('#fx'),pen=fx.getContext('2d')
let W,H,D,F,eng,frame,geo={},scene=[],objects=[],plots=[],shadowDirty=true,changed=true
const kinds=['carrot','grain','cabbage','tomato','pumpkin','berry']
export const fields=Array.from({length:18},(_,i)=>[[-3.23,-1.37,1.97,3.83][i%4],.4+1.86*Math.floor(i/4)])
fields[16]=[-1.37,7.84];fields[17]=[1.97,7.84]
const cam={x:-.26,z:-.86,yaw:.32,pitch:.70,zoom:1}
const target={...cam}
let scale=1,sy,cy,sp,cp,game,tap,drag,frameT=0,ready=false
export const river=z=>8.07+1.14*sin(z*.481+.9)-.4*sin(z*.225)
const width=z=>1.545+.396*sin(z*.815-1.3)
const trees=[],lamps=[],waves=[],sparks=[]
const onRoad=(x,z)=>min(
  abs(x-.31+.088*sin(z*1.75))-.799-max(0,.15*(z-7)),
  x>-6.4&&x<7.3?abs(z+1.65-.315*sin(x*.92))-.85:15,
  x<-3?abs(z+.95+.167*x)-.714:15,
  x>4?abs(z-.03+.45*max(0,7-x))-.813:15,
  z>4.7?abs(z-5.9-.362*sin(x*.62))-.605:15,
  z<-6?abs(z+7.1-.466*cos(x*.661))-.652:15)
function terrain(){
 let ptr=2100000
 const data=new DataView(eng.memory.buffer)
 const grid=(name,n,m,pos)=>{
    let start=ptr
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      let [x,y,z,r,g,b]=pos(i,j)
      for(let q of [x,y,z]){data.setInt16(ptr,round(q*1000),true);ptr+=2}
      ptr+=3
      for(let q of [r,g,b])data.setUint8(ptr++,clamp(round(q),0,255))
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      let a=j*(n+1)+i,b=a+n+1
      for(let q of [a,b,a+1,b,b+1,a+1]){data.setUint16(ptr,q,true);ptr+=2}
    }
    geo[name]=[start,(n+1)*(m+1),n*m*2]
 }
 // Continuous banks, a grass lip, sandy strata, deep teal centre
 for(let k=0;k<4;k++)for(let l=0;l<4;l++){
  let n=88,name='ground'+k+l
  grid(name,n,n,(i,j)=>{
    let x=-28+14*(k+i/n),z=-28+14*(l+j/n)
    let wave=sin(3*x+sin(2*z))+sin(1.35*z+.438*x)+sin(1.8*x+1.71*z)
    let smooth=sin(.73*x+cos(.53*z))+sin(.83*z+.97*x)
    let edge=abs(x-river(z))-width(z)+wave*.034
    let t=clamp(.51-3.721*(onRoad(x,z)+.065*wave),0,1)
    let noise=between(-3.7,3.7)+wave*3+smooth*4.6
    let r=149+noise*1.45,g=204+noise,b=65+noise*.48
    let h=clamp((max(abs(x),abs(z))-10)*.35,0,1)*(.55+.24*smooth)
    if(edge<.55||x>10&&x<20&&abs(z)<2.9||hypot(x-12.917,z-4.07)<2.8||hypot(x-2.72,z-10.81)<2.2)h=0
    if(x>10&&x<19.53&&abs(z)<2.02)t=max(t,clamp((2.02-abs(z))/.32,0,1))
    if(edge<0){
      let e=clamp(1+edge*1.52,0,1)
      return [x,-.37,z,43+e*58+noise*.35,181+e*40+noise*.43,207+e*15+noise*.484]
    }
    if(edge<.39){
      if(edge<.256)return [x,-.313+edge*.974,z,212+noise,154+noise,89]
      return [x,-.066+(edge-.256)*.51,z,183+noise,199+noise,69]
    }
    return [x,h,z,r+(242+noise*.61-r)*t,g+(193+noise*.81-g)*t,b+(119+noise*.63-b)*t]
  })
  objects.push([name,-21+14*k,-21+14*l])
 }
}
function put(id,x,z,s=1,a=0,y=0,dz=s,dy=s,casts=true){
 let obj=[id,x,y,z,a,s,dy,dz,0,casts];scene.push(obj);return obj
}
const peb=(c,x,y,z,w,h,d,a=0,casts=false)=>put('o'+c,x,z,w,a,y,d,h,casts)
function fence(x,z,num,angle=0){
 for(let i=0;i<num;i++)put('fence',x+1.803*i*cos(angle),z-1.803*i*sin(angle),1,angle)
}
function lamp(x,z){put('lamp',x,z,.88);lamps.push([x,1.58,z])}
function tree(x,z,s=1,id=choice(['apple','tree','oak'])){
 if(x>12.8&&x<21.3&&z>-.95&&z<9.65){rand();return}
 put(id,x,z,s,rand()*6,-.015);trees.push([x,z,s,id])
}
function bush(x,z,s=1){put(choice(['rose','bush','hedge','bush']),x,z,s,rand()*6)}
function world(){
 seed=458487;scene=[];trees.length=lamps.length=waves.length=sparks.length=0
 put('cottage',-5.52,-4.27,1.085,.09)
 put('trough',-6.57,3.835,.927,.042)
 put('trough',-5.257,2.905,1.04,.587)
 for(let i=1;i<4;i++){
   const [,,,x,z]=machines[i]
   put(['','oven','mixer','kettle'][i],x,z,1.32,0)
   put('crate',x-1.02,z+1.419,.64,.179)
   put('rose',x+1.028,z+1.405,.753)
 }
 fence(12.18,-2.063,5)
 for(const x of [11.09,13.567,16.385,19.17])lamp(x,-1.776)
 put('barn',-.73,-7.78,1.055,.22)
 put('mill',4.16,-5.291,1.098,-.046)
 put('bridge',river(0),0,1.021,-.015,-.055)
 put('market',-9.38,-2.46,1.095,.64)
 put('post',-3.085,-2.334,.92,.252)
 put('crate',-4.785,-.459,.87,.09)
 put('hay',-2.97,-5.628,1,-.31); put('hay',-2.147,-5.545,.87,.21);put('hay',-2.61,-5.565,.81,.051,.693)
 for(let j of [-1,1]){put('rose',-5.305+j*1.749,-2.39,1.144);put('sunflower',-5.364+j*1.715,-2.213,.92)}
 tree(-8.08,-4.986,1.17,'apple');tree(-2.927,-4.365,.89,'apple');tree(2.119,-5.984,1.082,'tree')
 tree(5.792,-3.53,.779,'apple');tree(-8.276,-.238,1.121,'cherry')
 tree(-9.386,3.223,.999,'apple');tree(-7.81,6.92,.877,'tree')
 tree(6.222,4.753,.817,'apple');tree(6.289,8.14,.883,'oak')
 tree(6.15,-.698,.754,'tree')
 for(let [x,z] of [[-4.452,4.995],[4.973,4.997],[-7.845,-1.742],[6.775,1.206],[2.812,-2.566],[-1.472,-5.228],[1.317,8.46]])lamp(x,z)
 fence(-3.241,5.29,2);fence(2.139,5.29,2)
 fence(-4.324,.297,3,-PI/2);fence(4.951,.28,3,-PI/2)
 fence(-3.187,-.669,2);fence(2.037,-.669,2)
 fence(-7.726,.859,3,-PI/2);fence(-6.824,-.065,1);fence(-6.827,5.314,1)
 fence(2.98,-2.692,2);fence(-1.294,-5.199,2)
 for(let a of [-1,1])for(let j=0;j<3;j++){
  let x=river(0)+a*(2.631+j*.319)
  bush(x,1.209+rand()*.48,between(.663,1.177));bush(x,-1.158-rand()*.48,between(.635,1.105))
 }
 for(let [x,z] of [[-7.207,.511],[-7.195,1.174],[-6.346,.511]])put('hay',x,z,.82,.13)
 if(game.plots.length<=12)put('sunflower',-3.397,5.663,.877);if(game.plots.length<=14)put('sunflower',3.784,5.544,.886)
 put('sunflower',4.904,-2.848,1.091)
 if(game.plots.length<=14)put('crate',2.33,5.632,.764,-.331)
 if(game.plots.length<=12)put('crate',-2.189,5.55,.698,.214)
 put('crate',-8.208,-1.675,.77,.21)
 for(let [x,z] of [[-8.28,1.18],[-7.98,2.64],[-7.52,5.53],[-5.5,5.3],[-5.116,5.532],[4.82,5.702],[5.7,4.051],[5.424,3.172],[5.425,2.257],[6.08,-2.73],[3.789,-2.8],[-7.77,-3.227],[-7.845,-2.628],[-2.424,-3.117],[-2.767,-3.47],[-4.071,-2.019],[1.88,-4.93],[2.645,-5.241],[1.437,-4.172]])bush(x,z,between(.87,1.51))
 // Small village beyond the main farm, plus the player's extensions
 for(let [x,z,s,a] of [[-10.422,-7.535,.87,.52],[1.73,-11.72,.94,.24],[12.67,-3.96,.959,-.39],[-11.345,4.332,.913,1.339],[-5.813,11.71,.91,PI]]){
   if(abs(river(z)-x)>3.214)put('cottage',x,z,s,a,.136)
 }
 const build=game.build
 if(build[0])put('market',-5.131,8.087,.88,2.735)
 if(build[1])put('cottage',-9.507,8.6,.756,2.492)
 if(build[2])put('barn',12.917,4.07,.819,-1.917)
 if(build[3]){put('mill',2.722,10.811,.784,PI);put('blades',2.722,9.722,.784,PI,2.442)}
 for(let j=0;j<425;j++){
   let x=between(-21,21),z=between(-21,21)
   if((x>-12.8&&x<11.8&&z>-9.76&&z<10.64)||abs(x-river(z))<width(z)+.664||onRoad(x,z)<.11)continue
   if(x>10.3&&x<20.2&&abs(z)<3.55)continue
   if(trees.some(t=>hypot(x-t[0],z-t[1])<1.408))continue
   if([[12.917,4.07],[2.722,10.811],[-5.813,11.71],[12.67,-3.96],[1.73,-11.72],[-10.422,-7.535]].some(([a,b])=>hypot(x-a,z-b)<3.31))continue
   tree(x,z,between(.835,1.767),choice(['tree','oak','cherry','fir','fir','tree']))
 }
 for(let [x,z,id] of [[-11.26,-.192,'oak'],[-10.827,1.266,'fir'],[-8.633,-6.55,'fir'],[-6.943,-7.113,'tree'],[-3.555,-8.549,'cherry'],[2.526,-8.442,'fir'],[5.443,-8.771,'fir'],[6.632,-7.872,'oak'],[11.684,-1.831,'oak'],[11.82,1.722,'cherry'],[10.9,4.15,'tree'],[-7.251,10.096,'apple'],[6.047,10.048,'apple'],[-8.885,6.525,'cherry'],[8.822,6.52,'fir']]){let size=between(.922,1.26);if(x<10||abs(z)>2.52)tree(x,z,size,id)}
 for(let i=0;i<170;i++){
   let z=between(-12,13),x=river(z)+choice([-1,1])*(width(z)+between(.148,.681))
   if(abs(z)<1.096)continue
   if(rand()<.37){let s=between(.128,.394);peb(choice(['a5a48a','878e81']),x,-.084,z,s,s*.874,s*.91,rand()*6,true)}
   else if(rand()<.29)bush(x,z,between(.3,1.0));else put('grass',x,z,between(.75,2.1))
 }
 for(let i=0;i<2800;i++){
   let x=between(-13.88,13.88),z=between(-11,11)
   if(abs(x-river(z))<width(z)+.28)continue
   if(fields.some(([a,b])=>abs(x-a)<.908&&abs(z-b)<.908))continue
   let r=onRoad(x,z)
   if(r<-.054){
     if(rand()<.33){let s=between(.043,.161);peb(choice(['f6c983','f7da98','f1b36a']),x,.003,z,s,.014,s*.717,rand()*6)}
     continue
   }
   if(fields.some(([a,b])=>abs(x-a)<.945&&abs(z-b)<.945))continue
   if(rand()<.244){put('grass',x,z,between(.484,1.21),rand()*6,-.024,1,1,false);continue}
   let s=between(.028,.124)
   peb(choice(['87c935','a3d33c','a3d33c','5cab2b']),x,.006,z,s,.012,s*.592,rand()*6)
   if(rand()<.13){
    let c=choice(['ffd939','fff7ca','ff7680'])
    for(let j=0;j<4;j++)peb(c,x+between(-.179,.179),.09,z+between(-.126,.15),.051,.056,.056)
   }
   if(rand()<.04)put('daisy',x,z,between(.679,1.224))
 }
 for(let i=0;i<146;i++){
   let z=between(-12,12),x=river(z)+between(-.89,.89)*width(z)
   waves.push([x,z,rand()*7])
   if(i%6==0&&abs(z)>1.3){
    peb('5cab2b',x,-.344,z,.181,.016,.149)
    if(i%12===0)peb('ff7680',x,-.26,z,.116,.109,.079)
   }
 }
 for(let i=0;i<81;i++)sparks.push([between(-10,11),between(.21,3.55),between(-9,9),rand()*9])
 plots=[];updatePlots()
}
function updatePlots(){
 let now=Date.now(),diff=plots.length!=game.plots.length
 game.plots.forEach((p,i)=>{
  let stage=p?clamp(Math.floor(5*(1-(p.end-now)/p.duration)),0,5):-1
  let key=p?[p.id,p.wet,stage].join('_'):''
  if(plots[i]?.key===key)return
  diff=true
  let [x,z]=fields[i],list=[[p?.wet&&stage<5?'watered':'plot',x,0,z,0,1,1,1,0,true]]
  if(p){
    for(let j=0;j<9;j++){
      let size=stage===5?1:stage<2?.65+.28*stage:.42+.109*stage
      list.push([stage<2?'sprout':kinds[p.id],x+.543*(j%3-1),.209,z+.544*(Math.floor(j/3)-1),j*1.439,size,size,size,0,true])
    }
  }
  plots[i]={key,list}
 })
 if(diff){shadowDirty=changed=true}
}
export function quality(q){
 qualityLevel=q
 if(ready){gpu?.quality(q);resize()}
}
export function hardware(){return Boolean(gpu)}
function resize(){
 W=innerWidth;H=innerHeight
 let budget=(gpu?[2350000,5400000,8600000]:[1350000,2850000,4260000])[qualityLevel]
 D=min((gpu?[max(1,devicePixelRatio*.76),max(1.5,devicePixelRatio),max(2,devicePixelRatio*1.25)]:[1,max(1.35,devicePixelRatio),max(1.6,devicePixelRatio)])[qualityLevel],sqrt(budget/W/H))
 canvas.width=round(W*D);canvas.height=round(H*D)
 F=min(max(devicePixelRatio,1.25),3)
 if(fx.width!=round(W*F)||fx.height!=round(H*F)){fx.width=round(W*F);fx.height=round(H*F);pen.setTransform(F,0,0,F,0,0)}
 changed=true
}
function project(x,y,z){
 let b=sy*(x-cam.x)+cy*(z-cam.z)
 return [W/2+scale*(cy*(x-cam.x)-sy*(z-cam.z)),H/2+scale*(sp*b+cp*(.4-y)),sp*(y-.4)+cp*b]
}
function unproject(x,y){
 const dx=(x-W/2)/scale,dy=(y-H/2)/scale
 let d
 if(gpu){
   const plane=dy/sp
   eng.camera(4,4,scale,cam.yaw,cam.pitch,cam.x+dx*cy+plane*sy,cam.z+plane*cy-dx*sy)
   eng.begin(0)
   for(const o of visible.concat(liveActors)){
    let [a,b]=project(o[1],o[2],o[3])
    if(Math.abs(a-x)<scale*o[5]*3.9&&Math.abs(b-y)<scale*o[5]*6.5)vector(o,3)
   }
   eng.begin(3)
   d=eng.pick(2,2)
   d=(d===-50?-.4/sp:d)+plane*cp
 }else d=eng.pick(round(x*D),round(y*D))
 const dz=dy*sp+d*cp
 return [cam.x+dx*cy+dz*sy,.4+d*sp-dy*cp,cam.z+dz*cy-dx*sy]
}
function vector(obj,mode){
 let [name,x,y,z,r,s,h,t,q]=obj
 if(mode==0){
   let [u,v]=project(x,y,z),m=s*scale*(s>=.7?4:2)
   if(u< -m||u>W+m||v< -m||v>H+m*1.62)return

 }
 let g=geo[name]
 eng.draw(g[0],g[1],g[2],mode,x,y,z,r,s,h,t,q)
}
function fixed(){
 sy=sin(cam.yaw);cy=cos(cam.yaw);sp=sin(cam.pitch);cp=cos(cam.pitch)
 let ratio=W/H

 const fitX=(abs(cy)*W+abs(sy)*H/sp)*.5
 const fitZ=(abs(sy)*W+abs(cy)*H/sp)*.5
 scale=max(fitX/(27.48-abs(cam.x)),fitZ/(27.48-abs(cam.z)),max(W/33,min(H/15.88,W/(ratio<.76?12.44:17.93)))*cam.zoom)
 const feet=[[.32,2.1,.48],[-5.954,1.976,.785],[-6.824,3.181,.301],[-5.74,4.093,.308],[-6.196,3.259,.286]].map(([x,z,s])=>['o878e81',x,.049,z,0,s,.038,s,0,true])
 if(shadowDirty)visible=scene.concat(...plots.map(p=>p.list))
 if(gpu){
   if(shadowDirty){gpu.setScene(visible,feet);shadowDirty=false}
   gpu.camera({...cam,sy,cy,sp,cp,hw:W/(2*scale),hh:H/(2*scale)})
   changed=false;return
 }
 let buf=eng.camera(canvas.width,canvas.height,D*scale,cam.yaw,cam.pitch,cam.x,cam.z)
 frame=new ImageData(new Uint8ClampedArray(eng.memory.buffer,buf,canvas.width*canvas.height*4),canvas.width,canvas.height)
 let a=visible
 if(shadowDirty){
   eng.begin(1)
   a.forEach(o=>{if(o[9]&&abs(o[1])<17&&abs(o[3])<17)vector(o,1)})
   for(let o of feet)vector(o,1)
   shadowDirty=false
 }
 eng.begin(0)
 objects.forEach(([name,x,z])=>{
   let p=project(x,0,z)
   if(p[0]>=-10.3*scale&&p[0]<=W+10.3*scale&&p[1]>=-9*scale&&p[1]<=H+9*scale)
    vector([name,0,0,0,0,1,1,1,0],2)
 })
 a.forEach(o=>vector(o,0))
 changed=false
}
function animate(t){
 liveActors=[]
 let pose=(name,x,z,a,s,y=0,roll=0,h=s)=>{
  const [u,v]=project(x,y,z),pad=scale*2.47*s
  if(u< -pad||u>W+pad||v< -pad||v>H+pad)return
  liveActors.push([name,x,y,z,a,s,h,s,roll])
 }
 pose('blades',4.091,-3.797,-.046,1.098,3.419,.64-t*.226)
 pose('farmer',.32,2.1,.407+.108*sin(t*.951),1.07+.009*sin(t*3.7),.017)
 const now=Date.now()
 const hens=animalState(game,0,now),cows=animalState(game,1,now)
 const peck=hens.status==='eating',chew=cows.status==='eating'
 pose(chew?'cowEat':'cow',-5.954,1.976,chew?.644+.041*sin(t*5):.735+.195*sin(t*.815),.897,0,chew?.017*sin(6*t):0)
 pose(peck?'henEat':'hen',-6.824,3.181,peck?.289:.22+.512*sin(t*1.35),.851,.017+.019*sin(t*7))
 pose(peck?'henEat':'hen',-5.74,4.093,peck?-1.922:.822+.578*cos(t),.83,.022+.021*sin(t*(peck?9:3.396)))
 pose(peck?'henEat':'hen',-6.196,3.259,peck?-.376:-.7+.47*sin(t),.72,.018+.018*cos(t*(peck?10:3.527)))
 if(peck)pose('cornmeal',-6.57,3.835,.91,.876,.006,0,.86*(1-1.69*hens.done))
 if(chew)pose('fodder',-5.257,2.905,.587,1.01,.01,0,1.092*(1-1.84*cows.done))
 if(hens.status==='ready')pose('eggs',-4.995,4.11,.22,.931)
 if(cows.status==='ready')pose('milk',-4.966,1.354,.29,1.157)
 for(let i=1;i<4;i++){
   const [,,,x,z]=machines[i],q=game.queues[i]
   let running=q.some(job=>job.start<=now&&job.end>now)
   if(i===2)pose('gear',x,z+.735,.0,1.17,2.414,running?t*3.5:.35)
   if(i===1&&running)pose('fire',x,z+.997,0,1.019,1.03,.06*sin(t*7),.831+.15*sin(t*13))
   if(i===1&&q[0]?.end<=now&&q[0].id===10)pose('buns',x,z+1.254,0,1.027)
 }
 updatePins(now,hens,cows)
 if(game.build[1])pose('farmer',-8.79,6.528,1.938,.843+.013*cos(t*3))
 if(gpu){gpu.render(liveActors,waves,t);return}
 eng.begin(3);for(let o of liveActors)vector(o,3)
 ctx.putImageData(frame,0,0)
}
const mapPins=new Map()

function updatePins(t,hens,cows){
 const layer=document.querySelector('#pins')
 if(!layer||!layer.append)return
 let taken=[]
 function pin(key,x,y,z,txt,action,title,kind){
  let el=mapPins.get(key)
  if(!el){
    el=document.createElement('button');el.className='pin';layer.append(el);mapPins.set(key,el)
  }
  const [u,v,d]=project(x,y,z),radius=W<620?23:28
  const blocked=u<radius+9||u>W-radius-9||(W>630&&u>W-109&&abs(v-H*.48)<122)||(u<102&&v<294)||v<(H<550?76:108)||v>H-(W<620&&H>W?173:95)||(!gpu&&eng.pick(round(u*D),round(v*D))>d+.48)||taken.some(([l,b])=>abs(l-u)<radius*2&&abs(b-v)<38)
  el.hidden=blocked||!txt
  if(el.hidden)return
  taken.push([u,v]);el.style.transform='translate3d('+Math.round(u)+'px,'+Math.round(v)+'px,0) translate(-50%,-100%)'
  if(el.dataset.a!==action||el.dataset.label!==txt){
    el.dataset.a=action;el.dataset.label=txt;el.setAttribute('aria-label',title)
    el.textContent=txt;el.className='pin '+kind
  }
 }
 ;[hens,cows].forEach((s,i)=>{
    let food=i?'🥕':'🌾',prod=i?'🥛':'🥚',busy=s.status==='eating'||s.status==='working'
    let label=busy?(s.status==='eating'?food:'⏱')+' '+Math.ceil((s.end-t)/1000)+'s':s.status==='ready'?prod+' ×'+s.amount:food
    const a=i?[-6.18,1.808,1.553]:[-5.736,1.122,4.068]
    pin(i,...a,label,s.status==='ready'?'animal-'+i:'animals',(i?'Bò Sữa':'Gà Mơ')+' · '+(s.status==='ready'?'Thu ngay':s.status==='hungry'?'Cần cho ăn':'Đang sản xuất'),busy?'progress':s.status)
 })
 for(let i=0;i<4;i++){
   let q=game.queues[i],job=q[0],ready=job&&job.end<=t,[machine,,,x,z]=machines[i]
   let txt=job?(ready?items[job.id][1]+' ✓':'⏱ '+Math.ceil((job.end-t)/1000)+'s'):i?machine:''
   pin('m'+i,x,i?2.93:5.473,z,txt,ready?'collect-'+i:'station-'+i,machine+' · '+(ready?'Nhận thành phẩm':'Chế biến'),ready?'ready':job?'progress':'station')
 }
}
let lightLevel=0,sky=0
export function weather(night,weatherId,dusk=0){
 lightLevel=night;sky=weatherId
 let bg=document.querySelector('#tint')
 bg.style.backgroundColor=night>.03?'rgba(27,33,104,'+night*.574+')':dusk>.05?'rgba(255,117,31,'+dusk*.222+')':sky===2?'#375d883b':sky===1?'#507caa21':'transparent'
}
const obscured=(u,v,d)=>!gpu&&eng.pick(round(u*D),round(v*D))>d
function effects(t){
 pen.clearRect(0,0,W,H)
 const oval=(x,y,w,h,c)=>{pen.fillStyle=c;pen.beginPath();pen.ellipse(x,y,w,h,0,0,PI*2);pen.fill()}
 if(!gpu)for(let [x,z,a] of waves){
  if(abs(z)<1.1)continue
  let [u,v,d]=project(x,-.346,z+.086*cos(a+t))
  if(u<0||v<0||u>W||v>H||eng.pick(round(u*D),round(v*D))>d+.064)continue
  let w=scale*(.051+.065*(.99+sin(t*1.9+a)))
  oval(u,v,w,.012*scale,'#ecffff93')
 }
 for(let j=0;j<5;j++){
  let f=(t*.273+j*.2)%1
  let [x,y,d]=project(-4.525-.574*f*f,4.649+1.812*f,-5.182)
  if(!obscured(x,y,d+.259))oval(x,y,(.122+f*.22)*scale,(.126+f*.213)*scale,'rgba(255,255,246,'+(1-f)*.69+')')
 }
 for(let i=1;i<=3;i+=2){
  if(!game.queues[i].some(job=>job.start<=Date.now()&&job.end>Date.now()))continue
  const [,,,mx,mz]=machines[i]
  for(let j=0;j<5;j++){
    let a=(t*.745+j*.2)%1
    const [x,y]=project(mx+(i===1?.642:0)+.178*sin(j+t)*a,2.33+a*.948,mz-(i===1?.405:0))
    oval(x,y,(.094+a*.106)*scale,(.136+a*.096)*scale,'rgba(255,255,255,'+(1-a)*.73+')')
  }
 }
 if(lightLevel>.038){
  for(let l of [...lamps,[-5.38,2.959,-2.334],[-6.594,1.47,-2.343],[-3.989,1.47,-2.827],[4.082,1.25,-3.798],[-.11,2.635,-6.109]]){
    let [x,y,d]=project(...l)
    if(obscured(x,y,d+.399))continue
    let g=pen.createRadialGradient(x,y,1,x,y,scale*1.123)
    g.addColorStop(0,'rgba(255,237,116,'+lightLevel+')');g.addColorStop(.263,'rgba(255,173,43,'+lightLevel*.533+')');g.addColorStop(1,'#ff802300')
    oval(x,y,scale*1.13,scale*1.13,g)
  }
 }
 if(sky===2){
   pen.strokeStyle='#d5eeffc9';pen.lineWidth=1.38;pen.beginPath()
   for(let i=0;i<round(W*H/3200);i++){
     let x=(((i*153.82-109*t)%(W+50))+W+50)%(W+50),y=(i*257.78+669*t)%(H+40)-20
     pen.moveTo(x,y);pen.lineTo(x-2.9,y+14)
   }
   pen.stroke()
 }else{
  for(let [x,y,z,a] of sparks){
   let [u,v,d]=project(x+.45*sin(t*.52+a),y+.242*cos(a+t),z)
   let bright=.45+.49*sin(t*2+a)
   if(!obscured(u,v,d+.021))oval(u,v,1.6,1.6,'rgba(255,254,180,'+bright+')')
  }
 }
 for(let i=0;i<game.plots.length;i++){
  let p=game.plots[i]
  if(!p||p.end>Date.now())continue
  let [x,z]=fields[i],[u,v,d]=project(x+.417,.997+.083*sin(t*3+i),z-.28)
  if(obscured(u,v,d+.008))continue
  let s=(1+sin(t*3.13+i*5))*.059*scale
  pen.fillStyle='#fffde1';pen.beginPath()
  for(let j=0;j<8;j++){let r=j%2?s*.326:s;pen.lineTo(u+cos(j*PI/4)*r,v+sin(j*PI/4)*r*1.3)}
  pen.fill()
 }
}
function render(ms){
 if(!ready)return
 requestAnimationFrame(render)
 if(document.hidden||ms-frameT<(document.getElementById('veil')?.hidden===false?80:gpu?0:30)&&!changed)return
 const delta=Math.max(1,ms-frameT)
 frameT=ms
 if(gpu){
   const ease=1-Math.exp(-Math.min(delta,64)/(drag?31:68))
   for(const key of ['yaw','zoom','x','z','pitch']){
     if(target[key]===cam[key])continue
     let diff=target[key]-cam[key]
     cam[key]=abs(diff)<.00012?target[key]:cam[key]+ease*diff
     changed=true
   }
 }else Object.assign(cam,target)
 if(changed)fixed()
 animate(ms*.001);effects(ms*.001)
}
export function sync(rebuild=false){
 if(!ready)return
 if(rebuild){world();shadowDirty=changed=true}else updatePlots()
}
export function go(x=-.26,z=-.86,zoom=1){
 let yaw=.32+round((target.yaw-.32)/(PI*2))*2*PI
 Object.assign(target,{x,z,yaw,zoom,pitch:.70})
 changed=true
}
function adjust(){
 changed=true
}
export function magnify(val){target.zoom=clamp(target.zoom*val,.694,2.35);adjust()}
export function swivel(step){target.yaw+=step;adjust()}
const points=new Map()
function pinch(){
 let [p,q]=[...points.values()]
 return [hypot(p.x-q.x,p.y-q.y),atan(q.y-p.y,q.x-p.x),(p.x+q.x)/2,(p.y+q.y)/2]
}
const atan=Math.atan2
function pan(dx,dy){
 target.x=clamp(target.x-(dx*cy+dy*sy/sp)/scale,-11,18.5)
 target.z=clamp(target.z-(-dx*sy+dy*cy/sp)/scale,-9,10)
}
function controls(){
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0011))}
 canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId)
   points.set(e.pointerId,{x:e.clientX,y:e.clientY})
   drag={x:e.clientX,y:e.clientY,moved:points.size>1,pan:e.button==2||e.shiftKey}
 }
 canvas.onpointermove=e=>{
   const p=points.get(e.pointerId)
   if(!p||!drag||points.size>2)return
   let x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
   if(hypot(x-drag.x,y-drag.y)>6)drag.moved=true
   if(!drag.moved)return
   if(points.size===2){
     let [d,a,c,b]=pinch()
     p.x=x;p.y=y
     let [d1,a1,c1,b1]=pinch()
     target.yaw+=atan(sin(a1-a),cos(a1-a));pan(c1-c,b1-b);magnify(d1/max(4,d))
   }else{
     if(drag.pan)pan(dx,dy)
     else {target.yaw-=dx*.0051;target.pitch=clamp(target.pitch+dy*.0028,.43,1.159)}
     p.x=x;p.y=y;adjust()
   }
 }
 function end(e){
   if(!points.has(e.pointerId))return
   points.delete(e.pointerId)
   if(drag&&!drag.moved&&e.type=='pointerup'&&e.button===0)hit(e.clientX,e.clientY)
   if(!points.size)drag=null
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 window.addEventListener('resize',()=>resize())
}
function hit(u,v){
 const [x,y,z]=unproject(u,v)
 const near=(a,b,r)=>hypot(a-x,b-z)<r
 let pos=fields.findIndex(([a,b],i)=>i<game.plots.length&&abs(x-a)<.932&&abs(z-b)<.932)
 let action=pos>=0?'plot':near(.32,2.1,.758)?'profile':near(-5.539,-4.292,2.666)?'home':near(-.73,-7.78,2.535)||x< -4.32&&x> -7.91&&z>-.111&&z<5.374?'animals':near(-3.085,-2.334,.579)?'orders':near(4.16,-5.291,2.34)?'craft':near(-9.38,-2.46,1.763)?'shop':abs(x-river(z))<width(z)+.555?'fish':trees.find(t=>t[3]==='apple'&&near(t[0],t[1],t[2]*1.539))?'fruit':null
 const machineIndex=machines.findIndex((m,i)=>i&&near(m[3],m[4],1.325))
 if(machineIndex>0)action='station-'+machineIndex
 if(!action&&game.build[0]&&near(-5.13,8.09,1.432))action='shop'
 if(!action&&game.build[1]&&near(-9.51,8.6,2.197))action='village'
 if(!action&&game.build[2]&&near(12.91,4.07,2.246))action='animals'
 if(!action&&game.build[3]&&near(2.722,10.811,1.852))action='craft'
 if(!action&&y>.701)action='village'
 tap(action,pos,u,v)
}
export async function init(state,onTap){
 game=state;tap=onTap
 const asset=url=>fetch(url,{cache:'no-cache'})
 const [wasm,spec,bin]=await Promise.all([asset('engine.wasm').then(r=>r.arrayBuffer()),asset('models.json').then(r=>r.json()),asset('village.bin.gz').then(r=>r.arrayBuffer())])
 eng=(await WebAssembly.instantiate(wasm,{env:{abort(){throw Error('Bộ nhớ 3D')}}})).instance.exports
 let data=new Uint8Array(bin)
 if(data[0]==31&&data[1]==139)data=new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 if(data.length+65536>=2100000||data.length!==spec.at(-1)[1]+spec.at(-1)[2]*12+spec.at(-1)[3]*6)throw Error('Thiếu mô hình')
 new Uint8Array(eng.memory.buffer,65536,data.length).set(data)
 for(let [n,p,l,f] of spec)geo[n]=[p+65536,l,f]
 terrain()
 try{gpu=gpuRenderer(canvas,geo,eng.memory);gpu?.quality(qualityLevel)}
 catch(error){
   console.warn('GPU fallback',error.message)
   const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;gpu=null
 }
 if(!gpu)ctx=canvas.getContext('2d',{alpha:false})
 else {
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false})
  canvas.addEventListener('webglcontextrestored',()=>{gpu=gpuRenderer(canvas,geo,eng.memory);gpu.quality(qualityLevel);shadowDirty=changed=ready=true;resize();requestAnimationFrame(render)})
 }
 world();controls();resize()
 ready=true;render(1)
}
