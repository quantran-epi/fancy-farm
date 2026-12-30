import {start,migrate} from '../dist/farm.js'
import {syncConflict} from '../dist/conflict.js'
import {syncOutside} from '../dist/outsiders.js'
import {leaderOf} from '../dist/residents.js'
import {reserveFood} from '../dist/frontier.js'
import assert from 'node:assert/strict'
const hour=3600000,begin=Date.UTC(2026,11,30,0)
// --trails exercises the 100 ms foraging simulation. The default checks
// the social model over a full week at three different seeds.
const trails=process.argv.includes('--trails')
const step=trails?2000:20000,hours=trails?24:168
for(const seed of [0,157,454]){
 let g=start(0,begin),N=0,serial=0,raids=0,ambush=0,joint=0
 g.guard.seed=seed
 let n={},stale=0,max=0
 for(let dt=step;dt<=hours*hour;dt+=step){
   const at=begin+dt
   if(trails)syncOutside(g,at,true)
   syncConflict(g,at,true)
   let w=g.frontier
   for(const e of w.society?.events??[])if(e.id>serial)n[e.type]=(n[e.type]||0)+1
   serial=w.society?.serial||0
   if(w.battle&&w.battle.at===at){
     raids++
     if(w.battle.ambush)ambush++
     if(w.battle.joint)joint++
   }
   if(dt%60000===0){
     const ids=new Set()
     for(const [i,s] of w.groups.entries()){
      const town=w.towns[i]
      assert.equal(town.list.length,s.people)
      if(s.people)assert.ok(leaderOf(town))
      assert.ok((w.places?.[i]?.length||0)<=8)
      assert.ok(town.list.every(p=>p.log.length<=4))
      assert.ok(reserveFood(g,i).food>=0&&s.water>=0&&s.meds>=0&&s.ammo>=0)
      if(i>=5&&!s.injured&&town.list.some(p=>p.action===9))stale++
      for(const p of town.list){assert.ok(!ids.has(p.id));ids.add(p.id)}
     }
     for(const c of w.convoys??[]){
       assert.ok(c.arrive>c.at&&c.people.length>=1&&c.people.length<=2)
       for(const p of c.people){assert.ok(!ids.has(p.id));ids.add(p.id)}
     }
     assert.ok((w.convoys??[]).length<=5)
     assert.ok(g.outposts.every(s=>s.crew===8))
     if(dt%(6*hour)===0){
       const data=JSON.stringify(g);max=Math.max(max,data.length)
       g=migrate(JSON.parse(data),at);N++
     }
   }
 }
 assert.equal(stale,0,'Recovered patients should return on the same tick')
 console.log(JSON.stringify({seed,N,serial,raids,ambush,joint,n,stale,max,cycle:g.frontier.groups.map(s=>s.cycle)}))
}
