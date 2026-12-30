// Minh's three aircraft share a controller, not the equipment at M1–M7.
// Battery capacity is measured in milliseconds of flight. A powered dock
// restores one millisecond per millisecond, including while the app is closed.
import {storeX,storeZ} from './warehouse.js'
const {min,max,hypot,cos,sin,PI}=Math
export const flightTime=600000,chargeWatts=24,returnReserve=30000
export const liftTime=1800,cruise=11,magazine=18
export const hangar=['Cắt Gió','Chim Ưng','Đại Bàng'].map((name,i)=>({name,x:storeX+(i-1)*1.18,z:storeZ,y:3.75}))
export const airspace={west:-100,east:100,north:-40,south:115}
export const newFleet=()=>({battery:hangar.map(()=>flightTime),sorties:hangar.map(()=>0),flight:null})
const clamp=(x,a,b)=>max(a,min(b,x))
const bound=(x,z)=>({x:clamp(x,airspace.west,airspace.east),z:clamp(z,airspace.north,airspace.south)})
export const batteryPercent=ms=>Math.floor(100*ms/flightTime)
export function launchDrone(g,id,t){
 const fleet=g.fleet,stock=g.guard.armory
 if(!Number.isInteger(id)||!hangar[id]||fleet.flight||fleet.battery[id]<=returnReserve+liftTime||
   g.life.activity||g.drop?.phase==='loading'||t!==g.power.last)return false
 const ammo=min(magazine,stock.rounds)
 stock.rounds-=ammo
 const {x,z}=hangar[id]
 fleet.flight={id,x,z,ammo,launched:t,yaw:PI-.43,pitch:.89,altitude:15,zoom:1,fpv:false,armed:true}
 fleet.sorties[id]++
 return true
}
// Routes are absolute so a frame skip or reload cannot change arrival time.
export function airPosition(f,t){
 const leg=f.leg
 if(!leg)return {x:f.x,z:f.z}
 const k=clamp((t-leg.start)/max(1,leg.end-leg.start),0,1)
 return {x:f.x+(leg.x-f.x)*k,z:f.z+(leg.z-f.z)*k}
}
export function hover(f,t){
 if(f.dockAt)return false
 Object.assign(f,airPosition(f,t))
 delete f.leg
 return true
}
export function flyTo(f,x,z,t,home=false){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!hover(f,t))return false
 const dest=bound(x,z),start=max(f.launched+liftTime,t)
 const distance=hypot(dest.x-f.x,dest.z-f.z)
 const end=start+max(1,Math.ceil(1000*distance/cruise))
 f.leg={...dest,start,end}
 if(home)f.dockAt=end+liftTime
 if(distance>.1)f.yaw=Math.atan2(f.x-dest.x,f.z-dest.z)
 return true
}
export function recall(f,t){
 const pad=hangar[f.id]
 return flyTo(f,pad.x,pad.z,t,true)
}
export function steerDrone(f,right,forward,dt,t){
 if(f.dockAt||t<f.launched+liftTime||!right&&!forward)return
 hover(f,t)
 const speed=cruise*min(.2,dt)/max(1,hypot(right,forward))
 const dx=right*cos(f.yaw)-forward*sin(f.yaw),dz=-right*sin(f.yaw)-forward*cos(f.yaw)
 Object.assign(f,bound(f.x+dx*speed,f.z+dz*speed))
}
export function aimCamera(f,dx,dy,zoom=1){
 f.yaw+=dx
 f.pitch=clamp(f.pitch+dy,.23,1.54)
 f.zoom=clamp(f.zoom*zoom,.88,3.6)
}
export function climbDrone(f,amount){
 f.altitude=clamp(f.altitude+amount,10,36)
}
export const dockLoad=g=>g.fleet&&!g.power.cut?g.fleet.battery.reduce((w,ms,id)=>
 w+(id!==g.fleet.flight?.id&&ms<flightTime?chargeWatts:0),0):0
export function nextFlightEvent(g,at){
 if(!g.fleet)return Infinity
 const {flight:f,battery}=g.fleet
 let end=f?f.dockAt??at+max(0,battery[f.id]-returnReserve):Infinity
 if(!g.power.cut)for(let i=0;i<battery.length;i++){
   if(i!==f?.id&&battery[i]<flightTime)end=min(end,at+flightTime-battery[i])
 }
 return end
}
export function advanceFleet(g,at,until){
 if(!g.fleet)return
 const {flight:f,battery}=g.fleet,elapsed=until-at
 for(let i=0;i<battery.length;i++){
   if(i===f?.id)battery[i]=max(0,battery[i]-elapsed)
   else if(!g.power.cut)battery[i]=min(flightTime,battery[i]+elapsed)
 }
 if(!f)return
 if(f.dockAt&&until>=f.dockAt){
   g.guard.armory.rounds+=f.ammo
   g.fleet.flight=null
 }else if(!f.dockAt&&battery[f.id]<=returnReserve)recall(f,until)
}
// Called exclusively for an active hostile crossing in the guard timeline.
export function airCover(g,point,at){
 const f=g.fleet?.flight
 if(!f?.armed||f.ammo<2||f.dockAt||at<f.launched+liftTime||!point?.active||
    !['swim','boat'].includes(point.stage))return false
 const {x,z}=airPosition(f,at)
 if(hypot(x-point.x,z-point.z)>26)return false
 f.ammo-=2
 f.shot={at,x:point.x,y:point.aimY,z:point.z}
 return true
}
