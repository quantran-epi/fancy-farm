// TEMP ends at 7,500,000 + 65,535 * 24 in engine.ts. The sun map starts
// at 10,000,000. These two libraries have their own address ranges.
export const distanceBase=9100000,gardenBase=9550000
// Orthographic projection has constant scale across the screen. Use CSS
// pixels, with separate thresholds for entering and leaving the close view.
export function farView(previous,scale,quality,indoor){
 if(indoor)return false
 return scale<([54,36,25][quality]+(previous?3:-3))
}
export function distantSet(geometry){
 const names=new Map()
 for(const name in geometry)if(name.startsWith('far_'))names.set(name.slice(4),name)
 return names
}
export const distantObject=(item,names)=>{
 const model=names.get(item[0])
 if(!model)return item
 const copy=item.slice()
 copy[0]=model
 return copy
}
