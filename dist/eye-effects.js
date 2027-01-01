// The same projected particles feed the software canvas and a single
// depth-tested WebGL draw. All dimensions are in CSS pixels after projection.
import {isRain,snow,storm} from './climate.js'
import {wire,gridY} from './defense.js'
import {watchTraces} from './watch-scene.js'
import {machineRunning,securityLoad} from './power.js'
import {warm} from './life.js'
import {chimney} from './terrace.js'
import {machines} from './farm.js'
const {sin,cos,min,max,abs,PI}=Math
export const dot=0,haze=1,heart=2,star=3,drop=4,line=5
export function particles(){
 let data=new Float32Array(12*128),n=0,eye,width,height
 function reset(cam,w,h){
   eye=cam;width=w;height=h;n=0
 }
 function add(kind,x,y,d,rx,ry,color,alpha=1,angle=0,depthSlope=0){
   const pad=max(rx,ry)
   if(!(d>=.08&&d<240&&alpha>0&&pad>.28&&x>=-pad&&x<=width+pad&&y>=-pad&&y<=height+pad))return
   if(n===data.length){
     const old=data;data=new Float32Array(n*2);data.set(old)
   }
   data[n++]=x;data[n++]=y;data[n++]=d;data[n++]=kind
   data[n++]=rx;data[n++]=ry;data[n++]=angle;data[n++]=depthSlope
   data[n++]=(color>>16)/255;data[n++]=(color>>8&255)/255;data[n++]=(color&255)/255;data[n++]=alpha
 }
 function puff(kind,x,y,z,r,h,color,alpha,limit=60,minimum=0){
   const [u,v,d]=eye.project(x,y,z)
   if(d<.08)return
   const k=eye.focal/d
   add(kind,u,v,d,max(minimum,min(limit,k*r)),max(minimum,min(limit,k*h)),color,alpha)
 }
 // Split at the near plane before projecting a line which crosses the eye.
 // The hardware interpolates reciprocal depth along the projected segment.
 function stroke(a,b,r,color,alpha=1){
   let p=eye.project(...a),q=eye.project(...b)
   if(max(p[2],q[2])<.081)return
   if(p[2]<.08||q[2]<.08){
     const t=(.081-p[2])/(q[2]-p[2])
     const cut=eye.project(...a.map((v,i)=>v+(b[i]-v)*t))
     if(p[2]<.08)p=cut
     else q=cut
   }
   const dx=q[0]-p[0],dy=q[1]-p[1]
   add(line,(p[0]+q[0])/2,(p[1]+q[1])/2,2/(1/p[2]+1/q[2]),
       Math.hypot(dx,dy)/2,r,color,alpha,Math.atan2(dy,dx),.5*(1/q[2]-1/p[2]))
 }
 function paint(ctx,visible){
   for(let i=0;i<n;i+=12){
     const x=data[i],y=data[i+1],d=data[i+2],kind=data[i+3]
     if(!visible(x,y,d,kind===line?.032:.065))continue
     const r=data[i+4],h=data[i+5]
     const color='rgb('+[8,9,10].map(j=>Math.round(data[i+j]*255)).join(',')+')'
     ctx.save()
     ctx.translate(x,y);ctx.globalAlpha=data[i+11];ctx.fillStyle=color
     if(kind===line){ctx.rotate(data[i+6]);ctx.fillRect(-r,-h,2*r,2*h)}
     else{
       ctx.scale(r,h);ctx.beginPath()
       if(kind===heart){
         ctx.moveTo(0,.95);ctx.bezierCurveTo(-1.95,-.36,-.52,-1.55,0,-.56)
         ctx.bezierCurveTo(.52,-1.55,1.95,-.36,0,.95)
       }else if(kind===star){
         for(let j=0;j<8;j++){
           const s=j%2?.27:1
           ctx.lineTo(s*cos(j*PI/4),s*sin(j*PI/4))
         }
       }else if(kind===drop){
         ctx.arc(0,.32,.67,0,PI);ctx.lineTo(0,-1);ctx.closePath()
         ctx.strokeStyle='#25628e';ctx.lineWidth=.26;ctx.stroke()
       }else{
         if(kind===haze){
           const g=ctx.createRadialGradient(0,0,0,0,0,1)
           g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g
         }
         ctx.arc(0,0,1,0,PI*2)
       }
       ctx.fill()
     }
     ctx.restore()
   }
 }
 return {reset,add,puff,stroke,paint,get data(){return data.subarray(0,n)}}
}

