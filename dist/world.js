import {installCast,installClay,installGear,clayCast,castHands,castSource,dressCast} from './cast.js'
import {eyeLabels,labelAt} from './eye-labels.js'
import {particles,cabinEffects,outdoorEffects,gardenEffects,guardEffects,heart,haze,dot} from './eye-effects.js'
import {visibleLamps,shadeRoom,lampGlows,towerBeams,beamGlows} from './local-light.js'
import {envoyPoint} from './diplomacy.js'
import {drawConflict,drawFrontier,withFrontier} from './front-scene.js'
import {aimCamera} from './flight.js'
import {droneMeshes,drawDrones,flightCamera} from './drone-scene.js'
import {bases} from './outpost-sites.js'
import {defenseMeshes,drawOutposts,riverDrone,withOutposts,stationLamps} from './outpost-scene.js'
import {gang,raidingPair} from './camp-people.js'
import {receivingGate} from './handoff.js'
import {raidGate} from './field-scene.js'
import {gateScene,alarm} from './raids.js'
import {cast} from './camp-cast.js'
import {drawScout} from './scouts.js'
import {outsideFrame} from './outsiders.js'
import {gangBoat,campBoat,privateBoat,cargoLift,rowBoat} from './boats.js'
import {riverBank,insideBend} from './river.js'
import {shore,sea,beachRise} from './coast.js'
import {nightSky,starAim,starlight} from './stars.js'
import {validateVillage,minhParts,sculptMinh,minhWalk,actionEye,climbEye,eyeRig,footfall,firstBody,sightedStation} from "./minh-view.js"
import {fingerTarget} from './touch.js'
import {eyeCamera,walker,stand,nearby,giveWay} from './eyes.js'
import {gesture as carryGesture,doorGrip,ceramic} from './gestures.js'
import {salon,salonEye,playSalon,salonTap} from './salon.js'
import {chimney,foot,climbTime,installFurnishings,veranda,roofPose,rooftop} from './terrace.js'
import {cabinInterior} from './cabin-view.js'
import {lodge,kitchen as cookhouse,mill,atLodge,atKitchen,atMill,orchard,home,west,east,house,slant,lake,rearWall,pen as fold,grainTub,inPen,penGate,aisle,onPaving,avenue} from './yard-plan.js'
import {chefName,chefId,serving,kitchenActor,inSuite,suite,serveActor} from './chef.js'
import {windowX,furnish,roomActors,roomLabels,roomSpace,tagAt} from './quarters.js'
import {drawResident} from './camp-scene.js'
import {incident} from './incidents.js'
import {fieldPose} from './errands.js'
import {stewardPose,bedCenter} from './steward.js'
import {bodyguardPost,escortPose,walkingStaff,stewardActor,escortStep,endEscort,greetings} from './household.js'
import {offDuty} from './crew.js'
import {crewNames,roleOf,sentries,handlers,isHandler} from './watch.js'
import {summit,ladder,ascent,onLadder,summitOptics} from './summit.js'
import {assignHere,summon,dismiss,visitors,meetingSpot} from './rally.js'
import {pairMeshes} from './duet.js'
import {appointment,choose,directVisit,lookDown,visitPose,visitZoom,visitHands,visitMai,climaxState} from './visit.js'
import {offWalk,teamMember,gunMounts,northMounts,ramparts,watchParty,lowerWatch,walkRing,patrolPose,patrolCamera} from './watch-scene.js'
import {cabinetScene,cabinet,atCabinet,rackPlan,rackScene} from './armory.js'
import {plantingView} from './planting.js'
import {gateZ} from './territories.js'
import {yards} from './camp-yards.js'
import {detailedCamps,gateMesh,withSettlements,settlements,drawLocal} from './settlements.js'
import {yard,duckNeck,hensAt} from './yard.js'
import {gardenScene,gardenLife,groundLight} from './garden.js'
import {gardenBase,distanceBase,distantSet,distantObject,farView} from './detail.js'
import {turbineX,turbineZ,turbineScale,inPlant,runHydro} from './hydro.js'
import {machineRunning,lightOn} from './power.js'
import {outfitBase,houseBase,lodgeBase,scoutBase,storeBase,hydroBase,armoryBase,watchBase,raiderBase,householdBase,unpackStore,storeX,storeZ,shelves,arrangeStore,shelfStock} from './warehouse.js'
import {anchoredMove,frameMeter,frameStats,viewport,houseView,pacer} from './camera.js'
import {stage,filmSite,answers,finale} from './nightbus.js'
import {campProps,expedition,drawExpedition,patrolLight} from './expeditions.js'
import {herds,barnIds,stall,pondId,herdJob,atBarn,meatSource} from './herds.js'
import {fishIds} from './lake.js'
import {precipitation} from './precipitation.js'
import {remaining,sunlight,storm,frost,snow,isRain} from './climate.js'
import {bus,nearBus,groundY,riverZ,spans,gully,bank,grove,shelter,floor,radius,edge,camps,campNear,winch,pickup,davit,docks,horde,walkerPose,chaseSpace,roadNear,valleyPoint,runnerPosition,leading,loweringSeconds} from './valley.js'
import {crossingPose,beachedSkiff,hitInWater} from './river-raid.js'
import {escortTarget,impactTime,raidStatus,climber,raiderLook,lanes,lowerY,perimeter,links,towers,routesToCliff} from './defense.js'
import {reach,livestock,barnWork,marksman,smooth,fieldWork,companions,petSpot,playSpot,houseWork,stableWork,angler,fishingYaw,hoist,operator,hoistPose,crankArm} from './rig.js'
import {warm,withPet,isDrink} from './life.js'
import {machines,animalState,items,seeds,cropMeshes,crafts} from './farm.js'
import {gpuRenderer} from './gpu.js'
import {createLandscape,outerHeight,waterfalls,unpackWilds} from './landscape.js'
import {innerRise} from './highlands.js'
import {valleyCPU,packScenery} from './valley-cpu.js'
import {createWildlife} from './wildlife.js'
const {cos,sin,PI,abs,min,max,sqrt,hypot,round}=Math;
let seed=19758
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const between=(a,b)=>a+(b-a)*rand(), choice=a=>a[Math.floor(rand()*a.length)]
export const clamp=(v,a,b)=>Math.min(b,Math.max(v,a))
let canvas=document.querySelector('#world'),ctx=null,gpu=null,outerWorld=null,wildWorld=null,qualityLevel=1,visible=[],liveActors=[],touchActors=[]
const skyWindow=document.querySelector('#skyWindow'),tint=document.querySelector('#tint')
const paintSky=nightSky(document.querySelector('#galaxy'),document.querySelector('#starlight'))
const fx=document.querySelector('#fx'),pen=fx.getContext('2d'),aimDot=document.getElementById('aimDot')
let W,H,D,F,eng,frame,geo={},scene=[],objects=[],plots=[],shadowDirty=true,changed=true
export const fields=[]
const plotScale=.945
function layout(){
 fields.length=0
 for(let i=0;i<12;i++)fields.push(bedCenter(i))
}
let trip=null,view=null,onFrame,workTarget=null
// Rooms: 0 outdoors, 1 in Minh's house, 2 in the kitchen. Both share one door frame.
let barn=false,indoor=0,leftRoom=1,hero,route=[],walkPhase=0,lastFrame=0,activity='',appleReady=true
const base=()=>indoor?houseView(W,H,baseScale()):{x:-.25,z:1.0,yaw:.111,pitch:.643,zoom:1}
const cam=base(),target={...cam}
const greet=greetings()
const walk=walker(),head=eyeRig(),gait=footfall()
let held
export function liftHand(kind){
 if(view||trip||activity||route.length||!eyes)return false
 held={kind,since:performance.now()}
 return true
}
let walking=false,settling=false,arriveAt=null,walkingToTap=false
const herdFacing=id=>id===1?-.81:PI
function bodyView(frameMs){
 const {x,z,a}=hero,k=trip?.kind
 const base=indoor?1.48:1.63
 if(view==='salon')return ['room'+game.life.activity.room,salonEye(game.life.activity.room)]
 if(!route.length)walkingToTap=false
 if(route.length)return ['route',[x,z,a,base,.14],true]
 if(visit){
   visitFrame=visitPose(visit,Date.now(),!!reducedMotion?.matches,W/H,frameMs)
   return ['invitation',visitFrame.eye,true]
 }
 if(k==='summit'||k==='descend')return ['ladder',climbEye(k==='summit'?trip.age:ascent-trip.age,trip.yaw??.16),true]
 if(k==='terrace'||k==='downstairs'){
   const phase=k==='terrace'?trip.age:climbTime-trip.age
   const seat=trip.spa??0
   return [trip.settled?'rooftop':k,roofPose(phase,smooth(seat)),!trip.settled||seat>0&&seat<1]
 }
 if(k==='fish')return ['fish',[x,z,fishingYaw,1.1,.39]]
 if(k==='drop'||game.drop&&hypot(x-operator.x,z-operator.z)<.05)return ['drop',[x,z,operator.a,1.54,.52]]
 if(k)return [k,[x,z,a,base,.12],true]
 if(view==='suite')return [view,[suite.doorX+.38,suite.doorZ,-1.22,1.46,.21]]
 if(view==='lodge')return [view+nearTable,nearTable?[-2.63,1.53,PI/2,1.3,.44]:[-2.63,1.53,PI/2,1.38,.16]]
 if(watchingSteward&&view==null){
   const p=stewardPose(game,Date.now())
   return ['steward',[x,z,atan(p.x-x,p.z-z),base,.13],true]
 }
 if(view==='warehouse')return [view,[x,z,PI,1.5,.2]]
 if(activity==='coffee'&&game.life.activity?.poured&&!reducedMotion?.matches){
   const pose=[...actionEye(activity,hero,indoor)]
   const seconds=(Date.now()-game.life.activity.poured)/1000
   const turn=smooth((seconds+2.4)/1.32)*smooth((.54-seconds)/1.12)
   pose[2]-=.466*turn
   pose[4]-=.232*turn
   return [activity,pose,seconds<1.12]
 }
 if(!barn&&herdJob(activity))return [activity,[x,z,herdFacing(game.life.activity.id),1.08,.64]]
 if(activity)return [activity,actionEye(activity,hero,indoor,workTarget,barn?stall(game.life.activity.id).side:0)]
 if(barn)return [view,[x,z,PI,1.48,.22]]
 if(view==='hydro')return [view,[turbineX,turbineZ+2.68,PI,1.59,.16]]
 if(view==='gun'){
   const gun=gunMounts[selectedGun]
   return [view+selectedGun,[gun.x-1.78*sin(gun.a)+.77*cos(gun.a),gun.z-1.78*cos(gun.a)-.77*sin(gun.a),gun.a-.41,gun.y+.59,.27]]
 }
 if(view==='zombie'||view==='raider')return [view+watchYaw,[x,z,watchYaw,1.53,.34]]
 if(serving(game,Date.now()))return ['served',[x,z,atan((indoor?1.66:.31)-x,(indoor?-.82:-1.53)-z),base,.43]]
}

let wanted=false,eyes=null,previousRoom=false,actionLabel='',throughDoor=false
function walkable(x,z){
 if(!clearPath(x,z))return false
 if(!indoor)return !lamps.some(([a,,b])=>hypot(x-a,z-b)<.18)
 // Leave the cook room to work. A moving cook must never trap Minh.
 return !liveActors.some(([name,a,,b])=>name==='chef'&&hypot(x-a,z-b)<.59&&
   hypot(x-a,z-b)<hypot(hero.x-a,hero.z-b))
}
export function firstPerson(enabled){
 const rebuild=indoor&&!barn&&wanted!==enabled
 wanted=enabled;throughDoor=false
 if(rebuild){world();shadowDirty=true}
 if(enabled){
   if(!trip&&!activity)route=[]
   previousRoom=indoor
   Object.assign(walk.look,{yaw:0,pitch:.13,zoom:1})
 }
 releaseWalk()
 changed=true
}
export function gazeUp(time){
 previousRoom=indoor
 Object.assign(walk.look,starAim(time))
 changed=true
}
export function releaseWalk(){
 walk.stop()
 points.clear();drag=null
}
const piloting=()=>view==='drone'&&!!game.fleet?.flight
export function pilotView(){
 releaseWalk()
 view='drone'
 changed=true
}
const onDeck=()=>view==='deck'||view==='glass'
export function lean(dx,dy){
 if(visit||!eyes||!wanted||piloting()||points.size||throughDoor||document.hidden)return
 if(!onDeck())head.glance()
 walk.turn(dx,dy,onDeck()?trip.optics.look:walk.look)
 changed=true
}
function stopTapWalk(){
 if(walkingToTap&&!view&&!trip&&!activity){route=[];walkingToTap=false}
}
export function moveStick(x,y){
 if(eyes&&!onDeck()){
   if(x||y)stopTapWalk()
   walk.stick(x,y)
 }
}
export function walkKey(key,down){
 if(onDeck())return key.startsWith('Arrow')&&walk.key(key,down)
 if(down&&/^Key[WASD]$/.test(key))stopTapWalk()
 return eyes&&walk.key(key,down)
}
export function useNearby(u=W/2,v=H/2){
 if(eyes&&view==='salon'){
   const i=salonTap(eyes,game.life.activity,u,v)
   if(i>=0)tap('feed',i,u,v)
   return
 }
 if(!eyes||!wanted||throughDoor||onDeck()||piloting()||trip||activity)return
 const finger=arguments.length&&!view?fingerTarget(eyes,u,v,[touchActors,visible],geo,eng.memory.buffer,meshRadius,game.guard,Date.now()):null
 const point=finger?.point??nearby(eyes,game,trees,u-W/2,v-H/2,liveActors,finger?.depth)
 if(point){stopTapWalk();return tap(point.key,point.id,u,v)}
 if(finger?.ground){
   const [x,,z]=finger.ground
   if(walkable(x,z)&&hypot(hero.x-x,hero.z-z)>.44){
     walkTo(x,z)
     walkingToTap=true
   }
 }
}
function updateWalk(dt,paused){
 const optics=onDeck()?trip.optics:null
 const local=view==null||['salon','stable','lodge','suite','warehouse','hydro','gun','zombie','raider'].includes(view)
 const allowed=piloting()||!!optics||wanted&&local
 if(!allowed&&!eyes)return
 if(allowed!==!!eyes){
   releaseWalk();head.reset();crop=null;shadowDirty=changed=true
   if(!allowed){
     eyes=null;applyTint();canvas.style.background='';skyWindow.hidden=true;tint.style.maskImage=''
     return
   }
   if(!view&&!trip&&!activity&&!route.length)stand(hero,walkable)
 }
 if(previousRoom!==indoor){
   if(!reducedMotion?.matches&&lightLevel<.48)
     document.querySelector('.edges')?.animate?.([{backgroundColor:indoor?'#15111f42':'#fff4cf5c'},{backgroundColor:'transparent'}],{duration:720,easing:'ease-out'})
   Object.assign(walk.look,{yaw:indoor?0:PI,pitch:.13,zoom:1})
   previousRoom=indoor
   head.reset()
   shadowDirty=changed=true
 }
 let point=hero
 walking=false
 if(piloting()){
   changed=true
 }else if(optics){
   if(paused)walk.stop()
   if(walk.rotate(min(dt,.14),optics.look))changed=true
   if(optics.focus(min(dt,.14),reducedMotion?.matches))changed=true
   const yaw=optics.look.yaw+PI
   trip.yaw=(yaw%(2*PI)+2*PI)%(2*PI)
 }else{
   const pose=bodyView(dt*1000),reduced=reducedMotion?.matches
   if(paused)walk.stop()
   if(pose){
     if(!paused&&walk.rotate(min(dt,.14)))head.glance()
     point=head.track(pose[0],pose[1],walk.look,dt,pose[2],reduced||!!visitFrame?.pair)
     gait.reset();settling=true
     if(!eyes||point.x!==eyes.x||point.z!==eyes.z||point.eye!==eyes.eye||
       eyes.yaw!==walk.look.yaw||eyes.pitch!==walk.look.pitch||eyes.zoom!==(visit?visitZoom(W,H,visitFrame):walk.look.zoom))changed=true
   }else{
     if(settling){stand(hero,walkable);settling=false;changed=true}
     if(arriveAt){
       const dx=hero.x-arriveAt.x,dz=hero.z-arriveAt.z
       if(hypot(dx,dz)>.15)walk.look.yaw=atan(dx,dz)
       walk.look.pitch=.34
       arriveAt=null;changed=true
     }
     const x=hero.x,z=hero.z
     if(!paused&&document.getElementById('outing').hidden&&walk.advance(hero,min(dt,.14),walkable))changed=true
     const distance=hypot(hero.x-x,hero.z-z)
     walking=distance>0
     if(walking)walkPhase+=distance*5.1
     const bob=gait.step(distance,walkPhase,dt,reduced)
     point=head.walk(hero,(indoor?1.48:1.63)+bob,walk.look,dt,reduced)
     if(eyes&&point.eye!==eyes.eye)changed=true
     if(point.x!==hero.x||point.z!==hero.z||point.eye!==(indoor?1.48:1.63)+bob)changed=true
   }
   if(throughDoor&&!indoor&&point.z< -2.04)point={...point,z:-2.04}
 }
 if(!changed)return
 const entering=!eyes
 if(piloting()){
   eyes=flightCamera(game.fleet.flight,Date.now(),W,H)
 }else if(optics){
   eyes=eyeCamera(optics.position(),optics.look,W,H,false)
   const bearing=document.getElementById('bearing'),heading=optics.heading()
   if(bearing&&bearing.textContent!==heading){
     bearing.textContent=heading
     const needle=document.getElementById('needle')
     if(needle)needle.style.transform='rotate('+eyes.yaw+'rad)'
   }
   const lens=document.getElementById('lensPower'),power=String(round(eyes.zoom*10)/10).replace('.',',')+'×'
   if(lens&&lens.textContent!==power)lens.textContent=power
 }else{
   // An ultrawide viewport otherwise crops the top of a close face.
   const look=visit?{...walk.look,zoom:visitZoom(W,H,visitFrame)}:walk.look
   eyes=eyeCamera(point,look,W,H,indoor)
 }
 if(entering)applyTint()
 const skyColor=sky===storm?'#263756, #788eab':lightLevel>.42?'#142349, #586391':sky===snow||sky===frost?'#92b2ce, #e6f5ff':sunset>.4?'#8ca1dc, #ffd6a3':sky>=2?'#8cacc7, #dae1e5':'#2f96de, #cfeef5'
 const horizon=50-eyes.focal*Math.tan(eyes.pitch)*100/H
 canvas.style.background=indoor?'#bc8055':''
 skyWindow.hidden=indoor
 skyWindow.style.background='linear-gradient('+skyColor+' '+clamp(horizon,0,100)+'%)'
 // Keep the night tint on the ground without washing out the stars.
 const light=indoor?0:starlight(lightLevel,sky)
 tint.style.maskImage=light?'linear-gradient(rgba(0,0,0,'+(1-light)+') '+(horizon-24)+'%,black '+horizon+'%)':''
}
let scale=1,sy,cy,sp,cp,game,tap,drag,frameT=0,ready=false
const trees=[],lamps=[],waves=[]
export const population=(now=Date.now())=>horde.filter((_,id)=>!(game.guard.down[id]>now||game.outside?.down[id]>now)).length
const pond=(x,z)=>hypot((x-lake.x)*1.159,(z-lake.z)*.765)-1.93+.067*sin(4*x+z)
const onRoad=onPaving
function terrain(){
 let ptr=4390000
 const data=new DataView(eng.memory.buffer)
 const grid=(name,n,m,pos)=>{
    let start=ptr
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const vertex=pos(i,j)
      if(vertex.length!==6&&vertex.length!==9)throw Error('Invalid terrain vertex in '+name)
      let [x,y,z,r,g,b]=vertex
      for(let q of [x,y,z]){data.setInt16(ptr,round(q*1000),true);ptr+=2}
      // Ground has baked colours. Its spare normal bytes encode water,
      // stream current and proximity to shore for WebGL only.
      for(let k=6;k<9;k++)data.setInt8(ptr++,vertex[k]??0)
      for(let q of [r,g,b])data.setUint8(ptr++,clamp(round(q),0,255))
    }
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      let a=j*(n+1)+i,b=a+n+1
      for(let q of [a,b,a+1,b,b+1,a+1]){data.setUint16(ptr,q,true);ptr+=2}
    }
    if(ptr>scoutBase)throw Error('Vượt bộ nhớ địa hình')
    geo[name]=[start,(n+1)*(m+1),n*m*2]
 }
 // A distant valley under the detailed ground keeps zoom independent of
 // aspect ratio and of the direction in which the player is looking.
 grid('valley',16,16,(i,j)=>{
   const x=i-8,z=j-8,f=sin(x*2.1)+cos(z*2.763)
   return [x*3,floor-5.31,z*3,103+f*5,116+f*6,139+f*5]
 })
 // Clifftop, fishing pond and valley floor
 for(let k=0;k<4;k++)for(let l=0;l<4;l++){
  let n=88,name='ground'+k+l
  grid(name,n,n,(i,j)=>{
    let x=-28+14*(k+i/n),z=-28+14*(l+j/n)
    let wave=sin(3*x+sin(2*z))+sin(1.35*z+.438*x)+sin(1.8*x+1.71*z)
    let smooth=sin(.73*x+cos(.53*z))+sin(.83*z+.97*x)
    const edge=pond(x,z)
    const dist=radius(x,z)
    let t=clamp(.51-3.721*(onRoad(x,z)+.065*wave),0,1)
    let noise=between(-3.7,3.7)+wave*3+smooth*4.6
    let r=139+noise*1.49,g=207+noise,b=74+noise*.47
    // The upper garden ends at the rear curtain, not at a mountain backdrop.
    if(z<rearWall+.84){
      const d=shore(x,z)
      return [x,d>=0&&insideBend(x,z)?floor-.27:floor-1.96,z,95+noise,116+noise,121+noise]
    }
    if(dist>.979){
      const dust=sin(.783*x+cos(.45*z))*9+noise*.81
      const side=gully(x,z)+wave*.088,stream=x< -18?abs(z-riverZ(x))+.065*smooth:100
      const coast=shore(x,z)
      // Wet stone behind the wall and under the quay, then a sheer drop into the moat.
      if(insideBend(x,z))return [x,floor*clamp((dist-.979)*28,0,1)-(coast<.45?1.968:0),z,84+dust*.4,98+noise*.6,100+dust*.4]
      if(coast<1.5&&stream>=1.022){
        const rise=beachRise(coast,innerRise(x,z),x,z)
        const rock=rise>.56,algae=coast<0
        const c=rock?[126,112,99]:algae?[62,146,146]:[231,197,133]
        return [x,floor+rise,z,c[0]+dust,c[1]+noise,c[2]+dust]
      }
      if(side<1.858){
        if(side<.703)return [x,floor-4.797,z,21+dust*.39,71+noise,96+noise*.83]
        const cut=clamp((side-.703)/1.155,0,1),light=24+cut*54+9*cos(31*cut)+noise*.43
        return [x,floor-4.797*(1-cut**3),z,light,light+11,light+23]
      }
      if(stream<1.022){
        const foam=stream**3*34+14*cos(x*2.77-z*10)
        const fall=clamp((2.315-side)/.49,0,1)
        return [x,floor-.313-fall*2.9,z,31+foam+dust,151+foam,176+foam+noise*.726,127,127,round(127*clamp(stream,0,1))]
      }
      if(stream<1.389||side<2.22)return [x,floor-.292*clamp(1-(stream-1.022)/.367,0,1),z,182+noise,154+dust,108+noise]
      const pine=grove(x,z),trail=roadNear(x,z,.54),yard=shelter(x,z,.06)>=0
      const hill=innerRise(x,z)
      // One meadow on both banks, as on the hills beyond. Only dry patches vary it.
      const dry=clamp(.34-.16*pine+.1*wave,0,1)
      const grass=[112,148,80].map((v,i)=>v+[44,24,10][i]*dry+hill*5)
      const steep=hill>.1&&abs(hill-innerRise(x+.23,z+.2))>.17
      const rgb=yard?[177,143,92]:trail?[199,164,110]:steep?[113,98,86]:grass
      return [x,(floor+hill)*clamp((dist-.979)*28,0,1),z,12+.87*(rgb[0]+dust),18+.87*(rgb[1]+noise),28+.87*(rgb[2]+dust*.783)]
    }
    if(edge<.062){
      let e=clamp(1+edge*1.42,0,1)
      return [x,-.149,z,30+e*52+noise*.35,166+e*52+noise*.43,195+e*24+noise*.484,127,0,round(127*e)]
    }
    if(edge<.309)return [x,-.149+(.149*(edge-.062)/.247),z,222+noise,185+noise,102]
    const shade=groundLight(x,z)
    return [x,0,z,shade*(r+(242+noise*.61-r)*t),shade*(g+(193+noise*.81-g)*t),shade*(b+(119+noise*.63-b)*t)]
  })
  objects.push([name,-21+14*k,-21+14*l])
 }
}
function put(id,x,z,s=1,a=0,y=0,dz=s,dy=s,casts=true){
 let obj=[id,x,y,z,a,s,dy,dz,0,casts];scene.push(obj);return obj
}
// One wall splits the long cabin. Minh keeps the bed and the hearth, Mai the stoves.
function partition(put,cooking){
 const x=cooking?-.78:1.74,side=cooking?1:-1
 const box=(k,y,z,w,h,d,out=0)=>put('loft_'+k,x+side*out,z,w,0,y,d,h)
 for(let i=0;i<12;i++)box(i%3?'honey':'linen',.157+i*.31,0,.16,.308,8.6)
 for(const z of [-3.6,-1.2,1.2,3.6])box('walnut',1.86,z,.1,3.72,.16,.09)
 for(const y of [.16,3.6])box('walnut',y,0,.12,.24,8.6,.08)
 if(cooking){
   // A storage bench by the door, then plates and jars on two open shelves.
   box('teak',.21,1.66,.56,.42,4.1,.34);box('honey',.445,1.66,.6,.05,4.14,.34)
   for(const y of [1.35,1.85]){
     box('teak',y,-.05,.3,.05,2.1,.2)
     for(let i=0;i<7;i++)box(['cream','lagoon','clay','sage'][(i+y*2|0)%4],y+.13,-.85+i*.27,.15,.2,.15,.2)
   }
 }else{
   // A low sideboard under a framed chart of the valley.
   box('teak',.26,.17,.36,.52,3.05,.25);box('honey',.54,.17,.4,.05,3.1,.25)
   for(const z of [-.85,.17,1.19])box('brass',.34,z,.02,.04,.2,.44)
   box('walnut',1.9,-1.9+1.9,.06,1.12,1.72,.1);box('linen',1.9,0,.03,.98,1.58,.13)
   box('lagoon',1.72,0,.02,.14,1.5,.15);box('sage',2.1,-.32,.02,.34,.6,.15);box('brass',1.98,.42,.03,.09,.09,.15)
 }
}
const peb=(c,x,y,z,w,h,d,a=0,casts=false)=>put('o'+c,x,z,w,a,y,d,h,casts)
function fence(x,z,num,angle=0){
 for(let i=0;i<num;i++)build('fence',x+1.803*i*cos(angle),z-1.803*i*sin(angle),1,angle)
}
function lamp(x,z){build('lamp',x,z,.88);lamps.push([x,1.58,z,1])}
function tree(x,z,s=1,id=choice(['apple','tree','oak'])){
 put(id==="apple"&&!appleReady?"oak":id,x,z,s,rand()*6,-.015);trees.push([x,z,s,id])
}
function bush(x,z,s=1){put(choice(['rose','bush','hedge','bush']),x,z,s,rand()*6)}
let shelfCounts=[],millAngle=.64
// The sculpted base streams in after the first frame and needs WebGL.
const sculptedFort=()=>!!gpu&&!!geo.fortSouth
// Old model, its replacement and the scale the replacement was drawn at.
const modern={redBarn:['fortBarn',1],warehouse:['fortStore',1],mill:['fortMill',1],crewHouse:['fortLodge',1],
 fence:['fortFence'],lamp:['fortLamp'],summitDeck:['fortLook']}
