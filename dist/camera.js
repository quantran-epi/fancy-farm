// Project the pointer onto a horizontal plane through the current focus.
// Both conversions use the camera *destination* so rapid events between two
// frames compose exactly, independent of render rate.
function offset(camera,u,v,unit){
 const x=u/(unit*camera.zoom),z=v/(unit*camera.zoom*Math.sin(camera.pitch))
 const s=Math.sin(camera.yaw),c=Math.cos(camera.yaw)
 return [c*x+s*z,c*z-s*x]
}
export function anchoredMove(camera,unit,oldX,oldY,x,y,yaw,zoom){
 const [ax,az]=offset(camera,oldX,oldY,unit)
 const [bx,bz]=offset({...camera,yaw,zoom},x,y,unit)
 return {x:camera.x+ax-bx,z:camera.z+az-bz,yaw,zoom}
}
// Count completed frames, not refresh callbacks. Exclude time spent in a
// sheet, in a background tab or waiting for the first frame.
export function frameMeter(){
 let start=null,count=0
 return ms=>{
   if(ms==null||start==null||ms<start){start=ms;count=0;return}
   count++
   const span=ms-start
   if(span<1000)return
   const fps=Math.round(count*1000/span)
   count=0;start=ms
   return fps
 }
}

// Center the cabin on its own footprint, leaving the toolbar and cabinet label clear.
export function houseView(w,h,unit){
 const yaw=.304,pitch=.725,portrait=w<=630&&h>w
 const top=portrait?175:50,bottom=portrait?226:h<=550?132:156
 const scale=Math.min(unit,w/14.92,Math.max(1,(h-top-bottom)/11.35))
 const lift=Math.max(0,4.65*scale+bottom-h/2)/(scale*Math.sin(pitch))
 return {x:lift*Math.sin(yaw),z:-.9+lift*Math.cos(yaw),yaw,pitch,zoom:scale/unit}
}

// For an orthographic camera, translating the focus shifts every projected
// point by the same pixel offset and the same depth. Keep the original
// camera for both the scenery and the moving actors, then crop one image.
// Always measure from the original focus so rounding cannot accumulate.
export function viewport(cache,cam,w,h,density,scale,panning,follow=false){
 const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),px=scale*density
 if(cache&&cache.w===w&&cache.h===h&&cache.density===density&&
    cache.scale===scale&&cache.pitch===cam.pitch&&cache.yaw===cam.yaw){
   const dx=cam.x-cache.x,dz=cam.z-cache.z,along=dx*s+dz*c
   const x=Math.round((dx*c-dz*s)*px),y=Math.round(along*Math.sin(cam.pitch)*px)
   if(Math.abs(x)<=cache.pad&&Math.abs(y)<=cache.pad)
     return {cache,left:cache.pad+x,top:cache.pad+y,depth:along*Math.cos(cam.pitch)}
   // Only scroll a detailed, unchanged orthographic background. Keep
   // subpixel motion in the camera instead of accumulating rounding error.
   if(follow&&panning&&cache.pad&&Math.abs(x)<w/2&&Math.abs(y)<h/2){
     const across=x/px,forward=y/(Math.sin(cam.pitch)*px)
     const next={...cache,x:cache.x+c*across+s*forward,z:cache.z-s*across+c*forward}
     return {cache:next,left:cache.pad,top:cache.pad,depth:(along-forward)*Math.cos(cam.pitch),shift:[x,y]}
   }
 }
 // Keep the margin within the software preview budget, even on a tall phone.
 const pad=panning?Math.max(0,Math.min(192,Math.ceil(px*5),
    Math.floor((Math.sqrt((w-h)**2+4*1100000)-w-h)/4))):0
 return {cache:{...cam,w,h,density,scale,pad},left:pad,top:pad,depth:0}
}

// Rolling p95 over rendered frames. Ignore background time and menu pauses.
export function frameStats(){
 let previous=null,offset=0
 const times=[]
 return (ms,report=false)=>{
   if(ms==null||ms<previous){times.length=0;offset=0}
   else if(previous!=null&&ms>previous){
     times[offset]=ms-previous;offset=(offset+1)%180
   }
   previous=ms
   if(report&&times.length)return Math.round(times.slice().sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1])
 }
}

// Trade a little sharpness for smooth frames on a busy GPU. Returns the share of
// the full pixel density to draw at. If a smaller image does not help, the
// limit is elsewhere (a 30 Hz battery saver, for one), so give the pixels back.
export function pacer(){
 let share=1,before=null,settled=false,times=[]
 return ms=>{
   // A pause, a background tab or a loading hitch says nothing about the GPU.
   if(settled||!(ms<140)){times.length=0;return share}
   if(times.push(ms)<75)return share
   const middle=times.sort((a,b)=>a-b)[37]
   times=[]
   if(before&&middle>before.middle*.93){share=before.share;settled=true}
   else if(middle>21&&share>.6){before={middle,share};share=Math.max(.6,share*.84)}
   else before=null
   return share
 }
}
