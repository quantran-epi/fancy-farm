// Fixtures in metres, shared by the perspective renderers. The last
// component is the inverse squared radius of the pool of warm light.
import {lightOn} from './power.js'
import {floor as terrainFloor} from './highlands.js'
export const maxLamps=20
const {min,max,ceil,floor}=Math
export function visibleLamps(sources,game,eye,night){
 const found=[]
 for(const [x,y,z,zone=0,radius=2.8] of sources){
   if(zone==='camp'?night<=.038:zone!=='fire'&&!lightOn(game,zone))continue
   if(!eye.sees(x,y,z,radius))continue
   const d2=(x-eye.x)**2+(y-eye.eye)**2+(z-eye.z)**2
   if(d2>45*45)continue
   found.push({x,y,z,radius,d2})
 }
 if(found.length>maxLamps)found.sort((a,b)=>a.d2-b.d2)
 const data=new Float32Array(min(found.length,maxLamps)*4)
 for(let i=0;i<data.length/4;i++){
   const {x,y,z,radius}=found[i]
   data.set([x,y,z,1/(radius*radius)],i*4)
 }
 return data
}

// In the software backend the static colour and reciprocal depth images
// precede the live frame (engine.ts). Shade the static cache once per view.
// Test real surface distance, so a lantern across the yard cannot paint
// the sky or a wall right in front of Minh.
export function shadeRoom(rgb,depth,w,h,focal,eye,lamps,night){
 const gain=.38+.62*night
 for(let i=0;i<lamps.length;i+=4){
   const dx=lamps[i]-eye.x,dy=lamps[i+1]-eye.eye,dz=lamps[i+2]-eye.z
   const inv=lamps[i+3],r=1/Math.sqrt(inv)
   const along=dx*eye.sy+dz*eye.cy
   const u=dx*eye.cy-dz*eye.sy,v=along*eye.sp-dy*eye.cp,d=-along*eye.cp-dy*eye.sp
   if(d+r<.08)continue
   const near=max(.08,d-r),far=d+r
   const bound=a=>focal*a/(a<0?near:far)
   const left=max(0,floor(w/2+bound(u-r))),right=min(w,ceil(w/2-bound(-u-r)))
   const top=max(0,floor(h/2+bound(v-r))),bottom=min(h,ceil(h/2-bound(-v-r)))
   const lo=1/far,hi=1/near
   for(let y=top;y<bottom;y++){
     const ry=(y-h/2)/focal
     for(let x=left,j=w*y+x;x<right;x++,j++){
       const z=depth[j]
       if(z<lo||z>hi)continue
       const a=(x-w/2)/focal/z-u,b=ry/z-v,c=1/z-d
       const dist=a*a+b*b+c*c
       const fall=1-dist*inv
       if(fall<=0)continue
       const level=gain*fall*fall/(1+dist*1.1)
       rgb[4*j]+=215*level
       rgb[4*j+1]+=128*level
       rgb[4*j+2]+=43*level
     }
   }
 }
}

// Only used for the software canvas. The WebGL pass calculates the glow
// against the visible fragment itself without a depth readback.
export function lampGlows(pen,eye,lamps,night,visible){
 for(let i=0;i<lamps.length;i+=4){
   const [x,y,d]=eye.project(lamps[i],lamps[i+1],lamps[i+2])
   if(d<.24||!visible(x,y,d))continue
   const r=min(eye.focal*.5,eye.focal*.91/d)
   if(r<2)continue
   const g=pen.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'rgba(255,251,196,'+(.59+.41*night)+')')
   g.addColorStop(.23,'rgba(255,199,67,'+(.19+.52*night)+')')
   g.addColorStop(1,'#ff8c0000')
   pen.fillStyle=g;pen.fillRect(x-r,y-r,2*r,2*r)
 }
}

// Use only the actual powered lenses emitted by watchParty. Their heading
// already includes sweep, target tracking and the independent switches.
// Store two vec3s per lens: light origin and vector towards the water.
export function towerBeams(actors,eye){
 const beams=[]
 if(!eye||eye.indoor)return beams
 for(const part of actors){
   if(part[0]!=='beamLens')continue
   const [,x,y,z,a]=part,s=Math.sin(a),c=Math.cos(a)
   const u=x+.28*s,v=y+.224,w=z+.28*c
   // Reach past the lower rampart even at the end of a sweep, onto the moat.
   const dx=7.72*s,dy=terrainFloor-.3-v,dz=7.72*c
   if(eye.sees(u+dx/2,v+dy/2,w+dz/2,8.2))beams.push(u,v,w,dx,dy,dz)
 }
 return beams
}

// Soft cross sections for the software fallback. Clip each sample to the
// near plane and to the current live depth (including tower walls).
export function beamGlows(pen,eye,beams,visible){
 for(let i=0;i<beams.length;i+=6){
   for(let j=0;j<=40;j++){
     const u=j/40
     const [x,y,d]=eye.project(beams[i]+u*beams[i+3],beams[i+1]+u*beams[i+4],beams[i+2]+u*beams[i+5])
     if(d<.25||!visible(x,y,d))continue
     const r=eye.flat?eye.focal*(.26+.88*u):min(.55*eye.focal,eye.focal*(.26+.88*u)/d)
     if(r<1)continue
     const g=pen.createRadialGradient(x,y,0,x,y,r)
     g.addColorStop(0,'rgba(255,250,192,'+(j===0?.86:j===40?.48:.21/(1+5*u))+')')
     g.addColorStop(1,'#ffec9d00')
     pen.fillStyle=g;pen.fillRect(x-r,y-r,r*2,r*2)
   }
 }
}
