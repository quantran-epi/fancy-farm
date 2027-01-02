import {minuteOf} from './dist/climate.js'
import {herds,barnIds,stall,syncFlocks,incubate,butcher} from "./dist/herds.js"
import {barnWork,livestock} from "./dist/rig.js"
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as f from './dist/farm.js'
const t=1700000000000
test('each crop can be planted once and yields 3 only at maturity',()=>{
 for(let id=0;id<6;id++){
  const g=f.start(0,t),n=g.inv[id]
  assert.equal(f.plant(g,0,id,t),false)
  assert.ok(f.plant(g,10,id,t))
  assert.equal(f.plant(g,10,id,t),false)
  const p=g.plots[10],end=t+p.duration
  for(let at=t;at<end;at=p.wetUntil)f.water(g,10,at)
  assert.ok(p.duration>=6*HOUR&&p.duration<=63*HOUR)
  assert.equal(f.harvest(g,10,end-1),false);assert.ok(f.harvest(g,10,end))
  assert.equal(f.harvest(g,10,end+1),false);assert.equal(g.inv[id],n+3)
 }
})
test('dry plots pause, water lasts a day, historical rain counts only after it starts',()=>{
 const g=f.start(0,t),dry=()=>0
 const at=Math.floor(t/HOUR)*HOUR
 f.plant(g,10,4,at)
 const p=g.plots[10]
 assert.equal(isRain(skyAt(at))||f.water(g,10,at),true)
 assert.ok(!f.water(g,10,at+1))
 f.advancePlot(p,at+2*DAY,dry)
 assert.equal(p.grown,DAY);assert.ok(!p.wet)
 const shower=x=>x>=at+3*DAY&&x<at+3*DAY+HOUR?2:1
 f.advancePlot(p,at+6*DAY,shower)
 assert.equal(p.grown,2*DAY+HOUR)
 f.advancePlot(p,at+2*DAY,shower)
 assert.equal(p.grown,2*DAY+HOUR)
 assert.ok(!f.harvest(g,10,at+6*DAY))
})
test('offline crop growth matches hourly play and preserves old crop progress',()=>{
 const g=f.start(0,t)
 f.plant(g,10,4,t)
 const copy=structuredClone(g),until=t+12*DAY+3400
 for(let x=t;x<until;x+=1534213)f.grow(g,x)
 f.grow(g,until);f.migrate(copy,until)
 assert.deepEqual(g.plots,copy.plots)
 assert.ok(g.plots[10].grown>0)
 g.plots[11]={id:1,end:t+6000,duration:12000,wet:true}
 f.migrate(g,t)
 assert.equal(g.plots[11].grown,g.plots[11].duration/2)
 assert.equal(g.plots[11].wetUntil,t+DAY)
})
test('garden stays at 12 beds and the independent machine upgrade only charges once',()=>{
 const g=f.start(0,t),normal=f.duration(g,0)
 assert.equal(f.improveMachines(g),false)
 g.life.wood=6
 assert.ok(f.improveMachines(g));assert.ok(!f.improveMachines(g))
 assert.equal(f.duration(g,0),normal/2)
 assert.equal(g.plots.length,12);assert.equal(g.life.wood,0)
})
test('three saves preserve goods, retire currency and have identical survival rules',()=>{
 const saves=[0,1,2].map(mode=>f.start(mode,t))
 for(const g of saves){
   Object.assign(g,{xp:81,coins:500,gems:8,limit:1,finished:true,level:3,score:11})
   f.migrate(g,t)
   for(const k of ['xp','coins','gems','limit','finished','level','score'])assert.ok(!(k in g))
   assert.ok(f.plant(g,10,0,t))
   assert.equal(g.plots[10].duration,saves[0].plots[10].duration)
 }
 saves[0].inv[1]--
 assert.equal(saves[2].inv[1],4)
})
test('retired upgrade costs are returned once while preserving camp contacts and machine speed',()=>{
 const g=f.start(0,t)
 g.build=[true,true,true,true];g.orders=[0,1,2];g.next=3
 g.life.activity={key:'trade',pending:true}
 g.life.contacts={0:{reply:'Cảm ơn Minh!'}}
 for(let pass=0;pass<2;pass++){
   f.migrate(g,t)
   assert.equal(g.life.wood,16);assert.ok(g.fastMachines)
   assert.equal(g.life.contacts[0].reply,'Cảm ơn Minh!')
   assert.equal(g.life.activity,null)
   assert.ok(!('build' in g)&&!('orders' in g))
 }
})
test('animal yields work across a saved game reload',()=>{
 let g=f.start(0,t)
 for(let i=0;i<2;i++){
  assert.equal(f.milk(g,i,t),3-i);assert.equal(f.milk(g,i,t),false)
  g.inv[1-i]=2;assert.ok(f.feed(g,i,t));assert.equal(g.inv[1-i],0)
  assert.equal(f.feed(g,i,t),false);assert.equal(f.milk(g,i,t+1500),false)
 }
 g=JSON.parse(JSON.stringify(g))
 for(let i=0;i<2;i++){
   assert.equal(f.milk(g,i,t+f.animalDuration(g,i)-1),false)
   assert.equal(f.animalState(g,i,t+f.animalDuration(g,i)).status,'ready')
   assert.equal(f.animalState(g,i,t+7*DAY).status,'ready')
   assert.equal(g.inv[6+i],3-i)
   assert.equal(f.milk(g,i,t+7*DAY),3-i)
   assert.equal(f.milk(g,i,t+8*DAY),false)
 }
})
test('all recipes consume once, block parallel jobs and produce one item',()=>{
 for(let i=0;i<f.crafts.length;i++){
  let g=f.start(0,t),[id,req,sec]=f.crafts[i];g.inv.fill(0)
  assert.equal(f.produce(g,i,t),false)
  Object.assign(g.inv,req);assert.ok(f.produce(g,i,t))
  assert.equal(f.produce(g,i,t),false);assert.equal(f.collect(g,t+1,f.station(i)),false)
  assert.ok(f.collect(g,t+sec*60000,f.station(i)));assert.equal(g.inv[id],1)
  assert.equal(f.collect(g,t+sec*120000,f.station(i)),false)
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
 assert.ok(f.collect(g,t+11*60000,1));assert.equal(f.collect(g,t+12*60000,1),false)
 assert.ok(f.collect(g,t+18*60000,3));assert.ok(f.collect(g,t+34*60000,1))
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
 const previous=new Map(),noop=()=>{},commands=[],halos=[],ctx=new Proxy({},{get:(_,key)=>key==='measureText'?s=>({width:s.length*7}):key==='createLinearGradient'?()=>({addColorStop:noop}):key==='createRadialGradient'?(x,y,inner)=>{
   if(inner===1)halos.push([Math.round(x),Math.round(y)])
   return {addColorStop:noop}
 }:noop})
 function mock(key,value){previous.set(key,globalThis[key]);globalThis[key]=value}
 try{
  const spec=JSON.parse(fs.readFileSync('dist/models.json'))
  const meshes=new Map(spec.map(([name,offset])=>[65536+offset,name]))
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync("dist/warehouse.bin.gz"))).spec)meshes.set(storeBase+offset,name)
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync("dist/hydro.bin.gz")),hydroBase).spec)meshes.set(hydroBase+offset,name)
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync('dist/distance.bin.gz')),distanceBase).spec)meshes.set(distanceBase+offset,name)
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync("dist/armory.bin.gz")),armoryBase).spec)meshes.set(armoryBase+offset,name)
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync('dist/watch.bin.gz')),watchBase).spec)meshes.set(watchBase+offset,name)
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync('dist/raiders.bin.gz')),raiderBase).spec)meshes.set(raiderBase+offset,name)
  for(const [name,offset] of unpackStore(gunzipSync(fs.readFileSync('dist/household.bin.gz')),householdBase).spec)meshes.set(householdBase+offset,name)
  for(const [name,offset] of exteriorPack.spec)meshes.set(houseBase+offset,name)
  for(const [name,offset] of roomPack.spec)meshes.set(lodgeBase+offset,name)
  for(const [name,offset] of outfitPack.spec)meshes.set(outfitBase+offset,name)
  for(const [name,offset] of scoutPack.spec)meshes.set(scoutBase+offset,name)
  for(const [name,offset] of gardenPack.spec)meshes.set(gardenBase+offset,name)
  // Optional rigs live in their own buffers, whose offsets overlap WASM.
  const casts=new Map(),palms=new Set()
  for(const pack of ['house','watch','valley','hazards','range']){
    const raw=gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz')),start=4+raw.readUInt32LE(0)
    const index=JSON.parse(raw.subarray(4,start))
    casts.set(raw.length,new Map(index.map(([id,offset])=>[start+offset,id])))
    for(const [id,,n,f] of index)if(id.startsWith('npcLiteGrip'))palms.add(12*n+6*f)
  }
  for(const [id,,n,f] of spec)if(id.startsWith('minhGrip'))palms.add(12*n+6*f)
  const identify=data=>casts.get(data.buffer.byteLength)?.get(data.byteOffset)??
    (data.byteOffset===0&&palms.has(data.buffer.byteLength)?'npcPalm':meshes.get(data.byteOffset))
  let vao,bound,uploaded=0,eyeHeight=0,orbit,lens,deckPair=false,fixtureCount
  const gl=new Proxy({FRAMEBUFFER_COMPLETE:1},{get:(o,n)=>{
   if(n in o)return o[n]
   if(n==='getUniformLocation')return (program,id)=>id
   // Lamps travel in groups of four. An unused slot sits far outside the valley.
   if(n==='uniform1i')return (id,val)=>{if(id==='fixtureCount'&&!val)fixtureCount=0}
   if(n==='uniform4fv')return (id,rows)=>{if(id==='fixtures[0]')fixtureCount=rows.filter((v,i)=>i%20<4&&v<1e4).length}
   if(n==='uniform1f')return (id,val)=>{if(id==='eyeY')eyeHeight=val}
   if(n==='uniform4f')return (id,...v)=>{if(id==='orbit')orbit=v;if(id==='lens')lens=v}
   if(n==='createVertexArray')return ()=>({})
   if(n==='bindVertexArray')return v=>{vao=v}
   if(n==='createBuffer')return ()=>({})
   if(n==='bindBuffer')return (_,b)=>{bound=b;if(b?.name)vao.name=b.name}
   if(n==='bufferData')return (_,data)=>{
     // Overview lamps are depth-tested sprites. Their bright cores carry one colour.
     if(data instanceof Float32Array&&data.length%12===0)for(let i=0;i<data.length;i+=12)
       if(data[i+3]===eyeFx.haze&&data[i+8]===1&&Math.abs(data[i+9]-223/255)<1e-6&&Math.abs(data[i+10]-154/255)<1e-6)halos.push([Math.round(data[i]),Math.round(data[i+1])])
     if(data instanceof Uint8Array){bound.name=vao.name=identify(data);uploaded++}else if(vao&&typeof data==='number')bound.mesh=vao.name}
   if(n==='bufferSubData')return (_,offset,data,start,count)=>{
     // Other lookouts and camp residents can hold binoculars in view.
     // Only Minh's pair is mounted above the observation platform.
     if(/^(?:(?:far_)?walker|npc(?:Lite)?CoatZ)[0-2]$/.test(bound.mesh))for(let i=start;i<start+count;i+=11){
       assert.ok(!insideBend(data[i],data[i+2])&&shore(data[i],data[i+2])>0,'zombie rendered inside the river boundary')
     }
     if(bound.mesh==='binoculars')for(let i=start;i<start+count;i+=11){
       if(data[i+1]>summit.height&&Math.hypot(data[i]-summit.x,data[i+2]-summit.z)<1)deckPair=true
     }
   }
   if(n==='getParameter')return ()=>8192
   if(n==='checkFramebufferStatus'||n==='getShaderParameter'||n==='getProgramParameter')return ()=>1
   if(n==='drawElementsInstanced')return (...args)=>{commands.push([vao.name,args[4]]);assert.ok(args[1]>0&&args[4]>0)}
   return noop
  }})
  const canvas={style:{},setPointerCapture:noop,getContext(kind){return kind==='2d'?ctx:gl},addEventListener:noop}
  mock('fetch',async url=>new Response(fs.readFileSync('dist/'+url)))
  mock('document',{hidden:false,querySelector:q=>q==='#world'?canvas:{...canvas},getElementById:q=>({hidden:true,style:{}})})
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
  for(const name of ['redBarn','barnHour','barnMinute','weatherCock','cedarBed'])assert.ok(commands.some(([k])=>k===name),name)
  assert.ok(uploaded<commands.length, "the sunlight and scenery passes share vertex storage")
  const tap=(x,y)=>{const e={pointerId:1,clientX:x,clientY:y,type:'pointerup',button:0};canvas.onpointerdown(e);canvas.onpointerup(e);canvas.onclick(e)}
  const e={pointerId:8,clientX:452,clientY:366,button:0,type:'pointerup'}
  canvas.onpointerdown(e);canvas.onpointerup(e)
  assert.equal(taps.length,0,'sheet stays closed until the gesture click')
  canvas.onclick(e);canvas.onclick(e)
  assert.deepEqual(taps,[['plot',5]])
  taps=[]
  canvas.onpointerdown(e);canvas.onpointerup({...e,type:'pointercancel'});canvas.onclick(e)
  canvas.onpointerdown(e);canvas.onpointerup({...e,clientY:430});canvas.onclick(e)
  assert.deepEqual(taps,[])
  tap(452,366);tap(296,171);tap(248,317);tap(690,205);tap(698,123)
  assert.deepEqual(taps,[['plot',5],['home',-1],['animals',-1],['lodge',-1],['craft',-1]])
  world.magnify(1.5);world.swivel(.44)
  f.harvest(state,5);world.sync()
  for(let i=1;i<=30;i++)loop(i*16.66)
  assert.equal(canvas.width,2000)
  assert.equal(world.population(),174)
  world.enter(true)
  loop(519)
  assert.ok(commands.some(([name])=>name==='gunCabinet'))
  assert.ok(commands.some(([name,n])=>name==='ammoCase'&&n===2))
  const touch=(x,y,z)=>{
    const unit=700/12.889,cam=houseView(1000,700,unit),{yaw:a,pitch:b}=cam,s=unit*cam.zoom
    tap(500+s*((x-cam.x)*Math.cos(a)-(z-cam.z)*Math.sin(a)),
        350+s*(Math.sin(b)*((x-cam.x)*Math.sin(a)+(z-cam.z)*Math.cos(a))+Math.cos(b)*(.4-y)))
  }
  // Minh's house keeps the bed, the hearth and the guns. Nothing to cook with is left there.
  const shown=id=>commands.some(([name])=>name===id)
  taps=[]
  touch(-4,1,-2.24);touch(-2.469,1.07,1.08)
  touch(-1.05,1.3,-3.65);touch(-2.69,.85,3.06);touch(-5.12,.79,0)
  touch(3.65,1.28,-3.31);touch(5.096,1.81,-2.917)
  assert.deepEqual(taps.map(a=>a[0]),['bed','radio','book','sofa','hearth'])
  taps=[]
  touch(cabinet.x,1.28,cabinet.z)
  assert.deepEqual(taps.map(a=>a[0]),['armory'])
  assert.ok(shown('lounge')&&!['kitchen','oven','mixer','kettle'].some(shown))
  world.enter(2);commands.length=0;loop(520)
  assert.ok(['kitchen','oven','mixer','kettle'].every(shown)&&!['lounge','gunCabinet'].some(shown))
  taps=[]
  touch(3.65,1.28,-3.31);touch(3.17,1,.56);touch(.43,1.04,-3.31);touch(2.04,1.17,-3.31)
  touch(5.096,1.81,-2.917);touch(5.161,1.16,-.985);touch(-4,1,-2.24)
  assert.deepEqual(taps.map(a=>a[0]),['station-3','meal','station-1','station-2','fridge','wash'])
  for(const action of ['eat','coffee','tidy']){world.interact(action);world.sync(true);loop(520)}
  world.enter(1);commands.length=0;loop(520)
  const bedroom=['maiJamb','maiDoor','maiWardrobe','maiVanity','crewBed']
  assert.ok(!commands.some(([id])=>bedroom.includes(id)))
  world.visitArmory();commands.length=0;loop(521)
  for(const [id,n] of [['gunCabinet',12],['ammoCase',24],['rackGun0',12],['rackGun1',12],['rackGun2',12]])
    assert.ok(commands.some(([name,count])=>name===id&&count===n),id)
  assert.ok(!commands.some(([name])=>name==='lounge'))
  const wall=rackPlan(976,518)
  taps=[]
  for(const {index,x,y} of wall.places){
    tap(500+wall.unit*x,338+wall.unit*(.4-y-1.13)*Math.cos(.118))
    assert.deepEqual(taps.at(-1),['rack',index])
  }
  world.visitArmory(11);commands.length=0;loop(523)
  assert.ok(commands.some(([name,count])=>name==='gunCabinet'&&count===1))
  tap(500,338);assert.deepEqual(taps.at(-1),['rack',-1])
  world.depart();commands.length=0;loop(525)
  taps=[];touch(cabinet.x,1.28,cabinet.z);assert.deepEqual(taps,[['armory',-1]])
  assert.ok(commands.some(([id])=>id==='lounge'))
  world.viewSuite();commands.length=0;loop(527)
  assert.ok(commands.some(([id])=>id==='maiDoor'))
  assert.ok(!commands.some(([id])=>id==='lounge'))
  world.depart();commands.length=0;loop(534)
  assert.ok(commands.some(([id])=>id==='lounge'))
  assert.ok(!commands.some(([id])=>bedroom.includes(id)))
  for(const action of ['sleep','nap','pet','flame',...petGames]){
    world.interact(action);world.sync(true);loop(542)
  }
  world.enter(false)
  state.fastMachines=true;world.sync(true);world.go(1.189,8.933,1.684)
  for(let i=31;i<=60;i++)loop(i*16.66)
  assert.equal(canvas.width,2000)
  assert.ok(commands.length>200)
  // Change the destination before Minh has stepped off the dock.
  const drawn=(name,count)=>commands.some(([mesh,n])=>mesh===name&&n===count)
  const instances=pattern=>commands.reduce((sum,[mesh,n])=>sum+(pattern.test(mesh)?n:0),0)
  const crewHands=()=>instances(/^npc(?:Lite)?Wrist(?:Watch[0-3]|Kien)$/)===34&&instances(/^npcPalm$/)>=34
  const someHands=()=>{const n=instances(/^npc(?:Lite)?Wrist(?:Watch[0-3]|Kien)$/);return n>0&&n<=34&&instances(/^npcPalm$/)>0}
  function checkCast(){
    assert.equal(instances(/^(?:ranger[0-3]|steward|chef|bodyguard|(?:far_)?walker[0-2]|intruder[0-5]|raider|coat[A-Z].*)$/),0)
    assert.ok(instances(/^npc(?:Lite)?Head/)>0)
  }
  let ms=1000
  const step=async()=>{commands.length=0;deckPair=false;loop(ms+=150);await Promise.resolve()}
  // Step back until every post is in the picture.
  const allHands=async()=>{world.overlook(0,0,.55);for(let i=0;i<12;i++)await step();return crewHands()}
  // The hero remains the camera origin while passing through the two
  // sides of the front door. Keep the same perspective while climbing down.
  world.firstPerson(true);await step()
  assert.equal(eyeHeight,1.63)
  checkCast()
  assert.ok(!drawn('torso',1))
  for(const inside of [1,0,2,0]){
    let crossed=false
    world.journey(['outside','inside','cookhouse'][inside],()=>{
      world.enter(inside)
      world.arrival(inside,()=>{world.depart();crossed=true})
    })
    for(let i=0;i<90&&!crossed;i++){
      await step()
      assert.ok(eyeHeight>0)
    }
    assert.ok(crossed)
    await step()
    assert.equal(eyeHeight,inside?1.48:1.63)
  }
  world.firstPerson(false);await step()
  assert.equal(eyeHeight,0)
  assert.ok(drawn('torso',1))
  for(const kind of ['fish','drop']){
    if(kind==='drop')assert.ok(pack(state,{1:1}))
    let arrived=0
    world.journey(kind,()=>{arrived++})
    for(let i=0;i<80&&!arrived;i++)await step()
    assert.equal(arrived,1,kind)
    if(kind==='fish')world.fishingPhase('cast')
    if(kind==='drop')assert.ok(release(state))
    await step()
    // Guards outside this close shot are not sent to the GPU.
    if(kind==='fish')assert.ok(drawn('angler',1)&&drawn('seated',1)&&someHands()&&drawn('minhGripL',1)&&drawn('minhGripR',1))
    if(kind==='drop')assert.ok(drawn('crank',1)&&drawn('minhGripR',1)&&drawn('minhGripL',1))
    world.depart()
  }
  assert.ok(!commands.some(([mesh])=>mesh==='bench'))
  // Keep Khải on his binoculars throughout the climb. Only Minh's
  // pair should disappear when he comes down.
  const watchAt=state.guard.watchStart+1000
  mock('Date',class extends Date{static now(){return watchAt}})
  let climbed=0,down=0
  world.journey('summit',()=>{climbed++;world.vista()})
  for(let i=0;i<130&&!climbed;i++)await step()
  assert.equal(climbed,1)
  await step()
  assert.ok(drawn('summitDeck',1)&&deckPair)
  world.lookout();await step()
  assert.ok(Math.abs(eyeHeight-summit.height-1.262)<1e-6)
  assert.ok(!deckPair&&!drawn('torso',1))
  checkCast()
  const bearing=[...orbit],field=[...lens]
  assert.equal(world.walkKey('KeyW',true),false)
  taps=[]
  tap(500,350);world.useNearby()
  assert.deepEqual(taps,[])
  world.lookout(true)
  for(let i=0;i<5;i++)await step()
  checkCast()
  assert.deepEqual(orbit,bearing)
  assert.deepEqual(lens.slice(0,2),field.slice(0,2))
  assert.ok(Math.abs(lens[2]/field[2]-3)<.001)
  world.walkKey('ArrowRight',true);await step();world.walkKey('ArrowRight',false)
  const turned=[...orbit]
  assert.notDeepEqual(turned,bearing)
  world.lookout(false)
  for(let i=0;i<5;i++)await step()
  assert.deepEqual(orbit,turned)
  assert.deepEqual(lens.slice(2),field.slice(2))
  world.vista();await step()
  assert.equal(eyeHeight,0)
  assert.ok(deckPair)
  world.vista(['Toàn cảnh',0,34,.27])
  for(let i=0;i<6;i++)await step()
  checkCast()
  assert.ok(instances(/^npcLiteHead/)>0)
  world.magnify(1.25);world.vista();await step()
  world.descend(()=>{down++;world.depart()})
  for(let i=0;i<36;i++)await step()
  assert.equal(down,1)
  assert.ok(!deckPair)
  world.firstPerson(true);await step()
  world.journey('summit',()=>world.lookout(true),true)
  await step()
  assert.ok(eyeHeight>summit.height)
  world.descend(()=>world.depart());await step()
  assert.ok(eyeHeight>summit.height)
  for(let i=0;i<35;i++)await step()
  assert.equal(eyeHeight,1.63)
  world.firstPerson(false);await step()
  globalThis.Date=previous.get('Date')
  world.journey('warehouse',()=>world.visitStore())
  for(let i=0;i<58;i++)await step()
  assert.ok(drawn('storeRoom',1)&&drawn('storeRack',3)&&drawn('storeBin',2))
  assert.ok(!drawn('stable',1))
  world.depart();await step()
  assert.ok(drawn('warehouse',1)&&drawn('storeLeft',1)&&drawn('storeRight',1))
  world.hydroView()
  for(let i=0;i<29;i++)await step()
  for(const part of ['riverPlant','riverWheel','riverPulley'])assert.ok(drawn(part,1),part)
  taps=[];tap(500,350)
  assert.equal(taps[0]?.[0],'hydro')
  world.depart()
  // The view is stationary. Updating the switch must invalidate the
  // perspective light list without calling weather() or moving the camera.
  world.enter(false,true)
  world.firstPerson(true);world.weather(0,0)
  const initialPower=structuredClone(state.power)
  switchAll(state,false,state.power.last);await step()
  assert.equal(fixtureCount,0)
  cycleLight(state,2,state.power.last);await step()
  assert.equal(fixtureCount,2)
  switchAll(state,true,state.power.last);await step()
  assert.ok(fixtureCount>2)
  state.power.cut=true;await step()
  assert.equal(fixtureCount,0)
  state.power=initialPower
  world.firstPerson(false);await step()
  // Verify the four light sources at every camp during a power outage at Minh’s farm.
  world.weather(1,0)
  async function glows(){
    halos.length=0
    await step()
    return halos.slice()
  }
  for(const i of camps.keys()){
    world.observe(i)
    for(let j=0;j<53;j++)await step()
    const beforePower=structuredClone(state.power)
    switchAll(state,true,state.power.last)
    const campLit=await glows()
    assert.ok(campLit.length>=4)
    switchAll(state,false,state.power.last)
    assert.deepEqual(await glows(),campLit)
    state.power.charge=0
    syncPower(state,state.power.last)
    assert.equal(meter(state).draw,0)
    assert.deepEqual(await glows(),campLit)
    state.power=beforePower
  }
  world.enter(true,true)
  for(let i=0;i<34;i++)await step()
  const darkRoom=await glows()
  cycleLight(state,0,state.power.last)
  assert.ok((await glows()).length>darkRoom.length)
  cycleLight(state,0,state.power.last)
  assert.deepEqual(await glows(),darkRoom)
  world.weather(0,0)
  world.enter(false,true)
  // Switching modes resets the outdoor pose, then restores a pending descent.
  const saved=JSON.stringify(state)
  f.restoreMode(state,1,null);world.enter(false,true);await step()
  assert.ok(await allHands()) // Seventeen with both boathouse guards. Tâm waits inside the lodge.
  f.restoreMode(state,0,JSON.parse(saved));world.enter(false,true);await step()
  assert.ok(await allHands()) // Restoring a moving winch no longer puts Minh at the handle.
  assert.equal(state.inv[1],3)
  world.inspectRim()
  for(let i=0;i<30;i++)await step()
  assert.ok(drawn('insulator',wire.length))
  assert.equal(instances(/^stakeRow$/),perimeter.length+wire.length-gunBays.length-northBays.length)
  assert.equal(instances(/^razorWire$/),wire.length)
  for(const mesh of ['watchFrame','watchRoof','sweepLamp'])assert.ok(drawn(mesh,4),mesh)
  checkCast()
  assert.equal(instances(/^npc(?:Lite)?HeadKien$/),1)
  assert.equal(instances(/^npc(?:Lite)?HeadTam$/),0)
  assert.ok(drawn('hound',8))
  assert.equal(instances(/^npc(?:Lite)?HeadG[45]$/),4)
  for(let j=0;j<4;j++)assert.equal(instances(new RegExp('^npc(?:Lite)?CoatWatch'+j+'$')),[2,5,4,3][j])
  assert.ok(drawn('lead',16))
  assert.ok(!commands.some(([name])=>['net','ram','stopBar','rimGear','rimLink'].includes(name)))
  assert.ok(drawn('crewHouse',2)&&drawn('crewDoor',2))
  let arrived=false
  world.journey('lodge',()=>{world.visitLodge();arrived=true})
  for(let n=0;n<150&&!arrived;n++)await step()
  assert.ok(arrived)
  await step()
  assert.ok(drawn('crewBed',9)&&drawn('lodgeBath',2)&&drawn('supperTable',1))
  assert.ok(!commands.some(([name])=>['bodyguard','stable','armoryBox','house','kitchen'].includes(name)))
  for(const name of bedroom)assert.ok(commands.some(([id])=>id===name),name)
  taps=[]
  const lodgeTap=(x,y,z)=>{
    const fit=Math.min(986/16.96,(700-156-48)/9.46),b=.858,a=.06
    tap(500+fit*((x-2.63)*Math.cos(a)-(z+.873)*Math.sin(a)),
        (700-156+48)/2+fit*(Math.sin(b)*((x-2.63)*Math.sin(a)+(z+.873)*Math.cos(a))+Math.cos(b)*(.4-y)))
  }
  lodgeTap(suite.doorX+.08,1.2,suite.doorZ)
  lodgeTap(suite.x-1.67,.8,-1.01)
  assert.deepEqual(taps.map(a=>a[0]),['suite','suite'])
  world.viewSuite()
  await step()
  assert.equal(world.depart(),'lodge')
  await step()
  assert.ok(drawn('crewBed',9))
  assert.ok(world.roomView())
  for(let i=0;i<14;i++)await step()
  world.depart()
  await step()
  assert.ok(drawn('crewHouse',2))
  assert.ok(!commands.some(([name])=>name==='crewBed'||name==='kitchen'))
  // Check the scope through the landing and the old nine-second window.
  const original=Date.now,hit=original()-5000
  try{
    Date.now=()=>hit+4400
    // Pick individual moving red reticles using the rendered projection.
    const sector=4,raiders=['boat','swim'].map((via,i)=>({
      lane:i+1,start:hit,stop:hit+42000,outfit:i,...embark(routesToCliff[sector][i+1],hit,via)
    }))
    state.guard.raid={sector,raiders}
    world.scope('raider')
    for(let i=0;i<22;i++)await step()
    assert.ok(drawn('raidSkiff',1)&&drawn('raidOar',2))
    assert.ok(!commands.some(([name])=>name==='rope'))
    taps=[]
    for(const actor of raiders){
      const p=climber(state.guard.raid,actor,Date.now())
      const [sy,cy,sp,cp]=orbit,[cx,cz,u,v]=lens
      const x=p.x-cx,z=p.z-cz
      tap(500*(1+u*(x*cy-z*sy)),350*(1+v*(sp*(x*sy+z*cy)+cp*(.4-p.aimY))))
    }
    assert.deepEqual(taps,[['raider',0],['raider',1]])
    world.scope('raider',true)
    await step()
    taps=[]
    const pos=climber(state.guard.raid,raiders[0],Date.now())
    const [sn,cs,pitchS,pitchC]=orbit,[ox,oz,xScale,yScale]=lens
    const dx=pos.x-ox,dz=pos.z-oz
    tap(500*(1+xScale*(dx*cs-dz*sn)),350*(1+yScale*(pitchS*(dx*sn+dz*cs)+pitchC*(.4-pos.aimY))))
    assert.deepEqual(taps,[]) // Observation through Minh's scope cannot fire.
    const r={lane:1,outfit:2,start:hit-8400,stop:hit+13000,hit,result:'tower'}
    Date.now=()=>hit+300 // Still above the bottom edge of the shot.
    state.guard.raid={sector:4,raiders:[r]}
    world.scope('raider')
    for(let i=0;i<22;i++)await step()
    checkCast()
    assert.equal(instances(/^npc(?:Lite)?HeadR2$/),1)
    assert.ok(!commands.some(([name])=>/^(kneel|gnaw)/.test(name)))
    for(const time of [raidEnd(r),hit+4400,hit+9800]){
      Date.now=()=>time
      await step()
      assert.ok(!commands.some(([name])=>/^(?:intruder1|npc(?:Lite)?HeadR2|kneel|gnaw)/.test(name)))
    }
    state.guard.raid=null
    world.depart()
  }finally{Date.now=original}
  world.enter(false,true)
  world.firstPerson(true)
  let atHandle=false
  world.journey('drop',()=>{atHandle=true})
  for(let i=0;i<80&&!atHandle;i++)await step()
  await step()
  assert.ok(atHandle&&drawn('crank',1)&&drawn('minhGripR',1))
  assert.ok(!drawn('torso',1)&&!drawn('farmer',1))
  world.depart()
  world.firstPerson(false)
 }finally{for(let [key,value] of previous){if(value===undefined)delete globalThis[key];else globalThis[key]=value}}
})

import {beginActivity,stopActivity,petGames,syncLife,meals,eat,enjoy,warm,can,fresh,dayOf,clockText} from './dist/life.js'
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
test('sleep persists past sunrise and full rest until explicit wake, without advancing deadlines',()=>{
 for(const key of ['sleep','nap']){
   const t=Date.UTC(2026,11,1,16)
   let g=f.start(0,t)
   g.inv.fill(10);f.produce(g,0,t)
   const deadline=g.queues[1][0].end
   g.life.rest=0
   assert.ok(beginActivity(g,key,{inside:true},t))
   assert.equal(g.life.rest,0)
   syncLife(g,t+4*HOUR)
   assert.equal(g.life.rest,50)
   assert.equal(dayOf(g.life),2)
   g=f.migrate(JSON.parse(JSON.stringify(g)))
   syncLife(g,t+2*DAY)
   assert.equal(g.life.activity.key,key)
   assert.equal(g.life.rest,100)
   assert.equal(g.queues[1][0].end,deadline)
   assert.ok(!beginActivity(g,'radio',{},t+2*DAY))
   assert.ok(stopActivity(g,t+2*DAY))
   assert.ok(!stopActivity(g,t+2*DAY))
   syncLife(g,t+2*DAY+HOUR)
   assert.equal(g.life.rest,95.6)
 }
})
test('a meal stays active offline without charging again or reapplying its benefit',()=>{
 const g=f.start(0,t)
 g.inv[10]=3
 assert.ok(beginActivity(g,'eat',{id:10,name:'Bánh mì'},t))
 const loaded=f.migrate(JSON.parse(JSON.stringify(g)))
 syncLife(loaded,t+2*HOUR)
 assert.equal(loaded.inv[10],2)
 assert.ok(!beginActivity(loaded,'eat',{id:10,name:'Bánh mì'},t+2*HOUR))
 assert.equal(loaded.life.activity.key,'eat')
 assert.equal(loaded.life.hunger,74+meals[10]-8.2)
 assert.ok(stopActivity(loaded,t+2*HOUR))
 assert.ok(beginActivity(loaded,'tidy',{},t+2*HOUR))
 assert.equal(loaded.life.plate,null)
})

import {camps,pack,release,advance,runnerPosition,routes,winch,pickup,jetty,privateRoutes,docks,privateDocks,trailPoint,horde,radius,wander,loweringSeconds,floor} from './dist/valley.js'
import {angler,crankArm,hoistPose,operator,fishingYaw} from './dist/rig.js'
test('a crate requires real stock and is paid for once, no automatic supplies on a new day',()=>{
 const g=f.start(),inv=g.inv.slice()
 for(const invalid of [{},{0:1},{1:-1},{1:2.5},{1:5},{16:2},{111:1},{'01':1}])assert.equal(pack(g,invalid),false)
 assert.deepEqual(g.inv,inv)
 assert.ok(enjoy(g,'watch'));enjoy(g,'novel');enjoy(g,'sleep')
 assert.deepEqual(g.inv,inv)
 g.inv[1]=10
 assert.equal(pack(g,{1:6,16:1}),false)
 assert.ok(pack(g,{1:5,16:1}))
 assert.ok(!pack(g,{1:1}))
 assert.equal(g.inv[1],5);assert.equal(g.inv[16],0)
 assert.equal(advance(g,.5),undefined);assert.equal(g.drop.phase,'loading')
 assert.equal(release(g),true);assert.equal(release(g),false)
})
test('all camps collect by boat, one carrier returns, restored saves complete exactly once',()=>{
 const winners=new Set()
 for(let i=0;i<100;i++){
   let g=f.start()
   g.inv.fill(5)
   g.life.deliveries=i;g.life.lastCamp=i%5
   const id=i%21
   assert.ok(pack(g,{[id]:2}))
   assert.equal(release(g),true)
   let events=[],winner=-1
   for(let j=0;j<2100&&g.drop;j++){
     const event=advance(g,1/30)
     if(!event)continue
     events.push(event)
     if(event==='found'){
       winner=g.drop.winner
       const p=runnerPosition(g.drop,winner)
       assert.ok(p.boat&&Math.hypot(p.x-pickup[0],p.z-pickup[1])<.961)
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
test('island paths clear zombie patrols on the outer banks',()=>{
 assert.equal(horde.length,174)
 for(const o of horde)for(let t=0;t<21;t++){
   const [x,z]=wander(o,t)
   assert.ok((z> -8||Math.abs(x)>45)&&radius(x,z)>1.15)
 }
 for(const path of routes)for(const p of path){
   assert.ok((p.z>0||Math.abs(p.x)>40)&&radius(p.x,p.z)>1.13)
   for(const o of horde)assert.ok(Math.hypot(o.x-p.x,o.z-p.z)>1.18)
 }
})
test('cat friendship, reading, daily rituals, warmth and mood survive saves',()=>{
 const g=f.start(0,t),l=g.life
 assert.ok(enjoy(g,'pet'));assert.ok(!enjoy(g,'pet'))
 assert.ok(!enjoy(g,'treat'));g.inv[9]=1;assert.ok(enjoy(g,'treat'))
 assert.equal(l.bond,5);assert.equal(g.inv[9],0)
 const item=g.inv[1],first=enjoy(g,'novel')
 assert.equal(g.inv[1],item)
 assert.ok(!enjoy(g,'novel'))
 assert.ok(warm(l))
 syncLife(g,t+211*60000);assert.ok(!warm(l))
 l.wood=0;assert.ok(!enjoy(g,'flame'))
 assert.ok(enjoy(g,'wood'));assert.equal(l.wood,3)
 assert.ok(enjoy(g,'flame')&&warm(l));assert.equal(l.wood,2)
 const saved=f.migrate(JSON.parse(JSON.stringify(g)))
 assert.ok(!fresh(saved.life,'pet'))
 syncLife(saved,t+DAY)
 assert.ok(fresh(saved.life,'pet'))
 assert.notEqual(enjoy(saved,'novel'),first)
 syncLife(saved,t+10*DAY)
 assert.equal(saved.life.rest,0);assert.equal(saved.life.hunger,0);assert.equal(saved.life.joy,0)
 assert.ok(f.harvest(saved,4,Date.now()))
 assert.ok(eat(saved,0,'Cà rốt'))
 assert.ok(saved.life.hunger>0)
})
test('all foods and in-world poses are backed by complete Blender meshes',()=>{
 const spec=JSON.parse(fs.readFileSync('dist/models.json'))
 const names=new Set(spec.map(([name])=>name))
 for(const id of Object.keys(meals))assert.ok(names.has('dish'+id))
 for(const part of ['angler','upperArm','forearm','grip','crank','line','bobber'])assert.ok(names.has(part),part)
 for(const n of ['winch','bench','rod','trout0','ripple','frontDoor','tent0','scout1','rope','supply','farmer','boot','seated','sleepy','duvet','cabin','lounge','kitchen','miso','walker0','walker1','walker2','shoe'])assert.ok(names.has(n),n)
 const size=gunzipSync(fs.readFileSync('dist/village.bin.gz')).length
 assert.ok(size+65536<4390000)
 assert.ok(4390000+16*(89*89*12+88*88*12)+(17*17+16*16)*12<7500000)
})

// Evaluate a local attachment point using the renderer's scale, roll and yaw.
function transform([,x,y,z,a,sx,sy,sz,r],u=0,v=0,w=0){
 const h=u*sx*Math.cos(r)-v*sy*Math.sin(r)
 return [x+h*Math.cos(a)+w*sz*Math.sin(a),y+u*sx*Math.sin(r)+v*sy*Math.cos(r),z+w*sz*Math.cos(a)-h*Math.sin(a)]
}
function coincident(a,b){
 assert.ok(Math.hypot(...a.map((v,i)=>v-b[i]))<.00001,JSON.stringify({a,b}))
}
function checkArms(parts,targets){
 const all=name=>parts.filter(([n])=>name===n)
 assert.equal(all('grip').length,targets.length)
 for(const [i,hand] of targets.entries()){
   coincident(transform(all('upperArm')[i],1),transform(all('forearm')[i]))
   coincident(transform(all('forearm')[i],1),hand)
   coincident(transform(all('grip')[i]),hand)
 }
}
test('both hands hold the rod and the line joins the tip to the float through every fishing phase',()=>{
 const hero={x:6.905,z:1.23,a:fishingYaw}
 for(const phase of ['cast','wait','bite','catch','miss'])for(let i=0;i<=60;i++){
   const actors=[],age=i/60
   angler(actors,hero,.005,phase,age,age+1)
   const get=name=>actors.find(([n])=>n===name)
   const rod=get('rod')
   checkArms(actors,[-.124,.124].map(x=>transform(rod,x)))
   coincident(transform(get('line')),transform(rod,2.028,-.396))
   coincident(transform(get('line'),1),transform(get('bobber')))
   if(phase==='wait')assert.ok(get('bobber')[2]<0&&get('bobber')[2]>-.149)
 }
})
test('crank, wrist, rope and crate stay aligned during descent and rewind after pickup',()=>{
 let old=0
 for(let i=0;i<=120;i++){
   const age=loweringSeconds*i/120
   const {handle,crank,rope,height,attached,z}=hoistPose({phase:'lowering',age})
   assert.ok(attached&&rope>=old&&z>=winch[1]&&z<=pickup[1])
   old=rope
   coincident([1.632-rope],[height+.864])
   const arm=[]
   crankArm(arm,operator,.013,1.073,handle,1)
   checkArms(arm,[transform(crank,0,.234,.422)])
 }
 const landed=hoistPose({phase:'pickup',age:.2})
 assert.ok(Math.abs(landed.height-sea-.32)<.001)
 assert.equal(landed.z,pickup[1])
 assert.equal(landed.rope,old)
 assert.equal(hoistPose({phase:'return',age:0}).rope,old)
 assert.deepEqual(hoistPose({phase:'return',age:2}),hoistPose(null))
})
test('switching slots and reloading partway through each phase preserves the paid cargo and single receipt',()=>{
 const g=f.start()
 assert.ok(pack(g,{1:1}))
 const free=JSON.stringify({...f.start(1),revision:'free'})
 const seen=new Set()
 for(let i=0;i<1500&&g.drop;i++){
   const d=g.drop
   if(!seen.has(d.phase)&&(d.phase==='loading'||d.age>.33)){
     seen.add(d.phase)
     g.revision='normal-'+i
     const saved=JSON.stringify(g)
     f.restoreMode(g,1,JSON.parse(free))
     assert.equal(g.drop,null)
     assert.equal(g.inv[1],4)
     assert.equal(g.revision,'free')
     f.restoreMode(g,0,JSON.parse(saved))
     assert.equal(g.revision,'normal-'+i)
     assert.equal(g.inv[1],3)
     assert.deepEqual(g.drop,d)
     assert.ok(!pack(g,{1:1}))
   }
   if(d.phase==='loading')assert.ok(release(g))
   else advance(g,1/30)
 }
 assert.deepEqual([...seen],['loading','lowering','approach','pickup','return'])
 assert.equal(g.life.deliveries,1)
 assert.equal(g.inv[1],3)
 const expired={...f.start(2,t),revision:'timed',score:87}
 f.restoreMode(g,2,expired,t+180000)
 assert.equal(g.revision,'timed')
 assert.equal(g.limit,undefined)
 assert.equal(g.score,undefined)
 assert.equal(g.life.deliveries,undefined)
})

import {appointment,countdown,HOUR,DAY,season,climate,skyAt,localDay,skyForecast,skyStep,storm,snow,frost,isRain,thunderAge} from './dist/climate.js'
test('Sa Pa uses Vietnam date boundaries and the same weather after a reload',()=>{
 const midnight=Date.UTC(2026,0,31,17)
 assert.equal(climate(midnight-1).clock,'23:59')
 assert.equal(climate(midnight).clock,'00:00')
 assert.equal(climate(midnight).date,'01/02')
 assert.equal(localDay(midnight)-localDay(midnight-1),1)
 assert.equal(season(midnight-1),3)
 for(let m=0;m<12;m++)assert.equal(season(Date.UTC(2026,m,15)),[3,0,0,0,1,1,1,2,2,2,3,3][m])
 const types=new Set(),storms=[0,0,0,0]
 let changes=0,prev=-1
 assert.equal(skyStep,180000)
 for(let i=0;i<365*DAY/skyStep;i++){
   const t=midnight+i*skyStep,id=skyAt(t)
   assert.equal(id,skyAt(t+skyStep-1))
   if(id!==prev)changes++
   if(id===storm)storms[season(t)]++
   if(id===snow||id===frost)assert.equal(season(t),3)
   prev=id;types.add(id)
 }
 assert.equal(types.size,7)
 assert.ok(changes>365*24*4)
 assert.ok(storms[1]>Math.max(storms[0],storms[2],storms[3]))
 assert.ok(climate(midnight+11*HOUR).night<.01)
 assert.equal(climate(midnight).night,1)
})

test('the half-hour outlook crosses midnight and matches replay after evicting the weather cache',()=>{
 for(let d=0;d<365;d+=5){
   const start=Date.UTC(2026,0,d+1,16,47,17),end=start+30*60000
   const list=skyForecast(start)
   assert.equal(list[0].at,start)
   for(let at=start;at<end;at+=18000){
     const p=list.findLast(item=>item.at<=at)
     skyAt(at+2048*skyStep)
     assert.equal(p.sky,skyAt(at))
     assert.ok(p.icon&&p.label&&p.clock)
   }
   assert.deepEqual(skyForecast(start),list)
 }
})
test('a brief storm in a dry hour irrigates exactly its own interval plus 24 hours online and offline',()=>{
 const at=Math.floor(t/HOUR)*HOUR,begin=at+2*skyStep,end=begin+skyStep
 const weather=x=>x>=begin&&x<end?storm:x<begin?frost:snow
 const p={last:at,grown:0,duration:3*DAY,wet:false,wetUntil:0},back=structuredClone(p)
 f.advancePlot(p,begin-1,weather)
 assert.equal(p.wet,false)
 f.advancePlot(p,begin,weather)
 assert.equal(p.wet,true)
 for(let x=begin;x<at+2*DAY;x+=487900)f.advancePlot(p,x,weather)
 f.advancePlot(p,at+2*DAY,weather);f.advancePlot(back,at+2*DAY,weather)
 assert.deepEqual(back,p)
 assert.equal(p.grown,DAY+skyStep)
 assert.equal(p.wetUntil,end+DAY)
 assert.deepEqual(fishWeights(t,storm),fishWeights(t,2))
})
import {precipitation} from './dist/precipitation.js'
test('storm, frost and snow use distinct marks, reduced motion avoids lightning and moving drops',()=>{
 let flash=0
 while(thunderAge(flash)<400||thunderAge(flash)>600)flash+=100
 const marks=(sky,reduced=false,t=2)=>{
   const calls=[]
   const pen=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},
     {get:(o,key)=>o[key]??((...args)=>{assert.ok(args.every(Number.isFinite));calls.push([key,...args])})})
   precipitation(pen,390,844,sky,t,flash,reduced)
   return calls
 }
 const count=(calls,key)=>calls.filter(c=>c[0]===key).length
 assert.ok(count(marks(storm),'lineTo')>count(marks(2),'lineTo'))
 assert.equal(count(marks(storm),'fillRect'),1)
 assert.equal(count(marks(storm,true),'fillRect'),0)
 assert.ok(count(marks(snow),'arc')>50)
 assert.deepEqual(marks(snow,true),marks(snow,true,6))
 assert.ok(count(marks(frost),'lineTo')>50)
})

import {stableWork} from './dist/rig.js'
test('collect at the pen only after hand work, cancel without payout, milk once',()=>{
 const g=f.start(0,t)
 assert.ok(beginActivity(g,'milk',{id:1},t))
 assert.ok(!f.canGather(g,t+50000))
 stopActivity(g,t+50000)
 assert.ok(!g.inv[7])
 beginActivity(g,'milk',{id:1},t+60000)
 g.life.activity.workingAt=t+65000
 assert.ok(!f.canGather(g,t+67999));assert.ok(f.canGather(g,t+68000))
 f.milk(g,1,t+68000);assert.ok(!f.canGather(g,t+68001))
 for(const key of ['milk','eggs','feedHen','feedCow']){
   const poses=[[],[]]
   poses.forEach((a,i)=>stableWork(a,key,.27*i))
   const hands=poses.map(a=>a.filter(v=>v[0]==='grip'))
   assert.equal(hands[0].length,2);assert.notDeepEqual(...hands)
 }
})
import {houseWork} from './dist/rig.js'
test('chores move both hands and dishes, utensils and foam exist in the rendered meshes',()=>{
 const meshes=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([n])=>n))
 for(const key of ['tidy','coffee','radio','flame','novel','eat']){
   for(const id of key==='eat'?Object.keys(meals).map(Number):[null]){
     const hands=[]
     for(const t of [0,.84,1.344,2.792]){
       const a=[]
       houseWork(a,{key,id},t)
       for(const [mesh,...pos] of a){
         assert.ok(meshes.has(mesh),mesh)
         assert.ok(pos.every(Number.isFinite))
       }
       hands.push(a.filter(p=>p[0]==='grip'))
       if(key==='tidy')assert.ok(a.some(p=>p[0]==='sponge'))
       if(key==='eat')assert.ok(a.some(p=>p[0]==='dish'+id))
     }
     assert.equal(hands[0].length,2)
     for(const i of [0,1])assert.notDeepEqual(hands[0][i],hands[1][i])
   }
 }
})
import {companions} from './dist/rig.js'
test('Bắp and Miso have independent bonds, animate in both scenes and never repeat a serving on reload',()=>{
 const g=f.start(0,t)
 delete g.life.dogBond;f.migrate(g,t)
 assert.equal(g.life.dogBond,1);assert.ok(!can(g,'dogTreat'))
 g.inv[10]=2
 assert.ok(beginActivity(g,'dogTreat',{inside:false},t))
 const copy=f.migrate(structuredClone(g),t+DAY)
 assert.equal(copy.life.activity.key,'dogTreat')
 assert.equal(copy.life.dogBond,4);assert.equal(copy.life.bond,1)
 assert.equal(copy.inv[10],1)
 for(const inside of [true,false])for(const key of ['dog','dogTreat','pet','treat']){
   const a=[],b=[]
   companions(a,inside,key,.114);companions(b,inside,key,.453)
   for(const mesh of ['catHead','pupHead','pupTail','grip'])assert.notDeepEqual(a.find(m=>m[0]===mesh),b.find(m=>m[0]===mesh))
   assert.equal(a.filter(m=>m[0]==='pupPaw').length,4)
 }
})
import {fieldWork} from './dist/rig.js'
test('garden, cooking and outdoor work have moving hands, renderable tools and no automatic repeat',()=>{
 const names=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([n])=>n))
 for(const [name] of gardenPack.spec)names.add(name)
 for(const key of ['water','sow','reap','cook','collect','watch','fruit','wood','repair']){
   const id=key==='collect'?12:2
   const g=f.start(0,t),before=structuredClone(g.inv)
   assert.ok(beginActivity(g,key,{id},t))
   syncLife(g,t+DAY)
   assert.equal(g.life.activity.key,key);assert.deepEqual(g.inv,before)
   const frames=[0,.6,1.5,2.72].map(time=>{
     const a=[]
     fieldWork(a,{key,id},1.3,2.6,.753,time)
     if(key==='reap')assert.ok(a.some(v=>v[0]==='harvestBasket'))
     assert.equal(a.filter(v=>v[0]==='grip').length,2)
     for(const [mesh,...data] of a)assert.ok(names.has(mesh)&&data.every(Number.isFinite),mesh)
     return a.filter(v=>v[0]==='grip')
   })
   assert.notDeepEqual(frames[0],frames.at(-1))
 }
})
import {bank,crossing,shelter,riverZ} from './dist/valley.js'
test('palisades exclude patrols, scouts leave via their gate and only board at the waterline',()=>{
 for(const o of horde)for(let time=0;time<80;time+=.41){
   const [x,z]=wander(o,time)
   assert.equal(shelter(x,z,.77),-1)
   assert.ok(bank(x,z)>.23)
 }
 for(const [i,path] of routes.entries()){
   assert.equal(shelter(path[0].x,path[0].z),i)
   for(let j=1;j<path.length;j++){
     const p=path[j-1],q=path[j]
     for(let u=0;u<=1;u+=.125){
       const x=p.x+(q.x-p.x)*u,z=p.z+(q.z-p.z)*u
       if(bank(x,z)<-.0001)assert.ok(q.boat||crossing(x,z))
       const c=camps[shelter(x,z,.215)]
       if(c)assert.ok(Math.abs(x-c.x)<.615&&z-c.z>1.6)
     }
   }
   assert.ok(path.some(p=>p.boat)&&Math.abs(shore(docks[i].x,docks[i].z))<.001)
 }
})
import {syncDelivery} from './dist/valley.js'
test('delivery progresses offline even if closed before the winch, and is only received once',()=>{
 const a=f.start(0,t)
 assert.ok(pack(a,{1:2},t))
 const b=structuredClone(a)
 release(b,t+9000)
 for(let k=9000;k<15000;k+=97)syncDelivery(b,t+k)
 syncDelivery(b,t+15000)
 syncDelivery(a,t+15000,true)
 assert.deepEqual(a.drop,b.drop)
 const c=structuredClone(a)
 syncDelivery(c,t+13000)
 assert.deepEqual(c.drop,b.drop)
 assert.equal(syncDelivery(c,t+90*DAY,true),'home')
 syncDelivery(c,t+91*DAY,true)
 assert.equal(c.life.deliveries,1)
 assert.equal(c.inv[1],2)
 for(let k=15000;k<65000;k+=63)syncDelivery(b,t+k)
 assert.equal(c.life.lastCamp,b.life.lastCamp)
})
test('restarting a quiet activity never duplicates daily rewards or chapters',()=>{
 for(const key of ['dog','pet','watch','novel',...petGames]){
   const g=f.start(0,t)
   beginActivity(g,key,{},t)
   const l=g.life,first=structuredClone(l)
   stopActivity(g,t)
   assert.ok(beginActivity(g,key,{},t))
   assert.deepEqual(l,first)
   stopActivity(g,t)
   assert.ok(beginActivity(g,key,{},t+DAY))
   assert.equal(l.visits[key],2)
 }
})

import {embark,hitInWater,sinkTime} from './dist/river-raid.js'
import {campWork,climber,routesToCliff,fallTime,impactTime,lanes,sectors,perimeter,links,towers,wire,track,segments,postFor,raidEnd,raidStatus,shoot,tickGuard} from './dist/defense.js'
import {quote,dispatch,leading,count} from './dist/valley.js'
import {request,contact,channels} from './dist/radio.js'
import {marksman} from './dist/rig.js'

test('gear is granted once to legacy saves and independently in all three gardens',()=>{
 const g=f.start(0,t);delete g.guard
 f.migrate(g,t)
 assert.equal(g.guard.ammo,12);assert.equal(g.guard.guns,1)
 g.guard.ammo=0
 const snapshot=structuredClone(g)
 f.restoreMode(g,1,null,t)
 assert.equal(g.guard.ammo,12)
 f.restoreMode(g,0,snapshot,t+5000)
 assert.equal(g.guard.ammo,0)
 assert.equal(shoot(g,'zombie',0,t+5000),false)
})
test('all camps shuffle twelve jobs per block and resume the same job on reload',()=>{
 const g=f.start(0,t),saved=structuredClone(g)
 for(let i=0;i<camps.length;i++){
   const seen=new Set()
   for(let j=0;j<12;j++){
     const time=(120000+j)*24000,w=campWork(g,i,time)
     assert.deepEqual(w,campWork(saved,i,time))
     assert.equal(shelter(camps[i].x+w.x,camps[i].z+w.z),i)
     seen.add(w.label)
   }
   assert.equal(seen.size,12)
 }
})
test('the entire rim forms one closed chain including the rear wall, both slopes and the winch',()=>{
 assert.equal(perimeter.length,45)
 assert.equal(links.length,perimeter.length)
 assert.equal(towers.length,4)
 assert.ok(towers[3].x>10&&towers[3].z===towers[0].z&&towers[3].z< -6)
 assert.equal(perimeter.filter(p=>p.z===rearWall).length,15)
 assert.ok(towers[0].x< -10&&towers[1].x>8&&towers[2].x< -8&&towers[2].z>5)
 assert.ok(Math.abs(towers[1].x+towers[2].x+.384)<.01&&Math.abs(towers[1].z-towers[2].z)<.01,'front turrets mirror each other')
 for(const ring of [perimeter,track]){
   for(const [i,l] of segments(ring).entries()){
     assert.ok(l.length>.6&&l.length<2.8)
     for(const sign of [-1,1]){
       const p=ring[(i+(sign+1)/2)%ring.length],d=sign*l.length/2
       assert.ok(Math.hypot(l.x+d*Math.cos(l.a)-p.x,l.z-d*Math.sin(l.a)-p.z)<1e-8)
     }
   }
 }
 for(const [i,p] of perimeter.entries()){
   assert.ok(Math.hypot(p.x-track[i].x,p.z-track[i].z)>1.38)
   if(Math.abs(p.x-winch[0])<1.1)assert.ok(p.z<winch[1]-.28)
 }
 assert.equal(sectors.length,7)
 for(const face of lanes)assert.equal(new Set(face).size,3)
})
import {flare,scarp} from './dist/river-raid.js'
test('every approach crosses water, walks the inner bank and only then reaches a rope',()=>{
 for(const [sector,face] of routesToCliff.entries())for(const [lane,route] of face.entries()){
   for(const via of ['swim','boat']){
     const r={lane,start:t,stop:t+42000,...embark(route,t,via)},raid={sector,raiders:[r]}
     assert.equal(climber(raid,r,t-1),null)
     assert.ok(t<r.ashore&&r.ashore<r.climb&&r.climb<r.stop)
     let d=Infinity
     for(let at=t;at<r.ashore;at+=100){
       const p=climber(raid,r,at)
       assert.equal(p.stage,via)
       assert.ok(p.active&&p.aimY>sea&&shore(p.x,p.z)<0)
       assert.ok(!onSpan(p.x,p.z,.58))
       const dist=Math.hypot(p.x-route.x,p.z-route.z)
       assert.ok(dist<=d+.00001)
       d=dist
     }
     const before=climber(raid,r,r.ashore-1),land=climber(raid,r,r.ashore)
     assert.equal(raidStatus(raid,r.ashore-1),'crossing')
     assert.equal(raidStatus(raid,r.ashore),'landing')
     assert.ok(Math.hypot(before.x-land.x,before.z-land.z,before.y-land.y)<.01)
     for(let at=r.ashore;at<r.climb;at+=60){
       const p=climber(raid,r,at)
       assert.equal(p.stage,'bank')
       assert.ok(p.y>=sea&&p.y<flare.top)
       assert.ok(shore(p.x,p.z)>-.0001)
       if(p.rope>0)assert.ok(Math.hypot(p.x-route.x,p.z-route.z)<.001)
     }
     const foot=climber(raid,r,r.climb)
     assert.equal(raidStatus(raid,r.climb),'climbing')
     assert.deepEqual([foot.x,foot.z,foot.y],[route.x,route.z,scarp(0,route.bank)])
     assert.ok(climber(raid,r,(r.climb+r.stop)/2).y>foot.y)
     r.hit=r.ashore
     assert.ok(!hitInWater(r))
     assert.equal(raidStatus(raid,r.hit+1350),'landed')
   }
 }
})
test('Minh can sink a moving boat or swimmer once, including after reloading mid-crossing',()=>{
 for(const via of ['boat','swim']){
   const g=f.start(0,t),b=g.guard
   g.power.turrets.fill(false)
   b.next=t
   // Omit lane zero so the reticle index differs from the lane ID.
   const seq=[.36,.25,.05,.68,.59]
   tickGuard(g,t,()=>seq.shift())
   assert.deepEqual(b.raid.raiders.map(r=>r.lane),[1,2])
   const index=b.raid.raiders.findIndex(r=>r.via===via)
   assert.ok(index>=0)
   const at=t+4800,copy=f.migrate(structuredClone(g),at),raid=copy.guard.raid
   const r=raid.raiders[index],p=climber(raid,r,at)
   assert.deepEqual(p,climber(b.raid,b.raid.raiders[index],at))
   assert.ok(shoot(copy,'raider',index,at))
   assert.ok(hitInWater(r)&&raidEnd(r)===at+sinkTime)
   const back=f.migrate(structuredClone(copy),at+1400)
   const saved=back.guard.raid.raiders[index],q=climber(back.guard.raid,saved,at+1400)
   assert.ok(!q.active&&q.y<p.y&&q.x===p.x&&q.z===p.z)
   assert.ok(!shoot(back,'raider',index,at+1400))
   assert.equal(raidStatus({raiders:[saved]},at+1400),'sinking')
   assert.equal(climber(raid,r,raidEnd(r)),null)
   assert.equal(syncGuard(back,t+60000),'clear')
   assert.equal(back.guard.ammo,b.ammo-1)
   assert.equal(back.guard.armory.watch,b.armory.watch-1)
   assert.equal(back.guard.repelled,1)
   assert.equal(back.guard.stops.tower,1)
   assert.equal(back.guard.zombies,0)
 }
})
test('all seven faces have a lookout who detects first and spends issued ammo only once',()=>{
 for(let sector=0;sector<sectors.length;sector++){
   const g=f.start(0,t),b=g.guard
   g.power.turrets.fill(false)
   b.next=t+18000
   b.ammo=0
   assert.ok(beginActivity(g,'sleep',{inside:true},t))
   const seq=[(sector+.2)/sectors.length,.95,.41,.78,.36]
   assert.equal(tickGuard(g,t+17999),undefined)
   assert.equal(tickGuard(g,t+18000,()=>seq.shift()),'incoming')
   const raid=b.raid
   assert.equal(raid.sector,sector)
   assert.equal(raid.raiders.length,3)
   for(const r of raid.raiders){
     assert.equal(climber(raid,r,r.start-1),null)
     const p=climber(raid,r,r.start+5000)
     assert.ok(p.stage===r.via&&p.y<floor&&p.aimY>sea&&shore(p.x,p.z)<0)
   }
   for(let at=t+18000;at<=t+34000;at+=100)tickGuard(g,at)
   assert.equal(b.stops.tower,3)
   assert.ok(raid.raiders.some(hitInWater))
   for(const r of raid.raiders){
     assert.equal(r.hit,r.seen)
     assert.ok(!shoot(g,'raider',r.lane,r.hit))
     assert.equal(climber(raid,r,raidEnd(r)),null)
   }
   // Reopen after the last shot but before a second scheduled wave.
   const copy=f.migrate(structuredClone(g),t+60000)
   tickGuard(copy,t+60000)
   assert.equal(copy.guard.armory.watch,177)
   assert.equal(copy.life.activity.key,'sleep')
   assert.equal(copy.guard.ammo,0)
 }
})
test('all seven slopes finish after a brief impact with no follow-up encounter',()=>{
 assert.ok(impactTime>0&&impactTime<=1000)
 for(const sector of lanes.keys())for(const lane of [0,1,2]){
   for(const result of ['tower','Minh','stakes','dogs','wire','breach']){
     const r={start:t,stop:t+18500,lane}
     if(result!=='Minh')r.result=result
     if(result==='tower'||result==='Minh')r.hit=t+7600
     const raid={sector,raiders:[r]},land=r.hit==null?r.stop+fallTime:r.hit+1350
     assert.equal(raidStatus(raid,land-1),'falling')
     assert.equal(raidStatus(raid,land),'landed')
     assert.equal(raidEnd(r),land+impactTime)
     const p=climber(raid,r,land)
     assert.ok(!p.active&&p.ground===0&&p.y>=floor&&p.y<flare.top)
     assert.ok(insideBend(p.x,p.z)&&shore(p.x,p.z)>0)
     assert.equal(climber(raid,r,land+impactTime-1).active,false)
     assert.equal(climber(raid,r,raidEnd(r)),null)
     assert.equal(raidStatus(raid,raidEnd(r)),'clear')
   }
 }
})
test('a reload at impact preserves the landing and clears the raid once at the new deadline',()=>{
 const g=f.start(0,t),r={lane:1,start:t,stop:t+21000,hit:t+7800}
 g.guard.raid={sector:2,raiders:[r]}
 const end=raidEnd(r),now=end-500
 const copy=f.migrate(structuredClone(g),now)
 assert.equal(raidStatus(copy.guard.raid,now),'landed')
 assert.deepEqual(climber(copy.guard.raid,copy.guard.raid.raiders[0],now),climber(g.guard.raid,r,now))
 assert.equal(syncGuard(copy,end-1),undefined)
 assert.equal(syncGuard(copy,end),'clear')
 assert.equal(syncGuard(copy,end+1),undefined)
 assert.equal(copy.guard.raid,null)
 assert.deepEqual(copy.guard.down,{})
 assert.equal(copy.guard.zombies,0)
})
test('old saves from the removed aftermath finish once without spending extra ammunition',()=>{
 const g=f.start(0,t),b=g.guard
 b.next=t
 tickGuard(g,t,()=>.95)
 // Old saves already on the ropes must not be moved back to the water.
 for(const r of b.raid.raiders){
   delete r.via;delete r.ashore;delete r.climb
   r.stop=r.start+23000
 }
 assert.ok(shoot(g,'raider',0,t+5200))
 // Record both tower hits in the old save, including an already checked
 // instant after the new deadline. It must clear on the first load.
 for(const r of b.raid.raiders.slice(1)){
   r.hit=r.start+10500;r.result='tower';b.armory.watch--;b.stops.tower++
 }
 const spent=[b.ammo,b.armory.watch,b.repelled,b.stops.tower]
 const end=Math.max(...b.raid.raiders.map(raidEnd)),now=end+3400
 b.raid.checked=now
 const before=g.life.journal.length
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),now)
 assert.equal(copy.guard.raid,null)
 assert.equal(copy.life.journal.length,before+1)
 const log=structuredClone(copy.life.journal)
 assert.ok(!shoot(copy,'raider',2,now))
 syncGuard(copy,now+2000)
 assert.deepEqual(copy.life.journal,log)
 const h=copy.guard
 assert.deepEqual([h.ammo,h.armory.watch,h.repelled,h.stops.tower],spent)
 assert.equal(h.zombies,0)
})

test('the outer mesh stops all three climbers before the dogs; without power the old fallback holds',()=>{
 for(const [dogs,powered,reason] of [[1,1,'wire'],[0,1,'wire'],[1,0,'dogs'],[0,0,'cut']]){
   const g=f.start(0,t),b=g.guard
   g.power.turrets.fill(false)
   b.next=t+18000
   b.armory.watch=0
   if(!dogs)for(const i of handlers)b.team[i].fed=t
   g.power.cut=!powered
   tickGuard(g,t+18000,()=>.98)
   const raid=b.raid
   const last=Math.max(...raid.raiders.map(r=>r.stop))
   if(powered){
     const r=raid.raiders[0]
     tickGuard(g,r.stop-7201)
     assert.ok(r.hit>r.climb&&r.hit<r.stop-7200)
     const p=climber(raid,r,r.hit+100)
     assert.ok(p.contact&&p.y<lowerY-1&&p.y+1.2>gridY)
     assert.equal(raidStatus({raiders:[r]},r.hit),'grid')
     assert.equal(climber(raid,r,r.hit+550).contact,false)
     assert.ok(!r.responder)
   }
   tickGuard(g,last)
   assert.equal(b.stops.stakes,powered?0:1)
   assert.equal(b.stops[reason],powered?3:2)
   assert.equal(raidStatus(raid,last+fallTime+100),powered?'clear':'landed')
   if(!powered)assert.equal(tickGuard(g,last+DAY),'clear')
   assert.equal(b.stops[reason],powered?3:2)
 }
})
test('sniping charges one shot per valid target, protects scouts and respects reload and respawn',()=>{
 const g=f.start(0,t),now=t+18000
 g.power.turrets.fill(false)
 g.guard.next=now
 tickGuard(g,now,()=>.75)
 assert.ok(!shoot(g,'raider',1,now));assert.ok(!shoot(g,'scout',0,now))
 assert.ok(!shoot(g,'zombie',174,now));assert.ok(!shoot(g,'zombie',-1,now))
 assert.ok(shoot(g,'raider',0,now+1))
 assert.ok(!shoot(g,'zombie',0,now+2))
 assert.ok(!shoot(g,'raider',0,now+800))
 assert.ok(shoot(g,'zombie',0,now+801))
 assert.equal(g.guard.ammo,10)
 const b=f.migrate(structuredClone(g),now+2000)
 assert.ok(!shoot(b,'zombie',0,now+2000))
 assert.ok(shoot(b,'zombie',0,now+300801))
 assert.equal(tickGuard(b,now+301000),'clear')
 assert.equal(b.guard.stops.tower,2);assert.equal(b.guard.repelled,1)
 assert.equal(b.guard.zombies,2);assert.equal(b.guard.ammo,9)
})
test('barter pays on ascent, never duplicates across reloads or pays for gifts',()=>{
 const g=f.start(0,t)
 assert.equal(quote(3,'rifle'),null);assert.equal(quote(7,'ammo'),null)
 assert.ok(!pack(g,{1:2},t,'rifle'));assert.ok(!pack(g,{1:4},t,'unknown'))
 assert.equal(g.inv[1],4)
 assert.ok(pack(g,{1:4},t,'rifle'))
 assert.ok(release(g,t))
 let height=floor,frames=0
 for(let ms=50;g.drop&&ms<80000;ms+=50){
   syncDelivery(g,t+ms)
   if(g.drop?.phase==='raising'){
     const p=hoistPose(g.drop)
     assert.ok(p.attached&&p.height>=height)
     height=p.height;frames++
     assert.equal(g.guard.guns,1);assert.equal(g.guard.ammo,12)
   }
   if(g.drop&&['raising','return'].includes(g.drop.phase)){
     const b=f.migrate(structuredClone(g),t+ms)
     syncDelivery(b,t+DAY,true);syncDelivery(b,t+2*DAY,true)
     assert.equal(b.guard.guns,2);assert.equal(b.guard.ammo,16)
     assert.equal(b.inv[1],0);assert.equal(b.life.deliveries,1)
   }
 }
 assert.ok(frames>50&&height>.55)
 assert.equal(g.drop,null)
 assert.ok(pack(g,{16:1},t+DAY,'ammo'))
 syncDelivery(g,t+2*DAY,true)
 assert.equal(g.guard.ammo,18)
 g.inv[1]=1;assert.ok(pack(g,{1:1},t+2*DAY))
 syncDelivery(g,t+3*DAY,true)
 assert.equal(g.guard.ammo,18)
})
import {syncOutside,turnAway,waiting,situation} from './dist/outsiders.js'
// Isolate commerce tests by keeping the trail clear. Spawn a real boat,
// walk and row the whole path, then present its arrival token.
function arrive(g,i,at){
 const start=at-61000,guard=g.guard
 g.guard=f.start(0,start).guard
 delete g.outside
 const o=syncOutside(g,start)
 g.guard.down=Object.fromEntries(horde.map((_,k)=>[k,at+1]))
 for(const [k,r] of o.runners.entries()){
   r.next=at+1000;r.food=k===i?1:10
 }
 for(let n=1;n<=61;n++)syncOutside(g,start+1000*n)
 g.guard=guard
 const v=waiting(g,at)
 assert.equal(v?.order.i,i)
 return v.id
}
test('all ten daily in-person requests reserve a single courier and give unique replies and progress',()=>{
 assert.ok(channels.every(c=>!('frequency' in c)))
 assert.equal(new Set(channels.map(c=>c.group)).size,5)
 assert.equal(new Set(channels.map(c=>c.story)).size,5)
 for(let i=0;i<camps.length;i++){
   const g=f.start(0,t);g.inv.fill(60)
   assert.equal(contact(g,i).n,0)
   for(const kind of ['trade','aid']){
     const q=request(g,i,kind,t)
     const inv=g.inv.slice(),{ammo,guns}=g.guard
     assert.ok(dispatch(g,i,kind,q.day,t,arrive(g,i,t)))
     assert.equal(leading(g.drop),i)
     assert.ok(!dispatch(g,i,kind,q.day,t))
     release(g,t)
     syncDelivery(g,t+6100)
     assert.ok(g.drop.runners.every((r,j)=>j===i?r.d>0:r.d===0))
     f.restoreMode(g,0,structuredClone(g),t+6100)
     syncDelivery(g,t+100000,true)
     assert.equal(g.life.lastCamp,i);assert.equal(g.drop,null)
     assert.equal(g.guard.guns,guns+(q.reward?.guns||0))
     assert.equal(g.guard.ammo,ammo+(q.reward?.ammo||0))
     assert.equal(contact(g,i).reply,q.reply)
     assert.ok(request(g,i,kind,t).done)
     assert.ok(!dispatch(g,i,kind,q.day,t+101000))
     assert.ok(!dispatch(g,i,kind,q.day,t+DAY))
     assert.deepEqual(g.inv,inv.map((n,j)=>n-(q.cargo[j]||0)))
     assert.notDeepEqual(request(g,i,kind,t+DAY).cargo,q.cargo)
   }
   assert.equal(contact(g,i).n,2);assert.equal(contact(g,i).news,channels[i].updates[1])
   assert.equal(contact(g,(i+1)%5).n,0)
 }
})
test('an accepted boat offer crossing midnight pays its original quote, without blocking the new day',()=>{
 const midnight=Date.parse('2026-12-27T00:00:00+07:00'),s=midnight-1500
 const g=f.start(0,s),q=request(g,2,'trade',s)
 assert.ok(dispatch(g,2,'trade',q.day,s,arrive(g,2,s)))
 syncDelivery(g,midnight+DAY,true)
 assert.equal(g.guard.guns,2);assert.equal(g.guard.ammo,18)
 assert.ok(!request(g,2,'trade',midnight).done)
 assert.equal(g.life.lastCamp,2)
})
test('cliff, camp and gun props are built and fit the renderer, with both hands on the rifle',()=>{
 const spec=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([name])=>name))
 for(const name of ['armoryBox','rimGear','net','ram','stopBar','raider','climbArm','lantern','medkit','hammer','rifle'])assert.ok(spec.has(name),name)
 assert.ok(gunzipSync(fs.readFileSync('dist/village.bin.gz')).length+65536<4390000)
 const arms=[];marksman(arms,{x:0,z:6,a:.28},3,.5)
 assert.equal(arms.filter(p=>p[0]==='grip').length,2)
 assert.ok(arms.some(p=>p[0]==='rifle'))
 assert.ok(arms.every(([mesh,...v])=>spec.has(mesh)&&v.every(Number.isFinite)))
})

import {advanceWork,brief,eligiblePlot,planWork} from './dist/work.js'

test('hens and cows wait for Minh to arrive and pour, even after a long walk or reload',()=>{
 for(const id of [0,1]){
   const g=f.start(0,t),key=id?'feedCow':'feedHen'
   f.milk(g,id,t);g.inv[1-id]=4
   assert.ok(planWork(g,key,{},t))
   assert.equal(advanceWork(g,false,t+HOUR),undefined)
   const copy=f.migrate(structuredClone(g),t+DAY)
   const at=t+DAY+8000
   assert.equal(advanceWork(copy,false,at-1),undefined)
   assert.equal(advanceWork(copy,true,at),undefined)
   assert.equal(advanceWork(copy,true,at+1049),undefined)
   assert.equal(f.animalState(copy,id,at+1049).status,'hungry')
   assert.equal(copy.inv[1-id],4)
   assert.ok(advanceWork(copy,true,at+1050).message)
   assert.equal(copy.inv[1-id],2)
   assert.equal(copy.animals[id],at+1050+f.animalDuration(copy,id))
   assert.equal(f.animalState(copy,id,at+1050).status,'eating')
   const loaded=f.migrate(structuredClone(copy),at+1500)
   assert.equal(advanceWork(loaded,true,at+3000),undefined)
   assert.equal(loaded.inv[1-id],2)
   assert.equal(loaded.animals[id],copy.animals[id])
 }
})

test('one tap harvests just the selected beds once, after the picking animation',()=>{
 for(const n of [1,10]){
   const g=f.start(0,t),total=()=>g.inv.reduce((sum,x)=>sum+x,0),before=total()
   const fields=g.plots.flatMap((p,i)=>eligiblePlot(p,'reap')?[i]:[]).slice(0,n)
   assert.ok(brief('reap'))
   assert.ok(planWork(g,'reap',{fields,id:g.plots[0].id,field:0},t))
   assert.ok(!planWork(g,'fruit',{},t))
   assert.equal(advanceWork(g,false,t+60000),undefined)
   const at=t+61000
   advanceWork(g,true,at)
   advanceWork(g,true,at+1649)
   assert.equal(total(),before);assert.ok(fields.every(i=>g.plots[i]))
   assert.match(advanceWork(g,true,at+1650).message,/vào kho/)
   assert.equal(total(),before+n*3);assert.ok(fields.every(i=>!g.plots[i]))
   assert.equal(advanceWork(g,true,at+5000),undefined)
   assert.equal(total(),before+n*3)
   const old=f.start(0,t)
   beginActivity(old,'reap',{field:0,id:1},t)
   assert.equal(advanceWork(old,true,at),undefined)
   assert.ok(old.plots[0])
 }
})

test('a cancelled walk changes nothing, and each outdoor job starts its own deadline on site',()=>{
 const g=f.start(0,t)
 const run=(key,options,at)=>{
   const before=structuredClone([g.inv,g.queues,g.plots,g.fruit,g.life.wood])
   assert.ok(brief(key));assert.ok(planWork(g,key,options,at))
   advanceWork(g,false,at+5000);advanceWork(g,true,at+6000)
   assert.deepEqual([g.inv,g.queues,g.plots,g.fruit,g.life.wood],before)
   assert.ok(advanceWork(g,true,at+8000))
   stopActivity(g,at+8100)
 }
 planWork(g,'fruit',{},t)
 advanceWork(g,false,t+500)
 stopActivity(g,t+800)
 assert.equal(g.fruit,0);assert.equal(g.inv[8],0)
 run('fruit',{},t+1000);assert.equal(g.fruit,t+9000+42*HOUR);assert.equal(g.inv[8],3)
 run('sow',{id:2,fields:[10,11]},t+10000)
 assert.equal(g.plots[10].last,t+18000)
 g.plots[10].wetUntil=0;g.plots[10].wet=false
 run('water',{fields:[10]},t+20000)
 assert.ok(g.plots[10].wet)
 g.life.wood=7
 run('repair',{id:3},t+30000)
 assert.equal(g.plots.length,12);assert.equal(g.life.wood,1);assert.ok(g.fastMachines)
 run('cook',{recipe:6,machine:0},t+50000)
 assert.equal(g.queues[0][0].start,t+58000);assert.equal(g.inv[1],1)
 run('collect',{id:16,machine:0},t+HOUR);assert.equal(g.inv[16],2)
})

test('meals, story rewards, sleep and gathering cannot take effect on the way',()=>{
 const g=f.start(0,t)
 g.inv[10]=2
 planWork(g,'eat',{id:10,name:'Bánh mì'},t)
 advanceWork(g,false,t+10000);advanceWork(g,true,t+11000)
 assert.equal(g.inv[10],2);assert.equal(g.life.plate,undefined)
 advanceWork(g,true,t+12000)
 assert.equal(g.inv[10],1);assert.equal(g.life.plate,10)
 stopActivity(g,t+12500)
 planWork(g,'novel',{},t+13000);advanceWork(g,false,t+17000)
 assert.equal(g.life.book,undefined)
 advanceWork(g,true,t+18000);advanceWork(g,true,t+19000)
 assert.equal(g.life.book,0);assert.ok(g.life.activity.story)
 stopActivity(g,t+20000)
 planWork(g,'sleep',{},t+21000)
 const rest=g.life.rest
 syncLife(g,t+HOUR);assert.ok(g.life.rest<rest)
 advanceWork(g,true,t+HOUR)
 assert.equal(g.life.activity.since,t+HOUR)
 syncLife(g,t+2*HOUR);assert.ok(g.life.rest>rest)
 stopActivity(g,t+2*HOUR)
 for(const id of [0,1]){
   const at=t+3*HOUR+id*10000
   planWork(g,id?'milk':'eggs',{id},at)
   advanceWork(g,false,at+5000)
   assert.equal(f.canGather(g,at+5000),false)
   advanceWork(g,true,at+6000)
   assert.equal(f.canGather(g,at+8999),false)
   assert.equal(f.canGather(g,at+9000),true)
   stopActivity(g,at+9000)
 }
})

import {harvestRoute} from './dist/work.js'
test('harvest tour walks each ripe row once and resumes without duplicating produce',()=>{
 for(const n of [12]){
   const g=f.start(0,t)
   g.plots=Array.from({length:n},(_,i)=>i===3?null:structuredClone(g.plots[i%10]))
   g.plots[1].grown=0
   const fields=harvestRoute(g.plots),field=fields[0],inv=g.inv.slice()
   assert.equal(fields.length,n-2)
   assert.deepEqual(fields.slice(0,6),[0,2,7,6,5,4])
   planWork(g,'reap',{fields,field,tour:true,done:0,id:g.plots[field].id},t)
   let save=g
   for(const [done,i] of fields.entries()){
     const at=t+5000*(done+1)
     assert.equal(save.life.activity.field,i)
     assert.equal(save.life.activity.id,save.plots[i].id)
     assert.equal(advanceWork(save,false,at),undefined)
     advanceWork(save,true,at+1);advanceWork(save,true,at+540)
     assert.deepEqual(save.inv,inv)
     inv[save.plots[i].id]+=3
     const r=advanceWork(save,true,at+541)
     assert.equal(Boolean(r.next),done+1<fields.length)
     assert.deepEqual(save.inv,inv)
     assert.equal(save.plots[i],null)
     save=f.migrate(structuredClone(save),at+750)
   }
   assert.equal(advanceWork(save,true,t+2*DAY),undefined)
   assert.deepEqual(save.inv,inv)
   assert.ok(save.plots[1])
   assert.deepEqual(harvestRoute(save.plots),[])
 }
})

test('retire extra plots once including immature crops and unfinished land purchases',()=>{
 for(const n of [2,4,6]){
   const g=f.start(0,t),original=structuredClone(g.plots),extra=structuredClone(g.plots[0])
   extra.grown=0
   g.plots.push(extra,structuredClone(g.plots[3]),...Array(n-2).fill(null))
   g.life.activity={key:'repair',pending:true,id:4}
   for(let pass=0;pass<2;pass++){
     f.migrate(g,t)
     assert.deepEqual(g.plots,original)
     assert.equal(g.life.wood,4+n)
     assert.equal(g.inv[1],7);assert.equal(g.inv[4],3)
     assert.equal(g.life.activity,null)
     assert.equal(f.plant(g,12,1,t),false)
   }
 }
})

import {ingredients,seedGroups,flexibleFish} from './dist/catalog.js'
test('all 36 seeds use distinct meshes, mature once and fit the expanded recipe book',()=>{
 const meshes=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([name])=>name))
 assert.equal(f.seeds.length,36)
 assert.equal(new Set(Object.values(f.cropMeshes)).size,36)
 assert.equal(f.crafts.length,120)
 assert.deepEqual(f.machines.flatMap(m=>m[2]).sort((a,b)=>a-b),f.crafts.map((_,i)=>i))
 for(const id of f.seeds){
   const g=f.start(0,t)
   assert.ok(f.plant(g,10,id,t))
   const p=g.plots[10],end=t+p.duration
   assert.ok(p.duration>=6*HOUR&&p.duration<=63*HOUR)
   for(let at=t;at<end;at=p.wetUntil)f.water(g,10,at)
   assert.ok(!f.harvest(g,10,end-1))
   const before=g.inv[id]
   assert.ok(f.harvest(g,10,end));assert.equal(g.inv[id],before+3)
   const arms=[];fieldWork(arms,{key:'reap',id},0,0,0,1)
   assert.ok(meshes.has(f.cropMeshes[id]))
   assert.ok(arms.some(m=>m[0]===f.cropMeshes[id]))
   assert.ok(f.crafts.some(([,req])=>req[id]))
 }
 for(const [id] of f.crafts){
   if(id!==16)assert.ok(meshes.has('dish'+id))
   assert.equal(Boolean(meals[id]),!ingredients.has(id))
 }
 assert.deepEqual(Object.values(seedGroups).flat().sort((a,b)=>a-b),[...f.seeds].sort((a,b)=>a-b))
 const old=f.start(0,t);old.inv=old.inv.slice(0,21)
 const loaded=f.migrate(structuredClone(old),t)
 assert.deepEqual(loaded.inv.slice(0,21),old.inv)
 assert.ok(loaded.inv.slice(21).every(n=>n===0))
 assert.equal(f.plant(loaded,10,10,t),false)
})

test('companion games begin on site, affect only that pet and animate indoors and out',()=>{
 const toys={dogBall:'fetchBall',dogPaw:'pupPaw',dogSpin:'pupBody',yarn:'yarn',feather:'featherToy'}
 for(const inside of [true,false])for(const key of petGames){
   const g=f.start(0,t),pup=key.startsWith('dog'),before=g.inv.slice()
   planWork(g,key,{inside},t)
   advanceWork(g,false,t+10000)
   assert.equal(g.life.bond+g.life.dogBond,2)
   advanceWork(g,true,t+10000)
   assert.equal(g.life.bond+g.life.dogBond,2)
   advanceWork(g,true,t+11000)
   assert.equal(g.life[pup?'dogBond':'bond'],2)
   assert.equal(g.life[pup?'bond':'dogBond'],1)
   assert.deepEqual(g.inv,before)
   const poses=[]
   for(let n=0;n<60;n++){
     const a=[]
     companions(a,inside,key,30,n*.05)
     assert.ok(a.every(m=>m.slice(1).every(Number.isFinite)))
     assert.equal(a.filter(m=>m[0]==='catPaw').length,4)
     assert.equal(a.filter(m=>m[0]==='grip').length,2)
     poses.push(JSON.stringify(a.filter(m=>m[0]===toys[key])))
   }
   assert.ok(new Set(poses).size>10,key)
 }
 const idle=[]
 companions(idle,false,'',10.6)
 assert.ok(idle.some(m=>m[0]==='catNap'))
})

import {gardenRoute} from './dist/work.js'
test('batch sowing and watering only affect the bed reached and keep the chosen seed after reload',()=>{
 let g=f.start(0,t)
 g.plots.fill(null)
 const fields=gardenRoute(g.plots,'sow')
 assert.equal(fields.length,12)
 const id=24
 planWork(g,'sow',{tour:true,field:fields[0],done:0,fields,id},t)
 for(const [done,i] of fields.entries()){
   const at=t+done*3000
   advanceWork(g,false,at);advanceWork(g,true,at+10)
   assert.equal(g.plots.filter(Boolean).length,done)
   advanceWork(g,true,at+550)
   assert.equal(g.plots[i].id,id)
   assert.equal(g.plots.filter(Boolean).length,done+1)
   g=f.migrate(structuredClone(g),at+600)
 }
 const start=t+40000
 stopActivity(g,start)
 for(const p of g.plots){p.wet=false;p.wetUntil=0}
 const ids=gardenRoute(g.plots,'water')
 planWork(g,'water',{tour:true,field:ids[0],fields:ids,done:0,id},start)
 advanceWork(g,true,start)
 assert.equal(g.plots.filter(p=>p.wet).length,0)
 assert.ok(advanceWork(g,true,start+540).next)
 assert.equal(g.plots.filter(p=>p.wet).length,1)
 for(const p of g.plots){p.wet=true;p.wetUntil=start+DAY}
 advanceWork(g,true,start+3200)
 assert.match(advanceWork(g,true,start+3800).message,/đủ nước/)
 assert.equal(g.life.activity.pending,undefined)
})

import {species,fishIds,fishWeights,fishCount,chooseFish,landFish} from './dist/lake.js'
test('twelve named fish can be landed in any weather and records survive use and reload',()=>{
 const meshes=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([n])=>n))
 const g=f.start(0,t)
 assert.equal(fishIds.length,12)
 assert.ok(fishWeights(t,2)[0]>fishWeights(t,0)[0])
 assert.notDeepEqual(fishWeights(t,0),fishWeights(t+12*HOUR,0))
 const weights=fishWeights(t),sum=weights.reduce((a,b)=>a+b,0)
 let cursor=0
 for(const [j,id] of fishIds.entries()){
   const [name,,,lo,hi]=species[id]
   assert.equal(f.items[id][0],name)
   assert.ok(meshes.has('fish'+id))
   for(const [i,size] of [0,.999999,.2].entries()){
     const rolls=[(cursor+weights[j]/2)/sum,size]
     const result=landFish(g,t,()=>rolls.shift())
     assert.equal(result.id,id);assert.equal(result.first,i===0);assert.equal(result.record,i!==2)
     if(!i)assert.equal(result.grams,lo)
   }
   assert.deepEqual(g.life.catches[id],{count:3,best:hi})
   cursor+=weights[j]
 }
 assert.equal(fishCount(g),36)
 const loaded=f.migrate(JSON.parse(JSON.stringify(g)),t+DAY)
 assert.deepEqual(loaded.life.catches,g.life.catches)
 const old=f.start(0,t);old.inv.length=41;old.inv[9]=5
 f.migrate(old,t)
 assert.equal(fishCount(old),5)
 assert.equal(old.inv[9],5)
})
test('mixed common fish work for cooking, Miso and the tower without spending rare catches first',()=>{
 const g=f.start(0,t)
 g.inv.fill(0);g.inv[41]=1;g.inv[43]=1;g.inv[51]=2
 assert.deepEqual(chooseFish(g,2),{41:1,43:1})
 assert.equal(f.produce(g,4,t),false)
 assert.equal(fishCount(g),4)
 g.inv[3]=1
 assert.ok(f.produce(g,4,t));assert.equal(fishCount(g),2)
 assert.equal(g.inv[51],2)
 g.inv[45]=1
 assert.ok(enjoy(g,'treat'));assert.equal(g.inv[45],0)
 g.inv[9]=1;g.inv[42]=1
 const q=request(g,4,'trade',t)
 assert.deepEqual(q.cargo,{9:1,42:1})
 assert.ok(dispatch(g,4,'trade',q.day,t,arrive(g,4,t)))
 assert.equal(fishCount(g),2);assert.equal(g.inv[51],2)
})

test('all ingredients can be sourced, every recipe has a unique result and every species has its own dish',()=>{
 const known=new Set([...f.seeds,...fishIds,...herds.flatMap(h=>[h.item,h.meat]).filter(Number.isInteger),8])
 assert.equal(f.recipeIndex.size,120)
 assert.equal(ingredients.size,11)
 for(let pass=0;pass<10;pass++)for(const [id,req] of f.crafts){
   if(Object.keys(req).every(k=>known.has(+k)))known.add(id)
 }
 assert.deepEqual([...known].sort((a,b)=>a-b),f.items.map((_,i)=>i))
 assert.ok([...ingredients].every(id=>f.crafts.some(([,req])=>req[id])))
 for(const id of fishIds){
   const index=f.crafts.findIndex(([dish,req])=>req[id]&&!flexibleFish.has(dish))
   assert.ok(index>=0)
   const g=f.start(0,t);g.inv.fill(10);g.inv[id]=0
   assert.equal(f.produce(g,index,t),false)
 }
})
test('a pending legacy recipe, mill queue and old fish survive widening a save to 182 items',()=>{
 const g=f.start(0,t)
 g.inv.length=41;g.inv[9]=3
 g.queues[0]=[{id:16,start:t-10,end:t+5000}]
 planWork(g,'cook',{recipe:0,machine:1,id:1},t)
 f.migrate(g,t)
 assert.equal(g.inv.length,182);assert.equal(g.inv[9],3)
 advanceWork(g,true,t+1000);advanceWork(g,true,t+3000)
 assert.equal(g.queues[1][0].id,10)
 assert.ok(f.collect(g,t+6000,0));assert.equal(g.inv[16],1)
})

import {findRecipes,sourceFor} from './dist/cookbook.js'
test('cookbook finds ingredient names without accents, filters dishes and explains every source',()=>{
 const g=f.start(0,t)
 const results=(query,k)=>findRecipes(g,query,k).map(i=>f.crafts[i][0])
 assert.equal(results('').length,120)
 assert.deepEqual(results('  PIZZA  Nam '),[107])
 assert.equal(results('ca tam')[0],146)
 assert.equal(results('bo dau phong')[0],85)
 assert.ok(results('bot gao').includes(111))
 assert.equal(results('',2).length,18)
 assert.equal(results('',4).length,11)
 assert.ok(results('',3).includes(133))
 assert.ok(results('',3).every(id=>meals[id]>0))
 g.inv.fill(0)
 assert.deepEqual(results('',1),[])
 Object.assign(g.inv,{41:1,44:1,3:1})
 assert.deepEqual(results('',1),[14])
 for(const [,req] of f.crafts)for(const id of Object.keys(req))assert.ok(sourceFor(+id))
})
test('common tilapia and goby are spent before rarer fish stored in earlier slots',()=>{
 const g=f.start(0,t)
 Object.assign(g.inv,{3:1,45:2,46:1,47:1,48:4,50:1})
 assert.ok(enjoy(g,'treat'))
 assert.equal(g.inv[46],0)
 assert.ok(f.produce(g,f.recipeIndex.get(14),t))
 assert.equal(g.inv[48],2)
 assert.deepEqual(request(g,4,'trade',t).cargo,{48:2})
 assert.ok(dispatch(g,4,'trade',request(g,4,'trade',t).day,t,arrive(g,4,t)))
 assert.deepEqual(chooseFish(g,3),{45:2,47:1})
 assert.equal(g.inv[50],1)
})

test('rice can be milled twice, baked with scallions and eaten across reloads',()=>{
 let g=f.start(0,t),now=t
 g.inv.fill(0)
 Object.assign(g.inv,{52:2,65:2})
 for(const id of [76,77,111]){
   const i=f.recipeIndex.get(id),station=f.station(i)
   assert.ok(findRecipes(g,'',1).includes(i))
   assert.ok(f.produce(g,i,now))
   now+=f.duration(g,i)
   g=f.migrate(JSON.parse(JSON.stringify(g)),now-1)
   assert.equal(f.collect(g,now-1,station),false)
   assert.ok(f.collect(g,now,station))
   assert.equal(g.inv[id],1)
   assert.equal(f.collect(g,now,station),false)
 }
 g.life.hunger=25
 assert.ok(eat(g,111,f.items[111][0]))
 assert.equal(g.life.hunger,25+meals[111])
 assert.ok(g.inv.every(n=>n===0))
})

import {elevation,groundY,terraces} from './dist/valley.js'
test('five camp yards and cliff landings stay dry above the wider river',()=>{
 assert.equal(new Set(terraces.map(([,height])=>height)).size,5)
 assert.ok(Math.max(...terraces.map(([,height])=>height))>2.5)
 for(const [i,c] of camps.entries()){
   for(let dx=-3.1;dx<=3.1;dx+=.1)for(let dz=-3.32;dz<2.79;dz+=.2){
     assert.ok(Math.abs(elevation(c.x+dx,c.z+dz)-terraces[i][1])<.001,'yard '+i)
   }
 }
 for(let z=10.65;z<20;z+=.1)assert.ok(groundY(1,z)<sea)
 assert.equal(groundY(...winch),floor)
 for(const arr of lanes)for(const {x,z,a} of arr){
   assert.equal(groundY(x+.85*Math.sin(a),z+.85*Math.cos(a)),floor)
 }
})
test('scouts follow the slope in both directions and travel distance accounts for climbing',()=>{
 for(const [i,path] of routes.entries()){
   const r={d:0},d={runners:{[i]:r}}
   let rise=0
   for(let j=1;j<path.length;j++){
     const a=path[j-1],b=path[j]
     const dy=b.y-a.y
     assert.ok(Math.abs(dy)<.61*Math.hypot(b.x-a.x,b.z-a.z))
     assert.ok(Math.abs(b.length-a.length-Math.hypot(b.x-a.x,b.z-a.z,dy))<1e-6)
     rise+=Math.abs(dy)
     r.d=(a.length+b.length)/2
     for(d.phase of ['approach','return']){
       const p=runnerPosition(d,i)
       assert.equal(p.y,p.boat?sea:groundY(p.x,p.z))
     }
   }
   assert.ok(rise>=terraces[i][1]-.001)
 }
 for(const o of horde)assert.equal(o.y,groundY(o.x,o.z))
})

test('each barn pen waits for arrival, pays once, and starts an independent feeding cycle',()=>{
 const legacy=f.start(0,t)
 delete legacy.flocks
 legacy.animals=[t+1500,0]
 legacy.inv.length=151
 const g=f.migrate(legacy,t)
 assert.deepEqual(g.animals.slice(0,2),[t+1500,0])
 assert.equal(g.animals.length,7)
 assert.deepEqual(f.migrate(structuredClone(g),t+1000).animals,g.animals)
 for(let id=2;id<herds.length;id++){
   const h=herds[id],before=g.inv[h.item]
   if(h.item==null)continue
   assert.ok(sourceFor(h.item).includes(h.name))
   const at=t+id*80000
   planWork(g,'barnCollect',{id},at)
   assert.equal(advanceWork(g,false,at+16000),undefined)
   assert.equal(advanceWork(g,true,at+20000),undefined)
   assert.equal(advanceWork(g,true,at+22439),undefined)
   assert.equal(g.inv[h.item],before)
   assert.ok(advanceWork(g,true,at+22440).message)
   assert.equal(g.inv[h.item],before+h.amount)
   assert.equal(f.milk(g,id,at+30000),false)
   stopActivity(g,at+30000)
   g.inv[h.feed]=h.qty-1
   assert.equal(f.feed(g,id,at+30000),false)
   g.inv[h.feed]=h.qty
   planWork(g,'barnFeed',{id},at+31000)
   advanceWork(g,false,at+40000)
   advanceWork(g,true,at+42000)
   assert.equal(g.animals[id],0)
   assert.equal(g.inv[h.feed],h.qty)
   const copy=f.migrate(structuredClone(g),at+42000)
   assert.ok(advanceWork(copy,true,at+43460).message)
   const end=at+43460+h.hours*HOUR
   assert.equal(copy.animals[id],end)
   assert.equal(copy.inv[h.feed],0)
   assert.equal(f.milk(copy,id,end-1),false)
   assert.equal(f.milk(copy,id,end),h.amount)
   stopActivity(g,at+43000)
   assert.equal(g.animals[id],0)
   assert.equal(g.inv[h.feed],h.qty)
 }
 assert.deepEqual(g.animals.slice(0,2),[t+1500,0])
})
test('barn bodies, neck pivots, legs, products and hand props resolve to Blender meshes',()=>{
 const names=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([name])=>name))
 assert.ok(names.has('stable'))
 for(const id of barnIds){
   const h=herds[id],{side,z}=stall(id),frames=new Set()
   for(let n=0;n<30;n++){
     const frame=[]
     livestock(frame,h,side,z,n*.13,n>15,n<=15,n>24)
     barnWork(frame,h,side,z,n*.13,n>15?'barnFeed':h.item==null?'butcher':'barnCollect')
     assert.ok(frame.every(([name,...p])=>names.has(name)&&p.every(Number.isFinite)))
     assert.equal(frame.filter(([name])=>name==='grip').length,2)
     frames.add(JSON.stringify(frame.find(([name])=>name===h.model+'Head')))
   }
   assert.ok(frames.size>15)
   assert.ok(names.has('produce'+(h.item??h.meat)))
 }
})
test('every new food from the barn can go from pen to stove and wool can reach the valley',()=>{
 const g=f.start(0,t)
 for(let i=2;i<herds.length;i++)if(herds[i].item!=null)assert.ok(f.milk(g,i,t))
 assert.ok(pack(g,{152:2},t))
 assert.equal(g.inv[152],1)
 for(const item of [154,155,156,...herds.map(h=>h.meat)]){
   const recipes=f.crafts.filter(([,req])=>req[item])
   assert.ok(recipes.length>=1)
   for(const [id] of recipes){
     const i=f.recipeIndex.get(id)
     g.inv.fill(10)
     assert.ok(f.produce(g,i,t));assert.ok(f.collect(g,t+DAY,f.station(i)))
     assert.ok(meals[id]>0)
   }
 }
})

test('first barn saves keep compatible timers, milk, eggs and pending work exactly once',()=>{
 const old=f.start(0,t)
 delete old.flocks
 old.animals=[0,0,t+11,t+12,t+13,t+14,t+15,t+16]
 old.inv.length=167
 Object.assign(old.inv,{7:1,151:4,152:2,153:2,154:2})
 planWork(old,'barnCollect',{id:5},t)
 const g=f.migrate(old,t)
 assert.equal(g.inv[7],7)
 assert.deepEqual(g.inv.slice(151,155),[0,2,0,2])
 assert.equal(g.life.activity.id,4)
 assert.deepEqual(g.animals,[0,0,0,t+12,t+14,t+15,t+16])
 g.inv[151]=9
 f.migrate(g,t+1500)
 assert.equal(g.inv[7],7);assert.equal(g.inv[151],9)
 assert.deepEqual(herds.map(h=>h.kind),['gà','bò','heo','cừu','vịt','ngỗng','chim cút'])
 assert.ok(!barnIds.includes(4))
})
test('eggs are consumed only at the nest, hatch once and mature offline for every bird',()=>{
 for(const [id,h] of herds.entries()){
   if(!h.hatch)continue
   const g=f.start(0,t)
   assert.equal(incubate(g,id,t),false)
   assert.ok(f.milk(g,id,t))
   const n=g.inv[h.item]
   planWork(g,'incubate',{id},t)
   advanceWork(g,false,t+8000)
   assert.equal(g.inv[h.item],n)
   advanceWork(g,true,t+8000)
   assert.ok(advanceWork(g,true,t+9750).message)
   assert.equal(g.inv[h.item],n-1)
   assert.equal(incubate(g,id,t+10000),false)
   const due=t+9750+h.hatch*DAY
   const loaded=f.migrate(structuredClone(g),due-1)
   assert.equal(loaded.flocks[id].young.length,0)
   syncFlocks(loaded,due)
   syncFlocks(loaded,due)
   assert.equal(loaded.flocks[id].young.length,1)
   const end=due+h.grow*DAY
   f.migrate(loaded,end);f.migrate(loaded,end+DAY)
   assert.deepEqual(loaded.flocks[id],{adults:h.count+1,young:[],due:0})
   assert.deepEqual(f.migrate(g,end).flocks,loaded.flocks)
 }
})
test('feeding starts one litter per pair, never supplies free pork and protects breeding adults',()=>{
 for(const [id,h] of herds.entries()){
   const g=f.start(0,t)
   if(h.birth){
     if(h.item!=null)f.milk(g,id,t)
     g.inv[h.feed]=h.qty
     assert.ok(f.feed(g,id,t))
     const due=t+h.birth*DAY
     assert.equal(g.flocks[id].due,due)
     syncFlocks(g,due);syncFlocks(g,due)
     assert.equal(g.flocks[id].young.length,h.litter??1)
     if(id===2)assert.equal(f.milk(g,id,t+DAY),false)
   }
   assert.equal(g.inv[h.meat],0)
   planWork(g,'butcher',{id},t+HOUR)
   advanceWork(g,false,t+HOUR+12000)
   assert.equal(g.flocks[id].adults,h.count)
   advanceWork(g,true,t+HOUR+12000)
   assert.ok(advanceWork(g,true,t+HOUR+14280).message)
   assert.equal(g.inv[h.meat],h.portions)
   assert.equal(g.flocks[id].adults,h.count-1)
   while(g.flocks[id].adults>2)assert.ok(butcher(g,id))
   assert.equal(butcher(g,id),false)
   assert.equal(g.inv[h.meat],h.portions*(h.count-2))
 }
})

import {expedition,drawExpedition,missions,campProps} from './dist/expeditions.js'
import {nearBus,bus} from './dist/valley.js'
import {outfitBase} from './dist/warehouse.js'
import {parties} from './dist/camp-people.js'
import {cast,census} from './dist/camp-cast.js'
import {drawScout} from './dist/scouts.js'
const outfitPack=unpackStore(gunzipSync(fs.readFileSync('dist/outsiders.bin.gz')),outfitBase)
const scoutPack=unpackStore(gunzipSync(fs.readFileSync('dist/scouts.bin.gz')),scoutBase)
test('each camp sends eight distinct teams out along safe trails and recovers the same action after reload',()=>{
 const g=f.start(0,t),copy=structuredClone(g),titles=new Set()
 const models=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([name])=>name))
 for(const [name] of [...scoutPack.spec,...outfitPack.spec])models.add(name)
 assert.ok(4390000+16*(89*89*12+88*88*12)+(17*17+16*16)*12<=scoutBase)
 assert.ok(scoutBase+scoutPack.data.length<=7500000)
 assert.ok(models.has('lostBus'))
 assert.ok(horde.every(o=>!nearBus(o.x,o.z)))
 assert.equal(groundY(...bus),floor+1.14)
 for(const [i,c] of camps.entries()){
   assert.ok(models.has(campProps[i]))
   const start=42000000-(g.guard.seed>>>0)%42000-i*8143
   for(let cycle=0;cycle<8;cycle++){
     const phases=new Set()
     for(let j=0;j<42;j++){
       const now=start+cycle*42000+j*1000
       const e=expedition(g,i,now)
       titles.add(e.title);phases.add(e.phase)
       assert.deepEqual(e,expedition(copy,i,now))
       assert.equal(e.y,groundY(e.x,e.z))
       if(bank(e.x,e.z)<0)assert.ok(crossing(e.x,e.z))
       const pose=(mesh,...nums)=>{assert.ok(models.has(mesh),mesh);assert.ok(nums.every(Number.isFinite))}
       const person=(x,z,y,a,s,step,name,boot)=>{pose(name,x,z,y,a,s,step);pose(boot)}
       drawExpedition(e,pose,person,j%2===1)
     }
     assert.deepEqual([...phases],['prepare','out','work','back','home'])
   }
 }
 assert.equal(titles.size,40)
 assert.equal(missions.flat().length,40)
 assert.deepEqual(g,copy)
})

import {episodes,answers,decide,finale,filmSite,stage as caseStage} from './dist/nightbus.js'
test('the 04:17 mystery keeps every decision after reload, reaches all three endings and isolates gardens',()=>{
 const names=new Set()
 for(let path=0;path<32;path++){
   let g=f.start(0,t)
   const list=[]
   for(let i=0;i<5;i++){
     const answer=(path>>i)&1
     assert.deepEqual(answers(g),list)
     assert.equal(finale(g),null)
     assert.equal(decide(g,i+1,answer),false)
     assert.equal(decide(g,i,2),false)
     assert.ok(decide(g,i,answer))
     list.push(answer)
     const journal=structuredClone(g.life.journal)
     assert.ok(journal.some(([,entry])=>entry.includes(episodes[i].options[answer][2].toLowerCase())))
     g=f.migrate(JSON.parse(JSON.stringify(g)),t+i)
     assert.equal(decide(g,i,1-answer),false)
     assert.deepEqual(g.life.journal,journal)
     assert.deepEqual(answers(g),list)
   }
   assert.ok(g.life.journal[0][1].includes(finale(g)[0]))
   names.add(finale(g)[0])
   f.restoreMode(g,1,null,t)
   assert.deepEqual(answers(g),[])
   assert.equal(finale(g),null)
 }
 assert.equal(names.size,3)
})
test('all story camera cuts can draw either choice with available actors, props and finite coordinates',()=>{
 const models=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([name])=>name))
 for(const [name] of [...scoutPack.spec,...outfitPack.spec])models.add(name)
 const g=f.start(0,t),copy=structuredClone(g)
 for(let i=0;i<5;i++)for(let cut=0;cut<=(i===4?3:2);cut++){
   assert.ok(Object.values(filmSite(i,cut)).every(Number.isFinite))
   for(const choice of [0,1])for(const ms of [0,1500,3200,8000]){
     const parts=[]
     const pose=(mesh,...nums)=>{
       assert.ok(models.has(mesh),mesh);assert.ok(nums.every(Number.isFinite))
       assert.ok(!/^scout[0-9]/.test(mesh))
       const p=[mesh,...nums];parts.push(p);return p
     }
     caseStage(g,{i,cut,choice,start:t},pose,()=>assert.fail('legacy scout'),t+ms)
     const actors=parts.filter(p=>p.kit)
     assert.equal(actors.length,cut===3||i===3&&!cut?2:1)
     if(cut!==3&&(i!==3||cut))assert.equal(actors[0].kit,parties[i][1])
     if(i===3)assert.ok(parts.some(p=>p.patient)&&parts.some(p=>p[0]==='duvet'))
   }
 }
 assert.deepEqual(g,copy)
})
test('patrol order varies without back-to-back repeats or rerolling on reload',()=>{
 const g=f.start(0,t)
 for(let i=0;i<5;i++){
   const start=42000000-(g.guard.seed>>>0)%42000-i*8143,rounds=new Set()
   let last
   for(let r=0;r<20;r++){
     const round=[]
     for(let k=0;k<8;k++){
       const {title}=expedition(g,i,start+(r*8+k)*42000)
       assert.notEqual(title,last)
       last=title;round.push(title)
     }
     assert.equal(new Set(round).size,8)
     rounds.add(round.join('/'))
   }
   assert.ok(rounds.size>1)
 }
})
test('the three finales stage a ticket, a path of lanterns or a bowl on the bridge',()=>{
 for(const [picks,signature] of [[[0,0,0,0,0],'page'],[[1,1,1,1,1],'lantern'],[[1,1,0,0,0],'plate']]){
   const g=f.start(0,t),props=[]
   picks.forEach((v,i)=>decide(g,i,v))
   caseStage(g,{i:4,cut:3,start:t},mesh=>props.push(mesh),()=>{},t+8000)
   assert.equal(props.filter(m=>m===signature).length,signature==='lantern'?7:1)
 }
})

import {anchoredMove,frameMeter,houseView} from './dist/camera.js'
test('zoom and two-finger rotation keep the ground under the gesture midpoint, independent of frame rate',()=>{
 const origin={x:2.7,z:4.1,yaw:-.321,pitch:.643,zoom:1.4}
 const move=(c,x,y,u,v,yaw,zoom)=>({...c,...anchoredMove(c,26,x,y,u,v,yaw,zoom)})
 const a=move(origin,84,56,122,-40,.39,2.7)
 const b=move(move(origin,84,56,64,5,.1,2),64,5,122,-40,.39,2.7)
 const restored=move(a,122,-40,84,56,origin.yaw,origin.zoom)
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-10)
 assert.ok(Math.hypot(origin.x-restored.x,origin.z-restored.z)<1e-10)
 const flat={...origin,yaw:0,zoom:1}
 const zoom=move(flat,78,0,78,0,0,2)
 assert.equal(zoom.x,flat.x+1.5)
 assert.equal(zoom.z,flat.z)
})
test('FPS samples reset after a pause and measure only rendered intervals',()=>{
 const frame=frameMeter()
 for(let i=0;i<50;i++)assert.equal(frame(i*20),undefined)
 assert.equal(frame(1000),50)
 frame(1060);frame(null)
 assert.equal(frame(720000),undefined)
 for(let i=1;i<25;i++)frame(720000+40*i)
 assert.equal(frame(721000),25)
})

import {walkerPose,bank as riverBank,shelter as campBounds} from './dist/valley.js'
test('walkers pursue moving couriers from every camp but avoid the road, water, cliff and stockades',()=>{
 for(let i=0;i<camps.length;i++){
   const g=f.start(0,t)
   pack(g,{1:1},t);release(g,t)
   const d=g.drop
   d.runners.forEach((r,k)=>r.wait=k===i?0:100)
   let pursued=false,moved=false,returning=false
   for(let step=0;step<2100&&g.drop;step++){
     advance(g,1/30)
     const p=runnerPosition(d,i)
     for(const [id,a] of Object.entries(d.pursuit.actors)){
       const frame=walkerPose(d,+id,step/30)
       assert.ok(frame.every(Number.isFinite))
       assert.ok(!insideBend(a.x,a.z)&&!insideBend(frame[0],frame[1])&&shore(frame[0],frame[1])>0)
       if(a.target<0)continue
       assert.equal(a.target,i)
       const home=horde[id]
       if(Math.hypot(a.x-home.x,a.z-home.z)>1)moved=true
       assert.ok(riverBank(a.x,a.z)>.38&&radius(a.x,a.z)>1.2)
       assert.equal(campBounds(a.x,a.z,.39),-1)
       assert.ok(Math.hypot(p.x-a.x,p.z-a.z)>.96)
       if(d.phase==='approach')pursued=true
       if(d.phase==='return')returning=true
     }
   }
   assert.ok(pursued&&returning&&moved,'both journeys '+i)
   assert.equal(g.life.lastCamp,i)
   assert.equal(g.life.deliveries,1)
   assert.equal(g.drop,null)
 }
})
test('a pursuit resumes identically across frame rates and cannot reuse a downed walker',()=>{
 const g=f.start(0,t)
 pack(g,{1:1},t);release(g,t)
 syncDelivery(g,t+6400)
 const saved=JSON.parse(JSON.stringify(g))
 const first=Object.entries(g.drop.pursuit.actors).find(([,a])=>a.target>=0)
 assert.ok(first)
 const id=+first[0]
 for(const game of [g,saved])assert.ok(shoot(game,'zombie',id,t+6400))
 for(let i=1;i<=40;i++)syncDelivery(g,t+6400+i*97)
 syncDelivery(saved,t+10280,true)
 assert.deepEqual(saved.drop,g.drop)
 assert.equal(g.drop.pursuit.actors[id],undefined)
 syncDelivery(g,t+3*DAY,true)
 assert.equal(g.life.deliveries,1)
 assert.equal(g.guard.ammo,11)
})
test('a shipment saved before pursuit was added finishes on its original timetable',()=>{
 const g=f.start(0,t)
 pack(g,{1:1},t);release(g,t)
 delete g.drop.pursuit
 syncDelivery(g,t+8200)
 assert.equal(g.drop.pursuit,undefined)
 assert.ok(g.drop.runners.every(r=>r.pressure==null))
 assert.equal(syncDelivery(g,t+DAY,true),'home')
 assert.equal(g.life.deliveries,1)
})

import {escortTarget,coverShot} from './dist/defense.js'
test('escort only targets the followed courier’s current pursuers, with shared ammo, cooldown and respawn',()=>{
 const g=f.start(0,t)
 pack(g,{1:1},t);release(g,t)
 assert.equal(coverShot(g,0,t+500),false)
 syncDelivery(g,t+6400)
 const d=g.drop
 const active=horde.map((_,i)=>i).filter(i=>escortTarget(d,i))
 assert.ok(active.length>1)
 const [a,b]=active
 const r=d.runners[d.pursuit.actors[a].target],n=r.pressure
 const ammo=g.guard.ammo
 const other=horde.findIndex((_,id)=>!escortTarget(d,id))
 assert.equal(coverShot(g,other,t+6400),false)
 assert.equal(coverShot(g,a,t+6400),true)
 assert.equal(g.guard.down[a],t+306400)
 assert.equal(escortTarget(d,a),false)
 assert.equal(r.pressure,n-1)
 assert.equal(coverShot(g,b,t+6401),false)
 assert.equal(g.guard.ammo,ammo-1)
 const saved=JSON.parse(JSON.stringify(g))
 syncDelivery(saved,t+6600)
 assert.equal(escortTarget(saved.drop,a),false)
 syncDelivery(saved,t+DAY,true)
 assert.equal(coverShot(saved,b,t+DAY),false)
 assert.equal(saved.guard.ammo,ammo-1)
 assert.equal(saved.life.deliveries,1)
})

import {viewport} from './dist/camera.js'
test('a translated CPU viewport preserves screen positions, pick depth and padding at every yaw',()=>{
 for(const [w,h] of [[390,816],[844,390],[1456,900]])for(const yaw of [0,.74,-1.25,Math.PI]){
   const cam={x:1.3,z:19,yaw,pitch:.721,zoom:2}
   const make=(cache,pose)=>viewport(cache,pose,w,h,1.2,45,true)
   const {cache}=make(null,cam)
   const {pad}=cache
   assert.ok((w+2*pad)*(h+2*pad)<=Math.max(1100000,w*h))
   const projection=p=>{
     const a=(2-p.x)*Math.cos(yaw)-(19.5-p.z)*Math.sin(yaw)
     const b=(2-p.x)*Math.sin(yaw)+(19.5-p.z)*Math.cos(yaw)
     return [a*54,(b*Math.sin(p.pitch)+6*Math.cos(p.pitch))*54,b*Math.cos(p.pitch)-6*Math.sin(p.pitch)]
   }
   for(const sign of [-1,1]){
     const moved={...cam,x:cam.x+sign*1.11,z:cam.z-sign*.53}
     const next=make(cache,moved)
     if(!pad){assert.notEqual(next.cache,cache);continue}
     assert.equal(next.cache,cache)
     const [x,y,d]=projection(cam),[u,v,z]=projection(moved)
     assert.ok(Math.abs(x+pad-next.left-u)<=.501)
     assert.ok(Math.abs(y+pad-next.top-v)<=.501)
     assert.ok(Math.abs(d-next.depth-z)<1e-6)
     assert.ok(next.left>=0&&next.left<=pad*2&&next.top>=0&&next.top<=pad*2)
   }
   for(const delta of [{x:30},{pitch:.85},{yaw:yaw+.01}])assert.notEqual(make(cache,{...cam,...delta}).cache,cache)
   assert.notEqual(viewport(cache,cam,w,h,1.2,47,true).cache,cache)
   assert.notEqual(viewport(cache,cam,w,h,1.4,45,true).cache,cache)
   assert.notEqual(viewport(cache,cam,w+1,h,1.2,45,true).cache,cache)
 }
})
test('CPU renderer reuses the padded frame on pan, resamples after a turn and keeps farm taps aligned',async()=>{
 const previous=new Map(),noop=()=>{},draws=[]
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),putImageData:(...args)=>draws.push(args)},{get:(o,k)=>o[k]??noop})
 const canvas={style:{},setPointerCapture:noop,getContext:k=>k==='2d'?ctx:null,addEventListener:noop}
 let loop,deliver
 const delayed=new Promise(resolve=>{deliver=resolve}),requested=[],photos=[]
 const api={window:globalThis,addEventListener:noop,innerWidth:390,innerHeight:816,devicePixelRatio:1,
   ImageData:class{constructor(data,w,h){this.data=data;this.width=w;this.height=h}},
   requestAnimationFrame:cb=>{loop=cb},fetch:async url=>{
     if(url.endsWith('-cast.bin.gz'))requested.push(url)
     if(url.endsWith('.webp')||url==='camp.bin.gz')photos.push(url)
     if(url==='hazards-cast.bin.gz')await delayed
     return new Response(fs.readFileSync('dist/'+url))
   },
   document:{hidden:false,querySelector:q=>q==='#world'?canvas:{...canvas},getElementById:()=>({hidden:true})}}
 for(const [key,value] of Object.entries(api)){previous.set(key,globalThis[key]);globalThis[key]=value}
 try{
   const world=await import('./dist/world.js?cpu')
   const clicks=[]
   await world.init(f.start(),(kind,i)=>clicks.push([kind,i]))
   assert.ok(draws.length,'the first playable frame precedes the delayed horde pack')
   assert.deepEqual(photos,[],'CPU renderer needs no surface textures')
   assert.equal(requested.length,5)
   assert.ok(requested.includes('range-cast.bin.gz'))
   assert.ok(requested.includes('hazards-cast.bin.gz'))
   deliver()
   world.go(.85,1.45)
   loop(51);loop(101)
   const [a,x1,y1]=draws.at(-2),[b,x2,y2,left,top,w,h]=draws.at(-1)
   assert.equal(a,b)
   assert.notDeepEqual([x1,y1],[x2,y2])
   assert.equal(x2+left,0);assert.equal(y2+top,0)
   assert.ok(left>=0&&top>=0&&left+w<=a.width&&top+h<=a.height)
   for(let i=1;i<=8;i++)loop(101+i*200)
   const e={pointerId:1,button:0,type:'pointerup',clientX:143,clientY:418}
   canvas.onpointerdown(e);canvas.onpointerup(e);canvas.onclick(e)
   assert.deepEqual(clicks,[['plot',5]])
   world.swivel(.16);loop(1801)
   assert.notEqual(draws.at(-1)[0],draws.at(-2)[0])
   world.firstPerson(true)
   loop(1901)
   const frame=draws.at(-1)[0]
   assert.ok(frame.data.filter((v,i)=>i%4===3&&v===255).length>frame.width*frame.height*.66)
   world.firstPerson(false);loop(2001)
 }finally{
   for(const [k,v] of previous)if(v===undefined)delete globalThis[k];else globalThis[k]=v
 }
})

import {feedPlot} from './dist/work.js'
test('feed guidance chooses the correct crop and respects current stock, moisture and harvest time for all seven herds',()=>{
 for(const [i,h] of herds.entries()){
   const g=f.start(0,t)
   g.inv[h.feed]=h.qty-1
   g.plots.fill(null)
   assert.ok(f.seeds.includes(h.feed))
   assert.deepEqual(feedPlot(g,i),{field:0,key:'sow'})
   assert.ok(f.plant(g,2,h.feed,t)&&f.plant(g,6,h.feed,t))
   g.plots[6].grown=g.plots[6].duration-1
   g.plots[6].wet=false
   assert.deepEqual(feedPlot(g,i),{field:6,key:'water'})
   g.plots[6].wet=true
   assert.deepEqual(feedPlot(g,i),{field:6,key:'wait'})
   g.plots[2].grown=g.plots[2].duration
   assert.deepEqual(feedPlot(g,i),{field:2,key:'reap'})
   assert.equal(g.inv[h.feed],h.qty-1)
   assert.ok(f.harvest(g,2,t))
   assert.equal(feedPlot(g,i),null)
   g.animals[i]=0
   assert.ok(f.feed(g,i,t))
   assert.equal(g.inv[h.feed],2)
   assert.equal(f.feed(g,i,t+1),false)
 }
})
test('the feed guide never clears a full garden or awards food before Minh finishes harvesting',()=>{
 const g=f.start(0,t)
 g.plots[10]=structuredClone(g.plots[1]);g.plots[11]=structuredClone(g.plots[0])
 const before=structuredClone(g)
 assert.deepEqual(feedPlot(g,2),{key:'full',field:-1})
 assert.deepEqual(g,before)
 const plan=feedPlot(g,1)
 const id=herds[1].feed
 assert.equal(plan.key,'reap')
 assert.ok(planWork(g,plan.key,{field:plan.field,fields:[plan.field],id},t))
 advanceWork(g,false,t+5000);advanceWork(g,true,t+6000)
 assert.equal(g.inv[id],0)
 advanceWork(g,true,t+7650)
 assert.equal(g.inv[id],3)
 assert.equal(feedPlot(g,1),null)
 assert.equal(g.plots[plan.field],null)
})

import {storeBase,hydroBase,unpackStore} from './dist/warehouse.js'
test('the Blender storehouse pack has separate doors, shelves and valid indices outside the shadow buffer',()=>{
 const bytes=gunzipSync(fs.readFileSync('dist/warehouse.bin.gz'))
 const {data,spec}=unpackStore(bytes)
 assert.ok(storeBase>=10000000+1536*1536*4&&storeBase+data.length<=20000000)
 const names=spec.map(([name])=>name)
 assert.deepEqual(names,['warehouse','storeLeft','storeRight','storeRoom','storeRack','storeBin','storeApple','flourSack'])
 for(const [name,p,v,f] of spec){
   for(let j=0;j<f*3;j++)assert.ok(data.readUInt16LE(p+12*v+j*2)<v,name)
 }
 assert.throws(()=>unpackStore(bytes.subarray(0,-1)))
})

import {shelfStock,fridgeStock,storageFor,arrangeStore} from './dist/warehouse.js'
test('each item has one home and only dry items draw on the five warehouse shelves',()=>{
 const spec=unpackStore(gunzipSync(fs.readFileSync('dist/warehouse.bin.gz'))).spec
 const names=new Set([...spec,...JSON.parse(fs.readFileSync('dist/models.json'))].map(m=>m[0]))
 const inv=f.items.map((_,i)=>i+1),before=inv.slice(),stock=[...shelfStock(inv),...fridgeStock(inv)]
 assert.deepEqual(shelfStock(inv).flatMap(s=>s.ids).sort((a,b)=>a-b),[1,16,52,53,54,76,77,78,84,152])
 for(const h of herds)assert.equal(storageFor(h.meat),'tủ lạnh')
 for(const id of fishIds)assert.equal(storageFor(id),'tủ lạnh')
 for(const [id] of f.crafts)if(!ingredients.has(id))assert.equal(storageFor(id),'tủ lạnh')
 assert.deepEqual(stock.flatMap(s=>s.ids).sort((a,b)=>a-b),inv.map((_,i)=>i))
 assert.equal(stock.reduce((a,s)=>a+s.count,0),inv.reduce((a,b)=>a+b,0))
 assert.deepEqual(before,inv)
 for(const id of inv.keys()){
   const one=inv.map((_,i)=>i===id?1:0)
   const shapes=[]
   arrangeStore(one,3,name=>{assert.ok(names.has(name),name);shapes.push(name)})
   if(storageFor(id)==='tủ lạnh')assert.deepEqual(shapes,['storeRoom','storeRack','storeRack','storeRack','storeBin','storeBin','logs','logs','logs'])
 }
 const g=f.start(0,t)
 assert.deepEqual(shelfStock(g.inv).map(s=>s.count),[4,1,0,0,0])
 assert.ok(f.harvest(g,0,t))
 assert.equal(shelfStock(g.inv)[0].count,7)
 assert.ok(pack(g,{1:2},t))
 assert.equal(shelfStock(g.inv)[0].count,5)
})

import {powerSummary,cycleLight,lighting,switchAll,nextLightsOff,hydroWatts,capacityWh,restartWh,machineWatts,machineRunning,meter,syncPower,useRadio} from './dist/power.js'
import {sunTimes,sunlight} from './dist/climate.js'
const noonVN=Date.UTC(2026,11,27,5)
test('the turbine feeds the fridge and receiver 24/7, caps the battery and never auto-enables lighting at sundown',()=>{
 const g=f.start(0,noonVN),p=g.power
 assert.equal(meter(g).draw,50)
 const midnight=noonVN+12*HOUR
 const {set}=sunTimes(noonVN),dusk=noonVN+(set-720)*60000
 syncPower(g,dusk-1)
 assert.equal(meter(g).lights.reduce((a,b)=>a+b),0)
 syncPower(g,dusk)
 assert.equal(meter(g).draw,74)
 syncPower(g,midnight)
 assert.equal(meter(g).today,0)
 assert.equal(p.used,50*(midnight-noonVN)+24*(midnight-dusk))
 syncPower(g,noonVN+DAY)
 assert.equal(meter(g).wh,capacityWh)
 assert.equal(meter(g).generated,24*hydroWatts)
 assert.equal(p.charge,450*HOUR+p.generated-p.used-p.spilled)
 const before=structuredClone(p)
 syncPower(g,noonVN);assert.deepEqual(p,before)
})
test('toggling lamps and tuning radio charge only for powered intervals',()=>{
 const g=f.start(0,noonVN)
 cycleLight(g,0,noonVN)
 assert.equal(meter(g).draw,74)
 assert.ok(useRadio(g,true,noonVN+500))
 assert.equal(meter(g).radio,16)
 cycleLight(g,0,noonVN+2500)
 assert.equal(g.power.used,74*2500+2000*12)
 assert.equal(meter(g).draw,50)
})
test('a brownout freezes the FIFO and blocks new work without taking ingredients, then resumes automatically',()=>{
 const g=f.start(0,noonVN);g.inv.fill(10)
 g.power.charge=(600+50-hydroWatts)*1000
 assert.ok(f.produce(g,0,noonVN));assert.ok(f.produce(g,2,noonVN))
 const q=g.queues[1],end=q[0].end,inv=g.inv.slice()
 assert.equal(meter(g).appliances[1],machineWatts[1])
 syncPower(g,noonVN+1000)
 assert.equal(g.power.cut,true);assert.equal(meter(g).draw,0)
 assert.equal(machineRunning(g,1,noonVN+1000),false)
 assert.equal(f.produce(g,3,noonVN+1001),false);assert.deepEqual(g.inv,inv)
 const wait=restartWh*HOUR/hydroWatts
 syncPower(g,noonVN+1000+wait)
 assert.equal(g.power.cut,false)
 assert.equal(q[0].end,end+wait);assert.equal(q[1].start,q[0].end)
 assert.equal(f.collect(g,end,1),false)
 assert.ok(f.collect(g,noonVN+DAY,1));assert.ok(f.collect(g,noonVN+DAY,1))
 assert.equal(f.collect(g,noonVN+DAY,1),false)
 assert.equal(g.inv[10],inv[10]+1);assert.equal(g.inv[12],inv[12]+1)
})
test('offline blackouts and energy accounting match frequent updates across midnight, frame intervals and saves',()=>{
 const at=noonVN+11*HOUR
 const g=f.start(0,at);g.inv.fill(40)
 g.power.charge=7*HOUR
 for(const i of [6,0,1,3,6,2,7,8])assert.ok(f.produce(g,i,at))
 const rest=structuredClone(g),until=at+12*HOUR
 for(let ms=at;ms<until;ms+=4127)syncPower(g,ms)
 syncPower(g,until)
 f.migrate(rest,until)
 assert.ok(g.power.interruptions>1)
 assert.deepEqual(g.power,rest.power);assert.deepEqual(g.queues,rest.queues)
 assert.equal(g.power.charge,7*HOUR+g.power.generated-g.power.used-g.power.spilled)
})
test('legacy farms get one independent battery per slot with no retrospective charge',()=>{
 const g=f.start(0,t);f.produce(g,0,t)
 delete g.power
 const q=structuredClone(g.queues)
 f.migrate(g,t+DAY)
 assert.deepEqual(g.queues,q);assert.equal(meter(g).used,0)
 const saved=structuredClone(g)
 f.restoreMode(g,1,null,t+DAY);cycleLight(g,0,t+DAY)
 f.restoreMode(g,0,saved,t+DAY)
 assert.deepEqual(g.power.lights,lighting.map(()=>0))
 assert.ok(f.collect(g,t+DAY,1))
})

test('all 30 ration choices survive travel and reload, render the selected crop and consume it exactly once',()=>{
 for(const [id,h] of herds.entries()){
   assert.equal(new Set(h.foods).size,id===1||id===2?5:4)
   for(const food of h.foods){
     const g=f.start(0,t),key=id===0?'feedHen':id===1?'feedCow':'barnFeed'
     g.animals[id]=0
     for(const n of h.foods)g.inv[n]=8
     g.inv[food]=h.qty-1
     assert.ok(f.seeds.includes(food))
     assert.ok(feedPlot(g,id,food))
     assert.equal(f.feed(g,id,t,food),false)
     g.inv[food]=8
     assert.equal(feedPlot(g,id,food),null)
     assert.ok(planWork(g,key,{id,food},t))
     const copy=f.migrate(structuredClone(g),t+5000)
     advanceWork(copy,true,t+6000)
     assert.equal(copy.inv[food],8)
     const poses=[]
     if(id>1)barnWork(poses,h,1,0,.2,key,undefined,food)
     else stableWork(poses,key,.2,food)
     assert.ok(poses.some(p=>p[0]===f.cropMeshes[food]))
     assert.ok(advanceWork(copy,true,t+8000).message.includes(f.items[food][0].toLowerCase()))
     assert.equal(copy.flocks[id].meal,food)
     assert.equal(f.feed(copy,id,t+8100,food),false)
     for(const n of h.foods)assert.equal(copy.inv[n],8-(n===food?h.qty:0))
   }
   const g=f.start(0,t)
   g.animals[id]=0;g.inv[6]=9
   assert.equal(f.feed(g,id,t,6),false)
   assert.equal(feedPlot(g,id,6),null)
   assert.equal(g.inv[6],9)
 }
})

test('four private switches, all on and all off debit real watts and reset once at the next sunrise even offline',()=>{
 const g=f.start(0,noonVN),rise=nextLightsOff(noonVN)
 assert.equal(rise,noonVN+12*HOUR+sunTimes(noonVN+DAY).rise*60000)
 assert.equal(lighting.length,4)
 assert.equal(meter(g).draw,50)
 for(const [i,[,watts]] of lighting.entries()){
   cycleLight(g,i,noonVN)
   assert.equal(meter(g).draw,50+watts)
   cycleLight(g,i,noonVN)
 }
 switchAll(g,true,noonVN)
 assert.equal(meter(g).draw,102)
 cycleLight(g,1,noonVN+HOUR)
 assert.equal(meter(g).draw,88)
 const save=f.migrate(structuredClone(g),rise-1)
 assert.equal(meter(save).draw,112)
 syncPower(save,rise)
 assert.equal(meter(save).draw,50)
 assert.equal(save.power.used,102*HOUR+88*(rise-noonVN-HOUR)+24*(rise-noonVN-(sunTimes(noonVN).set-720)*60000))
 syncPower(g,nextLightsOff(noonVN+2*DAY))
 assert.equal(meter(g).draw,50)
 assert.equal(g.power.used,save.power.used+50*(g.power.last-rise)+24*[1,2].reduce((sum,d)=>sum+(1440-sunTimes(noonVN+d*DAY).set+sunTimes(noonVN+(d+1)*DAY).rise)*60000,0))
 switchAll(g,true,g.power.last)
 switchAll(g,false,g.power.last)
 assert.equal(meter(g).draw,50)
})
test('the dawn cutoff still works while the grid is down and no new lamp can bypass an outage',()=>{
 const at=nextLightsOff(noonVN)-5000,g=f.start(0,at)
 switchAll(g,true,at)
 g.power.charge=0
 syncPower(g,at)
 assert.equal(meter(g).draw,0)
 assert.equal(switchAll(g,true,at),false)
 assert.ok(cycleLight(g,0,at))
 assert.equal(cycleLight(g,0,at),false)
 syncPower(g,at+360000)
 assert.equal(g.power.cut,false)
 assert.equal(meter(g).draw,50)
})

test('hydropower meshes fit after the warehouse, with independent pivots and the lower buckets in the current',()=>{
 const store=unpackStore(gunzipSync(fs.readFileSync('dist/warehouse.bin.gz')))
 const bytes=gunzipSync(fs.readFileSync('dist/hydro.bin.gz'))
 const {spec,data}=unpackStore(bytes,hydroBase)
 assert.ok(storeBase+store.data.length<=hydroBase&&hydroBase+data.length<=20000000)
 assert.deepEqual(spec.map(([name])=>name),['riverWheel','riverPulley','riverPlant'])
 for(const [name,p,v,n] of spec){
   for(let j=0;j<n*3;j++)assert.ok(data.readUInt16LE(p+12*v+j*2)<v,name)
   if(name==='riverWheel'){
     const lowest=Math.min(...Array.from({length:v},(_,i)=>data.readInt16LE(p+12*i+2)/1000))
     assert.ok((.58+lowest)*turbineScale<-.149)
   }
 }
 assert.throws(()=>unpackStore(bytes.subarray(0,-1),hydroBase))
})


test('only Minh owns the grid, including while migrating a saved nine-zone farm offline',()=>{
 const old=f.start(0,noonVN)
 old.power.lights=[1,0,1,0,1,1,1,1,1]
 const g=f.migrate(structuredClone(old),noonVN+HOUR)
 assert.deepEqual(lighting.map(([name])=>name),['Nhà ở','Sân vườn','Chuồng trại','Nhà kho'])
 assert.deepEqual(meter(g).lights,[24,0,6,0])
 assert.equal(meter(g).used,80)
 for(let i=4;i<9;i++)assert.equal(cycleLight(g,i,noonVN+HOUR),false)
 switchAll(g,true,noonVN+HOUR)
 assert.deepEqual(meter(g).lights,[24,14,6,8])
 assert.equal(meter(g).draw,102)
 switchAll(g,false,noonVN+HOUR)
 assert.equal(meter(g).draw,50)
})

import {inPlant,runHydro,turbineX,turbineZ,turbineScale} from './dist/hydro.js'
test('the only generator stands inside the garden on the fishing pond and the belt turns at 2:1',()=>{
 const poses=[]
 runHydro((...args)=>poses.push(args),1000)
 const [wheel,pulley]=poses
 assert.equal(wheel[0],'riverWheel')
 assert.equal(wheel[6],Math.PI/4)
 assert.equal(pulley[0],'riverPulley')
 assert.equal(pulley[6],2*wheel[6])
 assert.equal(wheel[1],turbineX)
 assert.equal(wheel[2],turbineZ)
 assert.ok(inPlant(turbineX,turbineZ))
 assert.ok(Math.hypot((turbineX-8.91)*1.159,(turbineZ-.52)*.765)<1.93)
 assert.ok(wheel[5]-1.09*turbineScale<-.149)
 for(const p of poses)assert.ok(p.slice(1).every(Number.isFinite))
 for(const [x,z] of [[7.34,-3.25],[6.915,1.221],[4.16,-5.291],[6.75,3.75],[-9.1,12.3]])assert.equal(inPlant(x,z),false)
})

test('crop ETA pauses in dry soil and shows the next watering and Vietnam date',()=>{
 const at=Date.UTC(2026,11,31,16,59,15)
 assert.equal(appointment(at),'00:00 ngày 01/01/2027')
 assert.equal(countdown(3*DAY),'3 ngày')
 assert.equal(countdown(59000),'1 phút')
 assert.equal(countdown(DAY+HOUR+1),'1 ngày 1 giờ 1 phút')
 const p={grown:0,duration:3*DAY,last:t,wetUntil:t+DAY,wet:true}
 f.advancePlot(p,t+12*HOUR,()=>0)
 assert.deepEqual(f.harvestPlan(p,p.last),{left:60*HOUR,at:t+3*DAY,percent:16,dry:false,waterAgain:true})
 f.advancePlot(p,t+2*DAY,()=>0)
 assert.deepEqual(f.harvestPlan(p,p.last),{left:2*DAY,at:t+4*DAY,percent:33,dry:true,waterAgain:false})
 f.advancePlot(p,t+4*DAY,()=>2)
 assert.equal(f.harvestPlan(p,p.last).percent,100)
})
test('old saves keep completed births and scale only the outstanding fraction, once',()=>{
 const g=f.start(0,t)
 delete g.seasonsVersion
 g.flocks[2].due=t+6*60000
 g.flocks[0].due=t-20*60000
 g.flocks[1].young=[t+30*60000]
 g.animals[4]=t+3*HOUR
 f.migrate(g,t)
 assert.equal(g.flocks[2].due,t+57*DAY)
 assert.deepEqual(g.flocks[1].young,[t+270*DAY])
 assert.equal(g.animals[4],t+18*HOUR)
 assert.equal(g.flocks[0].adults,herds[0].count+1)
 const before=structuredClone(g.flocks)
 f.migrate(g,t+HOUR)
 assert.deepEqual(g.flocks,before)
 assert.deepEqual(herds.map(h=>h.hatch??h.birth),[21,280,114,150,28,30,17])
})

test('the fridge survives reload and outages, and cooking consumes each stored ingredient once',()=>{
 const g=f.start(0,t)
 f.milk(g,0,t);f.milk(g,1,t);butcher(g,2)
 g.inv[5]=1;g.inv[9]=2
 const dry=shelfStock(g.inv),cold=fridgeStock(g.inv)
 assert.equal(cold[0].count,2+herds[2].portions)
 assert.equal(cold[1].count,5)
 const copy=JSON.parse(JSON.stringify(g))
 f.migrate(copy,t)
 copy.power.charge=0;copy.power.cut=true
 syncPower(copy,t+60000)
 assert.equal(meter(copy).fridge,0)
 assert.deepEqual(fridgeStock(copy.inv),cold)
 assert.deepEqual(shelfStock(copy.inv),dry)
 const at=t+3*HOUR
 syncPower(copy,at)
 assert.equal(meter(copy).fridge,30)
 const recipe=f.recipeIndex.get(12),machine=f.station(recipe)
 assert.ok(f.produce(copy,recipe,at))
 assert.equal(shelfStock(copy.inv)[1].count,0)
 assert.equal(fridgeStock(copy.inv)[1].count,3)
 const end=copy.queues[machine][0].end
 assert.ok(f.collect(copy,end,machine))
 assert.equal(f.collect(copy,end,machine),false)
 assert.ok(fridgeStock(copy.inv)[4].ids.includes(12))
 assert.equal(copy.inv[12],1)
})

test('the power board explains the live surplus, deficit, balance, full battery and restart',()=>{
 const g=f.start(0,noonVN)
 const summary=()=>powerSummary(meter(g))
 assert.equal(summary().mode,'charging')
 assert.match(summary().text,/100 W/)
 assert.equal(summary().eta,Math.ceil(150*HOUR/100))
 switchAll(g,true,noonVN)
 assert.match(summary().text,/48 W/)
 switchAll(g,false,noonVN)
 g.queues[1]=[{id:10,start:noonVN,end:noonVN+HOUR}]
 assert.equal(summary().mode,'draining')
 assert.match(summary().text,/500 W/)
 assert.equal(summary().eta,Math.ceil(450*HOUR/500))
 assert.equal(powerSummary({wh:310,net:0,wait:0}).mode,'balanced')
 g.power.charge=0
 syncPower(g,noonVN+1)
 assert.equal(summary().mode,'outage')
 assert.equal(summary().eta,6*60000-1)
 assert.equal(meter(g).draw,0)
 syncPower(g,noonVN+6*60000)
 assert.equal(summary().mode,'draining')
 g.queues[1]=[]
 syncPower(g,noonVN+8*HOUR)
 assert.equal(summary().mode,'full')
 assert.equal(summary().eta,0)
})

import {distanceBase,gardenBase,farView,distantObject} from './dist/detail.js'
import {frameStats} from './dist/camera.js'
test('distant meshes use valid, smaller buffers without changing the original item or transforms',()=>{
 const {spec,data}=unpackStore(gunzipSync(fs.readFileSync('dist/distance.bin.gz')),distanceBase)
 const source=new Map(JSON.parse(fs.readFileSync('dist/models.json')).map(([name,,,f])=>[name,f]))
 assert.ok(distanceBase>7500000+65535*24&&distanceBase+data.length<=gardenBase)
 assert.equal(spec.length,45)
 for(const [name,p,n,faces] of spec){
   assert.ok(faces>0&&faces<source.get(name.slice(4)),name)
   for(let j=0;j<faces*3;j++)assert.ok(data.readUInt16LE(p+12*n+j*2)<n,name)
 }
 const pine=['fir',1,2,3,4,5,6,7,8,true]
 assert.deepEqual(distantObject(pine,new Map([['fir','far_fir']])),['far_fir',...pine.slice(1)])
 assert.equal(pine[0],'fir')
 assert.ok(farView(false,20,1,false))
 assert.ok(farView(true,35,1,false))
 assert.ok(!farView(false,35,1,false))
 assert.ok(!farView(true,48,1,false))
 assert.ok(!farView(true,16,0,true))
})
test('p95 excludes menu time and keeps a bounded sample of frame intervals',()=>{
 const stats=frameStats()
 for(let i=0;i<19;i++)stats(i*16)
 stats(320)
 assert.equal(stats(384,true),32)
 stats(null);stats(89000)
 assert.equal(stats(89024,true),24)
})

import {gardenScene,gardenLife,groundLight} from './dist/garden.js'
const gardenPack=unpackStore(gunzipSync(fs.readFileSync('dist/garden.bin.gz')),gardenBase)
test('the garden pack is bounds checked, the clock follows UTC+7 and barn lamps have their own switch',()=>{
 const {spec,data}=gardenPack
 assert.ok(gardenBase+data.length<=10000000)
 const names=new Set(spec.map(m=>m[0]))
 for(const [name,p,v,f] of spec)for(let i=0;i<f*3;i++)assert.ok(data.readUInt16LE(p+12*v+i*2)<v,name)
 const placed=[],lamps=[]
 gardenScene((...a)=>placed.push(a),lamps)
 assert.deepEqual(lamps.map(l=>l[3]),[2,2])
 const draw=(weather,night,reduce)=>{
   const parts=[]
   gardenLife((...a)=>parts.push(a),Date.UTC(2026,11,26,20,30),15,weather,night,reduce)
   for(const [name,...xyz] of parts.concat(placed))assert.ok(names.has(name)&&xyz.every(Number.isFinite),name)
   return parts
 }
 const scene=draw(0,0,false)
 assert.ok(Math.abs(scene[0][6]+3.5*Math.PI/6)<1e-8)
 assert.ok(Math.abs(scene[1][6]+Math.PI)<1e-8)
 assert.equal(scene.filter(([name])=>name==='wingLeft').length,3)
 for(const parts of [draw(2,0,false),draw(0,1,false),draw(0,0,true)])assert.equal(parts.length,3)
 assert.ok(groundLight(-.491,2.26)<groundLight(.316,2.26))
})

import {cardPosition,flightPath} from './dist/bed.js'
test('a plot card leaves room for the plant and stays within the portrait and landscape screen',()=>{
 for(const [width,height,w,h] of [[320,640,302,292],[390,844,372,266],[844,390,335,258],[1440,900,335,267]]){
   for(const u of [20,width/2,width-20])for(const v of [50,height/2,height-60]){
     const {x,y,edge}=cardPosition(width,height,w,h,u,v,40)
     assert.ok(x>=0&&x+w<=width&&y>=0&&y+h<=height)
     if(edge==='bottom')assert.ok(v<y)
     if(edge==='top')assert.ok(v>y+h)
     if(edge==='side')assert.ok(x>u||x+w<u)
   }
 }
 const path=flightPath(138,492,311,125)
 assert.match(path[0].transform,/138px,492px/)
 assert.match(path.at(-1).transform,/311px,125px/)
 assert.equal(path.at(-1).opacity,0)
})

import {yard,duckNeck} from './dist/yard.js'
import {inPen} from './dist/yard-plan.js'
test('all six hens and four chicks stay inside the clipped pen, including beaks and tails',()=>{
 const {data,spec}=gardenPack,flocks=[{adults:6,young:Array(4)},{adults:0,young:[]}]
 for(const status of ['hungry','eating'])for(let t=0;t<9;t+=.13){
   let birds=0
   yard((id,x,z,a,s,y,r=0)=>{
     if(!id.startsWith('pullet'))return
     if(id==='pulletBody')birds++
     const [,start,n]=spec.find(([name])=>name===id)
     for(let i=0;i<n;i++){
       const k=start+12*i,u=(data.readInt16LE(k)*Math.cos(r)-data.readInt16LE(k+2)*Math.sin(r))*s/1000,w=data.readInt16LE(k+4)*s/1000
       const px=x+u*Math.cos(a)+w*Math.sin(a),pz=z-u*Math.sin(a)+w*Math.cos(a)
       assert.ok(inPen(px,pz,.05),id+' '+px+','+pz)
     }
   },t,flocks,{status,mealSeconds:2},{},false,false)
   assert.equal(birds,10)
 }
})
test('The herd pen keeps clear of the wall walk, and no plant takes root on it',async()=>{
 const {offWalk}=await import('./dist/watch-scene.js'),{track}=await import('./dist/defense.js')
 for(const p of track)assert.ok(offWalk(p.x,p.z)<-.5)
 for(let x=-12;x<-5;x+=.05)for(let z=-1;z<6;z+=.05)if(inPen(x,z))assert.ok(offWalk(x,z)>.4,x+','+z)
 const source=fs.readFileSync('dist/world.js','utf8')
 assert.match(source,/i<2060[\s\S]{0,160}if\(offWalk\(x,z\)<\.3/)
})
test('feeding moves heads and jaw with fixed feet, portions shrink and eggs only appear when ready',()=>{
 const g=f.start(0,t)
 for(const i of [0,1])g.animals[i]=t+f.animalDuration(g,i)
 const models=new Set([...gardenPack.spec,...JSON.parse(fs.readFileSync('dist/models.json'))].map(m=>m[0]))
 const draw=(ms,sec,still=false)=>{
   const parts=[]
   yard((...a)=>parts.push(a),sec,g.flocks,f.animalState(g,0,t+ms),f.animalState(g,1,t+ms),false,still)
   for(const [name,...fields] of parts)assert.ok(models.has(name)&&fields.every(Number.isFinite),name)
   return name=>parts.find(a=>a[0]===name)
 }
 const early=draw(2000,0),later=draw(557000,.218)
 for(const key of ['dairyBody','pulletBody'])assert.deepEqual(early(key),later(key))
 for(const key of ['dairyHead','dairyJaw','pulletHead'])assert.notDeepEqual(early(key),later(key))
 for(const key of ['fodder','cornmeal']){
   assert.ok(early(key)[7]>later(key)[7])
   assert.ok(!draw(600000,.3)(key))
 }
 assert.equal(early('eggs'),undefined)
 assert.ok(draw(2*DAY,1)('eggs'))
 for(const key of ['dairyJaw','pulletHead'])assert.deepEqual(draw(3000,0,true)(key),draw(3000,3,true)(key))
 const preen=Math.PI/(2*.478)
 assert.ok(duckNeck(preen,0,false,false,false)[0]<-2)
 assert.ok(duckNeck(preen-2.17/.478,1,false,false,false)[0]>2)
 assert.equal(duckNeck(preen,0,true,false,false)[0],0)
 assert.ok(Math.abs(duckNeck(preen,0,false,true,false)[0])<.1)
 assert.equal(duckNeck(preen,0,false,false,true)[0],0)
})

import vm from 'node:vm'
import {offlineIndex} from './tools/pwa.mjs'
import {setupPwa,installSteps} from './dist/pwa.js'

test('PWA manifest, icons and offline release match the actual game at both deployment paths',()=>{
 const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest'))
 const html=fs.readFileSync('dist/index.html','utf8')
 assert.equal(manifest.display,'standalone')
 assert.equal(manifest.name,'Last Survival')
 assert.equal(manifest.short_name,manifest.name)
 assert.ok(html.includes('apple-mobile-web-app-title" content="Last Survival"'))
 assert.ok(html.includes('<title>Last Survival')&&html.includes('Hồ sơ Minh · Lão đại'))
 assert.ok(fs.readFileSync('index.html','utf8').includes('<title>Last Survival</title>'))
 for(const scope of ['https://example.org/','https://example.org/fancy-farm/dist/']){
   for(const key of ['scope','id','start_url'])assert.equal(new URL(manifest[key],scope).href,scope)
 }
 assert.match(html,/rel="manifest" href="manifest.webmanifest"/)
 assert.match(html,/rel="apple-touch-icon"[^>]+href="app-180.png"/)
 for(const px of [180,192,512]){
   const png=fs.readFileSync('dist/app-'+px+'.png')
   assert.equal(png.toString('ascii',1,4),'PNG')
   assert.equal(png.readUInt32BE(16),px)
   assert.equal(png.readUInt32BE(20),px)
   if(px!==180)assert.ok(manifest.icons.some(i=>i.sizes===px+'x'+px&&i.purpose==='any'&&i.src==='app-'+px+'.png'))
 }
 assert.ok(manifest.icons.some(i=>i.purpose==='maskable'))
 assert.equal(fs.readFileSync('dist/offline.js','utf8'),offlineIndex(),'Run node tools/pwa.mjs after editing dist')
})

test('offline worker restores the entire game and only cleans caches belonging to this scope',async()=>{
 for(const scope of ['https://example.org/','https://example.org/fancy-farm/dist/']){
   const events={},storage=new Map(),deleted=[],old='dinh-an-yen:'+scope+':old'
   let current,claimed=false,activated=false,fail=true
   const self={registration:{scope},addEventListener:(key,fn)=>events[key]=fn,
     clients:{claim(){claimed=true}},skipWaiting(){activated=true}}
   const caches={
     async open(key){
       current=key
       return {addAll:async reqs=>{
         if(fail)throw Error('offline')
         for(const req of reqs){
           assert.equal(req.cache,'reload')
           assert.equal(req.redirect,'error')
           assert.ok(req.url.startsWith(scope))
           const path=req.url.slice(scope.length)||'index.html'
           storage.set(req.url,fs.readFileSync('dist/'+path))
         }
       }}
     },
     async match(url,options){assert.equal(options.cacheName,current);return storage.get(url)},
     async keys(){return [current,old,'another-game','dinh-an-yen:'+scope+'other/:old']},
     async delete(id){deleted.push(id)}
   }
   const context=vm.createContext({self,caches,URL,Request,fetch(){throw Error('Network unavailable')},
     importScripts(name){assert.equal(name,'./offline.js');vm.runInContext(offlineIndex(),context)}})
   vm.runInContext(fs.readFileSync('dist/sw.js','utf8'),context)
   const send=(key,data={})=>{
     let result
     events[key]({...data,waitUntil:v=>result=v,respondWith:v=>result=v})
     return result
   }
   await assert.rejects(send('install'),/offline/)
   assert.equal(claimed,false);assert.deepEqual(deleted,[])
   fail=false
   await send('install')
   assert.equal(activated,false)
   await send('message',{data:'activate'})
   assert.ok(activated)
   await send('activate')
   assert.equal(claimed,true)
   assert.deepEqual(deleted,[old])
   const load=(url,mode='same-origin',method='GET')=>send('fetch',{request:{url,mode,method}})
   for(const file of fs.readdirSync('dist').filter(n=>!['sw.js','offline.js','OFL.txt'].includes(n))){
     const response=await load(scope+file,file==='index.html'?'navigate':'same-origin')
     assert.deepEqual(response,fs.readFileSync('dist/'+file),file)
   }
   assert.deepEqual(await load(scope+'?launch=1','navigate'),storage.get(scope))
   assert.equal(load('https://outside.test/game.js'),undefined)
   assert.equal(load(scope+'private-data'),undefined)
   assert.equal(load(scope+'game.js','same-origin','POST'),undefined)
 }
})

function appEnvironment(){
 const win=new EventTarget(),mode=new EventTarget(),sw=new EventTarget(),reg=new EventTarget()
 win.isSecureContext=true
 win.navigator={serviceWorker:sw}
 win.matchMedia=()=>mode
 sw.register=async()=>reg
 const app=setupPwa(win,()=>{})
 return {win,mode,sw,reg,app}
}

test('a native install requires an explicit tap and each invitation is used at most once',async()=>{
 const {win,app}=appEnvironment()
 let prompts=0
 const offer=outcome=>{
   const e=new Event('beforeinstallprompt',{cancelable:true})
   e.prompt=async()=>{prompts++}
   e.userChoice=Promise.resolve({outcome})
   win.dispatchEvent(e)
   assert.ok(e.defaultPrevented)
 }
 offer('dismissed')
 assert.equal(prompts,0)
 assert.equal(app.canPrompt,true)
 assert.equal(await app.install(),'dismissed')
 assert.equal(app.installed,false)
 await app.install()
 assert.equal(prompts,1)
 offer('accepted')
 assert.equal(await app.install(),'accepted')
 win.dispatchEvent(new Event('appinstalled'))
 assert.ok(app.installed)
 assert.equal(app.canPrompt,false)
 assert.equal(prompts,2)
})

test('standalone detection and manual instructions cover iPhone, iPad, Android and desktop',()=>{
 const {app,mode,win}=appEnvironment()
 assert.equal(app.installed,false)
 mode.matches=true;assert.equal(app.installed,true)
 mode.matches=false;win.navigator.standalone=true;assert.equal(app.installed,true)
 for(const nav of [{userAgent:'iPhone'},{platform:'MacIntel',maxTouchPoints:5}])
   assert.match(installSteps(nav).join(' '),/Thêm vào Màn hình chính/)
 assert.match(installSteps({userAgent:'Android'}).join(' '),/Chrome/)
 assert.match(installSteps({userAgent:'Macintosh Safari'}).join(' '),/Dock/)
 assert.match(installSteps({}).join(' '),/Edge/)
 assert.equal(setupPwa({navigator:{},matchMedia:()=>({}),addEventListener(){}},()=>{}).offline,'unsupported')
})

test('an untouched page moves to the waiting release by itself',async()=>{
 const {win,sw,reg}=appEnvironment()
 let reloads=0,asked=0
 win.location={reload(){reloads++}}
 reg.active={state:'activated'}
 const next=reg.installing=new EventTarget()
 await Promise.resolve()
 assert.equal(asked,0)
 // The download finishes before the first tap.
 next.postMessage=()=>asked++
 next.state='installed';reg.waiting=next;reg.installing=null
 next.dispatchEvent(new Event('statechange'))
 sw.dispatchEvent(new Event('controllerchange'))
 assert.deepEqual([asked,reloads],[1,1])
})
test('a waiting release only reloads a running game on request',async()=>{
 const {win,sw,app,reg}=appEnvironment()
 let reloads=0
 // The player has already tapped, so nothing may interrupt them.
 win.dispatchEvent(new Event('pointerdown'))
 win.location={reload(){reloads++}}
 reg.active={state:'activated'}
 reg.waiting=new EventTarget()
 reg.waiting.postMessage=value=>assert.equal(value,'activate')
 await Promise.resolve()
 assert.ok(app.hasUpdate)
 assert.equal(app.offline,'ready')
 sw.dispatchEvent(new Event('controllerchange'))
 assert.equal(reloads,0)
 app.update()
 sw.dispatchEvent(new Event('controllerchange'))
 assert.equal(reloads,1)
})

import {withRoads} from './dist/road-scene.js'
import {createLandscape,orchardHill,outerHeight,lakes,peaks,waterfalls,scenicOverlooks,stoneArch,unpackWilds} from './dist/landscape.js'
import {createWildlife} from './dist/wildlife.js'
const fauna=unpackWilds(gunzipSync(fs.readFileSync('dist/fauna.bin.gz')))
createWildlife({...unpackWilds(gunzipSync(fs.readFileSync('dist/wilds.bin.gz'))),...fauna})
test('water carries continuous bank velocity, still lake centres and falling sheet coordinates',()=>{
 const {waterMesh,seaTiles}=createLandscape()
 const seam=new Map(),sheets=new Set(),pools=new Set()
 let still=0,rapid=0,joins=0
 for(const mesh of [waterMesh,...seaTiles]){
   const {positions:p,flow,colors}=mesh
   assert.equal(flow.length,p.length)
   assert.ok(flow.every(Number.isFinite))
   for(let i=0;i<p.length;i+=3){
     const x=p[i],y=p[i+1],z=p[i+2],u=flow[i],v=flow[i+1],bank=flow[i+2]
     if(bank<0){
       assert.ok(bank===-1&&Math.abs(u)<=1&&v>=0&&v<=1)
       const w=waterfalls.find(w=>Math.hypot(w.x-x,w.z-z)<3.5)
       assert.ok(w&&Math.abs(y-(w.topY+(w.botY-w.topY)*v))<.00001)
       if(v===0)sheets.add(w)
       if(v===1)pools.add(w)
     }else{
       assert.ok(bank<=1)
       const foam=(colors[i]-.093-.267*bank)/.64
       assert.ok(foam>=-1e-6&&foam<=1.000001)
       if(foam>.7)rapid++
       if(mesh!==waterMesh){
         const key=x+','+z
         if(seam.has(key)){assert.deepEqual([u,v,bank],seam.get(key));joins++}
         else seam.set(key,[u,v,bank])
         if(x<8)assert.ok(Math.abs(Math.hypot(u,v)-.69*(1-.84*bank))<1e-6)
       }else if(lakes.some(l=>Math.hypot(x-l.x,z-l.z)<.001)){
         assert.equal(Math.hypot(u,v,bank),0)
         still++
       }
     }
   }
 }
 assert.ok(rapid>30&&still>=lakes.length&&joins>50)
 assert.equal(sheets.size,waterfalls.length)
 assert.equal(pools.size,waterfalls.length)
})

test('vast outer landscape stitches cleanly around the core, has deep chasms, alpine peaks, lakes, waterfalls and valid indices',()=>{
 const world=createLandscape()
 assert.ok(world.terrainChunks.length>=25)
 const checkMesh=m=>{
  const verts=m.positions.length/3
  assert.ok(verts>0&&m.normals.length===m.positions.length&&m.colors.length===m.positions.length)
  assert.ok(m.indices.length>0&&m.indices.length%3===0)
  for(const idx of m.indices)assert.ok(idx<verts,m.name+' index OOB')
  for(let i=0;i<m.positions.length;i++)assert.ok(Number.isFinite(m.positions[i])&&Number.isFinite(m.normals[i])&&m.colors[i]>=0&&m.colors[i]<=1,m.name)
 }
 for(const ch of world.terrainChunks)checkMesh(ch)
 checkMesh(world.waterMesh)
 for(const mesh of world.seaTiles)checkMesh(mesh)
 for(const m of Object.values(world.props))checkMesh(m)
 // Chasms plunge deeply beneath the valley floor; northern peaks soar above it
 assert.ok(outerHeight(-4,71)<floor-9)
 assert.ok(Math.max(...peaks.map(p=>outerHeight(p.x,p.z)))>floor+20)
 // All outer lakes and waterfalls sit outside the playable farm core
 for(const l of lakes)assert.ok(Math.hypot(l.x,l.z)>35)
 for(const wf of waterfalls)assert.ok(wf.topY>wf.botY)
 assert.ok(world.items.some(it=>it[0]==='outerArch'&&it[1]===stoneArch.x&&it[3]===stoneArch.z))
 // Scenic overlook presets stay inside the expanded camera bounds
 for(const [,x,z,zoom] of scenicOverlooks){
  assert.ok(x>=-96&&x<=96&&z>=-32&&z<=98)
  assert.ok(zoom>=.24&&zoom<=4.17)
 }
})
test('diverse outer forests and boulders stay outside Minh’s playable valley and include every biome prop',()=>{
 const world=createLandscape()
 const seen=new Set()
 for(const [name,x,,z] of world.items){
  seen.add(name)
  assert.ok(!(Math.abs(x)<29.2&&z>-14.5&&z<29.2),'prop inside core: '+name+' at '+x+','+z)
 }
 for(const req of ['outerPine','outerFrostPine','outerOak','outerBlossom','outerBamboo','outerBoulder','outerFern','outerArch','outerPeakCrag','outerRiverRock','outerWaterfallLedge','outerCedar','outerWillow','outerShrub','outerLily']){
  assert.ok(seen.has(req),'missing biome prop '+req)
 }
 // Each kind keeps to its own ground: one cherry hill, pines to the north.
 const of=name=>world.items.filter(i=>i[0]===name)
 assert.ok(of('outerBlossom').length>=8&&of('outerBlossom').every(([,x,,z])=>Math.hypot(x-orchardHill.x,z-orchardHill.z)<=orchardHill.r))
 assert.ok(!world.items.some(([name,,,z])=>z<-10&&/Oak|Bamboo|Maple/.test(name)))
 // No asphalt, paint or steel: a track is earth, grass and timber.
 const tracks=Object.entries(withRoads(createLandscape()).props).filter(([name])=>name.startsWith('camp_route'))
 assert.ok(tracks.length>20)
 for(const [name,m] of tracks){
  const earth=(r,g,b)=>r>b*1.4&&r>g*1.2
  let worn=0
  for(let i=0;i<m.colors.length;i+=3){
   const [r,g,b]=m.colors.slice(i,i+3)
   assert.ok([r,g,b].every(Number.isFinite)&&Math.min(r,g,b)<.76,name+' has road paint')
   worn+=earth(r,g,b)
  }
  assert.ok(worn>0,name+' has neither ruts nor planks')
 }
 const clouds=world.sampleClouds(12.5)
 assert.ok(clouds.length>=20&&clouds.every(c=>c[0]==='outerCloud'&&c.slice(1).every(Number.isFinite)))
})
test('leaf cards stay on their sheet cell, and tall grass keeps off roads, camps and water',async()=>{
 const {foliage,meadow}=await import('./dist/foliage.js'),land=createLandscape()
 for(const m of foliage()){
  assert.ok(m.name==='outerGrass'||land.props[m.name],m.name+' replaces nothing')
  assert.ok(m.positions.every(Number.isFinite)&&m.normals.every(Number.isFinite)&&Math.max(...m.indices)<m.positions.length/3)
  let leaves=0
  for(let i=0;i<m.colors.length;i+=3)if(m.colors[i]>1.5){
   leaves++
   const [u,v,k]=[m.colors[i]-2,m.colors[i+1],m.colors[i+2]]
   assert.ok(u>=0&&u<=1&&v>=0&&v<=1&&k>=0&&k<6,m.name)
  }
  assert.ok(leaves>=12||m.name==='outerLily',m.name)
 }
 const grass=meadow()
 assert.ok(grass.length>2000&&grass.length<9000)
 for(const [,x,y,z] of grass)assert.ok(!roadAt(x,z)&&shore(x,z)>1.5&&Math.abs(y-outerHeight(x,z))<1e-6)
 // Each sheet is one strip of square layers, as the shader indexes them.
 for(const [name,size,layers] of [['nature',1024,7],['crafts',512,5]]){
  const b=fs.readFileSync('dist/'+name+'.webp'),at=b.indexOf('VP8 ')+14
  assert.equal(b.toString('latin1',0,4)+b.toString('latin1',8,12),'RIFFWEBP')
  assert.deepEqual([b.readUInt16LE(at)&16383,b.readUInt16LE(at+2)&16383],[size,size*layers])
 }
 const {materialOf}=await import('./dist/gpu.js')
 for(const [name,kind] of Object.entries({tomato:0,lamp:0,npcPairMai:0,fortHouse:1,footbridge:1,camp_base3:1,npcGearRifle:1,
  npcClayCoatZ7:2,npcLiteShin:2,wildZombie1:2,wildStag:3,npcClayPetHound:3,dairyBody:3,lostBus:4,far_lostBus:4,pickupPaint3:4}))
  assert.equal(materialOf(name),kind,name)
})
test('living wildlife ecosystem renders valid meshes and animates grounded herds, birds, eagles and fish',()=>{
 const wild=createWildlife()
 const expected=['wildStag','wildDoe','wildFawn','wildGoat','wildBoar','wildFox','eagleBody','birdBody','riverFish']
 for(const name of expected){
  const m=wild.meshes[name]
  assert.ok(m,name)
  const verts=m.positions.length/3
  assert.ok(verts>0&&m.indices.length>0)
  for(const idx of m.indices)assert.ok(idx<verts,name)
 }
 for(const t of [0,7.5,42.3]){
  const frame=wild.sample(t)
  const species=new Set(frame.map(a=>a[0]))
  for(const name of expected)assert.ok(species.has(name),'missing active '+name)
  for(const a of frame)assert.ok(a.slice(1).every(Number.isFinite),'non-finite wildlife pose '+a[0])
 }
 // A quiet valley: a few small groups, never a herd on every slope.
 assert.ok(wild.pops.groundCritters.length<=16)
 // Legs cycle only while the animal covers ground, and heads stay up on the move.
 let walked=0,grazed=0
 for(let t=0;t<90;t+=.5)for(const a of wild.sample(t).filter(a=>wild.meshes[a[0]].flex?.[0]===1)){
  const [,,,,,,,,tilt,,going,dip]=a
  assert.equal(tilt,0)
  assert.ok(going>=0&&going<=1&&dip>=0&&dip<=1.5)
  if(going===1){walked++;assert.ok(Math.abs(dip)<1e-9)}else if(dip>.3)grazed++
 }
 assert.ok(walked&&grazed)
 // Wildlife never touches Minh's power grid or farm state
 const g=f.start()
 const powerBefore=structuredClone(g.power)
 wild.sample(15)
 assert.deepEqual(g.power,powerBefore)
})
test('sculpted wilds.bin.gz unpacks all 34 Blender-compatible models and swaps cleanly into landscape and wildlife',()=>{
 const wilds=unpackWilds(gunzipSync(fs.readFileSync('dist/wilds.bin.gz')))
 const props=['outerPine','outerFrostPine','outerOak','outerMaple','outerBlossom','outerBamboo','outerBoulder','outerFern','outerArch','outerCloud','outerPeakCrag','outerRiverRock','outerWaterfallLedge','outerCedar','outerAppleWild','outerWillow','outerShrub','outerLily']
 const animals=['wildZombie0','wildZombie1','wildZombie2','wildZombieFeed']
 for(const name of [...props,...animals]){
  const m=wilds[name]
  assert.ok(m,'missing wilds model '+name)
  const verts=m.positions.length/3
  assert.ok(verts>50&&verts<65535&&m.indices.length>0,name)
  assert.equal(m.normals.length,m.positions.length,name)
  assert.equal(m.colors.length,m.positions.length,name)
  for(let i=0;i<m.positions.length;i++){
   assert.ok(Number.isFinite(m.positions[i])&&Number.isFinite(m.normals[i]),name)
   assert.ok(m.colors[i]>=0&&m.colors[i]<=1,name)
  }
  for(const idx of m.indices)assert.ok(idx<verts,name)
 }
 const world=createLandscape(wilds)
 for(const name of props)assert.deepEqual(world.props[name].indices,wilds[name].indices,'landscape did not use packed '+name)
 const wild=createWildlife()
 for(const name of animals)assert.deepEqual(wild.meshes[name].indices,wilds[name].indices,'wildlife did not use packed '+name)
 // Scanned animals: real proportions, standing on the ground, detailed hides.
 for(const name of ['wildStag','wildDoe','wildFawn','wildGoat','wildBoar','wildFox','eagleBody','birdBody','riverFish','dolphin','whale','seaTurtle','wildCarcass']){
  const m=fauna[name],paint=new Set()
  assert.deepEqual(wild.meshes[name].indices,m.indices)
  for(let i=0;i<m.colors.length;i+=3)paint.add(m.colors.slice(i,i+3).join())
  assert.ok(paint.size>200,name+' has a flat hide')
  assert.equal(Boolean(wild.meshes[name].flex),name!=='wildCarcass')
  if(name.startsWith('wild')&&name!=='wildCarcass')assert.ok(Math.abs(m.positions.reduce((a,v,i)=>i%3===1?Math.min(a,v):a,9))<.01,name)
 }
})
test('outer wild zombies cluster unevenly across the map, exhibit diverse behaviors, feed on wildlife carcasses and never enter Minh’s farm',()=>{
 const wild=createWildlife()
 const densities=new Set(wild.pops.outerZombies.map(z=>z.density))
 assert.deepEqual([...densities].sort(),['dense','medium','sparse'])
 const allModes=new Set()
 let sawFeed=false,sawChase=false
 for(let t=0;t<72;t+=2){
  const snap=wild.zombieSnapshot(t)
  for(const m of snap.modes)allModes.add(m)
  if(snap.modes.includes('chase'))sawChase=true
  if(snap.carcassCount>0&&snap.feedCount>0){
   sawFeed=true
   for(const [zx,zz,kx,kz] of snap.feeders){
    assert.ok(Math.hypot(zx-kx,zz-kz)<2.0,'feeding zombie too far from carcass')
   }
  }
  const frame=wild.sample(t)
  for(const [name,x,,z] of frame){
   if(name.startsWith('wildZombie')||name==='wildCarcass'){
    assert.equal(baseAt(x,z,2.94),undefined,'wild actor inside station patrol or relief lane')
    assert.ok(!(Math.abs(x)<29.2&&z>-14.5&&z<29.2),'outer zombie/carcass entered farm core: '+name+' at '+x+','+z)
   }
  }
 }
 assert.ok(sawFeed,'expected zombies feeding on wildCarcass')
 assert.ok(sawChase,'expected zombies chasing wildlife')
 for(const req of ['shamble','idle','stalk','sprint','chase','feed']){
  assert.ok(allModes.has(req),'missing outer zombie behavior '+req)
 }
 // Completely isolated from Minh's power grid
 const g=f.start()
 const powerBefore=structuredClone(g.power)
 wild.sample(36)
 assert.deepEqual(g.power,powerBefore)
})

import {packScenery} from './dist/valley-cpu.js'
test('all panorama meshes fit the software renderer without touching the farm model libraries',()=>{
 const world=createLandscape(),wild=createWildlife()
 for(const mesh of [...world.terrainChunks,world.waterMesh,...world.seaTiles,...Object.values(world.props),...Object.values(wild.meshes)]){
  const {start,count,bytes,unit}=packScenery(mesh)
  assert.ok(start>=7500000+count*24)
  assert.ok(start+bytes.length<=distanceBase)
  const data=new DataView(bytes.buffer)
  for(let j=0;j<mesh.positions.length;j++){
   const actual=data.getInt16(12*Math.floor(j/3)+2*(j%3),true)*unit/1000
   assert.ok(Math.abs(actual-mesh.positions[j])<=unit*.000501,mesh.name)
  }
 }
})
test('all scenic shots have finite height, pools at the foot of the cascades and full terrain coverage',()=>{
 const world=createLandscape()
 assert.equal(scenicOverlooks.length,8)
 for(const [,x,z,zoom,,,yaw,pitch,height] of scenicOverlooks){
  assert.ok([x,z,zoom,yaw??0,pitch??0,height??outerHeight(x,z)].every(Number.isFinite))
  assert.ok(world.terrainChunks.some(c=>Math.hypot(x-c.cx,z-c.cz)<=c.radius))
 }
 for(const w of waterfalls)assert.ok(outerHeight(w.x,w.z)<w.botY)
 assert.equal(Math.max(...world.terrainChunks.flatMap(c=>Array.from(c.positions.filter((_,i)=>i%3===2)))),136)
})
test('skipping offscreen wildlife leaves visible motion and simulation clocks unchanged',()=>{
 const wild=createWildlife()
 for(const t of [1,56,412]){
  const all=wild.sample(t)
  const empty=wild.sample(t,{across:()=>false,sees:()=>false})
  assert.equal(empty.length,0)
  assert.deepEqual(wild.sample(t,{across:()=>true,sees:()=>true}),all)
 }
})

test('Sa Pa solar lighting tracks sunrise and sunset, softens in rain and settles at night',()=>{
 for(let month=0;month<12;month++){
  const noon=Date.UTC(2026,month,15,5)
  const {rise,set}=sunTimes(noon)
  const at=m=>noon+(m-720)*60000
  const light=(m,sky=0)=>{
   const t=at(m),{night,dusk}=climate(t)
   return sunlight(t,night,sky,dusk)
  }
  assert.ok(light(rise+45)[0]>.7&&light(set-45)[0]<-.7)
  assert.ok(Math.abs(light(720)[0])<.14)
  assert.ok(light(set)[3]>light(720)[3])
  assert.ok(light(720)[2]>light(720,1)[2]&&light(720,1)[2]>light(720,2)[2])
  assert.deepEqual(light(0),light(1440))
  assert.deepEqual(light(720),sunlight(noon+59999,0,0,0))
 }
})

import {gpuRenderer} from './dist/gpu.js'
test('changing the sun refreshes shadow depth once and the water shader follows weather',()=>{
 let shadows=0
 const uniforms=new Map()
 const uniform=(key,...v)=>uniforms.set(key,v)
 const gl=new Proxy({FRAMEBUFFER_COMPLETE:1,DEPTH_BUFFER_BIT:256,COLOR_BUFFER_BIT:16384,
  getShaderParameter:()=>true,getProgramParameter:()=>true,checkFramebufferStatus:()=>1,
  getParameter:()=>2048,getUniformLocation:(_,key)=>key,uniform4f:uniform,uniform2f:uniform,uniform1f:uniform,
  clear:mask=>{if(mask===256)shadows++}
 },{get:(obj,key)=>obj[key]??(()=>{})})
 const renderer=gpuRenderer({width:640,height:480,getContext:()=>gl},{valley:[0,3,1]},{buffer:new ArrayBuffer(48)})
 const cam={indoor:false,x:0,z:1,sy:0,cy:1,sp:.6,cp:.8,hw:10,hh:8}
 const frame=(t,sky,seconds=12)=>{
  renderer.setAtmosphere(0,sky,0,sunlight(t,0,sky,0))
  renderer.camera(cam)
  renderer.render([],seconds,null,null)
 }
 frame(noonVN,0,256*121000+.375)
 assert.deepEqual(uniforms.get('water'),[.375,0])
 frame(noonVN,0)
 assert.deepEqual(uniforms.get('water'),[12,0])
 frame(noonVN+30000,2)
 assert.deepEqual(uniforms.get('water'),[12,1])
 frame(noonVN,storm)
 assert.ok(uniforms.get('water')[1]>1)
 for(const sky of [snow,frost]){
   frame(noonVN,sky)
   assert.deepEqual(uniforms.get('water'),[12,0])
   assert.ok(uniforms.get('iceCover')[0]>0)
   assert.ok(uniforms.get('sunlight').every(Number.isFinite))
 }
 assert.equal(shadows,1)
 frame(noonVN+HOUR,0)
 assert.equal(shadows,2)
 assert.deepEqual(uniforms.get('sunlight'),sunlight(noonVN+HOUR,0,0,0))
 cam.indoor=true
 frame(noonVN+2*HOUR,0)
 frame(noonVN+3*HOUR,snow)
 assert.deepEqual(uniforms.get('iceCover'),[0])
 assert.equal(shadows,3)
})

import {spans,trailAt,onSpan} from './dist/highlands.js'
test('five camps keep flat yards and only distant ravines and Sông Mây retain their spans',()=>{
 const land=createLandscape(),wild=createWildlife()
 assert.equal(camps.length,5)
 assert.deepEqual(spans.map(b=>b.camp),[2,3,4])
 assert.ok(camps.some(c=>c.z>90)&&camps.some(c=>c.x< -60)&&camps.some(c=>c.x>60))
 for(const [i,c] of camps.entries()){
  assert.equal(c.name,channels[i].name)
  for(const other of camps.slice(i+1))assert.ok(Math.hypot(c.x-other.x,c.z-other.z)>36)
  for(const dx of [-3,0,3])for(const dz of [-3.3,0,2.7])
   assert.ok(Math.abs(outerHeight(c.x+dx,c.z+dz)-floor-c.h)<1e-6)
  const b=spans.find(b=>b.camp===i)
  if(b){
   assert.ok(routes[i].some(p=>Math.hypot(p.x-b.x,p.z-b.z)<.25))
   for(let d=-b.length/2;d<=b.length/2;d+=.25){
    const x=b.x+d*Math.sin(b.yaw),z=b.z+d*Math.cos(b.yaw)
    assert.ok(onSpan(x,z)&&crossing(x,z))
    assert.ok(Math.abs(groundY(x,z)-floor-b.h)<1e-6)
   }
  }
  assert.equal(routes[i][0].x,c.x)
  assert.ok(routes[i].at(-1).length>Math.hypot(c.x-pickup[0],c.z-pickup[1]))
 }
 for(const [,x,,z] of land.items){
  assert.equal(shelter(x,z,2.1),-1)
  assert.ok(!(trailAt(x,z)?.distance<2.1))
 }
 for(let t=0;t<120;t+=1.7)for(const [name,x,,z] of wild.sample(t))
  if(name.startsWith('wild'))assert.equal(shelter(x,z,1.2),-1,name)
})
test('a pre-expansion saved delivery retains cargo, route fraction and recipient without duplicate barter',()=>{
 for(const phase of ['approach','pickup','raising','return']){
  const g=f.start(0,t)
  g.inv.fill(20)
  const q=request(g,2,'trade',t)
  assert.ok(dispatch(g,2,'trade',q.day,t,arrive(g,2,t)))
  release(g,t)
  const d=g.drop
  delete d.wideValley
  d.phase=phase
  d.winner=phase==='approach'?-1:2
  d.runners[2].d=12.3589505
  d.runners[2].speed=2.7
  d.pursuit.actors[12]={goal:99999}
  if(phase==='return'){g.guard.ammo+=q.reward.ammo;g.guard.guns+=q.reward.guns}
  const inv=[...g.inv],saved=f.migrate(structuredClone(g),t)
  const fraction=saved.drop.runners[2].d/routes[2].at(-1).length
  assert.ok(Math.abs(fraction-(['raising','pickup'].includes(phase)?1:.5))<.00001)
  assert.deepEqual(saved.drop.pursuit.actors,{})
  assert.deepEqual(f.migrate(structuredClone(saved),t).drop,saved.drop)
  syncDelivery(saved,t+DAY,true);syncDelivery(saved,t+2*DAY,true)
  assert.equal(saved.drop,null)
  assert.equal(saved.life.lastCamp,2)
  assert.equal(saved.life.deliveries,1)
  assert.deepEqual(saved.inv,inv)
  assert.equal(saved.guard.ammo,12+q.reward.ammo)
  assert.equal(saved.guard.guns,1+q.reward.guns)
 }
})

import {campMap} from './dist/atlas.js'
test('the north-up map exposes all five actual camp positions and a separate home button',()=>{
 const html=campMap()
 assert.equal((html.match(/data-a="camp-/g)||[]).length,5)
 assert.ok(html.includes('data-a="homeView"'))
 for(const [i,c] of camps.entries()){
  const button=html.split('<button').find(piece=>piece.includes('data-a="camp-'+i+'"'))
  assert.ok(button.includes('Đến trại '+c.name))
  const [,left,top]=button.match(/left:([.\d]+)%;top:([.\d]+)%/)
  assert.ok(Math.abs(left*2-100-c.x)<.001)
  assert.ok(Math.abs(top*1.55-40-c.z)<.001)
 }
})

import {sections,activities,trailTo,sectionState,switcher,shortcut} from './dist/sheets.js'
test('twelve activity shortcuts are visible without navigating tabs or duplicating the outdoor toolbar',()=>{
 const commands=activities.flatMap(([,choices])=>choices.map(c=>c[2]))
 assert.deepEqual(commands.sort(),['pet','dog','fish','book','terrace','spa','tv','desk','summit','river','coast','watchDuck','lodge','cookhouse','visitBarn','hearth','fishbook'].sort())
 assert.deepEqual(Object.keys(sections),['map'])
 assert.equal(sections.crew,undefined)
 for(const [key,labels] of Object.entries(sections))for(const [i,label] of labels.entries()){
   const html=switcher(key,labels,i)
   assert.equal(html.split('aria-pressed="true"').length,2)
   assert.ok(html.includes('data-a="section-'+i+'" aria-pressed="true">'+label))
 }
 for(const key of ['power','warehouse'])assert.ok(shortcut('','Xem',key).includes('data-a="'+key+'"'))
})
test('mobile controls retain the group and disclosure during refresh and reset between farms',()=>{
 const ui=sectionState()
 assert.equal(ui.select('activities',2),false)
 assert.ok(ui.select('map',1))
 assert.equal(ui.select('map',3),false)
 assert.equal(ui.current('map'),1)
 assert.equal(ui.current('activities'),0)
 const fold=()=>ui.fold('stock','Kho',()=>'<button>Gửi</button>')
 assert.ok(!fold().includes('Gửi'))
 ui.toggle('stock')
 assert.ok(fold().includes('Gửi'))
 assert.equal(fold(),fold())
 ui.reset()
 assert.equal(ui.current('activities'),0)
 assert.ok(!fold().includes('Gửi'))
})

import {settlements,withSettlements,drawLocal,gateMesh} from './dist/settlements.js'
test('five distinct structures sit on their terraces and leave their southern gates open',()=>{
 const land=createLandscape(),world=withSettlements(land)
 assert.equal(world.items.length,land.items.length+5)
 assert.equal(new Set(settlements.map(s=>s.id)).size,5)
 assert.equal(new Set(settlements.map(s=>s.build)).size,5)
 const sizes=new Set()
 for(const [i,s] of settlements.entries()){
   const [mesh,x,y,z]=world.items[land.items.length+i],c=camps[i]
   assert.deepEqual([mesh,x,y,z],['camp_'+s.id,c.x,groundY(c.x,c.z),c.z])
   const m=world.props[mesh]
   assert.ok(!land.props[mesh])
   assert.ok(m.normals.every(Number.isFinite)&&m.positions.every(Number.isFinite))
   assert.ok(m.colors.every(v=>v>=0&&v<=1))
   const {start,count,bytes}=packScenery(m)
   assert.ok(start>=7500000+count*24&&start+bytes.length<=distanceBase)
   assert.ok(m.indices.every(k=>k<count))
   sizes.add(count)
   for(let j=0;j<m.positions.length;j+=3){
     const [dx,h,dz]=m.positions.subarray(j,j+3)
     if(dz>=1.99&&Math.abs(dx)<.88)assert.ok(h<.11,mesh+' blocks the trail')
   }
 }
 assert.equal(sizes.size,5)
})
test('each camp has eight local shifts and its own animated work station without touching Minh’s stock or power',()=>{
 const g=f.start(0,t),copy=structuredClone(g)
 const meshes=new Set(JSON.parse(fs.readFileSync('dist/models.json')).map(([name])=>name))
 const jobs=[]
 for(const [i,c] of camps.entries()){
   const props=new Set(),poses=[]
   const pose=(name,...values)=>{
     assert.ok(meshes.has(name),name)
     assert.ok(values.every(Number.isFinite))
     props.add(name);poses.push(values)
   }
   const person=(x,z,y,a,s,step,name,boot)=>{pose(name,x,z,y,a,s,step);pose(boot)}
   const seen=new Set()
   for(let j=0;j<288;j++){
     const work=campWork(g,i,120000*24000+j*1000)
     assert.ok(meshes.has(work.prop),work.prop)
     assert.equal(shelter(c.x+work.x,c.z+work.z),i)
     seen.add(work.label)
   }
   jobs.push(seen)
   drawLocal(i,c,groundY(c.x,c.z),0,pose,person)
   const n=poses.length
   drawLocal(i,c,groundY(c.x,c.z),2,pose,person)
   assert.notDeepEqual(poses.slice(0,n),poses.slice(n))
   assert.ok(props.has(settlements[i].tool))
 }
 assert.equal(new Set(jobs.flatMap(j=>[...j])).size,44)
 for(const j of jobs)assert.equal([...j].filter(x=>jobs.every(row=>row.has(x))).length,4)
 assert.deepEqual(g,copy)
})

import {powerReadout,powerControls,lightingControls,turretControls} from './dist/electric-panel.js'
test('one power readout, four immediate light switches and only applicable group actions',()=>{
 const g=f.start(0,t),ui=sectionState()
 const render=()=>lightingControls(g.power,meter(g),t,ui)
 const billing=()=>powerControls(meter(g),[['Tủ lạnh',30]],ui)
 assert.ok(!sections.power)
 switchAll(g,false,t)
 const off=render()
 assert.equal(off.split('role="switch"').length-1,4)
 assert.match(off,/allOn/)
 assert.doesNotMatch(off,/allOff|Tủ lạnh|powerGuide|class="battery/)
 const readout=powerReadout(meter(g))
 for(const id of ['devices','energy'])ui.toggle(id)
 assert.match(billing(),/Tủ lạnh/)
 assert.match(billing(),/powerGuide/)
 assert.doesNotMatch(billing(),/data-a="(light|turret|beam)/)
 assert.doesNotMatch(render(),/Tủ lạnh|powerGuide|turret/)
 assert.equal(powerReadout(meter(g)),readout)
 cycleLight(g,1,t)
 assert.match(render(),/allOn/)
 assert.match(render(),/allOff/)
 switchAll(g,true,t)
 assert.doesNotMatch(render(),/allOn/)
 assert.match(render(),/allOff/)
 assert.match(powerReadout(meter(g)),/Đang sạc/)
 g.power.charge=0
 syncPower(g,t)
 assert.match(powerReadout(meter(g)),/Mất điện.*tự chạy lại/)
 assert.doesNotMatch(render(),/allOn/)
})


test('the back arrow skips sibling selections, restores lists and retains nested ingredient recipes',()=>{
 const farm={panel:'activities',scroll:104}
 const bag={panel:'bag',scroll:128}
 const book={panel:'cookbook',scroll:358,query:'cá',cookbookFilter:2}
 const recipe={panel:'detail',detailIndex:4}
 const path=trailTo([],farm,'craft')
 assert.deepEqual(path,[farm])
 assert.equal(trailTo(path,{panel:'craft'},'craft'),path)
 assert.equal(trailTo(path,bag,'fridge'),path)
 const detail=trailTo(trailTo([],bag,'cookbook'),book,'detail')
 assert.deepEqual(trailTo(detail,recipe,'detail'),[bag,book,recipe])
 assert.deepEqual(trailTo(detail,recipe,'bag'),[])
 assert.deepEqual(trailTo([farm,{panel:'radio'}],{panel:'channel'},'confirm').map(x=>x.panel),['activities','radio','channel'])
 assert.deepEqual(trailTo([],{panel:''},'power'),[])
})

import {plantingSelection,plantingView} from './dist/planting.js'
test('a planting stroke can cross occupied beds and revisit cells without duplicates',()=>{
 const plots=Array(12).fill(null)
 plots[6]={id:1}
 const plan=plantingSelection(plots,4)
 for(const i of [4,5,6,7,5,4,8,10,17])plan.paint(i)
 assert.deepEqual(plan.route(),[7,5,4,8,10])
 plan.toggle(8);assert.deepEqual(plan.route(),[7,5,4,10])
 plan.all();assert.equal(plan.route().length,11)
 plan.all();assert.equal(plan.route().length,0)
 plan.toggle(11);plots[11]={id:3}
 assert.deepEqual(plan.route(),[])
 assert.deepEqual(plantingSelection(plots.map(()=>({id:4})),-1).route(),[])
})
test('projected buttons cover the actual garden at phone sizes and after rotation',()=>{
 const beds=Array.from({length:12},(_,i)=>[[-3.23,-1.37,1.97,3.83][i%4],.4+1.86*Math.floor(i/4)])
 for(const [w,h] of [[320,568],[390,816],[568,320],[844,390],[1440,900]]){
   const rect={width:w<h?w:w-Math.max(280,Math.min(520,w*.47)),height:(w<h?h*.42:h)-42,top:42,left:0}
   const {x,z,pitch,unit,targets}=plantingView(beds,rect,w,h)
   for(const [i,[fx,fz]] of beds.entries()){
     const b=targets[i]
     assert.ok(Math.abs(w/2+unit*(fx-x)-b.left)<1e-6)
     assert.ok(Math.abs(h/2+unit*(Math.sin(pitch)*(fz-z)+.18*Math.cos(pitch))-rect.top-b.top)<1e-6)
     assert.ok(b.width>=44&&b.height>=44)
     assert.ok(b.left>b.width/2&&b.left+b.width/2<rect.width)
     assert.ok(b.top>b.height/2&&b.top+b.height/2<rect.height)
   }
 }
})
test('sow then water is resumable per bed, respects rain and stops before untouched beds',()=>{
 let dry=t
 while(isRain(skyAt(dry))||isRain(skyAt(dry+8000)))dry+=3600000
 let g=f.start(0,dry)
 const fields=[10,11],id=63
 assert.ok(planWork(g,'sow',{field:10,fields,id,irrigate:true,tour:true,done:0},dry))
 advanceWork(g,true,dry)
 assert.ok(advanceWork(g,true,dry+540).next)
 assert.equal(g.life.activity.key,'water')
 assert.equal(g.plots[10].wet,false)
 assert.equal(g.plots[11],null)
 g=f.migrate(structuredClone(g),dry+600)
 advanceWork(g,true,dry+700)
 assert.ok(advanceWork(g,true,dry+1240).next)
 assert.equal(g.plots[10].wet,true)
 assert.equal(g.life.activity.key,'sow')
 assert.equal(g.life.activity.field,11)
 const cut=structuredClone(g)
 stopActivity(cut,dry+1300)
 assert.equal(cut.plots[11],null)
 assert.equal(cut.plots[10].id,id)
 advanceWork(g,true,dry+1400)
 assert.ok(advanceWork(g,true,dry+1940).next)
 const p=g.plots[11]
 p.wet=true;p.wetUntil=dry+DAY+2000
 advanceWork(g,true,dry+2100)
 assert.match(advanceWork(g,true,dry+2640).message,/Đã gieo 2 ô/)
 assert.equal(p.wetUntil,dry+DAY+2000)
 assert.equal(g.life.activity.pending,undefined)
})

import {attention,careChoice,careList,meatDecision,rations,gatherAtPen} from './dist/care.js'
test('animal visits show production and rations, with only decisions for Tâm',()=>{
 const g=f.start(0,t)
 const before=structuredClone(g)
 assert.deepEqual(attention(g,t),{ready:6,hungry:1})
 const view=(index=-1,ask=false)=>ask?meatDecision(g,index):careList(g,t,index,String)
 const first=view()
 assert.equal((first.match(/data-flock=/g)||[]).length,7)
 assert.equal((first.match(/Chờ Tâm nhận/g)||[]).length,6)
 assert.doesNotMatch(first,/data-a="(animal-|ration-|butcher-|incubate-)/)
 assert.ok(!first.includes('butcher-')&&!first.includes('prepareMeat'))
 assert.ok(!view(0).includes('approveMeat-')&&view(0,true).includes('approveMeat-0'))
 assert.deepEqual(g,before)
 g.animals.fill(0)
 g.inv.fill(0);g.inv[1]=5
 assert.match(view(),/Đủ lúa mì/)
 assert.match(view(0),/lúa mì 5\/2/)
 for(let i=0;i<herds.length;i++){
   const meals=rations(g,i)
   assert.equal(meals.length,herds[i].foods.length)
   for(const r of meals){
     if(r.action)assert.deepEqual(careChoice(g,i,r.code,t),r)
     else assert.equal(careChoice(g,i,r.code,t),undefined)
   }
 }
 const r=rations(g,0)[0]
 assert.equal(r.key,'feed')
 assert.equal(careChoice(g,4,r.code,t),undefined)
 g.inv[1]=0
 assert.equal(careChoice(g,0,r.code,t),undefined)
 const pick=rations(g,0)[0]
 assert.equal(pick.key,'reap')
 assert.equal(f.harvest(g,pick.field,t),true)
 assert.equal(careChoice(g,0,pick.code,t),undefined)
 const feed=rations(g,0)[0]
 assert.ok(f.feed(g,0,t,feed.food))
 assert.equal(careChoice(g,0,feed.code,t),undefined)
})
test('on-site gathering stores eggs and milk once after the animation, including restored saves',()=>{
 let g=f.start(0,t)
 for(const id of [0,1]){
   const key=id?'milk':'eggs',at=t+id*15000
   planWork(g,key,{id},at)
   const old=g.inv[6+id]
   assert.equal(gatherAtPen(g,true,at+5000),undefined)
   advanceWork(g,true,at+5100)
   assert.equal(gatherAtPen(g,true,at+8099),undefined)
   g=f.migrate(structuredClone(g),at+8100)
   assert.equal(gatherAtPen(g,false,at+8101),undefined)
   assert.ok(gatherAtPen(g,true,at+8102).includes('tủ lạnh'))
   assert.equal(gatherAtPen(g,true,at+8103),undefined)
   assert.equal(g.inv[6+id],old+herds[id].amount)
   stopActivity(g,at+8200)
 }
})

import {scoutBase,watchBase,armoryBase,raiderBase,householdBase} from './dist/warehouse.js'
import {atCabinet,cabinet,rearm,rackPlan,rackScene} from './dist/armory.js'
test('indoor cabinet preserves old kits and transfers stock once without changing food or camps',()=>{
 const g=f.start(0,t),b=g.guard,inv=g.inv.slice()
 delete b.armory;b.ammo=19
 const loaded=f.migrate(g,t).guard
 assert.equal(loaded.ammo,19)
 assert.equal(loaded.armory.rounds,300000)
 assert.ok(atCabinet(cabinet.x,cabinet.z))
 assert.ok(!atCabinet(5.161,-.985))
 assert.ok(rearm(loaded,'minh'));assert.equal(loaded.ammo,60)
 assert.equal(loaded.armory.rounds,299959);assert.equal(rearm(loaded,'minh'),false)
 assert.ok(rearm(loaded,'spare'));assert.equal(loaded.guns,2);assert.equal(loaded.armory.guns,35)
 assert.equal(rearm(loaded,'spare'),false)
 loaded.armory.rounds=3;loaded.armory.watch=166
 assert.ok(rearm(loaded,'watch'));assert.equal(loaded.armory.watch,169)
 assert.equal(f.migrate(structuredClone(g),t).guard.armory.rounds,0)
 assert.deepEqual(g.inv,inv)
})

test('existing reserves expand once without changing equipped ammunition or camp contacts',()=>{
 const g=f.start(0,t)
 const b=g.guard
 assert.equal(b.armory.guns,36);assert.equal(b.armory.rounds,300000)
 b.armory={guns:11,rounds:2100,issued:4,watch:73}
 b.ammo=17;b.guns=2
 g.life.contacts={1:{completed:2,reply:"Cảm ơn Minh!"}}
 const outside=structuredClone(g.life.contacts)
 f.migrate(g,t)
 assert.deepEqual([b.armory.guns,b.armory.rounds,b.armory.watch,b.ammo,b.guns],[36,300000,73,17,2])
 assert.ok(rearm(b,'watch'));assert.ok(rearm(b,'minh'))
 assert.equal(b.armory.rounds,299850)
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),t)
 assert.deepEqual(copy.guard.armory,b.armory)
 assert.deepEqual(copy.life.contacts,outside);assert.equal(copy.drop,null)
 delete b.armory.expanded;b.armory.rounds=322000
 assert.equal(f.migrate(g,t).guard.armory.rounds,322000)
})
test('the gun wall fits landscape and portrait screens and removes issued stock in the close view',()=>{
 const b=f.start(0,t).guard
 const render=places=>{
   const ids=[]
   rackScene(id=>ids.push(id),b.armory,places)
   return [ids.filter(id=>id==='gunCabinet').length,ids.filter(id=>id.startsWith('rackGun')).length,ids.filter(id=>id==='ammoCase').length]
 }
 for(const [w,h] of [[296,341],[366,600],[820,235],[1000,500],[1430,720]]){
   const {unit,places}=rackPlan(w,h)
   assert.deepEqual(render(places),[12,36,24])
   for(const {x,y} of places){
     assert.ok((Math.abs(x)+1.01)*unit<=w/2)
     assert.ok((Math.abs(y+1.13-.4)+1.16)*unit<=h/2)
   }
 }
 const all=rackPlan(400,615).places,last=rackPlan(400,615,11).places
 assert.deepEqual(render(last),[1,3,2])
 assert.ok(rearm(b,'spare'));assert.deepEqual(render(last),[1,2,2])
 b.armory.rounds=12500
 assert.deepEqual(render(all),[12,35,1])
 b.armory.guns=0;b.armory.rounds=0
 assert.deepEqual(render(all),[12,0,0])
})

import {duty,serve,rationPlan,walked,coverage,guards,slotOf,partner,onWatch,uniform,guardSleep,guardWake} from './dist/watch.js'
import {walkRing} from './dist/watch-scene.js'
test('the paired watch eats only food explicitly shared by Minh',()=>{
 const g=f.start(0,t),b=g.guard
 assert.equal(b.team.length,6)
 assert.equal(b.relief.length,6)
 for(let j=0;j<24;j++)assert.equal(guards.filter(i=>duty(b,i,t+j*HOUR).resting).length,6)
 g.inv[10]=2
 const at=t+9*HOUR
 assert.equal(rationPlan(g,at).needs.length,12)
 assert.equal(serve(g,10,at),2)
 assert.equal(g.inv[10],0)
 assert.ok(duty(b,0,at).eating)
 assert.equal(serve(g,10,at),false)
 const restored=f.migrate(structuredClone(g),at+25000)
 assert.ok(duty(restored.guard,0,at+25000).active)
 assert.ok(duty(restored.guard,3,at+25000).hungry)
 for(let i=0;i<900;i++){
   const p=walkRing(i*.1),q=walkRing(i*.1+.05)
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.051&&Number.isFinite(p.a))
 }
})

import {onLadder,ascent,summit,ladder,summitOptics} from './dist/summit.js'
test('Minh climbs inside the wire, holds the binoculars and descends the same ladder',()=>{
 const pose=(t,a=.16)=>{
   const out=[]
   onLadder(out,t,1,a)
   assert.ok(out.every(part=>part.slice(1).every(Number.isFinite)))
   assert.equal(out.filter(p=>p[0]==='grip').length,2)
   return out
 }
 const feet=pose(0)[0],top=pose(ascent)
 assert.deepEqual([feet[1],feet[3]],ladder)
 assert.ok(Math.abs(top[0][2]-feet[2]-summit.height)<.01)
 assert.equal(top.at(-1)[0],'binoculars')
 assert.deepEqual(pose(100),top)
 assert.notDeepEqual(pose(ascent,-1).at(-1),top.at(-1))
 for(let i=0;i<48;i++){
   const pos=pose(i/10),next=pose((i+1)/10)
   assert.ok(Math.abs(next[0][2]-pos[0][2])<.15)
   if(i<34)assert.ok(!pos.some(p=>p[0]==='binoculars'))
 }
})

test('old bench saves release Minh while tower observation survives a reload without another daily reward',()=>{
 const g=f.start(0,t)
 g.life.activity={key:'bench',inside:false,since:t}
 const loaded=f.migrate(structuredClone(g),t+1000)
 assert.equal(loaded.life.activity,null)
 assert.ok(planWork(loaded,'watch',{inside:false,sight:2},t+2000))
 assert.equal(advanceWork(loaded,false,t+2500),undefined)
 assert.ok(advanceWork(loaded,true,t+4000))
 const copy=f.migrate(structuredClone(loaded),t+5000)
 assert.equal(copy.life.activity.key,'watch')
 assert.equal(copy.life.activity.sight,2)
 assert.equal(copy.life.joy,loaded.life.joy)
 assert.equal(advanceWork(copy,true,t+5000),undefined)
})

import {handlers,sentries} from './dist/watch.js'
import {patrolDistance,watchParty} from './dist/watch-scene.js'
import {switchBeam,securityLoad} from './dist/power.js'
test('two patrols keep their own positions through overlapping hunger, meals, breaks and reloads',()=>{
 const g=f.start(0,t),b=g.guard
 const at=t+9*HOUR
 assert.ok(patrolDistance(b,t,5)-patrolDistance(b,t,3)>30)
 const distance=q=>handlers.map(i=>patrolDistance(b,q,i))
 const before=distance(at),uninterrupted=structuredClone(b)
 g.inv[10]=6
 assert.equal(serve(g,10,at),6)
 // The dogs keep their own clock while the people change.
 for(const dt of [3000,19000,20000,21000]){
   distance(at+dt).forEach((d,j)=>{
     assert.equal(d,patrolDistance(uninterrupted,at+dt,handlers[j]))
     assert.ok(d>before[j])
   })
 }
 assert.equal(onWatch(b,3,at),3)
 assert.equal(onWatch(b,3,at+20000),11)
 const copy=f.migrate(structuredClone(g),at+19000)
 assert.deepEqual(handlers.map(i=>patrolDistance(copy.guard,at+21000,i)),distance(at+21000))
 const scene=[]
 watchParty(scene,g,0,at+1000)
 for(const [name,n] of [['campStool',0],['buns',0],['hound',6],['lead',12],['sidearm',2]])assert.equal(scene.filter(p=>p[0]===name).length,n)
 assert.ok(scene.every(p=>p.slice(1).every(Number.isFinite)))
})
test('individual tower beams drive light, detection, live load and offline watt-hours together',()=>{
 const night=noonVN+9*HOUR,g=f.start(0,night),p=g.power
 assert.equal(meter(g).spots,24)
 assert.ok(switchBeam(g,3,false,night+HOUR))
 assert.deepEqual(securityLoad(p).lamps,[6,6,6,0])
 const visible=[]
 watchParty(visible,g,0,night+HOUR)
 assert.equal(visible.filter(p=>p[0]==='beamLens').length,3)
 assert.equal(meter(g).draw,68)
 assert.ok(switchBeam(g,null,false,night+2*HOUR))
 assert.equal(meter(g).draw,50)
 const copy=f.migrate(structuredClone(g),night+3*HOUR)
 assert.equal(copy.power.used,(74+68+50)*HOUR)
 assert.deepEqual(copy.power.spotlights,[false,false,false,false])
 assert.ok(switchBeam(copy,null,true,night+3*HOUR))
 assert.equal(meter(copy).spots,24)
 copy.power.cut=true
 assert.equal(meter(copy).spots,0)
 assert.equal(switchBeam(copy,1,true,night+3*HOUR),false)
 const ui=sectionState();ui.toggle('beams')
 const html=lightingControls(p,meter(g),night,ui)
 for(const key of ['beamsOff','beamsOn',...sentries.map((_,i)=>'beam-'+i)])assert.ok(html.includes('data-a="'+key+'"'))
 const day=f.start(0,noonVN)
 assert.ok(switchBeam(day,0,true,noonVN))
 assert.equal(meter(day).spots,6)
 syncPower(day,nextLightsOff(noonVN))
 assert.equal(meter(day).spots,0)
})
test('existing watch keeps stocks, four old identities and historic three-lamp cost',()=>{
 const night=noonVN+9*HOUR,g=f.start(0,night)
 g.guard.team.length=4;g.guard.armory.issued=3
 g.power.search=true;delete g.power.spotlights
 const old=structuredClone(g.guard.team),stock=g.inv.slice()
 f.migrate(g,night+HOUR)
 assert.deepEqual(g.guard.team.slice(0,4),old)
 assert.deepEqual(g.inv,stock)
 assert.equal(g.guard.team.length,6);assert.equal(g.guard.armory.issued,4)
 assert.equal(g.power.used,68*HOUR)
 f.migrate(g,night+2*HOUR)
 assert.equal(g.power.used,(68+74)*HOUR)
 assert.equal(g.guard.team.length,6)
})

import {syncGuard,patrolTick} from './dist/defense.js'
test('resuming an entire day resolves the same raids and ammunition as play, once per deadline',()=>{
 const g=f.start(0,noonVN)
 g.guard.seed=4137;g.guard.next=noonVN+HOUR*2
 beginActivity(g,'sleep',{inside:true},noonVN)
 const live=structuredClone(g),end=noonVN+DAY
 for(let at=noonVN;at<=end;at+=60000){
   syncGuard(live,at);syncPower(live,at)
 }
 const back=f.migrate(structuredClone(g),end)
 assert.deepEqual(back.guard,live.guard)
 assert.deepEqual(back.power,live.power)
 assert.deepEqual(back.inv,g.inv)
 assert.equal(back.life.activity.key,'sleep')
 assert.equal(back.guard.armory.watch,180-back.guard.stops.tower)
 assert.ok(back.guard.stops.tower>0)
 assert.equal(back.guard.stops.wire+back.guard.stops.breach,0)
 assert.ok(back.guard.next>end||back.guard.raid)
 const again=f.migrate(structuredClone(back),end)
 assert.deepEqual(again.guard,back.guard)
 assert.deepEqual(again.life.journal,back.life.journal)
})
test('a night-time outage affects only the raid deadlines before the battery restarts',()=>{
 const night=noonVN+9*HOUR,g=f.start(0,night),b=g.guard
 b.next=night+18000
 b.armory.watch=0
 for(const id of handlers)b.team[id].fed=night
 g.power.cut=true;g.power.charge=0
 tickGuard(g,b.next,()=>.98)
 const copy=f.migrate(structuredClone(g),night+10*60000)
 assert.equal(copy.power.cut,false)
 assert.equal(copy.guard.stops.cut,2)
 assert.equal(copy.guard.stops.breach,0)
 assert.equal(copy.guard.stops.wire,0)
 assert.equal(copy.guard.stops.stakes,1)
 assert.equal(copy.guard.raid,null)
})
test('the northeast relief guard takes over an active target, using the same lamp and ammunition',()=>{
 const night=noonVN+9*HOUR
 for(const lit of [true,false]){
   const g=f.start(0,night),b=g.guard,at=night+18000
   g.power.turrets.fill(false)
   b.next=at
   switchBeam(g,3,lit,night)
   tickGuard(g,at,()=>.62)
   assert.equal(postFor(b.raid.sector),3)
   b.team[4].breakAt=at+6000
   b.relief[4].breakAt=b.team[4].breakAt-4*HOUR
   assert.equal(onWatch(b,4,at+5999),4)
   assert.equal(onWatch(b,4,at+6000),12)
   const copy=f.migrate(structuredClone(g),at+11000)
   assert.equal(copy.guard.raid.raiders[0].seen,lit?at+5400:at+8900)
   assert.equal(copy.guard.raid.raiders[0].hit,lit?at+5400:at+8900)
   assert.equal(copy.guard.armory.watch,lit?177:178)
 }
})

test('hourly saves adopt the 48-hour away interval once, without resetting an active raid',()=>{
 const old=f.start(0,t)
 delete old.guard.awayHours;old.guard.slowRaids=true;old.guard.next=t+7*HOUR
 f.migrate(old,t+20*HOUR)
 assert.equal(old.guard.next,t+48*HOUR)
 assert.equal(old.guard.raid,null)
 assert.equal(old.guard.armory.watch,180)
 f.migrate(old,t+47*HOUR)
 assert.equal(old.guard.next,t+48*HOUR)
 const at=old.guard.next
 assert.equal(syncGuard(old,at),'incoming')
 delete old.guard.awayHours
 const saved=structuredClone(old.guard.raid.raiders)
 f.migrate(old,at+100)
 assert.deepEqual(old.guard.raid.raiders,saved)
 assert.equal(syncGuard(old,at+60000),'clear')
 assert.equal(old.guard.next,at+48*HOUR)
})
test('an offline week has exactly three raids, with no extra charge at reload or in a hidden tab',()=>{
 const g=f.start(0,t),leave=t+101000
 patrolTick(g,t,true);patrolTick(g,t+50000,true);patrolTick(g,leave,false)
 const saved=structuredClone(g)
 for(let i=1;i<=3;i++){
   const at=leave+i*48*HOUR
   assert.equal(g.guard.next,at)
   assert.equal(patrolTick(g,at-1,false),undefined)
   assert.equal(patrolTick(g,at,false),'incoming')
   assert.equal(patrolTick(g,at+60000,false),'clear')
 }
 const end=leave+7*DAY
 f.migrate(saved,end)
 assert.equal(saved.guard.next,leave+8*DAY)
 assert.deepEqual(saved.guard.stops,g.guard.stops)
 assert.deepEqual(saved.guard.armory,g.guard.armory)
 const again=f.migrate(structuredClone(saved),end)
 assert.deepEqual(again.guard,saved.guard)
})
test('a fight still in progress at closing resolves once and the next wave waits 48 hours',()=>{
 const g=f.start(0,t)
 g.guard.next=t
 patrolTick(g,t,true)
 const stopped=t+2500
 patrolTick(g,stopped,false)
 assert.ok(g.guard.raid)
 const at=stopped+48*HOUR
 const back=f.migrate(structuredClone(g),at-1)
 assert.equal(back.guard.raid,null)
 assert.equal(back.guard.next,at)
 assert.equal(syncGuard(back,at),'incoming')
})

test('visible patrol: first wave after 2–4 minutes, then 7–10 minutes, with no reroll on quick reload',()=>{
 const min=60000
 for(let i=1;i<=12;i++){
   const g=f.start(0,t),b=g.guard
   b.seed=i*230904
   patrolTick(g,t,true)
   const first=b.play.next
   assert.ok(first>=t+2*min&&first<=t+4*min)
   for(let at=t;at<first;at+=30000)assert.equal(patrolTick(g,at,true),undefined)
   const copy=f.migrate(structuredClone(g),first-1)
   assert.equal(patrolTick(copy,first-1,true),undefined)
   assert.equal(copy.guard.play.next,first)
   assert.equal(patrolTick(copy,first,true),'incoming')
   const {raid}=copy.guard
   assert.equal(patrolTick(copy,first+50000,true),'clear')
   const end=Math.max(...raid.raiders.map(raidEnd)),second=copy.guard.play.next
   assert.ok(second>=end+7*min&&second<=end+10*min)
   for(let at=first+50000;at<second;at+=30000)assert.equal(patrolTick(copy,at,true),undefined)
   assert.equal(patrolTick(copy,second,true),'incoming')
 }
})
test('hiding the farm never applies fast raids to offline time, returning brings them back',()=>{
 const g=f.start(0,t)
 patrolTick(g,t,true)
 const ref=structuredClone(g)
 delete ref.guard.play
 patrolTick(g,t,false)
 for(let i=1;i<=18;i++)patrolTick(g,t+i*HOUR,false)
 const back=t+18*HOUR
 syncGuard(ref,back)
 assert.deepEqual(g.guard.armory,ref.guard.armory)
 assert.deepEqual(g.guard.stops,ref.guard.stops)
 assert.equal(g.guard.next,ref.guard.next)
 patrolTick(g,back,true)
 assert.ok(g.guard.play.next>=back+120000&&g.guard.play.next<=back+240000)
 assert.equal(g.guard.next,back+48*HOUR)
})

import {outfits,raiderLook} from './dist/defense.js'
test('seven Red Scarf models have unique silhouettes, separate arms, stable identities and no duplicates per raid',()=>{
 const {spec,data}=unpackStore(gunzipSync(fs.readFileSync('dist/raiders.bin.gz')),raiderBase)
 assert.ok(raiderBase+data.length<=20000000)
 const available=new Set([...spec,...JSON.parse(fs.readFileSync('dist/models.json'))].map(p=>p[0]))
 const ids=new Set()
 for(let i=0;i<100;i++){
   const g=f.start(0,t),b=g.guard
   b.seed=24681*i;b.next=t+3600000*i
   syncGuard(g,b.next)
   const raid=b.raid
   assert.equal(new Set(raid.raiders.map(r=>r.outfit)).size,raid.raiders.length)
   const copy=JSON.parse(JSON.stringify(raid))
   for(const [j,r] of raid.raiders.entries()){
     const [body,arm,scale,label]=raiderLook(raid,r)
     assert.ok(available.has(body)&&available.has(arm)&&scale>.7&&scale<1&&label)
     assert.deepEqual(raiderLook(copy,copy.raiders[j]),raiderLook(raid,r))
     ids.add(body)
   }
 }
 assert.equal(ids.size,7)
 assert.ok(outfits.includes(raiderLook({sector:2},{lane:1})))
})

import {intercept} from './dist/watch-scene.js'
test('no attacker passes the perimeter even on a legacy breach or when the rope is cut',()=>{
 for(let sector=0;sector<sectors.length;sector++){
   const r={lane:1,start:0,stop:20000,responder:3},raid={sector,raiders:[r]}
   const lane=lanes[sector][1],i=lane.index
   const depth=p=>Math.hypot(p.x-lane.x,p.z-lane.z)
   const dog=intercept(raid,3,0,r.stop,11)
   assert.ok(Math.hypot(dog.x-track[i].x,dog.z-track[i].z)<.65)
   assert.equal(intercept(raid,5,0,r.stop,11),undefined)
   assert.equal(intercept(raid,3,0,r.stop+11000,11),undefined)
   for(const result of ['stakes','dogs','wire','breach','cut']){
     r.result=result
     const p=climber(raid,r,r.stop+1800)
     assert.ok(depth(p)<.01&&p.y<lowerY+.05)
     assert.equal(p.contact,false) // A legacy result has no new grid hit to replay.

     assert.equal(raidStatus(raid,r.stop+2000),'ledge')
     assert.ok(climber(raid,r,r.stop+fallTime).ground>=0)
   }
 }
})

import {escortPose,walkingStaff,salute,stewardActor} from './dist/household.js'
test('the personal guard stays inside the yard with one rifle and two articulated hands',()=>{
 const g=f.start(0,t),b=g.guard
 assert.match(salute('tôi đang tuần tra.'),/lão đại/)
 const saved=JSON.stringify(b)
 let prev=escortPose(b,t)
 for(let j=1;j<760;j++){
   const p=escortPose(b,t+j*100),out=[]
   assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.115)
   assert.ok(radius(p.x,p.z)<.97)
   assert.ok(p.z<-.98||p.z>5.42||p.x< -4.5||p.x>=-.66&&p.x<=1.14,'off the beds')
   walkingStaff(out,p,true,j*.1)
   for(const [name,n] of [['bodyguard',1],['rifle',1],['grip',2],['boot',2]])assert.equal(out.filter(o=>o[0]===name).length,n)
   assert.ok(out.every(o=>o.slice(1).every(Number.isFinite)))
   prev=p
 }
 assert.equal(JSON.stringify(b),saved)
})

import {enlist,orderSteward,syncSteward,setAutomatic,stewardPose,cancelOrder} from './dist/steward.js'
test('automatic steward works the garden and all pens while Minh sleeps and never orders slaughter',()=>{
 const g=f.start(0,t),inv=g.inv.slice()
 beginActivity(g,'sleep',{inside:true},t)
 const initial=structuredClone(g.life.activity)
 // Cover alternative rations without touching a camp.
 for(const h of herds)g.inv[h.foods.at(-1)]+=38
 assert.ok(enlist(g,t))
 assert.equal(g.steward.key,'reap')
 const live=structuredClone(g),deadline=t+30*DAY
 for(let at=t;at<=deadline;at+=HOUR)syncSteward(live,at)
 const back=f.migrate(structuredClone(g),deadline)
 assert.deepEqual(back.inv,live.inv)
 assert.deepEqual(back.life.activity,initial)
 assert.ok(back.inv[6]>inv[6]&&back.inv[7]>inv[7]&&back.inv[8]>inv[8])
 for(const [i,h] of herds.entries()){
   assert.equal(back.inv[h.meat],inv[h.meat])
   assert.equal(back.flocks[i].adults,h.count)
   assert.ok(back.flocks[i].meal!=null,h.name)
   if(h.item!=null)assert.ok(back.inv[h.item]>inv[h.item])
 }
 assert.ok(back.plots.every(Boolean))
 assert.deepEqual(back.life.contacts,g.life.contacts)
 const before=back.inv.slice()
 f.migrate(back,deadline)
 assert.deepEqual(back.inv,before)
})
test('only a confirmed order can remove one adult, even if resumed at the exact deadline',()=>{
 for(const id of herds.keys()){
   const h=herds[id],g=f.start(0,t),adults=g.flocks[id].adults,meat=g.inv[h.meat]
   enlist(g,t)
   assert.equal(orderSteward(g,{key:'butcher',id},t+500),false)
   assert.ok(orderSteward(g,{key:'butcher',id,confirmed:true},t+500))
   if(g.steward.cancelled)syncSteward(g,g.steward.end)
   assert.equal(g.steward.key,'butcher')
   const {end,start}=g.steward.steps.find(s=>s.key==='butcher')
   assert.equal(stewardPose(g,start+500).key,'butcher')
   syncSteward(g,end-1)
   assert.equal(g.flocks[id].adults,adults)
   const copy=f.migrate(structuredClone(g),end)
   assert.equal(copy.inv[h.meat],meat+h.portions)
   assert.equal(copy.flocks[id].adults,adults-1)
   f.migrate(copy,end+DAY)
   assert.equal(copy.inv[h.meat],meat+h.portions)
   assert.equal(copy.flocks[id].adults,adults-1)
 }
})
test('pausing the steward stops automatic chores, explicit jobs recheck stocks, cancellation preserves delivered items',()=>{
 const g=f.start(0,t)
 enlist(g,t);setAutomatic(g,false,t)
 const initial=g.inv.slice()
 syncSteward(g,t+DAY)
 assert.deepEqual(g.inv,initial)
 assert.ok(orderSteward(g,{key:'reap'},t+DAY))
 const first=g.steward.steps.find(s=>s.key).end
 cancelOrder(g,first+1)
 syncSteward(g,first+HOUR)
 assert.equal(g.inv[1],initial[1]+3)
 assert.equal(g.plots[0],null)
 assert.ok(g.plots[1])
 const at=first+HOUR
 g.flocks[1].adults=2
 assert.equal(orderSteward(g,{key:'butcher',id:1,confirmed:true},at),false)
 assert.ok(orderSteward(g,{key:'butcher',id:2,confirmed:true},at))
 cancelOrder(g,at+100)
 syncSteward(g,at+DAY)
 assert.equal(g.inv[herds[2].meat],0)
})

test('steward has his own body, both moving hands and valid props for every chore and pen',()=>{
 const checkPose=p=>{
   const draw=t=>{
     const out=[]
     stewardActor(out,{x:.8,z:1,a:0,step:0,...p},t)
     assert.ok(['steward','gardener'].includes(out[0][0]),p.key)
     assert.equal(out.filter(part=>part[0]==='grip').length,2,p.key)
     assert.ok(out.every(part=>part.slice(1).every(Number.isFinite)),p.key)
     return out.filter(part=>part[0]==='grip')
   }
   assert.notDeepEqual(draw(.1),draw(.6),p.key)
 }
 for(const key of ['sow','water','reap','fruit'])checkPose({key,id:0})
 for(const [id,h] of herds.entries()){
   assert.ok(h.icon,h.name)
   for(const key of ['feed','butcher',...(h.hatch?['incubate']:[]),...(h.item?['collect']:[])])
     checkPose({id,key,food:h.feed,barn:barnIds.includes(id)})
 }
})

test('twelve beds sustain shared rations after the first crops and restock edible produce without an inventory grant',()=>{
 const g=f.start(0,t)
 enlist(g,t)
 const away=structuredClone(g)
 let short=0
 for(let hours=6;hours<=60*24;hours+=6){
   const now=t+hours*HOUR+600000
   syncSteward(g,now);f.grow(g,now)
   if(hours>10*24)for(const i of herds.keys())if(f.animalState(g,i,now).status==='hungry')short++
 }
 assert.ok(short<=10,'missed meals in six-hour samples after day 10: '+short)
 assert.ok(g.inv[23]>=3&&[6,7].every(i=>g.inv[i]>0&&g.inv[i]+g.estate.kitchen.spent[i]>=100))
 assert.ok(g.inv.every(n=>n>=0))
 const loaded=f.migrate(away,t+60*DAY+600000)
 assert.deepEqual(loaded.inv,g.inv)
 assert.deepEqual(loaded.animals,g.animals)
 assert.deepEqual(loaded.plots,g.plots)
})

import {patrolPose} from './dist/watch-scene.js'
test('opposite patrol arcs stay separated even if either handler stops for a whole lap',()=>{
 const b=f.start(0,t).guard
 const poses=handlers.map(id=>Array.from({length:321},(_,j)=>patrolPose(b,t+j*250,id)))
 for(const a of poses[0])for(const p of poses[1])assert.ok(Math.hypot(a.x-p.x,a.z-p.z)>8)
 for(const path of poses){
   for(let i=1;i<path.length;i++)assert.ok(Math.abs(path[i].d-path[i-1].d)<.216)
   assert.ok(path.some(p=>p.turn>0))
   assert.ok(path.some((p,j)=>j&&!p.walking&&p.step===0&&p.d===path[j-1].d&&p.a!==path[j-1].a))
 }
 const a=escortPose(b,t+9000),c=escortPose(b,t+11000)
 assert.ok(a.watching&&a.step===0&&a.x===c.x&&a.z===c.z&&a.a!==c.a)
 assert.equal(new Set(sectors.map((_,i)=>postFor(i))).size,4)
 for(const [i,[,p]] of lanes.entries()){
   const dist=q=>Math.hypot(q.x-p.x,q.z-p.z)
   assert.equal(dist(towers[postFor(i)]),Math.min(...towers.map(dist)))
 }
})
test('both handlers carry sidearms and personal torches that illuminate only after dark on duty',()=>{
 for(const [at,n] of [[noonVN,0],[noonVN+9*HOUR,2]]){
   const g=f.start(0,at),scene=[]
   g.power.cut=true
   watchParty(scene,g,0,at+7000)
   for(const [key,count] of [['handTorch',2],['sidearm',2],['torchGlass',n],['beamLens',0],['hound',6]]){
     assert.equal(scene.filter(o=>o[0]===key).length,count)
   }
 }
})

import {roster,callName,reportFrom} from './dist/intercom.js'
test('all fourteen lodge members report current duties to Minh without consuming or sharing stock',()=>{
 const g=f.start(0,noonVN),initial=JSON.stringify(g)
 assert.equal(new Set(roster.map(callName)).size,14)
 for(const i of roster)assert.match(reportFrom(g,i,noonVN).voice,/lão đại/)
 assert.match(reportFrom(g,3,noonVN+7200).state,/quan sát/)
 assert.match(reportFrom(g,6,noonVN+9000).state,/Quan sát/)
 assert.equal(JSON.stringify(g),initial)
 g.guard.raid={sector:5,raiders:[]}
 assert.match(reportFrom(g,1,noonVN).voice,/Vách bên hồ/)
 assert.match(reportFrom(g,0,noonVN+2*HOUR).state,/Nghỉ/)
 assert.match(reportFrom(g,5,noonVN+9*HOUR).state,/chờ cơm/)
 g.steward={title:'Tưới rau',total:5,done:2,skipped:1,end:noonVN+10000}
 assert.match(reportFrom(g,7,noonVN).voice,/tưới rau.*Đã xong 2 trên 5/)
 assert.equal(reportFrom(g,15,noonVN),null)
})

import {orders,previewOrder,sendKien,settleErrand,useSupplies,fieldPose,traderPose,missionState} from './dist/errands.js'
// Fixture for already paid trips from pre-rescue saves, including the
// original rendezvous distance. These are no longer offered to players.
function legacyTrade(g,i,at){
 const plan=previewOrder(g,'salvage',at)
 const length=privateRoutes[i].at(-1).length,distance=length-privateDocks[i].length*.63
 const arrival=plan.footAt+Math.ceil(distance*750),back=arrival+12000
 return {...plan,key:'meet'+i,i,title:'Gặp '+camps[i].name,work:'Kiểm hàng với '+camps[i].name,
   cargo:{1:2},reward:{metal:3,cloth:2,broken:1,ammo:8},length,distance,arrival,back,end:back+arrival-at}
}
test('Kiên rejects every retired exchange but delivers already paid cargo exactly once after midnight',()=>{
 const at=noonVN+12*HOUR-10000,g=f.start(0,at),b=g.guard
 const offer=legacyTrade(g,2,at),initial=structuredClone(g)
 assert.deepEqual(orders(g,at).map(o=>o.key),['medicine','salvage'])
 for(let i=0;i<camps.length;i++)assert.equal(sendKien(g,'meet'+i,offer.day,at),false)
 assert.deepEqual(g,initial)
 const j=b.errand=offer
 g.inv[1]-=2
 assert.equal(sendKien(g,'salvage',offer.day,at),false)
 assert.equal(g.drop,null)
 assert.equal(b.materials,undefined)
 assert.equal(traderPose(j,at),undefined)
 assert.ok(traderPose(j,j.arrival))
 assert.equal(settleErrand(g,j.end-1),false)
 assert.equal(b.ammo,initial.guard.ammo)
 const resumed=f.migrate(JSON.parse(JSON.stringify(g)),j.end+10000)
 assert.equal(resumed.guard.ammo,b.ammo+offer.reward.ammo)
 assert.equal(resumed.guard.errand,null)
 assert.equal(resumed.guard.materials.broken,1)
 assert.equal(settleErrand(resumed,j.end+20000),false)
 assert.equal(f.migrate(resumed,j.end+30000).guard.materials.broken,1)
 assert.equal(resumed.life.journal.filter(([,s])=>s.includes('Kiên trở về')).length,1)
 assert.deepEqual(resumed.life.contacts,initial.life.contacts)
 assert.equal(resumed.inv[1],2)
})
test('field positions track the yard, cliff, route and meeting on both legs without jumps or early returns',()=>{
 const seen=new Set()
 for(let n=0;n<5;n++){
   const at=noonVN+n*DAY+5081
   const saved=f.start(0,noonVN)
   for(const o of [...orders(saved,at),legacyTrade(saved,n,at)]){
     const g=f.start(0,noonVN),b=g.guard
     g.inv.fill(10)
     if(o.cargo){seen.add(o.i);b.errand=legacyTrade(g,o.i,at)}
     else assert.ok(sendKien(g,o.key,o.day,at))
     const j=b.errand,prev=escortPose(b,at)
     const stages=new Set()
     let p={...prev,y:0}
     for(let time=at;time<=j.end;time+=100){
       const q=fieldPose(j,time)
       assert.ok(Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)<.3)
       assert.ok(Number.isFinite(q.a))
       stages.add(q.stage)
       p=q
     }
     assert.deepEqual([...stages],['yard','rope','boat','trail','work'])
     assert.match(reportFrom(g,6,j.gateAt+1).state,/xuống bến|ra bến/)
     assert.equal(reportFrom(g,6,j.arrival+1000).state,o.work)
     assert.match(reportFrom(g,6,j.back+1000).voice,/mang về/)
     assert.match(reportFrom(g,6,j.back+1000).extra,/sẽ về sau/)
     assert.ok(missionState(j,j.back).returning)
     assert.ok(settleErrand(g,j.end))
     assert.deepEqual(escortPose(b,j.end),prev)
     if(o.cargo)assert.equal(sendKien(g,o.key,o.day,j.end+2500),false)
   }
 }
 assert.equal(seen.size,5)
})
test('medicine, crafted tools and repairs use only recovered stock and survive a slot change',()=>{
 const g=f.start(0,t),day=orders(g,t)[0].day
 assert.ok(sendKien(g,'medicine',day,t))
 const end=g.guard.errand.end
 assert.ok(settleErrand(g,end))
 g.life.rest=90
 assert.ok(useSupplies(g,'medicine',end))
 assert.equal(g.life.rest,100)
 assert.equal(useSupplies(g,'medicine',end),false)
 assert.equal(g.guard.materials.medicine,1)
 assert.ok(sendKien(g,'salvage',day,end))
 const saved=structuredClone(g),due=g.guard.errand.end
 f.restoreMode(g,1,null,end)
 assert.ok(!g.guard.errand&&!g.guard.materials)
 f.restoreMode(g,0,saved,due)
 const before=g.guard.guns
 assert.equal(useSupplies(g,'repair',due),false)
 assert.ok(useSupplies(g,'kit',due))
 assert.equal(useSupplies(g,'kit',due),false)
 assert.ok(useSupplies(g,'repair',due))
 assert.equal(useSupplies(g,'repair',due),false)
 assert.equal(g.guard.guns,before+1)
 assert.equal(g.guard.materials.metal,1)
 assert.equal(g.guard.materials.broken,0)
})

import {sightlines} from './dist/watch-scene.js'
test('every assigned climbing lane is covered by its tower sweep',()=>{
 for(const [s,group] of lanes.entries()){
   const i=postFor(s),tower=towers[i],[lo,hi]=sightlines[i]
   for(const p of group){
     const a=Math.atan2(p.x-tower.x,p.z-tower.z)
     assert.ok(lo<=a&&a<=hi)
   }
 }
})

import {privateBoat,campBoat,cargoLift,rowBoat} from './dist/boats.js'
const outAt=y=>y>flare.top?0:(.9+flare.inset)*((flare.top-y)/(flare.top-floor))**flare.power-flare.inset
test('the boat waits at the pier, the ladder drops only for its climber and both ways match during a cargo delivery',()=>{
 const g=f.start(0,t)
 assert.ok(sendKien(g,'salvage',orders(g,t)[1].day,t))
 const j=g.guard.errand
 assert.ok(pack(g,{1:1},t)&&release(g,t))
 const scene=at=>{
   const p=fieldPose(j,at),actors=[]
   const seat=privateBoat(actors,j,p,at)
   if(p.stage==='boat')rowBoat(actors,p,seat,at)
   else walkingStaff(actors,p,true,at/1000)
   const tender=actors.find(a=>a[0]==='tender')
   assert.equal(actors.filter(a=>a[0]==='minhHull').length,1)
   assert.equal(actors.filter(a=>a[0]==='rifle').length,1)
   assert.ok(actors.every(a=>a.slice(1).every(Number.isFinite)))
   return {p,actors,tender}
 }
 const rest=scene(t)
 assert.deepEqual([rest.tender[1],rest.tender[3]],[jetty.x,jetty.waterZ])
 const hangs=s=>Math.min(...s.actors.filter(a=>a[0]==='rope').map(a=>a[2]-a[6]))
 assert.ok(hangs(rest)>-.1,'nobody can reach the ladder at rest')
 const mid=(j.gateAt+j.footAt)/2
 const lower=scene(mid),raised=scene(j.end-(mid-t))
 assert.deepEqual([lower.p.x,lower.p.y,lower.p.z],[raised.p.x,raised.p.y,raised.p.z])
 assert.ok(lower.p.climbing&&lower.p.y<0&&lower.p.y>jetty.deck)
 assert.ok(Math.abs(hangs(lower)-jetty.deck-.04)<.05,'the ladder reaches the pier')
 assert.ok(hangs(scene(j.arrival))>-.1,'the ladder is up again once the boat has left')
 // The climber stays clear of the rock, the wire and the lower parapet.
 for(let f=0;f<=1;f+=.02){
   const q=fieldPose(j,j.gateAt+f*(j.footAt-j.gateAt-1))
   if(q.y<-.4&&q.y>jetty.deck)assert.ok(q.z-9.4>Math.max(0,outAt(q.y)) +.3,'too close to the crag at '+q.y)
 }
 assert.equal(lower.actors.filter(a=>a[0]==='grip').length,2)
 const water=scene(j.footAt+2500)
 assert.ok(water.p.boat&&water.p.stage==='boat')
 assert.equal(water.actors.filter(a=>a[0]==='raidOar').length,2)
 assert.notDeepEqual(water.actors.filter(a=>a[0]==='raidOar'),scene(j.footAt+2700).actors.filter(a=>a[0]==='raidOar'))
 assert.deepEqual(scene(j.arrival).tender.slice(1,4).filter((_,i)=>i!==1),
   scene(j.back).tender.slice(1,4).filter((_,i)=>i!==1))
 assert.ok(!scene(j.arrival).p.boat)
 const saved=f.migrate(structuredClone(g),mid)
 assert.deepEqual(fieldPose(saved.guard.errand,mid),lower.p)
 const legacy=structuredClone(g)
 const onWater=structuredClone(g)
 const oldLength=[82.87376852212134,89.37631236041149,73.49113537929541,72.52165647708553,120.20175140370041][j.i]
 onWater.guard.errand.distance+=oldLength-j.length
 onWater.guard.errand.length=oldLength
 const at=j.footAt+2500,reloaded=f.migrate(onWater,at).guard.errand
 assert.equal(reloaded.end,j.end)
 assert.equal(reloaded.arrival,j.arrival)
 assert.deepEqual(reloaded.reward,j.reward)
 assert.deepEqual(fieldPose(reloaded,at),fieldPose(j,at))
 delete legacy.guard.errand.byBoat
 legacy.guard.errand.length=79.79744776848787
 legacy.guard.errand.approach.at(-1).z=winch[1]+.25
 const migrated=f.migrate(legacy,mid)
 assert.equal(migrated.guard.errand.end,j.end)
 assert.deepEqual(fieldPose(migrated.guard.errand,mid),lower.p)
 assert.deepEqual(migrated.guard.errand.reward,j.reward)
 assert.deepEqual(migrated.inv,g.inv)
 const out=lower.actors
 cargoLift(out,hoistPose({phase:'pickup'}),false)
 campBoat(out,2,g.drop,mid)
 assert.equal(out.filter(a=>a[0]==='campHull').length,1)
 assert.ok(out.some(a=>a[0]==='supply'&&a[3]===pickup[1]))
 const home=scene(j.end)
 assert.deepEqual([home.tender[1],home.tender[3]],[rest.tender[1],rest.tender[3]])
 assert.ok(hangs(home)>-.1)
})

test('Kiên carries the rifle muzzle down for six idle actions and raises it only for a live intrusion',()=>{
 const g=f.start(0,t),seen=new Set()
 const scene=at=>{
   const p=escortPose(g.guard,at),out=[]
   walkingStaff(out,p,true,(at-t)/1000)
   const rifle=out.filter(o=>o[0]==='rifle')
   assert.equal(rifle.length,1)
   assert.equal(out.filter(o=>o[0]==='grip').length,2)
   return {p,out,angle:rifle[0][8]}
 }
 for(const sec of [1,10,22,35,49,61,74]){
   const at=t+sec*1000,{p,out,angle}=scene(at)
   seen.add(p.action)
   assert.ok(angle<-.4)
   assert.equal(out.some(o=>o[0]==='binoculars'),p.action==='scan')
   assert.equal(out.some(o=>o[0]==='page'),p.action==='notes')
   assert.deepEqual(p,escortPose(structuredClone(g.guard),at))
 }
 assert.equal(seen.size,7)
 const at=t+10000
 g.guard.raid={sector:1,raiders:[{start:at,stop:at+6000,lane:1}]}
 assert.equal(scene(at).p.action,'alert')
 assert.ok(Math.abs(scene(at).angle)<.1)
 assert.match(reportFrom(g,6,at).voice,/cảnh giới/)
 g.guard.raid.raiders[0].hit=at+500
 assert.ok(scene(at+500).angle<-.4)
 assert.equal(scene(at+500).p.action,'scan')
})

import {nextFeed,freeStock,forecast,pickSeed,farmOutlook} from './dist/provisions.js'
function quietFarm(){
 const g=f.start(0,t)
 g.inv.fill(0)
 g.animals.fill(t+20*DAY)
 g.plots.fill(null)
 g.fruit=t+20*DAY
 return g
}
test('Tâm allocates each ration once and protects the only available food for an imminent meal',()=>{
 const g=quietFarm()
 g.animals[0]=g.animals[5]=0
 g.inv[1]=3;g.inv[56]=2
 const original=structuredClone(g)
 const meals=nextFeed(g,t)
 assert.equal(meals.length,2)
 assert.equal(meals.find(m=>m.i===5).food,1)
 assert.equal(meals.find(m=>m.i===0).food,56)
 assert.deepEqual(g,original)
 g.animals[5]=t+6*HOUR
 assert.deepEqual(nextFeed(g,t),[{i:0,food:56}])
 g.inv[56]=0;g.animals[5]=0
 assert.equal(nextFeed(g,t).length,1)
 assert.ok(farmOutlook(g,t).risk.some(r=>r.at===t))
})
test('pending player meals and recipes win even after the steward has started walking',()=>{
 const g=quietFarm()
 g.animals[0]=0;g.inv[1]=4
 enlist(g,t)
 assert.equal(g.steward.key,'feed')
 const arrival=g.steward.steps.find(s=>s.key==='feed').end
 g.life.activity={key:'cook',recipe:6,pending:true}
 assert.equal(freeStock(g)[1],1)
 syncSteward(g,arrival)
 assert.equal(g.steward.skipped,1)
 assert.equal(g.inv[1],4)
 assert.equal(g.animals[0],0)
 g.life.activity={key:'feedHen',id:0,food:1,pending:true}
 assert.equal(freeStock(g)[1],2)
 assert.equal(nextFeed(g,t).length,0)
 g.life.activity=null
 assert.equal(freeStock(g)[1],4)
})
test('Tâm wakes on restock and debits only after actually reaching the hungry herd',()=>{
 const g=quietFarm()
 for(const i of g.plots.keys()){
   f.plant(g,i,23,t)
   f.water(g,i,t)
 }
 g.animals[2]=0
 enlist(g,t)
 assert.equal(g.steward,null)
 assert.ok(g.estate.next>t+2000)
 g.inv[58]=2
 syncSteward(g,t+2000)
 assert.equal(g.steward.key,'feed')
 const end=g.steward.steps.find(step=>step.key==='feed').end
 syncSteward(g,end-1)
 assert.equal(g.inv[58],2)
 assert.equal(g.animals[2],0)
 syncSteward(g,end)
 assert.equal(g.inv[58],0)
 assert.ok(g.animals[2]>end)
})
test('a field is available only from its harvest date, a sowing route counts each future bed once',()=>{
 const g=quietFarm()
 g.animals[0]=t+DAY
 g.inv[23]=3
 f.plant(g,0,1,t)
 f.water(g,0,t)
 assert.equal(pickSeed(g,t,[]),56)
 assert.equal(farmOutlook(g,t).risk[0].at,t+DAY)
 g.plots[0].grown=g.plots[0].duration-HOUR
 assert.equal(farmOutlook(g,t).risk[0].at,t+DAY+36*HOUR)
 const before=structuredClone(g)
 const plan=forecast(g,t,[{key:'sow',crop:1,end:t+5000},{key:'water',crop:1,end:t+7900}])
 assert.equal(plan.projected[1],6)
 assert.deepEqual(g,before)
 assert.match(reportFrom(g,7,t).extra,/tuần tới|thiếu thức ăn|nguyên liệu/)
})
test('ninety days with weekly kitchen withdrawals remain solvent and deterministic on reload',()=>{
 const g=f.start(0,t)
 enlist(g,t)
 let copy=structuredClone(g),short=0
 for(let hours=6;hours<=90*24;hours+=6){
   const at=t+hours*HOUR+600000
   syncSteward(g,at);f.grow(g,at)
   if(hours%168===0||hours===90*24){
     copy=f.migrate(JSON.parse(JSON.stringify(copy)),at)
     f.grow(copy,at)
     assert.deepEqual(copy.inv,g.inv)
     assert.deepEqual(copy.animals,g.animals)
     assert.deepEqual(copy.plots,g.plots)
     if(hours%168===0)for(const id of [1,23,56,58,63]){
       for(const slot of [g,copy])slot.inv[id]=Math.max(0,slot.inv[id]-2)
     }
   }
   for(const i of herds.keys())if(f.animalState(g,i,at).status==='hungry')short++
 }
 assert.ok(short<140,'hungry observations: '+short)
 assert.ok(g.inv.every(n=>n>=0))
 assert.ok([6,7].every(i=>g.inv[i]>0&&g.inv[i]+g.estate.kitchen.spent[i]>=160))
})

import {towerPose} from './dist/watch-scene.js'
test('each lookout changes gestures on an independent clock, with props, day and night calls',()=>{
 for(const night of [false,true]){
   const base=noonVN+(night?9*HOUR:0),g=f.start(0,base),b=g.guard,copy=structuredClone(b)
   const seen=towers.map(()=>new Set())
   assert.equal(new Set(towers.map((_,i)=>towerPose(b,i,base+1000).action)).size,4)
   for(let ms=0;ms<62000;ms+=500){
     const at=base+ms,out=[]
     watchParty(out,g,ms/1000,at)
     assert.equal(out.filter(o=>o[0]==='rifle'&&o[8]<-.4).length,4)
     assert.equal(out.filter(o=>o[0]==='grip').length,12)
     assert.ok(out.every(o=>o.slice(1).every(Number.isFinite)))
     for(const [i,id] of sentries.entries()){
       const p=towerPose(b,i,at),call=reportFrom(g,id,at)
       assert.deepEqual(p,towerPose(copy,i,at))
       seen[i].add(call.state)
       assert.match(call.voice,/Thưa lão đại/)
       const near=key=>out.some(([k,x,y,z])=>k===key&&Math.hypot(x-towers[i].x,z-towers[i].z)<.8)
       assert.equal(near('binoculars'),p.action==='scan'&&p.lift>.025)
       assert.equal(near('page'),p.action==='notes'&&p.lift>.025)
     }
   }
   for(const labels of seen){
     assert.equal(labels.size,8)
     assert.ok(labels.has(night?'Lắng nghe dưới vách':'Che nắng quan sát'))
   }
   assert.deepEqual(b,copy)
 }
})
test('only the assigned active tower aims at live climbers, switching to binoculars without ammo',()=>{
 const g=f.start(0,noonVN),b=g.guard,at=noonVN+3000
 for(const [sector] of sectors.entries()){
   const post=postFor(sector),id=sentries[post],m=b.team[id]
   const r={lane:1,start:at,stop:at+20000}
   b.raid={sector,raiders:[r]}
   const ready=now=>{
     const scene=[]
     watchParty(scene,g,0,now)
     return scene.filter(o=>o[0]==='rifle'&&Math.abs(o[8])<.2)
   }
   b.armory.watch=1
   assert.equal(ready(at-1).length,0)
   const [gun]=ready(at)
   assert.equal(ready(at).length,1)
   assert.ok(Math.hypot(gun[1]-towers[post].x,gun[3]-towers[post].z)<.45)
   assert.equal(reportFrom(g,id,at).state,'Bám mục tiêu')
   b.armory.watch=0
   assert.equal(ready(at).length,0)
   assert.equal(towerPose(b,post,at).action,'track')
   assert.match(reportFrom(g,id,at).voice,/hết đạn.*ống nhòm/)
   b.armory.watch=1
   m.eatingUntil=at+800
   assert.equal(ready(at).length,1)
   assert.equal(onWatch(b,id,at),partner(id))
   assert.equal(reportFrom(g,partner(id),at).state,'Bám mục tiêu')
   assert.equal(ready(at+800).length,1)
   delete m.eatingUntil
   r.hit=at+1000
   assert.equal(ready(r.hit).length,0)
   assert.ok(!reportFrom(g,id,r.hit).state.includes('mục tiêu'))
 }
})

import {dogPose} from './dist/watch-scene.js'
test('both handlers cue all six exercises, replay on reload and keep every lead on the moving hand',()=>{
 const g=f.start(0,noonVN),b=g.guard,copy=structuredClone(b)
 for(const id of handlers){
   const calls=new Set(),seen=new Set()
   for(let lap=0;lap<3;lap++)for(const start of id===3?[6,21]:[10,25]){
     const at=noonVN+(lap*40+start+1.25)*1000,p=patrolPose(b,at,id)
     assert.equal(p.walking,false)
     assert.equal(p.lift,1)
     assert.deepEqual(p,patrolPose(copy,at,id))
     const dogs=[0,1,2].map(i=>dogPose(p,i))
     calls.add(reportFrom(g,id,at).state)
     seen.add(p.action)
     if(p.action==='sit')assert.ok(dogs.every(q=>q.sit===1))
     if(p.action==='scent')assert.deepEqual(dogs.map(q=>q.scent),[0,0,1])
     if(p.action==='whistle')assert.ok(dogs.every(q=>q.wag===1))
     if(p.action==='fan')assert.ok(Math.hypot(dogs[0].x-dogs[1].x,dogs[0].z-dogs[1].z)>.85)
     if(p.action==='gather')assert.ok(Math.abs(dogs[0].d-p.d)<1)
     const out=[]
     watchParty(out,g,1,at)
     const lines=out.filter(o=>o[0]==='lead')
     assert.equal(lines.length,12)
     for(let j=0;j<lines.length;j+=2){
       const grip=lines[j].slice(1,4)
       assert.ok(out.some(o=>o[0]==='grip'&&grip.every((v,i)=>v===o[i+1])))
     }
     const heads=out.filter(o=>o[0]==='houndHead'),n=id===3?0:3
     if(p.action==='scent')assert.ok(heads[n+2][8]<-.6&&heads[n+2][2]<heads[n][2]-.2)
     if(p.action==='sit')assert.ok(out.filter(o=>o[0]==='hound'&&o[8]>.5).length===3)
   }
   assert.equal(calls.size,6)
   assert.equal(seen.size,6)
 }
 assert.deepEqual(b,copy)
})
test('threats interrupt drills, only dispatched dogs drop leads, radio follows interception and return',()=>{
 const g=f.start(0,noonVN),b=g.guard
 const at=noonVN+47000,r={lane:1,start:at-3000,stop:at+9000}
 assert.equal(patrolPose(b,at).action,'sit')
 b.raid={sector:2,raiders:[r]}
 assert.equal(patrolPose(b,at).action,'alert')
 const lines=ms=>{
   const out=[]
   watchParty(out,g,1,ms)
   assert.equal(out.filter(o=>o[0]==='hound').length,6)
   return out.filter(o=>o[0]==='lead').length
 }
 r.responder=3
 assert.equal(lines(r.stop-7201),12)
 assert.equal(lines(r.stop-7200),10)
 assert.match(reportFrom(g,3,r.stop).state,/chặn địch/)
 assert.doesNotMatch(reportFrom(g,5,r.stop).state,/chặn địch/)
 assert.match(reportFrom(g,3,r.stop+3000).state,/trở về/)
 assert.equal(lines(r.stop+10999),10)
 assert.equal(lines(r.stop+11000),12)
 assert.doesNotMatch(reportFrom(g,3,r.stop+11000).state,/trở về/)
})
test('night beams follow the two torch lenses during gestures even with the grid cut',()=>{
 const start=noonVN+9*HOUR,g=f.start(0,start)
 g.power.cut=true
 const initial=JSON.stringify(g)
 for(const sec of [1,7,11,22,26,47,51,62,66,87,91,102,106]){
   const at=start+sec*1000,scene=[],coords=[]
   watchParty(scene,g,sec,at)
   const lenses=scene.filter(o=>o[0]==='torchGlass')
   assert.equal(lenses.length,2)
   eyeFx.guardEffects({puff:(kind,...v)=>kind===eyeFx.dot&&coords.push(v),stroke(){}},{x:0,z:0,sees:()=>true},g,at,scene)
   assert.equal(coords.length,2)
   for(const [i,[,x,y,z,a,s]] of lenses.entries()){
     const [u,v,w]=coords[i],d=.281*s+.012
     assert.ok(Math.hypot(u-x-d*Math.sin(a),v-y,w-z-d*Math.cos(a))<1e-6)
   }
 }
 assert.equal(JSON.stringify(g),initial)
})

test('articulated field crews work with both hands, leave equipment in place and turn smoothly',()=>{
 const g=f.start(0,t),original=structuredClone(g),names=new Set(),gestures=new Set()
 for(let i=0;i<camps.length;i++){
   const start=42000000-(g.guard.seed>>>0)%42000-i*8143
   for(let j=0;j<8;j++){
     const frame=ms=>{
       const e=expedition(g,i,start+j*42000+ms),parts=[]
       drawExpedition(e,(...v)=>parts.push(v),()=>{},true)
       const hands=parts.filter(([name])=>name==='grip')
       assert.equal(hands.length,e.type==='rescue'?4:2)
       assert.ok(parts.some(([name])=>name===parties[i][0].hat))
       names.add(e.title);gestures.add(e.type)
       return {e,parts,hands}
     }
     const early=frame(14800),late=frame(19600)
     assert.notDeepEqual(early.hands,late.hands)
     assert.ok(Math.abs(frame(22999).e.yaw-frame(23000).e.yaw)<.001)
     if(early.e.type==='shelter'){
       const tent=f=>f.parts.find(([name])=>name==='trailTent')
       assert.ok(tent(early).at(-1)<tent(late).at(-1))
     }
   }
 }
 assert.equal(names.size,40)
 assert.ok(gestures.size>=18)
 assert.deepEqual(g,original)
})

import {incident,archiveIncident,settleSignal,stories,interval,actionTime,replyWindow} from './dist/incidents.js'
import {activityAt,fieldRole,drawResident,localWorker} from './dist/camp-scene.js'
import {signalCard,signalClock,signalPanel,signalFor} from './dist/signal-view.js'
const newsAt=Math.floor(t/interval)*interval
test('all twenty archived two-camp signals rotate across every directed pairing without rerolls',()=>{
 for(const seed of [0,31,128,0xfffffffe]){
   const g=f.start(0,newsAt),pairs=new Set(),titles=new Set()
   g.guard.seed=seed
   const before=structuredClone(g)
   let last=-1
   for(let j=0;j<20;j++){
     const time=newsAt+j*interval,e=archiveIncident(g,time)
     assert.notEqual(last,e.lead);last=e.lead
     assert.notEqual(e.lead,e.other)
     assert.equal(e.branches.length,2)
     assert.notDeepEqual(e.branches[0].slice(1,3),e.branches[1].slice(1,3))
     assert.notEqual(e.branches[0][3],e.branches[1][3])
     assert.deepEqual(archiveIncident(before,time),e)
     assert.equal(archiveIncident(g,time+interval-1).title,e.title)
     pairs.add([e.lead,e.other].join());titles.add(e.title)
   }
   assert.equal(pairs.size,20);assert.equal(titles.size,stories.flat().length)
   assert.deepEqual(g,before)
 }
})
test('all 40 archived branches drive visible local jobs, use real meshes and never bill the household',()=>{
 const names=new Set([...JSON.parse(fs.readFileSync('dist/models.json')),...scoutPack.spec,...outfitPack.spec].map(([n])=>n))
 for(let j=0;j<20;j++)for(let choice=0;choice<2;choice++){
   const now=newsAt+j*interval,g=f.start(0,now)
   g.guard.seed=123
   const event=archiveIncident(g,now),expected=structuredClone(g)
   g.life.signal={slot:event.slot,choice,sent:now,reported:false}
   const saved=structuredClone(g)
   archiveIncident(g,now+1000)
   assert.deepEqual(g,saved)
   const at=now+13000,e=incident(g,at)
   assert.equal(e.stage,'work');assert.equal(e.choice,choice)
   const [,info]=signalPanel(e,e.lead,at,false,()=> '')
   for(const i of [e.lead,e.other])assert.ok(info.includes(camps[i].name+' đang '+fieldRole(e,i,at).label.toLowerCase()))
   assert.deepEqual(e,incident(JSON.parse(JSON.stringify(g)),at))
   for(const [i,c] of camps.entries()){
     const role=fieldRole(e,i,at)
     if(![e.lead,e.other].includes(i)){
       assert.equal(role,null);assert.equal(activityAt(g,i,at),campWork(g,i,at).label)
       continue
     }
     assert.equal(role.type,e.branch[i===e.lead?1:2])
     assert.ok(activityAt(g,i,at).includes(role.label))
     const parts=[]
     drawResident(c,groundY(c.x,c.z),role,(name,...v)=>{
       assert.ok(names.has(name),name);assert.ok(v.every(Number.isFinite))
       assert.ok(Math.abs(v[0]-c.x)<2.99&&Math.abs(v[1]-c.z)<2.711,name)
       parts.push(name)
     })
     assert.ok(parts.includes(parties[i][2].hat))
     assert.equal(parts.filter(p=>p==='grip').length,2)
   }
   delete g.life.signal
   assert.deepEqual(g,expected)
 }
})
test('archived answers survive reload, settle once offline and stay in the correct garden',()=>{
 const g=f.start(0,newsAt),e=archiveIncident(g,newsAt)
 const before=structuredClone(g)
 assert.deepEqual(g,before)
 const sent=e.deadline-1
 g.life.signal={slot:e.slot,choice:1,sent,reported:false}
 assert.equal(settleSignal(g,sent+actionTime-1),false)
 const r=f.migrate(JSON.parse(JSON.stringify(g)),sent+actionTime)
 assert.equal(incident(r,sent+actionTime).stage,'done')
 const notes=r.life.journal.length
 assert.equal(settleSignal(r,sent+DAY*3),true)
 assert.equal(settleSignal(r,sent+DAY*4),false)
 assert.equal(r.life.journal.length,notes+1)
 assert.ok(r.life.journal[0][1].includes(e.branches[1][3]))
 assert.equal(r.life.journal[0][0],minuteOf(sent+actionTime))
 f.restoreMode(r,1,null,sent+DAY*4)
 assert.equal(r.life.signal,undefined)
 assert.equal(settleSignal(r,sent+DAY*5),false)
})
test('legacy camp decisions keep running without power, billing, automatic gifts or offline journal spam',()=>{
 const g=f.start(0,newsAt),dark=structuredClone(g)
 dark.power.charge=0;syncPower(dark,newsAt)
 const off=structuredClone(dark),normal=structuredClone(g),choices=new Set()
 for(let j=0;j<650;j++){
   const at=newsAt+j*interval+replyWindow,e=archiveIncident(dark,at)
   assert.deepEqual(e,archiveIncident(g,at));assert.equal(e.stage,'work')
   choices.add(e.choice)
   assert.equal(e.choice,e.sky>=2||e.dark?1:0)
   assert.deepEqual(activityAt(dark,e.lead,at),activityAt(g,e.lead,at))
   assert.equal(settleSignal(dark,at+actionTime),false)
 }
 assert.equal(choices.size,2)
 assert.deepEqual(g,normal);assert.deepEqual(dark,off)
})
test('Map highlights an actual joint watch until it expires and hides it during fighting',()=>{
 const g=f.start(0,newsAt),btn=(label,key)=>'['+key+']'
 assert.ok(incident(g,newsAt).paused)
 const watch=valleyEntry(g.frontier,newsAt,'watch',[0,3],'Canh đường','Hai trại đổi ca.')
 for(const elapsed of [0,actionTime-1,actionTime,replyWindow,interval-1]){
   const at=newsAt+elapsed,e=incident(g,at),clock=signalClock(e,at)
   assert.ok(clock.percent>0&&clock.percent<=100)
   assert.equal(e.title,watch.title)
   assert.ok(signalCard(e).includes(e.title))
   assert.equal(campMap(e).match(/atlasLive/g).length,2)
   assert.equal(camps.filter((_,i)=>signalFor(g,i,at)).length,2)
   for(const cut of [true,false])for(const i of [e.lead,e.other]){
     const [head,info,actions]=signalPanel(e,i,at,cut,btn)
     assert.ok(head.includes(camps[i].name)&&!info.includes('undefined'))
     assert.ok(actions.includes('[signalLook-'+(i===e.lead?e.other:e.lead)+']'))
     assert.ok(actions.includes('[leave]'))
     assert.equal((actions.match(/replySignal/g)||[]).length,0)
   }
 }
 assert.ok(incident(g,newsAt+interval).paused)
 g.frontier.battle={from:2,target:3}
 assert.ok(incident(g,newsAt+1).paused)
})

test('lock and winch repairs use the correct moving parts, and regular workers return after reporting',()=>{
 const g=f.start(0,newsAt),sites=new Set()
 const meshes=(role,i)=>{
   const parts=[]
   drawResident(camps[i],floor,role,(...v)=>parts.push(v))
   assert.ok(parts.every(([, ...nums])=>nums.every(Number.isFinite)))
   return parts
 }
 for(let j=0;j<20;j++){
   const at=newsAt+interval*j,e=archiveIncident(g,at)
   const choice=e.branches.findIndex(b=>b.includes('latch')||b.includes('pulley'))
   if(choice<0)continue
   g.life.signal={slot:e.slot,choice,sent:at,reported:false}
   const branch=e.branches[choice],i=branch.includes('latch')?e.other:e.lead
   const frame=dt=>meshes(fieldRole(incident(g,at+dt),i,at+dt),i)
   const name=branch.includes('latch')?'aidLid':'gear'
   sites.add(name)
   assert.notEqual(frame(3000).find(v=>v[0]===name)[6],frame(21000).find(v=>v[0]===name)[6])
   assert.ok(frame(actionTime+500).some(v=>v[0]===name))
   assert.equal(fieldRole(incident(g,at+actionTime+9000),i,at+actionTime+9000),null)
 }
 assert.equal(sites.size,2)
 for(let i=0;i<5;i++)for(let j=0;j<288;j++){
   const at=newsAt+j*1000,w=localWorker(g,i,at)
   const parts=meshes(w,i)
   assert.equal(w.label,campWork(g,i,at).label)
   assert.ok(parts.some(v=>v[0]===parties[i][2].hat))
   assert.equal(parts.filter(v=>v[0]==='grip').length,2)
 }
})

import {offDuty,canVisit,teaBreak} from './dist/crew.js'
import {member,crewNames} from './dist/watch.js'
test('Đạt keeps the eastern relief shift and old journal entries follow his new name',()=>{
 const g=f.start(0,t),before=structuredClone(member(g.guard,13))
 for(const line of ['Quân · “Lão đại, tôi nghe.”','Minh để phần theo ca · 2 phần ăn cho Dũng, Quân.','Quân ghé nhà chung nghỉ 10 phút.','Quân đã kết thúc giờ trà.','Quân mã trên bàn cờ.'])
   g.life.journal.push([g.life.minutes,line])
 const saved=f.migrate(JSON.parse(JSON.stringify(g)),t)
 assert.equal(callName(partner(5)),'Đạt')
 assert.ok(!crewNames.includes('Quân'))
 assert.match(crewBoard(saved,t),/Đạt/)
 assert.deepEqual(member(saved.guard,13),before)
 const lines=saved.life.journal.slice(-5).map(e=>e[1])
 assert.ok(lines.slice(0,4).every(s=>s.includes('Đạt')))
 assert.equal(lines[4],'Quân mã trên bàn cờ.')
 assert.deepEqual(f.migrate(structuredClone(saved),t).life.journal,saved.life.journal)
})
test('fourteen independent schedules, staggered wash, sleep and leisure, with no retroactive staff hunger',()=>{
 const g=f.start(0,t),b=g.guard
 assert.equal(crewNames.length,14)
 for(const i of roster){
   const at=member(b,i).breakAt+8*HOUR
   const guard=guards.includes(i),nap=guard?guardSleep:8*60000
   assert.equal(offDuty(g,i,at).key,'wash')
   assert.equal(offDuty(g,i,at+nap).key,'sleep')
   member(b,i).fed=at+5*HOUR
   assert.ok(['read','play'].includes(offDuty(g,i,at+(guard?guardWake:110*60000)).key))
   const free=offDuty(g,i,at+(guard?4:2)*HOUR)
   if(i===7)assert.equal(free.key,'standby')
   else assert.equal(free,null)
 }
 delete b.staff
 const old=structuredClone(b.team)
 const copy=f.migrate(g,t+DAY)
 assert.deepEqual(copy.guard.team,old)
 assert.equal(duty(copy.guard,6,t+DAY).active,true)
 assert.equal(duty(copy.guard,7,t+DAY).active,true)
})
test('shared food is explicit, skips a trip and an accepted job and cannot be charged a second time on reload',()=>{
 const g=f.start(0,t),external=structuredClone(g.life.contacts),power=structuredClone(g.power)
 g.inv[10]=2
 assert.deepEqual(rationPlan(g,t,true).needs,[6,7])
 g.guard.errand={};g.steward={};assert.equal(serve(g,10,t,true),false)
 g.guard.errand=null;g.steward=null
 assert.equal(serve(g,10,t,true),2)
 assert.deepEqual(g.life.contacts,external)
 assert.deepEqual(g.power,power)
 assert.match(reportFrom(g,7,t+1).state,/Đang ăn/)
 assert.equal(sendKien(g,'salvage',orders(g,t)[0].day,t),false)
 const copy=f.migrate(structuredClone(g),t+60000)
 assert.equal(copy.inv[10],0)
 assert.equal(offDuty(copy,6,t+60000).key,'eat')
 assert.equal(offDuty(copy,6,t+120000),null)
 assert.equal(serve(copy,10,t+61000,true),false)
 assert.ok(enlist(g,t))
 assert.ok(g.estate.kitchen)
 assert.equal(g.steward,null)
 assert.ok(syncSteward(g,t+120000))
 assert.ok(g.steward)
})
test('a saved tea break keeps coverage and passes the leads to a rested partner without granting joy',()=>{
 const g=f.start(0,t),b=g.guard,joy=g.life.joy
 const dist=patrolDistance(b,t,3)
 assert.ok(teaBreak(g,3,t))
 assert.equal(canVisit(g,5,t),false)
 assert.equal(teaBreak(g,6,t),false)
 assert.equal(onWatch(b,3,t+20000),11)
 assert.ok(Math.abs(patrolDistance(b,t+20000,3)-dist-(20-2.6)*.86)<1e-6)
 assert.equal(g.life.joy,joy)
 assert.ok(teaBreak(g,3,t+20000))
 assert.equal(onWatch(b,3,t+21000),3)
 assert.ok(Math.abs(patrolDistance(b,t+21000,3)-dist-(21-2.6)*.86)<1e-6)
 b.raid={};assert.equal(canVisit(g,0,t+30000),false);b.raid=null
 b.relief[3].fed=t
 assert.equal(canVisit(g,3,t+30000),false)
})

import {lodge,mill,atLodge,atMill} from './dist/yard-plan.js'
import {houseBase,lodgeBase} from './dist/warehouse.js'
import {sitDown} from './dist/crew.js'
import {roomActors,furnish} from './dist/quarters.js'
const exteriorPack=unpackStore(gunzipSync(fs.readFileSync('dist/bunkhouse.bin.gz')),houseBase)
test('green lodge and mill have distinct paths, doors and packed vertices',()=>{
 const store=unpackStore(gunzipSync(fs.readFileSync('dist/warehouse.bin.gz')))
 assert.ok(storeBase+store.data.length<=houseBase&&houseBase+exteriorPack.data.length<=hydroBase)
 assert.ok(atLodge(lodge.x,lodge.z)&&atMill(mill.x,mill.z))
 assert.ok(!atLodge(lodge.x,lodge.step)&&!atMill(lodge.x,lodge.z))
 for(let z=-2.25;z>=-5.75;z-=.25)assert.ok(!atLodge(2,z)&&!atMill(2,z))
 for(let x=2;x<mill.x;x+=.25)assert.ok(!atLodge(x,mill.work)&&!atMill(x,mill.work))
})
const roomPack=unpackStore(gunzipSync(fs.readFileSync('dist/quarters.bin.gz')),lodgeBase)
test('furnished annex stays within the existing memory map and animates all fourteen real diners in shifts and Minh',()=>{
 const names=new Set([...JSON.parse(fs.readFileSync('dist/models.json')),...roomPack.spec,...exteriorPack.spec].map(([id])=>id))
 for(const [file,base] of [['household',householdBase],['watch',watchBase]]){
   for(const [name] of unpackStore(gunzipSync(fs.readFileSync('dist/'+file+'.bin.gz')),base).spec)names.add(name)
 }
 assert.ok(gunzipSync(fs.readFileSync('dist/village.bin.gz')).length+65536<=lodgeBase)
 assert.ok(roomPack.data.length+lodgeBase<=4390000)
 const check=([mesh,...args])=>{assert.ok(names.has(mesh),mesh);assert.ok(args.every(Number.isFinite))}
 furnish((...args)=>check(args.slice(0,8)))
 const g=f.start(0,t),at=t+9*HOUR
 g.inv[13]=15
 assert.ok(sitDown(g,13,at))
 assert.equal(g.inv[13],0)
 assert.equal(sitDown(g,13,at),false)
 const actors=[],seats=roomActors(actors,g,1,at+1000)
 assert.equal(seats.length,8)
 assert.equal(new Set(seats.map(p=>p.x+','+p.z)).size,seats.length)
 assert.deepEqual(seats.filter(p=>p.key==='eat').map(p=>p.i),[0,11,7])
 assert.equal(actors.filter(p=>p[0]==='dish13').length,4)
 assert.equal(actors.filter(p=>p[0]==='grip').length,6)
 for(const hand of ['minhGripL','minhGripR'])assert.equal(actors.filter(p=>p[0]===hand).length,1)
 for(const i of roster){
   const end=member(g.guard,i).eatingUntil
   assert.equal(offDuty(g,i,end-1).meal,13)
   assert.equal(offDuty(g,i,end-1).key,'eat')
   assert.notEqual(offDuty(g,i,end)?.key,'eat')
 }
 actors.forEach(check)
 const outside=[]
 watchParty(outside,g,1,at+1000)
 assert.equal(outside.filter(p=>p[0].startsWith('ranger')).length,6)
 assert.equal(outside.filter(p=>p[0]==='hound').length,6)
 for(let min=0;min<960;min+=6){
   const out=[]
   roomActors(out,g,min,at+min*60000)
   out.forEach(check)
 }
})
test('coffee and supper keep their own stocks, timers and once-only benefits on reload',()=>{
 const g=f.start(0,t)
 g.inv[7]=2;g.inv[10]=1
 const before=structuredClone(g)
 assert.equal(sitDown(g,10,t),false)
 assert.deepEqual(g,before)
 assert.ok(sitDown(g,'coffee',t))
 const copy=f.migrate(structuredClone(g),t+1000)
 assert.equal(copy.inv[7],1)
 const out=[];roomActors(out,copy,1,t+1000)
 assert.equal(out.filter(p=>p[0]==='coffee').length,1)
 assert.equal(sitDown(copy,'coffee',t+50000),false)
 copy.inv[10]=3
 assert.ok(sitDown(copy,10,t+50000))
 assert.equal(copy.inv[10],0)
 assert.equal(Math.round(copy.life.hunger),99)
 assert.equal(copy.inv[7],1)
 assert.deepEqual(g.life.contacts,copy.life.contacts)
})

import {nextWatch,replacement} from './dist/crew.js'
test('rotations keep four sentries and two handlers on duty across 30 days without provisions, visits, meals and long absences',()=>{
 const g=f.start(0,t),b=g.guard
 const verify=(slot,time)=>{
   const {posts,patrols}=coverage(slot.guard,time)
   assert.deepEqual(posts.map(slotOf),sentries,'tower at '+time)
   assert.deepEqual(patrols.map(slotOf),handlers,'patrol at '+time)
   assert.equal(guards.filter(i=>duty(slot.guard,i,time).active).length,6)
   for(const i of [...posts,...patrols]){
     assert.equal(offDuty(slot,i,time),null)
     assert.equal(duty(slot.guard,nextWatch(slot,i,time),time).active,true)
   }
   for(const i of [...posts,...patrols]){
     assert.equal(replacement(slot,partner(i),time),i)
     assert.ok(offDuty(slot,partner(i),time))
   }
 }
 for(let h=0;h<=30*24;h++){
   const at=t+h*HOUR
   for(const delta of [-1,0,1,37*60000,59*60000])if(at+delta>=t)verify(g,at+delta)
 }
 const at=t+30*DAY+8765
 assert.ok(handlers.some(i=>walked(b,at+1000,i)-walked(b,at,i)===1000))
 const stock=structuredClone(g.inv)
 const loaded=f.migrate(structuredClone(g),at)
 verify(loaded,at)
 assert.deepEqual(loaded.inv,stock)
 for(let k=0;k<480;k++){
   const q=f.start(0,t),now=t+DAY+k*60000+125
   for(const i of guards)member(q.guard,i).fed=now+30*60000
   const guest=guards.find(i=>canVisit(q,i,now))
   if(k%3!==2&&guest!=null)assert.ok(teaBreak(q,guest,now))
   q.inv[10]=16
   assert.equal(serve(q,10,now,true),14)
   assert.equal(serve(q,10,now,true),false)
   const points=new Set([now])
   for(const i of roster){
     const m=member(q.guard,i)
     for(const at of [m.mealAt,m.eatingUntil,m.visitUntil,duty(q.guard,i,now).next]){
       if(!at)continue
       points.add(at);if(at>now)points.add(at-1)
     }
   }
   for(const at of points)verify(q,at)
   assert.equal(q.inv[10],2)
 }
})
test('legacy overlapping rest and simultaneous dinner saves retain paid meals and resume patrol without waiting for food',()=>{
 const g=f.start(0,t),at=t+DAY
 delete g.guard.rotation
 for(const m of g.guard.team)Object.assign(m,{breakAt:t+HOUR,fed:at+2*HOUR,eatingUntil:at+90000,dining:true,meal:10})
 const copy=f.migrate(structuredClone(g),at)
 const again=f.migrate(structuredClone(copy),at)
 assert.deepEqual(again.guard.team,copy.guard.team)
 assert.deepEqual(again.inv,g.inv)
 for(const i of [...sentries,...handlers]){
   const m=copy.guard.team[i]
   assert.equal(m.eatingUntil-m.mealAt,90000)
   const {posts,patrols}=coverage(copy.guard,m.mealAt)
   assert.ok(posts.length===4&&patrols.length===2)
 }
})

import {provisions} from './dist/mess.js'
function hungryWatch(){
 const g=quietFarm()
 delete g.starterMeals // Simulate an exhausted opening reserve.
 for(const m of g.guard.team)m.fed=t
 g.inv[10]=7
 return g
}
test('automatic catering protects Minh and the herd, including pending recipes, without a permission switch',()=>{
 const g=hungryWatch()
 g.inv[0]=50;g.inv[7]=10;g.inv[8]=5;g.inv[13]=3
 g.guard.team[5].fed=t-1
 g.life.activity={key:'cook',recipe:5,pending:true}
 g.inv[10]=1
 assert.deepEqual(provisions(g,t).dishes,[{id:13,count:2},{id:8,count:1}])
 enlist(g,t)
 assert.equal(g.estate.care.enabled,undefined)
 assert.equal(g.estate.care.served,3)
 assert.equal(g.guard.team[5].meal,13)
 assert.equal(provisions(g,t).missing,3)
 assert.deepEqual([0,7,8,10,13].map(i=>g.inv[i]),[50,10,4,1,1])
 g.life.activity=null
 setAutomatic(g,false,t)
 syncSteward(g,t+10*60000)
 assert.equal(g.estate.care.served,6)
 assert.equal(g.inv[8],1)
 f.migrate(g,t+10*60000)
 assert.equal(g.estate.care.served,6)
})
test('an old disabled kitchen and a pending Tâm delivery migrate once, without backdating meals',()=>{
 const g=hungryWatch()
 g.estate={enabled:false,next:t,care:{enabled:false,served:5,cleaned:2}}
 g.steward={key:'supper',care:true}
 const at=t+1000
 f.migrate(g,at)
 assert.equal(g.estate.care.served,11)
 assert.equal(g.estate.care.cleaned,2)
 assert.equal(g.inv[10],1)
 assert.notEqual(g.steward?.key,'supper')
 assert.equal(g.estate.kitchen.cooked,0)
 assert.deepEqual(g.estate.kitchen.stores,{})
 g.fruit=0
 assert.ok(orderSteward(g,{key:'fruit'},at))
 syncSteward(g,g.steward.end)
 assert.equal(g.inv[8],3)
 assert.equal(g.estate.care.served,11)
})
test('Tâm waits only in the lodge, leaves at its door and walks back even after cancellation',()=>{
 const g=f.start(0,t)
 enlist(g,t);setAutomatic(g,false,t)
 const idle=(game,now)=>{
   assert.equal(stewardPose(game,now).room,true)
   assert.equal(offDuty(game,7,now).key,'standby')
   const people=roomActors([],game,1,now)
   assert.deepEqual(people.filter(s=>s.i===7).map(s=>s.key),['standby'])
   assert.match(reportFrom(game,7,now).voice,/Nhà chung/)
 }
 idle(g,t)
 assert.ok(orderSteward(g,{key:'reap'},t))
 const first=g.steward.steps[0]
 assert.equal(first.x,lodge.x)
 assert.ok(Math.abs(first.z-lodge.door)<.12)
 assert.ok(!roomActors([],g,1,first.end).some(s=>s.i===7))
 for(const stop of [false,true]){
   const game=structuredClone(g)
   if(stop)cancelOrder(game,first.end+100)
   const last=game.steward.steps.at(-1)
   assert.equal(last.u,first.x)
   assert.equal(last.v,first.z)
   syncSteward(game,last.end)
   idle(game,last.end)
   f.migrate(game,last.end)
   assert.ok(game.estate.enabled)
   if(game.steward)assert.deepEqual([game.steward.steps[0].x,game.steward.steps[0].z],[first.x,first.z])
   else idle(game,last.end)
 }
})
test('Tâm still brings clean linen between shifts, independently of the kitchen',()=>{
 const g=f.start(0,t)
 enlist(g,t);setAutomatic(g,false,t)
 syncSteward(g,t+2*HOUR)
 assert.equal(g.steward.key,'linen')
 const tray=g.steward.steps.find(s=>s.room)
 const seats=roomActors([],g,2,tray.start+10)
 assert.ok(seats.some(s=>s.i===7&&s.key==='linen'))
 syncSteward(g,t+2*HOUR+30000)
 const out=[],at=t+2*HOUR+30000
 roomActors(out,g,3,at)
 const ready=Array.from({length:6},(_,slot)=>offDuty(g,partner(onWatch(g.guard,slot,at)),at))
 assert.equal(out.filter(([id])=>id.startsWith('quilt')).length,9+ready.filter(p=>!['sleep','wash'].includes(p.key)).length)
 assert.ok(out.every(([, ...args])=>args.every(Number.isFinite)))
 assert.equal(g.estate.care.cleaned,1)
 syncSteward(g,t+5*HOUR+30000)
 assert.equal(g.estate.care.cleaned,2)
 assert.ok(g.estate.kitchen.cooked>0)
})
test('Mai uses real power and an exclusive paid pot, never displacing manual work, duplicating it or waking Minh',()=>{
 const g=f.start(0,t)
 beginActivity(g,'sleep',{inside:true},t)
 enlist(g,t)
 const at=Date.UTC(2023,10,15,6-7,40)
 syncSteward(g,at)
 const k=g.estate.kitchen,{id,machine,due}=k.pot,job=g.queues[machine][0]
 assert.equal(minuteOf(due)%1440,7*60)
 assert.equal(job.id,id)
 assert.ok(job.chef)
 assert.equal(k.stores[52],2)
 const before=structuredClone(g)
 g.power.charge=0
 syncSteward(g,job.end)
 assert.ok(job.end>before.queues[machine][0].end)
 assert.equal(g.life.activity.key,'sleep')
 assert.equal(f.collect(before,job.end,machine),false)
 syncSteward(g,due-1)
 assert.ok(!k.plate)
 syncSteward(g,due+HOUR*2)
 assert.equal(k.plate.id,id)
 assert.equal(k.cooked,1)
 assert.equal(g.life.activity.key,'sleep')
 assert.ok(g.power.used>0)
 const saved=structuredClone(k)
 f.migrate(g,due+HOUR*2)
 assert.deepEqual(k,saved)
})
test('a week offline gives the same meals, cleanings, patrols, raids and stocks as live play',()=>{
 const live=hungryWatch()
 live.inv[10]=200;live.inv[6]=20;live.inv[7]=20
 enlist(live,t)
 const copy=JSON.parse(JSON.stringify(live))
 const end=t+7*DAY+60000
 for(let now=t;now<end;now+=7*60000){
   syncSteward(live,now);syncGuard(live,now)
   const {posts,patrols}=coverage(live.guard,now)
   assert.ok(posts.length===4&&patrols.length===2)
 }
 syncSteward(live,end);syncGuard(live,end)
 f.migrate(copy,end)
 assert.deepEqual(copy.estate.care,live.estate.care)
 assert.deepEqual(copy.estate.kitchen,live.estate.kitchen)
 assert.deepEqual(copy.inv,live.inv)
 assert.deepEqual(copy.guard,live.guard)
 assert.ok(copy.estate.care.served>100&&copy.estate.care.cleaned>60)
 assert.equal(copy.estate.kitchen.cooked,21)
 assert.ok(copy.estate.kitchen.recent.length>10)
})

import {patrolCamera} from './dist/watch-scene.js'
test('patrol framing keeps both handlers and all three dogs clear of the controls through turns',()=>{
 const b=f.start(0,t).guard
 for(const [w,h,bottom] of [[320,640,172],[390,844,172],[640,320,134],[1060,655,122]]){
   for(const i of handlers){
     for(let ms=0;ms<240000;ms+=125){
       const now=t+ms,p=patrolPose(b,now,i)
       const {x,z,yaw,pitch,unit}=patrolCamera(b,now,i,w,h)
       const team=[p,...[0,1,2].map(k=>dogPose(p,k))]
       for(const q of team){
         const dx=q.x-x,dz=q.z-z
         const u=w/2+unit*(dx*Math.cos(yaw)-dz*Math.sin(yaw))
         const edge=h/2+unit*(Math.sin(pitch)*(dx*Math.sin(yaw)+dz*Math.cos(yaw))+.4*Math.cos(pitch))
         assert.ok(u>.4*unit&&u<w-.4*unit&&edge<h-bottom&&edge>(q===p?1.85:1)*unit*Math.cos(pitch),
          [w,h,i,ms,u,edge,unit].join(' '))
       }
     }
   }
 }
})

test('one handover every forty minutes, four hours per partner, no duplicated bodies, beds, chairs or leads',()=>{
 const g=f.start(0,t),b=g.guard,shift=4*HOUR
 const ids=now=>{
   const crew=coverage(b,now)
   return [...crew.posts,...crew.patrols]
 }
 const start=ids(t)
 for(let k=1;k<=36;k++){
   const at=t+k*40*60000
   const before=ids(at-1),after=ids(at)
   assert.equal(before.filter((id,j)=>id!==after[j]).length,1)
   assert.deepEqual(ids(at+shift),after.map(partner))
   if(k%12===0)assert.deepEqual(after,start)
   for(const now of [at-1,at,at+8*60000,at+guardSleep,at+guardWake]){
     const roster=ids(now),outside=[],inside=[]
     watchParty(outside,g,1,now)
     assert.deepEqual(outside.filter(([mesh])=>mesh.startsWith('ranger')).map(([name])=>name),roster.map(uniform))
     for(const [mesh,n] of [['rifle',4],['hound',6],['lead',12],['sidearm',2]]){
       assert.equal(outside.filter(([id])=>mesh===id).length,n)
     }
     const seats=roomActors(inside,g,1,now)
     assert.equal(new Set(seats.map(s=>s.x+','+s.z)).size,seats.length)
     for(const i of guards){
       assert.equal(seats.filter(s=>s.i===i).length,roster.includes(i)?0:1)
       const state=reportFrom(g,i,now,false)
       assert.equal(state.voice.startsWith('Thưa lão đại'),true)
       if(roster.includes(i))assert.doesNotMatch(state.state,/Nghỉ ca|Ngủ|Tắm|Chưa nhận ca/)
     }
   }
 }
})
test('a version-one roster recruits six once, preserving old dog distance, in-flight meals, power and inventory',()=>{
 const g=f.start(0,t),b=g.guard,at=t+11*HOUR
 delete b.relievedAt;delete b.relief;delete b.routes
 b.rotation=1;b.next=at+DAY
 for(const [i,h] of [2,4,6,8,8,4].entries())b.team[i].breakAt=t+h*HOUR
 Object.assign(b.team[3],{walked:4532,walkFrom:at-1850})
 Object.assign(b.team[1],{meal:10,beforeMeal:at-5000,fed:at+6*HOUR,mealAt:at-1000,eatingUntil:at+119000,dining:true})
 const old=structuredClone(g),stock=g.inv.slice(),paid={...b.team[1]}
 const copy=f.migrate(structuredClone(g),at)
 assert.equal(copy.guard.relief.length,6)
 assert.equal(copy.guard.relief.every(m=>m.joined===at),true)
 assert.equal(walked(copy.guard,at,3),6382)
 assert.equal(walked(copy.guard,at+2000,3),8382)
 assert.equal(onWatch(copy.guard,1,at),9)
 assert.equal(offDuty(copy,1,at).key,'eat')
 assert.equal(copy.guard.team[1].eatingUntil,paid.eatingUntil)
 assert.equal(copy.guard.team[1].fed,paid.fed)
 assert.deepEqual(copy.inv,stock)
 syncGuard(old,at);syncPower(old,at)
 assert.deepEqual(copy.power,old.power)
 assert.deepEqual(copy.guard.stops,old.guard.stops)
 assert.deepEqual(copy.guard.armory,old.guard.armory)
 const again=f.migrate(JSON.parse(JSON.stringify(copy)),at)
 assert.deepEqual(again.guard,copy.guard)
 assert.deepEqual(again.inv,stock)
})
test('Mai serves twelve guards, including sleepers, in turns without spending a second portion on reload',()=>{
 const g=hungryWatch()
 for(const m of g.guard.relief)m.fed=t
 g.inv[10]=13
 const staff=structuredClone(g.guard.staff)
 enlist(g,t)
 syncSteward(g,t+30000)
 assert.equal(g.estate.care.served,12)
 assert.equal(g.inv[10],1)
 assert.deepEqual(g.guard.staff,staff)
 for(const i of guards){
   const m=member(g.guard,i)
   assert.equal(m.meal,10)
   assert.ok(m.mealAt>=t&&m.mealAt<t+3*HOUR)
   for(const at of [m.mealAt,m.eatingUntil-1]){
     assert.equal(onWatch(g.guard,slotOf(i),at),partner(i))
     assert.ok(duty(g.guard,partner(i),at).active)
     assert.equal(offDuty(g,i,at).key,'eat')
     const seats=roomActors([],g,1,at)
     assert.equal(seats.filter(s=>s.i===i&&s.key==='eat').length,1)
     assert.ok(!seats.some(s=>s.i===partner(i)))
   }
 }
 const save=f.migrate(structuredClone(g),t+3*HOUR+10*60000)
 assert.equal(save.inv[10],1)
 assert.equal(save.estate.care.served,14)
 assert.ok(save.guard.staff.every(m=>m.meal!=null))
})
test('relief dog handlers respond on their own routes, using their own food status',()=>{
 const g=f.start(0,t),b=g.guard,at=t+4*HOUR+60000
 b.armory.watch=0;b.next=at;g.power.defense=false
 b.team[3].fed=b.team[5].fed=t
 assert.deepEqual(coverage(b,at).patrols,[11,13])
 tickGuard(g,at,()=>.98)
 const {raiders}=b.raid
 tickGuard(g,at+90000,()=>.98)
 const intercepted=raiders.filter(r=>r.lane)
 assert.equal(intercepted.length,2)
 assert.deepEqual(intercepted.map(r=>r.responder),handlers)
 assert.ok(intercepted.every(r=>r.result==='dogs'))
})

import {crewBoard} from './dist/crew-board.js'
import {roleOf} from './dist/watch.js'
test('the lodge board names Minh and every household member, tracks handovers and costs nothing',()=>{
 const g=f.start(0,t)
 const roles=['Gác Tây','Gác Đông Nam','Gác Tây Nam','Tuần chó 1','Gác Đông Bắc','Tuần chó 2','Vệ sĩ','Quản gia']
 for(const i of roster)assert.equal(roleOf(i),roles[slotOf(i)])
 const check=now=>{
   const before=structuredClone(g)
   const html=crewBoard(g,now)
   assert.deepEqual(g,before)
   assert.ok(html.includes('Minh · Lão đại'))
   for(const i of [6,7])assert.ok(html.includes(callName(i)+' · '+roleOf(i)))
   const cards=html.split('<section class="postPair">').slice(1)
   const slots=[...sentries,...handlers]
   assert.equal(cards.length,slots.length)
   for(const [k,slot] of slots.entries()){
     const id=onWatch(g.guard,slot,now),back=partner(id)
     const at=clockText(minuteOf(duty(g.guard,id,now).next))
     assert.ok(cards[k].includes('<strong>'+callName(id)+'</strong><span>Đang trực</span>'))
     assert.ok(cards[k].includes('<strong>'+callName(back)+'</strong><span>Thay lúc '+at+'</span>'))
   }
 }
 for(let k=0;k<=12;k++)check(t+k*40*60000)
 const visitor=guards.find(i=>canVisit(g,i,t))
 assert.ok(teaBreak(g,visitor,t))
 check(t+1000);check(t+600000)
})

import {roomSpace,roomTags,tagAt} from './dist/quarters.js'
test('every bunkhouse label fits and both lines select its owner across opposite shifts and small screens',()=>{
 const g=f.start(0,t)
 const seen=new Set()
 for(const [w,h] of [[320,568],[390,844],[568,320],[640,320],[844,390],[1024,768]]){
   const {side,bottom,top}=roomSpace(w,h)
   const fit=Math.min((w-14-side)/16.96,(h-bottom-top)/9.46),pitch=.858,yaw=.06
   const project=(x,y,z)=>[(w-side)/2+fit*(Math.cos(yaw)*(x-2.63)-Math.sin(yaw)*(z+.873)),
     (h-bottom+top)/2+fit*(Math.sin(pitch)*(Math.sin(yaw)*(x-2.63)+Math.cos(yaw)*(z+.873))+Math.cos(pitch)*(.4-y))]
   for(let k=0;k<480;k+=4){
     const seats=roomActors([],g,1,t+k*60000)
     const tags=roomTags(project,fit,seats,w,h)
     assert.equal(tags.length,seats.length+1)
     for(const tag of tags){
       const {i,name,role,x,y,width}=tag
       seen.add(i)
       assert.equal(name.split(' · ')[0],i===-1?'Minh':callName(i))
       assert.equal(role,i===-1?'Lão đại':roleOf(i))
       assert.ok(x>=0&&y>=0&&x+width<=w-side&&y+34<=h-bottom)
       for(const dy of [12,28])assert.equal(tagAt(tags,x+width/2,y+dy),i)
       assert.ok(tags.every(q=>q===tag||x>=q.x+q.width||x+width<=q.x||Math.abs(y-q.y)>=34))
     }
   }
 }
 assert.deepEqual(seen,new Set([-1,...roster]))
})

import {chefId,chefShift,privateRoom,privateActor,kitchenActor,roomStatus,suite,inSuite,serveActor} from './dist/chef.js'
import {householdRadio} from './dist/intercom.js'
test('Mai has a permanent private room inside the lodge, with separate reading and cooking poses',()=>{
 const g=f.start(0,noonVN)
 assert.ok(!roster.includes(chefId))
 assert.equal(new Set(householdRadio.map(callName)).size,15)
 assert.match(crewBoard(g,noonVN),/Mai · Đầu bếp.*phòng riêng ở Nhà chung/)
 assert.equal(reportFrom(g,chefId,noonVN).extra,'')
 assert.match(reportFrom(g,chefId,noonVN).voice,/lão đại/)
 for(const [h,m,shift] of [[5,0,'private'],[5,20,'kitchen'],[21,30,'read'],[21,40,'private'],[22,0,'sleep'],[3,0,'sleep']]){
   const at=Date.UTC(2026,11,28,h-7,m)
   assert.equal(chefShift(at),shift)
   const out=[]
   kitchenActor(out,g,1,at)
   assert.equal(out.some(x=>x[0]==='chef'),shift==='kitchen')
 }
 const room=[],person=[]
 privateRoom((...a)=>room.push(a))
 assert.equal(room.filter(x=>x[0]==='crewBed').length,1)
 privateActor(person,1,noonVN+9.5*HOUR)
 const pack=unpackStore(gunzipSync(fs.readFileSync('dist/household.bin.gz')),householdBase).spec
 for(const key of ['chef','maiWardrobe','maiVanity']){
   assert.ok(pack.some(x=>x[0]===key))
   assert.ok([...room,...person].some(x=>x[0]===key))
 }
 assert.ok(person.some(x=>x[0]==='novel'))
})

import {orderDish,choices,storePlate,setService,serviceTime} from './dist/kitchen.js'
test('Minh orders from stock, watches Mai carry the food and chooses when to eat a saved plate',()=>{
 const at=noonVN+2*HOUR,g=f.start(0,at)
 enlist(g,at)
 const now=at+10*60000
 syncSteward(g,now)
 const k=g.estate.kitchen
 assert.ok(!k.plate&&!k.pot)
 const options=choices(g)
 assert.ok(options.length>=4)
 const id=options[0],before=g.inv[id],rice=k.stores[52]
 assert.ok(orderDish(g,id,now))
 assert.equal(orderDish(g,id,now),false)
 assert.equal(k.stores[52],rice-1)
 const job=g.queues[k.pot.machine][0]
 assert.equal(job.chef,true)
 assert.equal(f.collect(g,job.end,k.pot.machine),false)
 syncSteward(g,job.end)
 assert.equal(k.pot.ready,true)
 const due=k.pot.due
 const poses=[]
 for(const ms of [7200,4100,500]){
   const out=[]
   kitchenActor(out,g,1,g.estate.kitchen.pot.due-ms)
   assert.equal(out.filter(x=>x[0]==='grip').length,2)
   assert.ok(out.some(x=>x[0]==='dish'+id))
   poses.push(out.find(x=>x[0]==='chef')[3])
 }
 assert.ok(poses[2]>poses[1]&&poses[1]>poses[0])
 syncSteward(g,due)
 assert.equal(k.plate.id,id)
 assert.equal(g.life.activity,null)
 assert.equal(g.inv[id],before)
 const plateAt=k.plate.at
 assert.ok(planWork(g,'eat',{inside:true,id,name:f.items[id][0],plateAt},due))
 assert.equal(storePlate(g,plateAt),false)
 const saved=f.migrate(structuredClone(g),due+1000)
 advanceWork(saved,true,due+1100)
 advanceWork(saved,true,due+2200)
 assert.equal(saved.life.activity.key,'eat')
 assert.ok(!saved.estate.kitchen.plate)
 assert.equal(saved.inv[id],before)
 stopActivity(saved,due+3000)
 saved.life.hunger=10
 assert.equal(beginActivity(saved,'eat',{id,name:'món cũ',plateAt},due+3100),false)
 assert.ok(storePlate(g,plateAt)===false)
 stopActivity(g,due+3100)
 assert.ok(storePlate(g,plateAt))
 assert.equal(storePlate(g,plateAt),false)
 assert.equal(g.inv[id],before+1)
})
test('the roster shows Mai serving a real portion in one room only, without taking Tâm’s bunk',()=>{
 const g=hungryWatch(),at=noonVN
 for(const m of g.guard.team)m.fed=at
 g.guard.watchStart=at
 enlist(g,at)
 const out=[],kitchen=[]
 const seats=roomActors(out,g,1,at+14000)
 kitchenActor(kitchen,g,1,at+14000)
 assert.equal(seats.filter(p=>p.i===chefId&&p.key==='supper').length,1)
 assert.equal(out.filter(x=>x[0]==='chef').length,1)
 assert.equal(out.filter(x=>x[0]==='dish10').length,1+seats.filter(p=>p.key==='eat').length)
 assert.ok(!kitchen.some(x=>x[0]==='chef'||x[0]==='maiAsleep'))
})

test('the cabin fits between the mobile controls with only the cabinet label below its floor',()=>{
 for(const [w,h] of [[320,568],[375,667],[390,844],[430,932],[568,320],[720,360],[844,390]]){
   const unit=Math.max(w/48,Math.min(h/(h<560?14.43:12.889),w/15.46))
   const {x,z,yaw,pitch,zoom}=houseView(w,h,unit)
   const y=(a,b,c)=>h/2+unit*zoom*(Math.sin(pitch)*((a-x)*Math.sin(yaw)+(c-z)*Math.cos(yaw))+Math.cos(pitch)*(.4-b))
   const u=(a,c)=>w/2+unit*zoom*((a-x)*Math.cos(yaw)-(c-z)*Math.sin(yaw))
   const bottom=h-(h>w?179:81)
   assert.ok(u(-6,4)>0&&u(6,-4)<w)
   assert.ok(y(-6,3.25,-4)>(h>w?170:42))
   assert.ok(y(cabinet.x,0,cabinet.z+.78)+44<bottom,w+'×'+h)
 }
})
test('Mai closes only the partition and sleeps on her own pillow across midnight and reload',()=>{
 const midnight=noonVN+12*HOUR,game=f.start(0,noonVN)
 const room=[]
 privateRoom((...item)=>room.push(item))
 const [,bedX,bedZ]=room.find(([key])=>key==='crewBed')
 for(const [key,x,z] of room)assert.ok(inSuite(x,z),key)
 for(const name of ['maiJamb','maiDoor','maiAsleep'])assert.ok(exteriorPack.spec.some(([k])=>k===name))
 const lodge=[];furnish((...entry)=>lodge.push(entry))
 assert.ok(lodge.some(([k,x,z])=>k==='maiJamb'&&x===suite.doorX&&z===suite.doorZ))
 assert.equal(lodge.filter(([k])=>k==='crewBed').length,9)
 for(const [m,phase] of [[-151,'kitchen'],[-150,'read'],[-141,'read'],[-140,'private'],[-121,'private'],[-120,'sleep'],[-1,'sleep'],[0,'sleep'],[299,'sleep'],[300,'private'],[319,'private'],[320,'kitchen']]){
   const now=midnight+m*60000,out=[],reloaded=[]
   assert.equal(chefShift(now),phase)
   const shut=phase==='sleep'||phase==='private'
   privateActor(out,1,now)
   const door=out.find(([key])=>key==='maiDoor')
   assert.equal(door[3]===suite.doorZ,shut)
   assert.ok(roomStatus(now).startsWith(shut?'Cửa đóng':'Cửa mở'))
   assert.equal(out.some(o=>o[0]==='novel'),phase==='read')
   const sleeping=out.find(o=>o[0]==='maiAsleep')
   assert.equal(!!sleeping,phase==='sleep')
   if(sleeping){
     assert.equal(sleeping[1],bedX)
     assert.ok(Math.abs(sleeping[3]-bedZ+.648*1.22)<.19)
     assert.ok(out.find(o=>o[0]==='quilt1')[6]>2)
   }
   const saved=f.migrate(JSON.parse(JSON.stringify(game)),now)
   privateActor(reloaded,1,now)
   kitchenActor(out,game,1,now)
   kitchenActor(reloaded,saved,1,now)
   const heads=actors=>actors.filter(([key])=>key==='chef'||key==='maiAsleep')
   if(phase!=='kitchen')assert.deepEqual(heads(out),heads(reloaded))
 }
})
test('one Mai over a full day, with Tâm always assigned to his own bunk in the lodge',()=>{
 const g=f.start(0,noonVN),before=structuredClone(g)
 let naps=0
 for(let min=0;min<1440;min+=5){
   const now=noonVN+min*60000,home=[],lodge=[]
   kitchenActor(home,g,min,now)
   const seats=roomActors(lodge,g,min,now)
   const faces=[...home,...lodge].filter(([name])=>name==='chef'||name==='maiAsleep')
   assert.equal(faces.length,1,'minute '+min)
   const resting=chefShift(now)!=='kitchen'
   if(resting)assert.ok(lodge.includes(faces[0])&&inSuite(faces[0][1],faces[0][3]))
   else assert.ok(home.includes(faces[0]))
   assert.equal(lodge.filter(([key])=>key==='maiDoor').length,1)
   assert.ok(!home.some(([name])=>name==='steward'))
   if(offDuty(g,7,now)?.key==='sleep'){
     naps++
     const [tam]=seats.filter(p=>p.i===7)
     assert.equal(tam.key,'sleep')
     assert.equal(seats.filter(p=>p.i===7).length,1)
     assert.ok(lodge.some(([name,x])=>name==='dozing'&&x===tam.x))
   }
   assert.ok(home.every(o=>o.slice(1).every(Number.isFinite)))
 }
 assert.ok(naps>0)
 assert.deepEqual(g,before)
})

function breakfast(){
 const due=Date.UTC(2026,11,29,0),start=due-9*HOUR,g=f.start(0,start)
 enlist(g,start);syncSteward(g,due)
 return {g,due}
}
test('Mai brings one paid dish to an idle Minh, serves it after arriving and clears up once across reloads',()=>{
 const {g,due}=breakfast(),k=g.estate.kitchen
 const {id,at,serving}=k.plate
 assert.equal(serving,due)
 assert.match(reportFrom(g,chefId,due+1000).state,/phục vụ lão đại/)
 const pantry=g.inv.slice(),before=g.life.hunger
 for(const place of ['yard','house','lodge']){
   const positions=[]
   for(const ms of [100,3000,5400,7800]){
     const out=[],now=due+ms
     kitchenActor(out,g,1,now)
     if(place==='lodge')roomActors(out,g,1,now)
     else assert.ok(serveActor(out,g,1,now,place,{x:.31,z:2.1}))
     const chefs=out.filter(o=>o[0]==='chef')
     assert.equal(chefs.length,1)
     if(place!=='lodge')assert.equal(out.filter(o=>o[0]==='dish'+id).length,1)
     assert.ok(out.every(o=>o.slice(1).every(Number.isFinite)))
     positions.push(chefs[0].slice(1,4))
   }
   assert.notDeepEqual(positions[0],positions[1])
 }
 const end=due+serviceTime
 const loaded=f.migrate(JSON.parse(JSON.stringify(g)),end-1)
 assert.equal(loaded.estate.kitchen.plate.at,at)
 assert.equal(loaded.life.hunger,before)
 syncSteward(loaded,end)
 assert.equal(loaded.estate.kitchen.plate,null)
 assert.equal(loaded.life.plate,null)
 assert.ok(loaded.life.hunger>before)
 assert.deepEqual(loaded.inv,pantry)
 assert.equal(loaded.life.activity,null)
 assert.equal(storePlate(loaded,at),false)
 const reload=f.migrate(JSON.parse(JSON.stringify(loaded)),end+1000)
 assert.equal(reload.life.journal.filter(([,s])=>s.includes('Mai phục vụ lão đại')).length,1)
 assert.deepEqual(reload.inv,pantry)
 assert.equal(reload.life.hunger,loaded.life.hunger)
})
test('serving respects manual choice, full hunger, ongoing activities, sleep and a reserved plate',()=>{
 for(const action of ['manual','full','sleep','novel','stored']){
   const {g,due}=breakfast(),k=g.estate.kitchen
   const {id,at}=k.plate,n=g.inv[id]
   if(action==='manual')setService(g,false,due)
   else if(action==='stored')assert.ok(storePlate(g,at))
   else if(action==='full')g.life.hunger=99
   else assert.ok(beginActivity(g,action,{inside:true},due))
   syncSteward(g,due+serviceTime+60000)
   assert.ok(!k.lastService,action)
   if(action==='stored'){
     assert.equal(g.inv[id],n+1)
     assert.equal(k.plate,null)
   }else{
     assert.equal(k.plate.at,at)
     assert.equal(k.plate.serving,undefined)
     if(action==='manual'){
       const back=f.migrate(structuredClone(g),due+120000)
       assert.equal(back.estate.kitchen.autoServe,false)
       setService(back,true,due+120000)
       syncSteward(back,due+120000+serviceTime)
       assert.equal(back.estate.kitchen.lastService.id,id)
     }
     if(['sleep','novel'].includes(action))assert.equal(g.life.activity.key,action)
   }
 }
})
test('a week of rest with the household on duty feeds Minh, restores energy and keeps camps independent',()=>{
 const at=Date.UTC(2026,11,28,14,29),g=f.start(0,at)
 const contacts=structuredClone(g.life.contacts)
 g.life.rest=10;enlist(g,at)
 const saved=structuredClone(g)
 for(let hour=1;hour<=168;hour++){
   const now=at+hour*HOUR
   syncSteward(g,now);syncLife(g,now)
   assert.ok(g.life.hunger>0)
   assert.equal(g.life.activity,null)
 }
 const end=at+7*DAY
 f.migrate(saved,end);syncLife(saved,end)
 assert.equal(g.life.rest,100)
 assert.equal(g.estate.kitchen.cooked,21)
 assert.ok(g.estate.kitchen.lastService.at>end-4*HOUR)
 assert.ok(Math.abs(g.life.hunger-saved.life.hunger)<.001)
 assert.deepEqual(g.inv,saved.inv)
 assert.deepEqual(g.life.contacts,contacts)
})

import {eyeCamera,nearby,walker,stand,stepHero} from './dist/eyes.js'
import {cabinInterior} from './dist/cabin-view.js'

test('first person projects forward at screen centre, rejects rear points and scales by depth at any aspect ratio',()=>{
 for(const [w,h] of [[320,568],[390,844],[740,360],[1920,1080]]){
   for(const yaw of [0,.4,Math.PI,7.8])for(const pitch of [-1,.15,1.2]){
     const eye=eyeCamera({x:1,z:3},{yaw,pitch,zoom:1},w,h,false)
     const ahead=(d,m=0)=>[1-d*eye.sy*eye.cp+m*eye.cy,eye.eye-d*eye.sp,3-d*eye.cy*eye.cp-m*eye.sy]
     const [x,y,d]=eye.project(...ahead(3))
     assert.ok(Math.abs(x-w/2)<.001&&Math.abs(y-h/2)<.001&&Math.abs(d-3)<.001)
     assert.ok(eye.sees(...ahead(3),.1)&&!eye.sees(...ahead(-1),.1))
     assert.ok(eye.project(...ahead(-2))[2]<0)
     assert.ok(Math.abs(eye.project(...ahead(2,.3))[0]-x-(eye.project(...ahead(4,.3))[0]-x)*2)<.001)
   }
 }
})
test('keyboard and stick walk relative to gaze, slide along solid obstacles and stop on blur',()=>{
 const hero={x:0,z:0},walk=walker(),free=(x,z)=>x<.15||x>.26
 walk.key('KeyW',true);walk.key('KeyD',true)
 walk.advance(hero,.1,free)
 assert.ok(hero.x<.15&&hero.x>.1&&hero.z<-.17)
 walk.stop()
 walk.stick(0,1);walk.look.yaw=Math.PI/2
 const before={...hero}
 walk.advance(hero,.1,free)
 assert.ok(Math.abs(hero.x-before.x+.248)<1e-6)
 walk.stop()
 assert.equal(walk.advance(hero,.1,free),false)
 walk.turn(0,9);walk.magnify(10)
 assert.ok(walk.look.pitch<Math.PI/2&&walk.look.zoom<=2.25)
 Object.assign(hero,{x:.17,z:0})
 stand(hero,free);assert.ok(free(hero.x,hero.z))
 const start={x:0,z:0}
 stepHero(start,0,1,0,5,free)
 assert.ok(start.x<.15,'large time gaps cannot skip a barrier')
})
test('the reticle, taps, both door directions and kitchen equipment use existing gameplay actions',()=>{
 const g=f.start(0,t)
 const target=(x,z,inside=false,yaw=0)=>eyeCamera({x,z},{yaw,pitch:.1,zoom:1},390,844,inside)
 assert.equal(nearby(target(-8.2,-1.1),g,[]).key,'home')
 assert.equal(nearby(target(-3.8,-1.1),g,[]).key,'cookhouse')
 assert.equal(nearby(target(.12,1.62,1,Math.PI),g,[]).key,'door')
 assert.equal(nearby(target(.12,1.62,2,Math.PI),g,[]).key,'door')
 assert.equal(nearby(target(.43,-1,1),g,[])?.key?.startsWith('station')??false,false,'no stove in Minh’s house')
 assert.equal(nearby(target(.43,-1,2),g,[]).key,'station-1')
 assert.equal(nearby(target(5,-1.7,2),g,[]).key,'fridge')
 assert.equal(nearby(target(.3,-2),g,[]).key,'visitBarn')
 const cam=eyeCamera({x:.31,z:2.1},{yaw:.8,pitch:.52,zoom:1},390,740,false)
 assert.equal(nearby(cam,g,[]).id,1)
 const [x,y]=cam.project(-3.23,.49,.4)
 assert.equal(nearby(cam,g,[],x-195,y-370).id,0)
 assert.equal(nearby(cam,g,[],500,600),null)
 assert.equal(nearby(target(.31,2.1),g,[]),null,'cannot work the barn from the far end of the garden')
})
test('perspective rasterizer clips near faces, rejects rear geometry and restores orthographic state',async()=>{
 const {instance:{exports:e}}=await WebAssembly.instantiate(fs.readFileSync('dist/engine.wasm'),{env:{abort(){throw Error('aborted')}}})
 const [start,n,faces]=cabinInterior(e.memory)
 assert.ok(start+12*n+6*faces<=65536)
 const w=128,h=96,buf=e.camera(w,h,68,0,0,0,0),p=65536
 const bytes=new DataView(e.memory.buffer)
 const frame=new Uint32Array(e.memory.buffer,buf,w*h)
 function render(a,b,c,eye=true){
   e.camera(w,h,68,0,0,0,0)
   if(eye)e.perspective(1)
   e.begin(0)
   for(const [i,[x,y,z]] of [[-400,600,a],[400,600,b],[0,1400,c]].entries()){
     for(const [j,v] of [x,y,z].entries())bytes.setInt16(p+12*i+2*j,v,true)
     bytes.setUint8(p+12*i+9,255)
     bytes.setUint16(p+36+i*2,i,true)
   }
   e.draw(p,3,1,0,0,0,0,0,1,1,1,0);e.begin(3)
   return frame.filter(Boolean).length
 }
 assert.equal(render(500,500,500),0)
 const near=render(-600,-600,-600),far=render(-1200,-1200,-1200)
 assert.ok(near>3*far&&far>100)
 for(const z of [0,200,-60]){
   assert.ok(render(-500,-500,z)>0)
   assert.ok(render(z,z,-500)>0)
 }
 assert.ok(render(500,500,500,false)>0)
})

import {giveWay} from './dist/eyes.js'
test('Kiên and Tâm leave room to pass, and staff interactions target the person actually in view',()=>{
 const g=f.start(0,t),view=eyeCamera({x:.31,z:2.1},{yaw:0,pitch:.13,zoom:1},390,740,false)
 for(const x of [.04,.73]){
   const person={x,z:2.07,a:.1,d:234.2}
   const side=giveWay(person,view)
   assert.ok(Math.abs(side.x-view.x)>.59)
   assert.deepEqual(person,{x,z:2.07,a:.1,d:234.2})
   assert.equal(giveWay(person,null),person)
   assert.equal(side.d,person.d)
 }
 const job={x:.31,z:2.1,key:'sow'}
 assert.equal(giveWay(job,view),job)
 for(const key of ['bodyguard','steward','chef']){
   const actors=[[key,.31,.02,.42]]
   assert.equal(nearby(view,g,[],0,0,actors).key,key)
   actors[0][3]=3.8
   assert.equal(nearby(view,g,[],0,0,actors),null)
 }
})

test('the deck compass wraps through north while the camera stays above the rail and within the platform',()=>{
 const optics=summitOptics(),walk=walker()
 const actor=[]
 onLadder(actor,ascent,0,.16)
 assert.ok(Math.abs(actor.at(-1)[2]-optics.position().eye)<1e-6)
 for(const [degrees,name] of [[0,'Bắc'],[90,'Đông'],[180,'Nam'],[270,'Tây'],[405,'Đông Bắc'],[-450,'Tây']]){
   optics.look.yaw=-degrees*Math.PI/180
   assert.equal(optics.heading(),name+' · '+(degrees%360+360)%360+'°')
 }
 for(let i=0;i<200;i++){
   walk.turn(.19,Math.sin(i/10)*.51,optics.look)
   const {x,z,eye}=optics.position()
   assert.ok(Math.hypot(x-summit.x,z-summit.z)<.61&&eye>4.7)
 }
 assert.deepEqual(walk.look,{yaw:0,pitch:.12,zoom:1})
})

test('the same valley point stays centred throughout binocular zoom, lowering and raising again',()=>{
 for(const [w,h] of [[320,568],[390,740],[740,360],[1440,900]]){
   const scope=summitOptics(),{look}=scope
   const eye=()=>eyeCamera(scope.position(),look,w,h,false)
   const cam=eye()
   const point=[cam.x-30*cam.sy*cam.cp,cam.eye-30*cam.sp,cam.z-30*cam.cy*cam.cp]
   const centre=()=>{
     const [u,v]=eye().project(...point)
     assert.ok(Math.hypot(u-w/2,v-h/2)<1e-6)
   }
   scope.magnify(1.2);scope.focus(0,true)
   scope.raise(true);scope.magnify(99)
   for(let frame=0;frame<50;frame++){scope.focus(1/60);centre()}
   assert.equal(look.zoom,8)
   scope.raise(false);scope.focus(.01,true);centre()
   assert.equal(look.zoom,1.2)
   scope.raise(true);scope.focus(.01,true);centre()
   assert.equal(look.zoom,8)
   scope.magnify(.01);scope.focus(.01,true)
   assert.equal(look.zoom,2)
 }
})

import {shore,sea} from './dist/coast.js'
test('the east estuary opens to sea, leaving all camps, drops and cliff landings on dry ground',()=>{
 for(let x=11;x<=136;x+=.25){
  assert.ok(shore(x,riverZ(x))<0)
  assert.ok(outerHeight(x,riverZ(x))<sea)
 }
 for(let z=0;z<12;z+=.1)assert.ok(shore(22,z)<0)
 assert.ok(shore(16,0)<0&&shore(12,2)>0&&shore(-13,0)>0&&shore(-16,0)<0,'the moat starts below the quay')
 for(const {x,z} of camps)assert.ok(shore(x,z)>5)
 for(const face of lanes)for(const {x,z,a} of face){
  for(let d=0;d<=.611;d+=.05)assert.ok(shore(x+d*Math.sin(a),z+d*Math.cos(a))>.24)
 }
 for(const [name,x,y,z] of createLandscape().items)
   if(name==='outerIslet')assert.ok(shore(x,z)<0&&y===sea)
   else assert.ok(shore(x,z)>1.04)
})

import {coastViews} from './dist/coast.js'
import {sampleSea} from './dist/marine.js'
test('all four marine views frame open water, including the eastern inlet',()=>{
 assert.equal(coastViews.length,4)
 for(const [,x,z,zoom,,,yaw,pitch,height] of coastViews){
  assert.ok(shore(x,z)<0)
  assert.ok(height===sea&&[x,z,zoom,yaw,pitch,height].every(Number.isFinite))
  assert.ok(x<=96&&zoom>=.24&&zoom<=4.17)
 }
})
test('dolphins breach and land, whales breathe and dive, turtles paddle and submerge without hitting land',()=>{
 const {meshes}=createWildlife()
 const events=new Set()
 for(let frame=0;frame<560;frame++){
  const poses=[]
  sampleSea(poses,frame/10)
  const swimmers=[]
  for(const [name,x,y,z,a,w,h,d,tilt,,beat] of poses){
   assert.ok(meshes[name]&&[x,y,z,a,w,h,d,tilt].every(Number.isFinite),name)
   assert.ok(w>0&&h>0&&d>0)
   assert.ok(shore(x,z)<0,name+' '+x+','+z)
   if(['dolphin','whale','seaTurtle'].includes(name)){
    for(const [u,v,b] of swimmers)assert.ok(Math.hypot(u-x,v-y,b-z)>.81,name+' passes too close')
    swimmers.push([x,y,z])
   }
   if(name==='dolphin'&&z>8&&x<30&&y>sea+1)events.add('jump')
   if(name==='seaDrop'&&z>8&&x<30&&y>sea+.3)events.add('splash')
   if(name==='seaRing'&&x<30&&z>8)events.add('ring')
   if(name==='seaDrop'&&x>70&&y>sea+2.2)events.add('spout')
   if(name==='whale'&&x>70&&tilt<-.74&&y<sea)events.add('tail')
   if(name==='seaTurtle'&&y>sea)events.add('breath')
   if(name==='seaTurtle'&&beat>0)events.add('stroke')
  }
  if(!poses.some(([name])=>name==='seaTurtle'))events.add('dive')
 }
 assert.deepEqual(events,new Set(['jump','splash','ring','spout','tail','breath','stroke','dive']))
})
test('upgrading to the estuary clears obsolete chase nodes once and keeps the delivery intact',()=>{
 const g=f.start(0,t)
 assert.ok(pack(g,{1:2},t))
 release(g,t)
 const d=g.drop
 delete d.coastal
 d.pursuit.actors[7]={goal:99999,x:21,z:5}
 d.runners[0].pressure=1
 d.runners[0].d=5
 const saved=f.migrate(structuredClone(g),t)
 assert.deepEqual(saved.drop.cargo,d.cargo)
 assert.deepEqual(saved.drop.pursuit.actors,{})
 assert.equal(saved.drop.runners[0].d,5)
 assert.ok(!saved.drop.runners[0].pressure)
 assert.ok(saved.drop.coastal)
 assert.deepEqual(f.migrate(structuredClone(saved),t).drop,saved.drop)
})

test('the sea is drawn in bounded patches with no cracks from CPU packing',()=>{
 const {seaTiles}=createLandscape()
 assert.ok(seaTiles.length>1)
 const joins=new Map()
 for(const tile of seaTiles){
  const {positions:p}=tile,{bytes,unit}=packScenery(tile)
  const data=new DataView(bytes.buffer)
  for(let i=0;i<p.length;i+=3){
   assert.ok(Math.hypot(p[i]-tile.cx,p[i+2]-tile.cz)<=tile.radius)
   const key=p[i]+','+p[i+2]
   const packed=[0,2,4].map(o=>data.getInt16(i*4+o,true)*unit)
   if(joins.has(key))assert.deepEqual(packed,joins.get(key))
   else joins.set(key,packed)
  }
 }
 // Test both sides of every sea tile boundary at river height.
 for(let x=11;x<136;x+=.25){
  const z=riverZ(x)
  assert.ok(seaTiles.some(t=>Math.hypot(x-t.cx,z-t.cz)<t.radius))
 }
})

import {mainChannel,eastChannel,northChannel,insideBend} from './dist/river.js'
test('a continuous broad river encloses four sides of the refuge and joins the sea',()=>{
 for(const channel of [mainChannel,eastChannel,northChannel]){
  for(const [i,[u,v]] of channel.slice(1).entries()){
   const [x,z]=channel[i],len=Math.hypot(u-x,v-z)
   for(let j=0;j<=20;j++){
    const a=x+(u-x)*j/20,b=z+(v-z)*j/20
    for(const d of [-2,0,2])assert.ok(shore(a+d*(v-z)/len,b-d*(u-x)/len)<0)
   }
  }
 }
 assert.ok(insideBend(0,0)&&insideBend(...winch))
 for(let z=-10;z<6;z+=.1)for(const x of [-17,16.5])assert.ok(shore(x,z)<-1.04)
 for(let x=-10;x<26;x+=.2)assert.ok(shore(x,12.7)<-1)
 for(const o of horde)for(let time=0;time<87;time+=.75){
  const [x,z]=wander(o,time)
  assert.ok(!insideBend(x,z)&&shore(x,z)>.23)
 }
})
test('the widened channel stays open and all five camps and private errands use boats in both directions',()=>{
 for(const [x,z,dx,dz] of [[-17,0,1,0],[1,15,0,1],[17,5,1,0]]){
   let width=0
   for(let off=-12;off<12;off+=.05){
     const u=x+off*dx,v=z+off*dz
     if(shore(u,v)<0){width+=.05;assert.ok(!onSpan(u,v))}
   }
   assert.ok(width>9)
 }
 for(const personal of [false,true])for(const [i,path] of (personal?privateRoutes:routes).entries()){
   const dock=(personal?privateDocks:docks)[i]
   assert.ok(Math.hypot(docks[i].x-privateDocks[i].x,docks[i].z-privateDocks[i].z)>1.7)
   let boarded=false
   for(let j=1;j<path.length;j++){
     const a=path[j-1],b=path[j]
     if(b.boat)boarded=true
     assert.equal(b.boat,boarded)
     for(let k=0;k<10;k++){
       const d=a.length+(b.length-a.length)*(k+.5)/10
       for(const back of [false,true]){
         const {x,z,y,boat}=trailPoint(i,d,back,personal)
         assert.equal(boat,d>dock.length)
         if(boat)assert.ok(shore(x,z)<.0001&&y===sea&&!onSpan(x,z))
         else assert.ok(shore(x,z)>-.0001&&!insideBend(x,z)&&y===groundY(x,z))
       }
     }
   }
   assert.ok(boarded)
 }
})
test('saved pursuits cannot place zombies on the inner beach or in the river',()=>{
 const g=f.start(0,t)
 assert.ok(pack(g,{1:1},t)&&release(g,t))
 const d=g.drop
 d.phase='approach'
 const points=[...lanes.flat().map(p=>[p.x+.85*Math.sin(p.a),p.z+.85*Math.cos(p.a)]),[0,0],pickup]
 for(const [id,[x,z]] of points.entries()){
   assert.ok(insideBend(x,z)||shore(x,z)<0)
   d.pursuit.actors[id]={x,z,target:1,blend:1,yaw:0,step:0,goal:0}
   assert.deepEqual(walkerPose(d,id,3),wander(horde[id],3))
 }
 d.runners[1].pressure=points.length
 const next=f.migrate(structuredClone(g),t)
 assert.deepEqual(next.drop.pursuit.actors,{})
 assert.equal(next.drop.runners[1].pressure,0)
 assert.deepEqual(next.drop.cargo,d.cargo)
 assert.deepEqual(next.guard.down,{})
 assert.equal(next.guard.zombies,0)
})
test('the boat routes preserve older delivery progress and discard stale pursuit nodes only once',()=>{
 const g=f.start(0,t)
 assert.ok(pack(g,{1:1},t))
 release(g,t)
 const d=g.drop
 delete d.riverBend
 d.phase='approach'
 d.pursuit.actors[5]={goal:9999}
 d.runners[3].d=74.52586274586196/2
 const next=f.migrate(structuredClone(g),t).drop
 assert.ok(next.riverBend)
 assert.ok(Math.abs(next.runners[3].d/routes[3].at(-1).length-.5)<1e-6)
 assert.deepEqual(next.cargo,d.cargo)
 assert.deepEqual(next.pursuit.actors,{})
 assert.deepEqual(f.migrate({...structuredClone(g),drop:structuredClone(next)},t).drop,next)
})

test('the last bridge-era save moves to the boat route without changing the reward or billing twice',()=>{
 const g=f.start(0,t)
 assert.ok(pack(g,{1:2},t,'ammo')&&release(g,t))
 const d=g.drop
 d.phase='approach'
 delete d.byBoat
 d.runners[0].d=77.56695864370886*.88
 d.pursuit.actors[1]={goal:9999}
 const a=f.migrate(structuredClone(g),t)
 assert.equal(a.drop.byBoat,true)
 assert.ok(runnerPosition(a.drop,0).boat)
 assert.ok(Math.abs(a.drop.runners[0].d/routes[0].at(-1).length-.88)<.0001)
 assert.deepEqual(a.drop.pursuit.actors,{})
 assert.deepEqual(f.migrate(structuredClone(a),t).drop,a.drop)
 syncDelivery(a,t+DAY,true)
 syncDelivery(a,t+DAY*2,true)
 assert.equal(a.guard.ammo,16)
 assert.equal(a.life.deliveries,1)
 assert.equal(a.inv[1],2)
})

import {alerts,storeBatches} from './dist/domain.js'
test('Minh can inspect live shifts and hear reports without assigning jobs or spending stock',()=>{
 const g=f.start(0,t)
 enlist(g,t)
 const before=structuredClone(g)
 const html=crewBoard(g,t)
 for(const text of ['Mai','Tâm','Kiên','Thay lúc'])assert.ok(html.includes(text),text)
 assert.doesNotMatch(html,/reportTab|Ngồi ăn cùng/)
 assert.deepEqual([...html.matchAll(/data-a="([^"]+)"/g)].map(m=>m[1]).sort(),
   householdRadio.map(i=>'person-'+i).sort())
 for(const i of householdRadio)assert.ok(reportText(g,i,t))
 assert.deepEqual(g,before)
 g.guard.armory.watch=0
 const actions=alerts(g,t).map(a=>a[2])
 assert.ok(actions.includes('guard')&&!actions.includes('staffAuto'))
 assert.doesNotMatch(fs.readFileSync('dist/game.js','utf8'),/reportTab|briefing/)
})
function plantedFarm(){
 const g=quietFarm()
 for(const i of g.plots.keys()){
   f.plant(g,i,23,t)
   f.water(g,i,t)
 }
 return g
}
test('Tâm self-serves only the missing feed and waits for arrival before filling the trough',()=>{
 const g=plantedFarm()
 g.animals[0]=0
 g.inv[52]=1
 enlist(g,t)
 const k=g.estate.kitchen
 k.stores[52]=3
 syncSteward(g,t+1000)
 assert.equal(g.steward,null)
 assert.equal(g.inv[52],1)
 k.stores[52]=4
 syncSteward(g,t+2000)
 assert.equal(k.stores[52],3)
 assert.equal(g.inv[52],2)
 assert.equal(g.steward.key,'feed')
 const at=g.steward.steps.find(s=>s.key==='feed').end
 syncSteward(g,at-1)
 assert.equal(g.animals[0],0)
 assert.equal(g.inv[52],2)
 const back=f.migrate(structuredClone(g),at)
 f.migrate(back,at)
 assert.ok(back.animals[0]>at)
 assert.equal(back.inv[52],0)
 assert.equal(back.estate.kitchen.stores[52],3)
 assert.ok(!back.life.activity)
 assert.match(reportFrom(back,7,at).extra,/Tâm chuyển 1 .*Gà Mơ/)
})
test('a blocked pen does not prevent another from being fed',()=>{
 const g=plantedFarm()
 g.animals[0]=g.animals[2]=0
 enlist(g,t)
 g.estate.kitchen.stores={58:5}
 syncSteward(g,t+1000)
 assert.equal(g.steward.id,2)
 syncSteward(g,t+50000)
 assert.equal(g.animals[0],0)
 assert.ok(g.animals[2]>t)
 assert.equal(g.estate.kitchen.stores[58],3)
 assert.equal(g.inv[58],0)
})
test('a previously paused estate resumes without a prompt and hatches only a spare egg at the nest',()=>{
 const g=plantedFarm()
 enlist(g,t)
 g.estate.enabled=false
 g.inv[6]=2
 f.migrate(g,t)
 assert.ok(g.estate.enabled)
 assert.equal(g.steward.key,'incubate')
 const at=g.steward.steps.find(s=>s.key==='incubate').end
 syncSteward(g,at-1)
 assert.equal(g.inv[6],2)
 assert.equal(g.flocks[0].due,0)
 syncSteward(g,at)
 assert.equal(g.inv[6],1)
 assert.equal(g.flocks[0].due,at+herds[0].hatch*DAY)
 syncSteward(g,at+DAY)
 assert.equal(g.inv[6],1)
 assert.ok(!g.life.activity)
})
test('Automatic storage waits for the machine and never collects a chef pot or duplicates output',()=>{
 const g=f.start(0,t),n=g.inv[10]
 assert.ok(f.produce(g,0,t))
 const q=g.queues[1],end=q[0].end
 assert.equal(storeBatches(g,end-1),false)
 assert.equal(g.inv[10],n)
 assert.equal(storeBatches(g,end),true)
 assert.equal(storeBatches(g,end),false)
 assert.equal(g.inv[10],n+1)
 q.push({id:10,start:t,end,chef:true})
 assert.equal(storeBatches(g,end),false)
 assert.equal(q.length,1)
 assert.equal(g.inv[10],n+1)
})
test('The same management and leisure toolbar stays available indoors and outdoors',()=>{
 const html=fs.readFileSync('dist/index.html','utf8')
 const tools=html.split('<nav id="tools"')[1].split('</nav>')[0]
 assert.deepEqual(Array.from(tools.matchAll(/data-a="([^"]+)"/g),m=>m[1]),['kien','crew','chef','drones'])
 assert.doesNotMatch(html,/data-a="(first|briefing|diary)"/i)
 assert.doesNotMatch(html,/data-a="(sow|seed|harvest|water|reap|plant|feed)(-|")/)
 const world=fs.readFileSync('dist/world.js','utf8')
 assert.ok(world.includes("'care-'+i")&&!world.includes("'animal-'+i"))
})

import {feedReserve} from './dist/provisions.js'
import {reserveCard} from './dist/domain.js'
import {kitchenReserve} from './dist/kitchen.js'
test('shorter seasons keep earned progress in both gardens without issuing starter food twice',()=>{
 const g=f.start(0,t)
 assert.deepEqual([56,58,63].map(id=>g.inv[id]),[10,10,10])
 assert.deepEqual([65,63,1,52,71].map(id=>f.items[id][2]),[.25,.375,1.25,1.75,2.625])
 enlist(g,t)
 assert.equal(g.estate.kitchen.portions[0].count,14)
 delete g.harvestVersion
 g.fruit=t+8*DAY
 const rows=[g.plots[1],g.estate.kitchen.rows[0]]
 for(const p of rows){p.duration*=8;p.grown=p.duration/4}
 const before=structuredClone(g.inv)
 f.migrate(g,t);f.migrate(g,t)
 for(const p of rows){
   assert.equal(p.duration,f.items[p.id][2]*DAY)
   assert.equal(p.grown,p.duration/4)
 }
 assert.equal(g.fruit,t+DAY)
 assert.deepEqual(g.inv,before)
 assert.equal(g.estate.kitchen.portions.reduce((n,p)=>n+p.count,0),14)
})
test('upgrading the previous season clock shortens only the remaining wait once',()=>{
 const g=f.start(0,t)
 enlist(g,t)
 g.harvestVersion=1
 g.fruit=t+4*DAY
 const plots=[g.plots[0],g.estate.kitchen.rows[1]]
 for(const p of plots){p.duration*=4;p.grown=p.duration*3/4}
 f.migrate(g,t);f.migrate(g,t)
 assert.equal(g.fruit,t+DAY)
 for(const p of plots){
   assert.equal(p.duration,f.items[p.id][2]*DAY)
   assert.equal(p.grown,p.duration*3/4)
 }
})
test('seven-day reserves distinguish stock from standing crops and respect shared rations',()=>{
 const g=quietFarm()
 g.animals[0]=g.animals[6]=t+HOUR;g.inv[56]=2
 f.plant(g,0,56,t)
 g.plots[0].grown=g.plots[0].duration
 assert.equal(feedReserve(g,t).span,HOUR)
 assert.ok(farmOutlook(g,t).risk.every(r=>r.at>t+HOUR))
 g.inv[56]=40
 assert.equal(feedReserve(g,t).span,7*DAY)
})
test('Tâm anticipates a shortfall without approval and keeps 21 rice for Mai',()=>{
 const g=plantedFarm()
 g.animals[0]=t+6*HOUR
 enlist(g,t)
 const k=g.estate.kitchen
 k.stores[52]=22
 syncSteward(g,t+1000)
 assert.equal(g.inv[52],0)
 k.stores[52]=23
 const before=structuredClone(g)
 const html=reportText(g,7,t+1000)
 assert.doesNotMatch(html,/allowFeed|staffAuto|autoServe|Xin chuyển|Xin dùng|[Dd]uyệt/)
 assert.match(html,/Bếp đang gom nguyên liệu/)
 assert.match(reserveCard(g,t+1000),/Tự chủ lương thực/)
 assert.deepEqual(g,before)
 syncSteward(g,t+2000)
 syncSteward(g,t+3000)
 assert.equal(g.inv[52],2)
 assert.equal(k.stores[52],21)
 assert.equal(g.animals[0],t+6*HOUR)
 assert.equal(g.life.activity,null)
})
test('standing crops cover a deadline before Tâm borrows from the kitchen',()=>{
 const g=plantedFarm()
 g.plots[0]=null
 f.plant(g,0,56,t);f.water(g,0,t)
 g.plots[0].grown=g.plots[0].duration-HOUR
 g.animals[0]=t+6*HOUR
 enlist(g,t)
 g.estate.kitchen.stores[52]=23
 syncSteward(g,t+1000)
 assert.equal(g.inv[52],0)
 assert.equal(g.estate.kitchen.stores[52],23)
})
test('when the kitchen runs low Tâm tops it up only from rice left after a week of feeds',()=>{
 const g=plantedFarm()
 g.animals[0]=t+6*HOUR
 g.inv[52]=11
 enlist(g,t)
 assert.equal(g.inv[52],10)
 assert.equal(g.estate.kitchen.stores[52],1)
 assert.equal(feedReserve(g,t).span,7*DAY)
 assert.deepEqual(g.life.activity,null)
})
test('kitchen estimate needs real recipes as well as rice and never spends inventory',()=>{
 const g=quietFarm()
 enlist(g,t)
 const k=g.estate.kitchen
 k.stores={52:24}
 assert.equal(kitchenReserve(g),0)
 k.stores[24]=4;g.inv[7]=3
 const before=structuredClone(g)
 assert.equal(kitchenReserve(g),2)
 assert.deepEqual(g,before)
})
test('late evening starts cover the first night and build a week of reserves without Minh working',()=>{
 const start=Date.UTC(2026,11,29,13),g=f.start(0,start)
 enlist(g,start)
 for(let h=1;h<=24*10;h++){
   const at=start+h*HOUR
   syncSteward(g,at);syncLife(g,at)
   assert.equal(provisions(g,at).missing,0)
   assert.ok(feedReserve(g,at).span>0)
   assert.equal(g.life.activity,null)
   if(h>=30){
     assert.equal(feedReserve(g,at).span,7*DAY)
     assert.equal(kitchenReserve(g),21)
   }
 }
 assert.equal(g.estate.kitchen.cooked,30)
})
test('a depleted evening save feeds the hungry pens before incubation and serves Minh a real extra pot',()=>{
 const at=Date.UTC(2026,11,29,13,52)
 const g=f.start(0,at)
 delete g.starterMeals
 g.life.hunger=0;g.inv.fill(0)
 g.plots.fill(null)
 for(let i=0;i<12;i++){f.plant(g,i,71,at);f.water(g,i,at)}
 g.animals.fill(at+20*DAY)
 for(const i of [1,2,4])g.animals[i]=0
 g.inv[6]=3
 g.fruit=at+DAY
 enlist(g,at)
 const k=g.estate.kitchen,due=k.due
 assert.equal(g.steward,null)
 assert.equal(k.cooked,0)
 syncSteward(g,at+2*60000)
 assert.ok(k.pot)
 assert.equal(k.stores[52],2)
 assert.equal(k.cooked,0)
 assert.equal(g.life.hunger,0)
 const back=structuredClone(g)
 for(let s=121;s<=1200;s++)syncSteward(g,at+s*1000)
 assert.ok(g.animals.every(end=>end>at))
 assert.ok(g.flocks[0].due>at)
 assert.equal(k.cooked,1)
 assert.equal(k.due,due)
 assert.ok(k.lastService.at>at)
 assert.ok(g.life.hunger>0)
 assert.equal(g.life.activity,null)
 const end=at+20*60000
 f.migrate(back,end);f.migrate(back,end)
 assert.equal(back.estate.kitchen.cooked,1)
 assert.deepEqual(back.inv,g.inv)
 assert.deepEqual(back.animals,g.animals)
 assert.deepEqual(back.estate.kitchen.stores,k.stores)
 assert.deepEqual(back.estate.kitchen.lastService,k.lastService)
})
test('a new spare egg wakes Tâm between rounds, but a single kitchen egg stays untouched',()=>{
 const g=plantedFarm()
 g.inv[6]=1
 enlist(g,t)
 assert.equal(g.steward,null)
 g.inv[6]++
 syncSteward(g,t+1000)
 assert.equal(g.steward.key,'incubate')
 const arrival=g.steward.steps.find(s=>s.key==='incubate').end
 g.inv[6]--
 syncSteward(g,arrival)
 assert.equal(g.inv[6],1)
 assert.equal(g.flocks[0].due,0)
})

import {starlight,starAim,skyFrame,projectStar,panorama,meteor,nightSky} from './dist/stars.js'
test('only a clear night reveals the galaxy, fading in after sunset and out before sunrise',()=>{
 assert.equal(starlight(1,0),1)
 for(const sky of [1,2,3,storm,snow,frost])assert.equal(starlight(1,sky),0)
 assert.equal(starlight(0,0),0)
 assert.equal(starlight(.36,0),0)
 assert.ok(starlight(.7,0)>.25&&starlight(.7,0)<.75)
 const midnight=Date.UTC(2026,11,29,17)
 assert.ok(Math.abs(starAim(midnight-1).yaw-starAim(midnight+1).yaw)<1e-6)
})
test('galactic centre stays anchored at infinity for the yard camera, deck and 8x binoculars',()=>{
 const aim=starAim(t),dir=[-Math.sin(aim.yaw)*Math.cos(aim.pitch),-Math.sin(aim.pitch),-Math.cos(aim.yaw)*Math.cos(aim.pitch)]
 for(const [w,h] of [[320,568],[390,844],[740,380]])for(const zoom of [1,2,8]){
   for(const point of [{x:2,z:4,eye:1.63},summitOptics().position()]){
     for(const off of [0,.04]){
       const eye=eyeCamera(point,{...aim,zoom,yaw:aim.yaw+off,pitch:aim.pitch-off},w,h,false)
       const frame=skyFrame(eye,t)
       const [x,y]=projectStar([1,0,0],frame,eye)
       const [u,v]=eye.project(point.x+dir[0]*100,point.eye+dir[1]*100,point.z+dir[2]*100)
       assert.ok(Math.hypot(x-u,y-v)<1e-6)
       if(!off)assert.ok(Math.hypot(x-w/2,y-h/2)<1e-6)
       assert.equal(projectStar([-1,0,0],frame,eye),undefined)
     }
   }
 }
})
test('night sky has a repeatable luminous dust band and localised shooting stars',()=>{
 const eye=eyeCamera({x:0,z:0},starAim(t),390,844,false)
 const frame=skyFrame(eye,t),w=90,h=180
 const pixels=panorama(eye,frame,w,h)
 assert.deepEqual(panorama(eye,frame,w,h),pixels)
 let core=0,space=0,flights=0
 for(let i=0;i<pixels.length;i+=4){
   assert.equal(pixels[i+3],255)
   if(pixels[i]>100&&pixels[i+2]>105)core++
   if(pixels[i+2]<30)space++
 }
 assert.ok(core>100&&space>w*h/8)
 for(let i=0;i<350;i++){
   const time=Math.floor(t/35000)*35000+i*100,flight=meteor(time)
   if(!flight)continue
   flights++
   assert.deepEqual(flight,meteor(time))
   assert.ok(flight.alpha>=0&&flight.alpha<=1)
   const [x,y]=projectStar(flight.head,frame,eye)
   assert.ok(x>=0&&x<390&&y>=0&&y<844)
 }
 assert.ok(flights>=12&&flights<=13)
})
test('sky layers hide in rooms, overhead views and bad weather and stay still in reduced motion',()=>{
 const prior=globalThis.ImageData
 let bands=0,draws=0,trails=0,points=0
 const noop=()=>{},gradient=()=>({addColorStop:noop})
 const ctx=new Proxy({putImageData:()=>bands++,clearRect:()=>draws++,fillRect:()=>points++,stroke:()=>trails++,
   createLinearGradient:gradient,createRadialGradient:gradient},{get:(o,k)=>o[k]??noop})
 const layer=()=>({hidden:true,style:{},getContext:()=>ctx})
 const veil=layer(),stars=layer(),paint=nightSky(veil,stars)
 const eye=eyeCamera({x:1,z:0},starAim(t),390,844,false)
 let at=t
 while(!meteor(at))at+=200
 try{
   globalThis.ImageData=class{}
   for(const cam of [null,{...eye,indoor:true},{...eye,sp:1,cp:0}])paint(cam,1,0,at,false,3)
   assert.equal(draws,0)
   paint(eye,1,0,at,true,3)
   assert.ok(!veil.hidden&&!stars.hidden&&points>500)
   assert.ok(stars.width*stars.height<1410000&&veil.width*veil.height<71000)
   paint({...eye,x:6},.7,0,at+100,true,3)
   assert.equal(draws,1)
   assert.equal(trails,0)
   assert.equal(veil.style.opacity,starlight(.7,0))
   paint(eye,1,0,at,false,3)
   assert.equal(trails,1)
   assert.equal(bands,1)
   paint(eye,1,1,at+300,false,3)
   assert.ok(veil.hidden&&stars.hidden)
   paint(eye,1,0,at+600,false,3)
   assert.equal(bands,2)
   paint(null,1,0,at+800,false,3)
   assert.ok(veil.hidden&&stars.hidden)
 }finally{if(prior===undefined)delete globalThis.ImageData;else globalThis.ImageData=prior}
})

test('outside parties encounter the real horde, retreat, lose food runs, spend their own rounds and recover',()=>{
 const g=f.start(0,t),clear=structuredClone(g),snapshot=structuredClone(g)
 clear.guard.down=Object.fromEntries(horde.map((_,i)=>[i,t+120000]))
 const o=syncOutside(g,t)
 syncOutside(clear,t)
 const hunted=new Set()
 for(let j=1;j<=140;j++){
   const at=t+100*j
   syncOutside(g,at)
   for(const a of Object.values(o.pursuit.actors)){
     if(a.target>=0)hunted.add(a.target)
     assert.ok(!insideBend(a.x,a.z)&&shore(a.x,a.z)>0)
   }
   for(const [i,r] of o.runners.entries()){
     const p=expedition(g,i,at)
     assert.equal(p.d,r.d)
     assert.ok(!p.boat&&p.d<docks[i].length)
   }
 }
 assert.equal(hunted.size,5)
 assert.ok(o.runners[0].lost>0&&o.runners[1].lost>0)
 assert.ok(o.runners[3].hurt>t+14000&&o.runners[4].hurt>t+14000)
 assert.ok(o.runners[2].rounds<4&&Object.keys(o.down).length)
 assert.deepEqual(snapshot.guard,g.guard)
 assert.deepEqual(snapshot.inv,g.inv)
 assert.deepEqual(snapshot.power,g.power)
 syncOutside(clear,t+34000)
 assert.ok(clear.outside.runners.every(r=>!r.lost&&!r.wounds))
 assert.ok(clear.outside.runners[0].food>o.runners[0].food)
 assert.ok(!clear.outside.visit)
 const saved=JSON.parse(JSON.stringify(g))
 syncOutside(g,t+41000)
 for(let i=14000;i<=41000;i+=250)syncOutside(saved,t+i)
 assert.deepEqual(g.outside,saved.outside)
 assert.ok(o.runners[0].trip>=2)
 assert.ok(situation(g,2,t+41000).includes('viên đạn'))
})
test('a stranger must walk, row to the hoist and shout before an on-duty guard reports, even in a blackout',()=>{
 const g=f.start(0,t)
 g.power.cut=true;g.power.charge=0
 assert.ok(beginActivity(g,'sleep',{inside:true},t))
 const original=structuredClone(g),o=syncOutside(g,t),visits=new Set()
 for(let j=1;j<=480;j++){
   const at=t+100*j
   syncOutside(g,at)
   const v=o.visit
   if(!v)continue
   const i=v.order.i,p=runnerPosition(v,i)
   visits.add(p.boat?'boat':'land')
   assert.ok(p.y<0||!insideBend(p.x,p.z))
   if(v.phase==='approach'){
     assert.equal(waiting(g,at),null)
     assert.ok(!alerts(g,at).some(x=>x[2]==='visitor'))
     assert.equal(dispatch(g,i,'aid',request(g,i,'aid',at).day,at,v.id),false)
     assert.deepEqual(g.life.journal,original.life.journal)
   }else{
     assert.equal(v.phase,'pickup')
     assert.ok(p.boat&&Math.hypot(p.x-pickup[0],p.z-pickup[1])<.001)
     assert.match(v.message,/lão đại.*dưới chân đồi/)
     assert.ok(alerts(g,at).some(x=>x[2]==='visitor'&&x[0].includes(v.guard)))
     visits.add('shout')
   }
 }
 assert.deepEqual([...visits],['land','boat','shout'])
 assert.equal(g.life.journal.filter(([,s])=>s.includes('đang gọi dưới chân đồi')).length,1)
 assert.deepEqual(g.life.activity,original.life.activity)
 assert.deepEqual(g.guard,original.guard)
 assert.deepEqual(g.power,original.power)
 assert.deepEqual(g.inv,original.inv)
 const v=o.visit,i=v.order.i
 assert.ok(!pack(g,{1:1},t+48000))
 assert.equal(turnAway(g,v.id+1,t+48000),false)
 assert.ok(turnAway(g,v.id,t+48000))
 assert.equal(turnAway(g,v.id,t+48000),false)
 assert.equal(waiting(g,t+48000),null)
 syncOutside(g,t+110000,false)
 assert.equal(o.visit,undefined)
 assert.deepEqual(g.inv,original.inv)
 assert.equal(g.life.contacts?.[i],undefined)
})
test('one physical visitor authorizes one handoff, expires offline and cannot leak to a different garden',()=>{
 const g=f.start(0,t)
 g.inv.fill(20)
 const q=request(g,2,'aid',t)
 assert.ok(!dispatch(g,2,'aid',q.day,t))
 const id=arrive(g,2,t),untouched=g.inv.slice(),v=g.outside.visit
 const expired=structuredClone(g)
 assert.ok(!dispatch(g,1,'aid',q.day,t,id))
 assert.ok(!dispatch(g,2,'aid',q.day,t,id-1))
 assert.ok(!dispatch(g,2,'aid',q.day,v.until,id))
 assert.deepEqual(g.inv,untouched)
 syncOutside(expired,t+DAY,false)
 assert.equal(expired.outside.visit,undefined)
 assert.equal(expired.drop,null)
 assert.deepEqual(expired.inv,untouched)
 f.restoreMode(expired,1,null,t+DAY)
 assert.equal(expired.outside,undefined)
 assert.ok(dispatch(g,2,'aid',q.day,t,id))
 assert.equal(g.outside.visit,undefined)
 assert.deepEqual(runnerPosition(g.drop,2),runnerPosition(v,2))
 assert.ok(!dispatch(g,2,'aid',q.day,t,id))
 release(g,t)
 const old=g.outside.runners[2].food
 syncDelivery(g,t+90000,true)
 assert.equal(g.life.lastCamp,2)
 assert.equal(g.outside.runners[2].food,old+count(q.cargo))
 assert.deepEqual(g.inv,untouched.map((n,k)=>n-(q.cargo[k]||0)))
})
test('the visitor waves and calls without paddling, using the same boat and no radio',()=>{
 const g=f.start(0,t)
 arrive(g,4,t)
 const v=g.outside.visit,p=runnerPosition(v,4)
 const wave=at=>{
   const actors=[],boat=campBoat(actors,4,v,at)
   rowBoat(actors,p,boat,at,4,false,true)
   assert.ok(actors.some(a=>a[0]==='campHull'))
   assert.ok(actors.every(a=>!['raidOar','minhHull','trailRadio'].includes(a[0])&&a.slice(1).every(Number.isFinite)))
   return actors.filter(a=>a[0]==='grip').map(a=>a[1])
 }
 const first=wave(t)
 assert.equal(first.length,2)
 assert.notDeepEqual(first,wave(t+440))
})

import {outsideFrame} from './dist/outsiders.js'
test('zoomed camp follow interpolates walkers, couriers and pursuers at display cadence without touching a save',()=>{
 const g=f.start(0,t),o=syncOutside(g,t)
 const samples=(from,read)=>{
   const result=[]
   for(let n=0;n<60;n++){
     const at=t+from+n*1000/60
     syncOutside(g,at)
     const intact=JSON.stringify(o)
     result.push(read(outsideFrame(o,at)))
     assert.equal(JSON.stringify(o),intact)
   }
   assert.equal(new Set(result).size,60)
   const deltas=result.slice(1).map((x,j)=>x-result[j])
   assert.ok(Math.max(...deltas)-Math.min(...deltas)<.00001)
 }
 samples(1800,x=>x.runners[0].d)
 let id
 for(let at=t+4000;at<t+10000&&!id;at+=100){
   syncOutside(g,at)
   id=Object.keys(o.pursuit.actors).find(id=>o.pursuit.actors[id].walking)
 }
 assert.ok(id)
 const a=outsideFrame(o,o.last+2).pursuit.actors[id],b=outsideFrame(o,o.last+80).pursuit.actors[id]
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>0)
 samples(16000,x=>x.visit.runners[x.visit.order.i].d)
 const copy=structuredClone(o)
 assert.equal(outsideFrame(copy,o.last+50),copy)
 syncOutside(g,t+DAY,false)
 assert.equal(outsideFrame(o,t+DAY),o)
})

test('one fixed roster per camp follows each person from home to the trail and boat',()=>{
 const g=f.start(0,t),o=syncOutside(g,t)
 assert.deepEqual(parties.map(p=>p.length),[5,4,18,9,3])
 assert.equal(new Set(parties.flat().map(p=>p.name)).size,39)
 assert.equal(parties.flat().filter(p=>p.gun).length,18)
 assert.equal(new Set(parties[2].map(p=>p.gun)).size,3)
 assert.ok(outfitBase+outfitPack.data.length<=20500000)
 for(const dt of [0,18000,43000,63000,72000]){
   syncOutside(g,t+dt)
   const before=structuredClone(g)
   for(const [i,group] of parties.entries()){
     const people=cast(g,i,t+dt)
     assert.deepEqual(people.map(p=>p.member),group)
     assert.ok(census(g,i,t+dt).startsWith(group.length+' người'))
     for(const p of people){
       assert.ok([p.x,p.y,p.z,p.yaw].every(Number.isFinite))
       if(p.member.scale<.6)assert.ok(!p.away)
       if(i===2){
         const parts=[]
         drawScout(p,(name,...v)=>{parts.push(name);assert.ok(v.every(Number.isFinite),name)})
         for(const name of [p.member.gun,p.member.coat,p.member.hat])assert.equal(parts.filter(n=>n===name).length,1)
       }
     }
   }
   assert.deepEqual(g,before)
 }
 o.runners[2].hurt=t+90000;o.runners[2].d=0
 const injured=cast(g,2,t+73000)
 assert.equal(injured[0].wounded,true)
 assert.equal(injured.length,18)
 const out=[]
 rowBoat(out,{x:0,z:0},{y:0,a:.3},t,2)
 const leader=parties[2][1]
 for(const n of [leader.hat,leader.coat,leader.gun])assert.equal(out.filter(([name])=>name===n).length,1)
})

import {gateScene,raidTracks,raidPoint,raidActors,skiffPose,advanceRaid,robberyStatus} from './dist/raids.js'
import {gangBoat} from './dist/boats.js'
test('four robbery routes stay on the outer bank, using separate moorings and a two-person boat',()=>{
 for(const [target,track] of raidTracks.entries()){
   if(target===2){assert.equal(track,null);continue}
   const modes=new Set(),r={target,phase:'out'}
   for(let d=0;d<track.limit+3.1;d+=.14){
     r.d=d
     const p=raidPoint(r),boat=skiffPose(r)
     assert.ok(!insideBend(p.x,p.z)&&!insideBend(boat.x,boat.z))
     assert.ok(p.boat?shore(p.x,p.z)<.001:shore(p.x,p.z)>-.001)
     assert.ok(shore(boat.x,boat.z)<0&&Math.hypot(boat.x-pickup[0],boat.z-pickup[1])>3)
     const crew=raidActors(r,t)
     assert.deepEqual(crew.map(m=>m.member.name),['Kha','Rắn'])
     for(const m of crew)assert.ok(!insideBend(m.x,m.z))
     modes.add(p.boat?'water':d<track.end?'home':'target')
   }
   assert.deepEqual([...modes],['home','water','target'])
   r.d=(track.start+track.end)/2+3.1
   const crew=raidActors(r,t),out=[]
   assert.ok(crew.every(p=>p.boat))
   gangBoat(out,r,crew,t,()=>{})
   assert.equal(out.filter(([n])=>n==='tender').length,1)
   assert.equal(out.filter(([n])=>n==='raidOar').length,2)
   assert.equal(out.filter(([n])=>n===crew[1].member.gun).length,1)
   assert.ok(campMap(null,r).includes('<circle cx="'+raidPoint(r).x+'"'))
   assert.ok(!campMap().includes('#b4211e'))
 }
})

test('two known gang members leave, face zombies, siege another camp and bank only surviving loot',()=>{
 const outcomes=new Set()
 for(const seed of [1,2,3,4,5,98,14]){
   const g=f.start(0,t)
   g.guard.seed=seed
   const initial=structuredClone(g),o=syncOutside(g,t)
   syncOutside(g,t+60000)
   assert.ok(!o.raid)
   syncOutside(g,t+66000)
   const r=o.raid,actors=cast(g,2,t+66000)
   assert.equal(actors.length,18)
   assert.equal(actors.filter(a=>a.away&&a.raiding).length,2)
   assert.ok(situation(g,r.target,t+66000).includes(camps[r.target].name))
   let pursued=false,siege=false
   for(let at=t+66500;at<t+215000&&o.raid;at+=500){
     syncOutside(g,at)
     if(r.pressure)pursued=true
     if(!siege&&r.phase==='siege'){
       const victim=cast(g,r.target,at)
       assert.equal(victim[2].brace,1)
       assert.equal(cast(g,2,at)[6].prop,null)
       siege=true
     }
   }
   assert.ok(pursued&&o.lastRaid)
   assert.ok(siege||r.reason.includes('zombie'))
   assert.equal(o.lastRaid.delivered,r.haul)
   outcomes.add(r.haul?'success':r.stolen?'lost':r.reason.includes('zombie')?'blocked':'defended')
   assert.deepEqual(g.guard,initial.guard)
   assert.deepEqual(g.inv,initial.inv)
   assert.deepEqual(g.power,initial.power)
   assert.equal(cast(g,2,o.last).filter(p=>p.raiding).length,0)
   assert.equal(g.drop,initial.drop)
 }
 assert.deepEqual(outcomes,new Set(['success','lost','blocked','defended']))
})

test('theft debits once at the gate, settles once at home, and cannot start a new raid offline',()=>{
 const g=f.start(0,t),o=syncOutside(g,t),v=o.runners[0],home=o.runners[2]
 o.raid={id:t,target:0,d:10,phase:'siege',until:t+100,roll:99,rounds:7,contact:0,stolen:0,haul:0}
 const before=structuredClone(g)
 advanceRaid(o,t+100,.1,true,0)
 assert.equal(v.food,1);assert.equal(home.food,5)
 assert.equal(o.raid.haul,2)
 assert.match(robberyStatus(o),/2 phần ăn/)
 const copy=JSON.parse(JSON.stringify(g))
 syncOutside(copy,t+5000,false)
 assert.equal(copy.outside.runners[0].food,1)
 assert.equal(copy.outside.runners[2].food,7)
 assert.equal(copy.outside.lastRaid.delivered,2)
 assert.ok(!copy.outside.raid)
 syncOutside(copy,t+10000,false)
 assert.equal(copy.outside.runners[2].food,7)
 const offline=structuredClone(g)
 syncOutside(offline,t+DAY,false)
 assert.equal(offline.outside.lastRaid.delivered,2)
 assert.ok(!offline.outside.raid&&!offline.outside.raidIndex)
 const outcome=structuredClone(offline.outside.lastRaid)
 syncOutside(offline,t+2*DAY,false)
 assert.deepEqual(offline.outside.lastRaid,outcome)
 const stopped=before.outside
 stopped.raid.roll=0
 advanceRaid(stopped,t+100,.1,true,0)
 assert.equal(stopped.runners[0].food,3)
 assert.equal(stopped.raid.haul,0)
 assert.match(robberyStatus(stopped),/giữ được cổng/)
})

test('a robbery resumes at the saved position with smooth camera samples and equal outcomes',()=>{
 const g=f.start(0,t)
 g.guard.seed=14
 const o=syncOutside(g,t)
 syncOutside(g,t+73000)
 const positions=new Set()
 for(let n=0;n<60;n++){
   const at=t+73000+n*1000/60
   syncOutside(g,at)
   const p=cast(g,2,at,outsideFrame(o,at))[5]
   positions.add(p.x+','+p.z)
 }
 assert.equal(positions.size,60)
 const copy=JSON.parse(JSON.stringify(g))
 for(let at=t+74000;at<=t+200000;at+=500)syncOutside(g,at)
 syncOutside(copy,t+200000)
 assert.deepEqual(copy.outside,g.outside)
 assert.equal(o.lastRaid.delivered,1)
 assert.ok(o.nextRaid>o.lastRaid.at)
 for(let at=o.last+500;at<o.nextRaid;at+=500)syncOutside(g,at)
 syncOutside(g,o.nextRaid-100)
 assert.ok(!o.raid)
 syncOutside(g,o.nextRaid)
 assert.ok(o.raid&&o.raid.target!==o.lastRaid.target)
})

test('software follow reuses only the static overlap and keeps fresh colour, depth and actors on every edge',async()=>{
 const {instance:{exports:e}}=await WebAssembly.instantiate(fs.readFileSync('dist/engine.wasm'),{env:{abort(){throw Error('aborted')}}})
 const data=gunzipSync(fs.readFileSync('dist/village.bin.gz'))
 const models=JSON.parse(fs.readFileSync('dist/models.json'))
 new Uint8Array(e.memory.buffer,65536,data.length).set(data)
 const w=427,h=354,px=69,pitch=.81,yaw=-.42,s=Math.sin(yaw),c=Math.cos(yaw)
 const draw=([,p,n,f],mode,x,z)=>e.draw(65536+p,n,f,mode,x,0,z,.17,1,1,1,0)
 const tree=models.find(([name])=>name==='oak')
 const camera=(dx,dy)=>e.camera(w,h,px,yaw,pitch,(dx*c+dy*s/Math.sin(pitch))/px,(-dx*s+dy*c/Math.sin(pitch))/px)
 const read=(ptr,x,y)=>[new Uint32Array(e.memory.buffer,ptr,w*h)[x+y*w],e.pick(x,y)]
 for(const [dx,dy] of [[97,0],[-72,111],[0,-68],[57,-129],[-79,-86],[84,87]]){
   camera(0,0);e.begin(0);draw(models[0],0,0,0);e.begin(3)
   draw(tree,3,0,0)
   const ptr=camera(dx,dy)
   e.scroll(dx,dy);draw(models[0],0,0,0)
   e.liveCrop(14,20,w-28,h-40);draw(tree,3,1.8,1.2)
   const pixels=[]
   for(let y=20;y<h-20;y+=9)for(let x=14;x<w-14;x+=9)pixels.push([x,y,...read(ptr,x,y)])
   camera(dx,dy);e.begin(0);draw(models[0],0,0,0);e.begin(3);draw(tree,3,1.8,1.2)
   for(const [x,y,rgb,d] of pixels){
     const [full,depth]=read(ptr,x,y)
     assert.ok(Math.abs(depth-d)<.002,'depth at '+[dx,dy,x,y])
     for(const shift of [0,8,16,24])assert.ok(Math.abs((rgb>>>shift&255)-(full>>>shift&255))<=1,'colour at '+[dx,dy,x,y])
   }
 }
 const pose={x:10,z:11,yaw,pitch,zoom:2}
 const next=(cache,cam)=>viewport(cache,cam,527,729,1,95,true,true)
 const {cache}=next(null,pose)
 const moved={...pose,x:pose.x+2.5,z:pose.z+.34}
 const follow=next(cache,moved)
 assert.ok(follow.shift)
 assert.ok(Math.hypot(follow.cache.x-moved.x,follow.cache.z-moved.z)<.012)
 assert.ok(!next(cache,{...moved,pitch:.71}).shift)
 assert.ok(!next(cache,{...moved,x:111}).shift)
})

import {territories,insidePlot,gateZ} from './dist/territories.js'
test('school and garage routes leave the gate clear, avoid equipment and give every resident room',async()=>{
 const {campMesh}=await import('./dist/settlements.js')
 const {yards}=await import('./dist/camp-yards.js')
 const {spots,assign,campDay}=await import('./dist/camp-life.js')
 // Clip a segment against each rotated footprint in the object's own axes.
 function clear([x,z],[u,v],[cx,cz,w,d,a]){
   const c=Math.cos(a),s=Math.sin(a)
   let low=0,high=1
   for(const [start,delta,half] of [
     [(x-cx)*c-(z-cz)*s,(u-x)*c-(v-z)*s,w],
     [(x-cx)*s+(z-cz)*c,(u-x)*s+(v-z)*c,d]
   ]){
     if(!delta){if(Math.abs(start)>half)return true;continue}
     const t=(-half-start)/delta,q=(half-start)/delta
     low=Math.max(low,Math.min(t,q));high=Math.min(high,Math.max(t,q))
   }
   return low>high
 }
 for(const i of [0,2]){
   for(const packed of [false,true]){
     campMesh(i,packed?[]:null)
     const {solid,lane}=yards[i]
     for(const obstacle of solid){
       const [u,v,w,d,a]=obstacle,c=Math.cos(a),s=Math.sin(a)
       for(let k=1;k<lane.length;k++)assert.ok(clear(lane[k-1],lane[k],obstacle))
       const gate=[[-1,0],[1,0],[1,gateZ],[-1,gateZ]]
       gate.forEach((corner,j)=>assert.ok(clear(corner,gate[(j+1)%4],obstacle)))
       assert.ok(Math.abs(u)>1||v<0||v>gateZ)
       for(const {x,z,h} of spots[i]){
         assert.ok(insidePlot(territories[i],x,z))
         if(h>0&&x===u&&z===v)continue // ladder inside a lookout
         const dx=Math.abs((x-u)*c-(z-v)*s)-w,dz=Math.abs((x-u)*s+(z-v)*c)-d
         assert.ok(Math.hypot(Math.max(0,dx),Math.max(0,dz))>=.15)
         const distance=([a,b])=>Math.hypot(a-x,b-z)
         const near=lane.reduce((a,b)=>distance(a)<distance(b)?a:b)
         assert.ok(clear([x,z],near,obstacle),i+' route from '+[x,z]+' crosses '+obstacle)
       }
     }
   }
   const jobs=parties[i].map(()=>7),key={}
   const {out,taken}=assign(i,jobs)
   assert.equal(taken.size,jobs.length)
   for(const [j,a] of spots[i].entries())for(const b of spots[i].slice(j+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.55)
   let last=[],steps=0
   for(let ms=0;ms<=600000;ms+=250){
     if(ms===187500)jobs[2]=5
     if(ms===290000)jobs[2]=7
     const day=campDay(key,i,jobs,noonVN+ms)
     last=out.map((_,k)=>{
       const p=day.at(k),q=last[k]
       if(q)assert.ok(Math.hypot(p.x-q.x,p.z-q.z,p.h-q.h)<=.3)
       if(p.walking)steps++
       return p
     })
   }
   assert.ok(steps>0)
   const asleep=parties[i].map(()=>1)
   for(const [hour,hidden] of [[20,false],[21,true],[5,true],[6,false]]){
     const at=Date.UTC(2027,0,2,hour-7)
     assert.equal(campDay({},i,asleep,at).at(2).hidden,hidden)
   }
 }
})
test('garage mechanics split between the workbench and both ends of the wreck',()=>{
 const g=f.start(0,noonVN),camp=camps[2]
 const crew=cast(g,2,noonVN).filter(p=>p.trade===2)
 const repair=crew.filter(p=>p.prop==='hammer')
 assert.ok(repair.length>=2)
 assert.ok(repair.some(p=>p.x<camp.x)&&repair.some(p=>p.x>camp.x))
 assert.ok(crew.filter(p=>p.prop==='box').length<=1)
 for(const p of crew){
   const props=[]
   drawScout(p,name=>props.push(name))
   assert.equal(props.filter(x=>x==='box').length,+(p.prop==='box'))
   if(p.prop==='lantern')assert.ok(props.includes('handTorch'))
 }
})

test('camp boundaries, terrain, gates, jobs and map agree on five different footprints',()=>{
 const areas=new Set(),g=f.start(0,t),o=syncOutside(g,t)
 assert.equal(territories.length,camps.length)
 const shape=campMap()
 assert.equal((shape.match(/<polygon class="territory"/g)||[]).length,5)
 let bytes=0
 for(const [i,c] of camps.entries()){
   const p=c.plot
   assert.equal(p,territories[i])
   assert.ok(shape.includes('fill="'+p.ink+'"'))
   areas.add(Math.round(p.area))
   assert.equal(shelter(c.x,c.z+gateZ-.01),i)
   assert.equal(shelter(c.x,c.z+gateZ+.01),-1)
   assert.equal(insidePlot(p,p.left-.5,0),false)
   for(const e of p.edges){
     assert.ok(e.x*e.v-e.z*e.u<=0,'yard surface fan must be inside the fence')
     for(let j=0;j<=10;j++){
       const x=c.x+e.x+e.dx*j/10,z=c.z+e.z+e.dz*j/10
       assert.equal(shelter(x,z),i)
       assert.ok(Math.abs(groundY(x,z)-floor-c.h)<1e-6,c.name+' on sloped ground')
     }
   }
   const gate=gateMesh(i)
   bytes+=packScenery(gate).bytes.length
   assert.equal(gate.name,'entry_'+i)
   for(let n=0;n<gate.positions.length;n+=3){
     const x=gate.positions[n],z=gate.positions[n+2]
     assert.ok(Math.abs(-1+x*Math.cos(1.54)+z*Math.sin(1.54))>.72,c.name+' gate clearance')
   }
   for(const actor of cast(g,i,t))assert.equal(shelter(actor.x,actor.z),i)
   for(let k=0;k<600;k++){
     const w=campWork(g,i,t+k*487)
     assert.equal(shelter(c.x+w.x,c.z+w.z),i)
   }
 }
 assert.ok(o.runners.every(r=>r.d===0))
 assert.equal(areas.size,5)
 assert.ok(camps[3].plot.area>3*camps[4].plot.area&&camps[2].plot.area>2*camps[1].plot.area)
 assert.ok(outfitBase+gunzipSync(fs.readFileSync('dist/outsiders.bin.gz')).length+1+bytes<20500000)
})
test('loading after extended walls drops blocked pursuit goals and keeps active trips and loot',()=>{
 const g=f.start(0,t),o=syncOutside(g,t)
 syncOutside(g,t+68000)
 assert.ok(o.raid)
 const raid=structuredClone(o.raid)
 const id=166
 o.pursuit.actors[id]={x:camps[2].x+5.21,z:camps[2].z+2.27,goal:99999,target:5,blend:1}
 o.raid.pressure++
 const copy=f.migrate(structuredClone(g),t+68000)
 assert.ok(!copy.outside.pursuit.actors[id])
 assert.deepEqual(copy.outside.raid,raid)
 assert.deepEqual(copy.outside.runners.map(r=>r.food),o.runners.map(r=>r.food))
 assert.doesNotThrow(()=>syncOutside(copy,t+71000))
})

import {bases} from './dist/outpost-sites.js'
import {syncOutposts,issueOrder,fieldState,secureBase,intercept as stationIntercept,equipment} from './dist/outposts.js'
test('Minh outposts are independent across old saves, orders, crews and outside camps',()=>{
 const g=f.start(1,t)
 delete g.outposts
 const old=f.migrate(g,t+DAY)
 assert.equal(old.outposts.length,sectors.length)
 assert.equal(new Set(bases.map(b=>b.captain)).size,sectors.length)
 assert.equal(old.outposts[0].joined,t+DAY)
 const orig=structuredClone(old)
 assert.equal(issueOrder(old,0,2,t+DAY+HOUR),true)
 assert.equal(issueOrder(old,0,8,t+DAY+HOUR),false)
 assert.equal(issueOrder(old,7,1,t+DAY+HOUR),false)
 syncOutposts(old,t+DAY*6)
 assert.deepEqual(old.inv,orig.inv)
 assert.deepEqual(old.guard,orig.guard)
 assert.deepEqual(old.power,orig.power)
 assert.deepEqual(old.outside,orig.outside)
 syncOutposts(orig,t+DAY*6)
 assert.ok(old.outposts[0].food>orig.outposts[0].food)
 assert.deepEqual(old.outposts.slice(1),orig.outposts.slice(1))
 f.restoreMode(old,2,null,t+DAY*6)
 assert.deepEqual(old.outposts,f.start(2,t+DAY*6).outposts)
})
test('Minh outposts plant, eat, water and harvest offline exactly as during play',()=>{
 const g=f.start(0,t),copy=structuredClone(g)
 assert.equal(fieldState(g.outposts[0],t+DAY)[0].progress,.5)
 for(const s of [g,copy])issueOrder(s,0,2,t+7*HOUR)
 for(let i=8;i<=720;i++){
   syncOutposts(g,t+i*HOUR)
   for(const s of g.outposts)assert.ok(s.food>0&&s.water>0)
 }
 syncOutposts(copy,t+30*DAY)
 syncOutposts(copy,t+30*DAY)
 assert.deepEqual(g.outposts,copy.outposts)
 assert.ok(g.outposts.every(s=>s.harvests>18&&s.beds.length===3))
})
test('Minh outposts repel the same hostile wave locally and only intercept the assigned river sector on orders',()=>{
 for(let i=0;i<bases.length;i++){
   const g=f.start(0,t),b=g.guard
   b.next=t
   issueOrder(g,i,1,t)
   tickGuard(g,t,()=>(i+.5)/7)
   const n=b.raid.raiders.length
   tickGuard(g,t+3700)
   assert.equal(b.raid.raiders[0].result,'outpost')
   const copy=structuredClone(g)
   syncGuard(copy,t+90000)
   const s=copy.outposts[i]
   assert.equal(s.ammo,24000-4-2*n)
   assert.equal(s.intercepts,n)
   assert.equal(s.defended,1)
   assert.equal(copy.guard.armory.watch,180)
   assert.equal(copy.guard.stops.outpost,n)
   assert.ok(copy.outposts.every((b,k)=>k===i||b.ammo===24000))
   syncGuard(g,t+90000)
   assert.deepEqual(copy.outposts,g.outposts)
 }
})
test('Minh outposts never fire retroactively or use the hill stock when empty',()=>{
 const g=f.start(0,t),b=g.guard
 b.next=t
 tickGuard(g,t,()=>.96)
 const i=b.raid.sector,s=g.outposts[i]
 issueOrder(g,i,1,t+3900)
 tickGuard(g,t+4000)
 assert.equal(s.ammo,23996)
 assert.equal(s.intercepts,0)
 s.ammo=0
 tickGuard(g,t+70000)
 assert.equal(s.ammo,0)
 assert.equal(b.stops.tower,2)
 assert.equal(b.stops.turret,1)
 assert.equal(b.armory.rounds,300000-burstRounds)
})

import {baseAt} from './dist/outpost-sites.js'
import {withOutposts,drawOutposts,defenseMeshes,riverDrone,stationLamps} from './dist/outpost-scene.js'
test('Seven private watch stations are reachable on the map, dry, clear of outside camps and zombie paths',()=>{
 const map=campMap(null,null,2),land=createLandscape(),w=withOutposts(land),wild=createWildlife()
 assert.equal(map.match(/data-a="lookBase-/g).length,7)
 assert.equal(map.match(/atlasBase invaded/g).length,1)
 assert.equal(w.items.length,land.items.length+7)
 assert.equal(camps.length,5)
 for(const [i,b] of bases.entries()){
   assert.ok(map.includes('data-a="lookBase-'+i+'"'))
   assert.ok(map.includes(b.captain))
   const mesh=w.props['camp_base'+i]
   assert.ok(packScenery(mesh).faces>1000)
   assert.ok(mesh.positions.every(Number.isFinite))
   for(let u=-4;u<=4;u++)for(let v=-3;v<=3;v++){
     const x=b.x+u,z=b.z+v
     assert.equal(baseAt(x,z),b)
     assert.ok(bank(x,z)>0&&shelter(x,z,2)<0)
     assert.ok(Math.abs(groundY(x,z)-floor-b.h)<.002)
     assert.equal(baseAt(...wild.pops.pushOutCore(x,z),2.94),undefined)
   }
 }
 for(const [,x,,z] of land.items)assert.ok(!baseAt(x,z,1))
 for(const mesh of defenseMeshes())assert.ok(packScenery(mesh).faces>0)
})
test('All seven stations have four elevated corner mounts, an animated radar and independent gate lights',()=>{
 const g=f.start(0,t)
 g.power.cut=true
 assert.match(equipment,/4 tháp súng máy nòng đôi/)
 const scene=at=>{
   const out=[]
   drawOutposts(g,{sees:()=>true},at,(...args)=>out.push(args))
   return out
 }
 const first=scene(t),later=scene(t+500)
 for(const b of bases){
   const nearby=([,x,z])=>Math.hypot(x-b.x,z-b.z)<7
   const guns=first.filter(p=>p[0]==='baseTurret'&&nearby(p))
   assert.equal(guns.length,4)
   assert.ok(guns.every(p=>p[5]>floor+b.h+4.9))
   assert.equal(new Set(guns.map(([,x,z])=>[Math.sign(x-b.x),Math.sign(z-b.z)].join())).size,4)
   const radar=frames=>frames.find(p=>p[0]==='baseRadar'&&nearby(p))
   assert.ok(radar(first)[5]>floor+b.h+7)
   assert.notEqual(radar(first)[3],radar(later)[3])
   const lights=stationLamps(b)
   assert.equal(lights.length,2)
   assert.ok(lights[0][0]<b.x&&lights[1][0]>b.x)
   assert.ok(lights.every(([,y,z,zone])=>zone==='camp'&&y>floor+b.h+3&&z>b.z+4))
 }
})
import {stationMesh,detailedStations,fromWork} from './dist/outpost-yards.js'
import {gunX,gunZ,mountHeight} from './dist/outpost-sites.js'
test('Detailed stations keep crew, gate lane, truck bays and gun arcs clear of their walls and props',async()=>{
 const {boardingPose}=await import('./dist/relief-scene.js')
 const packs=detailedStations(unpackWilds(gunzipSync(fs.readFileSync('dist/camp.bin.gz'))))
 // Shortest distance from an upright line to the part of a mesh between two heights.
 const clip=(poly,y,keep)=>poly.flatMap((p,i)=>{
   const q=poly[(i+1)%poly.length],a=keep*(p[1]-y)>=0,b=keep*(q[1]-y)>=0,t=(y-p[1])/(q[1]-p[1])
   return [...(a?[p]:[]),...(a!==b?[p.map((v,k)=>v+(q[k]-v)*t)]:[])]
 })
 const gap=(tris,x,z,low,high,reach=.6)=>{
   let best=reach
   for(const t of tris){
     if(t.a>x+best||t.b<x-best||t.c>z+best||t.d<z-best||t.low>high||t.high<low)continue
     const poly=clip(clip(t.p,low,1),high,-1)
     let inside=0
     poly.forEach((p,i)=>{
       const q=poly[(i+1)%poly.length],u=q[0]-p[0],v=q[2]-p[2],k=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[2])*v)/(u*u+v*v||1)))
       best=Math.min(best,Math.hypot(p[0]+u*k-x,p[2]+v*k-z))
       if((p[2]>z)!==(q[2]>z)&&x<p[0]+u*(z-p[2])/v)inside^=1
     })
     if(inside)return 0
   }
   return best
 }
 assert.deepEqual(packs.map(([base])=>base.station),[1,2,3,4,5,6,7])
 for(const pack of packs)for(const meshes of [[stationMesh(pack[0].station-1)],pack]){
   const i=pack[0].station-1
   assert.equal(pack[0].name,'camp_base'+i)
   assert.equal(pack[0].deskX,-1.9*bases[i].driveSide)
   assert.ok(pack.every(m=>m.indices.length&&m.positions.every(Number.isFinite)&&m.normals.every(Number.isFinite)))
   const b=bases[i],tris=meshes.flatMap(({positions:p,indices})=>{
     const out=[]
     assert.ok(p.length/3<=65535)
     for(let k=0;k<indices.length;k+=3){
       const q=[0,1,2].map(j=>[...p.subarray(3*indices[k+j],3*indices[k+j]+3)]),[x,y,z]=[0,1,2].map(j=>q.map(v=>v[j]))
       out.push({p:q,a:Math.min(...x),b:Math.max(...x),c:Math.min(...z),d:Math.max(...z),low:Math.min(...y),high:Math.max(...y)})
     }
     return out
   })
   // Index full bounding boxes. A clearance disc only touches triangles
   // from these cells, even across the origin and shared cell boundaries.
   const cells=new Map()
   function eachCell(a,b,c,d,fn){
     for(let u=Math.floor(a);u<=b;u++)for(let v=Math.floor(c);v<=d;v++)fn(u+','+v)
   }
   for(const q of tris)if(q.high>.105)eachCell(q.a,q.b,q.c,q.d,id=>{
     if(!cells.has(id))cells.set(id,[])
     cells.get(id).push(q)
   })
   const clear=(x,z,want,what,low=.3,high=1.35)=>{
     const r=want+.01
     let d=r
     eachCell(x-r,x+r,z-r,z+r,id=>{if(cells.has(id))d=gap(cells.get(id),x,z,low,high,d)})
     assert.ok(d>=want,`${b.name} ${what} tại ${x.toFixed(2)}, ${z.toFixed(2)} cách ${d.toFixed(2)}`)
   }
   const g=f.start(0,t)
   const floors=tris.filter(q=>q.low<.14)
   for(let s=0;s<90;s+=1.5){
     g.outposts[i].wounded=s<45?{name:b.squad[2],until:t+1e9}:null
     const crew=[]
     drawOutposts(g,{sees:x=>x===b.x},t+s*1000,(name,x,z,a,k,y)=>{if(name.startsWith('coat'))crew.push([x-b.x,z-b.z,y-floor-b.h])})
     assert.equal(crew.length,8)
     const yard=crew.filter(p=>p[2]<2)
     assert.equal(yard.length,7)
     for(const [k,[x,z]] of yard.entries()){
       clear(x,z,.17,'người đứng')
       for(const [u,v] of yard.slice(k+1))assert.ok(Math.hypot(u-x,v-z)>.75,`${b.name} hai người sát nhau ${[x,z,u,v].map(n=>n.toFixed(2))}`)
     }
   }
   const j={source:i,start:t,board:5600,back:t+60000,end:t+65600}
   for(let k=0;k<4;k++)for(let ms=0;ms<5600;ms+=100){
     const p=boardingPose(j,k,t+ms)
     if(p){const q=fromWork(i,k,p);clear(q.x-b.x,q.z-b.z,.13,'đường lên xe '+k)}
   }
   for(let z=3.1;z<8;z+=.3)clear(0,z,1,'lối cổng',.2,3.1)
   for(const e of [-1,1])for(let x=1.71;x<11;x+=.3)for(const z of [5.5,6.12,6.74])clear(e*x,z,.25,'ô đỗ xe',.13,1.9)
   // Sweep both barrels through the whole idle arc, then follow the sight line.
   for(const side of [-1,1])for(const end of [-1,1])for(let a=-.49;a<=.49;a+=.07)for(const off of [-.25,.25])for(let r=.7;r<(end>0?6:2.4);r+=.15){
     const yaw=side*((end>0?.73:Math.PI-.73)+a),y=mountHeight(end)-r*.09
     clear(side*gunX+r*Math.sin(yaw)+off*Math.cos(yaw),end*gunZ+r*Math.cos(yaw)-off*Math.sin(yaw),.06,'nòng súng',y-.08,y+.08)
   }
   // Two level surfaces on one spot must differ enough to never flicker.
   const flat=floors.filter(({p:[u,v,w],low,high})=>high<.14&&high-low<.002&&(v[2]-u[2])*(w[0]-u[0])-(v[0]-u[0])*(w[2]-u[2])>.01)
   for(let x=-5.43;x<5.5;x+=.21)for(let z=-3.37;z<8;z+=.19){
     const at=flat.filter(s=>s.a<=x&&s.b>=x&&s.c<=z&&s.d>=z&&gap([s],x,z,-1,1,.01)===0).map(s=>s.high).sort((a,b)=>a-b)
     for(let k=1;k<at.length;k++)assert.ok(at[k]-at[k-1]>.004,`${b.name} nền trùng ở ${x.toFixed(2)}, ${z.toFixed(2)}`)
   }
 }
})
test('Outpost gunners, workers, rotating turret and drone use live station and raid state on screen',()=>{
 const game=f.start(0,t),b=game.guard
 const draws=at=>{
   const out=[]
   const pose=(...args)=>out.push(args)
   drawOutposts(game,{sees:x=>x===bases[0].x},at,pose)
   if(b.raid)riverDrone(pose,b.raid,game.outposts[0],at,climber)
   assert.ok(out.every(([key,...p])=>key&&p.every(Number.isFinite)))
   return out
 }
 const first=draws(t)
 for(const key of ['baseTurret','baseDrone','boot','wateringCan','gunViper','sprout'])assert.ok(first.some(p=>p[0]===key),key)
 assert.equal(first.filter(([k])=>k==='boot').length,16)
 assert.notDeepEqual(first.find(p=>p[0]==='baseTurret'),draws(t+900).find(p=>p[0]==='baseTurret'))
 issueOrder(game,0,1,t)
 b.next=t
 tickGuard(game,t,()=>.01)
 assert.ok(draws(t+1200).some(p=>p[0]==='intruder1'))
 tickGuard(game,t+3000)
 assert.ok(draws(t+3000).some(p=>p[0]==='offd939'))
 tickGuard(game,t+3600)
 const active=draws(t+3610)
 assert.equal(active.filter(([key])=>key==='baseDrone').length,1)
 assert.ok(active.find(([key])=>key==='baseDrone')[1]>-30)
})

import {syncRescue,guestRequest,rescuers,dispatchRescue,headcount} from './dist/rescue.js'
import {rescueBoard,requestCard,dutyRoster,fenceReport} from './dist/rescue-panel.js'
const rescueBtn=(text,action,cls,disabled)=>'<button data-a="'+action+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
import {outerWalkers} from './dist/wildlife.js'
import {perimeterPost,contactName,contactPlace,surrounded} from './dist/perimeter.js'
const patrolClock=Date.UTC(2026,11,30,0)
function observeDefense(g,target){
 for(let now=patrolClock;now<patrolClock+600000;now+=500){
   syncRescue(g,now,true)
   assert.equal(g.rescue.call,null)
   if(g.outposts[target].sweep)return now
 }
 assert.fail('No contact at M'+(target+1))
}
// Fixtures reproduce trips already paid for in old versions. New games
// cannot initiate these transfers or claim their rewards.
function paidTrip(g,at,target,source,item='water',contact=null){
 const size=contact?4:3,travel=stationRoute(source,target).travel,arrival=at+travel
 const back=arrival+(contact?29000:18000),gain=contact?{}:{[item]:item==='water'?6:5}
 const s=g.outposts[source]
 s.food-=size+(gain.food||0);s.water-=size+(gain.water||0);s.ammo-=size*6
 return g.rescue.job={target,source,at,contact,item,gain,size,start:at,arrival,back,end:back+travel,road:true,truck:source,
   work:contact?'Giải vây':'Tiếp tế',reward:contact?{broken:1,metal:2}:{cloth:2,medicine:1}}
}
test('No station request or offline attack, and walkers on a single flank do not trigger a sweep',()=>{
 const g=f.start(0,patrolClock)
 g.rescue={round:2,next:patrolClock,call:{at:patrolClock,until:patrolClock+60000,target:1}}
 f.migrate(g,patrolClock)
 assert.equal(g.rescue.call,null)
 for(let n=0;n<48;n++){
   syncRescue(g,patrolClock+n*60000,true)
   assert.equal(g.rescue.call,null)
 }
 const target=5
 let k=2,at=patrolClock
 while(!surrounded(target,k=2,at,outerWalkers(at))&&!surrounded(target,k=3,at,outerWalkers(at)))at+=1000
 const p=perimeterPost(target,k,at)
 const walkers=outerWalkers(at)
 const group=surrounded(target,k,at,walkers)
 assert.ok(group)
 assert.equal(surrounded(target,k,at,group.pack.slice(0,2)),null)
 assert.equal(surrounded(target,k,at,group.pack.map((w,i)=>({...w,z:p.z+i+.7}))),null)
 const wounded=f.start(0,patrolClock)
 for(const s of wounded.outposts)s.wounded={until:at+DAY}
 for(let ts=at-2500;ts<=at;ts+=500)syncRescue(wounded,ts,true)
 assert.equal(wounded.rescue.call,null)
})
test('Seven fortified stations repel real walkers locally even during blackouts without calling Minh',()=>{
 for(let i=0;i<7;i++){
   const g=f.start(0,patrolClock),station=g.outposts[i]
   g.power.cut=true
   g.life.activity={key:'sleep',since:patrolClock}
   const before=structuredClone(g)
   const at=observeDefense(g,i),q=station.sweep,c=q.contact
   assert.ok(q.spent===2*c.pack.length)
   assert.equal(station.ammo,24000-q.spent)
   assert.ok(!g.rescue.call&&!g.rescue.job)
   assert.ok(!alerts(g,at).some(a=>a[4].startsWith('sos')))
   assert.match(frontPanel(g,at,{btn:rescueBtn}),/atlasBase holding/)
   assert.doesNotMatch(frontPanel(g,at,{btn:rescueBtn}),/Cầu cứu|siege-/)
   for(const key of ['inv','life','guard','power','outside','frontier'])assert.deepEqual(g[key],before[key])
   const snapshot=outerWalkers(at)
   for(const p of c.pack)assert.deepEqual(snapshot.find(v=>v.id===p.id),p)
   const copy=f.migrate(JSON.parse(JSON.stringify(g)),at+2000)
   const frames=[]
   drawOutposts(copy,{sees:x=>x===bases[i].x},at+2000,(...a)=>frames.push(a))
   const guns=frames.filter(([name])=>name==='baseTurret')
   assert.equal(guns.length,4)
   assert.ok(guns.every(([name,x,z,a,scale,y])=>y>c.y+3.5))
   assert.ok(guns.some(([name,x,z,a,scale,y,tilt])=>Math.sign(x-bases[i].x)===c.side&&tilt<-.2))
   const fired=[]
   for(let ms=at+2000;ms<q.released;ms+=700){
     drawOutposts(copy,{sees:x=>x===bases[i].x},ms,(name,x,z)=>{
       if(name==='offd939'){
         assert.equal(Math.sign(x-bases[i].x),c.side)
         fired.push(Math.sign(z-bases[i].z))
       }
     })
   }
   assert.equal(fired.length,q.spent)
   assert.equal(fired[0],-1)
   assert.equal(fired.at(-1),1)
   assert.equal(copy.outposts[i].ammo,station.ammo)
   assert.equal(frames.filter(([name])=>name.startsWith('coat')).length,8)
   const frame=createWildlife().sample(0,null,{now:at+2000,outposts:copy.outposts,rescue:copy.rescue})
   assert.ok(frame.filter(([name,x,,z])=>name.startsWith('wildZombie')&&Math.hypot(x-c.x,z-c.z)<4.2).length>=3)
   const back=f.migrate(copy,q.released+60000)
   assert.ok(!back.outposts[i].sweep&&!back.rescue.job&&!back.rescue.call)
   assert.equal(back.outposts[i].lastSweep.count,c.pack.length)
   assert.equal(back.outposts[i].ammo,station.ammo)
   assert.equal(back.outposts[i].crew,8)
   assert.equal(back.guard.materials,undefined)
 }
})
test('Station radio and muzzle flashes agree with the rounds left, including after reload',()=>{
 for(const ammo of [0,1,3,6]){
   const g=f.start(0,patrolClock),post=g.outposts[5]
   assert.equal(fenceReport(post,patrolClock),'')
   post.ammo=ammo
   const at=observeDefense(g,5),q=post.sweep
   const read=()=>fenceReport(post,at)
   assert.match(read(),/Đang giữ rào/)
   assert.equal(read().includes('cổng thép'),!ammo)
   let flashes=0
   for(let ms=at+2000;ms<q.released;ms+=700)
     drawOutposts(g,{sees:x=>x===bases[5].x},ms,name=>{if(name==='offd939')flashes++})
   assert.equal(flashes,ammo)
   const left=fenceReport(post,q.released)
   assert.ok(left.includes(ammo?'Đã dùng '+ammo+' viên':'không nổ súng'))
   const back=f.migrate(structuredClone(g),q.released+6000)
   assert.equal(fenceReport(back.outposts[5],q.released+6000),left)
   assert.match(fenceReport(back.outposts[5],q.released+DAY),/ngày 30\/12/)
   assert.equal(back.outposts[5].ammo,0)
 }
})
test('A gate raid during a sweep leaves the rear mount covering the flank without extra rounds',()=>{
 const g=f.start(0,patrolClock),i=5,b=bases[i],s=g.outposts[i]
 const at=observeDefense(g,i),q=s.sweep,last=q.released-700
 const raid=g.guard.raid={sector:i,raiders:[{start:last-3000}]}
 assert.ok(raid.raiders[0].start>at)
 secureBase(g,raid,last)
 const flashes=ms=>{
   const out=[]
   drawOutposts(g,{sees:x=>x===b.x},ms,(key,x,z)=>{
     if(key==='offd939')out.push([Math.sign(x-b.x),Math.sign(z-b.z)])
   })
   return out
 }
 assert.deepEqual(flashes(last).filter(([,z])=>z<0),[[q.contact.side,-1],[q.contact.side,-1]])
 assert.deepEqual(flashes(last).filter(([,z])=>z>0),[[-1,1],[-1,1]])
 assert.deepEqual(flashes(last+160),[[1,1],[1,1]])
 secureBase(g,raid,last+160)
 assert.equal(s.ammo,24000-q.spent-4)
 assert.match(dutyRoster(g,i,last),/Đã chặn 1 lượt đột nhập/)
 issueOrder(g,i,1,last+200)
 assert.ok(stationIntercept(g,i,last+400))
 assert.match(dutyRoster(g,i,last+400),/Drone đã đánh chặn 1 lượt/)
 assert.equal(s.ammo,24000-q.spent-6)
})
test('A raid at one gate does not stand down other watch stations',()=>{
 const g=f.start(0,patrolClock)
 delete g.outposts[0].crew
 assert.equal(headcount(g,0,patrolClock),8)
 syncOutposts(g,patrolClock)
 g.guard.raid={sector:0}
 const at=observeDefense(g,5)
 assert.ok(g.outposts[5].sweep)
 assert.ok(!g.outposts[0].sweep&&!g.rescue.call&&!g.rescue.job)
 assert.equal(headcount(g,5,at),8)
})
test('With empty magazines the perimeter holds without muzzle flash or borrowing rounds',()=>{
 const g=f.start(0,patrolClock)
 for(const s of g.outposts)s.ammo=0
 const at=observeDefense(g,5),s=g.outposts[5],events=[]
 assert.equal(s.sweep.spent,0)
 drawOutposts(g,{sees:x=>x===bases[5].x},at+2000,name=>events.push(name))
 assert.ok(!events.includes('offd939'))
 assert.equal(events.filter(n=>n==='baseTurret').length,4)
 syncRescue(g,at+DAY,false)
 assert.equal(s.ammo,0)
 assert.ok(!s.sweep&&!g.rescue.job&&!g.rescue.call)
 assert.equal(g.guard.armory.rounds,300000)
})
test('Low stores are replenished by local shifts and never ask for supplies or empty another stockpile',()=>{
 const g=f.start(0,t),s=g.outposts[4]
 s.water=0;s.food=0;s.ammo=0
 const before=structuredClone(g),normal=f.start(0,t)
 syncRescue(g,t,true)
 assert.equal(g.rescue.call,null)
 assert.ok(!dispatchRescue(g,1,t,false,t))
 assert.match(ops.planOperation(g,8,0,4,t).blocked,/dự trữ/)
 syncOutposts(g,t+6*HOUR)
 assert.ok(s.water>0&&s.food>0)
 syncOutposts(g,t+3*DAY);syncOutposts(normal,t+3*DAY)
 assert.ok(s.water>=32&&s.food>0)
 assert.equal(s.ammo,0)
 for(let i=0;i<7;i++)if(i!==4)assert.deepEqual(g.outposts[i],normal.outposts[i])
 for(const key of ['inv','guard','power','outside'])assert.deepEqual(g[key],before[key])
})
test('A pending legacy SOS is retired without charging a truck or accepting stale commands',()=>{
 const g=f.start(0,t),at=t+46000
 const original=structuredClone(g.outposts)
 for(const q of [{target:3,item:'water'},{target:2,contact:{slot:3}}]){
   g.rescue.call={...q,id:at,at,until:at+HOUR}
   g.rescue.rest=[at+HOUR]
   assert.equal(requestCard(g,g.rescue.call,at,rescueBtn),'')
   assert.deepEqual(rescuers(g,g.rescue.call),[])
   assert.ok(!dispatchRescue(g,1,at,false,at))
   f.migrate(g,at)
   assert.ok(!g.rescue.call&&!g.rescue.job&&!g.rescue.rest)
   assert.deepEqual(g.outposts,original)
   assert.equal(g.guard.materials,undefined)
 }
})
test('Guest aid respects ammunition, watch strength, isolated power and reserves',()=>{
 const g=f.start(0,t),id=arrive(g,2,t)
 const s=g.outposts[1],old=structuredClone(s)
 for(const [key,n] of [['water',32],['food',24],['ammo',23],['crew',6]]){
   s[key]=n
   assert.ok(!dispatchRescue(g,1,id,true,t))
   Object.assign(s,old)
 }
 g.guard.raid={sector:1}
 assert.ok(!dispatchRescue(g,1,id,true,t))
 g.guard.raid=null;g.power.cut=true
 assert.ok(!dispatchRescue(g,1,id,true,t))
 assert.deepEqual(s,old)
})
test('Legacy transfers at all seven stations maintain the garrison and collect only on return across reloads',()=>{
 const visited=new Set(),kinds=new Set()
 for(let n=0;n<7;n++){
   const g=f.start(0,patrolClock)
   const at=patrolClock+46000
   const key=n%2?'food':'water'
   const target=n,source=(n+1)%7
   visited.add(target);kinds.add(key)
   issueOrder(g,source,2,at)
   const original=structuredClone(g),before=g.outposts[source]
   const j=paidTrip(g,at,target,source,key),q=j
   assert.ok(!dispatchRescue(g,source,q.id,false,at))
   assert.deepEqual(g.inv,original.inv)
   assert.deepEqual(g.guard,original.guard)
   assert.equal(before.order,2)
   const size=3
   assert.equal(j.size,size)
   assert.deepEqual([before.food,before.water,before.ammo],[original.outposts[source].food-size-(q.gain.food||0),original.outposts[source].water-size-(q.gain.water||0),original.outposts[source].ammo-size*6])
   assert.equal(headcount(g,source,j.arrival),8-size)
   assert.equal(headcount(g,target,j.arrival-1),8)
   assert.equal(headcount(g,target,j.arrival),8+size)
   assert.equal(headcount(g,target,j.back),8)
   const ready=rescueBoard(g,j.arrival,rescueBtn)
   assert.ok(ready.includes('followRelief-'+j.start))
   assert.ok(ready.includes(size+' người')&&ready.includes('về trạm'))
   assert.ok(!ready.includes('Tổ trưởng'))
   const roster=dutyRoster(g,source,j.arrival)
   for(const name of bases[source].watch)assert.ok(roster.includes(name))
   assert.ok(roster.includes('Đi cứu viện · '+bases[source].squad.slice(0,size).join(', ')))
   const boots=i=>{
     let count=0
     drawOutposts(g,{sees:x=>x===bases[i].x},j.arrival,key=>{if(key==='boot')count++})
     return count
   }
   assert.equal(boots(source),2*(8-size))
   assert.equal(boots(target),2*(8+size))
   assert.match(rescueBoard(g,j.arrival,rescueBtn),/Cứu viện/)
   assert.equal((campMap(null,null,null,null,j).match(/atlasBase assisting/g)||[]).length,2)
   const resume=f.migrate(JSON.parse(JSON.stringify(g)),j.end-1)
   assert.deepEqual(resume.guard.materials,original.guard.materials)
   assert.ok(resume.rescue.job.helped)
   const bonus=q.gain[key]
   assert.equal(resume.outposts[target][key],original.outposts[target][key]+bonus)
   assert.ok(syncRescue(resume,j.end))
   assert.equal(syncRescue(resume,j.end),false)
   assert.equal(headcount(resume,source,j.end),8)
   assert.equal(resume.outposts[target][key],original.outposts[target][key]+bonus)
   for(const [k,v] of Object.entries(j.reward))assert.equal(resume.guard.materials[k],(original.guard.materials?.[k]||0)+v)
   syncRescue(g,j.end)
   assert.deepEqual(g.guard.materials,resume.guard.materials)
   assert.ok(!g.guard.errand)
 }
 assert.equal(visited.size,7)
 assert.equal(kinds.size,2)
})
test('Only a waiting physical messenger can request a station detachment, independently of Kiên and the lift',()=>{
 const g=f.start(0,t)
 assert.equal(guestRequest(g,t),null)
 const id=arrive(g,2,t),v=waiting(g,t),q=guestRequest(g,t)
 assert.match(requestCard(g,q,t,rescueBtn),/rescueGuest-/)
 assert.ok(!dispatchRescue(g,2,id-1,true,t))
 assert.ok(!dispatchRescue(g,2,id,true,v.until))
 const end=v.runners[2].d
 v.runners[2].d--
 assert.ok(!dispatchRescue(g,2,id,true,t))
 v.runners[2].d=end
 assert.ok(sendKien(g,'salvage',orders(g,t)[0].day,t))
 const before=structuredClone(g)
 assert.ok(dispatchRescue(g,2,id,true,t))
 assert.equal(g.outside.visit.phase,'return')
 assert.equal(waiting(g,t),null)
 assert.ok(!dispatch(g,2,'aid',request(g,2,'aid',t).day,t,id))
 assert.ok(!dispatchRescue(g,2,id,true,t))
 assert.deepEqual(g.guard,before.guard)
 assert.deepEqual(g.inv,before.inv)
 assert.equal(g.rescue.job.size,3)
 assert.equal(g.outposts[2].food,before.outposts[2].food-6)
 const j=g.rescue.job,control=structuredClone(g)
 syncOutside(control,j.back,false)
 syncRescue(g,j.back)
 assert.equal(g.outside.runners[2].food,control.outside.runners[2].food+3)
 assert.equal(g.guard.materials,undefined)
 const r=JSON.parse(JSON.stringify(g))
 syncRescue(r,j.end)
 assert.deepEqual(r.guard.materials,q.reward)
 assert.deepEqual(r.outside.runners,g.outside.runners)
 f.restoreMode(g,1,null,j.end)
 assert.equal(g.rescue.job,null)
 assert.equal(g.rescue.last,null)
 assert.equal(g.guard.materials,undefined)
})
test('Each station has a distinct roster and can still defend its own sector while a four-person team is away',()=>{
 const names=bases.flatMap(b=>[b.captain,...b.watch,...b.squad])
 assert.equal(new Set(names).size,56)
 assert.ok(names.every(n=>!crewNames.includes(n)&&n!=='Quân'))
 for(let i=0;i<7;i++){
   const g=f.start(0,patrolClock),b=g.guard
   b.seed=i
   const at=patrolClock+5000
   assert.ok(issueOrder(g,i,1,at))
   assert.ok(ops.deploy(g,8,0,1,i,at))
   assert.equal(g.rescue.job.size,4)
   assert.equal(headcount(g,i,at+100),4)
   b.next=at+100
   tickGuard(g,at+100,()=>(i+.5)/7)
   const n=b.raid.raiders.length
   tickGuard(g,at+3800)
   const s=g.outposts[i]
   assert.equal(s.defended,1)
   assert.equal(b.raid.raiders[0].result,'outpost')
   syncGuard(g,at+90100)
   assert.equal(s.intercepts,n)
   assert.equal(s.ammo,24000-24-4-2*n)
   assert.equal(s.order,1)
   syncRescue(g,g.rescue.job.end)
   assert.equal(headcount(g,i,at+200000),8)
 }
})
test('Extra personnel are supplied once in legacy slots and never re-charge a soldier already travelling',()=>{
 const g=f.start(0,t),at=t+45000
 const i=1,j=paidTrip(g,at,0,i)
 delete j.size;delete j.truck
 for(const s of g.outposts){delete s.crew;s.food=45;s.water=48}
 const s=g.outposts[i];s.food--;s.water--;s.ammo=23994
 const saved=f.migrate(structuredClone(g),at+1)
 assert.equal(headcount(saved,i,at+1),7)
 assert.deepEqual([saved.outposts[i].food,saved.outposts[i].water,saved.outposts[i].ammo],[89,67,23994])
 assert.deepEqual(f.migrate(structuredClone(saved),at+2).outposts,saved.outposts)
 const resumed=f.migrate(saved,j.end+2)
 assert.equal(headcount(resumed,i,j.end+2),8)
 assert.equal(resumed.rescue.job,null)
 assert.deepEqual(resumed.guard.materials,j.reward)
 assert.equal(resumed.outposts[i].ammo,23994)
})
test('A rescue spanning a meal pays only for those present at the station, on screen or offline',()=>{
 const g=f.start(0,t),at=t+6*HOUR-10000
 const i=1,j=paidTrip(g,at,0,i),q=j,copy=structuredClone(g)
 syncOutposts(g,t+6*HOUR)
 assert.equal(g.outposts[i].food,96-3-5)
 assert.equal(g.outposts[q.target].food,96-8)
 syncRescue(g,j.end)
 syncRescue(copy,j.end)
 assert.deepEqual(g.outposts,copy.outposts)
})
test('The same field team is visible at all five outside gates with supplies, leaving the home guard in place',()=>{
 for(let i=0;i<camps.length;i++){
   const g=f.start(0,t),id=arrive(g,i,t),v=waiting(g,t)
   v.blockedRoute=i%2===1
   const k=i%2?4:3
   assert.ok(dispatchRescue(g,0,id,true,t))
   const j=g.rescue.job
   assert.equal(j.size,k)
   assert.equal(g.outposts[0].food,96-3-k)
   const draws=at=>{
     const here=[]
     drawOutposts(g,{sees:(x,y,z)=>x===camps[i].x&&z===camps[i].z+5},at,(name,...args)=>{
       assert.ok(args.every(Number.isFinite))
       here.push(name)
     })
     return here
   }
   assert.equal(draws(j.arrival-1).length,0)
   const scene=draws(j.arrival+4000)
   assert.equal(scene.filter(n=>n==='boot').length,2*k)
   for(const prop of ['box','medkit','trailRadio'])assert.ok(scene.includes(prop))
   assert.equal(draws(j.back).length,0)
   assert.equal(headcount(g,i,j.arrival),i===0?8-k:8)
 }
})

import {truckPose,drawPickups,pickupMeshes} from './dist/pickup.js'
import {pickupStatus,rescueStage} from './dist/rescue.js'
import {drivewayAt,bayZ} from './dist/highlands.js'
test('Seven numbered pickups fit in the existing model pool, with independent wheel, cabin and cargo draws',()=>{
 const g=f.start(0,t),models=pickupMeshes(),seen=[]
 const paint=models.filter(m=>m.name.startsWith('pickupPaint'))
 assert.equal(new Set(paint.map(m=>m.name)).size,7)
 assert.ok(models.every(m=>m.positions.every(Number.isFinite)&&m.indices.length>0))
 const meshes=[...camps.map((_,i)=>gateMesh(i)),...defenseMeshes(),...droneMeshes()]
 const used=outfitBase+gunzipSync(fs.readFileSync('dist/outsiders.bin.gz')).length+meshes.reduce((n,m)=>n+packScenery(m).bytes.length,0)
 assert.ok(used+1<=20500000)
 drawPickups(g,{sees:()=>true},t,(name,...args)=>{
   assert.ok(args.every(Number.isFinite));seen.push(name)
 })
 assert.equal(seen.filter(n=>n==='pickupWheel').length,28)
 assert.equal(seen.filter(n=>n==='pickupBody').length,7)
 assert.ok(paint.every(m=>seen.includes(m.name)))
 assert.ok(!seen.includes('pickupCargo'))
 for(const [i,b] of bases.entries()){
   const p=truckPose(i,null,t)
   assert.equal(p.z,b.z+bayZ)
   assert.ok(Math.abs(p.x-b.x)>3)
   assert.equal(pickupStatus(g,i,t),'Đỗ tại trạm')
   assert.ok(dutyRoster(g,i,t).includes('Bán tải M'+(i+1)))
 }
})
test('One station pickup travels with each authorized squad and returns with the reward exactly once',()=>{
 for(let i=0;i<bases.length;i++){
   const g=f.start(0,t),at=t+45000
   const target=(i+1)%7,home=truckPose(i,null,at)
   const j=paidTrip(g,at,target,i,'food')
   const option={duration:stationRoute(i,target).travel*2+18000}
   assert.equal(j.truck,i)
   assert.equal(j.end-at,option.duration)
   assert.match(rescueStage(j,at),/Xe M/)
   assert.match(pickupStatus(g,i,at),/Đang đến/)
   const outbound=truckPose(i,j,at+1800)
   assert.ok(outbound.cargo&&outbound.spin<0)
   assert.notEqual(outbound.x,home.x)
   assert.ok(truckPose(i,j,at+4500).active)
   const arrived=truckPose(i,j,j.arrival)
   assert.ok(arrived.visiting&&!arrived.cargo)
   assert.ok(Math.abs(truckPose(j.target,j,j.arrival).x-arrived.x)>6)
   assert.match(pickupStatus(g,i,j.arrival),/Đỗ ở/)
   assert.ok(truckPose(i,j,j.back+100).cargo)
   const legacy=structuredClone(g)
   delete legacy.rescue.job.truck
   assert.deepEqual(truckPose(i,legacy.rescue.job,j.arrival),home)
   assert.equal(syncRescue(legacy,j.end),true)
   assert.equal(legacy.outposts[i].trips,undefined)
   const copy=f.migrate(JSON.parse(JSON.stringify(g)),j.end-1000)
   assert.match(rescueBoard(copy,j.end-1000,rescueBtn),/Theo đội cứu viện/)
   assert.ok(truckPose(i,copy.rescue.job,j.end-1000).cargo)
   assert.equal(copy.guard.materials,undefined)
   assert.ok(syncRescue(copy,j.end))
   assert.ok(!syncRescue(copy,j.end))
   assert.equal(copy.outposts[i].trips,1)
   assert.deepEqual(copy.guard.materials,j.reward)
   assert.deepEqual(truckPose(i,copy.rescue.job,j.end),home)
   assert.deepEqual(f.migrate(structuredClone(g),j.end+DAY).guard.materials,j.reward)
 }
})
test('Pickup lanes at all seven stations and five guest camps stay dry, level and free of obstacles',()=>{
 const land=createLandscape()
 for(const [name,x,,z] of land.items)assert.equal(drivewayAt(x,z),undefined,name)
 for(const guest of [false,true])for(const [i,b] of (guest?camps:bases).entries()){
   for(const home of guest?[false]:[false,true]){
     const source=home?i:(i+1)%7
     const j={source,target:i,guest,start:t,arrival:t+20000,back:t+38000,end:t+57000,truck:source}
     for(let dt=0;dt<3400;dt+=43){
       const p=truckPose(source,j,home?j.start+dt:j.arrival-dt)
       assert.equal(p.visiting,!home)
       assert.ok(Math.abs(p.x-b.x)>3)
       for(const dx of [-1.15,1.15])for(const dz of [-.719,.719]){
         const x=p.x+dx,z=p.z+dz
         assert.ok(bank(x,z)>0)
         assert.ok(Math.abs(groundY(x,z)-floor-b.h)<.01,b.name)
         assert.equal(drivewayAt(x,z).x,b.x)
       }
     }
   }
 }
})

import {switchTurret,burstRounds,driveMs,lockMs} from './dist/defense.js'
import {gunPose,gunMounts,northPose,northMounts} from './dist/watch-scene.js'
import {turretWatts} from './dist/power.js'
function gunWave(sector=0){
 const g=f.start(0,noonVN)
 g.guard.next=noonVN
 const rolls=[(sector+.5)/7,.97]
 tickGuard(g,noonVN,()=>rolls.shift()??.88)
 return g
}
test('Hill turrets use the correct mount for each face, spend only home rounds and leave the other lanes to the guards',()=>{
 for(const i of sectors.keys()){
   const g=gunWave(i),b=g.guard,raid=b.raid,k=postFor(i)
   const lock=noonVN+4000,hit=lock+lockMs
   assert.equal(raid.sector,i)
   assert.equal(meter(g).turret,0)
   tickGuard(g,lock)
   assert.equal(g.power.turretRun.index,k)
   assert.equal(meter(g).turret,turretWatts)
   assert.equal(b.armory.rounds,300000)
   tickGuard(g,hit)
   const target=raid.raiders[0]
   assert.equal(target.result,'turret')
   assert.ok(hitInWater(target))
   assert.equal(target.hit,hit)
   assert.equal(g.outposts[i].intercepts,0)
   assert.equal(g.outposts[i].ammo,23996)
   assert.equal(b.armory.rounds,300000-burstRounds)
   assert.equal(b.armory.watch,180)
   assert.equal(b.ammo,12)
   const scene=[]
   watchParty(scene,g,1,hit)
   for(const [key,count] of [['hillTwin',6],['hillMount',6],['offd939',2]])
     assert.equal(scene.filter(o=>o[0]===key).length,count)
   const pose=gunPose(g,k,hit),q=climber(raid,target,hit)
   assert.equal(pose.kick,1)
   assert.ok(pose.pitch<0)
   assert.ok(Math.abs(Math.sin(pose.yaw-Math.atan2(q.x-pose.x,q.z-pose.z)))<1e-6)
   assert.ok(scene.every(o=>o.slice(1).every(Number.isFinite)))
   const saved=f.migrate(structuredClone(g),hit+170)
   assert.equal(gunPose(saved,k,hit+170).kick,gunPose(g,k,hit+170).kick)
   syncGuard(saved,noonVN+60000)
   assert.equal(saved.guard.stops.turret,1)
   assert.equal(saved.guard.stops.tower,2)
   assert.equal(saved.guard.armory.rounds,300000-burstRounds)
   assert.ok(saved.life.journal.some(([,msg])=>msg.includes('Súng máy')))
 }
})
test('Hill turrets bill a bounded cycle offline or live, and never backdate installation or repeat a burst',()=>{
 const g=gunWave(),elapsed=60000,end=noonVN+elapsed
 const live=structuredClone(g),old=structuredClone(g)
 delete old.power.turrets
 for(let at=noonVN;at<=end;at+=250){syncGuard(live,at);syncPower(live,at)}
 const back=f.migrate(g,end)
 assert.deepEqual(back.power,live.power)
 assert.deepEqual(back.guard.armory,live.guard.armory)
 assert.equal(back.power.used,50*elapsed+turretWatts*driveMs)
 assert.equal(meter(back).turret,0)
 assert.equal(back.power.turretRun,undefined)
 const again=f.migrate(structuredClone(back),end)
 assert.deepEqual(again.guard.armory,back.guard.armory)
 assert.deepEqual(again.power,back.power)
 f.migrate(old,end)
 assert.deepEqual(old.power.turrets,[true,true,true,true])
 assert.equal(old.power.used,50*elapsed)
 assert.equal(old.guard.armory.rounds,300000)
 assert.equal(old.guard.stops.tower,3)
})
test('Hill turrets cancel on blackout or manual shutdown, and cannot take ammunition from sentries, stations or Minh’s kit',()=>{
 for(const why of ['blackout','off','empty','drone']){
   const g=gunWave(4),b=g.guard,k=postFor(4),lock=noonVN+4000
   if(why==='empty')b.armory.rounds=burstRounds-1
   if(why==='drone')issueOrder(g,4,1,noonVN)
   const stock=b.armory.rounds
   syncGuard(g,lock)
   if(why==='off'){
     assert.ok(switchTurret(g,k,false,lock+500))
     assert.equal(meter(g).turret,0)
     assert.equal(g.power.used,50*4500+turretWatts*500)
   }
   if(why==='blackout'){
     g.power.charge=0
     syncPower(g,lock+500)
     assert.equal(meter(g).draw,0)
     assert.ok(!switchTurret(g,k,true,lock+500))
   }
   syncGuard(g,noonVN+60000)
   assert.equal(b.stops.turret??0,0)
   assert.equal(b.armory.rounds,stock)
   assert.equal(b.ammo,12)
   assert.equal(b.armory.watch,why==='drone'?180:177)
   assert.equal(g.outposts[4].ammo,why==='drone'?23990:23996)
   if(why==='off')assert.equal(f.migrate(g,noonVN+60000).power.turrets[k],false)
 }
})
test('Hill turret switches are independent of beams, survive reload and never fire in peacetime',()=>{
 const g=f.start(0,noonVN),ui=sectionState(),panel=()=>turretControls(g.power,meter(g),ui)
 ui.toggle('turrets')
 for(const action of ['turretsOn','turretsOff',...gunMounts.map((_,i)=>'turret-'+i)])assert.ok(panel().includes('data-a="'+action+'"'))
 assert.ok(!switchTurret(g,4,false,noonVN))
 switchTurret(g,null,false,noonVN)
 switchTurret(g,2,true,noonVN)
 assert.deepEqual(g.power.turrets,[false,false,true,false])
 assert.ok(g.power.spotlights.every(Boolean))
 switchAll(g,true,noonVN)
 switchBeam(g,null,false,noonVN)
 const copy=f.migrate(g,noonVN+HOUR)
 assert.deepEqual(copy.power.turrets,[false,false,true,false])
 assert.equal(copy.guard.armory.rounds,300000)
 assert.equal(copy.power.used,102*HOUR)
 assert.equal(gunPose(copy,0,noonVN+HOUR).ready,false)
 assert.equal(gunPose(copy,2,noonVN+HOUR).ready,true)
})

import * as airFleet from './dist/flight.js'
test('Minh drones fly to every camp and station, allow manual override and never move the player',()=>{
 const g=f.start(0,t),before=structuredClone(g.life)
 assert.equal(g.fleet.battery.length,3)
 assert.ok(!airFleet.launchDrone(g,3,t))
 assert.ok(airFleet.launchDrone(g,0,t))
 assert.ok(!airFleet.launchDrone(g,1,t))
 assert.equal(g.guard.armory.rounds,300000-airFleet.magazine)
 const plane=g.fleet.flight
 let at=t
 for(const {x,z} of [...bases,...camps,{x:-100,z:-40},{x:100,z:115}]){
   assert.ok(airFleet.flyTo(plane,x,z,at))
   const end=plane.leg.end
   assert.ok(end>at)
   assert.ok(Math.abs(airFleet.airPosition(plane,end).x-x)<1e-6)
   assert.ok(Math.abs(airFleet.airPosition(plane,end).z-z)<1e-6)
   at=end
 }
 airFleet.flyTo(plane,0,0,at)
 airFleet.steerDrone(plane,-1,0,.1,at+1000)
 assert.equal(plane.leg,undefined)
 assert.ok(plane.x<100&&plane.z<115)
 airFleet.aimCamera(plane,0,-25,100);airFleet.climbDrone(plane,70)
 assert.equal(plane.altitude,36);assert.ok(plane.pitch>0&&plane.zoom<4)
 assert.deepEqual(g.life,before)
})
test('Minh drones use real flight time, return from the furthest corner, unload and charge offline exactly once',()=>{
 const fresh=f.start(1,noonVN)
 delete fresh.fleet
 const g=f.migrate(fresh,noonVN)
 airFleet.launchDrone(g,2,noonVN)
 airFleet.flyTo(g.fleet.flight,-100,115,noonVN)
 const raw=structuredClone(g),low=noonVN+airFleet.flightTime-airFleet.returnReserve
 syncPower(g,low)
 const landing=g.fleet.flight.dockAt
 assert.ok(landing>low&&landing<low+airFleet.returnReserve)
 assert.ok(!airFleet.flyTo(g.fleet.flight,32,0,low+5))
 syncPower(g,landing)
 assert.equal(g.fleet.flight,null)
 assert.equal(g.guard.armory.rounds,300000)
 assert.equal(meter(g).docks,airFleet.chargeWatts)
 const end=noonVN+2*airFleet.flightTime
 syncPower(g,end)
 assert.equal(meter(g).docks,0)
 assert.equal(g.power.used,50*(end-noonVN)+(landing-noonVN)*airFleet.chargeWatts)
 const away=f.migrate(raw,end)
 assert.deepEqual(away.fleet,g.fleet)
 assert.deepEqual(away.power,g.power)
 assert.equal(away.guard.armory.rounds,300000)
 f.restoreMode(away,0,null,end)
 assert.deepEqual(away.fleet,airFleet.newFleet())
})
test('Minh drones retain battery in a blackout and stop manual recall from duplicating rounds',()=>{
 const g=f.start(0,t)
 airFleet.launchDrone(g,0,t)
 syncPower(g,t+30000)
 const drone=g.fleet.flight
 assert.ok(airFleet.recall(drone,t+30000))
 assert.ok(!airFleet.recall(drone,t+30000))
 syncPower(g,drone.dockAt)
 g.power.charge=0
 const left=g.fleet.battery[0]
 syncPower(g,drone.dockAt+20000)
 assert.ok(g.power.cut)
 assert.equal(meter(g).docks,0)
 assert.equal(g.fleet.battery[0],left)
 assert.ok(airFleet.launchDrone(g,1,g.power.last))
 assert.equal(g.fleet.flight.id,1)
 assert.equal(g.guard.armory.rounds,300000-airFleet.magazine)
})
test('Minh drones intercept only nearby hostile crossings before the hill mounts, independent of stations',()=>{
 for(const mode of ['armed','far','empty','safe','station']){
   const g=f.start(0,noonVN),start=noonVN+25000
   if(mode==='empty')g.guard.armory.rounds=0
   airFleet.launchDrone(g,0,noonVN)
   const f1=g.fleet.flight
   if(mode==='safe')f1.armed=false
   if(mode==='station')issueOrder(g,1,1,noonVN)
   const dest=mode==='far'?[80,90]:[0,13]
   airFleet.flyTo(f1,...dest,noonVN)
   const stock=g.guard.armory.rounds
   g.guard.next=start
   tickGuard(g,start,()=>.23)
   const raid=g.guard.raid,n=raid.raiders.length
   assert.equal(raid.sector,1)
   tickGuard(g,start+4000)
   const saved=f.migrate(structuredClone(g),start+65000)
   if(mode==='armed'){
     assert.equal(saved.guard.stops.recon,n)
     assert.equal(saved.fleet.flight.ammo,airFleet.magazine-2*n)
     assert.equal(saved.guard.armory.rounds,stock)
     assert.equal(saved.guard.armory.watch,180)
     assert.ok(!saved.guard.stops.turret)
     assert.equal(saved.outposts[1].intercepts,0)
   }else{
     assert.equal(saved.guard.stops.recon??0,0)
     if(mode==='station')assert.equal(saved.outposts[1].intercepts,n)
   }
 }
})
import {droneMeshes,drawDrones,flightCamera,aircraftPose} from './dist/drone-scene.js'
import {fleetPanel,chartPoint,flightHUD} from './dist/drone-panel.js'
test('Minh drones have independent pads, moving rotors and an unobstructed onboard camera',()=>{
 const g=f.start(0,t),frames=at=>{
   const calls=[]
   drawDrones(g,at,(name,...args)=>{assert.ok(args.every(Number.isFinite));calls.push([name,...args])},true)
   return calls
 }
 assert.equal(frames(t).filter(([n])=>n==='baseRotor').length,12)
 assert.ok(airFleet.launchDrone(g,1,t))
 const f1=g.fleet.flight
 const at=t+2000
 assert.equal(aircraftPose(f1,t).y,airFleet.hangar[1].y)
 const start=frames(at),next=frames(at+20)
 assert.notEqual(start.filter(([n])=>n==='baseRotor')[4][3],next.filter(([n])=>n==='baseRotor')[4][3])
 assert.ok(airFleet.flyTo(f1,-70,88,at))
 const end=f1.leg.end
 const p=aircraftPose(f1,end),chase=flightCamera(f1,end,390,844)
 assert.ok(chase.sees(p.x,p.y,p.z,.66))
 assert.ok(chase.eye>p.y)
 f1.fpv=true
 const eye=flightCamera(f1,end,844,390)
 assert.equal(eye.x,p.x);assert.equal(eye.z,p.z)
 assert.equal(frames(end).filter(([n])=>n.startsWith('airShell')).length,2)
 assert.ok(!frames(end).some(([n])=>n==='airShell1'))
 assert.ok(airFleet.recall(f1,end))
 assert.equal(aircraftPose(f1,f1.dockAt).y,airFleet.hangar[1].y)
})
test('Minh drones use the whole atlas and the controller respects sleep and an existing flight',()=>{
 const g=f.start(0,t)
 assert.deepEqual(chartPoint(0,0),{x:-100,z:-40})
 assert.deepEqual(chartPoint(1,1),{x:100,z:115})
 assert.deepEqual(chartPoint(.5,40/155),{x:0,z:0})
 assert.ok(!campMap().includes('airDot'))
 assert.match(campMap(null,null,null,null,null,true),/id="airDot"/)
 const button=(_,id,style,off)=>off?'':id
 g.life.activity={key:'nap'}
 assert.ok(!airFleet.launchDrone(g,0,t))
 assert.doesNotMatch(fleetPanel(g,button),/takeoff/)
 g.life.activity=null
 assert.equal(fleetPanel(g,button).match(/takeoff/g).length,3)
 airFleet.launchDrone(g,2,t)
 assert.match(fleetPanel(g,button),/resumeAir/)
 assert.doesNotMatch(fleetPanel(g,button),/takeoff/)
 for(const k of ['airCam','airMap','airReturn','airHover','airArmed','airOver','airUp','airDown'])
   assert.ok(flightHUD(g.fleet.flight).includes('data-a="'+k+'"'))
})

import * as region from './dist/frontier.js'
import {withFrontier,drawFrontier} from './dist/front-scene.js'
import {rosterCard} from './dist/roster.js'
import {frontPanel} from './dist/front-panel.js'
test('Valley factions have separate saved stocks, dry sites, distinct models, watch and drone map links',()=>{
 const g=f.start(0,t)
 assert.deepEqual(g.frontier.groups.map(s=>s.people),[5,4,18,9,3,25,14,12,8,6])
 const old=structuredClone(g);delete old.frontier
 assert.deepEqual(f.migrate(old,t).frontier,g.frontier)
 const land=withFrontier(withOutposts(withSettlements(createLandscape())))
 const html=frontPanel(g,t,{btn:(_,a)=>a,note:s=>s})
 for(const d of region.districts){
   assert.ok(html.includes('>'+d.name+'</button>')&&html.includes((d.i<5?'camp-':'frontLook-')+d.i))
   if(d.i<5)continue
   assert.ok(bank(d.x,d.z)>0)
   assert.ok(packScenery(land.props['camp_front'+d.i]).faces>140)
   assert.ok(campMap().includes('data-a="frontLook-'+d.i+'"'))
 }
 const before=structuredClone(g)
 let heads=0
 drawFrontier(g,{sees:()=>true},t,(name,...v)=>{if(name.startsWith('trailFace'))heads++;assert.ok(v.every(Number.isFinite))})
 assert.equal(heads,65)
 assert.deepEqual(g,before)
})

import {syncConflict,casualties,battleKinds} from './dist/conflict.js'
import {drawConflict} from './dist/front-scene.js'
test('Valley wars continue after every single faction disappears and identities change after reload',()=>{
 const g=f.start(0,t),guard=structuredClone(g.guard),o=syncOutside(g,t)
 for(const d of region.districts)casualties(g,d.i,100,t)
 assert.ok(g.frontier.groups.every(s=>!s.people&&s.arrival>t))
 assert.ok(o.runners.every(r=>r.vacant))
 assert.ok(!pack(g,{1:1},t))
 syncConflict(g,t+85000,true)
 assert.ok(!g.frontier.battle)
 const again=f.migrate(structuredClone(g),t+600000)
 assert.ok(again.frontier.groups.every(s=>s.people>=3&&s.cycle===1))
 assert.ok(again.outside.runners.every(r=>!r.vacant))
 assert.deepEqual(g.guard,guard)
 syncConflict(again,t+601000,true)
 assert.ok(again.frontier.battle)
 const active=structuredClone(again)
 const after=again.frontier.battle.end+DAY
 syncConflict(again,after,false);syncConflict(active,after,false)
 assert.equal(again.frontier.round,1)
 assert.deepEqual(active.frontier,again.frontier)
 assert.ok(!again.frontier.battle)
})
test('Valley wars cover all six scenarios and never spend Minh stock or start offline',()=>{
 const g=f.start(0,t),original=structuredClone(g)
 syncConflict(g,t+200000,false)
 assert.equal(g.frontier.battle,undefined)
 const seen=new Set()
 // Simulate a full day to allow quiet stretches between encounters.
 for(let at=t+201000;at<t+DAY&&seen.size<battleKinds.length;at+=10000){
   syncConflict(g,at,true)
   const b=g.frontier.battle
   if(!b)continue
   seen.add(b.kind)
   assert.ok(b.from!==b.target&&region.gangs.includes(b.from))
   if(at>b.clash){
     const names=[]
     drawConflict(g,{sees:()=>true},at,(n,...v)=>{assert.ok(v.every(Number.isFinite));names.push(n)},()=>{})
     assert.ok(names.includes('boot'))
   }
 }
 assert.equal(seen.size,battleKinds.length)
 assert.deepEqual(g.guard,original.guard)
 assert.deepEqual(g.power,original.power)
 assert.deepEqual(g.outposts,original.outposts)
 assert.ok(g.frontier.history.length<=24)
})

import {atFoot,agree,guaranteed,envoyPoint,diplomacy,honor} from './dist/diplomacy.js'
test('Protection only starts with a boat at the hill, with a single decision and finite payment window',()=>{
 const g=f.start(0,t)
 const w=g.frontier
 diplomacy(g,t+16000,true)
 const e=w.envoy
 assert.equal(e.i,0)
 assert.equal(atFoot(g,e.arrive),null)
 assert.ok(!agree(g,e.id,3,e.arrive-1))
 diplomacy(g,e.arrive,true)
 assert.equal(atFoot(g,e.arrive),e)
 const p=envoyPoint(e,e.arrive)
 assert.ok(p.boat&&p.z>11&&p.z<13&&p.y<0)
 const qty=g.inv[2],s=w.groups[0]
 assert.ok(!agree(g,e.id+1,3,e.arrive))
 assert.ok(agree(g,e.id,3,e.arrive))
 assert.ok(!agree(g,e.id,3,e.arrive))
 assert.ok(guaranteed(s,e.arrive))
 assert.equal(g.inv[2],qty+2)
 const future=e.arrive+3600000
 diplomacy(g,future,false);diplomacy(g,future,false)
 assert.equal(g.inv[2],qty+10)
 assert.ok(!s.pact&&!w.envoy)
})
test('All six communities can negotiate, decline, request a one-off escort or lapse without signing',()=>{
 for(const [pos,i] of region.civil.entries()){
   const g=f.start(0,t),w=g.frontier
   w.rotation=pos
   diplomacy(g,t+16000,true)
   const e=w.envoy
   assert.equal(e.i,i)
   diplomacy(g,e.arrive,true)
   const stale=structuredClone(g)
   assert.ok(!agree(stale,e.id,1,e.until))
   stale.frontier.groups[i].cycle++
   assert.ok(!agree(stale,e.id,2,e.arrive))
   const free=structuredClone(g)
   assert.ok(agree(free,e.id,0,e.arrive))
   assert.ok(!free.frontier.groups[i].pact)
   assert.ok(agree(g,e.id,2,e.arrive))
   assert.ok(honor(g,i,e.arrive+1000))
   assert.ok(!honor(g,i,e.arrive+2000))
 }
})

import * as ops from './dist/operations.js'
test('Campaigns leave four on watch, guarantee recovery, settle shared trucks and supplies exactly once',()=>{
 for(const i of region.gangs){
   const g=f.start(0,t),s=g.outposts[0]
   assert.ok(!ops.deploy(g,i,5,5,0,t))
   assert.ok(ops.deploy(g,i,0,5,0,t))
   const j=g.rescue.job
   assert.equal(headcount(g,0,t+1),4)
   assert.ok(!ops.deploy(g,i,0,5,1,t+1))
   const photo=truckPose(0,j,j.arrival+1000)
   assert.ok(photo.visiting&&Number.isFinite(photo.y))
   const seen=[]
   drawOutposts(g,{sees:()=>true},j.arrival+1000,(name,...args)=>{assert.ok(args.every(Number.isFinite));seen.push(name)})
   assert.ok(seen.includes('pickupBody'))
   const raw=structuredClone(g)
   syncRescue(g,j.end+1)
   assert.equal(headcount(g,0,j.end+1),8)
   assert.equal(s.crew,8);assert.ok(s.wounded.until>j.end)
   assert.equal(s.trips,1)
   assert.ok(g.frontier.groups[i].secured>j.end)
   const saved=f.migrate(raw,j.end+1)
   assert.deepEqual(saved.guard.materials,g.guard.materials)
   syncRescue(saved,j.end+2000)
   assert.equal(saved.outposts[0].trips,1)
   assert.ok(!ops.resting(s,s.wounded.until))
   assert.ok(ops.medevac(g,0,s.wounded.until,j.end+10))
   assert.ok(!ops.medevac(g,0,s.wounded.until,j.end+10))
   assert.ok(!ops.resting(s,j.end+20))
 }
})
test('Campaigns support recall, active scouting and every kind of civilian intervention',()=>{
 for(const k of [0,1,2,3,4]){
   const g=f.start(0,t),s=g.frontier.groups[8]
   s.captive={by:2,until:t+300000};s.stolen=3;s.owner=5
   assert.ok(ops.deploy(g,8,0,k,4,t))
   const j=g.rescue.job
   const copy=structuredClone(g)
   assert.ok(ops.withdraw(copy,j.start,t+3000))
   assert.ok(!ops.withdraw(copy,j.start,t+3000))
   syncRescue(copy,t+50000)
   assert.deepEqual(copy.frontier.groups[8],s)
   syncRescue(g,j.end)
   assert.ok(s.trust>0)
   if(k===2)assert.equal(s.captive,undefined)
   if(k===3)assert.equal(s.stolen,0)
   if(k===4)assert.equal(s.owner,undefined)
 }
 const g=f.start(0,t)
 airFleet.launchDrone(g,2,t)
 ops.sendRecon(g,7,t)
 assert.ok(ops.reconAt(g,7,t+25000))
 assert.ok(ops.deploy(g,7,0,5,1,t+26000))
 syncRescue(g,g.rescue.job.end)
 assert.ok(!g.outposts[1].wounded)
})

import {byConflict} from './dist/chapter-stories.js'
import {chapters,spotClue,chapterStory} from './dist/chronicles.js'
function chapterGame(round=0){
 const g=f.start(0,t),w=g.frontier
 g.guard.seed=0
 w.round=round
 syncConflict(g,t+80000,true)
 return g
}
test('Chapters keep emerging past 60, respect resettlement and bound the archive',()=>{
 const seen=new Set(),encounters=new Set(),windows=[],headlines=[]
 const g=chapterGame(),w=g.frontier
 for(let k=0;k<250;k++){
   const q=w.thread,b=w.battle
   assert.ok(q&&q.id===b.at&&b.reason)
   windows.push(w.society.recent.length)
   if(k<10)headlines.push(chapterStory(q).title)
   if(q.scene){
     assert.ok(q.scene.clue&&q.scene.safe&&q.scene.quiet&&q.scene.reason===b.reason)
     assert.equal(witnessRole(g,q.site,q.id).prop,q.scene.prop)
     // Ignore changing serials, times, stock quantities and generations.
     encounters.add([b.from,b.target,q.site,b.kind].join())
     seen.add(q.scene.title.replace(/ · Đợt \d+/g,''))
   }else assert.fail('New encounters must be reconstructed from the world')
   assert.equal(q.index,undefined)
   assert.ok(w.towns[q.site].list.some(p=>p.id===q.scene.witness.id))
   assert.equal(q.scene.size,b.size)
   assert.ok(region.civil.includes(q.site)&&q.site!==q.target)
   assert.ok(q.until>q.end)
   const before=structuredClone(g)
   const panel=frontPanel(g,q.id,{btn:(_,a)=>a,note:s=>s})
   assert.ok(!panel.includes(chapterStory(q).title))
   assert.ok(chapterCard(g,q.id,(label,id)=>id).includes(chapterStory(q).title))
   assert.doesNotMatch(panel,/NaN|undefined/)
   assert.deepEqual(g,before)
   syncConflict(g,q.end,true)
   assert.ok(w.thread?.outcome||w.chronicles[0].path==='lost')
   syncConflict(g,q.until,false)
   assert.ok(['quiet','lost'].includes(w.chronicles[0].path))
   assert.equal(w.thread,undefined)
   assert.ok(w.chronicles.length<=12)
   const next=Math.max(w.next,q.until+1)
   syncConflict(g,next-1,false)
   syncConflict(g,next,true)
 }
 assert.ok(encounters.size>60&&seen.size>60)
 assert.equal(new Set(headlines).size,10)
 assert.equal(w.society.events.length,36)
 assert.equal(Math.max(...windows),6)
 assert.ok(windows.every(n=>n>=1&&n<=6))
 assert.equal(w.chronicles.length,12)
 const q=w.thread
 casualties(g,q.site,100,q.id+1)
 const next=f.migrate(structuredClone(g),q.id+DAY).frontier
 assert.equal(next.chronicles[0].path,'lost')
 assert.equal(next.groups[q.site].cycle,q.cast[2].cycle+1)
 assert.equal(next.groups[q.site].trust,0)
 assert.equal(next.round,w.round)
 assert.ok(!next.thread&&!next.battle)
})
test('Chapters require a new drone sighting, give one early warning and do not spend supplies or open a radio',()=>{
 const g=chapterGame(),w=g.frontier,q=w.thread,s=w.groups[q.site]
 const noDrone=structuredClone(g)
 s.surveyed=q.until+1000;s.fear=30
 assert.ok(!ops.surveyDistricts(g,q.id+1000))
 assert.ok(!spotClue(g,q.target,q.id))
 // Make defense narrowly fail without an advance sighting.
 for(const h of [g,noDrone])Object.assign(h.frontier.battle,{size:5,roll:1})
 assert.ok(airFleet.launchDrone(g,0,t))
 assert.ok(ops.sendRecon(g,q.site,q.id))
 const before=structuredClone(g)
 assert.ok(!ops.surveyDistricts(g,q.id))
 assert.ok(ops.surveyDistricts(g,q.id+15000))
 assert.ok(!ops.surveyDistricts(g,q.id+16000))
 assert.equal(w.battle.intel,12)
 assert.equal(q.spotted,q.id+15000)
 syncConflict(g,q.end,false)
 syncConflict(noDrone,q.end,false)
 assert.match(q.outcome,/Giữ được cổng/)
 assert.match(noDrone.frontier.thread.outcome,/Bị cướp/)
 syncConflict(g,q.until,false);syncConflict(g,q.until+DAY,false)
 assert.equal(w.chronicles[0].path,'scout')
 assert.equal(s.fear,24)
 assert.equal(w.chronicles.length,1)
 for(const key of ['inv','guard','power','outposts'])assert.deepEqual(g[key],before[key])
 assert.equal(g.life.activity,before.life.activity)
})
test('Chapters settle at field work, never for a withdrawal or late arrival, even across an offline return',()=>{
 for(const path of ['escort','capture','withdraw','late']){
   const g=chapterGame(),w=g.frontier,q=w.thread
   const capture=path==='capture',at=path==='late'?q.until-2000:q.end+1000
   syncConflict(g,at,false)
   // Legacy saves may already have charged for a truck too late to help.
   const until=q.until
   if(path==='late')q.until+=90000
   assert.ok(ops.deploy(g,capture?q.from:q.site,0,capture?5:0,0,at))
   q.until=until
   const j=g.rescue.job
   if(path==='withdraw')assert.ok(ops.withdraw(g,j.start,at+1))
   syncConflict(g,at+1,false)
   assert.ok(!w.chronicles)
   const saved=f.migrate(structuredClone(g),q.until+DAY)
   const archive=saved.frontier.chronicles
   const done=path==='escort'||capture
   assert.equal(archive[0].path,done?path:'quiet')
   assert.equal(archive[0].at,done?j.back:q.until)
   assert.equal(saved.frontier.groups[q.site].trust,done?(capture?8:18):path==='late'?10:0)
   const again=f.migrate(structuredClone(saved),q.until+DAY*2)
   assert.deepEqual(again.frontier.chronicles,archive)
   assert.equal(again.outposts[0].trips,1)
   assert.equal(again.outposts[0].crew,8)
 }
})
test('Chapters respect explicit protection even on long resume and never sign or reuse a one-off escort',()=>{
 for(const mode of [0,1,2,3,4]){
   const g=chapterGame(),w=g.frontier,q=w.thread
   delete w.envoy
   // Arrange a real invitation by the independent witness after the clash.
   syncConflict(g,q.end,false)
   w.rotation=region.civil.indexOf(q.site)
   diplomacy(g,q.end+1,true)
   const e=w.envoy
   assert.equal(e.i,q.site)
   diplomacy(g,e.arrive,true)
   assert.ok(agree(g,e.id,mode,e.arrive))
   assert.ok(!agree(g,e.id,mode,e.arrive))
   const after=f.migrate(structuredClone(g),q.until+DAY).frontier
   assert.equal(after.chronicles[0].path,mode>=3?'pact':'quiet')
   assert.equal(after.chronicles[0].at,mode>=3?e.arrive:q.until)
   assert.ok(!after.groups[q.site].pact)
 }
})
test('All 60 legacy mysteries retain their clues and endings on reload, without a redraw',()=>{
 assert.equal(chapters.length,60)
 assert.deepEqual(byConflict.map(pool=>pool.length),[10,10,10,10,10,10])
 for(const k of ['title','hook','clue','safe','quiet']){
   assert.equal(new Set(chapters.map(c=>c[k])).size,60)
   assert.ok(chapters.every(c=>c[k]?.length>5))
 }
 assert.ok(chapters.every(c=>region.civil.includes(c.site)))
 const g=chapterGame(),w=g.frontier
 // Simulate the last release before the extended catalogue.
 delete w.readChapters
 delete w.thread.scene
 w.thread.index=1
 const old=f.migrate(structuredClone(g),w.thread.end-1)
 assert.equal(chapters[old.frontier.thread.index].title,'Phiếu nhận hàng số 0')
 const h=old.frontier
 assert.equal(chapterStory(h.thread),chapters[1])
 syncConflict(old,h.thread.until,false)
 assert.equal(chapterStory(h.chronicles[0]),chapters[1])
 for(const index of byConflict.flat()){
   w.thread.index=index
   const reload=f.migrate(JSON.parse(JSON.stringify(g)),w.thread.end-1)
   assert.equal(chapterStory(reload.frontier.thread),chapters[index])
   syncConflict(reload,w.thread.until,false)
   assert.equal(chapterStory(reload.frontier.chronicles[0]),chapters[index])
   assert.equal(reload.frontier.chronicles[0].text,chapters[index].quiet)
 }
})

import {chapterCard,chroniclePanel,currentLead} from './dist/chronicle-panel.js'
import {witnessRole} from './dist/witness.js'
test('Chapters place one visible mark on each map and show evidence without adding a witness to the population',()=>{
 const g=chapterGame(),w=g.frontier,q=w.thread,at=q.id+7000
 delete q.scene
 q.index=0
 for(const i of region.civil){
   q.site=q.cast[2].i=i
   for(const air of [false,true]){
     const map=campMap(null,null,null,null,null,air,i)
     assert.equal(map.match(/clueSite/g)?.length,1)
     assert.ok(map.includes(region.districts[i].name+' · Manh mối'))
   }
   const {x,y,z}=region.districts[i]
   const before=structuredClone(g)
   for(const [index,c] of chapters.entries()){
     q.index=index
     const pieces=[],pose=(mesh,...p)=>{assert.ok(p.every(Number.isFinite));pieces.push(mesh)}
     const actor=witnessRole(g,i,at)
     assert.equal(actor.prop,c.prop)
     if(i<5){
       const residents=cast(g,i,at)
       assert.equal(residents.length,region.districts[i].size)
       drawResident({x,z},y,residents[2],pose)
     }else{
       drawFrontier(g,{sees:u=>u===x},at,pose)
       assert.equal(pieces.filter(p=>p.startsWith('trailFace')).length,w.groups[i].people)
     }
     assert.ok(pieces.includes(c.prop))
   }
   q.index=before.frontier.thread.index
   assert.deepEqual(g,before)
   assert.equal(witnessRole(g,i,q.until),undefined)
 }
})
test('Chapters offer generation-safe phone controls and a saved report without live orders',()=>{
 const g=chapterGame(),w=g.frontier,q=w.thread,btn=(text,id,style,off)=>off?'':id
 const card=()=>chapterCard(g,q.id,btn)
 const before=structuredClone(g)
 assert.match(card(),/leadView-/)
 assert.ok(card().includes('leadFly-'+q.id)&&card().includes('leadEscort-'+q.id))
 assert.equal(currentLead(w,q.id,q.id),q)
 assert.equal(currentLead(w,q.id-1,q.id),null)
 assert.equal(currentLead(w,q.id,q.until),null)
 assert.deepEqual(g,before)
 g.life.activity={key:'sleep'}
 assert.doesNotMatch(card(),/leadFly-|leadView-/)
 g.life.activity=null
 spotClue(g,q.site,q.id+1)
 assert.doesNotMatch(card(),/leadFly-/)
 syncConflict(g,q.until,false)
 const saved=structuredClone(g)
 const report=chroniclePanel(w)
 assert.ok(report.includes(chapterStory(q).clue)&&report.includes(q.outcome))
 assert.doesNotMatch(report,/data-a|undefined|NaN/)
 assert.deepEqual(g,saved)
})

import {communityPlans,syncCommunity,watchAt} from './dist/valley-life.js'
import {decisionAt,tie} from './dist/valley-memory.js'
import {newsPanel} from './dist/valley-reports.js'
test('Valley neighbours move real supplies then repay the right generation by guarding its route',()=>{
 const g=f.start(0,t),w=g.frontier
 g.guard.seed=1
 w.groups[4].food=0
 const before=structuredClone(g)
 const aid=syncCommunity(g,t+25000)
 const j=aid.cast[0][0]
 assert.equal(aid.type,'supply')
 assert.equal(aid.cast[1][0],4)
 assert.equal(w.groups[4].food,3)
 assert.equal(w.groups[j].food,before.frontier.groups[j].food-3)
 assert.ok(!syncCommunity(g,t+25000))
 const resumed=f.migrate(JSON.parse(JSON.stringify(g)),t+30000)
 const back=syncCommunity(resumed,t+130000)
 assert.equal(back.type,'watch')
 assert.equal(back.after.id,aid.id)
 assert.equal(back.cast[0][0],4)
 assert.equal(back.cast[1][0],j)
 assert.equal(watchAt(resumed.frontier,j,t+130000).id,back.id)
 assert.ok(tie(resumed.frontier,j,4,t+130000).repaid)
 assert.ok(!watchAt(resumed.frontier,j,t+490000))
 assert.ok(!communityPlans(resumed,t+130000).some(p=>p.j===4&&p.type==='watch'))
 for(const k of ['inv','guard','outposts','power'])assert.deepEqual(g[k],before[k])
 const copy=structuredClone(resumed)
 assert.ok(newsPanel(resumed.frontier).includes('Tiếp nối #'+aid.id))
 assert.deepEqual(resumed,copy)
 casualties(resumed,4,100,t+131000)
 assert.ok(!watchAt(resumed.frontier,j,t+131001))
 assert.ok(!tie(resumed.frontier,j,4,t+131001))
})
test('Actual runner inventories, wounded neighbours, isolation, and power loss affect only local help',()=>{
 const g=f.start(0,t),w=g.frontier,o=syncOutside(g,t)
 g.power.cut=true
 o.runners[3].hurt=t+60000
 w.groups[3].meds=0
 const before=structuredClone(g)
 const aid=syncCommunity(g,t+25000)
 assert.equal(aid.type,'supply')
 assert.equal(w.groups[3].meds,1)
 assert.equal(w.groups[aid.cast[0][0]].meds,before.frontier.groups[aid.cast[0][0]].meds-1)
 o.runners[1].food=0
 const help=syncCommunity(g,t+130000)
 assert.equal(help.cast[1][0],1)
 assert.ok(o.runners[1].food>0)
 assert.equal(w.groups[1].food,before.frontier.groups[1].food)
 for(const i of region.civil)if(i!==1)casualties(g,i,100,t+131000)
 w.groups[1].water=0
 assert.equal(syncCommunity(g,t+231000).type,'gather')
 assert.ok(w.groups[1].water>0)
 for(const key of ['inv','power','guard','outposts'])assert.deepEqual(g[key],before[key])
})
test('A protection decision persists across reload, refusal delays a return and a silent absence generates no new work',()=>{
 const g=f.start(0,t),w=g.frontier
 diplomacy(g,t+16000,true)
 const e=w.envoy
 diplomacy(g,e.arrive,true)
 const yes=structuredClone(g)
 assert.ok(agree(g,e.id,0,e.arrive))
 assert.ok(agree(yes,e.id,1,e.arrive))
 assert.equal(decisionAt(w,e.i,e.arrive).refused,true)
 assert.equal(decisionAt(yes.frontier,e.i,e.arrive).weight,2)
 assert.ok(!agree(g,e.id,1,e.arrive))
 assert.equal(w.society.serial,1)
 const copy=f.migrate(structuredClone(yes),e.arrive+100)
 const help=syncCommunity(copy,e.arrive+500)
 assert.ok(help.cast.some(([i])=>i===e.i))
 assert.equal(help.after.id,1)
 diplomacy(g,e.arrive+15000,false)
 w.rotation=0
 diplomacy(g,e.arrive+65000,true)
 assert.notEqual(w.envoy.i,e.i)
 syncConflict(g,t+DAY,false)
 assert.equal(w.society.serial,1)
 assert.ok(!decisionAt(w,e.i,t+DAY))
})

import {proposals,chooseBattle} from './dist/valley-pressure.js'
test('A shortage changes the motive, logistics constrain both sides and opening a panel cannot reroll a plan',()=>{
 const g=f.start(0,t),w=g.frontier
 g.guard.seed=1
 const thirsty=structuredClone(g)
 thirsty.frontier.groups[5].water=0
 const water=chooseBattle(thirsty,t)
 assert.equal(water.from,5)
 assert.equal(water.kind,1)
 assert.match(water.reason,/0 bình nước/)
 w.groups[5].food=0
 const copy=structuredClone(g)
 const food=chooseBattle(copy,t)
 assert.equal(food.from,5)
 assert.equal(food.kind,0)
 assert.match(food.reason,/0 phần ăn/)
 frontPanel(g,t,{btn:()=>'',note:()=>''})
 assert.deepEqual(chooseBattle(g,t),food)
 w.groups[5].ammo=3
 w.groups[2].secured=t+20000
 w.groups[6].heal=t+30000
 w.groups[6].injured=w.groups[6].people-2
 w.groups[7].owner=5
 assert.deepEqual(proposals(g,t),[])
 w.groups[5].ammo=10
 w.groups[0].water=w.groups[0].food=0
 const list=proposals(g,t,i=>i!==3)
 assert.ok(list.length&&list.every(p=>p.from===5&&p.target!==3))
 assert.ok(!list.some(p=>p.target===0&&[0,1,4].includes(p.kind)))
})
test('Accepting or declining the very same visitor redirects a later conflict and leaves a trace in the journal',()=>{
 const original=f.start(0,t),w=original.frontier
 original.guard.seed=0
 diplomacy(original,t+16000,true)
 const e=w.envoy
 diplomacy(original,e.arrive,true)
 const fork=mode=>{
   const g=structuredClone(original)
   assert.ok(agree(g,e.id,mode,e.arrive))
   syncConflict(g,t+80000,true)
   return g
 }
 const no=fork(0),yes=fork(1)
 assert.equal(no.frontier.battle.target,e.i)
 assert.notEqual(yes.frontier.battle.target,e.i)
 assert.equal(no.frontier.battle.after.id,1)
 assert.match(no.frontier.thread.scene.after.title,/từ chối/)
 assert.match(newsPanel(no.frontier),/Tiếp nối #1/)
 const saved=JSON.parse(JSON.stringify(no))
 const again=f.migrate(saved,t+81000)
 assert.deepEqual(again.frontier.thread,no.frontier.thread)
 assert.equal(again.frontier.society.random,no.frontier.society.random)
 assert.deepEqual(again.frontier.battle.after,no.frontier.battle.after)
 assert.deepEqual(no.inv,yes.inv)
})
test('A real supply run exposes a route, identifies its witness, then opens or closes the next shared watch',()=>{
 const g=f.start(0,t),w=g.frontier
 g.guard.seed=1
 w.groups[4].food=0
 const aid=syncCommunity(g,t+25000)
 syncConflict(g,t+80000,true)
 const q=w.thread,b=w.battle
 assert.equal(b.kind,4)
 assert.equal(b.target,aid.cast[1][0])
 assert.equal(q.site,aid.cast[0][0])
 assert.equal(q.scene.after.id,aid.id)
 assert.match(q.scene.hook,/tuyến tiếp tế/)
 assert.ok(chapterCard(g,q.id,()=>true).includes(aid.title))
 // Make the outcome hinge on post-battle help, not on the casualty roll.
 Object.assign(b,{size:2,roll:1})
 syncConflict(g,q.end,false)
 const idle=structuredClone(g),scout=structuredClone(g)
 assert.ok(spotClue(scout,q.site,q.end+1))
 // Dispatch near the new deadline so the separate six-minute watch is
 // still active when the alternative timelines reach that deadline.
 assert.ok(ops.deploy(g,q.site,0,0,0,q.until-100000))
 const settle=h=>f.migrate(JSON.parse(JSON.stringify(h)),q.until+1).frontier
 const rescued=settle(g),quiet=settle(idle),surveyed=settle(scout)
 assert.equal(rescued.chronicles[0].path,'escort')
 assert.equal(quiet.chronicles[0].path,'quiet')
 assert.equal(surveyed.chronicles[0].path,'scout')
 assert.ok(quiet.groups[q.site].cautiousUntil>q.until)
 assert.ok(!surveyed.groups[q.site].cautiousUntil)
 assert.ok(!watchAt(quiet,q.target,q.until+1))
 const post=watchAt(rescued,q.target,q.until+1)
 assert.equal(post.cast[0][0],q.site)
 assert.equal(post.id,rescued.chronicles[0].eventId)
 assert.ok(!watchAt(rescued,q.target,post.until))
 assert.ok(chroniclePanel(rescued).includes(q.scene.reason))
 const journal=newsPanel(rescued)
 assert.match(journal,/canh đường trong 6 phút/)
 assert.match(journal,/Nhờ #\d+ · Minh ra lệnh hộ tống/)
 assert.match(journal,/<details><summary>Tiếp nối #/)
 const first=journal.split('</article>')[0]
 assert.ok(first.includes(aid.title)&&first.includes(aid.reason))
 assert.doesNotMatch(first,/data-a|NaN|undefined/)
 const calm=proposals({...g,frontier:rescued},q.until+2)
 const exposed=proposals({...g,frontier:quiet},q.until+2)
 const next=p=>p.target===q.target&&p.kind===0
 assert.ok(calm.find(next).score<exposed.find(next).score)
})
test('An actual medicine delivery enables treatment, shortens the wound and costs just one bag across a reload',()=>{
 const g=f.start(0,t),w=g.frontier,s=w.groups[9]
 Object.assign(s,{injured:2,heal:t+300000,meds:0})
 g.guard.seed=1
 const before=structuredClone(g)
 const delivery=syncCommunity(g,t+25000)
 assert.equal(delivery.goods,'meds')
 assert.equal(delivery.cast[1][0],9)
 assert.equal(s.meds,1)
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),t+26000)
 const care=syncCommunity(copy,t+125000),patient=copy.frontier.groups[9]
 assert.equal(care.type,'care')
 assert.equal(care.after.id,delivery.id)
 assert.equal(patient.meds,0)
 assert.equal(patient.heal,t+170000)
 assert.equal(region.availablePeople(patient,t+169999),patient.people-2)
 assert.equal(region.availablePeople(patient,t+170000),patient.people)
 assert.equal(region.availablePeople(s,t+170000),patient.people-2)
 assert.ok(!communityPlans(copy,t+125000).some(p=>p.i===9&&(p.type==='care'||p.key==='meds')))
 const after=f.migrate(JSON.parse(JSON.stringify(copy)),t+190000)
 assert.equal(after.frontier.groups[9].injured,0)
 assert.equal(after.frontier.society.events.filter(e=>e.type==='care').length,1)
 assert.deepEqual(g.inv,before.inv)
 assert.deepEqual(g.power,before.power)
})
test('Refusal raises exposure without predetermining the next victim across all six delegations',()=>{
 const totals=[0,0,0]
 for(const [rotation,i] of region.civil.entries()){
   const hits=[0,0,0]
   for(let seed=0;seed<100;seed++){
     const base=f.start(0,t)
     base.guard.seed=Math.imul(seed,0x9e3779b1)>>>0
     syncOutside(base,t)
     base.frontier.rotation=rotation
     diplomacy(base,t+16000,true)
     const e=base.frontier.envoy
     assert.equal(e.i,i)
     diplomacy(base,e.arrive,true)
     for(const [key,answer] of [0,1,null].entries()){
       const g=structuredClone(base)
       if(answer!=null)assert.ok(agree(g,e.id,answer,e.arrive))
       syncConflict(g,t+80000,true)
       if(g.frontier.battle.target===i){hits[key]++;totals[key]++}
     }
   }
   assert.ok(hits[0]>0&&hits[0]<90)
 }
 const [declined,helped,unanswered]=totals
 assert.ok(helped<unanswered&&unanswered<declined&&declined<300)
})

import {bond,reputation,decision as rememberMinh,record as valleyEntry} from './dist/valley-memory.js'
test('Long memory outlives headlines and urgent orders without renewing a pact or binding successors',()=>{
 const g=f.start(0,t),w=g.frontier
 rememberMinh(g,0,t,'giúp Bếp Lửa',2)
 valleyEntry(w,t,'supply',[1,0],'Chia nước','')
 valleyEntry(w,t,'loss',[6,7],'Tranh lối đi','')
 for(let i=0;i<50;i++)valleyEntry(w,t+i,'gather',[8],'Về bến','')
 const h=f.migrate(JSON.parse(JSON.stringify(g)),t+DAY),v=h.frontier
 assert.equal(v.society.events.length,36)
 assert.ok(!decisionAt(v,0,t+DAY)&&!v.groups[0].pact)
 assert.equal(reputation(v,0,t+DAY).value,2)
 assert.equal(reputation(v,0,t+6*DAY).value,1)
 assert.ok(!reputation(v,0,t+7*DAY))
 assert.equal(bond(v,0,1,t+DAY).value,2)
 assert.ok(!bond(v,0,1,t+7*DAY))
 const before=structuredClone(h)
 const html=frontPanel(h,t+DAY,{btn:()=>'',note:()=>''})
 assert.equal(reputation(v,0,t+DAY).title,'Minh giúp Bếp Lửa')
 assert.ok(bond(v,0,1,t+DAY).value>0)
 assert.doesNotMatch(html,/Còn nhớ ơn|Thân với|Minh giúp Bếp Lửa/)
 assert.ok(proposals(h,t+DAY).some(p=>p.from===7&&p.target===6&&p.after?.id===3))
 assert.deepEqual(h,before)
 casualties(h,0,100,t+DAY)
 syncConflict(h,t+DAY+600000,false)
 assert.equal(v.groups[0].cycle,1)
 assert.ok(!reputation(v,0,t+DAY+600000)&&!bond(v,1,0,t+DAY+600000))
 assert.ok(!v.groups[1].neighbours[0])
})

test('Village tensions ebb with time and leave longer quiet stretches after hard fighting',()=>{
 const g=f.start(0,t),w=g.frontier
 g.guard.seed=157
 const gaps=[],history=[]
 for(let at=t;at<t+6*HOUR;at+=10000){
   const before=w.battle
   syncConflict(g,at,true)
   if(before&&!w.battle)gaps.push((w.next-before.end)/60000)
   if(!before&&w.battle)history.push([w.battle.from,w.battle.target,w.battle.kind].join())
 }
 assert.ok(gaps.some(n=>n>25)&&gaps.some(n=>n<15))
 assert.ok(history.length>8&&history.length<50)
 assert.ok(new Set(history).size>6)
 assert.ok(w.society.headlines.length<=24)
})

import {work as oldJobs,resident as oldWorker,syncDays,projectRole,projectStatus,marketDay,peacefulRoutes} from './dist/valley-days.js'
// Archived projects used a catalogue index, not a resident ID. Construct
// the old save explicitly, so new games never need to run the old scheduler.
function legacyJob(g,i,which,at){
 const w=g.frontier,s=w.groups[i]
 const [title,,,detail]=oldJobs[i][which]
 const e=valleyEntry(w,at,'home',[i],title,detail,reputation(w,i,at))
 s.project={cycle:s.cycle,title,which,worker:oldWorker(i,s.cycle),start:at,recent:at,
   due:at+360000,phase:0,pages:[{id:e.id,title,detail,at}]}
 return e
}
test('Village work resumes all twelve legacy household stories without extra people',()=>{
 const titles=new Set()
 for(const i of region.civil)for(const seed of [0,1]){
   const g=f.start(0,t),w=g.frontier,s=w.groups[i],before=structuredClone(g)
   g.guard.seed=seed
   rememberMinh(g,i,t,'hỗ trợ',1)
   const at=t+120000
   const e=legacyJob(g,i,seed,at)
   assert.equal(e.cast[0][0],i)
   assert.equal(e.after.id,1)
   titles.add(e.title)
   assert.equal(s.project.due-at,360000)
   const pose=projectRole(g,i,at+1000),parts=[]
   const draw=(mesh,...p)=>{parts.push(mesh);assert.ok(p.every(Number.isFinite))}
   assert.equal(pose.label,e.title)
   const {x,y,z}=region.districts[i]
   if(i>=5)drawFrontier(g,{sees:u=>u===x},at+1000,draw)
   else {
     const people=cast(g,i,at+1000,undefined,{lead:-1,other:-1})
     assert.equal(people.length,s.people)
     drawResident({x,z},y,people[2],draw)
   }
   assert.ok(parts.includes(pose.prop))
   const snapshot=structuredClone(g)
   assert.ok(!frontPanel(g,at,{btn:(_,a)=>a,note:s=>s}).includes(e.title))
   assert.ok(newsPanel(w).includes(e.title))
   assert.ok(newsPanel(w).includes('Chuyện từng nhà'))
   assert.deepEqual(g,snapshot)
   s.water=0
   syncDays(g,s.project.due)
   assert.equal(s.project.phase,0)
   assert.match(projectStatus(g,i,s.project.due),/Tạm gác/)
   assert.equal(projectRole(g,i,s.project.due),undefined)
   for(const k of ['power','inv','outposts'])assert.deepEqual(g[k],before[k])
 }
 assert.equal(titles.size,12)
})
test('Village apprentices remember the work over three days, then rebuild without inheriting old contracts',()=>{
 const g=f.start(0,t),w=g.frontier
 rememberMinh(g,0,t,'gửi bánh cho Bếp Lửa',2)
 const e=legacyJob(g,0,1,t+120000),p=w.groups[0].project
 assert.equal(e.cast[0][0],0)
 syncDays(g,p.due)
 assert.equal(p.phase,1)
 const h=f.migrate(JSON.parse(JSON.stringify(g)),p.due+HOUR)
 const v=h.frontier,s=v.groups[0]
 assert.equal(s.project.phase,1)
 assert.equal(v.round,undefined)
 syncDays(h,v.last+1)
 assert.equal(s.project.phase,2)
 const b=s.project.due
 valleyEntry(v,b-4000,'supply',[1,0],'Gửi thuốc','')
 const visit=syncDays(h,b)
 assert.equal(visit.type,'visit')
 assert.equal(visit.cast[1][0],1)
 assert.equal(s.apprentice,p.worker)
 assert.equal(s.project.pages.length,4)
 assert.equal(syncDays(h,b),undefined)
 s.pact={cycle:0,mode:3,until:b+HOUR}
 s.spirit=0
 casualties(h,0,1,b+1)
 assert.equal(s.people,0)
 syncConflict(h,b+10*60000,false)
 assert.equal(v.groups[0].leader,p.worker)
 assert.ok(!v.groups[0].project&&!v.groups[0].pact&&!reputation(v,0,b+10*60000))
 assert.ok(!bond(v,1,0,b+10*60000))
})
test('Rivermarket requires willing households, charges outside stores once and keeps both routes peaceful',()=>{
 const g=f.start(0,t),w=g.frontier
 const open=t+4*HOUR
 w.next=open+60000
 const o=syncOutside(g,open)
 for(const i of region.civil){
   const s=w.groups[i]
   s.project={cycle:s.cycle,phase:2,pages:[{id:1,title:'Việc ở nhà'}]}
   region.reserveFood(g,i).food=12
 }
 assert.equal(marketDay(g,open),undefined)
 for(const i of [1,3,4,8,9])valleyEntry(w,open-10000,'supply',[i,0],'Đổi hàng','')
 const before=structuredClone(g)
 const e=marketDay(g,open)
 assert.equal(e.type,'market')
 assert.equal(w.society.market.until,open+DAY)
 assert.ok(!marketDay(g,open+5000))
 for(const i of region.civil)assert.equal(region.reserveFood(g,i).food,11)
 assert.deepEqual(g.inv,before.inv)
 assert.deepEqual(g.power,before.power)
 assert.deepEqual(g.guard,before.guard)
 assert.ok(peacefulRoutes(w,open+DAY-1))
 assert.ok(!peacefulRoutes(w,open+DAY))
 w.last=open
 w.next=open+100
 o.nextRaid=open+100
 syncOutside(g,open+500,true);syncConflict(g,open+500,true)
 assert.ok(!w.battle&&!o.raid)
 const h=f.migrate(JSON.parse(JSON.stringify(g)),open+HOUR)
 assert.ok(peacefulRoutes(h.frontier,open+HOUR))
 casualties(h,5,100,open+HOUR)
 assert.ok(!peacefulRoutes(h.frontier,open+HOUR+1))
 const late=f.migrate(JSON.parse(JSON.stringify(g)),open+2*DAY)
 assert.ok(!late.frontier.battle&&!late.outside.raid)
 assert.equal(late.frontier.round,undefined)
})

test('Rumours are unverified until a drone really sees the group, then record the actual number once',()=>{
 const answers=new Set()
 for(let seed=0;seed<150&&answers.size<3;seed++){
   const g=f.start(0,t),w=g.frontier
   g.guard.seed=seed
   for(const i of region.civil)w.groups[i].fear=24
   syncConflict(g,t+80000,true)
   const q=w.thread,b=w.battle,at=b.at+2000,estimate=q.scene.estimate
   assert.ok(q.scene.rumour)
   assert.match(q.scene.hook,new RegExp('ước chừng có '+estimate+' người'))
   const before=chapterCard(g,at,()=>true)
   assert.match(before,/Tin chưa xác minh/)
   assert.ok(!before.includes(q.scene.clue))
   assert.ok(spotClue(g,q.site,at))
   assert.ok(!spotClue(g,q.site,at+5))
   const copy=f.migrate(JSON.parse(JSON.stringify(g)),at+200)
   const sighting=copy.frontier.society.events.filter(e=>e.type==='sighting')
   assert.equal(sighting.length,1)
   assert.equal(sighting[0].after.id,b.origin)
   assert.ok(sighting[0].detail.includes(b.size+' người'))
   assert.ok(sighting[0].detail.includes(estimate===b.size?'Tin đúng':estimate>b.size?'cao hơn thực tế':'thấp hơn thực tế'))
   assert.ok(chapterCard(copy,at+200,()=>true).includes(q.scene.clue))
   answers.add(Math.sign(estimate-b.size))
 }
 assert.equal(answers.size,3)
})
test('Archived village lessons use the current craft, real props and a live partner, and stop when a camp falls',()=>{
 const titles=new Set()
 for(const i of [0,1,3,4])for(const seed of [0,1]){
   const g=f.start(0,t),w=g.frontier
   g.guard.seed=seed
   rememberMinh(g,i,t,'giúp đỡ',2)
   legacyJob(g,i,seed,t+120000)
   const p=w.groups[i].project
   syncDays(g,p.due)
   const start=Math.ceil(p.due/interval)*interval
   const copy=structuredClone(g)
   for(let k=0;k<40;k++){
     const at=start+k*interval,e=archiveIncident(g,at)
     if(!e.lesson)continue
     titles.add(e.title)
     assert.equal(e.lead,i)
     assert.ok(e.prompt.includes(p.worker))
     assert.deepEqual(archiveIncident(JSON.parse(JSON.stringify(g)),at),e)
     const working=archiveIncident(g,at+replyWindow)
     for(const j of [i,e.other]){
       const p=fieldRole(working,j,at+replyWindow)
       assert.ok(p.prop&&p.label)
     }
     const saved=structuredClone(g)
     casualties(saved,e.other,100,at)
     const stopped=archiveIncident(saved,at)
     assert.ok(stopped.paused)
     assert.equal(signalCard(stopped),'')
     assert.equal(fieldRole(stopped,i,at),null)
     assert.ok(!campMap(stopped).includes('atlasLive'))
     break
   }
   assert.deepEqual(g,copy)
 }
 assert.equal(titles.size,8)
})

import {initResidents,liveShift,chooseTask,task,leaderOf} from './dist/residents.js'
test('Resident IDs, work and memories survive old slots, losses and resettlement',()=>{
 const g=f.start(0,t),w=g.frontier,flat=()=>w.towns.flatMap(s=>s.list)
 assert.equal(flat().length,104)
 assert.equal(new Set(flat().map(p=>p.id)).size,104)
 assert.ok(flat().every(p=>task(p)&&p.name))
 for(const [i,s] of w.groups.entries())assert.equal(leaderOf(w.towns[i]).name,s.leader)
 const old=structuredClone(g)
 delete old.frontier.towns
 const upgraded=f.migrate(old,t)
 assert.deepEqual(upgraded.frontier.towns,w.towns)
 const source=w.towns[0].list.map(p=>p.id)
 rememberMinh(g,0,t,'giúp trại',2)
 const m=leaderOf(w.towns[0])
 assert.equal(m.esteem,2)
 assert.equal(m.log[0].text,'Minh giúp trại')
 const reload=f.migrate(JSON.parse(JSON.stringify(g)),t+1000)
 assert.deepEqual(leaderOf(reload.frontier.towns[0]),m)
 casualties(g,0,100,t+2000)
 assert.equal(w.towns[0].list.length,0)
 syncConflict(g,t+600000,false)
 assert.equal(w.towns[0].list.length,w.groups[0].people)
 assert.ok(!flat().some(p=>source.includes(p.id)))
 assert.equal(leaderOf(w.towns[0]).esteem,0)
})
test('Resident utility responds to needs, keeps children away from combat and consumes a ration only once',()=>{
 const g=f.start(0,t),w=g.frontier,o=syncOutside(g,t)
 const before=structuredClone(g)
 const kid=w.towns[0].list.at(-1)
 assert.ok(kid.age<18&&[1,14].includes(chooseTask(kid,{danger:true})))
 const p=w.towns[8].list[0]
 p.hunger=97
 const s=w.groups[8]
 const r=o.runners[1],a=w.towns[1].list[1]
 a.hunger=98
 w.towns[1].served=1
 assert.ok(liveShift(g,w.thinkAt))
 assert.equal(p.action,2)
 assert.equal(s.food,before.frontier.groups[8].food-1)
 assert.equal(a.action,2)
 assert.equal(w.towns[1].served,0)
 assert.equal(r.food,before.outside.runners[1].food)
 assert.equal(chooseTask({...p,hunger:0,fatigue:100},{dark:true}),1)
 assert.equal(chooseTask({...p,hunger:0,fatigue:0},{lowWater:true}),3)
 assert.deepEqual(g.inv,before.inv)
 assert.deepEqual(g.guard,before.guard)
 assert.deepEqual(g.outposts,before.outposts)
 const snapshot=structuredClone(g)
 assert.equal(liveShift(g,t+181000),false)
 assert.deepEqual(g,snapshot)
})

import {spendTime,opinion} from './dist/social.js'
test('Social ties require two willing unrelated adults, take days and survive a reload',()=>{
 const g=f.start(0,t),w=g.frontier
 const family=w.towns[0].list
 assert.equal(family[0].partner,family[1].id)
 const [a,b]=w.towns[5].list
 const together=(x,y,at)=>{
   for(const p of [x,y])Object.assign(p,{action:7,hunger:10,resolve:90,fatigue:12})
   return spendTime(w,5,x,y,at)
 }
 a.age=16;b.age=23
 for(let k=0;k<10;k++)together(a,b,t+k*HOUR)
 assert.equal(opinion(a,b),100)
 together(a,b,t+DAY)
 assert.ok(!a.partner)
 a.age=22;a.family=b.family='family'
 together(a,b,t+DAY)
 assert.ok(!a.partner)
 a.family='another'
 b.resolve=12
 spendTime(w,5,a,b,t+DAY)
 assert.ok(!a.partner)
 // Select a mutually compatible pair by their own preferences.
 let pair
 const adults=w.towns[5].list
 for(let i=2;i<adults.length&&!pair;i++){
   const c=adults[i]
   c.age=28
   for(let k=0;k<10;k++)together(a,c,t+k*HOUR)
   if(together(a,c,t+DAY)?.type==='dating')pair=c
 }
 assert.ok(pair)
 assert.equal(a.partner,pair.id)
 assert.equal(pair.partner,a.id)
 assert.equal(together(a,pair,t+2*DAY),undefined)
 assert.equal(a.union,'dating')
 assert.equal(together(a,pair,t+4*DAY).type,'marriage')
 assert.equal(together(a,pair,t+5*DAY),undefined)
 const saved=f.migrate(JSON.parse(JSON.stringify(g)),t+6*DAY)
 assert.equal(saved.frontier.towns[5].list[0].union,'married')
 assert.equal(saved.frontier.society.events.filter(e=>e.type==='marriage').length,1)
})
test('Social disputes arise from hunger and the roster opens in place without advancing time',()=>{
 const g=f.start(0,t),w=g.frontier,town=w.towns[8],a=town.list[3],b=leaderOf(town)
 a.hunger=90;b.action=2
 for(let k=0;k<5;k++)spendTime(w,8,a,b,t+k*HOUR)
 assert.ok(opinion(a,b)<=-35)
 assert.equal(w.society.events[0].type,'dispute')
 const sheets=sectionState(),before=structuredClone(g)
 const render=()=>rosterCard(w,8,sheets,t)
 assert.ok(render().includes('fold-roster8'))
 assert.ok(!render().includes('class="villager"'))
 sheets.toggle('roster8')
 const html=render()
 assert.equal(html.match(/class="villager"/g).length,town.list.length)
 assert.match(html,/Bất hòa với Chú Hải/)
 assert.doesNotMatch(html,/NaN|undefined/)
 assert.deepEqual(g,before)
})

import {elect,council,allyOf,relocate,warning} from './dist/council.js'
test('A majority can replace an outside leader, but a minority or an offline gap cannot',()=>{
 const g=f.start(0,t),w=g.frontier,s=w.groups[8],town=w.towns[8],a=leaderOf(town)
 const team=town.list.filter(p=>p!==a)
 for(const p of team.slice(0,4))p.resolve=10
 assert.equal(elect(g,8,t),undefined)
 team[4].resolve=10
 const game=f.migrate(structuredClone(g),t+3*DAY)
 assert.equal(leaderOf(game.frontier.towns[8]).id,a.id)
 const event=elect(g,8,t)
 assert.equal(event.type,'election')
 assert.notEqual(town.chief,a.id)
 assert.equal(s.leader,leaderOf(town).name)
 assert.equal(town.list.length,s.people)
 assert.equal(elect(g,8,t+10000),undefined)
 assert.ok(a.log[0].text.includes(s.leader))
 const gang=w.towns[5],next=gang.list[3]
 for(const p of gang.list)p.resolve=10
 next.ability=100;next.trait=2
 assert.equal(elect(g,5,t).type,'takeover')
 assert.equal(gang.chief,next.id)
})
test('Mutual aid leads to a defensive alliance with a real watch and ends on resettlement',()=>{
 const g=f.start(0,t),w=g.frontier
 valleyEntry(w,t,'supply',[8,9],'Gửi cá','')
 assert.equal(council(g,t),undefined)
 const now=t+HOUR
 valleyEntry(w,now,'supply',[9,8],'Trả ơn','')
 const event=council(g,now)
 assert.equal(event.type,'alliance')
 assert.equal(allyOf(w,8,now),9)
 assert.equal(allyOf(w,9,now),8)
 assert.equal(warning(w,9,now),undefined)
 w.towns[8].watch=1
 assert.equal(warning(w,9,now),8)
 assert.doesNotMatch(frontPanel(g,now,{btn:()=>'',note:s=>s}),/Liên minh với/ )
 casualties(g,8,100,now)
 assert.equal(allyOf(w,9,now),undefined)
 syncConflict(g,now+600000,false)
 assert.equal(warning(w,9,now+600000),undefined)
})
test('Secession and merger physically move people, memories and stores once without importing pacts',()=>{
 const g=f.start(0,t),w=g.frontier,a=w.groups[8],town=w.towns[8]
 casualties(g,9,100,t)
 const hill=structuredClone([g.inv,g.outposts,g.power])
 const totals=()=>['food','water','meds','ammo'].map(k=>w.groups.slice(8).reduce((x,s)=>x+(s.people?s[k]:0),0))
 const stock=totals(),ids=()=>w.towns.slice(8).flatMap(q=>q.list.map(p=>p.id)).sort()
 const before=ids()
 for(const k of [0,3,4])town.list[k].resolve=5
 a.pact={mode:3,cycle:0,until:t+2000}
 assert.equal(relocate(g,t),undefined)
 assert.equal(relocate(g,t+3000).type,'split')
 const b=w.groups[9]
 assert.equal(a.people,5);assert.equal(b.people,3);assert.equal(b.cycle,1)
 assert.ok(!b.pact)
 assert.deepEqual(ids(),before)
 assert.deepEqual(totals(),stock)
 assert.equal(leaderOf(w.towns[9]).name,b.leader)
 const now=t+13*HOUR
 valleyEntry(w,now,'supply',[8,9],'Bữa cơm','')
 b.spirit=22
 assert.equal(relocate(g,now).type,'merge')
 assert.equal(a.people,8)
 assert.ok(town.list.some(p=>p.log[1]?.text.includes('tách khỏi')))
 assert.deepEqual(ids(),before)
 assert.deepEqual(totals(),stock)
 assert.equal(b.people,0)
 assert.ok(b.arrival>now)
 assert.deepEqual([g.inv,g.outposts,g.power],hill)
 syncConflict(g,b.arrival,false)
 assert.ok(w.groups[9].people)
 assert.equal(new Set(ids()).size,ids().length)
})

import {proposal as householdBid} from './dist/workshop.js'
test('The same household chooses a different task when shortages, danger or a worker change',()=>{
 const g=f.start(0,t),w=g.frontier,s=w.groups[9]
 const base=structuredClone(g)
 const plan=()=>householdBid(g,9,t)
 s.food=1
 assert.equal(plan().job,'food')
 s.food=20;s.water=2
 assert.equal(plan().job,'water')
 s.water=24;s.fear=85
 assert.equal(plan().job,'gate')
 const first=plan().p
 first.action=9
 assert.notEqual(plan().p.id,first.id)
 s.fear=0;s.injured=2;s.meds=0
 assert.equal(plan().job,'meds')
 for(const key of ['power','inv','guard','outposts'])assert.deepEqual(g[key],base[key])
})
test('Real shifts earn gate protection once, an injured worker cannot finish offline or lose the job on reload',()=>{
 const g=f.start(0,t),w=g.frontier,s=w.groups[9]
 s.fear=100
 const start=t+120000
 const e=syncDays(g,start),job=s.project
 assert.equal(e.cast[0][0],9)
 assert.equal(job.job,'gate')
 const person=w.towns[9].list.find(p=>p.id===job.actor)
 assert.equal(job.worker,person.name)
 assert.equal(projectRole(g,9,start+1).prop,'hammer')
 s.heal=start+HOUR;s.injured=s.people
 liveShift(g,w.thinkAt)
 assert.equal(person.action,9)
 assert.equal(job.done,0)
 assert.equal(projectRole(g,9,w.thinkAt),undefined)
 const resume=f.migrate(JSON.parse(JSON.stringify(g)),start+DAY),v=resume.frontier,h=v.groups[9],p=h.project
 assert.equal(p.phase,0);assert.equal(p.done,0)
 assert.ok(!h.reinforced)
 for(let at=start+DAY+300000;at<start+DAY+2*HOUR&&!p.phase;at+=300000){
   liveShift(resume,at)
   syncDays(resume,at)
 }
 assert.equal(p.phase,1)
 assert.equal(p.done,p.shifts)
 assert.ok(h.gateBonus>0&&h.reinforced>start+DAY)
 const before=h.reinforced
 syncDays(resume,p.recent)
 assert.equal(h.reinforced,before)
 assert.equal(p.pages.length,2)
})
test('A live supply changes real stocks and the map shows that exchange once, with no invented fallback',()=>{
 const g=f.start(0,t),w=g.frontier
 const o=syncOutside(g,t)
 for(const i of region.civil)region.reserveFood(g,i).food=i===1?0:i===0?8:3
 const now=t+25000,e=syncCommunity(g,now)
 assert.equal(e.type,'supply')
 assert.deepEqual(e.cast.map(c=>c[0]),[0,1])
 assert.equal(e.goods,'food')
 const before=structuredClone(g)
 const view=incident(g,now+1)
 assert.equal(view.title,e.title)
 assert.deepEqual(incident(JSON.parse(JSON.stringify(g)),now+1),view)
 for(const i of [0,1])assert.ok(fieldRole(view,i,now+1).prop)
 assert.equal(incident(g,now+actionTime).branch[3],e.detail)
 assert.equal(incident(g,now+interval).paused,true)
 assert.equal(o.runners[1].food,3)
 assert.deepEqual(g,before)
 casualties(g,1,100,now+10)
 assert.equal(incident(g,now+11).paused,true)
})

test('Two complementary shortages allow barter from surplus only, with no phantom debt or duplicate payment on load',()=>{
 const g=f.start(0,t),w=g.frontier
 for(const i of [0,1,3,4])casualties(g,i,100,t)
 const a=w.groups[8],b=w.groups[9]
 a.food=1;b.water=1
 const stocks=()=>[a.food+b.food,a.water+b.water,a.meds+b.meds]
 const total=stocks(),hill=structuredClone([g.inv,g.guard,g.power])
 const now=t+25000
 const e=syncCommunity(g,now)
 assert.equal(e.type,'trade')
 assert.ok(e.payment&&e.payment.key!==e.goods)
 assert.equal(a.food,2)
 assert.equal(b.water,3)
 assert.deepEqual(stocks(),total)
 assert.equal(bond(w,8,9,now).value,2)
 assert.ok(!tie(w,8,9,now)&&!tie(w,9,8,now))
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),now+1)
 assert.equal(syncCommunity(copy,now+1),undefined)
 for(const i of [8,9])for(const key of ['water','food'])assert.equal(copy.frontier.groups[i][key],w.groups[i][key])
 assert.deepEqual([g.inv,g.guard,g.power],hill)
 a.water=2*a.people+2
 assert.ok(!communityPlans(g,now+HOUR).some(e=>e.type==='trade'))
})
test('A demoralised band can stay home, then change its mind after a food shortage',()=>{
 const g=f.start(0,t),w=g.frontier
 liveShift(g,w.thinkAt)
 for(const i of region.gangs)w.groups[i].spirit=15
 const now=w.thinkAt
 assert.equal(chooseBattle(g,now),undefined)
 w.groups[5].food=0
 const b=chooseBattle(g,now)
 assert.equal(b.from,5)
 assert.equal(b.kind,0)
 assert.match(b.reason,/0 phần ăn/)
})

test('A threatened town can trade ahead for medicine but cannot drain the other family’s medical reserve',()=>{
 const g=f.start(0,t),w=g.frontier
 for(const i of [0,1,4,9])casualties(g,i,100,t)
 const now=w.thinkAt
 liveShift(g,now)
 const clinic=w.groups[3],fish=w.groups[8]
 clinic.food=1;clinic.meds=15
 fish.food=25;fish.meds=5;fish.fear=33
 const e=syncCommunity(g,now)
 assert.equal(e.type,'trade')
 assert.match(e.reason,/dự trữ 7 túi thuốc/)
 assert.deepEqual(e.payment,{key:'meds',qty:1})
 assert.equal(fish.meds,6);assert.equal(fish.food,23)
 assert.equal(clinic.meds,14);assert.equal(clinic.food,3)
 assert.equal(fish.injured,0)
 clinic.meds=4
 assert.ok(!communityPlans(g,now+HOUR).some(p=>p.type==='trade'))
})

test('A later food shipment cannot hide the medicine received in a swap or treat the seller',()=>{
 const g=f.start(0,t),w=g.frontier
 const swap=valleyEntry(w,t+1000,'trade',[8,9],'Cá đổi thuốc','')
 swap.goods='food';swap.payment={key:'meds',qty:1}
 valleyEntry(w,t+2000,'supply',[1,8],'Chuyển thức ăn','').goods='food'
 for(const i of [8,9])Object.assign(w.groups[i],{injured:1,heal:t+300000,meds:2})
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),t+3000)
 const care=communityPlans(copy,t+4000).filter(p=>p.type==='care')
 assert.deepEqual(care.map(p=>[p.i,p.parent.id]),[[8,swap.id]])
 copy.frontier.groups[8].heal=t+1500000
 assert.ok(!communityPlans(copy,t+1000+1200000).some(p=>p.type==='care'))
 assert.equal(copy.frontier.groups[8].meds,2)
})
test('A medic can help with a new injury after earlier treatment has expired',()=>{
 const g=f.start(0,t),w=g.frontier,now=w.thinkAt,s=w.groups[8]
 Object.assign(s,{injured:1,heal:now+300000,meds:2,treatedUntil:now-1000})
 assert.ok(liveShift(g,now))
 assert.equal(w.towns[8].medic,1)
 assert.equal(s.heal,now+270000)
 assert.equal(liveShift(g,now),false)
 assert.equal(s.heal,now+270000)
})
test('Urgent two-way trades respect the medical reserve in either direction',()=>{
 const g=f.start(0,t),w=g.frontier,now=w.thinkAt
 for(const i of [0,1,3,4])casualties(g,i,100,t)
 liveShift(g,now)
 const family=w.groups[8],buyer=w.groups[9]
 Object.assign(family,{food:1,meds:7,fear:30})
 Object.assign(buyer,{injured:1,heal:now+300000,meds:0,food:25})
 const offers=()=>communityPlans(g,now).filter(p=>p.type==='trade')
 assert.equal(offers().length,0)
 assert.ok(communityPlans(g,now).some(p=>p.key==='meds'&&p.type==='supply'))
 family.meds++
 assert.deepEqual(offers().map(p=>p.key).sort(),['food','meds'])
})
test('The civil roster shows a live reserve and earlier memories after the bulletin and save have rolled over',()=>{
 const g=f.start(0,t),w=g.frontier,now=w.thinkAt
 liveShift(g,now)
 w.groups[3].food=1
 Object.assign(w.groups[8],{food:25,meds:5,fear:33})
 const deal=syncCommunity(g,now)
 assert.equal(deal.type,'trade')
 const chief=leaderOf(w.towns[8]),medic=w.towns[8].list[3]
 medic.action=6
 w.groups[3].food=20
 Object.assign(w.groups[8],{injured:1,heal:now+300000})
 const care=syncCommunity(g,now+96000)
 assert.equal(care.type,'care')
 assert.equal(medic.log[0].id,care.id)
 assert.equal(chief.log[0].text,care.detail)
 assert.equal(chief.log[1].text,deal.detail)
 for(let n=0;n<40;n++)valleyEntry(w,now+97000+n,'gather',[0],'Hái rau','')
 assert.ok(!w.society.events.some(e=>e.id===deal.id))
 const saved=f.migrate(JSON.parse(JSON.stringify(g)),now+98000)
 const before=structuredClone(saved),sheets=sectionState()
 const render=()=>[8,5].map(i=>rosterCard(saved.frontier,i,sheets,now+98000)).join('')
 sheets.toggle('roster8')
 const html=render()
 assert.match(html,/Tủ thuốc · 5 túi/)
 assert.match(html,/Mức dự phòng 7 túi · Thiếu 2 túi/)
 assert.match(html,/1 người bị thương · Còn 43 giây/)
 const profile=()=>render().split('<section class="villager">')[1].split('</section>')[0]
 assert.ok(profile().includes(care.detail)&&!profile().includes(deal.detail))
 sheets.toggle('memory'+chief.id)
 assert.ok(profile().includes(deal.detail))
 sheets.toggle('roster8')
 sheets.toggle('roster5')
 assert.doesNotMatch(render(),/Tủ thuốc|Ký ức trước đó/)
 assert.deepEqual(saved,before)
})

test('Wounds, custody and discharge change the same live bodies without a second work shift',()=>{
 const g=f.start(0,t),w=g.frontier,s=w.groups[9],list=w.towns[9].list
 const draw=()=>{const a=[];drawFrontier(g,{sees:x=>x===region.districts[9].x},t,(...p)=>a.push(p));return a}
 const base=draw(),stores=[s.food,s.water],next=w.thinkAt
 Object.assign(s,{injured:2,heal:t+45000})
 syncConflict(g,t)
 const patients=list.filter(p=>p.action===9)
 assert.equal(patients.length,2)
 assert.equal(list.filter(p=>p.action===6).length,1)
 assert.notDeepEqual(draw(),base)
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),t+1000)
 assert.deepEqual(copy.frontier.towns[9].list.filter(p=>p.action===9).map(p=>p.id),patients.map(p=>p.id))
 syncConflict(g,t+45000)
 assert.ok(!list.some(p=>[6,9].includes(p.action)))
 assert.deepEqual(draw(),base)
 s.captive={by:5,until:t+50000}
 syncConflict(g,t+46000)
 assert.equal(list.filter(p=>p.action===10).length,1)
 syncConflict(g,t+50000)
 assert.ok(!list.some(p=>p.action===10))
 assert.deepEqual(stores,[s.food,s.water])
 assert.equal(w.thinkAt,next)
})
import {marketPier,fairSite,drawFair} from './dist/fair.js'
import {residentPose} from './dist/scouts.js'
test('Market merchants, tents and stock use actual families once and disappear when the ceasefire ends',()=>{
 const g=f.start(0,t),w=g.frontier,open=t+4*HOUR
 w.next=open+60000;syncOutside(g,open)
 for(const i of region.civil){
   w.groups[i].project={cycle:0,phase:2,pages:[{id:1,title:'Nhà'}]}
   region.reserveFood(g,i).food=12
   if(i)valleyEntry(w,open-10000,'supply',[i,0],'Đổi hàng','')
 }
 marketDay(g,open)
 const m=w.society.market,old=structuredClone(g)
 assert.equal(m.guests.length,6)
 assert.ok(bank(fairSite.x,fairSite.z)>0&&packScenery(marketPier()).faces>450)
 for(const v of m.guests)assert.equal(w.towns[v.i].list.find(p=>p.id===v.id).action,15)
 const render=at=>{
   const poses=[]
   drawFair(g,{sees:()=>true},at,(name,...a)=>{assert.ok(a.every(Number.isFinite));poses.push([name,...a])},(i,k)=>parties[1][0])
   return poses
 }
 assert.equal(render(open).filter(([n])=>n.startsWith('trailFace')).length,6)
 assert.notDeepEqual(render(open),render(open+1300))
 assert.equal(render(m.until).length,0)
 assert.deepEqual(g,old)
 marketDay(g,m.until)
 assert.ok(!w.towns.some(q=>q.list.some(p=>p.action===15)))
})
test('Rest, bites, growing food and first aid use distinct moving hands and local props',()=>{
 const pose=(action,s)=>{
   const parts=[]
   drawScout(residentPose({x:0,z:0,y:0,yaw:0,s,member:parties[1][1]},{action,id:30}),(name,...a)=>{assert.ok(a.every(Number.isFinite));parts.push([name,...a])})
   return parts
 }
 for(const [a,prop] of [[1,'box'],[2,'buns'],[4,'sprout'],[6,'medkit'],[9,'medkit']]){
   const parts=pose(a,0)
   assert.ok(parts.some(([n])=>n===prop))
   assert.notDeepEqual(parts,pose(a,1.28))
 }
})
import {compact,mobilize,presentAlly,ambushScore,loot} from './dist/band-politics.js'
test('Only outside bands form limited compacts, divide one stock, and betray for a real shortage',()=>{
 const g=f.start(0,t),w=g.frontier,hill=structuredClone([g.guard,g.inv,g.outposts,g.power])
 const a=w.groups[5],b=w.groups[7],buyer=w.groups[9]
 const pact={from:5,ally:7,target:9,at:t,allyCycle:b.cycle}
 const ammo=b.ammo
 mobilize(w,pact)
 assert.equal(b.ammo,ammo-2)
 assert.ok(presentAlly(w,pact,t))
 assert.equal(compact(w,7,t).other,5)
 assert.equal(compact(w,7,t+2*HOUR),undefined)
 assert.ok(!proposals(g,t).some(p=>p.from===5&&p.target===7))
 const stock=[a.food,b.food,buyer.food]
 loot(g,pact,'food',5,true)
 assert.deepEqual([a.food,b.food,buyer.food],[stock[0]+3,stock[1]+2,stock[2]-5])
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),t+1000)
 assert.equal(compact(copy.frontier,5,t+1000).other,7)
 casualties(copy,7,100,t+2000)
 assert.equal(compact(copy.frontier,5,t+2500),undefined)
 a.food=0
 const plan=proposals(g,t+1000).find(p=>p.from===5&&p.target===7)
 assert.ok(plan.betrayal)
 mobilize(w,{...plan,at:t+1000})
 assert.ok(!compact(w,5,t+2000)&&!compact(w,7,t+2000))
 assert.ok(bond(w,5,7,t+2000).value<0)
 assert.equal(w.society.events[0].type,'betrayal')
 assert.deepEqual([g.guard,g.inv,g.outposts,g.power],hill)
})
test('An ambush follows the paid leg of a recent swap and only takes cargo that is still there',()=>{
 const g=f.start(0,t),w=g.frontier
 const e=valleyEntry(w,t,'trade',[8,9],'Đổi hàng','')
 e.goods='water';e.payment={key:'meds',qty:1}
 const pick=at=>proposals(g,at).find(p=>p.ambush&&p.target===8)
 const plan=pick(t+1)
 assert.deepEqual(plan.ambush,{id:e.id,key:'meds',other:9,amount:1})
 assert.ok(ambushScore(plan,w,null,null,0)>0)
 assert.ok(ambushScore(plan,w,{},null,0)<0)
 assert.ok(ambushScore(plan,w,null,null,55)<0)
 assert.ok(!pick(t+480000))
 w.groups[8].lastIntercept=e.id
 assert.ok(!pick(t+2000))
 w.groups[8].meds=0
 const stock=w.groups[plan.from].meds
 loot(g,plan,'meds',1,false)
 assert.equal(w.groups[plan.from].meds,stock)
})
test('Displaced people keep their IDs, a successor retains a craft and repairing a place takes three live shifts',()=>{
 const g=f.start(0,t),w=g.frontier,s=w.groups[8],home=w.towns[8],dest=w.towns[9]
 const apprentice=home.list[2],before=dest.list.length
 apprentice.ability=95;s.apprentice=apprentice.name
 const oldIds=new Set(home.list.map(q=>q.id))
 s.spirit=0;s.pact={cycle:0,mode:3,until:t+DAY}
 casualties(g,8,1,t)
 assert.equal(s.people,0)
 const convoy=w.convoys[0]
 assert.equal(dest.list.length,before)
 assert.equal(convoy.people.length,2)
 assert.ok(convoy.people.every(p=>oldIds.has(p.id)&&!dest.list.includes(p)))
 syncConflict(g,convoy.arrive-1,false)
 assert.equal(dest.list.length,before)
 const fresh=f.migrate(JSON.parse(JSON.stringify(g)),t+HOUR)
 const received=fresh.frontier.towns[9].list
 assert.equal(received.length,before+2)
 assert.ok(received.slice(-2).every(p=>oldIds.has(p.id)&&p.log[0].text.includes('đón người')))
 assert.equal(fresh.frontier.convoys.length,0)
 const v=fresh.frontier,a=v.groups[8],chief=leaderOf(v.towns[8])
 assert.equal(chief.name,apprentice.name)
 assert.ok(chief.ability>=95)
 assert.equal(a.pact,undefined)
 assert.equal(a.works.progress,0)
 assert.equal(v.places[8].length,2)
 v.next=t+DAY
 for(let k=0;k<3;k++){
   const at=t+HOUR+1000+k*300000
   v.last=at-1000
   syncConflict(fresh,at,true);syncConflict(fresh,at,true)
   assert.equal(a.works.progress,k+1)
 }
 assert.ok(a.works.done)
 assert.equal(v.places[8][0].type,'rebuilt')
 const sheets=sectionState();sheets.toggle('history8')
 const html=frontPanel(fresh,v.last,{btn:()=>'',note:s=>s,sheets})
 assert.ok(v.places[8].some(p=>p.cycle===0)&&v.places[8].some(p=>p.cycle===1))
 assert.ok(!html.includes(a.works.label)&&!html.includes('Đợt 1')&&!html.includes('Đợt 2'))
 const after=f.migrate(JSON.parse(JSON.stringify(fresh)),v.last+DAY)
 assert.deepEqual(after.frontier.groups[8].works,a.works)
 assert.equal(after.frontier.places[8].length,3)
})
test('Site history stays bounded through repeated collapse without ending the valley',()=>{
 const g=f.start(0,t),w=g.frontier
 for(let k=0;k<12;k++){
   const at=t+k*HOUR
   casualties(g,7,100,at)
   syncConflict(g,at+600000,false)
   assert.ok(w.groups[7].people>0)
   assert.equal(w.groups[7].cycle,k+1)
 }
 assert.equal(w.places[7].length,8)
 assert.equal(w.places[7][0].cycle,12)
 assert.ok(g.outposts.every(o=>o.crew===8))
})
test('Close-up culling drops offscreen poses and preserves visible mesh coordinates at four angles',()=>{
 const g=f.start(0,t),d=region.districts[5],before=structuredClone(g)
 let saved=0
 for(const yaw of [0,.65,1.9,3.8]){
   const c=Math.cos(yaw),s=Math.sin(yaw)
   const sees=(x,y,z,r)=>Math.abs((x-d.x+3)*c-(z-d.z)*s)<=1.7+r&&
     Math.abs((x-d.x+3)*s+(z-d.z)*c)<=2.2+r*2
   const draw=hw=>{
     const visible=[]
     let calls=0
     drawFrontier(g,{hw,sees},t,(mesh,x,z,a,size,y,r,h=size,width=size)=>{
       calls++
       if(sees(x,y,z,Math.max(size,width,h)*.5))visible.push([mesh,x,y,z,a])
     })
     return {visible,calls}
   }
   const raw=draw(99),close=draw(1.7)
   assert.deepEqual(close.visible,raw.visible)
   saved+=raw.calls-close.calls
 }
 assert.ok(saved>0)
 assert.deepEqual(g,before)
})
test('A close look at the wharf sees different work, attached weapons and matching occupations on reload',()=>{
 const g=f.start(0,t),w=g.frontier,group=w.towns[5].list
 const duties=list=>list.map(p=>{
   const a=residentPose({member:parties[2][0],step:.41},p)
   return [task(p),a.prop,a.ready,a.step]
 })
 const jobs=duties(group)
 assert.ok(jobs.filter(j=>j[2]).length>=6)
 assert.ok(jobs.filter(j=>j[1]==='hammer').length<5)
 assert.ok(jobs.some(([label,prop])=>label==='Quan sát bờ sông'&&prop==='binoculars'))
 assert.ok(jobs.some(([label,prop])=>label==='Soạn hàng'&&prop==='box'))
 assert.deepEqual(duties(f.migrate(JSON.parse(JSON.stringify(g)),t+1000).frontier.towns[5].list),jobs)
})

import {marketPath,onPath,withTrails} from './dist/outer-trails.js'
import {fairTravelers,fairStatus} from './dist/fair.js'
function travelingMarket(){
 const g=f.start(0,t),w=g.frontier,open=t+4*HOUR
 w.next=open+60000;syncOutside(g,open)
 for(const i of region.civil){
   w.groups[i].project={cycle:0,phase:2,pages:[{id:1,title:'Nhà'}]}
   region.reserveFood(g,i).food=12
   if(i)valleyEntry(w,open-10000,'supply',[i,0],'Đổi hàng','')
 }
 marketDay(g,open)
 return g
}
test('Each fair delegate walks from the correct gate, reaches a stall and retraces the path before closing',()=>{
 const g=travelingMarket(),w=g.frontier,m=w.society.market
 const original=structuredClone(g)
 const at=(id,t)=>fairTravelers(w,t).find(p=>p.id===id)
 for(const v of m.guests){
   const d=region.districts[v.i],start=at(v.id,m.at),stall=at(v.id,m.at+180000)
   assert.equal(start.stage,'out')
   assert.equal(start.x,d.x)
   assert.ok(start.z>d.z&&start.z<d.z+5)
   assert.equal(stall.stage,'stall')
   assert.ok(Math.hypot(stall.x-fairSite.x,stall.z-fairSite.z)<5)
   let last=start
   for(let dt=100;dt<=start.seconds*1000;dt+=100){
     const a=at(v.id,m.at+dt),b=at(v.id,m.until-dt)
     assert.ok(Math.hypot(a.x-last.x,a.y-last.y,a.z-last.z)<.44,'No jump on the pier or in the inlet')
     assert.ok(!insideBend(a.x,a.z)&&!baseAt(a.x,a.z,1.2))
     if(bank(a.x,a.z)<0)assert.ok(a.deck||crossing(a.x,a.z))
     if(dt<marketPath(v.i).length/1.58*1000){
       assert.equal(a.stage,'out');assert.equal(b.stage,'back')
       assert.equal(a.x,b.x);assert.equal(a.z,b.z);assert.equal(a.y,b.y)
     }
     last=a
   }
   if(v.i<5)assert.ok(cast(g,v.i,m.at)[start.slot].absent)
   assert.equal(at(v.id,m.until),undefined)
 }
 assert.deepEqual(g,original)
 const land=withTrails({items:[],props:{}})
 for(const [mesh] of land.items)assert.ok(packScenery(land.props[mesh]).faces>0)
})
test('The east ferry, camera and report keep one real person across reload and skip empty terrain',()=>{
 const g=travelingMarket(),w=g.frontier,m=w.society.market
 const trip=marketPath(1),leg=trip.legs.find(l=>l.boat)
 const now=m.at+Math.round(1000*(leg.at+leg.size*.5)/1.58)
 const guest=fairTravelers(w,now).find(v=>v.i===1)
 assert.ok(guest.boat&&shore(guest.x,guest.z)<0)
 assert.match(fairStatus(guest),/Chèo thuyền/)
 const names=[]
 drawFair(g,{sees:(x,y,z)=>Math.hypot(x-guest.x,z-guest.z)<2},now,(name,...p)=>{
   assert.ok(p.every(Number.isFinite));names.push(name)
 },()=>assert.fail('No extra resident'))
 assert.equal(names.filter(n=>n.startsWith('trailFace')).length,1)
 assert.equal(names.filter(n=>n==='campHull').length,1)
 assert.equal(names.filter(n=>n==='raidOar').length,2)
 assert.ok(!names.includes('boot'))
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),now)
 assert.deepEqual(fairTravelers(copy.frontier,now),fairTravelers(w,now))
 const panel=at=>frontPanel(g,at,{btn:(name,action)=>action,note:s=>s})
 assert.match(panel(now),/riverFair/)
 assert.match(panel(m.at+180000),/riverFair/)
 assert.ok(fairTravelers(w,m.until-5000).some(p=>p.stage==='back'))
 assert.doesNotMatch(panel(m.until-5000),/đang về|đang tới/)
 assert.doesNotMatch(panel(m.until),/riverFair/)
 casualties(copy,5,100,now+1)
 assert.deepEqual(fairTravelers(copy.frontier,now+2),[])
})

test('The ferry stays moored during the fair and the default camera clears the awnings on both crossings',()=>{
 const g=travelingMarket(),w=g.frontier,m=w.society.market
 const hull=now=>{
   const boats=[]
   drawFair(g,{sees:()=>true},now,(name,x,z)=>{if(name==='campHull')boats.push([x,z])},()=>({}))
   assert.equal(boats.length,1)
   return boats[0]
 }
 const north=hull(m.at),south=hull(m.at+180000)
 assert.ok(south[1]>north[1]+5)
 assert.deepEqual(hull(m.until-1),north)
 for(let dt=0;dt<50000;dt+=100){
   for(const now of [m.at+dt,m.until-dt-1]){
     const p=fairTravelers(w,now).find(v=>v.i===1)
     if(p.boat)assert.deepEqual(hull(now),[p.x,p.z])
     if(!p.deck||p.z>fairSite.z)continue
     const depth=(fairSite.y+2.8-p.y)/Math.tan(.77+(p.tilt??0))
     // Project to the top of the awning. Clear the front or its west edge.
     assert.ok(p.z+depth<fairSite.z-3.2||p.x+depth*Math.sin(.23)<fairSite.x-5.08)
   }
 }
})

import {convoyPose,convoyStatus} from './dist/convoys.js'
import {refugePath} from './dist/outer-trails.js'
test('All evacuation paths stay outside, never use the inlet and cross gorges only on a deck',()=>{
 for(const [a,b] of [[5,6],[5,7],[6,7],[8,9]]){
   const path=refugePath(a,b),back=refugePath(b,a)
   let last=onPath(path,0,false,t)
   assert.equal(last.x,region.districts[a].x)
   assert.ok(Math.abs(path.length-back.length)<1e-8)
   for(let d=0;d<path.length;d+=.12){
     const p=onPath(path,d,false,t),r=onPath(back,path.length-d,false,t)
     assert.ok(Math.hypot(p.x-last.x,p.z-last.z,p.y-last.y)<.4)
     assert.ok(Math.hypot(p.x-r.x,p.z-r.z,p.y-r.y)<.001)
     assert.ok(!p.boat&&!insideBend(p.x,p.z)&&!baseAt(p.x,p.z,1.2))
     if(bank(p.x,p.z)<0)assert.ok(p.deck||crossing(p.x,p.z))
     last=p
   }
 }
})
test('A convoy walks once with the original residents, waits through a closed gate and cannot duplicate an arrival',()=>{
 const g=f.start(0,t),w=g.frontier
 const hill=structuredClone([g.inv,g.outposts,g.guard,g.power])
 w.groups[8].spirit=0
 casualties(g,8,1,t)
 const c=w.convoys[0],middle=t+Math.floor((c.arrive-t)/2)
 const p=convoyPose(c,0,middle),q=convoyPose(c,1,middle)
 assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1.2)
 const before=structuredClone(g),meshes=[]
 drawFrontier(g,{sees:(x,y,z)=>Math.hypot(x-p.x,z-p.z)<2},middle,(n,...a)=>{
   assert.ok(a.every(Number.isFinite));meshes.push(n)
 })
 assert.equal(meshes.filter(n=>n.startsWith('trailFace')).length,2)
 assert.ok(meshes.includes('box')&&meshes.includes('lantern'))
 assert.match(frontPanel(g,middle,{btn:(_,cmd)=>cmd,note:v=>v}),new RegExp('convoy-'+c.id))
 assert.deepEqual(g,before)
 const save=f.migrate(JSON.parse(JSON.stringify(g)),middle)
 assert.deepEqual(convoyPose(save.frontier.convoys[0],0,middle),p)
 const s=w.groups[9],n=s.people
 s.owner=5;s.until=c.arrive+3000
 syncConflict(g,c.arrive,false)
 assert.equal(s.people,n)
 assert.match(convoyStatus(c,c.arrive),/Đợi/)
 assert.equal(w.society.events[0].type,'waiting')
 syncConflict(g,c.arrive+3000,false)
 syncConflict(g,c.arrive+3000,false)
 assert.equal(w.convoys.length,0)
 assert.equal(s.people,n+2)
 assert.deepEqual(w.towns[9].list.slice(-2).map(p=>p.id),c.people.map(p=>p.id))
 assert.equal(w.society.events.filter(e=>e.type==='refuge').length,1)
 assert.equal(w.places[9].length,1)
 assert.deepEqual([g.inv,g.outposts,g.guard,g.power],hill)
})
test('A ruined destination makes evacuees turn at its gate and continue to another safe post',()=>{
 const g=f.start(0,t),w=g.frontier
 w.groups[5].spirit=0
 casualties(g,5,1,t)
 const c=w.convoys[0],first=c.id,at=c.arrive
 const gate=convoyPose(c,0,at)
 assert.equal(c.to,6)
 casualties(g,6,100,at-1000)
 syncConflict(g,at,false)
 assert.equal(c.from,6);assert.equal(c.to,7)
 assert.notEqual(c.id,first)
 const start=convoyPose(c,0,at)
 assert.ok(Math.hypot(start.x-gate.x,start.z-gate.z)<.5)
 assert.equal(w.society.events[0].after.id,first)
 assert.equal(w.society.events[0].type,'detour')
 assert.equal(w.groups[6].people,0)
 const saved=f.migrate(JSON.parse(JSON.stringify(g)),c.arrive+5)
 assert.equal(saved.frontier.convoys.length,0)
 for(const p of c.people){
   const homes=saved.frontier.towns.filter(h=>h.list.some(r=>r.id===p.id))
   assert.deepEqual(homes,[saved.frontier.towns[7]])
 }
})

import {stationRoute,roadAt} from './dist/station-roads.js'
import {reliefFocus,reliefStatus,responsePose} from './dist/relief-scene.js'
test('All 42 relief drives stay on outer roads or their decks and the camera follows the real truck both ways',()=>{
 for(let source=0;source<7;source++)for(let target=0;target<7;target++){
   if(source===target)continue
   const {travel}=stationRoute(source,target)
   const j={source,target,truck:source,road:true,start:t,arrival:t+travel,back:t+travel+29000,end:t+travel*2+29000}
   let prev=truckPose(source,null,t)
   for(let dt=0;dt<travel;dt+=100){
     const a=truckPose(source,j,t+dt),b=truckPose(source,j,j.end-dt),camera=reliefFocus(j,t+dt)
     assert.ok(hypot3(a,prev)<.8,'no missing road on '+source+' → '+target)
     assert.ok(hypot3(a,b)<.001&&hypot3(a,camera)<.001)
     assert.ok(!insideBend(a.x,a.z)&&!baseAt(a.x,a.z)&&shelter(a.x,a.z)<0)
     const deck=roadAt(a.x,a.z)
     assert.ok(deck.distance<1.25&&Math.abs(deck.y-a.y)<.38)
     prev=a
   }
 }
 function hypot3(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)}
})
test('The same four responders approach the trapped scout on foot and ride back with no duplicate reward',()=>{
 const g=f.start(0,patrolClock)
 const field=f.start(0,patrolClock),at=observeDefense(field,5),q=field.outposts[5].sweep
 const j=paidTrip(g,at,5,2,null,q.contact)
 assert.ok(j.road)
 assert.ok(!alerts(g,at).some(a=>a[2]==='followRelief-'+j.start),'an assigned team does not ask again')
 assert.match(reliefStatus(j,j.arrival+11000),/mở lối/)
 assert.match(reliefStatus(j,j.arrival+18000),/thoát vây/)
 assert.equal(j.contact.slot,q.contact.slot)
 for(const at of [j.arrival,j.back]){
   const xs=[0,1,2,3].map(k=>responsePose(j,k,at).x).sort((a,b)=>a-b)
   assert.ok(xs.slice(1).every((x,i)=>x-xs[i]>.9))
 }
 for(let k=0;k<4;k++){
   const p=responsePose(j,k,j.arrival+11000)
   assert.ok(Math.hypot(p.x-q.contact.x,p.z-q.contact.z)<3.5)
   for(let dt=0;dt<=29000;dt+=250){
     const u=responsePose(j,k,j.arrival+dt)
     assert.ok(!baseAt(u.x,u.z)&&bank(u.x,u.z)>0)
   }
 }
 for(const time of [at+10000,j.arrival+12000,j.back+5500]){
   const copy=f.migrate(structuredClone(g),time)
   assert.deepEqual(reliefFocus(copy.rescue.job,time),reliefFocus(j,time))
   syncRescue(copy,j.end)
   syncRescue(copy,j.end+100)
   assert.equal(copy.outposts[2].trips,1)
   assert.deepEqual(copy.guard.materials,j.reward)
 }
})

import {spawnSync} from 'node:child_process'
test('Cold game entry reaches the renderer without preloading the farm or valley',()=>{
 // This suite imports farm.js up front. A fresh module registry is essential
 // to catch cycles that only fail in the actual browser entry order.
 const probe=spawnSync(process.execPath,['--input-type=module','-e',`
   const renderer=new Error('renderer reached')
   globalThis.document={querySelector(selector){
     if(selector==='#world')throw renderer
     throw Error('Unexpected query '+selector)
   }}
   try{await import('./dist/game.js');throw Error('Renderer not started')}
   catch(error){if(error!==renderer)throw error}
 `],{cwd:new URL('.',import.meta.url),encoding:'utf8',timeout:15000})
 assert.equal(probe.status,0,probe.error?.message||probe.stderr)
})
test('Rescue scene can load first and uses the same five locations as valley travel',()=>{
 const probe=spawnSync(process.execPath,['--input-type=module','-e',`
   import assert from 'node:assert/strict'
   import './dist/relief-scene.js'
   import {camps,floor} from './dist/valley.js'
   import {districts} from './dist/frontier.js'
   assert.deepEqual(districts.slice(0,5).map(d=>[d.name,d.x,d.z,d.y]),
     camps.map(c=>[c.name,c.x,c.z,floor+c.h]))
 `],{cwd:new URL('.',import.meta.url),encoding:'utf8',timeout:15000})
 assert.equal(probe.status,0,probe.error?.message||probe.stderr)
})

import {trappedPost,blockerPose} from './dist/perimeter.js'
test('All 56 off-mission soldiers patrol inside the fences, even when a legacy rescue is loaded',()=>{
 const g=f.start(0,patrolClock)
 for(let tick=0;tick<=180;tick++){
   const now=patrolClock+tick*150,heads=new Map()
   drawOutposts(g,{sees:()=>true},now,(name,x,z)=>{
     if(!name.startsWith('coat'))return
     const b=baseAt(x,z,-.38)
     assert.ok(b,'standing outside at '+x+','+z)
     heads.set(b,(heads.get(b)||0)+1)
   })
   for(const b of bases)assert.equal(heads.get(b),8)
 }
 const at=observeDefense(g,5),q=g.outposts[5].sweep
 const old=structuredClone(q)
 old.contact.x=bases[q.target].x+5.1*q.contact.side
 old.contact.z=bases[q.target].z-1.4
 for(const save of [q,old]){
   for(const now of [at,at+10000,q.released+3100,q.released+5500]){
     const p=trappedPost(save,now)
     assert.equal(baseAt(p.x,p.z,-.38),bases[q.target])
     for(const walker of save.contact.pack){
       const z=blockerPose(save,walker,now)
       assert.ok(!baseAt(z.x,z.z))
     }
   }
 }
})

test('Minh sees ten names on both maps and no private milestones, while valley history advances',()=>{
 const g=f.start(0,t),w=g.frontier,diary=structuredClone(g.life.journal)
 syncConflict(g,t+80000,true)
 assert.ok(w.thread?.scene&&w.history.length)
 assert.deepEqual(g.life.journal,diary)
 const saved=structuredClone(g)
 for(const air of [false,true]){
   const html=frontPanel(g,t+80000,{btn:rescueBtn},air)
   for(const d of region.districts)assert.ok(html.includes('>'+d.name+'</button>'))
   assert.equal((html.match(/class="atlasBase/g)||[]).length,7)
   assert.doesNotMatch(html,/Ký ức|Cư dân|chuyện|manh mối|Trưởng nhóm|Tinh thần|Sổ vụ việc|Lịch sử địa bàn|NaN|undefined/i)
   assert.ok(!html.includes(w.thread.scene.title))
 }
 assert.deepEqual(g,saved)
 casualties(g,9,100,t+80001)
 assert.ok(!frontPanel(g,t+80002,{btn:rescueBtn}).includes('>Xưởng Máy</button>'))
 syncConflict(g,t+900000,false)
 assert.ok(frontPanel(g,t+900001,{btn:rescueBtn}).includes('>Xưởng Máy</button>'))
})

test('Raiders cover, force the gate and reach for real stock. Only the winner actually lifts it',()=>{
 for(const target of [0,1,3,4])for(const won of [false,true]){
   const g=f.start(0,t),o=syncOutside(g,t),c=camps[target],home=o.runners[target]
   home.food=5;home.escortUntil=won?0:t+20000
   const r=o.raid={id:t,target,d:3.1+raidTracks[target].limit,phase:'siege',until:t+8200,roll:99,rounds:7,contact:0,stolen:0,haul:0}
   const snapshot=structuredClone(g),angles=[],positions=[]
   for(let ms=0;ms<8200;ms+=100){
     const at=t+ms,[cover,thief]=cast(g,2,at).slice(5,7)
     const group=cast(g,target,at),block=group[2]
     assert.ok(group.filter(a=>a.member.scale<.6).every(a=>a.duck>0&&!a.prop))
     assert.ok(block.brace&&block.z<c.z+gateZ&&thief.z>c.z+gateZ)
     assert.ok(!thief.prop&&thief.cache&&!block.prop)
     angles.push(gateScene(r,at).gate);positions.push(cover.x)
     for(const p of [cover,thief,block])drawScout(p,(name,...v)=>{
       assert.notEqual(name,'hammer')
       assert.ok(v.every(Number.isFinite))
     })
     if(ms===2300)assert.equal(cover.aim,1)
     if(ms===8100)assert.ok(thief.grab>.99&&thief.duck>.2)
   }
   assert.ok(Math.max(...angles)>.7&&Math.max(...positions)-Math.min(...positions)>1)
   assert.deepEqual(g,snapshot)
   advanceRaid(o,t+8200,.1,true,1)
   assert.equal(home.food,won?3:5)
   const lift=ms=>{
     const items=[]
     const p=cast(g,2,t+8200+ms)[6]
     assert.equal(p.prop,won?'box':null)
     drawScout(p,(name,x,z,a,s,y)=>{if(name==='box')items.push(y)})
     assert.equal(items.length,1)
     return items[0]
   }
   const floor=lift(0)
   advanceRaid(o,t+8600,.4,true,1)
   const height=lift(400)
   assert.ok(won?height>floor+.22:height===floor)
 }
})

import {arrivalPose} from './dist/relief-scene.js'
test('Aid workers step out of the actual truck, set down the requested load, then walk back empty-handed',()=>{
 for(const item of ['water','food']){
   const j={source:2,truck:2,target:0,guest:true,gain:{[item]:5},start:t,arrival:t+12000,back:t+30000,end:t+42000}
   const at=ms=>arrivalPose(j,camps[0],2,j.arrival+ms)
   const truck=truckPose(2,j,j.arrival)
   assert.ok(Math.hypot(truck.x-at(0).x,truck.z-at(0).z)<1.25)
   assert.equal(at(4000).prop,item==='water'?'pail':'box')
   assert.ok(at(5000).lower>0&&at(5000).lower<1)
   assert.equal(at(7000).delivered.prop,at(4000).prop)
   assert.equal(at(17000).prop,null)
   assert.ok(Math.abs(at(17000).step)>0)
   assert.deepEqual(at(7000).delivered,at(17000).delivered)
   const patrol={...j,operation:true,kind:1}
   const guard=ms=>arrivalPose(patrol,camps[0],2,j.arrival+ms)
   assert.notEqual(guard(8000).x,guard(11300).x)
   assert.equal(guard(9000).delivered,null)
 }
})
test('A medic faces the actual injured resident. The water bucket, dough and repair tools have a work surface',()=>{
 const g=f.start(0,t),list=g.frontier.towns[1].list
 list[1].action=6;list[3].action=9
 const a=cast(g,1,t)
 assert.ok(a[1].tending&&a[3].tended)
 assert.ok(Math.abs(a[1].x+.81*Math.sin(a[1].yaw)-a[3].x)<1e-6)
 for(const [action,skill,id,tools] of [[3,0,1,['pail','waterButt']],[7,0,4,['plate','buns']],[7,9,4,['hammer','gear']],[7,8,4,['yarn','box']]]){
   const draw=s=>{
     const parts=[]
     drawScout(residentPose({member:parties[1][1],x:0,y:0,z:0,yaw:0,s},{action,skill,id}),(n,...v)=>{
       assert.ok(v.every(Number.isFinite));parts.push([n,...v])
     })
     return parts
   }
   for(const tool of tools)assert.ok(draw(0).some(([n])=>n===tool))
   assert.notDeepEqual(draw(0).filter(([n])=>n==='grip'),draw(1.2).filter(([n])=>n==='grip'))
 }
})
import {frontPose} from './dist/front-scene.js'
test('Each attack advances in stages, uses four rounds, sends civilians into cover and leaves no frozen sentries',()=>{
 const g=f.start(0,t),w=g.frontier,d=region.districts[0]
 const walks=new Set()
 for(let kind=0;kind<6;kind++){
   const b=w.battle={kind,at:t,clash:t+55000,end:t+95000,from:5,target:0,size:5}
   const path=[],shots=[]
   for(let k=0;k<5;k++){
     let firing=false
     for(let ms=-33000;ms<40000;ms+=100){
       const p=frontPose(d,b,k,b.clash+ms)
       if(!p)continue
       assert.ok([p.x,p.z,p.yaw,p.duck,p.step].every(Number.isFinite))
       assert.ok(p.z>d.z+gateZ)
       if(p.shooting&&!firing)shots.push(k)
       if(k===0&&ms%1000===0)path.push([p.x,p.z])
       firing=p.shooting
     }
   }
   assert.equal(shots.length,4)
   assert.ok(Math.max(...path.map(p=>p[1]))-Math.min(...path.map(p=>p[1]))>(kind===4?3:6))
   walks.add(JSON.stringify(path))
   const child=cast(g,0,b.clash+6000)[3]
   assert.ok(child.duck>0&&!child.prop&&!child.aim)
   assert.notEqual(frontPose(d,null,0,t).x,frontPose(d,null,0,t+2000).x)
   assert.equal(frontPose(d,b,1,b.end),undefined)
 }
 assert.equal(walks.size,6)
})

test('One clear decision shows the fastest available response and keeps every alternative on the same sheet',()=>{
 const g=f.start(0,t),s=sectionState()
 arrive(g,2,t)
 const q=guestRequest(g,t)
 const show=()=>requestCard(g,q,t,rescueBtn,s.fold)
 const first=rescuers(g,q)[0]
 g.outposts[first.source].ammo=0
 const html=show()
 assert.equal((html.match(/<p>/g)||[]).length,1)
 assert.equal((html.match(/data-a="rescueGuest-/g)||[]).length,1)
 assert.ok(html.includes('rescueGuest-'+rescuers(g,q)[0].source+'-'+q.id)&&html.includes('3 suất ăn')&&html.includes('viên đạn'))
 assert.ok(!html.includes('Thưa lão đại'))
 s.toggle('help'+q.id)
 assert.equal((show().match(/data-a="rescueGuest-/g)||[]).length,7)
 assert.doesNotMatch(frontPanel(g,t,{btn:rescueBtn}),/deployUnit-|operation-/)
})

import {observedTask} from './dist/camp-cast.js'
import {reportText} from './dist/intercom.js'
test('A close-up names the actual action, without hidden inventories or event prose',()=>{
 const g=f.start(0,t),o=syncOutside(g,t)
 const list=g.frontier.towns[1].list
 list[1].action=4
 assert.equal(observedTask(g,1,1,t),'Đang tưới rau')
 o.raid={target:1,d:raidTracks[1].limit+3.1,phase:'siege',until:t+8200,haul:0,rounds:10}
 assert.equal(observedTask(g,1,2,t),'Giữ cổng')
 assert.equal(observedTask(g,2,5,t),'Đang cảnh giới')
 assert.equal(observedTask(g,2,6,t+2500),'Đang xô cổng')
 assert.equal(observedTask(g,2,6,t+8000),'Đang lấy hàng')
 delete o.raid
 const before=structuredClone(g)
 for(const [i,group] of parties.entries())for(let k=0;k<group.length;k++){
   const text=observedTask(g,i,k,t)
   assert.ok(text&&text.length<=70)
   assert.doesNotMatch(text,/viên đạn|phần ăn ·|undefined/)
 }
 assert.deepEqual(g,before)
 g.steward={title:'Thu hoạch · 10 ô',done:0,total:10,key:'reap',end:t+50000,skipped:0}
 assert.doesNotMatch(reportText(g,7,t),/0 trên| · |Thưa lão đại/)
 assert.match(reportText(g,7,t,true),/^Thưa lão đại/)
})

test('Only stable M1–M7 codes identify stations on calls, assignments and perimeter alerts',async()=>{
 const {stationName}=await import('./dist/rescue.js')
 const {contactPlace}=await import('./dist/perimeter.js')
 for(const [i,b] of bases.entries()){
   assert.equal(b.name,'M'+(i+1))
   assert.equal(stationName(i),b.name)
   assert.equal(contactPlace({target:i,contact:{side:1}}),'rào đông '+b.name)
 }
})

test('retired diaries and chat have no interface or reward',async()=>{
 const text=['index.html','game.js'].map(n=>fs.readFileSync('dist/'+n,'utf8')).join('')
 assert.doesNotMatch(text,/Nhật ký|Trò chuyện|Mời nghỉ|talkTo|data-a="diary"/)
 assert.equal('chat' in await import('./dist/crew.js'),false)
})

test('Minh sees his own hands from the chair, at the sink and with a book, in portrait and landscape',async()=>{
 const {actionEye,eyeRig,climbEye}=await import('./dist/minh-view.js')
 const {houseWork}=await import('./dist/rig.js')
 const {eyeCamera}=await import('./dist/eyes.js')
 for(const [key,item] of [['eat','dish10'],['coffee','coffee'],['tidy','sponge'],['novel','novel']]){
   const pose=actionEye(key),look={yaw:0,pitch:0,zoom:1}
   const rig=eyeRig(),eye=rig.track(key,pose,look,1)
   for(const [w,h] of [[320,688],[844,390],[1440,900]]){
     const cam=eyeCamera(eye,look,w,h,true)
     for(const at of [0,.6,1.4,2.7]){
       const actors=[]
       houseWork(actors,{key,id:10},at)
       assert.equal(actors.filter(p=>p[0]==='grip').length,2)
       const [,x,y,z]=actors.find(p=>p[0]===item)
       const [u,v,d]=cam.project(x,y,z)
       assert.ok(d>.08&&u>0&&u<w&&v>0&&v<h,key+' '+[u,v,d])
     }
   }
   look.yaw+=.3
   const angle=look.yaw
   rig.track(key,pose,look,.1)
   assert.equal(look.yaw,angle)
 }
 assert.ok(actionEye('sleep')[3]<1.48&&actionEye('nap')[4]<0)
 assert.ok(climbEye(4.8,.16)[3]>summit.height)
 assert.ok(climbEye(2,.16)[3]>climbEye(0,.16)[3])
})

test('live notices stay in priority order, clear on resolution and never interrupt sleep',()=>{
 const g=f.start(0,t)
 enlist(g,t)
 g.life.activity={key:'sleep',since:t}
 g.guard.raid={start:t,sector:2}
 g.guard.armory.watch=2
 g.outposts[0].wounded={name:'Thành',until:t+30000}
 g.estate.kitchen.autoServe=false
 g.estate.kitchen.plate={at:t,id:10}
 const before=structuredClone(g)
 const list=alerts(g,t)
 assert.equal(list[0][2],'cliff')
 assert.ok(list.some(n=>n[2]==='meal')&&list.some(n=>n[2]==='medical'))
 assert.equal(new Set(list.map(n=>n[4])).size,list.length)
 assert.deepEqual(g,before)
 g.guard.raid=null
 assert.ok(!alerts(g,t+30001).some(n=>['cliff','medical'].includes(n[2])))
 assert.equal(g.life.activity.key,'sleep')
})

import {timeLeft} from './dist/decision-time.js'
test('Real decision windows are measured from actual arrival, work offline and close at the deadline',()=>{
 assert.equal(timeLeft(3000001),'51 phút')
 assert.equal(timeLeft(3659999),'1 giờ 1 phút')
 assert.equal(timeLeft(59000),'59 giây')
 assert.equal(timeLeft(-1),'0 giây')
 const h=f.start(0,t)
 h.inv.fill(30)
 const id=arrive(h,2,t),v=h.outside.visit
 assert.equal(v.until-v.arrived,2*HOUR)
 const after=t+HOUR
 const copy=f.migrate(JSON.parse(JSON.stringify(h)),after)
 syncOutside(copy,after,false)
 assert.equal(waiting(copy,after).id,id)
 assert.equal(waiting(copy,v.until),null)
 const day=request(copy,2,'trade',after).day
 assert.ok(dispatch(copy,2,'trade',day,after,id))
 assert.ok(!dispatch(copy,2,'trade',day,after,id))
 h.frontier.groups[2].cycle++
 syncOutside(h,after,false)
 assert.equal(waiting(h,after),null)
 const k=f.start(0,t)
 diplomacy(k,t+16000,true)
 const e=k.frontier.envoy
 diplomacy(k,e.arrive,true)
 assert.equal(e.until-e.arrive,3*HOUR)
 const back=f.migrate(structuredClone(k),e.arrive+2*HOUR)
 assert.equal(atFoot(back,e.until-1).id,e.id)
 assert.equal(atFoot(back,e.until),null)
 assert.ok(agree(back,e.id,3,e.until-1))
 assert.ok(!agree(back,e.id,3,e.until-1))
})
test('Legacy live offers get one extension from the original start, without reviving expired offers',()=>{
 const g=f.start(0,t)
 arrive(g,2,t)
 const v=g.outside.visit
 v.until=v.arrived+120000
 diplomacy(g,t+16000,true)
 const e=g.frontier.envoy
 diplomacy(g,e.arrive,true)
 e.until=e.arrive+120000
 g.rescue.call={target:0,at:t+46000,until:t+166000,item:'water'}
 const old=structuredClone(g)
 f.migrate(g,t+50000)
 f.migrate(g,t+60000)
 assert.equal(g.outside.visit.until,v.arrived+2*HOUR)
 assert.equal(g.frontier.envoy.until,e.arrive+3*HOUR)
 assert.equal(g.rescue.call,null)
 const late=t+5*60000
 f.migrate(old,late)
 syncOutside(old,late,false)
 assert.ok(!old.outside.visit&&!old.frontier.envoy&&!old.rescue.call)
})
test('Two real hours for intervention after combat survive reloads and independent clashes',()=>{
 const g=chapterGame(),w=g.frontier,q=w.thread
 assert.equal(q.until-q.end,2*HOUR)
 syncConflict(g,q.end,true)
 const html=frontPanel(g,q.end,{btn:rescueBtn})
 assert.doesNotMatch(html,/Hộ tống|operation-/)
 assert.equal(ops.operationDeadline(w,q.site,0),q.end+2*HOUR)
 const old=structuredClone(g)
 old.frontier.thread.until=q.end+135000
 const h=f.migrate(old,q.end+100000)
 assert.equal(h.frontier.thread.until,q.until)
 const startRound=w.round
 for(let at=q.end+10000;at<=q.end+HOUR;at+=10000){
   syncConflict(g,at,true)
   assert.equal(w.thread?.id,q.id)
   if(w.battle)assert.ok(!q.cast.some(p=>p.i===w.battle.target||p.i===w.battle.from))
 }
 assert.ok(w.round>startRound)
 const back=f.migrate(structuredClone(g),q.until-1)
 assert.equal(back.frontier.thread.id,q.id)
 syncConflict(back,q.until,false)
 assert.equal(back.frontier.thread,undefined)
 assert.equal(back.frontier.chronicles[0].id,q.id)
})

test('Order deadlines use completion on site, reject stale buttons and accept a later return to the garage',()=>{
 for(const kind of [0,2,4,5]){
   const g=chapterGame(),w=g.frontier,q=w.thread
   syncConflict(g,q.end,false)
   const i=kind===0?q.site:kind===5?q.from:8
   const s=w.groups[i]
   if(kind===2)s.captive={by:2,until:q.end+HOUR}
   if(kind===4){s.owner=2;s.until=q.end+HOUR}
   const deadline=ops.operationDeadline(w,i,kind),plan=ops.planOperation(g,i,kind,0,q.end)
   assert.ok(deadline>q.end)
   const stop=deadline-plan.travel-plan.duration
   assert.ok(ops.planOperation(g,i,kind,0,stop).late)
   assert.ok(!ops.planOperation(g,i,kind,0,stop-1).late)
   const late=structuredClone(g)
   syncOutposts(late,stop)
   const before=structuredClone(late.outposts)
   assert.equal(ops.deploy(late,i,s.cycle,kind,0,stop,deadline),false)
   assert.deepEqual(late.outposts,before)
   assert.ok(!late.rescue.job)
   assert.equal(ops.deploy(g,i,s.cycle,kind,0,stop-1,deadline+1),false)
   assert.equal(ops.deploy(g,i,s.cycle,kind,0,stop-1,deadline),true)
   const j=g.rescue.job
   assert.equal(j.back,deadline-1)
   assert.ok(j.end>deadline)
   const saved=f.migrate(JSON.parse(JSON.stringify(g)),j.end+100)
   assert.equal(saved.outposts[0].trips,1)
   if(kind===0||kind===5)assert.equal(saved.frontier.chronicles[0].path,kind===0?'escort':'capture')
   else assert.ok(saved.frontier.groups[i].trust>=10)
 }
})
test('Map hides campaigns and an expired escort cannot silently turn into a new order',()=>{
 const g=chapterGame(),w=g.frontier,q=w.thread
 syncConflict(g,q.end,false)
 const s=w.groups[8]
 s.captive={by:5,until:q.end+HOUR}
 s.owner=5;s.until=q.end+HOUR-1000
 const html=frontPanel(g,q.end,{btn:rescueBtn})
 assert.doesNotMatch(html,/operation-|deployUnit-|opKind-/)
 const remaining=q.until-15000
 assert.doesNotMatch(frontPanel(g,remaining,{btn:rescueBtn}),/operation-/)
 assert.ok(bases.every((_,i)=>ops.planOperation(g,q.site,0,i,remaining).late))
 syncConflict(g,q.until,false)
 assert.equal(w.thread,undefined)
 assert.equal(ops.deploy(g,q.site,0,0,1,q.until,q.until),false)
 assert.ok(!g.rescue.job)
 assert.doesNotMatch(frontPanel(g,q.until,{btn:rescueBtn}),/operation-|deployUnit-/)
})
test('Legacy rescue and blockade trucks arriving too late grant no credit after offline catch-up',()=>{
 for(const kind of [2,4]){
   const g=f.start(0,t),s=g.frontier.groups[8]
   if(kind===2)s.captive={by:2,until:t+HOUR}
   else {s.owner=2;s.until=t+HOUR}
   assert.ok(ops.deploy(g,8,0,kind,0,t))
   const j=g.rescue.job
   if(kind===2)s.captive.until=j.back
   else s.until=j.back
   const saved=f.migrate(structuredClone(g),j.end+1)
   assert.equal(saved.frontier.groups[8].trust,0)
   assert.equal(saved.outposts[0].trips,1)
   assert.ok(!saved.outposts[0].wounded)
 }
})

test('Looking around on a guided walk never turns the path or drags the camera back',async()=>{
 const {eyeRig,footfall,firstBody}=await import('./dist/minh-view.js')
 const rig=eyeRig(),look={yaw:0,pitch:0,zoom:1}
 rig.track('route',[0,0,0,1.6,.12],look,.1,true)
 rig.glance()
 Object.assign(look,{yaw:.7,pitch:.55})
 for(let i=1;i<80;i++){
   const p=rig.track('route',[i/10,0,Math.PI/2,1.6,.12],look,.016,true)
   assert.equal(p.x,i/10)
   assert.equal(look.yaw,.7);assert.equal(look.pitch,.55)
 }
 rig.track('coffee',[0,0,0,1.48,.45],look,.1)
 assert.notEqual(look.yaw,.7)
 const step=footfall()
 for(let i=0;i<70;i++)assert.ok(Math.abs(step.step(.07,i*.25,.03,false))<.017)
 for(let i=0;i<60;i++)step.step(0,1,.016,false)
 assert.equal(step.swing,0)
 assert.equal(step.step(.14,1,.05,true),0)
 const models=[]
 firstBody(models,{x:0,z:1,a:1},1,0,1,1.2)
 for(const id of ['boot','grip'])assert.equal(models.filter(m=>m[0]===id).length,2)
 assert.ok(models.every(m=>m.slice(1).every(Number.isFinite)))
})

test('Phone motion ignores jitter, missing axes and a suspended tab, and maps both orientations',async()=>{
 const {gyroTurn}=await import('./dist/minh-view.js')
 assert.equal(gyroTurn({beta:.4,gamma:.1},0,16),undefined)
 assert.equal(gyroTurn({beta:null,gamma:4},0,16),undefined)
 assert.equal(gyroTurn({beta:4,gamma:10},0,500),undefined)
 assert.deepEqual(gyroTurn({beta:0,gamma:60},0,15),gyroTurn({beta:-60,gamma:0},90,15))
})

test('The listener turns with Minh and only hears paid station shots at the firing instant',async()=>{
 const {direction,stationPulse}=await import('./dist/ambience.js')
 const view={x:0,z:0,sy:0,cy:1}
 assert.ok(direction(view,5,0,12).pan>.9)
 assert.ok(direction({...view,cy:-1},5,0,12).pan<-.9)
 assert.ok(direction(view,0,4,10).gain<direction(view,0,-4,10).gain)
 assert.equal(direction(view,32,0,23).gain,0)
 const s={sweep:{at:100,spent:3,released:4200,contact:{pack:[0,2,3]}}}
 assert.equal(stationPulse(s,2099),undefined)
 assert.equal(stationPulse(s,2102),2100)
 assert.equal(stationPulse(s,2301),undefined)
 assert.equal(stationPulse(s,2801),2800)
 assert.equal(stationPulse(s,3501),undefined)
 assert.equal(stationPulse(s,4500),undefined)
 s.sweep.spent=0
 assert.equal(stationPulse(s,2100),undefined)
})

test('Rest hides controls only after settling and reveals the hook immediately. Optics identify all seven stations',async()=>{
 const {quietView,sightedStation}=await import('./dist/minh-view.js')
 const {eyeCamera}=await import('./dist/eyes.js'),{bases}=await import('./dist/outpost-sites.js')
 const {floor}=await import('./dist/valley.js')
 for(const key of ['nap','coffee','sleep','novel']){
   assert.ok(quietView('routine',{key}))
   assert.ok(!quietView('routine',{key,pending:true}))
 }
 assert.ok(quietView('fish',null,'wait'))
 for(const phase of ['bite','miss','catch'])assert.ok(!quietView('fish',null,phase))
 assert.ok(!quietView('routine',{key:'repair'}))
 for(const [i,b] of bases.entries()){
   const o={x:-2.25,z:-3.35,eye:4.967},dx=o.x-b.x,dz=o.z-b.z
   const look={yaw:Math.atan2(dx,dz),pitch:Math.atan2(o.eye-floor-b.h-4,Math.hypot(dx,dz)),zoom:6}
   for(const [w,h] of [[320,568],[740,380]])
     assert.equal(sightedStation(eyeCamera(o,look,w,h,false),bases,floor),i)
 }
})

test('Staff greet once per encounter, stay on task and return to duty during real alarms',async()=>{
 const {greetings,accompany,accompanying,escortStep,escortPose}=await import('./dist/household.js')
 const g=f.start(0,t),b=g.guard,hero={x:0,z:0},p={x:1,z:0,a:.5,action:'walk'}
 const hello=greetings()
 hello(1,p,hero,t)
 assert.equal(hello(1,p,hero,t+500).action,'signal')
 assert.equal(hello(1,p,hero,t+600,true),p)
 assert.equal(hello(1,{...p,key:'water'},hero,t+600).action,'walk')
 assert.equal(hello(1,p,hero,t+94000),p)
 const start=escortPose(b,t),target={x:start.x+3,z:start.z}
 const path=()=>[[target.x,target.z]]
 const old=structuredClone(b)
 assert.ok(accompany(b,true,t))
 let last=start
 for(let n=1;n<=45;n++){
   const pos=escortStep(b,target,t+n*40,.04,path)
   assert.ok(Math.hypot(pos.x-last.x,pos.z-last.z)<=.121)
   last=pos
 }
 assert.ok(Math.abs(target.x-last.x-1.18)<.01)
 assert.deepEqual(b,old)
 b.raid={raiders:[],sector:1}
 escortStep(b,target,t+2000,.04,path)
 assert.ok(!accompanying(b))
 assert.ok(!accompany(b,true,t))
})

test('Bắp and Miso turn toward a nearby visitor without disturbing pet games',async()=>{
 const {companions}=await import('./dist/rig.js')
 const models=x=>{const arr=[];companions(arr,false,'',2,2,9,{x,z:3.5});return arr}
 for(const key of ['pupBody','catBody']){
   const yaw=x=>models(x).find(m=>m[0]===key)[4]
   assert.notEqual(yaw(-.4),yaw(.68))
 }
})

test('Terrace fits the engine page, uses the same rungs both ways and never charges an order twice',async()=>{
 const {installFurnishings,roofPose,climbTime,terraceOrder,rooftop}=await import('./dist/terrace.js')
 const {packScenery}=await import('./dist/valley-cpu.js')
 const {cabinInterior}=await import('./dist/cabin-view.js')
 const m={buffer:new ArrayBuffer(65536)},geo={innerCabin:cabinInterior(m)}
 assert.ok(installFurnishings(m,geo,packScenery)<=65536)
 let old=roofPose(0)
 for(let time=0;time<climbTime;time+=.02){
   const pose=roofPose(time)
   assert.ok(Math.hypot(pose[0]-old[0],pose[1]-old[1],pose[3]-old[3])<.096)
   old=pose
   const a=[];rooftop(a,time,0,{},t,time)
   assert.ok(a.every(parts=>parts.slice(1).every(Number.isFinite)))
 }
 assert.ok(roofPose(climbTime,1)[3]<roofPose(climbTime,0)[3])
 for(const id of [7,14]){
   const g=f.start(0,t)
   g.life.activity={key:'terrace',seat:'spa',since:t};g.inv[id]=4
   assert.equal(terraceOrder(g,id,t),false)
   g.life.activity.seat='chair'
   assert.equal(terraceOrder(g,id,t),true)
   assert.equal(g.inv[id],3)
   const loaded=JSON.parse(JSON.stringify(g))
   assert.equal(terraceOrder(loaded,id,t+10),false)
   assert.equal(loaded.inv[id],3)
 }
})

test('Desk detects each live camera regardless of phone orientation. A save left at the old billiard table sits down by the TV',async()=>{
 const {salonEye,salonTap,panelPin}=await import('./dist/salon.js')
 const {eyeCamera}=await import('./dist/eyes.js'),{bases}=await import('./dist/outpost-sites.js')
 for(const [w,h] of [[320,568],[740,380],[1400,900]]){
   const [x,z,a,eye,pitch]=salonEye('desk')
   const screen=eyeCamera({x,z,eye},{yaw:a-Math.PI,pitch,zoom:1},w,h,true)
   for(const [i,b] of bases.entries())assert.equal(salonTap(screen,{room:'desk'},...screen.project(...panelPin(b))),i)
 }
 const g=f.start(0,t)
 g.life.activity={key:'salon',inside:true,room:'pool',channel:2,pool:{balls:[],shots:3,potted:1}}
 f.migrate(g,t)
 assert.equal(g.life.activity.room,'tv');assert.equal(g.life.activity.channel,2);assert.ok(!('pool' in g.life.activity))
})

test('Watch, portable radio, umbrella and front knob follow the hand. A long coffee visibly empties',async()=>{
 const {gesture,doorGrip,ceramic}=await import('./dist/gestures.js')
 const hero={a:Math.PI+.115,x:-4.941,z:-1.49}
 for(const kind of ['rain','time','radio']){
   const out=[];gesture(out,hero,1.63,kind,1,t)
   assert.equal(out.filter(p=>p[0]==='grip').length,1)
   assert.ok(out.every(p=>p.slice(1).every(Number.isFinite)))
 }
 const out=[]
 const grip=doorGrip(out,hero,.12,.28,false)
 coincident(out.find(p=>p[0]==='grip').slice(1,4),grip)
 const cup=elapsed=>{
   const out=[['coffee',1,1,1,.1,1,1,1,.3]]
   ceramic(out,t,t+elapsed)
   return out
 }
 assert.equal(cup(500).filter(p=>p[0]==='loft_walnut').length,9)
 assert.equal(cup(24000).filter(p=>p[0]==='loft_walnut').length,0)
 assert.deepEqual(cup(0).slice(0,16),cup(24000).slice(0,16))
})

test('Mai sets one paid coffee at Minh’s seat and returns. Restoring the handoff never spends more milk',async()=>{
 const {offerCoffee,coffeeTravel}=await import('./dist/chef.js')
 const g=f.start(0,noonVN)
 enlist(g,noonVN)
 syncSteward(g,noonVN)
 g.inv[7]=4
 const k=g.estate.kitchen
 k.pot=k.plate=null
 assert.ok(planWork(g,'coffee',{inside:true},noonVN))
 assert.equal(offerCoffee(g,noonVN),false)
 advanceWork(g,true,noonVN)
 const start=noonVN+1000
 advanceWork(g,true,start)
 assert.equal(g.inv[7],3)
 k.pot={machine:3}
 assert.equal(offerCoffee(g,start),false)
 k.pot=null
 assert.equal(offerCoffee(g,Date.UTC(2026,11,28,16)),false)
 assert.ok(offerCoffee(g,start))
 const at=start+coffeeTravel
 assert.equal(g.life.activity.poured,at)
 const sample=(state,ms)=>{
   const out=[]
   const a=state.life.activity
   houseWork(out,a,2,null,ms/1000)
   kitchenActor(out,state,2,at+ms)
   assert.equal(out.filter(x=>x[0]==='chef').length,1)
   assert.equal(out.filter(x=>x[0]==='coffee').length,1)
   assert.ok(out.every(p=>p.slice(1).every(Number.isFinite)))
   return out.find(p=>p[0]==='coffee')
 }
 const copy=JSON.parse(JSON.stringify(g))
 assert.equal(offerCoffee(copy,start+1300),false)
 for(const ms of [-3380,-1370,-1,0,240,760,1700,3600])assert.deepEqual(sample(g,ms),sample(copy,ms))
 for(let ms=-3400;ms<3401;ms+=40){
   const out=[]
   kitchenActor(out,g,2,at+ms)
   const [,x,y,z,,scale]=out.find(p=>p[0]==='chef')
   assert.ok(Math.hypot(x-3.121,z+.704)>.96)
   // Eyes sit 1.411 m up the rig, and must clear the table and the cup.
   assert.ok(y+1.411*scale>1.28)
 }
 const before=sample(g,-1),after=sample(copy,0)
 for(let i=1;i<=7;i++)assert.ok(Math.abs(before[i]-after[i])<.0001)
 assert.equal(copy.inv[7],3)
})

test('All 70 station-to-camp drives keep the pickup and camera on the same road through reload and early recall',async()=>{
 const {boardingPose}=await import('./dist/relief-scene.js')
 for(let source=0;source<7;source++)for(let target=0;target<10;target++){
   const g=f.start(0,t),kind=region.districts[target].hostile?5:1
   assert.ok(ops.deploy(g,target,0,kind,source,t))
   const j=g.rescue.job,home=truckPose(source,null,t),end=truckPose(source,j,j.arrival)
   assert.equal(j.travel,stationRoute(source,target,true).travel)
   assert.equal(end.visiting,true)
   assert.ok(Math.abs(Math.abs(region.districts[target].x-end.x)-4.45)<1e-5)
   const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
   let prev=home
   for(let dt=0;dt<j.travel;dt+=100){
     const a=truckPose(source,j,t+dt),b=truckPose(source,j,j.end-dt)
     assert.ok(dist(a,prev)<.8&&dist(a,b)<.001&&dist(a,reliefFocus(j,t+dt))<.001)
     assert.ok(!insideBend(a.x,a.z)&&!baseAt(a.x,a.z)&&shelter(a.x,a.z)<0)
     const bed=roadAt(a.x,a.z)
     assert.ok(bed.distance<1.25&&Math.abs(a.y-bed.y)<.38)
     prev=a
   }
   for(let k=0;k<j.size;k++){
     assert.ok(boardingPose(j,k,t+2500))
     assert.equal(boardingPose(j,k,t+j.board),null)
   }
   const turn=t+Math.floor(j.travel*.64),at=truckPose(source,j,turn)
   assert.ok(ops.withdraw(g,j.start,turn))
   const saved=JSON.parse(JSON.stringify(j))
   assert.ok(dist(at,truckPose(source,saved,turn))<.001)
   assert.ok(dist(at,truckPose(source,saved,turn+90))<.8)
   assert.ok(dist(home,truckPose(source,saved,j.end-1))<.001)
 }
})

test('Paid guards repel real raiders, collect one fee after a full shift and deliver only on return',async()=>{
 const {onGuard}=await import('./dist/field-duty.js')
 const {guardPose}=await import('./dist/field-scene.js')
 const {advanceRaid}=await import('./dist/raids.js')
 const g=f.start(0,t),i=0,s=g.frontier.groups[i],n=s.meds
 syncOutside(g,t)
 assert.ok(ops.deploy(g,i,s.cycle,1,0,t))
 const j=g.rescue.job,d=region.districts[i]
 assert.ok(!onGuard(j,i,j.arrival+100))
 assert.ok(onGuard(j,i,j.collectAt-1)&&!onGuard(j,i,j.collectAt)&&!onGuard(j,3,j.collectAt-1))
 const at=j.arrival+27000,until=at+8200
 g.outside.raid={target:i,phase:'siege',until,rounds:22,roll:99,haul:0}
 g.outside.runners[i].food=5
 assert.ok(guardPose(g,j,d,0,at+20).shooting)
 advanceRaid(g.outside,until,.1,false,1,onGuard(j,i,until))
 assert.equal(g.outside.runners[i].food,5)
 assert.equal(g.outside.raid.phase,'back')
 assert.equal(g.outside.raid.haul,0)
 const early=structuredClone(g)
 assert.ok(ops.withdraw(early,t,at+9500))
 syncRescue(early,j.end)
 assert.equal(early.frontier.groups[i].meds,n)
 assert.equal(early.guard.materials?.medicine,undefined)
 syncRescue(g,j.collectAt-1)
 assert.equal(s.meds,n)
 syncRescue(g,j.collectAt)
 assert.equal(s.meds,n-1)
 assert.equal(guardPose(g,j,d,2,j.collectAt+1500).prop,'medkit')
 assert.equal(ops.withdraw(g,t,j.collectAt+100),false)
 assert.equal(g.guard.materials?.medicine,undefined)
 const copy=structuredClone(g)
 syncRescue(copy,j.end-1)
 assert.equal(copy.guard.materials?.medicine,undefined)
 syncRescue(copy,j.end);syncRescue(copy,j.end+10)
 assert.equal(copy.guard.materials.medicine,1)
 assert.equal(copy.frontier.groups[i].meds,n-1)
 assert.equal(copy.outposts[0].trips,1)
})

test('A real sortie spends stock in volleys, pushes through the gate and only banks the truck contents once',async()=>{
 const {raidPose,reactToSortie,raidGate}=await import('./dist/field-scene.js')
 const {advanceSortie}=await import('./dist/sortie.js')
 const {fieldMember}=await import('./dist/front-scene.js')
 for(const offset of [0,3000]){
   const at=t+offset,g=f.start(0,at),s=g.frontier.groups[2],b=g.outposts[0]
   const stock=s.meds,enemy=s.ammo,ammo=g.guard.ammo,unit=b.ammo,d=region.districts[2]
   assert.ok(ops.deploy(g,2,0,6,0,at))
   const j=g.rescue.job,first=j.arrival+6300
   syncRescue(g,first)
   const a=raidPose(j,d,0,first+90)
   assert.ok(a.shooting&&a.aim)
   assert.equal(s.ammo,enemy-2)
   assert.equal(j.fight.used,3)
   const k=j.fight.slots[0],p={member:fieldMember(2,k),x:d.x,z:d.z,y:d.y}
   reactToSortie(g,d,p,k,first+1100)
   assert.ok(p.shooting&&p.aim&&p.z<d.z+2.71)
   const snap=JSON.parse(JSON.stringify(g))
   for(let ms=0;ms<20800;ms+=400)advanceSortie(g,j,first+ms)
   assert.equal(j.fight.shots.length,40)
   assert.equal(j.fight.won,true)
   assert.equal(s.meds,stock)
   assert.ok(raidGate(j,2,j.collectAt)>0)
   syncRescue(g,j.collectAt)
   assert.equal(s.meds,stock-3)
   assert.equal(s.ammo,enemy-16-24)
   assert.ok(raidPose(j,d,1,j.collectAt+1900).lift!=null)
   assert.equal(truckPose(0,j,j.back+3300).cargo,true)
   assert.equal(ops.withdraw(g,at,j.collectAt+50),false)
   assert.equal(g.guard.ammo,ammo)
   assert.equal(g.guard.materials?.medicine,undefined)
   syncRescue(g,j.end);syncRescue(g,j.end+10);syncRescue(snap,j.end+20)
   assert.equal(g.guard.ammo,ammo+24)
   assert.equal(b.ammo,unit-24)
   assert.equal(g.guard.materials.medicine,3)
   assert.ok(s.trust<0&&b.crew===8)
   assert.deepEqual(snap.frontier.groups[2],s)
   assert.deepEqual(snap.rescue.last,g.rescue.last)
   assert.deepEqual(snap.guard.materials,g.guard.materials)
 }
})
test('Protected camps are off limits, unarmed residents take cover and an interrupted attack pays nothing',async()=>{
 const {reactToSortie}=await import('./dist/field-scene.js')
 const g=f.start(0,t),s=g.frontier.groups[0]
 s.pact={mode:3,cycle:0,until:t+5000}
 assert.ok(!ops.deploy(g,0,0,6,0,t))
 delete s.pact
 assert.ok(ops.deploy(g,0,0,6,0,t))
 const j=g.rescue.job
 syncRescue(g,j.arrival+7200)
 assert.deepEqual(j.fight.shots,[])
 const d=region.districts[0],p={member:{},x:d.x,z:d.z}
 reactToSortie(g,d,p,0,j.arrival+7200)
 assert.ok(p.duck>0&&!p.shooting)
 assert.ok(ops.withdraw(g,t,j.arrival+7300))
 assert.ok(j.back>j.recalledAt)
 syncRescue(g,j.end)
 assert.deepEqual(g.rescue.last.reward,{})
 assert.equal(s.meds,5)
 const q=f.start(0,t)
 assert.ok(ops.deploy(q,2,0,6,0,t))
 const h=q.rescue.job
 q.frontier.groups[2].cycle++
 syncRescue(q,h.end)
 assert.deepEqual(q.rescue.last.reward,{})
 assert.equal(q.frontier.groups[2].meds,5)
})

test('Map follows the physical pickup, shortens a recalled route and opens the team in one tap',async()=>{
 const {truckTransform}=await import('./dist/atlas.js')
 const g=f.start(0,t),i=2,source=3
 assert.ok(ops.deploy(g,i,g.frontier.groups[i].cycle,6,source,t))
 const j=g.rescue.job,turn=t+Math.floor(j.travel*.7)
 const view=at=>frontPanel(g,at,{btn:rescueBtn})
 const before=view(turn)
 assert.match(before,/id="mapTruck"/)
 assert.match(before,new RegExp('data-a="followRelief-'+j.start+'" >Theo xe M4 · Dốc Đỏ'))
 assert.match(dutyRoster(g,source,turn),/Cướp trại · /)
 assert.doesNotMatch(before+dutyRoster(g,source,turn),/Đi cứu viện|· Cứu viện/)
 assert.equal(before,view(turn-500),'moving the pin should not rebuild touch targets')
 function check(at){
   const {x,z}=truckPose(source,j,at)
   assert.ok(truckTransform(j,at).startsWith('translate('+x+' '+z+')'))
 }
 check(t);check(turn)
 assert.ok(ops.withdraw(g,j.start,turn))
 const after=view(turn+300)
 assert.match(after,/Theo xe M4 · Về trạm/)
 const line=s=>s.match(/points="([^"]+)" stroke="#1159b1"/)[1]
 assert.ok(line(after).length<line(before).length)
 check(turn);check(turn+2400);check(j.end-100)
 assert.doesNotMatch(rescueStage(j,turn+300),/vật phẩm/)
 assert.doesNotMatch(view(j.end),/id="mapTruck"/)
})

test('Every station wins raids even without scouting, with limited loot and after reload',()=>{
 for(let source=0;source<7;source++)for(const target of [2,5,6,7]){
   const at=t+source*8000+target*1000,g=f.start(0,at),s=g.frontier.groups[target]
   s.meds=0;s.ammo=5;s.spirit=100
   assert.ok(ops.deploy(g,target,s.cycle,6,source,at))
   const j=g.rescue.job
   syncRescue(g,j.arrival+7200)
   const restored=JSON.parse(JSON.stringify(g))
   syncRescue(restored,j.back)
   assert.equal(restored.rescue.job.fight.won,true)
   assert.equal(restored.frontier.groups[target].ammo,0)
   assert.equal(restored.rescue.job.reward.ammo,1)
   syncRescue(restored,j.end)
   assert.equal(restored.guard.ammo,g.guard.ammo+1)
 }
})

test('All 210 two-station routes stage two pickups, clear bends, park apart and leave four guards at home',async()=>{
 const {supportPose}=await import('./dist/field-scene.js')
 const {teamAt}=await import('./dist/teams.js')
 for(let i=0;i<10;i++)for(let a=0;a<7;a++)for(let b=a+1;b<7;b++){
   const g=f.start(0,t),s=g.frontier.groups[i]
   assert.ok(ops.deploy(g,i,s.cycle,6,a,t,0,b))
   const j=g.rescue.job,w=j.support
   assert.deepEqual([j.source,w.source].sort(),[a,b])
   assert.ok(w.start>j.start&&w.arrival===j.arrival&&w.back===j.back&&w.end<j.end)
   assert.equal(headcount(g,w.source,w.start-1),8)
   for(const source of [a,b]){
     const team=teamAt(j,source)
     assert.equal(headcount(g,source,team.start),4)
     assert.equal(headcount(g,source,team.end),8)
     const v=truckPose(source,j,j.arrival)
     assert.ok(v.visiting&&roadAt(v.x,v.z).distance<1.25)
   }
   for(let at=t;at<=j.arrival;at+=100){
     const p=truckPose(a,j,at),q=truckPose(b,j,at)
     assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>4.3)
     const r=truckPose(w.source,j,j.end-(at-t))
     const u=truckPose(w.source,j,at)
     assert.ok(Math.hypot(u.x-r.x,u.z-r.z)<.001)
   }
   for(let k=0;k<4;k++){
     const p=supportPose(g,j,region.districts[i],k,j.arrival+25)
     const v=truckPose(w.source,j,j.arrival)
     assert.ok(Math.hypot(p.x-v.x,p.z-v.z)<2.6)
   }
 }
})

test('Both teams fire, settle their own ammunition and trips, and deliver one haul after a reload',async()=>{
 const {supportPose}=await import('./dist/field-scene.js')
 const g=f.start(0,t),s=g.frontier.groups[2],ammo=g.guard.ammo,unit=g.outposts[0].ammo
 assert.ok(ops.deploy(g,2,s.cycle,6,3,t,0,1))
 const j=g.rescue.job,w=j.support,first=j.arrival+6300
 syncRescue(g,first+700)
 assert.ok(supportPose(g,j,region.districts[2],0,first+700).shooting)
 assert.equal(w.spent.ammo,48)
 const boots=[]
 drawOutposts(g,{sees:x=>x===region.districts[2].x},first+1100,key=>{if(key==='boot')boots.push(key)})
 assert.equal(boots.length,16)
 syncRescue(g,w.end)
 assert.equal(g.guard.ammo,ammo)
 assert.equal(g.outposts[w.source].ammo,unit-16)
 assert.equal(g.outposts[w.source].trips,1)
 assert.ok(!g.outposts[j.source].trips)
 const h=f.migrate(JSON.parse(JSON.stringify(g)),j.end+1000)
 syncRescue(h,j.end+2000)
 assert.equal(h.guard.ammo,ammo+24)
 assert.equal(h.guard.materials.medicine,3)
 assert.equal(h.outposts[w.source].ammo,unit-16)
 assert.equal(h.outposts[j.source].ammo,unit-24)
 assert.equal(h.rescue.last.size,8)
 assert.equal(h.outposts[w.source].trips,1)
 assert.equal(h.outposts[j.source].trips,1)
})
test('Pairing validates both stations before spending, recalls both and cancels a crew still waiting',()=>{
 for(const early of [true,false]){
   const g=f.start(0,t),a=g.outposts[3],b=g.outposts[1],food=b.food
   a.ammo=0
   assert.ok(!ops.deploy(g,2,0,6,1,t,0,3))
   assert.ok(!ops.deploy(g,2,0,6,1,t,0,1))
   assert.equal(b.food,food)
   a.ammo=b.ammo
   assert.ok(ops.deploy(g,2,0,6,3,t,0,1))
   const j=g.rescue.job,w=j.support,at=early?w.start-1:w.start+w.board+500
   const p=truckPose(w.source,j,at)
   assert.ok(ops.withdraw(g,t,at))
   const q=truckPose(w.source,j,at)
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.001)
   syncRescue(g,j.end)
   assert.deepEqual(g.rescue.last.reward,{})
   assert.equal(g.outposts[w.source].trips||0,early?0:1)
   assert.equal(g.outposts[w.source].food,food-(early?0:4))
 }
})
test('A second team guards the same gate and escorts the same visitor without paying twice',()=>{
 const g=f.start(0,t),s=g.frontier.groups[0],meds=s.meds
 assert.ok(ops.deploy(g,0,s.cycle,1,0,t,0,1))
 syncRescue(g,g.rescue.job.end)
 assert.equal(g.guard.materials.medicine,1)
 assert.equal(s.meds,meds-1)
 const h=f.start(0,t)
 arrive(h,2,t)
 const v=guestRequest(h,t)
 assert.ok(!dispatchRescue(h,0,v.id,true,t,0))
 assert.ok(dispatchRescue(h,0,v.id,true,t,1))
 const q=h.rescue.job
 assert.equal(q.spent.food+q.support.spent.food,2*q.size+3)
 syncRescue(h,q.end)
 assert.deepEqual(h.rescue.last.reward,v.reward)
 assert.equal(h.rescue.last.size,2*q.size)
})

test('Visitor sheet still selects two posts and both vehicles stay visible for an existing campaign',()=>{
 const g=f.start(0,t)
 assert.equal(ops.commandPanel,undefined)
 const ammo=g.outposts[3].ammo
 g.outposts[3].ammo=0
 assert.ok(!ops.deploy(g,2,0,6,0,t,0,3))
 g.outposts[3].ammo=ammo
 assert.ok(ops.deploy(g,2,0,6,0,t,0,3))
 const j=g.rescue.job,w=j.support
 const map=at=>frontPanel(g,at,{btn:rescueBtn})
 const html=map(j.arrival)
 assert.match(html,/id="mapTruck"/)
 assert.match(html,/id="supportTruck"/)
 assert.match(html,/Theo xe M1.*Theo xe M4/s)
 assert.match(html,new RegExp('followRelief-'+j.start+'-1'))
 assert.match(rescueBoard(g,j.arrival,rescueBtn,w.source),/M1 \+ M4/)
 assert.match(rescueBoard(g,j.arrival,rescueBtn,w.source),/8 người/)
 assert.doesNotMatch(map(w.end),/id="supportTruck"|Theo xe M4/)
 const h=f.start(0,t)
 arrive(h,2,t)
 const v=guestRequest(h,t)
 assert.match(requestCard(h,v,t,rescueBtn,null,[0,3]),new RegExp('rescueGuest-0-'+v.id+'-3'))
})

import {visibleLamps,shadeRoom} from './dist/local-light.js'
test('Perspective lamp circuits follow the meter and sunrise, independent camp lights survive a blackout',()=>{
 const g=f.start(0,t),eyes=eyeCamera({x:0,z:0},{yaw:0,pitch:0,zoom:1},390,760,false)
 const sources=lighting.map((_,i)=>[i*.2,1.6,-4,i])
 sources.push([0,1.6,6,0],[.2,1.8,-6,'camp'])
 const before=meter(g).draw
 for(const [i,[,watts]] of lighting.entries()){
   cycleLight(g,i,t)
   assert.equal(meter(g).draw-before,watts)
   const lights=visibleLamps(sources,g,eyes,0)
   assert.equal(lights.length,4)
   assert.ok(Math.abs(lights[0]-i*.2)<1e-6)
   cycleLight(g,i,t)
 }
 switchAll(g,true,t)
 assert.equal(visibleLamps(sources,g,eyes,1).length,20)
 const cut=structuredClone(g)
 cut.power.cut=true
 assert.equal(visibleLamps(sources,cut,eyes,1).length,4)
 syncPower(g,nextLightsOff(t))
 assert.equal(visibleLamps(sources,g,eyes,0).length,0)
})
test('Perspective CPU light reaches the nearby surface but leaves empty pixels and foreground walls alone',()=>{
 const rgb=new Uint8ClampedArray(4*4*4),depth=new Float32Array(4*4)
 const eye=eyeCamera({x:0,z:0,eye:1.6},{yaw:0,pitch:0,zoom:1},4,4,false)
 depth[10]=1/4
 depth[11]=1
 shadeRoom(rgb,depth,4,4,eye.focal,eye,[0,1.6,-4,1/4],1)
 assert.ok(rgb[40]>rgb[41]&&rgb[41]>rgb[42]&&rgb[42]>0)
 assert.equal(rgb[44],0)
 assert.equal(rgb.filter(Boolean).length,3)
})

import {towerBeams,beamGlows} from './dist/local-light.js'
test('First-person searchlights use the live lens bearing, per-post switches and actual six watt loads',()=>{
 const night=noonVN+9*HOUR,g=f.start(0,night)
 const camera={sees:()=>true}
 function inspect(t,count){
   const parts=[]
   watchParty(parts,g,t,night)
   const beams=towerBeams(parts,camera)
   assert.equal(beams.length,count*6)
   assert.equal(meter(g).spots,6*count)
   assert.deepEqual(towerBeams(parts,null),[])
   assert.deepEqual(towerBeams(parts,{indoor:true}),[])
   assert.deepEqual(towerBeams(parts,{sees:()=>false}),[])
   for(const [i,[,x,y,z,a]] of parts.filter(o=>o[0]==='beamLens').entries()){
     const [u,v,w,dx,dy,dz]=beams.slice(i*6)
     assert.ok(Math.hypot(u-x-.28*Math.sin(a),v-y-.224,w-z-.28*Math.cos(a))<1e-6)
     assert.ok(Math.abs(v+dy-(floor-.3))<1e-6)
     assert.ok(Math.hypot(u+dx-x-8*Math.sin(a),w+dz-z-8*Math.cos(a))<1e-6)
     assert.ok(shore(u+dx,w+dz)<1.1,'the spot always touches the moat')
   }
   return beams
 }
 assert.notDeepEqual(inspect(0,4),inspect(3,4))
 switchBeam(g,1,false,night);inspect(3,3)
 switchBeam(g,null,false,night);inspect(3,0)
 switchBeam(g,2,true,night)
 const beams=inspect(3,1)
 const eye={focal:230,project:()=>[100,120,4]}
 let draws=0
 const pen={createRadialGradient:()=>({addColorStop(){}}),fillRect(){draws++}}
 beamGlows(pen,eye,beams,()=>false)
 assert.equal(draws,0)
 beamGlows(pen,eye,beams,()=>true)
 assert.ok(draws>0)
 g.power.cut=true;inspect(3,0)
})

test('Eye camera hides only Minh’s head, keeping the patient, seated legs, hands and fishing tackle',async()=>{
 const {minhParts}=await import('./dist/minh-view.js')
 const {angler,houseWork}=await import('./dist/rig.js')
 const {workSite}=await import('./dist/scouts.js')
 const parts=[]
 workSite('medic',1,(x,z)=>[x,z],()=>0,0,(name,...p)=>parts.push([name,...p]),.5)
 const start=parts.length,patient=structuredClone(parts)
 assert.ok(parts.some(([id])=>id==='sleepy'))
 angler(parts,{x:0,z:0,a:0},.04,'bite',1,2)
 minhParts(parts,start)
 assert.deepEqual(parts.slice(0,start),patient)
 for(const name of ['angler','seated','rod','minhGripR','minhGripL','line','bobber'])assert.ok(parts.some(([id])=>id===name))
 assert.ok(!parts.some(([id])=>['farmer','torso','minhPack'].includes(id)))
 const meal=[]
 houseWork(meal,{key:'eat',id:10},1)
 minhParts(meal)
 assert.equal(meal.filter(([id])=>id.startsWith('minhGrip')).length,2)
 assert.ok(meal.some(([id])=>id==='dish10'))
 assert.ok(!meal.some(([id])=>['farmer','torso','minhPack'].includes(id)))
 const sleeping=[['sleepy'],['duvet']]
 minhParts(sleeping)
 assert.deepEqual(sleeping,[['duvet']])
})

import * as eyeFx from './dist/eye-effects.js'
const effectKinds=batch=>Array.from(batch.data).filter((_,i)=>i%12===3)
test('Window rain and snow remain inside the cabin panes, steam tracks real machine load',()=>{
 const batch=eyeFx.particles(),g=f.start(0,t)
 const sample=(x,z,yaw,sky,reduced=false)=>{
   const cam=eyeCamera({x,z},{yaw,pitch:-.2,zoom:1},390,760,true)
   batch.reset(cam,390,760)
   eyeFx.cabinEffects(batch,cam,g,1.23,sky,t,reduced)
   return effectKinds(batch)
 }
 assert.deepEqual(sample(-3.95,-1.85,0,0),[])
 const rain=sample(-3.95,-1.85,0,2)
 assert.ok(rain.length>0&&rain.every(i=>i===eyeFx.line))
 assert.ok(sample(-3.95,-1.85,0,4).length>rain.length)
 assert.deepEqual(sample(-3.95,-1.85,0,4,true),[])
 assert.ok(sample(-3.95,-1.85,0,5).includes(eyeFx.dot))
 assert.ok(sample(-3.32,2,Math.PI,2).includes(eyeFx.line))
 assert.ok(sample(-3.6,2.2,Math.PI/2,2).includes(eyeFx.line))
 for(const [machine,x] of [[1,.85],[3,3.65]]){
   g.power.cut=false
   g.queues[machine]=[{id:1,start:t-100,end:t+100}]
   assert.ok(sample(x,-.56,0,0).includes(eyeFx.haze))
   g.power.cut=true
   assert.deepEqual(sample(x,-.56,0,0),[])
   g.power.cut=false;g.queues[machine][0].end=t
   assert.deepEqual(sample(x,-.56,0,0),[])
 }
})
test('Perspective chimney, pond and wildlife are clipped to the view, motion and weather',()=>{
 const batch=eyeFx.particles(),g=f.start(0,t)
 const env={waves:[],insects:[],waterfalls:[],ground:()=>0}
 function scene(x,z,pitch,sky=0,reduced=false){
   const eye=eyeCamera({x,z},{yaw:0,pitch,zoom:1},390,760,false)
   batch.reset(eye,390,760)
   eyeFx.outdoorEffects(batch,eye,g,1,sky,.2,reduced,env)
   return effectKinds(batch)
 }
 g.life.fire=g.life.minutes+10
 assert.ok(scene(-4,2,-.55).includes(eyeFx.haze))
 assert.deepEqual(scene(-4,-10,0),[])
 g.life.fire=g.life.minutes
 assert.deepEqual(scene(-4,2,-.55),[])
 env.waves=[[6.9,0,0]]
 assert.ok(scene(6.9,2,.6).includes(eyeFx.dot))
 env.waves=null;env.insects=[{x:6.9,z:-4,phase:0,speed:.3,hue:'#ffe56b'}]
 assert.ok(scene(6.9,2,0).includes(eyeFx.dot))
 assert.deepEqual(scene(6.9,2,0,2),[])
 assert.deepEqual(scene(6.9,2,0,0,true),[])
 env.waterfalls=[{x:6.9,botY:-3,z:-5}]
 assert.ok(scene(6.9,2,0,2).includes(eyeFx.haze))
})
test('Perspective plot cues respect crop state, occlusion and the near plane',()=>{
 const batch=eyeFx.particles(),eye=eyeCamera({x:0,z:2},{yaw:0,pitch:.56,zoom:1},390,760,false)
 const plots=[{grown:0,duration:2,wet:false},{grown:2,duration:2,wet:false}]
 function sample(id,tour,show){
   batch.reset(eye,390,760)
   eyeFx.gardenEffects(batch,eye,plots,[[0,0],[-.8,0]],.945,id,tour,show,1)
   return effectKinds(batch)
 }
 assert.deepEqual(sample(-1,-1,true),[eyeFx.drop,eyeFx.star])
 assert.deepEqual(sample(-1,-1,false),[eyeFx.star])
 plots[0].wet=true
 assert.deepEqual(sample(-1,-1,true),[eyeFx.star])
 assert.ok(sample(0,-1,true).includes(eyeFx.line))
 assert.ok(sample(-1,1,true).includes(eyeFx.line))
 batch.paint({},()=>false)
 batch.reset(eye,390,760)
 batch.stroke([0,1.6,3],[0,1,-1],1,0xffffff)
 assert.equal(batch.data.length,12)
 assert.ok(batch.data.every(Number.isFinite))
 assert.ok(batch.data[2]>=.08)
})

test('At eye level the two patrol lights follow the hands after a blackout, while fence indicators go dark',()=>{
 const at=noonVN+9*HOUR,g=f.start(0,at),scene=[]
 const cam={x:0,z:0,sees:()=>true}
 g.power.cut=true
 watchParty(scene,g,1,at)
 const lenses=scene.filter(o=>o[0]==='torchGlass')
 const calls=[],batch={puff:(...v)=>calls.push(v)}
 eyeFx.guardEffects(batch,cam,g,at,scene)
 assert.equal(lenses.length,2)
 for(const [,u,y,v,a,s] of lenses){
   const x=u+(.281*s+.012)*Math.sin(a),z=v+(.281*s+.012)*Math.cos(a)
   assert.ok(calls.some(([kind,i,j,k])=>kind===eyeFx.dot&&Math.hypot(x-i,y-j,z-k)<1e-6))
 }
 calls.length=0
 eyeFx.guardEffects(batch,cam,g,at,[])
 assert.equal(calls.length,0)
 g.power.cut=false;g.power.defense=true
 eyeFx.guardEffects(batch,cam,g,at,[])
 assert.ok(calls.some(p=>p[6]===0x8affff))
})
test('Eye and overhead views share sentry and turret tracers only during a hit, without another ammo debit',async()=>{
 const {watchTraces}=await import('./dist/watch-scene.js')
 const g=gunWave(0),lock=noonVN+4000,hit=lock+lockMs
 tickGuard(g,lock);tickGuard(g,hit)
 const b=g.guard,raid=b.raid,ammo=b.armory.rounds
 const lines=[]
 watchTraces(g,hit,(...v)=>lines.push(v))
 assert.equal(lines.length,1)
 const [start,end,turret]=lines[0]
 assert.ok(turret)
 const segments=[]
 const scene={puff(){},stroke:(...v)=>segments.push(v)}
 eyeFx.guardEffects(scene,{sees:()=>false},g,hit,[])
 assert.deepEqual(segments[0][0],start)
 assert.ok(segments.at(-1)[1].every((v,i)=>Math.abs(v-end[i])<1e-6))
 assert.equal(b.armory.rounds,ammo)
 raid.raiders[1].result='tower';raid.raiders[1].hit=hit+6500
 const flashes=time=>{
   const fired=[]
   watchTraces(g,time,(a,b,turret)=>fired.push(turret))
   return fired
 }
 assert.deepEqual(flashes(hit+6499),[])
 assert.deepEqual(flashes(hit+6500),[false])
 assert.deepEqual(flashes(hit+7041),[])
})

test('Eye-level labels follow their actor, shelf or stall, keeping the same tap target and clearing the controls',async()=>{
 const {eyeLabels,labelAt}=await import('./dist/eye-labels.js')
 const pen=new Proxy({measureText:s=>({width:s.length*7})},{get:(o,k)=>o[k]??(()=>{})})
 const items=[
   {point:[0,1.5,-4],i:3,action:'guest',title:'Hải',detail:'Tuần chó 1'},
   {point:[0,1.5,3],i:0,action:'shelf',title:'Ngũ cốc · 3'},
   {point:[0,1.5,-6],i:5,action:'stall',title:'Ngỗng Tuyết ×3',detail:'Đói'}
 ]
 for(const [w,h] of [[320,568],[390,760],[844,390],[1280,720]]){
   const eye=yaw=>eyeCamera({x:0,z:0},{yaw,pitch:.07,zoom:1},w,h,true)
   const bar=w===844?{left:540,top:105}:{left:10,top:h-153}
   const labels=eyeLabels(pen,eye(0),w,h,items,bar)
   assert.deepEqual(labels.map(l=>l.i),[3,5])
   for(const b of labels){
     assert.ok(b.x>=0&&b.x+b.width<=w&&b.y>=0&&b.y+b.height<h)
     assert.ok(b.x+b.width<bar.left||b.y+b.height<bar.top)
     assert.equal(labelAt(labels,b.x+3,b.y+2).i,b.i)
   }
   assert.ok(labels[1].y+labels[1].height<labels[0].y)
   const back=eyeLabels(pen,eye(Math.PI),w,h,items,bar)
   assert.deepEqual(back.map(l=>l.action),['shelf'])
   assert.equal(labelAt(back,0,0),undefined)
 }
})

test('Escort unloads once, both pairs of hands meet the same parcel and the real gate opens',async()=>{
 const {deliveryPose,receiverPose,parcelAt,receivingGate}=await import('./dist/handoff.js')
 for(const i of region.civil){
   const g=f.start(0,t),d=region.districts[i]
   syncOutside(g,t)
   assert.ok(ops.deploy(g,i,0,0,1,t))
   const j=g.rescue.job,a=j.arrival
   assert.ok(truckPose(1,j,a+1249).cargo)
   assert.ok(!truckPose(1,j,a+1250).cargo)
   assert.ok(!parcelAt(j,d,a+1249))
   let prev
   for(let at=a+1250;at<j.back;at+=50){
     const p=parcelAt(j,d,at)
     assert.ok(Number.isFinite(p.yaw)&&p.y>=d.y)
     if(prev)assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z,p.y-prev.y)<.29)
     prev=p
   }
   const food=region.reserveFood(g,i).food
   const at=j.handoffAt,p={x:d.x,z:d.z,yaw:1}
   receiverPose(g,d,p,2,at)
   const c=deliveryPose(j,d,2,at)
   assert.equal(c.parcel.x,p.parcel.x)
   assert.equal(c.parcel.z,p.parcel.z)
   assert.ok(p.parcel.grip>.8&&c.parcel.grip>.8&&receivingGate(j,i,at)>.95)
   assert.equal(receivingGate(j,i,j.back),0)
   syncRescue(g,at-1)
   assert.equal(region.reserveFood(g,i).food,food)
   syncRescue(g,at)
   assert.equal(region.reserveFood(g,i).food,food+2)
   assert.equal(ops.withdraw(g,t,at+5),false)
   syncRescue(g,j.end)
   assert.equal(region.reserveFood(g,i).food,food+2)
 }
})

test('Recover food from the actual raider, drive to the victim, unload once and never credit Minh',async()=>{
 const {loot}=await import('./dist/band-politics.js')
 const {atSite}=await import('./dist/intervention.js')
 const {raidPose}=await import('./dist/field-scene.js')
 const {parcelAt}=await import('./dist/handoff.js')
 for(const i of region.civil)for(const by of region.gangs){
   const g=f.start(0,t),s=g.frontier.groups[i]
   syncOutside(g,t)
   const store=region.reserveFood(g,i),enemy=region.reserveFood(g,by)
   const n=store.food=9,m=enemy.food=4
   loot(g,{target:i,from:by},'food',5,false)
   assert.equal(s.stolen,5)
   assert.equal(enemy.food,m+5)
   assert.ok(ops.deploy(g,i,s.cycle,3,0,t,0,4))
   const j=g.rescue.job,v=j.via
   assert.equal(v.site,by)
   const truck=at=>truckPose(j.source,j,at)
   assert.equal(atSite(j,j.arrival).target,by)
   assert.equal(atSite(j,v.leave+10),null)
   let prev=truck(t)
   for(let at=t;at<j.end;at+=100){
     const p=truck(at),focus=reliefFocus(j,at)
     assert.ok(Number.isFinite(focus.x)&&Number.isFinite(focus.z))
     assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.8,[i,by,at-t,p.x,prev.x])
     assert.ok(roadAt(p.x,p.z)?.distance<1.25,[i,by,p.x,p.z])
     prev=p
   }
   syncRescue(g,j.collectAt)
   assert.equal(v.taken,4)
   assert.equal(atSite(j,v.drop).target,i)
   assert.equal(enemy.food,m+1)
   assert.equal(store.food,n-5)
   assert.ok(raidPose(atSite(j,j.collectAt),region.districts[by],1,j.collectAt+1400).lift)
   assert.ok(truck(v.leave+1000).cargo)
   assert.ok(!truck(v.drop+2000).cargo)
   assert.ok(parcelAt(atSite(j,v.drop+3000),region.districts[i],v.drop+3000))
   const copy=JSON.parse(JSON.stringify(g))
   syncRescue(g,j.handoffAt)
   assert.equal(store.food,n-1)
   assert.equal(s.stolen,1)
   syncRescue(g,j.end)
   syncRescue(copy,j.end+5)
   assert.equal(region.reserveFood(copy,i).food,store.food)
   assert.equal(region.reserveFood(copy,by).food,enemy.food)
   assert.deepEqual(copy.rescue.last,g.rescue.last)
   assert.deepEqual(g.rescue.last.reward,{})
 }
})
test('Hostage is escorted out of the right camp, boards once and walks back through their own gate',async()=>{
 const {atSite}=await import('./dist/intervention.js')
 const {rescuedPose}=await import('./dist/handoff.js')
 const g=f.start(0,t),s=g.frontier.groups[1]
 s.captive={by:5,cycle:0,until:t+HOUR}
 assert.ok(ops.deploy(g,1,0,2,0,t,t+HOUR,4))
 const j=g.rescue.job,v=j.via
 syncRescue(g,j.collectAt+10)
 assert.ok(v.taken)
 assert.equal(v.site,5)
 for(const ms of [-4000,1800,6200]){
   const at=j.collectAt+ms,q=atSite(j,at)
   const prisoner=rescuedPose(q,region.districts[5],at)
   assert.ok(Number.isFinite(prisoner.x))
   assert.equal(cast(g,1,at)[v.slot].absent,true)
 }
 assert.equal(atSite(j,v.leave+300),null)
 assert.ok(rescuedPose(atSite(j,v.drop+3200),region.districts[1],v.drop+3200))
 syncRescue(g,j.handoffAt)
 assert.ok(!s.captive)
 assert.ok(!cast(g,1,j.handoffAt+1)[v.slot].absent)
 syncRescue(g,j.end)
 assert.equal(s.trust,10)
})
test('Breaking a blockade drives real scouts back, replays shots once and returns unspent rounds to both stations',async()=>{
 const {breachPose,scatter,breachAlert,breachTraces}=await import('./dist/breakout.js')
 for(const i of region.civil){
   const g=f.start(0,t),s=g.frontier.groups[i],enemy=g.frontier.groups[2],d=region.districts[i]
   enemy.ammo=3;s.owner=2;s.until=t+3600000
   const stock=g.outposts.map(o=>o.ammo)
   assert.ok(ops.deploy(g,i,s.cycle,4,0,t,s.until,3))
   const j=g.rescue.job,q=j.breach
   syncRescue(g,j.arrival+5550)
   assert.equal(q.used,1)
   const copy=JSON.parse(JSON.stringify(g))
   const fire=j.arrival+5550
   assert.ok(breachAlert(j,i,fire))
   assert.ok(breachPose(j,d,null,0,fire).shooting)
   assert.ok(scatter(j,d,null,0,fire-300).shooting)
   const fx=[]
   breachTraces(j,d,null,fire,(...args)=>fx.push(args))
   assert.equal(fx[0][0],'loft_brass')
   syncRescue(g,j.collectAt)
   assert.ok(!ops.withdraw(g,j.start,j.collectAt))
   assert.equal(q.shots.length,15)
   assert.equal(enemy.ammo,0)
   const before=scatter(j,d,null,0,j.collectAt),flee=scatter(j,d,null,0,j.collectAt+2500)
   assert.ok(!flee.aim&&!flee.shooting&&Math.hypot(flee.x-before.x,flee.z-before.z)>5)
   assert.ok(breachPose(j,d,null,0,j.collectAt+4400).signal>.9)
   for(let n=0;n<8;n++){
     let last
     for(let at=j.arrival;at<j.back;at+=90){
       const p=breachPose(j,d,null,n,at)
       assert.ok(Number.isFinite(p.y+p.x+p.z+p.step+p.yaw))
       if(last)assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<1.15)
       last=p
     }
   }
   syncRescue(g,j.end+1)
   syncRescue(copy,j.end+1)
   assert.equal(s.owner,undefined)
   assert.equal(g.outposts[j.source].ammo,stock[j.source]-8)
   assert.equal(g.outposts[j.support.source].ammo,stock[j.support.source]-4)
   assert.deepEqual(g.outposts,copy.outposts)
   assert.deepEqual(g.frontier.groups,copy.frontier.groups)
 }
})
test('A rescue recalled mid-burst, a replaced attacker and a patrol arriving before a battle never fire phantom rounds',async()=>{
 const {scatter}=await import('./dist/breakout.js')
 for(const mode of ['withdraw','gone','early']){
   const g=f.start(0,t),w=g.frontier,s=w.groups[0],enemy=w.groups[2]
   if(mode==='early')w.battle={at:t,from:2,target:0,size:4,kind:0,clash:t+55000,end:t+95000}
   else{s.owner=2;s.until=t+3600000}
   const stock=g.outposts[3].ammo
   assert.ok(ops.deploy(g,0,s.cycle,4,3,t))
   const j=g.rescue.job
   if(mode==='withdraw')assert.ok(ops.withdraw(g,j.start,j.arrival+5590))
   if(mode==='gone')enemy.cycle++
   syncRescue(g,j.end+1)
   const spent=mode==='withdraw'?1:mode==='gone'?0:8
   assert.equal(g.outposts[3].ammo,stock-spent)
   if(mode==='early'){
     assert.equal(w.battle.support,70)
     assert.ok(w.battle.repelled)
     for(const shot of j.breach.shots)assert.ok(frontPose(region.districts[0],w.battle,shot.target,shot.at))
     assert.ok(!scatter(null,region.districts[0],w.battle,0,j.end))
   }else{
     assert.equal(s.trust,0)
     assert.equal(s.owner,2)
     assert.equal(j.breach.shots.filter(x=>!x.enemy).length,spent)
   }
 }
})

test('Outpost and village gestures follow their tools through a full work cycle',()=>{
 const m=parties[1][1]
 const samples=(actor,n=150)=>Array.from({length:n},(_,k)=>{
   const out=[]
   drawScout({member:m,x:0,y:0,z:0,yaw:0,s:k*.07,phase:'work',...actor},(name,x,z,yaw,size,y,...rest)=>{
     assert.ok([x,z,yaw,size,y,...rest].every(Number.isFinite),name)
     out.push({name,x,y,z,size})
   })
   return out
 })
 const range=v=>Math.max(...v)-Math.min(...v)
 for(const prop of ['binoculars','trailRadio']){
   const poses=samples({prop})
   const tool=poses.map(row=>row.find(q=>q.name===prop))
   assert.ok(range(tool.map(q=>q.y))>.35)
   assert.ok(range(tool.map(q=>q.x))>.12)
   for(const row of poses){
     const item=row.find(q=>q.name===prop)
     assert.ok(row.some(q=>q.name==='grip'&&Math.hypot(q.x-item.x,q.y-item.y,q.z-item.z)<.23))
   }
 }
 const food=samples({duty:2,prop:'buns'})
 const portion=food.map(row=>row.filter(q=>q.name==='buns').at(-1))
 assert.ok(range(portion.map(q=>q.y))>.24&&range(portion.map(q=>q.size))>.062)
 const water=samples({duty:4,prop:'wateringCan',type:'seed'})
 const drops=water.flat().filter(q=>q.name==='o49c8cf')
 assert.ok(range(drops.map(q=>q.x))>.26)
 assert.ok(water.some(row=>!row.some(q=>q.name==='o49c8cf')))
 const medicine=samples({trade:3,prop:'medkit'})
 assert.ok(range(medicine.map(row=>row.find(q=>q.name==='oeffae0').x))>.18)
})
test('Capture collects only existing medicine, transfers a single box to the bed and settles once after returning',async()=>{
 const {raidPose,raidProps}=await import('./dist/field-scene.js')
 const {loadingBays}=await import('./dist/camp-docks.js')
 for(const i of region.gangs)for(const n of [0,5]){
   const g=f.start(0,t),s=g.frontier.groups[i],d=region.districts[i]
   s.meds=n
   assert.ok(ops.deploy(g,i,s.cycle,5,0,t))
   const j=g.rescue.job,at=j.collectAt
   const boxes=time=>{
     const list=[]
     raidProps(j,d,time,(name,x,z,yaw,size,y)=>{if(name==='box')list.push({x,y,z})})
     return list
   }
   syncRescue(g,at-1)
   assert.equal(boxes(at-1).length,n?1:0)
   assert.equal(s.meds,n)
   syncRescue(g,at)
   assert.equal(s.meds,n?2:0)
   assert.equal(g.guard.materials?.medicine,undefined)
   const raw=JSON.parse(JSON.stringify(g))
   let prev
   for(let ms=0;ms<8100;ms+=50){
     const items=boxes(at+ms),actor=raidPose(j,d,1,at+ms)
     assert.equal(items.length,n?1:0)
     if(!n){assert.equal(actor.parcel,undefined);continue}
     const p=items[0]
     assert.equal(p.x,actor.parcel.x)
     if(prev)assert.ok(Math.hypot(p.x-prev.x,p.y-prev.y,p.z-prev.z)<.19)
     prev=p
   }
   assert.equal(boxes(at+8100).length,0)
   assert.equal(truckPose(0,j,at+8100).cargo,!!n)
   const [x,z,y,side]=loadingBays[i]
   if(prev)assert.ok(Math.hypot(prev.x-x-side*1.137,prev.y-y-.782,prev.z-z)<.001)
   for(const run of [g,raw]){
     syncRescue(run,j.end+5)
     syncRescue(run,j.end+5000)
     assert.equal(run.guard.materials?.medicine||0,n?3:0)
     assert.equal(run.frontier.groups[i].meds,n?2:0)
   }
 }
})
test('An absent or injured receiver leaves the food on the ground by the gate instead of an invisible hand carrying it',async()=>{
 const {parcelAt,receiverPose,deliveryPose}=await import('./dist/handoff.js')
 const g=f.start(0,t),d=region.districts[0]
 g.frontier.towns[0].list[2].action=9
 assert.ok(ops.deploy(g,0,0,0,0,t))
 const j=g.rescue.job
 syncRescue(g,j.arrival+100)
 assert.equal(j.dropAtGate,true)
 const p={}
 receiverPose(g,d,p,2,j.handoffAt)
 assert.equal(p.receiving,undefined)
 assert.ok(deliveryPose(j,d,2,j.handoffAt).duck>.2)
 assert.deepEqual(parcelAt(j,d,j.arrival+8400),parcelAt(j,d,j.back-1000))
})

test('Residents retreat into separate cover positions and leave the path between the truck and the gate open',async()=>{
 const {reactToSortie}=await import('./dist/field-scene.js')
 const {fieldMember}=await import('./dist/front-scene.js')
 for(const i of region.gangs){
   const g=f.start(0,t),d=region.districts[i],s=g.frontier.groups[i]
   assert.ok(ops.deploy(g,i,s.cycle,6,0,t))
   const j=g.rescue.job
   syncRescue(g,j.collectAt-900)
   const at=j.collectAt-900
   const people=[]
   for(let k=0;k<s.people;k++){
     const p={x:d.x,z:d.z,y:d.y,s:k+.2,yaw:0,member:fieldMember(i,k)}
     reactToSortie(g,d,p,k,at)
     assert.ok(p.shelter>.99&&!p.aim&&!p.shooting)
     assert.ok(Math.abs(p.x-d.x)>1.12)
     for(const other of people)assert.ok(Math.hypot(p.x-other.x,p.z-other.z)>.75,[i,k])
     const hands=[]
     drawScout(p,(name,x,z,yaw,size,y)=>{if(name==='grip')hands.push(y)})
     assert.ok(hands.length===2&&hands.every(h=>h>p.y+.49))
     people.push(p)
   }
   const away={away:true,member:fieldMember(i,1)}
   reactToSortie(g,d,away,1,at)
   assert.equal(away.shelter,undefined)
 }
})

test('Parked local trucks stay out of the four approach and fallback paths at the motor pool, market and workshop',async()=>{
 const {raidPose}=await import('./dist/field-scene.js')
 for(const i of [2,6,9]){
   const g=f.start(0,t),d=region.districts[i],vehicles=[]
   assert.ok(ops.deploy(g,i,0,6,0,t))
   const j=g.rescue.job
   drawFrontier(g,{sees:()=>true},t,(name,x,z)=>{
     if(name==='pickupBody'&&Math.hypot(x-d.x,z-d.z)<9)vehicles.push({x,z})
   })
   assert.equal(vehicles.length,1)
   const [{x,z}]=vehicles
   for(let at=j.arrival;at<j.back;at+=125){
     syncRescue(g,at)
     for(let k=0;k<j.size;k++){
       const p=raidPose(j,d,k,at)
       assert.ok(Math.abs(p.x-x)>2.04||Math.abs(p.z-z)>1.05,[i,k,at-j.arrival])
     }
   }
 }
})

test('An active attack no longer offers campaign orders on the map, even within the relief window',()=>{
 const g=f.start(0,t),w=g.frontier
 w.battle={at:t,from:2,target:0,size:4,kind:0,clash:t+55000,end:t+95000}
 const map=at=>frontPanel(g,at,{btn:rescueBtn})
 assert.doesNotMatch(map(t),/operation-|deployUnit-/)
 assert.doesNotMatch(map(w.battle.end-15000),/operation-0-4-/)
 w.battle.repelled=true
 assert.doesNotMatch(map(t),/operation-0-4-/)
 assert.ok(!ops.deploy(g,0,0,4,3,t))
 delete w.battle
 assert.doesNotMatch(map(t),/operation-0-4-/)
})

test('A reloaded relief view follows the selected pickup, then the lead once support parks, without replaying orders',async()=>{
 const {resumePickup}=await import('./dist/relief-scene.js')
 const g=f.start(0,t),s=g.frontier.groups[8]
 s.owner=2;s.until=t+3600000
 assert.ok(ops.deploy(g,8,s.cycle,4,0,t,s.until,5))
 const j=g.rescue.job,view={start:j.start,source:j.support.source}
 assert.ok(j.support.end<j.end)
 assert.equal(resumePickup(j,null,t),null)
 assert.equal(resumePickup(j,{...view,start:t-1},t),null)
 for(const at of [t,j.support.start+3100,j.arrival-1080,j.arrival+5550,j.back+700,j.support.end-1,j.support.end,j.end-1]){
   const saved=JSON.stringify(j),copy=JSON.parse(saved)
   const selected=resumePickup(copy,view,at)
   const actual=at>=j.support.end?j:j.support
   assert.equal(selected.source,actual.source)
   assert.deepEqual(reliefFocus(selected,at),reliefFocus(actual,at))
   assert.equal(JSON.stringify(copy),saved)
 }
 assert.equal(resumePickup(j,view,j.end),null)
 assert.equal(resumePickup(null,view,j.end),null)
 assert.ok(ops.withdraw(g,t,t+50))
 assert.equal(resumePickup(j,view,t+100),j)
})

test('Both cameras frame the actual firing line at all six civilian gates and return to their own truck',async()=>{
 const {breachPose,scatter}=await import('./dist/breakout.js')
 for(const i of region.civil)for(const second of [undefined,3]){
   const g=f.start(0,t),s=g.frontier.groups[i],d=region.districts[i]
   s.owner=2;s.until=t+3600000
   assert.ok(ops.deploy(g,i,s.cycle,4,0,t,s.until,second))
   const j=g.rescue.job,at=j.arrival+7700
   syncRescue(g,at)
   const center=reliefFocus(j,at)
   const width=6.9*(j.support?2.08:1.59)
   const inFrame=p=>Math.abs((p.x-center.x)*Math.cos(.31)-(p.z-center.z)*Math.sin(.31))<width/2-.45
   for(let n=0;n<(j.support?8:4);n++)assert.ok(inFrame(breachPose(j,d,null,n,at)),[i,n])
   for(let k=0;k<2;k++)assert.ok(inFrame(scatter(j,d,null,k,at)),[i,k])
   if(!j.support)continue
   for(const time of [j.arrival-500,j.arrival,at,j.back,j.back+500]){
     const p=reliefFocus(j,time,false,true),other=time===at?center:truckPose(j.support.source,j,time)
     assert.ok(Math.hypot(p.x-other.x,p.z-other.z)<.001)
   }
 }
})

test('The relief team holds the gate clear of both parked pickups from dismount through boarding',async()=>{
 const {breachPose}=await import('./dist/breakout.js')
 for(const i of region.civil){
   const g=f.start(0,t),s=g.frontier.groups[i],d=region.districts[i]
   s.owner=2;s.until=t+3600000
   assert.ok(ops.deploy(g,i,s.cycle,4,0,t,s.until,3))
   const j=g.rescue.job
   const cars=[j,j.support].map(team=>truckPose(team.source,j,j.arrival))
   for(let at=j.arrival;at<j.back;at+=125)for(let k=0;k<8;k++){
     const p=breachPose(j,d,null,k,at)
     for(const b of cars){
       const dx=p.x-b.x,dz=p.z-b.z,u=Math.cos(b.a),v=Math.sin(b.a)
       assert.ok(Math.abs(u*dx-v*dz)>2.04||Math.abs(v*dx+u*dz)>1.005,JSON.stringify([i,k,at-j.arrival,dx,dz,b.a]))
     }
   }
 }
})

test('Mobile Minh fits the village heap and every triangle has valid colour, normal and index data',async()=>{
 const {validateVillage}=await import('./dist/minh-view.js')
 const spec=JSON.parse(fs.readFileSync('dist/models.json'))
 const bytes=gunzipSync(fs.readFileSync('dist/village.bin.gz'))
 validateVillage(spec,bytes.length,lodgeBase-65536)
 assert.throws(()=>validateVillage(spec,bytes.length,bytes.length-8),/minhRadio.*8 byte/)
 assert.throws(()=>validateVillage(spec.slice(0,-1),bytes.length,lodgeBase-65536),/minhRadio/)
 assert.throws(()=>validateVillage(spec,bytes.length+12,lodgeBase-65536),/12 byte/)
 const meshes=new Map(spec.map(([k,p,n,f])=>[k,{p,n,f}]))
 const one=['farmer','torso','minhPack','minhGripL','minhGripR']
 const pair=['sleeve','minhCuff','minhThigh','minhShin','minhBoot']
 const count=ids=>ids.reduce((v,k)=>v+meshes.get(k).f,0)
 const rendered=count(one)+2*count(pair)
 assert.ok(rendered>=8000&&rendered+count(['minhRadio'])<=15000)
 for(const name of [...one,...pair,'minhRadio','minhHem','seated','angler']){
   const {p,n,f}=meshes.get(name),colors=new Set()
   assert.ok(n>30&&f>50,name)
   for(let i=0;i<n;i++){
     const k=p+i*12
     const xyz=[0,2,4].map(j=>bytes.readInt16LE(k+j)/1000)
     assert.ok(xyz.every(v=>Number.isFinite(v)&&Math.abs(v)<2),name)
     const len=Math.hypot(...[6,7,8].map(j=>bytes.readInt8(k+j)))
     assert.ok(len>=125&&len<=129,name)
     colors.add(bytes.readUIntLE(k+9,3))
   }
   assert.ok(colors.size>1,name)
   for(let i=0;i<f*3;i++)assert.ok(bytes.readUInt16LE(p+n*12+i*2)<n,name)
 }
})

test('Minh’s radio follows the same right wrist to the ear, mouth and belt at any heading',async()=>{
 const {gesture}=await import('./dist/gestures.js')
 const {firstBody,minhParts}=await import('./dist/minh-view.js')
 for(const a of [-2.9,-.758,0,1.671]){
   const hero={x:2,z:-1,a}
   const frames=[]
   for(const age of [0,.7,1.83,3.28,4.7]){
     const parts=[]
     firstBody(parts,hero,1,0,.22,1.2,'radio')
     gesture(parts,hero,1.63,'radio',age,t)
     minhParts(parts)
     const get=id=>parts.find(p=>p[0]===id)
     for(const id of ['minhGripR','minhGripL','minhRadio'])assert.equal(parts.filter(p=>p[0]===id).length,1)
     const radio=get('minhRadio')
     coincident(transform(get('minhGripR')),transform(radio,.097,-.083,.015))
     frames.push(radio)
   }
   const [rest,read,ear,mouth,back]=frames
   coincident(transform(rest),transform(back))
   assert.ok(ear[2]>read[2]&&read[2]>mouth[2]&&mouth[2]>rest[2])
   const forward=p=>(p[1]-hero.x)*Math.sin(a)+(p[3]-hero.z)*Math.cos(a)
   assert.ok(forward(ear)<forward(mouth)&&forward(mouth)<forward(read))
 }
})

test('Mobile rig keeps both contact points on props for work, meals, doors, fishing and lookout duty',async()=>{
 const {minhParts}=await import('./dist/minh-view.js')
 const {doorGrip}=await import('./dist/gestures.js')
 const {marksman}=await import('./dist/rig.js')
 const {onLadder}=await import('./dist/summit.js')
 const hero={x:1.6,z:2.7,a:1.46}
 const check=(parts,count=2)=>{
   const before=parts.filter(p=>p[0]==='grip').map(p=>transform(p))
   const props=parts.filter(p=>!['boot','grip','torso','upperArm','forearm','angler','seated'].includes(p[0])).map(p=>p.slice())
   assert.equal(before.length,count)
   minhParts(parts)
   assert.ok(!parts.some(([id])=>['torso','farmer','minhPack','sleepy','grip','minhRadio'].includes(id)))
   const all=name=>parts.filter(p=>p[0]===name)
   for(const p of props)assert.deepEqual(all(p[0]).find(q=>q.every((v,i)=>v===p[i])),p)
   const hands=parts.filter(p=>p[0].startsWith('minhGrip'))
   assert.equal(new Set(hands.map(p=>p[0])).size,count)
   for(const [i,target] of before.entries()){
     coincident(transform(hands[i]),target)
     coincident(transform(all('sleeve')[i],1),transform(all('minhCuff')[i]))
     coincident(transform(all('minhCuff')[i],1),target)
   }
 }
 for(const phase of [0,.5,1]){
   for(const key of ['coffee','eat','tidy','novel','radio','flame']){
     const parts=[]
     houseWork(parts,{key,id:10},phase*3.1)
     check(parts)
   }
   for(const phaseName of ['cast','wait','bite','catch','miss']){
     const parts=[]
     angler(parts,hero,0,phaseName,phase,2)
     check(parts)
     for(const [id,k] of [['minhGripR',-.124],['minhGripL',.124]]){
       coincident(transform(parts.find(p=>p[0]===id)),transform(parts.find(p=>p[0]==='rod'),k))
     }
   }
   const gun=[],climb=[],winch=[]
   marksman(gun,hero,0,phase)
   check(gun)
   onLadder(climb,phase*3,1,.15)
   check(climb)
   const {handle}=hoistPose({phase:'lowering',age:phase*loweringSeconds})
   crankArm(winch,operator,0,1,handle,1)
   check(winch,1)
   coincident(transform(winch.find(p=>p[0]==='minhGripR')),handle)
   for(const inside of [true,false]){
     const door=[],knob=doorGrip(door,hero,phase,phase*.52,inside)
     check(door,1)
     if(phase===.5)coincident(transform(door.find(p=>p[0].startsWith('minhGrip'))),knob)
   }
 }
})

test('Turning, walking, looking down and returning from a drone only change Minh’s own draw range',async()=>{
 const {firstBody,minhParts}=await import('./dist/minh-view.js')
 const {worker}=await import('./dist/rig.js')
 const hero={x:-1,z:3,a:0}
 for(const angle of [0,Math.PI/2,Math.PI,-Math.PI/2])for(const step of [-1,0,1]){
   hero.a=angle
   const chef=[],guest=[]
   const mai=worker(chef,2,3,0,.02,.9,3,false,'chef')
   const minh=worker(guest,hero.x,hero.z,angle,0,1,0,false,null,step)
   for(const side of [-1,1]){
     mai.hold(side,[side*.25,.67,.31])
     minh.hold(side,[side*.34,.41,.28])
   }
   const frame=structuredClone(chef).concat(guest)
   minhParts(frame,0,false)
   assert.deepEqual(frame.slice(0,chef.length),chef)
   const all=id=>frame.filter(p=>p[0]===id)
   for(const id of ['torso','farmer','minhPack','minhGripR','minhGripL'])assert.equal(all(id).length,1)
   for(const id of ['minhThigh','minhShin','minhBoot'])assert.equal(all(id).length,2)
   const [left,right]=all('minhBoot')
   for(const shoe of [left,right]){
     const floor=Math.min(...[-.132,.237].map(u=>transform(shoe,u,-.164)[1]))
     assert.ok(floor>-.01&&floor<.06)
     if(!step)assert.ok(Math.abs(floor)<1e-5)
   }
   if(step)assert.ok((Math.sin(angle)*(right[1]-left[1])+Math.cos(angle)*(right[3]-left[3]))*step>0)
   for(const pitch of [-1.23,0,1.29]){
     const parts=[['sleepy'],['grip'],['boot']]
     firstBody(parts,hero,1,0,step,pitch)
     minhParts(parts,3)
     assert.deepEqual(parts.slice(0,3),[['sleepy'],['grip'],['boot']])
     assert.equal(parts.filter(p=>p[0]==='minhBoot').length,pitch>.35?2:0)
     assert.ok(!parts.some(([id])=>['torso','farmer','minhPack'].includes(id)))
   }
 }
})

test('Minh in the drone keeps his Blender proportions, grips the strap and plants his boots',async()=>{
 const {minhWalk,minhParts}=await import('./dist/minh-view.js')
 const spec=JSON.parse(fs.readFileSync('dist/models.json'))
 const data=gunzipSync(fs.readFileSync('dist/village.bin.gz'))
 const mesh=id=>{
   const [,offset,n]=spec.find(m=>m[0]===id)
   return Array.from({length:n},(_,i)=>[0,2,4].map(j=>data.readInt16LE(offset+12*i+j)/1000))
 }
 const head=mesh('farmer'),sole=mesh('minhBoot')
 const height=Math.max(...head.map(p=>p[1]))+1.30
 assert.ok(Math.abs(height-1.847)<.01)
 const width=Math.max(...head.map(p=>p[0]))-Math.min(...head.map(p=>p[0]))
 assert.ok(Math.abs(width-.555)<.015)
 for(const a of [-2.26,-.88,0,1.57,2.61])for(const step of [-1,-.5,0,.5,1]){
   const hero={x:2.4,z:1.6,a},frame=[],s=1.073
   minhWalk(frame,hero,.07,s,step,1.2,0,null,true)
   minhParts(frame,0,false)
   const all=id=>frame.filter(p=>p[0]===id)
   const [coat]=all('torso')
   coincident(transform(all('farmer')[0]),transform(coat,0,1.30))
   coincident(transform(all('minhGripR')[0]),transform(coat,-.188,.977,.2))
   for(const [i,id] of ['minhGripR','minhGripL'].entries()){
     coincident(transform(all('sleeve')[i]),transform(coat,i?.215:-.215,1.12))
     coincident(transform(all('sleeve')[i],1),transform(all('minhCuff')[i]))
     coincident(transform(all('minhCuff')[i],1),transform(all(id)[0]))
   }
   const floors=all('minhBoot').map(p=>Math.min(...sole.map(v=>transform(p,...v)[1]))-.07)
   assert.equal(floors.length,2)
   assert.ok(Math.abs(Math.min(...floors))<.009,JSON.stringify(floors))
   assert.ok(Math.max(...floors)<.029)
   assert.equal(all('minhRadio').length,1)
   const lifting=[],handle=[2.3,.87,1.76]
   minhWalk(lifting,hero,.07,s,step,1.2,1,handle,true)
   minhParts(lifting,0,false)
   coincident(transform(lifting.find(p=>p[0]==='minhGripR')),handle)
   assert.ok(!lifting.some(p=>p[0]==='minhRadio'))
 }
})

test('Looking down shows the field jacket, keeps the boots planted and swings wrists opposite knees',async()=>{
 const {minhWalk,firstBody,minhParts,validateVillage}=await import('./dist/minh-view.js')
 const spec=JSON.parse(fs.readFileSync('dist/models.json'))
 const bytes=gunzipSync(fs.readFileSync('dist/village.bin.gz'))
 assert.throws(()=>validateVillage(spec.map(p=>p[0]==='minhHem'?['oldCoat',...p.slice(1)]:p),bytes.length,lodgeBase-65536),/minhHem/)
 for(const a of [-1.2,0,1.3,3.1])for(const s of [.94,1.073])for(const step of [-1,-.34,0,.41,1]){
   const hero={x:.31,z:2.1,a},body=[],drone=[],level=[]
   firstBody(body,hero,s,.014,step,1.29)
   firstBody(level,hero,s,.014,step,.16)
   minhWalk(drone,hero,.014,s,step,2)
   minhParts(body)
   minhParts(level)
   minhParts(drone,0,false)
   assert.equal(body.filter(p=>p[0]==='minhHem').length,1)
   assert.ok(!body.some(p=>['torso','farmer','minhPack'].includes(p[0])))
   assert.ok(![...drone,...level].some(p=>p[0]==='minhHem'))
   const all=(frame,k)=>frame.filter(p=>p[0]===k)
   const forward=([,x,,z])=>Math.sin(a)*(x-hero.x)+Math.cos(a)*(z-hero.z)
   const [l,r]=all(body,'minhBoot')
   for(const [i,id] of ['minhGripR','minhGripL'].entries()){
     coincident(transform(all(drone,'minhBoot')[i]),transform([l,r][i]))
     coincident(transform(all(body,'minhCuff')[i],1),transform(all(body,id)[0]))
   }
   const hand=forward(all(body,'minhGripL')[0])-forward(all(body,'minhGripR')[0])
   if(step)assert.ok(hand*(forward(r)-forward(l))<0)
 }
})

const castView={x:0,z:2,eye:1.6,focal:360,sees:()=>true}
async function castLibrary(...packs){
 const {installCast,castSource}=await import('./dist/cast.js')
 const geo={},memory={buffer:new ArrayBuffer(9100000)}
 for(const pack of packs){
   const bytes=new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz')))
   assert.throws(()=>installCast(bytes.subarray(0,-2),{}))
   installCast(bytes,geo)
   assert.throws(()=>installCast(bytes,geo))
 }
 for(const [offset,n,f,block] of Object.values(geo)){
   const start=castSource(memory,block)
   assert.equal(offset,block.byteOffset)
   assert.ok(start>=7500000+24*n)
   assert.ok(f>0&&block.byteLength===n*12+6*f)
   assert.deepEqual(new Uint8Array(memory.buffer,start,block.length),block)
 }
 return geo
}
test('Household close-ups keep wrists on props, never replace Minh or change occupancy and fall back as a unit',async()=>{
 const {dressCast}=await import('./dist/cast.js')
 const {worker}=await import('./dist/rig.js')
 const geo=await castLibrary('house')
 const actors=[],hands=[]
 for(const [i,id] of ['chef','bodyguard','steward'].entries()){
   const person=worker(actors,i-.8,0,i*.58,0,.94,1,i===1,id,i*.21)
   for(const k of [-1,1]){
     person.hold(k,[k*.241,.81,.523])
     hands.push(transform(actors.at(-1)))
   }
 }
 actors.push(['minhRadio',0,0,0,0,1,1,1,0])
 const original=structuredClone(actors)
 const close=dressCast(actors,geo,castView,3.1)
 assert.deepEqual(original,actors)
 assert.deepEqual(close.at(-1),actors.at(-1))
 const grips=close.filter(p=>p[0].startsWith('npcPalm'))
 assert.equal(grips.length,6)
 for(const [i,hand] of grips.entries()){
   coincident(transform(hand),hands[i])
   coincident(transform(close.filter(p=>p[0].startsWith('npcWrist'))[i],1),hands[i])
 }
 for(const name of ['Mai','Kien','Tam'])assert.equal(close.filter(p=>p[0]==='npcHead'+name).length,1)
 assert.equal(close.filter(p=>p[0]==='minhBoot').length,4)
 assert.deepEqual(dressCast(actors,{},castView,3),actors)
 assert.deepEqual(dressCast(actors,geo,{...castView,z:120},3.1),close)
 assert.ok(close.every(p=>p.slice(1).every(Number.isFinite)))
})

test('Twelve distinct watch faces follow the wearer across changes, supper and sleep, including the dog teams',async()=>{
 const {dressCast}=await import('./dist/cast.js')
 const {watchParty}=await import('./dist/watch-scene.js')
 const {roomActors}=await import('./dist/quarters.js')
 const {uniform,guards}=await import('./dist/watch.js')
 const geo=await castLibrary('house','watch')
 const seen=new Set(),asleep=new Set(),resting=new Set()
 const game=f.start(0,t)
 const camera={...castView,focal:12000}
 for(let minute=0;minute<8*60;minute+=8){
   const now=t+minute*60000,list=[],base=[]
   watchParty(list,game,17,now)
   const posts=list.filter(p=>p[0].startsWith('ranger'))
   for(const p of posts){
     seen.add(p.crew)
     assert.equal(p[0],uniform(p.crew))
   }
   const ids=dressCast(list,geo,camera,17).map(p=>p[0])
   for(const p of posts)assert.ok(ids.includes('npcHeadG'+p.crew))
   assert.equal(ids.filter(k=>k==='houndHead').length,6)
   assert.ok(!ids.includes('watchBadge'))
   roomActors(base,game,17,now,false,true)
   const rooms=dressCast(base,geo,camera,17)
   for(const p of base){
     if(!guards.includes(p.crew))continue
     if(p[0]==='dozing'){
       asleep.add(p.crew)
       assert.ok(rooms.some(q=>q[0]==='npcRestG'+p.crew))
     }else{
       resting.add(p.crew)
       assert.ok(rooms.some(q=>q[0]==='npcHeadG'+p.crew))
     }
   }
 }
 for(const ids of [seen,asleep,resting])assert.deepEqual(ids,new Set(guards))
 assert.equal((crewBoard(game,t).match(/class="watchFace"/g)||[]).length,12)
})
test('Close drone views keep all captains, five camps, their couriers and both oars in sync',async()=>{
 const {leaders}=await import('./dist/outpost-scene.js')
 const {dressCast}=await import('./dist/cast.js')
 const geo=await castLibrary('house','valley')
 const validate=(list,m)=>{
   const face=m.captain!=null?'M'+m.captain:'V'+m.hat.replace(/^(look|trail)/,'')
   const close=dressCast(list,geo,castView,3.6)
   assert.deepEqual(close.filter(([id])=>id.startsWith('npcHead')).map(q=>q[0]),['npcHead'+face])
   assert.ok(close.find(([id])=>id==='npcCoat'+m.coat.slice(4)))
   assert.ok(!close.some(([id])=>[m.face,m.hat,m.arm,m.cuff,m.coat].includes(id)))
   assert.ok(close.every(q=>q.slice(1).every(Number.isFinite)))
   const hands=close.filter(q=>q[0].startsWith('npcPalm'))
   assert.equal(hands.length,2)
   list.filter(q=>q[0]==='grip').forEach((q,j)=>{
     if(q.swing==null)assert.deepEqual(hands[j].slice(1,4),q.slice(1,4))
   })
   for(const q of list)if(q[0]===m.gun||q[0]==='raidOar')assert.ok(close.includes(q))
   assert.deepEqual(dressCast(list,geo,{...castView,z:350},3.6),close)
   assert.deepEqual(dressCast(list,{npcEyes:1},castView,1),list)
 }
 assert.equal(leaders.length,7)
 for(const member of [...leaders,...parties.flat()]){
   const list=[]
   drawScout({x:0,z:0,y:0,yaw:.21,s:2.4,member,step:.4,ready:true},(name,x,z,yaw,s,y=0,r=0,h=s,w=s)=>{
     const q=[name,x,y,z,yaw,w,h,s,r]
     list.push(q)
     return q
   })
   validate(list,member)
 }
 for(const [i,group] of parties.entries()){
   const boat=[]
   rowBoat(boat,{x:0,z:0},{a:.04,y:0},2325,i,true,false,group[1])
   validate(boat,group[1])
 }
})
test('All seven Red Scarf rigs retain skiff pivots, swimming strokes, rope grips and their detached fall',async()=>{
 const {crossingPose}=await import('./dist/river-raid.js')
 const {dressCast}=await import('./dist/cast.js')
 const geo=await castLibrary('house','hazards')
 for(const [j,look] of outfits.entries()){
   const [id,sleeve,s]=look
   const check=list=>{
     const copy=structuredClone(list)
     const r=dressCast(list,geo,castView,2.5)
     assert.deepEqual(list,copy)
     assert.deepEqual(dressCast(list,geo,{...castView,z:140},2.5),r)
     assert.deepEqual(dressCast(list,{npcEyes:1},castView,2.5),list)
     assert.ok(r.find(q=>q[0]==='npcHeadR'+j))
     assert.ok(r.every(q=>q.slice(1).every(Number.isFinite)&&![id,sleeve].includes(q[0])))
     const wrists=r.filter(q=>q[0].startsWith('npcPalm'))
     assert.equal(wrists.length,2)
     return wrists
   }
   for(const stage of ['boat','swim'])for(const phase of [0,1.5,3.9,5.3]){
     const list=[]
     crossingPose((id,x,z,a,s,y=0,r=0,h=s,w=s)=>list.push([id,x,y,z,a,w,h,s,r]),
       {x:0,z:0,y:0,a:.37,phase,stage,active:true,age:0,sink:0,off:0,emerge:0,hullX:0,hullZ:0},look)
     const hands=check(list)
     if(stage==='boat'){
       assert.deepEqual(hands.map(q=>q.slice(1,4)),list.filter(q=>q[0]==='raidOar').map(q=>q.slice(1,4)))
     }else assert.notEqual(hands[0][3],hands[1][3])
   }
   for(const roll of [-1.1,.82,-Math.PI/2]){
     const fall=roll===-Math.PI/2
     const list=[[id,0,0,0,0,s,s,s,fall?roll:0]]
     for(const k of [-1,1]){
       list.push(['boot',k*.16*s,.464*s,0,-Math.PI/2,s,s,s,fall?.98:.19*k])
       list.push([sleeve,k*.33*s,.79*s,0,-Math.PI/2,s,s,s,roll])
     }
     const hands=check(list)
     if(roll>0)assert.ok(Math.abs(hands[0][2]-s*(.79+.45*Math.sin(roll)+.041*Math.cos(roll)))<1e-6)
     if(!fall&&roll<0)assert.ok(hands[1][2]>.6*s)
   }
 }
})
test('Walkers reach in alternating poses and keep horde slots and adjacent characters intact at any distance',async()=>{
 const {dressCast}=await import('./dist/cast.js')
 const geo=await castLibrary('house','hazards','valley','range')
 const parts=Array.from({length:3},(_,n)=>[
   ['walker'+n,n,0,0,.45,1,1,1,.01],
   ['shoe',n-.13,.396,0,-1,1,1,1,.13],['shoe',n+.13,.396,0,-1,1,1,1,-.13]]).flat()
 const scout=['coatStorm',0,0,0,0,1,1,1,0]
 scout.kit=parties[4][1]
 const pose=t=>dressCast([scout,...parts],geo,castView,t)
 const still=pose(0)
 assert.equal(still.filter(q=>q[0].startsWith('npcHeadZ')).length,3)
 assert.equal(still.filter(q=>q[0]==='npcEyes').length,1)
 assert.equal(still.filter(q=>q[0]==='minhBoot').length,6)
 assert.equal(still.filter(q=>q[0].startsWith('npcPalm')&&q[0].endsWith('3')).length,6)
 assert.notDeepEqual(still.find(q=>q[0]==='npcPalmL3'),pose(.5).find(q=>q[0]==='npcPalmL3'))
 assert.equal(dressCast(parts,geo,{...castView,z:6},3).filter(q=>q[0].startsWith('npcHeadZ')).length,3)
 for(const view of [{...castView,z:9},null]){
   const distant=dressCast(parts,geo,view,3,12)
   assert.equal(distant.filter(q=>q[0].startsWith('npcLiteHeadZ')).length,3)
   assert.equal(distant.filter(q=>q[0]==='npcLiteBoot').length,6)
 }
})
test('Every close Blender part has a matching wide mesh before optional downloads complete',async()=>{
 const {castHands,dressCast}=await import('./dist/cast.js')
 const {worker}=await import('./dist/rig.js')
 const wide=await castLibrary('range'),full=await castLibrary('house','watch','valley','hazards')
 castHands(wide,null,true)
 const all={...wide,...full}
 for(const [name,[,,faces]] of Object.entries(full)){
   const lite=wide[name.replace(/^npc/,'npcLite')]
   assert.ok(lite&&lite[2]<faces,name)
 }
 const actors=[]
 for(const id of ['chef','steward','bodyguard']){
   const person=worker(actors,0,0,.23,0,.89,1,false,id,.47)
   for(const k of [-1,1])person.hold(k,[k*.28,.85,.29])
 }
 const first=dressCast(actors,all,castView,1)
 const light=dressCast(actors,wide,castView,1)
 for(const part of light)assert.ok(wide[part[0]],part[0])
 const canonical=parts=>parts.map(([id,...pose])=>[
   id.replace(/^npcLite/,'npc').replace(/^minh(Shin|Boot|Thigh)$/,'npc$1'),...pose])
 assert.deepEqual(canonical(light),canonical(first))
 assert.deepEqual(dressCast(actors,all,null,1,14),light)
 assert.deepEqual(dressCast(actors,all,null,1,86),first)
 assert.deepEqual(dressCast(actors,all,{...castView,z:100},1),light)
 assert.deepEqual(dressCast(actors,all,{...castView,z:33,focal:1790},1),first)
 const missing={...all}
 delete missing.npcCoatMai
 const partial=dressCast(actors,missing,castView,1)
 assert.ok(partial.some(q=>q[0]==='npcLiteHeadMai'))
 assert.ok(partial.some(q=>q[0]==='npcHeadKien'))
})

test('Tapping a Blender guard identifies the person on duty across a handover, including the feet and head on mobile',async()=>{
 const {crewTarget}=await import('./dist/eyes.js')
 const {watchParty}=await import('./dist/watch-scene.js')
 const {onWatch}=await import('./dist/watch.js')
 const g=f.start(0,t)
 for(const at of [t,t+4*HOUR]){
   const actors=[]
   watchParty(actors,g,0,at)
   for(const slot of [0,1,2,3,4,5]){
     const id=onWatch(g.guard,slot,at),p=actors.find(p=>p.crew===id)
     const cam=eyeCamera({x:p[1],z:p[3]+6},{yaw:0,pitch:0,zoom:1},390,780,false)
     for(const y of [.14,.78,1.38]){
       const [x,v]=cam.project(p[1],p[2]+y,p[3])
       assert.equal(crewTarget(cam,[p],x,v).id,id)
     }
     assert.equal(crewTarget(cam,[p],1,5),null)
   }
 }
})
test('radio meetings hand over at the platform or moving patrol and keep six slots covered through reload',async()=>{
 const {summon,visitors,dismiss,rallyState,walkingPose}=await import('./dist/rally.js')
 const {coverage,onWatch,partner,slotOf}=await import('./dist/watch.js')
 const {patrolPose}=await import('./dist/watch-scene.js')
 const {teaBreak}=await import('./dist/crew.js')
 const path=(_a,_b,x,z)=>[[x,z]]
 for(const id of [0,3,5]){
   const g=f.start(0,t),goal={x:.31,z:2.1,yaw:0,indoor:false}
   assert.ok(summon(g,id,t,goal,path))
   const q=g.guard.rally
   assert.equal(q.peer,partner(id))
   assert.equal(visitors(g.guard,q.at,goal).length,0)
   assert.equal(onWatch(g.guard,slotOf(id),q.swap-1),id)
   assert.equal(onWatch(g.guard,slotOf(id),q.swap),q.peer)
   assert.ok(!summon(g,6,t+4000,goal,path))
   assert.ok(!teaBreak(g,id,q.swap+3000))
   assert.equal(q.leave-q.inbound.end,45000)
   const old=q.until,arrive=q.inbound.end
   const restored=f.migrate(JSON.parse(JSON.stringify(g)),arrive)
   assert.deepEqual(visitors(restored.guard,arrive,goal),visitors(g.guard,arrive,goal))
   assert.equal(rallyState(restored.guard,id,arrive),'Đang chờ lệnh')
   assert.equal(visitors(g.guard,arrive+150,goal)[0].action,'signal')
   assert.ok(!dismiss(g,q.peer,arrive,path))
   assert.ok(dismiss(g,id,arrive+3000,path))
   assert.ok(!dismiss(g,id,arrive+3001,path))
   assert.ok(q.until<old)
   if(id===0)assert.ok(q.inbound.list.some(o=>o.p[2]===2.125))
   else for(const leg of [q.relieve,q.outbound]){
     const p=walkingPose(leg,leg.end),dog=patrolPose(g.guard,leg.end,id)
     assert.ok(Math.hypot(p.x-dog.x,p.z-dog.z)<.002)
   }
   for(let n=t;n<q.finish;n+=250){
     const w=coverage(g.guard,n)
     assert.equal(w.posts.length,4);assert.equal(w.patrols.length,2)
     for(const p of visitors(g.guard,n,goal)){
       assert.ok([p.x,p.y,p.z,p.a,p.step].every(Number.isFinite))
       assert.ok(![...w.posts,...w.patrols].includes(p.id))
     }
   }
   assert.equal(onWatch(g.guard,id,q.until),id)
   assert.deepEqual(visitors(g.guard,q.finish,goal),[])
 }
})

test('only available household members can answer, pass through the door and return on their own',async()=>{
 const {summon,visitors,callBlock}=await import('./dist/rally.js')
 const {orderDish}=await import('./dist/kitchen.js')
 const {orderSteward}=await import('./dist/steward.js')
 const path=(_a,_b,x,z)=>[[x,z]]
 const goal={indoor:true,x:.15,z:1,yaw:0}
 for(const id of [-1,22,8,2]){
   const g=f.start(0,t)
   assert.equal(summon(g,id,t,goal,path),false)
   assert.equal(g.guard.rally,undefined)
 }
 for(const id of [6,7,11,14]){
   const at=t+3600000,g=f.start(0,at)
   g.power.cut=true
   assert.ok(!summon(g,id,at,goal,path))
   g.power.cut=false
   assert.equal(callBlock(g,id,at),'')
   assert.ok(summon(g,id,at,goal,path))
   const q=g.guard.rally
   assert.ok(visitors(g.guard,q.inbound.end,goal)[0].indoor)
   if(id===14){
     g.estate={kitchen:{}}
     assert.equal(orderDish(g,18,q.inbound.end),false)
   }
   if(id===7)assert.ok(!orderSteward(g,{key:'fruit'},q.inbound.end))
   assert.equal(visitors(g.guard,q.finish,goal).length,0)
 }
})

test('finger taps use the front triangle in the same perspective, rotation and millimetres as the renderer',async()=>{
 const {fingerTarget}=await import('./dist/touch.js')
 const {eyeCamera}=await import('./dist/eyes.js')
 const g=f.start(0,t)
 const memory=new ArrayBuffer(42)
 new Int16Array(memory,0,18).set([-410,-430,0,0,0,0,410,-430,0,0,0,0,0,465,0,0,0,0])
 new Uint16Array(memory,36,3).set([0,1,2])
 const mesh=[0,3,1],geo={redBarn:mesh,npcHeadTam:mesh,stone:mesh}
 for(const [w,h,yaw] of [[390,780,0],[820,390,.7],[328,579,-1.1]]){
   const cam=eyeCamera({x:1.23,z:-.2},{yaw,pitch:.23,zoom:1.23},w,h,false)
   const place=(name,d)=>[name,cam.x-d*Math.sin(yaw)+.19,1.32,cam.z-d*Math.cos(yaw),yaw,.91,1.18,1,.19]
   const tam=place('npcHeadTam',4),barn=place('redBarn',8)
   tam.person=7
   const [u,v]=cam.project(...tam.slice(1,4))
   const tap=sets=>fingerTarget(cam,u,v,sets,geo,memory,()=>.7,g.guard,t)
   for(const sets of [[[tam],[barn]],[[barn,tam]]])assert.deepEqual(tap(sets).point,{key:'person',id:7})
   assert.equal(tap([[barn]]).point.key,'visitBarn')
   assert.equal(tap([[place('stone',2),tam,barn]]).point,null)
 }
})

test('touching a field, a pet, livestock, tower, pack or machine targets the right group and does not spend stock',async()=>{
 const {touched}=await import('./dist/touch.js')
 const {watchParty,gunMounts}=await import('./dist/watch-scene.js')
 const {towers}=await import('./dist/defense.js')
 const {onWatch,sentries,handlers}=await import('./dist/watch.js')
 const g=f.start(0,t),before=structuredClone(g.inv)
 const action=p=>touched(p,[0,0,0],g.guard,t)
 assert.equal(action(['pupHead']).key,'dog')
 assert.equal(action(['catBody']).key,'pet')
 assert.equal(action(['mixer']).key,'station-2')
 assert.equal(action(['oven']).key,'station-1')
 assert.equal(action(['ammoCase']).key,'armory')
 assert.deepEqual(action(Object.assign(['sprout'],{bed:8})),{key:'plot',id:8})
 for(const [id,name] of [[0,'pulletBody'],[1,'dairyHead'],[4,'duckHead']])assert.deepEqual(action([name]),{key:'herd',id})
 const poses=[]
 watchParty(poses,g,1,t)
 for(const [i,p] of towers.entries()){
   assert.deepEqual(action(['watchRoof',p.x,3,p.z]),{key:'person',id:onWatch(g.guard,sentries[i],t)})
   assert.equal(action(['hillMount',gunMounts[i].x,1,gunMounts[i].z]).id,i)
 }
 const leads=poses.filter(p=>p[0]==='houndHead').map(p=>action(p).id)
 assert.deepEqual(leads,handlers.flatMap(i=>Array(3).fill(onWatch(g.guard,i,t))))
 assert.deepEqual(g.inv,before)
})

test('meeting orders stay with the arriving guard, hold real cover, then reconnect a moving patrol',async()=>{
 const {summon,assignHere,visitors,fieldOrder,walkingPose,dismiss}=await import('./dist/rally.js')
 const {reportText}=await import('./dist/intercom.js')
 const {coverage,onWatch}=await import('./dist/watch.js')
 const {patrolPose}=await import('./dist/watch-scene.js')
 const path=(_a,_b,x,z)=>[[x,z]],goal={x:.31,z:2.1,yaw:.33}
 const g=f.start(0,t)
 assert.ok(summon(g,3,t,goal,path))
 const q=g.guard.rally,at=q.inbound.end+100
 assert.equal(fieldOrder(g,3,at),'post')
 assert.equal(assignHere(g,3,q.inbound.end-1,'post',path),false)
 assert.equal(assignHere(g,q.peer,at,'post',path),false)
 assert.equal(assignHere(g,3,at,'post',path),true)
 assert.equal(assignHere(g,3,at+100,'post',path),false)
 assert.equal(q.leave-at,180000)
 assert.match(reportText(g,3,at,true),/Thưa lão đại, 4 chòi.*2 đội/)
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),at+5000)
 const scan=visitors(copy.guard,at+5000,goal)[0]
 assert.equal(scan.action,'scan');assert.equal(scan.lift,1)
 assert.ok(dismiss(copy,3,at+7000,path))
 for(const game of [g,copy]){
   const b=game.guard,leg=b.rally.outbound
   assert.equal(onWatch(b,3,leg.end-1),q.peer)
   assert.equal(onWatch(b,3,leg.end),3)
   assert.equal(coverage(b,leg.end-1).patrols.length,2)
   const dog=patrolPose(b,leg.end,3),person=walkingPose(leg,leg.end)
   assert.ok(Math.hypot(dog.x-person.x,dog.z-person.z)<.002)
 }
})

test('Kiên starts following on foot at the meeting point, without returning to the patrol first',async()=>{
 const {summon,assignHere,visitors,fieldOrder}=await import('./dist/rally.js')
 const {escortStep,accompanying}=await import('./dist/household.js')
 const path=(_a,_b,x,z)=>[[x,z]],goal={x:0,z:2.1,yaw:0}
 for(const indoor of [true,false]){
   const g=f.start(0,t)
   assert.ok(summon(g,6,t,{...goal,indoor},path))
   const at=g.guard.rally.inbound.end+100
   const p=visitors(g.guard,at,goal)[0]
   if(indoor){assert.equal(fieldOrder(g,6,at),undefined);continue}
   assert.ok(assignHere(g,6,at,'follow',path))
   assert.equal(accompanying(g.guard),true)
   assert.equal(visitors(g.guard,at,goal).length,0)
   const e=escortStep(g.guard,goal,at,.01,()=>[])
   assert.ok(Math.hypot(e.x-p.x,e.z-p.z)<.01)
 }
})

test('dog training holds a continuous position through five cues, cancellation, reload and a raid',async()=>{
 const {activeOrder,walked,coverage}=await import('./dist/watch.js')
 const {patrolPose,dogPose,watchParty}=await import('./dist/watch-scene.js')
 const {tickGuard}=await import('./dist/defense.js')
 const {callBlock}=await import('./dist/rally.js')
 for(const slot of [3,5]){
   const g=f.start(0,t),b=g.guard
   // Replay a saved drill rather than issuing a new personal order.
   let startAt=t
   while(!patrolPose(b,startAt,slot).walking)startAt+=100
   b.focus={[slot]:{start:t,begin:startAt,until:startAt+15000,drill:true}}
   const {begin,until}=activeOrder(b,slot,t)
   assert.ok(callBlock(g,slot,begin))
   assert.equal(until-begin,15000)
   const start=patrolPose(b,begin,slot)
   const copy=JSON.parse(JSON.stringify(g))
   for(const [i,action] of ['whistle','sit','scent','fan','gather'].entries()){
     const at=begin+i*3000+1300,p=patrolPose(copy.guard,at,slot)
     assert.equal(p.action,action)
     assert.equal(p.d,start.d)
     assert.equal(p.walking,false)
     const dogs=[0,1,2].map(i=>dogPose(p,i))
     if(i===1)assert.ok(dogs.every(p=>p.sit===1))
     if(i===2)assert.ok(dogs[2].scent===1&&dogs[1].scent===0)
     const drawn=[]
     watchParty(drawn,copy,at/1000,at)
     assert.equal(drawn.filter(p=>p[0]==='lead').length,12)
     assert.equal(coverage(copy.guard,at).patrols.length,2)
   }
   assert.equal(walked(b,until+123,slot),walked(b,begin,slot)+123)
   b.routes[slot]-=15000
   b.focus[slot]={start:until+234,until:until+180234}
   assert.equal(walked(b,until+1234,slot),walked(copy.guard,until+234,slot)+1320)
   const raid=structuredClone(copy)
   raid.guard.next=begin+5000
   tickGuard(raid,raid.guard.next,()=>.3)
   assert.ok(raid.guard.raid)
   assert.equal(activeOrder(raid.guard,slot,begin+5001),null)
   assert.equal(walked(raid.guard,begin+5200,slot),walked(copy.guard,begin,slot)+200)
   const pausedAt=walked(copy.guard,begin+3980,slot)
   const {stopDrill}=await import('./dist/watch.js')
   stopDrill(copy.guard,slot,begin+3980)
   assert.equal(walked(copy.guard,begin+4700,slot),pausedAt+720)
 }
})
test('tower check uses binoculars, writes, turns and signals without firing or taking the post offline',async()=>{
 const {towerPose,watchParty}=await import('./dist/watch-scene.js')
 const {coverage}=await import('./dist/watch.js')
 const g=f.start(0,t),before=g.guard.armory.watch
 g.guard.focus={0:{start:t,begin:t,until:t+15000,drill:true}}
 for(const [i,action] of ['listen','scan','notes','signal','watch'].entries()){
   const at=t+1250+3000*i
   assert.equal(towerPose(g.guard,0,at).action,action)
   const drawn=[]
   watchParty(drawn,g,at/1000,at)
   if(i===1)assert.ok(drawn.some(p=>p[0]==='binoculars'))
   if(i===2)assert.ok(drawn.some(p=>p[0]==='page'))
   if(i===3){
     const [,x,,z,a]=drawn.find(p=>p.crew===0)
     assert.ok(Math.abs(Math.atan2(-x,-z)-a)<1e-4)
   }
   assert.equal(coverage(g.guard,at).posts.length,4)
 }
 assert.equal(g.guard.armory.watch,before)
})

test('Dense Minh keeps the light parts, joints and silhouette, and falls back until it loads',async()=>{
 const {sculptMinh}=await import('./dist/minh-view.js')
 const {installCast}=await import('./dist/cast.js')
 const spec=JSON.parse(fs.readFileSync('dist/models.json')),light=gunzipSync(fs.readFileSync('dist/village.bin.gz'))
 const ids=['farmer','torso','sleeve','angler','seated','minhPack','minhCuff','minhGripR','minhGripL','minhThigh','minhShin','minhBoot','minhHem','minhRadio']
 const pose=ids.map((id,i)=>[id,i,0,0,0,1,1,1,0]),geo={}
 assert.equal(sculptMinh(pose,geo),pose)
 installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/minh-cast.bin.gz'))),geo)
 const close=sculptMinh([...pose,['grip',0,0,0,0,1,1,1,0]],geo)
 assert.equal(close.at(-1)[0],'grip')
 const box=(data,p,n)=>[0,2,4].flatMap(k=>{
   const v=Array.from({length:n},(_,i)=>data.readInt16LE(p+12*i+k)/1000)
   return [Math.min(...v),Math.max(...v)]
 })
 ids.forEach((id,i)=>{
   const [,p,n]=spec.find(m=>m[0]===id),dense=geo[close[i][0]]
   assert.ok(dense,id)
   assert.deepEqual(close[i].slice(1),pose[i].slice(1))
   const a=box(light,p,n),b=box(Buffer.from(dense[3]),0,dense[1])
   a.forEach((v,k)=>assert.ok(Math.abs(v-b[k])<.035,id+' '+k+' '+v+' '+b[k]))
 })
})
test('The men stand taller than Mai, on the move and at work',async()=>{
 const {walkingStaff}=await import('./dist/household.js'),{teamMember}=await import('./dist/watch-scene.js')
 const size=(armed,chef)=>{const out=[];walkingStaff(out,{x:0,z:0,a:0,step:0},armed,0,chef);return out.find(p=>/^(chef|steward|bodyguard)$/.test(p[0]))[6]}
 const mai=size(false,true),tam=size(false,false),kien=size(true,false)
 const out=[];teamMember(out,0,{x:0,z:0,a:0,step:0,action:'walk'},0,0,0)
 const guard=out.find(p=>p[0].startsWith('ranger'))[6]
 assert.ok(kien>tam&&tam>guard&&guard>mai,[kien,tam,guard,mai].join())
})
test('Clay household keeps every hand on its job while the spine bends and eyes blink',async()=>{
 const {installCast,installClay,installGear,clayCast,dressCast}=await import('./dist/cast.js')
 const {stewardActor,walkingStaff}=await import('./dist/household.js')
 const geo={}
 for(const pack of ['house','minh','clay','gear'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 const people=[out=>stewardActor(out,{key:'sow',id:0,x:1,z:2,a:.7},3.3),
  out=>stewardActor(out,{key:'fruit',id:0,x:1,z:2,a:-2},3.3),
  out=>stewardActor(out,{x:1,z:2,a:.7,step:.8},3.3),
  out=>walkingStaff(out,{x:1,z:2,a:3,step:0,action:'scan',lift:1},true,3.3),
  out=>walkingStaff(out,{x:1,z:2,a:3,step:0},false,3.3,true)]
 const eyes={x:1.4,z:3.6,eye:1.63,focal:900}
 const grips=list=>list.filter(p=>/Palm/.test(p[0])).map(p=>p.slice(1,4).map(v=>+v.toFixed(3)))
 assert.equal(clayCast(dressCast([['stone',0,0,0]],geo,eyes,1)).length,1)
 for(const pose of people){
  const list=[];pose(list)
  const still=dressCast(list,geo,eyes,3.3),alive=dressCast(list,geo,eyes,3.3,0,true)
  assert.ok(still.every(p=>!p.pitch))
  // Carried tools own their hands. Only an idle arm may drift with the body.
  if(list.some(p=>p[0]==='grip'&&p.swing==null))assert.deepEqual(grips(alive),grips(still))
  const body=alive.find(p=>p[0].startsWith('npcCoat')),head=alive.find(p=>p[0].startsWith('npcHead'))
  assert.ok(Math.abs(body.pitch)<.4&&Math.abs(head.pitch)<.9&&Math.abs(head[8])<.2)
  const neck=Math.hypot(head[1]-body[1],head[2]-body[2],head[3]-body[3])/body[6]
  assert.ok(Math.abs(neck-1.408)<.02,'neck '+neck)
  assert.ok(alive.flat().every(v=>typeof v!=='number'||Number.isFinite(v)))
 }
 installClay(geo)
 installGear(geo)
 let blinked=0
 for(const pose of people)for(let t=0;t<9;t+=.03){
  const list=[];pose(list)
  const clay=clayCast(dressCast(list,geo,eyes,t,0,true))
  assert.ok(clay.every(p=>p[0]!=='npcEyes'&&p[0]!=='seatedLegs'&&(!p[0].startsWith('npc')||geo[p[0]])),clay.map(p=>p[0]).join())
  assert.equal(clay.filter(p=>p[0].startsWith('npcClayHead')).length,1)
  assert.equal(clay.filter(p=>p[0].startsWith('npcClayPalm')).length,2)
  blinked+=clay.some(p=>p[0].startsWith('npcClayLids'))
 }
 assert.ok(blinked>20&&blinked<200,'blinks '+blinked)
})

test('All twelve guards wear their own clay head, lids, sleeves and matching kit',async()=>{
 const {installCast,installClay,installGear,clayCast,dressCast}=await import('./dist/cast.js')
 const {teamMember}=await import('./dist/watch-scene.js')
 const geo={}
 for(const pack of ['house','watch','minh','clay','gear','crew'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 installClay(geo);installGear(geo)
 const eyes={x:1.4,z:3.6,eye:1.63,focal:900}
 for(const id of [0,1,2,3,4,5,8,9,10,11,12,13]){
  let blinked=0
  const handler=[3,5,11,13].includes(id)
  for(let t=0;t<9;t+=.04){
   const list=[]
   teamMember(list,id,{x:1,z:2,a:.6,step:0,action:'walk',lift:0,wave:0,sign:1,lit:true},.02,0,t)
   assert.ok(list.flat().every(v=>typeof v!=='number'||Number.isFinite(v)))
   const clay=clayCast(dressCast(list,geo,eyes,t,0,true)),ids=clay.map(p=>p[0])
   assert.ok(ids.every(n=>!n.startsWith('npc')||geo[n]),ids.join())
   assert.ok(ids.includes('npcClayHeadG'+id),ids.join())
   assert.equal(ids.filter(n=>n.startsWith('npcClayPalm')).length,2)
   assert.equal(ids.includes('npcGearHolster')&&ids.includes('npcGearCrossbelt')&&ids.includes('npcGearTorch'),handler,ids.join())
   assert.equal(ids.includes('npcGearRifle'),!handler)
   blinked+=ids.includes('npcClayLidsG'+id)
  }
  assert.ok(blinked>1&&blinked<100,id+' blinks '+blinked)
  assert.ok(geo['npcClayRestG'+id])
 }
})

test('Bap, Miso and the patrol hounds swap to clay with every joint in place',async()=>{
 const {installCast,installGear,clayCast}=await import('./dist/cast.js')
 const {companions}=await import('./dist/rig.js')
 const {watchParty}=await import('./dist/watch-scene.js')
 const geo={},{hypot,sin,cos}=Math
 installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/pets-cast.bin.gz'))),geo)
 installGear(geo)
 const old=/^(pup(Head|Body|Paw|Tail)|cat(Head|Nap|Body|Paw|Tail)|hound(Head|Leg|Tail)?)$/
 let sat=0,stood=0,last
 for(let t=0;t<32;t+=.05){
  const list=[];companions(list,false,'',t)
  const clay=clayCast(list),body=clay.find(p=>p[0]==='npcClayPetPupBody')
  assert.ok(clay.every(p=>!old.test(p[0])&&(!p[0].startsWith('npc')||geo[p[0]])))
  const bow=-(body.pitch||0),head=clay.find(p=>p[0]==='npcClayPetPupHead')
  if(bow>.29)sat++;if(!bow)stood++
  // No jump between standing and sitting.
  if(last)assert.ok(Math.abs(bow-last[0])<.05&&Math.abs(head[2]-last[1])<.06)
  last=[bow,head[2]]
  assert.ok(hypot(body[1]-head[1],body[3]-head[3])<.45)
 }
 assert.ok(sat>40&&stood>40,sat+' '+stood)
 const at=Date.UTC(2026,0,5,3),game=f.start(0,at)
 for(let t=0;t<40;t+=.5){
  const list=[];watchParty(list,game,t,at+t*1000)
  const clay=clayCast(list),heads=clay.filter(p=>p[0]==='npcClayPetHoundHead'),necks=clay.filter(p=>p[0]==='npcClayPetHoundNeck')
  assert.equal(heads.length,6);assert.equal(necks.length,6)
  // Each neck ends at its head, and each lead at the middle of a neck.
  const end=(p,u)=>{const l=p[5]*u;return [p[1]+l*cos(p[8])*cos(p[4]),p[2]+l*sin(p[8]),p[3]-l*cos(p[8])*sin(p[4])]}
  const gap=(a,b)=>hypot(...a.map((v,i)=>v-b[i]))
  necks.forEach((n,i)=>assert.ok(gap(end(n,.217),heads[i].slice(1,4))<.002))
  const leads=clay.filter(p=>p[0]==='lead').filter((_,i)=>i%2)
  for(const l of leads)assert.ok(Math.min(...necks.map(n=>gap(end(n,.1085),end(l,1))))<.002)
 }
})

test('Captains, the five groups, Red Scarves and walkers all wear clay from head to hand',async()=>{
 const {installCast,installClay,installGear,clayCast,dressCast}=await import('./dist/cast.js')
 const {drawScout}=await import('./dist/scouts.js')
 const {parties}=await import('./dist/camp-people.js')
 const {leaders}=await import('./dist/outpost-scene.js')
 const geo={}
 for(const pack of ['house','valley','hazards','minh','folk','foes','gear'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 installClay(geo);installGear(geo)
 const eyes={x:1.4,z:3.6,eye:1.63,focal:900}
 const dress=(list,t)=>{
  const clay=clayCast(dressCast(list,geo,eyes,t,0,true))
  for(const q of clay){
   assert.ok([...q.slice(1),q.pitch??0].every(Number.isFinite),q.join())
   assert.ok(!q[0].startsWith('npc')||geo[q[0]],q[0])
  }
  return clay.map(q=>q[0])
 }
 const acts=[{phase:'stand'},{phase:'work',prop:'hammer'},{phase:'work',prop:'binoculars'},{phase:'work',prop:'medkit',type:'medic'},
  {phase:'work',prop:'lantern'},{phase:'work',prop:'trailRadio'},{phase:'work',prop:'novel'},{phase:'out',step:.8},{duty:2},{wounded:true},{aim:1,ready:true}]
 for(const member of [...parties.flat(),...leaders])for(const act of acts)for(let t=0;t<5;t+=.9){
  const list=[]
  drawScout({x:1,z:2,y:.1,yaw:.4,s:t,member,...act},(name,x,z,a=0,s=1,y=0,r=0,h=s,d=s)=>{const q=[name,x,y,z,a,s,h,d,r];list.push(q);return q})
  const ids=dress(list,t),key=member.captain!=null?'M'+member.captain:'V'+member.hat.replace(/^(look|trail)/,'')
  assert.equal(ids.filter(n=>n==='npcClayHead'+key).length,1,member.name+' '+key)
  assert.ok(ids.includes('npcClay'+member.coat.replace('coat','Coat')))
  assert.equal(ids.filter(n=>/^npcClayPalm[LR][0-2]$/.test(n)).length,2,member.name)
  assert.equal(ids.filter(n=>n==='npcGearStrap').length,member.gun?1:0,member.name+JSON.stringify(act)+ids.join())
  assert.ok(!ids.some(n=>/^(gun|hammer|medkit|lantern|trailRadio)/.test(n)))
 }
 const foes=['raider','intruder0','intruder1','intruder2','intruder3','intruder4','intruder5','walker0','walker1','walker2']
 for(const [k,id] of foes.entries())for(let t=0;t<8;t+=.5){
  const list=[[id,1,.1,2,.3,.83,.83,.83,.03]],key=(k<7?'R'+k:'Z'+(k-7))
  for(const side of [-1,1])list.push([k<7?'boot':'shoe',1+.13*side,.45,2,.3,.83,.83,.83,.2*side])
  if(k<7)for(const side of [-1,1])list.push([k?'sleeveRaid'+(k-1):'climbArm',1+.24*side,.65,2,.3,.83,.83,.83,-1])
  const ids=dress(list,t)
  assert.ok(ids.includes('npcClayHead'+key)&&ids.includes('npcClayCoat'+key),ids.join())
  assert.equal(ids.filter(n=>n.startsWith('npcClayPalm')).length,2)
 }
})

test('Walkers keep the planted sole on the ground, lift the other foot and rock their hips',async()=>{
 const {installCast,dressCast}=await import('./dist/cast.js')
 const {walkingStaff}=await import('./dist/household.js')
 const geo={}
 installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/house-cast.bin.gz'))),geo)
 const eyes={x:1.4,z:3.6,eye:1.63,focal:900}
 const frame=(t,step)=>{
  const list=[];walkingStaff(list,{x:1,z:2,a:.6,step,action:'walk',lift:1},true,t)
  const out=dressCast(list,geo,eyes,t,0,true),h=out.find(p=>p[0]==='npcCoatKien')[6]
  return {h,feet:out.filter(p=>p[0]==='minhBoot'),body:out.find(p=>p[0]==='npcCoatKien')}
 }
 const rest=frame(0,0).feet,ground=rest[0][2]<rest[1][2]?rest[0]:rest[1]
 let high=0,low=1,top=-1
 for(let t=.02;t<6;t+=.02){
  const {feet,body,h}=frame(t,Math.sin(6.2*t))
  if(t<1)continue
  const ankle=feet.map(p=>p[2]-ground[2]).sort((a,b)=>a-b)
  assert.ok(Math.abs(ankle[0])<.004*h,'planted '+ankle[0].toFixed(3)+' at '+t.toFixed(2))
  high=Math.max(high,ankle[1]);low=Math.min(low,body[2]);top=Math.max(top,body[2])
 }
 assert.ok(high>.05&&high<.3,'lift '+high)
 assert.ok(top-low>.02&&top-low<.08,'hips '+(top-low))
 // Crossing the yard, each planted sole stays where it landed at any pace.
 for(const speed of [.5,.9,1.3]){
  let before,slides=[]
  for(let t=20;t<26;t+=1/60){
   const z=2+speed*(t-20),list=[];walkingStaff(list,{x:1,z,a:0,step:Math.sin(9*t),action:'walk',lift:1},true,t)
   const feet=dressCast(list,geo,{...eyes,z:z+1.6},t,0,true).filter(p=>p[0]==='minhBoot'),floor=Math.min(...feet.map(p=>p[2]))
   if(t>21)slides.push(Math.min(...feet.map((p,i)=>p[2]-floor<.03?Math.abs(p[3]-before[i][3])*60:9)))
   before=feet
  }
  slides.sort((a,b)=>a-b)
  assert.ok(slides[Math.floor(slides.length*.8)]<.04*speed+.01,speed+' slides '+slides[Math.floor(slides.length*.8)])
 }
 // Standing still, the gait fades and both soles settle.
 let still
 for(let t=46;t<48;t+=.05)still=frame(t,0)
 assert.ok(still.feet.every(p=>Math.abs(p[2]-ground[2])<.02))
})

test('Jobs run through key poses without a jump, and the back bends before an arm would stretch',async()=>{
 const {installCast,dressCast}=await import('./dist/cast.js')
 const {stewardActor}=await import('./dist/household.js')
 const {keyed}=await import('./dist/rig.js')
 const rows=[[0,0,5],[.5,1,5],[.8,3,5]]
 for(const [at,v] of rows)assert.ok(Math.abs(keyed(at+4,1,rows)[0]-v)<1e-6)
 for(let t=0;t<1;t+=.01){const [v,w]=keyed(t,1,rows);assert.ok(v>-.001&&v<3.001&&w===5)}
 const geo={}
 installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/house-cast.bin.gz'))),geo)
 const eyes={x:1.4,z:3.6,eye:1.63,focal:900},jobs=[['sow',0],['water',0],['reap',0],['fruit',0],['feed',0],['feed',1],['feed',2],
  ['collect',0],['collect',1],['collect',3],['collect',5],['butcher',2],['incubate',0]]
 for(const [n,[key,id]] of jobs.entries()){
  let before,deep=0
  for(let t=0;t<2.9;t+=1/60){
   const list=[];stewardActor(list,{key,id,x:1+4*n,z:2,a:.6,food:1,age:t,left:2.9-t},t)
   const out=dressCast(list,geo,{...eyes,x:1.4+4*n},t+20,0,true),palms=out.filter(p=>p[0].includes('Palm'))
   for(const p of out)if(/^npc(Arm|Wrist)/.test(p[0]))assert.ok(p[5]<.325,key+id+' arm '+p[5].toFixed(3)+' at '+t.toFixed(2))
   if(before)palms.forEach((p,i)=>{const v=Math.hypot(...[1,2,3].map(k=>p[k]-before[i][k]))*60;assert.ok(v<6.5,key+id+' speed '+v)})
   before=palms
   deep=Math.max(deep,out.find(p=>p[0].startsWith('npcCoat')).pitch)
  }
  assert.ok(deep>.05&&deep<1,key+id+' bow '+deep)
 }
})

test('Tâm steps up on a bed to work it, turns gradually and stays level on the yard path',async()=>{
 const {bedStep,bedCenter}=await import('./dist/steward.js')
 for(let i=0;i<12;i++){const [x,z]=bedCenter(i);assert.ok(bedStep(x-Math.sign(x)*.702,z)>.15)}
 for(const [x,z] of [[.34,-1.56],[.34,.4],[.34,5.9],[-4.75,-1.42]])assert.ok(bedStep(x,z)<.001,x+','+z)
})

test('Walkers near or far, wandering, chasing or feeding are all sculpted, varied and light from afar',async()=>{
 const {installCast,installClay,clayCast,dressCast}=await import('./dist/cast.js')
 const geo={}
 for(const pack of ['range','house','hazards','minh','foes'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 installClay(geo)
 for(const far of [3,60]){
  const faces=new Set()
  for(let who=0;who<36;who++)for(const mode of ['idle','sprint','feed'])for(const t of [3,3.1,3.2]){
   const list=[Object.assign(['walker'+who%3,0,0,0,.4,.87,.87,.87,0],{who,mode})]
   if(mode!=='feed')for(const k of [-1,1])list.push(['shoe',.12*k,.34,0,-1.17,.87,.87,.87,k*.2*Math.sin(t*9)])
   const out=clayCast(dressCast(list,geo,{x:0,z:far,eye:1.2,focal:900},t,0,true))
   const head=out.find(p=>/Head/.test(p[0])),body=out.filter(p=>/Head|Coat|Arm|Wrist/.test(p[0]))
   assert.ok(body.every(p=>p[0].startsWith('npcClay')&&geo[p[0]]),body.map(p=>p[0]).join())
   assert.ok(out.flat().every(v=>typeof v!=='number'||Number.isFinite(v)))
   assert.equal(out.filter(p=>/Palm/.test(p[0])).length,2)
   if(far>50)assert.ok(body.reduce((n,p)=>n+geo[p[0]][2],0)<2600,'heavy')
   faces.add(head[0]+out.find(p=>/Coat/.test(p[0]))[0])
  }
  assert.ok(faces.size>=18,'only '+faces.size+' looks')
 }
})
test('The household and the guards stay sculpted when seen from far away',async()=>{
 const {installCast,installClay,clayCast,dressCast}=await import('./dist/cast.js')
 const {walkingStaff}=await import('./dist/household.js'),{teamMember}=await import('./dist/watch-scene.js')
 const geo={}
 for(const pack of ['range','house','watch','minh','clay','crew'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 installClay(geo)
 const people=[out=>walkingStaff(out,{x:0,z:0,a:.3,step:.2},true,1),out=>walkingStaff(out,{x:0,z:0,a:.3,step:.2},false,1),out=>walkingStaff(out,{x:0,z:0,a:.3,step:.2},false,1,true),
  ...[0,1,2,3,8,13].map(id=>out=>teamMember(out,id,{x:0,z:0,a:.3,step:0,action:'walk',lift:0,wave:0,sign:1},.02,0,1))]
 for(const make of people){
  const list=[];make(list)
  const body=clayCast(dressCast(list,geo,{x:0,z:60,eye:1.2,focal:900},1,0,true)).filter(p=>/Head|Coat|Arm|Wrist|Eyes/.test(p[0]))
  assert.ok(body.length>=6&&body.every(p=>p[0].startsWith('npcClayLite')&&geo[p[0]]),body.map(p=>p[0]).join())
 }
})
test('Animals and walkers outside keep to open ground and never jump',async()=>{
 const {openGround}=await import('./dist/roam.js'),wild=createWildlife(),last=new Map()
 for(let t=500;t<620;t+=.25){
  const count={}
  for(const p of wild.sample(t)){
   if(!/^wild/.test(p[0]))continue
   const kind=p[0].replace(/[0-9]|Feed/g,''),id=p.who??kind+(count[kind]=(count[kind]??0)+1),q=last.get(id)
   assert.ok(openGround(p[1],p[3]),p[0]+' inside a wall or water at '+p[1]+','+p[3])
   if(q)assert.ok(Math.hypot(p[1]-q[1],p[3]-q[3])<1.5,id+' jumps')
   last.set(id,p)
  }
 }
})
test('A climber hangs by at least one fist, pulls in surges and keeps every part of the rig',async()=>{
 const {installCast,dressCast}=await import('./dist/cast.js')
 const geo={}
 for(const pack of ['house','hazards'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 const rate=.42*.85/(2*Math.PI) // metres of rope per radian
 let before,slides=[]
 for(let c=0;c<20;c+=.05){
  const y=c*rate+.0055*66*rate*Math.sin(2*c),s=.85,list=[Object.assign(['raider',0,y,0,0,s,s,s,0],{climb:c})]
  for(const k of [-1,1])list.push(['boot',.13*k,y+.39,0,-1.57,s,s,s,0])
  for(const k of [-1,1])list.push(['climbArm',.28*k,y+.67,0,-1.57,s,s,s,.6])
  const out=dressCast(list,geo,{x:1,z:2.5,eye:y+1,focal:900},c,0,true),palms=out.filter(p=>p[0].includes('Palm'))
  assert.equal(palms.length,2);assert.equal(out.filter(p=>/Boot$/.test(p[0])).length,2)
  assert.ok(!out.some(p=>['climbArm','boot','raider'].includes(p[0])))
  assert.ok(out.flat().every(v=>typeof v!=='number'||Number.isFinite(v)))
  if(before)slides.push(Math.min(...palms.map((p,i)=>Math.hypot(...[1,2,3].map(k=>p[k]-before[i][k])))))
  before=palms
 }
 assert.ok(Math.max(...slides)<.012,'grip slides '+Math.max(...slides))
})

test('Slung rifles ride on the torso and carried tools stay inside the fists',async()=>{
 const {installCast,installClay,installGear,clayCast,dressCast}=await import('./dist/cast.js')
 const {walkingStaff,stewardActor}=await import('./dist/household.js')
 const geo={}
 for(const pack of ['house','minh','clay','gear'])installCast(new Uint8Array(gunzipSync(fs.readFileSync('dist/'+pack+'-cast.bin.gz'))),geo)
 installClay(geo);installGear(geo)
 const eyes={x:1.4,z:3.6,eye:1.63,focal:900},{sin,cos,hypot}=Math
 // Same order as the vertex shader: pitch, roll, yaw.
 const at=([,x,y,z,a,sx,sy,sz,r],pitch,[u,v,w])=>{
  u*=sx;v*=sy;w*=sz;[v,w]=[v*cos(pitch)-w*sin(pitch),v*sin(pitch)+w*cos(pitch)]
  ;[u,v]=[u*cos(r)-v*sin(r),u*sin(r)+v*cos(r)]
  return [x+u*cos(a)+w*sin(a),y+v,z-u*sin(a)+w*cos(a)]
 }
 const apart=(p,q)=>hypot(...p.map((v,i)=>v-q[i]))
 const dress=(pose,t)=>{const list=[];pose(list,t);return clayCast(dressCast(list,geo,eyes,t,0,true))}
 const part=(list,id)=>{const q=list.find(p=>p[0]===id);assert.ok(q,id+' in '+list.map(p=>p[0]).join());return q}
 // The rifle lies across the chest and keeps to the torso while hands come and go.
 const gaps=[]
 for(const action of ['walk','notes','scan','stretch'])for(let t=0;t<6;t+=.17){
  const list=dress(out=>walkingStaff(out,{x:1,z:2,a:.6,step:action==='walk'?sin(7*t):0,action,lift:1},true,t),t)
  const body=part(list,'npcClayCoatKien'),gun=part(list,'npcGearRifle')
  gaps.push(apart(at(gun,gun.pitch??0,[0,0,0]),at(body,body.pitch,action==='walk'?[-.165,.90,.235]:[-.145,.77,.25])))
 }
 assert.ok(Math.max(...gaps)<.08,'rifle off the chest '+Math.max(...gaps))
 const reaches=(pose,id,points,limit)=>{
  for(let t=0;t<4;t+=.23){
   const list=dress(pose,t),item=part(list,id)
   for(const [hand,point] of Object.entries(points)){
    const palm=list.find(p=>p[0].startsWith('npcClayPalm'+hand))
    const gap=apart(palm.slice(1,4),at(item,item.pitch??0,point))
    assert.ok(gap<limit,id+' '+hand+' '+gap)
   }
  }
 }
 const guard=action=>(out,t)=>walkingStaff(out,{x:1,z:2,a:.6,step:0,action,lift:1},true,t)
 const tam=key=>(out,t)=>stewardActor(out,{key,id:0,x:1,z:2,a:.6},t)
 reaches((out,t)=>walkingStaff(out,{x:1,z:2,a:.6,step:sin(7*t),action:'walk',lift:1},true,t),'npcGearRifle',{R:[-.005,-.055,0],L:[.19,-.005,0]},.05)
 reaches(guard('alert'),'npcGearRifle',{R:[-.005,-.055,0],L:[.19,-.005,0]},.05)
 reaches(guard('notes'),'npcGearLog',{R:[.03,0,-.04]},.05)
 reaches(guard('notes'),'npcGearPencil',{L:[0,0,0]},.01)
 reaches(guard('scan'),'npcGearBinoculars',{L:[.19,0,-.12],R:[-.19,0,-.12]},.13)
 reaches(tam('water'),'npcGearCan',{L:[.05,.235,0],R:[-.17,0,0]},.05)
 reaches(tam('sow'),'npcGearPail',{L:[0,.345,0]},.02)
})
import {paving,onPaving,quay,plateau,rearWall,penGate,house as homePlan,store as storePlan,lodge as lodgePlan,mill as millPlan,barnYard as barnPlan} from './dist/yard-plan.js'
test('the walled base keeps every building off the lanes and the lanes off the wall',()=>{
 // Every lane is reachable from every other without stepping on a bed.
 const touch=(p,q)=>p[0]<=q[2]&&q[0]<=p[2]&&p[1]<=q[3]&&q[1]<=p[3]
 const seen=new Set([0]),todo=[0]
 while(todo.length){const i=todo.pop();for(const [j,q] of paving.entries())if(!seen.has(j)&&touch(paving[i],q)){seen.add(j);todo.push(j)}}
 assert.equal(seen.size,paving.length)
 for(const [l,b,r,f] of paving)for(const [x,z] of [[l,b],[r,b],[l,f],[r,f]])
  assert.ok(radius(x,z)<1.05,'lane leaves the plateau '+x+','+z)
 for(const q of [homePlan,storePlan,lodgePlan,millPlan,barnPlan])assert.ok(onPaving(q.x,q.z)>0&&radius(q.x,q.z)<1)
 assert.ok(onPaving(...penGate)<=0,'the pen gate opens on the west lane')
 // The moat hugs the wall: dry under it, deep water a stride past the quay.
 for(const p of perimeter){assert.ok(quay(p.x,p.z)>.5);if(p.z>plateau.z)assert.ok(shore(p.x+4*Math.sin(p.a),p.z+4*Math.cos(p.a))<-1)}
})
test('the command porch leaves the roof ladder and the walk to the door unobstructed',async()=>{
 const {home}=await import('./dist/yard-plan.js'),{foot,upper,veranda}=await import('./dist/terrace.js')
 const raw=gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz')),start=4+raw.readUInt32LE(0)
 const [,o,n,m]=JSON.parse(raw.subarray(4,start)).find(([id])=>id==='fortHouse')
 const ladder=foot[0]-home+5.32
 let shade=0
 for(let i=0;i<m;i++){
   const a=[0,1,2].map(j=>start+o+12*raw.readUInt16LE(start+o+12*n+6*i+2*j))
   const coords=k=>a.map(p=>raw.readInt16LE(p+k)/1000)
   const x=coords(0),y=coords(2),z=coords(4)
   if(Math.max(...z)<2.17||Math.max(...y)<.21)continue
   assert.ok(Math.max(...x)<ladder-.405||Math.min(...x)>ladder+.405,'roof ladder')
   if(Math.min(...x)<.92&&Math.max(...x)>-.16){
     assert.ok(Math.min(...y)>2,'front door')
     if(Math.max(...z)>2.7)shade++
   }
 }
 assert.ok(shade>0)
 const parts=[]
 veranda((...a)=>parts.push(a))
 const canvas=parts.filter(([id,x,z,w,a,y])=>id==='loft_sage'&&y>upper+2)
 assert.ok(canvas.length>0)
 for(const [,x,z,w,a,y,d] of canvas)assert.ok(z+d/2<foot[1]-.65&&y>upper+2.1)
})
test('field kitchens, quarters and supply store preserve their entrances and loading apron',()=>{
 const raw=gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz')),start=4+raw.readUInt32LE(0)
 const pack=JSON.parse(raw.subarray(4,start))
 for(const [name,half,front] of [['fortLodge',.42,1.18],['fortKitchen',.42,1.18],['fortStore',.66,1.206]]){
   const [,off,n,m]=pack.find(([id])=>id===name)
   let shelter=0
   for(let i=0;i<m;i++){
     const face=[0,2,4].map(k=>start+off+12*raw.readUInt16LE(start+off+n*12+i*6+k))
     const coords=k=>face.map(p=>raw.readInt16LE(p+k)/1000)
     const x=coords(0),y=coords(2),z=coords(4)
     if(Math.max(...z)<=front||Math.max(...y)<=.22)continue
     if(Math.min(...x)<half&&Math.max(...x)>-half){
       assert.ok(Math.min(...y)>1.88,name+' doorway')
       if(Math.max(...z)>front+.32)shelter++
     }
     if(name==='fortStore'&&Math.min(...y)<1.81&&Math.min(...x)<1.25&&Math.max(...x)>-1.25)
       assert.ok(Math.min(...z)>1.35,'sliding panels')
   }
   assert.ok(shelter>0,name)
 }
})
test('all 12 trellises face away from the harvest step, and the stone bank leaves the wheel and jetty clear',async()=>{
 const {lake}=await import('./dist/yard-plan.js'),{bedCenter}=await import('./dist/steward.js')
 const {fortGarden}=await import('./dist/garden.js')
 const raw=gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz')),start=4+raw.readUInt32LE(0)
 const pack=JSON.parse(raw.subarray(4,start)),fields=Array.from({length:12},(_,i)=>bedCenter(i)),placed=[]
 fortGarden((...p)=>placed.push(p),fields,.945)
 assert.equal(placed.filter(([id])=>id==='fortBed').length,12)
 for(const [id,x,z,w=1,a=0,y=0,d=w,h=w] of placed){
   const [,off,n]=pack.find(([name])=>id===name)
   for(let i=0;i<n;i++){
     const k=start+off+12*i,dx=raw.readInt16LE(k)/1000*w,dz=raw.readInt16LE(k+4)/1000*d
     const u=x+dx*Math.cos(a)+dz*Math.sin(a),v=z+dz*Math.cos(a)-dx*Math.sin(a)
     if(id==='fortBed'){
       assert.ok(z-v>.65&&Math.abs(u-x)<.87)
       for(const [bx,bz] of fields)assert.ok(Math.hypot(u-bx+Math.sign(bx)*.702,v-bz)>.35)
     }
     if(id==='fortFieldKit')assert.ok(onPaving(u,v)>0&&v>5&&v<5.42)
     if(id==='fortBank'){
       assert.ok(!inPlant(u,v))
       if(v>2.47)assert.ok(Math.abs(u-lake.x)>.96)
     }
   }
 }
})
test('the sculpted base pack holds the whole wall and every modern building inside the old footprints',()=>{
 const raw=gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz')),start=4+raw.readUInt32LE(0)
 const pack=new Map(JSON.parse(raw.subarray(4,start)).map(([id,o,n])=>[id,[o,n]]))
 const reach=id=>{
  const [o,n]=pack.get(id),lo=[9e9,9e9,9e9],hi=[-9e9,-9e9,-9e9]
  for(let i=0;i<n;i++)for(let k=0;k<3;k++){const v=raw.readInt16LE(start+o+i*12+2*k)/1000;lo[k]=Math.min(lo[k],v);hi[k]=Math.max(hi[k],v)}
  return [lo,hi]
 }
 for(const id of ['fortWest','fortSouth','fortEast','fortDeck','fortQuay','fortPave','fortBunker','fortFrame','fortRoof','fortPosts','fortGate','fortFence','fortLamp','fortMill','fortBlades'])assert.ok(pack.has(id),id)
 // The roof terrace sits on the house, the drone pads stand on the store
 // and the lookout keeps its deck at the height the ladder climb ends.
 assert.ok(reach('fortHouse')[1][1]<2.79-.23)
 assert.ok(Math.abs(reach('fortStore')[1][1]-2.9)<.2)
 assert.ok(reach('fortLook')[1][1]>5)
 const bulk=id=>{const [lo,hi]=reach(id);return (hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2])}
 // Fourteen people sleep in the lodge. It outgrows the house, the kitchen stays the smallest.
 assert.ok(bulk('fortLodge')>1.4*bulk('fortHouse')&&bulk('fortKitchen')<.8*bulk('fortHouse'),['fortLodge','fortHouse','fortKitchen'].map(bulk).join())
 for(const [id,w,front] of [['fortHouse',2.55,3.2],['fortBarn',2.3,2.3],['fortLodge',2.56,1.95],['fortKitchen',1.8,1.95],['fortStore',1.9,2.4]]){
  const [lo,hi]=reach(id)
  assert.ok(-lo[0]<w&&hi[0]<w&&hi[2]<front&&lo[1]>-.1,id+' '+lo+' '+hi)
 }
})
import {lowerY,gridY,gunBays,northBays} from './dist/defense.js'
import {lowerWatch,pierGuard,lowerPatrol,rail,ramparts} from './dist/watch-scene.js'
test('the hydro wheel turns over the pond without a single paving stone or kerb in its sweep',()=>{
 const raw=gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz')),start=4+raw.readUInt32LE(0)
 const [,o,n]=JSON.parse(raw.subarray(4,start)).find(([id])=>id==='fortPave')
 for(let i=0;i<n;i++){
   const x=raw.readInt16LE(start+o+i*12)/1000,z=raw.readInt16LE(start+o+i*12+4)/1000
   assert.ok(Math.abs(x-turbineX)>.8||Math.abs(z-turbineZ)>.37)
 }
 assert.ok(onPaving(turbineX,turbineZ)>.8)
})
test('both patrol levels stay clear of parapets and the outside mesh, including turns',()=>{
 const gap=(lines,x,z)=>Math.min(...lines.map(l=>{
  const c=Math.cos(l.a),s=Math.sin(l.a),dx=x-l.x,dz=z-l.z,u=Math.max(-l.length/2,Math.min(l.length/2,dx*c-dz*s))
  return Math.hypot(dx-u*c,dz+u*s)
 }))
 const guard=f.start(0,t).guard,mesh=segments(wire)
 const scene=[]
 ramparts((...args)=>scene.push(args),true)
 assert.equal(scene.filter(p=>p[0]==='fortFence').length,rail.length-1)
 assert.ok(scene.filter(p=>['insulator','razorWire','voltSign'].includes(p[0])).every(p=>p[5]<lowerY))
 for(const p of wire)assert.ok(gap(links,p.x,p.z)>1.09)
 for(const [i,id] of handlers.entries())for(let ms=0;ms<240000;ms+=125){
  const p=patrolPose(guard,t+ms,id)
  assert.ok(gap(links,p.x,p.z)-.7>.46&&gap(rail,p.x,p.z)>.45,'handler '+ms)
  for(const j of [0,1,2]){
   const q=dogPose(p,j)
   assert.ok(gap(links,q.x,q.z)-.7>.20&&gap(rail,q.x,q.z)>.18,'dog '+j+' '+ms+' '+gap(links,q.x,q.z))
  }
  const low=lowerPatrol(ms/1000,i)
  assert.ok(gap(mesh,low.p.x,low.p.z)>.7&&gap(mesh,low.dog.x,low.dog.z)>.25)
 }
})
test('old moorings keep time, the winch and the return trip on reload',async()=>{
 const {alignMooring}=await import('./dist/valley.js')
 const oldEnd=80.04113999776455,start=docks[0].length,end=routes[0].at(-1).length
 const v={order:{i:0},phase:'approach',runners:[{d:(oldEnd+start)/2,boatSpeed:2}]}
 alignMooring(v)
 const {d,boatSpeed}=v.runners[0]
 assert.ok(Math.abs(d-(end+start)/2)<1e-8)
 assert.ok(Math.abs((end-d)/boatSpeed-(oldEnd-start)/4)<1e-8)
 alignMooring(v);assert.equal(v.runners[0].d,d)
 const g=f.start(0,noonVN)
 syncOutside(g,noonVN,false);g.outside.visit={order:{i:0},phase:'pickup',age:0,runners:[{d:oldEnd}],until:noonVN+HOUR}
 const loaded=f.migrate(structuredClone(g),noonVN)
 assert.equal(loaded.outside.visit.runners[0].d,end)
 assert.equal(loaded.outside.visit.until,noonVN+HOUR)
})
test('two distinct boathouse guards cover the slip and porch, with no boat or raider crossing the deck',()=>{
 const g=f.start(0,t)
 for(const now of [t,t+4*HOUR]){
   const out=[]
   pierGuard(out,g,1,now)
   const posts=out.filter(p=>p.lower!=null)
   assert.equal(posts.length,2)
   assert.ok(posts.every(p=>p[2]===jetty.deck))
   assert.ok(posts.some(p=>p[3]>13)&&posts.some(p=>p[3]<11))
   lowerWatch(out,g,1,now)
   assert.equal(new Set(out.map(p=>p.lower).filter(id=>id!=null)).size,10)
 }
 for(const path of [...routes,...privateRoutes])for(const p of path)if(p.boat&&p.z<14.45&&p.z>10)
   assert.ok(p.x< -6.2||p.x>-.62,'hull overlaps porch')
 for(const r of routesToCliff.flat())for(let d=r.bank;d<=r.start;d+=.1){
   const x=r.x+r.dx*d,z=r.z+r.dz*d
   assert.ok(z<9.8||z>14||x< -5.95||x>1,'landing crosses boathouse: '+[x,z])
 }
})
test('lower watch has two leashed dogs and six gunners holding the moving breeches',()=>{
 for(const i of sectors.keys()){
   const g=gunWave(i),now=noonVN+4000+lockMs,out=[]
   tickGuard(g,now);lowerWatch(out,g,1,now)
   assert.equal(out.filter(p=>p[0]==='hound').length,2)
   assert.equal(out.filter(p=>p[0]==='lead').length,4)
   assert.equal(out.filter(p=>p.lower!=null&&p[2]===lowerY).length,8)
   assert.equal(new Set(out.filter(p=>p.lower!=null).map(p=>p.lower)).size,8,'nobody stands in two places')
   const hands=out.filter(p=>p[0]==='grip').slice(4)
   assert.equal(hands.length,12)
   for(const [k,h] of hands.entries()){
     const gun=k<8?gunPose(g,k>>1,now):northPose(g,(k>>1)-4,now)
     assert.ok(Math.abs(Math.hypot(h[1]-gun.x,h[2]-gun.y,h[3]-gun.z)-Math.hypot(.38+.104*gun.kick,.243))<1e-6)
   }
 }
})

test('the two north shelters face the road, sweep on house power and never change the saved switches',()=>{
 const g=gunWave(0),now=noonVN,saved=JSON.stringify(g)
 for(const [i,m] of northMounts.entries()){
   assert.ok(Math.abs(Math.sin(m.a))<.15&&Math.cos(m.a)<-.98&&m.z< -14.5,'outward is north')
   const yaws=[...Array(40)].map((_,k)=>northPose(g,i,now+k*1000).yaw-m.a)
   assert.ok(Math.max(...yaws)-Math.min(...yaws)>.5&&yaws.every(v=>Math.abs(v)<=.52))
   const off=structuredClone(g);off.power.turrets.fill(false)
   assert.equal(northPose(off,i,now).ready,false);assert.equal(northPose(off,i,now).yaw,m.a)
   const dark=structuredClone(g);dark.power.cut=true
   assert.equal(northPose(dark,i,now).ready,false)
   // The patrol passes behind the gunner with room for a dog.
   for(let t=0;t<72;t+=.25)for(const j of [0,1]){
     const {p,dog}=lowerPatrol(t,j)
     for(const q of [p,dog])assert.ok(Math.hypot(q.x-(m.x-.76*Math.sin(m.a)),q.z-(m.z-.76*Math.cos(m.a)))>.45)
   }
 }
 assert.equal(JSON.stringify(g),saved)
 assert.equal(g.power.turrets.length,4)
})
test('the wet rock ring closes below the patrol floor and keeps the climbing lanes and guns clear',async()=>{
 const {lowerRim}=await import('./dist/defense.js')
 const {materialOf}=await import('./dist/gpu.js')
 const {fortParts}=await import('./dist/watch-scene.js')
 assert.ok(fortParts.includes('fortRock'))
 assert.equal(materialOf('fortRock'),5)
 const pack=fs.readFileSync('dist/fort-cast.bin.gz'),raw=gunzipSync(pack),start=4+raw.readUInt32LE(0)
 assert.ok(pack.length<=1449857+600000)
 const [,offset,n,m]=JSON.parse(raw.subarray(4,start)).find(([id])=>id==='fortRock')
 const points=[],edges=new Map(),outer=segments(lowerRim)
 const slots=lanes.flat().concat([...gunBays,...northBays].map(i=>outer[i]))
 const banks=new Map(slots.map(q=>{let d=.4;while(quay(q.x+d*Math.sin(q.a),q.z+d*Math.cos(q.a))>0)d+=.01;return [q,d]}))
 const outAt=(y,bank)=>y>flare.top?-1:(bank+flare.inset)*((flare.top-y)/(flare.top-floor))**flare.power-flare.inset
 // Hulls are about a metre across, so no buttress may come near a boat's line.
 const moorings=[...routes,...privateRoutes].flatMap(path=>path.filter(p=>p.boat).flatMap((p,i,all)=>i?Array.from({length:9},(_,k)=>[all[i-1].x+(p.x-all[i-1].x)*k/8,all[i-1].z+(p.z-all[i-1].z)*k/8]):[]))
 let high=-Infinity,low=Infinity
 for(let i=0;i<n;i++){
   const p=start+offset+12*i
   const x=raw.readInt16LE(p)/1000,y=raw.readInt16LE(p+2)/1000,z=raw.readInt16LE(p+4)/1000
   points.push(x+','+y+','+z)
   high=Math.max(high,y);low=Math.min(low,y)
   assert.ok(y<lowerY&&(y<sea-.6||insideBend(x,z))&&quay(x,z)>-2.6,'rock outside the island '+points[i])
   if(y>sea-.6&&y<-7)for(const [u,v] of moorings)assert.ok(Math.hypot(u-x,v-z)>.85,'rock in a boat lane '+points[i]+' near '+u+','+v)
   if(y<=floor)continue
   for(const q of slots){
     const dx=x-q.x,dz=z-q.z
     if(Math.abs(dx*Math.cos(q.a)-dz*Math.sin(q.a))>.62)continue
     const d=dx*Math.sin(q.a)+dz*Math.cos(q.a)
     const bank=banks.get(q)
     assert.ok(d<=-.319||d<=.3+outAt(y,bank),'rock in front of the climber '+points[i]+' at '+q.x+','+q.z)
   }
 }
 assert.ok(high>lowerY-.1&&low<sea-1)
 // Weld the flat-shaded faces by their millimetre coordinates, including the seam.
 for(let i=0;i<m;i++){
   const face=[0,2,4].map(k=>points[raw.readUInt16LE(start+offset+n*12+i*6+k)])
   assert.equal(new Set(face).size,3)
   for(const [j,a] of face.entries()){
     const b=face[(j+1)%3],key=a<b?a+'/'+b:b+'/'+a
     const edge=edges.get(key)??{count:0,sum:0}
     edge.count++;edge.sum+=a<b?1:-1;edges.set(key,edge)
   }
 }
 for(const [key,e] of edges)assert.ok(e.count===2&&!e.sum,key)
})
test('both patrol floors have exactly one upward surface across the full ring',async()=>{
 const {inward}=await import('./dist/defense.js')
 const raw=gunzipSync(fs.readFileSync('dist/fort-cast.bin.gz')),start=4+raw.readUInt32LE(0)
 const area=ring=>ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p.z*q.x-p.x*q.z},0)/2
 for(const [name,y,outside,inside] of [['fortDeck',45,.61,2.17],['fortQuay',lowerY*1000,-1.16,.48]]){
   const [,o,n,count]=JSON.parse(raw.subarray(4,start)).find(([id])=>id===name)
   const offset=start+o,indices=offset+12*n
   let total=0
   for(let i=0;i<count;i++){
     const face=[0,2,4].map(k=>offset+12*raw.readUInt16LE(indices+6*i+k))
     if(!face.every(p=>raw.readInt16LE(p+2)===y))continue
     const a=area(face.map(p=>({x:raw.readInt16LE(p)/1000,z:raw.readInt16LE(p+4)/1000})))
     assert.ok(a>0,name);total+=a
   }
   assert.ok(Math.abs(total-(area(inward(outside))-area(inward(inside))))<.05,name+' '+total)
 }
})
test('cancelled kitchen calls return from the actual position without a second visitor',async()=>{
 const {summon,dismiss,visitors}=await import('./dist/rally.js')
 const path=(_a,_b,x,z)=>[[x,z]],goal={x:.31,z:2.1,yaw:0,indoor:true}
 for(const delay of [0,901,1500]){
   const g=f.start(0,noonVN),now=noonVN+delay
   assert.ok(summon(g,chefId,noonVN,goal,path))
   const before=visitors(g.guard,now,goal)
   assert.ok(dismiss(g,chefId,now,path))
   if(!delay){assert.equal(g.guard.rally,undefined);continue}
   const q=g.guard.rally,back=visitors(g.guard,now,goal)
   assert.equal(back.length,1)
   assert.equal(back[0].x,before[0].x);assert.equal(back[0].z,before[0].z)
   assert.ok(Number.isFinite(q.finish)&&q.finish>=now)
   assert.deepEqual(visitors(g.guard,q.finish,goal),[])
 }
})
test('the raised island has a clear north moat and separate warehouse and lookout roofs',()=>{
 assert.ok(floor< -8&&lowerY< -4)
 for(let x=-15;x<=15;x+=.25)for(let z=-22;z<=-16;z+=.25){
   assert.ok(shore(x,z)<0&&!onSpan(x,z)&&!roadAt(x,z))
 }
 for(const p of towers)assert.ok(Math.abs(p.x-storePlan.x)>3.45||Math.abs(p.z-storePlan.z)>3.45)
 const parts=[];ramparts((...v)=>parts.push(v),true)
 assert.equal(parts.filter(([name])=>name==='fortBunker').length,6)
})
test('private screen lock rejects wrong passwords and never stores clear text',async()=>{
 const {unlock}=await import('./dist/private.js')
 let saved=null
 const storage={getItem:()=>saved,setItem:(k,v)=>saved=v}
 assert.equal(await unlock('short',storage),false)
 assert.equal(saved,null)
 assert.equal(await unlock('test phrase 1',storage),false)
 const controller=new AbortController(),pending=unlock('test phrase 1',storage,true,controller.signal)
 controller.abort()
 assert.equal(await pending,false)
 assert.equal(saved,null)
 assert.ok(await unlock('test phrase 1',storage,true))
 assert.ok(!saved.includes('test phrase 1'))
 assert.equal(await unlock('test phrase 2',storage),false)
 assert.ok(await unlock('test phrase 1',storage))
})
test('lower patrol torches light their own walk, overview lights scale with zoom and no dots fly at night',()=>{
 const at=noonVN+9*HOUR,g=f.start(0,at),parts=[],puffs=[]
 g.power.cut=true
 lowerWatch(parts,g,1,at)
 const glass=parts.filter(p=>p[0]==='torchGlass')
 assert.equal(glass.length,2)
 eyeFx.guardEffects({puff:(...v)=>puffs.push(v),stroke(){}},{x:0,z:0,sees:()=>true},g,at,parts)
 assert.ok(puffs.length>40&&puffs.every(p=>p[2]>lowerY&&p[2]<lowerY+2))
 const noon=[];lowerWatch(noon,g,1,noonVN)
 assert.ok(!noon.some(p=>p[0]==='torchGlass'))
 // One metre of halo covers one metre of scenery at any zoom.
 const batch=eyeFx.particles()
 for(const scale of [6,20,90]){
   const eye={flat:true,focal:scale,project:(x,y,z)=>[200+scale*x,200-scale*y,119.6-z]}
   batch.reset(eye,400,400);batch.puff(eyeFx.haze,1,.5,0,1.05,1.05,0xffad2b,.5,500)
   assert.deepEqual([...batch.data.slice(0,6)].map(v=>Math.round(v*100)/100),[200+scale,200-scale/2,119.6,1,1.05*scale,1.05*scale].map(v=>Math.round(v*100)/100))
 }
 const env={waves:null,insects:[{x:0,z:-4,phase:0,speed:.3,hue:'#ffe56b'}],waterfalls:[],ground:()=>0}
 const eye=eyeCamera({x:0,z:2},{yaw:0,pitch:0,zoom:1},390,760,false)
 g.life.fire=g.life.minutes
 const count=night=>{batch.reset(eye,390,760);eyeFx.outdoorEffects(batch,eye,g,1,0,night,false,env);return batch.data.length}
 assert.ok(count(.1)>0);assert.equal(count(.9),0)
})
test('a local visit can start across all Mai shifts without a radio slot or a saved order',async()=>{
 const {appointment,visitPose,choose,directVisit}=await import('./dist/visit.js')
 const {pauseChef,resumeChef,chefAway,syncKitchen}=await import('./dist/kitchen.js')
 const path=(_x,_z,u,v)=>[[u,v]]
 for(const at of [noonVN,noonVN+9.56*HOUR,noonVN+9.8*HOUR,noonVN+12*HOUR,noonVN+17.1*HOUR]){
   const g=f.start(0,at)
   enlist(g,at)
   const k=g.estate.kitchen
   g.power.cut=true
   const saved=JSON.stringify(g)
   assert.ok(pauseChef(g)&&chefAway(g))
   assert.equal(pauseChef(g),false)
   const q=appointment(g,at,path),{start,end,list}=q.inbound
   assert.ok(start>at&&end>start)
   assert.equal(visitPose(q,at).walk,null)
   assert.equal(choose(q,'turn',end-1),false)
   assert.equal(directVisit(q,1,1),false)
   if(chefShift(at)==='sleep'){
     assert.ok(start-at>=2000)
     assert.ok(!list[0].p[3]&&list.at(-1).p[3])
   }
   assert.ok(visitPose(q,end-20).walk.indoor)
   assert.ok(choose(q,'face',end))
   assert.ok(directVisit(q,.6,-.8))
   const parts=[]
   kitchenActor(parts,g,1,end)
   assert.ok(!parts.some(p=>p[0]==='chef'))
   assert.equal(syncKitchen(g,end+HOUR),false)
   assert.equal(JSON.stringify(g),saved)
   assert.ok(!chefAway(structuredClone(g)))
   resumeChef(g,end+HOUR)
   assert.ok(!chefAway(g))
   assert.equal(k.next,end+HOUR)
 }
})
test('Mai leaves a paid pot and a served plate intact and can finish the same order',async()=>{
 const {pauseChef,resumeChef,syncKitchen}=await import('./dist/kitchen.js')
 const at=noonVN+2*HOUR,g=f.start(0,at),now=at+600000
 enlist(g,at)
 syncSteward(g,now)
 const k=g.estate.kitchen,id=choices(g)[0]
 assert.ok(orderDish(g,id,now))
 const job=g.queues[k.pot.machine][0],later=job.end+60000
 assert.ok(pauseChef(g))
 assert.equal(orderDish(g,id,now),false)
 assert.equal(syncKitchen(g,later),false)
 assert.equal(g.queues[k.pot.machine][0],job)
 resumeChef(g,later)
 syncKitchen(g,later)
 assert.equal(k.pot.ready,true)
 const due=k.pot.due
 syncKitchen(g,due)
 assert.equal(k.plate.id,id)
 k.plate.serving=due
 const hunger=g.life.hunger
 assert.ok(pauseChef(g))
 assert.equal(k.plate.serving,undefined)
 assert.equal(syncKitchen(g,due+60000),false)
 assert.equal(g.life.hunger,hunger)
 assert.equal(k.plate.id,id)
 resumeChef(g,due+60000)
})
test('seven first-person poses are steered by input, switch continuously and hold after release',async()=>{
 const {appointment,positions,choose,directVisit,visitPose,visitMai,visitHands}=await import('./dist/visit.js')
 const {installCast,dressCast}=await import('./dist/cast.js')
 const {minhParts}=await import('./dist/minh-view.js')
 const geo={}
 installCast(gunzipSync(fs.readFileSync('dist/evening.bin.gz')),geo)
 assert.deepEqual(Object.keys(geo).sort(),['npcCoatEvening','npcEveningEyes','npcHeadEvening'])
 installCast(gunzipSync(fs.readFileSync('dist/duet.bin.gz')),geo)
 const {pivots,joints}=geo.npcPairMai.skin
 assert.deepEqual(pivots,geo.npcCoatEvening.skin.pivots)
 assert.equal(pivots.length,17)
 assert.equal(joints.length,geo.npcPairMai[1]*4)
 for(const hand of [10,16])assert.ok(joints.some((v,i)=>i%4===0&&v===hand))
 const g=f.start(0,noonVN)
 enlist(g,noonVN)
 const q=appointment(g,noonVN,(_x,_z,u,v)=>[[u,v]])
 const modes=positions.map(([id])=>id)
 assert.equal(new Set(modes).size,7)
 let at=q.inbound.end+100
 assert.equal(choose(q,'invalid',at),false)
 for(const mode of modes){
   const previous=visitPose(q,at,true)
   assert.ok(choose(q,mode,at,true))
   assert.deepEqual(visitPose(q,at,true),previous)
   assert.equal(choose(q,mode,at),false)
   assert.equal(directVisit(q,Infinity,0),false)
   at+=3000
   const eyes=[]
   for(const value of [-2,0,2]){
     assert.ok(directVisit(q,value,-value))
     const frame=visitPose(q,at,true)
     assert.equal(frame.p.pulse,Math.sign(value))
     assert.equal(visitPose(q,at+2*HOUR).p.pulse,frame.p.pulse)
     assert.deepEqual(visitPose(q,at+2*HOUR,true),frame)
     eyes.push(frame.eye)
     for(const gpu of [false,true]){
       const parts=[]
       visitHands(parts,frame)
       minhParts(parts)
       visitMai(parts,frame,1,geo)
       const all=dressCast(parts,geo,null,1,90,gpu)
       assert.equal(all.find(o=>o[0]==='npcPairMai').deformed,geo.npcPairMai.skin.data)
       for(const [name,count] of [['npcHeadEvening',1],['npcPairMai',1],['npcPairMinh',1],['npcPairAnatomy',1],
         ['npcPairArmA',0],['npcPairArmB',2],['npcPairForeA',0],['npcPairForeB',2],['sleeve',0],['npcCoatEvening',0]]){
         assert.equal(all.filter(p=>p[0]===name).length,count,name)
       }
       for(const p of all)assert.ok(p.slice(1).every(Number.isFinite)&&Number.isFinite(p.pitch??0),p[0])
     }
   }
   assert.notDeepEqual(eyes[0],eyes[2])
 }
 for(const mode of modes){
   at+=180
   const frame=visitPose(q,at)
   assert.ok(choose(q,mode,at))
   for(const [key,v] of Object.entries(frame.p))assert.ok(Math.abs(visitPose(q,at).p[key]-v)<1e-8,key)
 }
})
test('portrait and landscape cameras keep the head joint visible while changing poses',async()=>{
 const {positions,choose,directVisit,visitPose,visitZoom,visitMai}=await import('./dist/visit.js')
 const {installCast,dressCast}=await import('./dist/cast.js')
 const geo={}
 installCast(gunzipSync(fs.readFileSync('dist/evening.bin.gz')),geo)
 installCast(gunzipSync(fs.readFileSync('dist/duet.bin.gz')),geo)
 for(const [w,h] of [[320,640],[393,852],[960,470],[1440,600]]){
   let left=1,right=0,top=1,bottom=0
   for(const amount of [-1,0,1]){
     const q={mode:'wait',inbound:{end:0},since:0}
     let now=0
     for(const [key] of [...positions,...positions.slice().reverse().slice(1)]){
       assert.ok(choose(q,key,now))
       directVisit(q,amount,-amount)
       for(let ms=0;ms<=2300;ms+=100){
         const frame=visitPose(q,now+ms,false,w/h),[x,z,a,eye,pitch]=frame.eye
         const camera=eyeCamera({x,z,eye},{yaw:a-Math.PI,pitch,zoom:visitZoom(w,h)},w,h,true)
         const raw=[]
         visitMai(raw,frame,ms/1000)
         const head=dressCast(raw,geo,camera,ms/1000,90,true).find(p=>p[0]==='npcHeadEvening')
         const [u,v]=camera.project(...head.slice(1,4))
         left=Math.min(left,u/w);right=Math.max(right,u/w);top=Math.min(top,v/h);bottom=Math.max(bottom,v/h)
       }
       now+=2500
     }
   }
   assert.ok(left>.22&&right<.78&&top>.20&&bottom<.58,
     'Keep a clear margin above the pose controls at '+w+' × '+h)
 }
})
test('private meshes appear only after a deliberate selection, both wrists meet the forearms in every pose',async()=>{
 const {positions,choose,directVisit,visitPose,visitMai,visitHands}=await import('./dist/visit.js')
 const {pairMeshes}=await import('./dist/duet.js')
 const {installCast}=await import('./dist/cast.js')
 const geo={}
 installCast(gunzipSync(fs.readFileSync('dist/duet.bin.gz')),geo)
 assert.deepEqual(Object.keys(geo).sort(),pairMeshes.map(n=>'npcPair'+n).sort())
 installCast(gunzipSync(fs.readFileSync('dist/evening.bin.gz')),geo)
 const session=()=>({mode:'wait',since:0,inbound:{end:0}})
 const frame=(q,ms)=>{
   const f=visitPose(q,ms,false,1.5),out=[]
   visitMai(out,f,ms/1000)
   visitHands(out,f)
   return out
 }
 const q=session()
 const dressed=arr=>arr.some(p=>p[0]==='chef')&&!arr.some(p=>p[0].startsWith('npcPair'))
 assert.ok(dressed(frame(q,9*HOUR)))
 let now=10*HOUR
 for(const [key] of positions){
   assert.ok(choose(q,key,now))
   if(now===10*HOUR)assert.ok(dressed(frame(q,now+100)))
   for(let ms=360;ms<4000;ms+=48){
     assert.ok(directVisit(q,Math.cos(ms/280),Math.sin(ms/520)))
     const parts=frame(q,now+ms)
     let arms=0
     for(const [i,p] of parts.entries()){
       assert.ok(geo[p[0]],p[0])
       assert.ok(p.slice(1).every(Number.isFinite))
       if(!p[0].startsWith('npcPairFore'))continue
       const palm=parts[i+1],length=p[5],plane=length*Math.cos(p[8])
       assert.ok(palm[0].startsWith('npcPairPalm'))
       const err=Math.hypot(p[1]+plane*Math.cos(p[4])-palm[1],
         p[2]+length*Math.sin(p[8])-palm[2],p[3]-plane*Math.sin(p[4])-palm[3])
       assert.ok(err<1e-6)
       arms++
     }
     assert.equal(arms,2)
     const {bones}=parts.find(o=>o[0]==='npcPairMai')
     assert.equal(bones.length,12)
     for(const wrist of [8,11]){
       assert.ok(bones[wrist].every(Number.isFinite)&&bones.tips[wrist].every(Number.isFinite))
       for(const [j,len] of [[wrist,.242],[wrist-1,.296]]){
         assert.ok(Math.abs(Math.hypot(...bones[j].map((v,i)=>v-bones[j-1][i]))-len)<1e-6)
       }
     }
   }
   now+=4000
 }
 assert.ok(dressed(frame(session(),now)))
})
test('arousal builds with work, not with pointer events, and needs a rest before another release',async()=>{
 const {directVisit,climaxState}=await import('./dist/visit.js')
 const session=()=>({mode:'near',inbound:{end:0},since:0})
 const run=(gap,quiet=false)=>{
   const q=session()
   for(let i=0;i<40;i++){
     directVisit(q,i%2?1:0,0,i*gap,quiet)
     if(climaxState(q,i*gap).spent)break
   }
   return q
 }
 const fast=run(120),slow=run(900)
 assert.ok(fast.climaxAt>0&&fast.climaxAt<3000)
 assert.equal(run(120,true).climaxAt,fast.climaxAt)
 assert.equal(slow.climaxAt,undefined)
 assert.ok(climaxState(slow,39*900).level<.6)
 const q=session()
 directVisit(q,1,0,0)
 const after=climaxState(q,0).level
 const held=climaxState(q,640)
 for(let i=1;i<40;i++)directVisit(q,1,i%2,16*i)
 assert.deepEqual(climaxState(q,640),held)
 assert.ok(held.level>0&&held.level<after)
 directVisit(q,-1,0,640)
 assert.ok(climaxState(q,640).level<held.level)
 assert.equal(climaxState(q,5000).level,0)
 const t=fast.climaxAt
 assert.deepEqual(climaxState(fast,t),{level:1,spent:true})
 directVisit(fast,-1,0,t+1800);directVisit(fast,1,0,t+2100)
 assert.equal(fast.climaxAt,t)
 assert.ok(climaxState(fast,t+3000).spent)
 assert.deepEqual(climaxState(fast,t+6000),{level:0,spent:false})
 for(let i=0;i<20;i++)directVisit(fast,i%2?1:0,0,t+6001+i*120)
 assert.ok(fast.climaxAt>t+6000)
})
test('one transient burst per crossing, not per render or held input',async()=>{
 const {visitPose,visitHands,positions,directVisit,climaxState}=await import('./dist/visit.js')
 for(const [mode] of positions){
   const q={mode,inbound:{end:0},enter:0,since:0}
   const drops=(time,quiet=false)=>{
     const out=[]
     visitHands(out,visitPose(q,time,quiet))
     return out.filter(o=>o[0]==='npcPairDrop')
   }
   assert.equal(drops(2900).length,0)
   for(let i=0;i<30&&!q.climaxAt;i++)directVisit(q,i%2?1:0,0,3000+i*115)
   const t=q.climaxAt,first=drops(t+260)
   assert.equal(first.length,12)
   assert.ok(first.every(o=>o.slice(1).every(Number.isFinite)&&Number.isFinite(o.pitch)))
   assert.deepEqual(first,drops(t+260))
   assert.notDeepEqual(first,drops(t+310))
   assert.equal(drops(t+260,true).length,0)
   directVisit(q,-1,0,t+325);directVisit(q,1,0,t+400)
   assert.equal(climaxState(q,t+400).level,1)
   assert.equal(q.climaxAt,t)
   assert.equal(drops(t+870).length,0)
   assert.equal(drops(t+5900).length,0)
   assert.equal(visitPose({mode,inbound:{end:0},enter:0,since:0},t+300).pair.burst,undefined)
 }
})
test('visit input settles at its exact endpoint, survives reversals and does not move when held',async()=>{
 const {choose,directVisit,lookDown,visitPose}=await import('./dist/visit.js')
 const q={mode:'wait',inbound:{end:0},since:0}
 const frame=t=>visitPose(q,t,true)
 assert.equal(lookDown(q,true,0),false)
 choose(q,'turn',0,true)
 const initial=frame(3000)
 directVisit(q,1,-1,3000)
 assert.deepEqual(frame(3000),initial)
 const mid=frame(3040)
 assert.ok(mid.p.pulse>0&&mid.p.pulse<1&&mid.p.x<0)
 directVisit(q,-1,1,3040)
 assert.deepEqual(frame(3040),mid)
 const rebound=frame(3141),held=frame(3201)
 assert.equal(rebound.p.pulse,-1)
 assert.ok(rebound.p.soft>held.p.soft)
 assert.equal(held.p.pulse,-1)
 assert.ok(held.p.x>0)
 lookDown(q,true,3201)
 assert.deepEqual(frame(3201),held)
 const half=frame(3351)
 assert.equal(half.pair.close,.5)
 lookDown(q,false,3351)
 assert.deepEqual(frame(3351),half)
 assert.deepEqual(frame(3651),held)
 lookDown(q,true,3700,true)
 assert.equal(frame(3700).pair.close,1)
 assert.deepEqual(frame(3700),frame(3700+HOUR))
 assert.deepEqual(frame(3700).pair.contact,held.pair.contact)
})
test('the continuous waist bends from immutable rest vertices and both shoulders stay attached through turns',async()=>{
 const {choose,visitPose,visitMai,visitHands,directVisit}=await import('./dist/visit.js')
 const {installCast}=await import('./dist/cast.js')
 const geo={}
 installCast(gunzipSync(fs.readFileSync('dist/duet.bin.gz')),geo)
 installCast(gunzipSync(fs.readFileSync('dist/evening.bin.gz')),geo)
 const {mai,torsoDrop}=await import('./dist/mai-rig.js')
 const h=mai.shoulder-mai.hip-torsoDrop,half=mai.halfShoulder
 const [,n,faces,src]=geo.npcPairMai,copy=new Uint8Array(src)
 // A connected path from the lower contour to the shoulders, with
 // no disconnected islands on the back or at the waist.
 const pos=new Int16Array(src.buffer,src.byteOffset,n*6)
 const triangles=new Uint16Array(src.buffer,src.byteOffset+n*12,faces*3)
 const group=Array.from({length:n},(_,i)=>i)
 const root=i=>group[i]===i?i:(group[i]=root(group[i]))
 for(let i=0;i<triangles.length;i+=3){
   const a=root(triangles[i])
   group[root(triangles[i+1])]=group[root(triangles[i+2])]=a
 }
 // One actual connected component from waist through both shoulders,
 // elbows and cuff bridges into the two original GLB hands.
 const {joints}=geo.npcPairMai.skin
 const trunk=root(group.findIndex((_,i)=>joints[4*i+3]===1&&pos[6*i+2]<0))
 // No vertices on the front of the thighs may follow the sash when bent.
 for(let i=0;i<n;i++)if(pos[i*6+1]<-250)assert.ok(joints[4*i+1]>=5)
 for(const joint of [8,9,10,14,15,16]){
   const indices=group.map((_,i)=>i).filter(i=>joints[4*i]===joint)
   assert.ok(indices.length>12&&indices.some(i=>root(i)===trunk),'disconnected joint '+joint)
 }
 const {sin,cos,hypot}=Math
 const q={mode:'wait',inbound:{end:0},since:0}
 let time=0,first
 for(const key of ['face','near','turn','kneel','prop','bridge','hug','near','face','turn','face']){
   choose(q,key,time,true)
   for(let dt=0;dt<=2400;dt+=40){
     directVisit(q,cos(dt/125),sin(dt/96))
     const f=visitPose(q,time+dt,true)
     if(!f.pair)continue
     const out=[]
     visitMai(out,f,0)
     visitHands(out,f)
     const {spine,a,bow,eyePoint}=f.pair
     for(const k of [-1,1]){
       const front=h*sin(bow)+.004*cos(bow)
       const ma=[spine[0]+k*half*cos(a)+front*sin(a),spine[1]+h*cos(bow)-.004*sin(bow),spine[2]+front*cos(a)-k*half*sin(a)]
       for(const [who,point] of [['A',ma],['B',[eyePoint[0]+k*.218,eyePoint[1]-.245,eyePoint[2]+.062]]]){
         const arm=out.filter(o=>o[0]==='npcPairArm'+who)[k<0?0:1]
         if(who==='A'){
           const joint=out.find(o=>o[0]==='npcPairMai').bones[k<0?6:9]
           assert.ok(hypot(...joint.map((v,i)=>v-point[i]))<1e-6);continue
         }
         assert.ok(hypot(arm[1]+4.121-point[0],arm[2]-1.003-point[1],arm[3]+1.45-point[2])<1e-6)
       }
     }
   }
   const parts=[]
   visitMai(parts,visitPose(q,time+2500,true),0,geo)
   const current=parts.find(o=>o[0]==='npcPairMai').deformed
   const vertices=new Int16Array(current.buffer,current.byteOffset,n*6)
   for(let i=0;i<triangles.length;i++){
     const a=6*triangles[i],b=6*triangles[i%3===2?i-2:i+1]
     assert.ok(hypot(vertices[a]-vertices[b],vertices[a+1]-vertices[b+1],vertices[a+2]-vertices[b+2])<190)
   }
   if(!first)first=current.slice()
   assert.equal(first.every((v,i)=>current[i]===v),key==='face')
   time+=2600
 }
 assert.deepEqual(new Uint8Array(src),copy)
})
test('lowered gaze keeps the contact framed through the full travel, including complete occlusion',async()=>{
 const {choose,visitPose,visitMai,visitHands,directVisit,visitZoom,lookDown,positions}=await import('./dist/visit.js')
 const {installCast,castSource}=await import('./dist/cast.js')
 const geo={}
 for(const pack of ['duet','evening'])installCast(gunzipSync(fs.readFileSync('dist/'+pack+'.bin.gz')),geo)
 const eng=(await WebAssembly.instantiate(fs.readFileSync('dist/engine.wasm'),{env:{abort:assert.fail}})).instance.exports
 for(const [w,h] of [[172,368],[384,166]])for(const [mode] of positions){
   const q={mode:'wait',inbound:{end:0},since:0}
   choose(q,mode,0,true)
   lookDown(q,true,2500)
   for(const side of [-1,1]){
     let last=Infinity
     for(const depth of [-1,0,1]){
       directVisit(q,depth,side)
       const f=visitPose(q,3000,true,w/h),[x,z,a,eye,pitch]=f.eye
       const cam=eyeCamera({x,z,eye},{yaw:a-Math.PI,pitch,zoom:visitZoom(w,h,f)},w,h,true)
       const out=[]
       visitHands(out,f)
       visitMai(out,f,0,geo)
       const link=out.find(o=>o[0]==='npcPairAnatomy')
       const [cx,cy,cz]=f.pair.touch,[u,v]=cam.project(cx,cy,cz)
       assert.ok(u>.35*w&&u<.65*w&&v>.35*h&&v<.65*h)
       const yaw=link[4],tilt=link.pitch,d=Math.hypot(cx-link[1],cy-link[2],cz-link[3])
       assert.ok(d<last&&d<.21)
       assert.deepEqual(link.slice(5,8),[1,1,1])
       if(depth===1)assert.ok(d<1e-6&&Math.abs(f.pair.depth-.165)<1e-6)
       else assert.ok(d>.05)
       last=d
       assert.ok(Math.hypot(link[1]+d*Math.sin(yaw)*Math.cos(tilt)-cx,link[2]-d*Math.sin(tilt)-cy,
         link[3]+d*Math.cos(yaw)*Math.cos(tilt)-cz)<1e-6)
       // Draw the full scene into a disposable depth buffer. Counting
       // changed pixels catches an occluding hand or torso even if the
       // mathematical centre alone would have passed the camera test.
       const buf=eng.camera(w,h,cam.focal,cam.yaw,cam.pitch,x,z)
       eng.perspective(eye)
       eng.begin(0);eng.begin(3)
       const pixels=new Uint32Array(eng.memory.buffer,buf,w*h)
       const draw=o=>{
         const [,size,faces,block]=geo[o[0]]
         eng.draw(castSource(eng.memory,o.deformed||block,o.pitch,size),size,faces,3,...o.slice(1))
       }
       const rim=out.find(o=>o[0]===(mode==='near'?'npcPairLips':'npcPairContour'))
       for(const o of out)if(o!==link&&o!==rim)draw(o)
       const background=pixels.slice()
       draw(rim)
       const after=pixels.slice()
       draw(link)
       let visible=0,edge=0
       for(let i=0;i<pixels.length;i++){
         if(pixels[i]!==after[i])visible++
         else if(pixels[i]!==background[i])edge++
       }
       const info=[mode,w,h,depth,side,visible,edge].join(' ')
       if(depth===1){
         // At the root the opposing surfaces meet. Only sub-pixel
         // rasterisation differences along their seam may remain.
         assert.ok(visible<12&&edge>0,info)
       }else assert.ok(visible>50&&edge>8,info)
     }
   }
 }
})
test('the lip rim stays visible from both player cameras through a stroke and pose changes',async()=>{
 const {choose,visitPose,visitMai,visitHands,directVisit,visitZoom}=await import('./dist/visit.js')
 const {installCast,castSource}=await import('./dist/cast.js')
 const geo={}
 for(const id of ['duet','evening'])installCast(gunzipSync(fs.readFileSync(`dist/${id}.bin.gz`)),geo)
 const eng=(await WebAssembly.instantiate(fs.readFileSync('dist/engine.wasm'),{env:{abort:assert.fail}})).instance.exports
 const w=240,h=460
 for(const down of [false,true]){
   const q={mode:'turn',since:0,inbound:{end:0},enter:0,depth:-1,look:{down,time:0,from:+down}}
   const visible=time=>{
     const f=visitPose(q,time,false,w/h),[x,z,a,eye,pitch]=f.eye,out=[]
     visitHands(out,f);visitMai(out,f,0,geo)
     const rim=out.find(o=>o[0]==='npcPairLips')
     if(!rim)return 0
     const cam=eyeCamera({x,z,eye},{yaw:a-Math.PI,pitch,zoom:visitZoom(w,h,f)},w,h,true)
     const buf=eng.camera(w,h,cam.focal,cam.yaw,cam.pitch,x,z)
     eng.perspective(eye);eng.begin(0);eng.begin(3)
     const draw=o=>{
       const [,size,faces,block]=geo[o[0]]
       eng.draw(castSource(eng.memory,o.deformed||block,o.pitch,size),size,faces,3,...o.slice(1))
     }
     for(const o of out)if(o!==rim)draw(o)
     const pixels=new Uint32Array(eng.memory.buffer,buf,w*h),before=pixels.slice()
     draw(rim)
     return pixels.reduce((n,p,i)=>n+(p!==before[i]),0)
   }
   choose(q,'near',3000)
   assert.equal(visible(3100),0);assert.ok(visible(5100)>0)
   let t=5400
   for(const d of [-1,-.72,-.5,-.25,0,.25,.5,.75,1,.5,0,-.25,-1]){
     directVisit(q,d,0,t)
     const pixels=visible(t+145)
     assert.ok(pixels>=(d===-1?1:15),`${down} depth ${d}: ${pixels} lip pixels`)
     t+=170
   }
   choose(q,'face',t)
   assert.ok(visible(t+100)>0);assert.equal(visible(t+2400),0)
 }
})
test('the relaxed and loaded shapes follow the mesh profile, then recover on withdrawal',async()=>{
 const {choose,directVisit,visitPose,visitMai,positions}=await import('./dist/visit.js')
 const {installCast}=await import('./dist/cast.js')
 const geo={}
 for(const id of ['duet','evening'])installCast(gunzipSync(fs.readFileSync('dist/'+id+'.bin.gz')),geo)
 const [,count,,rod]=geo.npcPairAnatomy
 const pos=new Int16Array(rod.buffer,rod.byteOffset,count*6)
 let end=0
 for(let i=0;i<count;i++)end=Math.max(end,pos[6*i+2]/1000)
 const head=geo.npcHeadEvening[3],copy=new Uint8Array(head)
 for(const [mode] of positions){
   const q={mode:'wait',inbound:{end:0},since:0}
   choose(q,mode,0,true)
   const id=mode==='near'?'Lips':'Contour'
   const sample=(g,ms=3000)=>{
     directVisit(q,g,.5)
     const f=visitPose(q,ms,true),out=[]
     visitMai(out,f,0,geo)
     const rim=out.find(o=>o[0]==='npcPair'+id)
     return {...f.pair,data:rim.deformed.slice(),tongue:out.find(o=>o[0]==='npcPairTongue')}
   }
   const rest=sample(-1),loaded=sample(1)
   assert.ok(rest.depth<0&&loaded.depth>0)
   assert.equal(rest.open,0)
   assert.ok(loaded.open>.8)
   assert.deepEqual(rest.data,new Uint8Array(geo['npcPairRest'+id][3]))
   assert.ok(!loaded.tongue&&!rest.tongue)
   assert.ok(rest.data.some((v,i)=>loaded.data[i]!==v))
   let tongue=0,purse=0,previous=0
   for(let i=-50;i<=50;i++){
     directVisit(q,i/50,Math.sin(i*.3))
     const {pair:r}=visitPose(q,3000,true)
     const d=Math.hypot(...r.contact.map((v,i)=>v-r.pivot[i]))
     assert.ok(Math.abs(end-d-r.depth)<1e-6)
     assert.ok(r.open>=0&&r.open<=1&&Math.abs(r.open-previous)<.24)
     if(d>end)assert.equal(r.open,0)
     previous=r.open
     tongue=Math.max(tongue,r.lick)
     purse=Math.max(purse,r.purse)
   }
   assert.equal(tongue>.8,mode==='near')
   assert.equal(purse>.8,mode==='near')
   assert.equal(!!sample(-.7).tongue,mode==='near')
   sample(1)
   directVisit(q,-1,0,4000)
   const release=visitPose(q,4050,true).pair
   assert.ok(release.depth<0&&release.open>0)
   assert.equal(visitPose(q,4160,true).pair.open,0)
   assert.deepEqual(sample(-1,5000).data,rest.data)
   assert.deepEqual(new Uint8Array(head),copy)
 }
})
test('Mai reacts to contact, breathes above the waist and recovers her exact resting face',async()=>{
 const {visitPose,visitMai,directVisit,positions}=await import('./dist/visit.js')
 const {installCast}=await import('./dist/cast.js')
 const geo={}
 for(const pack of ['duet','evening'])installCast(gunzipSync(fs.readFileSync(`dist/${pack}.bin.gz`)),geo)
 const original=id=>new Uint8Array(geo['npc'+id][3])
 const head=original('HeadEvening'),eyes=original('EveningEyes'),tip=original('PairTongue')
 const q={inbound:{end:0},enter:0,since:0}
 const draw=(depth,side=0,time=3000,quiet=true)=>{
   directVisit(q,depth,side)
   const frame=visitPose(q,time,quiet),out=[]
   visitMai(out,frame,0,geo)
   return id=>out.find(o=>o[0]==='npc'+id).deformed.slice()
 }
 const vertices=data=>new Int16Array(data.buffer,data.byteOffset)
 for(const [mode] of positions){
   q.mode=mode
   const rest=draw(-1)
   assert.deepEqual(rest('HeadEvening'),head)
   assert.deepEqual(rest('EveningEyes'),eyes)
   const high=draw(1),face=high('HeadEvening'),closed=high('EveningEyes')
   const span=data=>{
     const ys=Array.from({length:geo.npcEveningEyes[1]},(_,i)=>vertices(data)[6*i+1])
     return Math.max(...ys)-Math.min(...ys)
   }
   assert.ok(span(closed)<span(eyes)*.45)
   assert.ok(face.some((v,i)=>i%12===10&&v<head[i]))
   const patch=mode==='near'?'PairLips':'PairContour'
   const left=draw(-.42,-1)(patch)
   assert.ok(draw(-.42,1)(patch).some((v,i)=>v!==left[i]))
   assert.deepEqual(draw(-1)('HeadEvening'),head)
   assert.deepEqual(original('EveningEyes'),eyes)
 }
 q.mode='near'
 const rolled=vertices(draw(-.72)('PairTongue')),base=vertices(tip)
 let moved=0
 for(let i=0;i<geo.npcPairTongue[1]*6;i+=6){
   const shift=Math.abs(rolled[i]-base[i])+Math.abs(rolled[i+1]-base[i+1])
   if(base[i+2]<=-5)assert.equal(shift,0)
   if(base[i+2]>=30&&shift>5)moved++
 }
 assert.ok(moved>20)
 assert.deepEqual(original('PairTongue'),tip)
 const inhale=vertices(draw(0,0,4500,false)('PairMai')),exhale=vertices(draw(0,0,6400,false)('PairMai'))
 let expansion=0
 for(let i=0;i<geo.npcPairMai[1]*6;i+=6){
   const k=i/6*4,joints=geo.npcPairMai.skin.joints
   if(joints[k]>2||joints[k+1]>2||joints[k+3])continue
   if(inhale[i+1]>320)expansion=Math.max(expansion,inhale[i+2]-exhale[i+2])
   if(inhale[i+1]>=498)assert.equal(inhale[i+2],exhale[i+2])
 }
 assert.ok(expansion>=6)
})
test('Mai keeps a tapered lip outline and restores the exact dressed skin after a visit',async()=>{
 const {visitMai,visitPose}=await import('./dist/visit.js')
 const {installCast,dressCast}=await import('./dist/cast.js')
 const geo={}
 for(const id of ['duet','evening'])installCast(gunzipSync(fs.readFileSync(`dist/${id}.bin.gz`)),geo)
 const render=mode=>{
   const raw=[],frame=visitPose({mode,inbound:{end:0},since:0,enter:mode==='wait'?null:0,depth:1},3000,true)
   visitMai(raw,frame,0,geo)
   return dressCast(raw,geo,null,0,90,true)
 }
 const body=mode=>render(mode).find(o=>o[0]==='npcPairMai').deformed.slice()
 const dressed=body('wait'),active=body('turn'),mesh=geo.npcPairMai
 const bind=new Int16Array(mesh[3].buffer,mesh[3].byteOffset,6*mesh[1])
 const tips=[0,0],back=[0,0],xyz=new Int16Array(active.buffer)
 for(let j=0;j<mesh[1];j++){
   const i=j*6,x=bind[i],y=bind[i+1],z=bind[i+2],h=12*j+10
   if(z>170&&Math.hypot(Math.abs(x)-75,y-293)<9&&active[h]<dressed[h]-48)tips[+(x>0)]++
   if(z< -110&&Math.abs(y+90)<10){
     const k=Math.abs(x)<4?0:Math.abs(Math.abs(x)-72)<12?1:-1
     if(k>=0)back[k]=Math.max(back[k],-xyz[i+2])
   }
 }
 assert.ok(tips.every(n=>n>10))
 assert.ok(back[0]>0&&back[1]-back[0]>45)
 const rim=render('near').find(o=>o[0]==='npcPairLips')
 const points=new Int16Array(rim.deformed.buffer,0,geo.npcPairLips[1]*6)
 const span=d=>{
   const values=points.filter((_,i)=>i%6===d)
   return (Math.max(...values)-Math.min(...values))*rim[5+d]
 }
 assert.ok(span(0)>1.5*span(1)&&span(0)<68)
 assert.deepEqual(body('wait'),dressed)
})
test('pelvis follows the hip across seven poses without modifying the dress or sinking through the mattress',async()=>{
 const {positions,visitPose,visitMai,choose,directVisit}=await import('./dist/visit.js')
 const {installCast,dressCast}=await import('./dist/cast.js')
 const geo={}
 for(const id of ['duet','evening'])installCast(gunzipSync(fs.readFileSync(`dist/${id}.bin.gz`)),geo)
 const mesh=geo.npcPairMai,src=mesh[3],copy=new Uint8Array(src)
 const dressed=()=>{
   const raw=[]
   visitMai(raw,visitPose({mode:'wait',inbound:{end:0},since:0},3000,true),0,geo)
   return dressCast(raw,geo,null,0,90,true).filter(o=>o.deformed).map(o=>[o[0],o.deformed.slice()])
 }
 const before=dressed(),q={mode:'wait',inbound:{end:0},since:0}
 const rear=[],rest=new Int16Array(src.buffer,src.byteOffset,mesh[1]*6)
 for(let j=0;j<mesh[1];j++)if(mesh.skin.joints[j*4+3]&&rest[6*j+2]<0)rear.push(j)
 let now=0,bind
 for(const [mode] of positions){
   choose(q,mode,now,true)
   for(const ms of [360,900,1500,2100,2300,2500,2700]){
     directVisit(q,ms===2300?-1:ms===2500?0:1,Math.sin(ms))
     const frame=visitPose(q,now+ms,true),out=[]
     visitMai(out,frame,0,geo)
     bind??=mesh.skin.poseBind
     assert.equal(mesh.skin.poseBind,bind)
     const {spine,bow}=frame.pair,xyz=new Int16Array(mesh.skin.data.buffer)
     for(const j of rear){
       const h=spine[1]*1000+Math.cos(bow)*xyz[j*6+1]-Math.sin(bow)*xyz[j*6+2]
       assert.ok(h>=-1,mode+' '+ms+' height '+h)
     }
   }
   now+=2800
 }
 const normals=new Int8Array(bind.buffer),base=new Int8Array(src.buffer,src.byteOffset,12*mesh[1])
 let changed=0
 for(const j of rear){
   const k=12*j+6
   assert.ok(normals[k]*base[k]+normals[k+1]*base[k+1]+normals[k+2]*base[k+2]>=0)
   if(normals[k]!==base[k])changed++
 }
 assert.ok(changed>1000)
 // Millimetre rounding at the lower seam must not invert or collapse a face.
 const indices=new Uint16Array(src.buffer,src.byteOffset+12*mesh[1],mesh[2]*3)
 const sculpt=new Int16Array(bind.buffer)
 const cross=(v,a,b,c)=>{
   const x=v[b]-v[a],y=v[b+1]-v[a+1],z=v[b+2]-v[a+2]
   const u=v[c]-v[a],w=v[c+1]-v[a+1],t=v[c+2]-v[a+2]
   return [y*t-z*w,z*u-x*t,x*w-y*u]
 }
 for(let k=0;k<indices.length;k+=3){
   const a=indices[k],b=indices[k+1],c=indices[k+2]
   if(!mesh.skin.joints[4*a+3]||rest[a*6+2]>=0)continue
   const old=cross(rest,a*6,b*6,c*6),next=cross(sculpt,a*6,b*6,c*6)
   if(old.some(Boolean))assert.ok(next.some(Boolean)&&old.reduce((dot,x,i)=>dot+x*next[i],0)>=0)
 }
 assert.deepEqual(dressed(),before)
 assert.deepEqual(new Uint8Array(src),copy)
})
test('gravity redistributes the chest; contact recoil is bounded, damped and independent of render cadence',async()=>{
 const {visitPose,visitMai,directVisit,positions}=await import('./dist/visit.js')
 const {installCast}=await import('./dist/cast.js')
 const geo={}
 for(const pack of ['duet','evening'])installCast(gunzipSync(fs.readFileSync(`dist/${pack}.bin.gz`)),geo)
 // Both sets of tufts are part of the front skin, not extra draw calls.
 for(const [,count,,block] of [geo.npcPairMai,geo.npcPairMinh]){
   const xyz=new Int16Array(block.buffer,block.byteOffset,6*count)
   let dark=0
   const center=block===geo.npcPairMai[3]?-60:0
   for(let j=0;j<count;j++)if(block[12*j+9]<130&&xyz[6*j+2]>80&&Math.abs(xyz[6*j+1]-center)<80){
     assert.ok(Math.abs(xyz[6*j])<65)
     dark++
   }
   assert.ok(dark>400&&dark<1800)
 }
 const [,n,,src]=geo.npcPairMai,rest=new Int16Array(src.buffer,src.byteOffset,6*n)
 let peak=0
 for(let i=0;i<rest.length;i+=6)if(rest[i+2]>rest[peak+2])peak=i
 const pose=mode=>({mode,inbound:{end:0},since:0,enter:0,depth:-1})
 const torso=f=>{
   const out=[]
   visitMai(out,f,0,geo)
   return new Int16Array(out.find(o=>o[0]==='npcPairMai').deformed.slice().buffer,0,n*6)
 }
 const lying=torso(visitPose(pose('face'),3000,true)),forward=torso(visitPose(pose('turn'),3000,true))
 assert.ok(Math.abs(lying[peak])>Math.abs(forward[peak])+8)
 assert.ok(lying[peak+2]<forward[peak+2]-20)
 for(const [mode] of positions){
   const q=pose(mode)
   directVisit(q,-.9,0,2800)
   assert.equal(visitPose(q,2850).pair.recoil,0)
   directVisit(q,1,0,3000)
   const sample=ms=>visitPose(q,3000+ms).pair
   const hit=sample(45),reverse=sample(150),settle=sample(255)
   assert.ok(hit.recoil>0&&reverse.recoil<0&&settle.recoil>0)
   assert.ok(hit.recoil>-reverse.recoil&&-reverse.recoil>settle.recoil)
   assert.equal(sample(560).recoil,0)
   assert.equal(visitPose(q,3045,true).pair.recoil,0)
   const still=structuredClone(q)
   still.input.kick=0;still.input.bounce=0;still.input.impulse=0;still.input.follow=0
   const quiet=visitPose(still,3045)
   assert.deepEqual(hit.eye,quiet.eye)
   assert.deepEqual(hit.contact,quiet.pair.contact)
   assert.ok(hit.bow<quiet.pair.bow&&hit.bend>quiet.pair.bend)
   const delta=t=>torso(visitPose(q,t))[peak+1]-torso(visitPose(still,t))[peak+1]
   assert.ok(delta(3045)<=-6&&delta(3230)>=2)
   assert.equal(delta(3850),0)
   const skipped=visitPose(q,3280,false,.5,280),normal=visitPose(q,3280)
   assert.deepEqual(skipped.eye,normal.eye)
   assert.deepEqual(skipped.pair.contact,normal.pair.contact)
   assert.ok(torso(skipped)[peak+1]<=torso(normal)[peak+1]-6)
   assert.deepEqual(visitPose(q,3560,false,.5,280),visitPose(q,3560))
   assert.equal(visitPose(q,3280,true,.5,280).pair.follow,0)
   for(let i=0;i<45;i+=5)sample(i)
   assert.deepEqual(sample(45),hit)
   directVisit(q,1,1,3045)
   assert.equal(sample(45).recoil,hit.recoil)
   for(let ms=55;ms<=555;ms+=10){
     directVisit(q,ms%20===5?1:-1,0,3000+ms)
     assert.ok(Math.abs(sample(ms+6).recoil)<=2)
   }
   assert.equal(sample(1200).recoil,0)
 }
})
test('release reverses tissue velocity without moving the camera, restarting at rest or crossing the bed',async()=>{
 const {visitPose,visitMai,choose,directVisit}=await import('./dist/visit.js')
 const {installCast}=await import('./dist/cast.js')
 const geo={}
 for(const id of ['duet','evening'])installCast(gunzipSync(fs.readFileSync(`dist/${id}.bin.gz`)),geo)
 const q={mode:'turn',inbound:{end:0},since:0,enter:0,depth:-1}
 directVisit(q,1,0,3000)
 const before=visitPose(q,3110)
 directVisit(q,-1,0,3110)
 assert.deepEqual(visitPose(q,3110),before)
 assert.ok(q.input.impulse<0)
 const still=structuredClone(q)
 Object.assign(still.input,{follow:0,impulse:0})
 for(const [t,ms] of [[3170,16],[3390,280]]){
   const moving=visitPose(q,t,false,.5,ms),ref=visitPose(still,t,false,.5,ms)
   assert.deepEqual(moving.eye,ref.eye)
   assert.equal(visitPose(q,t,true,.5,ms).pair.follow,0)
   const draw=f=>{
     const out=[];visitMai(out,f,0,geo)
     return new Int16Array(geo.npcPairMai.skin.data.slice().buffer,0,geo.npcPairMai[1]*6)
   }
   const a=draw(moving),b=draw(ref)
   let peak=0
   geo.npcPairMai.skin.hipFlex.forEach((w,j)=>{
     if(w>.8)peak=Math.max(peak,Math.abs(a[6*j+2]-b[6*j+2]))
   })
   assert.ok(peak>=2&&peak<18)
 }
 const transition=visitPose(q,3440)
 choose(q,'hug',3440)
 assert.deepEqual(visitPose(q,3440),transition)
 assert.equal(visitPose(q,3960).pair.follow,0)
})
test('Mai walks on alternating planted feet with a matching arm swing on both renderers',async()=>{
 const {visitPose,visitMai,appointment}=await import('./dist/visit.js')
 const {installCast,dressCast}=await import('./dist/cast.js')
 const {mai,femur,tibia}=await import('./dist/mai-rig.js')
 const g=f.start(0,noonVN)
 enlist(g,noonVN)
 const visit=appointment(g,noonVN,(_x,_z,u,v)=>[[u,v]])
 const legs=visit.inbound.list
 for(let j=1;j<legs.length;j++)if(legs[j-1].p[3]===1&&legs[j].p[3]===1){
   const [x,z]=legs[j-1].p
   const delta=Math.hypot(legs[j].p[0]-x,legs[j].p[1]-z)
   assert.ok(delta*1000/(legs[j].t-legs[j-1].t)<=1.121)
 }
 const q={mode:'wait',inbound:{start:0,end:4000,list:[
   {t:0,p:[.25,-5.23,0,1]},{t:4000,p:[.25,-.75,0,1]}]},since:0}
 const geo={}
 installCast(gunzipSync(fs.readFileSync('dist/evening.bin.gz')),geo)
 installCast(gunzipSync(fs.readFileSync('dist/duet.bin.gz')),geo)
 const legsAt=(t,gpu)=>{
   const raw=[]
   visitMai(raw,visitPose(q,t,true),t/1000)
   const parts=dressCast(raw,geo,null,t/1000,90,gpu)
   const body=parts.find(o=>o[0]==='npcCoatEvening')
   assert.equal(body.bones.length,12)
   assert.equal(parts.filter(o=>o[0]==='npcPairMai'&&o.deformed===geo.npcPairMai.skin.data).length,1)
   return [...parts,...body.bones]
 }
 const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' vs '+y)
 const height=legsAt(4000,true)
 const level=id=>height.find(k=>k[0]===id)[2]-.02
 close(level('npcEveningThigh'),.844)
 close(level('npcEveningShin'),.452)
 close(level('npcEveningShoe'),.082)
 assert.ok(Math.abs(level('npcHeadEvening')-mai.eyes)<.01)
 const length=(p,q)=>Math.hypot(...p.slice(1,4).map((v,i)=>v-q[i+1]))
 for(const gpu of [false,true]){
   const last=[null,null],plants=[0,0],lifts=[0,0]
   for(let t=400;t<=3400;t+=20){
     const pose=legsAt(t,gpu)
     const part=(id,i)=>pose.filter(item=>item[0]==='npcEvening'+id)[i]
     const feet=[part('Shoe',0),part('Shoe',1)]
     close(Math.min(feet[0][2],feet[1][2]),mai.ankle+.02)
     for(const [i,foot] of feet.entries()){
       const top=part('Thigh',i),knee=part('Shin',i)
       close(length(top,knee),femur)
       close(length(knee,foot),tibia)
       if(foot[2]>mai.ankle+.020001){
         lifts[i]++
         last[i]=null
       }else{
         if(last[i]){close(last[i][3],foot[3]);plants[i]++}
         last[i]=foot
       }
       const palm=part(i?'PalmR':'PalmL',0)
       close(length(part('Arm',i),part('Wrist',i)),mai.arm)
       close(length(part('Wrist',i),palm),mai.forearm)
       if(foot[3]-top[3]>.13)assert.ok(palm[3]<top[3])
     }
   }
   assert.ok(plants.every(n=>n>55)&&lifts.every(n=>n>45))
   assert.deepEqual(legsAt(1234,gpu),legsAt(1234,!gpu))
 }
})
test('Mai keeps both leg lengths through all seven poses and interrupted turns',async()=>{
 const {visitPose,visitMai,choose,directVisit}=await import('./dist/visit.js')
 const {femur,tibia}=await import('./dist/mai-rig.js')
 const q={mode:'wait',inbound:{end:0},since:0}
 let now=0
 for(const [key,duration] of [['turn',2500],['kneel',2500],['face',2500],['prop',2500],['bridge',2500],['hug',2500],['near',850],['turn',900],['near',2800]]){
   choose(q,key,now,true)
   for(let t=0;t<duration;t+=25){
     directVisit(q,Math.sin(t/140),Math.cos(t/170))
     const pose=visitPose(q,now+t,true)
     if(!pose.pair)continue
     const out=[]
     visitMai(out,pose,0)
     for(const [id,length] of [['Thigh',femur],['Shin',tibia]]){
       const {bones}=out.find(o=>o[0]==='npcPairMai')
       for(const side of [0,3]){
         const i=side+(id==='Shin'?1:0)
         assert.ok(Math.abs(Math.hypot(...bones[i].map((v,j)=>v-bones[i+1][j]))-length)<1e-6)
       }
     }
   }
   now+=duration
 }
})

test('Mai cooks in her own building: she leaves it by its door, and every stove job sends Minh there',async()=>{
 const {roomFor}=await import('./dist/life.js'),{summon,walkingPose}=await import('./dist/rally.js')
 const {kitchen,house,lodge,atKitchen,atLodge}=await import('./dist/yard-plan.js')
 for(const key of ['eat','coffee','tidy','cook','collect'])assert.equal(roomFor({key,inside:true}),2)
 for(const key of ['sleep','novel','salon','flame','pet'])assert.equal(roomFor({key,inside:true}),1)
 assert.equal(roomFor({key:'cook',inside:false}),0)
 assert.ok(!atKitchen(house.x,house.z)&&!atLodge(kitchen.x,kitchen.z))
 const straight=(_x,_z,u,v)=>[[u,v]]
 for(const indoor of [0,1,2,true]){
   const g=f.start(0,noonVN);enlist(g,noonVN)
   const goal=indoor?{x:.25,z:.5,yaw:0,indoor}:{x:.31,z:2.1,yaw:0,indoor}
   assert.ok(summon(g,14,noonVN,goal,straight))
   const q=g.guard.rally,list=q.inbound.list
   assert.equal(list[0].p[3],2);assert.equal(list.at(-1).p[3]||0,+indoor)
   // A change of room only happens on the two thresholds and porches.
   for(let i=1;i<list.length;i++)if((list[i-1].p[3]||0)!==(list[i].p[3]||0)){
     const [out,inn]=(list[i].p[3]||0)?[list[i-1].p,list[i].p]:[list[i].p,list[i-1].p]
     assert.ok(!out[3]&&inn[0]===.05&&inn[1]===3.49)
     assert.ok(Math.abs(out[0]-(inn[3]===2?kitchen.x:house.x+.2))<.05)
   }
   assert.equal(walkingPose(q.inbound,q.inbound.end).indoor,+indoor)
 }
})

test('Crew groups cover each radio ID once and reports leave sleeping staff and saved shifts unchanged',async()=>{
 const {crewGroups}=await import('./dist/crew-orders.js')
 const {reportText}=await import('./dist/intercom.js')
 const g=f.start(0,t),before=structuredClone(g)
 for(const at of [t,t+3600000,t+28800000]){
   const groups=crewGroups(g,at)
   assert.deepEqual(groups[0][1],[6,7,14])
   const ids=groups.flatMap(([,list])=>list)
   assert.deepEqual(ids.sort((a,b)=>a-b),Array.from({length:15},(_,i)=>i))
   for(const i of ids)assert.ok(reportText(g,i,at,true))
 }
 assert.deepEqual(g,before)
})

test('Mai reports exact gaps, waits for one confirmed adult across reload, then brings the paid plate once',async()=>{
 const {askMai,missingDish,cancelDish,bringDish,orderSteward}=await import('./dist/steward.js')
 const now=Date.UTC(2026,1,5,2),g=f.start(0,now)
 enlist(g,now);setService(g,false,now)
 const k=g.estate.kitchen
 g.inv[60]=g.inv[151]=g.inv[52]=0
 assert.deepEqual(missingDish(g,172),{52:1,60:1,151:1})
 assert.ok(askMai(g,172,now))
 assert.ok(cancelDish(g,172,now))
 assert.ok(!orderSteward(g,{key:'butcher',id:0,forDish:172},now))
 k.stores[52]=1;g.inv[60]=1
 assert.ok(askMai(g,172,now))
 const order={key:'butcher',id:0,confirmed:true,forDish:172}
 assert.ok(!orderSteward(g,{...order,id:1},now))
 assert.equal(g.flocks[0].adults,4)
 assert.ok(orderSteward(g,order,now))
 assert.ok(!orderSteward(g,order,now))
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),now+1000)
 assert.equal(copy.estate.kitchen.waiting,172)
 enlist(copy,now+90000)
 const kitchen=copy.estate.kitchen
 assert.equal(copy.flocks[0].adults,3)
 assert.equal(kitchen.pot.id,172)
 assert.equal(kitchen.stores[151],1)
 assert.equal(copy.inv[151],0)
 assert.ok(!orderSteward(copy,order,now+90000))
 const done=now+1200000
 enlist(copy,done)
 assert.equal(kitchen.plate.id,172)
 assert.ok(bringDish(copy,kitchen.plate.at,done))
 assert.ok(!bringDish(copy,kitchen.plate.at,done))
 enlist(copy,done+serviceTime)
 assert.equal(kitchen.plate,null)
 assert.deepEqual(kitchen.lastService,{id:172,at:done+serviceTime})
 assert.equal(kitchen.stores[151],1)
 assert.equal(copy.flocks[0].adults,3)
})

test('Kiên changes only the requested home circuits and station orders, never outside stores',async()=>{
 const {kienOrder}=await import('./dist/electric-panel.js')
 const g=f.start(0,t),p=g.power,groups=structuredClone(g.frontier.groups),inv=g.inv.slice()
 for(const [single,all,values] of [['light','all',p.lights],['beam','beams',p.spotlights],['turret','turrets',p.turrets]]){
   for(const on of [false,true]){
     assert.match(kienOrder(g,all+(on?'On':'Off'),t),/lão đại/)
     assert.ok(values.every(v=>!!v===on))
   }
   for(let i=0;i<values.length;i++){
     kienOrder(g,single+'-'+i,t)
     assert.deepEqual(values.map(Boolean),values.map((_,j)=>j>i))
   }
 }
 const before=p.defense
 kienOrder(g,'defense',t);assert.equal(p.defense,!before)
 for(let i=0;i<7;i++){
   const order=(g.outposts[i].order+1)%3
   assert.match(kienOrder(g,'postOrder-'+i+'-'+order,t),/lão đại/)
   assert.equal(g.outposts[i].order,order)
 }
 assert.deepEqual(g.frontier.groups,groups);assert.deepEqual(g.inv,inv)
 p.cut=true;p.charge=0;p.defense=false
 for(const code of ['defense','beamsOn','turretsOn','allOn'])assert.match(kienOrder(g,code,t),/sạc/)
 assert.equal(p.defense,false)
})

test('Saved watch orders still run after reload without personal order controls',async()=>{
 const {walked,coverage}=await import('./dist/watch.js')
 const {towerPose}=await import('./dist/watch-scene.js')
 const g=f.start(0,t),b=g.guard,old=structuredClone(g)
 b.focus={0:{start:t,until:t+180000},3:{start:t,until:t+180000}}
 assert.equal(towerPose(b,0,t+3000).action,'scan')
 assert.equal(walked(b,t+1000,3)-walked(b,t,3),1320)
 const copy=f.migrate(JSON.parse(JSON.stringify(g)),t+5300)
 assert.equal(walked(copy.guard,t+200000,3),walked(b,t+200000,3))
 assert.deepEqual(coverage(copy.guard,t+6000),coverage(old.guard,t+6000))
})

test('Viewing the map is read-only and all destinations remain drone targets',()=>{
 const g=f.start(0,t),before=structuredClone(g)
 const html=frontPanel(g,t,{viewOnly:true})
 for(let i=0;i<7;i++)assert.ok(html.includes('data-a="lookBase-'+i+'"'))
 for(let i=0;i<10;i++)assert.ok(html.includes('data-a="'+(i<5?'camp-':'frontLook-')+i+'"'))
 assert.doesNotMatch(html,/operation-|followRelief-|riverFair|convoy-/)
 assert.deepEqual(g,before)
 const game=fs.readFileSync('dist/game.js','utf8')
 assert.doesNotMatch(game,/World\.(observe|observeOutpost|districtView|followTraveler|inspectMember|trailView|overlook|screening|scope|inspectGun|inspectRim|vista|followSteward|viewSuite|hydroView)\(/)
 assert.match(game,/World\.lookout\(raised\)/)
 assert.match(game,/World\.pilotView\(\)/)
})

test('Offline crew logistics use existing stores and repair once per hour',async()=>{
 const HOUR=3600000
 const {rearm}=await import('./dist/armory.js')
 const {supplyShift}=await import('./dist/errands.js')
 const at=Date.UTC(2026,0,1,13,30),g=f.start(0,at),b=g.guard
 b.armory.expanded=true;b.materials={metal:7,cloth:5,broken:5,medicine:0};b.armory.rounds=198;b.armory.watch=178
 const ammo=b.ammo,guns=b.guns
 supplyShift(g,at);supplyShift(g,at+HOUR)
 assert.deepEqual(b.materials,{metal:3,cloth:3,broken:3,medicine:0,kit:0})
 assert.equal(b.guns,guns+2);assert.equal(b.armory.rounds,196);assert.equal(b.armory.watch,180)
 assert.equal(b.ammo,ammo)
 assert.equal(rearm(b,'watch'),false)
 supplyShift(g,Date.UTC(2026,0,2,17,0))
 assert.deepEqual(b.materials,{metal:4,cloth:4,broken:2,medicine:1,kit:0})
 assert.equal(b.armory.rounds,220);assert.equal(b.guns,guns+3)
})
test('Crew logistics replay hourly once on reload without backdating old saves',async()=>{
 const HOUR=3600000,at=Date.UTC(2026,0,1,12,17)
 const {enlist}=await import('./dist/steward.js')
 const g=f.start(0,at)
 enlist(g,at)
 const old=JSON.parse(JSON.stringify(g)),oldTime=at+7*HOUR
 delete old.guard.supplyHour
 const migrated=f.migrate(old,oldTime)
 assert.equal(migrated.guard.supplyHour,Math.floor(oldTime/HOUR))
 assert.equal(migrated.guard.materials,undefined)
 const saved=JSON.parse(JSON.stringify(g))
 saved.guard.materials={metal:2,cloth:1,broken:1}
 saved.guard.armory.watch=130;saved.guard.armory.rounds=0
 const live=JSON.parse(JSON.stringify(saved))
 live.guard.supplyHour=Math.floor(at/HOUR)
 for(let i=1;i<=30;i++)enlist(live,at+i*HOUR)
 const offline=JSON.parse(JSON.stringify(saved))
 const loaded=f.migrate(offline,at+30*HOUR)
 assert.equal(loaded.guard.supplyHour,live.guard.supplyHour)
 assert.equal(loaded.guard.materials.kit,live.guard.materials.kit)
 assert.equal(loaded.guard.materials.metal,live.guard.materials.metal)
 assert.equal(loaded.guard.materials.medicine,2)
 assert.ok(live.guard.guns>=1)
 assert.ok(live.guard.armory.watch>=158&&live.guard.armory.watch<=180)
 assert.ok(loaded.guard.armory.rounds>=0)
 const g0=loaded.guard.guns,m0=loaded.guard.materials.metal,k0=loaded.guard.materials.kit
 f.migrate(loaded,at+30*HOUR)
 assert.equal(loaded.guard.guns,g0);assert.equal(loaded.guard.materials.metal,m0);assert.equal(loaded.guard.materials.kit,k0)
})

test('A legacy Kiên return funds logistics only from its actual return time, once',async()=>{
 const HOUR=3600000,base=Date.UTC(2026,0,1,17,30),probe=f.start(0,base)
 const {enlist}=await import('./dist/steward.js')
 const {sendKien,previewOrder}=await import('./dist/errands.js')
 const dur=previewOrder(probe,'salvage',base).end-base
 const at=Math.floor(base/HOUR)*HOUR+HOUR-Math.floor(dur/2),g=f.start(0,at)
 g.guard.next=at+5*86400000
 enlist(g,at)
 assert.ok(sendKien(g,'salvage',Math.floor((at+7*HOUR)/86400000),at))
 const j=g.guard.errand,guns=g.guard.guns
 const boundary=Math.floor(j.end/HOUR)*HOUR
 assert.ok(boundary>at&&j.end>boundary)
 const before=f.migrate(JSON.parse(JSON.stringify(g)),boundary+1)
 assert.ok(before.guard.errand)
 assert.equal(before.guard.materials,undefined)
 assert.equal(before.guard.guns,guns)
 const returned=f.migrate(JSON.parse(JSON.stringify(g)),j.end)
 assert.equal(returned.guard.errand,null)
 assert.deepEqual(returned.guard.materials,{metal:3,cloth:2,broken:1})
 assert.equal(returned.guard.guns,guns)
 const later=f.migrate(JSON.parse(JSON.stringify(returned)),j.end+1)
 assert.deepEqual(later.guard.materials,returned.guard.materials)
 assert.equal(later.guard.guns,guns)
})

test('only the falling sheets carry a negative bank, so the shader can tell them from still water',async()=>{
 const {createLandscape}=await import('./dist/landscape.js')
 const {waterMesh,seaTiles}=createLandscape()
 const bank=[waterMesh,...seaTiles].flatMap(m=>Array.from(m.flow).filter((_,i)=>i%3===2))
 assert.ok(bank.includes(-1))
 assert.ok(bank.every(v=>v===-1||v>=0))
})
