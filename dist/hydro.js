// The inlet is on the north bank of Minh's fishing pond, below the path
// to the warehouse. Local (0,0,0) is directly under the wheel bearing.
import {east} from './yard-plan.js'
export const turbineX=7.36+east,turbineZ=-1.23,turbineScale=.66
export const inPlant=(x,z)=>x>5.43+east&&x<9.14+east&&z> -2.96&&z< -.91
export function runHydro(pose,now){
 const x=turbineX,z=turbineZ,s=turbineScale
 // An 8 s revolution at the wheel drives the half-size pulley at twice
 // that speed. Both are water-driven, including during electrical outages.
 const turn=(now%8000)*Math.PI/4000
 pose('riverWheel',x,z,0,s,.58*s,turn)
 pose('riverPulley',x+1.767*s,z-.55*s,0,s,.637*s,turn*2)
 for(let j=0;j<18;j++){
   const f=(now%2000/1000*1.5+j/18)%1,w=Math.sin(17*j)
   if(j%2===0){
     // Flecks accelerate as they drop from the lip of the spring.
     pose('oeffae0',x+s*(-1.11+.29*f),z+s*.247*w,0,.02,(1.121-1.29*f*f)*s,0,.034+.046*f)
   }else{
     // Foam swirls out of the buckets and disperses across the pond.
     pose('oeffae0',x+s*(.36+.45*f),z+s*(.31+.29*w+.67*f),0,.018+.03*f,-.128+.324*f*(1-f),0,.014)
   }
 }
}
