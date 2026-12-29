// Household catering uses the same watch rotations as a manual meal.
// Keep one serving of every item for Minh, all feed, and pending recipes.
import {HOUR,localDay} from './climate.js'
import {rationPlan,serve,member} from './watch.js'
import {freeStock} from './provisions.js'
import {herds} from './herds.js'
import {items} from './farm.js'

export function provisions(g,t){
 const {needs,stock}=rationPlan(g,t,true)
 const due=needs.filter(i=>member(g.guard,i).fed<=t+HOUR)
 const available=freeStock(g),dishes=[]
 let left=due.length,spare=0
 const offer=(id,n,batch)=>{
   spare+=n
   if(!n||!left)return
   const count=Math.min(n,left)
   dishes.push(batch?{id,count,batch}:{id,count})
   left-=count
 }
 for(const batch of g.estate?.kitchen?.portions??[])offer(batch.id,batch.count,batch)
 for(const id of stock){
   if(herds.some(h=>h.foods.includes(id)))continue
   offer(id,Math.max(0,available[id]-1))
 }
 return {due,dishes,spare,missing:left}
}
export function shareMeals(g,t){
 const {care:c,kitchen:k}=g.estate
 const {dishes}=provisions(g,t)
 const portions=[]
 for(const {id,count,batch} of dishes){
   const n=serve(g,id,t,true,count,batch)
   if(!n)continue
   c.served+=n
   portions.push(items[id][0]+' × '+n)
 }
 k.portions=k.portions.filter(b=>b.count>0)
 if(!portions.length)return false
 c.last=portions.join(', ')
 c.food=dishes[0].id
 c.servedAt=t
 return true
}
export function finishRound(g,key,t){
 if(key!=='linen')return false
 const c=g.estate.care
 c.tidied=t
 c.cleaned++
 const l=g.life
 if(!['eat','coffee','tidy'].includes(l.activity?.key)){
   l.plate=null;l.cup=false
 }
 // One bundle per local day, sharing the old gathering allowance.
 const day=1+localDay(t)-l.firstDay
 if(l.wood<3&&l.visits.wood!==day&&l.activity?.key!=='wood'){
   l.wood+=3;l.visits.wood=day
 }
 const span=2*HOUR,start=g.guard.watchStart
 c.tidyAt=start+(Math.floor((t-start)/span)+1)*span
 return true
}
