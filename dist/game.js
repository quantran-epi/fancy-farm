import {timeLeft} from './decision-time.js'
import {advanceBreach} from './breakout.js'
import {advanceSortie} from './sortie.js'
import {reliefFocus,reliefStatus,resumePickup} from './relief-scene.js'
import {convoyPose,convoyStatus} from './convoys.js'
import {fairSite,fairTravelers,fairStatus} from './fair.js'
import {resident,peacefulRoutes} from './valley-days.js'
import {operationDeadline,choicesAt,commandPanel,deploy,medevac,surveyDistricts,sendRecon,withdraw} from './operations.js'
import {atFoot,agree,negotiation} from './diplomacy.js'
import {syncConflict} from './conflict.js'
import {districts} from './frontier.js'
import {truckTransform} from './atlas.js'
import {teamAt,teamName,totalCrew} from './teams.js'
import {frontPanel} from './front-panel.js'
import {launchDrone,steerDrone,aimCamera,climbDrone,returnReserve,recall,hover,flyTo} from './flight.js'
import {fleetPanel,flightHUD,updateHUD,chartPoint} from './drone-panel.js'
import {syncRescue,guestRequest,dispatchRescue,destination,headcount} from './rescue.js'
import {requestCard,rescueBoard,dutyRoster,fenceReport} from './rescue-panel.js'
import {bases} from './outpost-sites.js'
import {equipment,stationSize,orders as baseOrders,syncOutposts,issueOrder,fieldState} from './outposts.js'
import {robberyStatus} from './raids.js'
import {gang,raidingPair,parties} from './camp-people.js'
import {syncOutside,waiting,turnAway} from './outsiders.js'
import {starlight} from './stars.js'
import {lodge,mill,lake,west,east} from './yard-plan.js'
import {callBlock,rallyState,fieldOrder} from './rally.js'
import {personalOrders,focusWatch} from './crew-orders.js'
import {crewBoard} from './crew-board.js'
import {offDuty,sitDown,nextWatch,replacement} from './crew.js'
import {incident,settleSignal} from './incidents.js'
import {signalPanel,signalClock} from './signal-view.js'
import {farmOutlook} from './provisions.js'
import {fieldPanels} from './field-panel.js'
import {previewOrder,sendKien,settleErrand,useSupplies,supplies,missionState,tripTime} from './errands.js'
import {choices as menuChoices,orderDish,storePlate,setService,pauseChef,resumeChef} from './kitchen.js'
import {provisions} from './mess.js'
import {enlist,orderSteward,cancelOrder} from './steward.js'
import {chefId,chefStatus,chefShift,roomStatus,offerCoffee} from './chef.js'
import {roster,householdRadio,stewardPost,callName,assignment,reportFrom,reportText,staffProgress} from './intercom.js'
import {bodyguardPost,household,accompanying,accompany} from './household.js'
import {activeOrder,onWatch,sentries,posts,guards,partner,slotOf,duty,isHandler,rationPlan,coverage,member} from './watch.js'
import {rearm} from './armory.js'
import {careList,meatDecision,attention,gatherAtPen} from './care.js'
import {alerts,storeBatches,reserveCard} from './domain.js'
import {sections,activities,trailTo,switcher,shortcut,sectionState} from './sheets.js'
import {cardPosition,flightPath} from './bed.js'
import {percent,whText,powerReadout,powerControls,lightingControls,turretControls} from './electric-panel.js'
import {syncPower,meter,switchBeam,machineWatts,hydroWatts,capacityWh,cycleLight,switchAll,useRadio} from './power.js'
import {storeX,storeZ,shelves,shelfStock,fridgeStock,storageFor} from './warehouse.js'
import {setupPwa,installSteps} from './pwa.js'
import {answers,decide,episodes,finale} from './nightbus.js'
import {cast as campActors,observedTask} from './camp-cast.js'
import {herds,pondId,herdJob,syncFlocks} from './herds.js'
import {categories,findRecipes,sourceFor} from './cookbook.js'
import {species,fishIds,fishCount,chooseFish,landFish,rarity,period,weightText} from './lake.js'
import {flexibleFish,ingredients} from './catalog.js'
import {appointment,countdown,climate,skyForecast,isRain,seasons,dateText,OFFSET,remaining,minuteOf,HOUR,DAY} from './climate.js'
import {newGame,rolling} from './salon.js'
import {terraceOrder} from './terrace.js'
import {gyroTurn,quietView} from './minh-view.js'
import {atmosphere} from './ambience.js'
import {channels,request} from './radio.js'
import {raidStatus,patrolTick,sectors,syncGuard,postFor,burstRounds,switchTurret} from './defense.js'
import {runnerPosition,leading,bus,camps,count,capacity,quote,receipt,dispatch,pack,release,syncDelivery} from './valley.js'
import {syncLife,log,dayOf,warm,fresh,revisit,petGames,withPet,meals,isDrink,rituals,can,clockText,stopActivity,sleeping,elapsed} from './life.js'
import {brief,planWork,advanceWork} from './work.js'
import * as World from './world.js'
import {coastViews,riverView} from './coast.js'
import {scenicOverlooks} from './landscape.js'
import {appleSeason,produce,machines,migrate,restoreMode,duration,station,items,seeds,crafts,modes,start,available,recipeNeeds,recipeIndex,grow,harvestPlan} from './farm.js'
const $=s=>document.getElementById(s),now=Date.now
const pad=n=>String(n).padStart(2,'0')
const icon=id=>String(id).startsWith('item')?'<i aria-hidden="true" class="art harvestIcon" style="background-image:var(--'+id+')"></i>':typeof id==='number'?'<i aria-hidden="true" class="art i'+id+'"></i>':'<span class="emoji" aria-hidden="true">'+id+'</span>'
const itemIcon=i=>seeds.includes(+i)||(+i>=9&&+i!==16)?'item'+i:items[i][1]
const btn=(label,a,extra='',disabled=false)=>'<button class="btn '+extra+'" data-a="'+a+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const row=(ico,name,desc,action='')=>'<div class="row">'+icon(ico)+'<div><strong>'+name+'</strong>'+(desc?'<small>'+desc+'</small>':'')+'</div>'+action+'</div>'
const note=s=>'<div class="note">'+s+'</div>',wide=(s,a,alt=false)=>btn(s,a,'wide'+(alt?' alt':''))
const tile=(ic,label,small,a)=>'<button class="tile" data-a="'+a+'">'+icon(ic)+'<strong>'+label+'</strong><small>'+small+'</small></button>'
const grid=html=>'<div class="grid">'+html+'</div>'
function reqText(req,stock=false,any=false){
 return Object.entries(req).map(([k,n])=>{
   const mixed=any&&k==='9'&&g.inv[9]<n
   const have=mixed?fishCount(g):g.inv[k]
   const name=mixed?'Cá bất kỳ':items[k][0]
   return '<span style="color:'+(stock?(have>=n?'#438319':'#b0441a'):'inherit')+'">'+name+' '+(stock?have+'/':'× ')+n+'</span>'
 }).join(' · ')
}
let transient=false
function read(key,fallback){try{return JSON.parse(localStorage.getItem('nang-v1-'+key))??fallback}catch{return fallback}}
function write(k,v){try{localStorage.setItem('nang-v1-'+k,JSON.stringify(v))}catch{transient=true}}
const pref=read('settings',{sound:true,mode:0})
const previous=read(pref.mode,null)
delete pref.record;delete pref.clock;delete pref.weather
const g=migrate(previous??start(pref.mode))
pref.quality??=1;World.quality(pref.quality)
let focusMachine=0,indoors=false,ambient
pref.ambient??=true
pref.calm??=true
// A sensor session starts only from a button press, including on iOS.
pref.tilt=false
let lastTilt=0,tiltTimer
function tiltSample(e){
 const prev=lastTilt
 lastTilt=e.timeStamp
 if(!pref.tilt||!active||panel||document.hidden||stale||!e.rotationRate)return
 const angles=gyroTurn(e.rotationRate,screen.orientation?.angle??window.orientation??0,e.timeStamp-prev)
 if(angles)World.lean(...angles)
}
function stopTilt(){
 pref.tilt=false;lastTilt=0;clearTimeout(tiltTimer)
 window.removeEventListener('devicemotion',tiltSample)
}
async function toggleTilt(){
 if(pref.tilt)stopTilt()
 else try{
   const sensor=window.DeviceMotionEvent
   if(!sensor||sensor.requestPermission&&await sensor.requestPermission()!=='granted')
     return toast('Chưa dùng được cảm biến. Cậu vẫn có thể vuốt để nhìn quanh.')
   pref.tilt=true
   window.addEventListener('devicemotion',tiltSample)
   tiltTimer=setTimeout(()=>{
     if(lastTilt)return
     stopTilt()
     if(panel==='settings')show('settings',true)
     toast('Máy chưa gửi tín hiệu. Vuốt để nhìn quanh nhé.')
   },3200)
 }catch{stopTilt();toast('Trình duyệt chưa cho dùng cảm biến.')}
 if(panel==='settings')show('settings',true)
}
function syncAir(){ambient?.(pref.ambient&&!stale&&!document.hidden,indoors,warm(g.life),sky)}
function unlock(){
 if(!pref.ambient&&!pref.sound)return
 try{
   ctx??=new AudioContext()
   if(ctx.state==='suspended')ctx.resume()
   ambient??=atmosphere(ctx)
   World.hear(ambient)
   syncAir()
 }catch{}
}
document.addEventListener('pointerdown',unlock,{once:true})
let panel='',trail=[],selected=-1,sky=0,fishing=null,weatherKey='',toastTimer,ctx,active=true
let stale=false
const app=setupPwa(window,()=>{
 if(!stale&&(panel==='settings'||panel==='install'))show(panel,true)
})
const offlineText={
 loading:'Đang tải để chơi ngoại tuyến…',ready:'Sẵn sàng chơi ngoại tuyến',
 failed:'Chưa tải đủ dữ liệu ngoại tuyến',unsupported:'Không hỗ trợ chơi ngoại tuyến'
}
function appRow(){
 const label=app.installed?'Đã cài ứng dụng':'Cài ứng dụng'
 const action=app.hasUpdate?'Bản mới':app.installed?'Chi tiết':app.canPrompt?'Cài ngay':'Cách cài'
 return '<div class="row appRow"><img src="app-192.png" alt="" width="48" height="48"><div><strong>'+label+
   '</strong><small>'+offlineText[app.offline]+'</small></div>'+
   btn(action,app.canPrompt&&!app.hasUpdate?'installNow':'install','',app.busy)+'</div>'
}
function installPanel(){
 const guide=app.installed?'':app.canPrompt?wide('Cài Last Survival','installNow'):
   '<ol class="appGuide">'+installSteps(navigator).map(step=>'<li>'+step+'</li>').join('')+'</ol>'
 const retry=app.offline==='failed'?wide('Thử tải lại','cacheRetry',true):''
 const update=app.hasUpdate?wide('Lưu và mở bản mới','updateApp'):''
 return '<div class="appIntro"><img src="app-192.png" width="72" height="72" alt=""><div><strong>Last Survival</strong>'+
   '<small>'+(app.installed?'Đã cài đặt trên thiết bị này':'Mở game từ biểu tượng ngôi nhà')+'</small></div></div>'+
   guide+update+'<h2>Chơi khi không có mạng</h2>'+note(offlineText[app.offline])+retry+
   '<p>Tiến độ lưu trên thiết bị này. Hãy dùng cùng một địa chỉ chơi và tránh xóa dữ liệu trang web.</p>'
}
async function installApp(){
 save()
 if(stale)return
 const result=await app.install()
 if(result==='installed'||app.installed)return toast('Đã cài Last Survival')
 if(result==='accepted')return toast('Đã gửi yêu cầu cài đặt')
 if(panel==='settings'||panel==='install')show('install',panel==='install')
}
function newerSave(){
 const copy=read(g.mode,null)
 return copy&&copy.revision&&(copy.revision!==g.revision)
}
function pauseOldTab(){
 if(stale)return
 silence()
 stale=true;active=false;fishing=null;$('veil').dataset.panel='stale'
 if(outing)leave()
 $('hud').hidden=false;$('unhide').hidden=true
 $('veil').hidden=false;$('hud').inert=true
 $('searchBox').hidden=true
 $('sheetTop').hidden=true
 $('sheetTabs').hidden=true
 $('title').textContent='Tiến độ mới ở thẻ khác'
 $('headingIcon').innerHTML=icon(8)
 $('content').innerHTML='<p>Thẻ này đã dừng lưu để bảo vệ nông trại. Mở lại bản vừa lưu để tiếp tục chơi tại đây.</p>'+wide('Mở bản mới nhất','refresh')
 $('back').hidden=true
 document.querySelector('.close').hidden=true
 syncAir()
}
// Migration runs in memory before the model pack is validated. Closing a
// loading or failed tab must leave the last playable save untouched.
let worldReady=false
function save(){
 if(stale||!worldReady)return
 if(newerSave()){pauseOldTab();return}
 g.revision=Date.now()+'-'+Math.random().toString(36).slice(2)
 write(g.mode,g);write('settings',pref)
}
window.addEventListener('storage',e=>{
 if(e.key==='nang-v1-'+g.mode&&newerSave())pauseOldTab()
})

