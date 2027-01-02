import {timeLeft} from './decision-time.js'
import {advanceBreach} from './breakout.js'
import {advanceSortie} from './sortie.js'
import {surveyDistricts} from './operations.js'
import {atFoot} from './diplomacy.js'
import {syncConflict} from './conflict.js'
import {districts} from './frontier.js'
import {truckTransform} from './atlas.js'
import {teamAt} from './teams.js'
import {frontPanel} from './front-panel.js'
import {launchDrone,steerDrone,aimCamera,climbDrone,returnReserve,liftTime,recall,hover,flyTo} from './flight.js'
import {fleetPanel,flightHUD,updateHUD,chartPoint} from './drone-panel.js'
import {syncRescue,headcount} from './rescue.js'
import {bases} from './outpost-sites.js'
import {stationSize,orders as baseOrders,syncOutposts} from './outposts.js'
import {syncOutside,waiting,turnAway} from './outsiders.js'
import {starlight} from './stars.js'
import {rallyState} from './rally.js'
import {crewGroups} from './crew-orders.js'
import {offDuty,sitDown} from './crew.js'
import {settleSignal} from './incidents.js'
import {farmOutlook,feedReserve} from './provisions.js'
import {settleErrand,supplies} from './errands.js'
import {kitchenReserve,storePlate,setService,pauseChef,resumeChef} from './kitchen.js'
import {provisions} from './mess.js'
import {enlist,orderSteward,askMai,missingDish,cancelDish,bringDish} from './steward.js'
import {chefId,chefStatus,chefShift,offerCoffee} from './chef.js'
import {roster,householdRadio,stewardPost,callName,assignment,reportFrom,reportText,staffProgress} from './intercom.js'
import {bodyguardPost} from './household.js'
import {isHandler,rationPlan} from './watch.js'
import {meatDecision,attention,gatherAtPen} from './care.js'
import {alerts,storeBatches,reserveCard} from './domain.js'
import {activities,trailTo,switcher,shortcut,sectionState} from './sheets.js'
import {cardPosition,flightPath} from './bed.js'
import {percent,whText,powerReadout,powerControls,lightingControls,turretControls,kienOrder} from './electric-panel.js'
import {syncPower,meter,capacityWh,useRadio} from './power.js'
import {shelves,shelfStock,fridgeStock,storageFor} from './warehouse.js'
import {setupPwa,installSteps} from './pwa.js'
import {herds,pondId,herdJob,syncFlocks,meatSource,productSource} from './herds.js'
import {findRecipes,sourceFor} from './cookbook.js'
import {species,fishIds,fishCount,chooseFish,landFish,rarity,period,weightText} from './lake.js'
import {flexibleFish} from './catalog.js'
import {appointment,countdown,climate,skyForecast,isRain,seasons,remaining,minuteOf,DAY} from './climate.js'
import {terraceOrder} from './terrace.js'
import {gyroTurn,quietView} from './minh-view.js'
import {atmosphere} from './ambience.js'
import {channels,request} from './radio.js'
import {raidStatus,patrolTick,sectors,syncGuard} from './defense.js'
import {camps,receipt,dispatch,release,syncDelivery} from './valley.js'
import {syncLife,log,roomFor,dayOf,warm,fresh,revisit,petGames,withPet,meals,isDrink,rituals,can,clockText,stopActivity,sleeping,elapsed} from './life.js'
import {brief,planWork,advanceWork} from './work.js'
import * as World from './world.js'
import {appleSeason,machines,migrate,restoreMode,duration,items,seeds,crafts,modes,start,available,grow,harvestPlan} from './farm.js'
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
let indoors=0,ambient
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
function callReport(name,report,t){
 if(!useRadio(g,true,t))return toast('Bộ đàm đang mất điện.')
 silence();radioNoise()
 if(!outing)World.liftHand('radio')
 toast(name+' · '+report)
 const voice=localVoice()
 if(voice){
   const line=new SpeechSynthesisUtterance(report)
   line.voice=voice;line.lang=voice.lang
   reading={line}
   line.onend=line.onerror=()=>{if(reading?.line===line)reading=null}
   window.speechSynthesis.speak(line)
 }
}
function close(){silence();World.markPlot(-1);trail=[];panel='';fishing=null;$('veil').hidden=true;$('hud').inert=false;$('content').innerHTML='';$('toast').hidden=true}
function powerBadge(){
 const {wh,draw}=meter(g),cut=g.power.cut
 $('charge').textContent=percent(wh)+'%'
 $('energy').classList.toggle('flat',cut||wh<capacityWh*.1)
 $('energy').title='Bảng điện · '+whText(wh)+' · Đang dùng '+draw+' W'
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
 const title=meeting?callName(q.id)+' · '+rallyState(g.guard,q.id,t):'Đàn em · Gọi bộ đàm'
 if(quick.title!==title){quick.title=title;quick.setAttribute('aria-label',title)}
 if(q&&t>=q.inbound.end&&t<q.leave&&arrival!==q.at&&!document.hidden&&!panel&&!outing){
   arrival=q.at
   toast(callName(q.id)+' đã đến '+(q.goal.indoor?'trong nhà.':'điểm hẹn.'))
 }
 const oldPlate=g.estate?.kitchen?.plate?.at,table=g.life.plate+'|'+g.life.cup
 const changed=enlist(g,t)
 if(syncRescue(g,t,!document.hidden))save()
 syncOutside(g,t,!document.hidden)
 const prior=g.frontier.battle,chapter=g.frontier.thread,serial=g.frontier.society?.serial
 if(!document.hidden&&surveyDistricts(g,t))save()
 syncConflict(g,t,!document.hidden)
 if(prior!==g.frontier.battle||chapter!==g.frontier.thread||serial!==g.frontier.society?.serial)save()
 const lit=warm(l)
 if(settleSignal(g,t))save()
 if(settleErrand(g,t))save()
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
 syncPower(g,t)
 if(g.power.cut!==wasCut){
   weatherKey=''
   if(g.power.cut)$('incoming').hidden=true
   if(panel==='cookbook')show(panel,true)
   save()
 }
 broadcast(t)
 if(outing==='drone'&&!stale){
   if(!g.fleet.flight)endFlight()
   else if(g.fleet.flight.dockAt&&panel==='airMap'){close();toast('Drone đang tự về mái kho')}
 }
 if(panel==='confirm'&&pending?.id!==waiting(g,t)?.id){pending=null;goBack()}
 if(panel==='kien'&&!document.querySelector('#veil button:active'))show('kien',true)
 if(outing==='lodge'&&!panel)roomStrip(t)
 if(outing==='routine')routineStatus(t)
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
   return [title,ic,note(l.hunger>=99.5?'Minh đã no':intro)+plateCard()+tidy+wide('Gọi món với Mai','chef',true)+
     (food||note('Chưa có đồ ăn trong tủ lạnh.'))+ritual('coffee')+commonMeal(now())]
 }
 return [title,ic,note(intro)+keys.map(ritual).join('')+after]
}
function scene(inside,reset=true,restore=false){
 inside=+inside
 close()
 if(restore||inside!==indoors){
   document.body.classList.remove('asleep')
   indoors=inside;weatherKey='';selected=-1
   document.body.classList.toggle('inside',!!inside)
   World.enter(inside,restore)
 }
 if(reset)World.go()
 mainUI()
}
// The packed box belongs to the save. Walking, camera and rod animation
// are local to this view. A restored box never debits the pantry twice.
let outing='',outingTime=0,biteAt=0
const raidLabel={
 crossing:'Đang vượt sông',landing:'Đang lên bờ',climbing:'Đang leo dây',
 grid:'Lưới điện chặn kẻ leo thành',ledge:'Kẻ đột nhập đang bám mép thành dưới',landed:'Kẻ đột nhập đã ngã xuống bờ',
 falling:'Kẻ đột nhập đang rơi…',sinking:'Mục tiêu đang chìm dưới sông',clear:'Đợt đột nhập đã kết thúc'
}
const breach=()=>g.guard.raid?sectors[g.guard.raid.sector].name:''
const staffLink=()=>link('👒','Quản gia Tâm','steward',staffStatus(now()))
const staffStatus=t=>staffProgress(g,t)
function plateCard(){
 const plate=g.estate?.kitchen?.plate
 if(!plate)return ''
 const {at,id}=plate,full=g.life.hunger>=99.5
 if(plate.serving!=null||plate.bring!=null)return row(itemIcon(id),items[id][0],'“Thưa lão đại, mời dùng bữa ạ!” · Mai')
 return row(itemIcon(id),items[id][0]+' · '+clockText(minuteOf(at)),'“Lão đại, mời dùng bữa ạ!” · Mai')+
   '<div class="choices">'+btn(full?'Minh đã no':'Đến bàn ăn','plated-'+at,'',full)+btn('Nhờ Mai cất món','keepDish-'+at,'alt',g.power.cut)+'</div>'
}
function chefMenu(t){
 const k=g.estate.kitchen
 const p=k.pot,job=p&&g.queues[p.machine][0]
 const eta=p?Math.max(p.due,p.ready?0:(job?.end||t)+8000):k.due
 const automatic=k.autoServe!==false,last=k.lastService
 const service=row('🍽️',automatic?'Mai tự phục vụ · Bật':'Minh tự chọn giờ ăn',
   (automatic?'Khi Minh rảnh và độ no còn 80% trở xuống, Mai mang món đến và dọn bát.':'Mai sẽ mời khi món sẵn sàng.')+
   (last?'<br>Đã phục vụ · '+items[last.id][0]+' · '+clockText(minuteOf(last.at)):''),
   btn(automatic?'Tự chọn':'Giao Mai lo','autoServe','alt'))
 const plate=k.plate,ready=plate&&plate.serving==null&&plate.bring==null
 const serve=ready?row(itemIcon(plate.id),items[plate.id][0],'Mai đã dọn món.')+
   '<div class="choices">'+btn('Bưng lên đây','bring-'+plate.at)+btn('Cất vào tủ lạnh','keepDish-'+plate.at,'alt',g.power.cut)+'</div>':''
 return note('Mai · '+chefStatus(g,t))+serve+waitingDish(t)+wide('Gọi món','cookbook')+service+
   (p?row(itemIcon(p.id),items[p.id][0],g.power.cut?'Đang chờ điện':'Dọn lúc '+clockText(minuteOf(eta))):'')
}
function waitingDish(t){
 const id=g.estate.kitchen.waiting
 if(id==null)return ''
 const need=missingDish(g,id),parts=Object.keys(need).map(Number)
 const lines=parts.map(part=>{
   const name=part===9&&flexibleFish.has(id)?'cá bất kỳ':items[part][0].toLowerCase()
   let eta=''
   if(seeds.includes(part)){
     const times=[...g.plots,...g.estate.kitchen.rows].filter(p=>p?.id===part).map(p=>harvestPlan(p,t).at)
     eta=times.length?'Tâm lo vụ này, dự kiến thu lúc '+appointment(Math.min(...times)):
       'Tâm sẽ gieo, khoảng '+remaining(items[part][2]*DAY)+' sau khi trồng'
   }else if(productSource.has(part)){
     const h=productSource.get(part),at=g.animals[herds.indexOf(h)]
     eta=at?'Tâm thu '+(at<=t?'trong lượt tới':'khoảng '+appointment(at)):'Tâm lo, khoảng '+h.hours+' giờ sau khi cho ăn'
   }else if(part===8)eta='Tâm hái '+(g.fruit<=t?'trong lượt tới':'khoảng '+appointment(g.fruit))
   return 'Thiếu '+need[part]+' '+name+(eta?' · '+eta:'')
 })
 const meat=parts.some(n=>meatSource.has(n)),sent=g.estate.priority?.forDish===id||g.steward?.forDish===id&&!g.steward.cancelled
 const why=g.power.cut?'chờ điện':chefShift(t)!=='kitchen'||minuteOf(t)%1440>=1270?'tôi nhận bếp lúc 05:20':'chờ bếp trống'
 return note('Thưa lão đại, món '+items[id][0].toLowerCase()+' đang chờ.<br>'+(lines.join('<br>')||'Đủ đồ, '+why+'.'))+
   (meat?(sent?note('Tâm đã nhận lệnh.'):wide('Bảo Tâm làm thịt','chooseMeat')):'')+wide('Hủy món chờ','cancelDish-'+id,true)
}
function meatChoices(){
 const id=g.estate.kitchen.waiting
 if(id==null)return note('Mai không còn chờ thịt.')
 const missing=missingDish(g,id)
 return herds.map((h,i)=>{
   const n=g.flocks[i].adults
   return missing[h.meat]?row(h.icon,h.name,n+' con trưởng thành · '+(n>2?h.portions+' phần '+items[h.meat][0].toLowerCase():'Giữ lại cặp bố mẹ'),btn('Chọn','chooseHerd-'+i,'',n<=2)):''
 }).join('')||note('Mai đã đủ thịt.')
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
 const outlook=farmOutlook(g,t)
 const reserves=sheets.fold('feedPlan','Dự báo 7 ngày · '+outlook.title,()=>{
   const due=outlook.risk.map(({i,at})=>row(herds[i].icon,herds[i].name,at<=t?'Đang thiếu':'Có thể thiếu sau '+remaining(at-t))).join('')
   const wait=g.plots.every(Boolean)?Math.min(...g.plots.map(p=>p.duration-p.grown)):null
   const when=wait==null?'Tâm sẽ gieo':wait>0?'Thu hoạch sau '+remaining(wait):'Vụ kế tiếp'
   return due+row(itemIcon(outlook.next),when,items[outlook.next][0]+' · '+remaining(items[outlook.next][2]*DAY)+' nếu tưới đủ nước')+
     (outlook.held?note('Giữ cho Minh · '+reqText(outlook.held)):'')+
     '<small>Tính theo kho và các luống thu đúng hạn nếu được tưới đủ. Mỗi phần chỉ tính cho một đàn.</small>'
 })
 const header=note(reportText(g,stewardPost,t))
 const stats=attention(g,t)
 return header+link(14,'Vật nuôi','animals',stats.hungry?stats.hungry+' đàn đang đói':stats.ready+' đàn có sản phẩm')+
   link(4,'Vườn rau','garden',g.plots.filter(Boolean).length+'/'+g.plots.length+' ô đã trồng')+
   link('🍎','Vườn táo','fruit',g.fruit>t?'Thu hoạch sau '+remaining(g.fruit-t):'Táo đã chín')+
   link('🥕','Dự trữ thực phẩm','reserve')+reserves
}
function baseDuty(i,t){
 const j=g.rescue.job
 const here=headcount(g,i,t),q=g.outposts[i].sweep,team=teamAt(j,i)
 const duty=g.guard.raid?.sector===i?'Chặn địch':t<q?.released?'Giữ rào '+(q.contact.side<0?'tây':'đông'):
   team&&t<team.end?(t<team.start?'Chuẩn bị đi ':(j.size??1)+' người đi ')+(j.operation?j.work.toLowerCase():'cứu viện'):here>stationSize?'Có chi viện':baseOrders[g.outposts[i].order][0]
 return here+' người tại trạm · '+duty
}
let speaking=bodyguardPost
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
let closeUp=false,roomKey=''
function roomStrip(t){
 const l=g.life,who=roster.filter(i=>offDuty(g,i,t)&&!rallyState(g.guard,i,t))
 const sitting=t<l.table?.until
 const meal=sitting?(l.table.key==='coffee'?'Cà phê sữa':items[l.table.id][0]):''
 const coffee=can(g,'coffee')
 const title=meal?'Minh · '+meal:'Nhà chung'
 const preparing=g.steward?.care&&!g.steward.cancelled&&g.steward.steps[g.steward.index]?.room
 const hint=preparing?'Tâm · '+g.steward.title:who.length+' người đang nghỉ'
 const actions=btn('Đàn em','crew')+btn(closeUp?'Nhìn lên':'Nhìn bàn','roomView','alt')+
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
 function entry(image,title,state,action){
   return '<button class="radioEntry" data-a="'+action+'">'+icon(image)+
     '<span><strong>'+title+'</strong><small>'+state+'</small></span><b>Gọi bộ đàm</b></button>'
 }
 return crewGroups(g,t).map(([title,ids])=>'<h2>'+title+'</h2>'+ids.map(i=>
   entry(i===chefId?'👩‍🍳':i===stewardPost?'👒':isHandler(i)?'🐕':'🛡️',callName(i)+' · '+assignment(i),
     reportFrom(g,i,t,false).state,'callCrew-'+i)).join('')).join('')+
   '<h2>Trạm M1–M7</h2>'+bases.map(({name,captain},i)=>
     entry('📻',captain+' · Trạm trưởng '+name,baseDuty(i,t),'callChief-'+i)).join('')
}
function kienMenu(t){
 const {guard:b,power:p,outposts,frontier}=g,m=meter(g),v=waiting(g,t),envoy=atFoot(g,t)
 const stations=outposts.map((s,i)=>headcount(g,i,t)+' người'+(s.wounded?.until>t?', 1 bị thương':'')+' · '+baseOrders[s.order][0].toLowerCase())
 const same=stations.every((state,i)=>state===stations[0]&&!(outposts[i].wounded?.until>t)),pots=kitchenReserve(g),feed=feedReserve(g,t).span
 const details=stations.map((state,i)=>'M'+(i+1)+': '+state)
 const food=provisions(g,t),groups=frontier.groups.filter(s=>s.people>0).length
 const report=[
   v?'Khách '+camps[v.order.i].name+' đang chờ dưới tời.':null,
   b.raid?'Đột nhập ở '+breach()+' · '+raidLabel[raidStatus(b.raid,t)]+'.':'Đồi an toàn.',
   p.cut?'Mất điện, sạc lại sau '+remaining(m.wait)+'.':'Pin '+percent(m.wh)+'%, đang dùng '+m.draw+' W.',
   (food.missing?'Thiếu '+food.missing+' suất ăn':pots?'Bếp đủ '+pots+' bữa':'Bếp đang gom nguyên liệu')+'. '+(feed?'Đàn còn thức ăn cho '+remaining(feed):'Đàn đang thiếu thức ăn')+'.',
   'Chòi còn '+b.armory.watch+' viên, kho còn '+b.armory.rounds.toLocaleString('vi-VN')+' viên, '+(b.materials?.broken||0)+' súng hỏng.',
   ...(same?['M1–M7: mỗi trạm '+stations[0]+', không ai bị thương.']:[details.slice(0,4).join(' • '),details.slice(4).join(' • ')]),
   'Bên ngoài có '+groups+' nhóm'+(frontier.battle||g.outside?.raid?', đang có giao tranh.':', chưa có giao tranh.')+
     (envoy?' Khách xin bảo hộ sẽ quay về khi hết hạn.':v?'':' Không có khách chờ hàng.')
 ].filter(Boolean)
 const orders=()=>details.map((state,i)=>'<h3>'+state+'</h3><div class="choices">'+baseOrders.map(([order],k)=>
   btn(order,'postOrder-'+i+'-'+k,k===outposts[i].order?'alt':'',k===outposts[i].order)).join('')+'</div>').join('')
 return '<h2>Báo cáo địa bàn</h2>'+note('Thưa lão đại, '+report[0][0].toLowerCase()+report[0].slice(1)+'<br>'+report.slice(1).join('<br>'))+
   (v?guestReport(v,t):'')+'<div class="choices">'+btn('Kho','bag','alt')+btn('Bản đồ','map','alt')+'</div>'+
   '<h2>Sai việc</h2>'+sheets.fold('lighting','Đèn khuôn viên và đèn rọi',()=>lightingControls(p,m,t,sheets))+
   row('⚡','Lưới điện ngoài thành',m.fence?'Đang bật':p.cut?'Mất điện':'Đã tắt',btn(p.defense?'Tắt':'Bật','defense','alt'))+
   turretControls(p,m,sheets)+sheets.fold('standing','Lệnh thường trực M1–M7',orders)
}
const downButton=()=>btn('Xuống tháp','descend','alt')
function showDeck(raised=false){
 World.lookout(raised)
 strip(raised?'glass':'deck',raised?'Ống nhòm':'Mắt Minh',
   raised?'Kéo để rà cảnh · 2× đến 8×':'Kéo để nhìn quanh',
   btn(raised?'Hạ ống':'Ống nhòm',raised?'lower':'raise')+downButton())
}
function climb(){
 if(!planWork(g,'watch',{inside:false}))return
 save()
 if(!stale)travel(false,ascend)
}
function ascend(){
 const a=g.life.activity
 strip('walk','Minh lên tháp','Đang trèo lên sàn ngắm cảnh')
 World.journey('summit',()=>{
   if(a.pending){advanceWork(g,true);save();if(stale)return}
   showDeck()
 },!a.pending)
}
function downLadder(){
 stopActivity(g);save()
 if(stale)return
 strip('walk','Minh xuống tháp','Đang trở lại sân nhà')
 World.descend(leave)
}
function patrol(t){
 if(patrolTick(g,t,!document.hidden))save()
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
 return note(guestReason(v)+'. Thuyền đợi thêm '+timeLeft(v.until-t)+'.')+
   offer('aid')+offer('trade')+wide('Từ chối','decline-'+v.id,true)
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
 let [title,label,action,tone,id]=notice
 if(tone==='danger'||tone==='request'){
   title='Kiên · Thưa lão đại, '+(action==='cliff'?'có đột nhập ở '+breach():action==='visitor'?'có khách chờ dưới tời':'có người xin bảo hộ')+'.'
   label='Nghe Kiên'
 }else if(['guard','lights','medical'].includes(action))label='Gọi Kiên'
 currentNotice=id
 if(!heard.has(id)){
   if(tone==='danger'||tone==='meal'||tone==='request')ping(tone==='meal')
   heard.add(id)
 }
 el.dataset.tone=tone;el.hidden=false
 const go=$('noticeAction'),more=$('noticeNext')
 go.dataset.a=['cliff','visitor','front','guard','lights','medical'].includes(action)?'kien':action
 if($('noticeText').textContent!==title)$('noticeText').textContent=title
 if($('noticeLabel').textContent!==label)$('noticeLabel').textContent=label
 more.hidden=list.length<2
 const pos=(list.indexOf(notice)+1)+'/'+list.length
 if(more.textContent!==pos)more.textContent=pos
}
let lastInput=performance.now(),restView=false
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
 resetPad()
 document.body.classList.toggle('cinema',kind==='story')
 document.body.classList.toggle('survey',kind==='rim')
 document.body.classList.toggle('barnview',kind==='barn'||kind==='warehouse'||kind==='lodge')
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
 if(outing==='salon'){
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
 inside=+inside
 if(inside===indoors)return done()
 if(inside&&indoors)return travel(0,()=>travel(inside,done))
 strip('walk',inside===2?'Minh đang đến nhà bếp':inside?'Minh đang về nhà':'Minh đang ra vườn',inside===2?'Căn nhà mái gạch cạnh nhà Minh':inside?'Đi qua lối nhỏ bên ruộng':'Bước qua hiên nhà')
 World.journey(['outside','inside','cookhouse'][inside],()=>{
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
 if(!stale)travel(roomFor(g.life.activity),()=>playRoutine())
}
function resumeActivity(){
 const a=g.life.activity
 if(!a)return
 scene(roomFor(a),true,true)
 if(a.key==='salon')goSalon(a)
 else if(a.key==='terrace')openRoof()
 else if(a.key==='watch')ascend()
 else if(a.key==='fish')startFishing()
 else playRoutine(true)
}
function enterSalon(room){
 if(!planWork(g,'salon',{inside:true,room,channel:0}))return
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
 salonBadge=''
 strip('salon',g.life.activity.room==='desk'?'Bàn chỉ huy':'Phòng giải trí','<span id="salonInfo"></span>',btn('Về nhà','leave','alt'))
}
function salonStatus(){
 const a=g.life.activity
 if(!a||a.key!=='salon')return
 const info=$('salonInfo')
 if(!info)return
 const label=g.power.cut?'Nhà đang mất điện.':a.room==='desk'?baseDuty(a.channel,now()):''
 if(salonBadge!==label)info.textContent=salonBadge=label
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
 }
 calm()
 if(outing==='salon')salonStatus()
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
}
function deliveryTick(resume=false){
 const event=syncDelivery(g,now(),resume)
 if(event){
   save()
   if(!panel&&!outing&&!g.life.activity){
     if(event==='home')toast('Kiên · Thưa lão đại, '+camps[g.life.lastCamp].name+' đã nhận hàng.')
     if(event==='paid')toast('Kiên · Thưa lão đại, đã nhận '+receipt(g.drop.reward)+'.')
   }
   if(event==='home'||event==='paid'){
     if(panel==='bag'||panel==='fridge')show(panel,true)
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
function openArea(a){
 if(a==='craft'||a.startsWith('station-')||a==='kitchen')return show('chef')
 if(a==='tv')return enterSalon(a)
 if(a==='desk')return show('kien')
 if(a==='radio')return show('intercom')
 if(a==='steward')return show('steward')
 if(a==='terrace')return climbRoof('chair')
 if(a==='summit')return climb()
 if(a==='drones')return show('drones')
 if(a==='hydro')return show('power')
 if(a==='lodge')return visitRoom()
 if(a==='warehouse')return visitStore()
 if(a==='visitBarn')return act('visitBarn')
 if(a==='fish'){
   if(!planWork(g,a,{inside:false}))return
   save()
   if(!stale)travel(false,startFishing)
   return
 }
 if(['drop','barter','bodyguard','lights','guard'].includes(a))return show('kien')
 const history=trailTo(trail,currentPage(),a)
 const open=()=>{trail=history;show(a)}
 if(a==='armory')return show('bag')
 if(['wood','fish','fruit'].includes(a))return travel(false,open)
 show(a)
}

// Keep the search input mounted while updating the recipe list, including
// during composition on a phone keyboard. Never interpolate user text as HTML.
function currentPage(){
 return {panel,scroll:$('content').scrollTop,query:$('findDish').value}
}
function goBack(){
 const previous=trail.pop()
 if(!previous)return close()
 $('findDish').value=previous.query
 show(previous.panel,false,null)
 $('content').scrollTop=previous.scroll
}
function cookbookList(){
 const list=findRecipes(g,$('findDish').value)
 return note('Mỗi bữa dùng thêm một thùng lúa. Món sơ chế được cất vào kho.')+
   (list.map(i=>{
     const [id]=crafts[i],missing=missingDish(g,id),parts=Object.keys(missing)
     const label=parts.length?'Thiếu '+parts.map(n=>missing[n]+' '+(+n===9&&flexibleFish.has(id)?'cá bất kỳ':items[n][0].toLowerCase())).join(', '):'Đủ đồ'
     return row(itemIcon(id),items[id][0],remaining(duration(g,i))+' · '+label,btn('Gọi món','orderDish-'+id))
   }).join('')||note('Không tìm thấy món phù hợp.'))
}
let herdIndex=-1,confirmMeat=false
function openHerd(){show('animals')}
function finishCare(receipt){
 leave()
 if(stale)return
 if(receipt){ping(true);toast(receipt)}
}
const mounted=new WeakMap()
function mountSection(el,html){
 if(mounted.get(el)===html)return
 mounted.set(el,html)
 el.innerHTML=html
 el.hidden=!html
}
function show(name,keep=false,from=keep?null:currentPage()){
 if(['radio','intercom','roles'].includes(name))name='crew'
 if(!keep)silence()
 if(name!=='butcher')confirmMeat=false
 if(!keep)resetPad()
 if(from&&(panel!==name||name==='detail'))trail=trailTo(trail,from,name)
 let title='',ico=12,body='',common='',tabs='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 if(name==='person'){
   display(callName(speaking)+' · '+assignment(speaking),speaking===chefId?'👩‍🍳':speaking===7?'👒':isHandler(speaking)?'🐕':'🛡️',note(reportFrom(g,speaking,t,false).state)+wide('Gọi bộ đàm','callCrew-'+speaking))
 }else if(name==='kien'){
   display('Kiên','🛡️',kienMenu(t))
 }else if(name==='garden'){
   const beds=g.plots.map((p,i)=>tile(p?itemIcon(p.id):'🌱','Ô '+(i+1),p?items[p.id][0]:'Đất trống','bedInfo-'+i))
   display('Vườn rau','🌱',grid(beds.join('')))
 }else if(name==='reserve'){
   display('Dự trữ thực phẩm','🥕',reserveCard(g,t)+careCard(t))
 }else if(name==='power'){
   const m=meter(g)
   const devices=[['Tủ lạnh',m.fridge],['Bộ đàm'+(m.radio===4?' chờ':''),m.radio],['Lưới điện ngoài thành',m.fence],['Đèn rọi chòi gác',m.spots],['Súng máy thành dưới',m.turret],['Đế sạc drone',m.docks],
     ...machines.map(([label],i)=>[label,m.appliances[i]])]
   common=powerReadout(m)
   display('Kiên · Báo cáo điện','⚡',powerControls(m,devices,sheets)+wide('Giao việc cho Kiên','kien'))
 }else if(spots[name]){
   display(...corner(name))
 }else if(name==='confirm'&&pending){
   const c=channels[pending.i]
   display('Gửi cho '+c.name,'📦',note('Gửi '+goodsText(pending.cargo)+(pending.reward?'. Nhận lại '+receipt(pending.reward):'. Tặng cho trại.'))+
     wide(pending.reward?'Đổi hàng':'Thả hàng xuống thuyền','dispatch'))
 }else if(name==='steward'){
   display('Quản gia Tâm','👒',staffMenu(t))
 }else if(name==='chef'){
   display('Mai · Đầu bếp','👩‍🍳',chefMenu(t))
 }else if(name==='chooseMeat'){
   display('Chọn đàn',14,meatChoices())
 }else if(name==='crew'){
   display('Đàn em','🏠',crewMenu(t))
 }else if(name==='drones'){
   display('Drone của Minh','🛸',fleetPanel(g,btn))
 }else if(name==='airMap'){
   display('Chọn điểm bay',11,frontPanel(g,t,{btn},true)+
     note('Chạm trạm, trại hoặc một điểm bất kỳ. Mũi tên xanh chỉ vị trí và hướng drone.')+wide('Trở lại camera','close'))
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
 }else if(name==='map'){
   display('Bản đồ',11,frontPanel(g,t,{btn,viewOnly:true})+note('Chọn một trại hoặc trạm để gửi drone tới.'))
 }else if(name==='destination'&&mapPoint){
   const busy=g.fleet.flight?.dockAt||g.life.activity||g.drop?.phase==='loading'
   const ready=g.fleet.flight||Math.max(...g.fleet.battery)>returnReserve+liftTime
   display(mapPoint.name,11,note(busy?'Drone chưa thể nhận lệnh.':ready?'Dùng drone để quan sát từ trên cao.':'Drone chưa đủ pin để cất cánh.')+
     btn('Cho drone bay tới','flyHere','wide',!!busy||!ready))
 }else if(name==='activities'){
   display('Minh',0,'<div class="activities">'+tile(17,'Ăn uống','','meal')+tile(19,'Nghỉ ngơi','','sofa')+tile(indoors?4:12,indoors?'Ra vườn':'Vào nhà','','door')+tile(0,'Sức khỏe','','profile')+'</div>'+activities.map(([label,actions])=>'<section class="taskGroup"><h2>'+label+'</h2><div class="activities">'+
     actions.filter(([, ,code])=>!['river','coast','watchDuck','desk'].includes(code)).map(([image,title,code])=>tile(image,title,'',code)).join('')+'</div></section>').join(''))
 }else if(name==='butcher'&&herds[herdIndex]){
   display('Xác nhận làm thịt','⚠️',note('Đàn '+herds[herdIndex].name)+meatDecision(g,herdIndex).replace('vào tủ lạnh','cho Mai nấu'))
 }else if(name==='animals'){
   display('Vật nuôi',14,herds.map((h,i)=>row(h.icon,h.name,g.flocks[i].adults+' trưởng thành · '+g.flocks[i].young.length+' con non')).join(''))
 }else if(name==='fruit'){
   display('Vườn táo','🍎',note(g.fruit>t?'Táo sẽ chín sau '+remaining(g.fruit-t)+'<br>'+appointment(g.fruit):'Táo đã chín đỏ!')+
   '<p>Tâm phụ trách thu hái. Mỗi lứa được 3 quả, sau '+remaining(appleSeason)+' có lứa mới.</p>'+staffLink())
 }else if(name==='cookbook'){
   display('Gọi món','👩‍🍳',cookbookList())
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
   display('Kho đồ',8,(cold?'':note('Kho súng · '+g.guard.armory.guns+' khẩu · '+g.guard.armory.rounds.toLocaleString('vi-VN')+' viên<br>Vật tư · '+(supplies(g.guard.materials??{})||'Chưa có')+' · '+g.life.wood+' củi'))+
     (rows?'<small class="stockHint">Chạm để xem vật phẩm.</small>'+rows:note(cold?'Tủ lạnh đang trống.':'Kho khô đang trống.')))
 }else if(name==='stockItem'){
   display(items[stockId][0],itemIcon(stockId),note('Đang có '+g.inv[stockId]+' · '+sourceFor(stockId)))
 }
 if(!title||stale)return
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
let mapPoint=null
function switchMode(m){
 save()
 if(stale)return
 sheets.reset()
 restoreMode(g,m,read(m,null))
 pref.mode=m;active=true;weatherKey=''
 scene(false,true,true);update();time();toast(modes[m])
 deliveryTick(true)
 if(g.drop?.phase==='loading'&&release(g))save()
 if(g.life.activity)resumeActivity()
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
 if(!stale&&active&&!panel&&!g.life.activity){
   if(a==='person'||a==='guest'&&outing==='lodge')return personSheet(i)
   if(!outing&&a==='chef')return personSheet(chefId)
   if(!outing&&a==='steward')return personSheet(stewardPost)
   if(!outing&&a==='bodyguard')return personSheet(bodyguardPost)
 }
 if(!stale&&active&&!panel&&outing==='lodge'){
   if(a==='roles')return show('crew')
   if(a==='roomView')return act(a)
 }
 if(!stale&&active&&!panel&&outing==='warehouse'&&a==='shelf'){
   shelfIndex=i;return show('shelf')
 }
 if(!stale&&active&&!panel&&!outing&&a==='duck')return openHerd(pondId)
 if(!stale&&active&&!panel&&!outing&&a==='animals')return openHerd()
 if(!stale&&active&&outing==='barn'&&a==='stall'){
   leave()
   return openHerd(i)
 }
 if(stale||panel||outing||!active||$('hud').hidden)return
 if(a==='book')return routine('novel',true)
 if(a==='bed')return routine('sleep',true)
 if(a==='sofa')return routine('nap',true)
 if(a==='gunControl'||a==='lights')return show('kien')
 if(a==='herd'&&herds[i])return openHerd(i)
 if(a==='pet'||a==='dog')return routine(a,!!indoors)
 if(a==='wash')return can(g,'tidy')?routine('tidy',true):toast('Bát đĩa đã sạch.')
 if(a==='weather')return show(a)
 if(a==='plot')clickPlot(i)
 else if(a==='home')travel(1)
 else if(a==='cookhouse')travel(2)
 else if(a==='door')travel(false)
 else if(a)openArea(a)

}
function worldLabel(kind){
 if(kind==='drone')return 'Drone của Minh. Lái bằng cần trái hoặc WASD. Vuốt để nhìn, chụm để thu phóng.'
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
   if(destination&&flyTo(f,destination.x,destination.z,t)){f.pitch=1.43;f.zoom=1}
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
   if(panel||outing||g.life.activity||!alerts(g,t).some(x=>x[4]===currentNotice&&(x[2]===code||code==='kien')))return broadcast(t)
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
 if(a==='callCrew'&&householdRadio.includes(i)&&(panel==='crew'||panel==='person'&&speaking===i))
   return callReport(callName(i),reportText(g,i,t,true),t)
 if(a==='callChief'&&panel==='crew'&&bases[i]){
   const s=g.outposts[i]
   return callReport(bases[i].captain,'Thưa lão đại, M'+(i+1)+' có '+baseDuty(i,t)+'. Còn '+s.ammo+' viên đạn.',t)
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
 if(panel==='map'&&['lookBase','camp','frontLook','homeView'].includes(a)){
   mapPoint=a==='homeView'?{name:'Nhà Minh',x:0,z:0}:a==='lookBase'?bases[i]:districts[i]
   if(mapPoint)show('destination')
   return
 }
 if(panel==='destination'&&a==='flyHere'&&mapPoint){
   const {battery,flight}=g.fleet
   if(flight?.dockAt||!flight&&Math.max(...battery)<=returnReserve+liftTime)return show(panel,true)
   return startPiloting(flight?null:battery.indexOf(Math.max(...battery)),mapPoint)
 }
 if(a==='drones'&&!outing)return show('drones')
 if(panel==='drones'&&(a==='takeoff'||a==='resumeAir'))return startPiloting(a==='takeoff'?i:null)
 if(a==='quickCall'&&!outing&&!panel&&!g.life.activity)return show('crew')
 if(a==='reach')return World.useNearby()
 ping()
 if(panel==='kien'){
   const reply=kienOrder(g,code,t)
   if(reply){
     save();if(stale)return
     powerBadge();World.weather(air.night,sky,air.dusk);show('kien',true)
     return toast('Kiên · '+reply)
   }
 }
 if(['lights','guard','visitor','front','kien','medical','cliff'].includes(a))return show('kien')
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
 if(panel==='chef'&&a==='autoServe'){
   setService(g,g.estate.kitchen.autoServe===false,t)
   save();time()
   if(!stale)show(panel,true)
   return
 }
 if(panel==='cookbook'&&a==='orderDish'){
   if(!askMai(g,i,t))return toast('Mai · Thưa lão đại, '+(g.estate.kitchen.waiting!=null?'xin hủy món chờ trước.':g.estate.kitchen.pot?'tôi đang nấu món khác.':'xin dùng hoặc cất món đã dọn trước.'))
   update();if(stale)return
   show('chef');$('content').scrollTop=0
   if(g.estate.kitchen.waiting!==i)toast('Mai · Vâng, lão đại. Tôi làm '+items[i][0].toLowerCase()+' ngay.')
   return
 }
 if(panel==='chef'&&a==='cancelDish'){
   const ok=cancelDish(g,i,t)
   update();if(!stale)show('chef',true)
   return toast(ok?'Mai · Đã hủy món, thưa lão đại.':'Món đã chuyển sang nấu.')
 }
 if(panel==='chef'&&a==='bring'){
   if(!bringDish(g,i,t))return toast('Mai · Lão đại đã no, đang bận hoặc tôi chưa vào ca.')
   close();update();return toast('Mai · Vâng, tôi bưng đến ngay, thưa lão đại.')
 }
 if(panel==='chef'&&a==='chooseMeat')return show('chooseMeat')
 if(panel==='chooseMeat'&&a==='chooseHerd'&&herds[i]&&g.flocks[i].adults>2){
   const id=g.estate.kitchen.waiting
   if(id==null||!missingDish(g,id)[herds[i].meat])return show('chef')
   herdIndex=i;confirmMeat={id,adults:g.flocks[i].adults}
   return show('butcher')
 }
 if(panel==='meal'&&['plated','keepDish'].includes(a)||panel==='chef'&&a==='keepDish'){
   const plate=g.estate.kitchen.plate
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
 if(outing&&panel){
   if(a==='back')return goBack()
   if(a==='close')return close()
 }
 if(a==='power')return show('power')
 if(outing){
   if(outing==='warehouse'){
     if(a==='close')return close()
     if(a==='allGoods'){leave();return show('bag')}
   }
   if(outing==='barn'&&a==='choosePen'){leave();return openHerd()}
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
     if(a==='descend')return downLadder()
   }
   if(a==='leave'&&outing!=='walk')return leave()
   if(a==='recast'&&['catch','miss'].includes(fishing))return cast()
   if(a==='hook'&&fishing==='bite'){
     fishState('catch',landFish(g,t));update();ping(true)
   }
   return
 }
 if(a==='decline'&&panel==='kien'){
   if(turnAway(g,i,t)){update();show('kien',true);return toast('Kiên · Rõ, lão đại. Thuyền đã quay về.')}
   return show('kien',true)
 }
 if(a==='promise'&&panel==='kien'){
   const v=waiting(g,t)
   if(!v||v.id!==Number(code.split('-')[2]))return show('kien',true)
   const q=request(g,v.order.i,num,t)
   if(!q||q.done||g.drop||!available(g,q.cargo))return show('kien',true)
   pending={...q,id:v.id}
   return show('confirm')
 }
 if(a==='dispatch'&&panel==='confirm'&&pending){
   const q=request(g,pending.i,pending.kind,t)
   if(JSON.stringify(q?.cargo)!==JSON.stringify(pending.cargo)||!dispatch(g,pending.i,pending.kind,pending.day,t,pending.id)){
     goBack();return toast('Khách đã rời đi hoặc hàng đã đổi. Hãy xem lại.')
   }
   const trade=!!pending.reward
   pending=null;release(g,t);update()
   if(!stale){show('kien');toast('Kiên · Rõ, lão đại. Đang hạ hàng '+(trade?'để đổi.':'xuống thuyền.'))}
   return
 }
 if(a==='steward')return show('steward')
 if(a==='summit')return climb()
 if(a==='tv')return enterSalon(a)
 if(a==='terrace'||a==='spa')return climbRoof(a==='spa'?'spa':'chair')
 if(a==='animals')return openHerd()
 if(a==='care'&&herds[i])return openHerd(i)
 if(panel==='butcher'){
   if(a==='keepHerd'){confirmMeat=false;return goBack()}
   if(a==='approveMeat'&&confirmMeat&&i===herdIndex&&herds[i]&&g.flocks[i].adults>2){
     const ok=confirmMeat.id!=null&&g.flocks[i].adults===confirmMeat.adults&&orderSteward(g,{key:'butcher',id:i,confirmed:true,forDish:confirmMeat.id},t)
     confirmMeat=false
     if(ok)update()
     if(!stale){
       show('chef')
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
 if(a==='cookhouse')return travel(2)
 if(a==='door'||a==='home')return travel(!indoors)
 if(a==='photo'){close();$('hud').hidden=true;$('unhide').hidden=false;return}
 if(a==='unhide'){$('hud').hidden=false;$('unhide').hidden=true;return}
 if(a==='eat')return routine('eat',true,{id:i,name:items[i][0]})
 if(a==='do'&&['sleep','nap','novel','coffee','tidy','pet','dog','treat','dogTreat',...petGames].includes(num)){
   const inside=withPet(num)?!!indoors:true
   return routine(num,inside,num==='treat'?{treatId:+Object.keys(chooseFish(g,1)??{})[0]}:{})
 }
 if(a==='stockItem'&&items[i]){stockId=i;return show('stockItem')}
 if(a==='bedInfo'&&i>=0&&i<g.plots.length){selected=i;return show('plot')}
 if(a==='cookbook'||a==='detail'){ $('findDish').value=a==='detail'?items[crafts[i][0]][0]:'';return show('cookbook') }
 if(a==='back')return goBack()
 if(a==='close'){close();return}
 if(a==='mode')return switchMode(i)
 if(a==='installNow')return installApp()
 if(a==='cacheRetry'){app.prepare();return show('install',true)}
 if(a==='updateApp'){save();if(!stale)app.update();return}
 if(a==='fps'){pref.fps=!pref.fps;World.showFPS(pref.fps);save();show('settings',true);return}
 if(a==='quality'){pref.quality=i;save();World.quality(i);show('settings',true);return}
 if(a==='station')return show('chef')
 if(a==='calm'){pref.calm=!pref.calm;save();return show('settings',true)}
 if(a==='tilt')return toggleTilt()
 if(a==='sound'||a==='ambient'){pref[a]=!pref[a];unlock();syncAir();save();show('settings',true);return}
 if(a==='save'){save();toast(transient?'Trình duyệt đang chặn lưu dữ liệu':'Đã lưu trên thiết bị');return}
 if(a==='warmHouse'&&panel==='hearth'){
   if(!can(g,'flame'))return
   if(offDuty(g,stewardPost,t)?.key==='sleep')return toast('Tâm đang ngủ.')
   g.life.wood--;g.life.fire=Math.max(g.life.fire,g.life.minutes)+360
   log(g.life,'Tâm đã nhóm lò theo lệnh của lão đại.',t)
   update(true);if(!stale)show('hearth',true)
   return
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
 if(outing==='warehouse'&&e.key!=='Escape')return
 if(e.key==='Escape'&&outing==='terrace')return act('downstairs')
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
 if(g.drop?.phase==='loading'&&release(g))save()
 if(g.life.activity)resumeActivity()
 else if(g.fleet.flight&&!g.fleet.flight.dismissed)startPiloting()
 setInterval(()=>{
  if(!active||stale||document.hidden)return
  time();World.sync()
  if(['person','drones','reserve','garden','crew','chef','steward','power','activities','fridge','bag','map','animals','plot','fruit','hearth','sofa','meal','pet','dog','profile','bed','wash','wood','book'].includes(panel)&&!document.querySelector('#veil button:active'))show(panel,true)
 },500)
}catch(err){
 console.error(err)
 const hint=typeof WebAssembly==='undefined'?'Hãy mở trên trình duyệt hỗ trợ WebAssembly.':
   'Kiểm tra kết nối rồi tải lại để nhận đủ dữ liệu trò chơi. Đừng xóa dữ liệu trang vì có chứa bản lưu.'
 $('loading').innerHTML='<b>Chưa mở được nông trại</b><p>'+hint+'</p><button class="btn" onclick="location.reload()">Tải lại</button>'
}
