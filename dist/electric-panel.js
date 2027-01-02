import {sentries,posts} from './watch.js'
// One readout for the whole panel. Keep the four switches available even
// while inspecting the breakdown or recovering from a flat battery.
import {switchTurret,syncGuard} from './defense.js'
import {issueOrder,orders} from './outposts.js'
import {syncPower,switchBeam,cycleLight,switchAll,useRadio,beamWatts,turretWatts,securityLoad,capacityWh,hydroWatts,restartWh,lighting,powerSummary,nextLightsOff} from './power.js'
import {climate,remaining} from './climate.js'

export const percent=wh=>Math.floor(100*wh/capacityWh)
export const whText=n=>n.toFixed(1).replace('.',',')+' Wh'

export function powerReadout(m){
 const {mode,eta,flow}=powerSummary(m)
 const state={outage:'Mất điện',charging:'Đang sạc',balanced:'Pin ổn định',draining:'Đang dùng pin',full:'Đã sạc đầy'}[mode]
 const message={
   outage:'Máy tự chạy lại sau '+remaining(eta),
   charging:'Còn khoảng '+remaining(eta)+' để sạc đầy',
   draining:'Còn khoảng '+remaining(eta)+' nếu giữ mức dùng này',
   balanced:'Guồng nước vừa đủ cấp điện cho nhà',
   full:'Guồng nước đang cấp điện cho nhà'
 }[mode]
 return '<section class="battery '+mode+'" aria-label="Điện nhà Minh">'+
   '<div><strong>Pin '+percent(m.wh)+'%</strong><b>'+state+'</b></div>'+
   '<div class="chargeBar"><b style="width:'+100*m.wh/capacityWh+'%"></b></div>'+
   '<div class="powerFlow"><span>Phát<b>'+hydroWatts+' W</b></span><span>Đang dùng<b>'+m.draw+' W</b></span>'+
   '<span>'+flow+'<b>'+Math.abs(m.net)+' W</b></span></div>'+
   '<div class="estimate">'+message+'</div></section>'
}

