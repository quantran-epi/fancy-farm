// Eye-space forward is -Z at yaw zero. Reuse the farm's yaw and pitch signs.
import {crewNames,guards} from './watch.js'
import {bedCenter} from './steward.js'
import {petSpot,hoist} from './rig.js'
import {lodge,kitchen,mill,lake,west,home} from './yard-plan.js'
import {storeX,storeZ} from './warehouse.js'
import {hangar} from './flight.js'
import {gunMounts} from './watch-scene.js'
import {summit} from './summit.js'
import {turbineX,turbineZ} from './hydro.js'
import {cabinet} from './armory.js'
import {items,machines} from './farm.js'

const {min,max,abs,sin,cos,hypot}=Math
const clamp=(x,a,b)=>max(a,min(b,x))
export function eyeCamera(hero,look,w,h,inside){
 const {yaw,pitch,zoom}=look,{x,z}=hero
 const sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch)
 // Limit distortion on both tall phones and ultrawide monitors.
 const focal=max(.62*min(w,h),.39*max(w,h))*zoom
 const hw=w/(2*focal),hh=h/(2*focal),side=hypot(1,hw),top=hypot(1,hh)
 const eye=hero.eye??(inside?1.48:1.63)
 return {x,z,eye,yaw,pitch,zoom,sy,cy,sp,cp,hw,hh,focal,indoor:inside,
   across(a,c,r){
     // Wildlife supplies XZ before sampling terrain height. Allow a
     // conservative 20 m vertical range at the edge of the valley.
     return this.sees(a,0,c,r+20)
   },
   sees(a,b,c,r){
     const dx=a-x,dz=c-z,y=b-eye,along=dx*sy+dz*cy,d=-along*cp-y*sp
     return d+r>.08&&abs(dx*cy-dz*sy)<=hw*d+side*r&&abs(y*cp-along*sp)<=hh*d+top*r
   },
   project(a,b,c){
     const dx=a-x,dz=c-z,y=b-eye,along=dx*sy+dz*cy,d=-along*cp-y*sp
     if(d<.08)return [-1e6,-1e6,d]
     return [w/2+focal*(dx*cy-dz*sy)/d,h/2+focal*(along*sp-y*cp)/d,d]
   }
 }
}

// Normalize diagonal keys but retain analog speed. Small substeps prevent
// crossing a fence on a slow frame. Slide along a wall instead of sticking.
export function stepHero(hero,yaw,right,forward,dt,free){
 const length=hypot(right,forward)
 if(!length)return false
 const speed=2.48*min(.14,dt)/max(1,length)
 const n=max(1,Math.ceil(speed*length/.045))
 const dx=(right*cos(yaw)-forward*sin(yaw))*speed/n
 const dz=(-forward*cos(yaw)-right*sin(yaw))*speed/n
 const {x,z}=hero
 for(let i=0;i<n;i++){
   if(dx&&free(hero.x+dx,hero.z))hero.x+=dx
   if(dz&&free(hero.x,hero.z+dz))hero.z+=dz
 }
 return x!==hero.x||z!==hero.z
}

// After a scripted action Minh may be at a work mark inside a pen or on
// a seat. Return to the nearest walkable aisle before enabling free movement.
export function stand(hero,free){
 if(free(hero.x,hero.z))return
 for(let r=1;r<=56;r++){
   for(let j=0;j<8*r;j++){
     const a=j*Math.PI/(4*r),x=hero.x+.1*r*sin(a),z=hero.z+.1*r*cos(a)
     if(free(x,z)){Object.assign(hero,{x,z});return}
   }
 }
}

// Give a passing walker the outer edge of the lane, without changing
// patrol time or the job coordinates shared with the radio and save.
export function giveWay(person,cam){
 if(!cam||person.key||person.stage||person.y<-.2)return person
 const d=hypot(person.x-cam.x,person.z-cam.z)
 if(d>=1.6)return person
 const k=clamp((1.6-d)/.91,0,1),blend=k*k*(3-2*k)
 const vertical=person.z>-.98&&person.z<5.5&&abs(person.x-.3)<1.05
 if(!vertical&&(person.z>-.98||person.z< -2.1))return person
 const axis=vertical?'x':'z',lo=vertical?-.31:-1.98,hi=vertical?.93:-1.03
 const side=cam[axis]<(lo+hi)*.5?hi:lo
 return {...person,[axis]:person[axis]+(side-person[axis])*blend}
}
const names={bodyguard:'Vệ sĩ Kiên',steward:'Quản gia Tâm',chef:'Nhờ Mai nấu'}

// Test the projected body, not a fixed map pin. The uniform belongs to
// the current shift, and the hand that draws a dog lead belongs to its handler.
export function crewTarget(cam,actors,u,v,depth=null){
 let best=null,score=Infinity
 for(const p of actors){
   const [name,x,y,z,,s=1]=p
   const watch=name.startsWith('ranger')&&guards.includes(p.crew)
   if(!watch&&!Object.hasOwn(names,name)||y<-.24)continue
   if(hypot(x-cam.x,z-cam.z)>(watch?23:depth!=null?12:2.88))continue
   const [px,top,d]=cam.project(x,y+1.62*s,z)
   const [,bottom,b]=cam.project(x,y+.15*s,z)
   if(d<.08||b<.08||depth!=null&&d>depth+.52*s)continue
   const r=max(20,min(104,.42*s*cam.focal/d))
   const error=hypot(px-u,clamp(v,top,bottom)-v)/r
   if(error>1)continue
   const rank=error+.016*d
   if(rank>=score)continue
   const id=watch?p.crew:name==='chef'?14:name==='steward'?7:6
   score=rank
   best={id,key:watch?'person':name,label:'Gọi '+(crewNames[id]||'Mai')}
 }
 return best
}

