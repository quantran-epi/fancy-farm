// No incident queue. Only samples taken while playing can establish contact.
// Transient observations are deliberately not serialised or replayed offline.
import {outerWalkers} from './wildlife.js'
import {bank} from './valley.js'
import {surrounded,contactPlace} from './perimeter.js'
const scans=new WeakMap()
export function scanStations(g,now,enabled){
 const r=g.rescue
 if(!enabled||r.call||r.job||r.clearing||g.power.cut||g.guard.raid||r.quietUntil>now){
   scans.delete(r)
   return null
 }
 const old=scans.get(r),next={at:now,posts:{}}
 if(old&&now>=old.at&&now-old.at<300)return null
 const previous=old&&now>old.at&&now-old.at<1400?old.posts:{}
 scans.set(r,next)
 const walkers=outerWalkers(now).filter(p=>bank(p.x,p.z)>.55)
 let need=null,alert=null
 for(const [target,s] of g.outposts.entries()){
   if(!s.crew||s.joined>now||r.rest?.[target]>now)continue
   const item=s.water<s.food?'water':'food'
   if(s[item]<=s.crew&&(!need||need.left>s[item])){
     const water=item==='water',amount=water?6:5
     need={target,item,left:s[item],gain:{[item]:amount},reward:water?{medicine:1,cloth:2}:{metal:3,cloth:1},
       reason:s[item]?'Còn '+s[item]+(water?' lít nước':' suất ăn')+' cho '+s.crew+' người':water?'Đã hết nước uống':'Đã hết lương thực',
       work:water?'Giao nước sạch':'Giao lương thực'}
   }
   for(const k of [2,3]){
     if(k===2&&s.wounded?.until>now)continue
     const c=surrounded(target,k,now,walkers)
     if(!c)continue
     const key=target*4+k,prior=previous[key]
     const ids=c.pack.map(w=>w.id)
     const same=prior?.ids.filter(id=>ids.includes(id))
     const post=next.posts[key]=same?.length>=3?{since:prior.since,ids:same}:{since:now,ids}
     if(now-post.since<2500||alert&&c.pack.length<=alert.contact.pack.length)continue
     alert={target,contact:c,blockedRoute:true,gain:{},reward:{broken:1,metal:2}}
     alert.reason=c.pack.length+' zombie đang áp sát hàng rào phía '+(c.side>0?'đông':'tây')
     alert.work='Giải vây '+contactPlace(alert)
   }
 }
 if(!alert&&!need)return null
 scans.delete(r)
 return alert??need
}
export function finishAlert(r,q,at){
 const rest=r.rest??={}
 // Suppress repeats after the station falls back or a team clears the lane.
 // Neither deadline creates a call. Every new call requires fresh evidence.
 rest[q.target]=at+(q.start?20:10)*60000
 r.quietUntil=at+240000
 if(q.contact&&q.start==null)r.clearing={...q,released:at}
}
