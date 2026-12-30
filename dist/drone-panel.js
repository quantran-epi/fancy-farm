import {hangar,airspace,airPosition,batteryPercent,returnReserve,liftTime,magazine,chargeWatts,flightTime} from './flight.js'

const accents=['#ffbd3a','#51dfdf','#ff7962']
const timer=ms=>{
 const n=Math.ceil(ms/1000)
 return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
}
function insignia(id){
 return '<svg aria-hidden="true" viewBox="0 0 52 52" fill="none" stroke="#e8f3de" stroke-width="3">'+
   '<path d="M12 12L40 40M12 40L40 12"/>'+[12,40].flatMap(x=>[12,40].map(y=>'<circle cx="'+x+'" cy="'+y+'" r="8" stroke-width="2"/><circle cx="'+x+'" cy="'+y+'" r="2" stroke="'+accents[id]+'"/>')).join('')+
   '<rect x="19" y="15" width="14" height="22" rx="5" fill="'+accents[id]+'" stroke="#193232" stroke-width="2"/><path d="M22 22h8" stroke="#193232"/></svg>'
}
export function fleetPanel(g,btn){
 const fleet=g.fleet,f=fleet.flight,busy=g.life.activity||g.drop?.phase==='loading'
 return (busy?'<p>Minh đang bận. Hãy kết thúc việc hiện tại trước khi bay.</p>':'')+
   hangar.map(({name},id)=>{
     const ms=fleet.battery[id],live=id===f?.id,low=ms<=returnReserve+liftTime
     const status=live?(f.dockAt?'Đang về':'Đang bay'):ms<flightTime?(g.power.cut?'Chờ điện':'Đang sạc'):'Đủ pin'
     return '<article class="airCard">'+insignia(id)+'<div><b>'+name+'</b><small>'+status+' · '+batteryPercent(ms)+'% · '+timer(ms)+'</small>'+
       '<i><span style="width:'+batteryPercent(ms)+'%"></span></i></div>'+
       btn(live?'Lái tiếp':low?'Pin yếu':'Cất cánh',live?'resumeAir':'takeoff-'+id,'',busy||!live&&(low||!!f))+'</article>'
   }).join('')+
   '<p><b>Đội drone trên mái kho</b> · '+fleet.sorties.reduce((a,b)=>a+b,0)+' chuyến · Đã chặn '+(g.guard.stops.recon||0)+' kẻ đột nhập.</p>'+
   '<p>Bay từng chiếc. Mỗi chuyến mang '+Math.min(magazine,g.guard.armory.rounds)+' viên từ kho. Khi bật tự vệ, drone chỉ bắn kẻ đang vượt sông tấn công đồi ở gần. Đạn thừa trả lại khi hạ cánh.</p>'+
   '<p>Tự về khi còn 30 giây pin, kể cả lúc đóng game. Mỗi đế đang sạc dùng '+chargeWatts+' W điện nhà Minh.</p>'+
   '<p>Dùng cần trái để bay, vuốt để nhìn, chụm để thu phóng hoặc chạm Bản đồ để chọn điểm đến.</p>'+
   '<p>WASD bay · Mũi tên xoay · Q/E hạ/nâng · V đổi camera · M bản đồ · Phím cách đứng yên · R về kho.</p>'
}
const key=(a,label,title=label)=>'<button id="'+a+'" data-a="'+a+'" title="'+title+'">'+label+'</button>'
export function flightHUD(f){
 return '<div class="airBar" style="--accent:'+accents[f.id]+'">'+insignia(f.id)+
   '<div><b>'+hangar[f.id].name+'</b> <span id="airState"></span><div id="airInfo"></div></div>'+
   '<div id="airCell"></div></div>'+
   '<div class="airCross"></div><div class="airLens">'+key('airUp','↑','Nâng cao (E)')+key('airDown','↓','Hạ thấp (Q)')+
   key('zoomIn','+','Phóng to')+key('zoomOut','−','Thu nhỏ')+'</div>'+
   '<div class="airDesk">'+key('airMap','Bản đồ','Chọn điểm bay (M)')+key('airCam','Camera','Đổi góc (V)')+
   key('airHover','Giữ chỗ','Treo tại chỗ (Space)')+key('airOver','Nhìn xuống')+
   key('airArmed','Tự vệ')+key('airReturn','Về kho','Thu drone (R)')+'</div>'
}
export function chartPoint(x,y){
 const {west,east,north,south}=airspace
 return {x:west+(east-west)*x,z:north+(south-north)*y}
}
export function updateHUD(g,t,$,moving=false){
 const f=g.fleet.flight
 if(!f)return
 const {x,z}=airPosition(f,t),ms=g.fleet.battery[f.id]
 const course=(Math.round(-f.yaw*180/Math.PI)%360+360)%360
 const state=t<f.launched+liftTime?'Cất cánh':f.dockAt?'Đang về':t<f.leg?.end?'Đến sau '+timer(f.leg.end-t):moving?'Bay tay':'Đứng yên'
 const put=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v}
 put('airState',state)
 put('airInfo',course+'° · '+f.altitude+' m · '+Math.round(x)+', '+Math.round(z)+' · '+f.ammo+' viên')
 put('airCell',batteryPercent(ms)+'%\n'+timer(ms))
 $('airCell').classList.toggle('low',ms<60000)
 put('airCam',f.fpv?'Bám đuôi':'Camera')
 put('airReturn',f.dockAt?'Rời màn':'Về kho')
 put('airArmed',f.dockAt?'Đã khóa':!f.ammo?'Hết đạn':f.armed?'Tự vệ bật':'Tự vệ tắt')
 $('airArmed').setAttribute('aria-pressed',String(!!f.ammo&&f.armed&&!f.dockAt))
 $('airArmed').disabled=!!f.dockAt||!f.ammo
 $('airHover').disabled=!!f.dockAt||!(t<f.leg?.end)
 $('airMap').disabled=!!f.dockAt
 const dot=$('airDot')
 if(dot){
   const {west,east,north,south}=airspace
   dot.style.left=(x-west)*100/(east-west)+'%'
   dot.style.top=(z-north)*100/(south-north)+'%'
   dot.style.transform='translate(-50%,-50%) rotate('+course+'deg)'
 }
}
