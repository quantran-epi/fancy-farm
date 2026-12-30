// The perimeter belongs to the post. No radio, shared truck or hill supplies.
// Only sustained contact with the same walkers in a live session starts fire.
import {outerWalkers} from './wildlife.js'
import {bank} from './valley.js'
import {surrounded} from './perimeter.js'
const scans=new WeakMap()
export function defendStations(g,now,live){
 const r=g.rescue
 let changed=false
 for(const s of g.outposts??[]){
   const q=s.sweep
   if(!q||now<q.released+5600)continue
   s.lastSweep={at:q.released,side:q.contact.side,count:q.contact.pack.length,spent:q.spent}
   delete s.sweep
   changed=true
 }
 if(!live||!g.outposts){scans.delete(r);return changed}
 const old=scans.get(r),next={at:now,posts:{}}
 if(old&&now>=old.at&&now-old.at<300)return changed
 const previous=old&&now>old.at&&now-old.at<1400?old.posts:{}
 scans.set(r,next)
 let walkers
 for(const [target,s] of g.outposts.entries()){
   if(!s.crew||s.joined>now||s.sweep||s.lastSweep?.at>now-600000||
     g.guard.raid?.sector===target||r.job?.contact&&r.job.target===target)continue
   walkers??=outerWalkers(now).filter(p=>bank(p.x,p.z)>.55)
   // The two automated mounts cover opposite walls, including while
   // the patrol is deployed. The crew never leaves the compound.
   for(const slot of [2,3]){
     const contact=surrounded(target,slot,now,walkers)
     if(!contact)continue
     const key=target*4+slot,prior=previous[key]
     const ids=contact.pack.map(w=>w.id),same=prior?.ids.filter(id=>ids.includes(id))
     const post=next.posts[key]=same?.length>=3?{since:prior.since,ids:same}:{since:now,ids}
     if(now-post.since<2500)continue
     const spent=Math.min(s.ammo,2*ids.length)
     s.ammo-=spent
     s.sweep={target,contact,at:now,spent,released:now+2000+ids.length*700}
     changed=true
     break
   }
 }
 return changed
}
