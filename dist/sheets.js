// Each group fits one phone sheet. The selected group belongs to the UI,
// never to the farm save. Commands use the same dispatcher as world taps.
export const sections={
 activities:['Ở nhà','Ngoài sân','Sinh tồn'],
 map:['Năm trại','Nhà Minh','Ngắm cảnh'],
 power:['Đèn','Thiết bị','Hướng dẫn'],
 animals:['Sân và hồ','Chuồng mái đỏ'],
 settings:['Chung','Hình ảnh','Vườn và lưu']
}
export const activities=[
 [[16,'Vào bếp','station-3'],[17,'Dùng bữa','meal'],['🫧','Dọn bếp','wash'],[19,'Thư giãn','sofa'],['🔥','Lò sưởi','hearth'],['🛏️','Đi ngủ','bed']],
 [[18,'Miso','pet'],['🐕','Bắp','dog'],[14,'Chuồng trại','animals'],[13,'Câu cá','fish'],['🍎','Vườn táo','fruit'],['🌿','Hóng mát','bench']],
 [['📻','Radio','radio'],['🛡️','Canh gác','guard'],['🔭','Quan sát','watch'],['⚖️','Đổi đồ','barter'],['📦','Tiếp tế','drop'],[10,'Nhật ký','diary']]
]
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
