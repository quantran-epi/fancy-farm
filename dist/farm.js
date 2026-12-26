import {life,alignLife} from './life.js'
// All deadlines are absolute. A single harvest or delivery is one transaction.
export const items=[
 ['Cà rốt',15,7,12,18],['Lúa mì','🌾',4,6,12],['Bắp cải','🥬',10,16,26],
 ['Cà chua','🍅',12,19,36],['Bí ngô','🎃',16,26,45],['Dâu tây','🍓',19,32,55],
 ['Trứng gà','🥚',16],['Sữa bò','🥛',24],['Táo đỏ','🍎',13],['Cá hồ','🐟',22],
 ['Bánh mì','🍞',31],['Salad','🥗',49],['Bánh dâu','🍰',104],['Súp bí','🥣',73],['Cá nướng','🍢',62],['Mứt táo','🍯',57],['Bột mì','🥣',16],['Sữa dâu','🍓',78],['Trứng cuộn','🍳',52],['Canh rau trứng','🍲',68],['Nước táo','🧃',33]
]
export const crafts=[[10,{16:1},10],[11,{0:1,2:1,3:1},14],[12,{16:1,5:1,6:1,7:1},24],[13,{4:2,7:1},17],[14,{9:2,3:1},18],[15,{8:3},16],[16,{1:3},8],[17,{7:1,5:1},12],[18,{6:2,7:1},9],[19,{2:1,0:1,6:1},16],[20,{8:2},7]]
export const villagers=['Bà An','Chú Nam','Chị Hạ','Bác Sáu','Cô Linh','Bé Mít','Anh Sơn','Dì Mai']
export const requests=[{0:3},{1:3,6:1},{3:3,2:2},{7:2,4:1},{5:3},{10:1,8:1},{11:1,9:1},{13:1},{12:1},{14:1},{15:2},{1:2,2:2,4:2}]
export const structures=[
 ['Điểm trao đổi',9,260,'Trạm 7 trả thêm 20% khi đổi đồ.',-2.29,-2.69],
 ['Vườn táo',12,340,'Mỗi lần hái thêm 2 quả.',-7.87,-.44],
 ['Trại chăn nuôi',14,480,'Sản lượng trứng và sữa tăng gấp đôi.',-6.14,2.26],
 ['Nâng cấp máy','🌾',620,'Giảm một nửa thời gian chế biến.',4.16,-5.29]]
export const quests=[
 ['Ngày đầu trên núi','welcome',1,50,2,12],
 ['Thu hoạch 3 ô ruộng','harvest',3,75,2,6],
 ['Gieo 5 ô mới','seed',5,90,3,4],
 ['Tưới 3 ô ruộng','water',3,60,2,5],
 ['Giao 3 đơn hàng','deliver',3,120,4,10],
 ['Thu 2 mẻ trứng hoặc sữa','animals',2,90,3,14],
 ['Chế biến 2 món','craft',2,110,3,10],
 ['Câu 3 lần thành công','fish',3,95,3,13],
 ['Xây 2 công trình hoặc mở đất','build',2,100,4,7]]
export const modes=['Trên núi','Tự do','Thu hoạch nhanh']
export const speed=g=>[1,.18,.37][g.mode]
export function start(mode=0,t=Date.now()){
 return {life:life(t),mode,started:t,coins:mode===1?9999:1250,gems:mode===1?999:45,xp:35,level:1,counts:{welcome:1},claimed:[],inv:[0,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0],
 plots:[1,1,3,4,0,0,2,3,5,5,null,null].map(id=>id==null?null:{id,duration:1000,end:t-1,wet:false}),orders:[0,1,2],next:3,animals:[t-1,t-1],queues:[[],[],[],[]],fruit:0,build:[],drop:null,score:0,limit:mode===2?t+180000:0}
}
export function earn(g,xp,what){
 if(what)g.counts[what]=(g.counts[what]||0)+1
 if(g.life.hunger>=60&&g.life.rest>=60&&g.life.joy>=60)xp+=Math.floor(xp*.2)
 g.score+=xp;g.xp+=xp
 if(g.xp>=g.level*100){g.xp-=100*g.level;g.level++;g.coins+=50;g.gems+=3}
}
export function cost(g,amount){
 if(g.mode===1)return true
 if(g.coins<amount)return false
 g.coins-=amount;return true
}
export const price=(g,i)=>Math.ceil(items[i][2]*(g.build[0]?1.2:1))
export const available=(g,req)=>Object.entries(req).every(([id,n])=>g.inv[id]>=n)
export const consume=(g,req)=>{if(!available(g,req))return false;for(let id in req)g.inv[id]-=req[id];return true}
export const reward=req=>Math.ceil(Object.entries(req).reduce((s,[k,n])=>s+items[k][2]*n,0)*1.65)
export function deliver(g,i){
 let req=requests[g.orders[i]]
 if(!req||!consume(g,req))return false
 const r=reward(req);g.coins+=r;g.gems++;earn(g,18,'deliver');while(g.orders.includes(g.next))g.next=(g.next+1)%requests.length
 g.orders[i]=g.next;g.next=(g.next+1)%requests.length;return r
}
export function water(g,i,t=Date.now(),rain=false){
 let p=g.plots[i]
 if(!p||p.wet||p.end<=t)return false
 p.wet=true;p.end=t+(p.end-t)*.52;p.duration*=.52
 if(!rain)earn(g,2,'water')
 return true
}
export function plant(g,i,id,t=Date.now()){
 if(g.plots[i]!==null||!(id>=0&&id<6)||!cost(g,items[id][3]))return false
 let duration=items[id][4]*1000*speed(g)
 g.plots[i]={id,duration,end:t+duration,wet:false};earn(g,2,'seed');return true
}
export function harvest(g,i,t=Date.now()){
 let p=g.plots[i]
 if(!p||p.end>t)return false
 g.inv[p.id]+=3;g.plots[i]=null;earn(g,5,'harvest')
 return true
}
export const machines=[
 ['Cối xay bột','🌾',[6],4.16,-5.291],
 ['Lò nướng','🔥',[0,2,4],.43,-3.31],
 ['Máy trộn','⚙️',[1,7,10],2.04,-3.31],
 ['Nồi nấu','🍲',[3,5,8,9],3.65,-3.31]]
