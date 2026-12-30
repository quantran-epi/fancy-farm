// Fixed camera microbenchmark. This measures CPU pose construction, not display FPS.
import {start} from '../dist/farm.js'
import {districts} from '../dist/frontier.js'
import {drawFrontier} from '../dist/front-scene.js'
import assert from 'node:assert/strict'
const t=Date.UTC(2026,11,30,0),g=start(0,t),d=districts[5]
const clip={hw:1.92,hh:3.92,sees(x,y,z,r){
 return Math.abs(x-d.x+2.91)<=this.hw+r&&Math.abs(z-d.z-.45)<=this.hh+r*2
}}
const all={sees:(x,y,z,r)=>clip.sees(x,y,z,r)}
function run(view,frames){
 let count=0,visible=[]
 const pose=(name,x,z,a,size,y=0,roll=0,height=size,width=size)=>{
   count++
   if(clip.sees(x,y,z,Math.max(.5*size,.5*height,.5*width)))visible.push([name,x,y,z])
 }
 const begin=performance.now()
 for(let i=0;i<frames;i++){
   visible.length=0
   drawFrontier(g,view,t+i*16,pose)
 }
 return {calls:count/frames,ms:(performance.now()-begin)/frames,visible}
}
for(const view of [all,clip])run(view,300)
const a=[],b=[]
for(let i=0;i<5;i++){
 const raw=run(all,700),cut=run(clip,700)
 a.push(raw.ms);b.push(cut.ms)
 assert.deepEqual(cut.visible,raw.visible)
 if(!i)console.log('Mesh submissions per frame',raw.calls,cut.calls)
}
const median=a=>a.sort((x,y)=>x-y)[2].toFixed(3)
console.log('Median pose generation in ms',median(a),median(b))
