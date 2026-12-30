// The herd sheet shows rations and timing. Tâm verifies stock again on arrival.
import {animalState,items,canGather,milk} from './farm.js'
import {herds,barnIds,pondId} from './herds.js'
import {feedPlot} from './work.js'
import {remaining,appointment,HOUR,DAY} from './climate.js'

const names=id=>items[id][0].toLowerCase()
const rank={feed:0,reap:1,water:2,wait:3,sow:4,full:5}
export function rations(g,i){
 const h=herds[i]
 return h.foods.map(food=>{
   const stock=g.inv[food],plan=feedPlot(g,i,food),key=plan?.key??'feed',field=plan?.field??-1
   const crop=g.plots[field]
   const left=crop?crop.duration-crop.grown:items[food][2]*DAY
   const action={feed:'Cho ăn',reap:'Thu hoạch',water:'Tưới',sow:'Gieo và tưới'}[key]
   return {food,stock,key,field,left,action,code:'ration-'+[i,food,key,field].join('-')}
 }).sort((a,b)=>rank[a.key]-rank[b.key]||(a.key==='feed'?b.stock-a.stock:a.left-b.left))
}
export function careChoice(g,i,code,t){
 if(!herds[i]||animalState(g,i,t).status!=='hungry')return
 return rations(g,i).find(r=>r.action&&r.code===code)
}
export function attention(g,t){
 let ready=0,hungry=0
 for(const i of herds.keys()){
   const state=animalState(g,i,t).status
   if(state==='ready')ready++
   if(state==='hungry')hungry++
 }
 return {ready,hungry}
}
export function gatherAtPen(g,arrived,t){
 const a=g.life.activity
 if(!arrived||!a||a.pending||!canGather(g,t))return
 const n=milk(g,a.id,t)
 if(n)return '+'+n+' '+names(herds[a.id].item)+' vào tủ lạnh'
}

export function meatDecision(g,i){
 const f=g.flocks[i],h=herds[i]
 if(f.adults<=2)return '<p>Giữ lại một cặp bố mẹ.</p>'
 return '<div class="meatCheck" role="group" aria-label="Xác nhận làm thịt"><strong>Giao Tâm làm thịt 1 '+h.kind+'?</strong><p>Còn '+(f.adults-1)+' con trưởng thành. Nhận '+h.portions+' phần thịt vào tủ lạnh. Không thể hoàn tác.</p><div><button class="btn alt" data-a="keepHerd">Giữ lại</button><button class="btn danger" data-a="approveMeat-'+i+'">Xác nhận</button></div></div>'
}
export function careList(g,t,expanded,icon){
 function details(i,options){
   const h=herds[i],f=g.flocks[i]
   const due=f.due?(h.hatch?'Trứng nở':'Dự sinh')+' lúc '+appointment(f.due):
     h.hatch?'Ấp trứng trong '+h.hatch+' ngày':'Mang thai '+h.birth+' ngày · '+(h.litter??1)+' con mỗi lứa'
   const young=f.young.length?'Con tiếp theo lớn lúc '+appointment(f.young[0]):'Con non lớn sau '+h.grow+' ngày'
   const incubation=h.hatch&&!f.due?'<small>'+(f.adults+f.young.length>h.count?'Đàn đã đủ con giống.':'Tâm sẽ ấp khi có trứng dư.')+'</small>':''
   const meat=f.adults<=2?'<small>Giữ lại một cặp bố mẹ.</small>':
     '<button class="meatLink" data-a="prepareMeat-'+i+'">Giao Tâm làm thịt 1 '+h.kind+'…</button>'
   const watch=i===pondId?'<button class="btn alt" data-a="watchDuck">Xem vịt bơi</button>':''
   const stock=options.map(r=>names(r.food)+' '+r.stock+'/'+h.qty).join(' · ')
   return '<div class="careExtra">'+(stock?'<small>Thức ăn có / cần · '+stock+'</small>':'')+
    '<div class="herdFacts"><strong>'+f.adults+' trưởng thành · '+f.young.length+' con non</strong><small>'+due+'</small><small>'+young+'</small>'+
    '<small>'+(h.item==null?'Bữa tiếp theo':h.amount+' '+names(h.item))+' sau '+remaining(h.hours*HOUR)+'.</small></div>'+incubation+watch+meat+'</div>'
 }
 function card(i){
   const h=herds[i],f=g.flocks[i],{status,end,amount,done}=animalState(g,i,t)
   const open=i===expanded,options=status==='hungry'?rations(g,i):[],r=options[0]
   let text='',bar=''
   if(status==='ready'){
     text=amount+' '+names(h.item)+' · Chờ Tâm nhận'
   }else if(r){
     text=r.key==='feed'?'Đói · Đủ '+names(r.food):'Đói · Thiếu thức ăn'
   }else{
     const product=h.item==null?'Bữa sau':items[h.item][0]
     text=(status==='eating'?'Đang ăn '+names(f.meal??h.feed)+'<br>':'')+product+' sau '+remaining(end-t)
     bar='<span class="careBar"><i style="width:'+Math.floor(done*100)+'%"></i></span>'
   }
   const image=h.model?'itemPet'+i:h.icon
   return '<article class="careCard" data-flock="'+i+'"><div class="careMain">'+
    '<button class="careToggle" data-a="expandHerd-'+i+'" aria-expanded="'+open+'">'+icon(image)+
    '<span><strong>'+h.name+' · '+(f.adults+f.young.length)+'</strong><small>'+text+'</small>'+bar+'</span></button></div>'+
    (open?details(i,options):'')+'</article>'
 }
 return '<h2>Sân và hồ</h2>'+[0,1,pondId].map(card).join('')+
  '<h2 id="herdBarn">Chuồng mái đỏ</h2>'+barnIds.map(card).join('')+
  '<button class="btn alt" data-a="visitBarn">Thăm chuồng mái đỏ</button>'
}
