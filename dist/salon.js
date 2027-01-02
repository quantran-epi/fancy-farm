// West desk overlooks a relief map, east sofa faces the small cinema.
// Furniture and eye poses use the same world units.
import {bases} from './outpost-sites.js'
import {reach} from './rig.js'
const {hypot,cos,sin,PI}=Math
const cx=1.65
const poses={desk:[-2.36,-1.14,PI,1.43,.28],tv:[cx,2.59,PI,1.32,.014]}
export const salonEye=key=>poses[key]||poses.tv

export function salon(put){
 const box=(k,x,y,z,w,h,d,a=0)=>put('loft_'+k,x,z,w,a,y,d,h)
 for(let n=0;n<19;n++)box(n%2?'oak':'teak',0,0,-3.6+n*.4,8.6,.057,.395)
 for(const d of [-1,1]){
   box('pine',0,1.72,d*3.83,8.67,3.5,.13)
   box('pine',d*4.3,1.72,0,.14,3.5,7.67)
   box('walnut',0,.49,d*3.725,8.6,.95,.085)
   box('honey',0,.922,d*3.664,8.6,.074,.09)
   box('walnut',d*4.2,.49,0,.095,.95,7.58)
   for(let n=0;n<5;n++)box('teak',d*4.15,1.68,n*1.7-3.38,.145,3.4,.11)
 }
 box('walnut',0,3.51,0,8.6,.15,7.62)
 for(const z of [-2.9,-.3,2.3])box('oak',0,3.39,z,8.58,.12,.12)
 // A short divider, with a shared passage behind the chairs.
 box('walnut',-.61,1.72,-1.061,.18,3.49,5.51)
 for(let n=0;n<9;n++)box('teak',-.61,1.64,-3.46+n*.59,.215,3.3,.057)
 for(const x of [-3.61,-1.11,3.56,-.19]){
   box('teak',x,.451,-3.22,.61,.809,.51)
   put('bush',x,-3.24,.513,0,.84)
   box('brass',x,2.57,-3.53,.25,.456,.15)
   box('linen',x,2.57,-3.43,.18,.31,.11)
 }
 for(const x of [-2.36,cx]){
   box('ink',x,1.867,-3.583,2.86,1.721,.138)
   box('shade',x,1.867,-3.499,2.694,1.546,.036)
   box('brass',x,.983,-3.49,.321,.023,.042)
   box('teak',x,.446,-3.052,2.71,.778,.68)
   box('oak',x,.87,-3.052,2.92,.109,.72)
   for(const a of [-1,1]){
     box('walnut',x+a*.674,.48,-2.7,1.245,.642,.046)
     box('brass',x+a*.318,.54,-2.65,.143,.052,.039)
   }
 }
 for(const x of [cx-1.65,cx+1.65]){
   box('ink',x,.924,-2.722,.419,1.78,.485)
   for(const y of [.37,.85,1.42])put('o4c5367',x,-2.46,.168,0,y,.065,.168)
 }
 box('clay',cx,.061,1.866,3.66,.026,3.47)
 box('lagoon',cx,.388,2.666,2.72,.612,1.052)
 box('pine',cx,.88,3.135,2.79,.951,.349)
 for(const side of [-1,1]){
   box('pine',cx+side*1.32,.591,2.572,.315,.937,1.213)
   box('linen',cx+side*.835,.899,2.806,.497,.562,.226,side*.32)
 }
 // Low tea table between the sofa and the screen.
 box('walnut',cx,.4,1.25,1.5,.08,.72)
 for(const a of [-1,1])box('teak',cx+a*.62,.2,1.25,.09,.34,.6)
 // Command desk and paper map.
 box('walnut',-2.36,.463,-2.059,2.826,.867,.988)
 box('honey',-2.36,.943,-2.059,2.99,.119,1.139)
 box('linen',-2.36,1.014,-2.065,1.636,.016,.962)
 for(const j of [-1,1]){
   box('lagoon',-2.36+j*.301,1.026,-2.064,.105,.012,.856,j*.44)
   box('teak',-2.36+j*.444,.61,-1.08,.149,.691,.848)
 }
 box('pine',-2.36,.43,-1.08,.87,.17,.74)
 box('pine',-2.36,.95,-.719,.95,1.167,.126)
 box('ink',-3.456,1.163,-1.881,.354,.286,.274)
 box('iron',-3.595,1.468,-1.86,.032,.411,.032)
 for(let i=0;i<3;i++)box(i===2?'brass':'lagoon',-3.561+i*.096,1.15,-1.738,.061,.069,.029)
 for(let n=0;n<5;n++)box(n%2?'pine':'clay',-1.39+.064*n,1.206,-2.124,.054,.387+.05*cos(n),.306)
}

