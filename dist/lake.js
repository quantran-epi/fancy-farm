import {minuteOf,skyAt,isRain} from './climate.js'

// Slot 9 used to hold every fish. It now holds perch, without losing old catches.
// name, base weight, most active period, min and max record in grams, model colours
export const species={
 9:['Cá rô đồng',19,'Mưa',80,410,'548453','fed065'],
 41:['Cá diếc',17,'Ban ngày',120,740,'8ba6bc','f68c56'],
 42:['Cá chép',14,'Bình minh',650,4100,'e48529','ffe470'],
 43:['Cá trắm cỏ',11,'Ban ngày',1250,6800,'519978','b9da75'],
 44:['Cá trê',10,'Ban đêm',510,2450,'524267','d4816a'],
 45:['Cá lóc',9,'Mưa',480,2860,'475e48','c1cc61'],
 46:['Cá rô phi',13,'Ban ngày',230,1290,'64789c','ec8098'],
 47:['Cá mè',9,'Bình minh',930,3800,'51aac1','e5ebc3'],
 48:['Cá bống',15,'Hoàng hôn',45,210,'af7755','f2d696'],
 49:['Cá hồi vân',5,'Hoàng hôn',780,2960,'50ac9f','f97393'],
 50:['Cá tầm',3,'Ban đêm',1700,8900,'425ca5','a2d4ec'],
 51:['Cá chép vàng',2,'Bình minh',440,2600,'ffb116','f95629']
}
export const fishIds=Object.keys(species).map(Number)
export const fishCount=g=>fishIds.reduce((sum,id)=>sum+g.inv[id],0)
const tier=id=>species[id][1]<=3?2:species[id][1]<=9?1:0
export const rarity=id=>['Thường','Hiếm','Rất hiếm'][tier(id)]
const pantryOrder=[...fishIds].sort((a,b)=>tier(a)-tier(b))
export const weightText=g=>g<1000?g+' g':(g/1000).toFixed(2).replace('.',',')+' kg'
export function period(t){
 const hour=Math.floor(minuteOf(t)/60)%24
 return hour<5||hour>=19?'Ban đêm':hour<8?'Bình minh':hour<17?'Ban ngày':'Hoàng hôn'
}
export function fishWeights(t,weather=skyAt(t)){
 const time=period(t)
 return fishIds.map(id=>{
   const [,base,active]=species[id]
   return base*(active===time||active==='Mưa'&&isRain(weather)?3:1)
 })
}
// Only call on a successful hook, never on cast or on restoring the seat.
export function landFish(g,t=Date.now(),random=Math.random){
 const weights=fishWeights(t)
 let draw=random()*weights.reduce((a,b)=>a+b,0)
 const id=fishIds.find((_,i)=>(draw-=weights[i])<0)??fishIds.at(-1)
 const [name,,,lo,hi]=species[id]
 const grams=lo+Math.floor(random()*(hi-lo+1))
 const book=g.life.catches??={}
 const entry=book[id]??={count:0,best:0}
 const first=!entry.count,record=grams>entry.best
 entry.count++
 if(record)entry.best=grams
 g.inv[id]++
 return {id,name,grams,first,record}
}

// Generic recipes, Miso and radio requests use common species before rarities.
// Resolve actual stock before committing the transaction, never spend twice.
export function chooseFish(g,n){
 const picks={}
 for(const id of pantryOrder){
   const take=Math.min(n,g.inv[id])
   if(take)picks[id]=take
   n-=take
   if(!n)return picks
 }
 return null
}
