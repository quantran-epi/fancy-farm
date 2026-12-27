// All four belong to the house. Meals come only from explicit transfers.
// One two-hour break in each eight-hour shift, staggered by two hours.
import {HOUR} from './climate.js'
import {meals,isDrink,log} from './life.js'
export const names=['Khải','Lâm','Sơn','Hải']
export const posts=['Chòi Tây','Chòi Đông','Chòi trước','Tuần cùng 3 chó']
export function initWatch(b,t){
 b.watchStart??=t
 b.team??=names.map((_,i)=>({fed:t+(5+i)*HOUR,breakAt:t+(2+i*2)*HOUR}))
 b.stops??={tower:0,stakes:0,dogs:0,wire:0,breach:0}
 if(b.trapped!=null){
   b.retiredTraps=b.trapped
   delete b.trapped
   for(const r of b.raid?.raiders||[]){
     if(r.trapped)r.result='legacy'
     delete r.trapped
   }
 }
 return b
}
export function duty(b,i,t){
 const m=b.team[i],age=t-m.breakAt
 const phase=age<0?age:age%(8*HOUR)
 const resting=phase>=0&&phase<2*HOUR
 const hungry=t>=m.fed,eating=t<m.eatingUntil
 const next=t+(phase<0?-phase:resting?2*HOUR-phase:8*HOUR-phase)
 return {hungry,resting,eating,active:!hungry&&!resting&&!eating,next,fed:m.fed}
}
export function rationPlan(g,t){
 const needs=g.guard.team.map((m,i)=>i).filter(i=>g.guard.team[i].fed<=t+4*HOUR&&!(t<g.guard.team[i].eatingUntil))
 needs.sort((i,j)=>g.guard.team[i].fed-g.guard.team[j].fed)
 const stock=Object.keys(meals).map(Number).filter(id=>g.inv[id]>0&&!isDrink(id))
 stock.sort((a,b)=>meals[b]-meals[a]||g.inv[b]-g.inv[a])
 return {needs,stock}
}
export function serve(g,id,t){
 const {needs,stock}=rationPlan(g,t)
 if(!stock.includes(id)||!needs.length)return false
 const count=Math.min(needs.length,g.inv[id])
 const hours=Math.max(2,Math.min(12,Math.ceil(meals[id]/4)))
 for(const i of needs.slice(0,count)){
   const m=g.guard.team[i]
   m.paused=(m.paused||0)+Math.max(0,t-m.fed)+20000
   m.fed=Math.max(t,m.fed)+hours*HOUR
   m.eatingUntil=t+20000;m.meal=id
 }
 g.inv[id]-=count
 log(g.life,'Minh chia '+count+' phần ăn cho '+needs.slice(0,count).map(i=>names[i]).join(', ')+'.')
 return count
}