export function migrate(g,t=Date.now()){
 g.life??=life(t)
 alignLife(g.life,t)
 g.drop??=null
 while(g.inv.length<items.length)g.inv.push(0)
 if(!g.queues){
   g.queues=[[],[],[],[]]
   if(g.craft){
     let j=crafts.findIndex(c=>c[0]===g.craft.id)
     g.queues[station(j)].push({...g.craft,start:g.craft.end-crafts[j][2]*1000})
   }
   delete g.craft
 }
 return g
}
// The renderer holds a reference to the active game. Swap the slot contents
// in place, including the saved revision used to detect another tab's writes.
export function restoreMode(g,mode,data,t=Date.now()){
 const restart=!data||data.finished||(mode===2&&data.limit<=t)
 const next=restart?start(mode,t):migrate(data)
 Object.assign(g,next,{revision:data?.revision,finished:false})
}
export const station=i=>machines.findIndex(m=>m[2].includes(i))
export const duration=(g,i)=>Math.round(crafts[i][2]*speed(g)*(g.build[3]?.5:1)*1000)
export function produce(g,i,t=Date.now()){
 const q=g.queues[station(i)]
 if(!q||q.length>=2)return false
 const [id,req]=crafts[i]
 if(!consume(g,req))return false
 const begin=Math.max(t,q.at(-1)?.end||0)
 q.push({id,start:begin,end:begin+duration(g,i)})
 return true
}
export function collect(g,t=Date.now(),machine=0){
 const q=g.queues[machine]
 if(!q?.length||q[0].end>t)return false
 const item=q.shift()
 g.inv[item.id]++;earn(g,12,'craft');return true
}
export const animalDuration=(g,i)=>Math.round((i===1?38000:22000)*speed(g))
export const animalYield=(g,i)=>(i===0?3:2)*(g.build[2]?2:1)
export function animalState(g,i,t=Date.now()){
 const end=g.animals[i],span=animalDuration(g,i),remaining=end-t
 let done=end?Math.max(0,Math.min(1,1-remaining/span)):0
 const status=!end?'hungry':remaining<=0?'ready':done<.34?'eating':'working'
 return {status,done,end,amount:animalYield(g,i)}
}
export function feed(g,i,t=Date.now()){
 if(g.animals[i]||!consume(g,{[1-i]:2}))return false
 g.animals[i]=t+animalDuration(g,i)
 return true
}
export function milk(g,i,t=Date.now()){
 if(!g.animals[i]||g.animals[i]>t)return false
 const amount=animalYield(g,i)
 g.inv[6+i]+=amount;g.animals[i]=0;earn(g,9,'animals');return amount
}
export function claim(g,i){
 let [,key,n,c,d]=quests[i]
 if(g.claimed[i]||(g.counts[key]||0)<n)return false
 g.claimed[i]=true;g.coins+=c;g.gems+=d;earn(g,10);return true
}
export function sell(g,i,n){
 if(!Number.isInteger(n)||n<1||g.inv[i]<n||!items[i])return false
 const gain=price(g,i)*n;g.inv[i]-=n;g.coins+=gain;return gain
}
export function buy(g,i){
 if(i===4){
  if(g.plots.length>=18||!cost(g,150))return false
  g.plots.push(null,null)
 }else{
  if(g.build[i]||!structures[i]||!cost(g,structures[i][2]))return false
  g.build[i]=true
 }
 earn(g,25,'build')
 return true
}
