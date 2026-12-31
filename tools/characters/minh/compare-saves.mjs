// Load the same saved slots through the pre-integration and current code.
// Only run with a trusted checkout. No browser storage or real save is used.
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

if(!process.argv[2])throw Error('Expected a path to the previous checkout')
const t=Date.UTC(2027,0,1,3,5)
Date.now=()=>t
async function library(root){
 const modules={}
 for(const key of ['farm','life','work','lake','operations','frontier','relief-scene']){
   modules[key]=await import(pathToFileURL(resolve(root,'dist',key+'.js')))
 }
 return modules
}
const old=await library(process.argv[2]),current=await library('.')
const copy=g=>JSON.parse(JSON.stringify(g))
const stocks=g=>copy([g.started,g.inv,g.plots,g.power,g.guard.armory,g.guard.ammo,
 g.guard.materials,g.fleet,g.life.activity,g.life.catches,g.rescue,g.outposts])

function slot(kind){
 const g=old.farm.start(0,t)
 if(kind==='walk')assert.ok(old.work.planWork(g,'reap',{fields:[0],id:g.plots[0].id,field:0},t))
 if(kind==='eat'){
   g.inv[10]=3
   assert.ok(old.life.beginActivity(g,'eat',{id:10,inside:true,name:'Bánh mì'},t))
 }
 if(kind==='sleep')assert.ok(old.life.beginActivity(g,'sleep',{inside:true},t))
 if(kind==='fish'){
   assert.ok(old.work.planWork(g,'fish',{},t))
   old.work.advanceWork(g,true,t+1000)
   old.lake.landFish(g,t+1200,()=>.32)
 }
 if(kind==='truck'){
   const target=old.frontier.districts.findIndex(d=>!d.hostile)
   assert.ok(old.operations.deploy(g,target,0,1,0,t))
 }
 return g
}

function restore(api,g,kind){
 const truck=g.rescue.job
 const at=truck?t+Math.floor(.5*truck.travel):t+5000
 const one=api.farm.migrate(copy(g),at)
 const first=stocks(one)
 const two=api.farm.migrate(copy(one),at)
 assert.deepEqual(stocks(two),first,kind+' repeated reload')
 if(kind==='walk'){
   api.work.advanceWork(two,true,at+100)
   api.work.advanceWork(two,true,at+1800)
   assert.equal(two.inv[g.plots[0].id],g.inv[g.plots[0].id]+3)
 }
 if(truck){
   const {resumePickup,reliefFocus}=api['relief-scene']
   const j=resumePickup(two.rescue.job,{start:truck.start,source:truck.source},at)
   assert.ok(j)
   assert.deepEqual(reliefFocus(truck,at),reliefFocus(j,at))
 }
 const until=truck?truck.end+500:at+2000
 const three=api.farm.migrate(copy(two),until)
 if(truck)assert.equal(three.rescue.job,null)
 if(kind==='eat')assert.equal(three.inv[10],2)
 if(kind==='sleep')assert.equal(three.life.activity.key,kind)
 if(kind==='fish')assert.deepEqual(three.inv,g.inv)
 const four=api.farm.migrate(copy(three),until)
 assert.deepEqual(stocks(four),stocks(three))
 return [first,stocks(four)]
}

for(const kind of ['walk','eat','sleep','fish','truck']){
 const g=slot(kind)
 assert.deepEqual(restore(current,g,kind),restore(old,g,kind),kind+' vs original')
 console.log('matched',kind)
}
