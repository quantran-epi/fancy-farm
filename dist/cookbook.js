import {productSource,meatSource} from './herds.js'
import {crafts,recipeNeeds,available,items,seeds,recipeIndex,machines,station} from './farm.js'
import {flexibleFish,ingredients} from './catalog.js'
import {species} from './lake.js'
import {isDrink} from './life.js'
import {DAY,remaining} from './climate.js'

export const categories=['Tất cả','Đủ đồ','Cá','Đồ uống','Sơ chế']
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').trim()
const anyFishNames=Object.values(species).map(([s])=>s).join(' ')
const cards=crafts.map(([id,req],i)=>{
 const matches=Object.keys(req).map(k=>items[k][0]).join(' ')
 const fish=Object.keys(req).some(k=>species[k])
 const name=fold(items[id][0])
 const primary=name+' '+fold(matches)
 const text=primary+(flexibleFish.has(id)?' '+fold(anyFishNames):'')
 return {id,i,name,primary,text,fish}
})

export function findRecipes(g,query='',category=0){
 const term=fold(query).replace(/\s+/g,' '),words=term.split(' ')
 const ready=[],later=[]
 for(const {id,i,text,fish} of cards){
   if(category===2&&!fish||category===3&&!isDrink(id)||category===4&&!ingredients.has(id))continue
   if(!words.every(w=>text.includes(w)))continue
   if(available(g,recipeNeeds(g,i)))ready.push(i)
   else if(category!==1)later.push(i)
 }
 const list=ready.concat(later)
 // A search for a species should surface its signature dish first.
 const rank=({name,primary})=>name.includes(term)?0:primary.includes(term)?1:2
 return term?list.sort((a,b)=>rank(cards[a])-rank(cards[b])):list
}

export function sourceFor(id){
 if(seeds.includes(id))return 'Vườn của Tâm · '+remaining(items[id][2]*DAY)+' đủ ẩm'
 if(species[id])return 'Câu ở hồ · '+species[id][2]
 if(meatSource.has(id))return 'Tâm phụ trách · '+meatSource.get(id).name
 const h=productSource.get(id)
 if(h)return h.name+' · Tâm thu sản phẩm'
 if(id===8)return 'Vườn táo của Minh'
 const index=recipeIndex.get(id)
 return machines[station(index)][0]+' · '+(ingredients.has(id)?'Sơ chế':'Chế biến')
}
