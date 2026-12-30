import {fairTravelers} from './fair.js'
import {projectStatus,peacefulRoutes} from './valley-days.js'
import {civil,districts} from './frontier.js'
import {clockText,minuteOf,dateText} from './climate.js'
const stamp=t=>dateText(t)+' · '+clockText(minuteOf(t))
export function latestNews(w){
 const e=w.society?.events[0]
 if(!e)return ''
 if(['home','visit','market'].includes(e.type))
   return '<button class="valleyNews" data-a="news"><b>Chuyện từng nhà và bản tin ›</b></button>'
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
 return album(w)+events.map(e=>'<article class="newsItem"><small>'+stamp(e.at)+' · #'+e.id+'</small><b>'+e.title+'</b>'+
  (e.reason?'<p>'+e.reason+'</p>':'')+'<p>'+e.detail+'</p>'+
  (e.via?'<small>Nhờ #'+e.via.id+' · '+e.via.title+'</small>':'')+
  chain(e,byId)+'</article>').join('')
}

function storiesAtHome(w){
 return civil.filter(i=>w.groups[i].people&&w.groups[i].project?.cycle===w.groups[i].cycle)
   .sort((a,b)=>w.groups[b].project.recent-w.groups[a].project.recent)
}
export function homeNews(g,t,btn){
 const w=g.frontier,n=w.society
 if(peacefulRoutes(w,t)){
   const guests=fairTravelers(w,t),moving=guests.filter(p=>p.stage!=='stall')
   return '<article class="homeNews fair"><small>Đường chợ yên bình · Đến '+stamp(n.market.until)+'</small>'+
     '<b>'+n.market.title+'</b><p>'+n.market.detail+'</p>'+
     (guests.length?'<small>'+guests.map(v=>v.name).join(' · ')+'</small>':'')+
     (moving.length?'<small>'+moving.length+' người đang '+(moving[0].stage==='back'?'về trại':'tới chợ')+'</small>':'')+
     '<footer>'+btn('Xem chợ phiên','riverFair','alt')+(moving.length?btn('Theo đoàn','followFair-'+moving[0].id):'')+'</footer></article>'
 }
 const i=storiesAtHome(w)[0]
 if(i==null)return ''
 const p=w.groups[i].project,page=p.pages.at(-1)
 return '<article class="homeNews"><small>'+districts[i].name+' · '+projectStatus(g,i,t)+'</small>'+
   '<b>'+page.title+'</b><p>'+page.detail+'</p><footer><small>'+stamp(page.at)+'</small>'+
   btn('Xem trại','frontLook-'+i,'alt')+'</footer></article>'
}
function album(w){
 const ids=storiesAtHome(w)
 if(!ids.length)return ''
 return '<h2>Chuyện từng nhà</h2>'+ids.map(i=>{
   const p=w.groups[i].project
   return '<details class="homeStory"><summary>'+districts[i].name+' · '+p.title+
     '<small>'+p.worker+' · '+stamp(p.recent)+'</small></summary>'+
     p.pages.map(page=>'<div><small>'+stamp(page.at)+'</small><p>'+page.detail+'</p></div>').join('')+'</details>'
 }).join('')+'<h2>Diễn biến mới</h2>'
}
