// A forecast is always a copy. Only the animation at the pen can debit food.
// The farm and herds modules are also imported by migration, so read their
// catalogues lazily, after module initialization.
import {items,crafts,recipeNeeds,seeds} from './farm.js'
import {herds} from './herds.js'
import {DAY,HOUR} from './climate.js'

const kitchen=[1,5,24,3,2,4,21,0,26,23,22,25,53,54,59,60,61,62]
const rounds=herds.map(h=>h.hours*HOUR)
const ingredients=[...new Set(herds.flatMap(h=>h.foods))]
const eggs=herds.filter(h=>h.hatch).map(h=>h.item)
const fastest=()=>herds.map(h=>h.foods.reduce((a,b)=>items[b][2]<items[a][2]?b:a))
const grace=5*60000
export const reserveDays=7

// Minh may be walking to the stove or to a trough. Respect that intent
// without spending anything, including if he later cancels the action.
function personalOrder(g){
 const a=g.life.activity
 if(!a?.pending)return null
 if(a.key==='eat'&&a.plateAt==null)return {[a.id]:1}
 if(a.key==='cook'&&Number.isInteger(a.recipe)&&crafts[a.recipe])return recipeNeeds(g,a.recipe)
 const i=a.key==='feedHen'?0:a.key==='feedCow'?1:a.key==='barnFeed'?a.id:null
 const h=herds[i]
 if(h)return {[a.food??h.feed]:h.qty}
 return null
}
export function freeStock(g){
 const stock=g.inv.slice()
 for(const [id,n] of Object.entries(personalOrder(g)??{}))stock[id]=Math.max(0,stock[id]-n)
 return stock
}
export function stockKey(g){
 const a=g.life.activity
 return [a?.pending?a.key:'',a?.id,a?.food,a?.recipe,g.fruit,...g.animals,
   ...eggs.map(id=>g.inv[id]),...ingredients.map(id=>g.inv[id]),...ingredients.map(id=>g.estate?.kitchen?.stores[id]),
   ...g.plots.map(p=>p?.id??'-')].join(',')
}
function nextMeals(g,t){
 const a=g.life.activity
 return herds.map((h,i)=>{
   const personal=a?.pending&&(a.key==='feedHen'&&i===0||a.key==='feedCow'&&i===1||a.key==='barnFeed'&&a.id===i)
   return personal?t+rounds[i]:Math.max(g.animals[i]||0,t)
 })
}

// Solve one round for at most seven herds. Try the least flexible first,
// favour less contested ingredients and stop at the first full allocation.
// No ration is split, and the same unit cannot feed two herds.
function allot(stock,due,at){
 const waiting=[]
 const demand=[],critical=[]
 for(const [i,h] of herds.entries()){
   const options=h.foods.filter(id=>stock[id]>=h.qty)
   if(!options.length)continue
   if(due[i]<=at)waiting.push({i,options})
   else if(due[i]<=at+12*HOUR&&options.length===1){
     const only=options[0]
     critical[only]=(critical[only]||0)+h.qty
   }
   if(due[i]<=at+2*DAY)for(const id of options)demand[id]=(demand[id]||0)+h.qty/options.length
 }
 waiting.sort((a,b)=>a.options.length-b.options.length||due[a.i]-due[b.i]||herds[b.i].qty-herds[a.i].qty)
 // Protect the only meal available to a herd due within 12 hours. Then
 // draw from a full harvest and prefer the faster crop to
 // replenish. Preserve small amounts of slow crops for kitchen recipes.
 for(const w of waiting)w.options.sort((a,b)=>
   Number(stock[a]-herds[w.i].qty<(critical[a]||0))-Number(stock[b]-herds[w.i].qty<(critical[b]||0))||
   Number(stock[b]>=3)-Number(stock[a]>=3)||items[a][2]-items[b][2]||
   (stock[b]-demand[b])-(stock[a]-demand[a]))
 let best=[]
 const path=[]
 function choose(n){
   if(path.length>best.length)best=path.slice()
   if(path.length+waiting.length-n<=best.length)return
   const {i,options}=waiting[n],qty=herds[i].qty
   for(const food of options){
     if(stock[food]<qty)continue
     stock[food]-=qty
     path.push({i,food})
     choose(n+1)
     path.pop()
     stock[food]+=qty
     if(best.length===waiting.length)return
   }
   choose(n+1)
 }
 choose(0)
 return best
}
export function nextFeed(g,t){
 return allot(freeStock(g),nextMeals(g,t),t)
}

