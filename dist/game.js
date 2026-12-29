import {lodge,mill} from './yard-plan.js'
import {crewBoard} from './crew-board.js'
import {offDuty,canVisit,teaBreak,chat,sitDown,nextWatch,replacement} from './crew.js'
import {incident,replySignal,settleSignal} from './incidents.js'
import {activityAt} from './camp-scene.js'
import {signalCard,signalPanel,signalClock,signalFor} from './signal-view.js'
import {farmOutlook} from './provisions.js'
import {fieldPanels} from './field-panel.js'
import {fieldOffer,previewOrder,sendKien,settleErrand,useSupplies,supplies,missionState,tripTime} from './errands.js'
import {choices as menuChoices,orderDish,storePlate,setService} from './kitchen.js'
import {provisions} from './mess.js'
import {enlist,orderSteward,setAutomatic,cancelOrder,availableBeds} from './steward.js'
import {chefId,chefStatus,chefShift,roomStatus} from './chef.js'
import {roster,householdRadio,stewardPost,callName,assignment,reportFrom,staffProgress} from './intercom.js'
import {bodyguardPost,household,salute} from './household.js'
import {guards,partner,slotOf,duty,isHandler,rationPlan,serve,coverage,member} from './watch.js'
import {rearm} from './armory.js'
import {careList,attention,careChoice,gatherAtPen,rations} from './care.js'
import {plantingSelection,bindPlanting} from './planting.js'
import {settlements} from './settlements.js'
import {sections,activities,trailTo,switcher,shortcut,sectionState} from './sheets.js'
import {campMap} from './atlas.js'
import {cardPosition,flightPath} from './bed.js'
import {percent,whText,powerReadout,powerControls,beamControls} from './electric-panel.js'
import {syncPower,meter,switchBeam,machineWatts,hydroWatts,capacityWh,cycleLight,switchAll,useRadio} from './power.js'
import {storeX,storeZ,shelves,shelfStock,fridgeStock,storageFor} from './warehouse.js'
import {setupPwa,installSteps} from './pwa.js'
import {answers,decide,episodes,finale} from './nightbus.js'
import {expedition} from './expeditions.js'
import {herds,pondId,herdJob,syncFlocks} from './herds.js'
import {categories,findRecipes,sourceFor} from './cookbook.js'
import {species,fishIds,fishCount,chooseFish,landFish,rarity,period,weightText} from './lake.js'
import {flexibleFish,seedGroups,ingredients} from './catalog.js'
import {appointment,countdown,climate,skyForecast,isRain,seasons,dateText,OFFSET,remaining,minuteOf,HOUR,DAY} from './climate.js'
import {atmosphere} from './ambience.js'
import {channels,contact,request} from './radio.js'
import {coverShot,raidStatus,patrolTick,raiderLook,shoot,sectors} from './defense.js'
import {runnerPosition,leading,bus,camps,terraces,count,capacity,quote,receipt,dispatch,pack,release,syncDelivery} from './valley.js'
import {syncLife,log,dayOf,warm,fresh,revisit,petGames,withPet,meals,isDrink,rituals,can,clockText,stopActivity,sleeping,elapsed} from './life.js'
import {brief,planWork,advanceWork,eligiblePlot,gardenRoute,harvestRoute} from './work.js'
import * as World from './world.js'
import {coastViews,riverView} from './coast.js'
import {scenicOverlooks} from './landscape.js'
import {animalState,machines,migrate,restoreMode,duration,station,items,seeds,crafts,modes,start,available,recipeNeeds,recipeIndex,grow,harvestPlan} from './farm.js'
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
let seedTab=0
const groups=['Tất cả',...Object.keys(seedGroups)]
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
 stale=true;active=false;fishing=null;endSelection();$('veil').dataset.panel='stale'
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
function close(){endSelection();World.markPlot(-1);trail=[];if(indoors&&['channel','confirm'].includes(panel))World.depart();panel='';fishing=null;$('veil').hidden=true;$('hud').inert=false;$('content').innerHTML='';$('toast').hidden=true}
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
let sowPlan=null
const stage=$('seedField')
function frameSelection(){
 if(panel!=='seed'||!sowPlan)return
 const targets=World.frameBeds(stage.getBoundingClientRect())
 for(const el of stage.children){
   const {left,top,width,height}=targets[+el.dataset.bed]
   Object.assign(el.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px'})
 }
}
function refreshSelection(){
 if(!sowPlan||panel!=='seed')return
 const count=sowPlan.selected.size,max=sowPlan.free.length
 $('title').textContent=count?'Gieo vào '+count+' ô':'Chọn ô trống'
 $('seedStage').firstElementChild.textContent=max>1?'Chạm hoặc vuốt để chọn ô trống':'Đã chọn ô trống cuối cùng'
 for(const el of stage.children){
   const on=sowPlan.selected.has(+el.dataset.bed)
   el.setAttribute('aria-pressed',on)
   el.firstElementChild.textContent=on?'✓':'+'
 }
 const all=$('selectFree')
 if(all)all.textContent=count===max?'Bỏ chọn hết':'Chọn cả '+max+' ô'
 for(const el of $('content').querySelectorAll('.seedTray button'))el.disabled=!count
}
function startSelection(){
 $('seedStage').hidden=false
 stage.innerHTML=sowPlan.free.map(i=>'<button data-bed="'+i+'" aria-label="Ô trống '+(i+1)+'"><b></b></button>').join('')
 refreshSelection()
 frameSelection()
}
function endSelection(){
 if(!sowPlan)return
 sowPlan=null
 $('seedStage').hidden=true
 stage.replaceChildren()
 World.frameBeds(null)
}
bindPlanting(stage,()=>sowPlan,refreshSelection)
if(typeof ResizeObserver!=='undefined')new ResizeObserver(frameSelection).observe(stage)
window.addEventListener('resize',()=>{if(sowPlan)requestAnimationFrame(frameSelection)})
function cropBadge(id,count,label){
 const el=$(id)
 if(!el)return
 const button=el.parentElement
 if(el.textContent===String(count))return
 el.textContent=count
 el.hidden=!count
 button.disabled=!count
 button.setAttribute('aria-label',label+' · '+count+' ô')
}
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
 if(!indoors){
   const ripe=harvestRoute(g.plots).length,dry=gardenRoute(g.plots,'water').length
   const {ready,hungry}=attention(g,now()),badge=$('careCount')
   if(badge.textContent!==String(ready+hungry)){
     badge.textContent=ready+hungry;badge.hidden=!ready&&!hungry
   }
   badge.parentElement.setAttribute('aria-label','Vật nuôi · '+ready+' đàn có sản phẩm · '+hungry+' đàn đói')
   cropBadge('vacant',gardenRoute(g.plots,'sow').length,'Gieo hạt')
   cropBadge('dryBeds',dry,'Tưới hết')
   cropBadge('ripe',ripe,'Thu hoạch hết')
   $('ripe').parentElement.classList.toggle('active',ripe>0&&!dry)
   $('dryBeds').parentElement.classList.toggle('active',dry>0)
 }
}
function update(rebuild=false){
 save();World.sync(rebuild);mainUI()
}
let air=climate(now())
let lastSave=0
document.addEventListener('visibilitychange',()=>{if(stale)return;time();deliveryTick(!document.hidden);syncAir();if(document.hidden)save()})
function time(){
 const t=now(),l=g.life
 const lit=warm(l)
 if(settleSignal(g,t))save()
 if(settleErrand(g,t)){
   save();ping(true)
   if(panel==='supplies')show('supplies',true)
   else if(!panel&&!outing)toast('Kiên đã về · '+supplies(g.guard.lastTrip.reward))
   if(outing==='rim'&&rimIndex===bodyguardPost)rimStatus()
 }
 const oldPlate=g.estate?.kitchen?.plate?.at
 const changed=enlist(g,t)
 syncLife(g,t)
 const kitchen=g.estate.kitchen
 if(changed){
   save();World.sync(indoors&&oldPlate!==kitchen.plate?.at)
   if(oldPlate&&kitchen.lastService?.at>t-1200&&!panel&&!outing&&!document.hidden)
     toast('Mai đã phục vụ '+items[kitchen.lastService.id][0].toLowerCase()+' · No '+Math.round(l.hunger)+'%')
 }
 syncFlocks(g,t);grow(g,t)
 const wasCut=g.power.cut
 patrol(t)
 useRadio(g,!document.hidden&&(radioPanels.includes(panel)||outing==='tuning'||outing==='story'&&cut===1),t)
 if(g.power.cut!==wasCut){
   weatherKey=''
   if(g.power.cut)$('incoming').hidden=true
   if(['cookbook','detail'].includes(panel))show(panel,true)
   save()
   toast(g.power.cut?'Cạn điện · Máy tạm dừng để sạc pin':'Đã có điện · Máy tiếp tục chạy')
 }
 broadcast(t)
 inviteToTable()
 if(outing==='hydro')$('hydroLoad').textContent=hydroLoad()
 if(outing==='rim'&&rimIndex>=0){
   if(offDuty(g,rimIndex,t)){
     // Keep the same camera and hand the radio over to the new shift.
     if(guards.includes(rimIndex)){rimIndex=replacement(g,rimIndex,t);rimStatus()}
     else surveyRim(replacement(g,rimIndex,t))
   }
   else if($('postStatus'))$('postStatus').textContent=postStatus(rimIndex,t)
 }
 if(outing==='signal')signalTick(t)
 if(outing==='camp')$('campWork').textContent=activityAt(g,campIndex,t)
 if(outing==='patrol'){
   const e=expedition(g,campIndex,t)
   $('patrolName').textContent=e.title
   $('patrolState').textContent=e.label
 }
 if(outing==='aim'&&targetKind==='zombie'){
   const title='Ngắm zombie · '+World.population(t)+' con'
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
  $('sky').textContent=air.icon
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
 hearth:['Lò sưởi','🔥',['flame','wood'],''],
 dog:['Bắp','🐕',['dog','dogPaw','dogBall','dogSpin','dogTreat'],''],
 pet:['Miso','🐈',['pet','yarn','feather','treat'],''],
 wood:['Gốc thông già','🌲',['wood'],'Mỗi ngày gom một bó cành rụng để giữ ấm căn nhà.'],
 book:['Kệ sách','📚',['novel'],'Một cuốn truyện kẹp giữa những sổ tay làm vườn.'],
 radio:['Radio sóng ngắn','📻',[],''],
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
 const reason=used?'Mai nhé':key==='flame'?(l.wood?'Đủ ấm':'Hết củi'):key==='coffee'?'Hết sữa':key==='dogTreat'?'Hết bánh':key==='treat'?'Hết cá':'Đã sạch'
 const fish=key==='treat'?chooseFish(g,1):null
 const hint=key==='coffee'?' · có '+g.inv[7]:key==='dogTreat'?' · có '+g.inv[10]:key==='treat'?fish?' · '+items[Object.keys(fish)[0]][0]:' · Hết cá':''
 return row(ic,label,again?(key==='novel'?'Đọc lại trang đang mở':'Đã được cộng niềm vui hôm nay'):desc+hint,btn(allowed?petGames.includes(key)?'Chơi':({sleep:'Đi ngủ',nap:'Nghỉ',novel:'Đọc',pet:'Vuốt ve',dog:'Xoa đầu',dogTreat:'Cho ăn',wood:'Gom củi',coffee:'Pha',treat:'Cho ăn',flame:'Nhóm lửa',tidy:'Rửa'})[key]:reason,'do-'+key,'',!allowed))
}
function corner(name){
 let [title,ic,keys,intro]=spots[name],l=g.life,after=''
 if(name==='sofa')intro='Sức lực '+Math.round(l.rest)+'% · Niềm vui '+Math.round(l.joy)+'%'
 if(name==='hearth')intro='Còn '+l.wood+' củi · '+(warm(l)?'Lửa cháy đến '+clockText(l.fire)+'. Khi ấm, Minh thấy vui hơn.':'Lò đã nguội, thêm củi để sưởi ấm.')
 if(name==='pet')intro='Thân thiết '+l.bond+' ♥ · '+(l.bond>=9?'Miso cuộn tròn sát bên Minh.':l.bond>=4?'Miso nhận ra tiếng chân của Minh.':'Một chú mèo mướp vàng đi lạc đã chọn ở lại.')
 if(name==='wash')intro=l.cup||l.plate!=null?'Trên bàn còn '+[l.cup?'tách cà phê':'',l.plate!=null?'đĩa '+items[l.plate][0].toLowerCase():''].filter(Boolean).join(' và ')+'.':'Bát đĩa đã xếp gọn vào tủ.'
 if(name==='radio')return [title,ic,radioList(now())]
 if(name==='pet'&&!fishCount(g))after=link(13,'Câu cá cho Miso','fish')
 if(name==='dog'){
   intro='Thân thiết '+l.dogBond+' ♥ · '+(l.dogBond>=5?'Bắp đã quen hơi Minh, thấy bạn là quẫy đuôi.':'Chú chó vàng đeo khăn xanh thích được xoa đầu.')
   if(!g.inv[10])after=link(16,'Nướng bánh cho Bắp','station-1')
 }
 if(name==='meal'){
   intro='No bụng '+Math.round(l.hunger)+'% · Sức lực '+Math.round(l.rest)+'%'
   const dishes=Object.keys(meals).reverse().filter(id=>g.inv[id]>0)
   const food=dishes.map(i=>row(itemIcon(i),items[i][0]+' × '+g.inv[i],'+'+meals[i]+' no bụng',
     l.hunger>=99.5?'':btn(isDrink(+i)?'Uống':'Ăn','eat-'+i))).join('')
   const tidy=l.cup||l.plate!=null?ritual('tidy'):''
   return [title,ic,note(l.hunger>=99.5?'Minh đã no':intro)+plateCard()+chefLink(now())+tidy+
     (food||note('Chưa có đồ ăn trong tủ lạnh.'))+ritual('coffee')+
     link(16,'Nấu ăn','station-3')+(!food?link('🍎','Hái táo','fruit'):'')]
 }
 return [title,ic,note(intro)+keys.map(ritual).join('')+after]
}
function scene(inside,reset=true,restore=false){
 close()
 if(restore||inside!==indoors){
   document.body.classList.remove('asleep')
   indoors=inside;weatherKey='';selected=-1
   document.body.classList.toggle('inside',inside)
   $('tools').innerHTML=inside?indoorTools:outdoorTools
   $('door').innerHTML=icon(inside?4:12)+'<span>'+(inside?'Ra vườn':'Vào nhà')+'</span>'
   World.enter(inside,restore)
 }
 if(reset)World.go()
 mainUI()
}
const outdoorTools=$('tools').innerHTML
const indoorTools=[['station-3','Nấu ăn',16],['meal','Ăn uống',17],['pet','Miso',18],['sofa','Nghỉ ngơi',19],['fridge','Tủ lạnh','❄️']].map(([a,s,ic])=>'<button data-a="'+a+'">'+icon(ic)+'<span>'+s+'</span></button>').join('')
// The packed box belongs to the save. Walking, camera and rod animation
// are local to this view. A restored box never debits the pantry twice.
let deal='gift',cargo={},outing='',outingTime=0,biteAt=0
const labelDrop=()=>g.drop?'Theo dõi tiếp tế':'Thả đồ tiếp tế'
const guardStock=()=>g.guard.guns+' súng · '+g.guard.ammo+' viên đạn'
const raidLabel={
 crossing:'Đang vượt sông',landing:'Đang lên bờ',climbing:'Đang leo dây',
 ledge:'Kẻ đột nhập đã tới hàng chông',landed:'Kẻ đột nhập đã ngã xuống bờ',
 falling:'Kẻ đột nhập đang rơi…',sinking:'Mục tiêu đang chìm dưới sông',clear:'Đợt đột nhập đã kết thúc'
}
const breach=()=>g.guard.raid?sectors[g.guard.raid.sector].name:''
let targetKind='',campIndex=0,lastRaidState=''
let meatOrder=-1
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
   '<div class="choices">'+btn(full?'Minh đã no':'Đến bàn ăn','plated-'+at,'',full)+btn('Cất vào tủ lạnh','keepDish-'+at,'alt',g.power.cut)+'</div>'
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
     return row(itemIcon(id),items[id][0],remaining(duration(g,i))+' · '+reqText(crafts[i][1]),btn('Nấu','orderDish-'+id))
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
 const {enabled,last,priority}=g.estate,j=g.steward
 const busy=priority||j&&!j.auto
 const outlook=farmOutlook(g,t)
 const shortage=outlook.risk.filter(r=>r.at<=t).map(r=>herds[r.i])
 const reserves=sheets.fold('feedPlan','Dự báo 3 ngày · '+outlook.title,()=>{
   const due=outlook.risk.map(({i,at})=>row(herds[i].icon,herds[i].name,at<=t?'Đang thiếu':'Có thể thiếu sau '+remaining(at-t))).join('')
   const wait=g.plots.every(Boolean)?Math.min(...g.plots.map(p=>p.duration-p.grown)):null
   const when=wait==null?'Nên gieo tiếp':wait>0?'Ô trống sau '+remaining(wait):'Gieo sau khi thu hoạch'
   return due+row(itemIcon(outlook.next),when,items[outlook.next][0]+' · '+items[outlook.next][2]+' ngày trồng')+
     (outlook.held?note('Giữ cho Minh · '+reqText(outlook.held)):'')+
     '<small>Tính theo kho và các luống thu đúng hạn nếu được tưới đủ. Mỗi phần chỉ tính cho một đàn.</small>'
 })
 const header=note(salute(enabled?'tôi sẽ lo vườn và đàn vật nuôi.':'tôi vẫn lo ruộng lúa và rau cho bếp.')+' Chỉ làm thịt khi lão đại xác nhận.')+
   row('👒',enabled?'Tự chăm trại · Bật':'Tự chăm trại · Tắt',staffStatus(t),btn(enabled?'Tạm dừng':'Bật lại','staffAuto','alt'))+
   '<div class="choices">'+btn(offDuty(g,7,t)?'Xem Tâm ở Nhà chung':'Theo dõi Tâm','staffView')+
   (busy?btn('Hủy lệnh','staffCancel','alt'):'')+'</div>'+
   (last?'<small>Gần nhất · '+last+'</small>':'')+
   careCard(t)+reserves
 if(duty(g.guard,7,t).eating)return header+note('Tâm sẽ nhận việc ngay sau bữa ăn.')
 if(busy)return header+note('Tâm đang ưu tiên lệnh của lão đại.')
 const field=(label,action)=>{
   const n=availableBeds(g,action).length
   return btn(label+' · '+n,'staffDo-'+action,'alt',!n)
 }
 return header+'<h2>Giao việc trong vườn</h2><div class="choices">'+field('Thu hoạch','reap')+field('Tưới','water')+'</div>'+
   sheets.fold('staffseed','Gieo và tưới · '+availableBeds(g,'sow').length+' ô trống',()=>availableBeds(g,'sow').length?
     grid(seeds.map(id=>tile(itemIcon(id),items[id][0],items[id][2]+' ngày','staffDo-sow-'+id)).join('')):note('Vườn chưa có ô trống.'))+
   '<h2>Chăm đàn và làm thịt</h2>'+herds.map((h,i)=>{
     const f=g.flocks[i],state=animalState(g,i,t)
     const status=state.status==='ready'?h.verb:shortage.includes(h)?'Thiếu thức ăn':state.status==='hungry'?'Đói':'Đang nuôi'
     return sheets.fold('staffpen'+i,h.icon+' '+h.name+' · '+f.adults+' con · '+status,()=>{
       const portions=state.status==='hungry'?h.foods.map(food=>row(itemIcon(food),items[food][0],'Có '+g.inv[food]+' · Cần '+h.qty,btn('Cho ăn','staffDo-feed-'+i+'-'+food,'alt',g.inv[food]<h.qty))).join(''):''
       const slaughter=meatOrder===i?
        note('Làm thịt 1 '+h.kind+' để lấy '+h.portions+' phần thịt. Còn '+(f.adults-1)+' con trưởng thành.')+
        '<div class="choices">'+btn('Hủy','staffMeat','alt')+btn('Xác nhận làm thịt','staffDo-butcher-'+i,'danger',f.adults<=2)+'</div>':
        btn(f.adults<=2?'Giữ lại hai con giống':'Làm thịt 1 con','staffMeat-'+i,'wide alt',f.adults<=2)
       const next=shortage.includes(h)&&rations(g,i)[0]
       const hint=next?note(next.key==='feed'?'Phần này đang được dự tính cho việc khác.':next.key==='full'?'Chưa có cây phù hợp. Cần đợi một ô trống.':
         items[next.food][0]+' · '+({water:'Cần tưới ô '+(next.field+1),reap:'Có thể thu hoạch',sow:'Có thể gieo ngay',wait:'Còn '+remaining(next.left)+' nếu đủ ẩm'})[next.key]):''
       return hint+portions+(state.status==='ready'?wide(h.verb,'staffDo-collect-'+i):'')+
         (h.hatch&&!f.due&&g.inv[h.item]?wide('Ấp 1 trứng','staffDo-incubate-'+i,true):'')+slaughter
     })
   }).join('')
}
const field=fieldPanels({note,row,link,wide,btn,reqText})
let proposed=null
const radioPanels=['radio','channel','confirm','intercom','contact']
let speaking=bodyguardPost
const intercomLink=()=>link('📻','Bộ đàm','intercom','Gọi từng người trong đội')
function intercom(t){
 return householdRadio.map(i=>{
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
 return link('🍽️','Nhà chung','crew',hungry?hungry+' người cần ăn':count?count+' người đang nghỉ':roster.length+' người · Ăn và đổi ca')
}
function crewMenu(t){
 const {stock,needs}=rationPlan(g,t,true)
 const here=roster.filter(i=>offDuty(g,i,t))
 const order=[...here,...roster.filter(i=>!here.includes(i))]
 const {posts:watching,patrols}=coverage(g.guard,t)
 const join=g.life.hunger<99.5&&!(t<g.life.table?.until)
 const dish=id=>{
   const n=Math.min(g.inv[id],needs.length),together=Math.min(g.inv[id],needs.length+1)
   const actions=(n?btn('Chia '+n+' phần','share-'+id):'')+
     (join&&(!n||together>1)?btn(n?'Ăn cùng · '+together+' phần':'Minh ăn · 1 phần','dine-'+id,'alt'):'')
   const names=needs.slice(0,n).map(callName)
   const list=names.join(', ')+(join&&n>1&&together===n?'<br>Ăn cùng · Minh thay '+names.at(-1):'')
   return '<div class="dishChoice">'+row(itemIcon(id),items[id][0]+' × '+g.inv[id],list)+
     '<div class="choices">'+actions+'</div></div>'
 }
 const portions=!needs.length&&!join?note('Mọi người đã có phần hoặc đang bận.'):'<h2>'+(needs.length?'Có thể để phần cho '+needs.length+' người':'Bữa ăn của Minh')+'</h2>'+
   (!stock.length?note('Chưa có món để chia. Hái táo hoặc thu hoạch rau trong vườn nhé.'):
    (needs.length&&join?'<small>Ai đói nhất nhận trước. Ăn cùng đã tính phần Minh.</small>':'')+
    stock.slice(0,2).map(dish).join('')+(stock.length>2?sheets.fold('moreFood','Chọn món khác',()=>stock.slice(2).map(dish).join('')):''))
 const rows=order.map(i=>{
   const s=duty(g.guard,i,t),p=offDuty(g,i,t)
   const state=p?.key==='eat'?'Ăn '+items[p.meal][0].toLowerCase():p?.label??reportFrom(g,i,t,false).state
   const status=state+(p?.until?' · Còn '+remaining(p.until-t):!p&&s.active?' · Nghỉ sau '+remaining(s.next-t):'')
   const action=p?['wash','sleep'].includes(p.key)?'':btn('Trò chuyện','chat-'+i,'alt'):
     canVisit(g,i,t)?btn('Mời nghỉ','tea-'+i,'alt'):''
   const symbol=p?.key==='eat'?itemIcon(p.meal):p?({wash:'🚿',sleep:'💤',wait:'🍽️',visit:'☕',standby:'📖',read:'📖',play:'♟️'})[p.key]:i===7?'👒':isHandler(i)?'🐕':'🛡️'
   const food=s.queued?'Đã để phần · Ăn sau '+remaining(member(g.guard,i).mealAt-t):
     s.hungry?(p&&p.key!=='wait'||i===bodyguardPost&&g.guard.errand?'Cần phần ăn':''):'No thêm '+remaining(s.fed-t)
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
   '<div class="choices watchQuick">'+btn('Xem chòi · '+watching.length+'/4','post-'+watching[0])+
     btn('Tuần chó · '+patrols.length+'/2','post-'+patrols[0])+'</div>'+
   note(assignment(soon)+' · '+callName(partner(soon))+' thay '+callName(soon)+' sau '+remaining(when-t))+
   crewLink(t)+link('🎒',b.errand?'Kiên · '+b.errand.title:'Giao việc cho Kiên','errands',b.errand?missionState(b.errand,t).state:'Đổi hàng, tìm vật tư')+
   intercomLink()+staffLink()+
   wide('Xem ba lớp bảo vệ','rim')+summitLink()+
   beamControls(g.power,m,sheets)+
   '<h2>12 lính · '+b.armory.watch+' viên</h2><small>Mỗi người trực 4 giờ, nghỉ 4 giờ. Cứ 40 phút một vị trí đổi ca.</small>'+crew+
   row('🧰','Kho súng trong nhà',reserve(b.armory),btn('Mở kho','armory','alt'))+
   '<h2>Điện bảo vệ · '+(m.fence+m.spots)+' W</h2>'+
   row('⚡','Rào thép gai',m.fence?'Đang có điện · 16 W':g.power.defense?'Mất điện':'Đã ngắt',btn(g.power.defense?'Ngắt':'Bật','defense','alt'))+
   '<h2>Minh · '+guardStock()+'</h2>'+
   (b.ammo&&b.guns?wide('Ngắm zombie · '+World.population()+' con','hunt'):'')+
   link('📦',g.drop?labelDrop():'Đổi hàng lấy súng và đạn','barter')+
   sheets.fold('guard','Nhật ký phòng thủ',()=>note('Minh đẩy lui '+b.repelled+' tên · Hạ '+b.zombies+' zombie')+
    '<p>Đội gác hạ '+b.stops.tower+' · Chông chặn '+b.stops.stakes+' · Chó đuổi '+b.stops.dogs+' · Rào điện chặn '+b.stops.wire+' · Lọt vào sân '+b.stops.breach+'.</p>')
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
 World.scope(targetKind)
 scopeStatus()
}
function scopeStatus(){
 const raid=targetKind==='raider',b=g.guard
 lastRaidState=raidStatus(b.raid)
 const title=raid?(b.raid?breach()+' · Nhóm Khăn Đỏ':'Vách núi đã an toàn'):'Ngắm zombie · '+World.population()+' con'
 let hint=b.ammo?'Chạm vòng xanh để bắn':'Hết đạn · Đổi hàng tại tời'
 if(raid){
   const status=raidLabel[lastRaidState]
   if(!['crossing','landing','climbing'].includes(lastRaidState))hint=status
   else if(b.ammo){
     const who=lastRaidState==='climbing'?b.raid.raiders.map(r=>raiderLook(b.raid,r)[3]).join(' · '):status
     hint=who+'<br>Chạm vòng đỏ để bắn'
   }
 }
 strip('aim',title,hint,
   (!raid&&b.raid?btn('Kẻ đột nhập','cliff','danger'):'')+
   btn(raid?'Zombie':'Đổi góc','hunt','alt')+
   (!b.ammo?btn('Đổi đạn','barter'):'')+btn('Về vườn','leave'))
 $('scopeStock').textContent=guardStock()
}
function startWatch(kind){
 travel(false,()=>{
   strip('walk','Minh ra chốt gác','Đang chuẩn bị súng')
   World.journey('guard',()=>{
     if(outing!=='walk')return
     if(kind==='raider'&&!g.guard.raid){leave();return toast('Đợt đột nhập đã kết thúc.')}
     watch(kind)
   })
 })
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
   if(incoming&&targetKind==='raider')World.scope('raider')
   if(incoming||clear||targetKind==='raider')scopeStatus()
   if(!incoming&&!clear&&targetKind==='raider')toast(event)
 }else if(incoming&&!document.hidden&&!sleeping(g.life.activity?.key)){
   ping()
   if(panel!=='guard')toast('🚩 Đột nhập · '+breach()+' · '+g.guard.raid.raiders.length+' kẻ vượt sông')
 }
 if(outing==='rim')rimStatus()
 if(incoming)$('incoming').hidden=true
 if(panel==='guard')show('guard',true)
}
function report(){
 if(!pref.sound||!ctx)return
 const t=ctx.currentTime,o=ctx.createOscillator(),volume=ctx.createGain()
 o.type='triangle';o.frequency.setValueAtTime(337,t);o.frequency.exponentialRampToValueAtTime(39,t+.127)
 volume.gain.setValueAtTime(.24,t);volume.gain.exponentialRampToValueAtTime(.0001,t+.23)
 o.connect(volume).connect(ctx.destination);o.start();o.stop(t+.24)
}
function fire(kind,id){
 if(!g.guard.ammo)return toast('Hết đạn. Chọn Đổi đạn để tiếp tế.')
 if(kind!==targetKind||!shoot(g,kind,id))return
 World.shot(id);report();save()
 if(!stale)scopeStatus()
}
let stationIndex=0,pending=null
function radioList(t){
 return intercomLink()+'<h2>Năm trại dưới núi</h2>'+signalCard(incident(g,t))+channels.map((c,i)=>{
   const aid=request(g,i,'aid',t),trade=request(g,i,'trade',t)
   const offer=fieldOffer(g,i,t)
   const text=offer&&!offer.done?'Hẹn riêng · '+supplies(offer.reward):aid.done?(trade.done?'Đã xong hôm nay':'Đổi lấy '+receipt(trade.reward)):'Cần '+reqText(aid.cargo)
   return '<button class="radioEntry" data-a="call-'+i+'" aria-label="Gọi '+c.name+'">'+icon(c.icon)+
     '<span><strong>'+c.name+' · '+c.speaker+'</strong><small>'+text+'</small></span><b>Gọi</b></button>'
 }).join('')+caseLink()
}
function channelView(i,t){
 const c=contact(g,i)
 const line=(kind)=>{
   const q=request(g,i,kind,t),trade=kind==='trade'
   const active=g.drop?.order?.i===i&&g.drop.order.kind===kind
   const ready=available(g,q.cargo)
   return '<section class="proposal"><strong>'+(trade?'Đề nghị trao đổi':'Lời nhờ giúp')+'</strong><p>“'+q.message+'”</p>'+
     (q.done?note('✓ Đã hoàn thành hôm nay'):active?wide('Theo dõi thùng','drop'):
      '<small>Hiện có / cần gửi · '+reqText(q.cargo,true,q.anyFish)+'</small>'+
      (trade?'<small>Nhận về · '+receipt(q.reward)+'</small>':'')+
      btn(g.drop?'Tời đang bận':ready?(trade?'Nhận trao đổi':'Gửi giúp'):'Chưa đủ hàng','promise-'+kind,'wide'+(trade?'':' alt'),!!g.drop||!ready))+'</section>'
 }
 return '<div class="transceiver"><span class="vu" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span> '+c.frequency+' MHz · '+c.speaker+' · '+c.role+'</div>'+
  signalFor(g,i,t)+field.meet(g,i,t)+line('trade')+line('aid')+
  (i<=answers(g).length?wide((i===answers(g).length?'Tín hiệu lạ · ':'Xem lại · ')+episodes[i].title,'chapter-'+i,true):'')+
  sheets.fold('story'+i,'Câu chuyện của '+c.name,()=>'<p>'+c.story+'</p>'+
    (c.news?'<article><strong>Tin từ '+c.name+'</strong><p>“'+c.news+'”</p></article>':'')+
    (c.reply?'<p><b>Lời nhắn gần nhất</b> · “'+c.reply+'”</p>':''))+
  link(11,'Xem trại '+c.name,'camp-'+i)+
  (trail.at(-1)?.panel==='radio'?'':link('📻','Gọi trại khác','radio'))+
  '<small>Đề nghị mới vào 0 giờ Việt Nam.</small>'
}
function tune(i){
 if(!channels[i])return
 if(!useRadio(g,true))return show('radio')
 stationIndex=i
 $('incoming').hidden=true
 if(indoors&&panel!=='channel'){
   const path=trailTo(trail,currentPage(),'channel')
   close()
   trail=path
   strip('tuning','Minh đang đến máy radio',channels[i].name)
   return World.interact('radio')
 }
 show('channel')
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
    return row(c.icon,(i+1)+'. '+title,c.name+' · '+c.frequency+' MHz'+
       (choice==null?'':'<br>✓ '+options[choice][2]),i>list.length?'':btn(choice==null?'Xem':'Xem lại','chapter-'+i,'alt'))
  }).join('')+
  '<p>Mỗi lần trả lời qua radio sẽ lưu một manh mối. Có ba kết cục. Xem lại không thay đổi lựa chọn cũ.</p>'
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
 const heading=ending?end[0]:part===0?e.title:part===1?c.speaker+' · '+c.frequency+' MHz':e.options[choice][2]
 const text=ending?end[1]:part===0?e.wide:part===1?e.close:e.options[choice][1]
 const next=ending?btn('Mở hồ sơ','caseExit'):part===0?btn('Nghe radio','listen'):
   part===1?(replay?btn('Đã chọn · '+e.options[choice][0],'recall'):
     e.options.map(([name],j)=>btn(name,'answer-'+j,j?'alt':'')).join('')):
     btn(i===4?'Xem kết cục':'Đến '+channels[i+1].name,'forwardCase')
 World.screening(i,part,choice)
 strip('story',heading,text,next)
 $('caseBar').hidden=false
 $('caseLabel').textContent=ending?'04:17   /   ĐOẠN KẾ':'04:17   /   '+(i+1)+' · '+c.name.toUpperCase()
 $('caseBar').dataset.cut=String(part)
 if(part===1)radioNoise()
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
 alert.innerHTML='📻 '+from+'<small>'+detail+'</small>'
 alert.hidden=false;ping()
 callTimeout=setTimeout(()=>alert.hidden=true,12500)
}
function broadcast(t){
 if(g.power.cut||outing||panel||document.hidden||$('hud').hidden||g.guard.raid||g.drop)return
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
 const l=g.life
 l.nextCall??=t+57000
 if(t<l.nextCall)return
 const i=(l.caller??-1)+1
 l.caller=i%channels.length;l.nextCall=t+180000
 const c=channels[l.caller]
 const aid=request(g,l.caller,'aid',t),trade=request(g,l.caller,'trade',t)
 const next=answers(g).length
 if(next<5&&l.signalHeard!==next){
   l.signalHeard=next
   return announce('chapter-'+next,channels[next].name,'Nghe tín hiệu 04:17')
 }
 const news=incident(g,t)
 if(news.stage==='ask'&&news.deadline-t>=15000&&(l.caller%2===0||aid.done&&trade.done))
   return announce('signal',channels[news.lead].name+' gọi',news.title)
 if(aid.done&&trade.done)return
 announce('call-'+l.caller,c.name+' gọi',aid.done?'Đổi lấy '+receipt(trade.reward):'Cần '+reqText(aid.cargo))
}
function campList(){
 return camps.map((c,i)=>row(channels[i].icon,c.name+' · '+settlements[i].title,settlements[i].role+'<br>'+terraces[i][0]+' · +'+terraces[i][1].toFixed(1).replace('.',',')+' m<br>'+activityAt(g,i),btn('Xem','camp-'+i,'alt'))).join('')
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
 (lines||note('Hái táo hoặc thu hoạch rau để gửi.'))+
 '<div class="packbar"><strong>'+preview+'</strong>'+btn('Thả thùng · '+n+'/'+capacity,'send','wide',!n||!gift&&!offer)+'</div>'
}
const reserve=s=>s.guns+' khẩu · '+s.rounds.toLocaleString('vi-VN')+' viên'
let rackIndex=-1,rackWatch
function openRacks(index=-1){
 const b=g.guard,s=b.armory
 rackIndex=index;rackWatch=s.watch
 const hint=index<0?'Chạm một giá để xem gần':'Giá '+String(index+1).padStart(2,'0')+' · Chạm để xem toàn kho'
 strip('armory','Kho súng <span>'+reserve(s)+'</span>',hint,
   btn('Nạp cho Minh<span>'+b.ammo+'/60 viên</span>','rearm-minh','',!s.rounds||b.ammo>=60)+
   btn('Cấp đội gác<span>'+s.watch+'/180 viên</span>','rearm-watch','',!s.rounds||s.watch>=180)+
   btn((b.guns>=2?'Đã có dự phòng':'Lấy 1 súng')+'<span>Minh có '+b.guns+' khẩu</span>','rearm-spare','',!s.guns||b.guns>=2)+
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
 careReturn=null
 escorting=false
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
   if(careReturn){finishCare(result.message);return}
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
 careReturn=panel==='animals'?{scroll:$('content').scrollTop,expanded:herdIndex}:null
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
 if(watchSlot!==e.slot||![e.lead,e.other].includes(campIndex)){
   watchSlot=e.slot;campIndex=e.lead;move=true
 }
 const key=[e.slot,campIndex,e.stage,e.choice,g.power.cut].join('/')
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
function scout(i){
 campIndex=i;World.observe(i)
 const c=camps[i]
 strip('camp',c.name+' · '+settlements[i].title,c.region+' · '+channels[i].speaker+'<br><span id="campWork">'+activityAt(g,i)+'</span>',
   btn('Theo chân','followTeam-'+i)+btn('Gọi radio','call-'+i,'alt')+btn(g.drop?'Theo dõi':'Tiếp tế','supply','alt')+
   btn('Trại khác','nextCamp-'+((i+1)%camps.length),'quiet')+btn('Về vườn','leave','quiet'))
}
let escorting=false
function pursuitStatus(){
 const d=g.drop,el=$('courierStatus')
 if(!el||!d)return
 const i=d.winner<0?leading(d):d.winner,n=d.runners[i].pressure
 const text=runnerPosition(d,i).boat?camps[i].name+(d.phase==='return'?' đang chèo thuyền về bến':' đang nhận hàng trên sông'):
   n?camps[i].name+' tăng tốc · '+n+' zombie bám theo':
   (d.winner<0?camps[i].name+' đang đến lấy thùng':'Đang mang '+count(d.cargo)+' phần về trại')
 if(el.textContent!==text)el.textContent=text
 if(escorting){
   const hint=(n?'Chạm vòng vàng':'Đang quan sát')+' · '+g.guard.ammo+' đạn'
   if($('scopeStock').textContent!==hint)$('scopeStock').textContent=hint
 }
}
function follow(){
 const d=g.drop,c=camps[d?.winner??g.life.lastCamp]
 const info={
   lowering:['Đang hạ thùng',d&&reqText(d.cargo)],
   approach:['Thùng đang treo trên sông',d?.order?channels[d.order.i].name+' đang ra bến lấy thuyền':'Các nhóm đang ra bến lấy thuyền'],
   pickup:[c?.name+' tới trước!','Đang tháo dây khỏi thùng'],
   raising:['Đang kéo hàng lên',d?.reward&&receipt(d.reward)+' từ trại '+c?.name],
   return:[d?.reward?'Đã nhận '+receipt(d.reward):'Trở về trại '+c?.name,'Đang mang '+(d?count(d.cargo):0)+' phần về lều'],
   home:['Trại '+c?.name+' đã nhận hàng',g.life.lastReply||(g.life.lastReward?'Minh nhận '+receipt(g.life.lastReward):c?.thanks)]
 }[d?.phase||'home']
 const walking=['approach','return'].includes(d?.phase)
 if(!d||!g.guard.ammo)escorting=false
 const scope=walking&&escorting
 World.escort(scope)
 const assist=walking&&d.pursuit&&g.guard.guns?btn(scope?'Ngừng ngắm':g.guard.ammo?'Yểm trợ':'Hết đạn','escort',scope?'alt':'',!g.guard.ammo):''
 strip('follow',info[0],walking?'<span id="courierStatus"></span>':info[1],
   (!d?btn('Thả thêm','supply'):assist)+btn('Về vườn','leave','alt'))
 $('scopeStock').hidden=!scope
 pursuitStatus()
}
function delivery(){
 if(g.drop?.phase==='loading'){
   strip('walk','Minh đang đến chỗ tời',reqText(g.drop.cargo))
   World.journey('drop',()=>{
     if(outing==='walk'&&release(g)){save();delivery()}
   })
 }else if(g.drop){World.observe('drop');follow()}
}
function frame(dt){
 if(!active||stale)return
 if(panel==='plot')placeCard()
 outingTime+=dt
 if(outing==='routine')workTick(now())
 if(outing==='tuning'&&World.atWork()){
   outing='';$('outing').hidden=true;document.body.classList.remove('outing')
   show('channel')
 }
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
   else if(event==='home'&&!panel)toast(g.life.lastReply?'📻 '+camps[g.life.lastCamp].name+' · '+g.life.lastReply:'💌 Trại '+camps[g.life.lastCamp].name+' đã nhận thùng. Xem nhật ký của Minh.')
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
 if(a==='suite')return act('suite')
 if(a==='steward'){meatOrder=-1;return show('steward')}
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
   cargo={};deal=a==='barter'?'ammo':'gift'
   return show('drop')
 }
 const history=trailTo(trail,currentPage(),a.startsWith('station-')?'craft':a)
 const open=()=>{trail=history;show(a)}
 if(a==='armory')return travel(true,openRacks)
 if(['bed','hearth','meal','sofa','book','radio','wash'].includes(a)||a.startsWith('station-')&&a!=='station-0')return travel(true,open)
 if(['wood','fish','fruit','seed','station-0'].includes(a))return travel(false,open)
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
 const k=station(i),[id]=crafts[i]
 return btn(g.queues[k].length>=2?'Đầy máy':ingredients.has(id)?'Làm':'Làm món','make-'+i,'',g.queues[k].length>=2)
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
 const action=ready&&!g.power.cut&&g.queues[station(i)].length<2?makeButton(i):''
 return '<div class="row dishRow">'+
   '<button class="dishLink" data-a="detail-'+i+'">'+icon(itemIcon(id))+'<span><strong>'+items[id][0]+'</strong><small>'+desc+'</small></span></button>'+action+'</div>'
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
 const task=available(g,req)?makeButton(i):''
 return note(machines[k][0]+' · '+prepTime(i))+
   '<h2>Nguyên liệu</h2>'+rows+
   (any?'<p class="guide">Dùng '+base[9]+' con cá bất kỳ. Ưu tiên cá thường, sau đó mới đến cá hiếm.</p>':'')+
   (task?'<div class="makeNow">'+task+'</div>':'')+(trail.at(-1)?.panel==='craft'&&focusMachine===k?'':link('⚙️','Xem '+machines[k][0].toLowerCase(),'station-'+k))
}

let herdIndex=-1,confirmMeat=false,careReturn=null
function openHerd(i=-1){
 herdIndex=i;confirmMeat=false
 show('animals')
 if(i>=0)$('content').querySelector('[data-flock="'+i+'"]')?.scrollIntoView({block:'nearest'})
}
function finishCare(receipt){
 const from=careReturn
 leave()
 if(stale)return
 if(from){
   openHerd(from.expanded)
   $('content').scrollTop=from.scroll
 }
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
 if(first&&!keep)resetPad()
 if(name!=='seed')endSelection()
 if(name.startsWith('station-')){focusMachine=Number(name.slice(8));name='craft'}
 if(name==='craft'&&!keep&&focusMachine>=machines.length)focusMachine=0
 if(from&&(panel!==name||name==='detail'))trail=trailTo(trail,from,name)
 let title='',ico=12,body='',common='',tabs='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 if(name==='power'){
   const p=syncPower(g,t),m=meter(g)
   const devices=[['Tủ lạnh',m.fridge],['Radio'+(m.radio===4?' chờ':''),m.radio],['Hàng rào điện',m.fence],['Đèn rọi chòi gác',m.spots],
     ...machines.map(([label],i)=>[label,m.appliances[i]])]
   common=powerReadout(m)
   display('Bảng điện','⚡',powerControls(p,m,t,devices,sheets,outing?'':link('💧','Xem guồng nước','hydro')))
 }else if(radioPanels.includes(name)&&!useRadio(g,true,t)){
   display('Radio','📻',note('Mất điện · Chờ sạc '+remaining(meter(g).wait))+wide('Xem bảng điện','power'))
 }else if(name==='errands'){
   display(g.guard.errand?'Chuyến đi của Kiên':'Giao việc cho Kiên','🎒',field.desk(g,t))
 }else if(name==='task'&&proposed){
   display(proposed.title,'🎒',field.check(g,proposed,t))
 }else if(name==='supplies'){
   display('Tủ vật tư','🧰',field.cabinet(g))
 }else if(name==='intercom'){
   display('Bộ đàm · Đội của Minh','📻',intercom(t))
 }else if(name==='contact'){
   display('Bộ đàm · '+callName(speaking),'📻',liveReport(speaking,t))
 }else if(spots[name]){
   display(...corner(name))
 }else if(name==='channel'){
   const c=channels[stationIndex]
   display(c.name,c.icon,channelView(stationIndex,t))
 }else if(name==='confirm'){
   const c=channels[pending.i]
   display('Hẹn giao hàng','📻',note(c.name+' · '+c.speaker)+
     '<p>Minh đáp “Mình sẽ hạ thùng xuống. Nhờ trại chèo thuyền ra nhận hàng nhé!”</p>'+
     row('📦','Gửi riêng cho '+c.name,reqText(pending.cargo))+
     (pending.reward?row('⚖️','Kéo lên',receipt(pending.reward)):note('Chuyến giúp đỡ này không đổi vật phẩm.'))+
     wide('Xác nhận và thả thùng','dispatch'))
 }else if(name==='steward'){
   display('Quản gia Tâm','👒',staffMenu(t))
 }else if(name==='chef'){
   display('Đầu bếp Mai','👩‍🍳',chefMenu(t))
 }else if(name==='crew'){
   const board=sheets.current('crew')===1
   display(board?'Nhà chung':'Nhà chung · '+roster.length+' người',board?'📋':'🍽️',board?crewBoard(g,t):crewMenu(t))
 }else if(name==='guard'){
   display('Canh gác','🛡️',guardMenu())
 }else if(name==='diary'){
   display('Nhật ký của Minh',10,
    note('Ngày '+dayOf(g.life)+' · '+g.life.bond+' ♥ Miso · '+g.life.dogBond+' ♥ Bắp')+
    g.life.journal.map(([m,text])=>'<article><strong>'+dateText(m*60000-OFFSET)+' · '+clockText(m)+'</strong><p>'+text+'</p></article>').join(''))
 }else if(name==='profile'){
   display('Minh · Last Survival',0,note('Ngày '+dayOf(g.life)+' · '+modes[g.mode])+
    needs()+'<p>Khi Tâm tự chăm trại, Minh hồi sức lúc rảnh. Mai có thể tự phục vụ bữa ăn. Chỉ bạn mới có thể đánh thức Minh.</p>'+
    row('🔥','Lò sưởi · '+g.life.wood+' củi',warm(g.life)?'Ấm đến '+clockText(g.life.fire):'Đã tắt',btn('Xem lò','hearth'))+
    link(10,'Nhật ký của Minh','diary'))
 }else if(name==='install'){
  display(app.installed?'Ứng dụng':'Cài ứng dụng',12,installPanel())
 }else if(name==='settings'){
  const toggle=(id,label)=>'<button class="settingToggle" data-a="'+id+'" role="switch" aria-checked="'+!!pref[id]+'"><span>'+label+'</span><i></i></button>'
  const quality=['Tiết kiệm','Cao','Siêu nét']
  display('Cài đặt',12,appRow()+
    '<div class="soundSettings">'+toggle('sound','Tiếng chạm và thu hoạch')+toggle('ambient','Âm thanh thiên nhiên')+'</div>'+
    sheets.fold('picture','Hình ảnh · '+quality[pref.quality],()=>switcher('Chất lượng',quality,pref.quality,quality.map((_,i)=>'quality-'+i))+
      toggle('fps','Hiện FPS')+'<small>'+(World.hardware()?'WebGL 2':'Chế độ tương thích')+' · 95% khung hình gần nhất được vẽ trong thời gian P95 hoặc nhanh hơn.</small>')+
    sheets.fold('progress','Vườn và lưu · '+modes[g.mode],()=>link(11,'Đổi nông trại','modes')+
      row(8,'Tiến độ',transient?'Trình duyệt đang chặn lưu dữ liệu.':'Tự lưu trên trình duyệt này',btn('Lưu ngay','save')))+
    link(10,'Hướng dẫn chơi','help'))
 }else if(name==='help'){
  display('Sổ tay nông trại',10,
  sheets.fold('gardenHelp','Gieo trồng và chăm đàn',()=>row(6,'Chạm vào cây đã chín','Mỗi ô cho 3 nông sản. Bấm Thu hết để Minh đi từng luống chín. Số trên liềm là số ô sẵn sàng thu hoạch.')+
  row(4,'Chọn ô rồi chạm hạt để gieo','Vuốt qua nhiều ô trống hoặc chọn cả vườn. Hạt miễn phí. Số trên hạt là nông sản đang có. Tưới sau gieo giúp đất đủ ẩm 24 giờ. Bấm Tưới hết khi thấy số trên bình tưới.')+
  row('🍽️','Nhà chung','Mở Nhà chung → Phân công để xem ai phụ trách từng việc và giờ thay ca. Mai nấu cho cả nhà và tự mang món đến khi Minh rảnh, độ no còn 80% trở xuống. Vào Sinh hoạt → Đầu bếp Mai để đặt món hoặc tự chọn giờ ăn. Đội & bữa ăn cho phép chia thêm món cho 12 lính, Kiên và Tâm. Ai sắp đói nhất nhận trước. Kiên và Tâm hoàn thành việc đã nhận rồi mới về ăn. Khi đói, Tâm vẫn chăm trại giữa các giờ nghỉ và Kiên chỉ đi khi được giao việc.')+
  row('👒','Giao việc cho quản gia','Mở Sinh hoạt → Quản gia Tâm để theo dõi, giao việc hoặc tạm dừng. Xem Dự báo 3 ngày để biết đàn nào sắp thiếu và nên gieo gì. Tâm tự chăm trại cả khi đóng game. Chỉ làm thịt một con khi lão đại xác nhận và luôn giữ lại ít nhất hai con giống.')+
  row(14,'Chạm vào chuồng hoặc vật nuôi','Nút cạnh đàn cho biết món và lượng sẽ dùng. Chạm tên đàn để đổi món hoặc xem sinh sản. Nhặt trứng hoặc vắt sữa một lần, Minh tự cất vào tủ lạnh sau khi làm xong.'))+
  sheets.fold('homeHelp','Sinh hoạt và nấu ăn',()=>row('⏳','Thời gian thực','Đóng game vẫn tính thời gian. Minh tự làm xong việc ngắn. Khi đọc sách hoặc nghỉ ngơi, bấm Dừng để kết thúc. Khi Minh ngủ, chỉ nút Thức dậy mới đánh thức được Minh.')+
  row('🛏️','Phòng riêng của Mai','Trong Nhà chung, chạm cửa phòng bên phải hoặc chọn Phòng Mai. Khi cửa đóng, bạn vẫn xem được phòng. Mai ngủ từ 22:00 đến 05:00. Tâm ngủ ở Nhà chung cùng đội gác.')+
  row('❄️','Kho khô và tủ lạnh','Kho chứa ngũ cốc, bột, đậu khô, đường và len. Thực phẩm tươi và món đã làm vào tủ lạnh. Chạm tủ trong bếp hoặc chuyển ngăn ở Kho đồ.')+
  row(16,'Sổ công thức','Mở Kho đồ để tìm theo tên món hoặc nguyên liệu. Chạm tên món để biết cách kiếm nguyên liệu. Các món Đủ đồ có thể làm ngay nếu máy còn chỗ.')+
  row(12,'Vào nhà','Chạm nhà mái đỏ hoặc nút Vào nhà. Chạm giường để ngủ, radio để nghe tin, bếp để nấu, bàn để ăn.')+
  row(0,'Cuộc sống của Minh','Chạm nền đất để bước đi. Hái táo, câu cá ở hồ, gom củi và chơi cùng Miso và Bắp. Chạm ảnh Minh để xem mức no, sức lực và niềm vui.'))+
  sheets.fold('radioHelp','Radio, tiếp tế và phòng thủ',()=>row('📻','Tin từ hai trại','Mở Bản đồ rồi chạm bản tin. Chọn một lời góp ý qua radio hoặc xem hai trại tự quyết. Chạm tên trại còn lại để đổi góc nhìn. Hai trại dùng đồ của họ.')+row('📦','Chia sẻ đồ ăn','Chạm tời bên mép đá. Chọn tối đa 6 món rồi thả xuống. Nhóm tới đầu tiên mang thùng về. Theo dõi tại tời hoặc đọc nhật ký để biết ai nhận được.')+
  row('📻','Bộ đàm','Mở Canh gác → Bộ đàm. Chạm tên một thành viên để nghe báo cáo và theo dõi vị trí.')+
  row('🎒','Giao việc cho Kiên','Trong Canh gác, chọn tìm thuốc, vật liệu hoặc hẹn riêng với một tổ bị kẹt. Hàng về kho khi Kiên về tới sân. Mở Kho đồ → Tủ vật tư để hồi sức, chế tạo và sửa đồ.')+
  row('📻','Radio của các trại','Chạm tên trại để nghe câu chuyện, xem đề nghị và gửi hàng cho đúng trại. Đọc nhật ký để xem hồi âm.')+
  row('🛡️','Canh gác','Chạm khiên để ngắm zombie. Khi có báo động Đột nhập, chạm vòng đỏ để bắn Khăn Đỏ ngay lúc chúng bơi hoặc chèo thuyền vào bờ. Chòi gác cũng bắn khi còn đạn. Chia đồ ăn cho cả đội tại Canh gác. Tại tời, chọn Đổi đạn hoặc Đổi súng trước khi thả thùng.'))+
  sheets.fold('lakeHelp','Câu cá, thú cưng và ngắm cảnh',()=>row('🎣','Ngồi bên ao','Chạm cầu gỗ, đợi phao chìm rồi giật cần. Mở Kho đồ → Tủ lạnh → Sổ câu cá để xem 12 loài và kỷ lục.')+
  row('🔭','Trên cao an toàn','Sông bao quanh đồi Minh. Zombie chỉ ở bờ ngoài. Trong Sinh hoạt → Bên vách núi, chọn Tháp ngắm để dùng ống nhòm hoặc Radio để kết nối với 5 trại.')+
  row('🐾','Chơi với thú cưng','Trong Sinh hoạt → Quanh vườn, chọn Miso hoặc Bắp. Minh có thể tung bóng, bắt tay, hướng dẫn Bắp xoay vòng hoặc chơi với Miso bằng len và lông vũ.')+
  row(11,'Điều khiển camera','Kéo để xoay và nghiêng. Chụm hai ngón để thu phóng, kéo hai ngón để di chuyển. Chạm la bàn để trở về. Mắt Minh mở góc nhìn thứ nhất. Dùng cần trái để đi, vuốt nhìn quanh và chạm vật gần. Trên máy tính, dùng F, WASD, phím mũi tên và E.')))
 }else if(name==='weather'){
  const [current,...later]=skyForecast(t)
  const details=['Tầm nhìn xa, hợp để ngắm thung lũng.','Mây che nắng trên đỉnh núi.','Mưa đang tưới vườn và ruộng lúa.','Sương che các sườn núi phía xa.','Mưa lớn đang tưới cây. Có gió giật và sấm.','Tuyết rơi, kiểm tra độ ẩm trước khi tưới.','Sương giá phủ trên mái nhà và cây rừng.']
  display('Sa Pa · Lào Cai',3,note(air.date+' · Mùa '+seasons[air.season].toLowerCase()+' · '+air.clock+' (UTC+7)')+
    row(current.icon,current.label,details[current.sky])+
    '<h2>Dự báo 30 phút tới</h2>'+
    (later.map(p=>row(p.icon,p.clock+' · '+p.label,details[p.sky])).join('')||'<p>Thời tiết ổn định trong nửa giờ tới.</p>')+
    row('🌄','Bình minh '+air.sunrise+' · Hoàng hôn '+air.sunset,'Ước tính theo ngày trong năm tại Sa Pa.')+
    '<p>Thời tiết có thể đổi mỗi 3 phút thực. Mưa và dông bão tưới cây cả khi đóng game.</p>')
 }else if(name==='modes'){
  display('Nông trại',11,'<p>Ba bản lưu riêng trên thiết bị này đều theo giờ thực. Các vườn cũ được giữ nguyên đồ đạc.</p>'+
    modes.map((label,i)=>row(12,label,i===g.mode?'Đang ở đây':read(i,null)?'Đã lưu':'Vườn mới',btn(i===g.mode?'Đang chơi':'Mở','mode-'+i,'',i===g.mode))).join(''))
 }else if(name==='seed'){
  if(panel!=='seed'){
    seedTab=0
    sowPlan=plantingSelection(g.plots,selected)
    if(!sowPlan.free.length){endSelection();return toast('Vườn đã kín. Thu hoạch trước khi gieo thêm.')}
  }
  const types=seedTab?seeds.filter(id=>seedGroups[groups[seedTab]].includes(id)):seeds
  const all=sowPlan.free.length>1?'<button class="btn alt" data-a="selectFree" id="selectFree">Chọn cả '+sowPlan.free.length+' ô</button>':''
  common='<div class="sowOptions">'+all+'<label><input type="checkbox" id="irrigate" '+(pref.irrigate===false?'':'checked')+'>Tưới sau gieo</label></div>'
  tabs=switcher('Loại cây',groups,seedTab,groups.map((_,k)=>'family-'+k))
  display('Gieo hạt',4,'<div class="seedTray">'+types.map(i=>
    '<button class="tile" data-a="plant-'+i+'">'+icon(itemIcon(i))+'<strong>'+items[i][0]+'</strong><small>'+remaining(items[i][2]*DAY)+'</small>'+
      '<b>Có '+g.inv[i]+'</b></button>').join('')+'</div>')
 }else if(name==='plot'){
   const p=g.plots[selected];if(!p){close();return}
   const {left,at,percent,dry,waterAgain}=harvestPlan(p,t)
   const hint=dry?'Cây tạm ngừng lớn. Tưới ngay và giữ ẩm để thu đúng hẹn.':
     waterAgain?'Nếu trời không mưa, tưới lại lúc '+appointment(p.wetUntil)+'.':'Đất đủ ẩm đến khi thu hoạch.'
   const status=left?(dry?'Đất khô':'Đủ ẩm'):'Đã chín'
   display(items[p.id][0]+' · Ô '+(selected+1),itemIcon(p.id),
     '<div class="bedPanel"><div class="bedDisc" style="--amount:'+percent+'%" role="progressbar" aria-label="Cây đã lớn" aria-valuenow="'+percent+'">'+
     icon(itemIcon(p.id))+'<b>'+percent+'%</b></div><div class="bedReadout">'+
     '<strong>'+(left?'Còn '+countdown(left):'Thu hoạch ngay')+'</strong>'+
     (left?'<span>Dự kiến thu · Giờ Việt Nam</span><time>'+appointment(at)+'</time>':'<span>Đã đủ thời gian sinh trưởng</span>')+
     '</div></div><div class="bedFoot"><span class="'+(dry?'bedDry':'bedWet')+'">'+status+'</span>'+
     '<span>3 phần · '+(storageFor(p.id)==='kho'?'Kho khô':'Tủ lạnh')+'</span></div>'+
     (left?'<p class="bedHint">'+hint+'</p>'+(dry?wide('Tưới ngay','oneWater'):''):wide('Thu hoạch','oneHarvest')))
 }else if(name==='casebook'){
  display('Chuyến xe 04:17','📻',casebook())
 }else if(name==='map'){
  const page=sheets.current(name)
  // Keep the location IDs stable across the three map sections.
  const all=locations.concat(scenicOverlooks,coastViews)
  const places=ids=>grid(ids.map(i=>i==='suite'?tile('🛏️','Phòng Mai','Trong Nhà chung','suite'):
    tile(all[i][4],all[i][0],all[i][5],'loc-'+i)).join(''))
  const event=incident(g,t)
  display('Bản đồ',11,page===0?signalCard(event)+campMap(event)+caseLink()+sheets.fold('camps','Hoạt động của năm trại',campList):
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
   display('Sinh hoạt','🏡',link('🐬','Ngắm biển','coast','Cá heo · Cá voi · Rùa biển')+crewLink(t)+chefLink(t)+staffLink()+activities.map(([label,actions])=>'<section class="taskGroup"><h2>'+label+'</h2><div class="activities">'+
     actions.map(([image,title,code])=>tile(image,code==='drop'&&g.drop?'Theo dõi':title,'',code)).join('')+'</div></section>').join(''))
 }else if(name==='animals'){
   display('Vật nuôi',14,staffLink()+careList(g,t,herdIndex,confirmMeat,icon))
 }else if(name==='fruit'){
   display('Vườn táo','🍎',note(g.fruit>t?'Táo sẽ chín sau '+remaining(g.fruit-t)+'<br>'+appointment(g.fruit):'Táo đã chín đỏ!')+
   '<p>Mỗi lần hái được 3 quả. Lứa táo tiếp theo chín sau 14 ngày.</p>'+btn('Hái táo','pick','wide',g.fruit>t))
 }else if(name==='craft'){
   const power=meter(g)
   const j=focusMachine,q=g.queues[j],[machine,ic,recipes]=machines[j]
   const labels=machines.map(([label],k)=>{
     const jobs=g.queues[k]
     return label+(jobs[0]?.end<=t?' ✓':jobs.length?' · '+jobs.length:'')
   })
   tabs=switcher('Máy chế biến',labels,j,machines.map((_,i)=>'station-'+i))
   let jobs=q.map(({id,start,end,chef},k)=>{
     let done=end<=t,wait=start>t
     return row(itemIcon(id),(chef?'Mai · ':'')+items[id][0],done?(chef?'Mai đang dọn món':'Đã xong · Nhận vào '+storageFor(id)):g.power.cut?'Chờ điện · '+remaining(power.wait):wait?'Chờ máy · '+remaining(start-t):('Đang chạy · '+remaining(end-t)+progress((t-start)/(end-start))),!k&&!chef&&done?btn('Nhận','collect-'+j):'')
   }).join('')
   const readyToCook=i=>available(g,recipeNeeds(g,i))
   const readyCount=recipes.filter(readyToCook).length
   const choices=[...recipes].sort((a,b)=>Number(readyToCook(b))-Number(readyToCook(a)))
   const limit=4
   const entry=choices.slice(0,limit).map(i=>recipeRow(i)).join('')+
     (choices.length>limit?sheets.fold('machine'+j,'Xem thêm '+(choices.length-limit)+' công thức',()=>choices.slice(limit).map(i=>recipeRow(i)).join('')):'')
   const status=g.power.cut?'Mất điện · Sạc lại sau '+remaining(power.wait):
     q.length===2?'Hàng chờ đã đầy':q.length?'Còn 1 chỗ trống':'Sẵn sàng'
   common='<div class="kitchenStrip"><b>'+crafts.length+' công thức</b>'+btn('Tìm món','cookbook','alt')+'</div>'
   display('Bếp và máy',ic,'<div class="machineState"><strong>'+status+'</strong><span>'+machineWatts[j]+' W khi chạy</span></div>'+jobs+
     '<h2>'+(readyCount?readyCount+' công thức đủ nguyên liệu':'Chọn món để tìm nguyên liệu')+'</h2>'+entry+
     sheets.fold('kitchen','Quản lý máy',()=>link('⚙️','Đến '+machine.toLowerCase(),'see-'+j)+
     (g.fastMachines?note('Máy đã chạy nhanh gấp đôi'):row('⚙️','Nâng cấp máy','Giảm một nửa thời gian chế biến · Có '+g.life.wood+' củi',btn('6 củi','upgradeMachine','alt',g.life.wood<6)))))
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
     (rows?'<small class="stockHint">Chạm nguyên liệu để tìm món.</small>'+rows:note(cold?'Chưa có đồ tươi. Thử hái táo hoặc câu cá.':'Chưa có đồ khô. Thu hoạch lúa hoặc đậu để cất vào kho.')))
   // Recipe search works with items in either drawer.
   common='<div class="stockTools">'+btn('Bếp và máy','station-3')+btn('Sổ công thức','cookbook','alt')+'</div>'
 }else if(name==='drop'){
   tabs=switcher('Hình thức gửi',['Tặng','Đổi đạn','Đổi súng'],['gift','ammo','rifle'].indexOf(deal),['deal-gift','deal-ammo','deal-rifle'])
   display('Ròng rọc tiếp tế','📦',packingList())
 }
 if(!title||stale)return
 if(sections[name])tabs=switcher(title,sections[name],sheets.current(name))
 $('incoming').hidden=true
 if(indoors&&['channel','confirm'].includes(panel)&&!['channel','confirm'].includes(name))World.depart()
 let content=$('content'),scroll=keep?content.scrollTop:0
 // Shared data and navigation stay mounted when only the list changes.
 mountSection($('sheetTop'),common)
 mountSection($('sheetTabs'),tabs)
 if(keep&&panel===name&&body===show.previous&&$('title').textContent===title)return
 $('searchBox').hidden=name!=='cookbook'
 if(name==='cookbook')syncKeyboard()
 $('back').hidden=!trail.length
 show.previous=body
 panel=name;$('veil').dataset.panel=name;$('title').textContent=title;$('headingIcon').innerHTML=icon(ico);content.innerHTML=body;$('veil').hidden=false;$('hud').inert=true;content.scrollTop=scroll
 document.querySelector('.close').hidden=false
 World.markPlot(name==='plot'?selected:-1)
 if(name==='plot')placeCard(true)
 if(name==='seed'){if(!stage.children.length)startSelection();else refreshSelection()}
}
const locations=[['Vườn rau',.31,2.14,1.64,4,'Gieo và thu hoạch'],['Nhà của Minh',0,0,1,12,'Vào trong nhà'],['Chuồng trại',-5.98,2.41,2.11,14,'Gà và bò sữa'],['Cối xay',mill.x,mill.z,1.89,'🌾','Xay bột mì'],['Hồ trên núi',6.67,.87,1.98,13,'Câu cá'],['Chuồng mái đỏ',-.31,-6.438,1.86,8,'Heo, cừu, ngỗng, cút'],['Vườn cây',-7.47,-1.52,1.874,'🍎','Hái táo và nhặt củi'],['Góc bếp',2.152,-2.433,1.653,16,'Lò, máy trộn, nồi'],riverView,['Vực đá',-20,5.38,1.469,'⛰️','Vách núi phía tây'],['Rừng thông',33,24,1.18,'🌲','Sườn núi phía đông'],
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
 const p=g.plots[i]
 if(!p){selected=i;show('seed');return}
 if(eligiblePlot(p,'reap'))return garden('reap',[i])
 selected=i;show('plot')
}
function garden(key,fields,crop,irrigate=false){
 const field=fields[0],id=g.plots[field]?.id??crop
 const title=({sow:irrigate?'Gieo và tưới ':'Gieo ',water:'Tưới ',reap:'Thu hoạch '})[key]+(fields.length>1?fields.length+' ô':items[id][0].toLowerCase())
 routine(key,false,{field,fields,id,title,irrigate,...(fields.length>1||irrigate?{tour:true,done:0}:{})})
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
 if(!stale&&active&&outing==='follow'&&escorting&&a==='escort'){
   if(coverShot(g,i)){
     World.shot(i);report();save()
     if(!stale&&g.guard.ammo)pursuitStatus()
     else if(!stale)follow()
   }
   return
 }
 if(!stale&&outing==='aim'&&active)return fire(a,i)
 if(stale||panel||outing||!active||$('hud').hidden)return
 if(a==='plot')clickPlot(i)
 else if(a==='home')travel(true)
 else if(a==='door')travel(false)
 else if(a){if(a==='craft')focusMachine=0;openArea(a)}
 else toast('Chạm cây để thu hoạch hoặc ô đất để gieo hạt')
}
let first=false
function worldLabel(kind){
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
const walkPad=$('walkPad')
let joystick=null
function resetPad(){
 joystick=null
 walkPad.firstElementChild.style.transform=''
 World.releaseWalk()
}
function steer(e){
 if(joystick?.id!==e.pointerId)return
 const {x,y,r}=joystick,dx=e.clientX-x,dy=e.clientY-y,d=Math.hypot(dx,dy)
 const amount=Math.min(1,Math.max(0,(d/r-.12)/.88))/Math.max(1,d)
 walkPad.firstElementChild.style.transform='translate('+dx*amount*r+'px,'+dy*amount*r+'px)'
 World.moveStick(dx*amount,-dy*amount)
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
 World.moveStick(0,0)
}
window.addEventListener('blur',resetPad)
window.addEventListener('resize',resetPad)
document.addEventListener('visibilitychange',resetPad)
window.addEventListener('keyup',e=>World.walkKey(e.code,false))
function act(code,el){
 let [a,num]=code.split('-'),i=Number(num),t=now()
 if(a==='refresh'){location.reload();return}
 if(stale||!active&&a!=='mode')return
 if(a==='first')return toggleView()
 if(a==='reach')return World.useNearby()
 ping()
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
     const list=$('content')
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
   if(!stale)show('chef',true)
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
   if(['tea','share','dine'].includes(a)){
     const returning=a==='tea'&&duty(g.guard,i,t).visiting
     const result=a==='tea'?teaBreak(g,i,t):a==='dine'?sitDown(g,i,t):serve(g,i,t,true)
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
 if(a==='power')return show('power')
 if(panel==='power'&&a==='close')return close()
 if(['promise','dispatch','listen','answer','recall'].includes(a)&&!useRadio(g,true,t))
   return toast('Radio đang chờ điện · '+remaining(meter(g).wait))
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
     if(a==='replySignal'){
       if(replySignal(g,i,Number(code.split('-')[2]),t)){
         save();if(stale)return
         radioNoise()
       }else toast(g.power.cut?'Radio đang mất điện':'Tin đã thay đổi')
       return signalTick(t)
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
   if(outing==='stewardView'&&a==='staffMenu'){leave();meatOrder=-1;return show('steward')}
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
   if(a==='escort'&&outing==='follow'&&g.guard.ammo&&['approach','return'].includes(g.drop?.phase)){
     escorting=!escorting;follow();return
   }
   if(a==='zoomIn'||a==='zoomOut')return World.magnify(a==='zoomIn'?1.18:.847)
   if(a==='leave'&&outing!=='walk')return leave()
   if(a==='followTeam'&&['camp','patrol'].includes(outing))return followTeam(i)
   if(a==='campView'&&outing==='patrol')return scout(i)
   if(a==='call'&&outing==='camp'){leave();return tune(i)}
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
 if(a==='task'&&['errands','channel'].includes(panel)){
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
 if(a==='post'&&panel==='contact'&&speaking===i)return travel(false,()=>surveyRim(i))
 if(a==='call')return tune(i)
 if(a==='promise'&&panel==='channel'){
   pending=request(g,stationIndex,num,t)
   if(!pending||pending.done||g.drop||!available(g,pending.cargo))return show('channel',true)
   return show('confirm')
 }
 if(a==='dispatch'&&panel==='confirm'&&pending){
   if(!dispatch(g,pending.i,pending.kind,pending.day,t)){
     goBack();return toast('Đề nghị đã đổi hoặc thiếu hàng. Hãy xem lại.')
   }
   pending=null;update();if(!stale)travel(false,delivery)
   return
 }
 if(a==='steward'){meatOrder=-1;return show('steward')}
 if(panel==='steward'){
   if(a==='staffView')return travel(false,()=>{
     World.followSteward()
     strip('stewardView','Quản gia Tâm','<span id="staffState">'+staffStatus(now())+'</span>',btn('Quản gia','staffMenu','alt')+btn('Về vườn','leave'))
   })
   if(a==='staffAuto'||a==='staffCancel'){
     if(a==='staffAuto')setAutomatic(g,!g.estate.enabled,t)
     else cancelOrder(g,t)
     meatOrder=-1;save();return show('steward',true)
   }
   if(a==='staffMeat'){
     meatOrder=herds[i]?i:-1
     return show('steward',true)
   }
   if(a==='staffDo'){
     const [,key,id,food]=code.split('-')
     const confirmed=key==='butcher'&&meatOrder===+id
     meatOrder=-1
     if(!orderSteward(g,{key,id:+id,food:+food,confirmed},t)){
       show('steward',true);return toast('Việc đã thay đổi hoặc Tâm đang thực hiện lệnh khác.')
     }
     save();show('steward');toast('Rõ, lão đại! Tôi sẽ làm ngay.')
     return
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
   if(panel!=='drop'||!pack(g,cargo,t,deal))return
   cargo={};update();return travel(false,delivery)
 }
 if(a==='watchDuck')return travel(false,()=>{
   strip('pond','Vịt Cỏ','Cả đàn bơi quanh cầu câu',btn('Chăm vịt','duckPanel')+btn('Về vườn','leave','alt'))
   World.go(6.91,.42,3.34)
 })
 if(a==='animals')return openHerd()
 if(a==='care'&&herds[i])return openHerd(i)
 if(panel==='animals'){
   if(a==='expandHerd'&&herds[i])return expandHerd(i)
   if(a==='ration'){
     syncFlocks(g,t);grow(g,t)
     const r=careChoice(g,i,code,t)
     if(!r){show('animals',true);return toast('Tình trạng đã đổi. Chọn lại món trên dòng của đàn.')}
     if(r.key!=='feed')return garden(r.key,[r.field],r.food,r.key==='sow')
     return routine(i>1?'barnFeed':i?'feedCow':'feedHen',false,{id:i,food:r.food,title:'Cho '+herds[i].name+' ăn '+items[r.food][0].toLowerCase()})
   }
   if(a==='prepareMeat'&&i===herdIndex&&g.flocks[i]?.adults>2)return expandHerd(i,true)
   if(a==='keepHerd')return expandHerd(herdIndex)
   if(a==='butcher'&&confirmMeat&&i===herdIndex&&g.flocks[i]?.adults>2)
     return routine('butcher',false,{id:i,title:'Làm thịt · '+herds[i].name})
   if(a==='incubate'&&i===herdIndex&&herds[i]?.hatch&&!g.flocks[i].due&&g.inv[herds[i].item])
     return routine('incubate',false,{id:i,title:'Ấp trứng · '+herds[i].name})
 }
 if(a==='visitBarn')return travel(false,()=>{
   strip('barn','Chuồng mái đỏ','Chạm vào một đàn để chăm sóc',btn('Chọn đàn','choosePen')+btn('Ra sân','leave','alt'))
   World.visitBarn()
 })
 if(a==='camp')return openArea(code)
 if(a==='door'||a==='home')return travel(!indoors)
 if(a==='photo'){close();if(first)toggleView();$('hud').hidden=true;$('unhide').hidden=false;return}
 if(a==='unhide'){$('hud').hidden=false;$('unhide').hidden=true;return}
 if(a==='eat')return routine('eat',true,{id:i,name:items[i][0]})
 if(a==='do'){
   const inside=withPet(num)?indoors:num!=='wood'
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
 if(a==='family'&&panel==='seed'&&groups[i]){seedTab=i;return show('seed')}
 if(a==='seed'){selected=-1;return openArea('seed')}
 if(a==='selectFree'&&panel==='seed'){sowPlan.all();return refreshSelection()}
 if(a==='plant'&&panel==='seed'&&seeds.includes(i)){
   const fields=sowPlan.route()
   if(!fields.length||fields.length!==sowPlan.selected.size)return toast('Chọn ô trống để gieo.')
   pref.irrigate=$('irrigate').checked
   write('settings',pref)
   return garden('sow',fields,i,pref.irrigate)
 }
 if(a==='waterAll'||a==='harvestAll'){
   const key=a==='waterAll'?'water':'reap'
   grow(g,t)
   const fields=gardenRoute(g.plots,key)
   if(!fields.length){mainUI();return toast(key==='water'?'Không có cây cần tưới':'Chưa có cây chín')}
   return garden(key,fields)
 }else if(a==='oneHarvest'||a==='oneWater'){
    const key=a==='oneWater'?'water':'reap'
    grow(g,t)
    if(panel!=='plot'||!eligiblePlot(g.plots[selected],key))return show('plot',true)
    close();return garden(key,[selected])
 }else if(a==='upgradeMachine'){
   if(g.fastMachines||g.life.wood<6)return
   return routine('repair',false,{title:'Nâng cấp máy chế biến',id:3})
 }else if(a==='pick'){
    if(g.fruit>t)return
    return routine('fruit',false,{title:'Hái táo'})
 }else if(a==='animal'){
   syncFlocks(g,t)
   const h=herds[i]
   if(!h)return
   if(animalState(g,i,t).status==='hungry')return openHerd(i)
   if(h.item!=null&&g.animals[i]<=t)return routine(i>1?'barnCollect':i?'milk':'eggs',false,{id:i,title:h.verb+' · '+h.name})
   return
 }else if(a==='make'){
    if(syncPower(g,t).cut)return toast('Chờ thủy điện sạc pin · '+remaining(meter(g).wait))
    const k=station(i)
    if(k<0||g.queues[k].length>=2||!available(g,recipeNeeds(g,i)))return toast('Kiểm tra nguyên liệu và hàng chờ.')
    return routine('cook',k!==0,{recipe:i,title:machines[k][0]+' · '+items[crafts[i][0]][0],id:k,machine:k})
 }else if(a==='collect'){
    const id=g.queues[i][0]?.id
    if(id==null||g.queues[i][0].chef||g.queues[i][0].end>t)return
    return routine('collect',i!==0,{title:'Cất '+items[id][0].toLowerCase()+' vào '+storageFor(id),id,machine:i})
 }else openArea(a)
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
 if(el&&!el.disabled)act(el.dataset.a,el)
 else if(e.target===$('veil')&&active)close()
})
window.addEventListener('keydown',e=>{
 if(!active)return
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
window.addEventListener('pagehide',save)
try{
 await World.init(g,tap,frame)
 World.showFPS(pref.fps)
 $('hud').hidden=false;$('loading').hidden=true;mainUI();time();save()
 deliveryTick(true)
 if(g.drop?.phase==='loading')delivery()
 else if(g.life.activity)resumeActivity()
 setInterval(()=>{
  if(!active||stale||document.hidden)return
  time();World.sync()
  if(['crew','chef','steward','power','activities','fridge',...radioPanels,'errands','guard','map','animals','craft','plot','fruit','hearth','sofa','meal','pet','dog','profile','bed','wash','wood','book'].includes(panel)&&!document.querySelector('#veil button:active'))show(panel,true)
 },500)
}catch(err){console.error(err);$('loading').innerHTML='<b>Chưa mở được nông trại</b><p>Hãy tải lại trên trình duyệt hỗ trợ WebAssembly.</p><button class="btn" onclick="location.reload()">Tải lại</button>'}
