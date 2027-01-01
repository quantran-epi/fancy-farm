import {distanceBase,gardenBase} from './detail.js'
import {store} from './yard-plan.js'
// The packed library lives between the software shadow map and colour buffer
// (SM + 1536² * 4 through BASE in engine.ts), separate from the terrain.
// Field crew between the last ground tile and the software vertex buffer.
// The lodge follows the village pack, before terrain begins at 4,390,000.
export const lodgeBase=4340000
export const scoutBase=7410000
export const householdBase=9264000,watchBase=9872000
export const storeBase=19440000,houseBase=19668000
export const hydroBase=19700000,armoryBase=19874000,raiderBase=19904000
// Outfits follow raiders, up to the software framebuffer in engine.ts.
export const outfitBase=20000000
export function unpackStore(bytes,base=storeBase){
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0,true)
 const spec=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)))
 const data=bytes.subarray(4+n)
 let size=0
 for(const [,p,vertices,faces] of spec){
   if(p!==size||vertices<=0||faces<=0)throw Error('Sai dữ liệu mô hình')
   size+=vertices*12+faces*6
 }
 const limit=base===outfitBase?20500000:base===lodgeBase?4390000:base===scoutBase?7500000:base===distanceBase?householdBase:base===householdBase?gardenBase:base===gardenBase?watchBase:base===watchBase?10000000:base===storeBase?houseBase:base===houseBase?hydroBase:base===hydroBase?armoryBase:base===armoryBase?raiderBase:20000000
 if(size!==data.length||base+size>limit)throw Error('Thiếu dữ liệu mô hình')
 return {spec,data}
}

import {seeds,cropMeshes} from './farm.js'
import {isDrink} from './life.js'
import {fishIds} from './lake.js'
import {ingredients} from './catalog.js'
import {productSource,meatSource} from './herds.js'

export const {x:storeX,z:storeZ}=store
// A single saved count per item. Each ID has exactly one storage location,
// so old saves, cooking and deliveries always see the same quantities.
export const shelves=[
 ['Ngũ cốc',-2.728,-2.245,[1,52,76]],['Bột',0,-2.245,[16,77,84]],['Len cừu',2.728,-2.245,[152]],
 ['Đậu khô',-2.81,1.32,[53,54]],['Đường mía',2.81,1.32,[78]]
]
const dryShelf=new Map(shelves.flatMap((s,i)=>s[3].map(id=>[id,i])))
const drawers=['Thịt và cá','Trứng và sữa','Rau củ và trái cây','Nguyên liệu tươi','Món đã làm','Đồ uống']
export const storageFor=id=>dryShelf.has(Number(id))?'kho':'tủ lạnh'
function drawer(id){
 if(meatSource.has(id)||fishIds.includes(id))return 0
 if(productSource.has(id)||[80,81,83].includes(id))return 1
 if(seeds.includes(id)||id===8)return 2
 if(ingredients.has(id))return 3
 return isDrink(id)?5:4
}
function stock(inv,cold){
 const groups=(cold?drawers:shelves.map(s=>s[0])).map(label=>({label,count:0,ids:[]}))
 for(let id=0;id<inv.length;id++){
   if(!inv[id]||dryShelf.has(id)===cold)continue
   const group=groups[cold?drawer(id):dryShelf.get(id)]
   group.ids.push(id)
   group.count+=inv[id]
 }
 return groups
}
export const shelfStock=inv=>stock(inv,false)
export const fridgeStock=inv=>stock(inv,true)
function productMesh(id){
 if(cropMeshes[id])return cropMeshes[id]
 if(id===152)return 'produce152'
 if(id===76||id===78)return 'dish'+id
 return 'flourSack'
}
// Display one example of each type first. The label always counts the full stack.
export function arrangeStore(inv,wood,put){
 const stock=shelfStock(inv)
 put('storeRoom',0,0)
 for(const [i,[,x,z]] of shelves.entries()){
   const bin=i>=3,{ids}=stock[i]
   put(bin?'storeBin':'storeRack',x,z)
   let n=0
   for(let layer=0;layer<9&&n<(bin?6:9);layer++)for(const id of ids){
     if(inv[id]<=layer||n>=(bin?6:9))continue
     const mesh=productMesh(id),j=Math.floor(n/3)
     const y=bin?.76:.32+j*.772
     const s=cropMeshes[id]?.64:.91
     put(mesh,x+(n%3-1)*.71,z+(bin?.3-j*.61:0),s,.11*(n%3-1),y)
     n++
   }
 }
 for(let i=0;i<Math.min(wood,3);i++)put('logs',-3.45,-.38,.84,0,.023+i*.61)
 return stock
}