function ping(gain=false){
 if(!pref.sound)return
 try{
  if(!ctx)unlock()
  const tone=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime
  tone.type='sine';tone.frequency.setValueAtTime(gain?465:315,t);tone.frequency.exponentialRampToValueAtTime(gain?1060:570,t+.087)
  vol.gain.setValueAtTime(.064,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.13);tone.connect(vol).connect(ctx.destination);tone.start();tone.stop(t+.14)
 }catch{}
}
function toast(msg){$('toast').innerHTML=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,msg.length>46?4900:2300)}
function gain(text,x,y){
 ping(true);const el=document.createElement('div');el.className='gain';el.innerText=text;el.style.left=World.clamp(x,85,innerWidth-85)+'px';el.style.top=Math.max(128,y)+'px'
 document.body.append(el);setTimeout(()=>el.remove(),1150)
}
// Opt-in narration uses a Vietnamese voice installed on this device only.
let reading=null
function localVoice(){
 if(!pref.sound||!window.SpeechSynthesisUtterance)return
 return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^vi([-_]|$)/i.test(v.lang))
}
function silence(){
 if(!reading)return
 reading=null
 window.speechSynthesis.cancel()
}
function readReport(i,t){
 const stop=reading?.id===i
 silence()
 const report=reportText(g,i,t,true),voice=localVoice()
 if(!stop&&voice&&report){
   const line=new SpeechSynthesisUtterance(callName(i)+'. '+report)
   line.voice=voice;line.lang=voice.lang
   reading={id:i,line}
   line.onend=line.onerror=()=>{if(reading?.line===line)reading=null}
   window.speechSynthesis.speak(line)
 }
 show('contact',true)
}
function close(){silence();World.markPlot(-1);trail=[];panel='';fishing=null;$('veil').hidden=true;$('hud').inert=false;$('content').innerHTML='';$('toast').hidden=true}
function powerBadge(){
 const {wh,draw,net}=meter(g),cut=g.power.cut,all=g.power.lights.every(Boolean)
 $('charge').textContent=percent(wh)+'%'
 $('energy').classList.toggle('flat',cut||wh<capacityWh*.1)
 $('energy').title='Bảng điện · '+whText(wh)+' · Đang dùng '+draw+' W'
 $('flow').textContent=cut?'!':net<0?'↓':net>0&&wh<capacityWh?'↑':''
 const b=$('master')
 b.setAttribute('aria-label',b.title=all?'Tắt tất cả đèn':'Bật tất cả đèn')
 b.classList.toggle('lit',!cut&&g.power.lights.some(Boolean))
 b.disabled=cut&&!all
}
const sheets=sectionState()
const link=(image,label,action,hint)=>shortcut(icon(image),label,action,hint)
function mainUI(){
 powerBadge()
 $('hunger').textContent=Math.round(g.life.hunger)+'%'
 $('rest').textContent=Math.round(g.life.rest)+'%'
 $('joyfill').style.width=g.life.joy+'%'
 $('joytxt').textContent='♥ '+Math.round(g.life.joy)+'%'

}
function update(rebuild=false){
 save();World.sync(rebuild);mainUI()
}
let air=climate(now())
let lastSave=0
document.addEventListener('visibilitychange',()=>{if(stale||!worldReady)return;syncOutside(g,now(),false);time();deliveryTick(!document.hidden);syncAir();if(document.hidden){silence();save()}})
let arrival
function time(){
 const t=now(),l=g.life
 const q=g.guard.rally
 const meeting=q&&t<q.until,arrived=meeting&&t>=q.inbound.end&&t<q.leave
 const quick=$('quickCall')
 quick.classList.toggle('receiving',!!meeting)
 quick.classList.toggle('waiting',!!arrived)
 const title=meeting?callName(q.id)+' · '+rallyState(g.guard,q.id,t):'Gọi đội qua bộ đàm'
 if(quick.title!==title){quick.title=title;quick.setAttribute('aria-label',title)}
 if(q&&t>=q.inbound.end&&t<q.leave&&arrival!==q.at&&!document.hidden&&!panel&&!outing){
   arrival=q.at
   toast(callName(q.id)+' đã đến '+(q.goal.indoor?'trong nhà.':'điểm hẹn.'))
 }
 const trip=g.rescue.job
 if(syncRescue(g,t,!document.hidden)){
   save()
   if(trip&&!g.rescue.job){
     if(panel==='supplies')show('supplies',true)
   }
 }
 syncOutside(g,t,!document.hidden)
 const prior=g.frontier.battle,chapter=g.frontier.thread,serial=g.frontier.society?.serial
 if(!document.hidden&&surveyDistricts(g,t))save()
 syncConflict(g,t,!document.hidden)
 if(prior!==g.frontier.battle||chapter!==g.frontier.thread||serial!==g.frontier.society?.serial)save()
 const raid=g.outside.raid
 const lit=warm(l)
 if(settleSignal(g,t))save()
 if(settleErrand(g,t)){
   save()
   if(panel==='supplies')show('supplies',true)
   if(outing==='rim'&&rimIndex===bodyguardPost)rimStatus()
 }
 const oldPlate=g.estate?.kitchen?.plate?.at,table=g.life.plate+'|'+g.life.cup
 const changed=enlist(g,t)
 const stocked=storeBatches(g,t)
 syncLife(g,t)
 const kitchen=g.estate.kitchen
 if(changed||stocked){
   save();World.sync(indoors&&oldPlate!==kitchen.plate?.at||stocked||indoors&&table!==g.life.plate+'|'+g.life.cup)
 }
 syncFlocks(g,t);grow(g,t)
 const wasCut=g.power.cut
 patrol(t)
 syncOutposts(g,t)
 useRadio(g,!document.hidden&&radioPanels.includes(panel),t)
 if(g.power.cut!==wasCut){
   weatherKey=''
   if(g.power.cut)$('incoming').hidden=true
   if(['cookbook','detail'].includes(panel))show(panel,true)
   save()
 }
 broadcast(t)
 if(outing==='drone'&&!stale){
   if(!g.fleet.flight)endFlight()
   else if(g.fleet.flight.dockAt&&panel==='airMap'){close();toast('Drone đang tự về mái kho')}
 }
 if(outing==='hydro')$('hydroLoad').textContent=hydroLoad()
 if(outing==='gun')$('gunStatus').textContent=gunStatus()
 if(outing==='rim'&&rimIndex>=0){
   if(offDuty(g,rimIndex,t)){
     // Keep the same camera and hand the radio over to the new shift.
     if(guards.includes(rimIndex)){rimIndex=replacement(g,rimIndex,t);rimStatus()}
     else surveyRim(replacement(g,rimIndex,t))
   }
   else if($('postStatus'))$('postStatus').textContent=postStatus(rimIndex,t)
 }
 if(outing==='relief'){
   const j=g.rescue.job
   if(!j||j.start!==trackingJob){
     leave()
     toast('Đội đã về trạm'+(trip?.outcome?' · '+trip.outcome:trip&&supplies(trip.reward)?' · '+supplies(trip.reward):''))
   }else{
     if((watchingWing||j.support||j.aborted)&&(!j.support||t>=j.support.end)){
       if(watchingWing)watchRelief(j)
       $('outing').querySelector('[data-a="switchPickup"]')?.remove()
     }
     $('reliefStatus').textContent=teamStatus(j,t)
     const recall=$('recallTeam')
     if(recall)recall.hidden=j.aborted||t>=j.back||t>=j.collectAt
     if(j.contact&&t>=j.back&&!$('switchTeam').hidden){
       if(watchingSite)watchRelief(j)
       $('switchTeam').hidden=true
     }
   }
 }
 if(outing==='outpost')$('baseStatus').textContent=baseStatus(viewedBase)
 if(outing==='signal')signalTick(t)
 if(outing==='robbery'){
   const status=$('raidStatus')
   if(raid&&+status.dataset.id!==raid.id)watchGang()
   else status.textContent=robberyStatus(g.outside)
 }
 if(outing==='envoy'&&!atFoot(g,t))leave()
 if(outing==='front'||outing==='camp'){
   const i=outing==='front'?viewedDistrict:campIndex
   const status=groupType(i)
   if(outing==='camp'){
     const button=$('outing').querySelector('button[data-focus]')
     const [title,code]=campAction(i,t)
     if(button&&button.dataset.a!==code){
       button.textContent=title;button.dataset.a=code
     }
   }
   if($('campKind').textContent!==status)$('campKind').textContent=status
 }
 if(outing==='convoy'){
   const c=activeConvoy(convoyId)
   if(c)$('convoyState').textContent=convoyStatus(c,t)
   else if(g.frontier.convoys?.some(v=>v.home===convoyHome))watchConvoy(g.frontier.convoys.find(v=>v.home===convoyHome).id)
   else frontLook(convoyDest)
 }
 if((outing==='fair'||outing==='fairWalk')&&!peacefulRoutes(g.frontier,t))leave()
 if(outing==='fair'||outing==='fairWalk'){
   const guests=fairTravelers(g.frontier,t)
   if(outing==='fair')$('fairState').textContent=marketCount(guests)
   else{
     const p=guests.find(v=>v.id===followGuest)
     if(!p)watchFair()
     else $('walkState').textContent=fairStatus(p)
   }
 }
 if(outing==='member'){
   const badge=$('memberTask'),town=g.frontier.towns[campIndex]
   const p=town.list[Number(badge.dataset.slot)]
   if(p?.id!==Number(badge.dataset.person)||p?.action===10)scout(campIndex)
   else if(p.action===15&&peacefulRoutes(g.frontier,t))watchGuest(p.id)
   else badge.textContent=observedTask(g,campIndex,Number(badge.dataset.slot),t)
 }
 if(outing==='visitor'&&!waiting(g,t))leave()
 if(panel==='visitor'&&!document.querySelector('#veil button:active'))show('visitor',true)
 if(panel==='confirm'&&pending?.id!==waiting(g,t)?.id){pending=null;goBack()}
 if(outing==='patrol'){
   const courier=g.outside.visit?.order.i===campIndex
   $('patrolName').textContent=courier?'Người đưa tin':camps[campIndex].name
   $('patrolState').textContent=observedTask(g,campIndex,courier?1:0,t)
 }
 if(outing==='aim')$('scopeStock').textContent=guardStock()
 if(outing==='aim'&&targetKind==='zombie'){
   const title='Bờ ngoài · '+World.population(t)+' con'
   const el=$('outing').querySelector('strong')
   if(el.textContent!==title)el.textContent=title
 }
 if(outing==='suite'){
   const label=$('suiteStatus'),text=roomStatus(t)
   if(label.textContent!==text)label.textContent=text
 }
 if(outing==='armory'&&rackWatch!==g.guard.armory.watch)openRacks(rackIndex)
 if(outing==='lodge'&&!panel)roomStrip(t)
 if(outing==='routine')routineStatus(t)
 if(outing==='stewardView')$('staffState').textContent=staffStatus(t)
 if(t-lastSave>10000){lastSave=t;save()}
 if(lit!==warm(l))World.sync(true)
 mainUI()
 air=climate(t)
 const {minutes,night,dusk,season}=air
 sky=air.sky
 if(minutes!==weatherKey){
  weatherKey=minutes
  $('day').textContent=air.date+' · '+seasons[season]
  $('time').textContent=air.clock
  $('sky').textContent=starlight(night,sky)>.3?'🌌':air.icon
  $('sky').className='weatherIcon'
  document.body.classList.toggle('night',night>.37)
  document.body.classList.toggle('rain',isRain(sky))
  document.body.dataset.season=season
  World.weather(night,sky,dusk,t)
  if(panel==='weather')show(panel,true)
 }
 syncAir()
}
const progress=f=>'<div class="progressbar"><div style="width:'+Math.min(100,Math.max(0,100*f))+'%"></div></div>'
const spots={
 bed:['Giường cạnh cửa sổ','🛏️',['sleep','nap'],'Minh ngủ đến khi bạn bấm Thức dậy. Một giờ thực hồi 12,5% sức lực, kể cả lúc đóng trò chơi.'],
 sofa:['Nghỉ ngơi','🛋️',['nap','sleep','novel'],''],
 hearth:['Lò sưởi','🔥',[],''],
 dog:['Bắp','🐕',['dog','dogPaw','dogBall','dogSpin','dogTreat'],''],
 pet:['Miso','🐈',['pet','yarn','feather','treat'],''],
 wood:['Rừng thông','🌲',[],'Tâm thu gom cành khô cho lò sưởi khi cần.'],
 book:['Kệ sách','📚',['novel'],'Một cuốn truyện kẹp giữa những sổ tay làm vườn.'],
 wash:['Bồn rửa','🫧',['tidy'],''],
 meal:['Ăn uống','🍽️',[],''],
}
function needs(){
 const l=g.life
 return ['No bụng','Sức lực','Niềm vui'].map((label,i)=>{
  const v=Math.round([l.hunger,l.rest,l.joy][i])
  return row([15,'💤','💛'][i],label+' · '+v+'%',progress(v/100),btn(['Ăn uống','Nghỉ ngơi','Tìm Miso'][i],['meal','sofa','pet'][i],'alt'))
 }).join('')
}
function ritual(key){
 const [ic,label,desc]=rituals[key],l=g.life
 const again=revisit(l,key),allowed=again||can(g,key)
 const used=!fresh(l,key)&&!['sleep','nap','flame','tidy'].includes(key)
 const reason=used?(key==='coffee'?'Đã uống':'Mai nhé'):key==='flame'?(l.wood?'Đủ ấm':'Hết củi'):key==='coffee'?'Hết sữa':key==='dogTreat'?'Hết bánh':key==='treat'?'Hết cá':'Đã sạch'
 const fish=key==='treat'?chooseFish(g,1):null
 const hint=key==='coffee'?' · có '+g.inv[7]:key==='dogTreat'?' · có '+g.inv[10]:key==='treat'?fish?' · '+items[Object.keys(fish)[0]][0]:' · Hết cá':''
 return row(ic,label,again?(key==='novel'?'Đọc lại trang đang mở':'Đã được cộng niềm vui hôm nay'):desc+hint,btn(allowed?petGames.includes(key)?'Chơi':({sleep:'Đi ngủ',nap:'Nghỉ',novel:'Đọc',pet:'Vuốt ve',dog:'Xoa đầu',dogTreat:'Cho ăn',wood:'Gom củi',coffee:'Uống',treat:'Cho ăn',flame:'Nhóm lửa',tidy:'Rửa'})[key]:reason,'do-'+key,'',!allowed))
}
function corner(name){
 let [title,ic,keys,intro]=spots[name],l=g.life,after=''
 if(name==='sofa')intro='Sức lực '+Math.round(l.rest)+'% · Niềm vui '+Math.round(l.joy)+'%'
 if(name==='hearth')intro='Còn '+l.wood+' củi · '+(warm(l)?'Lửa cháy đến '+clockText(l.fire)+'. Khi ấm, Minh thấy vui hơn.':'Lò đã nguội.')
 if(name==='hearth')after=btn('Nhờ Tâm nhóm lửa','warmHouse','wide',!can(g,'flame'))
 if(name==='pet')intro='Thân thiết '+l.bond+' ♥ · '+(l.bond>=9?'Miso cuộn tròn sát bên Minh.':l.bond>=4?'Miso nhận ra tiếng chân của Minh.':'Một chú mèo mướp vàng đi lạc đã chọn ở lại.')
 if(name==='wash')intro=l.cup||l.plate!=null?'Trên bàn còn '+[l.cup?'tách cà phê':'',l.plate!=null?'đĩa '+items[l.plate][0].toLowerCase():''].filter(Boolean).join(' và ')+'.':'Bát đĩa đã xếp gọn vào tủ.'
 if(name==='pet'&&!fishCount(g))after=link(13,'Câu cá cho Miso','fish')
 if(name==='dog'){
   intro='Thân thiết '+l.dogBond+' ♥ · '+(l.dogBond>=5?'Bắp đã quen hơi Minh, thấy bạn là quẫy đuôi.':'Chú chó vàng đeo khăn xanh thích được xoa đầu.')
   if(!g.inv[10])after=link(16,'Xem bánh mì','detail-0')
 }
 if(name==='meal'){
   intro='No bụng '+Math.round(l.hunger)+'% · Sức lực '+Math.round(l.rest)+'%'
   const dishes=Object.keys(meals).reverse().filter(id=>g.inv[id]>0)
   const food=dishes.map(i=>row(itemIcon(i),items[i][0]+' × '+g.inv[i],'+'+meals[i]+' no bụng',
     l.hunger>=99.5?'':btn(isDrink(+i)?'Uống':'Ăn','eat-'+i))).join('')
   const tidy=l.cup||l.plate!=null?'<small>Tâm sẽ dọn bàn trong lượt tiếp theo.</small>':''
   return [title,ic,note(l.hunger>=99.5?'Minh đã no':intro)+plateCard()+tidy+
     (food||note('Chưa có đồ ăn trong tủ lạnh.'))+ritual('coffee')+commonMeal(now())]
 }
 return [title,ic,note(intro)+keys.map(ritual).join('')+after]
}
function scene(inside,reset=true,restore=false){
 close()
 if(restore||inside!==indoors){
   document.body.classList.remove('asleep')
   indoors=inside;weatherKey='';selected=-1
   document.body.classList.toggle('inside',inside)
   World.enter(inside,restore)
 }
 if(reset)World.go()
 mainUI()
}
// The packed box belongs to the save. Walking, camera and rod animation
// are local to this view. A restored box never debits the pantry twice.
let deal='gift',cargo={},outing='',outingTime=0,biteAt=0
const labelDrop=()=>g.drop?'Theo dõi tiếp tế':'Duyệt tiếp tế'
const guardStock=()=>g.guard.armory.watch+' viên tại chòi'
const raidLabel={
 crossing:'Đang vượt sông',landing:'Đang lên bờ',climbing:'Đang leo dây',
 grid:'Lưới điện chặn kẻ leo thành',ledge:'Kẻ đột nhập đang bám mép thành dưới',landed:'Kẻ đột nhập đã ngã xuống bờ',
 falling:'Kẻ đột nhập đang rơi…',sinking:'Mục tiêu đang chìm dưới sông',clear:'Đợt đột nhập đã kết thúc'
}
const breach=()=>g.guard.raid?sectors[g.guard.raid.sector].name:''
let pickedTeams=null
let opTarget=0,opKind=0,opUntil=0,viewedDistrict=0,targetKind='',campIndex=0,lastRaidState=''
const staffLink=()=>link('👒','Quản gia Tâm','steward',staffStatus(now()))
const staffStatus=t=>staffProgress(g,t)
function plateCard(){
 const plate=g.estate?.kitchen?.plate
 if(!plate)return ''
 const {at,id}=plate,full=g.life.hunger>=99.5
 if(plate.serving!=null)return row(itemIcon(id),items[id][0],'“Thưa lão đại, mời dùng bữa ạ!” · Mai')
 return row(itemIcon(id),items[id][0]+' · '+clockText(minuteOf(at)),'“Lão đại, mời dùng bữa ạ!” · Mai')+
   '<div class="choices">'+btn(full?'Minh đã no':'Đến bàn ăn','plated-'+at,'',full)+btn('Nhờ Mai cất món','keepDish-'+at,'alt',g.power.cut)+'</div>'
}
function chefMenu(t){
 const phase=chefShift(t),k=g.estate.kitchen
 const p=k.pot,job=p&&g.queues[p.machine][0]
 const eta=p?Math.max(p.due,p.ready?0:(job?.end||t)+8000):k.due
 const automatic=k.autoServe!==false,last=k.lastService
 const service=row('🍽️',automatic?'Mai tự phục vụ · Bật':'Minh tự chọn giờ ăn',
   (automatic?'Khi Minh rảnh và độ no còn 80% trở xuống, Mai mang món đến và dọn bát.':'Mai sẽ mời khi món sẵn sàng.')+
   (last?'<br>Đã phục vụ · '+items[last.id][0]+' · '+clockText(minuteOf(last.at)):''),
   btn(automatic?'Tự chọn':'Giao Mai lo','autoServe','alt'))
 const heading=note('Mai · '+chefStatus(g,t))+service+
   row('🕰️',p?'Dọn bàn lúc '+clockText(minuteOf(eta)):'Bữa tiếp theo · '+clockText(minuteOf(eta)),
   p&&!p.ready?machines[p.machine][0]+' · '+(g.power.cut?'Đang chờ sạc pin':remaining(eta-t)):'Giờ Việt Nam')
 const ids=menuChoices(g)
 const reason=phase!=='kitchen'||minuteOf(t)%1440>=1270?'Mai nhận đặt món từ 05:20 đến 21:10.':
   k.plate?.serving!=null?'Mai sẽ nhận món mới sau bữa này.':k.plate?'Ăn hoặc cất phần đã dọn trước khi đặt món.':p?'Mai đang chuẩn bị bữa.':
   g.power.cut?'Đang chờ thủy điện sạc pin.':!ids.length?'Đang chờ Tâm thu hoạch hoặc máy trống.':''
 const order=reason?'<small>'+reason+'</small>':(
   '<p>Mỗi mẻ cho cả nhà dùng một thùng lúa và nguyên liệu bên dưới.</p>'+
   ids.map(id=>{
     const i=recipeIndex.get(id)
     return row(itemIcon(id),items[id][0],remaining(duration(g,i))+' · '+reqText(crafts[i][1]),btn('Gọi món','orderDish-'+id))
   }).join(''))
 return heading+order+(k.plate?wide('Bữa đã dọn','meal'):'')
}
function careCard(t){
 const {care:c,kitchen:k}=g.estate
 if(!k)return ''
 const at=ms=>clockText(minuteOf(ms))
 const {missing}=provisions(g,t)
 return row('🍚','Bếp ăn của Mai','Sáng 7 giờ · Trưa 12 giờ · Tối 18 giờ'+
   (c.last?'<br>Đã chia lúc '+at(c.servedAt)+' · '+c.last:'')+
   (missing?'<br>Đang chờ '+missing+' suất ăn':'')+
   '<br>Tâm lo nguyên liệu · '+(k.stores[52]||0)+' thùng lúa · '+Object.values(k.stores).filter(n=>n>0).length+' loại nông sản')
}
function staffMenu(t){
 const {priority}=g.estate,j=g.steward
 const busy=priority||j&&!j.auto
 const outlook=farmOutlook(g,t)
 const reserves=sheets.fold('feedPlan','Dự báo 7 ngày · '+outlook.title,()=>{
   const due=outlook.risk.map(({i,at})=>row(herds[i].icon,herds[i].name,at<=t?'Đang thiếu':'Có thể thiếu sau '+remaining(at-t))).join('')
   const wait=g.plots.every(Boolean)?Math.min(...g.plots.map(p=>p.duration-p.grown)):null
   const when=wait==null?'Tâm sẽ gieo':wait>0?'Thu hoạch sau '+remaining(wait):'Vụ kế tiếp'
   return due+row(itemIcon(outlook.next),when,items[outlook.next][0]+' · '+remaining(items[outlook.next][2]*DAY)+' nếu tưới đủ nước')+
     (outlook.held?note('Giữ cho Minh · '+reqText(outlook.held)):'')+
     '<small>Tính theo kho và các luống thu đúng hạn nếu được tưới đủ. Mỗi phần chỉ tính cho một đàn.</small>'
 })
 const header=note(reportText(g,stewardPost,t))+
   '<div class="choices">'+btn('Theo dõi Tâm','staffView')+
   (busy?btn('Hủy lệnh','staffCancel','alt'):'')+'</div>'
 const stats=attention(g,t)
 return header+link(14,'Vật nuôi','animals',stats.hungry?stats.hungry+' đàn đang đói':stats.ready+' đàn có sản phẩm')+
   link(4,'Vườn rau','garden',g.plots.filter(Boolean).length+'/'+g.plots.length+' ô đã trồng')+
   link('🍎','Vườn táo','fruit',g.fruit>t?'Thu hoạch sau '+remaining(g.fruit-t):'Táo đã chín')+
   link('🥕','Dự trữ thực phẩm','reserve')+reserves
}
const field=fieldPanels({note,row,link,wide,btn,reqText})
let proposed=null
const radioPanels=['intercom','contact','stations','stationCall','dispatchTeam','guestTeam','medical']
let selectedBase=0,viewedBase=0
function baseDuty(i,t){
 const j=g.rescue.job
 const here=headcount(g,i,t),q=g.outposts[i].sweep,team=teamAt(j,i)
 const duty=g.guard.raid?.sector===i?'Chặn địch':t<q?.released?'Giữ rào '+(q.contact.side<0?'tây':'đông'):
   team&&t<team.end?(t<team.start?'Chuẩn bị đi ':(j.size??1)+' người đi ')+(j.operation?j.work.toLowerCase():'cứu viện'):here>stationSize?'Có chi viện':baseOrders[g.outposts[i].order][0]
 return here+' người tại trạm · '+duty
}
function baseStatus(i){
 const s=g.outposts[i]
 return baseDuty(i,now())+' · '+s.food+' suất ăn'
}
let trackingJob,watchingSite,watchingWing
const watchKey=()=>'nang-v1-watch-'+g.mode
function keepView(j,source){
 try{
   if(j?.guest)sessionStorage.setItem(watchKey(),JSON.stringify({start:j.start,source}))
   else sessionStorage.removeItem(watchKey())
 }catch{} // The camera still works when tab storage is disabled.
}
function resumeWatch(){
 if(stale||outing||g.life.activity)return
 const j=g.rescue.job
 let view
 try{view=JSON.parse(sessionStorage.getItem(watchKey()))}catch{}
 const truck=resumePickup(j,view,now())
 if(truck)watchRelief(j,false,truck===j.support)
 else keepView(null)
}
function teamStatus(j,t){
 if(watchingWing&&j.support){
   if(t<j.support.start)return 'Chuẩn bị lên xe sau '+Math.ceil((j.support.start-t)/1000)+' giây'
   if(t<j.arrival||t>=j.support.back)return reliefStatus(j.support,t)
 }
 return reliefStatus(j,t)
}
function watchRelief(j,site=false,wing=false){
 if(!j?.road||j!==g.rescue.job)return toast('Xe đã về trạm')
 trackingJob=j.start
 watchingSite=site
 watchingWing=wing&&!!j.support&&now()<j.support.end
 const current=watchingWing?j.support:j
 keepView(j,current.source)
 const side=j.contact?.side??1
 World.followTraveler(t=>reliefFocus(j,t,site,watchingWing),site?1.36:j.support?2.08:1.59,side*(site?1.27:j.breach?.31:.75))
 const title=j.guest?'M'+(current.source+1)+' · '+(j.via?j.work:(j.breach?'Giải vây · ':'')+destination(j)):'M'+(j.source+1)+' · '+bases[j.source].squad[0]+' dẫn '+(j.size-1)+' lính'+(j.contact?' giải vây M'+(j.target+1):' tiếp tế')
 const switcher=j.operation&&!j.aborted&&now()<j.back&&!(now()>=j.collectAt)?
   '<span id="recallTeam">'+btn('Rút quân','recallUnit-'+j.start,'alt')+'</span>':j.contact?'<span id="switchTeam">'+btn(site?'Theo đội':'Hiện trường','switchRelief','alt')+'</span>':''
 const change=j.support&&now()<j.support.end?btn('Xem M'+((watchingWing?j:j.support).source+1),'switchPickup','alt'):''
 strip('relief',title,'<span id="reliefStatus">'+teamStatus(j,now())+'</span>',change+switcher+btn(indoors?'Về nhà':'Về vườn','leave','quiet'))
}
function watchBase(i){
 viewedBase=i
 const {captain,name}=bases[i]
 World.observeOutpost(i)
 strip('outpost',name+' · Trạm trưởng '+captain,'<span id="baseStatus">'+baseStatus(i)+'</span>',
   btn('Bộ đàm','baseCall-'+i)+(g.guard.raid?.sector===i?btn('Xem sông','riverWatch','danger'):btn('Trạm tiếp','lookBase-'+((i+1)%bases.length),'alt'))+btn('Về vườn','leave','alt'))
}
function stationList(t){
 const urgent=g.rescue.job
 const list=()=>bases.map(({captain,name},i)=>{
   const alert=g.guard.raid?.sector===i
   const captainFace='<i class="stationFace" aria-hidden="true" style="background-position:'+i*100/6+'% 0"></i>'
   return '<button class="radioEntry" data-a="baseCall-'+i+'">'+(alert?icon('🚩'):captainFace)+
     '<span><strong>'+name+'</strong><small>'+baseDuty(i,t)+'</small></span><b>Gọi '+captain+'</b></button>'
 }).join('')
 return (urgent?wide('Theo dõi '+teamName(urgent)+' · '+destination(urgent),'dispatchTeam'):'')+
   (g.outposts.some(s=>s.wounded?.until>t)?wide('Quân y','medical',true):'')+list()
}
function stationCall(i,t){
 const s=g.outposts[i],active=g.guard.raid?.sector===i
 const goods=(s.food?s.food+' suất ăn':'Hết lương thực')+', '+(s.water?s.water+' lít nước':'hết nước uống')+' và '+(s.ammo?s.ammo.toLocaleString('vi-VN')+' viên đạn':'hết đạn')
 const defense=active?'Đang chặn địch ở cổng.'+(t<s.sweep?.released?' '+fenceReport(s,t):''):fenceReport(s,t)
 const report='Thưa lão đại, trạm có '+headcount(g,i,t)+' người. '+(s.food?'Còn ':'')+goods+'.'
 const orders=()=>'<div class="choices">'+baseOrders.map(([order],k)=>btn(order,'postOrder-'+i+'-'+k,k===s.order?'alt':'',k===s.order)).join('')+'</div>'
 return note('Trạm trưởng '+bases[i].captain+'<br>'+report+(defense?'<br>'+defense:''))+orders()+
   (!g.life.activity&&!outing?wide('Xem trạm M'+(i+1),'lookBase-'+i,true):'')+
   sheets.fold('base'+i,'Quân số và dự trữ',()=>note(equipment)+dutyRoster(g,i,t)+
     fieldState(s,t).map(({id,left})=>row(itemIcon(id),items[id][0],left?'Thu hoạch sau '+remaining(left):'Đã đến lúc thu hoạch')).join(''))
}
let speaking=bodyguardPost
function commandBody(i,t){
 const person=personalOrders(g,i,t,!indoors&&!outing&&!g.life.activity)
 const commands=person.actions.map(([label,key])=>btn(label,'give-'+i+'-'+key,'alt'))
 const q=g.guard.rally,meeting=rallyState(g.guard,i,t)
 if(!outing&&guards.includes(i)&&activeOrder(g.guard,i,t)&&!meeting)commands.unshift(btn(isHandler(i)?'Xem đội tuần':'Xem chòi','post-'+i))
 const here=!outing||outing==='lodge'||outing==='rim'
 let line=person.state
 if(meeting){
   const lead=q.id===i
   const arrived=lead&&t>=q.inbound.end&&t<q.leave
   const end=lead?(t<q.inbound.end?q.inbound.end:arrived?q.leave:q.until):t<q.swap?q.swap:t<q.until?q.until:q.finish
   line=meeting+' · '+Math.max(1,Math.ceil((end-t)/1000))+' giây'
   if(arrived){
     const order=fieldOrder(g,i,t)
     if(order==='post')commands.push(btn('Gác ở đây 3 phút','here-'+i+'-post'))
     if(order==='follow'&&!indoors&&!outing)commands.push(btn('Đi cùng tôi','here-'+i+'-follow'))
     commands.push(btn('Về vị trí','dismiss-'+i,'alt'))
   }
 }else if(here&&!g.life.activity){
   const block=callBlock(g,i,t)
   if(!block)commands.unshift(btn(outing?'Ra sân gặp tôi':'Đến chỗ tôi','summon-'+i))
   else if(!line.startsWith(block.slice(0,-1)))line+=' · '+block
 }
 if(!meeting&&i===chefId&&!outing){
   if(chefShift(t)==='kitchen'&&can(g,'coffee'))commands.push(btn('Pha cà phê · 1 sữa','do-coffee','alt'))
   commands.push(btn('Chọn món','chef','alt'))
 }
 if(!meeting&&i===stewardPost&&!outing)commands.push(btn('Xem công việc','steward','alt'))
 if(!outing&&!g.life.activity&&!g.power.cut)commands.push(btn('Nghe báo cáo','listenHere','alt'))
 else if(!commands.length)commands.push(btn('Đã rõ','close','alt'))
 return note(line)+'<div class="choices crewActions">'+commands.join('')+'</div>'
}
function personSheet(id){
 if(!householdRadio.includes(id))return
 speaking=id
 show('person')
}
async function openPrivate(){
 let privateMenu
 try{({privateMenu}=await import('./private.js'))}
 catch{return toast('Không tải được menu. Hãy kiểm tra bản cập nhật.')}
 const current=g
 const ready=()=>!stale&&active&&current===g&&!g.life.activity&&!document.hidden
 if(!ready()||panel!=='settings'||outing)return toast('Hãy đợi Minh rảnh.')
 privateMenu({
   prepare:World.prepareVisit,
   invite(){
     if(!ready()||outing||panel!=='settings'||!pauseChef(current))return 'Hãy đợi Minh rảnh.'
     const session={pending:true,closed:false}
     // Call locally in a blackout. A working radio still pays for the call.
     if(!current.power.cut)useRadio(current,true,now())
     travel(true,()=>{
       if(session.closed||stale||current!==g||g.life.activity)return
       session.pending=false
       session.visit=World.beginVisit(now())
     })
     return session
   },
   status(s){
     if(!ready()||panel)return false
     if(s.pending)return outing==='walk'?'walking':false
     return World.visitStatus(s.visit,now())
   },
   select(s,key){return ready()&&World.visitAction(s.visit,key,now())},
   gaze(s,down){return ready()&&World.gazeVisit(s.visit,down)},
   steer(s,depth,side){return ready()&&World.steerVisit(s.visit,depth,side)},
   climax(s){return s.visit?World.climaxVisit(s.visit):null},
   finish(s){
     s.closed=true
     if(s.pending&&outing==='walk')leave()
     World.endVisit(s.visit)
     resumeChef(current,now())
     if(!stale&&current===g)update()
   }
 })
}
function radioMeeting(id,back,t){
 if(!['person','contact'].includes(panel)||id!==speaking||!householdRadio.includes(id))return
 if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện.')
 if(!back){
   if(g.life.activity||outing&&!['rim','lodge'].includes(outing))return
   const why=callBlock(g,id,t)
   if(why)return toast(why)
   if(outing)leave()
 }
 const ok=back?World.releaseVisitor(id,t):World.callHere(id,t)
 if(!ok){show(panel,true);return toast(back?'Đã hết giờ gặp.':'Chỗ này khó tới. Lão đại chọn chỗ thoáng hơn nhé.')}
 const q=g.guard.rally
 close();update()
 if(stale)return
 radioNoise();World.liftHand('radio')
 toast(callName(id)+(back?' đang quay về.':q.peer!=null?' sẽ đến sau khi '+callName(q.peer)+' thay ca.':' đang đến gặp lão đại.'))
}
function giveCommand(id,key,param,t){
 if(!['person','contact'].includes(panel)||id!==speaking)return
 const yard=!indoors&&!outing&&!g.life.activity
 const row=personalOrders(g,id,t,yard).actions.find(([,code])=>code===[key,param].filter(Boolean).join('-'))
 if(!row){show(panel,true);return toast('Công việc vừa thay đổi.')}
 if((panel==='contact'||guards.includes(id)&&outing!=='lodge')&&!useRadio(g,true,t))return toast('Bộ đàm đang mất điện.')
 let done=false
 if(['focus','normal','drill'].includes(key))done=focusWatch(g,id,t,key!=='normal',key==='drill')
 if(key==='follow'||key==='retire'){
   accompany(g.guard,key==='follow',t)
   done=true
 }
 if(key==='medicine'||key==='salvage'){
   const job=previewOrder(g,key,t)
   done=job&&sendKien(g,key,job.day,t)
 }
 if(key==='reap'||key==='water'||key==='fruit')done=orderSteward(g,{key},t)
 if(key==='dish')done=orderDish(g,Number(param),t)
 if(!done){show(panel,true);return toast('Chưa thể nhận việc này.')}
 if(panel==='contact'||guards.includes(id))radioNoise()
 close();update()
 if(stale)return
 if(key==='drill'&&!outing&&!indoors){
   const text=isHandler(id)?'đang tập cho đàn chó.':'đang kiểm tra chòi.'
   toast(callName(id)+' '+text+' <button class="seeOrder" data-a="seeOrder-'+id+'">Xem ngay</button>')
 }else toast(callName(id)+' · Đã nhận lệnh “'+row[0]+'”')
}
function intercom(t){
 return householdRadio.map(i=>{
   const who=callName(i),role=assignment(i),iconId=i===chefId?'👩‍🍳':i===stewardPost?'👒':isHandler(i)?'🐕':'🛡️'
   return '<button class="radioEntry" data-a="contact-'+i+'" aria-label="Gọi '+who+'">'+icon(iconId)+
     '<span><strong>'+who+' · '+role+'</strong><small>'+reportFrom(g,i,t,false).state+'</small></span><b>Gọi</b></button>'
 }).join('')
}
function liveReport(i,t){
 return note(reportText(g,i,t))+(!outing&&!g.life.activity&&g.power&&!g.power.cut?wide('Nghe qua bộ đàm','listenHere'):localVoice()?wide(reading?.id===i?'Dừng đọc':'Nghe','readReport-'+i,true):'')+
   (i===chefId?wide('Đầu bếp Mai','chef'):offDuty(g,i,t)?wide('Ghé nhà chung','crew'):(i===bodyguardPost&&!g.guard.errand?wide('Giao việc cho Kiên','errands'):'')+
   (i===stewardPost?wide('Quản gia Tâm','steward'):wide('Theo dõi '+callName(i),'post-'+i,i===bodyguardPost&&!g.guard.errand)))
}
let closeUp=false,roomKey=''
function roomStrip(t){
 const l=g.life,who=roster.filter(i=>offDuty(g,i,t)&&!rallyState(g.guard,i,t))
 const sitting=t<l.table?.until
 const meal=sitting?(l.table.key==='coffee'?'Cà phê sữa':items[l.table.id][0]):''
 const coffee=can(g,'coffee')
 const title=meal?'Minh · '+meal:'Nhà chung'
 const preparing=g.steward?.care&&!g.steward.cancelled&&g.steward.steps[g.steward.index]?.room
 const hint=preparing?'Tâm · '+g.steward.title:who.length+' người đang nghỉ'
 const actions=btn('Phân công','roles')+btn('Thành viên','crew')+btn('Phòng Mai','suite','alt')+btn(closeUp?'Nhìn lên':'Nhìn bàn','roomView','alt')+
   (sitting?'':btn(!fresh(l,'coffee')?'Đã uống':coffee?'Cà phê · 1 sữa':'Hết sữa','brew','alt',!coffee))+
   btn('Ra sân','leave','alt')
 const key=title+hint+actions
 if(roomKey===key)return
 roomKey=key
 strip('lodge',title,hint,actions)
}
function visitRoom(table=false){
 const arrive=()=>{
   if(outing!=='lodge'){World.visitLodge(table);closeUp=table}
   else if(table&&!closeUp)closeUp=World.roomView()
   roomKey=''
   roomStrip(now())
 }
 if(outing==='lodge'){close();arrive()}
 else travel(false,()=>{
   strip('walk','Minh đang đến nhà chung','Căn nhà mái xanh bên cạnh chuồng đỏ')
   World.journey('lodge',()=>{if(outing==='walk')arrive()})
 })
}
function commonMeal(t){
 const {stock,needs}=rationPlan(g,t,true)
 const join=g.life.hunger<99.5&&!(t<g.life.table?.until)
 const dish=id=>{
   const count=Math.min(g.inv[id],needs.length+1)
   return row(itemIcon(id),items[id][0],count>1?'Cùng '+(count-1)+' người':'Một phần',btn('Dùng bữa','dine-'+id,'alt'))
 }
 const menu=join?stock.filter(id=>!needs.length||g.inv[id]>1):[]
 const portions=menu.length?sheets.fold('moreFood','Ngồi ăn cùng tại Nhà chung',()=>menu.map(dish).join('')):''
 return portions
}
function crewMenu(t){
 const here=householdRadio.filter(i=>i!==chefId&&offDuty(g,i,t))
 const order=[...here,...roster.filter(i=>!here.includes(i))]
 const rows=order.map(i=>{
   const s=duty(g.guard,i,t),p=offDuty(g,i,t)
   const state=p?.key==='eat'?'Ăn '+items[p.meal][0].toLowerCase():p?.label??reportFrom(g,i,t,false).state
   const status=state+(p?.until?' · Còn '+remaining(p.until-t):!p&&s.active?' · Nghỉ sau '+remaining(s.next-t):'')
   const symbol=p?.key==='eat'?itemIcon(p.meal):p?({wash:'🚿',sleep:'💤',wait:'🍽️',visit:'☕',called:'📻',standby:'📖',read:'📖',play:'♟️'})[p.key]:i===7?'👒':isHandler(i)?'🐕':'🛡️'
   const food=s.queued?'Đã để phần · Ăn sau '+remaining(member(g.guard,i).mealAt-t):
     s.hungry?(p&&p.key!=='wait'||i===bodyguardPost&&g.guard.errand?'Chờ bữa':''):'No thêm '+remaining(s.fed-t)
   return row(symbol,callName(i)+' · '+assignment(i),status+(food?'<br>'+food:''))
 }).join('')
 return wide('Gọi đội','intercom',true)+row('👩‍🍳','Mai · Đầu bếp',chefStatus(g,t))+rows
}
const baseGroups=[
 ['Chỉ huy',[['📻','Bộ đàm','stations'],['🛸','Drone','drones'],['🛡️','Phòng thủ','guard'],['📦','Tiếp tế','drop']]],
 ['Nhân sự',[[12,'Nhà chung','crew'],['📋','Phân công','roles'],['🕰️','Lịch trực','watchlist'],['🎒','Kiên','errands']]],
 ['Nông trại',[['👒','Tâm','steward'],['🌱','Vườn rau','garden'],[14,'Vật nuôi','animals'],['🥕','Dự trữ','reserve']]],
 ['Bếp và thiết bị',[['👩‍🍳','Mai','chef'],['⚙️','Máy móc','craft'],['⚡','Điện','power'],['💡','Đèn','lights']]]
]
function baseMenu(){
 return baseGroups.map(([name,items])=>'<section class="taskGroup"><h2>'+name+'</h2><div class="activities">'+items.map(([ic,label,a])=>tile(ic,label,'',a)).join('')+'</div></section>').join('')
}

