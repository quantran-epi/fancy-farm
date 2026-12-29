// Sky directions use the same yaw, pitch and focal length as eyeCamera.
// The two canvases live behind the transparent world on GPU and CPU alike.
import {DAY,OFFSET} from './climate.js'
const {PI,sin,cos,sqrt,min,max,abs,floor,atan2}=Math,tau=2*PI
function smooth(x){
 x=max(0,min(1,x))
 return x*x*(3-2*x)
}
export const starlight=(night,sky)=>sky===0?smooth((night-.43)/.55):0
export function starAim(time){
 // A slow sweep through the southern sky, continuous at local midnight.
 const phase=tau*(time+OFFSET)/DAY
 return {yaw:-2.63-.58*sin(phase),pitch:-.71,zoom:1}
}
function randomStream(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Galactic longitude zero points into the bright bulge. Rotate about
// that direction so the luminous plane runs obliquely up from the hills.
const tilt=.91,ct=cos(tilt),st=sin(tilt),ce=cos(.71),se=sin(.71)
function galactic(x,y,z){
 const up=y*ce+z*se
 return [y*se-z*ce,x*ct+up*st,up*ct-x*st]
}
export function skyFrame(cam,time){
 const angle=cam.yaw-starAim(time).yaw,s=sin(angle),c=cos(angle)
 const right=galactic(c,0,-s),up=galactic(-s*cam.sp,cam.cp,-c*cam.sp)
 const front=galactic(-s*cam.cp,-cam.sp,-c*cam.cp)
 return {right,up,front}
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function projectStar(p,frame,cam){
 const d=dot(p,frame.front)
 if(d<=0)return
 const x=dot(p,frame.right)/d,y=dot(p,frame.up)/d
 if(abs(x)>cam.hw+.06||abs(y)>cam.hh+.06)return
 return [(cam.hw+x)*cam.focal,(cam.hh-y)*cam.focal]
}

// Bake a small, periodic strip of emission clouds and dark dust once.
// Sample it by direction, never by screen position or the player's feet.
const width=1024,height=160
function nebula(rng){
 const map=new Uint8ClampedArray(width*height*3)
 const field=Float32Array.from({length:65536},rng)
 function noise(x,y,scale){
   const u=x*scale,v=y*scale,i=floor(u),j=floor(v),a=smooth(u-i),b=smooth(v-j)
   const l=i&(scale-1),r=(i+1)&(scale-1),top=(j&255)*256,base=((j+1)&255)*256
   return (field[top+l]*(1-a)+field[top+r]*a)*(1-b)+(field[base+l]*(1-a)+field[base+r]*a)*b
 }
 for(let j=0,k=0;j<height;j++)for(let i=0;i<width;i++){
   const x=i/width,y=(j-height/2)/width
   const warp=noise(x,y,16)-.5
   const bend=y+.026*warp+.013*(noise(x,y,64)-.5)
   const a=noise(x,bend,32),b=noise(x,bend,64),c=noise(x,bend,128),d=noise(x,y,256)
   const cloud=(.15+.74*a+.55*b+.45*c+.27*d)*(.82+.36*rng())
   const centre=Math.exp(-90*(x-.5)**2)
   const rim=smooth(1-abs(y)*12.8)
   const haze=ray(bend,.033)*cloud*rim
   const seam=bend+.009*(a-.4)+.006*(c-.5)
   const dust=1-.92*ray(seam,.004+.005*b)*smooth((d+b+c)*.67)
   const core=ray(bend,.012+.014*centre)*cloud*rim*dust
   const warm=centre*core,blue=haze*(1-centre*.54)
   map[k++]=18*blue+35*haze+97*warm+22*core
   map[k++]=37*blue+20*haze+77*warm+29*core
   map[k++]=83*blue+30*haze+49*warm+36*core
 }
 return map
}
const ray=(v,s)=>Math.exp(-v*v/(s*s))
function catalogue(rng){
 const dots=[]
 for(let i=0;i<13500;i++){
   const band=i>=5300,a=(rng()-.5)*tau
   const z=band?(rng()+rng()+rng()-1.5)*.25:rng()*2-1,r=sqrt(1-z*z)
   const mag=rng()**(band?12:5),hue=rng()
   dots.push([cos(a)*r,sin(a)*r,z,band?.1+.45*mag:.23+.94*mag,
     hue<.16?0:hue>.75?1:2,rng()*tau])
 }
 return dots
}
let mist,stars
function initialize(){
 if(stars)return
 mist=nebula(randomStream(21057))
 stars=catalogue(randomStream(3071))
}
export function panorama(cam,frame,w,h){
 initialize()
 const {front,right,up}=frame,rgb=new Uint8ClampedArray(w*h*4)
 const dx=cam.hw*2/w,dy=cam.hh*2/h
 for(let row=0,k=0;row<h;row++){
   const y=cam.hh-(row+.5)*dy,vertical=y*cam.cp-cam.sp
   const a=front[0]+y*up[0],b=front[1]+y*up[1],c=front[2]+y*up[2]
   for(let col=0;col<w;col++){
     const x=(col+.5)*dx-cam.hw,inv=1/sqrt(1+x*x+y*y),alt=vertical*inv
     const fade=smooth(alt*4.8),haze=(1-max(0,alt))**3
     const v=floor(height/2+(c+x*right[2])*inv*width/tau)
     let j=-1
     if(fade&&v>=0&&v<height){
       const u=floor(width*(.5+atan2(b+x*right[1],a+x*right[0])/tau))&(width-1)
       j=3*(width*v+u)
     }
     rgb[k++]=3+34*haze+(j<0?0:mist[j]*fade)
     rgb[k++]=6+46*haze+(j<0?0:mist[j+1]*fade)
     rgb[k++]=22+69*haze+(j<0?0:mist[j+2]*fade)
     rgb[k++]=255
   }
 }
 return rgb
}
const ink=['#ffdab3','#a3deff','#f9fbff']
function halo(p,x,y,r,color){
 const g=p.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(.23,color+'59');g.addColorStop(1,color+'00')
 p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
}
// Shoot across the same patch of sky from every viewpoint, with a
// short luminous head and a tapered trail which burns away behind it.
export function meteor(time){
 const block=floor(time/35000),rng=randomStream(block+187)
 const age=(time-35000*block-2000-rng()*22000)/1250
 if(age<0||age>1)return
 const x=rng()*.43-.22,y=.49+rng()*.23,sign=rng()<.5?1:-1
 const point=t=>galactic(x+sign*(t-.5)*.55,se+(y-t*.38)*ce,-ce+(y-t*.38)*se)
 return {head:point(age),tail:point(max(0,age-.3)),alpha:smooth(age*6)*smooth((1-age)*3)}
}
function drawMeteor(p,cam,frame,time){
 const flight=meteor(time)
 if(!flight)return
 const a=projectStar(flight.head,frame,cam),b=projectStar(flight.tail,frame,cam)
 if(!a||!b)return
 const trail=p.createLinearGradient(...b,...a)
 trail.addColorStop(0,'#69bfff00');trail.addColorStop(.7,'#8bd5ffae');trail.addColorStop(1,'#fffde9')
 p.globalAlpha=flight.alpha;p.strokeStyle=trail;p.lineWidth=1.35
 p.beginPath();p.moveTo(...b);p.lineTo(...a);p.stroke()
 halo(p,...a,6,'#e2f8ff')
}
// A softly lit crescent above the left shoulder of the galactic bulge.
const crescent=galactic(-.34,se+.24*ce,-ce+.24*se)
function drawMoon(p,frame,cam){
 const center=projectStar(crescent,frame,cam)
 if(!center)return
 const [x,y]=center,r=cam.focal*.036
 p.globalAlpha=.36
 halo(p,x,y,r*5,'#9adfff')
 p.globalAlpha=1
 p.save();p.translate(x,y);p.rotate(-.48)
 p.fillStyle='#112144';p.beginPath();p.arc(0,0,r,0,tau);p.fill()
 p.fillStyle='#fff4cf';p.beginPath();p.arc(0,0,r,PI/2,PI*1.5)
 p.ellipse(0,0,r*.49,r,0,PI*1.5,PI/2,true);p.fill()
 p.restore()
}
function visibleStars(cam,frame){
 const dots=[]
 for(const star of stars){
   const pos=projectStar(star,frame,cam)
   if(!pos)continue
   const alt=dot(star,frame.up)*cam.cp-dot(star,frame.front)*cam.sp
   if(alt<.02)continue
   dots.push([pos[0],pos[1],star[3],ink[star[4]],star[5],smooth((alt-.02)*5)])
 }
 return dots
}
export function nightSky(veil,points){
 let previous,stamp=0,frame,dots,still=false,last=-Infinity,opacity=0
 return function paint(cam,night,sky,time,reduced,density){
   const light=cam&&!cam.indoor?starlight(night,sky):0
   if(!light||cam.hh*cam.cp<=cam.sp){
     if(previous){veil.hidden=points.hidden=true;previous=null}
     return
   }
   const w=Math.round(2*cam.hw*cam.focal),h=Math.round(2*cam.hh*cam.focal)
   const ratio=min(2,density,sqrt(1400000/(w*h)))
   // Translation has no parallax at stellar distances. Only resample the
   // diffuse layer on a turn, a zoom, a resize or a change of sky heading.
   const turn=!previous||cam.yaw!==previous.yaw||cam.pitch!==previous.pitch||
     cam.focal!==previous.focal||cam.hw!==previous.hw||cam.hh!==previous.hh||
     points.width!==Math.round(w*ratio)||abs(time-stamp)>30000
   if(turn){
     stamp=time;previous=cam;frame=skyFrame(cam,time)
     const scale=min(.55,sqrt(69000/(w*h)))
     const a=Math.ceil(w*scale),b=Math.ceil(h*scale)
     if(veil.width!==a||veil.height!==b){veil.width=a;veil.height=b}
     veil.getContext('2d').putImageData(new ImageData(panorama(cam,frame,a,b),a,b),0,0)
     dots=visibleStars(cam,frame)
     if(points.width!==Math.round(w*ratio)||points.height!==Math.round(h*ratio)){
       points.width=Math.round(w*ratio);points.height=Math.round(h*ratio)
     }
     veil.hidden=points.hidden=false
   }
   if(light!==opacity)veil.style.opacity=points.style.opacity=opacity=light
   if(!turn&&still===reduced&&(reduced||abs(time-last)<80))return
   still=reduced;last=time
   const p=points.getContext('2d'),zoom=sqrt(cam.zoom)
   p.setTransform(ratio,0,0,ratio,0,0);p.clearRect(0,0,w,h)
   for(const [x,y,m,color,phase,fade] of dots){
     const a=reduced?1:.89+.11*sin(time*(.001+.00031*phase)+phase)
     const r=(.45+1.34*m)*zoom
     p.globalAlpha=min(1,m*1.4+.14)*fade*a
     p.fillStyle=color;p.fillRect(x-r*.5,y-r*.5,r,r)
     if(m>1.04){
       p.globalAlpha*=.63
       halo(p,x,y,3.9*r,color)
       p.globalAlpha=fade*a
       p.fillStyle=color;p.fillRect(x-r*1.7,y-.28,r*3.4,.56);p.fillRect(x-.28,y-r*1.7,.56,r*3.4)
     }
   }
   drawMoon(p,frame,cam)
   if(!reduced)drawMeteor(p,cam,frame,time)
   p.globalAlpha=1
 }
}
