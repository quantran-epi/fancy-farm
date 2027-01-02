import {airCover} from './flight.js'
import {secureBase,intercept} from './outposts.js'
import {bases} from './outpost-sites.js'
// The shelf follows a curved southern edge, two straight flanks and the
// north embankment. List vertices clockwise, including both rear
// corners once. Combat, picking and the overview share these coordinates.
import {riverRoute,embark,approach,scarp,hitInWater,sinkTime} from './river-raid.js'
import {rearWall} from './yard-plan.js'
import {HOUR} from './climate.js'
import {stopDrill,initWatch,stationDuty,posts,sentries,handlers} from './watch.js'
import {securityLoad,syncPower} from './power.js'
import {issueStock} from './armory.js'
import {log} from './life.js'
import {edge,floor,horde,winch,leading} from './valley.js'
const {sin,cos,min,max,PI,atan2,hypot,floor:integer}=Math
const clamp=k=>max(0,min(1,k))
// A hungry handler keeps walking and holding the leads but cannot send
// the dogs out to intercept. A guard can still cut the rope.
function canRelease(b,i,t){
 const s=stationDuty(b,i,t)
 return s.active&&!s.hungry
}
function buildRim(){
 const points=[]
 const add=(x,z,y=0)=>points.push({x,z,y})
 for(let i=0;i<=23;i++){
   const [x,z]=edge(PI*(i/23-.5),1.61)
   // Keep the winch's cable clear above the path.
   if(i===12||i===13)add(winch[0]+(i===12?-.856:.856),7.99)
   else add(x,z)
 }
 const west=points[0].x,east=points.at(-1).x,rear=rearWall
 const flank=[-4.62,-7.41,-10.2]
 for(const z of flank)add(east,z)
 for(let i=0;i<=14;i++)add(east+(west-east)*i/14-(i>0&&i<14?.761*(7-i)/6:0),rear)
 for(const z of flank.reverse())add(west,z)
 return points.map((p,index)=>{
   const prev=points.at(index-1),next=points[(index+1)%points.length]
   const a=atan2(prev.z-next.z,next.x-prev.x)
   return {...p,index,a}
 })
}
export const perimeter=buildRim()
// Intersect adjacent parallel offsets. Corners stay joined even at 90 degrees.
export function inward(depth){
 return perimeter.map((p,i)=>{
   const prev=perimeter.at(i-1),next=perimeter[(i+1)%perimeter.length]
   const turn=atan2(p.z-next.z,next.x-p.x),last=atan2(prev.z-p.z,p.x-prev.x)
   const k=depth/(1+cos(last-turn))
   return {...p,x:p.x-k*(sin(last)+sin(turn)),z:p.z-k*(cos(last)+cos(turn))}
 })
}
export function segments(points){
 let start=0
 return points.map((p,i)=>{
   const q=points[(i+1)%points.length],dx=q.x-p.x,dz=q.z-p.z,length=hypot(dx,dz)
   const l={x:(q.x+p.x)/2,z:(q.z+p.z)/2,a:atan2(-dz,dx),length,start}
   start+=length
   return l
 })
}
export const links=segments(perimeter),track=inward(1.39)
export const towers=[track[42],track[18],track[5],track[26]]
// Retain the first three saved sector IDs. Attackers can climb on open
// faces only, away from tents, the occupied lift and the solid north wall.
export const sectors=[
 {name:'Vách Tây',first:5},
 {name:'Vách Nam',first:6},
 {name:'Vách Đông',first:17},
 {name:'Sườn Tây',first:43},
 {name:'Sườn Đông',first:24},
 {name:'Vách bên hồ',first:14},
 {name:'Vách cạnh tời',first:15}
]
// The outer rampart, walk and live mesh form a second closed circuit.
export const lowerY=-4.36,gridY=lowerY-1.86
export const lowerRim=inward(-1.36)
export const wire=inward(-1.11)
export const gunBays=[43,16,7,24]
// Two more shelters watch the road behind the north wall. No lane climbs there, so
// they hold no sector and no switch of their own.
export const northBays=[30,37]
export const lanes=sectors.map(({first})=>[0,1,2].map(i=>lowerRim[(first+i)%lowerRim.length]))
export const routesToCliff=lanes.map((face,i)=>face.map((p,j)=>riverRoute(p,i,j)))
// Select the closest post to the middle lane, retaining saved tower IDs.
const postsByFace=lanes.map(([,p])=>{
 const distances=towers.map(q=>hypot(q.x-p.x,q.z-p.z))
 return distances.indexOf(min(...distances))
})
export const postFor=sector=>postsByFace[sector]
// The saved deadline is for an unattended farm. Old hourly saves are
// anchored at their last real visit so no obsolete waves get replayed.
const minute=60000
export const awayHours=48
export function scheduleWatch(b,t){
 if(!b.raid)b.next=t+awayHours*HOUR
 b.awayHours=awayHours
 delete b.slowRaids
 return b
}
export function newGuard(t){
 return scheduleWatch(initWatch({armory:issueStock({}),guns:1,ammo:12,ready:0,down:{},repelled:0,zombies:0,
   raid:null,seed:Math.floor(Math.random()*4294967296)},t),t)
}
// The mesh holds a climber briefly. A marksman hit starts the fall immediately.
const flight=1350,crossing=3450
export const fallTime=crossing+flight,impactTime=900
const dropAt=r=>r.hit==null?r.stop+crossing:r.hit+(r.result==='wire'?540:0)
// The raised hand reaches the bottom strand before the boots reach the coping.
const ledge=lowerY-.18
function gridContact(r){
 const climb=r.climb??r.start
 return climb+Math.round((r.stop-climb)*(gridY-1-floor)/(ledge-floor))
}
// Only the brief landing and dust remain on the protected bank. Derive
// the end from the recorded hit so old saves also finish on this clock.
const landedAt=r=>dropAt(r)+flight
export const raidEnd=r=>hitInWater(r)?r.hit+sinkTime:landedAt(r)+impactTime
export function raidStatus(raid,t=Date.now()){
 if(!raid||raid.raiders.every(r=>t>=raidEnd(r)))return 'clear'
 if(raid.raiders.some(r=>r.hit==null&&t<r.ashore))return 'crossing'
 if(raid.raiders.some(r=>r.hit==null&&t<r.climb))return 'landing'
 if(raid.raiders.some(r=>r.result==='wire'&&r.hit!=null&&t>=r.hit&&t<dropAt(r)))return 'grid'
 if(raid.raiders.some(r=>r.hit==null&&t<r.stop))return 'climbing'
 if(raid.raiders.some(r=>r.hit==null&&t<dropAt(r)))return 'ledge'
 if(raid.raiders.some(r=>hitInWater(r)&&t<raidEnd(r)))return 'sinking'
 return raid.raiders.some(r=>!hitInWater(r)&&t<landedAt(r))?'falling':'landed'
}
const ease=x=>clamp(x)**2*(3-2*clamp(x))
export function climber(raid,r,t){
 if(t<r.start||t>=raidEnd(r))return null
 const lane=lanes[raid.sector][r.lane],{x,z,a}=lane
 // Saves from before the river still start directly on their rope.
 const climb=r.climb??r.start
 if(min(t,r.hit??t)<climb){
   const p=approach(routesToCliff[raid.sector][r.lane],r,t,raiderLook(raid,r)[2])
   if(p.stage==='bank'&&!p.active){
     p.ground=(t-landedAt(r))/1000
     p.fall=clamp((t-r.hit)/flight)
     p.a=lane.a
   }
   return p
 }
 const {bank}=routesToCliff[raid.sector][r.lane],foot=scarp(0,bank)
 const up=clamp((min(t,r.hit??r.stop)-climb)/(r.stop-climb))
 const ms=t-r.stop,ground=(t-landedAt(r))/1000
 const fall=clamp((t-dropAt(r))/flight)
 // Hand over hand: each pull lifts the body, then it hangs while one hand moves.
 const pull=up*49,step=sin(pull),risen=up+.0055*sin(2*pull)
 let y=max(foot,foot+(ledge-foot)*min(1,risen))
 let gait=step,turn=0
 const contact=r.result==='wire'&&r.hit!=null&&t>=r.hit&&t<dropAt(r)
 if(contact)y+=.05*sin(t*.064)
 if(ms>=0&&r.hit==null){
   // No vault into the patrol. The sentry holds the climber outside the parapet.
   y=ledge+.22*sin(PI*clamp(ms/crossing))
   turn=.6*ease((ms-1850)/480)
   gait=sin(ms*.014)*.84
 }
 return {climb:contact||ms<0&&r.hit==null?pull:null,x:x+sin(a)*fall*.61,z:z+cos(a)*fall*.61,a,turn,contact,
   y:y+(scarp(.61,bank)-y)*fall*fall,step:gait,fall,ground,active:t<(r.hit??r.stop)}
}
export const stopLabel={recon:'Drone của Minh',turret:'Súng máy',outpost:'Trạm gác',tower:'Chòi gác',stakes:'Chông nhọn',dogs:'Đội tuần chó',wire:'Lưới điện ngoài thành',cut:'Cắt dây leo',breach:'Chặn ở mép vách',legacy:'Vách núi'}
export function threat(b,i,t){
 if(!b.raid||postFor(b.raid.sector)!==i)return
 return b.raid.raiders.find(r=>r.hit==null&&!r.result&&t>=r.start&&t<r.stop)
}
// A scheduled wave must not roll a different sector on every reload.
function waveRandom(b,at){
 let x=(b.seed^at^integer(at/4294967296))>>>0
 return ()=>{
   x=(Math.imul(x,1664525)+1013904223)>>>0
   return x/4294967296
 }
}
// Shared identity from the first foothold to the end of the encounter.
// Draw without replacement, independently of wave size and combat rolls.
export const outfits=[['raider','climbArm',.855,'Trùm đen'],
 ...['Thợ mỏ','Trinh sát','Thợ hàn','Điện đài','Mũ lông','Thợ săn'].map((name,i)=>
   ['intruder'+i,'sleeveRaid'+i,[.924,.788,.964,.836,.803,.883][i],name])]
