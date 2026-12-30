import {reliefFocus,reliefStatus} from './relief-scene.js'
import {contactName,contactPlace,trappedPost} from './perimeter.js'
import {convoyPose,convoyStatus} from './convoys.js'
import {fairSite,fairTravelers,fairStatus} from './fair.js'
import {resident,peacefulRoutes} from './valley-days.js'
import {newsPanel} from './valley-reports.js'
import {choicesAt,commandPanel,deploy,medevac,surveyDistricts,sendRecon,withdraw} from './operations.js'
import {atFoot,agree} from './diplomacy.js'
import {syncConflict,battleTitle} from './conflict.js'
import {districts,faction} from './frontier.js'
import {chapterHint,chroniclePanel,currentLead} from './chronicle-panel.js'
import {frontPanel} from './front-panel.js'
import {launchDrone,steerDrone,aimCamera,climbDrone,returnReserve,recall,hover,flyTo} from './flight.js'
import {fleetPanel,flightHUD,updateHUD,chartPoint} from './drone-panel.js'
import {syncRescue,distress,guestRequest,dispatchRescue,declineRescue,destination,headcount,rescueStage} from './rescue.js'
import {requestCard,rescueBoard,dutyRoster} from './rescue-panel.js'
import {bases} from './outpost-sites.js'
import {equipment,stationSize,orders as baseOrders,syncOutposts,issueOrder,fieldState} from './outposts.js'
import {robberyStatus} from './raids.js'
import {gang,raidingPair,parties} from './camp-people.js'
import {census} from './camp-cast.js'
import {syncOutside,situation,waiting,turnAway} from './outsiders.js'
import {starlight} from './stars.js'
import {lodge,mill} from './yard-plan.js'
import {crewBoard} from './crew-board.js'
import {offDuty,canVisit,teaBreak,chat,sitDown,nextWatch,replacement} from './crew.js'
import {task as currentTask} from './residents.js'
import {incident,settleSignal} from './incidents.js'
import {signalCard,signalPanel,signalClock} from './signal-view.js'
import {farmOutlook} from './provisions.js'
import {fieldPanels} from './field-panel.js'
import {previewOrder,sendKien,settleErrand,useSupplies,supplies,missionState,tripTime} from './errands.js'
import {choices as menuChoices,orderDish,storePlate,setService} from './kitchen.js'
import {provisions} from './mess.js'
import {enlist,orderSteward,cancelOrder} from './steward.js'
import {chefId,chefStatus,chefShift,roomStatus} from './chef.js'
import {roster,householdRadio,stewardPost,callName,assignment,reportFrom,staffProgress} from './intercom.js'
import {bodyguardPost,household} from './household.js'
import {sentries,posts,guards,partner,slotOf,duty,isHandler,rationPlan,coverage,member} from './watch.js'
import {rearm} from './armory.js'
import {careList,attention,gatherAtPen} from './care.js'
import {alerts,territory,briefing,storeBatches,reserveCard} from './domain.js'
import {settlements} from './settlements.js'
import {sections,activities,trailTo,switcher,shortcut,sectionState} from './sheets.js'
import {campMap} from './atlas.js'
import {cardPosition,flightPath} from './bed.js'
import {percent,whText,powerReadout,powerControls,beamControls,turretControls} from './electric-panel.js'
import {syncPower,meter,switchBeam,machineWatts,hydroWatts,capacityWh,cycleLight,switchAll,useRadio} from './power.js'
import {storeX,storeZ,shelves,shelfStock,fridgeStock,storageFor} from './warehouse.js'
import {setupPwa,installSteps} from './pwa.js'
import {answers,decide,episodes,finale} from './nightbus.js'
import {expedition} from './expeditions.js'
import {herds,pondId,herdJob,syncFlocks} from './herds.js'
import {categories,findRecipes,sourceFor} from './cookbook.js'
import {species,fishIds,fishCount,chooseFish,landFish,rarity,period,weightText} from './lake.js'
import {flexibleFish,ingredients} from './catalog.js'
import {appointment,countdown,climate,skyForecast,isRain,seasons,dateText,OFFSET,remaining,minuteOf,HOUR,DAY} from './climate.js'
import {atmosphere} from './ambience.js'
import {channels,contact,request} from './radio.js'
import {raidStatus,patrolTick,sectors,syncGuard,postFor,burstRounds,switchTurret} from './defense.js'
import {runnerPosition,leading,bus,camps,terraces,count,capacity,quote,receipt,dispatch,pack,release,syncDelivery} from './valley.js'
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
function syncAir(){ambient?.(pref.ambient&&!stale&&!document.hidden,indoors,warm(g.life),sky)}
function unlock(){
 if(!pref.ambient&&!pref.sound)return
 try{
   ctx??=new AudioContext()
   if(ctx.state==='suspended')ctx.resume()
   ambient??=atmosphere(ctx)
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
function save(){
 if(stale)return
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
 const report=reportFrom(g,i,t,i===stewardPost),voice=localVoice()
 if(!stop&&voice&&report){
   const line=new SpeechSynthesisUtterance(callName(i)+'. '+report.voice+' '+report.extra)
   line.voice=voice;line.lang=voice.lang
   reading={id:i,line}
   line.onend=line.onerror=()=>{if(reading?.line===line)reading=null}
   window.speechSynthesis.speak(line)
 }
 show('briefing',true)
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
 const warning=Boolean(g.guard.raid)
 $('sentry').classList.toggle('warning',warning)
 $('sentry').dataset.a=warning?'cliff':'guard'
 $('sentryLabel').textContent=warning?'Đột nhập!':'Canh gác'
 $('sentry').setAttribute('aria-label',warning?'Kẻ đột nhập ở '+breach():'Canh gác')
 $('hunger').textContent=Math.round(g.life.hunger)+'%'
 $('rest').textContent=Math.round(g.life.rest)+'%'
 $('joyfill').style.width=g.life.joy+'%'
 $('joytxt').textContent='♥ '+Math.round(g.life.joy)+'%'
 const badge=$('alerts'),n=g.estate?.kitchen?alerts(g,now()).length:0
 badge.hidden=!n
 if(badge.textContent!==String(n))badge.textContent=n
}
function update(rebuild=false){
 save();World.sync(rebuild);mainUI()
}
let air=climate(now())
let lastSave=0
document.addEventListener('visibilitychange',()=>{if(stale)return;syncOutside(g,now(),false);time();deliveryTick(!document.hidden);syncAir();if(document.hidden){silence();save()}})
let seenRaid
function time(){
 const t=now(),l=g.life
 const trip=g.rescue.job
 if(syncRescue(g,t,!document.hidden&&!g.guard.raid)){
   save()
   if(trip&&!g.rescue.job){
     if(panel==='supplies')show('supplies',true)
     if(!panel&&!outing&&!document.hidden)toast('Tổ M'+(trip.source+1)+' đã về · '+(supplies(trip.reward)||'Đủ quân số'))
   }
 }
 syncOutside(g,t,!document.hidden)
 const prior=g.frontier.battle,chapter=g.frontier.thread,serial=g.frontier.society?.serial
 if(!document.hidden&&surveyDistricts(g,t)){
   save()
   if(!panel&&!l.activity)toast('Đã ghi hình manh mối · Xem Thế lực thung lũng')
 }
 syncConflict(g,t,!document.hidden)
 if(prior!==g.frontier.battle||chapter!==g.frontier.thread||serial!==g.frontier.society?.serial){
   save()
   if(prior!==g.frontier.battle&&g.frontier.battle&&!panel&&!outing&&!l.activity&&!document.hidden)toast(battleTitle(g.frontier.battle)+' · Xem Thế lực')
 }
 const raid=g.outside.raid
 if(seenRaid!==raid?.id){
   seenRaid=raid?.id
   if(!panel&&!outing&&!document.hidden&&!l.activity&&raid?.phase==='out')
     toast('Dốc Đỏ đi cướp '+camps[raid.target].name+' · Mở Bản đồ để theo dõi')
 }
 const lit=warm(l)
 if(settleSignal(g,t))save()
 if(settleErrand(g,t)){
   save();ping(true)
   if(panel==='supplies')show('supplies',true)
   else if(!panel&&!outing)toast('Kiên đã về · '+supplies(g.guard.lastTrip.reward))
   if(outing==='rim'&&rimIndex===bodyguardPost)rimStatus()
 }
 const oldPlate=g.estate?.kitchen?.plate?.at,table=g.life.plate+'|'+g.life.cup
 const changed=enlist(g,t)
 const stocked=storeBatches(g,t)
 syncLife(g,t)
 const kitchen=g.estate.kitchen
 if(changed||stocked){
   save();World.sync(indoors&&oldPlate!==kitchen.plate?.at||stocked||indoors&&table!==g.life.plate+'|'+g.life.cup)
   if(oldPlate&&kitchen.lastService?.at>t-1200&&!panel&&!outing&&!document.hidden)
     toast('Mai đã phục vụ '+items[kitchen.lastService.id][0].toLowerCase()+' · No '+Math.round(l.hunger)+'%')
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
   toast(g.power.cut?'Cạn điện · Máy tạm dừng để sạc pin':'Đã có điện · Máy tiếp tục chạy')
 }
 broadcast(t)
 inviteToTable()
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
     toast('Tổ cứu viện đã về trạm · '+(trip?supplies(trip.reward):'Đủ quân số'))
   }else{
     $('reliefStatus').textContent=reliefStatus(j,t)
     if(j.contact&&t>=j.back&&!$('switchTeam').hidden){
       if(watchingSite)watchRelief(j)
       $('switchTeam').hidden=true
     }
   }
 }
 if(outing==='siege'){
   const q=distress(g,t)
   if(q)$('siegeTime').textContent=Math.ceil((q.until-t)/1000)+' giây'
   else {leave();if(panel)close();toast('Trạm đã tự xử lý')}
 }
 if(outing==='outpost')$('baseStatus').textContent=baseStatus(viewedBase)
 if(outing==='signal')signalTick(t)
 if(outing==='robbery'){
   const status=$('raidStatus')
   if(raid&&+status.dataset.id!==raid.id)watchGang()
   else status.textContent=robberyStatus(g.outside)
 }
 if(outing==='envoy'&&!atFoot(g,t))leave()
 if(outing==='front'){
   const b=g.frontier.battle,s=g.frontier.groups[viewedDistrict]
   $('frontState').textContent=b?.target===viewedDistrict?battleTitle(b)+' · '+Math.ceil((b.end-t)/1000)+' giây':chapterHint(g.frontier,viewedDistrict)||s.people+' người · '+(s.owner!=null?'Bị '+districts[s.owner].name+' chiếm':s.people?districts[viewedDistrict].trade:'Đang chờ tái định cư')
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
   if(p?.id!==Number(badge.dataset.person))scout(campIndex)
   else if(p.action===15&&peacefulRoutes(g.frontier,t))watchGuest(p.id)
   else badge.textContent=(town.chief===p.id?'Trưởng trại · ':'')+currentTask(p)
 }
 if(outing==='camp')$('campWork').textContent=census(g,campIndex,t)+' · '+situation(g,campIndex,t)
 if(outing==='visitor'&&!waiting(g,t))leave()
 if(panel==='visitor'&&!document.querySelector('#veil button:active'))show('visitor',true)
 if(panel==='confirm'&&pending?.id!==waiting(g,t)?.id){pending=null;goBack()}
 if(outing==='patrol'){
   const e=expedition(g,campIndex,t)
   $('patrolName').textContent=g.outside.visit?.order.i===campIndex?'Người đưa tin':e.title
   $('patrolState').textContent=e.label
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
 wash:['Bồn rửa','🫧',[],''],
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
 const reason=used?'Mai nhé':key==='flame'?(l.wood?'Đủ ấm':'Hết củi'):key==='coffee'?'Hết sữa':key==='dogTreat'?'Hết bánh':key==='treat'?'Hết cá':'Đã sạch'
 const fish=key==='treat'?chooseFish(g,1):null
 const hint=key==='coffee'?' · có '+g.inv[7]:key==='dogTreat'?' · có '+g.inv[10]:key==='treat'?fish?' · '+items[Object.keys(fish)[0]][0]:' · Hết cá':''
 return row(ic,label,again?(key==='novel'?'Đọc lại trang đang mở':'Đã được cộng niềm vui hôm nay'):desc+hint,btn(allowed?petGames.includes(key)?'Chơi':({sleep:'Đi ngủ',nap:'Nghỉ',novel:'Đọc',pet:'Vuốt ve',dog:'Xoa đầu',dogTreat:'Cho ăn',wood:'Gom củi',coffee:'Pha',treat:'Cho ăn',flame:'Nhóm lửa',tidy:'Rửa'})[key]:reason,'do-'+key,'',!allowed))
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
   return [title,ic,note(l.hunger>=99.5?'Minh đã no':intro)+plateCard()+chefLink(now())+tidy+
     (food||note('Chưa có đồ ăn trong tủ lạnh.'))+ritual('coffee')]
 }
 return [title,ic,note(intro)+keys.map(ritual).join('')+after]
}
function scene(inside,reset=true,restore=false){
 close()
 if(restore||inside!==indoors){
   document.body.classList.remove('asleep')
   indoors=inside;weatherKey='';selected=-1
   document.body.classList.toggle('inside',inside)
   $('door').innerHTML=icon(inside?4:12)+'<span>'+(inside?'Ra vườn':'Vào nhà')+'</span>'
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
 ledge:'Kẻ đột nhập đã tới hàng chông',landed:'Kẻ đột nhập đã ngã xuống bờ',
 falling:'Kẻ đột nhập đang rơi…',sinking:'Mục tiêu đang chìm dưới sông',clear:'Đợt đột nhập đã kết thúc'
}
const breach=()=>g.guard.raid?sectors[g.guard.raid.sector].name:''
let opTarget=0,opKind=0,viewedDistrict=0,targetKind='',campIndex=0,lastRaidState=''
const staffLink=()=>link('👒','Quản gia Tâm','steward',staffStatus(now()))
const staffStatus=t=>staffProgress(g,t)
const chefLink=t=>link('👩‍🍳','Đầu bếp Mai','chef',chefStatus(g,t))
function inviteToTable(){
 const k=g.estate?.kitchen,plate=k?.plate,el=$('mealBell')
 if(k?.autoServe!==false){el.hidden=true;return}
 el.hidden=!plate||!!panel||!!outing||!$('incoming').hidden||!!g.life.activity||stale
 if(!plate)return
 const text='Mai mời lão đại dùng bữa · '+items[plate.id][0]
 if(el.textContent!==text)el.textContent=text
 if(!plate.invited&&!document.hidden&&!sleeping(g.life.activity?.key)){
   plate.invited=true
   ping(true)
   if(el.hidden)toast(text)
   save()
 }
}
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
 const room=link('🛏️','Xem phòng của Mai','suite',roomStatus(t))
 const p=k.pot,job=p&&g.queues[p.machine][0]
 const eta=p?Math.max(p.due,p.ready?0:(job?.end||t)+8000):k.due
 const automatic=k.autoServe!==false,last=k.lastService
 const service=row('🍽️',automatic?'Mai tự phục vụ · Bật':'Minh tự chọn giờ ăn',
   (automatic?'Khi Minh rảnh và độ no còn 80% trở xuống, Mai mang món đến và dọn bát.':'Mai sẽ mời khi món sẵn sàng.')+
   (last?'<br>Đã phục vụ · '+items[last.id][0]+' · '+clockText(minuteOf(last.at)):''),
   btn(automatic?'Tự chọn':'Giao Mai lo','autoServe','alt'))
 const heading=note('Mai · '+chefStatus(g,t))+service+
   plateCard()+row('🕰️',p?'Dọn bàn lúc '+clockText(minuteOf(eta)):'Bữa tiếp theo · '+clockText(minuteOf(eta)),
   p&&!p.ready?machines[p.machine][0]+' · '+(g.power.cut?'Đang chờ sạc pin':remaining(eta-t)):'Giờ Việt Nam')
 const ids=menuChoices(g)
 const reason=phase!=='kitchen'||minuteOf(t)%1440>=1270?'Mai nhận đặt món từ 05:20 đến 21:10.':
   k.plate?.serving!=null?'Mai sẽ nhận món mới sau bữa này.':k.plate?'Ăn hoặc cất phần đã dọn trước khi đặt món.':p?'Mai đang chuẩn bị bữa.':
   g.power.cut?'Đang chờ thủy điện sạc pin.':!ids.length?'Đang chờ Tâm thu hoạch hoặc máy trống.':''
 const order=reason?'<small>'+reason+'</small>':sheets.fold('maiMenu','Đặt Mai nấu ngay · '+ids.length+' món',()=>
   '<p>Mỗi mẻ cho cả nhà dùng một thùng lúa và nguyên liệu bên dưới.</p>'+
   ids.map(id=>{
     const i=recipeIndex.get(id)
     return row(itemIcon(id),items[id][0],remaining(duration(g,i))+' · '+reqText(crafts[i][1]),btn('Gọi món','orderDish-'+id))
   }).join(''))
 return heading+order+room+careCard(t)
}
function careCard(t){
 const {care:c,kitchen:k}=g.estate
 if(!k)return ''
 const at=ms=>clockText(minuteOf(ms))
 const {missing}=provisions(g,t)
 return row('🍚','Bếp ăn của Mai','Bữa sáng 07:00 · Trưa 12:00 · Tối 18:00'+
   (c.last?'<br>Đã chia lúc '+at(c.servedAt)+' · '+c.last:'')+
   (missing?'<br>Đang chờ '+missing+' phần ăn':'')+
   '<br>Tâm lo nguyên liệu · '+(k.stores[52]||0)+' thùng lúa · '+Object.values(k.stores).filter(n=>n>0).length+' loại nông sản')
}
function staffMenu(t){
 const {last,priority,transfer}=g.estate,j=g.steward
 const busy=priority||j&&!j.auto
 const outlook=farmOutlook(g,t)
 const reserves=sheets.fold('feedPlan','Dự báo 7 ngày · '+outlook.title,()=>{
   const due=outlook.risk.map(({i,at})=>row(herds[i].icon,herds[i].name,at<=t?'Đang thiếu':'Có thể thiếu sau '+remaining(at-t))).join('')
   const wait=g.plots.every(Boolean)?Math.min(...g.plots.map(p=>p.duration-p.grown)):null
   const when=wait==null?'Tâm sẽ gieo':wait>0?'Ô trống sau '+remaining(wait):'Vụ kế tiếp'
   return due+row(itemIcon(outlook.next),when,items[outlook.next][0]+' · '+remaining(items[outlook.next][2]*DAY)+' đủ ẩm')+
     (outlook.held?note('Giữ cho Minh · '+reqText(outlook.held)):'')+
     '<small>Tính theo kho và các luống thu đúng hạn nếu được tưới đủ. Mỗi phần chỉ tính cho một đàn.</small>'
 })
 const header=row('👒','Công việc của Tâm',staffStatus(t))+
   (transfer&&t-transfer.at<DAY?note(transfer.text):'')+
   '<div class="choices">'+btn(offDuty(g,7,t)?'Xem Tâm ở Nhà chung':'Theo dõi Tâm','staffView')+
   (busy?btn('Hủy lệnh','staffCancel','alt'):'')+'</div>'+
   (last?'<small>Gần nhất · '+last+'</small>':'')+
   reserveCard(g,t)+reserves+careCard(t)
 const stats=attention(g,t)
 return header+link(14,'Xem đàn','animals',stats.ready+' đàn có sản phẩm · '+stats.hungry+' đàn đói')+
   link(4,'Xem vườn','loc-0',g.plots.filter(Boolean).length+'/'+g.plots.length+' ô đã trồng')+
   link('🍎','Vườn táo','fruit',g.fruit>t?remaining(g.fruit-t):'Táo đã chín')
}
const field=fieldPanels({note,row,link,wide,btn,reqText})
let proposed=null
const radioPanels=['intercom','contact','stations','stationCall']
let selectedBase=0,viewedBase=0
function stationsLink(){
 const q=distress(g,now()),j=g.rescue.job
 return link('📻',q?'Cầu cứu · '+destination(q):j?'M'+(j.source+1)+' đang cứu viện':'Trạm gác của Minh','stations',
   q?q.reason:j?.road?reliefStatus(j,now()):j?rescueStage(j,now()):'Gọi 7 trạm trưởng · Ra lệnh')
}
function baseDuty(i,t){
 const j=g.rescue.job
 const here=headcount(g,i,t)
 const duty=g.guard.raid?.sector===i?'Chặn địch':distress(g,t)?.target===i?'Cầu cứu':
   j?.source===i?(j.size??1)+' đi cứu viện':here>stationSize?'Có chi viện':baseOrders[g.outposts[i].order][0]
 return here+' tại trạm · '+duty
}
function baseStatus(i){
 const s=g.outposts[i]
 return baseDuty(i,now())+' · '+s.food+' phần ăn'
}
let trackingJob,watchingSite
function watchRelief(j,site=false){
 if(!j?.road||j!==g.rescue.job)return toast('Xe đã về trạm')
 trackingJob=j.start
 watchingSite=site
 const side=j.contact?.side??1
 World.followTraveler(t=>reliefFocus(j,t,site),site?1.36:1.59,side*(site?1.27:.75))
 const title='M'+(j.source+1)+' · '+bases[j.source].squad[0]+' dẫn '+(j.size-1)+' lính'+(j.contact?' giải vây M'+(j.target+1):' tiếp tế')
 const switcher=j.contact?'<span id="switchTeam">'+btn(site?'Theo đội':'Hiện trường','switchRelief','alt')+'</span>':''
 strip('relief',title,'<span id="reliefStatus">'+reliefStatus(j,now())+'</span>',switcher+btn('Về vườn','leave','quiet'))
}
function watchSiege(id){
 const q=distress(g,now())
 if(q?.id!==id||!q.contact)return toast('Tín hiệu đã kết thúc')
 World.followTraveler(t=>trappedPost(q,t),1.32,q.contact.side*1.27)
 strip('siege',contactName(q)+' · '+contactPlace(q),q.contact.pack.length+' zombie sát rào · Còn <span id="siegeTime">'+Math.ceil((q.until-now())/1000)+' giây</span>',
   btn('Cử lính','baseCall-'+q.target)+btn('Về vườn','leave','alt'))
}
function watchBase(i){
 viewedBase=i
 const {captain,name}=bases[i]
 World.observeOutpost(i)
 strip('outpost','M'+(i+1)+' · '+name+' · Trạm trưởng '+captain,'<span id="baseStatus">'+baseStatus(i)+'</span>',
   btn('Bộ đàm','baseCall-'+i)+(g.guard.raid?.sector===i?btn('Xem sông','riverWatch','danger'):btn('Trạm tiếp','lookBase-'+((i+1)%bases.length),'alt'))+btn('Về vườn','leave','alt'))
}
function stationList(t){
 return (!outing?frontLink():'')+rescueBoard(g,t,btn,null,!outing||outing==='outpost'&&!g.rescue.job?.guest)+bases.map(({captain,name},i)=>{
   const alert=g.guard.raid?.sector===i||distress(g,t)?.target===i
   return '<button class="radioEntry" data-a="baseCall-'+i+'">'+icon(alert?'🚩':'🛡️')+
     '<span><strong>M'+(i+1)+' · '+name+' · '+captain+'</strong><small>'+sectors[i].name+' · '+
     baseDuty(i,t)+'</small></span><b>Gọi</b></button>'
 }).join('')
}
function stationCall(i,t){
 if(outing==='siege')return requestCard(g,distress(g,t),t,btn,true)
 const {captain,name}=bases[i],s=g.outposts[i],active=g.guard.raid?.sector===i
 const at=Math.max(s.lastIntercept||0,s.lastDefense||0)
 const report=at?dateText(at)+' · '+clockText(minuteOf(at))+' · '+(at===s.lastIntercept?'Drone đã chặn địch trên sông':'Đã chặn địch ngoài rào'):'Chưa có giao tranh'
 const fields=fieldState(s,t)
 return '<div class="transceiver">M'+(i+1)+' · '+name+' · '+sectors[i].name+'</div>'+
   rescueBoard(g,t,btn,i,g.rescue.job?.source===i&&(!outing||outing==='outpost'&&!g.rescue.job.guest))+dutyRoster(g,i,t)+'<article><strong>Trạm trưởng '+captain+'</strong><p>“Thưa lão đại, '+(active?'địch đang áp sát. ':'')+
   'trạm đang thực hiện lệnh '+baseOrders[s.order][0]+'. '+(s.ammo?'Chúng tôi tự lo lương thực.':'Trạm hết đạn, đã khóa cổng!')+'”</p></article>'+
   (!g.life.activity&&(!outing||outing==='outpost')?wide('Quan sát trạm '+name,'lookBase-'+i):'')+
   baseOrders.map(([order,hint],j)=>row(j===2?'🌱':'🛡️',order,hint,btn(s.order===j?'Đã nhận':'Ra lệnh','postOrder-'+i+'-'+j,'',s.order===j))).join('')+
   row('🎯',s.ammo.toLocaleString('vi-VN')+' viên còn lại',equipment)+
   row('🛡️','Tại trạm ×'+s.defended+' · Trên sông ×'+s.intercepts,report)+
   row('🌾',s.food+' phần ăn · '+s.water+' lít nước',s.harvests+' lượt thu hoạch · Tự tưới, thu và gieo lại')+
   fields.map(({id,progress,left})=>row(itemIcon(id),items[id][0]+' · '+Math.floor(progress*100)+'%', 'Thu sau '+remaining(left))).join('')
}
let speaking=bodyguardPost
const intercomLink=()=>link('📻','Bộ đàm','intercom','Gọi từng người trong đội')
function intercom(t){
 return stationsLink()+householdRadio.map(i=>{
   const who=callName(i),role=assignment(i),iconId=i===chefId?'👩‍🍳':i===stewardPost?'👒':isHandler(i)?'🐕':'🛡️'
   return '<button class="radioEntry" data-a="contact-'+i+'" aria-label="Gọi '+who+'">'+icon(iconId)+
     '<span><strong>'+who+' · '+role+'</strong><small>'+reportFrom(g,i,t,false).state+'</small></span><b>Gọi</b></button>'
 }).join('')
}
function liveReport(i,t){
 const r=reportFrom(g,i,t)
 return '<div class="transceiver"><span class="vu" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span> Đang kết nối · '+assignment(i)+'</div>'+
   '<article><strong>'+r.state+'</strong><p>“'+r.voice+'”</p>'+(r.extra?'<small>'+r.extra+'</small>':'')+'</article>'+
   (i===chefId?wide('Đầu bếp Mai','chef'):offDuty(g,i,t)?wide('Ghé nhà chung','crew'):(i===bodyguardPost&&!g.guard.errand?wide('Giao việc cho Kiên','errands'):'')+
   (i===stewardPost?wide('Quản gia Tâm','steward'):wide('Theo dõi '+callName(i),'post-'+i,i===bodyguardPost&&!g.guard.errand)))
}
let tableTalk='',talkUntil=0,closeUp=false,roomKey=''
function roomStrip(t){
 const l=g.life,who=roster.filter(i=>offDuty(g,i,t))
 const guests=who.filter(i=>!['wash','sleep'].includes(offDuty(g,i,t).key))
 const talking=t<talkUntil&&tableTalk
 const sitting=t<l.table?.until
 const meal=sitting?(l.table.key==='coffee'?'Cà phê sữa':items[l.table.id][0]):''
 const coffee=can(g,'coffee')
 const title=talking?'Chuyện trong ngày':meal?'Minh · '+meal:'Nhà chung'
 const preparing=g.steward?.care&&!g.steward.cancelled&&g.steward.steps[g.steward.index]?.room
 const hint=talking||(preparing?'Tâm · '+g.steward.title:guests.length?'Chạm vào tên để trò chuyện':who.length?who.length+' người đang nghỉ. Đi nhẹ thôi nhé.':'Chọn Đội & bữa ăn để mời nghỉ trà.')
 const actions=btn('Phân công','roles')+btn('Đội & bữa ăn','crew')+btn('Phòng Mai','suite','alt')+btn(closeUp?'Toàn phòng':'Cận bàn','roomView','alt')+
   (sitting?'':btn(!fresh(l,'coffee')?'Đã uống':coffee?'Cà phê · 1 sữa':'Hết sữa','brew','alt',!coffee))+
   btn('Ra sân','leave','alt')
 const key=title+hint+actions
 if(roomKey===key)return
 roomKey=key
 strip('lodge',title,hint,actions)
}
function visitRoom(line='',table=false){
 const arrive=()=>{
   if(outing!=='lodge'){World.visitLodge(table);closeUp=table}
   else if(table&&!closeUp)closeUp=World.roomView()
   tableTalk=line;talkUntil=now()+13000;roomKey=''
   roomStrip(now())
 }
 if(outing==='lodge'){close();arrive()}
 else travel(false,()=>{
   strip('walk','Minh đang đến nhà chung','Căn nhà mái xanh bên cạnh chuồng đỏ')
   World.journey('lodge',()=>{if(outing==='walk')arrive()})
 })
}
function talkTo(i,t){
 const line=chat(g,i,t)
 if(!line)return toast(callName(i)+' · '+assignment(i)+' · '+(offDuty(g,i,t)?.label??'Đã nhận ca'))
 update()
 if(!stale)visitRoom(line)
}