export function beamControls(p,m,sheets){
 const {lamps}=securityLoad(p)
 return sheets.fold('beams','Đèn rọi · '+lamps.filter(Boolean).length+'/'+lamps.length+' sáng · '+m.spots+' W',()=>{
   const switches=sentries.map((id,i)=>{
     const on=p.spotlights[i]
     const label=!on?'Tắt':p.cut?'Chờ điện':lamps[i]?'Sáng · '+beamWatts+' W':'Tự bật lúc tối'
     return '<button class="circuit" role="switch" aria-checked="'+on+'" data-a="beam-'+i+'" '+(p.cut&&!on?'disabled':'')+'>'+
       '<span>'+posts[id]+'</span><small>'+label+'</small><i aria-hidden="true"></i></button>'
   }).join('')
   return '<div class="circuits">'+switches+'</div><div class="choices">'+
    '<button class="btn" data-a="beamsOn" '+(p.cut?'disabled':'')+'>Bật cả bốn</button>'+
    '<button class="btn alt" data-a="beamsOff">Tắt cả bốn</button></div>'+
    '<small class="dawn">Mỗi đèn '+beamWatts+' W. Tự tắt khi trời sáng. Đèn bạn tắt sẽ không tự bật lại.</small>'
 })
}
export function turretControls(p,m,sheets){
 const armed=p.turrets.filter(Boolean).length
 return sheets.fold('turrets','Súng máy · '+armed+'/'+p.turrets.length+' ụ bật · '+m.turret+' W',()=>{
   const switches=sentries.map((id,i)=>{
     const on=p.turrets[i],firing=m.turret&&p.turretRun?.index===i
     const label=!on?'Tắt':p.cut?'Chờ điện':firing?'Đang chạy · '+turretWatts+' W':'Xạ thủ trực'
     return '<button class="circuit" role="switch" aria-checked="'+on+'" data-a="turret-'+i+'" '+(p.cut&&!on?'disabled':'')+'>'+
       '<span>'+posts[id]+'</span><small>'+label+'</small><i aria-hidden="true"></i></button>'
   }).join('')
   return '<div class="circuits">'+switches+'</div><div class="choices">'+
    '<button class="btn" data-a="turretsOn" '+(p.cut?'disabled':'')+'>Bật cả bốn ụ</button>'+
    '<button class="btn alt" data-a="turretsOff">Tắt cả bốn ụ</button></div>'+
    '<small class="dawn">Mỗi ụ dùng '+turretWatts+' W khi xạ thủ bám mục tiêu và nhả đạn. Tự ngắt khi hết chu kỳ hoặc mất điện.</small>'
 })
}
export function lightingControls(p,m,t,sheets){
 const enabled=p.lights.filter(Boolean).length
 const lamps=m.lights.reduce((a,b)=>a+b,0)
 const group=(on)=>'<button class="btn '+(on?'':'alt')+'" data-a="'+(on?'allOn':'allOff')+'">'+(on?'Bật tất cả':'Tắt tất cả')+'</button>'
 const switches=lighting.map(([label],i)=>{
   const on=!!p.lights[i]
   return '<button class="circuit" role="switch" aria-checked="'+on+'" data-a="light-'+i+'" '+(p.cut&&!on?'disabled':'')+'>'+
    '<span>'+label+'</span><small>'+(p.cut&&on?'Chờ điện':on?'Bật · '+m.lights[i]+' W':'Tắt')+'</small><i aria-hidden="true"></i></button>'
 }).join('')
 const controls=(enabled<lighting.length&&!p.cut?group(true):'')+(enabled?group(false):'')
 return '<div class="lampGroup"><h2>Đèn · '+lamps+' W</h2>'+controls+'</div>'+
   '<div class="circuits">'+switches+'</div>'+
   '<small class="dawn">Tự tắt đèn lúc '+climate(nextLightsOff(t)).sunrise+'</small>'+
   beamControls(p,m,sheets)
}
export function powerControls(m,devices,sheets){
 const lamps=m.lights.reduce((a,b)=>a+b,0)
 return sheets.fold('devices','Thiết bị · '+(m.draw-lamps)+' W',()=>'<div class="consumers">'+
     devices.map(([name,w])=>'<div>'+name+'<b>'+w+' W</b></div>').join('')+'</div>')+
   sheets.fold('energy','Điện hôm nay · '+whText(m.today),()=>'<div class="powerGuide">'+
     '<b>Pin còn '+whText(m.wh)+' / '+capacityWh+' Wh</b>'+
     '<p>W là công suất. Khi nhà dùng nhiều hơn guồng phát, pin sẽ bù phần thiếu.</p>'+
     '<p>Wh là lượng điện. Tủ lạnh chạy ở 30 W trong 2 giờ dùng 60 Wh. Tổng điện hôm nay tính từ 0 giờ Việt Nam.</p>'+
     '<p>Khi pin cạn, các máy tạm dừng. Máy tự chạy lại khi pin đạt '+restartWh+' Wh.</p></div>')
}

export function kienOrder(g,code,t){
 const [key,n,k]=code.split('-'),i=Number(n),p=g.power
 if(key==='postOrder'){
   if(!useRadio(g,true,t))return 'Bộ đàm mất điện, thưa lão đại.'
   syncGuard(g,t)
   return issueOrder(g,i,Number(k),t)?'Rõ, lão đại. M'+(i+1)+' nhận lệnh '+orders[Number(k)][0].toLowerCase()+'.':'Lệnh trạm không đổi, thưa lão đại.'
 }
 let ok,on,label
 if(key==='defense'){
   syncGuard(g,t);syncPower(g,t)
   on=!p.defense;ok=!on||!p.cut
   if(ok)p.defense=on
   label='lưới điện'
 }else if(key==='light'){
   ok=cycleLight(g,i,t);on=p.lights[i];label='đèn '+lighting[i]?.[0].toLowerCase()
 }else if(key==='allOn'||key==='allOff'){
   on=key==='allOn';ok=switchAll(g,on,t);label='tất cả đèn trong khuôn viên'
 }else if(['beam','beamsOn','beamsOff','turret','turretsOn','turretsOff'].includes(key)){
   const beam=key.startsWith('beam'),one=key==='beam'||key==='turret'
   on=one?!(beam?p.spotlights:p.turrets)[i]:key.endsWith('On')
   ok=(beam?switchBeam:switchTurret)(g,one?i:null,on,t)
   label=(one?'':'cả bốn ')+(beam?'đèn rọi':'ụ súng')+(one?' ở '+posts[sentries[i]]:'')
 }else return
 return ok?'Rõ, lão đại. Đã '+(on?'bật ':'tắt ')+label+'.':'Chưa làm được, lão đại. Xin chờ pin sạc lại.'
}
