// Perspective layers share one wind field. Batch the marks by depth so
// that particle count, not canvas state changes, scales with screen area.
import {storm,snow,frost,isRain,thunderAge} from './climate.js'
const {min,max,round,sin,cos,PI}=Math
const wrap=(x,width)=>((x%width)+width)%width
function drops(p,w,h,t,strong){
 const gust=strong?.59+.12*sin(t*1.37)+.063*cos(t*3.19):.184+.038*sin(t*.86)
 const count=min(1050,round(w*h/(strong?1480:3540)))
 for(let layer=0;layer<2;layer++){
   const speed=(strong?825:602)+layer*217
   const drift=(strong?466:114)*t+(strong?54:12)*sin(1.37*t)
   p.strokeStyle=layer?'#e6f5ffb0':'#cbebff73'
   p.lineWidth=layer?1.45:.86
   p.beginPath()
   for(let i=layer;i<count;i+=2){
     const x=wrap(i*153.82-drift*(1+layer*.26),w+52)-19
     const y=wrap(i*257.78+speed*t,h+60)-30
     const length=(strong?17:9)+layer*5+(i%5)*.66
     p.moveTo(x,y);p.lineTo(x-length*gust,y+length)
   }
   p.stroke()
 }
}
function flakes(p,w,h,t){
 const count=min(630,round(w*h/2180))
 for(let layer=0;layer<3;layer++){
   const speed=32+layer*25,r=.95+.69*layer
   p.fillStyle=['#e2f0ff94','#effaffcc','#ffffffeb'][layer]
   p.beginPath()
   for(let i=layer;i<count;i+=3){
     const drift=(21+11*layer)*t+23*sin(.82*t+i*.34)+31*cos(.53*t)
     const x=wrap(i*134.92-drift,w+22)-11
     const y=wrap(i*263.19+t*(speed+i%13)+9*sin(i*7+t),h+22)-11
     p.moveTo(x+r,y);p.arc(x,y,r,0,2*PI)
   }
   p.fill()
 }
}
function rimIce(p,w,h){
 // Feathery ice crystals grow inward from the glass edges, well clear
 // of the central aiming area and underneath the HUD.
 p.strokeStyle='#d7f6ffb3';p.lineWidth=1.1;p.beginPath()
 const size=min(1,min(w,h)/560)
 for(let i=0;i<34;i++){
   const side=i%2?-1:1,x=side<0?w:0,y=wrap(i*151.6,h)
   const reach=(22+20*(1+cos(i*5.13)))*size
   const a=sin(i*3.29),dx=side*reach*cos(a),dy=reach*sin(a)
   p.moveTo(x,y);p.lineTo(x+dx,y+dy)
   for(let j=1;j<5;j++)for(const sign of [-1,1]){
     const u=x+dx*j*.176,v=y+dy*j*.176,b=a+sign*.94
     const r=reach*(.42-j*.064)
     p.moveTo(u,v);p.lineTo(u+side*r*cos(b),v+r*sin(b))
   }
 }
 p.stroke()
}
export function precipitation(p,w,h,sky,t,now,reduced){
 if(sky!==snow&&sky!==frost&&!isRain(sky))return
 p.save()
 if(sky===snow||sky===frost){
   const edge=p.createRadialGradient(w/2,h/2,min(w,h)*.32,w/2,h/2,Math.hypot(w,h)*.53)
   edge.addColorStop(0,'#d6f1ff00');edge.addColorStop(1,sky===snow?'#dcf2ff55':'#dcfaff98')
   p.fillStyle=edge;p.fillRect(0,0,w,h)
   if(sky===frost)rimIce(p,w,h)
   else flakes(p,w,h,reduced?0:t)
 }else if(!reduced){
   drops(p,w,h,t,sky===storm)
   if(sky===storm){
     const age=thunderAge(now)
     if(age>=0&&age<1000){
       const flash=p.createLinearGradient(0,0,0,h*.89)
       flash.addColorStop(0,'rgba(208,225,255,'+(.32*sin(PI*age/1000)**2)+')')
       flash.addColorStop(1,'#d4edff00')
       p.fillStyle=flash;p.fillRect(0,0,w,h)
     }
   }
 }
 p.restore()
}