const groupType=i=>!g.frontier.groups[i].people?'Trại trống':districts[i].hostile?'Băng nhóm':'Cộng đồng'
const groupBadge=i=>'<span id="campKind">'+groupType(i)+'</span>'
let convoyId,convoyDest,convoyHome
const activeConvoy=id=>g.frontier.convoys?.find(c=>c.id===id)
function watchConvoy(id){
 const c=activeConvoy(id)
 if(!c)return leave()
 convoyId=id;convoyDest=c.to;convoyHome=c.home
 World.followTraveler(t=>activeConvoy(id)===c?convoyPose(c,0,t):null)
 strip('convoy',districts[c.from].name+' → '+districts[c.to].name,
   '<span id="convoyState">'+convoyStatus(c,now())+'</span>',
   btn('Bản đồ','valleyMap','alt')+btn('Về vườn','leave','quiet'))
}
let followGuest
function marketCount(guests){
 const arrived=guests.filter(p=>p.stage==='stall').length
 const moving=guests.find(p=>p.stage!=='stall')
 return arrived+' ở bến'+(moving?' · '+(guests.length-arrived)+(moving.stage==='back'?' đang về':' đang tới'):'')
}
function watchGuest(id){
 const guests=fairTravelers(g.frontier,now()),p=guests.find(v=>v.id===id)
 if(!p)return watchFair()
 followGuest=id
 World.followTraveler(t=>fairTravelers(g.frontier,t).find(v=>v.id===id))
 strip('fairWalk',p.name+' · '+districts[p.i].name,'<span id="walkState">'+fairStatus(p)+'</span>',
   (guests.length>1?btn('Đổi người','nextGuest'):'')+btn('Xem bến','riverFair','alt')+btn('Về vườn','leave','quiet'))
}
function watchFair(){
 const m=g.frontier.society.market
 if(!m||!peacefulRoutes(g.frontier,now()))return leave()
 World.districtView(fairSite)
 const guests=fairTravelers(g.frontier,now())
 strip('fair','Chợ phiên bờ sông','<span id="fairState">'+marketCount(guests)+'</span>',
   (guests.length?btn('Theo đoàn','followFair'):'')+btn('Về vườn','leave','quiet'))
}
function frontLook(i){
 viewedDistrict=i
 const d=districts[i]
 World.districtView(d)
 strip('front',d.name,groupBadge(i),
    (g.frontier.groups[i].people?btn('Chỉ huy','operation-'+i):'')+
    btn('Bản đồ','valleyMap','alt')+btn('Về vườn','leave','quiet'))
}
function shiftMenu(t){
 const b=g.guard
 const {posts:watching,patrols}=coverage(b,t)
 const live=[...watching,...patrols]
 const soon=live.reduce((a,i)=>duty(b,i,t).next<duty(b,a,t).next?i:a)
 const when=duty(b,soon,t).next
 const crew=live.map(i=>{
   const name=callName(i)
   const s=duty(b,i,t)
   return row(isHandler(i)?'🐕':'🛡️',name+' · '+assignment(i),reportFrom(g,i,t,false).state+
      (s.queued?' · Đã để phần':s.hungry?'':' · Đã ăn')+
      '<br>'+callName(partner(i))+' thay lúc '+clockText(minuteOf(s.next)),btn('Xem','post-'+i,'alt'))
 }).join('')
 return note(callName(partner(soon))+' thay '+callName(soon)+' sau '+remaining(when-t))+crew
}
function guardMenu(){
 const b=g.guard,m=meter(g)
 return (b.raid?row('🚩','Đột nhập · '+breach(),raidLabel[raidStatus(b.raid,now())],btn('Quan sát','cliff')):'')+
   row('🛡️','Chòi gác',guardStock(),b.armory.watch<180?btn('Cấp đạn','supplyWatch','alt',!b.armory.rounds):'')+
   row('⚡','Lưới điện ngoài thành',m.fence?'Đang bật':g.power.defense?'Mất điện':'Đã tắt',btn(g.power.defense?'Tắt':'Bật','defense','alt'))+
   row('🧰','Xạ thủ thành dưới',b.armory.rounds<burstRounds?'Thiếu đạn':b.armory.rounds.toLocaleString('vi-VN')+' viên dự trữ',btn('Xem ụ','viewGun-0','alt'))+
   turretControls(g.power,m,sheets)
}
let gunIndex=0
function gunStatus(){
 const p=g.power,b=g.guard,active=p.turretRun?.index===gunIndex&&meter(g).turret
 const status=!p.turrets[gunIndex]?'Tắt':p.cut?'Chờ điện':active?'Đang chạy · '+active+' W':
   b.armory.rounds<burstRounds?'Thiếu đạn':'Xạ thủ trực'
 return status+' · Kho còn '+b.armory.rounds.toLocaleString('vi-VN')+' viên'
}
function viewGun(i){
 gunIndex=i
 World.inspectGun(i)
 strip('gun','Thành dưới · '+posts[sentries[i]],'<span id="gunStatus">'+gunStatus()+'</span>',
   btn(g.power.turrets[i]?'Tắt ụ':'Bật ụ','turret-'+i)+btn('Ụ kế tiếp','viewGun-'+((i+1)%sentries.length),'alt')+btn('Về vườn','leave','alt'))
}
let rimIndex=-1
function postStatus(i,t){
 if(i===bodyguardPost&&g.guard.errand){
   const p=missionState(g.guard.errand,t)
   return p.state+' · Về trong '+tripTime(p.eta)
 }
 return reportText(g,i,t)
}
function rimStatus(){
 const i=rimIndex
 const title=i<0?'Hai lớp thành':i===bodyguardPost?household[0]+' · Vệ sĩ':callName(i)+' · '+assignment(i)
 const detail=g.guard.raid?breach()+' đang có kẻ đột nhập':i<0?'Chòi gác trên cao · Thành dưới có đội tuần chó, xạ thủ và lưới điện':'<span id="postStatus">'+postStatus(i,now())+'</span>'
 strip('rim',title,detail,
   (g.guard.raid?btn('Xem đột nhập','cliff','danger'):'')+
   (i>=0?btn('Ra lệnh','person-'+i,'alt'):'')+btn(i<0?'Xem chòi':'Vị trí kế','postNext','alt')+btn('Về vườn','leave'))
}
function surveyRim(index=-1){
 if(index!==-1&&index!==bodyguardPost&&!guards.includes(index))return
 if(index>=0&&offDuty(g,index,now()))index=replacement(g,index,now())
 rimIndex=index
 World.inspectRim(slotOf(index))
 rimStatus()
}
const summitLink=()=>link('🔭','Tháp ngắm của Minh','summit','Lên tháp dùng ống nhòm')
let sight=0
const downButton=()=>btn('Xuống tháp','descend','alt')
function showDeck(raised=false){
 if(g.life.activity?.key==='watch')delete g.life.activity.sight
 World.lookout(raised)
 strip(raised?'glass':'deck',raised?'Ống nhòm':'Mắt Minh',
   raised?'Kéo để rà cảnh · 2× đến 8×':'Kéo để nhìn quanh',
   btn(raised?'Hạ ống':'Ống nhòm',raised?'lower':'raise')+btn('Ngắm cảnh','lenses','alt')+downButton())
}
function showSummit(){showDeck()}
function viewSight(index){
 sight=(index+sights.length)%sights.length
 if(g.life.activity?.key==='watch')g.life.activity.sight=sight
 World.vista(sights[sight])
 const c=waterViews.indexOf(sights[sight])
 if(c>=0)return strip('coast',waterViews[c][0]+' · '+(c+1)+'/'+waterViews.length,waterViews[c][5],
   '<button type="button" class="btn alt" data-a="prevSight" aria-label="Cảnh sông biển trước">‹</button>'+
   '<button type="button" class="btn" data-a="nextSight" aria-label="Cảnh sông biển tiếp theo">›</button>'+
   btn('Về tháp','lower','alt')+downButton())
 strip('lenses',sights[sight][0]+' · '+(sight+1)+'/'+sights.length,'Kéo để rà cảnh · Chụm hai ngón để thu phóng',
   btn('‹ Trước','prevSight','alt')+btn('Tiếp ›','nextSight')+btn('Hạ ống','lower','alt'))
}
function climb(spot){
 const index=sights.indexOf(spot)
 if(!planWork(g,'watch',{inside:false,sight:index<0?null:index}))return
 save()
 if(!stale)travel(false,ascend)
}
function ascend(){
 const a=g.life.activity
 sight=a.sight??0
 strip('walk','Minh lên tháp','Đang trèo lên sàn ngắm cảnh')
 World.journey('summit',()=>{
   if(a.pending){advanceWork(g,true);save();if(stale)return}
   if(a.sight!=null)viewSight(a.sight)
   else showDeck()
 },!a.pending)
}
function downLadder(){
 stopActivity(g);save()
 if(stale)return
 strip('walk','Minh xuống tháp','Đang trở lại sân nhà')
 World.descend(leave)
}
function watch(kind){
 targetKind=kind==='raider'&&g.guard.raid?'raider':'zombie'
 World.scope(targetKind,true)
 scopeStatus()
}
function scopeStatus(){
 const raid=targetKind==='raider',b=g.guard
 lastRaidState=raidStatus(b.raid)
 const title=raid?(b.raid?breach()+' · Nhóm Khăn Đỏ':'Vách núi đã an toàn'):'Bờ ngoài · '+World.population()+' con'
 const hint=raid?raidLabel[lastRaidState]:'Đội gác theo dõi bờ sông'
 strip('aim',title,hint,
   (raid&&b.raid?btn('Xem ụ','viewGun-'+postFor(b.raid.sector)):'')+
   (raid&&b.raid?btn('Trạm M'+(b.raid.sector+1),'lookBase-'+b.raid.sector):'')+
   (!raid&&b.raid?btn('Kẻ đột nhập','cliff','danger'):'')+
   btn(raid?'Bờ ngoài':'Đổi góc','hunt','alt')+btn('Về vườn','leave'))
 $('scopeStock').textContent=guardStock()
}
function startWatch(kind){
 return travel(false,()=>watch(kind))
}
function patrol(t){
 const event=patrolTick(g,t,!document.hidden)
 if(!event){
   if(outing==='aim'&&targetKind==='raider'&&lastRaidState!==raidStatus(g.guard.raid,t))scopeStatus()
   return
 }
 save()
 if(stale)return
 const incoming=event==='incoming',clear=event==='clear'
 if(outing==='aim'){
   if(incoming&&targetKind==='raider')World.scope('raider',true)
   if(incoming||clear||targetKind==='raider')scopeStatus()
   if(!incoming&&!clear&&targetKind==='raider')toast(event)
 }
 if(outing==='rim')rimStatus()
 if(outing==='outpost'&&(incoming||clear))watchBase(viewedBase)
 if(incoming)$('incoming').hidden=true
 if(panel==='guard')show('guard',true)
}
let pending=null
function guestReason(v){
 // Migrate the wording of a boat already in transit without editing its save.
 return v.reason==='Sắp hết khẩu phần'?'Sắp hết lương thực':v.reason
}
function goodsText(cargo){
 return Object.entries(cargo).map(([id,n])=>n+' '+items[id][0].toLowerCase()).join(', ')
}
function guestReport(v,t){
 const i=v.order.i
 const offer=kind=>{
   const q=request(g,i,kind,t),trade=kind==='trade'
   if(!q||q.done)return ''
   const ready=available(g,q.cargo)
   const goods=q.anyFish&&!ready?Object.values(q.cargo).reduce((a,b)=>a+b,0)+' con cá':goodsText(q.cargo)
   const label=(trade?'Đổi ':'Gửi ')+goods+(trade?' lấy '+receipt(q.reward):'')
   return btn(label+(ready?'':' (chưa đủ)'),'promise-'+kind+'-'+v.id,'wide offerText'+(trade?' alt':''),!ready)
 }
 const q=guestRequest(g,t)
 return note(guestReason(v)+'. Thuyền sẽ đợi thêm '+timeLeft(v.until-t)+'.')+
   offer('aid')+offer('trade')+(q?wide('Điều quân cứu viện','guestTeam'):'')+
   '<div class="choices">'+btn('Xem thuyền','lookGuest','alt')+btn('Từ chối','decline-'+v.id,'alt')+'</div>'
}
function casebook(){
 const list=answers(g),end=finale(g)
 return '<article class="caseIntro">Xe khách đã tháo ắc quy. Vì sao đèn vẫn chớp ba lần mỗi đêm?</article>'+
  (end?wide('Xem kết cục · '+end[0],'ending'):wide('Theo tín hiệu · '+channels[list.length].name,'chapter-'+list.length))+
  episodes.map(({title,options},i)=>{
    const c=channels[i],choice=list[i]
    return row(c.icon,(i+1)+'. '+title,c.name+' · '+c.group+
       (choice==null?'':'<br>✓ '+options[choice][2]),i>list.length?'':btn(choice==null?'Xem':'Xem lại','chapter-'+i,'alt'))
  }).join('')+
  '<p>Chọn hướng điều tra để ghi lại manh mối trong hồ sơ cũ. Có ba kết cục. Xem lại không thay đổi lựa chọn cũ.</p>'
}
let chapter=0,cut=0
function beginChapter(i,part=0){
 if(!episodes[i]||i>answers(g).length||part===3&&!finale(g))return
 $('incoming').hidden=true
 travel(false,()=>playCut(i,part))
}
function playCut(i,part){
 chapter=i;cut=part
 const e=episodes[i],choice=answers(g)[i],end=finale(g),c=channels[i]
 const replay=choice!=null,ending=part===3
 const heading=ending?end[0]:part===0?e.title:part===1?'Hồ sơ · '+c.speaker:e.options[choice][2]
 const text=ending?end[1]:part===0?e.wide:part===1?e.close:e.options[choice][1]
 const next=ending?btn('Mở hồ sơ','caseExit'):part===0?btn('Đọc lời kể','listen'):
   part===1?(replay?btn('Đã chọn · '+e.options[choice][0],'recall'):
     e.options.map(([name],j)=>btn(name,'answer-'+j,j?'alt':'')).join('')):
     btn(i===4?'Xem kết cục':'Đến '+channels[i+1].name,'forwardCase')
 World.screening(i,part,choice)
 strip('story',heading,text,next)
 $('caseBar').hidden=false
 $('caseLabel').textContent=ending?'04:17   /   ĐOẠN KẾ':'04:17   /   '+(i+1)+' · '+c.name.toUpperCase()
 $('caseBar').dataset.cut=String(part)
}
function radioNoise(){
 if(!pref.sound||!ctx)return
 const t=ctx.currentTime,noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.45),ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=(Math.random()*2-1)*.076*(1-j/data.length)
 const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
 filter.type='bandpass';filter.frequency.value=1270
 src.buffer=noise;src.connect(filter).connect(ctx.destination);src.start(t)
}
// A single live decision. Expired events vanish, unrelated jobs never
// wake Minh, take focus, change the camera or pay the cost of the action.
let currentNotice='',nextNotice=''
const heard=new Set()
function broadcast(t){
 const el=$('incoming')
 if(panel||outing||document.hidden||$('hud').hidden||stale||g.life.activity){el.hidden=true;return}
 const list=alerts(g,t),keys=new Set(list.map(a=>a[4]))
 for(const id of heard)if(!keys.has(id))heard.delete(id)
 if(!list.length){el.hidden=true;currentNotice=nextNotice='';return}
 const top=list[0]
 if(top[3]==='danger'&&!heard.has(top[4]))nextNotice=''
 const notice=list.find(a=>a[4]===nextNotice)??top
 const [title,label,action,tone,id]=notice
 currentNotice=id
 if(!heard.has(id)){
   if(tone==='danger'||tone==='meal'||tone==='request')ping(tone==='meal')
   heard.add(id)
 }
 el.dataset.tone=tone;el.hidden=false
 const go=$('noticeAction'),more=$('noticeNext')
 if(go.dataset.a!==action)go.dataset.a=action
 if($('noticeText').textContent!==title)$('noticeText').textContent=title
 if($('noticeLabel').textContent!==label)$('noticeLabel').textContent=label
 more.hidden=list.length<2
 const pos=(list.indexOf(notice)+1)+'/'+list.length
 if(more.textContent!==pos)more.textContent=pos
}
function packingList(){
 const n=count(cargo)
 const lines=items.map(([s],i)=>{
   const v=cargo[i]||0
   if(!g.inv[i])return ''
   return row(itemIcon(i),s,'Còn '+(g.inv[i]-v),'<span class="portion">'+btn('−','less-'+i,'alt',!v)+'<b>'+v+'</b>'+btn('+','more-'+i,'',n===capacity||v===g.inv[i])+'</span>')
 }).join('')
 const offer=quote(n,deal),gift=deal==='gift'
 const preview=gift?'Tặng cho trại đến trước':offer?'Nhận '+receipt(offer):deal==='rifle'?'Cần ít nhất 4 món để đổi súng':'Chọn ít nhất 1 món để đổi đạn'
 return note(gift?'Chọn tối đa '+capacity+' món từ kho và tủ lạnh.':deal==='ammo'?'Mỗi món đổi được 2 viên đạn.':'4 món đổi 1 súng và 4 viên đạn. Mỗi món thêm được 2 viên.')+
 (lines||note('Kho chưa có hàng để gửi.'))+
 '<div class="packbar"><strong>'+preview+'</strong>'+btn('Duyệt gửi · '+n+'/'+capacity,'send','wide',!n||!gift&&!offer)+'</div>'
}
const reserve=s=>s.guns+' khẩu · '+s.rounds.toLocaleString('vi-VN')+' viên'
let rackIndex=-1,rackWatch
function openRacks(index=-1){
 const b=g.guard,s=b.armory
 rackIndex=index;rackWatch=s.watch
 const hint=index<0?'Chạm một giá để xem gần':'Giá '+String(index+1).padStart(2,'0')+' · Chạm để xem toàn kho'
 strip('armory','Kho súng <span>'+reserve(s)+'</span>',hint,
   btn('Cấp đội gác<span>'+s.watch+'/180 viên</span>','rearm-watch','',!s.rounds||s.watch>=180)+
   btn(index<0?'Về nhà':'Xem toàn kho',index<0?'leave':'rackWall','alt'))
 World.visitArmory(index)
}
let lastInput=performance.now(),restView=false,scopeIndex=-1
function reveal(){
 lastInput=performance.now()
 if(!restView)return
 restView=false
 document.body.classList.remove('restView')
}
function calm(){
 if(panel||!pref.calm||!quietView(outing,g.life.activity,fishing))return reveal()
 if(!restView&&performance.now()-lastInput>5200){
   resetPad()
   document.body.classList.add('restView')
   restView=true
 }
}
for(const name of ['pointerdown','pointerup','pointermove','keydown','wheel']){
 window.addEventListener(name,e=>{
   if(name==='pointermove'&&!e.buttons&&!e.movementX&&!e.movementY)return
   if(restView&&name==='pointerdown'){
     e.stopImmediatePropagation()
     e.preventDefault()
   }
   reveal()
 },{capture:true,passive:name!=='pointerdown'})
}
document.addEventListener('visibilitychange',reveal)
function strip(kind,title,description,actions=''){
 reveal()
 scopeIndex=-1
 resetPad()
 document.body.classList.toggle('cinema',kind==='story')
 document.body.classList.toggle('survey',kind==='rim')
 document.body.classList.toggle('barnview',kind==='barn'||kind==='warehouse'||kind==='lodge')
 $('scopeStock').hidden=kind!=='aim'
 const deck=kind==='deck'||kind==='glass'
 $('towerDial').hidden=!deck
 $('world').setAttribute('aria-label',worldLabel(kind))
 $('outing').dataset.kind=kind
 outing=kind;outingTime=0
 $('outing').hidden=false;document.body.classList.add('outing')
 $('outing').innerHTML='<div aria-live="polite"><strong>'+title+'</strong><small>'+description+'</small></div><div class="choices">'+actions+'</div>'
}
function leave(){
 reveal()
 if(outing==='relief'){keepView(null);trackingJob=null}
 if(outing==='feed'||outing==='salon'){
   if(outing==='feed')World.clubCamera()
   stopActivity(g);save()
 }
 if(outing==='drone'){
   document.body.classList.remove('piloting')
   walkPad.setAttribute('aria-label','Cần di chuyển Minh')
   resetPad()
 }
 // Crossing the house threshold ends a walk, not the queued climb.
 if(!stale&&(['routine','fish'].includes(outing)||(g.life.activity?.key==='watch'&&!g.life.activity.pending))){
   const restoreProps=indoors&&['novel','eat','coffee'].includes(g.life.activity?.key)
   stopActivity(g);update(restoreProps)
 }
 $('scopeStock').hidden=true;$('caseBar').hidden=true
 document.body.classList.remove('cinema')
 const previous=World.depart()
 if(previous==='lodge'){
   roomKey=''
   return roomStrip(now())
 }
 outing='';fishing=null
 $('towerDial').hidden=true
 $('world').setAttribute('aria-label',worldLabel())
 $('outing').hidden=true;document.body.classList.remove('outing','crossing','survey','barnview')
}
function travel(inside,done=()=>{}){
 close()
 if(inside===indoors)return done()
 strip('walk',inside?'Minh đang về nhà':'Minh đang ra vườn',inside?'Đi qua lối nhỏ bên ruộng':'Bước qua hiên nhà')
 World.journey(inside?'inside':'outside',()=>{
   if(outing!=='walk')return
   document.body.classList.add('crossing')
   setTimeout(()=>{
     if(outing!=='walk')return
     scene(inside)
     World.arrival(inside,()=>{
       if(outing==='walk'){leave();done()}
     })
     requestAnimationFrame(()=>document.body.classList.remove('crossing'))
   },244)
 })
}
function workTick(t){
 const a=g.life.activity
 if(!a)return
 const here=World.atWork()
 if(!a.pending){
   if(a.key==='eggs'||a.key==='milk'){
     const receipt=gatherAtPen(g,here,t)
     if(receipt)finishCare(receipt)
   }else if(brief(a.key)&&t-a.since>=850)finishCare()
   return
 }
 const arrived=here&&a.workingAt==null
 // On a tour advanceWork can move to the next bed. Capture this one first.
 const field=a.field,crop=a.key==='reap'?g.plots[field]?.id:null,previous=g.inv[crop]
 const result=advanceWork(g,here,t)
 if(result&&!result.failed&&a.key==='coffee')offerCoffee(g,t)
 if(crop!=null&&result&&!result.failed&&g.inv[crop]===previous+3)showHarvest(field,crop)
 if(arrived&&!a.tour)$('routineStats').textContent=({
   coffee:'Đang pha cà phê…',reap:'Minh đang hái rau…',fruit:'Minh đang hái táo…',feedHen:'Đang rải thức ăn…',feedCow:'Đang cho bò ăn…',
   incubate:'Minh đang lót ổ ấp…',butcher:'Minh đang chuẩn bị thịt…',barnFeed:'Đang rải thức ăn…',barnCollect:'Minh đang làm việc tại chuồng…',sow:'Đang gieo hạt…',water:'Đang tưới cây…'
 })[a.key]||'Minh đang làm việc…'
 if(!result)return
 if(result.next){
   update()
   if(stale)return
   World.interact(a.key,false,true)
   tourStatus(a)
   return
 }
 if(result.failed){leave();return toast(a.key==='cook'&&g.power.cut?'Máy đang chờ điện · Nguyên liệu chưa bị trừ':'Không thể thực hiện lúc này. Hãy kiểm tra lại.')}
 const feeding=herdJob(a.key)||['feedHen','feedCow'].includes(a.key)
 if(brief(a.key)&&!feeding){
   if(a.key==='repair'||indoors)World.sync(true)
   leave()
   if(result.message)gain(result.message,innerWidth/2,innerHeight*.55)
   return
 }
 update(indoors&&['coffee','eat','novel'].includes(a.key))
 if(!stale){
   if(feeding)$('routineStats').textContent=result.message
   else routineBar()
 }
}
function routineStatus(t){
 const a=g.life.activity
 if(!a||a.pending||brief(a.key))return
 if(a.key==='eggs'||a.key==='milk'){
   if(World.atWork()&&a.workingAt==null){a.workingAt=t;save()}
   const sec=Math.max(1,Math.ceil((3000-(t-a.workingAt))/1000))
   $('routineStats').textContent=!World.atWork()?'Đang đến chuồng':'Cất vào tủ lạnh sau '+sec+' giây'
   return
 }
 if(!World.atWork()){
   $('routineStats').textContent='Minh đang đi tới…'
   return
 }
 if(withPet(a.key)){
   const pup=a.key.startsWith('dog')
   $('routineStats').textContent=(pup?'Bắp · '+g.life.dogBond:'Miso · '+g.life.bond)+' ♥ thân thiết'
   return
 }
 if(a.key==='coffee'&&t<a.poured){
   $('routineStats').textContent='Mai đang mang cà phê ra.'
   return
 }
 const l=g.life,stats='No '+Math.round(l.hunger)+'% · Sức '+Math.round(l.rest)+'%'
 $('routineStats').textContent=elapsed(t-a.since)+' · '+stats
}
function tourStatus(a){
 $('routineStats').textContent=items[a.id][0]+' · '+({reap:'Đang hái',sow:'Đang gieo',water:'Đang tưới'})[a.key]+' '+(a.done+1)+'/'+a.fields.length
 $('rowProgress').style.width=100*a.done/a.fields.length+'%'
}
function routineBar(){
 const a=g.life.activity,key=a.key
 const title=a.title||(key==='eat'?'Dùng bữa · '+a.name:rituals[key][1])
 if(a.tour){
   strip('routine',a.title,'<span id="routineStats"></span><span class="tourBar"><b id="rowProgress"></b></span>',a.fields.length>1?btn('Dừng','leave','alt'):'')
   tourStatus(a)
   return
 }
 if(a.pending||brief(key)){
   strip('routine',title,'<span id="routineStats">Đang đi tới…</span>',btn('Dừng','leave','alt'))
   return
 }
 const action=sleeping(key)?'Thức dậy':key==='eat'?'Rời bàn':withPet(key)?'Chơi xong':'Dừng'
 strip('routine',title,'<span id="routineStats"></span>',btn(action,'leave','alt'))
 if(key==='novel')$('outing').querySelector('strong').after(Object.assign(document.createElement('small'),{textContent:a.story}))
 routineStatus(now())
}
function playRoutine(resume=false){
 const a=g.life.activity
 // Reloading a saved walk starts it again. Only an actor already at the
 // destination resumes there. Old saves have already applied their effects.
 if(!a.pending&&brief(a.key)){stopActivity(g);update();return}
 // A suspended tab must not skip the on-site animation on reload.
 if(a.pending&&a.workingAt!=null)a.workingAt=now()
 World.interact(a.key,resume&&(!a.pending||a.workingAt!=null))
 routineBar()
}
function routine(key,inside,options={}){
 // Save the command before the door animation, including if the user
 // closes the browser on the very next frame. Scene changes rebuild props.
 if(!planWork(g,key,{...options,inside}))return toast('Hiện chưa thể thực hiện.')
 save()
 if(!stale)travel(inside,()=>playRoutine())
}
function resumeActivity(){
 const a=g.life.activity
 if(!a)return
 scene(Boolean(a.inside),true,true)
 if(a.key==='salon')goSalon(a)
 else if(a.key==='terrace')openRoof()
 else if(a.key==='watch')ascend()
 else if(a.key==='fish')startFishing()
 else playRoutine(true)
}
function enterSalon(room){
 if(!planWork(g,'salon',{inside:true,room,channel:0,pool:newGame()}))return
 save()
 const a=g.life.activity
 if(!stale)travel(true,()=>goSalon(a))
}
function goSalon(a){
 const settle=()=>{
   if(stale||g.life.activity!==a)return
   if(a.pending){advanceWork(g,true);save()}
   if(!stale){World.clubCamera();salonBar()}
 }
 if(!a.pending)return settle()
 strip('walk',a.room==='desk'?'Đến phòng chỉ huy':'Vào phòng giải trí','')
 World.journey('salon',settle)
}
let salonBadge=''
function salonBar(){
 const a=g.life.activity,i=a.channel
 salonBadge=''
 const quit=btn('Về nhà','leave','alt')
 if(a.room==='desk'){
   strip('salon','Bàn chỉ huy','<span id="salonInfo"></span>',
     btn('Xem M'+(i+1),'feed')+btn('Gọi M'+(i+1),'baseCall-'+i,'alt')+btn('Trạm tiếp','channelNext','alt')+quit)
 }else if(a.room==='pool'){
   strip('salon','Bi-a','<span id="salonInfo"></span>',btn('Đánh','strike')+btn('Xếp lại','rackBalls','alt')+btn('Về ghế','tv','alt'))
 }else strip('salon','Phòng giải trí','<span id="salonInfo"></span>',btn('Chơi bi-a','pool')+quit)
}
function salonStatus(){
 const a=g.life.activity
 if(!a||a.key!=='salon')return
 if(outing==='feed'&&g.power.cut){World.clubCamera();salonBar()}
 const info=$('salonInfo')
 if(!info)return
 const meter=a.pool
 const label=a.room==='pool'?(meter.potted===6?'Đã vào cả 6 bi sau '+meter.shots+' cú đánh.':
   meter.shot||rolling(meter)?'Đã vào '+meter.potted+'/6 bi':'Chạm bàn để ngắm · '+meter.potted+'/6 bi'):
   g.power.cut?'Nhà đang mất điện.':a.room==='desk'?baseDuty(a.channel,now()):''
 if(salonBadge!==label)info.textContent=salonBadge=label
}
function monitor(){
 const i=g.life.activity.channel
 if(g.power.cut)return toast('Màn hình đang mất điện.')
 World.clubCamera(i)
 salonBadge=''
 strip('feed','Camera M'+(i+1),'<span id="salonInfo"></span>',
   btn('Gọi trạm','baseCall-'+i)+btn('Trạm tiếp','channelNext','alt')+btn('Về bàn','desk','alt'))
}
function climbRoof(seat){
 if(!planWork(g,'terrace',{inside:false,seat}))return
 save()
 if(!stale)travel(false,openRoof)
}
function openRoof(){
 const a=g.life.activity
 strip('walk','Lên sân thượng','')
 World.journey('terrace',()=>{
   if(a!==g.life.activity||stale)return
   if(a.pending){advanceWork(g,true);save()}
   if(!stale)roofBar()
 },!a.pending)
}
function roofBar(){
 const a=g.life.activity,bath=a.seat==='spa'
 const food=a.served!=null||bath?'':(can(g,'coffee')?btn('Cà phê · 1 sữa','serveRoof-7'):'')+
   (g.inv[14]&&g.life.hunger<99.5?btn('Ăn cá nướng','serveRoof-14'):'')
 strip('terrace',bath?'Bồn tắm nóng':'Sân thượng',a.served===7?'Cà phê sữa':a.served===14?'Cá nướng':'',
   food+btn(bath?'Ra ghế':'Tắm nóng','bath','alt')+btn('Xuống sân','downstairs','alt'))
}
function startFishing(){
 strip('walk','Ra cầu câu','Minh đang đi vòng qua vườn rau')
 World.journey('fish',()=>{
   if(outing!=='walk')return
   if(g.life.activity?.pending){advanceWork(g,true);save();if(stale)return}
   cast()
 })
}
function fishState(phase,catchInfo){
 fishing=phase;World.fishingPhase(phase,catchInfo?.id)
 const bite=phase==='bite',done=['catch','miss'].includes(phase)
 let title={cast:'Đang thả câu…',wait:'Đợi phao chìm…',bite:'Cá cắn câu!',miss:'Cá tuột mất rồi'}[phase]
 let hint=period(now())+' · '+fishCount(g)+' con trong tủ lạnh'
 if(catchInfo){
   const {id,name,grams,first,record}=catchInfo
   title=name+' · '+weightText(grams)
   hint=(first?'Loài mới! ':record?'Kỷ lục mới! ':'')+rarity(id)+' · Tủ lạnh ×'+g.inv[id]
   if(first||record)log(g.life,'🎣 '+title+(first?' · Lần đầu Minh câu được loài này.':' · Kỷ lục mới của Minh.'))
 }
 strip('fish',title,hint,(bite?btn('Giật cần','hook'):done?btn('Câu tiếp','recast'):'')+btn('Đứng dậy','leave','alt'))
}
function fishBook(){
 const book=g.life.catches??{},n=fishIds.filter(id=>book[id]).length
 const cards=fishIds.map(id=>{
   const info=book[id],catchText=info?'Đã câu '+info.count+' · Kỷ lục '+weightText(info.best):'Chưa câu được'
   return row(itemIcon(id),items[id][0]+' × '+g.inv[id],rarity(id)+' · '+species[id][2]+'<br>'+catchText)
 }).join('')
 return note('Đã câu '+n+'/'+fishIds.length+' loài · '+fishCount(g)+' con trong tủ lạnh')+
   wide('Đến hồ câu cá','fish')+
   '<p class="guide">Cá dễ cắn câu hơn vào thời điểm ghi bên dưới. Mọi loài đều có thể xuất hiện suốt ngày.</p>'+cards
}
function cast(){
 biteAt=2.4+Math.random()*3.39
 fishState('cast')
}
let signalKey='',watchSlot=-1
function signalTick(t,move=false){
 const e=incident(g,t)
 if(e.paused){
   if(signalKey!=='pause'){
     signalKey='pause'
     strip('signal','Tạm ngừng phối hợp','Hai trại đang lo việc tại chỗ.',btn('Về vườn','leave','quiet'))
   }
   return
 }
 if(watchSlot!==e.slot||![e.lead,e.other].includes(campIndex)){
   watchSlot=e.slot;campIndex=e.lead;move=true
 }
 const key=[e.slot,campIndex,e.stage,e.choice,g.power.cut,e.title].join('/')
 if(move)World.observe(campIndex,true)
 if(move||signalKey!==key){
   signalKey=key
   strip('signal',...signalPanel(e,campIndex,t,g.power.cut,btn))
 }
 // Keep the choices mounted during the countdown, even while a finger is down.
 const clock=signalClock(e,t)
 $('signalFill').style.width=clock.percent+'%'
 if($('signalTime').textContent!==clock.text)$('signalTime').textContent=clock.text
}
function openSignal(){
 $('incoming').hidden=true
 watchSlot=-1
 signalTick(now(),true)
}
function followTeam(i){
 campIndex=i
 World.trailView(i)
 const courier=g.outside.visit?.order.i===i
 strip('patrol','<span id="patrolName">'+(courier?'Người đưa tin':camps[i].name)+'</span>',
   '<span id="patrolState">'+observedTask(g,i,courier?1:0,now())+'</span>',
   btn('Người khác','member-'+(g.frontier.groups[i].people>2?2:0))+btn('Về trại','campView-'+i,'alt')+btn('Về vườn','leave','alt'))
}
function watchGang(){
 const r=g.outside.raid
 if(!r)return scout(gang)
 campIndex=gang
 World.inspectMember(gang,raidingPair[0])
 strip('robbery','Dốc Đỏ','<span id="raidStatus" data-id="'+r.id+'">'+robberyStatus(g.outside)+'</span>',
   btn('Xem '+camps[r.target].name,'campView-'+r.target,'alt')+btn('Dốc Đỏ','campView-'+gang,'alt')+btn('Về vườn','leave','quiet'))
}
function inspectMember(k){
 const list=parties[campIndex].slice(0,g.frontier.groups[campIndex].people),m=list[k]
 if(!m)return scout(campIndex)
 if(campActors(g,campIndex,now())[k].absent)return scout(campIndex)
 const traveler=g.frontier.towns[campIndex].list[k]
 if(traveler?.action===15&&peacefulRoutes(g.frontier,now()))return watchGuest(traveler.id)
 World.inspectMember(campIndex,k)
 const s=g.frontier.groups[campIndex]
 const town=g.frontier.towns[campIndex],p=town.list[k]
 const name=p?p.name:s.cycle&&k===1?s.leader:s.cycle&&k===2?resident(campIndex,s.cycle):m.name
 const role=observedTask(g,campIndex,k,now())
 const actors=campActors(g,campIndex,now())
 const next=list.map((_,idx)=>(idx+k+1)%list.length).find(idx=>!actors[idx].absent)
 strip('member',name,'<span id="memberTask" data-slot="'+k+'" data-person="'+p?.id+'">'+role+'</span>',
   (next!==undefined&&next!==k?btn('Người khác','member-'+next):'')+
   btn('Về trại','campView-'+campIndex,'alt')+btn('Về vườn','leave','quiet'))
}
function campAction(i,t){
 const raid=g.outside?.raid
 if(raid&&[gang,raid.target].includes(i))return ['Xem vụ cướp','pillage']
 const e=incident(g,t)
 if(!e.paused&&[e.lead,e.other].includes(i))return ['Xem gần','signal']
 return ['Theo chân','followTeam-'+i]
}
function scout(i){
 if(!g.frontier.groups[i].people)return frontLook(i)
 campIndex=i;World.observe(i)
 const [title,code]=campAction(i,now())
 const aside='<button class="btn" data-focus data-a="'+code+'">'+title+'</button>'
 strip('camp',camps[i].name,groupBadge(i),aside+btn('Chỉ huy','operation-'+i)+
   btn('Bản đồ','valleyMap','alt')+btn('Về vườn','leave','quiet'))
}
function pursuitStatus(){
 const d=g.drop,el=$('courierStatus')
 if(!el||!d)return
 const i=d.winner<0?leading(d):d.winner,n=d.runners[i].pressure
 const text=runnerPosition(d,i).boat?camps[i].name+(d.phase==='return'?' đang chèo thuyền về bến':' đang nhận hàng trên sông'):
   n?camps[i].name+' bị chặn · '+n+' zombie bám theo':
   (d.winner<0?camps[i].name+' đang đến lấy thùng':'Đang mang '+count(d.cargo)+' phần về trại')
 if(el.textContent!==text)el.textContent=text

}
function follow(){
 const d=g.drop,c=camps[d?.winner??g.life.lastCamp]
 const info={
   lowering:['Đang hạ thùng',d&&reqText(d.cargo)],
   approach:['Thùng đang treo trên sông',d?.order?channels[d.order.i].name+' ở dưới tời':'Các nhóm đang ra bến lấy thuyền'],
   pickup:[c?.name+' tới trước!','Đang tháo dây khỏi thùng'],
   raising:['Đang kéo hàng lên',d?.reward&&receipt(d.reward)+' từ trại '+c?.name],
   return:[d?.reward?'Đã nhận '+receipt(d.reward):'Trở về trại '+c?.name,'Đang mang '+(d?count(d.cargo):0)+' phần về lều'],
   home:['Trại '+c?.name+' đã nhận hàng',g.life.lastReply||(g.life.lastReward?'Minh nhận '+receipt(g.life.lastReward):c?.thanks)]
 }[d?.phase||'home']
 const walking=['approach','return'].includes(d?.phase)
 strip('follow',info[0],walking?'<span id="courierStatus"></span>':info[1],
   (!d?btn('Gửi thêm','supply'):'')+btn('Về vườn','leave','alt'))
 pursuitStatus()
}
function delivery(){
 if(g.drop?.phase==='loading'&&release(g))save()
 if(!stale&&g.drop){World.observe('drop');follow()}
}
let lastFire=0,shotNoise
function listenToTeam(j,t){
 if(!ctx||!pref.ambient||document.hidden||outing!=='relief')return
 for(const shot of (j.fight||j.breach).shots){
   if(shot.at<=lastFire||shot.at>t||t-shot.at>190)continue
   lastFire=shot.at
   if(!shotNoise){
     shotNoise=ctx.createBuffer(1,Math.round(ctx.sampleRate*.29),ctx.sampleRate)
     const data=shotNoise.getChannelData(0)
     for(let n=0;n<data.length;n++)data[n]=(Math.random()*2-1)*.29*Math.exp(-n/data.length*7.2)
   }
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
   filter.type='lowpass';filter.frequency.value=shot.enemy?1080:2270
   src.buffer=shotNoise
   src.connect(filter).connect(ctx.destination);src.start()
 }
}
// Moving the pin must not rebuild the sheet under the player's finger.
function trackMapTruck(j){
 if(!j?.road||panel!=='map'&&panel!=='airMap')return
 const pin=$('mapTruck')
 const t=now()
 if(pin)pin.setAttribute('transform',truckTransform(j,t))
 const wing=j.support&&$('supportTruck')
 if(wing)wing.setAttribute('transform',truckTransform(j.support,t))
}
function frame(dt){
 if(!active||stale)return
 const mission=g.rescue.job
 trackMapTruck(mission)
 if(mission?.fight||mission?.breach){
   const t=now()
   if(mission.breach?advanceBreach(g,mission,t):advanceSortie(g,mission,t))save()
   listenToTeam(mission,t)
 }
 calm()
 if(outing==='salon'||outing==='feed')salonStatus()
 if(outing==='glass'&&!panel){
   const index=World.glassTarget()
   if(scopeIndex!==index){
     scopeIndex=index
     const key=$('outing').querySelector('.choices button:nth-child(2)')
     key.dataset.a=index<0?'lenses':'baseCall-'+index
     key.textContent=index<0?'Ngắm cảnh':'Gọi M'+(index+1)
   }
 }
 if(panel==='plot')placeCard()
 outingTime+=dt
 if(outing==='drone')flightFrame(dt,now())
 if(outing==='routine')workTick(now())
 syncOutside(g,now(),!document.hidden)
 if(outing==='fish'){
   if(fishing==='cast'&&outingTime>.933)fishState('wait')
   if(fishing==='wait'&&outingTime>biteAt){fishState('bite');ping(true)}
   if(fishing==='bite'&&outingTime>2.382)fishState('miss')
 }
 if(g.drop)deliveryTick()
 if(outing==='follow')pursuitStatus()
}
function deliveryTick(resume=false){
 const loading=g.drop?.phase==='loading'
 const event=syncDelivery(g,now(),resume)
 if(loading&&g.drop?.phase!=='loading'&&outing==='walk'){
   leave()
   if(g.drop)delivery()
 }
 if(event){
   save()
   if(outing==='follow')follow()
   else if(event==='home'&&!panel)toast(g.life.lastReply?'🛶 '+camps[g.life.lastCamp].name+' · '+g.life.lastReply:'💌 Trại '+camps[g.life.lastCamp].name+' đã nhận thùng.')
   if(event==='paid'){
     if(outing!=='follow')toast('Đã nhận '+receipt(g.drop.reward))
   }
   if(event==='home'||event==='paid'){
     if(panel==='bag'||panel==='fridge')show(panel,true)
     if(outing==='aim')scopeStatus()
     ping(true)
   }
 }
}

