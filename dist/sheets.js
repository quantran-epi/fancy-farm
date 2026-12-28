// Each group fits one phone sheet. The selected group belongs to the UI,
// never to the farm save. Commands use the same dispatcher as world taps.
export const sections={
 map:['Năm trại','Khuôn viên','Ngắm cảnh'],
 crew:['Đội & bữa ăn','Phân công']
}
// The HUD already offers the diary, barn, map, power and guard posts.
// Keep all three small groups visible without any menu of menus.
export const activities=[
 ['Trong nhà',[[16,'Nấu ăn','station-3'],[17,'Ăn uống','meal'],[19,'Nghỉ ngơi','sofa'],['🔥','Lò sưởi','hearth']]],
 ['Quanh vườn',[[18,'Miso','pet'],['🐕','Bắp','dog'],['🍎','Hái táo','fruit'],[13,'Câu cá','fish']]],
 ['Bên vách núi',[['📻','Radio','radio'],['📦','Tiếp tế','drop'],['🔭','Tháp ngắm','summit'],['🛡️','Canh gác','guard']]]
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