export function raiderLook(raid,r){
 return outfits[r.outfit]??outfits[(raid.sector+r.lane)%outfits.length]
}
function startRaid(b,at,random){
 const looks=outfits.map((_,i)=>i),pick=waveRandom(b,at+41743)
 const sector=integer(random()*sectors.length),skip=random()<.45?integer(random()*3):-1
 const raiders=[]
 const boatFirst=waveRandom(b,at+97331)()<.5
 for(let lane=0;lane<3;lane++){
   if(lane===skip)continue
   const start=at+raiders.length*1850
   const [outfit]=looks.splice(integer(pick()*looks.length),1)
   const via=(raiders.length%2===0)===boatFirst?'boat':'swim'
   const cross=embark(routesToCliff[sector][lane],start,via)
   raiders.push({lane,outfit,start,...cross,stop:cross.climb+15600+integer(random()*4700)})
 }
 for(const i of Object.keys(b.focus??{}))stopDrill(b,i,at)
 b.raid={sector,raiders}
}
// The drone has first refusal. One burst covers the lead threat while
// the sentries keep their normal detection, ammunition and fallback rules.
export const burstRounds=4,driveMs=4200,lockMs=1100
// The lower detail relieves every four hours. Finish an engagement before handing over.
export function lowerShift(b,t){
 const start=b.raid?.raiders[0]?.start??t
 return Math.floor(Math.max(0,start-b.watchStart)/(4*HOUR))%2
}
export function switchTurret(g,index,on,t=Date.now()){
 if(index!==null&&(!Number.isInteger(index)||!towers[index]))return false
 if(t<g.power.last)return false
 // Resolve pending hits under the old switch setting, including on resume.
 syncGuard(g,t)
 const p=syncPower(g,t)
 if(on&&p.cut)return false
 for(const i of towers.keys())if(index===null||i===index){
   p.turrets[i]=on
   if(!on&&p.turretRun?.index===i)delete p.turretRun
 }
 return true
}
function operateTurret(g,raid,r,at,lock){
 const b=g.guard,p=g.power,i=postFor(raid.sector)
 if(!p.turrets?.[i]||p.cut||b.armory.rounds<burstRounds||at>=r.ashore)return
 const run=p.turretRun
 if(lock){
   if(run&&at<run.until)return
   p.turretRun={index:i,start:at,until:at+driveMs,target:r.start,shift:lowerShift(b,at)}
   return
 }
 if(run?.index!==i||run.target!==r.start||!securityLoad(p,at).turret)return
 if(run.shift!=null&&run.shift!==lowerShift(b,at))return
 b.armory.rounds-=burstRounds
 b.stops.turret=(b.stops.turret||0)+1
 r.seen=r.hit=at;r.result='turret'
 return 'Súng máy · Xạ thủ thành dưới đã chặn một tên trên sông'
}
// Fire at identification. Resolve all lanes
// in time order across all lanes, including when only one round remains.
export function tickGuard(g,t=Date.now(),random,settle=false){
 const b=g.guard
 let event
 if(!b.raid){
   if(t<b.next)return
   startRaid(b,b.next,random??waveRandom(b,b.next))
   event='incoming'
 }
 const raid=b.raid,{raiders,sector}=raid
 secureBase(g,raid,t)
 const after=raid.checked??-Infinity,events=[]
 // An older version could have checked this wave past its new end.
 if(t<=after&&!raiders.every(r=>t>=raidEnd(r)))return
 for(const r of raiders){
   if(r.hit!=null||r.result)continue
   const add=(at,kind)=>{if(at>after&&at<=t&&at<=r.stop)events.push({at,kind,r})}
   add(r.start+3600,'drone')
   if(g.fleet?.flight&&r.ashore!=null)add(r.start+3800,'recon')
   if(g.power.turrets?.[postFor(sector)]&&r.ashore!=null){
     add(r.start+4000,'lock')
     add(r.start+4000+lockMs,'burst')
   }
   for(const delay of [5400,8900]){
     if(r.seen==null)add(r.start+delay,'detect')
   }
   // Older saves can contain a detected target still awaiting the old firing delay.
   if(r.seen!=null&&!r.checkedShot)add(Math.max(r.seen,after+1),'fire')
   add(gridContact(r),'grid')
   if(r.lane!==0)add(r.stop-7200,'release')
   add(r.stop,'stop')
 }
 for(const {at,kind,r} of events.sort((a,b)=>a.at-b.at)){
   if(r.hit!=null||r.result)continue
   if(kind==='drone'){
     if(intercept(g,sector,at)){
       r.hit=at;r.result='outpost'
       b.stops.outpost=(b.stops.outpost||0)+1
       event='Drone trạm '+bases[sector].name+' đã chặn một tên trên sông'
     }
     continue
   }
   if(kind==='recon'){
     syncPower(g,at)
     if(airCover(g,climber(raid,r,at),at)){
       r.hit=at;r.result='recon'
       b.stops.recon=(b.stops.recon||0)+1
       event='Drone của Minh đã chặn một tên trên sông'
     }
     continue
   }
   if(kind==='lock'||kind==='burst'){
     syncPower(g,at)
     event=operateTurret(g,raid,r,at,kind==='lock')??event
     continue
   }
   if(settle)syncPower(g,at)
   const light=securityLoad(g.power,at)
   let station=postFor(sector)
   // Before the northeast post was built its slope belonged to the east.
   if(station===3&&at<b.team[sentries[3]].joined)station=1
   const post=sentries[station],shift=stationDuty(b,post,at),onDuty=shift.active
   if(kind==='detect'||kind==='fire'){
     if(!onDuty||r.checkedShot)continue
     if(kind==='detect'&&at!==r.start+8900&&(shift.hungry||!light.lamps[station]))continue
     r.seen??=at
     r.checkedShot=true
     event=posts[post]+' báo có kẻ xâm nhập, chòi hết đạn'
     if(b.armory.watch>0&&at<r.stop){
       r.hit=at;r.result='tower';b.stops.tower++;b.armory.watch--
       event=posts[post]+' đã bắn hạ một tên'+(hitInWater(r)?' trên sông':'')
     }
   }else if(kind==='grid'){
     if(!light.fence)continue
     r.hit=at;r.result='wire';b.stops.wire++
     event=stopLabel.wire+' đã chặn một tên đang leo'
   }else if(kind==='release'){
     // Send one dog per open lane. Keep its route ID across reloads.
     const ready=handlers.filter(i=>canRelease(b,i,at)&&canRelease(b,i,r.stop))
     if(ready.length)r.responder=ready[(r.lane-1)%ready.length]
   }else{
     r.result=r.lane===0?'stakes':handlers.some(i=>canRelease(b,i,at))?'dogs':'cut'
     b.stops[r.result]=(b.stops[r.result]||0)+1
     event=stopLabel[r.result]+' đã chặn một tên'
   }
 }
 raid.checked=t
 const deadline=max(...raiders.map(raidEnd))
 const end=Number.isFinite(deadline)?deadline:t
 if(t<end)return event
 const reason=raiders.map(r=>r.result==='outpost'?'Drone '+bases[sector].name:r.result?stopLabel[r.result]:'Minh')
 const sank=raiders.filter(hitInWater).length
 const summary=[...new Set(reason)].map(s=>s+' ×'+reason.filter(k=>k===s).length).join(' · ')+
   (sank?' · Hạ trên sông ×'+sank:'')+
   (raid.scout?' · '+bases[sector].name+(raid.scout.spent?' chặn trinh sát':' hết đạn, đóng cổng'):'')
 if(!settle)log(g.life,sectors[sector].name+' · '+summary+'.')
 else b.lastReport=sectors[sector].name+' · '+summary+'.'
 b.raid=null
 // Space offline starts exactly 48 hours apart, independent of fight
 // length. Leaving in the middle of a fight still saves the full break.
 b.next=max(raiders[0]?.start??end,b.play?.last??0)+awayHours*HOUR
 if(b.play)b.play.next=end+7*minute+integer(waveRandom(b,end)()*(3*minute+1))
 return 'clear'
}
// Resume at the scheduled instant, not the time the app was reopened.
// Condense multiple missed raids into one journal entry to retain life events.
export function syncGuard(g,t=Date.now()){
 const b=g.guard
 if(!b.raid&&!(b.next<=t))return
 const previous=b.raid,rounds=b.armory.watch,stock=b.armory.rounds
 let cleared=0,event
 do{
   event=tickGuard(g,t,undefined,true)
   if(event==='clear')cleared++
   else break
 }while(b.next<=t)
 if(cleared){
   log(g.life,cleared===1?b.lastReport:
     'Đội gác đã xử lý '+cleared+' đợt, chòi nhà dùng '+(rounds-b.armory.watch)+' viên, súng máy dùng '+(stock-b.armory.rounds)+' viên. Đợt cuối ở '+b.lastReport,t)
   delete b.lastReport
 }
 return b.raid&&previous!==b.raid?'incoming':event
}
// The fast encounter clock runs only on the visible farm. A background
// simulation, including a kitchen catch-up, only ever sees the long clock.
// Persist the deadline through quick reloads and brief switches between apps.
export function patrolTick(g,t,visible){
 const b=g.guard
 if(!visible){
   if(b.play&&!b.play.away){
     b.play.last=t;b.play.away=true
     if(!b.raid)b.next=t+awayHours*HOUR
   }
   return syncGuard(g,t)
 }
 if(!b.play||t-b.play.last>minute){
   b.play={next:t+2*minute+integer(waveRandom(b,t)()*(2*minute+1))}
 }
 b.play.last=t;b.play.away=false
 // Use the last visible tick as a fallback when the OS kills the app
 // without delivering a visibilitychange or pagehide event.
 if(!b.raid&&b.play.next<=t)b.next=min(b.next,b.play.next)
 const event=syncGuard(g,t)
 if(!b.raid)b.next=t+awayHours*HOUR
 return event
}
export function shoot(g,kind,id,t=Date.now()){
 const b=g.guard
 if(!Number.isInteger(id)||id<0||!b.guns||b.ammo<1||t<b.ready)return false
 if(kind==='raider'){
   const r=b.raid?.raiders[id]
   if(!r||r.hit!=null||r.result||t<r.start||t>=r.stop)return false
   r.hit=t;b.repelled++
 }else if(kind==='zombie'){
   if(!horde[id]||b.down[id]>t)return false
   b.down[id]=t+300000;b.zombies++
 }else return false
 b.ammo--;b.ready=t+(b.guns>1?280:560)
 return true
}

