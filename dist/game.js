import {atmosphere} from './ambience.js'
import {camps,count,capacity,pack,release,advance} from './valley.js'
import {tick,dayOf,warm,fresh,meals,eat,enjoy,rituals,can,clockText} from './life.js'
import * as World from './world.js'
import {animalState,animalDuration,machines,migrate,duration,station,items,crafts,villagers,requests,structures,quests,modes,speed,start,earn,cost,price,available,reward,deliver,water,plant,harvest,produce,collect,feed,milk,claim,sell,buy} from './farm.js'
const $=s=>document.getElementById(s),fmt=n=>n.toLocaleString('vi-VN'),now=Date.now
const pad=n=>String(n).padStart(2,'0'),seconds=t=>Math.max(0,Math.ceil((t-now())/1000))
const icon=id=>typeof id==='number'?'<i aria-hidden="true" class="art i'+id+'"></i>':'<span class="emoji" aria-hidden="true">'+id+'</span>'
const coin=icon(1),gem=icon(2)
const btn=(label,a,extra='',disabled=false)=>'<button class="btn '+extra+'" data-a="'+a+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const row=(ico,name,desc,action='')=>'<div class="row">'+icon(ico)+'<div><strong>'+name+'</strong>'+(desc?'<small>'+desc+'</small>':'')+'</div>'+action+'</div>'
const note=s=>'<div class="note">'+s+'</div>',wide=(s,a,alt=false)=>btn(s,a,'wide'+(alt?' alt':''))
const tile=(ic,label,small,a)=>'<button class="tile" data-a="'+a+'">'+icon(ic)+'<strong>'+label+'</strong><small>'+small+'</small></button>'
const grid=html=>'<div class="grid">'+html+'</div>'
const reqText=(req,stock=false)=>Object.entries(req).map(([k,n])=>'<span style="color:'+(stock?(g.inv[k]>=n?'#438319':'#b0441a'):'inherit')+'">'+items[k][0]+' '+(stock?g.inv[k]+'/':'× ')+n+'</span>').join(' · ')
let transient=false
function read(key,fallback){try{return JSON.parse(localStorage.getItem('nang-v1-'+key))??fallback}catch{return fallback}}
function write(k,v){try{localStorage.setItem('nang-v1-'+k,JSON.stringify(v))}catch{transient=true}}
const pref=read('settings',{sound:true,clock:0,weather:0,mode:0,record:0})
const previous=read(pref.mode,null)
if(previous&&!previous.life){pref.clock=0;pref.weather=0}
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
let panel='',tool='harvest',seed=0,selected=-1,sky=0,playing=false,fishing=null,weatherKey='',toastTimer,ctx,currentLevel=g.level,active=true
let stale=false
function newerSave(){
 const copy=read(g.mode,null)
 return copy&&copy.revision&&(copy.revision!==g.revision)
}
function pauseOldTab(){
 if(stale)return
 if(outing)leave()
 stale=true;active=false;fishing=null
 $('hud').hidden=false;$('unhide').hidden=true
 $('veil').hidden=false;$('hud').inert=true
 $('title').textContent='Tiến độ mới ở thẻ khác'
 $('headingIcon').innerHTML=icon(8)
 $('content').innerHTML='<p>Thẻ này đã dừng lưu để bảo vệ nông trại. Mở lại bản vừa lưu để tiếp tục chơi tại đây.</p>'+wide('Mở bản mới nhất','refresh')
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
function close(){panel='';fishing=null;$('veil').hidden=true;$('hud').inert=false;$('content').innerHTML='';$('toast').hidden=true}
function mainUI(){
 $('coins').textContent=Math.round(g.life.hunger)+'%'
 $('gems').textContent=Math.round(g.life.rest)+'%'
 $('level').textContent=g.level;$('xpfill').style.width=g.xp/g.level+'%';$('xptxt').textContent=g.xp+' / '+g.level*100
 $('alert').hidden=!quests.some(([,key,n],i)=>!g.claimed[i]&&(g.counts[key]||0)>=n)&&!g.orders.some(i=>available(g,requests[i]))
 document.querySelectorAll('#tools button').forEach(el=>el.classList.toggle('active',!indoors&&el.dataset.a===tool))
 let quick=$('quick');quick.hidden=!playing
 if(playing){
   let action=tool==='water'?'waterAll':tool==='seed'?'seedAll':'harvestAll'
   quick.dataset.a=action
   quick.innerText=tool==='water'?'Tưới tất cả':tool==='seed'?items[seed][0]+' · Gieo hết':'Thu hoạch hết'
 }
 if(g.level>currentLevel)toast('Lên cấp '+g.level+'! +50 xu và 3 kim cương')
 currentLevel=g.level
}
function update(rebuild=false){
 save();World.sync(rebuild);mainUI()
}
const skies=['Nắng nhẹ','Nhiều mây','Mưa rào']
let lastTick=now(),lastSave=0
document.addEventListener('visibilitychange',()=>{lastTick=now();syncAir();if(document.hidden)save()})
function time(){
 const t=now(),d=new Date(t),l=g.life
 const lit=warm(l)
 if(!document.hidden)tick(g,Math.max(0,Math.min(5,(t-lastTick)/1000)))
 lastTick=t
 if(t-lastSave>10000){lastSave=t;save()}
 if(lit!==warm(l))World.sync(true)
 mainUI()
 const diff=Math.max(0,l.minutes-450)*1000
 let minutes=Math.floor(l.minutes)
 const day=dayOf(l)
 if(pref.clock===1)minutes=d.getHours()*60+d.getMinutes()
 if(pref.clock>1)minutes=[0,0,540,1065,1260][pref.clock]
 minutes=minutes%1440
 const hh=minutes/60
 const dusk=Math.max(0,1-Math.abs(hh-17.75)/1.75,1-Math.abs(hh-6.25)/1.75)
 const night=World.clamp(Math.max((6.25-hh)/1.34,(hh-18)/1.345),0,1)
 sky=pref.weather?pref.weather-1:[0,0,1,2,0,1,0,2][Math.floor(diff/112000)%8]
 $('day').textContent='Ngày '+day;$('time').textContent=pad(Math.floor(hh))+':'+pad(minutes%60)
 let key=[minutes,sky].join('/')
 if(key!==weatherKey){
  weatherKey=key;let glyph=$('sky');glyph.textContent=sky===2?'🌧️':sky===1?'☁️':night>.48?'🌙':''
  glyph.className=glyph.textContent?'weatherIcon':'art i3'
  document.body.classList.toggle('night',night>.37);document.body.classList.toggle('rain',sky===2)
  World.weather(night,sky,dusk)
 }
 if(sky===2&&g.plots.map((_,i)=>water(g,i,t,true)).some(Boolean))update()
 syncAir()
 let status=$('status')
 status.hidden=!g.mode
 if(g.mode===1)status.innerText='Tự do · Miễn phí xây và trồng'
 if(g.mode===2){
   let n=seconds(g.limit);status.textContent='Thu hoạch nhanh  '+pad(Math.floor(n/60))+':'+pad(n%60)+'  ·  '+g.score+' điểm'
   if(!n&&!g.finished){gameover()}
 }
}
const progress=f=>'<div class="progressbar"><div style="width:'+Math.min(100,Math.max(0,100*f))+'%"></div></div>'
const spots={
 bed:['Giường cạnh cửa sổ','🛏️',['sleep','nap'],'Ngủ đến sáng để hồi sức. Cây trồng, vật nuôi và các máy vẫn tiếp tục trong lúc ngủ.'],
 sofa:['Góc nghỉ ngơi','🛋️',['novel','nap','coffee','sleep'],'Gối mềm, chăn ấm và một cuốn sách còn đọc dở.'],
 hearth:['Lò sưởi','🔥',['flame','wood'],''],
 pet:['Miso','🐈',['pet','treat'],''],
 wood:['Gốc thông già','🌲',['wood'],'Mỗi ngày gom một bó cành rụng để giữ ấm căn nhà.'],
 book:['Kệ sách','📚',['novel'],'Một cuốn truyện kẹp giữa những sổ tay làm vườn.'],
 radio:['Radio sóng ngắn','📻',['radio'],'Trạm 7 · 87,6 MHz. Kết nối với những người sống sót ở sườn núi phía đông.'],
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
 const used=!fresh(l,key)&&!['sleep','flame','tidy'].includes(key)
 const reason=used?'Mai nhé':key==='flame'?(l.wood?'Đủ ấm':'Hết củi'):key==='coffee'?'Hết sữa':key==='treat'?'Hết cá':'Đã sạch'
 const hint=key==='coffee'?' · có '+g.inv[7]:key==='treat'?' · có '+g.inv[9]:''
 return row(ic,label,desc+hint,btn(can(g,key)?({sleep:'Đi ngủ',nap:'Nghỉ',novel:'Đọc',pet:'Vuốt ve',wood:'Gom củi',coffee:'Pha',radio:'Nghe',watch:'Xem',treat:'Cho ăn',flame:'Nhóm lửa',tidy:'Rửa'})[key]:reason,'do-'+key,'',!can(g,key)))
}
function corner(name){
 let [title,ic,keys,intro]=spots[name],l=g.life,after=''
 if(name==='hearth')intro='Còn '+l.wood+' củi · '+(warm(l)?'Lửa cháy đến '+clockText(l.fire)+'. Khi ấm, Minh thấy vui hơn.':'Lò đã nguội, thêm củi để sưởi ấm.')
 if(name==='pet')intro='Thân thiết '+l.bond+' ♥ · '+(l.bond>=9?'Miso cuộn tròn sát bên Minh.':l.bond>=4?'Miso nhận ra tiếng chân của Minh.':'Một chú mèo mướp vàng đi lạc đã chọn ở lại.')
 if(name==='wash')intro=l.cup||l.plate!=null?'Trên bàn còn '+[l.cup?'tách cà phê':'',l.plate!=null?'đĩa '+items[l.plate][0].toLowerCase():''].filter(Boolean).join(' và ')+'.':'Bát đĩa đã xếp gọn vào tủ.'
 if(name==='watch'){
   intro=World.population()+' zombie dưới chân núi. Vách đá dựng đứng giữ khu vườn an toàn.'
   after=wide(labelDrop(),'drop')+wide('Nhìn xuống thung lũng','loc-8',true)+'<h2>Những trại dưới núi</h2>'+campList()+wide('Trở về sân nhà','center',true)
 }
 if(name==='radio')after=wide('Trao đổi với trạm 7','orders')+wide('Gửi nông sản','shop',true)
 if(name==='pet')after=wide('Ra hồ câu cá','fish',true)
 if(name==='meal'){
   intro='No bụng '+Math.round(l.hunger)+'% · Sức lực '+Math.round(l.rest)+'%'
   const dishes=Object.keys(meals).reverse().filter(id=>g.inv[id]>0)
   after='<h2>Đồ ăn trong kho</h2>'+ (dishes.map(i=>row(items[i][1],items[i][0]+' × '+g.inv[i],'+'+meals[i]+' no bụng',btn(l.hunger>=99.5?'Đã no':[7,17,20].includes(+i)?'Uống':'Ăn','eat-'+i,'',l.hunger>=99.5))).join('')||note('Hái táo, thu rau hoặc nấu một món ở bếp.'))+wide('Mở bếp','station-3')+wide('Hái táo','fruit',true)
 }
 return [title,ic,note(intro)+keys.map(ritual).join('')+after]
}
function scene(inside,reset=true){
 close()
 if(inside!==indoors){
   document.body.classList.remove('asleep')
   indoors=inside;weatherKey='';playing=false;selected=-1
   document.body.classList.toggle('inside',inside)
   $('tools').innerHTML=inside?indoorTools:outdoorTools
   $('door').innerHTML=icon(inside?4:12)+'<span>'+(inside?'Ra vườn':'Vào nhà')+'</span>'
   World.enter(inside)
 }
 if(reset)World.go()
 mainUI()
}
const outdoorTools=$('tools').innerHTML
const indoorTools=[['station-3','Nấu ăn',16],['meal','Dùng bữa',17],['pet','Miso',18],['sofa','Thư giãn',19],['bag','Kho đồ',8]].map(([a,s,ic])=>'<button data-a="'+a+'">'+icon(ic)+'<span>'+s+'</span></button>').join('')
// The packed box belongs to the save. Walking, camera and rod animation
// are local to this view. A restored box never debits the pantry twice.
let cargo={},outing='',outingTime=0,biteAt=0
const labelDrop=()=>g.drop?'Theo dõi tiếp tế':'Thả đồ tiếp tế'
function campList(){
 return camps.map((c,i)=>row('⛺',c.name,c.work+' · Đã nhận '+(g.life.rescued?.[i]||0)+' phần',btn('Xem','camp-'+i,'alt'))).join('')
}
function packingList(){
 const n=count(cargo)
 const lines=items.map(([s,ic],i)=>{
   const v=cargo[i]||0
   if(!g.inv[i])return ''
   return row(ic,s,'Kho còn '+(g.inv[i]-v),'<span class="portion">'+btn('−','less-'+i,'alt',!v)+'<b>'+v+'</b>'+btn('+','more-'+i,'',n===capacity||v===g.inv[i])+'</span>')
 }).join('')
 const last=g.life.lastCamp
 return '<p>Chọn đồ từ kho của Minh. Cả 5 trại sẽ cử người đi lấy. Trại cần món đó sẽ lên đường sớm hơn.</p>'+
 (lines||note('Kho đang trống. Hái vài quả táo hoặc thu hoạch rau để chia sẻ nhé.'))+
 (last!=null?row('💌',camps[last].name,'“'+camps[last].thanks+'”',btn('Xem','camp-'+last,'alt')):'')+
 '<div class="packbar">'+btn('Thả thùng · '+n+'/'+capacity,'send','wide',!n)+'</div>'
}
function strip(kind,title,description,actions=''){
 outing=kind;outingTime=0
 $('outing').hidden=false;document.body.classList.add('outing')
 $('outing').innerHTML='<div aria-live="polite"><strong>'+title+'</strong><small>'+description+'</small></div><div class="choices">'+actions+'</div>'
}
function leave(){
 outing='';fishing=null;World.depart()
 $('outing').hidden=true;document.body.classList.remove('outing','crossing')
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
function startRest(kind){
 const fish=kind==='fish'
 strip('walk',fish?'Ra cầu câu':'Ra ghế ngắm cảnh',fish?'Minh đang đi vòng qua vườn rau':'Gió đang lên ở mép núi')
 World.journey(kind,()=>{
   if(outing!=='walk')return
   if(fish)return cast()
   strip('bench','Gió trên đỉnh núi','Đang hồi sức · '+Math.round(g.life.rest)+'%',btn('Đứng dậy','leave','alt'))
 })
}
function fishState(phase){
 fishing=phase;World.fishingPhase(phase)
 const bite=phase==='bite',done=['catch','miss'].includes(phase)
 const title={cast:'Đang thả câu…',wait:'Đợi phao chìm…',bite:'Cá cắn câu!',catch:'Câu được 1 cá hồ!',miss:'Cá tuột mất rồi'}[phase]
 strip('fish',title,'Cá trong kho · '+g.inv[9],(bite?btn('Giật cần','hook'):done?btn('Thả lại','recast'):'')+btn('Đứng dậy','leave','alt'))
}
function cast(){
 biteAt=2.4+Math.random()*3.39
 fishState('cast')
}
function scout(i){
 World.observe(i)
 const c=camps[i]
 strip('camp','Trại '+c.name,c.work+' · Cần '+c.likes.slice(0,3).map(j=>items[j][0].toLowerCase()).join(', '),
   btn('Trại khác','nextCamp-'+((i+1)%camps.length),'alt')+btn(labelDrop(),'supply')+btn('Về vườn','leave','alt'))
}
function follow(){
 const d=g.drop,c=camps[d?.winner??g.life.lastCamp]
 const info={
   lowering:['Đang hạ thùng',d&&reqText(d.cargo)],
   approach:['Thùng đã chạm đất','Các nhóm đang tìm đường qua bầy zombie'],
   pickup:[c?.name+' tới trước!','Đang tháo dây khỏi thùng'],
   return:['Trở về trại '+c?.name,'Đang mang '+(d?count(d.cargo):0)+' phần về lều'],
   home:['Trại '+c?.name+' đã nhận hàng',c?.thanks]
 }[d?.phase||'home']
 strip('follow',...info,(!d?btn('Thả thêm','supply'):'')+btn('Về vườn','leave','alt'))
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
 outingTime+=dt
 if(outing==='bench'){
   g.life.rest=Math.min(100,g.life.rest+dt*.629)
   g.life.joy=Math.min(100,g.life.joy+dt*.495)
   const n=Math.round(g.life.rest)
   $('outing').querySelector('small').textContent=n===100?'Đã nghỉ đủ · 100% sức lực':'Đang hồi sức · '+n+'%'
 }
 if(outing==='fish'){
   if(fishing==='cast'&&outingTime>.933)fishState('wait')
   if(fishing==='wait'&&outingTime>biteAt){fishState('bite');ping(true)}
   if(fishing==='bite'&&outingTime>2.382)fishState('miss')
 }
 // Bound the step size so a slow frame cannot take a runner through another.
 while(dt>0&&g.drop&&g.drop.phase!=='loading'){
   const step=Math.min(dt,1/30),event=advance(g,step);dt-=step
   if(!event)continue
   save()
   if(outing==='follow')follow()
   else if(event==='home'&&!panel)toast('💌 Trại '+camps[g.life.lastCamp].name+' đã nhận thùng. Xem nhật ký của Minh.')
   if(event==='home')ping(true)
 }
}

function openArea(a){
 if(a==='fish'||a==='bench')return travel(false,()=>startRest(a))
 if(a.startsWith('camp-'))return travel(false,()=>scout(+a.slice(5)))
 if(a==='drop'){
   if(g.drop)return travel(false,delivery)
   cargo={}
   return show(a)
 }
 if(['bed','hearth','meal','sofa','book','radio','wash'].includes(a)||a.startsWith('station-')&&a!=='station-0')return travel(true,()=>show(a))
 if(['watch','wood','animals','fish','fruit','build','seed','station-0'].includes(a))return travel(false,()=>show(a))
 show(a)
}

function show(name,keep=false){
 if(name.startsWith('station-')){focusMachine=Number(name.slice(8));name='craft'}
 if(name==='craft'&&!keep&&focusMachine>3)focusMachine=0
 let title='',ico=12,body='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 const tabs=(a,b)=>'<div class="group">'+[a,b].map(([label,q])=>btn(label,q,name===q?'':'alt')).join('')+'</div>'
 let stock=()=>note(coin+fmt(g.coins)+' xu &nbsp; '+gem+fmt(g.gems))
 if(spots[name]){
   display(...corner(name))
 }else if(name==='diary'){
   display('Nhật ký của Minh',10,
    tabs(['Nhật ký','diary'],['Cột mốc','quests'])+note('Ngày '+dayOf(g.life)+' · '+g.life.bond+' ♥ Miso')+
    g.life.journal.map(([m,text])=>'<article><strong>Ngày '+(1+Math.floor(m/1440))+' · '+clockText(m)+'</strong><p>'+text+'</p></article>').join(''))
 }else if(name==='profile'){
   display('Minh · Đỉnh An Yên',0,note('Cấp '+g.level+' · '+g.xp+' / '+g.level*100+' XP · '+modes[g.mode])+
    needs()+'<p>Khi cả ba chỉ số đạt 60%, Minh nhận thêm 20% XP, làm tròn xuống. Nếu mệt, bạn vẫn có thể làm mọi việc.</p>'+
    row('🔥','Lò sưởi · '+g.life.wood+' củi',warm(g.life)?'Ấm đến '+clockText(g.life.fire):'Đã tắt',btn('Xem lò','hearth'))+
    row(1,'Tiền tích trữ',fmt(g.coins)+' xu · '+fmt(g.gems)+' kim cương',btn('Đổi xu','gems','alt'))+
    wide('Nhật ký của Minh','diary')+wide('Hướng dẫn chơi','help',true))
 }else if(name==='settings'){
  display('Cài đặt',12,row('🔊','Hiệu ứng âm thanh','Tiếng chạm và nhận thưởng',btn(pref.sound?'Đang bật':'Đang tắt','sound',pref.sound?'':'alt'))+
  row('🌬️','Âm thanh thiên nhiên','Gió núi, mưa và tiếng củi nổ',btn(pref.ambient?'Đang bật':'Đang tắt','ambient',pref.ambient?'':'alt'))+
  '<h2>Hình ảnh · '+(World.hardware()?'WebGL 2':'Chế độ tương thích')+'</h2><div class="group">'+['Tiết kiệm','Cao','Siêu nét'].map((q,j)=>btn(q,'quality-'+j,pref.quality===j?'':'alt')).join('')+'</div>'+
  row(3,'Đồng hồ và thời tiết',skies[sky]+' · '+$('time').textContent,btn('Thay đổi','weather','alt'))+
  row(11,'Chế độ chơi',modes[g.mode],btn('Chọn','modes','alt'))+row(8,'Tiến độ',transient?'Trình duyệt đang chặn lưu dữ liệu.':'Tự lưu trên trình duyệt này',btn('Lưu','save'))+wide('Hướng dẫn chơi','help',true))
 }else if(name==='help'){
  display('Sổ tay nông trại',10,
  row(6,'Chạm vào cây đã chín','Mỗi ô cho 3 nông sản. Chọn liềm để thu hoạch nhanh toàn bộ.')+
  row(4,'Chạm ô trống để chọn hạt','Chạm lại các ô trống để gieo cùng loại. Tưới nước giúp cây chín sớm hơn.')+
  row(14,'Chạm vào chuồng hoặc vật nuôi','Gà ăn lúa mì, bò ăn cà rốt. Thu trứng và sữa để nấu ăn.')+
  row(12,'Vào nhà','Chạm nhà mái đỏ hoặc nút Vào nhà. Chạm giường để ngủ, radio để nghe tin, bếp để nấu, bàn để ăn.')+
  row(0,'Cuộc sống của Minh','Chạm nền đất để bước đi. Hái táo, câu cá ở hồ, gom củi và vuốt ve Miso. Chạm ảnh Minh để xem mức no, sức lực và niềm vui.')+
  row('📦','Chia sẻ đồ ăn','Chạm tời bên mép đá. Chọn tối đa 6 món rồi thả xuống. Nhóm tới đầu tiên mang thùng về. Theo dõi tại tời hoặc đọc nhật ký để biết ai nhận được.')+
  row('🎣','Ngồi bên ao','Chạm cầu gỗ, đợi phao chìm rồi giật cần. Chạm ghế cạnh tời để hóng gió và hồi sức.')+
  row('🔭','Trên cao an toàn','Zombie đi dưới chân núi. Trong Sinh hoạt, chọn Đài quan sát để nhìn xuống hoặc Radio để kết nối với trạm khác.')+
  row(11,'Điều khiển camera','Kéo để xoay và nghiêng. Chụm hai ngón để thu phóng, kéo hai ngón để di chuyển. Trên máy tính dùng con lăn và kéo chuột phải. Chạm la bàn để trở về.')+wide('Về ruộng','center'))
 }else if(name==='weather'){
  const choose=(key,labels)=>'<div class="group">'+labels.map((n,i)=>btn(n,key+'-'+i,i===pref[key]?'':'alt')).join('')+'</div>'
  display('Trời và đất',3,note($('day').textContent+' · '+$('time').textContent+' · '+skies[sky])+
   '<h2>Thời gian</h2>'+choose('clock',['Giờ trên núi','Giờ máy','Ban ngày','Hoàng hôn','Ban đêm'])+
   '<p>Mỗi giây chơi tương ứng một phút trên núi. Giờ máy và các buổi cố định chỉ đổi ánh sáng và đồng hồ hiển thị.</p><h2>Thời tiết</h2>'+choose('weather',['Tự đổi','Nắng','Mây','Mưa'])+
   '<p>Trời mưa tự tưới mọi ô đang trồng. Khi tự đổi, thời tiết thay đổi theo chu kỳ trên núi.</p>'+wide('Xong','close'))
 }else if(name==='modes'){
  display('Chế độ chơi',11,'<p>Mỗi chế độ có tiến độ riêng. Bạn có thể quay lại bất cứ lúc nào.</p>'+[
   ['Trên núi','Chăm vườn, nấu ăn và sinh tồn bình yên cùng Miso.',12],
   ['Tự do','Xây và gieo miễn phí. Cây lớn nhanh hơn 5 lần.',7],
   ['Thu hoạch nhanh','Ghi điểm XP trong 3 phút. Đồng hồ vẫn chạy khi rời chế độ. Kỷ lục '+pref.record+' điểm.',13]
  ].map(([s,b,ic],i)=>row(ic,s,b,btn(i===g.mode&&!g.finished?'Đang chơi':i===2?'Thử sức':'Vào chơi','mode-'+i,'',i===g.mode&&!g.finished))).join(''))
 }else if(name==='end'){
  display('Hết giờ lượt chơi',13,note(g.score+' điểm · Kỷ lục '+pref.record)+'<p>Bạn đã thu hoạch '+(g.counts.harvest||0)+' ô ruộng và giao '+(g.counts.deliver||0)+' đơn trong lượt này.</p>'+wide('Chơi lại','mode-2')+wide('Về nhà trên núi','mode-0',true))
 }else if(name==='seed'){
  display('Chọn hạt giống',4,note(coin+fmt(g.coins)+' xu · '+g.plots.filter(p=>!p).length+' ô trống')+
  grid(items.slice(0,6).map(([s,ic,pr,c,sec],i)=>tile(ic,s,(g.mode===1?'Miễn phí':coin+' '+c)+' · '+Math.ceil(sec*speed(g))+' giây','plant-'+i)).join(''))+
  '<small>'+(selected>=0?'Chọn một loại để gieo ngay vào ô đã chạm.':'Chọn hạt rồi chạm vào ô trống để gieo.')+'</small>')
 }else if(name==='plot'){
   const p=g.plots[selected];if(!p){close();return}
   display(items[p.id][0],items[p.id][1],note(seconds(p.end)?'Còn '+seconds(p.end)+' giây · '+(p.wet?'Đã tưới':'Đất khô'):'Đã chín!')+
    (seconds(p.end)?(!p.wet?wide('Tưới ngay','oneWater'):'')+wide(gem+' 1 · Chín ngay','fast',true):wide('Thu hoạch','oneHarvest')))
 }else if(name==='map'){
  display('Đỉnh An Yên',11,grid(locations.slice(0,9).map(([n,x,z,s,ic,txt],i)=>tile(ic,n,txt,'loc-'+i)).join(''))+'<h2>Các trại dưới chân núi</h2>'+campList()+wide('Trở về góc nhìn ban đầu','center',true))
 }else if(name==='activities'){
  display('Một ngày trên núi',13,grid([
    ['📦',labelDrop(),'Chia sẻ với 5 trại','drop'],['🌿','Ngồi hóng mát','Ghế bên vách núi','bench'],
    [16,'Vào bếp','Nấu và chế biến','station-3'],[17,'Dùng bữa','Ăn và pha cà phê','meal'],
    [14,'Chuồng trại','Trứng và sữa','animals'],[18,'Miso','Vuốt ve và cho ăn','pet'],
    [13,'Câu cá','Hồ trên núi','fish'],['🍎','Vườn táo','Hái quả','fruit'],
    ['🔥','Lò sưởi',g.life.wood+' củi','hearth'],[19,'Thư giãn','Đọc sách, ngủ','sofa'],
    ['📻','Radio','Nghe trạm 7','radio'],['🔭','Đài quan sát','Theo dõi zombie','watch'],
    [9,'Trao đổi','Bán nông sản','shop'],[7,'Nâng cấp','Vườn và kho','build'],
    [10,'Cột mốc','Nhận thưởng','quests'],['🫧','Dọn bếp','Rửa bát đĩa','wash'],
  ].map(a=>tile(...a)).join(''))+wide('Ngắm cảnh · Ẩn giao diện','photo',true))
 }else if(name==='animals'){
  display('Chuồng trại',14,[0,1].map(i=>{
    const {status,done,end,amount}=animalState(g,i,t)
    const ready=status==='ready',hungry=status==='hungry'
    const desc=hungry?'Đói · Cần 2 '+items[1-i][0].toLowerCase()+' (có '+g.inv[1-i]+')':ready?'Sẵn sàng thu '+amount+(i?' bình sữa':' trứng gà'):(status==='eating'?'Đang ăn':i?'Đang tạo sữa':'Đang đẻ trứng')+' · '+seconds(end)+' giây'
    return row(i?'🐮':14,i?'Bò Sữa':'Đàn gà Mơ',desc+(hungry?'<br>'+amount+(i?' bình sữa':' trứng gà')+' sau '+Math.ceil(animalDuration(g,i)/1000)+' giây':ready?'':progress(done)),btn(hungry?'Cho ăn':ready?'Thu ngay':Math.floor(done*100)+'%','animal-'+i,'',!hungry&&!ready))
   }).join('')+wide('Xem tại chuồng','loc-2')+wide('Xem kho đồ','bag',true))
 }else if(name==='fruit'){
   display('Vườn táo','🍎',note(g.fruit>t?'Táo sẽ chín sau '+seconds(g.fruit)+' giây':'Táo đã chín đỏ!')+
   '<p>Mỗi lần hái được '+(g.build[1]?5:3)+' quả. Cả vườn sẽ ra quả mới sau '+Math.ceil(60*speed(g))+' giây.</p>'+btn('Hái táo','pick','wide',g.fruit>t))
 }else if(name==='craft'){
   const j=focusMachine,q=g.queues[j],[machine,ic,recipes]=machines[j]
   const machineTabs='<div class="machineTabs">'+machines.map(([s,ic],k)=>{
     const jobs=g.queues[k],ready=jobs[0]?.end<=t
     return btn(s+(ready?' ✓':jobs.length?' · '+jobs.length:''),'station-'+k,j===k?'':'alt')
   }).join('')+'</div>'
   let jobs=q.map(({id,start,end},k)=>{
     let done=end<=t,wait=start>t
     return row(items[id][1],items[id][0],done?'Đã xong · Nhận vào kho':wait?'Chờ máy · '+seconds(start)+' giây':('Đang chạy · '+seconds(end)+' giây'+progress((t-start)/(end-start))),!k&&done?btn('Nhận','collect-'+j):'')
   }).join('')
   let entry=recipes.map(i=>{
     let [id,req]=crafts[i],enough=available(g,req)
     let label=enough?'Làm món':'Thiếu'
     if(id===16)label='Xay bột'
     const flour=!enough&&req[16]&&g.inv[16]<req[16]
     return row(items[id][1],items[id][0]+' · '+Math.ceil(duration(g,i)/1000)+'s',reqText(req,true),flour?btn('Xay bột','station-0','alt'):btn(q.length>=2?'Đã đủ':enough?label:'Thiếu', 'make-'+i,'',q.length>=2||!enough))
   }).join('')
   display(machine,ic,machineTabs+note('Hàng chờ '+q.length+'/2 · '+(q.length?'Đã trừ nguyên liệu':'Máy đang rảnh'))+jobs+
     '<h2>Công thức · Trong kho / Cần dùng</h2>'+entry+wide('Đến chỗ máy','see-'+j)+wide('Dùng bữa','meal')+wide('Kho nguyên liệu','bag',true))
 }else if(name==='shop'||name==='bag'){
   let shop=name==='shop'
   let rows=items.map(([s,ic],i)=>g.inv[i]?row(ic,s+' × '+g.inv[i],price(g,i)+' xu / món',shop?btn('Bán 1','sell-'+i,'alt')+btn('Bán hết','all-'+i):''):'').join('')
   display(shop?'Gửi hàng tới trạm 7':'Kho đồ',shop?9:8,stock()+wide(labelDrop(),'drop')+tabs(['Kho đồ','bag'],['Gửi đến trạm','shop'])+(rows||note('Kho trống. Ra ruộng thu hoạch nhé!'))+
   (shop?wide('Đơn hàng của trạm 7','orders',true):wide('Nấu ăn','station-3')+wide('Dùng bữa','meal',true))+wide('Chọn hạt giống','seed',true))
 }else if(name==='build'){
   let full=g.plots.length>=18
   display('Nâng cấp',7,stock()+row('🌱','Thêm 2 ô đất',g.plots.length+' / 18 ô đã mở',btn(full?'Đã đủ':g.mode===1?'Mở':coin+' 150','buy-4','',full))+
   structures.map(([n,ic,c,desc],i)=>row(ic,n,desc,g.build[i]?btn('Đến xem','visit-'+i,'alt'):btn(g.mode===1?'Nâng':coin+' '+c,'buy-'+i))).join(''))
 }else if(name==='quests'||name==='orders'){
   let orders=name==='orders'
   display(orders?'Đơn hàng':'Cột mốc',10,tabs(['Cột mốc','quests'],['Đơn hàng','orders'])+(orders?
     g.orders.map((r,i)=>row(['👵','👨‍🌾','👩','👴','👩‍🍳','🧒','👨','👩‍🌾'][r%8],villagers[r%8]+' · '+reward(requests[r])+' xu',reqText(requests[r],true),btn('Giao','deliver-'+i,'',!available(g,requests[r])))).join('')+'<p>Giao mỗi đơn còn nhận 18 XP và 1 kim cương.</p>':
     quests.map(([n,key,q,c,d,ic],i)=>row(ic,n,Math.min(q,g.counts[key]||0)+'/'+q+' · '+c+' xu · '+d+' '+gem,btn(g.claimed[i]?'Đã nhận':'Nhận','claim-'+i,'',g.claimed[i]||!(g.counts[key]>=q)))).join('')))
 }else if(name==='gems'||name==='coins'){
   display('Đổi xu',name==='gems'?2:1,stock()+
    row(1,'Thêm 200 xu','Đổi 4 kim cương trong game.',btn('Đổi xu','exchange','alt',g.gems<4))+wide('Làm nhiệm vụ','quests'))
 }else if(name==='drop'){
   display('Thả đồ tiếp tế','📦',packingList())
 }
 if(!title||stale)return
 let content=$('content'),scroll=keep?content.scrollTop:0
 if(keep&&panel===name&&body===show.previous&&$('title').textContent===title)return
 show.previous=body
 panel=name;$('title').textContent=title;$('headingIcon').innerHTML=icon(ico);content.innerHTML=body;$('veil').hidden=false;$('hud').inert=true;content.scrollTop=scroll
 document.querySelector('.close').hidden=name==='end'
}
const locations=[['Vườn rau',.31,2.14,1.64,4,'Gieo và thu hoạch'],['Nhà của Minh',0,0,1,12,'Vào trong nhà'],['Chuồng trại',-5.98,2.41,2.11,14,'Gà và bò sữa'],['Cối xay',4.16,-5.29,1.89,'🌾','Xay bột mì'],['Hồ trên núi',6.67,.87,1.98,13,'Câu cá'],['Nhà kho',-.31,-6.438,1.86,8,'Lương thực dự trữ'],['Vườn cây',-7.47,-1.52,1.874,'🍎','Hái táo và nhặt củi'],['Góc bếp',2.152,-2.433,1.653,16,'Lò, máy trộn, nồi'],['Dưới chân núi',3.48,12.373,1.81,'🔭','Quan sát zombie']]
function switchMode(m){
 save()
 let data=read(m,null)
 if(!data||data.finished||m===2&&data.limit<=now())data={...start(m),revision:data?.revision}
 Object.assign(g,migrate(data),{finished:false});pref.mode=m;active=true;weatherKey='';currentLevel=g.level
 scene(false);lastTick=now();playing=false;tool='harvest';selected=-1;World.go();update(true);time();toast('Chế độ '+modes[m]);if(g.drop?.phase==='loading')delivery()
}
function gameover(){
 if(outing)leave()
 $('hud').hidden=false;$('unhide').hidden=true
 g.finished=true;active=false;pref.record=Math.max(pref.record,g.score);save();show('end')
}
function setTool(k){
 tool=k;playing=true;mainUI()
}
function clickPlot(i,x=innerWidth/2,y=innerHeight/2){
 let p=g.plots[i]
 World.walkTo(.25,World.fields[i][1])
 if(!p){
   if(tool!=='seed'||!playing){selected=i;show('seed');return}
   if(!plant(g,i,seed))return toast('Thiếu xu. Gửi nông sản tới trạm 7 nhé!')
   if(sky===2)water(g,i,now(),true)
   gain('Đã gieo '+items[seed][0].toLowerCase(),x,y)
 }else if(harvest(g,i)){
   gain('+3 '+items[p.id][0].toLowerCase(),x,y)
 }else if(tool==='water'&&water(g,i)){
   gain('Đã tưới!',x,y)
 }else{
   selected=i;show('plot');return
 }
 update()
}
function tap(a,i,x,y){
 if(stale||panel||!active||$('hud').hidden)return
 if(a==='plot')clickPlot(i,x,y)
 else if(a==='home')travel(true)
 else if(a){if(a==='craft')focusMachine=0;openArea(a)}
 else if(playing){playing=false;mainUI()}
 else toast('Chạm cây để thu hoạch hoặc ô đất để gieo hạt')
}
function act(code,el){
 let [a,num]=code.split('-'),i=Number(num),msg='',rebuild=false,t=now()
 if(g.mode===2&&g.limit<=t&&!g.finished)return gameover()
 if(a==='refresh'){location.reload();return}
 if(stale||!active&&a!=='mode')return
 ping()
 if(outing){
   if(a==='zoomIn'||a==='zoomOut')return World.magnify(a==='zoomIn'?1.18:.847)
   if(a==='leave'&&outing!=='walk')return leave()
   if(a==='nextCamp'&&outing==='camp')return scout(i)
   if(a==='supply'&&['camp','follow'].includes(outing)){leave();return openArea('drop')}
   if(a==='recast'&&['catch','miss'].includes(fishing))return cast()
   if(a==='hook'&&fishing==='bite'){
     g.inv[9]++;earn(g,8,'fish');fishState('catch');update();ping(true)
   }
   return
 }
 if(a==='more'||a==='less'){
   if(panel!=='drop')return
   const n=(cargo[i]||0)+(a==='more'?1:-1)
   if(n<0||n>g.inv[i]||a==='more'&&count(cargo)>=capacity)return
   if(n)cargo[i]=n;else delete cargo[i]
   return show('drop',true)
 }
 if(a==='send'){
   if(panel!=='drop'||!pack(g,cargo))return
   cargo={};update();return travel(false,delivery)
 }
 if(a==='camp')return openArea(code)
 if(a==='door'||a==='home')return travel(!indoors)
 if(a==='photo'){close();$('hud').hidden=true;$('unhide').hidden=false;return}
 if(a==='unhide'){$('hud').hidden=false;$('unhide').hidden=true;return}
 if(a==='eat'){
    if(!eat(g,i,items[i][0]))return toast('Minh đã no rồi')
    scene(true,false);World.interact('eat');World.go(2.916,-.987,1.831)
    update(true);toast(items[i][0]+' · No bụng '+Math.round(g.life.hunger)+'%');return
 }
 if(a==='do'){
   const event=rituals[num],story=enjoy(g,num)
   if(!story)return
   if(num==='sleep'){pref.clock=0;document.body.classList.add('asleep');setTimeout(()=>document.body.classList.remove('asleep'),4500)}
   if(num==='pet'||num==='treat')scene(indoors,false)
   else scene(!['wood','watch'].includes(num),false)
   World.interact(num)
   const place={sleep:[-3.551,-3.295,1.753],watch:[1.189,8.933,1.684],flame:[-3.595,.65,1.621],coffee:[2.916,-.987,1.831],novel:[-2.471,1.331,1.674],radio:[-2.241,1.469,1.825],wood:[-6.287,-2.414,1.647],tidy:[3.724,-.361,1.508],nap:[-2.57,1.541,1.424],pet:indoors?[.225,2.953,1.687]:[.338,3.96,2.382]}
   World.go(...(place[num==='treat'?'pet':num]||[]))
   update(true);time()
   if(num==='watch')return toast('Chạm tời bên ghế gỗ để thả đồ tiếp tế cho các trại.')
   if(['radio','novel'].includes(num)){
     show('diary')
     $('title').textContent=num==='radio'?'Trạm 7 · 87,6 MHz':'Trang sách hôm nay'
     $('content').innerHTML='<article><p>'+story+'</p></article>'+note(event[2])+(num==='radio'?wide('Xem đơn hàng','orders',true):'')+wide('Gấp sổ lại','close')
   }else toast(story)
   return
 }
 if(a==='close'){close();return}
 if(a==='mode')return switchMode(i)
 if(a==='weather'||a==='clock'){
   if(!isNaN(i)){pref[a]=i;time();save()}
   show('weather');return
 }
 if(a==='quality'){pref.quality=i;save();World.quality(i);show('settings',true);return}
 if(a==='station'){openArea(code);return}
 if(a==='see'){
   return travel(i>0,()=>World.go(machines[i][3],machines[i][4]-.41,i===0?1.84:2.019))
 }
 if(a==='sound'||a==='ambient'){pref[a]=!pref[a];unlock();syncAir();save();show('settings');return}
 if(a==='save'){save();toast(transient?'Trình duyệt đang chặn lưu dữ liệu':'Đã lưu trên thiết bị');return}
 if(a==='zoomIn'||a==='zoomOut'){World.magnify(a==='zoomIn'?1.18:.847);return}
 if(a==='resetcam'||a==='center'){close();World.go();return}
 if(a==='loc'||a==='visit'){
  let [x,z,f]=a==='loc'?locations[i].slice(1,4):[...structures[i].slice(4),1.44]
  return travel(a==='loc'&&(i===1||i===7),()=>{if(a!=='loc'||i!==1)World.go(x,z,f)})
 }
 if(a==='seed'){selected=-1;openArea('seed');return}
 if(a==='water'||a==='harvest'){
   close();setTool(a);return
 }
 if(a==='plant'){
   seed=i;close();setTool('seed')
   if(selected>=0&&!g.plots[selected])clickPlot(selected)
   else toast('Chạm vào ô trống để gieo '+items[seed][0].toLowerCase())
   selected=-1;return
 }
 if(a==='seedAll'||a==='waterAll'||a==='harvestAll'){
   let count=0
   for(let j=0;j<g.plots.length;j++){
     if(a==='seedAll'?plant(g,j,seed,t):a==='waterAll'?water(g,j,t):harvest(g,j,t))count++
   }
   if(!count)return toast(a==='seedAll'?g.plots.every(Boolean)?'Hết ô trống':'Không đủ xu':a==='waterAll'?'Không có cây cần tưới':'Chưa có cây chín')
   msg=(a==='seedAll'?'Đã gieo ':a==='waterAll'?'Đã tưới ':'Đã thu hoạch ')+count+' ô';playing=false
 }else if(a==='fast'){
   let p=g.plots[selected]
   if(!p||p.end<=t)return show('plot')
   if(g.gems<1)return toast('Cần 1 kim cương')
   g.gems--;p.end=t;msg='Cây đã chín!'
 }else if(a==='oneHarvest'||a==='oneWater'){
    close();if(a==='oneWater')setTool('water');clickPlot(selected);return
 }else if(a==='claim'){
   if(!claim(g,i))return
   msg='+'+quests[i][3]+' xu · +'+quests[i][4]+' kim cương'
 }else if(a==='deliver'){
   let r=deliver(g,i);if(!r)return;msg='Đã giao! +'+r+' xu và 1 kim cương'
 }else if(a==='exchange'){
    if(g.gems<4)return;g.gems-=4;g.coins+=200;msg='+200 xu'
 }else if(a==='sell'||a==='all'){
   const r=sell(g,i,a==='all'?g.inv[i]:1);if(!r)return
   msg='Đã bán! +'+r+' xu'
 }else if(a==='buy'){
   if(!buy(g,i))return toast('Cần thêm xu để xây dựng')
   close();rebuild=true
   if(i===4){World.go(.36,2.38,1.36);msg='Đã mở thêm 2 ô ruộng'}
   else {let [n,,,desc,x,z]=structures[i];World.go(x,z,1.36);msg='Đã nâng cấp '+n.toLowerCase()+'! '+desc}
 }else if(a==='pick'){
    if(g.fruit>t)return
    World.interact('fruit')
    let n=g.build[1]?5:3;g.inv[8]+=n;g.fruit=t+60000*speed(g);earn(g,4,'apple');msg='Đã hái '+n+' quả táo'
 }else if(a==='animal'){
   World.interact('animals')
   if(!g.animals[i]){if(!feed(g,i))return toast('Chưa đủ thức ăn. Hãy thu hoạch thêm!');msg='Đã cho ăn'}
   else{let n=milk(g,i);if(!n)return;msg='+'+n+' '+items[i+6][0].toLowerCase()}
 }else if(a==='make'){
    if(!produce(g,i))return
    World.walkTo(machines[station(i)][3],indoors?-2.05:-2.28);msg='Đã đưa '+items[crafts[i][0]][0].toLowerCase()+' vào '+machines[station(i)][0].toLowerCase()
 }else if(a==='collect'){
    if(!collect(g,t,i))return;msg='Thành phẩm đã vào kho!'
 }else{openArea(a);return}
 if(msg){toast(msg);ping(true)}
 update(rebuild)
 if(panel)show(panel,true)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-a]')
 if(el&&!el.disabled)act(el.dataset.a,el)
 else if(e.target===$('veil')&&active)close()
})
window.addEventListener('keydown',e=>{
 if(!active)return
 if(e.key==='Escape'&&outing){if(outing!=='walk')leave();return}
 if(e.key==='Escape'){close();$('unhide').hidden=true;$('hud').hidden=false}
 if(panel)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')World.swivel(e.key==='ArrowLeft'?-.137:.137)
 if(['+','=','-'].includes(e.key))World.magnify(e.key==='-'?.91:1.098)
})
window.addEventListener('pagehide',save)
try{
 await World.init(g,tap,frame)
 $('hud').hidden=false;$('loading').hidden=true;mainUI();time();save()
 if(g.finished){active=false;show('end')}
 else if(g.drop?.phase==='loading')delivery()
 setInterval(()=>{
  if(!active||stale||document.hidden)return
  time();World.sync()
  if(['animals','craft','plot','fruit','watch','hearth','sofa','meal','pet','profile','bed','radio','wash','wood','book'].includes(panel)&&!document.querySelector('#content button:active'))show(panel,true)
 },500)
}catch(err){console.error(err);$('loading').innerHTML='<b>Chưa mở được nông trại</b><p>Hãy tải lại trên trình duyệt hỗ trợ WebAssembly.</p><button class="btn" onclick="location.reload()">Tải lại</button>'}
