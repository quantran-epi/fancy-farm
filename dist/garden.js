import {lodge,kitchen,mill,house,store,barnYard,slant,west,lake} from './yard-plan.js'
import {minuteOf,storm} from './climate.js'
const {PI,sin,cos,abs,max,min}=Math
const {x:rootX,z:rootZ}=barnYard,size=1.071
function joint(x,z){
 const yaw=slant.barn
 return [rootX+size*(x*cos(yaw)+z*sin(yaw)),rootZ+size*(z*cos(yaw)-x*sin(yaw))]
}
export function fortGarden(put,fields,scale){
 // The high supports face away from the harvesting side of each bed.
 for(const [x,z] of fields)put('fortBed',x,z,scale,PI/2,0,scale,1)
 put('fortFieldKit',2.992,5.19)
 put('fortBank',lake.x,lake.z)
}
export function gardenScene(put,lamps){
 put('redBarn',rootX,rootZ,size,slant.barn)
 for(const side of [-1,1]){
   const [x,z]=joint(side*1.276,1.807)
   lamps.push([x,1.276*size,z,2])
 }
 for(const [x,z,angle,s] of [[-3.46,5.02,0,.8],[-1.44,5.02,0,.66],[2.2,5.02,0,.8],[4.1,5.02,0,.72],
    [-4.45,.9,-PI/2,.76],[-4.45,3.4,-PI/2,.76],[5.1,.9,PI/2,.73],[5.1,3.4,PI/2,.73],[-1.443,-.907,PI,.73],[3.26,-.922,PI,.82]]){
   put('borderFlowers',x,z,s,angle)
 }
}
export function gardenLife(pose,now,t,sky,dark,reduced){
 const m=minuteOf(now),yaw=slant.barn,pivot=joint(0,-.308),hour=joint(0,1.811),minute=joint(0,1.832)
 pose('barnHour',...hour,yaw,size,2.544*size,-(m%720)*PI/360)
 pose('barnMinute',...minute,yaw,size,2.544*size,-(m%60)*PI/30)
 const breeze=.42*sin(t*.343)+.113*sin(t*1.502)+.21*cos(t*.215)
 pose('weatherCock',...pivot,yaw+(reduced?0:breeze*(sky===storm?2.62:sky===2?1.61:1)),size,4.969*size)
 if(reduced||dark>.38||sky>=2)return
 for(const [index,x0,z0] of [[0,-3.44,5.02],[1,2.24,5.02],[2,3.26,-.922]]){
   const phase=t*(.73+.088*index)+index*4
   // A smooth take-off, loop above the bed and a pause on the flowers.
   const flying=min(1,max(0,.69+1.08*sin(phase*.465)))
   const lift=flying*flying*(3-2*flying)
   const x=x0+lift*(.846*sin(phase)+.172*sin(phase*3))
   const z=z0+(index===2?1:-1)*lift*(.9-.882*cos(phase))
   const y=.512+lift*(.716+.192*sin(phase*2)+.078*sin(phase*4))
   const flap=.38+.159*sin(4*t)+lift*(.208+.598*sin(22*t+index))
   const a=(index===2?-1:1)*phase+PI/2
   pose('butterfly',x,z,a,.74,y)
   pose('wingLeft',x,z,a,.74,y,-flap)
   pose('wingRight',x,z,a,.74,y,flap)
 }
}
// Weighted edge shade is computed once, when building the terrain. It
// follows the raised beds and walls even when the sun is behind a cloud.
export function groundLight(x,z){
 const box=(cx,cz,w,d)=>max(abs(x-cx)-w,abs(z-cz)-d)
 const gap=min(box(-2.3,2.26,1.811,2.74),box(2.9,2.26,1.811,2.74),
   box(house.x,house.z,2.124,1.745),box(rootX,rootZ,1.597,1.59),box(store.x,store.z,1.298,1.285),box(lodge.x,lodge.z-.6,1.9,1.6),box(kitchen.x,kitchen.z-.25,1.2,1.15),box(mill.x,mill.z,1.16,1.08))
 const shade=max(0,1-max(0,gap)/.422)
 return 1-.264*shade*shade
}
