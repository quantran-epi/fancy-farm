// Each group fits one phone sheet. The selected group belongs to the UI,
// never to the farm save. Commands use the same dispatcher as world taps.
export const sections={
 map:['Thung lũng','Khuôn viên','Ngắm cảnh']
}
// Leisure and visits are available even when the staff are busy.
export const activities=[
 ['Thư giãn',[[18,'Miso','pet'],['🐕','Bắp','dog'],[13,'Câu cá','fish'],['📚','Đọc sách','book']]],
 ['Góc riêng',[['🌅','Sân thượng','terrace'],['♨️','Tắm nóng','spa'],['📺','Giải trí','tv'],['📡','Chỉ huy','desk']]],
 ['Ngắm cảnh',[['🔭','Lên tháp','summit'],['🏞️','Sông','river'],['🐬','Vịnh biển','coast'],['🦆','Hồ vịt','watchDuck']]],
 ['Ghé thăm',[[12,'Nhà chung','lodge'],[16,'Nhà bếp','cookhouse'],[14,'Chuồng','visitBarn'],['🔥','Lò sưởi','hearth'],[13,'Sổ câu cá','fishbook']]]
]

// Sections, storage drawers and machine selectors are siblings. Only
// opening a different task should create a new step for the Back arrow.
export function trailTo(trail,from,to){
 const key=panel=>panel==='fridge'?'bag':panel
 if(!from.panel||key(from.panel)===key(to)&&to!=='detail')return trail
 const previous=to==='detail'?-1:trail.findIndex(entry=>key(entry.panel)===key(to))
 return previous<0?[...trail,from]:trail.slice(0,previous)
}
export function switcher(label,labels,selected,commands){
 return '<div class="switcher" role="group" aria-label="'+label+'">'+labels.map((name,i)=>
  '<button data-a="'+(commands?.[i]??'section-'+i)+'" aria-pressed="'+(i===selected)+'">'+name+'</button>').join('')+'</div>'
}
export function shortcut(image,title,action,hint=''){
 return '<button class="shortcut" data-a="'+action+'">'+image+'<span>'+title+'</span>'+(hint?'<small>'+hint+'</small>':'')+'</button>'
}
export function sectionState(){
 const chosen={},expanded=new Set()
 return {
  current(name){return chosen[name]??0},
  select(name,index){
   if(!Number.isInteger(index)||!sections[name]?.[index])return false
   chosen[name]=index
   return true
  },
  toggle(id){
   if(expanded.has(id))expanded.delete(id)
   else expanded.add(id)
  },
  fold(id,label,content){
   const on=expanded.has(id)
   return '<button class="fold" data-a="fold-'+id+'" aria-expanded="'+on+'">'+label+'</button>'+
     (on?'<div class="foldBody">'+content()+'</div>':'')
  },
  reset(){expanded.clear();for(const name in chosen)delete chosen[name]}
 }
}

// Keep single-station dispatch one tap away. A pair is chosen on this
// sheet only. The button carries both explicit IDs, never a live ranking.
export function stationChoices(routes,button,fold,key,picked){
 const sorted=routes.slice().sort((a,b)=>Number(!!a.blocked)-Number(!!b.blocked)||a.travel-b.travel)
 const ready=sorted.filter(p=>!p.blocked)
 const mode=(label,action,on,disabled=false)=>'<button aria-pressed="'+on+'" data-a="'+action+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
 const tabs='<div class="teamMode">'+mode('1 trạm','teamSolo',!picked)+
   mode('2 trạm','teamPair-'+ready.slice(0,2).map(p=>p.source).join('-'),!!picked,ready.length<2)+'</div>'
 if(!picked){
   const rest=()=>'<div class="responders">'+sorted.slice(1).map((p,i)=>button(p,i+1)).join('')+'</div>'
   return tabs+button(sorted[0],0)+(sorted.length>1?(fold?fold(key,'Chọn trạm khác',rest):rest()):'')
 }
 const options=routes.slice().sort((a,b)=>a.source-b.source).map(p=>{
   const on=picked.includes(p.source)
   const detail=p.blocked||Math.ceil(p.travel/1000)+' giây'
   return mode('M'+(p.source+1)+'<small>'+detail+'</small>','teamPick-'+p.source,on,!!p.blocked&&!on)
 }).join('')
 const chosen=picked.map(i=>ready.find(p=>p.source===i)).filter(Boolean).sort((a,b)=>b.travel-a.travel)
 const confirm=chosen.length===2&&chosen[0].source!==chosen[1].source?button(chosen[0],0,chosen[1].source):
   '<button class="btn wide" disabled>Chọn đủ 2 trạm</button>'
 return tabs+'<div class="teamPicks">'+options+'</div>'+confirm
}
