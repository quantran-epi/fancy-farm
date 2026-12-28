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

// Projected house bounds at the default angle, including Mai's room on
// the right. Reserve the toolbar and the two labels below the front wall.
export function houseView(w,h,unit){
 const yaw=.304,pitch=.725,portrait=w<=630&&h>w
 const top=portrait?175:50,bottom=portrait?226:h<=550?132:156
 const scale=Math.min(unit,w/20.4,Math.max(1,(h-top-bottom)/11))
 const lift=Math.max(0,4.35*scale+bottom-h/2)/(scale*Math.sin(pitch))
 return {x:2.29+lift*Math.sin(yaw),z:-.9+lift*Math.cos(yaw),yaw,pitch,zoom:scale/unit}
}

// For an orthographic camera, translating the focus shifts every projected
// point by the same pixel offset and the same depth. Keep the original
// camera for both the scenery and the moving actors, then crop one image.
// Always measure from the original focus so rounding cannot accumulate.
export function viewport(cache,cam,w,h,density,scale,panning){
 const s=Math.sin(cam.yaw),c=Math.cos(cam.yaw),px=scale*density
 if(cache&&cache.w===w&&cache.h===h&&cache.density===density&&
    cache.scale===scale&&cache.pitch===cam.pitch&&cache.yaw===cam.yaw){
   const dx=cam.x-cache.x,dz=cam.z-cache.z,along=dx*s+dz*c
   const x=Math.round((dx*c-dz*s)*px),y=Math.round(along*Math.sin(cam.pitch)*px)
   if(Math.abs(x)<=cache.pad&&Math.abs(y)<=cache.pad)
     return {cache,left:cache.pad+x,top:cache.pad+y,depth:along*Math.cos(cam.pitch)}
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