function visitStore(){
 return travel(false,()=>{
   strip('walk','Minh đang đến nhà kho','Theo đường mòn sau hồ')
   World.journey('warehouse',()=>{
     if(outing!=='walk')return
     World.visitStore()
     strip('warehouse','Nhà kho','Chạm kệ để xem hàng',btn('Kho đồ','allGoods')+btn('Ra sân','leave','alt'))
   })
 })
}
let shelfIndex=0,stockId=0
function hydroLoad(){
 const {draw,wh}=meter(g)
 return 'Phát '+hydroWatts+' W · Dùng '+draw+' W · Pin '+whText(wh)
}
function openArea(a){
 if(a==='radio')return show('intercom')
 if(a==='suite')return act('suite')
 if(a==='steward')return show('steward')
 if(a==='bodyguard')return show('errands')
 if(a==='terrace')return climbRoof('chair')
 if(a==='summit')return climb()
 if(a==='river')return climb(riverView)
 if(a==='davit')return climb(boatView)
 if(a==='coast')return climb(coastViews[0])
 if(a==='drones')return show('drones')
 if(a==='hydro')return travel(false,()=>{
   World.hydroView()
   strip('hydro','Trạm thủy điện','<span id="hydroLoad">'+hydroLoad()+'</span>',
     btn('Bảng điện','power')+btn('Về vườn','leave','alt'))
 })
 if(a==='lodge')return visitRoom()
 if(a==='warehouse')return visitStore()
 if(a==='visitBarn')return act('visitBarn')
 if(a==='fish'){
   if(!planWork(g,a,{inside:false}))return
   save()
   if(!stale)travel(false,startFishing)
   return
 }
 if(a.startsWith('camp-'))return travel(false,()=>scout(+a.slice(5)))
 if(a==='drop'||a==='barter'){
   if(g.drop)return travel(false,delivery)
   if(waiting(g,now()))return show('visitor')
   if(g.outside?.visit)return show('channelBusy')
   cargo={};deal=a==='barter'?'ammo':'gift'
   return show('drop')
 }
 const history=trailTo(trail,currentPage(),a.startsWith('station-')?'craft':a)
 const open=()=>{trail=history;show(a)}
 if(a==='armory')return travel(true,openRacks)
 if(a.startsWith('station-')&&a!=='station-0')return travel(true,open)
 if(['wood','fish','fruit','station-0'].includes(a))return travel(false,open)
 show(a)
}

