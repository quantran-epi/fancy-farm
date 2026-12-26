import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as f from './dist/farm.js'
const t=1700000000000
test('each crop costs seeds exactly once and yields 3 only at maturity',()=>{
 for(let id=0;id<6;id++){
  const g=f.start(0,t),coins=g.coins,n=g.inv[id]
  assert.equal(f.plant(g,0,id,t),false)
  assert.ok(f.plant(g,10,id,t));assert.equal(g.coins,coins-f.items[id][3])
  assert.equal(f.plant(g,10,id,t),false)
  let end=g.plots[10].end
  assert.equal(f.harvest(g,10,end-1),false);assert.ok(f.harvest(g,10,end))
  assert.equal(f.harvest(g,10,end+1),false);assert.equal(g.inv[id],n+3)
 }
})
test('watering and rain advance remaining time only once',()=>{
 for(const rain of [true,false]){
  let g=f.start(0,t);f.plant(g,10,0,t);let xp=g.xp
  assert.ok(f.water(g,10,t+8000,rain))
  assert.equal(g.plots[10].end,t+13200)
  assert.equal(f.water(g,10,t+8100,!rain),false);assert.equal(g.xp,xp+(rain?0:2))
  assert.equal(f.water(g,11,t),false);assert.equal(f.water(g,0,t),false)
 }
})
test('no money, repeat building and expansion beyond 18 plots cannot debit',()=>{
 let g=f.start(0,t);g.coins=0
 assert.equal(f.buy(g,0),false);assert.equal(f.plant(g,10,0,t),false)
 g.coins=5000
 for(let i=0;i<4;i++){assert.ok(f.buy(g,i));let balance=g.coins;assert.equal(f.buy(g,i),false);assert.equal(g.coins,balance)}
 for(let i=0;i<3;i++)assert.ok(f.buy(g,4))
 assert.equal(g.plots.length,18);assert.equal(f.buy(g,4),false)
})
test('new game, sandbox and 3 minute contest remain independent',()=>{
 let normal=f.start(0,t),free=f.start(1,t),timed=f.start(2,t)
 free.coins=0;assert.ok(f.buy(free,1));assert.ok(f.plant(free,10,0,t))
 assert.equal(timed.limit,t+180000);assert.equal(normal.build.length,0)
 assert.equal(timed.plots[10],null);assert.equal(free.coins,0)
})
test('inventory, rewards and delivery transactions reject missing goods',()=>{
 let g=f.start(0,t),snap=JSON.stringify(g)
 assert.equal(f.deliver(g,1),false);assert.equal(JSON.stringify(g),snap)
 assert.equal(f.sell(g,1,-1),false);assert.equal(f.sell(g,1,9),false)
 assert.equal(f.sell(g,1,4),16);assert.equal(g.inv[1],0)
 assert.equal(f.claim(g,1),false);assert.ok(f.claim(g,0));assert.equal(f.claim(g,0),false)
 g.inv.fill(999)
 for(let n=0;n<30;n++){assert.ok(f.deliver(g,1)>0);assert.equal(new Set(g.orders).size,3)}
})
test('animals and upgrades work across a saved game reload',()=>{
 let g=f.start(0,t)
 for(let i=0;i<2;i++){
  assert.equal(f.milk(g,i,t),3-i);assert.equal(f.milk(g,i,t),false)
  g.inv[1-i]=2;assert.ok(f.feed(g,i,t));assert.equal(g.inv[1-i],0)
  assert.equal(f.feed(g,i,t),false);assert.equal(f.milk(g,i,t+1500),false)
 }
 f.buy(g,2);g=JSON.parse(JSON.stringify(g))
 for(let i=0;i<2;i++)assert.equal(f.milk(g,i,t+40000),(3-i)*2)
})
test('all recipes consume once, block parallel jobs and produce one item',()=>{
 for(let i=0;i<f.crafts.length;i++){
  let g=f.start(0,t),[id,req,sec]=f.crafts[i];g.inv.fill(0)
  assert.equal(f.produce(g,i,t),false)
  Object.assign(g.inv,req);assert.ok(f.produce(g,i,t))
  assert.equal(f.produce(g,i,t),false);assert.equal(f.collect(g,t+1,f.station(i)),false)
  assert.ok(f.collect(g,t+sec*1000,f.station(i)));assert.equal(g.inv[id],1)
  assert.equal(f.collect(g,t+sec*2000,f.station(i)),false)
 }
})
test('all exported model indices fit their buffers',()=>{
 const data=gunzipSync(fs.readFileSync('dist/village.bin.gz'))
 for(let [name,p,v,f] of JSON.parse(fs.readFileSync('dist/models.json'))){
   assert.ok(v>0&&f>0)
   for(let j=0;j<f*3;j++)assert.ok(data.readUInt16LE(p+12*v+j*2)<v,name)
 }
})
test('renderer depth buffer survives four viewpoints and three resolutions',async()=>{
 let data=gunzipSync(fs.readFileSync('dist/village.bin.gz')),spec=JSON.parse(fs.readFileSync('dist/models.json'))
 let {instance:{exports:e}}=await WebAssembly.instantiate(fs.readFileSync('dist/engine.wasm'),{env:{abort(){throw Error('aborted')}}})
 new Uint8Array(e.memory.buffer,65536,data.length).set(data)
 for(let [w,h] of [[360,780],[844,390],[1456,900]])for(let yaw of [-3.14,-1.57,.32,1.57]){
   e.camera(w,h,60,yaw,.7,0,0);e.begin(1);e.begin(0)
   let [,p,n,f]=spec[0];e.draw(65536+p,n,f,0,0,0,0,0,1,1,1,0);e.begin(3)
   assert.ok(e.pick(w/2,h/2)>0);assert.equal(e.pick(-1,-1),-50)
 }
})
test('two jobs per machine run in order, independent machines run together',()=>{
 const g=f.start(0,t);g.inv.fill(90)
 assert.equal(g.inv.length,f.items.length)
 assert.ok(f.produce(g,0,t));assert.ok(f.produce(g,2,t));let saved=g.inv.slice()
 assert.equal(f.produce(g,4,t),false);assert.deepEqual(g.inv,saved)
 assert.ok(f.produce(g,3,t));assert.equal(g.queues[3][0].start,t)
 assert.equal(g.queues[1][1].start,g.queues[1][0].end)
 assert.ok(f.collect(g,t+11000,1));assert.equal(f.collect(g,t+12000,1),false)
 assert.ok(f.collect(g,t+18000,3));assert.ok(f.collect(g,t+34000,1))
})
test('eating, producing, collection, hunger and restored saved deadlines',()=>{
 for(let i=0;i<=1;i++){
   const g=f.start(0,t);g.inv[1-i]=2;let state=at=>f.animalState(g,i,at).status
   assert.equal(state(t),'ready');f.milk(g,i,t);assert.equal(state(t),'hungry')
   assert.ok(f.feed(g,i,t));assert.equal(state(t+10),'eating')
   assert.equal(state(t+f.animalDuration(g,i)*.6),'working')
   assert.equal(state(g.animals[i]),'ready')
 }
})
test('existing saves retain pending produce and inventory',()=>{
 const g=f.start(0,t);delete g.queues;g.craft={id:10,end:t+2000};g.inv.length=16
 f.migrate(g);assert.equal(g.inv.length,f.items.length);assert.equal(g.queues[1].length,1);assert.ok(f.collect(g,t+2100,1))
})
test('WebGL camera keeps pixel density while moving, resolves crops and updates visible models',async()=>{
 const previous=new Map(),noop=()=>{},commands=[],ctx=new Proxy({},{get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop:noop}):noop})
 function mock(key,value){previous.set(key,globalThis[key]);globalThis[key]=value}
 try{
  const gl=new Proxy({FRAMEBUFFER_COMPLETE:1},{get:(o,n)=>{
   if(n in o)return o[n]
   if(n==='getParameter')return ()=>8192
   if(n==='checkFramebufferStatus'||n==='getShaderParameter'||n==='getProgramParameter')return ()=>1
   if(n==='drawElementsInstanced')return (...args)=>{commands.push(args[4]);assert.ok(args[1]>0&&args[4]>0)}
   return noop
  }})
  const canvas={style:{},setPointerCapture:noop,getContext(kind){return kind==='2d'?ctx:gl},addEventListener:noop}
  mock('fetch',async url=>new Response(fs.readFileSync('dist/'+url)))
  mock('document',{hidden:false,querySelector:q=>q==='#world'?canvas:{...canvas},getElementById:q=>({hidden:true})})
  mock('window',globalThis);mock('addEventListener',noop)
  mock('innerWidth',1000);mock('innerHeight',700);mock('devicePixelRatio',2)
  let loop=()=>{},taps=[]
  mock('requestAnimationFrame',cb=>{loop=cb})
  const world=await import('./dist/world.js')
  const state=f.start()
  await world.init(state,(a,i)=>taps.push([a,i]))
  assert.equal(world.hardware(),true)
  assert.equal(canvas.width,2000)
  assert.ok(commands.length>10)
  const tap=(x,y)=>{const e={pointerId:1,clientX:x,clientY:y,type:'pointerup',button:0};canvas.onpointerdown(e);canvas.onpointerup(e)}
  tap(452,366);tap(405,171);tap(313,317);tap(697,194)
  assert.deepEqual(taps,[['plot',5],['home',-1],['animals',-1],['craft',-1]])
  world.magnify(1.5);world.swivel(.44)
  f.harvest(state,5);world.sync()
  for(let i=1;i<=30;i++)loop(i*16.66)
  assert.equal(canvas.width,2000)
  assert.equal(world.population(),174)
  world.enter(true)
  loop(519)
  const touch=(x,y,z)=>{
    const a=.304,b=.615,s=700/12.889
    tap(500+s*((x+.37)*Math.cos(a)-(z+1.245)*Math.sin(a)),
        350+s*(Math.sin(b)*((x+.37)*Math.sin(a)+(z+1.245)*Math.cos(a))+Math.cos(b)*(.4-y)))
  }
  taps=[]
  touch(3.65,1.28,-3.31);touch(-4,1,-2.24)
  touch(3.17,1,.56);touch(-2.469,1.07,1.08)
  assert.deepEqual(taps.map(a=>a[0]),['station-3','bed','meal','radio'])
  for(const action of ['eat','sleep','coffee','nap','pet','flame']){
    world.interact(action);world.sync(true);loop(542)
  }
  world.enter(false);world.interact('watch')
  state.build=[true,true,true,true];world.sync(true);world.go(1.189,8.933,1.684)
  for(let i=31;i<=60;i++)loop(i*16.66)
  assert.equal(canvas.width,2000)
  assert.ok(commands.length>200)
 }finally{for(let [key,value] of previous){if(value===undefined)delete globalThis[key];else globalThis[key]=value}}
})