// Count only paid stock on the shelves. Replay each feed deadline in
// order so shared ingredients are never counted twice. No future harvest
// is credited until Tâm has actually brought it home.
export function feedReserve(g,t){
 const stock=freeStock(g),due=nextMeals(g,t),until=t+reserveDays*DAY
 for(let at=Math.min(...due);at<until;at=Math.min(...due)){
   for(const {i,food} of allot(stock,due,at)){
     stock[food]-=herds[i].qty
     due[i]=at+rounds[i]
   }
   const i=due.indexOf(at)
   if(i!==-1)return {span:at-t,i,stock,short:herds.map((_,j)=>j).filter(j=>due[j]===at)}
 }
 return {span:until-t,i:-1,stock}
}

// Run the actual meal calendar against today's store, standing crops and
// earlier beds in THIS sowing trip. A dry plot is assumed to be watered.
// A missed meal stays pending until supplies arrive, exactly as in play.
export function forecast(g,t,steps=[]){
 const stock=freeStock(g),due=nextMeals(g,t),base=fastest()
 const deliveries=[],projected=stock.slice()
 function add(id,at){
   projected[id]+=3
   if(ingredients.includes(id))deliveries.push({id,at})
 }
 for(const p of g.plots)if(p)add(p.id,t+Math.max(0,p.duration-p.grown))
 for(const s of steps)if(s.key==='sow')add(s.crop,s.end+items[s.crop][2]*DAY)
 deliveries.sort((a,b)=>a.at-b.at)
 const until=t+(reserveDays+6)*DAY,shortage=[],slack=new Map(),first=herds.map(()=>Infinity)
 let at=t,k=0
 while(at<=until){
   while(k<deliveries.length&&deliveries[k].at<=at)stock[deliveries[k++].id]+=3
   for(const {i,food} of allot(stock,due,at)){
     stock[food]-=herds[i].qty
     due[i]=at+rounds[i]
   }
   const next=Math.min(until+1,deliveries[k]?.at??Infinity,...due.filter(d=>d>at))
   for(const [i,d] of due.entries()){
     if(d>at||next<=d+grace)continue
     if(first[i]===Infinity){
       first[i]=d
       shortage.push({i,at:d})
     }
     const id=base[i],lead=items[id][2]*DAY
     // A seed started now cannot improve a gap already bridged by a
     // quicker standing crop. Rank the other gaps by latest sowing date.
     if(next<=t+lead+grace)continue
     const spare=(d-t-lead)/DAY
     slack.set(id,Math.min(slack.get(id)??Infinity,spare))
   }
   at=next
 }
 const [food,days]=[...slack].sort((a,b)=>a[1]-b[1])[0]??[null,Infinity]
 return {projected,food,days,shortage}
}
function suggested({projected,food,days}){
 // Start the next crop while a week of feed remains, allowing for
 // that crop's own growing time. Fill spare beds with produce for Minh.
 if(food!=null&&days<reserveDays)return food
 if(projected[23]<3)return 23
 const spare=kitchen.find(id=>projected[id]<3)
 return spare??food??seeds.reduce((a,b)=>projected[b]<projected[a]?b:a)
}

export const pickSeed=(g,t,steps)=>suggested(forecast(g,t,steps))
export function farmOutlook(g,t){
 const job=g.steward
 const planned=job?.key==='sow'&&!job.cancelled?
   job.steps.slice(job.index).filter(s=>s.key==='sow'&&!g.plots[s.field]):[]
 const plan=forecast(g,t,planned)
 const risk=plan.shortage.filter(r=>r.at<t+reserveDays*DAY).sort((a,b)=>a.at-b.at)
 const title=risk.length?risk.length+' đàn có thể thiếu thức ăn':'Đủ cho cả '+herds.length+' đàn'
 return {title,risk,next:suggested(plan),held:personalOrder(g)}
}