// Keep the search input mounted while updating the recipe list, including
// during composition on a phone keyboard. Never interpolate user text as HTML.
let cookbookFilter=0,detailIndex=0
function currentPage(){
 return {panel,scroll:$('content').scrollTop,detailIndex,focusMachine,cookbookFilter,query:$('findDish').value}
}
function openRecipe(name,i){
 const from=currentPage()
 if(name==='cookbook'){
   cookbookFilter=0
   $('findDish').value=i==null?'':items[i][0]
 }else detailIndex=i
 show(name,false,from)
}
function goBack(){
 const previous=trail.pop()
 if(!previous)return close()
 ;({detailIndex,focusMachine,cookbookFilter}=previous)
 $('findDish').value=previous.query
 show(previous.panel,false,null)
 $('content').scrollTop=previous.scroll
}
function prepTime(i){
 const [id]=crafts[i]
 return remaining(duration(g,i))+(meals[id]?' · +'+meals[id]+' no':' · Sơ chế')
}
function makeButton(i){
 if(g.power.cut)return btn('Chờ điện','power','alt')
 const full=g.queues[station(i)].length>=2
 return btn(full?'Đã đủ hai mẻ':'Duyệt chế biến 1 mẻ','approveBatch-'+i,'',full)
}
function recipeRow(i,all=false){
 const [id]=crafts[i],req=recipeNeeds(g,i),ready=available(g,req)
 const info=(all?machines[station(i)][0]+' · ':'')+prepTime(i)
 const missing=Object.entries(req).flatMap(([key,n])=>{
   const any=key==='9'&&flexibleFish.has(id)
   const need=n-(any?fishCount(g):g.inv[key])
   return need>0?[need+' '+(any?'cá bất kỳ':items[key][0].toLowerCase())]:[]
 })
 const desc=info+(ready?'':'<br>Thiếu '+missing.join(', '))
 return '<div class="row dishRow">'+
   '<button class="dishLink" data-a="detail-'+i+'">'+icon(itemIcon(id))+'<span><strong>'+items[id][0]+'</strong><small>'+desc+'</small></span></button></div>'
}
function cookbookList(){
 const list=findRecipes(g,$('findDish').value,cookbookFilter)
 const filters=categories.map((label,i)=>btn(label,'filter-'+i,cookbookFilter===i?'':'alt')).join('')
 return '<div class="cookFilters">'+filters+'</div>'+
   (list.length?'<small class="cookTotal">'+list.length+' công thức · Chạm món để xem cách làm</small>'+list.map(i=>recipeRow(i,true)).join(''):
     note(cookbookFilter===1?'Chưa đủ nguyên liệu. Hãy xem các công thức khác.':'Chưa tìm thấy món phù hợp.')+wide('Xem tất cả','recipesReset',true))
}
function recipePage(i){
 const [id,base]=crafts[i],k=station(i),req=recipeNeeds(g,i),any=flexibleFish.has(id)
 const rows=Object.entries(req).map(([key,n])=>{
   const id=Number(key),parent=recipeIndex.get(id)
   const generic=any&&id===9&&g.inv[9]<n
   const have=generic?fishCount(g):g.inv[id]
   const label=generic?'Cá bất kỳ':items[id][0]
   const desc=have>=n?'Đã đủ':'Thiếu '+(n-have)+' · '+(generic?'Câu ở hồ':sourceFor(id))
   return row(itemIcon(id),label+' · '+have+'/'+n,desc,parent==null||have>=n?'':btn('Cách làm','detail-'+parent,'alt'))
 }).join('')
 const task=available(g,req)?'<small>Máy dùng nguyên liệu trong kho và tự cất thành phẩm.</small>'+makeButton(i):''
 return note(machines[k][0]+' · '+prepTime(i))+
   '<h2>Nguyên liệu</h2>'+rows+
   (any?'<p class="guide">Dùng '+base[9]+' con cá bất kỳ. Ưu tiên cá thường, sau đó mới đến cá hiếm.</p>':'')+
   (task?'<div class="makeNow">'+task+'</div>':'')+(trail.at(-1)?.panel==='craft'&&focusMachine===k?'':link('⚙️','Xem '+machines[k][0].toLowerCase(),'station-'+k))
}

