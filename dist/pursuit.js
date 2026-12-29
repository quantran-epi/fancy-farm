// Only zombies near a delivery route can see a courier. Each has a small
// connected patch of walkable ground around its home. An edge back to the
// parent guarantees a way home even if pursuit ends behind an obstacle.
const {abs,min,max,hypot,atan2,sin,cos,round}=Math
const cell=.24,range=3.86
const dist2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const key=(x,z)=>round(x/cell)*512+round(z/cell)
export function buildPursuit(horde,routes,groundY,open){
 const patches=new Map(),reserved=new Set()
 const trail=routes.flat()
 for(const [id,home] of horde.entries()){
   const close=trail.filter(p=>dist2(p,home)<range**2)
   if(!close.length)continue
   const nearby=horde.filter(o=>o!==home&&dist2(o,home)<6.4**2)
   const nodes=[{...home,parent:0,edges:[]}],seen=new Map([[key(home.x,home.z),0]])
   for(let i=0;i<nodes.length;i++){
     const p=nodes[i]
     for(const [dx,dz] of [[0,1],[0,-1],[-1,0],[1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
       const x=p.x+dx*cell,z=p.z+dz*cell,k=key(x,z)
       let n=seen.get(k)
       if(n===undefined){
         const q={x,z},r=hypot(x-home.x,z-home.z)
         // Keep a clear strip for scouts and their packs. The gap between
         // neighbouring territories keeps two pursuers from overlapping.
         if(r>2.69||!open(x,z)||nearby.some(o=>dist2(o,q)<(r+.91)**2)||
            trail.some(a=>dist2(a,q)<1.09**2)||!close.some(a=>dist2(a,q)+r*r*.35<dist2(a,home)+.22)){
           seen.set(k,-1);continue
         }
         const y=groundY(x,z)
         if(abs(y-p.y)>.84*cell*hypot(dx,dz))continue
         n=nodes.length
         nodes.push({x,z,y,parent:i,edges:[]})
         seen.set(k,n)
         for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)reserved.add(k+a*512+b)
       }
       if(n>=0&&abs(nodes[n].y-p.y)<=.84*cell*hypot(dx,dz))p.edges.push(n)
     }
   }
   if(nodes.length>1)patches.set(id,nodes)
 }
 // Choose targets from their live positions, never from a camera or
 // animation clock. A little hysteresis keeps a walker on the same scout.
 function step(d,positions,down,dt){
   const s=d.pursuit
   s.elapsed+=dt
   const now=s.start+s.elapsed*1000
   const chasing=s.actors
   // Blend back to the idle patrol over the last stretch behind the gate.
   // A courier can reach the shelter before the last walker reaches home.
   let fade=1
   if(d.phase==='return'){
     let far=0
     for(const r of d.runners)far=max(far,r.d)
     fade=min(1,far/1.78)
   }
   for(const r of d.runners)r.pressure=0
   for(const [id,nodes] of patches){
     let a=chasing[id]
     if(down[id]>now){delete chasing[id];continue}
     let target=-1,best=range**2
     const home=nodes[0],p=a||home
     for(const [i,at] of positions){
       if(dist2(home,at)>5.8**2||abs(at.y-p.y)>2.25)continue
       const score=dist2(p,at)+(at.y-p.y)**2-(a?.target===i?1.42:0)
       if(score>=best)continue
       // The stream and palisades interrupt sight. A walker can turn
       // towards a bridge, but cannot see through the opposite bank.
       if(!open((p.x+at.x)*.5,(p.z+at.z)*.5))continue
       target=i;best=score
     }
     if(!a){
       if(target<0)continue
       a=chasing[id]={x:home.x,y:home.y,z:home.z,yaw:home.a,goal:0,step:0,blend:0}
     }
     if(fade===0){delete chasing[id];continue}
     a.blend=min(a.blend,fade)
     a.target=target
     const at=positions.get(target)
     if(at){
       d.runners[target].pressure++
       a.blend=min(1,a.blend+dt*4)
     }
     let goal=nodes[a.goal]
     let distance=hypot(goal.x-a.x,goal.z-a.z)
     if(distance<.001){
       let next=goal.parent
       if(at){
         next=a.goal
         let error=dist2(goal,at)
         for(const k of goal.edges){
           const score=dist2(nodes[k],at)
           if(score+.001<error){next=k;error=score}
         }
       }else if(a.goal===0){
         a.blend=max(0,a.blend-dt*3)
         if(!a.blend)delete chasing[id]
         continue
       }
       a.goal=next;goal=nodes[next]
       distance=hypot(goal.x-a.x,goal.z-a.z)
     }
     const look=distance>.001?goal:at
     if(look){
       const delta=atan2(look.x-a.x,look.z-a.z)-a.yaw
       a.yaw+=atan2(sin(delta),cos(delta))*min(1,dt*10)
     }
     const travel=min(distance,dt*(at?1.73:1.39))
     if(travel>0){
       const k=travel/distance
       a.x+=(goal.x-a.x)*k;a.z+=(goal.z-a.z)*k;a.y+=(goal.y-a.y)*k
       a.step+=travel*6.6
     }
     a.walking=travel>0
   }
 }
 // Reuse saved goals only on the same patch. Expanding a fence can
 // move a patrol or invalidate a node while its target is still travelling.
 function restore(d){
   if(!d?.pursuit)return
   for(const [id,a] of Object.entries(d.pursuit.actors)){
     const goal=patches.get(+id)?.[a.goal]
     if(goal&&dist2(goal,a)<=(cell*1.42)**2&&open(a.x,a.z))continue
     const runner=d.runners[a.target]??(a.target===d.runners.length?d.raid:null)
     if(runner?.pressure>0)runner.pressure--
     delete d.pursuit.actors[id]
   }
 }
 return {step,restore,reserved:(x,z)=>reserved.has(key(x,z))}
}