// The two casements in models.py and the south-facing pair in cabin-view.js.
// Keep the drops just in front of the painted panes, behind their mullions.
const windows=[[-3.964,2.154,-3.98],[-5.573,2.112,2.2,true],[-3.32,2.17,3.99],[3.35,2.17,3.99]]
export function cabinEffects(batch,eye,g,t,sky,now,reduced){
 for(const i of [1,3]){
   if(!machineRunning(g,i,now))continue
   const [,,,x,z]=machines[i]
   for(let j=0;j<5;j++){
     const a=((reduced?0:t)*.745+j*.2)%1
     batch.puff(haze,x+(i===1?.485*.86:0)+.14*sin(j+(reduced?0:t))*a,(i===1?1.72:1.57)+a*.94,
       z-(i===1?.308*.86:0),.119+a*.142,.15+a*.138,0xffffff,(1-a)*.86)
   }
 }
 if(reduced||!isRain(sky)&&sky!==snow)return
 for(const [i,[x,y,z,side]] of windows.entries()){
   if(!eye.sees(x,y,z,1.25))continue
   const count=sky===storm?31:16
   for(let j=0;j<count;j++){
     const u=((j*.377+i*.238)%1-.5)*(i<2?1.79:1.67)
     const v=y+.68-((j*.237+t*(sky===snow?.14:sky===storm?1.56:.6+j%3*.19))%1)*1.24
     const a=side?x:x+u,b=side?z+u:z
     if(sky===snow)batch.puff(dot,a,v,b,.022,.022,0xf1faff,.9,2.2,1.05)
     else batch.stroke([a,v,b],[a,v-.143,b],.73,0xdcfbff,.79)
   }
 }
}
export function outdoorEffects(batch,eye,g,time,sky,night,reduced,env){
 const {waves,sparks,insects,waterfalls,ground}=env
 const t=reduced?0:time
 if(warm(g.life))for(let j=0;j<8;j++){
   const f=(t*.19+j/8)%1
   batch.puff(haze,chimney[0]-.96*f*f,chimney[1]+2.72*f,chimney[2],.211+f*.45,.25+f*.39,0xfffff6,(1-f)*.89)
 }
 // WebGL has animated water and rain rings in its material.
 if(waves&&eye.sees(6.9,-.124,.5,3))for(const [x,z,a] of waves){
   batch.puff(dot,x,-.117,z+.086*cos(a+t),.051+.065*(.99+sin(t*1.9+a)),.012,0xecffff,.57,22)
 }
 if(reduced)return
 for(const wf of waterfalls){
   if(!eye.sees(wf.x,wf.botY+2,wf.z,4))continue
   for(let j=0;j<3;j++){
     const f=(t*.38+j/3)%1,r=.85+f*1.45
     batch.puff(haze,wf.x+sin(t+j*2)*.9,wf.botY+.4+f*2.9,wf.z+cos(t*.8+j)*.9,r*1.15,r*.78,0xe8f8ff,(1-f)*.42,86)
   }
 }
 if(sky>=2)return
 for(const [x,y,z,a] of sparks){
   batch.puff(dot,x+.45*sin(t*.52+a),y+.242*cos(a+t),z,.021,.021,0xfffeb4,.45+.49*sin(t*2+a),1.75)
 }
 const dark=night>.25
 for(const ins of insects){
   const x=ins.x+sin(t*ins.speed+ins.phase)*2.1,z=ins.z+cos(t*ins.speed*.8+ins.phase)*1.8
   if(!eye.across(x,z,1))continue
   const y=ground(x,z)+(dark?1.35:1)+sin(t*3.2+ins.phase)*.45
   if(dark){
     const b=.35+.65*max(0,sin(t*2.6+ins.phase))
     batch.puff(haze,x,y,z,.18,.18,0xfff496,b,6,1.55)
   }else{
     const flap=.025+.108*abs(sin(t*11+ins.phase))
     batch.puff(dot,x,y,z,flap,.071,parseInt(ins.hue.slice(1),16),.94,4,.67)
   }
 }
}

