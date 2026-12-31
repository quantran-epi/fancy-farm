// An anchor must be in front of Minh and on screen. Keep labels at a
// readable size as he turns or zooms, with the nearest one taking priority.
export function eyeLabels(pen,eye,w,h,items,panel){
 const right=panel?.left>w/2?panel.left-6:w-6
 const bottom=panel?.left<=w/2&&panel.top>0?panel.top-6:h-8
 const top=Math.min(118,h*.2)
 const labels=[]
 const projected=[]
 for(const item of items){
   const [u,v,d]=eye.project(...item.point)
   if(d<=.16||u<0||u>w||v<0||v>h||u>right+4||v>bottom+8)continue
   projected.push({...item,u,v,d})
 }
 pen.save()
 pen.textAlign='center'
 for(const obj of projected.sort((a,b)=>a.d-b.d)){
   const {u,v,title,detail}=obj
   pen.font='900 13px Nun,system-ui'
   const titleWidth=pen.measureText(title).width
   pen.font='800 11px Nun,system-ui'
   const width=Math.ceil(Math.max(58,titleWidth,detail?pen.measureText(detail).width:0))+18
   const height=detail?37:25
   if(width>right-6||height>bottom-top)continue
   const x=Math.max(6,Math.min(right-width,u-width/2))
   let y=Math.max(top,Math.min(bottom-height,v-height-10))
   const overlaps=()=>labels.some(p=>x<p.x+p.width+4&&x+width+4>p.x&&y<p.y+p.height+4&&y+height+4>p.y)
   if(overlaps())y-=height+5
   if(y<top||overlaps())continue
   const mid=x+width/2
   if(v>y+height){
     pen.lineWidth=2;pen.strokeStyle='#fff0c6d6'
     pen.beginPath();pen.moveTo(mid,y+height);pen.lineTo(u,v);pen.stroke()
   }
   pen.fillStyle=obj.crew?'#123e39f2':'#40261ff2'
   pen.beginPath();pen.roundRect(x,y,width,height,10);pen.fill()
   pen.strokeStyle='#ffe8b5cf';pen.lineWidth=1;pen.stroke()
   pen.fillStyle=obj.ready?'#c5ff95':'#fff6df'
   pen.font='900 13px Nun,system-ui';pen.fillText(title,mid,y+(detail?15:17))
   if(detail){
     pen.fillStyle='#ffdd88';pen.font='800 11px Nun,system-ui';pen.fillText(detail,mid,y+29)
   }
   labels.push({...obj,x,y,width,height})
 }
 pen.restore()
 return labels
}
export function labelAt(labels,x,y){
 return labels.find(p=>x>=p.x&&x<=p.x+p.width&&y>=p.y&&y<=p.y+p.height)
}