let herdIndex=-1,confirmMeat=false
function openHerd(i=-1){
 herdIndex=i;confirmMeat=false
 show('animals')
 if(i>=0)$('content').querySelector('[data-flock="'+i+'"]')?.scrollIntoView({block:'nearest'})
}
function finishCare(receipt){
 leave()
 if(stale)return
 if(receipt){ping(true);toast(receipt)}
}
function expandHerd(i){
 const box=$('content'),selector='[data-flock="'+i+'"]'
 const anchor=box.querySelector(selector)
 if(!anchor)return
 const top=anchor.getBoundingClientRect().top
 herdIndex=i===herdIndex?-1:i
 show('animals',true)
 const card=box.querySelector(selector)
 box.scrollTop+=card.getBoundingClientRect().top-top
 const bounds=box.getBoundingClientRect(),rect=card.getBoundingClientRect()
 box.scrollTop+=Math.min(rect.top-bounds.top,Math.max(0,rect.bottom-bounds.bottom+5))
}
const mounted=new WeakMap()
function mountSection(el,html){
 if(mounted.get(el)===html)return
 mounted.set(el,html)
 el.innerHTML=html
 el.hidden=!html
}
function show(name,keep=false,from=keep?null:currentPage()){
 if(!keep&&(name==='operation'||name==='guestTeam'))pickedTeams=null
 if(name==='radio')name='intercom'
 if(name!=='contact')silence()
 if(name!=='butcher')confirmMeat=false
 if(!keep)resetPad()
 if(name.startsWith('station-')){focusMachine=Number(name.slice(8));name='craft'}
 if(name==='craft'&&!keep&&focusMachine>=machines.length)focusMachine=0
 if(from&&(panel!==name||name==='detail'))trail=trailTo(trail,from,name)
 let title='',ico=12,body='',common='',tabs='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 if(name==='person'){
   display(callName(speaking)+' · '+assignment(speaking),speaking===chefId?'👩‍🍳':speaking===7?'👒':isHandler(speaking)?'🐕':'🛡️',commandBody(speaking,t))
 }else if(name==='nearKien'){
   const here=accompanying(g.guard)
   display('Vệ sĩ Kiên','🛡️',note(here?'Tôi đi cùng lão đại đến cửa nhà.':'Lão đại cần tôi đi cùng không?')+
     '<div class="choices">'+btn(here?'Về tuần tra':'Đi cùng tôi',here?'retireGuard':'withGuard')+btn('Giao việc','errands','alt')+'</div>')
 }else if(name==='nearMai'){
   display('Đầu bếp Mai','🍲',note('Lão đại muốn dùng gì ạ?')+
     '<div class="choices">'+btn('Chọn món','chef')+
     (can(g,'coffee')?btn('Cà phê · 1 sữa','do-coffee','alt'):'')+'</div>')
 }else if(name==='territory'){
   display('Căn cứ',12,baseMenu())
 }else if(name==='lights'){
   const p=syncPower(g,t)
   display('Chiếu sáng','💡',lightingControls(p,meter(g),t,sheets))
 }else if(name==='garden'){
   const beds=g.plots.map((p,i)=>tile(p?itemIcon(p.id):'🌱','Ô '+(i+1),p?items[p.id][0]:'Đất trống','bedInfo-'+i))
   display('Vườn rau','🌱',grid(beds.join('')))
 }else if(name==='watchlist'){
   display('Lịch trực','🛡️',shiftMenu(t))
 }else if(name==='roles'){
   display('Phân công','📋',crewBoard(g,t))
 }else if(name==='reserve'){
   display('Dự trữ thực phẩm','🥕',reserveCard(g,t)+careCard(t))
 }else if(name==='power'){
   const p=syncPower(g,t),m=meter(g)
   const devices=[['Tủ lạnh',m.fridge],['Bộ đàm'+(m.radio===4?' chờ':''),m.radio],['Lưới điện ngoài thành',m.fence],['Đèn rọi chòi gác',m.spots],['Súng máy thành dưới',m.turret],['Đế sạc drone',m.docks],
     ...machines.map(([label],i)=>[label,m.appliances[i]])]
   common=powerReadout(m)
   display('Bảng điện','⚡',powerControls(m,devices,sheets)+link('💡','Chiếu sáng','lights','Đèn và đèn rọi'))
 }else if(radioPanels.includes(name)&&!useRadio(g,true,t)){
   display('Bộ đàm','📻',note('Mất điện · Chờ sạc '+remaining(meter(g).wait))+wide('Xem bảng điện','power'))
 }else if(name==='errands'){
   display(g.guard.errand?'Chuyến đi của Kiên':'Giao việc cho Kiên','🎒',field.desk(g,t))
 }else if(name==='task'&&proposed){
   display(proposed.title,'🎒',field.check(g,proposed,t))
 }else if(name==='supplies'){
   display('Tủ vật tư','🧰',field.cabinet(g))
 }else if(name==='stations'){
   display('Bộ đàm · M1–M7','📻',wide('Gọi người trong nhà','intercom',true)+stationList(t))
 }else if(name==='medical'){
   const all=g.outposts.map((post,i)=>{
     const w=post.wounded
     return w?.until>t?row('🩹',bases[i].name+' · '+w.name,'Tự hồi phục sau '+remaining(w.until-t),
       btn('Dùng 1 túi thuốc','healUnit-'+i+'-'+w.until,'alt',!(g.guard.materials?.medicine>0))):''
   }).join('')
   display('Quân y','🩹',all||note('Không có người bị thương.'))
 }else if(name==='dispatchTeam'){
   const detail=rescueBoard(g,t,btn,null,!outing||outing==='outpost'&&!g.rescue.job?.guest)
   display('Đội cơ động','📻',detail||note('Các đội đã về trạm.'))
 }else if(name==='stationCall'){
   display(bases[selectedBase].name,'📻',stationCall(selectedBase,t))
 }else if(name==='intercom'){
   display('Bộ đàm · Đội của Minh','📻',intercom(t))
 }else if(name==='contact'){
   display(callName(speaking)+' · '+assignment(speaking),'📻',commandBody(speaking,t))
 }else if(spots[name]){
   display(...corner(name))
 }else if(name==='guestTeam'){
   const request=guestRequest(g,t)
   display('Cứu viện','📻',request?requestCard(g,request,t,btn,sheets.fold,pickedTeams):note('Thuyền đã rời bến.'))
 }else if(name==='visitor'){
   const v=waiting(g,t)
   display(v?camps[v.order.i].name+' cầu cứu':'Dưới chân đồi','🛶',v?guestReport(v,t):note('Không còn ai chờ dưới chân đồi.'))
 }else if(name==='confirm'&&pending){
   const c=channels[pending.i]
   display('Gửi cho '+c.name,'📦',note('Gửi '+goodsText(pending.cargo)+(pending.reward?'. Nhận lại '+receipt(pending.reward):'. Tặng cho trại.'))+
     wide(pending.reward?'Đổi hàng':'Thả hàng xuống thuyền','dispatch'))
 }else if(name==='steward'){
   display('Quản gia Tâm','👒',staffMenu(t))
 }else if(name==='chef'){
   display('Nhờ Mai nấu','👩‍🍳',chefMenu(t))
 }else if(name==='crew'){
   display('Nhà chung · '+householdRadio.length+' người','🏠',crewMenu(t))
 }else if(name==='operation'){
   display(districts[opTarget].name,'📻',commandPanel(g,t,opTarget,opKind,btn,sheets.fold,opUntil,pickedTeams))
 }else if(name==='front'){
   display('Xin bảo hộ','🛶',negotiation(g,t,btn)||note('Thuyền đã rời bến.'))
 }else if(name==='drones'){
   display('Drone của Minh','🛸',fleetPanel(g,btn))
 }else if(name==='airMap'){
   display('Chọn điểm bay',11,frontPanel(g,t,{btn},true)+
     note('Chạm trạm, trại hoặc một điểm bất kỳ. Mũi tên xanh chỉ vị trí và hướng drone.')+wide('Trở lại camera','close'))
 }else if(name==='guard'){
   display('Phòng thủ','🛡️',guardMenu())
 }else if(name==='profile'){
   display('Minh',0,
    needs()+'<p>Tâm lo trang trại, Mai lo bữa ăn. Minh hồi sức khi rảnh. Chỉ bạn mới có thể đánh thức Minh.</p>'+
    row('🔥','Lò sưởi · '+g.life.wood+' củi',warm(g.life)?'Ấm đến '+clockText(g.life.fire):'Đã tắt',btn('Xem lò','hearth')))
 }else if(name==='install'){
  display(app.installed?'Ứng dụng':'Cài ứng dụng',12,installPanel())
 }else if(name==='settings'){
  const toggle=(id,label)=>'<button class="settingToggle" data-a="'+id+'" role="switch" aria-checked="'+!!pref[id]+'"><span>'+label+'</span><i></i></button>'
  const quality=['Tiết kiệm','Cao','Siêu nét']
  display('Cài đặt',12,appRow()+
    '<div class="soundSettings">'+toggle('sound','Tiếng chạm và đọc báo cáo')+toggle('ambient','Âm thanh xung quanh')+toggle('calm','Tự ẩn các nút khi nghỉ')+(window.DeviceMotionEvent?toggle('tilt','Nghiêng máy để nhìn quanh'):'')+'</div>'+
    sheets.fold('picture','Hình ảnh · '+quality[pref.quality],()=>switcher('Chất lượng',quality,pref.quality,quality.map((_,i)=>'quality-'+i))+
      toggle('fps','Hiện FPS')+'<small>'+(World.hardware()?'WebGL 2':'Chế độ tương thích')+' · 95% khung hình gần nhất được vẽ trong thời gian P95 hoặc nhanh hơn.</small>')+
    sheets.fold('progress','Vườn và lưu · '+modes[g.mode],()=>link(11,'Đổi nông trại','modes')+
      row(8,'Tiến độ',transient?'Trình duyệt đang chặn lưu dữ liệu.':'Tự lưu trên trình duyệt này',btn('Lưu ngay','save')))+
    link(10,'Hướng dẫn chơi','help'))
 }else if(name==='help'){
  display('Hướng dẫn',10,
    row(0,'Đi lại','Kéo để nhìn quanh. Dùng cần trái hoặc WASD để đi. Chạm vật gần hoặc nhấn E khi tâm ngắm chuyển vàng. Chụm hai ngón để thu phóng.')+
    row(17,'Minh','Chọn ăn, ngủ hoặc thư giãn. Nhấn Dừng hoặc Thức dậy khi muốn kết thúc.')+
    row(12,'Căn cứ','Tâm lo vườn và vật nuôi. Mai lo bữa ăn. Chọn Bộ đàm để chỉ đạo M1–M7. Mở Nhà chung → Gọi đội để nghe từng người khi cần.')+
    row('⚡','Điện','Xem công suất ở Điện. Đèn nhà và đèn rọi ở Đèn. Ụ súng và lưới điện ở Phòng thủ.')+
    row('🛡️','Trạm gác','Trạm tự giữ rào bằng bốn tháp súng máy và tự lo dự trữ. Chạm M1–M7 trên bản đồ, rồi chọn Bộ đàm để xem kết quả và ra lệnh.')+
    row('🛶','Khách dưới đồi','Thuyền cầu cứu hoặc đổi hàng chờ 2 giờ. Người xin bảo hộ chờ 3 giờ. Đóng game vẫn tính giờ.')+
    row('📻','Điều quân','Chọn nhiệm vụ trên Bản đồ. Sau trận, Minh có 2 giờ để hộ tống hoặc chiếm căn cứ bên tấn công. Giải cứu và phá phong tỏa có hạn 1 giờ. Đội phải xong việc trước hạn, xe có thể về sau.')+
    row(11,'Bản đồ','Chạm một địa điểm để quan sát. Muốn nhìn Minh từ bên ngoài, mở Căn cứ → Drone. Khách chỉ được tới dưới chân đồi.')+
    row(8,'Kho','Xem kho khô, tủ lạnh và vật tư. Cách chế biến nằm trong Căn cứ → Máy móc → Chọn công thức.'))
 }else if(name==='weather'){
  const [current,...later]=skyForecast(t)
  const details=['Tầm nhìn xa, hợp để ngắm thung lũng.','Mây che nắng trên đỉnh núi.','Mưa đang tưới vườn và ruộng lúa.','Sương che các sườn núi phía xa.','Mưa lớn đang tưới cây. Có gió giật và sấm.','Tuyết rơi, kiểm tra độ ẩm trước khi tưới.','Sương giá phủ trên mái nhà và cây rừng.']
  display('Sa Pa · Lào Cai',3,note(air.date+' · Mùa '+seasons[air.season].toLowerCase()+' · '+air.clock+' (UTC+7)')+
    (starlight(air.night,current.sky)>.3?
     row('🌌','Đêm đầy sao','Dải Ngân Hà hiện trên đỉnh núi. Thỉnh thoảng có sao băng.')+
       (!outing&&!g.life.activity?wide(indoors?'Ra sân ngắm Ngân Hà':'Ngắm Ngân Hà','stargaze'):''):
     row(current.icon,current.label,details[current.sky]))+
    (!outing&&!g.life.activity?wide('Xem đồng hồ đeo tay','wrist'):'')+
    '<h2>Dự báo 30 phút tới</h2>'+
    (later.map(p=>row(p.icon,p.clock+' · '+p.label,details[p.sky])).join('')||'<p>Thời tiết ổn định trong nửa giờ tới.</p>')+
    row('🌄','Bình minh '+air.sunrise+' · Hoàng hôn '+air.sunset,'Ước tính theo ngày trong năm tại Sa Pa.')+
    '<p>Thời tiết có thể đổi mỗi 3 phút thực. Mưa và dông bão tưới cây cả khi đóng game.</p>')
 }else if(name==='modes'){
  display('Nông trại',11,'<p>Ba bản lưu riêng trên thiết bị này đều theo giờ thực. Các vườn cũ được giữ nguyên đồ đạc.</p>'+
    modes.map((label,i)=>row(12,label,i===g.mode?'Đang ở đây':read(i,null)?'Đã lưu':'Vườn mới',btn(i===g.mode?'Đang chơi':'Mở','mode-'+i,'',i===g.mode))).join(''))
 }else if(name==='plot'){
   const p=g.plots[selected]
   if(!p)display('Ô '+(selected+1)+' · Đất trống',4,note('Tâm sẽ chọn giống và gieo vụ tiếp theo.')+staffLink())
   else{
   const {left,at,percent,dry,waterAgain}=harvestPlan(p,t)
   const hint=dry?'Cây tạm ngừng lớn cho đến khi được tưới hoặc có mưa.':
     waterAgain?'Đất giữ ẩm đến '+appointment(p.wetUntil)+'.':'Đất đủ ẩm đến khi thu hoạch.'
   const status=left?(dry?'Đất khô':'Đủ ẩm'):'Đã chín'
   display(items[p.id][0]+' · Ô '+(selected+1),itemIcon(p.id),
     '<div class="bedPanel"><div class="bedDisc" style="--amount:'+percent+'%" role="progressbar" aria-label="Cây đã lớn" aria-valuenow="'+percent+'">'+
     icon(itemIcon(p.id))+'<b>'+percent+'%</b></div><div class="bedReadout">'+
     '<strong>'+(left?'Còn '+countdown(left):'Chờ Tâm thu hoạch')+'</strong>'+
     (left?'<span>Dự kiến thu · Giờ Việt Nam</span><time>'+appointment(at)+'</time>':'<span>Đã đủ thời gian sinh trưởng</span>')+
     '</div></div><div class="bedFoot"><span class="'+(dry?'bedDry':'bedWet')+'">'+status+'</span>'+
     '<span>3 phần · '+(storageFor(p.id)==='kho'?'Kho khô':'Tủ lạnh')+'</span></div>'+
     (left?'<p class="bedHint">'+hint+'</p>':'')+staffLink())
   }
 }else if(name==='casebook'){
  display('Chuyến xe 04:17','📻',casebook())
 }else if(name==='map'){
  const page=sheets.current(name)
  // Keep the location IDs stable across the three map sections.
  const all=locations.concat(scenicOverlooks,coastViews)
  const places=ids=>grid(ids.map(i=>i==='suite'?tile('🛏️','Phòng Mai','Trong Nhà chung','suite'):
    tile(all[i][4],all[i][0],all[i][5],'loc-'+i)).join(''))
  display('Bản đồ',11,page===0?frontPanel(g,t,{btn}):
   page===1?summitLink()+link('🛡️','Hai lớp thành','rim','Chòi gác · Tuần chó · Lưới điện')+
     link('⚡','Trạm thủy điện','hydro','Xem guồng')+
     places([0,1,16,'suite',7,2,3,4,5,6,15]):
   link('📻','Chuyến xe 04:17','casebook')+
   link('🏞️','Sông ôm đồi','river','Từ vách núi ra biển')+
   link('🛶','Tời thuyền','davit','Thuyền riêng của Minh')+
   places(coastViews.map((_,i)=>i+locations.length+scenicOverlooks.length))+
   places(scenicOverlooks.map((_,i)=>i+locations.length))+
     sheets.fold('valley','Các điểm dưới chân núi',()=>places([9,10,11,12,13,14]))+
     link('📷','Ẩn giao diện','photo'))
 }else if(name==='activities'){
   display('Minh',0,'<div class="activities">'+tile(17,'Ăn uống','','meal')+tile(19,'Nghỉ ngơi','','sofa')+tile(indoors?4:12,indoors?'Ra vườn':'Vào nhà','','door')+tile(0,'Sức khỏe','','profile')+'</div>'+activities.map(([label,actions])=>'<section class="taskGroup"><h2>'+label+'</h2><div class="activities">'+
     actions.map(([image,title,code])=>tile(image,title,'',code)).join('')+'</div></section>').join(''))
 }else if(name==='butcher'&&herds[herdIndex]){
   display('Xác nhận làm thịt','⚠️',meatDecision(g,herdIndex))
 }else if(name==='animals'){
   display('Vật nuôi',14,careList(g,t,herdIndex,icon))
 }else if(name==='fruit'){
   display('Vườn táo','🍎',note(g.fruit>t?'Táo sẽ chín sau '+remaining(g.fruit-t)+'<br>'+appointment(g.fruit):'Táo đã chín đỏ!')+
   '<p>Tâm phụ trách thu hái. Mỗi lứa được 3 quả, sau '+remaining(appleSeason)+' có lứa mới.</p>'+staffLink())
 }else if(name==='craft'){
   const power=meter(g)
   const j=focusMachine,q=g.queues[j],[machine,ic]=machines[j]
   const labels=machines.map(([label],k)=>{
     const jobs=g.queues[k]
     return label+(jobs[0]?.end<=t?' ✓':jobs.length?' · '+jobs.length:'')
   })
   tabs=switcher('Máy chế biến',labels,j,machines.map((_,i)=>'station-'+i))
   const jobs=q.map(({id,start,end,chef})=>{
     let done=end<=t,wait=start>t
     return row(itemIcon(id),(chef?'Mai · ':'')+items[id][0],done?(chef?'Mai đang dọn món':'Đang chuyển vào '+storageFor(id)):g.power.cut?'Chờ điện · '+remaining(power.wait):wait?'Chờ máy · '+remaining(start-t):('Đang chạy · '+remaining(end-t)+progress((t-start)/(end-start))))
   }).join('')
   display('Máy chế biến',ic,note(machine+' · '+machineWatts[j]+' W khi chạy')+
     (jobs||'<p>Máy đang nghỉ.</p>')+link('📖','Chọn công thức','cookbook'))
 }else if(name==='cookbook'){
   display('Sổ công thức','📖',cookbookList())
 }else if(name==='detail'){
   const id=crafts[detailIndex][0]
   display(items[id][0],itemIcon(id),recipePage(detailIndex))
 }else if(name==='fishbook'){
   display('Sổ câu cá',13,fishBook())
 }else if(name==='shelf'){
   const {count,ids}=shelfStock(g.inv)[shelfIndex]
   display(shelves[shelfIndex][0],8,note(count?ids.length+' loại · '+count+' món':'Kệ đang trống')+
     ids.map(id=>row(itemIcon(id),items[id][0],'Trong kho × '+g.inv[id])).join('')+wide('Quay lại nhà kho','close',true))
 }else if(name==='bag'||name==='fridge'){
   const cold=name==='fridge',dry=shelfStock(g.inv),fresh=fridgeStock(g.inv)
   const total=groups=>groups.reduce((n,x)=>n+x.count,0)
   tabs=switcher('Nơi cất đồ',['Kho khô · '+total(dry),'Tủ lạnh · '+total(fresh)],Number(cold),['bag','fridge'])
   const item=i=>'<li><button data-a="stockItem-'+i+'">'+
     icon(itemIcon(i))+'<span>'+items[i][0]+'</span><b>×'+g.inv[i]+'</b></button></li>'
   const list=ids=>'<ul class="stock">'+ids.map(item).join('')+'</ul>'
   const rows=cold?fresh.filter(x=>x.count).map(x=>'<h2>'+x.label+'</h2>'+list(x.ids)).join(''):
     total(dry)?list(dry.flatMap(x=>x.ids)):''
   display('Kho đồ',8,(cold?'':'<div class="choices">'+btn('Tủ vật tư','supplies','alt')+btn('Kho súng','armory','alt')+btn('Nhà kho','warehouse','alt')+'</div>')+
     (rows?'<small class="stockHint">Chạm để xem vật phẩm.</small>'+rows:note(cold?'Tủ lạnh đang trống.':'Kho khô đang trống.')))
 }else if(name==='stockItem'){
   display(items[stockId][0],itemIcon(stockId),note('Đang có '+g.inv[stockId]+' · '+sourceFor(stockId)))
 }else if(name==='channelBusy'){
   display('Tiếp tế','📦',waiting(g,t)?wide('Gặp khách dưới tời','visitor'):g.outside?.visit?note('Đang có thuyền trên tuyến nhận hàng. Đợi thuyền rời bến để thả hàng.'):wide('Chuẩn bị hàng','drop'))
 }else if(name==='drop'){
   tabs=switcher('Hình thức gửi',['Tặng','Đổi đạn','Đổi súng'],['gift','ammo','rifle'].indexOf(deal),['deal-gift','deal-ammo','deal-rifle'])
   display('Ròng rọc tiếp tế','📦',packingList())
 }
 if(!title||stale)return
 if(sections[name])tabs=switcher(title,sections[name],sheets.current(name))
 $('incoming').hidden=true
 let content=$('content'),scroll=keep?content.scrollTop:0
 // Shared data and navigation stay mounted when only the list changes.
 mountSection($('sheetTop'),common)
 mountSection($('sheetTabs'),tabs)
 const subtitle=name==='profile'?'Ngày '+dayOf(g.life)+' · '+modes[g.mode]:''
 if(keep&&panel===name&&body===show.previous&&title===show.previousTitle&&subtitle===show.previousSubtitle)return
 $('searchBox').hidden=name!=='cookbook'
 if(name==='cookbook')syncKeyboard()
 $('back').hidden=!trail.length
 show.previous=body
 show.previousTitle=title
 show.previousSubtitle=subtitle
 panel=name;$('veil').dataset.panel=name;$('title').textContent=title;$('headingIcon').innerHTML=icon(ico);content.innerHTML=body;$('veil').hidden=false;$('hud').inert=true;content.scrollTop=scroll
 if(name==='settings'){
   const trigger=document.createElement('button')
   trigger.className='settingsTitle';trigger.textContent=title
   let taps=0,first=0
   trigger.onclick=()=>{
     const t=performance.now()
     if(!taps||t-first>3200){first=t;taps=0}
     if(++taps===5){
       taps=0
       const key=document.createElement('button')
       key.className='btn alt';key.textContent='Riêng tư';key.onclick=openPrivate
       content.prepend(key);key.focus();trigger.disabled=true
     }
   }
   $('title').replaceChildren(trigger)
 }
 if(name==='profile'){
   const role=document.createElement('small'),home=document.createElement('span')
   role.textContent='Lão đại'
   home.textContent=subtitle
   $('title').prepend(role)
   $('title').append(home)
 }
 trackMapTruck(g.rescue.job)
 document.querySelector('.close').hidden=false
 World.markPlot(name==='plot'?selected:-1)
 if(name==='plot')placeCard(true)
}
const locations=[['Vườn rau',.31,2.14,1.64,4,'Xem các luống rau'],['Nhà của Minh',0,0,1,12,'Vào trong nhà'],['Chuồng trại',-5.98+west,2.41,2.11,14,'Gà và bò sữa'],['Cối xay',mill.x,mill.z,1.89,'🌾','Xay bột mì'],['Hồ trên núi',6.67+east,.87,1.98,13,'Câu cá'],['Chuồng mái đỏ',-.31,-6.438,1.86,8,'Heo, cừu, ngỗng, cút'],['Vườn cây',-7.47+west,-1.52,1.874,'🍎','Xem vườn táo'],['Góc bếp',2.152,-2.433,1.653,16,'Lò, máy trộn, nồi'],riverView,['Vực đá',-20,5.38,1.469,'⛰️','Vách núi phía tây'],['Rừng thông',33,24,1.18,'🌲','Sườn núi phía đông'],
 ['Thềm đất đỏ',-12.3,18.9,1.037,'🪨','Đường đèo phía tây'],['Đồng lau',12.5,19.3,1.067,'🌾','Lối lên Hồ Sương'],
 ['Đồi cỏ',.4,22.49,1.12,'🌿','Lối mòn đi về phía nam'],['Xe khách bỏ lại',...bus,1.971,'🚌','Bên đèo đất đỏ'],['Nhà kho',storeX,storeZ,2,8,'Sau hồ, cạnh cối xay'],
 ['Nhà chung',lodge.x,lodge.z,2,'🏠','Mái xanh bên chuồng đỏ']]
const boatView=['Tời thuyền',.26,8.32,2.32,'🛶','Thuyền riêng của Minh · Kiên dùng khi ra ngoài',.68,.61,0]
const waterViews=[riverView,boatView,...coastViews]
const sights=[scenicOverlooks.at(-1),...camps.map(c=>[c.name,c.x,c.z,1.92]),...scenicOverlooks.slice(0,-1),...locations.slice(8,15),...coastViews,boatView]
function switchMode(m){
 save()
 if(stale)return
 sheets.reset()
 restoreMode(g,m,read(m,null))
 pref.mode=m;active=true;weatherKey=''
 scene(false,true,true);update();time();toast(modes[m])
 deliveryTick(true)
 if(g.drop?.phase==='loading')delivery()
 else if(g.life.activity)resumeActivity()
 else if(g.fleet.flight&&!g.fleet.flight.dismissed)startPiloting()
 else resumeWatch()
}
// Keep the layout read out of the frame loop. Only the crop's projected
// centre moves when the camera is still settling after a tap.
let cardWidth=0,cardHeight=0,cardLast=''
function placeCard(measure=false){
 if(panel!=='plot')return
 const v=$('veil')
 if(measure){
   const sheet=v.querySelector('.sheet')
   cardWidth=sheet.offsetWidth;cardHeight=sheet.offsetHeight;cardLast=''
 }
 const [u,y,pad]=World.plotPoint(selected)
 const point=cardPosition(innerWidth,innerHeight,cardWidth,cardHeight,u,y,pad)
 const key=point.x+'/'+point.y+'/'+point.edge
 if(key===cardLast)return
 v.style.setProperty('--card-x',point.x+'px')
 v.style.setProperty('--card-y',point.y+'px')
 v.dataset.edge=point.edge
 cardLast=key
}
window.addEventListener('resize',()=>placeCard(true))

let receiptTimer
function showHarvest(field,id){
 if(stale||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!Element.prototype.animate)return
 const [x,y]=World.plotPoint(field)
 const cold=storageFor(id)==='tủ lạnh'
 let tag=document.querySelector('.harvestReceipt')
 if(!tag){
   tag=document.createElement('div')
   tag.setAttribute('aria-hidden','true')
   document.body.append(tag)
 }
 tag.className='harvestReceipt'+(cold?' cold':'')
 tag.innerHTML=icon(itemIcon(id))+'<b>+3</b> '+(cold?'❄ Tủ lạnh':'Kho khô')
 const dest=tag.getBoundingClientRect()
 const el=document.createElement('div')
 el.className='harvestFlight';el.innerHTML=icon(itemIcon(id));el.setAttribute('aria-hidden','true')
 document.body.append(el)
 const arc=el.animate(flightPath(x,y,dest.x+23,dest.y+dest.height/2),{duration:485,easing:'ease-out',fill:'forwards'})
 arc.onfinish=arc.oncancel=()=>el.remove()
 tag.animate([{opacity:.3},{opacity:1}],{duration:280})
 clearTimeout(receiptTimer);receiptTimer=setTimeout(()=>tag.remove(),1120)
}