// Keep the old field selection and tour cues on the soil. Short segments
// allow the software renderer to hide individual sections behind plants.
export function gardenEffects(batch,eye,plots,fields,scale,selected,tour,showDry,t){
 for(let i=0;i<plots.length;i++){
   const p=plots[i]
   if(!p||!fields[i])continue
   const [x,z]=fields[i]
   if(!eye.sees(x,1,z,.8))continue
   if(p.grown>=p.duration){
     const k=.5+.5*sin(t*3.13+i*5)
     batch.puff(star,x+.417,.997+.083*sin(t*3+i),z-.28,.083,.11,0xfffde1,.24+.76*k,10,3)
   }else if(showDry&&!p.wet){
     batch.puff(drop,x,.994+.062*sin(t*2),z,.066,.087,0xa1f3ff,1,9,4)
   }
 }
 for(const [id,ring] of [[selected,false],[tour,true]]){
   if(!fields[id])continue
   const [x,z]=fields[id],r=.915*scale
   if(!eye.sees(x,.26,z,r*1.5))continue
   let last
   for(let i=0;i<=40;i++){
     const a=PI*i/20,c=cos(a),s=sin(a)
     const k=ring?r:r/max(abs(c),abs(s))
     const point=[x+c*k,.267,z+s*k]
     if(last)batch.stroke(last,point,1.5,ring?0xffde70:0xfff4a7,.96)
     last=point
   }
 }
}

// A patrol torch is battery powered. Only the fence and tower equipment
// follow the house breaker. The hand rig already controls torchGlass.
export function guardEffects(batch,eye,g,now,actors){
 if(securityLoad(g.power,now).fence)for(const p of wire){
   if(!eye.sees(p.x,gridY+.834,p.z,.2))continue
   // Move the indicator from the centre to the visible ceramic surface.
   const dx=eye.x-p.x,dz=eye.z-p.z,k=.116/max(.116,Math.hypot(dx,dz))
   const x=p.x+dx*k,z=p.z+dz*k
   batch.puff(haze,x,gridY+.834,z,.123,.123,0x4effff,.56,9)
   batch.puff(dot,x,gridY+.834,z,.033,.033,0x8affff,.93,3.6,1)
 }
 for(const part of actors){
   if(part[0]!=='torchGlass')continue
   const [,u,y,v,a,s]=part,dx=sin(a),dz=cos(a)
   const x=u+.281*s*dx,z=v+.281*s*dz
   if(!eye.sees(x+1.73*dx,y*.5,z+1.73*dz,2.4))continue
   batch.puff(dot,x+.012*dx,y,z+.012*dz,.079,.079,0xfffed7,1,6)
   for(let j=1;j<=24;j++){
     const k=j/24,r=.109+.431*k
     batch.puff(haze,x+3.46*k*dx,y+(.06-y)*k,z+3.46*k*dz,r,r,0xfff4a1,
       j===24?.6:.32/(1+5*k),84)
   }
 }
 watchTraces(g,now,(from,to,turret)=>{
   // Short pieces also clip properly against intervening terrain on CPU.
   const color=turret?0xffe49b:0xffd568
   let last=from
   for(let j=1;j<=24;j++){
     const point=from.map((v,i)=>v+(to[i]-v)*j/24)
     batch.stroke(last,point,turret?.8:1,color)
     last=point
   }
 })
}
