// Own process: cast.js keeps one table of sculpted meshes per page.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import zlib from 'node:zlib'
import * as f from './dist/farm.js'
import {switchAll} from './dist/power.js'
const noonVN=Date.UTC(2026,11,27,5),HOUR=3600000
test('With every sculpted pack loaded, the overview draws people, walkers and lamps at each zoom',async()=>{
 const previous=new Map(),noop=()=>{},night=noonVN+9*HOUR
 const ctx=new Proxy({},{get:(_,k)=>k==='measureText'?s=>({width:s.length*7}):/Gradient/.test(k)?()=>({addColorStop:noop}):noop})
 let sprites=0,packs=0,loop=noop
 const gl=new Proxy({},{get:(_,k)=>k==='bufferData'?(_,d)=>{if(d instanceof Float32Array&&d.length%12===0)sprites+=d.length/12}:
   k==='getParameter'?()=>8192:k==='FRAMEBUFFER_COMPLETE'||k==='checkFramebufferStatus'?(k[0]==='F'?1:()=>1):/^get(Shader|Program)Parameter$/.test(k)?()=>1:/^create/.test(k)?()=>({}):noop})
 const canvas={style:{},getContext:k=>k==='2d'?ctx:gl,addEventListener:noop}
 const api={window:globalThis,Path2D:class{constructor(){return new Proxy({},{get:()=>noop})}},addEventListener:noop,innerWidth:1000,innerHeight:700,devicePixelRatio:1,
   requestAnimationFrame:cb=>{loop=cb},
   fetch:async url=>{if(url.endsWith('-cast.bin.gz'))packs++;return new Response(fs.readFileSync('dist/'+url))},
   document:{hidden:false,createElement:()=>({getContext:()=>ctx}),querySelector:q=>q==='#world'?canvas:{...canvas},getElementById:()=>({hidden:true,style:{}})},
// The size comes from the header of the real sheet, lossy or extended WebP.
   createImageBitmap:async b=>{
     assert.ok(b.size>1e5);const v=new DataView(await b.arrayBuffer()),wide=v.getUint32(12)===0x56503858
     return {width:wide?(v.getUint32(24,true)&0xffffff)+1:v.getUint16(26,true)&0x3fff,
       height:wide?(v.getUint32(26,true)>>>8)+1:v.getUint16(28,true)&0x3fff,close:noop}},
   Date:class extends Date{static now(){return night}}}
 for(const [k,v] of Object.entries(api)){previous.set(k,globalThis[k]);globalThis[k]=v}
 const warn=console.warn,complaints=[];console.warn=(...v)=>complaints.push(v.join(' '))
 try{
   const world=await import('./dist/world.js?packs'),g=f.start(0,night)
   await world.init(g,noop)
   await new Promise(done=>setTimeout(done,3000))
   assert.equal(packs,13);assert.deepEqual(complaints,[])
   world.weather(1,0);switchAll(g,true,night)
   let ms=100
   for(const zoom of [1.7,.62,.478,.34]){
     world.overlook(0,1,zoom,.2,.72)
     // One missing mesh throws here and blanks the rest of the frame.
     for(let i=0;i<24;i++){sprites=0;loop(ms+=150)}
     assert.ok(sprites>10,zoom+' lost its lamps: '+sprites)
   }
 }finally{
   console.warn=warn
   for(const [k,v] of previous)if(v===undefined)delete globalThis[k];else globalThis[k]=v
 }
})

// Regression: parts of the wall share the world origin. Culling them by that point
// removed whole walls as soon as the overview turned or moved off the middle.
test('Nothing of the fortress or the ground vanishes while any part of it is on screen',async()=>{
 const {installCast}=await import('./dist/cast.js'),{ball,inView}=await import('./dist/gpu.js'),{eyeCamera}=await import('./dist/eyes.js')
 const geo={};installCast(new Uint8Array(zlib.gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz'))),geo)
 const meshes=Object.entries(geo).map(([id,[ptr,n,,block]])=>{
   const v=new Int16Array(block.buffer,ptr,n*6);return [id,v,ball(v,6,.001)]})
 let hidden=0,shown=0
 for(const [w,h] of [[390,844],[1280,800]])for(const unit of [14,37,80])for(const pitch of [.43,.72,1.15])for(let yaw=0;yaw<6.2;yaw+=.52)for(const [x,z] of [[0,1],[-12,6],[13,-11],[0,9]]){
   const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),hw=w/2/unit,hh=h/2/unit
   const over={x,z,sy,cy,sp,cp,hw,hh},eye=eyeCamera({x,z,eye:1.63},{yaw,pitch:pitch-.7,zoom:1},w,h,false)
   for(const [id,v,round] of meshes)for(const cam of unit===14?[over,eye]:[over]){
     if(inView(cam,round,0,0,0)){shown++;continue}
     hidden++
     for(let i=0;i<v.length;i+=6){
       const a=v[i]*.001,b=v[i+1]*.001,c=v[i+2]*.001
       if(cam===eye){const [u,t,d]=eye.project(a,b,c);assert.ok(d<.08||u<0||u>w||t<0||t>h,id)}
       else{const dx=a-x,dz=c-z;assert.ok(Math.abs(cy*dx-sy*dz)>hw||Math.abs((dx*sy+dz*cy)*sp+(.4-b)*cp)>hh,id+' culled on screen')}
     }
   }
 }
 assert.ok(shown>500&&hidden>500)
 // A part that is turned, tilted and scaled keeps its sphere around the same place.
 const cam={x:0,z:0,sy:0,cy:1,sp:1,cp:0,hw:1,hh:1}
 assert.ok(inView(cam,[0,0,5,.1],0,0,-5)&&!inView(cam,[0,0,5,.1],0,0,0)&&inView(cam,[5,0,0,.1],0,0,5,Math.PI/2)&&inView(cam,[0,5,0,.1],5,0,0,0,1,1,1,Math.PI/2))
})
test('Slow GPU frames lower the pixel density, and a cap that is not the GPU gives it back',async()=>{
 const {pacer}=await import('./dist/camera.js')
 const run=(pace,ms,n=75)=>{let v;for(let i=0;i<n;i++)v=pace(ms);return v}
 assert.equal(run(pacer(),16.7,400),1)
 const gpu=pacer();assert.ok(run(gpu,40)<1);assert.ok(run(gpu,30)<.8);assert.ok(run(gpu,18)>.6)
 const saver=pacer();assert.ok(run(saver,33.3)<1);assert.equal(run(saver,33.3),1);assert.equal(run(saver,33.3,500),1)
 const hitch=pacer();for(let i=0;i<300;i++)hitch(i%40?16.7:400);assert.equal(hitch(16.7),1)
})