function clickPlot(i){
 grow(g)
 selected=i;show('plot')
}
function tap(a,i,x,y){
 if(!stale&&active&&!panel&&!g.life.activity){
   if(a==='person'||a==='guest'&&outing==='lodge')return personSheet(i)
   if(!outing&&a==='chef')return personSheet(chefId)
   if(!outing&&a==='steward')return personSheet(stewardPost)
   if(!outing&&a==='bodyguard')return personSheet(bodyguardPost)
   if(outing==='rim'&&a==='rim')return personSheet(i===6?6:onWatch(g.guard,slotOf(i),now()))
 }
 if(!stale&&active&&!panel&&outing==='salon'&&a==='feed'&&bases[i]){
   if(g.power.cut)return toast('Màn hình đang mất điện.')
   g.life.activity.channel=i
   save();if(!stale)monitor()
   return
 }
 if(!stale&&active&&!panel&&outing==='armory'&&a==='rack')return openRacks(i)
 if(!stale&&active&&!panel&&outing==='lodge'){
   if(a==='roles')return act('roles')
   if(a==='guest')return i===chefId?act('chef'):i===7?act('steward'):act('crew')
   if(a==='roomView'||a==='suite')return act(a)
 }
 if(!stale&&active&&!panel&&outing==='outpost'&&a==='baseCall')return act('baseCall-'+i)
 if(!stale&&active&&!panel&&outing==='hydro'&&a==='hydro')return show('power')
 if(!stale&&active&&!panel&&outing==='warehouse'&&a==='shelf'){
   shelfIndex=i;return show('shelf')
 }
 if(!stale&&active&&!panel&&!outing&&a==='duck')return openHerd(pondId)
 if(!stale&&active&&!panel&&!outing&&a==='animals')return openHerd()
 if(!stale&&active&&outing==='barn'&&a==='stall'){
   leave()
   return openHerd(i)
 }
 if(!stale&&active&&outing==='rim'&&a==='rim')return surveyRim(i)
 if(outing==='aim')return
 if(stale||panel||outing||!active||$('hud').hidden)return
 if(a==='bodyguard'&&!g.guard.errand&&!g.guard.raid&&!offDuty(g,6,now()))return show('nearKien')
 if(a==='chef'&&chefShift(now())==='kitchen')return show('nearMai')
 if(a==='book')return routine('novel',true)
 if(a==='bed')return routine('sleep',true)
 if(a==='sofa')return routine('nap',true)
 if(a==='gunControl')return sentries[i]!=null?viewGun(i):show('guard')
 if(a==='herd'&&herds[i])return openHerd(i)
 if(a==='pet'||a==='dog')return routine(a,indoors)
 if(a==='wash')return can(g,'tidy')?routine('tidy',true):toast('Bát đĩa đã sạch.')
 if(a==='lights'||a==='weather')return show(a)
 if(a==='plot')clickPlot(i)
 else if(a==='home')travel(true)
 else if(a==='door')travel(false)
 else if(a){if(a==='craft')focusMachine=0;openArea(a)}

}
function worldLabel(kind){
 if(kind==='drone')return 'Drone của Minh. Lái bằng cần trái hoặc WASD. Vuốt để nhìn, chụm để thu phóng.'
 if(kind==='relief')return 'Theo tổ cứu viện. Kéo để xoay, chụm để thu phóng.'
 if(kind==='convoy')return 'Theo đoàn sơ tán. Kéo để xoay, chụm để thu phóng.'
 if(kind==='fairWalk')return 'Theo người đi chợ. Kéo để xoay, chụm để thu phóng.'
 if(kind==='gun')return 'Xạ thủ điều khiển súng máy nòng đôi ở thành dưới. Kéo để xoay, chụm hai ngón để thu phóng.'
 if(kind==='outpost')return 'Trạm gác của Minh. Kéo để xoay, chụm hai ngón để thu phóng.'
 if(kind==='robbery')return 'Theo dõi băng Dốc Đỏ đi cướp ở bờ ngoài.'
 if(kind==='visitor')return 'Người đưa tin vẫy gọi trên thuyền dưới chân đồi.'
 if(kind==='coast')return 'Sông và vịnh phía đông. Kéo để rà cảnh, chụm hai ngón để thu phóng.'
 if(kind==='armory')return 'Kho súng của Minh. Chạm một giá để xem gần, chạm lần nữa để xem toàn kho.'
 if(kind==='glass')return 'Ống nhòm trên tháp. Kéo để rà cảnh, chụm để thu phóng.'
 if(kind==='deck')return 'Mắt Minh trên tháp. Kéo để nhìn quanh.'
 return !kind?'Góc nhìn của Minh. Kéo để nhìn quanh, chạm vật gần để tương tác.':'Sống giữa mùa zombie. Kéo để xoay, chụm hai ngón để thu phóng.'
}
const pilotKeys=new Set(),flightActions={KeyM:'airMap',KeyV:'airCam',KeyR:'airReturn',Escape:'airReturn',Space:'airHover',Minus:'zoomOut',Equal:'zoomIn'}
let stick=[0,0],lastTelemetry=0
function startPiloting(id,destination){
 if(outing||g.life.activity||g.drop?.phase==='loading')return
 travel(false,()=>{
   const t=now()
   syncGuard(g,t);syncPower(g,t)
   if(id!=null&&!launchDrone(g,id,t)||!g.fleet.flight)return show('drones')
   const f=g.fleet.flight
   delete f.dismissed
   if(destination!=null)sendRecon(g,destination,t)
   save()
   if(stale)return
   resetPad()
   World.pilotView()
   strip('drone','','')
   document.body.classList.add('piloting')
   walkPad.setAttribute('aria-label','Cần lái drone')
   $('outing').innerHTML=flightHUD(f)
   updateHUD(g,t,$)
 })
}
function flightFrame(dt,t){
 const f=g.fleet.flight
 if(!f)return
 let moving=false
 const held=code=>Number(pilotKeys.has(code))
 if(!panel&&!document.hidden&&!f.dockAt&&g.fleet.battery[f.id]-(t-g.power.last)>returnReserve){
   const dx=held('ArrowLeft')-held('ArrowRight'),dy=held('ArrowDown')-held('ArrowUp')
   if(dx||dy)aimCamera(f,dx*dt*1.8,dy*dt)
   const right=stick[0]+held('KeyD')-held('KeyA'),forward=stick[1]+held('KeyW')-held('KeyS')
   moving=!!(right||forward)
   steerDrone(f,right,forward,dt,t)
 }
 if(t-lastTelemetry>=100){lastTelemetry=t;updateHUD(g,t,$,moving)}
}
function pilotAction(a,i,target){
 const t=now()
 syncGuard(g,t);syncPower(g,t)
 const f=g.fleet.flight
 if(!f)return endFlight()
 if(panel==='airMap'){
   if(a==='close'||a==='back'||a==='airMap')return close()
   const point=target??(a==='frontLook'?districts[i]:a==='homeView'?{x:0,z:0}:a==='camp'?camps[i]:a==='lookBase'?bases[i]:null)
   if(!point||f.dockAt)return
   if(!flyTo(f,point.x,point.z,t))return
   close()
   f.pitch=1.43;f.zoom=1
 }else if(a==='airMap'&&!f.dockAt){
   resetPad();show('airMap',false,null)
 }else if(a==='airReturn'){
   resetPad()
   if(f.dockAt){f.dismissed=true;leave();save();return}
   recall(f,t)
 }else if(a==='airCam')f.fpv=!f.fpv
 else if(a==='airOver'){f.fpv=true;f.pitch=1.54;f.zoom=1}
 else if(a==='airHover'){hover(f,t);resetPad()}
 else if(a==='airUp'||a==='airDown')climbDrone(f,a==='airUp'?3:-3)
 else if(a==='zoomIn'||a==='zoomOut')aimCamera(f,0,0,a==='zoomIn'?1.2:1/1.2)
 else if(a==='airArmed'&&!f.dockAt&&f.ammo)f.armed=!f.armed
 else return
 updateHUD(g,t,$);save()
}
function endFlight(){
 if(panel==='airMap')close()
 leave();save()
 if(!stale)toast('Drone đã hạ cánh · Đã trả đạn thừa vào kho')
}
const walkPad=$('walkPad')
let joystick=null
function resetPad(){
 pilotKeys.clear();stick=[0,0]
 joystick=null
 walkPad.firstElementChild.style.transform=''
 World.releaseWalk()
}
function steer(e){
 if(joystick?.id!==e.pointerId)return
 const {x,y,r}=joystick,dx=e.clientX-x,dy=e.clientY-y,d=Math.hypot(dx,dy)
 const amount=Math.min(1,Math.max(0,(d/r-.12)/.88))/Math.max(1,d)
 walkPad.firstElementChild.style.transform='translate('+dx*amount*r+'px,'+dy*amount*r+'px)'
 if(outing==='drone')stick=[dx*amount,-dy*amount]
 else World.moveStick(dx*amount,-dy*amount)
}
walkPad.onpointerdown=e=>{
 if(joystick||e.button!==0)return
 const box=walkPad.getBoundingClientRect()
 joystick={id:e.pointerId,x:box.left+box.width/2,y:box.top+box.height/2,r:box.width*.315}
 walkPad.setPointerCapture(e.pointerId)
 steer(e)
}
walkPad.onpointermove=steer
walkPad.onlostpointercapture=walkPad.onpointerup=walkPad.onpointercancel=e=>{
 if(e.pointerId!==joystick?.id)return
 joystick=null
 walkPad.firstElementChild.style.transform=''
 stick=[0,0]
 World.moveStick(0,0)
}
window.addEventListener('blur',resetPad)
window.addEventListener('resize',resetPad)
document.addEventListener('visibilitychange',resetPad)
window.addEventListener('keyup',e=>{pilotKeys.delete(e.code);World.walkKey(e.code,false)})
function act(code,el){
 let [a,num]=code.split('-'),i=Number(num),t=now()
 if(a==='noticeNext'){
   const list=alerts(g,t)
   if(list.length)nextNotice=list[(list.findIndex(q=>q[4]===currentNotice)+1)%list.length][4]
   return broadcast(t)
 }
 if(el===$('noticeAction')){
   if(panel||outing||g.life.activity||!alerts(g,t).some(x=>x[4]===currentNotice&&x[2]===code))return broadcast(t)
   nextNotice=''
 }
 if(a==='refresh'){location.reload();return}
 if(stale||!active&&a!=='mode')return
 if(a==='wrist'&&!outing&&!g.life.activity){
   close()
   if(World.liftHand('time'))toast(air.clock)
   return
 }
 if(a==='person'&&householdRadio.includes(i))return personSheet(i)
 if(a==='here'&&['person','contact'].includes(panel)&&i===speaking){
   const order=code.split('-')[2]
   if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện.')
   if(!World.instructVisitor(i,t,order))return show(panel,true)
   close();update()
   if(!stale)toast(callName(i)+(order==='follow'?' đang đi cùng Minh.':' sẽ gác ở đây 3 phút.'))
   return
 }
 if(a==='summon'||a==='dismiss')return radioMeeting(i,a==='dismiss',t)
 if(a==='seeOrder'&&guards.includes(i)&&!outing&&!indoors&&!panel&&!g.life.activity){
   if(activeOrder(g.guard,i,t)?.drill){close();return surveyRim(i)}
   return toast('Đã kết thúc lượt kiểm tra.')
 }
 if(a==='give')return giveCommand(i,code.split('-')[2],code.split('-')[3],t)
 if(panel==='person'&&a==='close')return close()
 if(panel==='person'&&a==='back')return goBack()
 if(a==='listenHere'&&['contact','person'].includes(panel)&&!outing&&!g.life.activity){
   if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện.')
   close();radioNoise();World.liftHand('radio')
   const line=reportText(g,speaking,t)
   toast(callName(speaking)+' · '+line)
   const voice=localVoice()
   if(voice){
     const speech=new SpeechSynthesisUtterance(reportText(g,speaking,t,true))
     speech.voice=voice;speech.lang=voice.lang
     window.speechSynthesis.speak(speech)
   }
   return
 }
 if(panel==='weather'&&a==='stargaze'&&!outing&&!g.life.activity){
   const air=climate(t)
   if(starlight(air.night,air.sky)<=.3)return show('weather',true)
   return travel(false,()=>{
     World.gazeUp(now())
     toast('Vuốt để nhìn quanh · Chụm hai ngón để thu phóng')
   })
 }
 if(outing==='drone')return pilotAction(a,i)
 if(a==='valleyMap'){
   if(outing)leave()
   sheets.select('map',0)
   return show('map')
 }
 if((panel==='operation'||panel==='guestTeam')&&!g.rescue.job&&['teamSolo','teamPair','teamPick'].includes(a)){
   if(a==='teamSolo')pickedTeams=null
   if(a==='teamPair'&&!pickedTeams)pickedTeams=code.split('-').slice(1,3).map(Number)
   if(a==='teamPick'&&pickedTeams&&bases[i]){
     if(pickedTeams.includes(i))pickedTeams=pickedTeams.filter(k=>k!==i)
     else pickedTeams=[...pickedTeams.slice(-1),i]
   }
   return show(panel,true)
 }
 if(a==='operation'&&districts[i]&&(!outing||outing==='camp'||outing==='front')){
   const [,,selected,end]=code.split('-').map(Number)
   const kind=selected??choicesAt(g,i)[0]??0
   const deadline=operationDeadline(g.frontier,i,kind)
   if(end!=null&&(end!==deadline||t>=end||!choicesAt(g,i).includes(kind)))return toast('Yêu cầu đã thay đổi')
   if(outing)leave()
   opTarget=i;opKind=kind;opUntil=deadline
   return show('operation')
 }
 if(panel==='medical'&&a==='healUnit'){
   if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện')
   if(!medevac(g,i,Number(code.split('-')[2]),t))return show(panel,true)
   update()
   if(!stale)show(panel,true)
   return
 }
 if(panel==='operation'&&!outing){
   if(a==='opKind'&&choicesAt(g,opTarget).includes(i)){opKind=i;opUntil=operationDeadline(g.frontier,opTarget,i);return show('operation',true)}
   if(a==='reconSite'&&i===opTarget){
     const battery=g.fleet.battery
     return startPiloting(g.fleet.flight?null:battery.indexOf(Math.max(...battery)),i)
   }
   if(['deployUnit','retreat'].includes(a)){
     const [,,dest,cycle,kind,deadline,second]=code.split('-').map(Number)
     if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện')
     syncGuard(g,t)
     const ok=a==='retreat'?withdraw(g,i,t):
       dest===opTarget&&kind===opKind&&deadline===opUntil&&deploy(g,dest,cycle,kind,i,t,deadline,second)
     if(ok){save();radioNoise()}
     if(ok&&!stale&&a==='deployUnit'&&!g.life.activity){
       close();return watchRelief(g.rescue.job)
     }
     if(!stale)show('operation',true)
     return toast(ok?'Đã nhận lệnh của lão đại':'Tình hình đã thay đổi. Hãy xem lại.')
   }
 }
 if(a==='pact'&&panel==='front'){
   const id=Number(code.split('-')[2])
   if(!agree(g,id,i,t))return toast('Thuyền đã rời bến hoặc thỏa thuận đã thay đổi.')
   save();if(!stale)goBack()
   return
 }
 if(a==='envoyView'&&panel==='front'&&atFoot(g,t)){
   if(outing||g.life.activity)return toast('Minh đang bận')
   return travel(false,()=>{
     const e=atFoot(g,now())
     if(!e)return show('front')
     World.districtView({x:3.9,y:-6.9,z:12.18})
     strip('envoy',districts[e.i].name+' xin bảo hộ','Đại diện chờ trên thuyền',btn('Thương lượng','front')+btn('Về vườn','leave','alt'))
   })
 }
 if(a==='convoy'&&panel==='map'&&!outing&&activeConvoy(i))return travel(false,()=>watchConvoy(i))
 if(a==='front'&&(!outing||outing==='envoy')){
   if(outing)leave()
   return show('front')
 }
 if(a==='nextGuest'&&outing==='fairWalk'){
   const guests=fairTravelers(g.frontier,t),index=guests.findIndex(p=>p.id===followGuest)
   return watchGuest(guests[(index+1)%guests.length]?.id)
 }
 if(a==='followFair'&&outing==='fair'){
   const guests=fairTravelers(g.frontier,t)
   const p=guests.find(v=>v.id===i)||guests.find(v=>v.stage!=='stall')||guests[0]
   if(!p)return toast('Đoàn đã về trại')
   return watchGuest(p.id)
 }
 if(a==='riverFair'&&outing==='fairWalk')return watchFair()
 if(a==='riverFair'&&panel==='map'&&peacefulRoutes(g.frontier,t)){
   return travel(false,watchFair)
 }
 if(a==='frontLook'&&districts[i]){
   if(outing==='front')return frontLook(i)
   if(outing||g.life.activity)return toast('Minh đang bận')
   return travel(false,()=>frontLook(i))
 }
 if(a==='drones'&&!outing)return show('drones')
 if(panel==='drones'&&(a==='takeoff'||a==='resumeAir'))return startPiloting(a==='takeoff'?i:null)
 if(a==='quickCall'&&!outing&&!panel&&!g.life.activity){
   const q=g.guard.rally
   if(q&&t<q.until)return personSheet(q.id)
   return show('intercom')
 }
 if(a==='reach')return World.useNearby()
 ping()
 if(a==='viewGun'&&sentries[i]!=null){
   if(outing==='gun'||outing==='aim')return viewGun(i)
   if(!outing&&panel==='guard')return travel(false,()=>viewGun(i))
   return
 }
 const atGun=outing==='gun'&&!panel&&a==='turret'&&i===gunIndex
 if(atGun||panel==='guard'&&['turret','turretsOn','turretsOff'].includes(a)){
   const index=a==='turret'?i:null,on=a==='turret'?!g.power.turrets[i]:a==='turretsOn'
   if(!switchTurret(g,index,on,t))return toast('Chờ thủy điện sạc pin')
   save()
   if(!stale){powerBadge();if(atGun)viewGun(i);else show(panel,true)}
   return
 }
 if(panel==='lights'&&['beam','beamsOn','beamsOff'].includes(a)){
   const index=a==='beam'?i:null
   if(!switchBeam(g,index,a==='beam'?!g.power.spotlights[i]:a==='beamsOn',t))
     return toast('Chờ thủy điện sạc pin')
   save()
   if(!stale){powerBadge();show(panel,true)}
   return
 }
 if(a==='master'||panel==='lights'&&['light','allOn','allOff'].includes(a)){
   const ok=a==='light'?cycleLight(g,i,t):switchAll(g,a==='master'?!g.power.lights.every(Boolean):a==='allOn',t)
   if(!ok)return toast('Chờ sạc · '+remaining(meter(g).wait))
   if(outing==='hydro')$('hydroLoad').textContent=hydroLoad()
   save();powerBadge();World.weather(air.night,sky,air.dusk)
   if(panel==='lights')show('lights',true)
   else toast(g.power.lights.every(Boolean)?'Đã bật tất cả đèn · '+meter(g).draw+' W tổng':'Đã tắt tất cả đèn')
   return
 }
 if(a==='section'&&sheets.select(panel,i)){
   show(panel,true)
   $('content').scrollTop=0
   return
 }
 if(a==='fold'&&panel){
   const y=el.getBoundingClientRect().top
   sheets.toggle(num)
   show(panel,true)
   const anchor=$('content').querySelector('[data-a="'+code+'"]')
   if(anchor){
     const list=anchor.closest('.residents > .foldBody')||$('content')
     list.scrollTop+=anchor.getBoundingClientRect().top-y
     if(anchor.getAttribute('aria-expanded')==='true'){
       const bounds=list.getBoundingClientRect()
       const overflow=anchor.nextElementSibling.getBoundingClientRect().bottom-bounds.bottom+6
       list.scrollTop+=Math.max(0,Math.min(overflow,anchor.getBoundingClientRect().top-bounds.top))
     }
   }
   return
 }
 if(a==='withGuard'||a==='retireGuard'){
   close()
   if(g.guard.errand||g.guard.raid||offDuty(g,6,t)||indoors)return toast('Kiên đang bận.')
   const follow=accompany(g.guard,a==='withGuard',t)
   return toast(follow?'Kiên sẽ đi cùng Minh trong sân.':'Kiên trở lại đường tuần tra.')
 }
 if(a==='chef')return show('chef')
 if(panel==='contact'&&a==='readReport'&&i===speaking)return readReport(i,t)
 if(panel==='guard'&&a==='supplyWatch'){
   const msg=rearm(g.guard,'watch')
   if(msg){log(g.life,msg,t);update()}
   if(!stale){show('guard',true);toast(msg||'Không cần cấp thêm đạn.')}
   return
 }
 if(panel==='chef'&&a==='autoServe'){
   setService(g,g.estate.kitchen.autoServe===false,t)
   save();time()
   if(!stale)show(panel,true)
   return
 }
 if((panel==='meal'&&['plated','keepDish'].includes(a)||panel==='chef'&&a==='orderDish')){
   const plate=g.estate.kitchen.plate
   if(a==='orderDish'){
     if(!orderDish(g,i,t))return toast('Món này chưa thể nấu. Hãy kiểm tra bếp.')
     update();show('chef',true)
     return toast('Mai · “Vâng, lão đại! Tôi sẽ làm '+items[i][0].toLowerCase()+'.”')
   }
   if(!plate||plate.at!==i)return show(panel,true)
   if(a==='keepDish'){
     if(storePlate(g,i)){update(indoors);show(panel,true);toast('Đã cất '+items[plate.id][0]+' vào tủ lạnh.')}
     return
   }
   if(g.life.activity||g.life.hunger>=99.5)return
   if(outing)leave()
   return routine('eat',true,{id:plate.id,name:items[plate.id][0],plateAt:i})
 }
 if(panel==='chef'&&a==='close')return close()
 if(a==='suite'){
   if(outing&&outing!=='lodge')return
   close();World.viewSuite()
   return strip('suite','Phòng Mai · Nhà chung','<span id="suiteStatus">'+roomStatus(t)+'</span>',btn('Trở về','leave'))
 }
 if(a==='crew'||a==='roles')return show(a)
 if(panel==='meal'){
   if(a==='dine'){
     const result=sitDown(g,i,t)
     if(!result){show('meal',true);return toast('Ca trực hoặc số phần ăn vừa thay đổi.')}
     update()
     if(stale)return
     return visitRoom(true)
   }
 }
 if(outing==='lodge'){
   if(a==='roomView'){closeUp=World.roomView();return roomStrip(t)}
   if(a==='brew'){
     if(!sitDown(g,'coffee',t))return toast('Hãy kiểm tra sữa và giờ uống cà phê.')
     update()
     if(!stale)visitRoom(true)
     return
   }
 }
 if(a==='recallUnit'&&outing==='relief'&&trackingJob===i){
   if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện')
   if(!withdraw(g,i,t))return toast('Đội đang về trạm.')
   save();radioNoise();$('recallTeam').hidden=true
   return toast('Đã gọi đội về.')
 }
 if(a==='switchPickup'&&outing==='relief')return watchRelief(g.rescue.job,false,!watchingWing)
 if(a==='switchRelief'&&outing==='relief')return watchRelief(g.rescue.job,!watchingSite)
 if(a==='followRelief'){
   const j=g.rescue.job
   if(!j?.road||j.start!==i)return toast('Xe đã về trạm')
   if(outing==='outpost')leave()
   if(outing||g.life.activity)return toast('Minh đang bận.')
   close();return watchRelief(j,false,code.split('-')[2]==='1')
 }
 if(a==='lookBase'&&bases[i]){
   if(outing==='outpost'||outing==='aim'&&g.guard.raid?.sector===i){close();return watchBase(i)}
   if(outing||g.life.activity)return toast('Minh đang bận. Có thể gọi trạm qua bộ đàm.')
   return travel(false,()=>watchBase(i))
 }
 if(panel==='power'&&a==='lights')return show('lights')
 if(outing&&panel){
   if(a==='back')return goBack()
   if(a==='close')return close()
 }
 if(a==='riverWatch'&&outing==='outpost')return g.guard.raid?watch('raider'):watchBase(viewedBase)
 if(a==='stations'||a==='dispatchTeam')return show(a)
 if(a==='baseCall'&&bases[i]){
   if((outing==='salon'||outing==='feed')&&g.power.cut)return toast('Bộ đàm đang mất điện.')
   if(outing==='glass'&&(World.glassTarget()!==i||g.power.cut))return toast(g.power.cut?'Bộ đàm đang mất điện.':'Hướng ống nhòm vào trạm cần gọi.')
   selectedBase=i
   if(useRadio(g,true,t))radioNoise()
   return show('stationCall')
 }
 if(a==='rescueGuest'&&panel==='guestTeam'){
   if(!useRadio(g,true,t)){show(panel,true);return toast('Bộ đàm đang mất điện')}
   syncGuard(g,t)
   syncOutposts(g,t)
   if(!dispatchRescue(g,i,Number(code.split('-')[2]),true,t,code.split('-').map(Number)[3])){show(panel,true);return toast('Tình hình đã thay đổi. Hãy xem lại.')}
   update()
   if(stale)return
   radioNoise()
   if(!outing&&!g.life.activity&&g.rescue.job?.blockedRoute){close();return watchRelief(g.rescue.job)}
   show('dispatchTeam',false,null)
   toast(teamName(g.rescue.job)+' · Đã nhận lệnh cử '+totalCrew(g.rescue.job)+' người.')
   return
 }
 if(a==='postOrder'){
   if(panel!=='stationCall'||i!==selectedBase)return
   if(!useRadio(g,true,t))return show(panel,true)
   const order=Number(code.split('-')[2])
   syncGuard(g,t)
   if(issueOrder(g,i,order,t)){
     const msg=bases[i].captain+' đã nhận lệnh '+baseOrders[order][0].toLowerCase()+'.'
     log(g.life,msg,t)
     save()
     if(!stale){radioNoise();show(panel,true);toast(msg)}
   }
   return
 }
 if(a==='power')return show('power')
 if(outing){
   if(outing==='armory'&&indoors){
     if(a==='rackWall')return openRacks()
     if(a==='rearm'){
       const msg=rearm(g.guard,num)
       if(msg){save();if(!stale){openRacks(num==='spare'?-1:rackIndex);toast(msg)}}
       return
     }
   }
   if(outing==='signal'){
     if(a==='signalLook'){
       campIndex=i;return signalTick(t,true)
     }
   }
   if(outing==='warehouse'){
     if(a==='close')return close()
     if(a==='allGoods'){leave();return show('bag')}
   }
   if(outing==='story'){
     if(a==='caseExit'){leave();return show('casebook')}
     if(a==='listen'&&cut===0)return playCut(chapter,1)
     if(a==='answer'&&cut===1&&decide(g,chapter,i)){
       save();if(!stale)playCut(chapter,2)
       return
     }
     if(a==='recall'&&cut===1&&answers(g)[chapter]!=null)return playCut(chapter,2)
     if(a==='forwardCase'&&cut===2)return chapter<4?playCut(chapter+1,0):playCut(4,3)
   }
   if(outing==='pond'&&a==='duckPanel'){leave();return openHerd(pondId)}
   if(outing==='barn'&&a==='choosePen'){leave();openHerd();$('herdBarn').scrollIntoView({block:'start'});return}
   if(outing==='stewardView'&&a==='staffMenu'){leave();return show('steward')}
   if(outing==='salon'||outing==='feed'){
     const state=g.life.activity
     if(!state||state.key!=='salon')return
     if(a==='leave')return leave()
     if(a==='channelNext'){
       state.channel=(state.channel+1)%bases.length
       save();if(!stale)return outing==='feed'?monitor():salonBar()
     }
     if(a==='feed')return monitor()
     if(a==='strike'){World.shootPool();return}
     if(a==='rackBalls'){state.pool=newGame();save();return}
     if(['tv','pool','desk'].includes(a)){
       state.room=a
       if(outing==='feed')World.clubCamera()
       save();if(!stale)salonBar()
     }
     return
   }
   if(outing==='terrace'){
     const active=g.life.activity
     if(active?.key!=='terrace')return
     if(a==='bath'){
       active.seat=active.seat==='spa'?'chair':'spa'
       save();if(!stale)roofBar()
     }else if(a==='serveRoof'){
       if(!terraceOrder(g,i,t))toast('Món này chưa sẵn sàng.')
       save();if(!stale)roofBar()
     }else if(a==='downstairs'||a==='leave'){
       stopActivity(g);save()
       if(!stale){strip('walk','Xuống sân','');World.leaveRoof(leave)}
     }
     return
   }
   if(outing==='deck'||outing==='glass'){
     if(a==='raise'||a==='lower')return showDeck(a==='raise')
     if(a==='lenses')return viewSight(sight)
     if(a==='descend')return downLadder()
   }
   if(outing==='summit'){
     if(a==='deck')return showDeck()
     if(a==='lenses')return viewSight(waterViews.includes(sights[sight])?0:sight)
     if(a==='descend')return downLadder()
   }
   if(outing==='coast'){
     if(a==='lower')return showSummit()
     if(a==='descend')return downLadder()
     if(a==='prevSight'||a==='nextSight'){
       const next=waterViews.indexOf(sights[sight])+(a==='prevSight'?-1:1)
       return viewSight(sights.indexOf(waterViews[(next+waterViews.length)%waterViews.length]))
     }
   }
   if(outing==='lenses'){
     if(a==='lower')return showSummit()
     if(a==='prevSight'||a==='nextSight')return viewSight(sight+(a==='prevSight'?-1:1))
   }
   if(outing==='rim'){
     if(a==='rim')return surveyRim()
     if(a==='callKien'){leave();return act('contact-'+bodyguardPost)}
     if(a==='postNext')return surveyRim(nextWatch(g,rimIndex,t))
     if(a==='cliff'&&g.guard.raid){leave();return startWatch('raider')}
   }
   if(outing==='aim'){
     if(a==='hunt'||a==='cliff')return watch(a==='hunt'?'zombie':'raider')
     if(a==='barter'){leave();return openArea(a)}
   }
   if(a==='zoomIn'||a==='zoomOut')return World.magnify(a==='zoomIn'?1.18:.847)
   if(a==='leave'&&outing!=='walk')return leave()
   if(a==='followTeam'&&['camp','patrol'].includes(outing))return followTeam(i)
   if(a==='member'&&['camp','member','patrol'].includes(outing))return inspectMember(i)
   if(a==='signal'&&outing==='camp')return openSignal()
   if(a==='pillage'&&outing==='camp')return watchGang()
   if(a==='campView'&&['patrol','member','robbery'].includes(outing))return scout(i)
   if(a==='visitor'&&outing==='visitor'){leave();return show('visitor')}
   if(a==='nextCamp'&&outing==='camp')return scout(i)
   if(a==='supply'&&['camp','follow'].includes(outing)){leave();return openArea('drop')}
   if(a==='recast'&&['catch','miss'].includes(fishing))return cast()
   if(a==='hook'&&fishing==='bite'){
     fishState('catch',landFish(g,t));update();ping(true)
   }
   return
 }
 if(a==='signal')return travel(false,openSignal)
 if(a==='chapter')return beginChapter(i)
 if(a==='ending')return beginChapter(4,3)
 if(a==='casebook')return show('casebook')
 if(a==='stock'&&panel==='supplies'){
   const result=useSupplies(g,num,t)
   if(result)update()
   show('supplies',true)
   const info=$('materialUpdate')
   if(result&&info)info.textContent=result
   return
 }
 if(a==='task'&&panel==='errands'){
   const offer=previewOrder(g,num,t)
   if(!offer||offer.done||g.guard.errand)return show('errands')
   proposed=offer
   return show('task')
 }
 if(a==='sendKien'&&panel==='task'&&proposed){
   const ok=sendKien(g,proposed.key,proposed.day,t)
   proposed=null
   if(!ok){goBack();return toast('Lệnh đã thay đổi hoặc thiếu hàng. Hãy kiểm tra lại.')}
   update()
   if(stale)return
   if(trail.at(-1)?.panel==='errands')trail.pop()
   show('errands',false,null)
   ping(true)
   return
 }
 if(a==='post'&&panel==='errands'&&i===bodyguardPost)return travel(false,()=>surveyRim(i))
 if(a==='contact'&&householdRadio.includes(i)){
   speaking=i
   if(useRadio(g,true,t))radioNoise()
   return show('contact')
 }
 if(a==='post'&&!outing&&(['person','contact'].includes(panel)&&speaking===i||panel==='watchlist'&&guards.includes(i)))return travel(false,()=>surveyRim(i))
 if(a==='visitor')return show('visitor')
 if(a==='lookGuest'&&waiting(g,t))return travel(false,()=>{
   const v=waiting(g,now())
   if(!v)return toast('Khách đã rời tời')
   World.observe('visitor')
   strip('visitor',channels[v.order.i].speaker+' gọi lên từ thuyền',guestReason(v),
     btn('Nghe báo cáo','visitor')+btn('Về vườn','leave','alt'))
 })
 if(a==='decline'&&panel==='visitor'){
   if(turnAway(g,i,t)){update();close();return toast('Đội gác đã cho thuyền quay về')}
   return show('visitor',true)
 }
 if(a==='promise'&&panel==='visitor'){
   const v=waiting(g,t)
   if(!v||v.id!==Number(code.split('-')[2]))return show('visitor',true)
   const q=request(g,v.order.i,num,t)
   if(!q||q.done||g.drop||!available(g,q.cargo))return show('visitor',true)
   pending={...q,id:v.id}
   return show('confirm')
 }
 if(a==='dispatch'&&panel==='confirm'&&pending){
   const q=request(g,pending.i,pending.kind,t)
   if(JSON.stringify(q?.cargo)!==JSON.stringify(pending.cargo)||!dispatch(g,pending.i,pending.kind,pending.day,t,pending.id)){
     goBack();return toast('Khách đã rời đi hoặc hàng đã đổi. Hãy xem lại.')
   }
   pending=null;update();if(!stale)travel(false,delivery)
   return
 }
 if(a==='steward')return show('steward')
 if(panel==='steward'){
   if(a==='staffView')return travel(false,()=>{
     World.followSteward()
     strip('stewardView','Quản gia Tâm','<span id="staffState">'+staffStatus(now())+'</span>',btn('Quản gia','staffMenu','alt')+btn('Về vườn','leave'))
   })
   if(a==='staffCancel'){
     cancelOrder(g,t)
     save();return show('steward',true)
   }
 }
 if(panel==='guard'){
   if(a==='post')return travel(false,()=>surveyRim(i))
   if(a==='defense'){
     syncGuard(g,t)
     const p=syncPower(g,t)
     p[a]=!p[a]
     save()
     if(!stale){powerBadge();show('guard',true)}
     return
   }
 }
 if(a==='summit')return climb()
 if(a==='river')return climb(riverView)
 if(a==='davit')return climb(boatView)
 if(a==='coast')return climb(coastViews[0])
 if(a==='rim')return travel(false,()=>surveyRim())
 if(a==='cliff'&&!g.guard.raid)return show('guard')
 if(a==='cliff'||a==='hunt')return startWatch(a==='cliff'?'raider':'zombie')
 if(a==='deal'&&panel==='drop'){deal=num;return show('drop')}
 if(a==='more'||a==='less'){
   if(panel!=='drop')return
   const n=(cargo[i]||0)+(a==='more'?1:-1)
   if(n<0||n>g.inv[i]||a==='more'&&count(cargo)>=capacity)return
   if(n)cargo[i]=n;else delete cargo[i]
   return show('drop',true)
 }
 if(a==='send'){
   if(panel!=='drop')return
   if(waiting(g,t))return show('visitor')
   if(g.outside?.visit)return toast('Đợi thuyền rời tuyến nhận hàng')
   if(!pack(g,cargo,t,deal))return
   cargo={};update();return travel(false,delivery)
 }
 if(a==='tv'||a==='desk')return enterSalon(a)
 if(a==='terrace'||a==='spa')return climbRoof(a==='spa'?'spa':'chair')
 if(a==='watchDuck')return travel(false,()=>{
   strip('pond','Vịt Cỏ','Cả đàn bơi quanh cầu câu',btn('Xem đàn','duckPanel')+btn('Về vườn','leave','alt'))
   World.approach(lake.x,.42)
 })
 if(a==='animals')return openHerd()
 if(a==='care'&&herds[i])return openHerd(i)
 if(panel==='animals'){
   if(a==='expandHerd'&&herds[i])return expandHerd(i)
   if(a==='prepareMeat'&&i===herdIndex&&g.flocks[i]?.adults>2){
     confirmMeat=true
     return show('butcher')
   }
 }
 if(panel==='butcher'){
   if(a==='keepHerd'){confirmMeat=false;return goBack()}
   if(a==='approveMeat'&&confirmMeat&&i===herdIndex&&herds[i]&&g.flocks[i].adults>2){
     const ok=orderSteward(g,{key:'butcher',id:i,confirmed:true},t)
     confirmMeat=false
     if(ok)update()
     if(!stale){
       goBack()
       toast(ok?'Tâm · “Rõ, lão đại. Tôi nhận lệnh.”':'Tâm đang bận hoặc tình trạng đàn đã thay đổi.')
     }
     return
   }
 }
 if(a==='visitBarn')return travel(false,()=>{
   strip('walk','Đến chuồng','Đang đi tới cửa chuồng')
   World.journey('barn',()=>{
    if(outing!=='walk')return
    strip('barn','Chuồng mái đỏ','Chạm từng đàn để xem báo cáo',btn('Xem đàn','choosePen')+btn('Ra sân','leave','alt'))
    World.visitBarn()
   })
 })
 if(a==='pillage'&&panel==='map')return travel(false,watchGang)
 if(a==='camp')return openArea(code)
 if(a==='door'||a==='home')return travel(!indoors)
 if(a==='photo'){close();$('hud').hidden=true;$('unhide').hidden=false;return}
 if(a==='unhide'){$('hud').hidden=false;$('unhide').hidden=true;return}
 if(a==='eat')return routine('eat',true,{id:i,name:items[i][0]})
 if(a==='do'&&['sleep','nap','novel','coffee','tidy','pet','dog','treat','dogTreat',...petGames].includes(num)){
   const inside=withPet(num)?indoors:true
   return routine(num,inside,num==='treat'?{treatId:+Object.keys(chooseFish(g,1)??{})[0]}:{})
 }
 if(a==='stockItem'&&items[i]){stockId=i;return show('stockItem')}
 if(a==='bedInfo'&&i>=0&&i<g.plots.length){selected=i;return show('plot')}
 if(a==='uses'&&i===152)return openArea('drop')
 if(a==='cookbook'||a==='uses')return openRecipe('cookbook',a==='uses'?i:null)
 if(a==='detail')return openRecipe('detail',i)
 if(a==='filter'||a==='recipesReset'){
   if(a==='recipesReset')$('findDish').value=''
   cookbookFilter=i||0;return show('cookbook')
 }
 if(a==='back')return goBack()
 if(a==='close'){close();return}
 if(a==='mode')return switchMode(i)
 if(a==='installNow')return installApp()
 if(a==='cacheRetry'){app.prepare();return show('install',true)}
 if(a==='updateApp'){save();if(!stale)app.update();return}
 if(a==='fps'){pref.fps=!pref.fps;World.showFPS(pref.fps);save();show('settings',true);return}
 if(a==='quality'){pref.quality=i;save();World.quality(i);show('settings',true);return}
 if(a==='station')return ['craft','detail','bag','fridge','activities'].includes(panel)?show(code):openArea(code)
 if(a==='see'){
   return travel(i>0,()=>World.approach(machines[i][3],machines[i][4]))
 }
 if(a==='calm'){pref.calm=!pref.calm;save();return show('settings',true)}
 if(a==='tilt')return toggleTilt()
 if(a==='sound'||a==='ambient'){pref[a]=!pref[a];unlock();syncAir();save();show('settings',true);return}
 if(a==='save'){save();toast(transient?'Trình duyệt đang chặn lưu dữ liệu':'Đã lưu trên thiết bị');return}
 if(a==='zoomIn'||a==='zoomOut'){World.magnify(a==='zoomIn'?1.18:.847);return}
 if(a==='homeView')return travel(false,()=>World.go())
 if(a==='resetcam'||a==='center'){close();World.go();return}
 if(a==='loc'){
   if(i===16)return visitRoom()
   if(i===15)return visitStore()
   if(i===5)return act('visitBarn')
  const spot=locations[i]??scenicOverlooks[i-locations.length]??coastViews[i-locations.length-scenicOverlooks.length]
  if(!spot)return
  if(i>=8)return climb(spot)
  const [,x,z]=spot
  return travel(i===1||i===7,()=>{if(i!==1)World.approach(x,z)})
 }
 if(a==='warmHouse'&&panel==='hearth'){
   if(!can(g,'flame'))return
   if(offDuty(g,stewardPost,t)?.key==='sleep')return toast('Tâm đang ngủ.')
   g.life.wood--;g.life.fire=Math.max(g.life.fire,g.life.minutes)+360
   log(g.life,'Tâm đã nhóm lò theo lệnh của lão đại.',t)
   update(true);if(!stale)show('hearth',true)
   return
 }
 if(a==='approveBatch'&&panel==='detail'&&i===detailIndex){
   if(!produce(g,i,t))return toast('Máy bận, mất điện hoặc nguyên liệu đã thay đổi.')
   log(g.life,'Lão đại duyệt chế biến · '+items[crafts[i][0]][0],t)
   update();if(stale)return
   show('station-'+station(i));return toast('Máy sẽ tự chuyển thành phẩm vào kho hoặc tủ lạnh.')
 }
 openArea(a)
}
// Drag the heading to dismiss a sheet. Scrolling its content stays native.
const handle=document.querySelector('.sheet header')
let drag=null
handle.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||!active||stale||e.target.closest('button'))return
 drag={id:e.pointerId,y:e.clientY}
 handle.setPointerCapture(e.pointerId)
})
handle.addEventListener('pointermove',e=>{
 if(e.pointerId===drag?.id)handle.parentElement.style.translate='0 '+Math.max(0,e.clientY-drag.y)+'px'
})
function endDrag(e){
 if(e.pointerId!==drag?.id)return
 const dismiss=e.type==='pointerup'&&e.clientY-drag.y>66
 handle.parentElement.style.translate=''
 drag=null
 if(dismiss&&active&&!stale)close()
}
for(const event of ['pointerup','lostpointercapture','pointercancel'])handle.addEventListener(event,endDrag)
// Safari's visual viewport shrinks and pans independently of 100dvh.
function syncKeyboard(){
 const screen=window.visualViewport
 if(!screen||$('searchBox').hidden)return
 $('veil').style.setProperty('--available',Math.round(screen.height)+'px')
 $('veil').style.setProperty('--pan',Math.round(screen.offsetTop)+'px')
}
for(const event of ['resize','scroll'])window.visualViewport?.addEventListener(event,syncKeyboard)
$('findDish').addEventListener('input',()=>{if(panel==='cookbook')show('cookbook')})
$('findDish').addEventListener('keydown',e=>{
 e.stopPropagation()
 if(['Enter','Escape'].includes(e.key))e.target.blur()
})
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]')
 if(!el&&outing==='drone'&&panel==='airMap'&&!stale){
   const map=e.target.closest('.atlas')
   if(map){
     const r=map.getBoundingClientRect()
     return pilotAction('point',null,chartPoint((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height))
   }
 }
 if(el&&!el.disabled)act(el.dataset.a,el)
 else if(e.target===$('veil')&&active)close()
})
window.addEventListener('keydown',e=>{
 if(!active)return
 if(outing==='drone'){
   if(e.altKey||e.metaKey||e.ctrlKey||stale)return
   if(panel){if(!e.repeat&&['Escape','KeyM'].includes(e.code))close();return}
   if(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){
     e.preventDefault();pilotKeys.add(e.code)
   }else{
     const action=e.code==='KeyQ'?'airDown':e.code==='KeyE'?'airUp':flightActions[e.code]
     if(action){e.preventDefault();if(!e.repeat)act(action)}
   }
   return
 }
 if(!panel&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&['summit','deck','glass'].includes(outing)){
   if(outing!=='summit'){
     if(World.walkKey(e.code,true)){e.preventDefault();return}
     if(e.code==='KeyE'){if(!e.repeat)act(outing==='deck'?'raise':'lower');return}
     if(e.key==='Escape'){if(!e.repeat)act(outing==='glass'?'lower':'descend');return}
   }
 }
 if(!outing&&!panel&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
   if(World.walkKey(e.code,true)){e.preventDefault();return}
   if(e.code==='KeyE'){if(!e.repeat)World.useNearby();return}
 }
 if(e.key==='Escape'&&panel)return close()
 if(outing==='armory'&&rackIndex>=0&&e.key==='Escape')return openRacks()
 if(outing==='warehouse'&&e.key!=='Escape')return
 if(e.key==='Escape'&&outing==='feed')return act('desk')
 if(e.key==='Escape'&&outing==='terrace')return act('downstairs')
 if(e.key==='Escape'&&outing==='lenses')return showSummit()
 if(e.key==='Escape'&&(outing==='summit'||outing==='coast'))return downLadder()
 if(e.key==='Escape'&&outing){if(outing!=='walk'&&!sleeping(g.life.activity?.key))leave();return}
 if(e.key==='Escape'){$('unhide').hidden=true;$('hud').hidden=false}
 if(panel)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')World.swivel(e.key==='ArrowLeft'?-.137:.137)
 if(['+','=','-'].includes(e.key))World.magnify(e.key==='-'?.91:1.098)
})
window.addEventListener('pagehide',()=>{silence();save()})
try{
 syncOutside(g,now(),false)
 await World.init(g,tap,frame)
 World.firstPerson(true)
 $('world').setAttribute('aria-label',worldLabel())
 World.showFPS(pref.fps)
 worldReady=true
 $('hud').hidden=false;$('loading').hidden=true;mainUI();time();save()
 deliveryTick(true)
 if(g.drop?.phase==='loading')delivery()
 else if(g.life.activity)resumeActivity()
 else if(g.fleet.flight&&!g.fleet.flight.dismissed)startPiloting()
 else resumeWatch()
 setInterval(()=>{
  if(!active||stale||document.hidden)return
  time();World.sync()
  if(['person','operation','front','drones','territory','lights','watchlist','roles','reserve','garden','channelBusy','crew','chef','steward','power','activities','fridge',...radioPanels,'errands','guard','map','animals','craft','plot','fruit','hearth','sofa','meal','pet','dog','profile','bed','wash','wood','book'].includes(panel)&&!document.querySelector('#veil button:active'))show(panel,true)
 },500)
}catch(err){
 console.error(err)
 const hint=typeof WebAssembly==='undefined'?'Hãy mở trên trình duyệt hỗ trợ WebAssembly.':
   'Kiểm tra kết nối rồi tải lại để nhận đủ dữ liệu trò chơi. Đừng xóa dữ liệu trang vì có chứa bản lưu.'
 $('loading').innerHTML='<b>Chưa mở được nông trại</b><p>'+hint+'</p><button class="btn" onclick="location.reload()">Tải lại</button>'
}
