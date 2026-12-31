// An agreement between two outside bands only. The ids and both settlement
// cycles are checked on every read, including reads from old save slots.
import {recordTheft} from './intervention.js'
import {gangs,districts,availablePeople,reserveFood} from './frontier.js'
import {record,validMemory,bond} from './valley-memory.js'
import {HOUR} from './climate.js'
const name=i=>districts[i].name
export function compact(w,i,t){
 const q=w.groups[i]?.compact
 if(!q||!gangs.includes(i)||!gangs.includes(q.other)||q.at>t||q.until<=t||
   w.groups[q.other]?.compact?.id!==q.id||!validMemory(w,q))return
 return q
}
export function partnerFor(w,selected,plans,t){
 const {from,target,kind,betrayal}=selected
 if(betrayal||kind===5||districts[target].hostile)return
 const pact=compact(w,from,t)
 if(!pact&&kind!==3)return
 return plans.find(p=>{
   const i=p.from
   if(i===from||p.target!==target||!gangs.includes(i)||p.betrayal)return false
   if(pact)return i===pact.other
   return !compact(w,i,t)&&!(bond(w,from,i,t)?.value<0)
 })?.from
}
export function mobilize(w,b){
 const {from,target,ally,at}=b
 if(b.betrayal){
   const agreement=compact(w,from,at)
   if(!agreement||agreement.other!==target)return
   delete w.groups[from].compact;delete w.groups[target].compact
   const e=record(w,at,'betrayal',[from,target],name(from)+' lật kèo với '+name(target),
     w.groups[from].leader+' phá giao ước và đưa người đi cướp kho của đồng minh cũ.',agreement,b.reason)
   b.after=e
   return
 }
 if(ally==null||!gangs.includes(from)||!gangs.includes(ally)||ally===from||ally===target)return
 const pact=compact(w,from,at)
 if(!pact){
   const e=record(w,at,'compact',[from,ally],name(from)+' bắt tay với '+name(ally),
     'Hai băng hẹn cùng xuất quân trong 2 giờ. Bên hỗ trợ được chia chiến lợi phẩm nếu có.',b.after,b.reason)
   const {id,cast,title}=e
   for(const [i,other] of [[from,ally],[ally,from]])w.groups[i].compact={id,cast,at,title,other,until:at+2*HOUR}
   b.after=e
 }
 w.groups[ally].ammo-=2
 b.joint=true
}
export function presentAlly(w,b,t){
 if(b.ally==null)return false
 const other=w.groups[b.ally]
 return !!other?.people&&!(other.secured>t)&&other.owner==null&&availablePeople(other,t)>=2&&
   (b.allyCycle==null||other.cycle===b.allyCycle)&&(!b.joint||compact(w,b.from,b.at)?.other===b.ally)
}
// Loot is split out of the victim's actual remaining stock. The original
// delivery was already accounted for, so never undo or pay for it again.
export function loot(g,b,key,requested,support){
 const w=g.frontier,store=i=>key==='food'?reserveFood(g,i):w.groups[i]
 const src=store(b.target),n=Math.min(requested,src[key])
 const share=support&&b.joint?Math.floor(n/2):0
 src[key]-=n
 store(b.from)[key]+=n-share
 if(share)store(b.ally)[key]+=share
 if(key==='food'){
   recordTheft(w,b.target,b.from,n-share)
   if(share)recordTheft(w,b.target,b.ally,share)
 }
 const unit=key==='food'?' phần ăn':key==='water'?' bình nước':' túi thuốc'
 return !n?'Kho đã trống, toán cướp rút lui tay không':
   (key==='food'?'Bị cướp ':'Mất ')+n+unit+(share?' · '+name(b.ally)+' lấy '+share+unit:'')
}
export function ambushScore(b,w,watch,sentry,help){
 if(!b.ambush)return 0
 if(watch||sentry!=null||help>0||b.intel>0)return -7
 return 4
}