// The escort scope only accepts walkers still chasing the courier in
// this shot. All three views share the existing ammo and cooldown ledger.
export function escortTarget(drop,id){
 if(!['approach','return'].includes(drop?.phase))return false
 const i=drop.phase==='return'?drop.winner:leading(drop)
 return i>=0&&drop.pursuit?.actors[id]?.target===i
}
export function coverShot(g,id,t=Date.now()){
 if(!escortTarget(g.drop,id)||!shoot(g,'zombie',id,t))return false
 const d=g.drop,r=d.runners[d.pursuit.actors[id].target]
 r.pressure=max(0,r.pressure-1)
 delete d.pursuit.actors[id]
 return true
}

// Workers take a different shift every 24 seconds. Shuffle by garden, camp
// and block to keep the same scene on reload, also while the app is closed.
// The first worker stays at the local workbench. The runner uses the
// open aisle to its right, clear of the workbench, story prop and dispatch.
import {territories} from './territories.js'
const shared=[
 ['Đưa phần ăn cho người gác','buns',0,2],
 ['Kiểm tra chốt cổng','hammer',1,3],
 ['Chuẩn bị thùng trao đổi','box',0,3],
 ['Đổi ca trực đèn','lantern',2,1]
]
const shifts=[
 [
  ['Dọn cơm cho hai cháu','plate',2,1],['Bưng bánh mới ra lò','buns',0,3],
  ['Thu bát sau bữa cơm','plate',3,0],['Dạy con đọc sách','novel',2,1],
  ['Chép tên người mất tích','page',0,1],['Gom củi cho bếp sáng','kindling',3,0],
  ['Gói cơm cho đội tìm người','box',4,2],['Mang cháo xuống điểm hẹn','pail',0,2]
 ],[
  ['Lấy mẫu nước đầu nguồn','pail',1,0],['Đổi dải vải dẫn đường','yarn',0,3],
  ['Ghi mực nước trong bể','page',1,4],['Kiểm tra chân thang gác','hammer',2,0],
  ['Dò khói phía rừng thông','binoculars',3,1],['Chuyển cọc đánh dấu lối','logs',0,2],
  ['Thử đèn báo sương','lantern',1,3],['Mang bản đồ cho đội rừng','page',0,2]
 ],[
  ['Lắp bánh răng vào tời','gear',0,1],['Thử máy phát dự phòng','hammer',1,4],
  ['Tháo phụ tùng xe tải','gear',3,0],['Đếm số đạn còn lại','page',2,1],
  ['Chuyển thùng ốc vít','box',3,1],['Tìm chỗ rò dầu dưới gầm xe','lantern',1,0],
  ['Chọn ván gia cố cổng','logs',0,2],['Tráng xô đựng dầu máy','pail',2,4]
 ],[
  ['Khử trùng cáng trước ca','pail',0,1],['Chia thuốc theo giường','medkit',1,0],
  ['Cập nhật sổ trực trạm','novel',0,4],['Chuyển gạc cho đội cứu hộ','box',0,2],
  ['Đun nước rửa dụng cụ','pail',1,4],['Mang súp cho người bệnh','plate',2,1],
  ['Soạn túi sơ cứu dã ngoại','medkit',3,0],['Bàn giao phiếu chuyển trạm','page',0,3]
 ],[
  ['Ghi tên người mất liên lạc','page',3,0],['Kiểm tra khóa cổng tháp','gear',0,1],
  ['Kiểm tra đèn trên cột sóng','binoculars',2,1],['Ghi vết chân quanh đèo','novel',1,0],
  ['Căng lại dây néo ăng-ten','hammer',4,3],['Đưa thư qua sông Mây','box',0,2],
  ['Đọc mã đèn từ đồi phía bắc','lantern',1,3],['Bàn giao sổ tìm kiếm','novel',0,3]
 ]
].map(list=>list.concat(shared))
export function campWork(g,i,t=Date.now()){
 const tasks=shifts[i]
 const shift=t/24000+i*.197,slot=integer(shift),u=shift-slot
 let seed=(g.guard.seed+Math.imul(i+1,2654435761)+Math.imul(integer(slot/tasks.length),2246822519))>>>0
 const order=tasks.slice()
 for(let j=order.length-1;j>0;j--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const k=integer(seed/4294967296*(j+1))
   ;[order[k],order[j]]=[order[j],order[k]]
 }
 const [label,prop,from,to]=order[slot%tasks.length]
 // Leave and return to the common meeting point between jobs.
 const stops=territories[i].stops
 const path=[stops[4],stops[from],stops[to],stops[from],stops[to],stops[4]]
 const j=integer(u*5),[a,b]=path[j],[c,d]=path[j+1],p=clamp((u*5-j)*1.32)
 const work=p===1&&j<4
 return {label,prop,x:a+(c-a)*p,z:b+(d-b)*p,yaw:Math.atan2(c-a,d-b),
   step:work?0:sin(p*17)*.71,bob:work?.076*sin(t*.013):.021*sin(p*34),work}
}
