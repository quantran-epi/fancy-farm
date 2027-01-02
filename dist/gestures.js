import {reach,smooth} from './rig.js'
import {minuteOf} from './climate.js'
import {home,slant} from './yard-plan.js'
const {sin,cos,PI,min,max}=Math

// Carry props in the body frame. They stay on the wrist even if the
// player tilts the camera to look up or down.
export function gesture(out,hero,eye,kind,age,now=Date.now()){
 const {a,x,z}=hero,c=cos(a),s=sin(a)
 const radio=kind==='radio',rain=kind==='rain'
 const lift=rain?1:smooth(age/.43)*smooth(((radio?4.7:3.5)-age)/.46)
 const h=eye-.84+lift*(radio?.656:.731),d=.315+(radio?.246:.298)*lift
 const point=(u,v,w)=>[x+c*u+s*w,h+v,z-s*u+c*w]
 const part=(k,u,v,w,width,height,depth,roll=0,yaw=0)=>
   out.push(['loft_'+k,...point(u,v,w),a+yaw,width,height,depth,roll])
 if(rain){
   const u=-.404,w=.324
   reach(out,hero,eye-1.42,1,-1,point(u,-.316,w),a,0,.369)
   part('brass',u,.136,w,.023,1.266,.023)
   part('walnut',u,-.326,w,.052,.288,.052)
   for(let n=0;n<8;n++){
     const t=n*PI/4
     part(n%2?'lagoon':'pine',u+.411*sin(t),.671,w+.411*cos(t),.692,.061,.804,0,t)
     part('pine',u+.801*sin(t),.578,w+.801*cos(t),.661,.128,.052,0,t)
   }
   return
 }
 if(radio){
   // Read the light, listen at the right ear, then speak into the grille.
   // Keep the palm in the handset frame through the whole 4.7 s gesture.
   const ear=smooth((age-1.13)/.59)*smooth((2.81-age)/.57)
   const speak=smooth((age-2.34)/.61)*smooth((4.31-age)/.55)
   const u=-.191-.096*ear+.074*speak,v=.127*ear-.024*speak
   const w=d-.386*ear-.123*speak,yaw=.64*ear+.26*speak
   const x=-.097,z=-.015
   reach(out,hero,eye-1.36,1,-1,point(u+x*cos(yaw)+z*sin(yaw),v-.083,w-x*sin(yaw)+z*cos(yaw)),a+yaw+1.06,0,.36)
   out.push(['minhRadio',...point(u,v,w),a+PI+yaw,1,1,1,0])
   return
 }
 // The face is mounted on the forearm just behind the grip.
 const u=.081
 reach(out,hero,eye-1.32,1,1,point(u-.116,-.074,d),a,0,.379)
 part('walnut',u,-.004,d-.089,.134,.186,.197)
 part('brass',u,.039,d-.174,.186,.187,.045)
 part('ink',u,.039,d-.203,.164,.164,.018)
 for(let j=0;j<12;j++){
   const angle=j*PI/6
   part(j%3?'cream':'brass',u-.069*sin(angle),.039+.069*cos(angle),d-.217,.007,.016,.006,angle)
 }
 const minutes=minuteOf(now)
 for(const [angle,len,color] of [[minutes*PI/360,.044,'cream'],[minutes*PI/30,.069,'brass']])
   part(color,u-len*sin(angle)/2,.039+len*cos(angle)/2,d-.224,.009,len,.007,angle)
}

export function doorGrip(out,hero,open,age,indoor){
 const a=slant.house+1.42*open
 const knob=indoor?[.57,1.18,3.91]:[-5.554+home+1.096*(.925*cos(a)+.142*sin(a)),.966,-2.39+1.096*(.142*cos(a)-.925*sin(a))]
 const lift=smooth(age/.203)*smooth(((indoor?.502:.535)-age)/.183)
 const side=indoor?1:-1
 const p=[hero.x+side*.31*cos(hero.a),.582,hero.z-side*.31*sin(hero.a)]
 const hand=p.map((k,i)=>k+(knob[i]-k)*lift)
 reach(out,hero,.19,.955,side,hand,hero.a,0,.369)
 return knob
}

// The Blender prop has a baked full surface. An open rim and a separate
// liquid surface allow the level to fall while the cup itself stays rigid.
export function ceramic(out,since,now){
 const index=out.findIndex(o=>o[0]==='coffee')
 if(index<0||!since)return
 const [,x,y,z,a,w,h,d,roll]=out[index]
 const ca=cos(a),sa=sin(a),c=cos(roll),s=sin(roll)
 out.splice(index,1)
 const part=(name,u,v,q,width,height,depth,angle=0)=>{
   const f=u*w*c-v*h*s
   out.push([name,x+ca*f+sa*q*d,y+u*w*s+v*h*c,z-sa*f+ca*q*d,a+angle,width*w,height*h,depth*d,roll])
 }
 for(let i=0;i<16;i++){
   const j=i*PI/8
   part('loft_cream',.117*sin(j),.107,.117*cos(j),.051,.211,.019,j)
 }
 part('loft_lip',0,.004,0,.242,.018,.242)
 part('loft_cream',-.181,.105,0,.028,.142,.048)
 for(const v of [.047,.16])part('loft_cream',-.152,v,0,.072,.03,.046)
 const fill=1-min(1,max(0,(now-since)/22700))
 if(fill>.015){
   const level=.024+.17*fill
   for(let i=-4;i<=4;i++)part('loft_walnut',0,level,i*.024,.216*Math.sqrt(1-(i/4.62)**2),.01,.027)
   for(let j=0;j<3;j++){
     const k=(now/1740+j*.33)%1,r=.014*(1-k)
     out.push(['oeffae0',x+.044*sin(7*k+j),y+.26+.201*k,z+.039*cos(j),0,r,2*r,r,0])
   }
 }
}
