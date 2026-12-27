import {settlements} from './settlements.js'
import {sections,activities,switcher,shortcut,sectionState} from './sheets.js'
import {campMap} from './atlas.js'
import {cardPosition,flightPath} from './bed.js'
import {syncPower,meter,powerSummary,machineWatts,hydroWatts,capacityWh,restartWh,lighting,cycleLight,switchAll,useRadio,nextLightsOff} from './power.js'
import {storeX,storeZ,shelves,shelfStock,fridgeStock,storageFor} from './warehouse.js'
import {setupPwa,installSteps} from './pwa.js'
import {answers,decide,episodes,finale} from './nightbus.js'
import {expedition} from './expeditions.js'
import {herds,barnIds,pondId,herdJob,syncFlocks} from './herds.js'
import {categories,findRecipes,sourceFor} from './cookbook.js'
import {species,fishIds,fishCount,chooseFish,landFish,rarity,period,weightText} from './lake.js'
import {flexibleFish,seedGroups,ingredients} from './catalog.js'
import {appointment,countdown,HOUR,climate,seasons,dateText,OFFSET,remaining,DAY} from './climate.js'
import {atmosphere} from './ambience.js'
import {channels,contact,request} from './radio.js'
import {coverShot,raidStatus,tickGuard,shoot,campWork,sectors,perimeter,mechanisms} from './defense.js'
import {leading,bus,camps,terraces,count,capacity,quote,receipt,dispatch,pack,release,syncDelivery} from './valley.js'
import {syncLife,log,dayOf,warm,fresh,revisit,petGames,withPet,meals,isDrink,rituals,can,clockText,stopActivity,sleeping,elapsed} from './life.js'
import {feedPlot,brief,planWork,advanceWork,eligiblePlot,gardenRoute,harvestRoute} from './work.js'
import * as World from './world.js'
import {scenicOverlooks} from './landscape.js'
import {animalState,canGather,machines,migrate,restoreMode,duration,station,items,seeds,crafts,modes,start,available,recipeNeeds,recipeIndex,grow,harvestPlan,milk} from './farm.js'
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
let panel='',backPanel='',tool='harvest',seed=0,selected=-1,sky=0,playing=false,fishing=null,weatherKey='',toastTimer,ctx,active=true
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
 const guide=app.installed?'':app.canPrompt?wide('Cài Đỉnh An Yên','installNow'):
   '<ol class="appGuide">'+installSteps(navigator).map(step=>'<li>'+step+'</li>').join('')+'</ol>'
 const retry=app.offline==='failed'?wide('Thử tải lại','cacheRetry',true):''
 const update=app.hasUpdate?wide('Lưu và mở bản mới','updateApp'):''
 return '<div class="appIntro"><img src="app-192.png" width="72" height="72" alt=""><div><strong>Đỉnh An Yên</strong>'+
   '<small>'+(app.installed?'Đã cài đặt trên thiết bị này':'Mở game từ biểu tượng ngôi nhà')+'</small></div></div>'+
   guide+update+'<h2>Chơi khi không có mạng</h2>'+note(offlineText[app.offline])+retry+
   '<p>Tiến độ lưu trên thiết bị này. Hãy dùng cùng một địa chỉ chơi và tránh xóa dữ liệu trang web.</p>'
}
async function installApp(){
 save()
 if(stale)return
 const result=await app.install()
 if(result==='installed'||app.installed)return toast('Đã cài Đỉnh An Yên')
 if(result==='accepted')return toast('Đã gửi yêu cầu cài đặt')
 if(panel==='settings'||panel==='install')show('install',panel==='install')
}
function newerSave(){
 const copy=read(g.mode,null)
 return copy&&copy.revision&&(copy.revision!==g.revision)
}
function pauseOldTab(){
 if(stale)return
 stale=true;active=false;fishing=null
 if(outing)leave()
 $('hud').hidden=false;$('unhide').hidden=true
 $('veil').hidden=false;$('hud').inert=true
 $('searchBox').hidden=true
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
function close(){World.markPlot(-1);cookPath.length=0;backPanel='';if(indoors&&['channel','confirm'].includes(panel))World.depart();panel='';fishing=null;$('veil').hidden=true;$('hud').inert=false;$('content').innerHTML='';$('toast').hidden=true}
const percent=wh=>Math.floor(100*wh/capacityWh)
const whText=n=>n.toFixed(1).replace('.',',')+' Wh'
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
function powerBoard(t){
 const p=syncPower(g,t),m=meter(g),{wh,draw}=m
 const {mode,flow,text,eta}=powerSummary(m)
 const forecast=mode==='outage'?'Có điện lại sau '+remaining(eta)+'.':
   eta?'Nếu dùng như hiện tại, pin sẽ '+(mode==='draining'?'cạn':'đầy')+' sau khoảng '+remaining(eta)+'.':''
 const section=sheets.current('power')
 const explain=section===2?'<div class="powerGuide">'+
   '<p><b>W là công suất lúc này.</b> Lấy số guồng nước phát trừ số nhà đang dùng. Dư thì sạc pin, thiếu thì lấy điện từ pin.</p>'+
   '<p><b>Wh là lượng điện.</b> Tủ lạnh dùng 30 W liên tục trong 2 giờ sẽ tiêu thụ 60 Wh.</p>'+
   '<p><b>Pin còn</b> cho biết điện đang dự trữ trên tổng '+capacityWh+' Wh. Ví dụ, 75% là 450 Wh. Mũi tên ↑ là đang sạc, ↓ là đang dùng pin.</p>'+
   '<p><b>Đã dùng hôm nay</b> tính cả điện từ guồng và pin từ 0 giờ Việt Nam. Khi pin cạn, máy tạm dừng và tự chạy lại khi pin đạt '+restartWh+' Wh.</p></div>':''
 const lamps=m.lights.reduce((a,b)=>a+b,0)
 const circuits=lighting.map(([label],i)=>{
   const on=!!p.lights[i]
   return '<button class="circuit" role="switch" aria-checked="'+on+'" data-a="light-'+i+'" '+(p.cut&&!on?'disabled':'')+'>'+
    '<span>'+label+'</span><small>'+(p.cut&&on?'Chờ điện':on?'Bật':'Tắt')+' · '+m.lights[i]+' W</small><i></i></button>'
 }).join('')
 const devices=[['Tủ lạnh',m.fridge],['Radio'+(m.radio===4?' chờ':''),m.radio],
    ...machines.map(([name],i)=>[name,m.appliances[i]])]
 return '<section class="battery '+mode+'"><div><strong>Pin còn '+percent(wh)+'%</strong><span>'+whText(wh)+' / '+capacityWh+' Wh</span></div>'+
   '<div class="chargeBar"><b style="width:'+100*wh/capacityWh+'%"></b></div>'+
   '<div class="powerFlow"><span>Guồng phát<b>'+hydroWatts+' W</b></span><span>Nhà dùng<b>'+draw+' W</b></span>'+
   '<span>'+flow+'<b>'+Math.abs(m.net)+' W</b></span></div>'+
   '<div class="powerReason">'+text+'</div>'+(forecast?'<div class="estimate">'+forecast+'</div>':'')+'</section>'+
   '<div class="electricTotal">Đã dùng từ 0 giờ hôm nay <b>'+whText(m.today)+'</b></div>'+
   (section===2?explain:section===1?
     '<div class="consumers">'+devices.map(([name,w])=>'<div>'+name+'<b>'+w+' W</b></div>').join('')+'</div>'+
      note('Hết pin, thiết bị tạm dừng đến khi sạc đủ '+restartWh+' Wh.')+
      (!outing?link('💧','Xem guồng nước bên hồ','hydro'):''):
   '<h2>Đèn · '+lamps+' W</h2><div class="allLights">'+btn('Bật tất cả','allOn','',p.cut||p.lights.every(Boolean))+
   btn('Tắt tất cả','allOff','alt',!p.lights.some(Boolean))+'</div>'+
   '<div class="electricTotal">Đèn tự tắt lúc bình minh · '+climate(nextLightsOff(t)).sunrise+'</div>'+
   '<div class="circuits">'+circuits+'</div>')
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
 document.querySelectorAll('#tools button').forEach(el=>el.classList.toggle('active',!indoors&&el.dataset.a===tool))
 const badge=$('ripe')
 if(badge){
   const n=harvestRoute(g.plots).length
   badge.hidden=!n
   badge.textContent=n
   badge.parentElement.classList.toggle('active',n>0)
 }
 let quick=$('quick');quick.hidden=!playing
 if(playing){
   let action=tool==='water'?'waterAll':tool==='seed'?'seedAll':'harvestAll'
   quick.dataset.a=action
   quick.innerText=tool==='water'?'Tưới tất cả':tool==='seed'?items[seed][0]+' · Gieo hết':'Thu hoạch hết'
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
 syncLife(g,t);syncFlocks(g,t);grow(g,t)
 const wasCut=g.power.cut
 useRadio(g,!document.hidden&&(['radio','channel','confirm'].includes(panel)||outing==='tuning'||outing==='story'&&cut===1),t)
 if(g.power.cut!==wasCut){
   weatherKey=''
   if(g.power.cut)$('incoming').hidden=true
   if(['cookbook','detail'].includes(panel))show(panel,true)
   save()
   toast(g.power.cut?'Cạn điện · Máy tạm dừng để sạc pin':'Đã có điện · Máy tiếp tục chạy')
 }
 patrol(t);broadcast(t)
 if(outing==='hydro')$('hydroLoad').textContent=hydroLoad()
 if(outing==='camp')$('campWork').textContent=campWork(g,campIndex,t).label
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
  $('sky').textContent=night>.48&&sky===0?'🌙':air.icon
  $('sky').className='weatherIcon'
  document.body.classList.toggle('night',night>.37)
  document.body.classList.toggle('rain',sky===2)
  document.body.dataset.season=season
  World.weather(night,sky,dusk,t)
  if(panel==='weather')show(panel,true)
 }
 syncAir()
}
const progress=f=>'<div class="progressbar"><div style="width:'+Math.min(100,Math.max(0,100*f))+'%"></div></div>'
const spots={
 bed:['Giường cạnh cửa sổ','🛏️',['sleep','nap'],'Minh ngủ đến khi bạn bấm Thức dậy. Một giờ thực hồi 12,5% sức lực, kể cả lúc đóng trò chơi.'],
 sofa:['Góc nghỉ ngơi','🛋️',['novel','nap','coffee','sleep'],'Gối mềm, chăn ấm và một cuốn sách còn đọc dở.'],
 hearth:['Lò sưởi','🔥',['flame','wood'],''],
 dog:['Bắp','🐕',['dog','dogPaw','dogBall','dogSpin','dogTreat'],''],
 pet:['Miso','🐈',['pet','yarn','feather','treat'],''],
 wood:['Gốc thông già','🌲',['wood'],'Mỗi ngày gom một bó cành rụng để giữ ấm căn nhà.'],
 book:['Kệ sách','📚',['novel'],'Một cuốn truyện kẹp giữa những sổ tay làm vườn.'],
 radio:['Radio sóng ngắn','📻',[],''],
 wash:['Bồn rửa','🫧',['tidy'],''],
 watch:['Trên mép vực','🔭',['watch'],''],
 meal:['Bàn ăn','🍽️',['coffee','tidy'],''],
}
function needs(){
 const l=g.life
 return ['No bụng','Sức lực','Niềm vui'].map((label,i)=>{
  const v=Math.round([l.hunger,l.rest,l.joy][i])
  return row([15,'💤','💛'][i],label+' · '+v+'%',progress(v/100),btn(['Dùng bữa','Nghỉ ngơi','Tìm Miso'][i],['meal','sofa','pet'][i],'alt'))
 }).join('')
}
function ritual(key){
 const [ic,label,desc]=rituals[key],l=g.life
 const again=revisit(l,key),allowed=again||can(g,key)
 const used=!fresh(l,key)&&!['sleep','nap','flame','tidy'].includes(key)
 const reason=used?'Mai nhé':key==='flame'?(l.wood?'Đủ ấm':'Hết củi'):key==='coffee'?'Hết sữa':key==='dogTreat'?'Hết bánh':key==='treat'?'Hết cá':'Đã sạch'
 const fish=key==='treat'?chooseFish(g,1):null
 const hint=key==='coffee'?' · có '+g.inv[7]:key==='dogTreat'?' · có '+g.inv[10]:key==='treat'?fish?' · '+items[Object.keys(fish)[0]][0]:' · Hết cá':''
 return row(ic,label,again?(key==='novel'?'Đọc lại trang đang mở':'Đã được cộng niềm vui hôm nay'):desc+hint,btn(allowed?petGames.includes(key)?'Chơi':({sleep:'Đi ngủ',nap:'Nghỉ',novel:'Đọc',pet:'Vuốt ve',dog:'Xoa đầu',dogTreat:'Cho ăn',wood:'Gom củi',coffee:'Pha',watch:'Xem',treat:'Cho ăn',flame:'Nhóm lửa',tidy:'Rửa'})[key]:reason,'do-'+key,'',!allowed))
}
function corner(name){
 let [title,ic,keys,intro]=spots[name],l=g.life,after=''
 if(name==='hearth')intro='Còn '+l.wood+' củi · '+(warm(l)?'Lửa cháy đến '+clockText(l.fire)+'. Khi ấm, Minh thấy vui hơn.':'Lò đã nguội, thêm củi để sưởi ấm.')
 if(name==='pet')intro='Thân thiết '+l.bond+' ♥ · '+(l.bond>=9?'Miso cuộn tròn sát bên Minh.':l.bond>=4?'Miso nhận ra tiếng chân của Minh.':'Một chú mèo mướp vàng đi lạc đã chọn ở lại.')
 if(name==='wash')intro=l.cup||l.plate!=null?'Trên bàn còn '+[l.cup?'tách cà phê':'',l.plate!=null?'đĩa '+items[l.plate][0].toLowerCase():''].filter(Boolean).join(' và ')+'.':'Bát đĩa đã xếp gọn vào tủ.'
 if(name==='watch'){
   intro=World.population()+' zombie dưới chân núi. Vách đá dựng đứng giữ khu vườn an toàn.'
   after=wide('Canh gác · '+guardStock(),'guard')+wide(labelDrop(),'drop')+wide('Nhìn xuống thung lũng','loc-8',true)+'<h2>Những trại dưới núi</h2>'+campList()+wide('Trở về sân nhà','center',true)
 }
 if(name==='radio')return [title,ic,radioList(now())]
 if(name==='pet')after=wide('Gặp Bắp','dog')+wide('Ra hồ câu cá','fish',true)
 if(name==='dog'){
   intro='Thân thiết '+l.dogBond+' ♥ · '+(l.dogBond>=5?'Bắp đã quen hơi Minh, thấy bạn là quẫy đuôi.':'Chú chó vàng đeo khăn xanh thích được xoa đầu.')
   after=wide('Gặp Miso','pet')+wide('Nướng bánh mì','station-1',true)
 }
 if(name==='meal'){
   intro='No bụng '+Math.round(l.hunger)+'% · Sức lực '+Math.round(l.rest)+'%'
   const dishes=Object.keys(meals).reverse().filter(id=>g.inv[id]>0)
   after='<h2>Đồ ăn trong tủ lạnh</h2>'+ (dishes.map(i=>row(itemIcon(i),items[i][0]+' × '+g.inv[i],'+'+meals[i]+' no bụng',btn(l.hunger>=99.5?'Đã no':isDrink(+i)?'Uống':'Ăn','eat-'+i,'',l.hunger>=99.5))).join('')||note('Hái táo, thu rau hoặc nấu một món ở bếp.'))+wide('Mở bếp','station-3')+wide('Hái táo','fruit',true)
 }
 return [title,ic,note(intro)+keys.map(ritual).join('')+after]
}
function scene(inside,reset=true,restore=false){
 close()
 if(restore||inside!==indoors){
   document.body.classList.remove('asleep')
   indoors=inside;weatherKey='';playing=false;selected=-1
   document.body.classList.toggle('inside',inside)
   $('tools').innerHTML=inside?indoorTools:outdoorTools
   $('door').innerHTML=icon(inside?4:12)+'<span>'+(inside?'Ra vườn':'Vào nhà')+'</span>'
   World.enter(inside,restore)
 }
 if(reset)World.go()
 mainUI()
}
const outdoorTools=$('tools').innerHTML
const indoorTools=[['station-3','Nấu ăn',16],['meal','Dùng bữa',17],['pet','Miso',18],['sofa','Thư giãn',19],['fridge','Tủ lạnh','❄️']].map(([a,s,ic])=>'<button data-a="'+a+'">'+icon(ic)+'<span>'+s+'</span></button>').join('')
// The packed box belongs to the save. Walking, camera and rod animation
// are local to this view. A restored box never debits the pantry twice.
let deal='gift',cargo={},outing='',outingTime=0,biteAt=0
const labelDrop=()=>g.drop?'Theo dõi tiếp tế':'Thả đồ tiếp tế'
const guardStock=()=>g.guard.guns+' súng · '+g.guard.ammo+' viên đạn'
const breach=()=>g.guard.raid?sectors[g.guard.raid.sector].name:''
let targetKind='',campIndex=0,lastRaidState=''
function guardMenu(){
 const b=g.guard
 return note(guardStock())+
 (b.raid?row('🚩',breach()+' có kẻ đột nhập','Nhóm Khăn Đỏ đang leo lên để chiếm nhà Minh.',btn('Xem ngay','cliff')):'')+
 wide('Ngắm zombie · '+World.population()+' con','hunt')+wide(g.drop?labelDrop():'Đổi hàng bằng ròng rọc','barter',true)+
 '<h2>Phòng thủ tự động</h2>'+
 row('🛡️',perimeter.length+' bẫy quanh núi','Lưới, tấm đẩy và thanh chắn bảo vệ cả mép sau nhà.',btn('Xem vòng bẫy','rim','alt'))+
 '<p>Bẫy tự đặt lại sau mỗi lần chặn. Đỉnh núi vẫn an toàn khi Minh ngủ hoặc hết đạn.</p>'+
 row('🛡️','Bẫy đã chặn '+b.trapped+' tên','Minh đẩy lui '+b.repelled+' tên và hạ '+b.zombies+' zombie.')+
 '<p>Chạm vòng ngắm để bắn một viên. Có súng dự phòng, Minh bắn tiếp nhanh gấp đôi. Sau 5 phút, zombie khác sẽ quay lại vị trí trống.</p>'
}
let rimIndex=-1
function rimStatus(){
 const mount=perimeter[rimIndex],n=perimeter.length
 const title=mount?mechanisms[mount.id]+' · Bẫy '+(rimIndex+1)+'/'+n:'Vòng bảo vệ · '+n+' bẫy'
 const detail=g.guard.raid?breach()+' đang có kẻ đột nhập':mount?'Tự động chặn và đặt lại':'Chạm chấm xanh để xem từng bẫy'
 strip('rim',title,detail,
   (g.guard.raid?btn('Xem đột nhập','cliff','danger'):'')+
   (mount?btn('Toàn cảnh','rim','alt')+btn('Bẫy kế','rimNext','alt'):'')+btn('Về vườn','leave'))
}
function surveyRim(index=-1){
 rimIndex=index
 World.inspectRim(index)
 rimStatus()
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
 const hint=raid&&lastRaidState==='feeding'?'Zombie đang ăn thịt kẻ mắc bẫy dưới chân vách':raid&&lastRaidState==='falling'?'Kẻ đột nhập đang rơi…':!b.ammo?'Hết đạn · Đổi hàng tại tời':raid&&!b.raid?'Bẫy vẫn hoạt động':raid?'Chạm vòng đỏ hoặc để bẫy tự chặn':'Chạm vòng xanh để bắn'
 strip('aim',title,hint,
   (!raid&&b.raid?btn('Kẻ leo núi','cliff','danger'):'')+
   btn(raid?'Zombie':'Đổi góc','hunt','alt')+
   (!b.ammo?btn('Đổi đạn','barter'):'')+btn('Về vườn','leave'))
 $('scopeStock').textContent=guardStock()
}
function startWatch(kind){
 travel(false,()=>{
   strip('walk','Minh ra chốt gác','Đang chuẩn bị súng')
   World.journey('guard',()=>{
     if(outing!=='walk')return
     if(kind==='raider'&&!g.guard.raid){leave();return toast('Bẫy đã chặn hết kẻ đột nhập.')}
     watch(kind)
   })
 })
}
function patrol(t){
 const event=tickGuard(g,t)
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
   if(!incoming&&!clear&&targetKind==='raider')toast(event+' đã chặn một tên!')
 }else if(incoming&&!panel&&!outing)ping()
 if(outing==='rim'&&(incoming||clear))rimStatus()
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
 return caseLink()+'<h2>Liên lạc với 5 trại</h2>'+channels.map((c,i)=>{
   const aid=request(g,i,'aid',t),trade=request(g,i,'trade',t)
   const text=aid.done?(trade.done?'Đã xong hôm nay':'Đổi lấy '+receipt(trade.reward)):'Cần '+reqText(aid.cargo)
   return row(c.icon,c.name+' · '+c.frequency+' MHz',c.speaker+' · '+c.role+'<br>'+text,btn('Gọi','call-'+i))
 }).join('')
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
  '<p>'+c.story+'</p>'+
  (i<=answers(g).length?wide((i===answers(g).length?'Tín hiệu lạ · ':'Xem lại · ')+episodes[i].title,'chapter-'+i,true):'')+
  (c.news?'<article><strong>Tin từ '+c.name+'</strong><p>“'+c.news+'”</p></article>':'')+
  (c.reply?'<p><b>Lời nhắn gần nhất</b> · “'+c.reply+'”</p>':'')+
  line('trade')+line('aid')+
  '<small>Mỗi đề nghị nhận một lần trong ngày, đổi lúc 0 giờ Việt Nam.</small>'+
  wide('Xem trại '+c.name,'camp-'+i)+wide('Chọn tần số khác','radio',true)
}
function tune(i){
 if(!channels[i])return
 if(!useRadio(g,true))return show('radio')
 stationIndex=i
 $('incoming').hidden=true
 if(indoors&&panel!=='channel'){
   close()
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
function broadcast(t){
 if(g.power.cut)return
 const l=g.life
 l.nextCall??=t+57000
 if(t<l.nextCall||outing||panel||document.hidden||$('hud').hidden||g.guard.raid||g.drop)return
 const i=(l.caller??-1)+1
 l.caller=i%channels.length;l.nextCall=t+180000
 const c=channels[l.caller],alert=$('incoming')
 const aid=request(g,l.caller,'aid',t),trade=request(g,l.caller,'trade',t)
 const next=answers(g).length
 if(next<5&&l.signalHeard!==next){
   l.signalHeard=next
   alert.dataset.a='chapter-'+next
   alert.innerHTML='📻 Chuyến xe 04:17 · '+channels[next].name+'<small>'+episodes[next].title+' · Nghe tín hiệu</small>'
   alert.hidden=false;ping();setTimeout(()=>alert.hidden=true,12500)
   return
 }
 if(aid.done&&trade.done)return
 alert.dataset.a='call-'+l.caller
 alert.innerHTML='📻 '+c.name+' · '+c.speaker+' gọi Minh<small>'+(aid.done?'Đề nghị đổi lấy '+receipt(trade.reward):'Cần '+reqText(aid.cargo))+'</small>'
 alert.hidden=false;ping()
 setTimeout(()=>alert.hidden=true,12500)
}
function campList(){
 return camps.map((c,i)=>row(channels[i].icon,c.name+' · '+settlements[i].title,settlements[i].role+'<br>'+terraces[i][0]+' · +'+terraces[i][1].toFixed(1).replace('.',',')+' m<br>'+campWork(g,i).label,btn('Xem','camp-'+i,'alt'))).join('')
}
function packingList(){
 const n=count(cargo)
 const lines=items.map(([s],i)=>{
   const v=cargo[i]||0
   if(!g.inv[i])return ''
   return row(itemIcon(i),s,'Còn '+(g.inv[i]-v),'<span class="portion">'+btn('−','less-'+i,'alt',!v)+'<b>'+v+'</b>'+btn('+','more-'+i,'',n===capacity||v===g.inv[i])+'</span>')
 }).join('')
 const last=g.life.lastCamp
 const offer=quote(n,deal),gift=deal==='gift'
 const options='<div class="group deals">'+[['gift','Tặng'],['ammo','Đổi đạn'],['rifle','Đổi súng']].map(([id,title])=>btn(title,'deal-'+id,deal===id?'':'alt')).join('')+'</div>'
 const preview=gift?'Tặng '+n+' phần cho trại':offer?'Nhận '+receipt(offer):deal==='rifle'?'Cần ít nhất 4 món để đổi súng':'Chọn ít nhất 1 món để đổi đạn'
 return options+note(gift?'Tặng đồ cho nhóm đến trước.':deal==='ammo'?'Mỗi món đổi được 2 viên đạn.':'4 món đổi 1 súng và 4 viên đạn. Mỗi món thêm được 2 viên.')+ '<p>Chọn đồ từ kho hoặc tủ lạnh của Minh. Cả 5 trại sẽ cử người đi lấy. Trại cần món đó sẽ lên đường sớm hơn. Nếu muốn giúp, chọn Yểm trợ và chạm vòng vàng. Người giao vẫn tự chạy thoát khi bạn về vườn.</p>'+
 (lines||note('Chưa có đồ để gửi. Hái vài quả táo hoặc thu hoạch rau để chia sẻ nhé.'))+
 (last!=null?row('💌',camps[last].name,'“'+(g.life.lastReply||camps[last].thanks)+'”',btn('Xem','camp-'+last,'alt')):'')+
 '<div class="packbar"><strong>'+preview+'</strong>'+btn('Thả thùng · '+n+'/'+capacity,'send','wide',!n||!gift&&!offer)+'</div>'
}
function strip(kind,title,description,actions=''){
 document.body.classList.toggle('cinema',kind==='story')
 document.body.classList.toggle('survey',kind==='rim')
 document.body.classList.toggle('barnview',kind==='barn'||kind==='warehouse')
 $('scopeStock').hidden=kind!=='aim'
 $('outing').dataset.kind=kind
 outing=kind;outingTime=0
 $('outing').hidden=false;document.body.classList.add('outing')
 $('outing').innerHTML='<div aria-live="polite"><strong>'+title+'</strong><small>'+description+'</small></div><div class="choices">'+actions+'</div>'
}
function leave(){
 escorting=false
 if(!stale&&['routine','bench','fish'].includes(outing)){
   const restoreProps=indoors&&['novel','eat','coffee'].includes(g.life.activity?.key)
   stopActivity(g);update(restoreProps)
 }
 $('scopeStock').hidden=true;$('caseBar').hidden=true
 document.body.classList.remove('cinema')
 outing='';fishing=null;World.depart()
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
   if(brief(a.key)&&t-a.since>=850){
     const barn=herdJob(a.key)
     leave()
     if(barn&&!stale){herdIndex=a.id;show('herd')}
   }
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
 const gather=$('outing').querySelector('[data-a="gather"]')
 if(gather){
   if(World.atWork()&&a.workingAt==null){a.workingAt=t;save()}
   gather.disabled=!canGather(g,t)
   $('routineStats').textContent=!World.atWork()?'Đang đến chuồng':gather.disabled?'Minh đang làm việc…':'Chọn cất vào tủ lạnh'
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
 $('routineStats').textContent=items[a.id][0]+' · '+({reap:'Đã hái',sow:'Đã gieo',water:'Đủ nước'})[a.key]+' '+a.done+'/'+a.fields.length+' ô'
 $('rowProgress').style.width=100*a.done/a.fields.length+'%'
}
function routineBar(){
 const a=g.life.activity,key=a.key
 const title=a.title||(key==='eat'?'Dùng bữa · '+a.name:rituals[key][1])
 if(a.tour){
   strip('routine',a.title,'<span id="routineStats"></span><span class="tourBar"><b id="rowProgress"></b></span>')
   tourStatus(a)
   return
 }
 if(a.pending||brief(key)){
   strip('routine',title,'<span id="routineStats">Minh đang đi tới…</span>')
   return
 }
 const action=sleeping(key)?'Thức dậy':key==='eat'?'Rời bàn':withPet(key)?'Chơi xong':'Dừng'
 const gather=['eggs','milk'].includes(key)?btn(key==='milk'?'Cất sữa':'Cất trứng','gather','',true):''
 strip('routine',title,'<span id="routineStats"></span>',gather+btn(action,'leave',gather?'alt':''))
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
 if(['fish','bench'].includes(a.key))startRest(a.key)
 else playRoutine(true)
}
function startRest(kind){
 const fish=kind==='fish'
 strip('walk',fish?'Ra cầu câu':'Ra ghế ngắm cảnh',fish?'Minh đang đi vòng qua vườn rau':'Gió đang lên ở mép núi')
 World.journey(kind,()=>{
   if(outing!=='walk')return
   if(g.life.activity?.pending){advanceWork(g,true);save();if(stale)return}
   if(fish)return cast()
   strip('bench','Gió trên đỉnh núi','Đang hồi sức · '+Math.round(g.life.rest)+'%',btn('Đứng dậy','leave','alt'))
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
 strip('camp',c.name+' · '+settlements[i].title,c.region+' · '+channels[i].speaker+'<br><span id="campWork">'+campWork(g,i).label+'</span>',
   btn('Theo chân','followTeam-'+i)+btn('Gọi radio','call-'+i,'alt')+btn(g.drop?'Theo dõi':'Tiếp tế','supply','alt')+
   btn('Trại khác','nextCamp-'+((i+1)%camps.length),'quiet')+btn('Về vườn','leave','quiet'))
}
let escorting=false
function pursuitStatus(){
 const d=g.drop,el=$('courierStatus')
 if(!el||!d)return
 const i=d.winner<0?leading(d):d.winner,n=d.runners[i].pressure
 const text=n?camps[i].name+' tăng tốc · '+n+' zombie bám theo':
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
   approach:['Thùng đã chạm đất',d?.order?channels[d.order.i].name+' đang đến nhận hàng':'Các nhóm đang tìm đường qua bầy zombie'],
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
 if(outing==='bench'){
   const n=Math.round(g.life.rest)
   $('outing').querySelector('small').textContent=n===100?'Đã nghỉ đủ · 100% sức lực':'Đang hồi sức · '+n+'%'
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
 if(a==='hydro')return travel(false,()=>{
   World.hydroView()
   strip('hydro','Trạm thủy điện','<span id="hydroLoad">'+hydroLoad()+'</span>',
     btn('Bảng điện','power')+btn('Về vườn','leave','alt'))
 })
 if(a==='warehouse')return visitStore()
 if(a==='visitBarn')return act('visitBarn')
 if(a==='fish'||a==='bench'){
   if(!planWork(g,a,{inside:false}))return
   save()
   if(!stale)travel(false,()=>startRest(a))
   return
 }
 if(a.startsWith('camp-'))return travel(false,()=>scout(+a.slice(5)))
 if(a==='drop'||a==='barter'){
   if(g.drop)return travel(false,delivery)
   cargo={};deal=a==='barter'?'ammo':'gift'
   return show('drop')
 }
 const origin=['activities','bag','fridge','map'].includes(panel)?panel:backPanel
 const open=()=>{backPanel=origin;show(a)}
 if(['bed','hearth','meal','sofa','book','radio','wash'].includes(a)||a.startsWith('station-')&&a!=='station-0')return travel(true,open)
 if(['watch','wood','animals','fish','fruit','seed','station-0'].includes(a))return travel(false,open)
 show(a)
}

// Keep the search input mounted while updating the recipe list, including
// during composition on a phone keyboard. Never interpolate user text as HTML.
let cookbookFilter=0,detailIndex=0
const cookPath=[]
function openRecipe(name,i){
 cookPath.push({panel,scroll:$('content').scrollTop,detailIndex,backPanel})
 if(name==='cookbook'){
   cookbookFilter=0
   $('findDish').value=i==null?'':items[i][0]
 }else detailIndex=i
 show(name)
}
function previousRecipe(){
 const entry=cookPath.pop()
 detailIndex=entry.detailIndex;backPanel=entry.backPanel
 show(entry.panel)
 $('content').scrollTop=entry.scroll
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
 const desc=info+'<br>'+reqText(req,true,flexibleFish.has(id))
 const action=ready?makeButton(i):''
 return '<div class="row dishRow">'+
   '<button class="dishLink" data-a="detail-'+i+'">'+icon(itemIcon(id))+'<span><strong>'+items[id][0]+'</strong><small>'+desc+'</small></span></button>'+action+'</div>'
}
function cookbookList(){
 const list=findRecipes(g,$('findDish').value,cookbookFilter)
 const filters=categories.map((label,i)=>btn(label,'filter-'+i,cookbookFilter===i?'':'alt')).join('')
 return '<div class="cookFilters">'+filters+'</div>'+
   (list.length?'<small class="cookTotal">'+list.length+' công thức · Hiện có / cần dùng</small>'+list.map(i=>recipeRow(i,true)).join(''):
     note(cookbookFilter===1?'Chưa đủ nguyên liệu. Hãy xem các công thức khác.':'Chưa tìm thấy món phù hợp.')+wide('Xem tất cả','recipesReset',true))
}
function recipePage(i){
 const [id,base]=crafts[i],k=station(i),req=recipeNeeds(g,i),any=flexibleFish.has(id)
 const rows=Object.entries(req).map(([key,n])=>{
   const id=Number(key),parent=recipeIndex.get(id)
   const generic=any&&id===9&&g.inv[9]<n
   const have=generic?fishCount(g):g.inv[id]
   const label=generic?'Cá bất kỳ':items[id][0]
   const desc=(generic?'Câu ở hồ':sourceFor(id))+'<br>'+(have>=n?'Đã đủ':'Còn thiếu '+(n-have))
   return row(itemIcon(id),label+' · '+have+'/'+n,desc,parent==null?'':btn('Cách làm','detail-'+parent,'alt'))
 }).join('')
 const task=available(g,req)?makeButton(i):note('Cần thêm nguyên liệu')
 return note(machines[k][0]+' · '+prepTime(i))+
   '<h2>Hiện có / cần dùng</h2>'+rows+
   (any?'<p class="guide">Dùng '+base[9]+' con cá bất kỳ. Ưu tiên cá thường, sau đó mới đến cá hiếm.</p>':'')+
   '<div class="makeNow">'+task+'</div>'+wide('Xem '+machines[k][0].toLowerCase(),'station-'+k,true)
}

let herdIndex=0,feedId
function flockText(i,t){
 const h=herds[i],f=g.flocks[i]
 const due=f.due?'<br>'+(h.hatch?'Trứng nở sau ':'Sinh con sau ')+remaining(f.due-t)+'<br>'+appointment(f.due):''
 return f.adults+' trưởng thành · '+f.young.length+' con non'+due
}
function animalCard(i,t,overview=false){
 const h=herds[i],{status,done,end,amount}=animalState(g,i,t)
 const ready=status==='ready',hungry=status==='hungry'
 const choices=h.foods.filter(id=>g.inv[id]>=h.qty).length,missing=hungry&&!choices
 const product=h.item==null?'Bữa kế tiếp':amount+' '+items[h.item][0].toLowerCase()
 const desc=hungry?'Có đủ '+choices+'/'+h.foods.length+' món · Chọn 1 món':
   ready?product+' · Sẵn sàng':(status==='eating'?'Đang ăn '+items[g.flocks[i].meal??h.feed][0].toLowerCase()+'<br>':'')+product+' sau '+remaining(end-t)+progress(done)
 const action=missing?'Tìm thức ăn':hungry?'Chọn món':ready?h.verb:Math.floor(done*100)+'%'
 const image=h.model?'itemPet'+i:h.icon,title=h.name+' · '+(g.flocks[i].adults+g.flocks[i].young.length)+' con'
 const quick=hungry||ready?btn(action,'animal-'+i,missing?'alt':''):''
 if(!overview)return row(image,title,desc,quick)
 return '<div class="row herdRow"><button class="dishLink" data-a="herd-'+i+'" aria-label="Quản lý '+h.name+'">'+icon(image)+
  '<span><strong>'+title+'</strong><small>'+desc+'</small><small class="manage">Quản lý · '+flockText(i,t)+'</small></span></button>'+quick+'</div>'
}
function mealChoices(h){
 const ready=id=>g.inv[id]>=h.qty
 return note('Chọn một món cho cả đàn. Mỗi bữa dùng '+h.qty+' phần.')+
   [...h.foods].sort((a,b)=>ready(b)-ready(a)).map(id=>
     row(itemIcon(id),items[id][0]+' × '+h.qty,(storageFor(id)==='kho'?'Kho':'Tủ lạnh')+' · '+g.inv[id]+(ready(id)?'':' · Thiếu '+(h.qty-g.inv[id])),
       ready(id)?btn('Cho ăn','ration-'+id):btn('Tìm trồng','forage-'+id,'alt'))).join('')
}
function feedGuide(i,id){
 const h=herds[i],name=items[id][0].toLowerCase(),plan=feedPlot(g,i,id)
 if(!plan)return wide('Đủ thức ăn · Cho ăn','ration-'+id)
 const {field,key}=plan,n=field+1
 const heading=row(itemIcon(id),items[id][0]+' · '+g.inv[id]+'/'+h.qty,'Còn thiếu '+(h.qty-g.inv[id])+' cho một bữa')
 if(key==='full')return heading+note('Cả 12 ô đã có cây. Thu hoạch một ô chín để trồng '+name+'.')+wide('Xem vườn rau','loc-0')
 const p=g.plots[field],left=remaining(p?p.duration-p.grown:items[id][2]*DAY)
 const details={
   reap:['Ô '+n+' đã chín. Minh sẽ cất 3 '+name+' vào '+storageFor(id)+'.','Thu hoạch ô '+n],
   sow:['Ô '+n+' đang trống. Sau '+left+' đủ ẩm, ô này cho 3 '+name+'. Nhớ tưới sau khi gieo nhé.','Gieo '+name+' ở ô '+n],
   water:['Đất ở ô '+n+' đang khô. Cây cần thêm '+left+' đủ ẩm để chín.','Tưới ô '+n],
   wait:['Ô '+n+' đang đủ ẩm. Cây cần thêm '+left+' đủ ẩm để chín.','Xem ô '+n]
 }[key]
 return heading+'<p>'+details[0]+'</p>'+wide(details[1],key==='wait'?'seePlot-'+field:'fodder-'+field+'-'+key)
}
function show(name,keep=false){
 if(name.startsWith('station-')){focusMachine=Number(name.slice(8));name='craft'}
 if(name==='craft'&&!keep&&focusMachine>3)focusMachine=0
 let title='',ico=12,body='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 if(name==='power'){
   display('Bảng điện của Minh','⚡',powerBoard(t))
 }else if(['channel','radio','confirm'].includes(name)&&!useRadio(g,true,t)){
   display('Radio','📻',note('Mất điện · Chờ sạc '+remaining(meter(g).wait))+wide('Xem bảng điện','power'))
 }else if(spots[name]){
   display(...corner(name))
 }else if(name==='channel'){
   const c=channels[stationIndex]
   display(c.name,c.icon,channelView(stationIndex,t))
 }else if(name==='confirm'){
   const c=channels[pending.i]
   display('Hẹn giao hàng','📻',note(c.name+' · '+c.speaker)+
     '<p>Minh đáp “Mình sẽ hạ thùng xuống. Nhờ trại cử người đến bên tời nhé!”</p>'+
     row('📦','Gửi riêng cho '+c.name,reqText(pending.cargo))+
     (pending.reward?row('⚖️','Kéo lên',receipt(pending.reward)):note('Chuyến giúp đỡ này không đổi vật phẩm.'))+
     wide('Xác nhận và thả thùng','dispatch')+wide('Quay lại','channel',true))
 }else if(name==='guard'){
   display('Canh gác','🛡️',guardMenu())
 }else if(name==='diary'){
   display('Nhật ký của Minh',10,
    note('Ngày '+dayOf(g.life)+' · '+g.life.bond+' ♥ Miso · '+g.life.dogBond+' ♥ Bắp')+
    g.life.journal.map(([m,text])=>'<article><strong>'+dateText(m*60000-OFFSET)+' · '+clockText(m)+'</strong><p>'+text+'</p></article>').join(''))
 }else if(name==='profile'){
   display('Minh · Đỉnh An Yên',0,note('Ngày '+dayOf(g.life)+' · '+modes[g.mode])+
    needs()+(!indoors&&harvestRoute(g.plots).length?wide('Thu hoạch hết · '+harvestRoute(g.plots).length+' ô chín','harvestAll'):'')+'<p>Minh vẫn đói và mệt dần khi bạn vắng mặt. Ngủ hoặc nghỉ để hồi sức. Chỉ bạn mới có thể đánh thức Minh.</p>'+
    row('🔥','Lò sưởi · '+g.life.wood+' củi',warm(g.life)?'Ấm đến '+clockText(g.life.fire):'Đã tắt',btn('Xem lò','hearth'))+
    wide('Nhật ký của Minh','diary')+wide('Hướng dẫn chơi','help',true))
 }else if(name==='install'){
  display(app.installed?'Ứng dụng':'Cài ứng dụng',12,installPanel())
 }else if(name==='settings'){
  const page=sheets.current(name)
  display('Cài đặt',12,page===0?appRow()+
    row('🔊','Hiệu ứng âm thanh','Tiếng chạm và thu hoạch',btn(pref.sound?'Đang bật':'Đang tắt','sound',pref.sound?'':'alt'))+
    row('🌬️','Âm thanh thiên nhiên','Gió núi, mưa và tiếng củi nổ',btn(pref.ambient?'Đang bật':'Đang tắt','ambient',pref.ambient?'':'alt'))+
    link(10,'Hướng dẫn chơi','help'):
   page===1?note(World.hardware()?'WebGL 2':'Chế độ tương thích')+
    '<div class="group">'+['Tiết kiệm','Cao','Siêu nét'].map((q,j)=>btn(q,'quality-'+j,pref.quality===j?'':'alt')).join('')+'</div>'+
    row('📊','Hiện FPS','P95 là mốc thời gian để vẽ xong 95% số khung hình gần nhất.',btn(pref.fps?'Đang bật':'Đang tắt','fps',pref.fps?'':'alt')):
    row(3,'Sa Pa · Lào Cai',air.label+' · '+air.clock,btn('Xem','weather','alt'))+
    row(11,'Nông trại',modes[g.mode],btn('Chọn','modes','alt'))+
    row(8,'Tiến độ',transient?'Trình duyệt đang chặn lưu dữ liệu.':'Tự lưu trên trình duyệt này',btn('Lưu','save')))
 }else if(name==='help'){
  display('Sổ tay nông trại',10,
  row(6,'Chạm vào cây đã chín','Mỗi ô cho 3 nông sản. Bấm Thu hết để Minh đi từng luống chín. Số trên liềm là số ô sẵn sàng thu hoạch.')+
  row(4,'Chạm ô trống để chọn hạt','Có 36 giống cây, cần từ 2 đến 21 ngày đủ ẩm. Đất khô thì cây ngừng lớn. Mỗi lần tưới hoặc mưa giữ ẩm 24 giờ.')+
  row(14,'Chạm vào chuồng hoặc vật nuôi','Chọn một trong bốn món cho gà hoặc bò. Sau 36 giờ với gà hoặc 24 giờ với bò, đến chuồng rồi bấm cất vào tủ lạnh.')+
  row('⏳','Thời gian thực','Đóng game vẫn tính thời gian. Minh tự làm xong việc ngắn. Khi đọc sách hoặc nghỉ ngơi, bấm Dừng để kết thúc. Khi Minh ngủ, chỉ nút Thức dậy mới đánh thức được Minh.')+
  row('❄️','Kho khô và tủ lạnh','Kho chứa ngũ cốc, bột, đậu khô, đường và len. Thực phẩm tươi và món đã làm vào tủ lạnh. Chạm tủ trong bếp hoặc chuyển ngăn ở Kho đồ.')+
  row(16,'Sổ công thức','Mở Kho đồ để tìm theo tên món hoặc nguyên liệu. Chạm Xem để biết cách kiếm từng nguyên liệu. Các món Đủ đồ có thể làm ngay nếu máy còn chỗ.')+
  row(12,'Vào nhà','Chạm nhà mái đỏ hoặc nút Vào nhà. Chạm giường để ngủ, radio để nghe tin, bếp để nấu, bàn để ăn.')+
  row(0,'Cuộc sống của Minh','Chạm nền đất để bước đi. Hái táo, câu cá ở hồ, gom củi và chơi cùng Miso và Bắp. Chạm ảnh Minh để xem mức no, sức lực và niềm vui.')+
  row('📦','Chia sẻ đồ ăn','Chạm tời bên mép đá. Chọn tối đa 6 món rồi thả xuống. Nhóm tới đầu tiên mang thùng về. Theo dõi tại tời hoặc đọc nhật ký để biết ai nhận được.')+
  row('📻','Radio của các trại','Chọn tần số để nghe câu chuyện, xem đề nghị và gửi hàng cho đúng trại. Đọc nhật ký để xem hồi âm.')+
  row('🛡️','Canh gác','Chạm khiên để ngắm zombie hoặc xem nhóm Khăn Đỏ leo núi. Bẫy tự chặn chúng. Tại tời, chọn Đổi đạn hoặc Đổi súng trước khi thả thùng.')+
  row('🎣','Ngồi bên ao','Chạm cầu gỗ, đợi phao chìm rồi giật cần. Mở Kho đồ → Tiếp tế, sổ cá và tiện ích → Sổ câu cá để xem 12 loài và kỷ lục.')+
  row('🔭','Trên cao an toàn','Zombie đi dưới chân núi. Trong Sinh hoạt → Sinh tồn, chọn Quan sát để nhìn xuống hoặc Radio để kết nối với 5 trại.')+
  row('🐾','Chơi với thú cưng','Trong Sinh hoạt → Ngoài sân, chọn Miso hoặc Bắp. Minh có thể tung bóng, bắt tay, hướng dẫn Bắp xoay vòng hoặc chơi với Miso bằng len và lông vũ.')+
  row(11,'Điều khiển camera','Kéo để xoay và nghiêng. Chụm hai ngón để thu phóng, kéo hai ngón để di chuyển. Chạm la bàn để trở về.')+wide('Về ruộng','center'))
 }else if(name==='weather'){
  display('Sa Pa · Lào Cai',3,note(air.date+' · Mùa '+seasons[air.season].toLowerCase()+' · '+air.clock+' (UTC+7)')+
    row(air.icon,air.label,'Thời tiết mô phỏng theo mùa và từng giờ, kể cả khi vắng mặt.')+
    row('🌄','Bình minh '+air.sunrise+' · Hoàng hôn '+air.sunset,'Ước tính theo ngày trong năm tại Sa Pa.')+
    '<p>Đồng hồ chạy theo giờ Việt Nam. Trời mưa tự tưới cây, kể cả khi bạn đóng trò chơi.</p>'+wide('Xong','close'))
 }else if(name==='modes'){
  display('Nông trại',11,'<p>Ba bản lưu riêng trên thiết bị này đều theo giờ thực. Các vườn cũ được giữ nguyên đồ đạc.</p>'+
    modes.map((label,i)=>row(12,label,i===g.mode?'Đang ở đây':read(i,null)?'Đã lưu':'Vườn mới',btn(i===g.mode?'Đang chơi':'Mở','mode-'+i,'',i===g.mode))).join(''))
 }else if(name==='seed'){
  if(panel!=='seed')seedTab=0
  const types=seedTab?seeds.filter(id=>seedGroups[groups[seedTab]].includes(id)):seeds
  const filters='<div class="seedFilters">'+groups.map((label,k)=>btn(label,'family-'+k,k===seedTab?'':'alt')).join('')+'</div>'
  display('Chọn hạt giống',4,note(selected>=0?'Ô đất '+(selected+1)+' · Chạm hạt để gieo vào ô này':g.plots.every(Boolean)?'Đã trồng đủ 12 ô · Thu hoạch để gieo thêm':g.plots.filter(p=>!p).length+' ô trống · Chọn hạt để gieo hàng loạt')+
  filters+'<div class="seedTray">'+types.map(i=>tile(itemIcon(i),items[i][0],remaining(items[i][2]*DAY),'plant-'+i)).join('')+'</div>'+
  '<small>Mỗi ô cho 3 nông sản. Tưới một lần giữ ẩm 24 giờ.</small>')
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
  const all=locations.concat(scenicOverlooks)
  const places=ids=>grid(ids.map(i=>tile(all[i][4],all[i][0],all[i][5],'loc-'+i)).join(''))
  display('Bản đồ',11,page===0?campMap()+caseLink()+sheets.fold('camps','Hoạt động của năm trại',campList):
   page===1?link('🛡️','Xem vòng bẫy','rim',perimeter.length+' bẫy')+
     link('⚡','Trạm thủy điện','hydro','Xem guồng')+
     places([0,1,2,3,4,5,6,7,15])+link(11,'Trở về góc nhìn ban đầu','center'):
   places(scenicOverlooks.map((_,i)=>i+locations.length))+
     sheets.fold('valley','Các điểm dưới chân núi',()=>places([8,9,10,11,12,13,14]))+
     link(11,'Trở về góc nhìn ban đầu','center'))
 }else if(name==='activities'){
  const page=sheets.current(name)
  const choices=activities[page].map(([ic,label,code])=>tile(ic,code==='drop'&&g.drop?'Theo dõi':label,'',code)).join('')
  const extra=page===0?link('⚡','Bảng điện và công tắc đèn','power'):
    page===1?link('📷','Ngắm cảnh · Ẩn giao diện','photo'):link(11,'Bản đồ năm trại','map')
  display('Sinh hoạt',13,'<div class="activities">'+choices+'</div>'+extra)
 }else if(name==='feed'||name==='forage'){
   const h=herds[herdIndex]
   display(h.name,h.model?'itemPet'+herdIndex:h.icon,name==='feed'?mealChoices(h):
     feedGuide(herdIndex,feedId)+wide('Chọn món khác','feed',true))
 }else if(name==='animals'){
   const barn=sheets.current(name)===1
   const ids=barn?barnIds:[0,1,pondId]
   display('Đàn vật nuôi',14,ids.map(i=>animalCard(i,t,true)).join('')+
     (barn?link(14,'Thăm chuồng mái đỏ','visitBarn'):link('🦆','Xem vịt bơi ở hồ','watchDuck'))+
     link(8,'Xem kho đồ','bag'))
 }else if(name==='herd'||name==='confirmMeat'){
   const i=herdIndex,h=herds[i],f=g.flocks[i],egg=h.hatch
   if(name==='confirmMeat'){
     display('Làm thịt 1 '+h.kind+'?',h.model?'itemPet'+i:h.icon,
       note('Còn '+(f.adults-1)+' con trưởng thành và '+f.young.length+' con non')+
       '<p>Minh sẽ cất '+h.portions+' phần thịt '+h.kind+' vào tủ lạnh. Sau khi làm xong sẽ không thể đưa con vật này về đàn.</p>'+
       wide('Xác nhận làm thịt','butcher-'+i)+wide('Giữ lại','herd-'+i,true))
   }else{
     const birth=egg?'Trong tủ lạnh có '+g.inv[h.item]+' '+items[h.item][0].toLowerCase()+'. Mỗi ổ ấp một trứng trong '+egg+' ngày.':
       'Cho ăn để bắt đầu lứa mới. Sau '+h.birth+' ngày sẽ sinh '+(h.litter??1)+' con non.'
     const product=h.item==null?'Mỗi bữa cách nhau '+remaining(h.hours*HOUR)+'.':h.amount+' '+items[h.item][0].toLowerCase()+' sau '+remaining(h.hours*HOUR)+'.'
     display(h.name,h.model?'itemPet'+i:h.icon,animalCard(i,t)+note(flockText(i,t))+
       '<p>'+product+' '+birth+' Con non lớn sau '+h.grow+' ngày.</p>'+
       (f.young.length?note('Con tiếp theo trưởng thành sau '+remaining(f.young[0]-t)+'<br>'+appointment(f.young[0])):'')+
       (egg?btn(f.due?'Đang ấp trứng':'Ấp 1 trứng','incubate-'+i,'wide',!!f.due||!g.inv[h.item]):'')+
       btn('Làm thịt 1 '+h.kind+' · +'+h.portions+' phần','prepareMeat','wide alt',f.adults<=2)+
       '<small>Giữ lại một cặp bố mẹ. Chỉ dùng con trưởng thành để làm thịt.</small>'+
       (i===pondId?wide('Xem vịt bơi','watchDuck',true):i>=2?wide('Thăm chuồng mái đỏ','visitBarn',true):'')+
       wide('Xem tất cả các đàn','animals',true))
   }
 }else if(name==='fruit'){
   display('Vườn táo','🍎',note(g.fruit>t?'Táo sẽ chín sau '+remaining(g.fruit-t)+'<br>'+appointment(g.fruit):'Táo đã chín đỏ!')+
   '<p>Mỗi lần hái được 3 quả. Lứa táo tiếp theo chín sau 14 ngày.</p>'+btn('Hái táo','pick','wide',g.fruit>t))
 }else if(name==='craft'){
   const power=meter(g)
   const j=focusMachine,q=g.queues[j],[machine,ic,recipes]=machines[j]
   const machineTabs='<div class="machineTabs">'+machines.map(([s,ic],k)=>{
     const jobs=g.queues[k],ready=jobs[0]?.end<=t
     return btn(s+(ready?' ✓':jobs.length?' · '+jobs.length:''),'station-'+k,j===k?'':'alt')
   }).join('')+'</div>'
   let jobs=q.map(({id,start,end},k)=>{
     let done=end<=t,wait=start>t
     return row(itemIcon(id),items[id][0],done?'Đã xong · Nhận vào '+storageFor(id):g.power.cut?'Chờ điện · '+remaining(power.wait):wait?'Chờ máy · '+remaining(start-t):('Đang chạy · '+remaining(end-t)+progress((t-start)/(end-start))),!k&&done?btn('Nhận','collect-'+j):'')
   }).join('')
   const readyToCook=i=>available(g,recipeNeeds(g,i))
   const readyCount=recipes.filter(readyToCook).length
   const choices=[...recipes].sort((a,b)=>Number(readyToCook(b))-Number(readyToCook(a)))
   const limit=4
   const entry=choices.slice(0,limit).map(i=>recipeRow(i)).join('')+
     (choices.length>limit?sheets.fold('machine'+j,'Xem thêm '+(choices.length-limit)+' công thức',()=>choices.slice(limit).map(i=>recipeRow(i)).join('')):'')
   display(machine,ic,machineTabs+btn('Sổ công thức ('+crafts.length+')','cookbook','wide libraryBtn')+
     note(machineWatts[j]+' W · '+(g.power.cut?'Chờ sạc '+remaining(power.wait):'Pin '+Math.floor(power.wh)+' Wh')+'<br>Hàng chờ '+q.length+'/2 · '+(q.length?'Đã trừ nguyên liệu':'Máy đang rảnh'))+jobs+
     '<h2>'+readyCount+'/'+recipes.length+' công thức đủ nguyên liệu</h2><small>Hiện có / cần dùng · Chạm món để xem chi tiết</small>'+entry+
     sheets.fold('kitchen','Máy và nguyên liệu',()=>link('⚙️','Đến chỗ máy','see-'+j)+link(17,'Dùng bữa','meal')+link(8,'Kho nguyên liệu','bag')+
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
   const tabs=switcher('Nơi cất đồ',['Kho khô · '+total(dry),'Tủ lạnh · '+total(fresh)],Number(cold),['bag','fridge'])
   const item=i=>'<li><button data-a="'+(recipeIndex.has(i)&&!ingredients.has(i)?'detail-'+recipeIndex.get(i):'uses-'+i)+'">'+
     icon(itemIcon(i))+'<span>'+items[i][0]+'</span><b>×'+g.inv[i]+'</b></button></li>'
   const rows=(cold?fresh:dry).filter(x=>x.count).map(x=>'<h2>'+x.label+' · '+x.count+'</h2><ul class="stock">'+x.ids.map(item).join('')+'</ul>').join('')
   const info=cold?(g.power.cut?link('⚡','Xem bảng điện','power','Mất điện'):link(17,'Dùng bữa','meal',meter(g).fridge+' W · Đang lạnh')):
     link(8,'Vào nhà kho','warehouse',g.life.wood+' củi')
   const extra=()=>link(13,'Sổ câu cá','fishbook',fishCount(g)+' con')+
     link('🛡️','Canh gác','guard',guardStock())+
     link('📦',labelDrop(),'drop')+link(4,'Chọn hạt giống','seed')+(cold&&!g.power.cut?'':link(17,'Dùng bữa','meal'))
   display('Kho đồ',8,tabs+info+
     '<div class="bagActions">'+btn(icon(16)+'Nấu ăn','station-3')+btn('Sổ công thức ('+crafts.length+')','cookbook','alt')+'</div>'+
     sheets.fold('stock','Tiếp tế, sổ cá và tiện ích',extra)+
     (rows?'<small class="cookTotal">Chạm vào nguyên liệu để tìm món.</small>'+rows:
       note(cold?'Thịt, cá, trứng, sữa, rau quả và món đã làm sẽ được cất ở đây.':'Chưa có đồ khô. Thu hoạch lúa hoặc đậu để cất vào kho.')))
 }else if(name==='drop'){
   display('Ròng rọc tiếp tế','📦',packingList())
 }
 if(!title||stale)return
 if(sections[name])body=switcher(title,sections[name],sheets.current(name))+body
 $('incoming').hidden=true
 if(indoors&&['channel','confirm'].includes(panel)&&!['channel','confirm'].includes(name))World.depart()
 let content=$('content'),scroll=keep?content.scrollTop:0
 if(keep&&panel===name&&body===show.previous&&$('title').textContent===title)return
 const browsing=['detail','cookbook'].includes(name)
 $('searchBox').hidden=name!=='cookbook'
 if(name==='cookbook')syncKeyboard()
 if(!browsing)cookPath.length=0
 if(panel!==name&&!keep){
   if(['bag','fridge'].includes(name)&&['bag','fridge'].includes(panel))backPanel=backPanel==='activities'||backPanel==='animals'?backPanel:''
   else if(name==='animals'&&panel==='herd')backPanel=''
   else if(['activities','bag','fridge','map','settings','animals','herd','radio'].includes(panel))backPanel=panel
   if(name===backPanel)backPanel=''
 }
 $('back').hidden=!cookPath.length&&!backPanel
 show.previous=body
 panel=name;$('veil').dataset.panel=name;$('title').textContent=title;$('headingIcon').innerHTML=icon(ico);content.innerHTML=body;$('veil').hidden=false;$('hud').inert=true;content.scrollTop=scroll
 document.querySelector('.close').hidden=false
 World.markPlot(name==='plot'?selected:-1)
 if(name==='plot')placeCard(true)
}
const locations=[['Vườn rau',.31,2.14,1.64,4,'Gieo và thu hoạch'],['Nhà của Minh',0,0,1,12,'Vào trong nhà'],['Chuồng trại',-5.98,2.41,2.11,14,'Gà và bò sữa'],['Cối xay',4.16,-5.29,1.89,'🌾','Xay bột mì'],['Hồ trên núi',6.67,.87,1.98,13,'Câu cá'],['Chuồng mái đỏ',-.31,-6.438,1.86,8,'Heo, cừu, ngỗng, cút'],['Vườn cây',-7.47,-1.52,1.874,'🍎','Hái táo và nhặt củi'],['Góc bếp',2.152,-2.433,1.653,16,'Lò, máy trộn, nồi'],['Suối giữa rừng',1,11.96,1.269,'🌊','Ba cầu gỗ'],['Vực đá',-20,5.38,1.469,'⛰️','Vách núi phía tây'],['Rừng thông',19.1,15.378,1.376,'🌲','Sườn núi phía đông'],
 ['Thềm đất đỏ',-12.3,18.9,1.037,'🪨','Đường đèo phía tây'],['Đồng lau',12.5,19.3,1.067,'🌾','Lối lên Hồ Sương'],
 ['Đồi cỏ',.4,22.49,1.12,'🌿','Lối mòn đi về phía nam'],['Xe khách bỏ lại',...bus,1.971,'🚌','Bên đèo đất đỏ'],['Nhà kho',storeX,storeZ,2,8,'Sau hồ, cạnh cối xay']]
function switchMode(m){
 save()
 if(stale)return
 sheets.reset()
 restoreMode(g,m,read(m,null))
 pref.mode=m;active=true;weatherKey=''
 tool='harvest'
 scene(false,true,true);update();time();toast(modes[m])
 deliveryTick(true)
 if(g.drop?.phase==='loading')delivery()
 else if(g.life.activity)resumeActivity()
}
function setTool(k){
 tool=k;playing=true;mainUI()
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
function garden(key,fields,crop=seed){
 const field=fields[0],id=g.plots[field]?.id??crop
 const title=({sow:'Gieo ',water:'Tưới ',reap:'Thu hoạch '})[key]+(fields.length>1?fields.length+' ô':items[id][0].toLowerCase())
 routine(key,false,{field,fields,id,title,...(fields.length>1?{tour:true,done:0}:{})})
}
function tap(a,i,x,y){
 if(!stale&&active&&!panel&&outing==='hydro'&&a==='hydro')return show('power')
 if(!stale&&active&&!panel&&outing==='warehouse'&&a==='shelf'){
   shelfIndex=i;return show('shelf')
 }
 if(!stale&&active&&!panel&&!outing&&a==='duck'){herdIndex=pondId;return show('herd')}
 if(!stale&&active&&outing==='barn'&&a==='stall'){
   leave()
   herdIndex=i
   return show('herd')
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
 else if(a){if(a==='craft')focusMachine=0;openArea(a)}
 else if(playing){playing=false;mainUI()}
 else toast('Chạm cây để thu hoạch hoặc ô đất để gieo hạt')
}
function act(code,el){
 let [a,num]=code.split('-'),i=Number(num),t=now()
 if(a==='refresh'){location.reload();return}
 if(stale||!active&&a!=='mode')return
 ping()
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
   if(anchor)$('content').scrollTop+=anchor.getBoundingClientRect().top-y
   return
 }
 if(a==='power')return show('power')
 if(panel==='power'&&a==='close')return close()
 if(['promise','dispatch','listen','answer','recall'].includes(a)&&!useRadio(g,true,t))
   return toast('Radio đang chờ điện · '+remaining(meter(g).wait))
 if(outing){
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
   if(outing==='pond'&&a==='duckPanel'){leave();herdIndex=pondId;return show('herd')}
   if(outing==='barn'&&a==='choosePen'){leave();sheets.select('animals',1);return show('animals')}
   if(outing==='rim'){
     if(a==='rim')return surveyRim()
     if(a==='rimNext')return surveyRim((rimIndex+1)%perimeter.length)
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
   if(a==='gather'&&World.atWork()&&canGather(g,t)){
     const id=g.life.activity.id,n=milk(g,id,t)
     leave();ping(true);return toast('Đã cất '+n+' '+items[6+id][0].toLowerCase()+' vào tủ lạnh')
   }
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
 if(a==='chapter')return beginChapter(i)
 if(a==='ending')return beginChapter(4,3)
 if(a==='casebook')return show('casebook')
 if(a==='call')return tune(i)
 if(a==='promise'&&panel==='channel'){
   pending=request(g,stationIndex,num,t)
   if(!pending||pending.done||g.drop||!available(g,pending.cargo))return show('channel',true)
   return show('confirm')
 }
 if(a==='dispatch'&&panel==='confirm'&&pending){
   if(!dispatch(g,pending.i,pending.kind,pending.day,t)){
     show('channel');return toast('Đề nghị đã đổi hoặc thiếu hàng. Hãy xem lại.')
   }
   pending=null;update();if(!stale)travel(false,delivery)
   return
 }
 if(a==='rim')return travel(false,()=>surveyRim())
 if(a==='cliff'&&!g.guard.raid)return show('guard')
 if(a==='cliff'||a==='hunt')return startWatch(a==='cliff'?'raider':'zombie')
 if(a==='deal'&&panel==='drop'){deal=num;return show('drop',true)}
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
 if(a==='herd'){herdIndex=i;return show('herd')}
 if(a==='feed'&&panel==='forage')return show('feed')
 if((a==='ration'||a==='forage')&&['feed','forage'].includes(panel)){
   const id=herdIndex,h=herds[id]
   syncFlocks(g,t)
   if(!h.foods.includes(i)||g.animals[id])return show('animals')
   if(a==='forage'||g.inv[i]<h.qty){feedId=i;grow(g,t);return show('forage')}
   return routine(id>1?'barnFeed':id?'feedCow':'feedHen',false,{id,food:i,title:'Cho '+h.name+' ăn '+items[i][0].toLowerCase()})
 }
 if(a==='seePlot'&&panel==='forage'&&g.plots[i]?.id===feedId)
   return travel(false,()=>World.go(...World.fields[i],2.44))
 if(a==='fodder'&&panel==='forage'){
   grow(g,t)
   const plan=feedPlot(g,herdIndex,feedId)
   if(!plan||plan.field!==i||code!=='fodder-'+i+'-'+plan.key||!eligiblePlot(g.plots[i],plan.key))
     return show('forage',true)
   playing=false
   return garden(plan.key,[i],feedId)
 }
 if(a==='prepareMeat'&&panel==='herd')return show('confirmMeat')
 if(a==='butcher'&&panel==='confirmMeat'&&i===herdIndex&&g.flocks[i].adults>2)
   return routine('butcher',false,{id:i,title:'Làm thịt · '+herds[i].name})
 if(a==='incubate'&&panel==='herd'&&i===herdIndex&&!g.flocks[i].due&&g.inv[herds[i].item])
   return routine('incubate',false,{id:i,title:'Ấp trứng · '+herds[i].name})
 if(a==='visitBarn')return travel(false,()=>{
   strip('barn','Chuồng mái đỏ','Chạm vào một đàn để chăm sóc',btn('Chọn đàn','choosePen')+btn('Ra sân','leave','alt'))
   World.visitBarn()
 })
 if(a==='camp')return openArea(code)
 if(a==='door'||a==='home')return travel(!indoors)
 if(a==='photo'){close();$('hud').hidden=true;$('unhide').hidden=false;return}
 if(a==='unhide'){$('hud').hidden=false;$('unhide').hidden=true;return}
 if(a==='eat')return routine('eat',true,{id:i,name:items[i][0]})
 if(a==='do'){
   const inside=withPet(num)?indoors:!['wood','watch'].includes(num)
   return routine(num,inside,num==='treat'?{treatId:+Object.keys(chooseFish(g,1)??{})[0]}:{})
 }
 if(a==='uses'&&i===152)return openArea('drop')
 if(a==='cookbook'||a==='uses')return openRecipe('cookbook',a==='uses'?i:null)
 if(a==='detail')return openRecipe('detail',i)
 if(a==='filter'||a==='recipesReset'){
   if(a==='recipesReset')$('findDish').value=''
   cookbookFilter=i||0;return show('cookbook')
 }
 if(a==='back'&&cookPath.length)return previousRecipe()
 if(a==='back'&&backPanel){
   const target=backPanel
   backPanel='';panel=''
   return show(target)
 }
 if(a==='close'){close();return}
 if(a==='mode')return switchMode(i)
 if(a==='installNow')return installApp()
 if(a==='cacheRetry'){app.prepare();return show('install',true)}
 if(a==='updateApp'){save();if(!stale)app.update();return}
 if(a==='fps'){pref.fps=!pref.fps;World.showFPS(pref.fps);save();show('settings',true);return}
 if(a==='quality'){pref.quality=i;save();World.quality(i);show('settings',true);return}
 if(a==='station'){openArea(code);return}
 if(a==='see'){
   return travel(i>0,()=>World.go(machines[i][3],machines[i][4]-.41,i===0?1.84:2.019))
 }
 if(a==='sound'||a==='ambient'){pref[a]=!pref[a];unlock();syncAir();save();show('settings');return}
 if(a==='save'){save();toast(transient?'Trình duyệt đang chặn lưu dữ liệu':'Đã lưu trên thiết bị');return}
 if(a==='zoomIn'||a==='zoomOut'){World.magnify(a==='zoomIn'?1.18:.847);return}
 if(a==='homeView')return travel(false,()=>World.go())
 if(a==='resetcam'||a==='center'){close();World.go();return}
 if(a==='loc'){
   if(i===15)return visitStore()
   if(i===5)return act('visitBarn')
  const spot=locations[i]??scenicOverlooks[i-locations.length]
  if(!spot)return
  const [,x,z,f]=spot
  return travel(i===1||i===7,()=>{if(i>=8)World.overlook(x,z,f,...spot.slice(6));else if(i!==1)World.go(x,z,f)})
 }
 if(a==='family'&&panel==='seed'){seedTab=i;return show('seed')}
 if(a==='seed'){selected=-1;openArea('seed');return}
 if(a==='water'){
   close();setTool(a);return
 }
 if(a==='plant'){
   if(g.plots.every(Boolean))return toast('Vườn đã đầy. Hãy thu hoạch trước khi gieo.')
   const field=selected
   seed=i;selected=-1;close()
   if(field>=0){
     playing=false
     if(!g.plots[field])return garden('sow',[field])
     return
   }
   setTool('seed');return
 }
 if(a==='seedAll'||a==='waterAll'||a==='harvestAll'){
   const key=a==='seedAll'?'sow':a==='waterAll'?'water':'reap'
   grow(g,t)
   const fields=gardenRoute(g.plots,key)
   if(!fields.length)return toast(a==='seedAll'?'Hết ô trống':a==='waterAll'?'Không có cây cần tưới':'Chưa có cây chín')
   playing=false
   return garden(key,fields)
 }else if(a==='oneHarvest'||a==='oneWater'){
    const key=a==='oneWater'?'water':'reap'
    grow(g,t)
    if(panel!=='plot'||!eligiblePlot(g.plots[selected],key))return show('plot',true)
    close();playing=false;return garden(key,[selected])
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
   if(!g.animals[i]){herdIndex=i;return show('feed')}
   if(h.item!=null&&g.animals[i]<=t)return routine(i>1?'barnCollect':i?'milk':'eggs',false,{id:i,title:h.verb+' · '+h.name})
   return
 }else if(a==='make'){
    if(syncPower(g,t).cut)return toast('Chờ thủy điện sạc pin · '+remaining(meter(g).wait))
    const k=station(i)
    if(k<0||g.queues[k].length>=2||!available(g,recipeNeeds(g,i)))return toast('Kiểm tra nguyên liệu và hàng chờ.')
    return routine('cook',k!==0,{recipe:i,title:machines[k][0]+' · '+items[crafts[i][0]][0],id:k,machine:k})
 }else if(a==='collect'){
    const id=g.queues[i][0]?.id
    if(id==null||g.queues[i][0].end>t)return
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
 if(e.key==='Escape'&&['shelf','power'].includes(panel))return close()
 if(outing==='warehouse'&&e.key!=='Escape')return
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
  if(['power','fridge','radio','channel','confirm','guard','map','animals','herd','feed','forage','craft','plot','fruit','watch','hearth','sofa','meal','pet','dog','profile','bed','wash','wood','book'].includes(panel)&&!document.querySelector('#content button:active'))show(panel,true)
 },500)
}catch(err){console.error(err);$('loading').innerHTML='<b>Chưa mở được nông trại</b><p>Hãy tải lại trên trình duyệt hỗ trợ WebAssembly.</p><button class="btn" onclick="location.reload()">Tải lại</button>'}