// Settlements outside keep their own timber fences and lamps.
function build(id,x,z,s=1,a=0,...rest){
 const [name,unit]=sculptedFort()&&modern[id]||[id]
 return put(name,x,z,unit??s,a,...rest)
}
function world(){
 seed=458487;scene=[];plots=[];trees.length=lamps.length=waves.length=0
 layout()
 appleReady=Date.now()>=game.fruit
 if(view==='salon'){
   lamps.push([-2.36,2.88,-2.1,0,3.6],[1.65,2.88,.21,0,3.6])
   return salon(put)
 }
 if(view==='armory')return rackScene(put,game.guard.armory,wall.places)
 if(view==='lodge'||view==='suite'){
   lamps.push([0,2.75,.6,0,4],[3.5,2.7,-1.7,0,3.6],[-3.5,2.7,-1.7,0,3.6])
   for(const x of windowX)lamps.push([x,2.041,-4.079,0,2.28])
   for(const x of [-1.3,1.3])lamps.push([suite.x+x,2.085,suite.z-1.809])
   return furnish(put)
 }
 if(view==='warehouse'){
   for(const x of [-4.198,-1.365,1.365,4.198])lamps.push([x,2.51,-2.734,3,3.6])
   shelfCounts=arrangeStore(game.inv,game.life.wood,put)
   return
 }
 if(barn){
   put('stable',0,0)
   for(const z of [-2.6,1.8])for(const x of [-1.97,1.97]){
     put('loft_iron',x,z,.32,0,2.87,.32,.06)
     put('loft_linen',x,z,.21,0,2.742,.21,.2)
     lamps.push([x,2.742,z,2,3.7])
   }
   for(const i of barnIds){
     const {side,z}=stall(i)
     put('trough',side*1.617,z,.832,PI/2,.049)
     put(i<4?'hay':'crate',side*3.784,z-.872,.606,.29,.044)
     if(i<4)put('waterButt',side*3.761,z+.839,.58,0,.044)
   }
   for(const side of [-1,1])for(let i=0;i<3;i++)put('hay',side*(2.096+.791*i),3.718,.619,i,.051)
   return
 }
 if(indoor){
   const cooking=indoor===2
   // Dark joists under the boards. The lawn used to shine through the gaps.
   put('loft_walnut',0,0,11.8,0,-.035,8.6,.05)
   put('cabin',0,0);put(cooking?'kitchen':'lounge',0,0)
   // From above the same wall would hide the gun cabinet.
   if(wanted)partition(put,cooking)
   if(!cooking)cabinetScene(put,game.guard.armory)
   else for(let i=1;i<4;i++){
     const [,,,x,z]=machines[i]
     put(['','oven','mixer','kettle'][i],x,z,.86)
   }
   const doing=game.life.activity?.pending?null:game.life.activity?.key
   if(cooking&&game.life.cup&&doing!=='coffee')put('coffee',2.552,.019,1.193,.276,1.019)
   if(!cooking&&game.life.book!=null&&doing!=='novel')put('novel',-2.738,1.449,.958,-.18,.841)
   if(cooking&&game.life.plate!=null&&!game.estate?.kitchen?.plate){
     put('serving',3.126,.085,1,0,1.033)
     if(doing!=='eat')for(let i=0;i<4;i++)peb('f6c983',3.126+.138*sin(5*i),1.137,.085+.165*cos(4*i),.025,.018,.024,i)
   }
   if(!cooking&&game.life.wood)put('logs',-4.992,-1.221,.854,1.156)
   lamps.push(...[[-2.544,1.55,-3.452],...[...Array(11)].map((_,i)=>[-5.425+(2*i+1)*.521,3.414-.421*abs(sin((2*i+1)*PI/7)),-3.973])].filter(([x])=>cooking?x>-.6:x<1.6))
   return
 }
 veranda(put)
 if(sculptedFort()){
   slant.house=slant.barn=slant.mill=0
   put('fortHouse',-5.32+home,-4.44)
 }else put('cottage',house.x,house.z,1.096,slant.house,0,1.096,.64)
 gardenScene(build,lamps)
 build('warehouse',storeX,storeZ)
 lamps.push([storeX-.95,1.46,storeZ+1.4,3],[storeX+.95,1.46,storeZ+1.4,3])
 build('mill',mill.x,mill.z,1.045,slant.mill)
 build('crewHouse',lodge.x,lodge.z,lodge.scale)
 if(sculptedFort())put('fortKitchen',cookhouse.x,cookhouse.z,cookhouse.scale)
 else build('crewHouse',cookhouse.x,cookhouse.z,.8)
 for(const sign of [-1,1])lamps.push([cookhouse.x+.45*sign,1.892,cookhouse.door+.45,0])
 for(const sign of [-1,1]){
   lamps.push([lodge.x+.45*sign,1.892,lodge.door+(sculptedFort()?.45:.105),0])
   if(!sculptedFort())put('daisy',lodge.x+sign*1.07,lodge.door+.258,.616)
 }
 put('trough',grainTub.x+west,grainTub.z,.76,.042)
 put('trough',-5.257+west,2.905,1.04,.587)
 put('crate',-5.883+west,-.548,.87,.09)
 put('hay',-2.26,-5.9,.9,0);put('hay',-2.26,-4.96,.9,0);put('hay',-2.26,-5.43,.78,.05,.63)
 // Group the orchard along the back instead of filling the side aisles.
 tree(-3.48,-6.62,.77,'apple')
 tree(-10.35,-.85,.62,'apple')
 for(const [x,id] of [[-8.15,'cherry'],[-5.32,'apple'],[-2.48,'apple'],[.36,'cherry'],[8.45,'apple']])tree(x,-9.26,.82,id)
 for(let [x,z] of [[-4.36,4.85],[5.05,4.85],[-8.75,-.5],[6.83,2.9],[6.35,-2.52],[-2.3,-2.52],[-4.36,-.84],[5.05,-.84]])lamp(x,z)
 fence(-3.241,5.04,2);fence(2.139,5.04,2)
 fence(-4.324,.297,3,-PI/2);fence(4.951,.28,3,-PI/2)
 fence(-3.187,-.669,2);fence(2.037,-.669,2)
 // The pen's outer corner is cut off so its rails clear the wall walk.
 build('fence',-10.5,.9175,1.09,-PI/2,0,1,1)
 for(const x of [-9.4625,-7.3875])build('fence',x,-.065,1.151,0,0,1,1)
 for(const x of [-9.85,-8.55])build('fence',x,x+12.4,1.02,-PI/4,0,1,1)
 build('fence',-7.125,4.5,.86,0,0,1,1)
 // The middle panel on the lane side is the gateway.
 fence(-4.35+west,.859,1,-PI/2);build('fence',-4.35+west,4.031,.52,-PI/2,0,1,1)
 put('hay',-5.284+west,.536,.683,.13)

 const fort=sculptedFort(),rock=fort?()=>{}:put
 ramparts(put,fort)
 if(fort){
   put('fortPosts',-4.35+west,penGate[1])
   // Root clumps on exposed seams below the wire, clear of the climbing lanes.
   for(const [x,y,z] of [[-14.34,-7.2,.89],[-13.36,-7.23,4.47],[12.9,-7.29,3.89],[14.13,-7.45,.06],
     [-1.01,-7.35,-13.78],[-10.84,-7.47,-14.37],[12.12,-7.39,-13.7],[-14.52,-7.22,-12.09],[9.14,-7.15,-14.05],[14.11,-7.24,-12.16]]){
     put('bush',x,z,.49,x,y-.08,.47,.57)
     put('grass',x+.17,z,1.48,z,y-.09,1.5,1.23)
   }
   // Every third panel of the wall carries a yard light.
   links.forEach(({x,z,a},i)=>{if(i%3===0)lamps.push([x-.19*sin(a),-.63,z-.19*cos(a),1])})
   // The strip under each gun shelter roof.
   for(const {x,z,a} of [...gunMounts,...northMounts])lamps.push([x-.25*sin(a),lowerY+1.97,z-.25*cos(a),1,1.6])
 }
 build('summitDeck',summit.x,summit.z)
 put('winch',hoist.x,hoist.z,hoist.scale,0,0,1.783)
 put('dock',6.915+east,1.221,.947,.05)
 put('riverPlant',turbineX,turbineZ,turbineScale)
 for(let i=0;i<65;i++){
   const a=clamp((i-10)*PI/44-PI/2,-PI/2,PI/2)
   let [x,z]=edge(a,between(-.18,.036))
   z-=max(0,abs(i-32)-22)*.789
   let w=between(.929,1.169)
   rock('basalt'+(i%3),x,z,w,a,-rand()*.093,w,1.418)
   if(z<5.5&&i%4===0){const s=between(.447,1.017);fort?(rand(),rand()):bush(x,z,s)}
   if(i%3===1)rock('daisy',x,z,.977,a)
   for(let j=0;j<2;j++){
     const px=x+sin(a)*(1.277+j*.272),pz=z+cos(a)*(1.277+j*.315)
     if(bank(px,pz)<.42||chaseSpace(px,pz)||shelter(px,pz,.32)>=0||roadNear(px,pz,1.23)||horde.some(o=>hypot(px-o.x,pz-o.z)<1.513))continue
     const c=choice(['878e81','a5a48a']),w=between(.267,.691),h=between(.325,1.092),spin=rand()*6
     if(!fort)peb(c,px,groundY(px,pz),pz,w,h,.52,spin)
   }
 }
 // The trail and each patrol's full sweep stay clear of tree trunks.

 // Short joined sections retain the plank spacing and rails across a ravine.
 for(const {x,z,h,length,yaw} of spans){
   const sections=Math.ceil(length/4),span=length/sections
   for(let j=0;j<sections;j++){
     const d=(j+.5)*span-length*.5
     put('footbridge',x+d*sin(yaw),z+d*cos(yaw),1,yaw,floor+h+.023,span/3.85,1)
   }
 }
 put('lostBus',...bus,.866,-1.262,groundY(...bus)-.08)
 // Years without traffic: tall grass up to the windows, and it only thins at the kerb.
 for(let i=0;i<46;i++){
   const a=i*2.4,r=1.05+.9*((i*.618)%1),x=bus[0]+cos(a)*r*1.5,z=bus[1]+sin(a)*r
   if(bank(x,z)>.3&&!roadNear(x,z,.9))put(i%6?'grass':'bush',x,z,i%6?2.3-.7*(r-1):.9,i,groundY(x,z)-.03)
 }
 // Pocket beaches and tidal rocks beneath the east headland. Keep the
 // stones in the shallows, away from the swimmers and boats.
 for(const [x,z,r] of [[17.37,2,.44],
    [18.91,3.55,.38],[19.34,6.56,.53],[19.86,6.96,.28],[17.69,8.28,.42],[24.82,7.04,.38],
    [25.4,7.38,.46],[24.91,3.35,.39],[25.6,2.27,.23],[14.8,14.21,.32],[19.87,18.49,.59],
    [20.77,18.27,.24],[24,17.15,.46],[25.3,17.36,.49],[26,17.52,.23],[27.24,16.79,.67]]){
   for(let i=0;i<4;i++){
     const w=r/(1+i*.55)
     peb(i%2?'a5a48a':'878e81',x+sin(i*3)*r,sea-.035,z+sin(i*1.97)*r,w,w*(.68+.34*cos(x)),w*.91,i+.17)
   }
 }
 for(let i=0;i<1650;i++){
   const x=between(-32,32),z=between(-7.4,31)
   if(insideBend(x,z)||nearBus(x,z)||(!valleyPoint(x,z)&&abs(x)<27&&z<27)||shelter(x,z,.932)>=0||roadNear(x,z,1.054))continue
   const far=abs(x)>27.99||z>27.99,margin=bank(x,z)
   if(shore(x,z)<.32)continue
   if(!far&&margin<.067)continue
   const forest=grove(x,z)>1.054
   const east=x>7&&z>riverZ(x)&&x<19&&z<23
   if(east&&margin>.4&&i%3){
     put('grain',x,z,.66,i,groundY(x,z)-.037,.62,.84)
   }else if(forest||far||i%11===0){
     if(margin<.62||chaseSpace(x,z)||horde.some(o=>hypot(x-o.x,z-o.z)<1.341))continue
     put(x>10&&z<11?'fir':choice(['fir','fir','oak','fir','fir','tree']),x,z,between(.6,forest?1.148:.908),rand()*6,groundY(x,z)-.099)
   }else if(margin<.66){
     peb(choice(['4c5367','878e81','a5a48a']),x,groundY(x,z),z,between(.163,.451),between(.117,.342),.353,i)
   }else if(i%3===0)put(choice(['grass','grass','bush','daisy']),x,z,between(.377,.729),rand()*6,groundY(x,z))
 }
 for(const b of bases)lamps.push(...stationLamps(b))
 for(const [i,c] of camps.entries()){
   const {x,z}=c,floor=groundY(x,z)
   const {post:[px,pz],station:[sx,sz]}=settlements[i]
   for(const side of [-1,1]){
     if(!yards[i])put('lamp',x+side*1.119,z+2.69,.701,.42,floor)
     lamps.push([x+side*1.119,floor+1.285,z+2.69,'camp'])
   }
   for(const [u,v,tree] of c.plot.trees){
     const x1=x+u,z1=z+v
     if(bank(x1,z1)>.338&&!chaseSpace(x1,z1)&&!roadNear(x1,z1,1.184)&&!horde.some(o=>hypot(x1-o.x,z1-o.z)<1.237))put(tree,x1,z1,.755+.091*sin(i+u),u,groundY(x1,z1)-.07)
   }
   if(i===1)put('logs',x-1.792,z+1.832,.56,-.23,floor)
   put(campProps[i],x+1.982,z+1.397,i===4?.917:.844,-.453,floor)
   if(yards[i]){
     const [a,b]=yards[i].hearth
     lamps.push([x+a,floor+(i?1.29:.64),z+b,'fire',4])
   }else{
     put('lantern',x+sx-.268,z+sz+.151,.455,.461,floor+(i===1?0:.588))
     lamps.push([x+sx-.268,floor+(i===1?.446:.934),z+sz+.151,'camp'])
   }
   if(!yards[i])put('lamp',x+px,z+pz,.846,0,floor)
   const [lx,lz]=yards[i]?.light??[px,pz]
   lamps.push([x+lx,floor+1.491,z+lz,'camp'])
 }
 for(let i=0;i<94;i++){
   let a=i*2.399,x=lake.x+1.836*sin(a),z=lake.z+2.616*cos(a)
   if(z>2.472&&abs(x-lake.x)<.963||inPlant(x,z))continue
   if(offWalk(x,z)<.3)continue
   if(i%4===0&&offWalk(x,z)>.7)bush(x,z,between(.487,.741))
   else peb(choice(['a5a48a','878e81']),x,-.072,z,.217,.231,.316,a,true)
 }
 for(let i=0;i<86;i++){
   let x=between(5.3,8.435)+east,z=between(-1.58,2.63)
   if(pond(x,z)>-.14)continue
   waves.push([x,z,rand()*7])
   if(i%7===0){peb('5cab2b',x,-.134,z,.191,.018,.151);if(i%3===0)peb('ff7680',x,-.066,z,.091,.104,.099)}
 }
 for(let i=0;i<2060;i++){
   let x=between(-11.9,11.4),z=between(-9.5,6.2)
   // Nothing grows or drifts onto the dogs' wall walk.
   if(offWalk(x,z)<.3||pond(x,z)<.36||fields.some(([a,b])=>abs(x-a)<.933*plotScale&&abs(z-b)<.933*plotScale))continue
   if(abs(x-storeX)<1.46&&z< -2.631||atLodge(x,z)||atKitchen(x,z)||atMill(x,z))continue
   if(onRoad(x,z)<.12){
     if(onRoad(x,z)<-.054&&rand()<.27){let s=between(.043,.161);peb(choice(['f6c983','f7da98','f1b36a']),x,.003,z,s,.014,s*.717,rand()*6)}
     continue
   }
   if(rand()<.241){put('grass',x,z,between(.484,1.21),rand()*6,-.024,1,1,false);continue}
   let s=between(.028,.124)
   peb(choice(['87c935','a3d33c','5cab2b']),x,.006,z,s,.012,s*.592,rand()*6)
   if(rand()<.13){
    let c=choice(['ffd939','fff7ca','ff7680'])
    for(let j=0;j<4;j++)peb(c,x+between(-.179,.179),.09,z+between(-.126,.15),.051,.056,.056)
   }
   if(rand()<.04){
     const s=between(.679,1.224)
     if(x< -7.56+west||x> -4.51+west||z<.24||z>5.11)put('daisy',x,z,s)
   }
 }
 updatePlots()
}
let selectedBed=-1
export function markPlot(index){selectedBed=index}
export function plotPoint(index){
 const [x,z]=fields[index]
 if(eyes){
   const [u,v,d]=project(x,.53,z)
   if(d>.08&&u>=0&&u<W&&v>=0&&v<H)return [u,v,clamp(eyes.focal*.7/d,38,92)]
   return [W/2,H/2,38]
 }
 const [left,top]=project(x,.53,z)
 return [left,top,max(38,1.38*scale)]
}
function updatePlots(){
 if(indoor)return
 let diff=plots.length!=game.plots.length
 game.plots.forEach((p,i)=>{
  let stage=p?clamp(Math.floor(5*p.grown/p.duration),0,5):-1
  let key=p?[p.id,p.wet,stage].join('_'):''
  if(plots[i]?.key===key)return
  diff=true
  let [x,z]=fields[i],list=[[p?.wet&&stage<5?'rainBed':'cedarBed',x,0,z,0,plotScale,1,plotScale,0,true]]
  if(p){
    for(let j=0;j<9;j++){
      let size=stage===5?1:stage<2?.65+.28*stage:.42+.109*stage
      list.push([stage<2?'sprout':cropMeshes[p.id],x+.543*plotScale*(j%3-1),.209,z+.544*plotScale*(Math.floor(j/3)-1),j*1.439,size*plotScale,size*plotScale,size*plotScale,0,true])
    }
  }
  for(const p of list)p.bed=i
  plots[i]={key,list}
 })
 if(diff){shadowDirty=changed=true}
}
export function quality(q){
 qualityLevel=q;share=1;pace=pacer()
 if(ready){gpu?.quality(q);resize()}
}
export function hardware(){return Boolean(gpu)}
let share=1,pace=pacer()
let highDensity=1,preview=false,slowFrame=false,lastMotion=0,cutToView=false
let crop=null,overscan=0
function depthAt(x,y){
 const depth=eng.pick(round(x*D)+crop.left,round(y*D)+crop.top)
 return depth<=-259||depth===-50?-50:depth-crop.depth
}
function resize(){
 // Refit a default house view on rotation, but keep a player's manual framing.
 const home=indoor&&!barn&&(view===null?target:view==='armory'?rackOrigin:view==='suite'&&!suiteOrigin.lodge&&suiteOrigin.indoor?suiteOrigin.camera:null)
 const refit=home&&Object.entries(base()).every(([k,v])=>home[k]===v)
 W=innerWidth;H=innerHeight
 if(refit)Object.assign(home,base())
 if(film)composeShot()
 if(typeof view==='number')observe(view,closeCamp)
 if(view==='outpost')observeOutpost(visibleBase)
 if(view==='hydro')hydroView()
 if(barn)barnCamera()
 if(view==='warehouse')storeCamera()
 if(view==='suite')suiteCamera()
 if(view==='armory')visitArmory(chosenRack)
 if(view==='lodge')roomCamera()
 if(view==='rim')inspectRim(selectedPost)
 if(view==='gun')inspectGun(selectedGun)
 if(!onDeck()&&view!=='lenses'&&!route.length&&['summit','descend'].includes(trip?.kind))summitView(trip.settled)
 density()
 F=min(max(devicePixelRatio,1.25),3)
 if(fx.width!=round(W*F)||fx.height!=round(H*F)){fx.width=round(W*F);fx.height=round(H*F);pen.setTransform(F,0,0,F,0,0)}
}
function density(){
 let budget=(gpu?[2350000,5400000,8600000]:[1350000,2850000,4260000])[qualityLevel]
 D=min((gpu?[max(1,devicePixelRatio*.76),max(1.5,devicePixelRatio),max(2,devicePixelRatio*1.25)]:[1,max(1.35,devicePixelRatio),max(1.6,devicePixelRatio)])[qualityLevel],sqrt(budget/W/H))*(gpu?share:1)
 highDensity=D;preview=false
 canvas.width=round(W*D);canvas.height=round(H*D)
 changed=true
}
function project(x,y,z){
 if(eyes)return eyes.project(x,y,z)
 let b=sy*(x-cam.x)+cy*(z-cam.z)
 return [W/2+scale*(cy*(x-cam.x)-sy*(z-cam.z)),H/2+scale*(sp*b+cp*(.4-y)),sp*(y-.4)+cp*b]
}
function unproject(x,y){
 const dx=(x-W/2)/scale,dy=(y-H/2)/scale
 let d
 if(gpu){
   const plane=dy/sp
   eng.camera(4,4,scale,cam.yaw,cam.pitch,cam.x+dx*cy+plane*sy,cam.z+plane*cy-dx*sy)
   eng.begin(0)
   for(const o of visible.concat(liveActors)){
    let [a,b]=project(o[1],o[2],o[3])
    if(indoor||Math.abs(a-x)<scale*o[5]*3.9&&Math.abs(b-y)<scale*o[5]*6.5)vector(o,3)
   }
   eng.begin(3)
   d=eng.pick(2,2)
   d=(d===-50?-.4/sp:d)+plane*cp
 }else d=depthAt(x,y)
 const dz=dy*sp+d*cp
 return [cam.x+dx*cy+dz*sy,.4+d*sp-dy*cp,cam.z+dz*cy-dx*sy]
}
// Actor parts are shared by every camera. Reject only bounding spheres
// entirely outside the software viewport. Measure each packed mesh once.
const radii=new Map()
function meshRadius(name){
 if(radii.has(name))return radii.get(name)
 const [base,n,,block]=geo[name],v=new Int16Array(block?.buffer??eng.memory.buffer,base,n*6)
 let r2=0
 for(let i=0;i<v.length;i+=6)r2=max(r2,v[i]**2+v[i+1]**2+v[i+2]**2)
 const r=sqrt(r2)*.001
 radii.set(name,r)
 return r
}
function vector(obj,mode){
 let [name,x,y,z,r,s,h,t,q]=obj
 if(eyes&&mode!==1&&mode!==2){
   if(!eyes.sees(x,y,z,meshRadius(name)*max(abs(s),abs(h),abs(t))))return
   // Keep nearby crops and people detailed while simplifying distant
   // forests and the valley floor on software renderers.
   if(y< -2||(x-eyes.x)**2+(z-eyes.z)**2>144)name=reduced.get(name)||name
 }else if(!gpu&&mode===3){
   const dx=x-cam.x,dz=z-cam.z
   const gap=max(abs(cy*dx-sy*dz)-W/(2*scale),abs(sp*(sy*dx+cy*dz)+cp*(.4-y))-H/(2*scale))
   if(gap>0&&gap>meshRadius(name)*max(abs(s),abs(h),abs(t))+2/(scale*D))return
 }
 if(!eyes&&mode==0&&!indoor){
   if(name.startsWith('crag')&&cy<-.06)return
   let [u,v]=project(x,y,z),m=s*scale*(name.startsWith('crag')?11:s>=.7?4:2)
   if(u< -m-overscan||u>W+m+overscan||v< -m-overscan||v>H+m*1.62+overscan)return

 }
 let g=geo[name]
 eng.draw(g[3]?castSource(eng.memory,obj.deformed||g[3],visit?obj.pitch:0,g[1]):g[0],g[1],g[2],mode,x,y,z,r,s,h,t,q)
}
let distant=false,reduced,scenery=[],softwareValley,frustum
// A conservative screen-space test used before terrain sampling and posing.
// Include the pan cache margin in software mode.
function viewBounds(margin=0){
 const hw=(W/2+margin)/scale,hh=(H/2+margin)/scale
 return {...cam,indoor,sy,cy,sp,cp,hw,hh,
  across(x,z,r){return abs((x-cam.x)*cy-(z-cam.z)*sy)<=hw+r},
  sees(x,y,z,r){
   return this.across(x,z,r)&&abs(((x-cam.x)*sy+(z-cam.z)*cy)*sp+(.4-y)*cp)<=hh+r*2
  }
 }
}
function baseScale(){
 const span=indoor?(H<560?14.43:12.889):(H<560?23.91:21.551)
 return max(W/48,min(H/span,W/(indoor?15.46:W/H<.76?18.97:23.142)))
}
let returnView=null
export function frameBeds(rect){
 if(!rect){
   if(returnView){Object.assign(target,returnView);changed=true;returnView=null}
   return
 }
 returnView??={...target}
 const {x,z,unit,pitch,targets}=plantingView(fields,rect,W,H)
 focus(x,z,unit/baseScale(),0,pitch)
 // The touch surface is live immediately, including on software rendering.
 Object.assign(cam,target)
 return targets
}
let litFixtures,beams=[],lightState=-1
// The overview seen as a very distant eye, so particles and searchlights share
// one code path and one depth test at every zoom. Emitters sit .4 m towards the
// viewer, clear of their own glass.
function highEye(){
 return {...frustum,flat:true,focal:scale,x:cam.x+200*cp*sy,eye:.4+200*sp,z:cam.z+200*cp*cy,
   project(x,y,z){const [u,v,d]=project(x,y,z);return [u,v,119.6-d]}}
}
function highLights(now){
 const eye=highEye()
 motes.reset(eye,W,H)
 for(let [x,y,z,zone=0,reach=2.8] of lightSources()){
   if(zone==='camp'?lightLevel<=.038:zone!=='fire'&&!lightOn(game,zone))continue
   if(!eye.sees(x,y,z,1.2))continue
   const level=.33+.67*lightLevel
   // A shaded lamp keeps its true depth, so its roof hides the halo.
   if(reach<2){x-=.4*cp*sy;y-=.4*sp;z-=.4*cp*cy}
   const r=.375*reach
   motes.puff(haze,x,y,z,r,r,0xff9a3c,.5*level,500)
   motes.puff(haze,x,y,z,.3,.3,0xffdf9a,level,160,1.5)
 }
 guardEffects(motes,eye,game,now,liveActors)
 if(gpu)return gpu.effects(motes.data,W,H,true)
 const shown=(x,y,d)=>x>=0&&x<W&&y>=0&&y<H&&depthAt(x,y)<=120-d
 motes.paint(pen,shown);beamGlows(pen,eye,beams,shown)
}
function lightSources(){
 if(!indoor)return [...lamps,...sculptedFort()?
   // Porch strip and the lit windows of the new house, then the lodge.
   [[house.x+.43,2.17,house.z+2.44],[house.x-1.9,1.35,house.z+2.1],[house.x+1.72,1.42,house.z+2.1],[lodge.x+1.35,1.29,lodge.z+1.08,1],[lodge.x-1.35,1.29,lodge.z+1.08,1],[cookhouse.x+.95,1.36,cookhouse.z+1.1]]:
   [[-6.36+home,1.47,-2.583],[-3.67+home,1.47,-2.827],[lodge.x+.27,1.25,-3.798,1]]]
 return !view&&indoor===1&&warm(game.life)?[...lamps,[-4.621,.697,0,'fire']]:lamps
}
function fixed(){
 litFixtures=eyes?visibleLamps(lightSources(),game,eyes,lightLevel):null
 sy=sin(cam.yaw);cy=cos(cam.yaw);sp=sin(cam.pitch);cp=cos(cam.pitch)
 scale=baseScale()*cam.zoom
 const feet=indoor?[]:[[-5.954,1.976,.785],...hensAt.map(([x,z,,s])=>[x,z,.38*s])].map(([x,z,s])=>[x+west,z,s]).filter((_,i)=>i?game.flocks[0].adults>=i:game.flocks[1].adults>0).map(([x,z,s])=>['o878e81',x,.049,z,0,s,.038,s,0,true])
 const low=!eyes&&farView(distant,scale,qualityLevel,indoor||barn||view==='warehouse'||view==='rim')
 if(shadowDirty){
   visible=scene.concat(...plots.map(p=>p.list))
   if(eyes&&indoor&&!barn&&view==null)visible.push(['innerCabin',0,0,0,0,1,1,1,0,false])
   // Only in the raid scope, cut away foreground trees hiding the foot of the cliff.
   if(raidCut>=0){
     const {x,z}=lanes[raidCut][1]
     visible=visible.filter(([id,u,y,v])=>y> -3||hypot(u-x,v-z)>5.8||!['fir','oak','tree','cherry'].includes(id))
   }
   // In the patrol camera only, cut through the post directly overhead.
   if(cutaway>=0){
     const {x,z}=towers[cutaway]
     visible=visible.filter(o=>o[1]!==x||o[3]!==z||!['watchRoof','watchFrame','fortRoof','fortFrame'].includes(o[0]))
   }
 }
 if(shadowDirty||low!==distant){
   distant=low
   scenery=low?visible.map(item=>distantObject(item,reduced)):visible
   gpu?.setScene(scenery,feet,visible,shadowDirty)
 }
 if(gpu){
   shadowDirty=false
   frustum=eyes||viewBounds()
   gpu.camera(frustum,litFixtures)
   changed=false;return
 }
 // A pan can reuse the static colour and depth images. Zoom, rotation,
 // resizing and a changed scene always invalidate that projection.
 const old=shadowDirty?null:crop?.cache
 const panning=(cam.x!==target.x||cam.z!==target.z||view==='drop'||view==='patrol'||view==='member'||view==='traveler')&&
    cam.pitch===target.pitch&&cam.yaw===target.yaw&&cam.zoom===target.zoom
 const follow=(view==='patrol'||view==='member'||view==='traveler')&&max(canvas.width,canvas.height)<32*D*scale
 crop=eyes?{left:0,top:0,cache:{pad:0}}:viewport(old,cam,canvas.width,canvas.height,D,scale,panning,follow)
 if(crop.cache===old){changed=false;return}
 const {pad}=crop.cache,w=canvas.width+pad*2,h=canvas.height+pad*2
 overscan=pad/D
 frustum=eyes||viewBounds(overscan)
 const buf=eyes?eng.camera(w,h,D*eyes.focal,eyes.yaw,eyes.pitch,eyes.x,eyes.z):
   eng.camera(w,h,D*scale,cam.yaw,cam.pitch,crop.cache.x,crop.cache.z)
 if(eyes)eng.perspective(eyes.eye)
 frame=new ImageData(new Uint8ClampedArray(eng.memory.buffer,buf,w*h*4),w,h)
 let a=visible
 if(shadowDirty){
   eng.begin(1)
   a.forEach(o=>{if(o[9]&&abs(o[1])<17&&abs(o[3])<17)vector(o,1)})
   for(let o of feet)vector(o,1)
   shadowDirty=false
 }
 if(crop.shift)eng.scroll(...crop.shift)
 else eng.begin(0)
 // On a wide panorama the far edge can lie beyond the original 50 m.
 if(!eyes&&!indoor&&max(w,h)>45*D*scale)new Float32Array(eng.memory.buffer,buf-w*h*4,w*h).fill(-210)
 // Fill the software depth buffer front-to-back. Pixels hidden by
 // buildings and the shelf do not need a second shadow calculation.
 scenery.forEach(o=>vector(o,0))
 if(!indoor)objects.forEach(([name,x,z])=>{
   let p=project(x,0,z)
   if(eyes?eyes.sees(x,-3,z,14):p[0]>=-10.3*scale-overscan&&p[0]<=W+10.3*scale+overscan&&p[1]>=-14*scale-overscan&&p[1]<=H+9*scale+overscan)
    vector([name,0,0,0,0,1,1,1,0],2)
 })
 if(!indoor)softwareValley.scenery(frustum)
 if(litFixtures?.length){
   const pixels=w*h,mem=eng.memory.buffer
   shadeRoom(new Uint8ClampedArray(mem,buf-8*pixels,4*pixels),new Float32Array(mem,buf-4*pixels,pixels),
     w,h,D*eyes.focal,eyes,litFixtures,lightLevel)
 }
 changed=false
}
function clearPath(x,z,inside=indoor){
 if(inside)return (inside===2?x>-.1:x<1.3&&!atCabinet(x,z))&&abs(x)<5.21&&z>-2.21&&z<3.57&&!(x<-2.44&&z<-.364)&&!(x<-4.145&&z<1.349)&&!(abs(x+2.674)<1.568&&abs(z-1.131)<.997)&&!(x<-.552&&z>2.024)&&!(abs(x-3.198)<1.497&&z>-1.619&&z<2.839)&&!(x>4.338&&z<1.061)
 if(abs(x-summit.x)<.89&&abs(z-summit.z)<.98)return false
 if(atLodge(x,z)||atKitchen(x,z)||atMill(x,z)||inPlant(x,z)||z<=-10.54||radius(x,z)>.976||abs(x-storeX)<1.622&&abs(z-storeZ)<1.623)return false
 // The crank housing and the twin posts of the boat hoist.
 if(z>5.872&&(abs(x-hoist.x)<.32||abs(x-davit.x)<.72))return false
 const beds=z>-.982&&z<5.42&&x> -4.5&&x<5.18&&(x<avenue[0]-.253||x>avenue[2]+.111)
 const herd=z>-.3&&z<5.689&&x> -10.6&&x< -6.12
 return pond(x,z)>.43&&!beds&&!herd&&!(x< -5.82&&z< -1.991&&z> -7.1)&&!(abs(x+.315)<2.238&&z< -3.671)&&!trees.some(([a,b,s])=>hypot(x-a,z-b)<s*.627)
}
// A map selection now walks to a reachable approach, then turns towards
// the subject. No inventory action is dispatched by the navigation.
export function approach(x,z){
 walkTo(x,z)
 arriveAt={x,z}
 changed=true
}
export function walkTo(x,z){
 walkingToTap=false
 arriveAt=null
 activity=''
 // Flood the reachable floor on a quarter-metre grid. Approach occupied
 // furniture from the closest free square instead of cutting corners.
 if(!hero)return
 const fieldExit=!indoor&&hero.z>-.982&&hero.z<5.18&&hero.x> -4.4&&hero.x<5.1&&(hero.x<-.663||hero.x>1.141)
 const exit=indoor?[]:fieldExit?[[.25,hero.z]]:hero.x< -6.12&&hero.z>-.3&&hero.z<5.689?[[aisle,hero.z],[aisle,penGate[1]],penGate]:abs(hero.x-lake.x)<.82&&hero.z<3.38&&hero.z>1?
   [[6.895+east,max(2.726,hero.z)],[6.75+east,3.75]]:[]
 const [startX,startZ]=exit.at(-1)??[hero.x,hero.z]
 route=pathAcross(startX,startZ,x,z)
 route.push(...exit.reverse())
}
let visit=null,visitFrame=null,visitAsset,clearingVisit=false
export async function prepareVisit(){
 if(geo.npcHeadEvening&&geo.npcPairMai)return
 if(!visitAsset)visitAsset=(async()=>{
   const pack={}
   await Promise.all(['evening','duet'].map(async key=>{
     const file=await fetch(key+'.bin.gz',{cache:'no-cache'})
     if(!file.ok)throw Error('Thiếu mô hình')
     installCast(await decode(await file.arrayBuffer()),pack)
   }))
   for(const name of pairMeshes)if(!pack['npcPair'+name])throw Error('Thiếu khớp')
   if(!pack.npcHeadEvening||!pack.npcEveningEyes||!pack.npcPairMai?.skin||!pack.npcCoatEvening?.skin)throw Error('Thiếu khung xương Mai')
   Object.assign(geo,pack)
 })().finally(()=>{visitAsset=null})
 return visitAsset
}
export function beginVisit(t){
 if(!geo.npcHeadEvening||!geo.npcPairMai||!indoor||!hero||trip||view||activity||visit)return null
 releaseWalk()
 walkTo(meetingSpot.x,meetingSpot.z)
 visit=appointment(game,t,pathAcross)
 visitFrame=visitPose(visit,t)
 held=null;changed=true
 return visit
}
export function visitStatus(q,t){
 if(!q||q!==visit||!indoor||trip||view||activity)return false
 return route.length||t<q.inbound.end?'walking':'here'
}
export function visitAction(q,key,t){
 return visitStatus(q,t)==='here'&&choose(q,key,t,!!reducedMotion?.matches)
}
export function gazeVisit(q,down){
 if(!q||q!==visit||!lookDown(q,down,Date.now(),!!reducedMotion?.matches))return false
 changed=true
 return true
}
export function climaxVisit(q){return q?climaxState(q,Date.now()):null}
export function steerVisit(q,depth,side){
 if(!q||q!==visit||!directVisit(q,depth,side,Date.now(),!!reducedMotion?.matches))return false
 changed=true
 return true
}
export function endVisit(q){
 if(!q||q!==visit)return
 if(visitFrame?.pair){
   // The last WebGL frame may still be on screen when a locked session
   // is dismissed. Reveal only after a normal frame has been painted.
   canvas.style.visibility='hidden'
   clearingVisit=true
 }
 visit=visitFrame=null
 route=[];head.reset();releaseWalk()
 walk.look.pitch=.14;walk.look.zoom=1;changed=true
}
export function callHere(id,t){
 if(!hero||trip||activity||view||throughDoor)return false
 stopTapWalk()
 return summon(game,id,t,{x:hero.x,z:hero.z,indoor,yaw:walk.look.yaw},pathAcross)
}
export function instructVisitor(id,t,key){
 if(key==='follow'&&(indoor||view||trip||activity))return false
 return assignHere(game,id,t,key,pathAcross)
}
export function releaseVisitor(id,t){
 return dismiss(game,id,t,pathAcross)
}
function pathAcross(startX,startZ,x,z,inside=indoor){
 const id=(x,z)=>x*128+z
 const nodes=[[round(startX*4),round(startZ*4),-1]],seen=new Set([id(...nodes[0])])
 let best=0,error=Infinity
 for(let i=0;i<nodes.length;i++){
   const [a,b]=nodes[i],d=(a/4-x)**2+(b/4-z)**2
   if(d<error){error=d;best=i;if(error<.016)break}
   for(let [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const u=a+dx,v=b+dz,k=id(u,v)
     if(seen.has(k)||!clearPath(u/4,v/4,inside)||dx&&dz&&(!clearPath(a/4,v/4,inside)||!clearPath(u/4,b/4,inside)))continue
     seen.add(k);nodes.push([u,v,i])
   }
 }
 const path=[]
 for(let i=best;i>0;i=nodes[i][2])path.push([nodes[i][0]/4,nodes[i][1]/4])
 return path
}
export function enter(value,restore=false){
 value=+value
 if(!restore&&indoor===value&&hero)return
 leftRoom=indoor||1
 held=null
 if(value||restore)endEscort(game.guard)
 arriveAt=null;film=null;barn=false;indoor=value
 hero=indoor?{x:.25,z:.5,a:.36}:{x:.31,z:2.1,a:.42}
 Object.assign(target,base());Object.assign(cam,target)
 route=[];activity=''
 trip=view=null;world();shadowDirty=changed=true
 weather(lightLevel,sky,sunset)
}
function barnCamera(){
 if(activity){
   const {side,z}=stall(game.life.activity.id)
   focus(side*1.957,z+.39,W<600?3.14:2.31,-side*.35,.684)
 }else{
   const baseScale=max(W/48,min(H/(H<560?14.43:12.889),W/15.46))
   const fit=min((W-20)/9.35,(H-(W>H?123:163))/8.4)
   focus(0,(W>H?31:54)/fit,fit/baseScale,0,.938)
 }
}
function barnScene(key='',resume=false){
 barn=true;indoor=1;view='stable';activity=key;trip=null
 hero={x:0,z:4.52,a:PI};route=[]
 if(key){
   const {side,z}=stall(game.life.activity.id)
   if(resume)Object.assign(hero,{x:side*.756,z})
   else route=[[side*.756,z],[0,z]]
 }
 world();shadowDirty=changed=true
 barnCamera()
 Object.assign(cam,target)
}
export function visitBarn(){barnScene()}
let rackOrigin,wall,chosenRack
export function visitArmory(index=-1){
 if(view!=='armory'){
   rackOrigin={...target}
   view='armory'
   for(const el of mapPins.values())el.hidden=true
 }
 chosenRack=index
 const strip=document.getElementById('outing')
 const top=strip.firstElementChild?.getBoundingClientRect().bottom??72
 const bottom=strip.lastElementChild?.getBoundingClientRect().top??H-96
 wall=rackPlan(max(1,W-24),max(1,bottom-top-14),index)
 // Shift along the viewing axis to centre the display between the two toolbars.
 const yaw=index<0?0:-.255,pitch=index<0?.118:.192
 const shift=(H-bottom-top)/(2*wall.unit*sin(pitch))
 focus(shift*sin(yaw),shift*cos(yaw),wall.unit/baseScale(),yaw,pitch)
 Object.assign(cam,target)
 world();shadowDirty=changed=true
}
function suiteCamera(){
 const yaw=.416,pitch=.833
 const fit=max(1,min((W-24)/7.21,(H-(W>H?152:202))/5.71))
 const shift=((W>H?26:47)/fit-.254)/sin(pitch)
 focus(suite.x+shift*sin(yaw),suite.z+shift*cos(yaw),fit/baseScale(),yaw,pitch)
}
let suiteOrigin
export function viewSuite(){
 if(view==='suite')return
 suiteOrigin={lodge:view==='lodge',indoor,hero:{...hero},camera:{...target}}
 indoor=1
 view='suite'
 if(!suiteOrigin.lodge){
   world();shadowDirty=true
   weather(lightLevel,sky,sunset)
 }
 for(const el of mapPins.values())el.hidden=true
 suiteCamera();Object.assign(cam,target);changed=true
}
let roomSeats=[],roomBadges=[],nearTable=false
function roomCamera(){
 const {side,bottom,top}=roomSpace(W,H)
 const space=Math.max(100,H-bottom-top)
 const fit=Math.max(1,Math.min((W-14-side)/(nearTable?6.94:16.96),space/(nearTable?4.82:9.46)))
 const pitch=nearTable?.699:.858,yaw=nearTable?-.129:.06
 // Offset in camera space so rotation preserves the area reserved for controls.
 const dz=(bottom-top)/(2*fit*sin(pitch)),dx=side/(2*fit)
 focus((nearTable?-.381:2.63)+dx*cos(yaw)+dz*sin(yaw),
   (nearTable?1.139:-.873)-dx*sin(yaw)+dz*cos(yaw),fit/baseScale(),yaw,pitch)
}
export function visitLodge(closeUp=false){
 indoor=1;barn=false;view='lodge';trip=null;activity=''
 route=[];nearTable=closeUp;roomSeats=[];roomBadges=[]
 for(const el of mapPins.values())el.hidden=true
 world();roomCamera();Object.assign(cam,target);shadowDirty=changed=true
}
export function roomView(){
 nearTable=!nearTable
 roomCamera()
 return nearTable
}
function storeCamera(){
 const unit=max(W/48,min(H/(H<560?14.43:12.889),W/15.46))
 const fit=max(1,min((W-16)/9.18,(H-(W>H?94:162))/7.96))
 focus(0,-.68+(W>H?34:56)/fit,fit/unit,0,.807)
}
export function clubCamera(channel=-1){
 releaseWalk()
 if(channel>=0){
   if(indoor)enter(false,true)
   observeOutpost(channel);cutToView=true
 }else{
   indoor=1;view='salon';barn=false;trip=null;route=[]
   head.reset();previousRoom=true
   world();changed=shadowDirty=true
 }
}
export function visitStore(){
 indoor=1;barn=false;view='warehouse';trip=null;activity=''
 hero={x:0,z:3.32,a:PI};route=[[0,.717]]
 world();shadowDirty=changed=true
 storeCamera();Object.assign(cam,target)
}
export const atWork=()=>!!activity&&!route.length
export function interact(key,resume=false,nextBed=false){
 workTarget=null
 const {field,id,machine,tour}=game.life.activity??{}
 if(herdJob(key)&&id===pondId){
   walkTo(6.75+east,3.75)
   route.unshift([6.624+east,2.919],[6.75+east,3.75])
   activity=key
   if(resume){hero.x=6.624+east;hero.z=2.919;route=[]}
   return focus(6.79+east,1.416,2.938,.118,.868)
 }
 if(herdJob(key)&&atBarn(id)){
   if(resume||barn)return barnScene(key,resume)
   return journey('barn',()=>barnScene(key))
 }
 const bed=fields[field],station=machines[machine]
 const garden=bed&&['water','sow','reap'].includes(key)
 const table=station&&['cook','collect'].includes(key)
 const point=garden?[bed[0]-Math.sign(bed[0])*.743*plotScale,bed[1],Math.sign(bed[0])*PI/2]:
   table?[station[3],indoor?-2.182:mill.work,PI]:
   {wood:[-9.2,-1.55,-1.02],fruit:orchard,repair:[mill.x,mill.work,PI]}[key]
 if(point){
   const [x,z,yaw]=point
   if(nextBed){
     // Follow the row, then turn at its end instead of returning to the gate.
     route=[[x,z]]
     if(abs(hero.z-z)>.01)route.push([hero.x,z])
   }else if(garden){
     walkTo(.25,z)
     route.unshift([x,z],[.25,z])
   }else walkTo(x,z)
   activity=key;workTarget=point
   if(resume){hero.x=x;hero.z=z;route=[]}
   if(tour)return focus(.28,2.56,W/H<.76?1.67:2.18,0,.88)
   if(!indoor&&(table||key==='repair'))return focus(x,z-.69,2.22,1.418,1.013)
   return focus(x+(garden?.133:.253)*sin(yaw),z-.413,W<600?3.227:2.464,table?1.134:garden?Math.sign(x)*.546:.241,table?.723:garden?.728:.556)
 }
 const mark=herdJob(key)?(id===1?fold.milk:fold.eggs):fold[key]
 if(mark){
   const [px,pz]=mark
   if(abs(hero.x-west+4.955)<.38&&hero.z>=.27&&hero.z<=3.51){
     // Already beside the troughs. Follow the short aisle between them.
     route=[[px,pz],[aisle,pz],[aisle,hero.z]]
   }else{
     walkTo(...penGate)
     route.unshift([px,pz],[aisle,pz],[aisle,penGate[1]],penGate)
   }
   activity=key
   if(resume){hero.x=px;hero.z=pz;route=[]}
   if(key==='milk')return focus(-5.826+west,1.223,W<600?3.714:3.003,1.162,.512)
   return focus(-5.463+west,pz-.23,W<600?3.09:2.647,.397,.73)
 }

 if(withPet(key)){
   const puppy=key.startsWith('dog')
   const [x,z]=petSpot(indoor,puppy),sign=puppy&&!indoor?-1:1
   const spot=playSpot(indoor,key)
   walkTo(spot.x,spot.z)
   activity=key
   if(resume&&route.length){[hero.x,hero.z]=route[0];route=[]}
   if(key==='dogBall')return focus(x-.51*sign,spot.goal+.372,W<600?3.58:2.68,sign*.911,.526)
   return focus(x-.45*sign,z-.56,W<600?3.91:2.86,.04,.44)
 }
 const places={sleep:[-3.7,-.2],nap:[-1.437,2.1],radio:[-2.145,1.994],coffee:[3.06,-1.851],novel:[-1.261,1.965],tidy:[4.33,-.985],flame:[-4.021,.063],eat:[3.06,-1.851]}
 if(places[key])walkTo(...places[key])
 activity=key
 if(resume&&route.length){[hero.x,hero.z]=route[0];route=[]}
 if(indoor){
   const shot={tidy:[4.193,-1.527,.853,.728],eat:[2.7,-1.186,.6,.446],coffee:[2.7,-1.186,.6,.446],
     radio:[-2.784,1.294,1.171,.741],novel:[-1.345,1.676,.3,.585],flame:[-4.61,-.317,.25,.5],
     sleep:[-4.23,-3.146,.203,.805],nap:[-2.812,2.328,.253,.775]}[key]
   if(shot)return focus(shot[0],shot[1],W<600?3.56:2.95,shot[2],shot[3])
 }
 go()
}
function focus(x,z,zoom,yaw,pitch){
 const a=yaw+round((target.yaw-yaw)/(2*PI))*2*PI
 Object.assign(target,{x,z,zoom,yaw:a,pitch})
 changed=true
}
function valleyFocus(x,z,y=groundY(x,z)){
 const lift=(.4-y-.74)/Math.tan(target.pitch)
 target.x=x+lift*sin(target.yaw);target.z=z+lift*cos(target.yaw)
}
let descentView=0
function focusHoist(){
 descentView=0
 focus(1.077,6.522,3.165,-.467,.505)
}
function followCrate(progress){
 // Apply the camera move incrementally so zoom and rotation still work.
 const k=smooth((progress-.22)/.78),delta=k-descentView
 target.z+=11.92*delta
 target.pitch=clamp(target.pitch+.234*delta,.43,1.159)
 target.yaw+=.591*delta
 target.zoom=clamp(target.zoom*(3.165-1.635*k)/(3.165-1.635*descentView),.478,3.481)
 descentView=k
}
export function hydroView(){
 view='hydro'
 const unit=max(W/48,min(H/(H<560?23.91:21.551),W/(W/H<.76?18.97:23.142)))
 const fit=min(W/5.12,(H-(W>H?105:158))/3.69)
 focus(turbineX-.04,turbineZ-.32+(W>H?.26:0),clamp(fit/unit,1.75,4.07),-.189,.605)
}
export function overlook(x,z,zoom,yaw=.055,pitch=zoom<.5?.72:.842,height){
 focus(x,z,zoom,yaw,pitch)
 const h=height??(abs(x)>27||z>27||z<-9?outerHeight(x,z):groundY(x,z))
 const lift=(.4-h-.74)/Math.tan(target.pitch)
 target.x=x+lift*sin(target.yaw);target.z=z+lift*cos(target.yaw)
}
let film=null
export function screening(i,cut,choice){
 view='film'
 film={i,cut,choice,start:Date.now(),site:filmSite(i,cut)}
 composeShot()
}
function composeShot(){
 const {x,z,yaw,zoom}=film.site
 const pitch=film.cut===0?.889:.658
 const px=max(W/48,min(H/(H<560?23.91:21.551),W/(W/H<.76?18.97:23.142)))*zoom
 const lift=(.4-groundY(x,z)-.79)/Math.tan(pitch)+min(78,H*.116)/(px*sin(pitch))
 focus(x+lift*sin(yaw),z+lift*cos(yaw),zoom,yaw,pitch)
}
let patrolCamp=0,visibleOutside,trackedScout,selectedMember=0
function trackScout(now){
 const actors=cast(game,patrolCamp,now,visibleOutside)
 const courier=visibleOutside?.visit?.order.i===patrolCamp
 const p=actors[view==='member'?selectedMember:courier?1:0]
 trackedScout={actors,target:p}
 // Keep both hands and the people behind the gate in frame as the pair separates.
 const raid=p.raiding&&visibleOutside?.raid
 if(raid){
   const blend=alarm(raid,raid.target),c=camps[raid.target]
   if(blend)return valleyFocus(p.x+(c.x+.31-p.x)*blend,p.z+(c.z+2.95-p.z)*blend,p.y)
 }
 valleyFocus(p.x,p.z,p.y)
}
export function inspectMember(i,k){
 patrolCamp=i;selectedMember=k;view='member'
 const pair=i===gang&&raidingPair.includes(k)&&game.outside?.raid
 if(pair)focus(0,0,clamp(min(W/5.73,H/6.07)/baseScale(),2.2,3.67),-1.22,.811)
 else focus(0,0,clamp(min(W/4.18,H/4.74)/baseScale(),2.41,4.17),.119,.53)
 trackScout(Date.now())
}
export function trailView(i){
 patrolCamp=i;view='patrol'
 const p=expedition(game,i)
 focus(p.x,p.z,W<600?2.37:2.28,.315,.876)
 valleyFocus(p.x,p.z)
}
let travelerPosition,trackedTraveler,travelerRoom
function trackTraveler(t){
 const p=travelerPosition?.(t)
 if(p){
   // Apply just the change in tilt, preserving the player's camera gestures.
   const delta=(p.tilt??0)-(trackedTraveler?.tilt??0)
   if(delta)target.pitch=clamp(target.pitch+delta,.43,1.159)
   valleyFocus(p.x,p.z,p.y)
 }
 trackedTraveler=p
}
export function followTraveler(position,width=1,yaw=.23){
 // A radio order from the house must show boarding immediately. Keep
 // Minh's position and gaze while the outside scene hosts the camera.
 if(indoor){
   travelerRoom={room:indoor,hero:{...hero},camera:{...target},look:{...walk.look}}
   enter(false)
 }
 view='traveler';travelerPosition=position;trackedTraveler=null
 focus(0,0,clamp(min(W/6.9,H/7.2)/baseScale(),1.8,3.52)/width,yaw,.77)
 trackTraveler(Date.now())
 cutToView=true
}
export function districtView(d){
 view='front'
 const fit=Math.min(W/14,H/15)/baseScale()
 overlook(d.x,d.z+1.07,clamp(fit,.59,2.5),.233,.895,d.y)
}
let visibleBase=0
export function observeOutpost(i){
 const b=bases[i]
 if(!b)return
 view='outpost';visibleBase=i
 // Frame the mast, four towers and both parking bays between the HUD
 // and the call strip. The road by M7 lies behind a higher foreground.
 const yaw=.315*b.driveSide,pitch=i===6?.79:.615,unit=baseScale()
 const top=W>H?12:72,bottom=W>H?86:160
 const zoom=clamp(min(W/14.8,(H-top-bottom)/15.9)/unit,.46,3.22)
 const lift=(.4-floor-b.h-3.12)/Math.tan(pitch)+(bottom-top)*.5/(unit*zoom*sin(pitch))
 focus(b.x+lift*sin(yaw),b.z+1.26+lift*cos(yaw),zoom,yaw,pitch)
}
let closeCamp=false
export function observe(i,close=false){
 view=i;closeCamp=close
 if(i==='visitor'){
   focus(pickup[0],pickup[1],2.98,.49,.637)
   valleyFocus(...pickup,sea)
 }else if(i==='drop'){
   if(game.drop?.phase==='lowering')focusHoist()
   else {descentView=1;focus(1,10,1.53,.124,.739)}
 }else{
   const c=camps[i]
   if(close){
     // Leave the lower part of the frame free for the observation panel. Looking
     // slightly from the right separates the courier from the work area.
     const yaw=.195,pitch=.797,unit=baseScale()
     const bottom=H<=500&&W>H?132:220
     const zoom=clamp(min(W/4.65,(H-bottom)/3.95)/unit,1.12,4.1)
     const lift=(.4-groundY(c.x,c.z)-.792)/Math.tan(pitch)+min(bottom*.42,H*.17)/(unit*zoom*sin(pitch))
     return focus(c.x+.677+lift*sin(yaw),c.z+.811+lift*cos(yaw),zoom,yaw,pitch)
   }
   const {angle:yaw,pitch}=settlements[i]
   // Keep small yards visibly compact and fit the full silhouette of
   // large camps above the action strip, including their uphill roofs.
   const p=c.plot,x=(p.right+p.left)/2,z=(p.front+p.rear)/2
   const width=p.right-p.left,depth=p.front-p.rear
   const across=width*cos(yaw)+depth*abs(sin(yaw))
   const tall=(depth*cos(yaw)+width*abs(sin(yaw)))*sin(pitch)+4.21*cos(pitch)
   const reserve=min(H*.29,W>H?142:196)
   const unit=baseScale(),zoom=clamp(min(W*.932/max(10.3,across+.69),(H-reserve)*.91/max(9.1,tall))/unit,.55,3.22)
   const lift=(.4-groundY(c.x,c.z)-1.61)/Math.tan(pitch)+reserve*.374/(unit*zoom*sin(pitch))
   focus(c.x+x+lift*sin(yaw),c.z+z+lift*cos(yaw),zoom,yaw,pitch)
 }
}
// The scope stores screen positions from the rendered frame. Tapping a
// marker selects that same moving actor, never a nearby friendly scout.
let marks=[],flash=null,watchYaw=0,zone=0,cover=false
// Keep swimmers and early arrivals together in the aiming area above
// the toolbar. Use the same clock as the reticles, even after a reload.
function riverCamera(raid,now){
 const {x,z,a}=lanes[raid.sector][1]
 const pitch=.932,sy=sin(a),cy=cos(a)
 const rect=document.getElementById('outing')?.getBoundingClientRect?.()
 const space=rect?.top>0?rect.top:H*.78
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
 for(const r of raid.raiders){
   const p=climber(raid,r,max(r.start,now))
   if(!p)continue
   const u=cy*(p.x-x)-sy*(p.z-z)
   const v=sin(pitch)*(sy*(p.x-x)+cy*(p.z-z))+cos(pitch)*(.4-(p.aimY??p.y+.76))
   left=min(left,u);right=max(right,u);top=min(top,v);bottom=max(bottom,v)
 }
 if(!Number.isFinite(left))return
 const unit=max(1,min((W-36)/(right-left+3.52),space/(bottom-top+3.98),baseScale()*5.9))
 const along=(left+right)/2,shift=((top+bottom)/2+(H-space)/(2*unit))/sin(pitch)
 focus(x+cy*along+sy*shift,z-sy*along+cy*shift,unit/baseScale(),a,pitch)
}
const onRiver=status=>['crossing','landing','sinking'].includes(status)
export function escort(enabled){
 cover=enabled
 marks=[];flash=null
}
let observing=false
export function scope(kind,spectator=false){
 observing=spectator
 view=kind
 marks=[]
 if(kind==='raider'&&game.guard.raid){
   const {x,z,a}=lanes[game.guard.raid.sector][1]
   const shift=(3.41+(H<540?1:0))/Math.tan(.527)
   watchYaw=atan(x-hero.x,z-hero.z)
   if(onRiver(raidStatus(game.guard.raid)))return riverCamera(game.guard.raid,Date.now())
   focus(x+sin(a)*shift,z+cos(a)*shift,W<600?2.54:2.22,a,.527)
 }else{
   view='zombie'
   const now=Date.now()
   for(let j=0;j<horde.length;j++){
     const id=zone++%horde.length
     if(game.guard.down[id]>now||game.outside?.down[id]>now)continue
     const {x,z}=game.drop?.pursuit?.actors[id]||game.outside?.pursuit?.actors[id]||horde[id]
     watchYaw=atan(x-hero.x,z-hero.z)
     focus(x,z,W<600?2.56:2.28,.12,1.005)
     valleyFocus(x,z)
     break
   }
 }
}
export function shot(id){
 const m=marks.find(o=>o.id===id)
 if(!m)return
 watchYaw=atan(m.x-hero.x,m.z-hero.z)
 flash={...m,time:Date.now()}
 marks=marks.filter(o=>o!==m)
}
function mark(id,x,y,z){
 const [u,v,d]=project(x,y,z)
 if(u<9||v<10||u>W-9||v>H-12)return
 marks.push({id,x,y,z,u,v,d})
}
function reticles(){
 const now=Date.now(),red=view==='raider'
 // CPU depth is only current after live actors have been drawn. Allow
 // clearance from the centre of each actor to its hat or backpack.
 if(!gpu)marks=marks.filter(m=>!obscured(m.u,m.v,m.d+.91))
 pen.save()
 const shade=pen.createRadialGradient(W/2,H/2,0,W/2,H/2,hypot(W,H)*.52)
 shade.addColorStop(.47,'#0e243100');shade.addColorStop(1,'#0e2431a6')
 pen.fillStyle=shade;pen.fillRect(0,0,W,H)
 const r=clamp(.48*scale,14,33)
 for(const {u,v} of marks){
   pen.beginPath()
   for(let n=0;n<4;n++){
     const a=n*PI/2
     pen.moveTo(u+cos(a)*(r-4),v+sin(a)*(r-4))
     pen.lineTo(u+cos(a)*(r+6),v+sin(a)*(r+6))
     pen.moveTo(u+cos(a+.19)*r,v+sin(a+.19)*r)
     pen.arc(u,v,r,a+.19,a+PI/2-.19)
   }
   pen.strokeStyle='#2e1d24cf';pen.lineWidth=4.5;pen.stroke()
   pen.strokeStyle=red?'#ff8064':cover?'#ffc64a':'#bcffe0';pen.lineWidth=2.3;pen.stroke()
 }
 if(flash){
   const f=clamp((now-flash.time)/450)
   const [x,y]=project(flash.x,flash.y,flash.z)
   pen.globalAlpha=1-f
   pen.strokeStyle='#fff1a6';pen.lineWidth=3
   pen.beginPath()
   if(f<.47){pen.moveTo(W*.54,H);pen.lineTo(x,y)}
   for(let j=0;j<9;j++){
     const a=j*PI*2/9,d=7+f*35
     pen.moveTo(x+cos(a)*d,y+sin(a)*d);pen.lineTo(x+cos(a)*(d+9),y+sin(a)*(d+9))
   }
   pen.stroke()
   if(f===1)flash=null
 }
 pen.restore()
}
function impact(p,lane,pose,[body,arm,size]){
 const {x,z,a,ground}=p,base=p.y
 const s=size*(1-smooth((ground*1000/impactTime-.56)/.44))
 if(s>.01){
   const angle=a+(lane===2?.64:-.64),u=sin(angle),v=cos(angle)
   const bx=x-u*.81*s,bz=z-v*.81*s
   pose(body,bx,bz,angle-PI/2,s,base+.319*s,-PI/2)
   for(const side of [-1,1]){
     pose('boot',bx+side*v*.165*s,bz-side*u*.165*s,angle-PI/2,s,base+.14*s,.98)
     pose(arm,x+side*v*.256*s,z-side*u*.256*s,angle-PI/2,s,base+.15*s,-.2)
   }
 }
 // A short burst of dust marks the impact.
 for(let j=0;j<7&&ground<.68;j++){
   const f=ground/.68,d=f*.86
   pose('of7da98',x+sin(j*2.4)*d,z+cos(j*2.4)*d,0,.125*(1-f),base+.09+.47*sin(PI*f))
 }
}
function cliff(raid,pose,person,now){
 if(!raid)return
 // Hooked over the steel cap of a pillar.
 const top=lowerY+.78
 for(const [index,r] of raid.raiders.entries()){
   const {x,z,a}=lanes[raid.sector][r.lane]
   const p=climber(raid,r,now)
   if(!p)continue
   const look=raiderLook(raid,r),[body,arm,size]=look
   if(view==='raider'&&p.active)mark(index,p.x,p.aimY??p.y+.791,p.z)
   if(p.stage==='swim'||p.stage==='boat'){
     crossingPose(pose,p,look)
     continue
   }
   if(r.via==='boat'&&!hitInWater(r))beachedSkiff(pose,routesToCliff[raid.sector][r.lane],now)
   if(p.ground>=0){impact(p,r.lane,pose,look);continue}
   if(p.stage==='bank'){
     const face=p.active?p.a:a+PI
     if(p.active&&p.rope>0)pose('rope',x-.25*sin(a),z-.25*cos(a),a,.9,top,0,(top+.06-floor)*p.rope)
     const fall=p.fall??0
     person(p.x,p.z,p.y-.44*fall,face,size,p.step,body,'boot')
     for(const side of [-1,1])pose(arm,p.x+.34*size*side*cos(face),p.z-.34*size*side*sin(face),face-PI/2,size,
       p.y+.79*size-.44*fall,-1.12-.69*p.step*side+1.91*p.rope)
     continue
   }
   if(p.active||p.contact)pose('rope',x-.25*sin(a),z-.25*cos(a),a,.9,top,0,max(.01,top-.21-p.y))
   if(p.contact)for(let j=0;j<9;j++){
     const ray=now*.019+j*2.4,d=.19+.26*abs(sin(ray*1.83))
     pose(j%2?'oeffae0':'o49c8cf',p.x+d*cos(ray),p.z+d*sin(ray),ray,.044,p.y+1.07+.24*sin(ray),ray,.174)
   }
   const angle=a+PI+p.turn+2*p.fall
   const own=liveActors.length
   person(p.x,p.z,p.y,angle,size,p.step,body,'boot')
   if(p.climb!=null&&liveActors[own]?.[0]===body)liveActors[own].climb=p.climb
   for(const side of [-1,1]){
     pose(arm,p.x+.337*size*side*cos(angle),p.z-.337*size*side*sin(angle),angle-PI/2,size,p.y+.79*size,.61+.724*p.step*side+p.fall)
   }
 }
}
// Full perimeter or a close view of a sentry or the moving patrol.
function kienPosition(t){
 const b=game.guard
 return b.errand?fieldPose(b.errand,t):escortPose(b,t)
}
function followKien(){
 const {x,z,y=0,stage}=kienPosition(Date.now())
 const lift=-y/Math.tan(target.pitch)
 target.x=x+lift*sin(target.yaw);target.z=z+lift*cos(target.yaw)
 target.zoom=stage&&stage!=='yard'?2.68:W<600?3.93:3.52
}
let selectedPost=-1,cutaway=-1,raidCut=-1
let selectedGun=0
export function inspectGun(index){
 const gun=gunMounts[index]
 if(!gun)return
 view='gun';selectedGun=index
 const yaw=gun.a+(index===3?-.68:.676),pitch=.51,reserve=min(H*.28,146)
 const zoom=clamp(min(W/5.35,(H-reserve)/4.96)/baseScale(),.68,4.12)
 const shift=(.4-gun.y)/Math.tan(pitch)+reserve*.437/(baseScale()*zoom*sin(pitch))
 focus(gun.x+shift*sin(yaw),gun.z+shift*cos(yaw),zoom,yaw,pitch)
}
export function inspectRim(index=-1){
 view='rim';selectedPost=index
 if(index<0){
   const fit=min((W-36)/25,(H-(W<600?180:126))/21)
   focus(-.192,-1.65+min(2,25/max(1,fit)),clamp(fit/baseScale(),.31,1.22),0,1.036)
 }else if(index===bodyguardPost){
   focus(0,0,1,.219,.927)
   followKien()
 }else if(isHandler(index)){
   const {x,z,unit,yaw,pitch}=patrolCamera(game.guard,Date.now(),index,W,H)
   focus(x,z,unit/baseScale(),yaw,pitch)
 }else{
   const {x,z,a}=towers[sentries.indexOf(index)]
   const pitch=.395,lift=(.4-2.278)/Math.tan(pitch)
   focus(x+lift*sin(a+.28),z+lift*cos(a+.28),W<600?4.04:3.18,a+.28,pitch)
 }
 // A direct cut on slow software devices avoids a queue of expensive
 // re-projections. Hardware keeps the smooth transition between posts.
 if(!gpu&&slowFrame)Object.assign(cam,target)
}
function summitView(top){
 const pitch=top?.389:.495,yaw=top?.53:.42
 const zoom=clamp((H-(W<600?152:116))/(baseScale()*(top?3.13:6.48)),.75,top?4.08:2.58)
 const lift=(.4-(top?summit.height+.58:2.19))/Math.tan(pitch)+min(61,H*.107)/(zoom*baseScale()*sin(pitch))
 focus(summit.x+lift*sin(yaw),summit.z+lift*cos(yaw),zoom,yaw,pitch)
}
export function glassTarget(){return view==='glass'?sightedStation(eyes,bases,floor):-1}
export function lookout(raised=false){
 if(trip?.kind!=='summit'||!trip.settled)return
 releaseWalk()
 if(!trip.optics){
   trip.optics=summitOptics()
   if(starlight(lightLevel,sky)>.3)Object.assign(trip.optics.look,starAim(Date.now()),{pitch:-.21})
 }
 trip.optics.raise(raised)
 view=raised?'glass':'deck'
 changed=true
}
export function vista(spot){
 if(trip?.kind!=='summit'||!trip.settled)return
 releaseWalk()
 // Avoid rebuilding the entire valley for every intermediate camera pose
 // when the last software projection took longer than a tenth of a second.
 cutToView=!gpu&&slowFrame
 if(wanted){
   lookout(!!spot)
   if(spot){
     const [,x,z,,,,,,h]=spot
     Object.assign(trip.optics.look,{yaw:atan(summit.x-x,summit.z-z),pitch:clamp(atan(summit.height+1.25-(h??groundY(x,z)),hypot(x-summit.x,z-summit.z)),-.9,1.24)})
   }
   return
 }
 if(!spot){view=null;summitView(true);return}
 view='lenses'
 const [,x,z,zoom,,,angle,pitch,h]=spot
 trip.yaw=atan(x-summit.x,z-summit.z)
 overlook(x,z,zoom,angle,pitch,h)
}
export function descend(ready){
 if(trip?.kind!=='summit'||!trip.settled)return
 releaseWalk()
 cutToView=!gpu&&slowFrame&&view==='lenses'
 view=null
 trip={kind:'descend',age:0,yaw:trip.yaw,ready}
 summitView(false)
}
let watchingSteward=false
export function followSteward(){
 watchingSteward=true
 const p=stewardPose(game,Date.now())
 if(p.room)return visitLodge(p.key==='supper')
 if(p.barn){barnScene();return}
 focus(p.x,p.z,W<600?3.57:2.98,.134,.934)
}
function followChores(){
 const p=stewardPose(game,Date.now())
 if(p.room){
   if(view!=='lodge')visitLodge(p.key==='supper')
   return
 }
 if(view==='lodge'){enter(false,true);followSteward();return}
 if(!!p.barn!==barn){
   if(p.barn)barnScene()
   else{enter(false,true);followSteward()}
 }
 if(!p.barn){target.x=p.x;target.z=p.z}
}
export function depart(){
 if(view==='salon'){
   enter(true,true)
   Object.assign(hero,{x:-1.47,z:-1.78,a:0})
   Object.assign(walk.look,{yaw:PI,pitch:.133,zoom:1})
   head.reset()
   return
 }
 travelerPosition=trackedTraveler=null
 observing=false
 throughDoor=false
 if(travelerRoom){
   enter(travelerRoom.room,true)
   Object.assign(hero,travelerRoom.hero)
   Object.assign(target,travelerRoom.camera)
   Object.assign(cam,target)
   Object.assign(walk.look,travelerRoom.look)
   previousRoom=true
   travelerRoom=null
   return
 }
 if(view==='armory'){
   view=null
   Object.assign(target,rackOrigin);Object.assign(cam,target)
   world();shadowDirty=changed=true
   return
 }
 if(view==='suite'){
   const from=suiteOrigin
   suiteOrigin=null
   if(from.lodge){
     view='lodge'
     roomCamera();Object.assign(cam,target);changed=true
     return 'lodge'
   }
   enter(from.indoor,true)
   Object.assign(hero,from.hero)
   Object.assign(target,from.camera)
   Object.assign(cam,target)
   changed=true
   return
 }
 watchingSteward=false
 cover=false;film=null
 if(view==='lodge'){
   enter(false,true)
   Object.assign(hero,{x:lodge.x,z:lodge.door+.108,a:0})
   route=[[lodge.x,lodge.step]]
   focus(lodge.x-.61,-2.217,1.76,.159,.679)
   return
 }
 if(view==='warehouse'){
   enter(false,true)
   Object.assign(hero,{x:storeX,z:storeZ+1.34,a:0})
   route=[[storeX,storeZ+2.611]]
   return
 }
 if(barn){
   enter(false,true)
   Object.assign(hero,{x:-.31,z:-3.5,a:0})
   route=[[-.31,-2.264]]
   return
 }
 marks=[];flash=null
 if(activity){activity='';route=[]}
 if(trip?.kind==='fish')route=[[6.2,4.25],[6.75+east,3.75],[6.895+east,2.726]]

 trip=view=null;go()
}
export function leaveRoof(ready){
 if(trip?.kind!=='terrace')return
 trip={kind:'downstairs',age:0,spa:trip.spa,ready}
}
export function journey(kind,ready,resume=false){
 if(kind==='terrace'){
   endEscort(game.guard)
   walkTo(...foot)
   trip={kind,age:resume?climbTime:0,settled:resume,ready,spa:game.life.activity?.seat==='spa'?1:0}
   if(resume){route=[];[hero.x,hero.z]=foot;ready()}
   return
 }
 throughDoor=!!(eyes&&wanted&&(kind==='inside'||kind==='outside'))
 if(kind==='summit'&&resume){
   route=[];activity=''
   Object.assign(hero,{x:ladder[0],z:ladder[1]})
   trip={kind,ready,age:ascent,settled:true}
   ready()
   return
 }
 const dest={salon:[-1.47,-1.78],summit:ladder,lodge:[lodge.x,lodge.step],cookhouse:[cookhouse.x,cookhouse.step],warehouse:[storeX,storeZ+2.32],barn:[-.31,-3.52],inside:[-4.941+home,-1.491],outside:[.051,3.45],fish:[6.75+east,3.75],guard:[-.25,6],drop:[operator.x,operator.z]}[kind]
 walkTo(...dest)
 // A stopped walk can already round to the operator's grid cell. Finish
 // the last few centimetres too so the arm always reaches the handle.
 if(kind==='drop'&&!route.length)route.push(dest)
 if(kind==='fish')route.unshift([6.905+east,1.23],[6.894+east,2.778])

 trip={kind,ready,age:0,settled:false}
 if(kind==='summit')focus(-1,-1.7,1.54,.19,.695)
 else if(kind==='lodge')focus(lodge.x-.807,-1.994,1.865,.132,.586)
 else if(kind==='cookhouse')focus(cookhouse.x+.3,-1.994,1.865,.132,.586)
 else if(kind==='warehouse')focus(storeX-.42,storeZ+1.406,2.174,-.18,.596)
 else if(kind==='barn')focus(-.31,-3.82,1.84,.13,.633)
 else if(kind==='inside')focus(-3.289+home,-2.087,1.423,.167,.543)
 else if(kind==='outside')focus(-.11,.669,1.157,.158,.646)
 else go(kind==='fish'?3:0,3.478,1.315)
}
export function arrival(inside,ready){
 const cook=leftRoom===2
 Object.assign(hero,inside?{x:.1,z:3.72,a:PI}:cook?{x:cookhouse.x,z:cookhouse.door+.098,a:0}:{x:-4.945+home,z:-2.49,a:.115})
 route=inside?[[.1,.65]]:cook?[[cookhouse.x,-1.62]]:[[-4.86+home,-1.275]]
 trip={kind:inside?'entered':'exited',age:0,settled:false,ready}
}
export function fishingPhase(phase,id=9){
 if(trip?.kind==='fish'){trip.fish=phase;trip.fishAge=0;trip.catchId=id}
}
function direct(dt){
 if(watchingSteward)followChores()
 if(view==='visitor')valleyFocus(...pickup,sea)
 if(view==='raider'&&game.guard.raid){
   const raid=game.guard.raid,now=Date.now(),state=raidStatus(raid,now)
   const {x,z,a}=lanes[raid.sector][1]
   if(onRiver(state))riverCamera(raid,now)
   else if(state!=='landed'&&state!=='clear'){
     const top=max(...raid.raiders.map(r=>climber(raid,r,now)?.y??floor))
     const k=state==='ledge'?1:smooth((top+2.87)/2.71)
     const shift=((3.41+(H<540?1:0))*(1-k)-.754*k)/Math.tan(.527+.32*k)
     focus(x+sin(a)*shift,z+cos(a)*shift,W<600?2.54:2.22,a,.527+.32*k)
   }
 }
 if(view==='drop'){
   const d=game.drop
   if(d?.phase==='lowering'){
     followCrate(d.age/loweringSeconds)
   }else if(d?.phase==='raising'){
     const k=smooth(d.age/loweringSeconds)
     focus(1.183,18.442-k*11.92,1.53+k*1.1,.124-.591*k,.739-.234*k)
   }else if(d?.phase==='approach'){
     if(descentView<1)followCrate(1)
     // Keep the first group in view as they approach, then track the carrier.
     const p=runnerPosition(d,leading(d)),k=smooth(d.age/1.321)
     valleyFocus(pickup[0]+k*(p.x-pickup[0]),pickup[1]+k*(p.z-pickup[1]),sea+k*(p.y-sea))
   }else if(d?.phase==='return'||!d){
     if(d?.reward&&d.age<.4)focus(1,10,1.53,.124,.739)
     const c=d?runnerPosition(d,d.winner):camps[game.life.lastCamp]
     if(c)valleyFocus(c.x,c.z,c.y)
   }else valleyFocus(...pickup,sea)
 }
 if(!trip)return
 const m=trip,k=m.kind
 if(m.fish)m.fishAge+=dt
 if((k==='terrace'||k==='downstairs')&&m.spa!=null){
   const goal=k==='terrace'&&game.life.activity?.seat==='spa'?1:0
   m.spa=clamp(m.spa+(goal?1:-1)*dt*.77,0,1)
   if(k==='downstairs'&&m.spa>0)return
 }
 if(m.settled)return
 if(route.length){
   if(k==='fish'&&hero.x>3&&!m.close){
     m.close=true
     focus(6.16+east,2.434,1.763,.292,.849)
   }
   return
 }
 if(!m.age){
   m.x=hero.x;m.z=hero.z
   if(k==='summit')summitView(false)
   if(k==='fish')focus(6.79+east,.03,3.325,2.081,.582)

   if(k==='lodge')focus(lodge.x,lodge.z+.778,2.55,.172,.518)
   if(k==='cookhouse')focus(cookhouse.x,cookhouse.z+.778,2.55,.172,.518)
   if(k==='inside')focus(-4.99+home,-2.624,2.368,.178,.473)
   if(k==='drop')focusHoist()
   if(k==='guard')focus(0,5.44,3.57,-.64,.52)
 }
 m.age+=dt
 const aim={lodge:PI,cookhouse:PI,warehouse:PI,inside:PI+.115,guard:.1,fish:fishingYaw,drop:operator.a,outside:0}[k]
 if(aim!==undefined)hero.a+=atan(sin(aim-hero.a),cos(aim-hero.a))*(1-Math.exp(-dt*6.6))
 const wait={salon:.38,terrace:climbTime,downstairs:climbTime,lodge:1.113,cookhouse:1.113,summit:ascent,descend:ascent,warehouse:.88,barn:.32,inside:1.447,outside:.53,entered:.01,exited:.53,fish:.819,guard:1.25,drop:.957}[k]
 if(k==='lodge'||k==='cookhouse'){
   const p=smooth((m.age-.357)/.756),to=k==='lodge'?lodge:cookhouse
   hero.x=m.x+(to.x-m.x)*p;hero.z=m.z+(to.door+.098-m.z)*p
   walkPhase+=dt*7.2
 }
 if(k==='warehouse'){
   const p=smooth((m.age-.21)/.67)
   hero.x=m.x+(storeX-m.x)*p;hero.z=m.z+(storeZ+1.29-m.z)*p
   walkPhase+=dt*7.2
 }
 if(k==='inside'){
   const p=smooth((m.age-.457)/.928)
   hero.x=m.x+(-4.96+home-m.x)*p;hero.z=m.z+(-2.497-m.z)*p
   walkPhase+=dt*7.2
 }
 if(m.age>=wait){
   m.settled=true
   queueMicrotask(()=>{
     if(trip!==m)return
     if(k!=='fish'&&k!=='summit'&&k!=='terrace')trip=null
     m.ready()
   })
 }
}
const reducedMotion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
const swimming=[]
function waterfowl(t,pose){
 const f=game.flocks[pondId],adults=min(6,f.adults),n=adults+min(5,f.young.length)
 swimming.length=0
 const feeding=animalState(game,pondId).status==='eating'
 for(let i=0;i<n;i++){
   const baby=i>=adults,s=baby?.278:.49
   const phase=t*.318+i*PI*2/n,r=baby?.466:.978
   const x=6.915+east+r*cos(phase),z=-.044+.654*r*sin(phase)
   const a=atan(-.654*cos(phase),-sin(phase))
   const y=-.331+.012*sin(t*4+i)+(baby?.092:0)
   pose('duck',x,z,a,s,y)
   const [turn,dip]=duckNeck(t,i,baby,feeding,reducedMotion?.matches)
   pose('duckHead',x+.178*s*cos(a),z-.178*s*sin(a),a+turn,s,y+.456*s,dip)
   if(i%2===0)pose('ripple',x-.187*cos(a),z+.187*sin(a),a,.212+.075*sin(t*2+i),-.132)
   swimming.push([x,z])
 }
 if(game.animals[pondId]&&game.animals[pondId]<=Date.now())pose('produce154',6.08+east,2.681,.31,1.13,.461)
 if(feeding)for(let j=0;j<6;j++)pose('offd939',lake.x+.43*cos(j),.33+.183*sin(t+j),0,.041,-.119)
}
function fishing(t,pose){
 // A fish breaks the surface at irregular intervals. The tangent of
 // the parabola rotates its nose from take-off through the splash.
 for(let i=0;i<3;i++){
   const clock=t+[8.6,3.7,.9][i],interval=[11.2,17.9,14.3][i],phase=clock%interval
   const model='fish'+fishIds[3*(Math.floor(clock/interval)%4)+i]
   const p=clamp(phase/1.064,0,1),dir=i===1?-1:1
   const a=i===0?-.581:i===1?.764:-.19,z=[-.105,.398,-.534][i]
   const u=(p-.5)*1.769*dir
   const x=6.817+east+u*cos(a),w=z-u*sin(a)
   if(phase<1.064&&!swimming.some(([a,b])=>hypot(x-a,w-b)<.49)){
     const y=-.342+4.62*p*(1-p)
     pose(model,x,w,a+(dir<0?PI:0),.782,y,atan(4.62-9.24*p,1.769))
   }else{
     const s=t*.814+2.347*i
     pose(model,lake.x+1.061*cos(s),z+.552*sin(s),atan(-cos(s),-2*sin(s)),.698,-.226+.016*sin(2*s),0,.574)
   }
   for(const start of [.048,1.015]){
     const f=(phase-start)/.671
     if(f<0||f>1)continue
     const d=(start<.5?-.81:.81)*dir,px=6.817+east+d*cos(a),pz=z-d*sin(a)
     pose('ripple',px,pz,t,.092+f*.557,-.118,0,1)
     for(let j=0;j<6;j++)pose('oeffae0',px+.48*f*cos(j*5),pz+.43*f*sin(j*5),0,.043,-.17+1.576*f*(1-f),0,.073)
   }
 }
 if(trip?.kind!=='fish'||!trip.fish)return
 const {fish,fishAge}=trip
 const start=liveActors.length
 const [bx,by,bz]=angler(liveActors,hero,.005+.011*cos(t*3),fish,fishAge,t)
 minhParts(liveActors,start,!!eyes&&!piloting())
 if(fish==='catch')pose('fish'+trip.catchId,bx,bz,hero.a,.833,by-.308,1.286+.28*sin(t*17))
 if(by<.014)pose('ripple',bx,bz,t,.125+.277*((t*(fish==='bite'?3:1))%1),-.119,0,1)
}
function valley(t,pose,person,hoistState,now){
 marks=[]
 drawOutposts(game,frustum,now,pose)
 drawFrontier(game,frustum,now,pose)
 drawConflict(game,frustum,now,pose,person)
 const envoy=game.frontier?.envoy
 if(envoy){
   const p=envoyPoint(envoy,now),calling=now>=envoy.arrive&&now<envoy.until
   const y=sea+.019*sin(now*.003)
   const a=calling?PI:p.yaw
   if(frustum.sees(p.x,y,p.z,2.7)){
     for(const hull of ['tender','campHull'])pose(hull,p.x,p.z,a,1,y)
     rowBoat(liveActors,p,{a,y},now,envoy.lane,!calling,calling)
     if(calling)pose('offd939',p.x,p.z,0,.158,y+2.36+.12*sin(t*4))
   }
 }
 if(game.guard.raid)riverDrone(pose,game.guard.raid,game.outposts?.[game.guard.raid.sector],now,climber)
 cliff(game.guard.raid,pose,person,now)
 if(film)stage(game,film,pose,person,now)
 const outside=visibleOutside,d=game.drop||outside?.visit,dim=patrolLight(now),event=incident(game,now)
 if(frustum.sees(winch[0],-2,9.3,5.85))cargoLift(liveActors,hoistState,d?.phase==='raising')
 if(!gpu)for(let i=0;i<54;i++){
   const x=((i*2.443+t*.536)%38)-19,z=riverZ(x)+.646*sin(3*i+.633*t)
   if(x> -18)continue
   pose('oeffae0',x,z,-.24*cos(x*.47),.073+.018*sin(i+t*4),floor-.304,0,.012)
 }
 for(const [id,o] of horde.entries()){
   if(game.guard.down[id]>now||game.outside?.down[id]>now)continue
   // These shots replay earlier events. Leave the live horde and aim IDs
   // unchanged, but keep foreground walkers out of the recorded action.
   const hunt=d?.pursuit?.actors[id]?d:outside
   const current=hunt?.pursuit?.actors[id]||o
   if(film&&hypot(current.x-film.site.x,current.z-film.site.z)<4.92)continue
   if(eyes&&!eyes.sees(current.x,current.y+.843,current.z,1.5))continue
   if(!eyes){
     const [u,v]=project(current.x,current.y+.843,current.z)
     if(u< -scale||u>W+scale||v< -1.6*scale||v>H+1.6*scale)continue
   }
   const [px,pz,a,step]=walkerPose(hunt,id,t)
   const floor=groundY(px,pz)
   pose('o4c5367',px,pz,0,.369*o.s,floor+.014,0,.012)
   const own=liveActors.length
   person(px,pz,floor,a,o.s,step,'walker'+o.style,'shoe')
   Object.assign(liveActors[own]??{},{who:id,mode:hunt?.pursuit?.actors[id]?.walking?'sprint':'idle'})
   if(view==='zombie'||cover&&escortTarget(d,id))mark(id,px,floor+.85*o.s,pz)
 }
 for(const [i,c] of camps.entries()){
   const {x,z}=c,floor=groundY(x,z),home=frustum.sees(x,floor+1,z,c.plot.radius)
   const follow=(view==='member'||view==='patrol')&&patrolCamp===i
   const r=d?.runners[i]
   const heist=i===gang&&outside?.raid
   if(!heist&&!home&&!follow&&!r?.d&&!outside?.runners[i]?.d&&!game.guard.errand&&!frustum.sees(docks[i].x,sea,docks[i].z,2.55))continue
   const group=game.frontier?.groups[i]
   if(group&&!group.people)continue
   const actors=follow?trackedScout.actors:cast(game,i,now,outside,event)
   const [tour,p,w]=actors
   if(home){
     drawLocal(i,c,floor,t,pose)
     for(let k=3;k<(group?group.people:actors.length);k++){
       const actor=actors[k]
       if(actor.absent||actor.helper||actor.raiding)continue
       if(frustum.hw<12&&!frustum.sees(actor.x,actor.y+.74,actor.z,2.18))continue
       drawScout(actor,pose)
     }
   }
   if(heist){
     const pair=raidingPair.map(k=>actors[k])
     gangBoat(liveActors,heist,pair,now,pose)
     drawScout(pair[0],pose)
     if(!pair[1].boat)drawScout(pair[1],pose)
   }
   const clue=answers(game)[i]
   if(clue!=null)pose(clue===1?'lantern':'page',x-1.425,z+1.872,.44,.661,floor+.048)
   if(film?.i===i&&film.cut!==3)pose('lantern',x+.586,z+.723,.173,.718,floor)
   if(w.away)drawScout(w,pose)
   else if(!w.absent&&home&&(film?.i!==i||film.cut===3))drawResident(c,floor,w,pose)
   if(game.life.rescued?.[i])pose('supply',x+1.471,z-.322,0,.697,floor)
   const opening=d&&(!d.order||d.order.i===i)&&r.d<2.434&&(['approach','pickup','return'].includes(d.phase))&&(r.d>0||d.phase==='approach'&&d.age>=r.wait-.45)
   const passing=tour.d>0&&tour.d<2.49
   const gangGate=heist?smooth((heist.d-1.21)/1.39)*smooth((5.92-heist.d)/1.3):0
   const gate=alarm(outside?.raid,i)?(gateScene(outside.raid,now)?.gate||0):max(gangGate,opening?smooth((2.434-r.d)/.74):0,passing?smooth(tour.d/.48)*smooth((2.49-tour.d)/.88):0)
   pose('entry_'+i,x-1,z+gateZ,1.54*max(gate,raidGate(game.rescue?.job,i,now),receivingGate(game.rescue?.job,i,now)),1,floor)
   const [tx,ty]=project(tour.x,tour.y+.8,tour.z)
   const inFrame=eyes?eyes.sees(tour.x,tour.y+.8,tour.z,2.5):tx> -scale*2&&tx<W+scale*2&&ty> -scale*2&&ty<H+scale*2
   if(inFrame&&(!film||hypot(tour.x-film.site.x,tour.z-film.site.z)>4.92))drawExpedition(tour,pose,person,dim)
   const lifting=d?.phase==='pickup'&&d.winner===i
   const lift=lifting?.145*sin(PI*d.age/.86):0
   const step=r&&r.d>0&&!['pickup','raising'].includes(d.phase)?.849*sin(r.step):0
   const trailY=p.y??floor
   const boat=(p.boat||frustum.sees(docks[i].x,sea,docks[i].z,2.55))&&campBoat(liveActors,i,d,now)
   if(p.boat){
     const calling=d.guest&&d.phase==='pickup'
     rowBoat(liveActors,p,boat,now,i,['approach','return'].includes(d.phase),calling)
     if(calling){
       const y=boat.y+2.43+.088*sin(t*4)
       pose('offd939',p.x,p.z,0,.068,y,0,.259)
       pose('offd939',p.x,p.z,0,.072,y-.371)
     }
   }
   else{
     pose('o4c5367',p.x,p.z,0,.326,trailY+.012,0,.014)
     if(home||r?.d)drawScout({...p,y:trailY-lift,step,ready:p.duty==null?!r?.d:p.ready},pose)
   }
   const angle=p.boat?boat.a:p.yaw,space=p.boat?.726:.473
   const cargo=(name,size)=>pose(name,p.x+space*sin(angle),p.z+space*cos(angle),angle,size,trailY+.312)
   if(d?.reward&&d.winner<0&&r.d>0)cargo('armoryBox',.638)
   if(['raising','return'].includes(d?.phase)&&d.winner===i)cargo('supply',.727)
 }
}

let ambience
export function hear(field){ambience=field}
function nearestWalker(cam){
 let nearest,dist=Infinity
 const now=Date.now()
 for(const [id,p] of horde.entries()){
   if(game.guard.down[id]>now||game.outside?.down[id]>now)continue
   const o=game.drop?.pursuit?.actors[id]??game.outside?.pursuit?.actors[id]??p
   const d=hypot(cam.x-o.x,cam.z-o.z)
   if(d<dist){dist=d;nearest=o}
 }
 return nearest
}

function playTime(now){return max(0,now-(game.life.activity?.workingAt??now))/1000}
function animate(t){
 liveActors=[]
 const dt=clamp(t-lastFrame,0,gpu?.234:.479);lastFrame=t
 if(view==='salon'){
   playSalon(liveActors,game,game.life.activity,t,Date.now())
   return drawLive(t)
 }
 if(view==='armory')return drawLive(t)
 let pose=(name,x,z,a,s,y=0,roll=0,h=s,w=s)=>{
  if(eyes){
    if(!eyes.sees(x,y,z,meshRadius(name)*max(abs(w),abs(h),abs(s))))return
  }else{
    const [u,v]=project(x,y,z),pad=scale*max(2.47*s,h)
    if(u< -pad||u>W+pad||v< -pad||v>H+pad)return
  }
  const part=[name,x,y,z,a,w,h,s,roll]
  liveActors.push(part)
  return part
 }
 const lift=indoor?null:hoistPose(game.drop)
 if(cover&&game.drop){
   const d=game.drop,p=runnerPosition(d,d.winner<0?leading(d):d.winner)
   if(!flash||Date.now()-flash.time>360)watchYaw=atan(p.x-hero.x,p.z-hero.z)
 }
 let stride=0
 if(route.length){
   let remaining=dt*(game.life.activity?.tour?4.05:2.973)
   while(route.length&&remaining>0){
     const [x,z]=route.at(-1),dx=x-hero.x,dz=z-hero.z,d=hypot(dx,dz)
     if(d>.001){
       const turn=atan(dx,dz)-hero.a
       hero.a+=atan(sin(turn),cos(turn))*min(1,dt*14)
       hero.x+=dx*min(1,remaining/d);hero.z+=dz*min(1,remaining/d)
       walkPhase+=min(d,remaining)*6.752
     }
     if(d<=remaining)route.pop()
     remaining-=d
   }
   stride=sin(walkPhase)
 }
 direct(dt)
 let grip=0
 if(lift&&!route.length&&hypot(hero.x-operator.x,hero.z-operator.z)<.02){
   if(trip?.kind==='drop')grip=smooth((trip.age-.31)/.55)
   else if(['lowering','raising'].includes(game.drop?.phase))grip=1
   else if(game.drop?.phase==='approach')grip=1-smooth(game.drop.age/.395)
 }
 if(!eyes&&!trip&&!route.length){
   const aim=grip?operator.a:cover||['zombie','raider'].includes(view)?watchYaw:cam.yaw
   hero.a+=atan(sin(aim-hero.a),cos(aim-hero.a))*min(1,dt*2.08)
 }
 function person(x,z,y,a,s,step,name,boot){
   if(name==='torso')return minhWalk(liveActors,hero,y,s,step,t,grip,lift?.handle,piloting())
   const w=boot==='boot'?.161:.136,up=(boot==='boot'?.464:.396)*s
   pose(name,x,z,a,s,y,-.037*step,s*(1+.006*sin(t*3.914+x)))
   for(let k of [-1,1])pose(boot,x+w*k*cos(a)*s,z-w*k*sin(a)*s,a-PI/2,s,y+up,k*step*.57)
 }
 if(view==='lodge'||view==='suite'){
   roomSeats=roomActors(liveActors,game,t,Date.now(),!watchingSteward&&(view==='lodge'||suiteOrigin.lodge),!!eyes)
   return drawLive(t)
 }
 if(view==='warehouse'){
   if(!eyes){
     const start=liveActors.length
     person(hero.x,hero.z,.072,hero.a,.87,stride,'torso','boot')
     minhParts(liveActors,start,false)
   }
   return drawLive(t)
 }
 if(barn){
   const now=Date.now(),action=game.life.activity,worker=stewardPose(game,now)
   if(worker.barn)stewardActor(liveActors,worker,t)
   for(const i of barnIds){
     const {side,z}=stall(i),state=animalState(game,i,now)
     livestock(liveActors,herds[i],side,z,t,state.status==='eating',state.status==='ready',atWork()&&action?.id===i||worker.barn&&worker.id===i,game.flocks[i].adults)
     const young=game.flocks[i].young
     for(let j=0;j<min(young.length,4);j++){
       const h=herds[i],s=h.size*.489,x=side*(2.113+(j%2)*1.113),pz=2.316+Math.floor(j/2)*.82+(i===3||i===6?.319:0)
       const a=side>0?PI:0
       pose(h.model,x,pz,a,s,.14)
       pose(h.model+'Head',x-side*(side>0?.178:.409)*s,pz,a,s,.14+(side>0?.456:.803)*s,-.31+.25*sin(t*4+j))
     }
   }
   const start=liveActors.length
   if(atWork()){
     const {side,z}=stall(action.id)
     barnWork(liveActors,herds[action.id],side,z,t,action.key,undefined,action.food)
   }else if(activity)person(hero.x,hero.z,.013,hero.a,.952,stride,'torso','boot')
   minhParts(liveActors,start,!!eyes)
   return drawLive(t)
 }
 const door=trip?.kind==='inside'?smooth((trip.age-.194)/.422):trip?.kind==='exited'?1-smooth(trip.age/.475):0
 const staff=!indoor&&game.steward&&stewardPose(game,Date.now())
 const approach=staff&&!staff.room&&!staff.barn?smooth((.84-hypot(staff.x-lodge.x,staff.z-lodge.door))/.62):0
 const entry=trip?.kind==='lodge'?smooth(trip.age/.461):smooth((.797-hypot(hero.x-lodge.x,hero.z-lodge.door))/.592)
 const hs=indoor?.94:1.073-.289*door-.269*entry
 if(!indoor)pose('frontDoor',-5.554+home,-2.39,slant.house+1.42*door,1.096)
 const dock=!indoor&&abs(hero.x-lake.x)<.824&&hero.z<3&&hero.z>1?.186:0
 const steps=indoor?0:abs(hero.x-home+4.98)<.736?.204*smooth((-hero.z-1.56)/.812):abs(hero.x-lodge.x)<.588||abs(hero.x-cookhouse.x)<.588?.198*smooth((-hero.z-2.383)/.363):0
 const playerStart=liveActors.length
 const ritual=atWork()?activity:'',now=Date.now(),meal=game.life.activity
 if(held&&(trip||view||route.length||activity||performance.now()-held.since>(held.kind==='radio'?4700:3500)))held=null
 if(!route.length&&['terrace','downstairs'].includes(trip?.kind)){
   rooftop(liveActors,trip.kind==='terrace'?trip.age:climbTime-trip.age,smooth(trip.spa),game.life.activity,Date.now(),t)
 }else if(!route.length&&(trip?.kind==='summit'||trip?.kind==='descend')){
   if(!onDeck())onLadder(liveActors,trip.kind==='summit'?trip.age:ascent-trip.age,t,trip.yaw??.16)
 }else if(cover&&!grip||!observing&&['zombie','raider'].includes(view)||trip?.kind==='guard'&&!route.length){
   marksman(liveActors,hero,t,flash?1-smooth((Date.now()-flash.time)/240):0)
 }else if(ritual&&workTarget){
   fieldWork(liveActors,game.life.activity??{key:ritual},...workTarget,t)
 }else if(herdJob(ritual)){
   const id=game.life.activity.id
   barnWork(liveActors,herds[id],1,hero.z,t,ritual,[hero.x,hero.z,herdFacing(id)],game.life.activity.food)
 }else if(['milk','eggs','feedCow','feedHen'].includes(ritual)){
   stableWork(liveActors,ritual,t,game.life.activity?.food)
 }else if(ritual==='sleep'){
   pose('sleepy',-4.121,-3.109,0,.872,1.302+.018*sin(t*1.56))
   pose('duvet',-4.121,-1.973,0,1.082,1.081+.032*sin(t*1.56))
 }else if(ritual==='nap'){
   pose('sleepy',-3.446,2.832,1.51,.776,1.192+.019*sin(t*1.56))
   pose('duvet',-2.422,2.871,-1.571,.827,.902+.029*sin(t*1.56))
 }else if(['eat','coffee','novel','tidy','radio','flame'].includes(ritual)){
   const age=ritual==='coffee'&&meal?.poured?(now-meal.poured)/1000:playTime(now)
   houseWork(liveActors,meal??{key:ritual,id:10},t,null,age)
 }else if(withPet(ritual)){
   // Both characters and the hand target share the companion transform below.
 }else if(trip?.kind==='fish'&&!route.length&&trip.age>.349){
   if(!trip.fish){
     const y=.005+.118*(1-smooth((trip.age-.349)/.4))+.015*cos(t*3)
     pose('seated',hero.x,hero.z,hero.a,.928,y,.016*sin(t*1.8))
     for(const side of [-1,1]){
       const u=side*.219,a=hero.a
       reach(liveActors,hero,y,.928,side,[hero.x+u*cos(a)+.34*sin(a),y+.463,hero.z-u*sin(a)+.34*cos(a)],a,0,.324)
     }
   }
 }else if(wanted&&!eyes){
   // Remote observations are never an external camera on Minh.
 }else if(eyes&&!piloting()){
   // The crank trip stays active while Minh holds the handle. An automatic
   // delivery or a remote observer must never move him there.
   if(!trip&&!route.length)serveActor(liveActors,game,t,Date.now(),['yard','house','kitchen'][indoor],hero)
   if(grip&&(!trip||trip.kind==='drop')&&!serving(game,Date.now()))
     crankArm(liveActors,hero,0,hs,lift.handle,grip)
   if(!route.length&&['inside','outside'].includes(trip?.kind)&&trip.age<.538)
     doorGrip(liveActors,hero,door,trip.age,indoor)
   if(visit&&!route.length)visitHands(liveActors,visitFrame)
   else if(!grip&&!view&&(!trip||route.length)&&!serving(game,Date.now())){
     const kind=held?.kind||(!indoor&&!route.length&&isRain(sky)?'rain':null)
     firstBody(liveActors,hero,hs,.014+dock+steps,route.length?sin(walkPhase):gait.swing,eyes.pitch,kind)
     if(kind)carryGesture(liveActors,hero,eyes.eye,kind,held?(performance.now()-held.since)/1000:0)
   }
 }else{
   const onRug=indoor&&((abs(hero.x+2.618)<2.326&&abs(hero.z-1.667)<1.98)||(abs(hero.x-3.367)<1.879&&abs(hero.z-.73)<2.02))
   const y=onRug?.086:.013+dock+steps
   pose('o7f5c42',hero.x,hero.z,0,.389,y+.009,0,.012)
   if(trip||route.length||!serveActor(liveActors,game,t,Date.now(),['yard','house','kitchen'][indoor],hero))
     person(hero.x,hero.z,y,hero.a,hs,door>.1?sin(walkPhase)*.517:stride,'torso','boot')
 }
 const petTime=withPet(ritual)?playTime(now):t
 // Bắp and Miso stay out of the kitchen.
 if(!visit&&indoor!==2)companions(liveActors,indoor,ritual,t,petTime,game.life.activity?.treatId,!view&&!trip&&!activity?hero:null)
 minhParts(liveActors,playerStart,!!eyes&&!piloting())
 if(visit)visitMai(liveActors,route.length?visitPose(visit,now):visitFrame,t,geo)
 const guests=visit?[]:visitors(game.guard,now,hero)
 for(const p of guests){
   if(+p.indoor!==indoor)continue
   if(p.id===6||p.id===7||p.id===chefId)walkingStaff(liveActors,p,p.id===6,t,p.id===chefId)
   else teamMember(liveActors,p.id,p,p.y+.035,p.step,t,true)
 }
 const hens=animalState(game,0,now),cows=animalState(game,1,now)
 if(!indoor){
  const worker=giveWay(stewardPose(game,now),piloting()?null:eyes)
  if(!worker.barn&&!worker.room&&!offDuty(game,7,now)){
    if(approach>0)worker.y=.198*smooth((-worker.z-2.383)/.363)
    stewardActor(liveActors,greet(7,worker,hero,now,game.guard.raid),t)
  }
  const job=game.guard.errand
  if(job||offDuty(game,6,now))endEscort(game.guard)
  const escort=job?kienPosition(now):escortStep(game.guard,hero,now,dt,(p,q)=>pathAcross(p.x,p.z,q.x,q.z))
  const kien=greet(6,giveWay(escort,piloting()?null:eyes),hero,now,game.guard.raid||job)
  const boat=(job||frustum.sees(davit.x,1,8,3.24))&&privateBoat(liveActors,job,kien,now)
  if(kien.stage==='boat')rowBoat(liveActors,kien,boat,now)
  else if(!offDuty(game,6,now))walkingStaff(liveActors,kien,true,t)
  if(job){
    const {x,y,z,a,stage,returning}=kien
    if(job.cargo||returning){
      if(kien.boat)pose('supply',x-.68*sin(boat.a),z-.68*cos(boat.a),boat.a,.55,y+.26)
      else pose('supply',x-.34*sin(a),z-.34*cos(a),a,.53,y+.62)
    }
    if(stage==='work'){
      const u=x+.78*sin(a),v=z+.78*cos(a)
      pose(job.key==='salvage'?'crate':'supply',u,v,a,.73,groundY(u,v))
    }
  }
  drawDrones(game,now,pose,piloting())
  lowerWatch(liveActors,game,t,now)
  watchParty(liveActors,game,t,now,cutaway,(id,p)=>greet('post'+id,p,hero,now,game.guard.raid,3.75),guests,sculptedFort(),kien)
  gardenLife(pose,now,t,sky,lightLevel,reducedMotion?.matches)
  runHydro(pose,now)
  valley(t,pose,person,lift,now)
  waterfowl(t,pose)
  fishing(t,pose)
  const slide=trip?.kind==='warehouse'?smooth(trip.age/.4):smooth((2.56-hypot(hero.x-storeX,hero.z-storeZ))/.89)
  pose('storeLeft',storeX-.609*slide,storeZ+1.255,0,1)
  pose('storeRight',storeX+.609*slide,storeZ+1.255,0,1)
  if(machineRunning(game,0,Date.now()))millAngle-=dt*.65
  const visitorDoor=guests.some(p=>!p.indoor&&hypot(p.x-lodge.x,p.z-lodge.door)<.92)?1:0
  pose('crewDoor',lodge.x-.456*lodge.scale,lodge.door,-max(entry,approach,visitorDoor)*1.427,lodge.scale,.197)
  const cook=max(smooth((.84-hypot(hero.x-cookhouse.x,hero.z-cookhouse.door))/.62),
    guests.some(p=>!p.indoor&&hypot(p.x-cookhouse.x,p.z-cookhouse.door)<.92)?1:0)
  pose('crewDoor',cookhouse.x-.456*cookhouse.scale,cookhouse.door,-cook*1.427,cookhouse.scale,.197)
  pose(sculptedFort()?'fortBlades':'blades',mill.x-.066,mill.z+1.421,slant.mill,1.045,3.254,millAngle)
  yard(pose,t,game.flocks,hens,cows,ritual==='milk',reducedMotion?.matches)
  if(sculptedFort()){
    // The pen gate slides along its fence for whoever walks up to it.
    const near=min(...[hero,worker].map(p=>hypot(p.x+4.35-west,p.z-penGate[1])))
    pose('fortGate',-4.47+west,penGate[1]-1.72*smooth((1.9-near)/.8),0,1,0)
  }

 }else if(indoor===1){
   if(warm(game.life))pose('fire',-4.742,.02,PI/2,1.46,.472,.067*sin(6*t),1.239+.248*sin(t*12))
 }else{
   kitchenActor(liveActors,game,t,now)
   for(let i=1;i<4;i++){
     const [,,,x,z]=machines[i],q=game.queues[i]
     const running=machineRunning(game,i,now)
     if(i===2)pose('gear',x,z+.493,.0,.833,1.56,running?t*3.5:.35)
     if(i===1&&running)pose('fire',x,z+.627,0,.702,.662,.06*sin(t*7),.73+.126*sin(t*13))
     if(i===1&&q[0]?.end<=now&&q[0].id===10)pose('buns',x,z+.778,0,.638,.597)
   }
 }
 if(ritual==='coffee'||trip?.kind==='terrace'&&meal?.served===7)
   ceramic(liveActors,meal?.poured??meal?.since,now)
 if(eyes&&!piloting()&&(!view||onDeck()))ambience?.frame?.(eyes,liveActors,game,now,bases,
   walking||route.length?Math.floor(walkPhase/PI):-1,lightLevel,nearestWalker)
 if(!eyes)updatePins(now,hens,cows)
 else if(!onDeck()&&!piloting()){
   const label=nearby(eyes,game,trees,0,0,liveActors)?.label||''
   const hideDot=!label&&!indoor&&eyes.pitch<-.28&&starlight(lightLevel,sky)>0
   if(aimDot.hidden!==hideDot)aimDot.hidden=hideDot
   if(actionLabel!==label){
     actionLabel=label
     const el=document.getElementById('reach')
     el.hidden=!label;el.textContent=label
   }
 }
 drawLive(t)
}
function wildWalker(p){
 if(p.who==null)return []
 const [,x,,z,a,,,size]=p,s=.87*size,y=p.ground,who=p.who+200,going=p.mode==='idle'?0:.3*sin(x*7+z*9)
 const body=Object.assign(['walker'+who%3,x,y,z,a,s,s,s,0],{who,mode:p.mode})
 return [body,...(p.mode==='feed'?[]:[-1,1].map(k=>['shoe',x+.136*k*cos(a)*s,y+.396*s,z-.136*k*sin(a)*s,a-PI/2,s,s,s,k*going]))]
}
function drawLive(t){
 beams=towerBeams(liveActors,eyes??(indoor?null:highEye()))
 const field={now:Date.now(),rescue:game.rescue,outposts:game.outposts}
 // The dead beyond the valley wear the same clay as the ones at the river.
 const wilds=gpu&&!indoor&&outerWorld?wildWorld.sample(reducedMotion?.matches?0:t,frustum,field):null
 const clay=wilds&&geo.npcLiteCoatZ0,beasts=clay?wilds.filter(p=>p.who==null):wilds
 const crowd=clay?[...liveActors,...wilds.flatMap(wildWalker)]:liveActors
 let displayActors=dressCast(crowd,geo,eyes,reducedMotion?.matches?0:t,scale,!!gpu)
 touchActors=eyes&&!view?displayActors:[]
 // Clay first: most far walkers exist only as clay, and one unknown mesh stops the whole frame.
 if(gpu)displayActors=clayCast(sculptMinh(displayActors,geo))
 if(distant)for(const actor of displayActors){
   const name=reduced.get(actor[0])
   if(name)actor[0]=name
 }
 if(gpu){
  const outside=!indoor&&outerWorld
  const waterTime=reducedMotion?.matches?0:t
  gpu.render(displayActors,waterTime,beasts,outside?outerWorld.sampleClouds(waterTime):null,beams,visitFrame?.pair?.touch)
  return
 }
 if(crop.cache.pad&&(view==='patrol'||view==='member'||view==='traveler'))eng.liveCrop(crop.left,crop.top,canvas.width,canvas.height)
 else eng.begin(3)
 for(let o of displayActors)vector(o,3)
 if(!indoor)softwareValley.wildlife(frustum,t,field)
 ctx.putImageData(frame,-crop.left,-crop.top,crop.left,crop.top,canvas.width,canvas.height)
}
const mapPins=new Map()

function updatePins(t,hens,cows){
 const layer=document.querySelector('#pins')
 if(!layer||!layer.append)return
 const portrait=W<=630&&H>W,overview=(portrait&&scale<.084*W)||(H<=500&&scale<H/15)
 let taken=[]
 for(const [id,el] of mapPins)if(indoor!==(id==='armory'?1:2)*(typeof id==='string'&&id!=='m0'&&id!=='lift'&&id!=='warehouse'&&id!=='lodge'&&id!=='hydro'))el.hidden=true
 function pin(key,x,y,z,txt,action,title,kind,below=0){
  let el=mapPins.get(key)
  if(!el){
    el=document.createElement('button');el.className='pin';layer.append(el);mapPins.set(key,el)
  }
  const [u,v,d]=project(x,y,z),compact=W<=640
  // Measure only when a label changes. Layout reads in the camera loop cause stutter.
  if(el.pinText!==txt||el.compact!==compact){
    pen.save()
    pen.font='900 '+(compact?13:14)+'px Nun,system-ui'
    el.half=Math.ceil(pen.measureText(txt).width/2)+(compact?10:13)
    pen.restore()
    el.pinText=txt;el.compact=compact
  }
  // Place the cabinet label below the floor without obscuring its handle.
  const half=el.half,left=clamp(u+below*(half-16),half+6,W-half-6),radius=compact?23:28
  const bottom=below?(portrait?221:H<=550?124:150):portrait?194:95
  const blocked=u<radius+9||u>W-radius-9||(W>630&&u>W-109&&abs(v-H*.48)<122)||(!portrait&&u<102&&v<294)||v<(portrait?206:H<550?76:108)||v>H-bottom||(!gpu&&depthAt(u,v)>d+.48)||taken.some(([l,b,w])=>abs(l-left)<half+w+(below?16:10)&&abs(b-v)<46)
  if(el.hidden!==Boolean(blocked||!txt))el.hidden=blocked||!txt
  if(el.hidden)return
  taken.push([left,v,half]);el.style.transform='translate3d('+Math.round(left)+'px,'+Math.round(v)+'px,0) translate(-50%,'+(below?'7px':'-100%')+')'
  if(below)el.style.setProperty('--tip',Math.round(clamp(u-left,16-half,half-16))+'px')
  if(el.dataset.a!==action||el.dataset.label!==txt){
    el.dataset.a=action;el.dataset.label=txt;el.setAttribute('aria-label',title)
    el.textContent=txt;el.className='pin '+kind+(below?' below':'')
  }
 }
 if(indoor&&!barn&&view!=='warehouse'){
   if(indoor===1)pin('armory',cabinet.x,0,cabinet.z+.78,'Kho súng','armory','Kho súng và đạn','station',-1)
 }
 if(!indoor)[hens,cows].forEach((s,i)=>{
    let food=i?'🥕':'🌾',prod=i?'🥛':'🥚',busy=s.status==='eating'||s.status==='working'
    let label=busy?(s.status==='eating'?food:'⏱')+' '+remaining(s.end-t):s.status==='ready'?prod+' ×'+s.amount:food
    const a=i?[-6.18+west,1.808,1.553]:[-5.736+west,1.122,4.068]
    pin(i,...a,busy&&overview?'':label,'care-'+i,(i?'Bò Sữa':'Gà Mơ')+' · '+(s.status==='ready'?'Chờ Tâm nhận':s.status==='hungry'?'Đang đói':'Đang sản xuất'),busy?'progress':s.status)
 })
 if(!indoor){
    for(const [i,c] of camps.entries()){
     pin(i+10,c.x,floor+c.h+3.14,c.z,view==null?settlements[i].sign+' '+c.name:'','camp-'+i,'Xem trại '+c.name,'station')
    }
    pin('hydro',turbineX,1.768,turbineZ-.779,overview?'':'⚡ Thủy điện','hydro','Xem trạm thủy điện của Minh','station')
    pin('lodge',lodge.x,2.601,lodge.z+1.41,view==null?'Nhà chung':'','lodge','Vào nhà chung của đội gác','station')
    pin('warehouse',storeX,3.64,storeZ,overview?'':'Nhà kho','warehouse','Vào nhà kho','station')
    pin('lift',winch[0],1.563,winch[1],game.drop?'📦 Theo dõi':overview?'📦':'📦 Tiếp tế','drop',game.drop?'Theo dõi tiếp tế':'Duyệt tiếp tế','ready')
 }
 for(let i=0;i<4;i++){
   if(indoor!==(i?2:0))continue
   let q=game.queues[i],job=q[0],ready=job&&job.end<=t,[machine,,,x,z]=machines[i]
   let txt=job?(ready?items[job.id][1]+' ✓':game.power.cut?'⚡ Chờ điện':'⏱ '+remaining(job.end-t)):''
   pin('m'+i,x,i?1.82:5.473,z,txt,'station-'+i,machine+' · Xem tiến độ',ready?'ready':job?'progress':'station')
 }
}
let lightLevel=0,sky=0,sunset=0
export function weather(night,weatherId,dusk=0,time=Date.now()){
 lightLevel=night;sky=weatherId;sunset=dusk
 if(eyes)changed=true
 if(gpu){
  gpu.setAtmosphere(night,weatherId,dusk,sunlight(time,night,weatherId,dusk))
  changed=true
 }
 applyTint()
}
function applyTint(){
 const night=lightLevel,dusk=sunset
 const inside=indoor,on=lightOn(game,barn?2:view==='warehouse'?3:0)
 tint.style.transition=eyes?'none':''
 if(gpu&&!inside){
   // The shader already cools the light. A flat veil would bleach every pigment.
   tint.style.backgroundColor=night>.03?'transparent':sky===storm?'#19396838':sky===snow?'#b7d9f512':sky===frost?'#94c5eb16':sky===3?'#bedbea16':sky===2?'#375d8820':sky===1?'#507caa10':'transparent'
   return
 }
 tint.style.backgroundColor=inside?(on?'rgba(56,28,84,'+night*.21+')':'rgba(23,29,83,'+night*.559+')'):night>.03?'rgba(27,33,104,'+night*.468+')':sky===storm?'#19396864':sky===snow?'#b7d9f53d':sky===frost?'#94c5eb4c':dusk>.05?'rgba(255,117,31,'+dusk*.222+')':sky===3?'#bedbea55':sky===2?'#375d883b':sky===1?'#507caa21':'transparent'
}
const obscured=(u,v,d)=>!gpu&&depthAt(u,v)>d
const glow=()=>lightLevel
function visibleEmitter(x,y,d,margin=.4){
 if(x<0||x>=W||y<0||y>=H)return false
 // Perspective depth stores 1/d. The orthographic picker subtracts 50.
 const inv=eng.pick(round(x*D),round(y*D))+50
 return inv===0||inv>0&&1/inv>=d-margin
}
let eyeBadges=[]
function drawBadges(){
 eyeBadges=[]
 if(!indoor)return
 const items=[]
 if(view==='lodge'){
   for(const {x,y=1.88,z,i,key} of roomSeats){
     items.push({point:[x,y,z],i,action:'guest',crew:true,
       title:i===chefId?chefName:crewNames[i],
       detail:(i===chefId?'Đầu bếp':roleOf(i))+(key==='sleep'?' · Ngủ':'')})
   }
 }else if(view==='warehouse'){
   const stock=shelfCounts
   for(const [i,[name,x,z]] of shelves.entries()){
     items.push({point:[x,i<3?2.45:1.2,z],i,action:'shelf',title:name+' · '+stock[i].count})
   }
 }else if(barn&&!activity){
   const now=Date.now()
   for(const i of barnIds){
     const {side,z}=stall(i),state=animalState(game,i,now),flock=game.flocks[i]
     const ready=state.status==='ready',hungry=state.status==='hungry'
     const detail=[ready?'Có thể thu':hungry?'Đói':'',flock.young.length?flock.young.length+' con non':''].filter(Boolean).join(' · ')
     items.push({point:[side*2.12,1.26,z],i,action:'stall',ready,title:herds[i].name+' ×'+flock.adults,detail})
   }
 }else return
 const bar=document.getElementById('outing')
 const rect=bar&&!bar.hidden?bar.getBoundingClientRect?.():null
 eyeBadges=eyeLabels(pen,eyes,W,H,items,rect)
}
// Centre the spray in the impact basin, in front of the falling sheet.
const spray=waterfalls.map(({x,z,botY,yaw})=>({x:x+1.82*sin(yaw),z:z+1.82*cos(yaw),botY}))
const motes=particles()
function eyeEffects(t){
 const now=Date.now(),reduced=reducedMotion?.matches
 motes.reset(eyes,W,H)
 if(indoor){
   if(!view)cabinEffects(motes,eyes,game,t,sky,now,reduced)
 }else{
   outdoorEffects(motes,eyes,game,t,sky,lightLevel,reduced,{
     waves:gpu?null:waves,insects:wildWorld.pops.insects,waterfalls:spray,ground:outerHeight
   })
   guardEffects(motes,eyes,game,now,liveActors)
   if(!view){
     const a=game.life.activity
     gardenEffects(motes,eyes,game.plots,fields,plotScale,selectedBed,
       a?.tour&&a.pending?a.field:-1,!activity&&!trip,reduced?0:t)
   }
   const pulse=now%5400
   function beacon(x,y,z,r,color){
     motes.puff(haze,x,y,z,r,r,color,.76,36)
     motes.puff(dot,x,y,z,.11,.11,0xfffef2,1,6,1)
   }
   if(!reduced&&pulse<1400&&pulse%500<280)for(const side of [-1,1]){
     beacon(bus[0]-1.642+.165*side,groundY(...bus)+.597,bus[1]+.531+.484*side,.697,0xffeb82)
   }
   if(finale(game)){
     for(const c of camps)beacon(c.x-1.119,groundY(c.x,c.z)+1.282,c.z+2.69,.727,0x82ffea)
     const c=camps[4]
     beacon(c.x+1.982,groundY(c.x,c.z)+4.318,c.z+1.397,.64,0xffeb82)
   }
 }
 if(atWork()&&withPet(activity)){
   const dog=activity.startsWith('dog')
   const head=liveActors.find(([id])=>dog?id==='pupHead':id==='catHead'||id==='catNap')
   if(head){
     const [,x,y,z]=head
     motes.puff(heart,x,y+(dog?.43:.36)+(reduced?0:.048*sin(t*5)),z,.052,.052,0xff6380,1,13,7)
   }
 }
 if(gpu)gpu.effects(motes.data,W,H)
 else motes.paint(pen,visibleEmitter)
}
function effects(t){
 pen.clearRect(0,0,W,H)
 if(view==='armory')return
 if(!indoor)precipitation(pen,W,H,sky,t,Date.now(),reducedMotion?.matches)
 if(eyes){
   eyeEffects(t)
   if(!gpu){
     lampGlows(pen,eyes,litFixtures,lightLevel,visibleEmitter)
     beamGlows(pen,eyes,beams,visibleEmitter)
   }
   drawBadges()
   if(!observing&&(cover||view==='zombie'||view==='raider'))reticles()
   return
 }
 const oval=(x,y,w,h,c)=>{pen.fillStyle=c;pen.beginPath();pen.ellipse(x,y,w,h,0,0,PI*2);pen.fill()}
 if(!gpu)for(let [x,z,a] of waves){

  let [u,v,d]=project(x,-.124,z+.086*cos(a+t))
  if(u<0||v<0||u>W||v>H||depthAt(u,v)>d+.064)continue
  let w=scale*(.051+.065*(.99+sin(t*1.9+a)))
  oval(u,v,w,.012*scale,'#ecffff93')
 }
 if(view==='lodge'){
   roomBadges=roomLabels(pen,project,scale,roomSeats,lightOn(game,0),W,H,!watchingSteward)
   return
 }
 if(view==='warehouse'){
   pen.save();pen.textAlign='center';pen.font='900 '+(W<360?11:12)+'px Nun,system-ui'
   for(const [i,[title,x,z]] of shelves.entries()){
     const [u,v]=project(x,i<3?2.826:1.416,z)
     const label=title+' · '+shelfCounts[i].count,w=min(2.63*scale,pen.measureText(label).width+16)
     pen.fillStyle='#452416ef';pen.beginPath();pen.roundRect(u-w/2,v-12,w,23,10);pen.fill()
     pen.fillStyle=shelfCounts[i].count?'#fff0ad':'#fbead7';pen.fillText(label,u,v+4,w-8)
   }
   pen.restore()
   return
 }
 if(barn){
   if(!activity){
     pen.save();pen.textAlign='center';pen.font='900 13px Nun,system-ui'
     for(const i of barnIds){
       const {side,z}=stall(i),[u,v]=project(side*2.639,1.12,z-.906)
       const state=animalState(game,i),caption=herds[i].name+' ×'+game.flocks[i].adults+(state.status==='ready'?' ✓':state.status==='hungry'?' · Đói':'')
       const w=pen.measureText(caption).width+16
       pen.fillStyle='#40261fe8';pen.beginPath();pen.roundRect(u-w/2,v-14,w,24,11);pen.fill()
       pen.fillStyle=state.status==='ready'?'#c5ff95':'#fff4ce';pen.fillText(caption,u,v+3)
     }
     for(const side of [-1,1]){
       const n=barnIds.filter(i=>stall(i).side===side).reduce((sum,i)=>sum+game.flocks[i].young.length,0)
       const [x,y]=project(side*2.704,.321,2.86)
       pen.fillStyle='#422416db';pen.beginPath();pen.roundRect(x-47,y-18,94,26,12);pen.fill()
       pen.fillStyle='#fff2c3';pen.fillText((side<0?'Con non':'Chim non')+' · '+n,x,y)
     }
     pen.restore()
   }
   return
 }
 if(!indoor&&warm(game.life))for(let j=0;j<5;j++){
  let f=(t*.273+j*.2)%1
  let [x,y,d]=project(chimney[0]-.574*f*f,chimney[1]+1.812*f,chimney[2])
  if(!obscured(x,y,d+.259))oval(x,y,(.122+f*.22)*scale,(.126+f*.213)*scale,'rgba(255,255,246,'+(1-f)*.69+')')
 }
 if(indoor===2)for(let i=1;i<=3;i+=2){
  if(!machineRunning(game,i,Date.now()))continue
  const [,,,mx,mz]=machines[i]
  for(let j=0;j<5;j++){
    let a=(t*.745+j*.2)%1
    const [x,y]=project(mx+(i===1?.642:0)+.178*sin(j+t)*a,1.653+a*.89,mz-(i===1?.405:0))
    oval(x,y,(.094+a*.106)*scale,(.136+a*.096)*scale,'rgba(255,255,255,'+(1-a)*.73+')')
  }
 }
 if(indoor){
  const lights=lightSources()
  for(let l of lights){
    const [lx,ly,lz,zone=0]=l
    if(zone==='camp'?glow()<=.038:zone!=='fire'&&!lightOn(game,zone))continue
    const lightLevel=.41+.45*glow()
    let [x,y,d]=project(lx,ly,lz)
    if(x< -scale*1.13||x>W+scale*1.13||y< -scale*1.13||y>H+scale*1.13||obscured(x,y,d+.399))continue
    let g=pen.createRadialGradient(x,y,1,x,y,scale*1.123)
    g.addColorStop(0,'rgba(255,237,116,'+lightLevel+')');g.addColorStop(.263,'rgba(255,173,43,'+lightLevel*.533+')');g.addColorStop(1,'#ff802300')
    oval(x,y,scale*1.13,scale*1.13,g)
  }
 }
 if(atWork()&&withPet(activity)){
   const [px,pz]=petSpot(indoor,activity.startsWith('dog'))
   const [x,y]=project(px,1.746,pz-(activity==='dogBall'?1.12*smooth(playTime(Date.now())/.68):0))
   pen.fillStyle='#ff6380';pen.font='bold '+max(16,round(scale*.346))+'px system-ui'
   pen.fillText('♥',x,y+4*sin(t*5))
 }
 if(indoor){
   if((isRain(sky)||sky===snow)&&!reducedMotion?.matches){
     pen.strokeStyle='#dcfbffbb';pen.lineWidth=max(1,scale*.011);pen.beginPath()
     for(let i=0;i<(sky===storm?62:32);i++){
       const x=(i*.708%1-.5)*1.79,y=2.898-((i*.237+t*(sky===snow?.14:sky===storm?1.56:.6+i%3*.19))%1)*1.271
       const at=y=>i%2?project(-3.964+x,y,-3.994):project(-5.577,y,2.2+x)
       const [u,v,d]=at(y)
       if(!obscured(u,v,d+.027)){
         if(sky===snow)oval(u,v,1.56,1.56,'#f1faffed')
         else{pen.moveTo(u,v);pen.lineTo(...at(y-.157).slice(0,2))}
       }
     }
     pen.stroke()
   }
   return
 }
 if(selectedBed>=0&&fields[selectedBed]){
   const [x,z]=fields[selectedBed],wide=.915*plotScale
   pen.save();pen.beginPath()
   for(const [dx,dz] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     const [u,v]=project(x+dx*wide,.267,z+dz*wide)
     if(dx===-1&&dz===-1)pen.moveTo(u,v)
     else pen.lineTo(u,v)
   }
   pen.closePath();pen.lineJoin='round'
   pen.strokeStyle='#642e1899';pen.lineWidth=5;pen.stroke()
   pen.strokeStyle='#fff4a7';pen.lineWidth=2.75;pen.stroke()
   pen.restore()
 }
 const task=game.life.activity
 if(task?.tour&&task.pending){
   const [x,z]=fields[task.field],[u,v]=project(x,.12,z)
   pen.save();pen.beginPath();pen.ellipse(u,v,.91*scale*plotScale,.91*scale*sp*plotScale,0,0,2*PI)
   pen.strokeStyle='#ffed84';pen.lineWidth=2.6;pen.stroke()
   pen.restore()
 }
 if(!indoor&&(film||view==='patrol'||view==null||typeof view==='number')){
   const pulse=(Date.now()%5400)/1000
   function beacon(x,y,z,r,amber=true){
     const [u,v]=project(x,y,z),radius=scale*r
     if(u< -radius||u>W+radius||v< -radius||v>H+radius)return
     const halo=pen.createRadialGradient(u,v,0,u,v,radius)
     halo.addColorStop(0,'#fffef2');halo.addColorStop(.24,amber?'#ffeb82bd':'#82ffeaba');halo.addColorStop(1,'#ffe58d00')
     oval(u,v,radius,radius,halo)
   }
   if(pulse<1.4&&pulse%.5<.28)for(const side of [-1,1]){
     beacon(bus[0]-1.642+.165*side,groundY(...bus)+.597,bus[1]+.531+.484*side,.697)
   }
   if(film||finale(game)){
     for(const [i,c] of camps.entries())if(answers(game)[i]===1||finale(game)){
       beacon(c.x-1.119,groundY(c.x,c.z)+1.282,c.z+2.69,.727,false)
     }
     if(film?.i===4||finale(game))beacon(camps[4].x+1.982,groundY(camps[4].x,camps[4].z)+4.318,camps[4].z+1.397,.64)
   }
 }
 if(view==='patrol'||view==='member'||view==='traveler'&&trackedTraveler){
   const p=view==='traveler'?trackedTraveler:trackedScout.target
   const [x,y]=project(p.x,p.y+1.851,p.z)
   pen.save();pen.lineWidth=3;pen.strokeStyle='#ffeb93';pen.beginPath()
   pen.moveTo(x-6,y-6);pen.lineTo(x,y);pen.lineTo(x+6,y-6);pen.stroke();pen.restore()
 }
 if(!indoor)highLights(Date.now())
 if(!observing&&(cover||view==='zombie'||view==='raider'))reticles()
 if(view==='drop'&&game.drop&&['approach','pickup','return'].includes(game.drop.phase)){
   const d=game.drop,idx=d.winner<0?leading(d):d.winner,p=runnerPosition(d,idx)
   const [x,y]=project(p.x,p.y+2.211,p.z)
   const text=camps[idx].name
   pen.save()
   pen.font='900 14px Nun,system-ui';pen.textAlign='center'
   const w=pen.measureText(text).width+24
   pen.fillStyle='#462a24e8';pen.beginPath();pen.roundRect(x-w/2,y-23,w,26,13);pen.fill()
   pen.fillStyle='#fff6d3';pen.fillText(text,x,y-5);pen.restore()
 }
 if(!indoor&&wildWorld&&!reducedMotion?.matches&&(view==null||typeof view==='number'||view==='patrol')){
  for(const wf of spray){
   for(let j=0;j<5;j++){
     const f=(t*.38+j/5)%1
     const [u,v]=project(wf.x+sin(t+j*2)*1.12,wf.botY+.26+f*2.46,wf.z+cos(t*.8+j)*.76)
     const r=max(4,scale*(1.16+f*1.3))
     if(u< -r||v< -r||u>W+r||v>H+r)continue
     const haze=pen.createRadialGradient(u,v,0,u,v,r)
     haze.addColorStop(0,'rgba(224,238,244,'+(.38*(1-f)*(1-lightLevel*.68)*min(1,f*10))+')')
     haze.addColorStop(1,'rgba(224,238,244,0)')
     oval(u,v,r,r,haze)
   }
  }
  // Butterflies flit across sunlit meadows by day. No night firefly dots.
  if(sky<2&&lightLevel<=.25)for(const ins of wildWorld.pops.insects){
   const px=ins.x+sin(t*ins.speed+ins.phase)*2.1
   const pz=ins.z+cos(t*ins.speed*.8+ins.phase)*1.8
   if(!frustum.across(px,pz,1))continue
   const py=outerHeight(px,pz)+1.0+sin(t*3.2+ins.phase)*.45
   const [u,v]=project(px,py,pz)
   if(u<0||v<0||u>W||v>H)continue
   const flap=max(.5,abs(sin(t*11+ins.phase))*2.6)
   oval(u,v,flap,1.5,ins.hue)
  }
 }
 for(let i=0;i<game.plots.length;i++){
  let p=game.plots[i]
  if(!p)continue
  if(p.grown<p.duration){
    if(!p.wet&&!activity&&!trip&&view==null){
      const [x,z]=fields[i],[u,v,d]=project(x,.994+.062*sin(t*2),z)
      if(!obscured(u,v,d+.02)){
        const w=clamp(.143*scale,3.6,7)
        pen.fillStyle='#a1f3ff';pen.strokeStyle='#25628e';pen.lineWidth=1.4
        pen.beginPath();pen.arc(u,v,w,0,PI);pen.lineTo(u,v-1.763*w);pen.closePath()
        pen.fill();pen.stroke()
      }
    }
    continue
  }
  let [x,z]=fields[i],[u,v,d]=project(x+.417,.997+.083*sin(t*3+i),z-.28)
  if(obscured(u,v,d+.008))continue
  let s=(1+sin(t*3.13+i*5))*.059*scale
  pen.fillStyle='#fffde1';pen.beginPath()
  for(let j=0;j<8;j++){let r=j%2?s*.326:s;pen.lineTo(u+cos(j*PI/4)*r,v+sin(j*PI/4)*r*1.3)}
  pen.fill()
 }
}
let counter=null
const measure=frameMeter(),frameTime=frameStats()
export function showFPS(enabled){
 const el=document.getElementById('fps')
 el.hidden=!enabled
 counter=enabled?el:null
 el.textContent='Đang đo…'
 measure(null);frameTime(null)
}
function render(ms){
 if(!ready)return
 requestAnimationFrame(render)
 const paused=document.hidden||document.getElementById('veil')?.hidden===false
 if(counter){
   counter.hidden=paused
   if(paused){measure(null);frameTime(null)}
 }
 if(document.hidden||ms-frameT<(paused?80:gpu?0:30)&&!changed)return
 // A single time sample drives the follow camera, bodies and markers.
 onFrame?.(clamp(ms*.001-lastFrame,0,gpu?.234:.479))
 const outsideTime=Date.now()
 visibleOutside=indoor?null:outsideFrame(game.outside,outsideTime)
 if(view==='patrol'||view==='member')trackScout(outsideTime)
 if(view==='traveler')trackTraveler(outsideTime)
 // Sample before easing. At low frame rates the old one-frame lag could
 // leave the dogs off screen even when their handler was centred.
 const following=view==='rim'&&isHandler(selectedPost)
 if(following){
   const p=patrolCamera(game.guard,Date.now(),selectedPost,W,H)
   target.x=p.x;target.z=p.z
 }else if(view==='rim'&&selectedPost===bodyguardPost)followKien()
 const delta=Math.max(1,ms-frameT)
 frameT=ms
 const cut=cutToView
 cutToView=false
 if(cut){
   Object.assign(cam,target)
   lastMotion=0
   changed=true
 }else{
   const ease=1-Math.exp(-Math.min(delta,gpu?104:360)/(drag?36:trip||view!=null?263:102))
   for(const key of ['yaw','zoom','x','z','pitch']){
     if(target[key]===cam[key])continue
     let diff=target[key]-cam[key]
     const catchUp=(following||view==='patrol'||view==='member'||view==='traveler')&&(key==='x'||key==='z')&&delta>310
     cam[key]=catchUp||abs(diff)<(gpu?.00012:.0016)?target[key]:cam[key]+ease*diff
     changed=true
   }
 }
 const covered=view==='rim'&&isHandler(selectedPost)?
   towers.findIndex(p=>hypot(target.x-p.x,target.z-p.z)<3.72):-1
 const face=view==='raider'&&game.guard.raid?game.guard.raid.sector:-1
 if(covered!==cutaway||face!==raidCut){
   cutaway=covered;raidCut=face;shadowDirty=changed=true
 }
 // New rooms, automatic dawn shutoff and battery changes may not
 // coincide with a weather update or a camera move.
 const state=(indoor===1&&warm(game.life)?128:0)+(indoor?16:0)+(indoor===2?256:0)+(barn?32:view==='warehouse'?64:0)+
   (game.power.cut?0:game.power.lights.reduce((v,on,i)=>v|(on<<i),0))
 if(state!==lightState){lightState=state;applyTint();changed=true}
 updateWalk(delta*.001,paused)
 paintSky(eyes,lightLevel,sky,Date.now(),reducedMotion?.matches,F)
 if(gpu){
   const next=pace(paused?Infinity:delta)
   if(next!==share){share=next;density()}
 }
 if(!gpu&&slowFrame){
   // Do not bounce between two framebuffers on a short pause between
   // touch samples or when a plot is rebuilt during a camera move.
   if(changed&&!shadowDirty&&!cut)lastMotion=ms
   const budget=eyes?315000:471000
   const moving=highDensity*highDensity*W*H>budget&&lastMotion>0&&ms-lastMotion<(eyes?288:144)
   if(moving!==preview){
     preview=moving
     D=moving?min(highDensity,sqrt(budget/W/H)):highDensity
     canvas.width=round(W*D);canvas.height=round(H*D);changed=true
   }
 }
 if(changed){
   const start=performance.now()
   fixed()
   if(!gpu&&performance.now()-start>107)slowFrame=true
 }
 animate(ms*.001);effects(ms*.001)
 if(clearingVisit){canvas.style.visibility='';clearingVisit=false}
 if(counter&&!paused){
   const fps=measure(ms)
   const p95=frameTime(ms,fps!=null)
   if(fps!=null)counter.textContent=(gpu?'WebGL 2':'CPU')+' · '+fps+' FPS'+(p95?'\nP95 '+p95+' ms':'')
 }
}
export function sync(rebuild=false){
 if(!ready)return
 if(view==='warehouse'&&!rebuild)shelfCounts=shelfStock(game.inv)
 if(rebuild||(!indoor&&appleReady!==(Date.now()>=game.fruit))){world();shadowDirty=changed=true}else updatePlots()
}
export function go(x,z,zoom){
 let d=base()
 if(!indoor)d.yaw+=round((target.yaw-d.yaw)/(PI*2))*2*PI
 Object.assign(target,{...d,x:x??d.x,z:z??d.z,zoom:zoom??d.zoom})
 changed=true
}
function adjust(){
 if(indoor)target.yaw=clamp(target.yaw,-.135,1.234)
 changed=true
}
export function magnify(val){
 if(view==='armory')return
 if(onDeck()){trip.optics.magnify(val);changed=true;return}
 if(piloting()){aimCamera(game.fleet.flight,0,0,val);changed=true;return}
 if(eyes){walk.magnify(val);changed=true;return}
 target.zoom=clamp(target.zoom*val,indoor?.478:.24,indoor?4.37:4.17);adjust()}
export function swivel(step){if(view!=='armory'){target.yaw+=step;adjust()}}
const points=new Map()
function pinch(){
 let [p,q]=[...points.values()]
 return [hypot(p.x-q.x,p.y-q.y),atan(q.y-p.y,q.x-p.x),(p.x+q.x)/2,(p.y+q.y)/2]
}
const atan=Math.atan2
function gesture(x0,y0,x,y,angle=0,ratio=1){
 if(view==='armory')return
 const zoom=clamp(target.zoom*ratio,indoor?.478:.24,indoor?4.37:4.17)
 const yaw=indoor?clamp(target.yaw+angle,-.135,1.234):target.yaw+angle
 const move=anchoredMove(target,scale/cam.zoom,x0-W/2,y0-H/2,x-W/2,y-H/2,yaw,zoom)
 // A guided shot owns its tracking position. Keep its subject centred.
 if(!['drop','patrol','traveler','film'].includes(view)){
   target.x=clamp(move.x,indoor?-5:-96,indoor?(view==='lodge'||view==='suite'?suite.x+2:5):96)
   target.z=clamp(move.z,indoor?-4:-32,indoor?4:111)
 }
 target.yaw=yaw;target.zoom=zoom;changed=true
}
function controls(){
 // A mobile tap sends a click after pointerup. Wait for that same click
 // before mounting any sheet over the world, or it can click the backdrop
 // or a button on the sheet it just opened.
 let pendingTap=null
 canvas.onclick=()=>{
   const point=pendingTap
   pendingTap=null
   if(point){
     if(!eyes||['raider','zombie','lodge','stable','warehouse','hydro','gun'].includes(view)||cover)hit(...point)
     else useNearby(...point)
   }
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{
   e.preventDefault()
   const pixels=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1)
   if(eyes)return magnify(Math.exp(-pixels*.0011))
   gesture(e.clientX,e.clientY,e.clientX,e.clientY,0,Math.exp(-pixels*.0011))
 }
 canvas.onpointerdown=e=>{
   pendingTap=null
   canvas.setPointerCapture(e.pointerId)
   points.set(e.pointerId,{x:e.clientX,y:e.clientY})
   drag={x:e.clientX,y:e.clientY,moved:points.size>1,pan:e.button==2||e.shiftKey}
 }
 canvas.onpointermove=e=>{
   const p=points.get(e.pointerId)
   if(!p||!drag||points.size>2||throughDoor)return
   let x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y
   if(hypot(x-drag.x,y-drag.y)>8)drag.moved=true
   if(!drag.moved||view==='armory')return
   if(points.size===2){
     let [d,a,c,b]=pinch()
     p.x=x;p.y=y
     let [d1,a1,c1,b1]=pinch()
     if(eyes){if(min(d,d1)>12)magnify(d1/d);return}
     if(min(d,d1)>12)gesture(c,b,c1,b1,atan(sin(a1-a),cos(a1-a)),d1/d)
   }else{
     if(eyes){
       const k=2.55/max(330,min(W,H))
       if(piloting())aimCamera(game.fleet.flight,-dx*k,dy*k*.82)
       else {head.glance();walk.turn(dx*k,dy*k*.82,onDeck()?trip.optics.look:walk.look)}
       changed=true
     }else if(drag.pan||view==='lenses')gesture(p.x,p.y,x,y)
     else {target.yaw-=dx*.0051;target.pitch=clamp(target.pitch+dy*.0028,.43,1.159)}
     p.x=x;p.y=y;if(!eyes)adjust()
   }
 }
 function end(e){
   if(!points.has(e.pointerId))return
   points.delete(e.pointerId)
   if(drag&&!drag.afterPinch&&!drag.moved&&e.type==='pointerup'&&e.button===0&&hypot(e.clientX-drag.x,e.clientY-drag.y)<=8)pendingTap=[e.clientX,e.clientY]
   if(!points.size)drag=null
   else if(points.size===1){
     const p=points.values().next().value
     drag={...p,pan:false,moved:false,afterPinch:true}
   }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
 window.addEventListener('resize',()=>resize())
}
function hit(u,v){
 if(eyes&&indoor){
   const badge=labelAt(eyeBadges,u,v)
   if(badge&&badge.action===(view==='lodge'?'guest':view==='warehouse'?'shelf':barn&&!activity?'stall':null))
     return tap(badge.action,badge.i,u,v)
 }
 if(view==='armory'){
   for(const {x,y,index} of wall.places){
     const [a,b]=project(x,y+1.13,0)
     if(abs(u-a)<1.045*scale&&abs(v-b)<1.155*scale)return tap('rack',chosenRack<0?index:-1,u,v)
   }
   return
 }
 if(view==='suite')return
 if(view==='lodge'){
   if(!eyes){
     const [px,,pz]=unproject(u,v)
     if(inSuite(px,pz))return tap('suite',-1,u,v)
   }
   const id=eyes?null:tagAt(roomBadges,u,v)
   if(id!=null)return tap(id===-1?'roles':'guest',id,u,v)
   let best=-1,delta=Infinity
   for(const {x,z,y=1.962,i} of roomSeats){
     const [a,b,depth]=project(x,y,z),unit=eyes?eyes.focal/depth:scale,dy=clamp(v-b,-19,unit*1.04)
     const d=hypot(a-u,b+dy-v)
     if(d<delta&&d<max(21,unit*.431)){best=i;delta=d}
   }
   return best<0?tap('roomView',-1,u,v):tap('guest',best,u,v)
 }
 if(view==='warehouse'){
   for(const [i,[,x,z]] of shelves.entries()){
     const [a,b,depth]=project(x,i<3?2.826:1.416,z),[,bottom]=project(x,0,z+.63)
     if(abs(u-a)<=1.335*(eyes?eyes.focal/depth:scale)&&v>=b-15&&v<=bottom+5)return tap('shelf',i,u,v)
   }
   return
 }
 if(barn){
   if(activity)return
   let best=-1,distance=Infinity
   for(const i of barnIds){
     const {side,z}=stall(i)
     const [x,y,depth]=project(side*2.639,.741,z-.16),unit=eyes?eyes.focal/depth:scale
     const d=hypot(x-u,y-v)
     if(abs(u-x)<unit*1.94&&abs(v-y)<unit*1.37+8&&d<distance){best=i;distance=d}
   }
   if(best>=0)tap('stall',best,u,v)
   return
 }
 if(view==='rim'){
   const now=Date.now()
   let best=Infinity,id=-1
   const consider=(i,x,y,z)=>{
     const [px,py]=project(x,y,z),distance=hypot(px-u,py-v)
     if(distance<max(22,scale*1.18)&&distance<best){id=i;best=distance}
   }
   const guard=kienPosition(now)
   consider(bodyguardPost,guard.x,(guard.y??0)+.75,guard.z)
   towers.forEach(({x,z},i)=>consider(sentries[i],x,2.63,z))
   for(const i of handlers){
     const {d,dir}=patrolPose(game.guard,now,i)
     for(const offset of [0,1.3,2.33]){
       const p=walkRing(d+dir*offset)
       consider(i,p.x,.65,p.z)
     }
   }
   if(id>=0)tap('rim',id,u,v)
   return
 }
 if(view==='outpost'){
   // Contact the station being viewed, including when its crew is moving.
   const b=bases[visibleBase]
   for(const p of liveActors){
     if(!p.kit||hypot(p[1]-b.x,p[3]-b.z)>5)continue
     const [x,y]=project(p[1],p[2]+.8*p[5],p[3])
     if(abs(u-x)<max(20,.48*scale)&&abs(v-y)<max(24,.87*scale))return tap('baseCall',visibleBase,u,v)
   }
   return
 }
 if(view==='hydro')return tap('hydro',-1,u,v)
 if(observing)return
 if(cover||view==='raider'||view==='zombie'){
   let best=null,d=cover?clamp(.48*scale,18,33):clamp(.69*scale,25,52)
   for(const m of marks){
     const r=hypot(u-m.u,v-m.v)
     if(r<d){d=r;best=m}
   }
   if(best)tap(cover?'escort':view,best.id,u,v)
   return
 }
 if(trip||game.life.activity||view!=null&&view!=='hydro')return
 const [x,y,z]=unproject(u,v),near=(a,b,r)=>hypot(a-x,b-z)<r
 if(!Number.isFinite(x))return
 // The outer water sheet is outside the small WebGL pick buffer.
 // Intersect its plane only if no foreground land, bridge or actor was hit.
 if(!indoor&&y<=sea+.06){
   const side=(u-W/2)/scale,depth=((v-H/2)/scale-cp*(.4-sea))/sp
   const sx=cam.x+cy*side+sy*depth,sz=cam.z-sy*side+cy*depth
   if(shore(sx,sz)<-.08)return tap(riverBank(sx,sz)<0&&sx<14?'river':'coast',-1,u,v)
 }
 if(y< -12)return
 if(indoor!==2&&near(...petSpot(indoor,true),.645))return tap('dog',-1,u,v)
 if(indoor!==2&&near(...petSpot(indoor,false),.598))return tap('pet',-1,u,v)
 if(near(hero.x,hero.z,.633)&&y>.27&&!activity)return tap('profile',-1,u,v)
 if(indoor){
   if(indoor===1&&atCabinet(x,z))return tap('armory',-1,u,v)
   const machineIndex=machines.findIndex((m,i)=>i&&abs(x-m[3])<.81&&abs(z-m[4])<1.04)
   const a=(x>0)!==(indoor===2)?null:machineIndex>0?'station-'+machineIndex:
    x>4.39&&z<-2.41?'fridge':x>4.37&&z<.79?'wash':
    x< -4.49&&z> -1.62&&z<1.19?'hearth':x<-2.21&&z<-.62?'bed':
    x<-.23&&z<-2.67?'book':x<-.83&&z>2.22?'sofa':
    near(-2.454,1.08,.715)?'radio':near(-2.65,1.15,1.25)?'book':
    abs(x-3.16)<1.39&&abs(z-.59)<1.967?'meal':null
   if(a)return tap(a,-1,u,v)
   if(abs(z)<4.34&&(indoor===2?x>-.6&&x<5.9:x<1.6&&x>-5.9))walkTo(x,z)
   return
 }
 const worker=stewardPose(game,Date.now())
 if(!worker.barn&&!worker.room&&!offDuty(game,7,Date.now())&&y>.23&&near(worker.x,worker.z,.466))return tap('steward',-1,u,v)
 const guard=kienPosition(Date.now())
 if(!offDuty(game,6,Date.now())&&y>(guard.y??0)+.13&&near(guard.x,guard.z,.472))return tap('bodyguard',-1,u,v)
 if(y>=0&&near(summit.x,summit.z,1.104))return tap('summit',-1,u,v)
 if(swimming.some(([a,b])=>near(a,b,.392)))return tap('duck',pondId,u,v)
 if(near(davit.x,davit.z,1))return tap('bodyguard',-1,u,v)
 if(near(...winch,1)||near(hoist.x,hoist.z,.759))return tap('drop',-1,u,v)
 if(y> -1.5&&(towers.some(p=>near(p.x,p.z,1.18))||perimeter.some(p=>near(p.x,p.z,1.24))))return tap('guard',-1,u,v)

 if(atLodge(x,z))return tap('lodge',-1,u,v)
 if(atKitchen(x,z))return tap('cookhouse',-1,u,v)
 if(inPlant(x,z))return tap('hydro',-1,u,v)
 if(y<-.68||radius(x,z)>1.12){
   const j=campNear(x,z)
   if(j>=0)return tap('camp-'+j,-1,u,v)
   if(abs(x)<=28.5&&z<=28.5&&z>=-12)return tap('summit',-1,u,v)
   return
 }
 let pos=fields.findIndex(([a,b],i)=>i<game.plots.length&&abs(x-a)<.935&&abs(z-b)<.935)
 const apple=trees.some(t=>t[3]==='apple'&&near(t[0],t[1],t[2]*1.497))
 if(abs(x-storeX)<1.622&&abs(z-storeZ)<1.688)return tap('warehouse',-1,u,v)
 let action=pos>=0?'plot':near(house.x,house.z,2.613)?'home':near(-.31,-6.438,2.337)?'visitBarn':
 inPen(x,z)?'animals':
 near(mill.x,mill.z,2.34)?'craft':pond(x,z)<.369||near(6.915+east,2.197,1.121)?'fish':apple?'fruit':
 trees.some(([a,b,s])=>near(a,b,1.29*s))?'wood':null
 if(action)tap(action,pos,u,v)
 else walkTo(x,z)
}
function portrait(){
 if(!document.createElement||!document.documentElement)return
 const small=document.createElement('canvas')
 small.width=small.height=192
 const thumbnails=[['kettle','kettle',91,-.52,.426],['miso','miso',192,.015,.21],['novel','novel',211,.398,.911],['supper','dish18',385,.348,.741]]
 // Use the same geometry and colours as the garden and dining table.
 for(const id of [...meatSource.keys(),152,154,155,156])thumbnails.push(['item'+id,'produce'+id,355,.24,.32])
 for(const i of fishIds)thumbnails.push(['item'+i,'fish'+i,182,.39,.14])
 for(const i of seeds){
   const tall=[21,3,52,55,71].includes(i)
   thumbnails.push(['item'+i,cropMeshes[i],i===1?189:tall?242:284,i===1?-.043:tall?.06:.16,.41])
 }
 for(const [i] of crafts)if(i!==16)thumbnails.push(['item'+i,'dish'+i,isDrink(i)?285:318,.257,.62])
 for(let i=2;i<herds.length;i++)thumbnails.push(['itemPet'+i,herds[i].model,116,i<4?-.393:-.151,.258])
 for(const [id,model,size,offset,pitch] of thumbnails){
   // A phone tray never needs full scene resolution. Keep the big profile sharp.
   const edge=id.startsWith('item')?112:192
   if(small.width!==edge)small.width=small.height=edge
   let buf=eng.camera(edge,edge,size*edge/192,.27,pitch,0,0)
   eng.begin(0);eng.begin(3)
   if(id.startsWith('itemPet')){
     const h=herds[Number(id.slice(7))],bird=!!h.hatch
     const angle=-.82,dx=bird?.178:.409
     vector([model,0,offset,0,angle,1,1,1,0],3)
     vector([model+'Head',cos(angle)*dx,offset+(bird?.456:.803),-sin(angle)*dx,angle,1,1,1,0],3)
   }else vector([model,0,offset,0,0,1,1,1,0],3)
   small.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(eng.memory.buffer,buf,edge*edge*4),edge,edge),0,0)
   document.documentElement.style.setProperty('--'+id,'url('+small.toDataURL()+')')
 }
}
const decode=async src=>{
  const bytes=new Uint8Array(src)
  return bytes[0]===31&&bytes[1]===139?new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()):bytes
}
// The ground photographs follow the first frame. Without them the land keeps flat colour.
async function campPhotos(target){
 if(!target)return
 let strip
 try{
   const [data,image]=await Promise.all(['camp.bin.gz','camp.webp'].map(async url=>{
     const r=await fetch(url)
     if(!r.ok)throw Error(url+' '+r.status)
     return r.blob()
   }))
   strip=await createImageBitmap(image,{colorSpaceConversion:'none'})
   const models=unpackWilds(await decode(await data.arrayBuffer()))
   if(target===gpu)target.setCamps(detailedCamps(models),strip)
   changed=true
 }catch(error){console.warn('Dùng trại dự phòng',error.message)}
 finally{strip?.close()}
}
async function groundPhotos(){
 if(!gpu)return
 const target=gpu
 try{
   const images=await Promise.all(['nature.webp','crafts.webp'].map(async name=>{
     const r=await fetch(name)
     if(!r.ok)throw Error(name+' '+r.status)
     return createImageBitmap(await r.blob(),{colorSpaceConversion:'none'})
   }))
   if(target===gpu)target.setNature(...images)
   for(const image of images)image.close()
   changed=true
 }catch(error){console.warn('Chưa tải được ảnh bề mặt',error.message)}
}
export async function init(state,onTap,tick){
 onFrame=tick
 game=state;tap=onTap;radii.clear()
 const asset=url=>fetch(url,{cache:'no-cache'})
 // One small copy of every Blender rig is ready with the core scene. Keep
 // the existing recovery path for a slow network or an older offline cache.
 const range=fetch('range-cast.bin.gz',{cache:'no-cache',signal:globalThis.AbortSignal?.timeout?.(6000)})
   .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
 const [wasm,spec,bin,store,hydro,far,garden,cache,watch,raidModels,staffModels,scoutModels,roomModels,houseModels,outfits,wildRaw,faunaRaw]=await Promise.all([asset('engine.wasm').then(r=>r.arrayBuffer()),asset('models.json').then(r=>r.json()),asset('village.bin.gz').then(r=>r.arrayBuffer()),asset('warehouse.bin.gz').then(r=>r.arrayBuffer()),asset('hydro.bin.gz').then(r=>r.arrayBuffer()),asset('distance.bin.gz').then(r=>r.arrayBuffer()),asset('garden.bin.gz').then(r=>r.arrayBuffer()),asset('armory.bin.gz').then(r=>r.arrayBuffer()),asset('watch.bin.gz').then(r=>r.arrayBuffer()),asset('raiders.bin.gz').then(r=>r.arrayBuffer()),asset('household.bin.gz').then(r=>r.arrayBuffer()),asset('scouts.bin.gz').then(r=>r.arrayBuffer()),asset('quarters.bin.gz').then(r=>r.arrayBuffer()),asset('bunkhouse.bin.gz').then(r=>r.arrayBuffer()),asset('outsiders.bin.gz').then(r=>r.arrayBuffer()),asset('wilds.bin.gz').then(r=>r.arrayBuffer()).catch(()=>null),asset('fauna.bin.gz').then(r=>r.arrayBuffer()).catch(()=>null)])
 eng=(await WebAssembly.instantiate(wasm,{env:{abort(){throw Error('Bộ nhớ 3D')}}})).instance.exports
 const [data,shop,plant,lod,art,cacheData,watchData,raidData,staffData,scoutData,roomData,houseData,outfitData]=await Promise.all([decode(bin),decode(store),decode(hydro),decode(far),decode(garden),decode(cache),decode(watch),decode(raidModels),decode(staffModels),decode(scoutModels),decode(roomModels),decode(houseModels),decode(outfits)])
 // Procedural meshes remain usable if an older offline copy lacks the pack.
 let wilds=null
 let fauna=null
 if(wildRaw)try{wilds=unpackWilds(await decode(wildRaw))}
 catch(error){console.warn('Dùng mô hình dự phòng',error.message)}
 if(faunaRaw)try{fauna=unpackWilds(await decode(faunaRaw))}
 catch(error){console.warn('Chưa có mô hình thú',error.message)}
 outerWorld=withFrontier(withOutposts(withSettlements(createLandscape(wilds))))
 wildWorld=createWildlife({...wilds,...fauna})
 for(const [bytes,base] of [[shop,storeBase],[plant,hydroBase],[lod,distanceBase],[art,gardenBase],[cacheData,armoryBase],[watchData,watchBase],[raidData,raiderBase],[staffData,householdBase],[scoutData,scoutBase],[roomData,lodgeBase],[houseData,houseBase],[outfitData,outfitBase]]){
   const pack=unpackStore(bytes,base)
   new Uint8Array(eng.memory.buffer,base,pack.data.length).set(pack.data)
   for(const [name,p,l,f] of pack.spec)geo[name]=[base+p,l,f]
 }
 validateVillage(spec,data.length,lodgeBase-65536)
 new Uint8Array(eng.memory.buffer,65536,data.length).set(data)
 for(let [n,p,l,f] of spec)geo[n]=[p+65536,l,f]
 // Animated station equipment and gates share the unused end of the outfit buffer.
 let ptr=outfitBase+outfitData.length+(outfitData.length%2)
 for(const mesh of [...camps.map((_,i)=>gateMesh(i)),...defenseMeshes(),...droneMeshes()]){
   const {bytes,count,faces}=packScenery(mesh)
   if(ptr+bytes.length>20500000)throw Error('Vượt bộ nhớ cổng trại')
   new Uint8Array(eng.memory.buffer,ptr,bytes.length).set(bytes)
   geo[mesh.name]=[ptr,count,faces];ptr+=bytes.length
 }
 const wide=await range
 if(wide)try{
   installCast(await decode(wide),geo)
   castHands(geo,eng.memory.buffer,true)
 }catch(error){console.warn('Dùng gói nhân vật chi tiết',error.message)}
 geo.innerCabin=cabinInterior(eng.memory)
 installFurnishings(eng.memory,geo,packScenery)
 reduced=distantSet(geo)
 terrain()
 try{gpu=gpuRenderer(canvas,geo,eng.memory);gpu?.quality(qualityLevel);gpu?.setOuter(outerWorld,wildWorld);groundPhotos()}
 catch(error){
   console.warn('GPU fallback',error.message)
   const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=fresh;gpu=null
 }
 if(!gpu){
  ctx=canvas.getContext('2d',{alpha:true})
  softwareValley=valleyCPU(eng,outerWorld,wildWorld)
 }
 else {
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false})
  canvas.addEventListener('webglcontextrestored',()=>{gpu=gpuRenderer(canvas,geo,eng.memory);gpu.quality(qualityLevel);gpu.setOuter(outerWorld,wildWorld);groundPhotos();campPhotos(gpu);weather(lightLevel,sky,sunset);shadowDirty=changed=ready=true;resize();requestAnimationFrame(render)})
 }
 portrait();enter(false,true);controls();resize()
 ready=true;render(1)
 campPhotos(gpu)
 // Paint the playable base world first. A slow or broken optional pack
 // must neither hold the loading screen nor delay the other characters.
 const loadCast=async (name,after)=>{
   try{
     const response=await asset(name+'-cast.bin.gz')
     if(!response.ok)return
     const bytes=await decode(await response.arrayBuffer())
     await after
     installCast(bytes,geo)
     if(name==='house')castHands(geo,eng.memory.buffer)
     if(after)installClay(geo)
     if(name==='gear'||name==='pets')installGear(geo)
     if(name==='fort'&&!indoor){world();shadowDirty=true}
     changed=true
   }catch(error){console.warn('Dùng nhân vật dự phòng',name,error.message)}
 }
 for(const name of ['house','watch','valley','hazards'])void loadCast(name)
 // Clay hands come from Minh's pack, so his sculpt lands first.
 if(gpu){
   const minh=loadCast('minh')
   void loadCast('clay',minh)
   void loadCast('crew',minh)
   void loadCast('folk',minh)
   void loadCast('foes',minh)
   void loadCast('fort')
   void loadCast('gear')
   void loadCast('pets')
 }
}
