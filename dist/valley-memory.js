// Only the groups present at an event can act on its memory. References in
// the journal are snapshots, never recursive copies of the previous episode.
const minute=60000
export function society(w){
 return w.society??={serial:0,events:[],decisions:{},ties:{},next:w.last+24000}
}
export function validMemory(w,event){
 return !!event&&event.cast.every(([i,cycle])=>{
   const s=w.groups[i]
   return s?.people&&s.cycle===cycle
 })
}
export function record(w,at,type,ids,title,detail,parent,reason=''){
 const n=society(w)
 const cast=ids.map(i=>[i,w.groups[i].cycle])
 const event={id:++n.serial,at,type,cast,title,detail,reason}
 if(parent)event.after={id:parent.id,title:parent.title}
 n.events.unshift(event)
 n.events.length=Math.min(36,n.events.length)
 return event
}
export function decisionAt(w,i,t){
 const d=w.society?.decisions[i]
 return validMemory(w,d)&&d.at<=t&&t<d.until?d:null
}
export function decision(g,i,t,action,value){
 const w=g.frontier,s=w?.groups[i]
 if(!s?.people)return
 const n=society(w),old=decisionAt(w,i,t)
 if(n.decisions[i]?.at>t)return
 const weight=Math.max(-4,Math.min(4,(old?.weight||0)+value))
 const title='Minh '+action
 const detail=s.leader+(value<0?' dè chừng người trên đồi.':' tin tưởng đội gác hơn.')
 const entry=record(w,t,'decision',[i],title,detail,old)
 n.decisions[i]={...entry,weight,until:t+24*minute,refused:value<0}
 return entry
}
export function tradeTie(w,from,to,t){
 const edge=w.society?.ties[from+'-'+to]
 return validMemory(w,edge)&&edge.at<=t&&edge.until>t?edge:null
}
// A shared watch never cancels the debt on a supply run. One camp can
// staff only one external post, even after two successful interventions.
export function patrol(w,from,t){
 const p=w.society?.patrols?.[from]
 return validMemory(w,p)&&p.at<=t&&p.until>t?p:null
}
export function tie(w,from,to,t){
 const p=patrol(w,from,t)
 return p?.cast[1][0]===to?p:tradeTie(w,from,to,t)
}
export function connect(w,event,minutes=18){
 const [[from],[to]]=event.cast
 const n=society(w),edge={...event,until:event.at+minutes*minute}
 if(event.type==='watch'){
   // Move watches created by the first release out of the trade ledger.
   for(const [k,v] of Object.entries(n.ties))if(v.type==='watch'&&v.cast[0][0]===from)delete n.ties[k]
   const patrols=n.patrols??={}
   patrols[from]=edge
 }else n.ties[from+'-'+to]=edge
}
export function forgetGroup(w,i){
 const n=w.society
 if(!n)return
 delete n.decisions[i]
 for(const ledger of [n.ties,n.patrols||{}]){
   for(const [k,v] of Object.entries(ledger))if(v.cast.some(([id])=>id===i))delete ledger[k]
 }
 if(n.recent)n.recent=n.recent.filter(p=>p.from!==i&&p.target!==i)
}
// Seed once per save. Reading a report, rendering, or opening the game
// offline must not consume a draw or affect the hill's own RNG.
export function randomValley(g){
 const n=society(g.frontier)
 let x=n.random??(g.guard.seed^0x591d64a1)
 x^=x<<13;x^=x>>>17;x^=x<<5
 n.random=(x>>>0)||1
 return n.random/4294967296
}
