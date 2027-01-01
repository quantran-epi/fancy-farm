// The neck rotates about the base of the skull. Jaw motion then inherits
// both the tilt and the yaw of the head. All coordinates here are metres.
import {mealLength} from './farm.js'
import {smooth} from './rig.js'
import {west,grainTub} from './yard-plan.js'
const {cos,sin,PI}=Math
function reach(state){
 if(state.status!=='eating')return 0
 return smooth(state.mealSeconds/.75)*smooth((mealLength-state.mealSeconds)/1.25)
}
function level(s){
 return (.2+.8*smooth(s.mealSeconds/.68))*(1-.58*smooth(s.mealSeconds/mealLength))
}
function cow(pose,t,x,z,yaw,s,dip,still){
 const a=yaw-PI/2
 const c=cos(a),d=-sin(a)
 const chew=6.6*t
 const look=dip*.033*sin(t*2.9)+(1-dip)*.23*sin(.814*t)
 const bend=-dip*(.505+.085*sin(t*2.76)+.074*sin(t*1.6))+(1-dip)*.044*cos(t*1.709)
 const angle=a+look
 const hx=x+.331*s*c,hz=z+.331*s*d,hy=.91*s
 pose('dairyBody',x,z,a,s)
 pose('dairyHead',hx,hz,angle,s,hy,bend)
 const jaw=still?0:dip
 const height=-.195-jaw*(.024-.024*cos(chew))
 const dx=.79*cos(bend)-height*sin(bend),dy=.79*sin(bend)+height*cos(bend)
 const shift=.033*jaw*sin(chew)
 pose('dairyJaw',hx+s*(dx*cos(angle)+shift*sin(angle)),hz+s*(-dx*sin(angle)+shift*cos(angle)),angle,s,hy+s*dy,bend)
}
function hen(pose,t,x,z,yaw,s,dip,still){
 const a=yaw-PI/2
 // Rapid paired pecks with an occasional pause to swallow.
 const rhythm=still?.85:(.5+.5*cos(t*10.9))**2*smooth(1.1+1.5*cos(t*1.951))
 const glance=(1-dip)*.51*sin(t*1.62)+dip*.095*sin(4*t)
 const tilt=(1-dip)*.096*sin(2.13*t)-dip*(.185+.569*rhythm)
 pose('pulletBody',x,z,a,s,.008)
 pose('pulletHead',x+.119*s*cos(a),z-.119*s*sin(a),a+glance,s,.008+.49*s,tilt)
}
export const hensAt=[[-6.92,2.99,.36,.69],[-5.99,3.64,-1.83,.65],[-6.27,3.02,-.35,.65]]
export function yard(place,t,flocks,hens,cows,milking,still){
 const pose=(id,x,...rest)=>place(id,x+west,...rest)
 if(still)t=0
 const peck=reach(hens),graze=reach(cows)
 for(let j=0;j<Math.min(flocks[1].adults,3);j++){
   if(j===0)cow(pose,milking?0:t,-5.954,1.976,.644,.897,graze,still)
   else cow(pose,t+j*2.1,-7.042+1.123*(j-1),.686,.86,.537,0,still)
 }
 for(let j=0;j<Math.min(2,flocks[1].young.length);j++)cow(pose,t+j,-7.152,1.692+.682*j,1.65,.363,0,still)
 for(let j=0;j<Math.min(4,flocks[0].young.length);j++)hen(pose,t+j,-6.47+.325*j,4.19,-2.95,.259,0,still)
 for(let j=0;j<Math.min(flocks[0].adults,6);j++){
   if(hensAt[j])hen(pose,t+j*.81,...hensAt[j],peck,still)
   else hen(pose,t+j,-7.55+.43*(j-3),3.42+.26*(j-3),2.31,.432,0,still)
 }
 if(hens.status==='eating')pose('cornmeal',grainTub.x,grainTub.z,.042,.72,.042,0,level(hens)*.86)
 if(cows.status==='eating')pose('fodder',-5.257,2.905,.587,1.01,.041,0,level(cows)*1.092)
 if(hens.status==='ready')pose('eggs',-4.995,4.11,.22,.931)
}
export function duckNeck(t,i,baby,feeding,still){
 if(still)return [0,feeding?-.87:-.09]
 if(feeding)return [.06*sin(t*2+i),-.774+.287*sin(t*4+i)]
 const turn=baby?0:smooth((sin(.478*t+i*2.17)-.803)/.194)
 return [turn?(i%2?1:-1)*turn*2.516:0,-.095+.127*sin(t*2+i)-turn*(.56+.135*cos(9*t))]
}
