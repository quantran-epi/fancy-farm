// Tâm runs one errand at a time. Until she reaches the table this is
// a preview: another family member can still eat or start cooking.
import {HOUR} from './climate.js'
import {duty,rationPlan,serve,guards,member} from './watch.js'
import {freeStock} from './provisions.js'
import {herds} from './herds.js'
import {syncGuard} from './defense.js'
import {items} from './farm.js'
import {log} from './life.js'

const minute=60000
export function provisions(g,t){
 const {needs,stock}=rationPlan(g,t)
 const own=duty(g.guard,7,t)
 // Put aside meals before Tâm's own two-hour break.
 const prepare=own.resting?own.next+minute:own.next<=t+5*minute?own.next+2*HOUR+minute:t+HOUR
 const due=needs.filter(i=>member(g.guard,i).fed<=prepare)
 const available=freeStock(g),dishes=[]
 let left=due.length,spare=0
 for(const id of stock){
   if(herds.some(h=>h.foods.includes(id)))continue
   const n=Math.max(0,available[id]-1)
   spare+=n
   if(!n||!left)continue
   const count=Math.min(n,left)
   dishes.push({id,count})
   left-=count
 }
 return {due,dishes,spare,missing:left}
}
export function nextRound(g,t){
 const c=g.estate.care
 if(!c?.enabled)return Infinity
 const pause=duty(g.guard,7,t).next-5*minute
 const next=guards.map(i=>member(g.guard,i).fed-HOUR).filter(at=>at>t)
 return Math.min(c.tidyAt,pause>t?pause:Infinity,...next)
}
export function finishRound(g,key,t){
 const c=g.estate.care
 if(!c?.enabled)return false
 if(key==='linen'){
   c.tidied=t
   c.cleaned++
   const span=2*HOUR,start=g.guard.watchStart
   c.tidyAt=start+(Math.floor((t-start)/span)+1)*span
   return true
 }
 const {dishes}=provisions(g,t)
 if(!dishes.length)return false
 // Resolve all past raids against the old hunger and patrol history first.
 syncGuard(g,t)
 const portions=[]
 for(const {id,count} of dishes){
   const n=serve(g,id,t,true,count)
   if(!n)continue
   c.served+=n
   portions.push(items[id][0]+' × '+n)
 }
 if(!portions.length)return false
 c.last=portions.join(', ')
 c.servedAt=t
 log(g.life,'Tâm đã để phần theo ca · '+c.last+'.',t)
 return true
}
