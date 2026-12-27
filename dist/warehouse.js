// The packed library lives between the software shadow map and colour buffer
// (SM + 1536² * 4 through BASE in engine.ts), separate from the terrain.
export const storeBase=19440000
export const hydroBase=19700000
export function unpackStore(bytes,base=storeBase){
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0,true)
 const spec=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)))
 const data=bytes.subarray(4+n)
 let size=0
 for(const [,p,vertices,faces] of spec){
   if(p!==size||vertices<=0||faces<=0)throw Error('Sai dữ liệu mô hình')
   size+=vertices*12+faces*6
 }
 if(size!==data.length||base+size>(base===storeBase?hydroBase:20000000))throw Error('Thiếu dữ liệu mô hình')
 return {spec,data}
}

import {seeds,cropMeshes} from './farm.js'
import {fishIds} from './lake.js'
import {ingredients} from './catalog.js'
import {productSource,meatSource} from './herds.js'

export const storeX=7.34,storeZ=-5.47
export const shelves=[
 ['Rau quả',-2.728,-2.245],['Chăn nuôi',0,-2.245],['Món ăn',2.728,-2.245],
 ['Cá',-2.81,1.32],['Sơ chế',2.81,1.32]
]
export function shelfStock(inv){
 const groups=shelves.map(()=>({count:0,ids:[]}))
 for(let id=0;id<inv.length;id++){
   if(!inv[id])continue
   const i=seeds.includes(id)||id===8?0:productSource.has(id)||meatSource.has(id)?1:
     fishIds.includes(id)?3:ingredients.has(id)?4:2
   groups[i].ids.push(id)
   groups[i].count+=inv[id]
 }
 return groups
}
function productMesh(id){
 if(id===8)return 'storeApple'
 if(id===6)return 'eggs'
 if(id===7)return 'milk'
 if(id===16)return 'flourSack'
 if(cropMeshes[id])return cropMeshes[id]
 if(fishIds.includes(id))return 'fish'+id
 if(productSource.has(id)||meatSource.has(id))return 'produce'+id
 return 'dish'+id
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
     const y=bin?.76+(i===3?.16:0):.32+j*.772
     const s=mesh==='milk'||mesh==='eggs'||i===3?.65:mesh==='grain'?.638:i===2?1.24:.91
     put(mesh,x+(n%3-1)*.71,z+(bin?.3-j*.61:0),s,.11*(n%3-1),y)
     n++
   }
 }
 for(let i=0;i<Math.min(wood,3);i++)put('logs',-3.45,-.38,.84,0,.023+i*.61)
 return stock
}