import {tick,meals,eat,enjoy,warm,can,fresh,dayOf,clockText} from './dist/life.js'
test('legacy save gains a diary without changing stocks, crops or machine queues',()=>{
 const g=f.start(0,t)
 assert.ok(f.produce(g,0,t))
 const original=g.queues[1][0].end
 delete g.life;g.inv=g.inv.slice(0,18)
 const loaded=f.migrate(JSON.parse(JSON.stringify(g)))
 assert.equal(loaded.inv[1],4)
 assert.equal(loaded.inv.length,f.items.length)
 assert.equal(loaded.queues[1][0].end,original)
 assert.equal(loaded.plots[2].id,3)
 assert.equal(loaded.life.journal.length,1)
 assert.equal(dayOf(loaded.life),1)
})
test('one serving is deducted, dishes and cup persist until washed, fullness is capped',()=>{
 const g=f.start(0,t)
 assert.ok(!can(g,'coffee'))
 f.milk(g,1,t)
 assert.ok(enjoy(g,'coffee'))
 assert.ok(!enjoy(g,'coffee'))
 assert.equal(g.inv[7],1)
 assert.ok(!eat(g,6,'egg'))
 g.inv[18]=2
 assert.ok(eat(g,18,f.items[18][0]));assert.equal(g.life.hunger,100)
 assert.ok(!eat(g,18,f.items[18][0]))
 assert.equal(g.inv[18],1)
 const loaded=f.migrate(JSON.parse(JSON.stringify(g)))
 assert.equal(loaded.life.plate,18)
 assert.ok(enjoy(loaded,'tidy'))
 assert.equal(loaded.life.cup,false)
 assert.equal(loaded.life.plate,null)
 assert.ok(!enjoy(loaded,'tidy'))
})
test('sleep reaches dawn, conserves energy and advances growing, fed animals and both jobs',()=>{
 const g=f.start(0,t)
 g.inv.fill(10)
 assert.ok(f.produce(g,0,t)&&f.produce(g,2,t)&&f.plant(g,10,5,t))
 f.milk(g,0,t);f.milk(g,1,t)
 assert.ok(f.feed(g,0,t))
 g.life.rest=0
 assert.ok(enjoy(g,'sleep'))
 assert.equal(dayOf(g.life),2)
 assert.equal(clockText(g.life.minutes),'06:30')
 assert.equal(g.life.rest,100)
 assert.equal(g.life.hunger,50)
 assert.ok(f.harvest(g,10,t))
 assert.equal(f.animalState(g,0,t).status,'ready')
 assert.equal(f.animalState(g,1,t).status,'hungry')
 assert.ok(f.collect(g,t,1)&&f.collect(g,t,1))
 assert.ok(!f.collect(g,t,1))
 g.life.minutes=1440+31
 enjoy(g,'sleep')
 assert.equal(dayOf(g.life),2)
 assert.equal(clockText(g.life.minutes),'06:30')
})
import {camps,pack,release,advance,runnerPosition,routes,winch,horde,radius,wander} from './dist/valley.js'
test('a crate requires real stock and is paid for once, no automatic supplies on a new day',()=>{
 const g=f.start(),inv=g.inv.slice()
 for(const invalid of [{},{0:1},{1:-1},{1:2.5},{1:5},{16:2},{111:1},{'01':1}])assert.equal(pack(g,invalid),false)
 assert.deepEqual(g.inv,inv)
 assert.ok(enjoy(g,'watch'));enjoy(g,'radio');enjoy(g,'sleep')
 assert.deepEqual(g.inv,inv)
 g.inv[1]=10
 assert.equal(pack(g,{1:6,16:1}),false)
 assert.ok(pack(g,{1:5,16:1}))
 assert.ok(!pack(g,{1:1}))
 assert.equal(g.inv[1],5);assert.equal(g.inv[16],0)
 assert.equal(advance(g,.5),undefined);assert.equal(g.drop.phase,'loading')
 assert.equal(release(g),true);assert.equal(release(g),false)
})
test('all camps can reach the winch, one carrier returns, restored saves complete exactly once',()=>{
 const winners=new Set()
 for(let i=0;i<100;i++){
   let g=f.start()
   g.inv.fill(5)
   g.life.deliveries=i;g.life.lastCamp=i%5
   const id=i%21
   assert.ok(pack(g,{[id]:2}))
   assert.equal(release(g),true)
   let events=[],winner=-1
   for(let j=0;j<1600&&g.drop;j++){
     const event=advance(g,1/30)
     if(!event)continue
     events.push(event)
     if(event==='found'){
       winner=g.drop.winner
       const p=runnerPosition(g.drop,winner)
       assert.ok(Math.hypot(p.x-winch[0],p.z-winch[1])<.714)
     }
     g=f.migrate(JSON.parse(JSON.stringify(g)))
   }
   assert.deepEqual(events,['landed','found','carrying','home'])
   assert.equal(g.drop,null)
   assert.equal(g.life.lastCamp,winner)
   assert.equal(g.life.rescued[winner],2)
   assert.equal(g.life.deliveries,i+1)
   assert.equal(g.inv[id],3);assert.ok(g.life.journal[0][1].includes(camps[winner].name))
   winners.add(winner)
   assert.equal(advance(g,1),undefined)
   assert.ok(pack(g,{[id]:1}))
 }
 assert.equal(winners.size,camps.length)
})
test('valley is open only on three sides and paths clear zombie patrols',()=>{
 assert.equal(horde.length,174)
 for(const o of horde)for(let t=0;t<21;t++){
   const [x,z]=wander(o,t)
   assert.ok(z> -8&&radius(x,z)>1.15)
 }
 for(const path of routes)for(const p of path){
   assert.ok(p.z>0&&radius(p.x,p.z)>1.13)
   for(const o of horde)assert.ok(Math.hypot(o.x-p.x,o.z-p.z)>1.18)
 }
})
test('cat friendship, broadcast, daily rituals, warmth and mood survive saves',()=>{
 const g=f.start(),l=g.life
 assert.ok(enjoy(g,'pet'));assert.ok(!enjoy(g,'pet'))
 assert.ok(!enjoy(g,'treat'));g.inv[9]=1;assert.ok(enjoy(g,'treat'))
 assert.equal(l.bond,5);assert.equal(g.inv[9],0)
 const item=g.inv[1],first=enjoy(g,'radio')
 assert.equal(g.inv[1],item)
 assert.ok(!enjoy(g,'radio'))
 assert.ok(warm(l))
 tick(g,211);assert.ok(!warm(l))
 l.wood=0;assert.ok(!enjoy(g,'flame'))
 assert.ok(enjoy(g,'wood'));assert.equal(l.wood,3)
 assert.ok(enjoy(g,'flame')&&warm(l));assert.equal(l.wood,2)
 const saved=f.migrate(JSON.parse(JSON.stringify(g)))
 assert.ok(!fresh(saved.life,'pet'))
 enjoy(saved,'sleep')
 assert.ok(fresh(saved.life,'pet'))
 assert.notEqual(enjoy(saved,'radio'),first)
 tick(saved,100000)
 assert.equal(saved.life.rest,0);assert.equal(saved.life.hunger,0);assert.equal(saved.life.joy,0)
 assert.ok(f.harvest(saved,4,Date.now()))
 assert.ok(eat(saved,0,'Cà rốt'))
 assert.ok(saved.life.hunger>0)
})
test('all foods and in-world poses are backed by complete Blender meshes',()=>{
 const spec=JSON.parse(fs.readFileSync('dist/models.json'))
 const names=new Set(spec.map(([name])=>name))
 for(const id of Object.keys(meals))assert.ok(names.has('dish'+id))
 for(const n of ['winch','bench','rod','trout0','ripple','frontDoor','tent0','scout1','rope','supply','farmer','boot','seated','sleepy','duvet','cabin','lounge','kitchen','miso','walker0','walker1','walker2','shoe'])assert.ok(names.has(n),n)
 const size=gunzipSync(fs.readFileSync('dist/village.bin.gz')).length
 assert.ok(size+65536<3240000)
 assert.ok(3240000+16*(89*89*12+88*88*12)+(17*17+16*16)*12<7500000)
})