export function panelPin(b){
 return [-2.36+b.x/138*1.83,1.87-(b.z-42)/135*1.48,-3.451]
}
export function salonTap(cam,a,u,v){
 if(a.room==='desk'){
   let distance=30,index=-1
   for(const [i,b] of bases.entries()){
     const [x,y,d]=cam.project(...panelPin(b)),gap=hypot(x-u,y-v)
     if(d>.08&&gap<distance){index=i;distance=gap}
   }
   return index
 }
 return -1
}
export function playSalon(out,g,a,t,now){
 const powered=!g.power.cut
 const part=(id,x,y,z,w,h,d,yaw=0)=>out.push([id,x,y,z,yaw,w,h,d,0])
 const box=(id,...args)=>part('loft_'+id,...args)
 for(const [i,b] of bases.entries()){
   const x=b.x/138,z=(b.z-42)/135
   part('off7680',-2.36+x,1.053,-2.07+z,.035,.052,.035)
   if(powered){
     const s=g.outposts[i],hot=now<s.sweep?.released||g.guard.raid?.sector===i
     const [dx,dy]=panelPin(b)
     box(hot?'clay':i===a.channel?'brass':'lagoon',dx,dy,-3.451,.185,.101,.046)
     const mask=['bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc'][i]
     for(const [key,u,v] of [['a',0,1],['b',1,.5],['c',1,-.5],['d',0,-1],['e',-1,-.5],['f',-1,.5],['g',0,0]])
       if(mask.includes(key))box('cream',dx+.037*u,dy+.062*v,-3.408,u?.014:.077,u?.069:.013,.017)
     if(hot)part('off7680',dx+.149,dy,-3.426,.038+.018*sin(6*t),.043,.044)
   }
 }
 if(powered){
   // The lounge TV shows a little moving seascape with a day/night palette.
   const night=new Date(now+7*3600000).getUTCHours()
   box(night>=18||night<6?'ink':'lagoon',cx,2.211,-3.466,2.661,.819,.022)
   part('offd939',cx+.531,2.264,-3.41,.185,.185,.04)
   box('pine',cx,1.464,-3.45,2.661,.718,.024)
   for(let n=0;n<12;n++)box('foam',cx+sin(n*17.1)*1.076,1.258+.046*n+.014*sin(t+n),-3.422,.27,.013,.02)
   const boat=cx+1.03*sin(t*.22)
   box('teak',boat,1.756+.023*sin(t*2),-3.382,.31,.081,.05)
   box('cream',boat,1.941+.023*sin(t*2),-3.374,.061,.254,.052)
   box('linen',boat+.079,1.947+.023*sin(t*2),-3.372,.146,.176,.055)
 }
 if(a.room==='desk'||a.room==='tv'){
   const [x,z,heading,eye]=salonEye(a.room)
   for(const side of [-1,1])reach(out,{x,z,a:heading},eye-1.1,.94,side,
     [x-side*.371,a.room==='desk'?1.077:.795,z-.464],heading,0,.356)
 }
}
