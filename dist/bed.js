// Tapping a plant opens a card beside the selected bed. Avoid covering the
// plant on a narrow screen, including when the bed sits by the bottom edge.
export function cardPosition(width,height,w,h,u,v,pad){
 const inset=10,fit=(v,limit,margin)=>Math.max(inset,Math.min(v,limit-margin-inset))
 const compact=width<=630&&height>width
 if(compact){
   const above=v>height-h-pad&&v>h+pad
   return {x:Math.round((width-w)/2),y:above?inset:Math.max(inset,height-h-inset),edge:above?'top':'bottom'}
 }
 const x=u+pad+w+inset<width?u+pad:u-pad-w-inset>0?u-w-pad:u-w/2
 const overlap=x<u&&x+w>u
 const y=overlap?(v>height*.5?v-pad-h:v+pad):v-h*.5
 return {x:Math.round(fit(x,width,w)),y:Math.round(fit(y,height,h)),edge:'side'}
}
export function flightPath(x,y,toX,toY){
 const rise=Math.min(124,Math.hypot(toX-x,toY-y)*.31)
 return [0,.2,.4,.6,.8,1].map(t=>{
   const dx=x+(toX-x)*t,dy=Math.max(27,y+(toY-y)*t-4*rise*t*(1-t))
   const s=.52+.65*Math.sin(t*Math.PI)-.26*t
   return {transform:'translate('+dx+'px,'+dy+'px) rotate('+(t*24-12)+'deg) scale('+s+')',opacity:t===1?0:1,offset:t}
 })
}
