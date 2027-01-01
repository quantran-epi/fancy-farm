import {stature} from './household.js'
import {skiffPose} from './raids.js'
import {parties,outfitArms} from './camp-people.js'
// Cargo stops over the river. Minh's private tender travels on its own
// retractable davit. Both winches can operate at the same time.
import {davit,winch,docks,privateDocks,trailPoint,privateRoutes,routes} from './valley.js'
import {sea} from './coast.js'
import {reach,smooth,slung} from './rig.js'
const {sin,cos,max,hypot,atan2,PI}=Math
const scale=.89

function arm(out,x,z,from,top,turn){
 const length=z-from
 if(length>.001)out.push(['boom',x,top,from,0,1,1,length,0])
 out.push(['sheave',x,top,z,PI/2,1,1,1,turn])
}
export function cargoLift(out,lift,raising){
 const {z,crank,height,rope,attached}=lift,x=winch[0]
 out.push(crank)
 arm(out,x,z,winch[1],1.632,crank[8])
 out.push(['rope',x,1.632,z,0,1,rope,1,0])
 if(attached)out.push([raising?'armoryBox':'supply',x,height,z,.018,.889,.889,.889,0])
}
function hull(out,x,y,z,a,personal){
 for(const name of ['tender',personal?'minhHull':'campHull'])out.push([name,x,y,z,a,1,1,1,0])
}
// The boat stays a hull length offshore as its passenger steps across
// the bow. It remains moored there while the passenger is inland.
function launch(out,i,d,returning,personal,now){
 const dock=(personal?privateDocks:docks)[i]
 const path=(personal?privateRoutes:routes)[i]
 const at=max(d,dock.length+1.01)
 const p=trailPoint(i,at,false,personal)
 const before=trailPoint(i,at-.54,false,personal),after=trailPoint(i,at+.54,false,personal)
 let a=atan2(after.x-before.x,after.z-before.z)
 // Back the boat in on the return rather than snapping the hull around.
 if(personal){
   a+=PI
   a=atan2(sin(a),cos(a))*smooth((path.at(-1).length-at)/1.65)
 }
 const moving=d>dock.length+1&&d<path.at(-1).length
 const y=sea+.021*sin(now*.003+i)
 hull(out,p.x,y,p.z,a,personal)
 if(moving){
   const dir=returning===personal?1:-1
   for(const side of [-1,1])for(let j=0;j<4;j++){
     const f=(now*.00083+j*.25)%1,r=side*(.47+f*.36)
     const x=p.x+r*cos(a)-dir*f*1.8*sin(a),z=p.z-r*sin(a)-dir*f*1.8*cos(a)
     out.push(['oeffae0',x,sea+.028,z,a,.083*(1-f),.038,.26*(1-f),0])
   }
 }
 return {a,y}
}
// Keep the four slings aligned with the gunwales through lowering and
// retrieval. When away, only the retracted tackle remains above the water.
export function privateBoat(out,job,p,now){
 const suspended=!job||p.stage==='yard'||p.stage==='rope'
 const {x,top}=davit
 const y=p.stage==='rope'?p.y:0,z=p.stage==='rope'?p.z:davit.z
 const detached=p.stage==='boat'?smooth((job.length-p.distance)/3.4):1
 const extension=suspended?z:davit.waterZ+(davit.z-davit.waterZ)*detached
 // Braced twin posts sit on the high ledge, behind the outboard cradle.
 for(const side of [-1,1]){
   const u=x+.54*side
   out.push(['davitPost',u,0,5.96,0,1,top,1,0])
   out.push(['trailPulley',u,.07,5.96,0,.59,.59,.59,0])
 }
 out.push(['boom',x-.65,top,5.96,PI/2,1.35,1.35,1.3,0])
 arm(out,x,extension,5.96,top,-y*2.3)
 const floating=!suspended&&launch(out,job.i,p.distance,p.returning,true,now)
 if(suspended)hull(out,x,y,z,0,true)
 const hook=suspended?y:sea+(top-.96-sea)*detached
 for(const end of [-1,1]){
   const u=extension+.81*end
   out.push(['sheave',x,top,u,PI/2,1,1,1,-y*2.3])
   out.push(['boom',x,top,end===1?extension:u,0,1,1,.81,0])
   out.push(['rope',x,top,u,0,1.25,top-hook-.91,1.25,0])
   for(const side of [-1,1]){
     out.push(['rope',x,hook+.91,u,0,1.24,hypot(.61,.49)*(suspended?1:1-detached*.9),1.24,side*atan2(.49,.61)])
   }
 }
 return floating||{a:0,y}
}
export function campBoat(out,i,d,now){
 return launch(out,i,d?.runners[i].d??0,d?.phase==='return',false,now)
}
// Both hands stay on the grips as the blades sweep and dip into the water.
export function rowBoat(out,passenger,hullPose,now,i=-1,rowing=true,calling=false,member=parties[i]?.[1]){
 // A hard pull, then an easy reach forward for the next stroke.
 const personal=i===-1,{x,z}=passenger
 const a=hullPose.a,beat=now*.0048+i*1.51,phase=beat-.35*sin(beat),drive=rowing?sin(phase):0
 const s=personal?stature.Kien:scale,y=hullPose.y-.06+.026*drive
 const dx=sin(a),dz=cos(a),hero={x,z,a}
 const part=(name,u,v,w,yaw=0,roll=0)=>out.push([name,x+u*dz+w*dx,y+v,z-u*dx+w*dz,a+yaw,s,s,s,roll])
 if(personal){
   part('bodyguard',0,0,0)
   part('rifle',...slung.slice(0,3).map(v=>v*s),0,slung[4])
 }else{
   part(member.coat,0,0,0)
   out.at(-1).kit=member
   if(member.gun)part(member.gun,-.12,.59,-.235,0,1.035)
   for(const name of [member.face,member.hat])part(name,0,.931*s,.054*drive)
 }
 const start=out.length
 for(const side of [-1,1]){
   if(calling){
     // A cupped hand to the mouth and a raised arm visible from the cliff.
     const u=s*(side<0?-.13:.43+.12*sin(1.5*beat)),w=s*(side<0?.36:.18)
     const hand=[x+u*dz+w*dx,y+s*(side<0?1.33:1.45-.05*sin(1.5*beat)**2),z-u*dx+w*dz]
     reach(out,hero,y,s,side,hand,a,0,.343)
     continue
   }
   const hand=[x+.411*side*dz+(.23+.205*drive)*dx,y+.668-.132*drive,z-.411*side*dx+(.23+.205*drive)*dz]
   const yaw=a+(side===1?0:PI)+side*.59*drive
   const dip=-.53-(rowing?.255*cos(phase):0)
   reach(out,hero,y,s,side,hand,yaw,dip,.343)
   out.push(['raidOar',...hand,yaw,1,1,1,dip])
   if(rowing&&cos(phase)>.21)out.push(['ripple',hand[0]+.83*cos(yaw),sea+.039,hand[2]-.83*sin(yaw),yaw,.21,1,.16,0])
 }
 if(!personal)outfitArms(out,start,member)
}

// The raiders' own skiff stays at the landing while its crew walks inland.
export function gangBoat(out,r,crew,now,pose){
 const boat=skiffPose(r),{x,z,a}=boat
 boat.y+=.026*sin(now*.003)
 for(const name of ['tender','campHull'])out.push([name,x,boat.y,z,a,1,1,1.43,0])
 const [,rear]=crew
 if(rear.boat){
   rowBoat(out,rear,boat,now,rear.i,true,false,rear.member)
   if(rear.prop)pose('box',x-.99*sin(a),z-.99*cos(a),a,.64,boat.y+.28)
 }
}
