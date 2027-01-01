// Own process: cast.js keeps one table of sculpted meshes per page.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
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
 const api={window:globalThis,addEventListener:noop,innerWidth:1000,innerHeight:700,devicePixelRatio:1,
   requestAnimationFrame:cb=>{loop=cb},
   fetch:async url=>{if(url.endsWith('-cast.bin.gz'))packs++;return new Response(fs.readFileSync('dist/'+url))},
   document:{hidden:false,querySelector:q=>q==='#world'?canvas:{...canvas},getElementById:()=>({hidden:true,style:{}})},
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
