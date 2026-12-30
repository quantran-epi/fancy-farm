import {chapterStory,sameCast} from './chronicles.js'
import {clockText,minuteOf,dateText} from './climate.js'
import {liftTime,returnReserve} from './flight.js'
const time=t=>clockText(minuteOf(t))
const paths={lost:'Tan rã',escort:'Hộ tống',capture:'Chiếm căn cứ',pact:'Bảo hộ',scout:'Trinh sát',quiet:'Tự xoay xở'}
export function chapterHint(w,i){
 const q=w.thread
 return q&&q.site===i?chapterStory(q).title+' · '+(q.spotted?'Đã ghi hình':'Có manh mối'):''
}
export function currentLead(w,id,t){
 const q=w.thread
 return q&&q.id===id&&q.id<=t&&t<q.until&&sameCast(w,q)?q:null
}
export function chapterCard(g,t,btn){
 const w=g.frontier,q=w.thread??w.chronicles?.[0]
 if(!q)return ''
 const story=chapterStory(q),site=q.cast[2].name
 const history=w.chronicles?.length?'<button class="caseHistory" data-a="chronicles">Sổ vụ việc · '+w.chronicles.length+' ›</button>':''
 if(q.text&&t-q.at>180000)return '<button class="valleyNews caseRecent" data-a="chronicles">Sổ vụ việc · '+w.chronicles.length+' ›</button>'
 if(q.text)return '<article class="leadCard resolved"><small>'+paths[q.path]+' · '+site+'</small><strong>'+story.title+'</strong><p>'+q.text+'</p>'+
    (q.change?'<small>'+q.change+'</small>':'')+history+'</article>'
 const flight=g.fleet.flight,j=g.rescue.job
 const busy=g.life.activity||g.drop?.phase==='loading'
 const dock=flight?.dockAt,low=!flight&&Math.max(...g.fleet.battery)<=liftTime+returnReserve
 const relevant=j?.operation&&!j.aborted&&j.start>=q.id&&
   (j.target===q.site&&j.kind===0||j.target===q.from&&j.kind===5)
 const done=q.escort||q.capture
 const pending=done?'Đã mở lối · Chờ hết trận':relevant?(j.back>=q.until?'Xe sẽ hoàn thành sau hạn':'Tổ M'+(j.source+1)+' đang làm nhiệm vụ'):''
 const stage=q.outcome?'Sau trận':q.spotted?'Đã ghi hình':story.rumour?'Tin chưa xác minh':'Dấu vết'
 const seconds=Math.max(0,Math.ceil(((done?q.end:q.until)-t)/1000))
 const eta=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 const action=(label,cmd,off=false,style='alt')=>btn(label,cmd+'-'+q.id,style,off)
 const recon=busy?'Minh bận':dock?'Đang về kho':low?'Pin yếu':'Bay drone'
 return '<article class="leadCard"><small>'+stage+' · '+site+'<time>'+eta+'</time></small>'+
   '<strong>'+story.title+'</strong>'+(story.after?'<small>Tiếp nối #'+story.after.id+' · '+story.after.title+'</small>':'')+'<p>'+(q.spotted?story.clue:story.hook)+'</p>'+
   (q.outcome?'<small>'+q.cast[1].name+' · '+q.outcome+'</small>':'')+
   '<small class="leadGoal">'+(pending||(q.spotted?'Đã xác minh. ':!q.outcome?'Bay tới để báo trước. ':'')+'Hộ tống ở '+site+' hoặc chiếm căn cứ '+q.cast[0].name+'.')+'</small>'+
   '<div class="leadActions">'+(q.spotted||done?'':action(recon,'leadFly',!!(busy||dock||low),''))+
   action('Xem trại','leadView',!!g.life.activity)+
   (pending?'':action('Hộ tống','leadEscort',false,q.spotted?'':'alt'))+'</div>'+history+'</article>'
}
// No polling on this page. Native disclosure controls keep scroll and focus
// stable and cannot dispatch a second mission from a historical report.
export function chroniclePanel(w){
 const list=w.chronicles??[]
 return list.length?list.map((q,i)=>{
   const c=chapterStory(q),[a,b,s]=q.cast
   return '<details class="caseFile"'+(i?'':' open')+'><summary>'+c.title+
    '<small>'+dateText(q.id)+' · '+time(q.id)+' – '+time(q.at)+' · '+paths[q.path]+' · '+s.name+'</small></summary>'+
    (c.after?'<small>Tiếp nối #'+c.after.id+' · '+c.after.title+'</small>':'')+
    (c.reason?'<p>'+c.reason+'</p>':'')+
    '<p><b>'+a.name+' → '+b.name+'</b><br>'+c.hook+'</p>'+
    (q.spotted?'<p><b>'+time(q.spotted)+' · Drone tại '+s.name+'</b><br>'+c.clue+'</p>':'')+
    (q.outcome?'<p><b>'+b.name+'</b> · '+q.outcome+'</p>':'')+
    '<p><b>Kết cục</b><br>'+q.text+'</p>'+(q.change?'<small>'+q.change+'</small>':'')+'</details>'
 }).join(''):'<p>Đội gác sẽ ghi lại 12 vụ gần nhất ở đây.</p>'
}
