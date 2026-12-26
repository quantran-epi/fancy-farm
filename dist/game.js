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
const g=migrate(read(pref.mode,null)??start(pref.mode))
pref.quality??=1;World.quality(pref.quality)
let focusMachine=0
let panel='',tool='harvest',seed=0,selected=-1,sky=0,playing=false,fishing=null,weatherKey='',toastTimer,ctx,currentLevel=g.level,active=true
function save(){write(g.mode,g);write('settings',pref)}
function ping(gain=false){
 if(!pref.sound)return
 try{
  ctx=ctx||new AudioContext();if(ctx.state==='suspended')ctx.resume()
  const tone=ctx.createOscillator(),vol=ctx.createGain(),t=ctx.currentTime
  tone.type='sine';tone.frequency.setValueAtTime(gain?465:315,t);tone.frequency.exponentialRampToValueAtTime(gain?1060:570,t+.087)
  vol.gain.setValueAtTime(.064,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.13);tone.connect(vol).connect(ctx.destination);tone.start();tone.stop(t+.14)
 }catch{}
}
function toast(msg){$('toast').innerHTML=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2280)}
function gain(text,x,y){
 ping(true);const el=document.createElement('div');el.className='gain';el.innerText=text;el.style.left=World.clamp(x,85,innerWidth-85)+'px';el.style.top=Math.max(128,y)+'px'
 document.body.append(el);setTimeout(()=>el.remove(),1150)
}
function close(){panel='';fishing=null;$('veil').hidden=true;$('hud').inert=false;$('content').innerHTML='';$('toast').hidden=true}
function mainUI(){
 $('coins').textContent=g.coins>=100000?Math.floor(g.coins/1000)+'k':fmt(g.coins);$('gems').textContent=fmt(g.gems)
 $('level').textContent=g.level;$('xpfill').style.width=g.xp/g.level+'%';$('xptxt').textContent=g.xp+' / '+g.level*100
 $('alert').hidden=!quests.some(([,key,n],i)=>!g.claimed[i]&&(g.counts[key]||0)>=n)&&!g.orders.some(i=>available(g,requests[i]))
 document.querySelectorAll('#tools button').forEach(el=>el.classList.toggle('active',el.dataset.a===tool))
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
function time(){
 const t=now(),diff=Math.max(0,t-g.started),d=new Date(t)
 let minutes=490+Math.floor(diff/1000)
 const day=1+Math.floor(minutes/1440)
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
 let status=$('status')
 status.hidden=!g.mode
 if(g.mode===1)status.innerText='Tự do · Miễn phí xây và trồng'
 if(g.mode===2){
   let n=seconds(g.limit);status.textContent='Hội mùa  '+pad(Math.floor(n/60))+':'+pad(n%60)+'  ·  '+g.score+' điểm'
   if(!n&&!g.finished){gameover()}
 }
}
const progress=f=>'<div class="progressbar"><div style="width:'+Math.min(100,Math.max(0,100*f))+'%"></div></div>'
function show(name,keep=false){
 if(name.startsWith('station-')){focusMachine=Number(name.slice(8));name='craft'}
 if(name==='craft'&&!keep&&focusMachine>3)focusMachine=0
 let title='',ico=12,body='',t=now()
 const display=(s,i,html)=>{title=s;ico=i;body=html}
 const tabs=(a,b)=>'<div class="group">'+[a,b].map(([label,q])=>btn(label,q,name===q?'':'alt')).join('')+'</div>'
 let stock=()=>note(coin+fmt(g.coins)+' xu &nbsp; '+gem+fmt(g.gems))
 if(name==='profile'||name==='home'){
  display('Làng Nắng',0,note('Cấp '+g.level+' · '+g.xp+' / '+g.level*100+' XP · '+modes[g.mode])+
   row(12,'Ngôi làng của bạn',g.plots.length+' ô ruộng · '+(3+g.build.filter(Boolean).length)+' công trình',btn('Quản lý','village'))+
   row(10,'Đơn của hàng xóm',(g.counts.deliver||0)+' đơn đã giao',btn('Xem đơn','orders','alt'))+
   row(13,'Hội mùa','Kỷ lục cá nhân · '+pref.record+' điểm',btn('Chế độ','modes','alt'))+
   wide('Hướng dẫn chơi','help',true))
 }else if(name==='settings'){
  display('Cài đặt',12,row('🔊','Hiệu ứng âm thanh','Tiếng chạm và nhận thưởng',btn(pref.sound?'Đang bật':'Đang tắt','sound',pref.sound?'':'alt'))+
  '<h2>Hình ảnh · '+(World.hardware()?'WebGL 2':'Chế độ tương thích')+'</h2><div class="group">'+['Tiết kiệm','Cao','Siêu nét'].map((q,j)=>btn(q,'quality-'+j,pref.quality===j?'':'alt')).join('')+'</div>'+
  row(3,'Đồng hồ và thời tiết',skies[sky]+' · '+$('time').textContent,btn('Thay đổi','weather','alt'))+
  row(11,'Chế độ chơi',modes[g.mode],btn('Chọn','modes','alt'))+row(8,'Tiến độ',transient?'Trình duyệt đang chặn lưu dữ liệu.':'Tự lưu trên trình duyệt này',btn('Lưu','save'))+wide('Hướng dẫn chơi','help',true))
 }else if(name==='help'){
  display('Sổ tay nông trại',10,
  row(6,'Chạm vào cây đã chín','Mỗi ô cho 3 nông sản. Chọn liềm để thu hoạch nhanh toàn bộ.')+
  row(4,'Chạm ô trống để chọn hạt','Chạm lại các ô trống để gieo cùng loại. Tưới nước giúp cây chín sớm hơn.')+
  row(14,'Chạm vào chuồng hoặc vật nuôi','Gà ăn lúa mì, bò ăn cà rốt. Thu trứng và sữa để nấu ăn.')+
  row(12,'Khám phá làng','Chạm cối xay để chế biến, cây táo để hái quả, hòm thư để giao đơn và sông để câu cá.')+
  row(11,'Điều khiển camera','Kéo để xoay và nghiêng. Chụm hai ngón để thu phóng, kéo hai ngón để di chuyển. Trên máy tính dùng con lăn và kéo chuột phải. Chạm la bàn để trở về.')+wide('Về ruộng','center'))
 }else if(name==='weather'){
  const choose=(key,labels)=>'<div class="group">'+labels.map((n,i)=>btn(n,key+'-'+i,i===pref[key]?'':'alt')).join('')+'</div>'
  display('Trời và đất',3,note($('day').textContent+' · '+$('time').textContent+' · '+skies[sky])+
   '<h2>Thời gian</h2>'+choose('clock',['Giờ làng','Giờ máy','Ban ngày','Hoàng hôn','Ban đêm'])+
   '<p>Ở giờ làng, mỗi giây trôi qua một phút. Giờ máy dùng đồng hồ trên thiết bị.</p><h2>Thời tiết</h2>'+choose('weather',['Tự đổi','Nắng','Mây','Mưa'])+
   '<p>Trời mưa tự tưới mọi ô đang trồng. Khi tự đổi, thời tiết thay đổi theo chu kỳ trong làng.</p>'+wide('Xong','close'))
 }else if(name==='modes'){
  display('Chế độ chơi',11,'<p>Mỗi chế độ có tiến độ riêng. Bạn có thể quay lại bất cứ lúc nào.</p>'+[
   ['Làng quê','Xây làng, bán nông sản, nhận đơn và lên cấp.',12],
   ['Tự do','Xây và gieo miễn phí. Cây lớn nhanh hơn 5 lần.',7],
   ['Hội mùa','Ghi điểm XP trong 3 phút. Đồng hồ vẫn chạy khi rời chế độ. Kỷ lục '+pref.record+' điểm.',13]
  ].map(([s,b,ic],i)=>row(ic,s,b,btn(i===g.mode&&!g.finished?'Đang chơi':i===2?'Vào hội':'Vào chơi','mode-'+i,'',i===g.mode&&!g.finished))).join(''))
 }else if(name==='end'){
  display('Hết giờ hội mùa',13,note(g.score+' điểm · Kỷ lục '+pref.record)+'<p>Bạn đã thu hoạch '+(g.counts.harvest||0)+' ô ruộng và giao '+(g.counts.deliver||0)+' đơn trong lượt này.</p>'+wide('Chơi lại','mode-2')+wide('Trở về Làng quê','mode-0',true))
 }else if(name==='seed'){
  display('Chọn hạt giống',4,note(coin+fmt(g.coins)+' xu · '+g.plots.filter(p=>!p).length+' ô trống')+
  grid(items.slice(0,6).map(([s,ic,pr,c,sec],i)=>tile(ic,s,(g.mode===1?'Miễn phí':coin+' '+c)+' · '+Math.ceil(sec*speed(g))+' giây','plant-'+i)).join(''))+
  '<small>'+(selected>=0?'Chọn một loại để gieo ngay vào ô đã chạm.':'Chọn hạt rồi chạm vào ô trống để gieo.')+'</small>')
 }else if(name==='plot'){
   const p=g.plots[selected];if(!p){close();return}
   display(items[p.id][0],items[p.id][1],note(seconds(p.end)?'Còn '+seconds(p.end)+' giây · '+(p.wet?'Đã tưới':'Đất khô'):'Đã chín!')+
    (seconds(p.end)?(!p.wet?wide('Tưới ngay','oneWater'):'')+wide(gem+' 1 · Chín ngay','fast',true):wide('Thu hoạch','oneHarvest')))
 }else if(name==='map'){
  display('Bản đồ làng',11,grid(locations.slice(0,9).map(([n,x,z,s,ic,txt],i)=>tile(ic,n,txt,'loc-'+i)).join(''))+wide('Trở về góc nhìn ban đầu','center',true))
 }else if(name==='activities'||name==='village'){
  display(name==='village'?'Quản lý làng':'Hoạt động',name==='village'?12:13,
  grid([[14,'Chăn nuôi','Thu trứng và sữa','animals'],[13,'Câu cá','Thử tài kéo cần','fish'],['🍞','Chế biến','4 máy · 8 món','craft'],['🍎','Vườn táo','Hái quả','fruit'],[10,'Đơn hàng','Giao cho dân làng','orders'],[7,'Xây dựng','Phát triển làng','build']].map(a=>tile(...a)).join(''))+
  wide('Đổi chế độ chơi','modes',true))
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
     '<h2>Công thức · Trong kho / Cần dùng</h2>'+entry+wide('Xem máy tại làng','see-'+j)+wide('Kho nguyên liệu','bag',true))
 }else if(name==='shop'||name==='bag'){
   let shop=name==='shop'
   let rows=items.map(([s,ic],i)=>g.inv[i]?row(ic,s+' × '+g.inv[i],price(g,i)+' xu / món',shop?btn('Bán 1','sell-'+i,'alt')+btn('Bán hết','all-'+i):''):'').join('')
   display(shop?'Chợ nông sản':'Kho đồ',shop?9:8,stock()+tabs(['Kho đồ','bag'],['Bán tại chợ','shop'])+(rows||note('Kho trống. Ra ruộng thu hoạch nhé!'))+
   (shop?wide('Đơn hàng của dân làng','orders',true):wide('Chế biến nông sản','craft'))+wide('Chọn hạt giống','seed',true))
 }else if(name==='build'){
   let full=g.plots.length>=18
   display('Xây dựng',7,stock()+row('🌱','Thêm 2 ô đất',g.plots.length+' / 18 ô đã mở',btn(full?'Đã đủ':g.mode===1?'Mở':coin+' 150','buy-4','',full))+
   structures.map(([n,ic,c,desc],i)=>row(ic,n,desc,g.build[i]?btn('Đến xem','visit-'+i,'alt'):btn(g.mode===1?'Xây':coin+' '+c,'buy-'+i))).join(''))
 }else if(name==='quests'||name==='orders'){
   let orders=name==='orders'
   display(orders?'Đơn hàng':'Nhiệm vụ',10,tabs(['Nhiệm vụ','quests'],['Đơn hàng','orders'])+(orders?
     g.orders.map((r,i)=>row(['👵','👨‍🌾','👩','👴','👩‍🍳','🧒','👨','👩‍🌾'][r%8],villagers[r%8]+' · '+reward(requests[r])+' xu',reqText(requests[r],true),btn('Giao','deliver-'+i,'',!available(g,requests[r])))).join('')+'<p>Giao mỗi đơn còn nhận 18 XP và 1 kim cương.</p>':
     quests.map(([n,key,q,c,d,ic],i)=>row(ic,n,Math.min(q,g.counts[key]||0)+'/'+q+' · '+c+' xu · '+d+' '+gem,btn(g.claimed[i]?'Đã nhận':'Nhận','claim-'+i,'',g.claimed[i]||!(g.counts[key]>=q)))).join('')))
 }else if(name==='gems'||name==='coins'){
   const today=new Date().toDateString()
   display('Quà và đổi xu',name==='gems'?2:1,stock()+row(2,'Quà hằng ngày','Nhận 5 kim cương mỗi ngày.',btn(g.gift===today?'Đã nhận':'Mở quà','gift','',g.gift===today))+
    row(1,'Thêm 200 xu','Đổi 4 kim cương trong game.',btn('Đổi xu','exchange','alt',g.gems<4))+wide('Làm nhiệm vụ','quests'))
 }else if(name==='fish'){
   display('Câu cá ven sông',13,'<p>Thả câu rồi kéo cần khi vạch đỏ nằm trong vùng xanh. Bạn có thể thử lại miễn phí.</p>'+
   '<div class="track"><div class="zone" id="zone" style="left:38%"></div><div class="hook" id="hook" style="left:1%"></div></div>'+
   '<div id="fishText">'+note('Trong kho có '+g.inv[9]+' cá sông')+'</div>'+wide('Thả câu','cast'))
 }
 if(!title)return
 let content=$('content'),scroll=keep?content.scrollTop:0
 if(name!=='fish')fishing=null
 if(keep&&panel===name&&body===show.previous&&$('title').textContent===title)return
 show.previous=body
 panel=name;$('title').textContent=title;$('headingIcon').innerHTML=icon(ico);content.innerHTML=body;$('veil').hidden=false;$('hud').inert=true;content.scrollTop=scroll
 document.querySelector('.close').hidden=name==='end'
}
const locations=[['Nông trại',.31,2.14,1.45,4,'Gieo và thu hoạch'],['Nhà chính',-5.52,-4.27,1.72,12,'Hồ sơ và quản lý'],['Chuồng trại',-5.98,2.41,1.76,14,'Gà và bò sữa'],['Cối xay',4.16,-5.29,1.54,'🌾','Xay bột mì'],['Cầu gỗ',8.49,0,1.64,13,'Câu cá'],['Chợ phiên',-9.38,-2.46,1.6,9,'Bán nông sản'],['Vườn cây',-8.08,-4.98,1.55,'🍎','Thu táo'],['Hòm thư',-3.085,-2.334,1.81,10,'Giao đơn hàng'],['Xưởng chế biến',14.99,-.4,1.21,'⚙️','Lò, máy trộn, nồi']]
function switchMode(m){
 save()
 let data=read(m,null)
 if(!data||data.finished||m===2&&data.limit<=now())data=start(m)
 Object.assign(g,migrate(data),{finished:false});pref.mode=m;active=true;weatherKey='';currentLevel=g.level
 close();playing=false;tool='harvest';selected=-1;World.go();update(true);time();toast('Chế độ '+modes[m])
}
function gameover(){
 g.finished=true;active=false;pref.record=Math.max(pref.record,g.score);save();show('end')
}
function setTool(k){
 tool=k;playing=true;mainUI()
}
function clickPlot(i,x=innerWidth/2,y=innerHeight/2){
 let p=g.plots[i]
 if(!p){
   if(tool!=='seed'||!playing){selected=i;show('seed');return}
   if(!plant(g,i,seed))return toast('Thiếu xu. Bán nông sản tại chợ nhé!')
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
 if(panel||!active)return
 if(a==='plot')clickPlot(i,x,y)
 else if(a){if(a==='craft')focusMachine=0;show(a)}
 else if(playing){playing=false;mainUI()}
 else toast('Chạm cây để thu hoạch hoặc ô đất để gieo hạt')
}
function fishingLoop(){
 if(!fishing||panel!=='fish')return
 fishing.pos=50-48*Math.cos((performance.now()-fishing.start)*.0036)
 $('hook').style.left=fishing.pos+'%'
 requestAnimationFrame(fishingLoop)
}
function act(code,el){
 let [a,num]=code.split('-'),i=Number(num),msg='',rebuild=false,t=now()
 if(g.mode===2&&g.limit<=t&&!g.finished)return gameover()
 if(!active&&a!=='mode')return
 ping()
 if(a==='close'){close();return}
 if(a==='mode')return switchMode(i)
 if(a==='weather'||a==='clock'){
   if(!isNaN(i)){pref[a]=i;time();save()}
   show('weather');return
 }
 if(a==='quality'){pref.quality=i;save();World.quality(i);show('settings',true);return}
 if(a==='station'){focusMachine=i;show('craft');return}
 if(a==='see'){
   close();World.go(machines[i][3],machines[i][4],i===0?1.51:2.12);return
 }
 if(a==='sound'){pref.sound=!pref.sound;save();show('settings');return}
 if(a==='save'){save();toast(transient?'Trình duyệt đang chặn lưu dữ liệu':'Đã lưu trên thiết bị');return}
 if(a==='zoomIn'||a==='zoomOut'){World.magnify(a==='zoomIn'?1.18:.847);return}
 if(a==='resetcam'||a==='center'){close();World.go();return}
 if(a==='loc'||a==='visit'){
  let [x,z,f]=a==='loc'?locations[i].slice(1,4):[...structures[i].slice(4),1.44]
  close();World.go(x,z,f);return
 }
 if(a==='seed'){selected=-1;show('seed');return}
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
 }else if(a==='gift'){
    let today=new Date().toDateString();if(g.gift===today)return
    g.gift=today;g.gems+=5;msg='+5 kim cương'
 }else if(a==='exchange'){
    if(g.gems<4)return;g.gems-=4;g.coins+=200;msg='+200 xu'
 }else if(a==='sell'||a==='all'){
   const r=sell(g,i,a==='all'?g.inv[i]:1);if(!r)return
   msg='Đã bán! +'+r+' xu'
 }else if(a==='buy'){
   if(!buy(g,i))return toast('Cần thêm xu để xây dựng')
   close();rebuild=true
   if(i===4){World.go(.36,6.54,1.36);msg='Đã mở thêm 2 ô ruộng'}
   else {let [n,,,desc,x,z]=structures[i];World.go(x,z,1.36);msg='Đã xây '+n.toLowerCase()+'! '+desc}
 }else if(a==='pick'){
    if(g.fruit>t)return
    let n=g.build[1]?5:3;g.inv[8]+=n;g.fruit=t+60000*speed(g);earn(g,4,'apple');msg='Đã hái '+n+' quả táo'
 }else if(a==='animal'){
   if(!g.animals[i]){if(!feed(g,i))return toast('Chưa đủ thức ăn. Hãy thu hoạch thêm!');msg='Đã cho ăn'}
   else{let n=milk(g,i);if(!n)return;msg='+'+n+' '+items[i+6][0].toLowerCase()}
 }else if(a==='make'){
    if(!produce(g,i))return;msg='Đã đưa '+items[crafts[i][0]][0].toLowerCase()+' vào '+machines[station(i)][0].toLowerCase()
 }else if(a==='collect'){
    if(!collect(g,t,i))return;msg='Thành phẩm đã vào kho!'
 }else if(a==='cast'){
    if(!fishing){
      fishing={start:performance.now(),pos:2,zone:16+Math.random()*44}
      $('zone').style.left=fishing.zone+'%';el.textContent='Kéo cần!';$('fishText').innerHTML=note('Canh vạch đỏ vào vùng xanh')
      fishingLoop()
    }else{
      let win=fishing.pos>=fishing.zone&&fishing.pos<=fishing.zone+26
      if(win){g.inv[9]++;earn(g,8,'fish');update();ping(true)}
      $('fishText').innerHTML=note(win?'Câu được 1 cá sông! +8 XP':'Cá đã tuột mất. Thử lại nhé!')
      el.textContent='Thả câu lần nữa';fishing=null
    }
    return
 }else{show(a);return}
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
 if(e.key==='Escape')close()
 if(panel)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')World.swivel(e.key==='ArrowLeft'?-.137:.137)
 if(['+','=','-'].includes(e.key))World.magnify(e.key==='-'?.91:1.098)
})
window.addEventListener('pagehide',save)
try{
 await World.init(g,tap)
 $('hud').hidden=false;$('loading').hidden=true;mainUI();time();save()
 if(g.finished){active=false;show('end')}
 setInterval(()=>{
  if(!active)return
  time();World.sync()
  if(['animals','craft','plot','fruit'].includes(panel)&&!document.querySelector('#content button:active'))show(panel,true)
 },500)
}catch(err){console.error(err);$('loading').innerHTML='<b>Chưa mở được làng</b><p>Hãy tải lại trên trình duyệt hỗ trợ WebAssembly.</p><button class="btn" onclick="location.reload()">Tải lại</button>'}
