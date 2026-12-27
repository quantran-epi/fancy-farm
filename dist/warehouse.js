// The packed library lives between the software shadow map and colour buffer
// (SM + 1536² * 4 through BASE in engine.ts), separate from the terrain.
export const storeBase=19440000
export function unpackStore(bytes){
 const n=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0,true)
 const spec=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+n)))
 const data=bytes.subarray(4+n)
 let size=0
 for(const [,p,vertices,faces] of spec){
   if(p!==size||vertices<=0||faces<=0)throw Error('Sai dữ liệu nhà kho')
   size+=vertices*12+faces*6
 }
 if(size!==data.length||storeBase+size>20000000)throw Error('Thiếu mô hình nhà kho')
 return {spec,data}
}