function crewLink(t){
 const count=roster.filter(i=>offDuty(g,i,t)).length
 const hungry=roster.filter(i=>{const s=duty(g.guard,i,t);return s.hungry&&!s.queued}).length
 return link('🍽️','Nhà chung','crew',hungry?hungry+' người chờ bữa':count?count+' người đang nghỉ':roster.length+' người · Ăn và đổi ca')
}
function crewMenu(t){
 const {stock,needs}=rationPlan(g,t,true)
 const here=roster.filter(i=>offDuty(g,i,t))
 const order=[...here,...roster.filter(i=>!here.includes(i))]
 const {posts:watching,patrols}=coverage(g.guard,t)
 const join=g.life.hunger<99.5&&!(t<g.life.table?.until)
 const dish=id=>{
   const count=Math.min(g.inv[id],needs.length+1)
   return row(itemIcon(id),items[id][0],count>1?'Cùng '+(count-1)+' người':'Một phần',btn('Dùng bữa','dine-'+id,'alt'))
 }
 const menu=join?stock.filter(id=>!needs.length||g.inv[id]>1):[]
 const portions=menu.length?sheets.fold('moreFood','Ngồi ăn cùng tại Nhà chung',()=>menu.map(dish).join('')):''
 const rows=order.map(i=>{
   const s=duty(g.guard,i,t),p=offDuty(g,i,t)
   const state=p?.key==='eat'?'Ăn '+items[p.meal][0].toLowerCase():p?.label??reportFrom(g,i,t,false).state
   const status=state+(p?.until?' · Còn '+remaining(p.until-t):!p&&s.active?' · Nghỉ sau '+remaining(s.next-t):'')
   const action=p?['wash','sleep'].includes(p.key)?'':btn('Trò chuyện','chat-'+i,'alt'):
     canVisit(g,i,t)?btn('Mời nghỉ','tea-'+i,'alt'):''
   const symbol=p?.key==='eat'?itemIcon(p.meal):p?({wash:'🚿',sleep:'💤',wait:'🍽️',visit:'☕',standby:'📖',read:'📖',play:'♟️'})[p.key]:i===7?'👒':isHandler(i)?'🐕':'🛡️'
   const food=s.queued?'Đã để phần · Ăn sau '+remaining(member(g.guard,i).mealAt-t):
     s.hungry?(p&&p.key!=='wait'||i===bodyguardPost&&g.guard.errand?'Chờ bữa':''):'No thêm '+remaining(s.fed-t)
   return row(symbol,callName(i)+' · '+assignment(i),status+(food?'<br>'+food:''),action)
 }).join('')
 const guest=here.find(i=>duty(g.guard,i,t).visiting)
 const waiting=roster.filter(i=>duty(g.guard,i,t).queued)
 return note(watching.length+' chòi đang trực · '+patrols.length+' đội tuần chó'+
    (waiting.length?'<br>Đã để phần cho '+waiting.map(callName).join(', '):''))+
   wide(outing==='lodge'?'Trở lại bàn':'Vào nhà chung','sit')+
   chefLink(t)+careCard(t)+(guest!=null?wide('Kết thúc giờ trà của '+callName(guest),'tea-'+guest,true):'')+portions+
   '<h2>Đang nghỉ '+here.length+' · Đang làm '+(roster.length-here.length)+'</h2>'+
   '<small>Mỗi vị trí có hai lính thay nhau trực 4 giờ, nghỉ 4 giờ. Họ ăn lần lượt khi cả hai cùng thức. Khi đói, lính gác phát hiện chậm hơn và đội tuần vẫn dắt chó nhưng chưa thể thả chó.</small>'+rows
}
const frontLink=()=>link('🏴','Thế lực thung lũng','front',atFoot(g,now())?'Có người xin bảo hộ':g.frontier.convoys?.length?'Có đoàn đang sơ tán':g.frontier.thread?chapterHint(g.frontier,g.frontier.thread.site):g.frontier.battle?battleTitle(g.frontier.battle):peacefulRoutes(g.frontier,now())?'Chợ phiên bờ sông':g.frontier.society?.events.find(e=>e.type==='home'||e.type==='visit')?.title||'4 băng nhóm · 6 cộng đồng')
let convoyId,convoyDest,convoyHome
const activeConvoy=id=>g.frontier.convoys?.find(c=>c.id===id)
function watchConvoy(id){
 const c=activeConvoy(id)
 if(!c)return leave()
 convoyId=id;convoyDest=c.to;convoyHome=c.home
 World.followTraveler(t=>activeConvoy(id)===c?convoyPose(c,0,t):null)
 strip('convoy',districts[c.from].name+' → '+districts[c.to].name,c.people.map(p=>p.name).join(', ')+
   ' · <span id="convoyState">'+convoyStatus(c,now())+'</span>',
   btn('Thế lực','front','alt')+btn('Về vườn','leave','quiet'))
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
 strip('front',faction(g,i),'<span id="frontState">'+g.frontier.groups[i].people+' người · '+d.trade+'</span>',
    btn('Thế lực','front')+btn('Điểm khác','frontLook-'+((i+1)%districts.length),'alt')+btn('Về vườn','leave','quiet'))
}
const droneLink=()=>link('🛸','Drone của Minh','drones',g.fleet.flight?'Tiếp tục theo dõi':'3 chiếc · Bay trinh sát')
function guardMenu(){
 const b=g.guard,t=now(),m=meter(g)
 const {posts:watching,patrols}=coverage(b,t)
 const live=[...watching,...patrols]
 const soon=live.reduce((a,i)=>duty(b,i,t).next<duty(b,a,t).next?i:a)
 const when=duty(b,soon,t).next
 const crew=live.map(i=>{
   const name=callName(i)
   const s=duty(b,i,t)
   return row(isHandler(i)?'🐕':'🛡️',name+' · '+assignment(i),reportFrom(g,i,t,false).state+
      (s.queued?' · Đã để phần':s.hungry?'':' · No '+remaining(s.fed-t))+
      '<br>'+callName(partner(i))+' thay lúc '+clockText(minuteOf(s.next)),btn('Xem','post-'+i,'alt'))
 }).join('')
 return (b.raid?row('🚩','Đột nhập · '+breach(),raidLabel[raidStatus(b.raid,t)],btn('Xem ngay','cliff')):
   b.play?note('Dấu vết Khăn Đỏ · Có thể tới sau '+countdown(Math.min(b.next,b.play.next)-t)):'')+
   frontLink()+droneLink()+'<div class="choices watchQuick">'+btn('Xem chòi · '+watching.length+'/4','post-'+watching[0])+
     btn('Tuần chó · '+patrols.length+'/2','post-'+patrols[0])+'</div>'+
   note(assignment(soon)+' · '+callName(partner(soon))+' thay '+callName(soon)+' sau '+remaining(when-t))+
   crewLink(t)+link('🎒',b.errand?'Kiên · '+b.errand.title:'Giao việc cho Kiên','errands',b.errand?missionState(b.errand,t).state:'Tìm thuốc và vật liệu')+
   turretControls(g.power,m,sheets)+
   row('🛡️','Súng máy · '+b.armory.rounds.toLocaleString('vi-VN')+' viên trong kho',
     (b.armory.rounds<burstRounds?'Không đủ đạn cho một loạt':burstRounds+' viên mỗi loạt · Đã chặn '+(b.stops.turret||0)+' tên')+
     '<br>Ụ súng tự động chặn kẻ vượt sông. Lính gác xử lý các mục tiêu còn lại.',btn('Xem ụ','viewGun-0','alt'))+
   intercomLink()+stationsLink()+staffLink()+
   wide('Xem ba lớp bảo vệ','rim')+summitLink()+
   beamControls(g.power,m,sheets)+
   '<h2>12 lính trên đồi · '+b.armory.watch+' viên</h2><small>Mỗi người trực 4 giờ, nghỉ 4 giờ. Cứ 40 phút một vị trí đổi ca.</small>'+crew+
   row('🧰','Kho súng trong nhà',reserve(b.armory),btn('Mở kho','armory','alt'))+
   '<h2>Điện bảo vệ · '+(m.fence+m.spots+m.turret)+' W</h2>'+
   row('⚡','Rào thép gai',m.fence?'Đang có điện · 16 W':g.power.defense?'Mất điện':'Đã ngắt',btn(g.power.defense?'Ngắt':'Bật','defense','alt'))+
   wide('Quan sát bờ ngoài · '+World.population()+' zombie','hunt')+
   link('📦',g.drop?labelDrop():'Duyệt tiếp tế hoặc đổi hàng','drop')+
   sheets.fold('guard','Nhật ký phòng thủ',()=>note('Đã đẩy lui '+b.repelled+' tên · Hạ '+b.zombies+' zombie')+
    '<p>Bảy trạm đã chặn '+g.outposts.reduce((n,s)=>n+s.defended,0)+' trinh sát · Drone hạ '+(b.stops.outpost||0)+' trên sông.</p>'+
    '<p>Đội gác hạ '+b.stops.tower+' · Chông chặn '+b.stops.stakes+' · Chó đuổi '+b.stops.dogs+' · Rào điện chặn '+b.stops.wire+' · Cắt dây leo '+(b.stops.cut||0)+'.</p>')
}
let gunIndex=0
function gunStatus(){
 const p=g.power,b=g.guard,active=p.turretRun?.index===gunIndex&&meter(g).turret
 const status=!p.turrets[gunIndex]?'Tắt':p.cut?'Chờ điện':active?'Đang chạy · '+active+' W':
   b.armory.rounds<burstRounds?'Thiếu đạn':'Tự động · Chờ địch'
 return status+' · Kho còn '+b.armory.rounds.toLocaleString('vi-VN')+' viên'
}
function viewGun(i){
 gunIndex=i
 World.inspectGun(i)
 strip('gun','Súng máy · '+posts[sentries[i]],'<span id="gunStatus">'+gunStatus()+'</span>',
   btn(g.power.turrets[i]?'Tắt ụ':'Bật ụ','turret-'+i)+btn('Ụ kế tiếp','viewGun-'+((i+1)%sentries.length),'alt')+btn('Về vườn','leave','alt'))
}
let rimIndex=-1
function postStatus(i,t){
 if(i===bodyguardPost&&g.guard.errand){
   const p=missionState(g.guard.errand,t)
   return p.state+' · Về sau '+tripTime(p.eta)
 }
 const r=reportFrom(g,i,t)
 return r.voice+(isHandler(i)&&duty(g.guard,i,t).active?' '+r.extra:'')
}
function rimStatus(){
 const i=rimIndex
 const title=i<0?'Ba lớp bảo vệ':i===bodyguardPost?household[0]+' · Vệ sĩ':callName(i)+' · '+assignment(i)
 const detail=g.guard.raid?breach()+' đang có kẻ đột nhập':i<0?'Chông và chòi gác · Đường tuần chó · Rào điện':'<span id="postStatus">'+postStatus(i,now())+'</span>'
 strip('rim',title,detail,
   (g.guard.raid?btn('Xem đột nhập','cliff','danger'):'')+
   (i===bodyguardPost?btn('Gọi Kiên','callKien','alt'):i>=0?btn('Toàn cảnh','rim','alt'):'')+btn(i<0?'Xem chòi':'Vị trí kế','postNext','alt')+btn('Về vườn','leave'))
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
   btn(raised?'Hạ ống':'Ống nhòm',raised?'lower':'raise')+btn('Toàn cảnh','orbit','alt')+downButton())
}
function showSummit(){
 if(g.life.activity?.key==='watch')delete g.life.activity.sight
 World.vista()
 strip('summit','Tháp ngắm của Minh','Kéo để xoay quanh tháp',
   btn('Mắt Minh','deck')+btn('Ngắm cảnh','lenses','alt')+downButton())
}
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
 }else if(incoming&&!document.hidden&&!sleeping(g.life.activity?.key)){
   ping()
   if(panel!=='guard')toast('🚩 M'+(g.guard.raid.sector+1)+' · '+breach()+' · '+g.guard.raid.raiders.length+' kẻ vượt sông')
 }
 if(outing==='rim')rimStatus()
 if(outing==='outpost'&&(incoming||clear))watchBase(viewedBase)
 if(incoming)$('incoming').hidden=true
 if(panel==='guard')show('guard',true)
}
let pending=null
function guestCard(t){
 const v=waiting(g,t)
 return v?row('🛶',v.guard+' báo có người gọi dưới chân đồi',camps[v.order.i].name+' · '+v.reason,btn('Nghe báo cáo','visitor')):''
}
function guestReport(v,t){
 const i=v.order.i,c=contact(g,i)
 const offer=kind=>{
   const q=request(g,i,kind,t),trade=kind==='trade',ready=available(g,q.cargo)
   if(q.done)return ''
   return '<section class="proposal"><strong>'+(trade?'Đổi hàng':'Xin giúp đỡ')+'</strong><p>“'+q.message+'”</p>'+
     '<small>Hiện có / cần gửi · '+reqText(q.cargo,true,q.anyFish)+'</small>'+
     (trade?'<small>Nhận về · '+receipt(q.reward)+'</small>':'')+
     btn(!ready?'Chưa đủ hàng':trade?'Xem trao đổi':'Xem tiếp tế','promise-'+kind+'-'+v.id,'wide'+(trade?' alt':''),!ready)+'</section>'
 }
 return note(v.message)+'<p>'+c.speaker+' · '+c.group+' · Chờ thêm '+Math.ceil((v.until-t)/1000)+' giây</p>'+
   requestCard(g,guestRequest(g,t),t,btn)+wide('Xem thuyền dưới chân đồi','lookGuest',true)+offer('aid')+offer('trade')+
   wide('Từ chối và cho thuyền về','decline-'+v.id,true)
}
function caseLink(){
 const list=answers(g)
 return '<button class="caseLink" data-a="casebook"><span>📻 &nbsp; Chuyến xe 04:17</span><b>'+list.length+'/5</b><small>'+
    (finale(g)?'Đã khép hồ sơ · '+finale(g)[0]:channels[list.length].name+' · '+episodes[list.length].title)+'</small></button>'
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
let callTimeout
function announce(code,from,detail){
 const alert=$('incoming')
 clearTimeout(callTimeout)
 alert.dataset.a=code
 alert.innerHTML=(code==='visitor'||code==='front'?'🛶 ':'📻 ')+from+'<small>'+detail+'</small>'
 alert.hidden=false;ping()
 callTimeout=setTimeout(()=>alert.hidden=true,12500)
}
function broadcast(t){
 if(outing||panel||document.hidden||$('hud').hidden||g.guard.raid||g.drop)return
 const q=distress(g,t)
 if(!q&&($('incoming').dataset.a==='stations'||$('incoming').dataset.a?.startsWith('siege-')))$('incoming').hidden=true
 if(q?.contact&&($('incoming').dataset.a==='siege-'+q.id&&!$('incoming').hidden||g.life.activity))return
 if(q&&!q.announced&&!g.power.cut){
   q.announced=true
   if(q.contact)announce('siege-'+q.id,contactName(q)+' báo '+q.contact.pack.length+' zombie sát rào',contactPlace(q)+' · Xem vị trí')
   else announce('stations',bases[q.target].captain+' · '+destination(q)+' cầu cứu',q.reason+' · Chọn trạm cử lính')
   save()
   return
 }
 const v=waiting(g,t)
 if(v){
   if(!v.announced){
     v.announced=true
     announce('visitor',v.guard+' báo lão đại',camps[v.order.i].name+' gọi dưới chân đồi · '+v.reason)
     save()
   }
   return
 }
 if($('incoming').dataset.a==='visitor')$('incoming').hidden=true
 const envoy=atFoot(g,t)
 if(envoy&&!envoy.announced){
   envoy.announced=true
   announce('front',envoy.guard+' báo lão đại',districts[envoy.i].name+' xin bảo hộ · Thuyền dưới chân đồi')
   save()
   return
 }
 if(!envoy&&$('incoming').dataset.a==='front')$('incoming').hidden=true
 if(g.power.cut)return
 const j=g.guard.errand
 if(j){
   const p=missionState(j,t)
   const message=p.returning?'Đang mang hàng về':p.work?'Đã đến '+j.place:''
   if(message&&j.notice!==message){
     j.notice=message
     announce('contact-'+bodyguardPost,'Kiên gọi',message)
   }
   return
 }
}
function raidCard(){
 const o=g.outside
 if(!o?.raid&&!o?.lastRaid)return ''
 return row('⚠️',o.raid?'Dốc Đỏ đi cướp':'Vụ cướp gần nhất · '+clockText(minuteOf(o.lastRaid.at)),robberyStatus(o),
   o.raid?btn('Theo dõi','pillage'):btn('Xem trại','camp-'+o.lastRaid.target,'alt'))
}
function plotLabel(c){
 return c.plot.name+' · '+Math.round(c.plot.area)+' m²'
}
function campList(){
 return camps.map((c,i)=>row(channels[i].icon,c.name+' · '+channels[i].group,
   plotLabel(c)+'<br>'+census(g,i,now())+'<br>'+situation(g,i,now())+'<br>'+settlements[i].title+' · '+terraces[i][0]+'<br>'+channels[i].story,
   btn('Xem','camp-'+i,'alt'))).join('')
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
function strip(kind,title,description,actions=''){
 if(first)resetPad()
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
 if(crop!=null&&result&&!result.failed&&g.inv[crop]===previous+3)showHarvest(field,crop)
 if(arrived&&!a.tour)$('routineStats').textContent=({
   reap:'Minh đang hái rau…',fruit:'Minh đang hái táo…',feedHen:'Đang rải thức ăn…',feedCow:'Đang cho bò ăn…',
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
   strip('routine',title,'<span id="routineStats">Minh đang đi tới…</span>')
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
 if(a.key==='watch')ascend()
 else if(a.key==='fish')startFishing()
 else playRoutine(true)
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
 const e=expedition(g,i)
 strip('patrol','<span id="patrolName">'+e.title+'</span>',camps[i].name+' · <span id="patrolState">'+e.label+'</span>',
   btn('Về trại','campView-'+i,'alt')+btn('Đội khác','followTeam-'+((i+1)%camps.length))+btn('Về vườn','leave','alt'))
}
function watchGang(){
 const r=g.outside.raid
 if(!r)return scout(gang)
 campIndex=gang
 World.inspectMember(gang,raidingPair[0])
 strip('robbery','Kha và Rắn · Dốc Đỏ','<span id="raidStatus" data-id="'+r.id+'">'+robberyStatus(g.outside)+'</span>',
   btn('Xem '+camps[r.target].name,'campView-'+r.target,'alt')+btn('Dốc Đỏ','campView-'+gang,'alt')+btn('Về vườn','leave','quiet'))
}
function inspectMember(k){
 const list=parties[campIndex].slice(0,g.frontier.groups[campIndex].people),m=list[k]
 if(!m)return
 const traveler=g.frontier.towns[campIndex].list[k]
 if(traveler?.action===15&&peacefulRoutes(g.frontier,now()))return watchGuest(traveler.id)
 World.inspectMember(campIndex,k)
 const s=g.frontier.groups[campIndex]
 const town=g.frontier.towns[campIndex],p=town.list[k]
 const name=p?p.name:s.cycle&&k===1?s.leader:s.cycle&&k===2?resident(campIndex,s.cycle):m.name
 const role=p?(p.id===town.chief?'Trưởng trại · ':'')+currentTask(p):s.cycle&&k===1?'Trưởng trại':s.cycle&&k===2?'Chăm lo sinh hoạt':m.role
 strip('member',name+' · '+(k+1)+'/'+list.length,camps[campIndex].name+' · <span id="memberTask" data-slot="'+k+'" data-person="'+p?.id+'">'+role+'</span>',
   btn('‹ Trước','member-'+((k+list.length-1)%list.length),'alt')+btn('Tiếp ›','member-'+((k+1)%list.length))+
   btn('Về trại','campView-'+campIndex,'alt')+btn('Về vườn','leave','quiet'))
}
function scout(i){
 if(!g.frontier.groups[i].people)return frontLook(i)
 campIndex=i;World.observe(i)
 const c=camps[i]
 strip('camp',c.name+' · '+(g.frontier.groups[i].cycle?'Nhóm của '+g.frontier.groups[i].leader:channels[i].group),plotLabel(c)+'<br><span id="campWork">'+census(g,i,now())+' · '+situation(g,i,now())+'</span>',
   (g.outside?.raid&&[gang,g.outside.raid.target].includes(i)?btn('Xem vụ cướp','pillage'):'')+
   btn('Thành viên','member-1','alt')+btn('Theo chân','followTeam-'+i)+btn(g.drop?'Theo dõi':'Tiếp tế','supply','alt')+
   btn('Trại khác','nextCamp-'+((i+1)%camps.length),'quiet')+btn('Về vườn','leave','quiet'))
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
function frame(dt){
 if(!active||stale)return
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
   else if(event==='home'&&!panel)toast(g.life.lastReply?'🛶 '+camps[g.life.lastCamp].name+' · '+g.life.lastReply:'💌 Trại '+camps[g.life.lastCamp].name+' đã nhận thùng. Xem nhật ký của Minh.')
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
let shelfIndex=0
function hydroLoad(){
 const {draw,wh}=meter(g)
 return 'Phát '+hydroWatts+' W · Dùng '+draw+' W · Pin '+whText(wh)
}
function openArea(a){
 if(a==='radio')return show('intercom')
 if(a==='suite')return act('suite')
 if(a==='steward')return show('steward')
 if(a==='bodyguard')return show('errands')
 if(a==='summit')return climb()
 if(a==='river')return climb(riverView)
 if(a==='davit')return climb(boatView)
 if(a==='coast')return climb(coastViews[0])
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
   if(g.outside?.visit)return toast('Có thuyền đang đi trên tuyến nhận hàng')
   cargo={};deal=a==='barter'?'ammo':'gift'
   return show('drop')
 }
 const history=trailTo(trail,currentPage(),a.startsWith('station-')?'craft':a)
 const open=()=>{trail=history;show(a)}
 if(a==='armory')return travel(true,openRacks)
 if(['bed','hearth','meal','sofa','book','wash'].includes(a)||a.startsWith('station-')&&a!=='station-0')return travel(true,open)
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
function expandHerd(i,confirm=false){
 const box=$('content'),selector='[data-flock="'+i+'"]'
 const anchor=box.querySelector(selector)
 if(!anchor)return
 const top=anchor.getBoundingClientRect().top
 herdIndex=!confirm&&i===herdIndex&&!confirmMeat?-1:i
 confirmMeat=confirm
 show('animals',true)
 const card=box.querySelector(selector)
 box.scrollTop+=card.getBoundingClientRect().top-top
 const bounds=box.getBoundingClientRect(),rect=card.getBoundingClientRect()
 box.scrollTop+=Math.min(rect.top-bounds.top,Math.max(0,rect.bottom-bounds.bottom+5))
 if(confirm)card.querySelector('.meatCheck')?.scrollIntoView({block:'nearest'})
}
const mounted=new WeakMap()
function mountSection(el,html){
 if(mounted.get(el)===html)return
 mounted.set(el,html)
 el.innerHTML=html
 el.hidden=!html
}
function show(name,keep=false,from=keep?null:currentPage()){
 if(name==='radio')name='intercom'
 if(name!=='briefing')silence()
 if(first&&!keep)resetPad()
 if(name.startsWith('station-')){focusMachine=Number(name.slice(8));name='craft'}
 if(name==='craft'&&!keep&&focusMachine>=machines.length)focusMachine=0
 if(from&&(panel!==name||name==='detail'))trail=trailTo(trail,from,name)
 let title='',ico=12,body='',common='',tabs='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 if(name==='territory'){
   display('Địa bàn của Minh',11,guestCard(t)+frontLink()+droneLink()+stationsLink()+territory(g,t)+link(10,'Báo cáo của đội','briefing','Nghe tình hình'))
 }else if(name==='briefing'){
   display('Báo cáo cho lão đại',10,intercomLink()+briefing(g,t,btn,localVoice()?reading??{}:null))
 }else if(name==='power'){
   const p=syncPower(g,t),m=meter(g)
   const devices=[['Tủ lạnh',m.fridge],['Bộ đàm'+(m.radio===4?' chờ':''),m.radio],['Hàng rào điện',m.fence],['Đèn rọi chòi gác',m.spots],['Súng máy trên đồi',m.turret],['Đế sạc drone',m.docks],
     ...machines.map(([label],i)=>[label,m.appliances[i]])]
   common=powerReadout(m)
   display('Bảng điện','⚡',powerControls(p,m,t,devices,sheets,outing?'':link('💧','Xem guồng nước','hydro')))
 }else if(radioPanels.includes(name)&&!useRadio(g,true,t)){
   display('Bộ đàm','📻',note('Mất điện · Chờ sạc '+remaining(meter(g).wait))+wide('Xem bảng điện','power'))
 }else if(name==='errands'){
   display(g.guard.errand?'Chuyến đi của Kiên':'Giao việc cho Kiên','🎒',field.desk(g,t))
 }else if(name==='task'&&proposed){
   display(proposed.title,'🎒',field.check(g,proposed,t))
 }else if(name==='supplies'){
   display('Tủ vật tư','🧰',field.cabinet(g))
 }else if(name==='stations'){
   display('Trạm gác của Minh','📻',stationList(t))
 }else if(name==='stationCall'){
   display('Bộ đàm · '+bases[selectedBase].captain,'📻',stationCall(selectedBase,t))
 }else if(name==='intercom'){
   display('Bộ đàm · Đội của Minh','📻',intercom(t))
 }else if(name==='contact'){
   display('Bộ đàm · '+callName(speaking),'📻',liveReport(speaking,t))
 }else if(spots[name]){
   display(...corner(name))
 }else if(name==='visitor'){
   const v=waiting(g,t)
   display('Báo cáo dưới chân đồi','🛶',v?guestReport(v,t):note('Không còn ai chờ dưới chân đồi.'))
 }else if(name==='confirm'&&pending){
   const c=channels[pending.i]
   display('Duyệt thả hàng','📦',note(c.name+' · '+c.speaker)+
     '<p>Hạ hàng xuống thuyền bằng tời. Khách ở dưới chân đồi suốt chuyến.</p>'+
     row('📦','Gửi riêng cho '+c.name,reqText(pending.cargo))+
     (pending.reward?row('⚖️','Kéo lên',receipt(pending.reward)):note('Chuyến giúp đỡ này không đổi vật phẩm.'))+
     wide('Duyệt tiếp tế','dispatch'))
 }else if(name==='steward'){
   display('Quản gia Tâm','👒',staffMenu(t))
 }else if(name==='chef'){
   display('Đầu bếp Mai','👩‍🍳',chefMenu(t))
 }else if(name==='crew'){
   const board=sheets.current('crew')===1
   display(board?'Nhà chung':'Nhà chung · '+roster.length+' người',board?'📋':'🍽️',board?crewBoard(g,t):crewMenu(t))
 }else if(name==='operation'){
   display('Chỉ huy chiến dịch','📻',commandPanel(g,t,opTarget,opKind,btn))
 }else if(name==='news'){
   display('Bản tin thung lũng','📋',newsPanel(g.frontier))
 }else if(name==='chronicles'){
   display('Sổ vụ việc','📖',chroniclePanel(g.frontier))
 }else if(name==='front'){
   display('Thế lực thung lũng','🏴',frontPanel(g,t,{btn,note,sheets}))
 }else if(name==='drones'){
   display('Drone của Minh','🛸',fleetPanel(g,btn))
 }else if(name==='airMap'){
   display('Chọn điểm bay',11,campMap(incident(g,t),g.outside.raid,g.guard.raid?.sector,distress(g,t),g.rescue.job,true,g.frontier.thread?.site)+
     note('Chạm trạm, trại hoặc một điểm bất kỳ. Mũi tên xanh chỉ vị trí và hướng drone.')+wide('Trở lại camera','close'))
 }else if(name==='guard'){
   display('Canh gác','🛡️',guardMenu())
 }else if(name==='diary'){
   display('Nhật ký của Minh',10,
    note('Ngày '+dayOf(g.life)+' · '+g.life.bond+' ♥ Miso · '+g.life.dogBond+' ♥ Bắp')+
    g.life.journal.map(([m,text])=>'<article><strong>'+dateText(m*60000-OFFSET)+' · '+clockText(m)+'</strong><p>'+text+'</p></article>').join(''))
 }else if(name==='profile'){
   display('Minh · Lão đại',0,note('Ngày '+dayOf(g.life)+' · '+modes[g.mode])+
    needs()+'<p>Tâm lo trang trại, Mai lo bữa ăn. Minh hồi sức khi rảnh. Chỉ bạn mới có thể đánh thức Minh.</p>'+
    row('🔥','Lò sưởi · '+g.life.wood+' củi',warm(g.life)?'Ấm đến '+clockText(g.life.fire):'Đã tắt',btn('Xem lò','hearth'))+
    link(10,'Nhật ký của Minh','diary'))
 }else if(name==='install'){
  display(app.installed?'Ứng dụng':'Cài ứng dụng',12,installPanel())
 }else if(name==='settings'){
  const toggle=(id,label)=>'<button class="settingToggle" data-a="'+id+'" role="switch" aria-checked="'+!!pref[id]+'"><span>'+label+'</span><i></i></button>'
  const quality=['Tiết kiệm','Cao','Siêu nét']
  display('Cài đặt',12,appRow()+
    '<div class="soundSettings">'+toggle('sound','Tiếng chạm và đọc báo cáo')+toggle('ambient','Âm thanh thiên nhiên')+'</div>'+
    sheets.fold('picture','Hình ảnh · '+quality[pref.quality],()=>switcher('Chất lượng',quality,pref.quality,quality.map((_,i)=>'quality-'+i))+
      toggle('fps','Hiện FPS')+'<small>'+(World.hardware()?'WebGL 2':'Chế độ tương thích')+' · 95% khung hình gần nhất được vẽ trong thời gian P95 hoặc nhanh hơn.</small>')+
    sheets.fold('progress','Vườn và lưu · '+modes[g.mode],()=>link(11,'Đổi nông trại','modes')+
      row(8,'Tiến độ',transient?'Trình duyệt đang chặn lưu dữ liệu.':'Tự lưu trên trình duyệt này',btn('Lưu ngay','save')))+
    link(10,'Hướng dẫn chơi','help'))
 }else if(name==='help'){
  display('Sổ tay của Minh',10,
  sheets.fold('gardenHelp','Địa bàn và báo cáo',()=>row(11,'Địa bàn','Xem các chòi, đội tuần, pin, bữa ăn, vườn và đàn vật nuôi. Chạm một mục để xem tại chỗ hoặc mở báo cáo.')+
    row(10,'Nghe báo cáo','Tự chủ lương thực tính theo kho hiện có. Tâm tự cân đối bếp và kho thức ăn, rồi báo lại cho Minh. Nút Nghe hiện khi bật tiếng và máy có giọng đọc tiếng Việt cài sẵn. Gọi từng người qua bộ đàm hoặc giao Kiên đi tìm vật tư.')+
    row('👒','Quản gia Tâm','Tâm lo gieo trồng, tưới, thu hoạch và chăm đàn. Chạm vào luống để xem thời gian còn lại. Chạm từng đàn để xem sinh sản, tiến độ ấp trứng hoặc xác nhận làm thịt.'))+
  sheets.fold('homeHelp','Sinh hoạt trong nhà',()=>row(17,'Đầu bếp Mai','Mai lo ba bữa. Khi Minh rảnh và độ no còn 80% trở xuống, Mai có thể tự phục vụ. Mở Ăn uống để dùng bữa hoặc gọi món.')+
    row(8,'Kho và tủ lạnh','Thực phẩm tươi và món đã nấu vào tủ lạnh. Xem tiến độ tại máy hoặc duyệt từng mẻ trong sổ công thức.')+
    row(19,'Nghỉ ngơi','Chọn Nghỉ ngơi để ngủ, chợp mắt hoặc đọc sách. Chỉ bạn mới có thể đánh thức Minh.'))+
  sheets.fold('radioHelp','Khách dưới đồi và phòng thủ',()=>row('🛶','Lời cầu cứu','Khách đi bộ ra bến và chèo thuyền đến dưới tời. Khi đội gác báo, mở Bản đồ hoặc Địa bàn để xem thuyền, duyệt hàng hoặc từ chối. Sau hai phút họ tự quay về.')+row('📦','Chia sẻ đồ ăn','Chạm tời bên mép đá. Chọn tối đa 6 món rồi thả xuống. Nhóm tới đầu tiên mang thùng về. Theo dõi tại tời hoặc đọc nhật ký để biết ai nhận được.')+
  row('📻','Bộ đàm','Mở Canh gác → Bộ đàm. Chạm tên một thành viên để nghe báo cáo và theo dõi vị trí.')+
  row('🛡️','Bảy trạm gác','Chạm M1–M7 trên Bản đồ để xem trạm. Trong Bộ đàm, chọn Trạm gác của Minh để ra lệnh. Mỗi trạm tự túc và chặn địch tại hàng rào. Chọn Chặn từ xa để điều drone bảo vệ một hướng trên sông.')+
  row('📻','Cứu viện','Chạm lời cầu cứu trong Báo cáo hoặc Trạm gác của Minh. Mỗi trạm có 8 người và xe bán tải 4 chỗ chở tổ 3 người đi cứu viện, thêm 1 người yểm trợ nếu cần giải vây. Ít nhất 4 người ở lại trạm. Khi lính về, đồ nhận được vào Tủ vật tư. Người ngoài phải đến dưới tời nhờ giúp trước.')+
  row('🎒','Giao việc cho Kiên','Trong Canh gác, chọn tìm thuốc hoặc vật liệu ở bờ ngoài. Hàng về kho khi Kiên về tới sân. Mở Kho đồ → Tủ vật tư để hồi sức hoặc duyệt cho đội chế tạo và sửa đồ.')+
  row('🛡️','Súng máy trên đồi','Vào Canh gác → Xem ụ để quan sát hoặc bật tắt từng ụ. Súng dùng điện trên đồi khi chạy, mỗi loạt trừ bốn viên trong kho nhà. Lính gác vẫn dùng đạn được cấp riêng.')+
  row('🛡️','Canh gác','Chạm khiên để xem các ca trực hoặc theo dõi đợt đột nhập. Các chòi tự bám mục tiêu. Minh có thể duyệt cấp đạn từ kho và cho phép tiếp tế.'))+
  sheets.fold('lakeHelp','Câu cá, thú cưng và ngắm cảnh',()=>row('🎣','Ngồi bên ao','Chạm cầu gỗ, đợi phao chìm rồi giật cần. Mở Kho đồ → Tủ lạnh → Sổ câu cá để xem 12 loài và kỷ lục.')+
  row('🔭','Trên cao an toàn','Sông bao quanh đồi Minh. Zombie chỉ ở bờ ngoài. Trong Sinh hoạt, chọn Lên tháp để dùng ống nhòm hoặc Bộ đàm để liên lạc với người nhà.')+
  row('🐾','Chơi với thú cưng','Trong Sinh hoạt → Thư giãn, chọn Miso hoặc Bắp. Minh có thể tung bóng, bắt tay, hướng dẫn Bắp xoay vòng hoặc chơi với Miso bằng len và lông vũ.')+
  row(11,'Điều khiển camera','Kéo để xoay và nghiêng. Chụm hai ngón để thu phóng, kéo hai ngón để di chuyển. Chạm la bàn để trở về. Mắt Minh mở góc nhìn thứ nhất. Dùng cần trái để đi, vuốt nhìn quanh và chạm vật gần. Trên máy tính, dùng F, WASD, phím mũi tên và E.')))
 }else if(name==='weather'){
  const [current,...later]=skyForecast(t)
  const details=['Tầm nhìn xa, hợp để ngắm thung lũng.','Mây che nắng trên đỉnh núi.','Mưa đang tưới vườn và ruộng lúa.','Sương che các sườn núi phía xa.','Mưa lớn đang tưới cây. Có gió giật và sấm.','Tuyết rơi, kiểm tra độ ẩm trước khi tưới.','Sương giá phủ trên mái nhà và cây rừng.']
  display('Sa Pa · Lào Cai',3,note(air.date+' · Mùa '+seasons[air.season].toLowerCase()+' · '+air.clock+' (UTC+7)')+
    (starlight(air.night,current.sky)>.3?
     row('🌌','Đêm đầy sao','Dải Ngân Hà hiện trên đỉnh núi. Thỉnh thoảng có sao băng.')+
       (!outing&&!g.life.activity?wide(indoors?'Ra sân ngắm Ngân Hà':'Ngắm Ngân Hà','stargaze'):''):
     row(current.icon,current.label,details[current.sky]))+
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
  const event=incident(g,t)
  display('Bản đồ',11,page===0?guestCard(t)+raidCard()+signalCard(event)+campMap(event,g.outside.raid,g.guard.raid?.sector,distress(g,t),g.rescue.job,false,g.frontier.thread?.site)+
   frontLink()+droneLink()+stationsLink()+caseLink()+sheets.fold('camps','Hoạt động của năm trại',campList):
   page===1?summitLink()+link('🛡️','Ba lớp bảo vệ','rim','Chòi gác · Đường tuần · Rào điện')+
     link('⚡','Trạm thủy điện','hydro','Xem guồng')+
     places([0,1,16,'suite',7,2,3,4,5,6,15]):
   link('🏞️','Sông ôm đồi','river','Từ vách núi ra biển')+
   link('🛶','Tời thuyền','davit','Thuyền riêng của Minh')+
   places(coastViews.map((_,i)=>i+locations.length+scenicOverlooks.length))+
   places(scenicOverlooks.map((_,i)=>i+locations.length))+
     sheets.fold('valley','Các điểm dưới chân núi',()=>places([9,10,11,12,13,14]))+
     link('📷','Ẩn giao diện','photo'))
 }else if(name==='activities'){
   display('Sinh hoạt','🏡',(first?link(11,'Địa bàn','territory')+link(10,'Báo cáo','briefing'):'')+activities.map(([label,actions])=>'<section class="taskGroup"><h2>'+label+'</h2><div class="activities">'+
     actions.map(([image,title,code])=>tile(image,title,'',code)).join('')+'</div></section>').join(''))
 }else if(name==='animals'){
   display('Vật nuôi',14,staffLink()+careList(g,t,herdIndex,confirmMeat,icon))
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
   display('Bếp và máy',ic,note(machine+' · '+machineWatts[j]+' W khi chạy')+
     (jobs||'<p>Máy đang nghỉ.</p>')+chefLink(t)+link('📖','Sổ công thức','cookbook',crafts.length+' công thức')+
     link('⚙️','Xem '+machine.toLowerCase(),'see-'+j))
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
   const item=i=>'<li><button data-a="'+(recipeIndex.has(i)&&!ingredients.has(i)?'detail-'+recipeIndex.get(i):'uses-'+i)+'">'+
     icon(itemIcon(i))+'<span>'+items[i][0]+'</span><b>×'+g.inv[i]+'</b></button></li>'
   const list=ids=>'<ul class="stock">'+ids.map(item).join('')+'</ul>'
   const rows=cold?fresh.filter(x=>x.count).map(x=>'<h2>'+x.label+'</h2>'+list(x.ids)).join(''):
     total(dry)?list(dry.flatMap(x=>x.ids)):''
   const info=cold?'<div class="fridgeLinks">'+(g.power.cut?link('⚡','Mất điện','power'):link(17,'Ăn uống','meal'))+link(13,'Sổ câu cá','fishbook')+'</div>':
     link(8,'Vào nhà kho','warehouse',g.life.wood+' củi')+link('🧰','Tủ vật tư','supplies','Thuốc và dụng cụ')
   display('Kho đồ',8,info+
     (rows?'<small class="stockHint">Chạm nguyên liệu để tìm món.</small>'+rows:note(cold?'Chưa có đồ tươi. Tâm sẽ cất nông sản sau khi thu hoạch.':'Chưa có đồ khô. Tâm sẽ cất ngũ cốc và đậu ở đây.')))
   // Recipe search works with items in either drawer.
   common='<div class="stockTools">'+btn('Bếp và máy','station-3')+btn('Sổ công thức','cookbook','alt')+'</div>'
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
 if(keep&&panel===name&&body===show.previous&&$('title').textContent===title)return
 $('searchBox').hidden=name!=='cookbook'
 if(name==='cookbook')syncKeyboard()
 $('back').hidden=!trail.length
 // Lists open independently. Inserting a memory or another camp above
 // the current one must not transfer its scroll position to a neighbour.
 const rosters=()=>content.querySelectorAll('.residents > .foldBody')
 const rosterScroll=new Map()
 if(keep&&name==='front')for(const el of rosters())rosterScroll.set(el.previousElementSibling.dataset.a,el.scrollTop)
 show.previous=body
 panel=name;$('veil').dataset.panel=name;$('title').textContent=title;$('headingIcon').innerHTML=icon(ico);content.innerHTML=body;$('veil').hidden=false;$('hud').inert=true;content.scrollTop=scroll
 if(rosterScroll.size)for(const el of rosters())el.scrollTop=rosterScroll.get(el.previousElementSibling.dataset.a)||0
 document.querySelector('.close').hidden=false
 World.markPlot(name==='plot'?selected:-1)
 if(name==='plot')placeCard(true)
}
const locations=[['Vườn rau',.31,2.14,1.64,4,'Xem các luống rau'],['Nhà của Minh',0,0,1,12,'Vào trong nhà'],['Chuồng trại',-5.98,2.41,2.11,14,'Gà và bò sữa'],['Cối xay',mill.x,mill.z,1.89,'🌾','Xay bột mì'],['Hồ trên núi',6.67,.87,1.98,13,'Câu cá'],['Chuồng mái đỏ',-.31,-6.438,1.86,8,'Heo, cừu, ngỗng, cút'],['Vườn cây',-7.47,-1.52,1.874,'🍎','Xem vườn táo'],['Góc bếp',2.152,-2.433,1.653,16,'Lò, máy trộn, nồi'],riverView,['Vực đá',-20,5.38,1.469,'⛰️','Vách núi phía tây'],['Rừng thông',33,24,1.18,'🌲','Sườn núi phía đông'],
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
 if(!stale&&active&&!panel&&outing==='armory'&&a==='rack')return openRacks(i)
 if(!stale&&active&&!panel&&outing==='lodge'){
   if(a==='roles')return act('roles')
   if(a==='guest')return i===chefId?act('chef'):i===7&&g.steward?.care?act('crew'):talkTo(i,now())
   if(a==='roomView'||a==='suite')return act(a)
 }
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
 if(a==='plot')clickPlot(i)
 else if(a==='home')travel(true)
 else if(a==='door')travel(false)
 else if(a){if(a==='craft')focusMachine=0;openArea(a)}

}
let first=false
function worldLabel(kind){
 if(kind==='drone')return 'Drone của Minh. Lái bằng cần trái hoặc WASD. Vuốt để nhìn, chụm để thu phóng.'
 if(kind==='siege')return 'Xem điểm hàng rào bị vây. Kéo để xoay, chụm để thu phóng.'
 if(kind==='relief')return 'Theo tổ cứu viện. Kéo để xoay, chụm để thu phóng.'
 if(kind==='convoy')return 'Theo đoàn sơ tán. Kéo để xoay, chụm để thu phóng.'
 if(kind==='fairWalk')return 'Theo người đi chợ. Kéo để xoay, chụm để thu phóng.'
 if(kind==='gun')return 'Ụ súng máy nòng đôi trên đồi Minh. Kéo để xoay, chụm hai ngón để thu phóng.'
 if(kind==='outpost')return 'Trạm gác của Minh. Kéo để xoay, chụm hai ngón để thu phóng.'
 if(kind==='robbery')return 'Theo dõi băng Dốc Đỏ đi cướp ở bờ ngoài.'
 if(kind==='visitor')return 'Người đưa tin vẫy gọi trên thuyền dưới chân đồi.'
 if(kind==='coast')return 'Sông và vịnh phía đông. Kéo để rà cảnh, chụm hai ngón để thu phóng.'
 if(kind==='armory')return 'Kho súng của Minh. Chạm một giá để xem gần, chạm lần nữa để xem toàn kho.'
 if(kind==='glass')return 'Ống nhòm trên tháp. Kéo để rà cảnh, chụm để thu phóng.'
 if(kind==='deck')return 'Mắt Minh trên tháp. Kéo để nhìn quanh.'
 return first&&!kind?'Góc nhìn của Minh. Kéo để nhìn quanh, chạm vật gần để tương tác.':'Sống giữa mùa zombie. Kéo để xoay, chụm hai ngón để thu phóng.'
}
function toggleView(){
 if(outing||panel||!active||stale||$('hud').hidden)return
 first=!first
 resetPad()
 World.firstPerson(first)
 document.body.classList.toggle('first',first)
 $('world').setAttribute('aria-label',worldLabel())
 $('toast').hidden=true
 if(first)toast((matchMedia('(pointer:coarse)').matches||innerWidth<=630)?'Cần trái để đi · Vuốt để nhìn · Chạm vật ở gần':'W A S D để đi · Kéo để nhìn · E tương tác · F trở về')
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
 if(a==='refresh'){location.reload();return}
 if(stale||!active&&a!=='mode')return
 if(panel==='weather'&&a==='stargaze'&&!outing&&!g.life.activity){
   const air=climate(t)
   if(starlight(air.night,air.sky)<=.3)return show('weather',true)
   return travel(false,()=>{
     if(!first)toggleView()
     World.gazeUp(now())
     toast('Vuốt để nhìn quanh · Chụm hai ngón để thu phóng')
   })
 }
 if(outing==='drone')return pilotAction(a,i)
 if(a==='news'&&panel==='front')return show('news')
 if(a==='chronicles'&&panel==='front')return show('chronicles')
 if(panel==='front'&&!outing&&['leadView','leadFly','leadEscort'].includes(a)){
   const q=currentLead(g.frontier,i,t)
   if(!q){show('front',true);return toast('Vụ việc đã khép lại')}
   if(a==='leadView')return act('frontLook-'+q.site)
   if(a==='leadEscort')return act('operation-'+q.site)
   if(q.spotted||g.fleet.flight?.dockAt)return
   const {battery,flight}=g.fleet
   return startPiloting(flight?null:battery.indexOf(Math.max(...battery)),q.site)
 }
 if(a==='operation'&&districts[i]&&!outing){
   opTarget=i;opKind=choicesAt(g,i)[0]??0
   return show('operation')
 }
 if(panel==='operation'&&!outing){
   if(a==='opKind'&&choicesAt(g,opTarget).includes(i)){opKind=i;return show('operation',true)}
   if(a==='reconSite'&&i===opTarget){
     const battery=g.fleet.battery
     return startPiloting(g.fleet.flight?null:battery.indexOf(Math.max(...battery)),i)
   }
   if(['deployUnit','retreat','healUnit'].includes(a)){
     const [,,dest,cycle,kind]=code.split('-').map(Number)
     if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện')
     syncGuard(g,t)
     const ok=a==='retreat'?withdraw(g,i,t):a==='healUnit'?medevac(g,i,dest,t):
       dest===opTarget&&kind===opKind&&deploy(g,dest,cycle,kind,i,t)
     if(ok){save();radioNoise()}
     if(!stale)show('operation',true)
     return toast(ok?'Đã nhận lệnh của lão đại':'Tình hình đã thay đổi. Hãy xem lại.')
   }
 }
 if(a==='pact'&&panel==='front'){
   const id=Number(code.split('-')[2])
   if(!agree(g,id,i,t))return toast('Thuyền đã rời bến hoặc thỏa thuận đã thay đổi.')
   save();if(!stale)show('front',true)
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
 if(a==='convoy'&&panel==='front'&&!outing&&activeConvoy(i))return travel(false,()=>watchConvoy(i))
 if(a==='front'&&(!outing||outing==='front'||outing==='envoy'||outing==='convoy')){
   if(outing)leave()
   return show('front')
 }
 if(a==='nextGuest'&&outing==='fairWalk'){
   const guests=fairTravelers(g.frontier,t),index=guests.findIndex(p=>p.id===followGuest)
   return watchGuest(guests[(index+1)%guests.length]?.id)
 }
 if(a==='followFair'&&(panel==='front'||outing==='fair')){
   const guests=fairTravelers(g.frontier,t)
   const p=guests.find(v=>v.id===i)||guests.find(v=>v.stage!=='stall')||guests[0]
   if(!p)return toast('Đoàn đã về trại')
   if(outing==='fair')return watchGuest(p.id)
   return travel(false,()=>watchGuest(p.id))
 }
 if(a==='riverFair'&&outing==='fairWalk')return watchFair()
 if(a==='riverFair'&&panel==='front'&&peacefulRoutes(g.frontier,t)){
   return travel(false,watchFair)
 }
 if(a==='frontLook'&&districts[i]){
   if(outing==='front')return frontLook(i)
   if(outing||g.life.activity)return toast('Minh đang bận')
   return travel(false,()=>frontLook(i))
 }
 if(a==='drones'&&!outing)return show('drones')
 if(panel==='drones'&&(a==='takeoff'||a==='resumeAir'))return startPiloting(a==='takeoff'?i:null)
 if(a==='first')return toggleView()
 if(a==='reach')return World.useNearby()
 ping()
 if(a==='viewGun'&&sentries[i]!=null){
   if(outing==='gun'||outing==='aim')return viewGun(i)
   if(!outing&&panel==='guard')return travel(false,()=>viewGun(i))
   return
 }
 const atGun=outing==='gun'&&!panel&&a==='turret'&&i===gunIndex
 if(atGun||['guard','power'].includes(panel)&&['turret','turretsOn','turretsOff'].includes(a)){
   const index=a==='turret'?i:null,on=a==='turret'?!g.power.turrets[i]:a==='turretsOn'
   if(!switchTurret(g,index,on,t))return toast('Chờ thủy điện sạc pin')
   save()
   if(!stale){powerBadge();if(atGun)viewGun(i);else show(panel,true)}
   return
 }
 if(['guard','power'].includes(panel)&&['beam','beamsOn','beamsOff'].includes(a)){
   const index=a==='beam'?i:null
   if(!switchBeam(g,index,a==='beam'?!g.power.spotlights[i]:a==='beamsOn',t))
     return toast('Chờ thủy điện sạc pin')
   save()
   if(!stale){powerBadge();show(panel,true)}
   return
 }
 if(a==='master'||panel==='power'&&['light','allOn','allOff'].includes(a)){
   const ok=a==='light'?cycleLight(g,i,t):switchAll(g,a==='master'?!g.power.lights.every(Boolean):a==='allOn',t)
   if(!ok)return toast('Chờ sạc · '+remaining(meter(g).wait))
   if(outing==='hydro')$('hydroLoad').textContent=hydroLoad()
   save();powerBadge();World.weather(air.night,sky,air.dusk)
   if(panel==='power')show('power',true)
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
 if(a==='chef')return show('chef')
 if(panel==='briefing'&&a==='readReport')return readReport(i,t)
 if(panel==='briefing'&&a==='supplyWatch'){
   const msg=rearm(g.guard,'watch')
   if(msg){log(g.life,msg,t);update()}
   if(!stale){show('briefing',true);toast(msg||'Không cần cấp thêm đạn.')}
   return
 }
 if(panel==='chef'&&a==='autoServe'){
   setService(g,g.estate.kitchen.autoServe===false,t)
   save();time()
   if(!stale)show(panel,true)
   return
 }
 if(['meal','chef'].includes(panel)&&['plated','keepDish','orderDish'].includes(a)){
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
 if(a==='crew'||a==='roles'){
   sheets.select('crew',a==='roles'?1:0)
   return show('crew')
 }
 if(panel==='crew'){
   if(a==='close')return close()
   if(a==='sit')return visitRoom()
   if(a==='chat')return talkTo(i,t)
   if(['tea','dine'].includes(a)){
     const returning=a==='tea'&&duty(g.guard,i,t).visiting
     const result=a==='tea'?teaBreak(g,i,t):sitDown(g,i,t)
     if(!result){show('crew',true);return toast('Ca trực hoặc số phần ăn vừa thay đổi.')}
     update()
     if(stale)return
     if(returning)return show('crew',true)
     return visitRoom('',true)
   }
 }
 if(outing==='lodge'){
   if(a==='roomView'){closeUp=World.roomView();return roomStrip(t)}
   if(a==='brew'){
     if(!sitDown(g,'coffee',t))return toast('Hãy kiểm tra sữa và giờ uống cà phê.')
     update()
     if(!stale)visitRoom('',true)
     return
   }
 }
 if(a==='switchRelief'&&outing==='relief')return watchRelief(g.rescue.job,!watchingSite)
 if(a==='followRelief'){
   const j=g.rescue.job
   if(!j?.road||j.start!==i)return toast('Xe đã về trạm')
   if(outing==='outpost')leave()
   if(outing||g.life.activity)return toast('Minh đang bận. Có thể xem trong Báo cáo khi rảnh.')
   return travel(false,()=>watchRelief(j))
 }
 if(a==='siege'){
   const q=distress(g,t)
   if(q?.id!==i||!q.contact)return toast('Trạm đã tự xử lý')
   if(outing==='siege'){close();return}
   if(outing==='outpost')leave()
   if(outing||g.life.activity)return show('stations')
   return travel(false,()=>watchSiege(i))
 }
 if(a==='lookBase'&&bases[i]){
   if(outing==='outpost'||outing==='aim'&&g.guard.raid?.sector===i){close();return watchBase(i)}
   if(outing||g.life.activity)return toast('Minh đang bận. Có thể gọi trạm qua bộ đàm.')
   return travel(false,()=>watchBase(i))
 }
 if(['outpost','siege'].includes(outing)&&panel){
   if(a==='back')return goBack()
   if(a==='close')return close()
 }
 if(a==='riverWatch'&&outing==='outpost')return g.guard.raid?watch('raider'):watchBase(viewedBase)
 if(a==='stations')return show('stations')
 if(a==='baseCall'&&bases[i]){
   selectedBase=i
   if(useRadio(g,true,t))radioNoise()
   return show('stationCall')
 }
 if(a==='rescue'||a==='rescueGuest'||a==='refuseSOS'){
   const guest=a==='rescueGuest'
   if(guest?panel!=='visitor':!['stations','stationCall'].includes(panel))return
   if(!useRadio(g,true,t)){show(panel,true);return toast('Bộ đàm đang mất điện')}
   syncGuard(g,t)
   syncOutposts(g,t)
   const refuse=a==='refuseSOS'
   const ok=refuse?declineRescue(g,i,t):dispatchRescue(g,i,Number(code.split('-')[2]),guest,t)
   if(!ok){show(panel,true);return toast('Tình hình đã thay đổi. Hãy xem lại báo cáo.')}
   update()
   if(stale)return
   radioNoise()
   if(outing==='siege'){close();leave()}
   if(!refuse&&g.rescue.job?.road&&!g.life.activity&&(!outing||outing==='outpost')){
     if(outing)leave()
     const j=g.rescue.job
     return travel(false,()=>watchRelief(j))
   }
   if(panel)show(guest?'stations':panel,false,null)
   toast(refuse?'Đã giao trạm tự xử lý':bases[i].captain+' · “Rõ, lão đại! Tổ '+g.rescue.job.size+' người đã lên xe.”')
   return
 }
 if(a==='postOrder'){
   if(panel!=='stationCall'||i!==selectedBase)return
   if(!useRadio(g,true,t))return show(panel,true)
   const order=Number(code.split('-')[2])
   syncGuard(g,t)
   if(issueOrder(g,i,order,t)){
     const msg=bases[i].captain+' · “Rõ, lão đại! Đã nhận lệnh '+baseOrders[order][0]+'.”'
     log(g.life,msg,t)
     save()
     if(!stale){radioNoise();show(panel,true);toast(msg)}
   }
   return
 }
 if(a==='power')return show('power')
 if(panel==='power'&&a==='close')return close()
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
   if(outing==='deck'||outing==='glass'){
     if(a==='raise'||a==='lower')return showDeck(a==='raise')
     if(a==='orbit')return showSummit()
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
   if(a==='member'&&['camp','member'].includes(outing))return inspectMember(i)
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
 if(a==='post'&&(panel==='contact'&&speaking===i||panel==='briefing'&&guards.includes(i)))return travel(false,()=>surveyRim(i))
 if(a==='visitor')return show('visitor')
 if(a==='lookGuest'&&waiting(g,t))return travel(false,()=>{
   const v=waiting(g,now())
   if(!v)return toast('Khách đã rời tời')
   World.observe('visitor')
   strip('visitor',channels[v.order.i].speaker+' gọi lên từ thuyền',v.reason,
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
 if(a==='watchDuck')return travel(false,()=>{
   strip('pond','Vịt Cỏ','Cả đàn bơi quanh cầu câu',btn('Xem đàn','duckPanel')+btn('Về vườn','leave','alt'))
   World.go(6.91,.42,3.34)
 })
 if(a==='animals')return openHerd()
 if(a==='care'&&herds[i])return openHerd(i)
 if(panel==='animals'){
   if(a==='expandHerd'&&herds[i])return expandHerd(i)
   if(a==='prepareMeat'&&i===herdIndex&&g.flocks[i]?.adults>2)return expandHerd(i,true)
   if(a==='keepHerd')return expandHerd(herdIndex)
   if(a==='approveMeat'&&confirmMeat&&i===herdIndex&&herds[i]){
     const ok=orderSteward(g,{key:'butcher',id:i,confirmed:true},t)
     confirmMeat=false
     if(ok)update()
     if(!stale){
       show('animals',true)
       toast(ok?'Tâm · “Rõ, lão đại. Tôi nhận lệnh.”':'Tâm đang bận hoặc tình trạng đàn đã thay đổi.')
     }
     return
   }
 }
 if(a==='visitBarn')return travel(false,()=>{
   strip('barn','Chuồng mái đỏ','Chạm từng đàn để xem báo cáo',btn('Xem đàn','choosePen')+btn('Ra sân','leave','alt'))
   World.visitBarn()
 })
 if(a==='pillage'&&panel==='map')return travel(false,watchGang)
 if(a==='camp')return openArea(code)
 if(a==='door'||a==='home')return travel(!indoors)
 if(a==='photo'){close();if(first)toggleView();$('hud').hidden=true;$('unhide').hidden=false;return}
 if(a==='unhide'){$('hud').hidden=false;$('unhide').hidden=true;return}
 if(a==='eat')return routine('eat',true,{id:i,name:items[i][0]})
 if(a==='do'&&['sleep','nap','novel','coffee','pet','dog','treat','dogTreat',...petGames].includes(num)){
   const inside=withPet(num)?indoors:true
   return routine(num,inside,num==='treat'?{treatId:+Object.keys(chooseFish(g,1)??{})[0]}:{})
 }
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
 if(first&&['see','loc','homeView','resetcam','center'].includes(a)){close();toggleView()}
 if(a==='see'){
   return travel(i>0,()=>World.go(machines[i][3],machines[i][4]-.41,i===0?1.84:2.019))
 }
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
  const [,x,z,f]=spot
  return travel(i===1||i===7,()=>{if(i!==1)World.go(x,z,f)})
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
   if(e.code==='KeyF'){
     if(!e.repeat)act(outing==='summit'?'deck':'orbit')
     return
   }
   if(outing!=='summit'){
     if(World.walkKey(e.code,true)){e.preventDefault();return}
     if(e.code==='KeyE'){if(!e.repeat)act(outing==='deck'?'raise':'lower');return}
     if(e.key==='Escape'){if(!e.repeat)act(outing==='glass'?'lower':'descend');return}
   }
 }
 if(!outing&&!panel&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
   if(e.code==='KeyF'||(first&&e.key==='Escape')){
     if(!e.repeat)toggleView()
     return
   }
   if(first){
     if(World.walkKey(e.code,true)){e.preventDefault();return}
     if(e.code==='KeyE'){if(!e.repeat)World.useNearby();return}
   }
 }
 if(e.key==='Escape'&&['shelf','power','crew','chef'].includes(panel))return close()
 if(outing==='armory'&&rackIndex>=0&&e.key==='Escape')return openRacks()
 if(outing==='warehouse'&&e.key!=='Escape')return
 if(e.key==='Escape'&&outing==='lenses')return showSummit()
 if(e.key==='Escape'&&(outing==='summit'||outing==='coast'))return downLadder()
 if(e.key==='Escape'&&outing){if(outing!=='walk'&&!sleeping(g.life.activity?.key))leave();return}
 if(e.key==='Escape'){close();$('unhide').hidden=true;$('hud').hidden=false}
 if(panel)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')World.swivel(e.key==='ArrowLeft'?-.137:.137)
 if(['+','=','-'].includes(e.key))World.magnify(e.key==='-'?.91:1.098)
})
window.addEventListener('pagehide',()=>{silence();save()})
try{
 syncOutside(g,now(),false)
 await World.init(g,tap,frame)
 World.showFPS(pref.fps)
 $('hud').hidden=false;$('loading').hidden=true;mainUI();time();save()
 deliveryTick(true)
 if(g.drop?.phase==='loading')delivery()
 else if(g.life.activity)resumeActivity()
 else if(g.fleet.flight&&!g.fleet.flight.dismissed)startPiloting()
 setInterval(()=>{
  if(!active||stale||document.hidden)return
  time();World.sync()
  if(['operation','front','drones','territory','briefing','crew','chef','steward','power','activities','fridge',...radioPanels,'errands','guard','map','animals','craft','plot','fruit','hearth','sofa','meal','pet','dog','profile','bed','wash','wood','book'].includes(panel)&&!document.querySelector('#veil button:active'))show(panel,true)
 },500)
}catch(err){console.error(err);$('loading').innerHTML='<b>Chưa mở được nông trại</b><p>Hãy tải lại trên trình duyệt hỗ trợ WebAssembly.</p><button class="btn" onclick="location.reload()">Tải lại</button>'}
