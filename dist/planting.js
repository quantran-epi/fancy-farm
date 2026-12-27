import {gardenRoute} from './work.js'

// The camera and touch targets share an orthographic projection. The
// narrow path between left and right beds is intentionally not tappable.
export function plantingView(fields,rect,width,height){
 const pitch=1.055,s=Math.sin(pitch),c=Math.cos(pitch)
 const [x0,z0]=fields[0],[x1,z1]=fields.at(-1)
 const unit=Math.min((rect.width-12)/(x1-x0+1.86),(rect.height-12)/((z1-z0+1.86)*s),86)
 const cx=(x0+x1)/2,cz=(z0+z1)/2
 const x=cx+(width/2-rect.left-rect.width/2)/unit
 const z=cz+((height/2-rect.top-rect.height/2)/unit+c*(.4-.22))/s
 return {x,z,unit,pitch,targets:fields.map(([fx,fz])=>({
   left:rect.width/2+(fx-cx)*unit,top:rect.height/2+(fz-cz)*s*unit,
   width:unit*1.8,height:unit*1.8*s
 }))}
}

// A tap toggles one bed. A stroke paints an additive selection, even if
// the first cell was already selected. Each bed is visited at most once.
export function plantingSelection(plots,first){
 const free=gardenRoute(plots,'sow')
 const selected=new Set([free.includes(first)?first:free[0]].filter(Number.isInteger))
 return {
   free,selected,
   toggle(i){if(free.includes(i))selected.has(i)?selected.delete(i):selected.add(i)},
   all(){if(selected.size===free.length)selected.clear();else free.forEach(i=>selected.add(i))},
   paint(i){if(free.includes(i))selected.add(i)},
   route(){return free.filter(i=>selected.has(i)&&plots[i]===null)}
 }
}

export function bindPlanting(stage,getSelection,redraw){
 let stroke=null
 const cell=e=>e.target.closest('[data-bed]')
 const bedAt=(x,y)=>document.elementFromPoint(x,y)?.closest('#seedField [data-bed]')
 stage.addEventListener('pointerdown',e=>{
   const target=cell(e)
   if(!target||stroke||!e.isPrimary||e.button!==0)return
   const plan=getSelection()
   stroke={id:e.pointerId,x:e.clientX,y:e.clientY,first:+target.dataset.bed,plan,saved:[...plan.selected]}
   stage.setPointerCapture(e.pointerId)
 })
 function move(e){
   const s=stroke
   if(s?.id!==e.pointerId)return
   const dx=e.clientX-s.x,dy=e.clientY-s.y,dist=Math.hypot(dx,dy)
   if(!s.dragged&&dist<7)return
   s.dragged=true
   const n=Math.max(1,Math.ceil(dist/12)),before=s.plan.selected.size
   s.plan.paint(s.first)
   for(let step=1;step<=n;step++){
     const b=bedAt(s.x+dx*step/n,s.y+dy*step/n)
     if(b)s.plan.paint(+b.dataset.bed)
   }
   s.x=e.clientX;s.y=e.clientY
   if(before!==s.plan.selected.size)redraw()
 }
 stage.addEventListener('pointermove',move)
 function end(e){
   if(stroke?.id!==e.pointerId)return
   const s=stroke
   if(e.type==='pointerup'){
     move(e)
     if(!s.dragged)s.plan.toggle(s.first)
   }else{
     s.plan.selected.clear()
     for(const i of s.saved)s.plan.paint(i)
   }
   stroke=null
   redraw()
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,end)
 stage.addEventListener('click',e=>{
   // Pointer taps were handled above. Keep keyboard and assistive clicks.
   if(e.detail===0&&cell(e)){getSelection().toggle(+cell(e).dataset.bed);redraw()}
 })
}
