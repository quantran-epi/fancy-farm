// One readout for the whole panel. Keep the four switches available even
// while inspecting the breakdown or recovering from a flat battery.
import {capacityWh,hydroWatts,restartWh,lighting,powerSummary,nextLightsOff} from './power.js'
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

export function powerControls(p,m,t,devices,sheets,hydro){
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
   sheets.fold('devices','Thiết bị · '+(m.draw-lamps)+' W',()=>'<div class="consumers">'+
     devices.map(([name,w])=>'<div>'+name+'<b>'+w+' W</b></div>').join('')+'</div>'+hydro)+
   sheets.fold('energy','Điện hôm nay · '+whText(m.today),()=>'<div class="powerGuide">'+
     '<b>Pin còn '+whText(m.wh)+' / '+capacityWh+' Wh</b>'+
     '<p>W là công suất. Khi nhà dùng nhiều hơn guồng phát, pin sẽ bù phần thiếu.</p>'+
     '<p>Wh là lượng điện. Tủ lạnh chạy ở 30 W trong 2 giờ dùng 60 Wh. Tổng điện hôm nay tính từ 0 giờ Việt Nam.</p>'+
     '<p>Khi pin cạn, các máy tạm dừng. Máy tự chạy lại khi pin đạt '+restartWh+' Wh.</p></div>')
}
