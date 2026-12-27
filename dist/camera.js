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
