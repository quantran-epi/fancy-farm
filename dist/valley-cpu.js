// The software renderer reads signed millimetres. Give each mesh its own
// scale, so even a river spanning the map fits into the existing format.
// Reuse the tail of the temporary vertex array for one source at a time.
// engine.draw consumes it immediately and writes vertices from TEMP up.
import {distanceBase} from './detail.js'
const TEMP=7500000
export function packScenery({positions,normals,colors,indices,unit=1}){
 const count=positions.length/3,bytes=new Uint8Array(count*12+indices.byteLength)
 const start=distanceBase-bytes.length
 if(start<TEMP+count*24)throw Error('Mô hình vượt vùng đỉnh tạm')
 for(const p of positions)unit=Math.max(unit,Math.ceil(Math.abs(p)/32))
 const view=new DataView(bytes.buffer)
 for(let i=0;i<count;i++)for(let j=0;j<3;j++){
  const k=i*3+j
  view.setInt16(i*12+2*j,Math.round(positions[k]*1000/unit),true)
  view.setInt8(i*12+6+j,Math.round(normals[k]*127))
  view.setUint8(i*12+9+j,Math.round(colors[k]*255))
 }
 bytes.set(new Uint8Array(indices.buffer,indices.byteOffset,indices.byteLength),count*12)
 return {bytes,start,count,faces:indices.length/3,unit}
}

export function valleyCPU(eng,land,life){
 const packed=new Map()
 function draw(mesh,list){
  if(!packed.has(mesh))packed.set(mesh,packScenery(mesh))
  const {bytes,start,count,faces,unit}=packed.get(mesh)
  new Uint8Array(eng.memory.buffer,start,bytes.length).set(bytes)
  for(const [,x,y,z,yaw,sx,sy,sz,roll] of list)
   eng.draw(start,count,faces,3,x,y,z,yaw,unit*sx,unit*sy,unit*sz,roll)
 }
 const identity=[['',0,0,0,0,1,1,1,0]]
 function instances(camera,items,meshes){
  const groups=new Map()
  for(const item of items){
   const [name,x,y,z,,sx,sy,sz]=item
   if(!meshes[name])continue
   const r=Math.max(sx,sy,sz)*(name==='outerArch'||name==='outerPeakCrag'?12:name.startsWith('camp_')?meshes[name].radius:name.startsWith('outer')?4:name==='whale'?3.3:2)
   if(!camera.sees(x,y,z,r))continue
   if(!groups.has(name))groups.set(name,[])
   groups.get(name).push(item)
  }
  for(const [name,items] of groups)draw(meshes[name],items)
 }
 return {
  scenery(camera){
   for(const chunk of land.terrainChunks)
    if(camera.sees(chunk.cx,0,chunk.cz,chunk.radius))draw(chunk,identity)
   draw(land.waterMesh,identity)
   for(const tile of land.seaTiles)
    if(camera.sees(tile.cx,tile.cy,tile.cz,tile.radius))draw(tile,identity)
   instances(camera,land.items,land.props)
  },
  wildlife(camera,t,field){instances(camera,life.sample(t,camera,field),life.meshes)}
 }
}