// The existing game owns every action and cost. A projected hot spot is
// available only within reach, in front, and under the reticle or fingertip.
export function nearby(cam,game,trees,u=0,v=0,actors=[],depth=null){
 let best=null,score=Infinity
 const add=(key,label,x,y,z,reach,r=.65,id=-1)=>{
   const distance=hypot(x-cam.x,z-cam.z)
   if(distance>reach)return
   const [px,py,d]=cam.project(x,y,z)
   if(d<.08||depth!=null&&d>depth+r||px<0||px>cam.hw*cam.focal*2||py<0||py>cam.hh*cam.focal*2)return
   const delta=hypot(px-cam.hw*cam.focal-u,py-cam.hh*cam.focal-v)
   const s=delta/max(24,min(cam.focal*.43,r*cam.focal/d))
   if(s<=1&&s<score){best={key,label,id};score=s}
 }
 const person=crewTarget(cam,actors,cam.hw*cam.focal+u,cam.hh*cam.focal+v,depth)
 if(person)return person
 if(cam.indoor!==2)for(const dog of [true,false]){
   const [x,z]=petSpot(cam.indoor,dog)
   add(dog?'dog':'pet',dog?'Chơi với Bắp':'Chơi với Miso',x,.37,z,2.65,.53)
 }
 if(cam.indoor)add('door','Ra vườn',.05,1.25,4.1,3.7,.98)
 if(cam.indoor===2){
   add('meal','Bàn ăn',3.16,1,.56,3.5,1.24)
   add('wash','Bồn rửa',5.04,1.18,-.72,3.2,1)
   add('fridge','Tủ lạnh',5.05,1.22,-3.22,2.8,.83)
   for(let i=1;i<4;i++){
     const [name,,,x,z]=machines[i]
     add('station-'+i,name,x,1.06,z,3.35,.81)
   }
 }else if(cam.indoor){
   add('armory','Tủ súng',cabinet.x,1.25,cabinet.z,2.8,1)
   add('bed','Đi ngủ',-4.12,1.07,-2.34,3.6,1.36)
   add('sofa','Chợp mắt trên ghế',-2.54,.84,2.87,3.4,1.19)
   add('hearth','Lò sưởi',-4.77,.98,.02,3.4,1)
   add('book','Đọc sách',-1.3,1.51,-3.8,3.3,.93)
   add('radio','Bộ đàm',-2.46,1.12,1.08,3.3,.72)
 }else{
   for(let i=0;i<game.plots.length;i++){
     const [x,z]=bedCenter(i),p=game.plots[i]
     const title=p?items[p.id][0]:'Đất trống'
     add('plot',title+' · Ô '+(i+1),x,p ? .49 : .22,z,4.1,.87,i)
   }
   add('terrace','Lên sân thượng',-6.28+home,1.48,-1.97,2.64,.425)
   add('home','Vào nhà',-4.97+home,1.19,-2.41,4.3,1.42)
   add('visitBarn','Chuồng mái đỏ',-.11,1.36,-4.53,4.6,1.72)
   add('cookhouse','Nhà bếp',kitchen.x,1.18,kitchen.door,3.8,1.1)
   add('lodge','Nhà chung',lodge.x,1.18,lodge.door,3.8,1.39)
   for(const d of hangar)add('drones','Điều khiển drone',d.x,d.y+.14,d.z,5.4,.57)
   for(const [i,g] of gunMounts.entries())add('gunControl','Xem ụ súng',g.x,g.y+.49,g.z,6,.9,i)
   add('warehouse','Nhà kho',storeX,1.21,storeZ+1.25,3.85,1.35)
   add('craft','Cối xay',mill.x,1.51,mill.z+1.42,3.3,1.36)
   add('summit','Lên tháp',summit.x,1.85,summit.z+.77,2.85,.86)
   add('animals','Xem đàn',-5.95+west,.84,1.95,4.1,1.55)
   add('fish','Câu cá',lake.x,.38,2.2,3.62,1.5)
   add('hydro','Thủy điện',turbineX,1.15,turbineZ,3.8,1.28)
   add('drop','Tiếp tế',hoist.x,1.15,hoist.z,3.25,.93)
   for(const [x,z,s,kind] of trees)if(kind==='apple')add('fruit','Vườn táo',x,1.58,z,3.4,1.1*s)
 }
 return best
}

export function walker(){
 const keys=new Set(),look={yaw:0,pitch:.12,zoom:1}
 let x=0,y=0
 return {look,
   stop(){keys.clear();x=y=0},
   key(k,down){
     if(!/^(Key[WASD]|Arrow(Up|Down|Left|Right))$/.test(k))return false
     if(down)keys.add(k);else keys.delete(k)
     return true
   },
   stick(dx,dy){x=dx;y=dy},
   turn(dx,dy,aim=look){
     aim.yaw-=dx/aim.zoom
     aim.pitch=clamp(aim.pitch+dy/aim.zoom,-1.18,1.39)
   },
   magnify(factor){look.zoom=clamp(look.zoom*factor,.86,2.25)},
   rotate(dt,aim=look){
     const turn=keys.has('ArrowRight')-keys.has('ArrowLeft')
     const tilt=keys.has('ArrowDown')-keys.has('ArrowUp')
     if(!turn&&!tilt)return false
     this.turn(turn*dt*1.9,tilt*dt*1.45,aim)
     return true
   },
   advance(hero,dt,free){
     const rotated=this.rotate(dt),held=k=>Number(keys.has(k))
     const moved=stepHero(hero,look.yaw,x+held('KeyD')-held('KeyA'),y+held('KeyW')-held('KeyS'),dt,free)
     hero.a=look.yaw+Math.PI
     return moved||rotated
   }
 }
}
