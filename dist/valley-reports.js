import {clockText,minuteOf,dateText} from './climate.js'
const stamp=t=>dateText(t)+' · '+clockText(minuteOf(t))
export function latestNews(w){
 const e=w.society?.events[0]
 if(!e)return ''
 return '<button class="valleyNews" data-a="news"><span>'+stamp(e.at)+' · Bản tin thung lũng ›</span><b>'+e.title+'</b></button>'
}
// Follow snapshots only inside this read-only report. A missing older entry
// still has a title, but it cannot resolve to the camp's current occupants.
function chain(e,byId){
 const first=e.after
 if(!first)return ''
 const label='Tiếp nối #'+first.id+' · '+first.title
 if(!byId.has(first.id))return '<small>'+label+'</small>'
 const steps=[]
 let ref=first
 let before=e.id
 while(ref&&ref.id<before){
   const prev=byId.get(ref.id)
   if(!prev)break
   steps.unshift('<li><small>'+stamp(prev.at)+' · #'+prev.id+'</small>'+
     (prev.id===first.id?'':'<b>'+prev.title+'</b>')+
     (prev.reason?'<p>'+prev.reason+'</p>':'')+
     (prev.via?'<small>'+prev.via.title+'</small>':'')+'<p>'+prev.detail+'</p></li>')
   before=ref.id
   ref=prev.after
 }
 return '<details><summary>'+label+'</summary><ol>'+steps.join('')+'</ol></details>'
}
export function newsPanel(w){
 const events=w.society?.events||[],byId=new Map(events.map(e=>[e.id,e]))
 return events.map(e=>'<article class="newsItem"><small>'+stamp(e.at)+' · #'+e.id+'</small><b>'+e.title+'</b>'+
  (e.reason?'<p>'+e.reason+'</p>':'')+'<p>'+e.detail+'</p>'+
  (e.via?'<small>Nhờ #'+e.via.id+' · '+e.via.title+'</small>':'')+
  chain(e,byId)+'</article>').join('')
}
