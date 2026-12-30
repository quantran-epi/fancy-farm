import {witnessFor,makeScene} from './valley-pressure.js'
import {connect,record,decisionAt,society} from './valley-memory.js'
import {faction} from './frontier.js'
import {guaranteed} from './diplomacy.js'
import {chapters,byConflict} from './chapter-stories.js'
export {chapters}
export const chapterStory=q=>q.scene??chapters[q.index]
// Draw without replacement per conflict. Remember only the current set,
// separately from the last 12 reports that the player can browse.
export function nextStory(w,kind){
 const pool=byConflict[kind]
 const seen=w.readChapters??={}
 const used=seen[kind]??=[...new Set((w.chronicles??[]).map(q=>q.index).filter(id=>pool.includes(id)))].reverse()
 const last=used.at(-1)
 if(used.length>=pool.length)used.length=0
 const options=pool.filter(id=>!used.includes(id)&&id!==last)
 let n=w.chapterSeed
 n=(Math.imul(n,1664525)+1013904223)>>>0
 w.chapterSeed=n
 const id=options[Math.floor(n/4294967296*options.length)]
 used.push(id)
 return id
}
export function beginChapter(g,b){
 const w=g.frontier
 w.chapterSeed??=g.guard.seed
 const witness=witnessFor(g,b)
 if(!witness)return
 const site=witness.i
 const scene=makeScene(g,b,witness)
 const story=scene?{scene}:{index:nextStory(w,b.kind)}
 const headlines=society(w).headlines??=[]
 headlines.unshift(chapterStory(story).title)
 headlines.length=Math.min(headlines.length,24)
 const {at:id,from,target,end}=b
 // Leave enough time for a pickup to go out after the encounter, without
 // delaying the next battle (at least 155 s after the present one).
 w.thread={id,...story,from,target,site,end,until:end+135000,
   cast:[from,target,site].map(i=>({i,cycle:w.groups[i].cycle,name:faction(g,i)}))}
}
export function sameCast(w,q){
 return q.cast.every(({i,cycle})=>w.groups[i].people&&w.groups[i].cycle===cycle)
}
// A previous survey or a map tap is not a sighting. Only a live overflight
// during this story reveals the clue, with an early warning before combat ends.
export function spotClue(g,i,t){
 const w=g.frontier,q=w.thread
 if(!q||q.site!==i||q.spotted||t<q.id||t>=q.until||!sameCast(w,q))return false
 q.spotted=t
 if(t<q.end&&w.battle?.at===q.id)w.battle.intel=12
 if(q.scene?.rumour){
   const origin=q.id===w.battle?.at?w.battle.origin:q.battleId
   const before=w.society?.events.find(e=>e.id===origin)
   const e=record(w,t,'sighting',[q.site,q.target,q.from],'Drone xác minh tin từ '+q.cast[2].name,
     q.scene.clue,before,t<q.end?'Đã báo trước cho bên phòng thủ.':'Đã kết thúc giao tranh.')
   q.confirmed={id:e.id,title:e.title}
 }
 return true
}
// Called only at the actual hand-off. Keep the timestamp in case a save
// settles a truck and its earlier battle together on the first tick back.
export function chapterMission(g,j){
 const w=g.frontier,q=w.thread
 if(!q||j.aborted||j.start<q.id||j.back>=q.until||!sameCast(w,q))return
 if(j.kind===0&&j.target===q.site){q.escort=j.back;q.unit=j.source}
 if(j.kind===5&&j.target===q.from)q.capture=j.back
}
export function finishChapter(g,t,report){
 const w=g.frontier,q=w.thread
 if(!q)return
 const story=chapterStory(q),s=w.groups[q.site],valid=sameCast(w,q)
 let at=Math.min(t,q.until)
 if(valid&&at<q.end)return
 // Only protection explicitly agreed for this generation can secure the
 // witness. A single-use escort must remain available for its own journey.
 const pactAt=Math.max(q.end,s.pact?.start??q.end)
 const pact=s.pact?.mode>=3&&pactAt<q.until&&guaranteed(s,pactAt)
 const first=Math.min(q.escort??Infinity,q.capture??Infinity,pact?pactAt:Infinity)
 const path=!valid?'lost':first<=at?(first===q.escort?'escort':first===q.capture?'capture':'pact'):
   at>=q.until?q.spotted?'scout':'quiet':null
 if(!path)return
 if(valid)at=Math.min(at,Math.max(q.end,first))
 const opening={escort:'Xe M'+(q.unit+1)+' đã đón đoàn.',capture:'Băng cầm đầu đã bị khống chế.',pact:'Đội bảo hộ đã mở lối.'}
 let text,change=''
 if(!valid)text='Một nhóm đã tan rã. Đội gác khép hồ sơ, chờ người mới đến.'
 else if(opening[path]){
   const prev=s.trust
   s.trust=Math.min(100,s.trust+(q.spotted?12:8))
   text=opening[path]+' '+story.safe
   change='Lòng tin '+prev+' → '+s.trust
 }else if(path==='scout'){
   const prev=s.fear
   s.fear=Math.max(0,s.fear-6)
   text='Đội gác đã xác minh dấu vết từ trên cao. Người dân tự tìm đường tránh.'
   change='Nỗi sợ '+prev+' → '+s.fear
 }else text=story.quiet
 if(valid){
   const battle=w.society?.events.find(e=>e.id===q.battleId)
   const event=record(w,at,'aftermath',[q.site,q.target,q.from],story.title,text,battle,change)
   if(q.confirmed)event.via=q.confirmed
   if(opening[path]){
     const action=decisionAt(w,path==='capture'?q.from:q.site,at)
     const sent=path==='pact'?s.pact.start:first
     if(action&&action.at===sent)event.via={id:action.id,title:action.title}
   }
   if(q.scene){
     if(opening[path]){
       delete s.cautiousUntil
       if(q.scene.local)s.protectedUntil=Math.max(s.protectedUntil||0,at+360000)
       else connect(w,{...event,cast:event.cast.slice(0,2),type:'watch'},6)
     }else if(path==='quiet')s.cautiousUntil=at+300000
   }
   q.eventId=event.id
 }
 const archive=w.chronicles??=[]
 archive.unshift({...q,at,path,text,change})
 archive.length=Math.min(archive.length,12)
 delete w.thread
 report(g,at,story.title+' · '+q.cast[2].name+' · '+text+(change?' '+change:''))
}
