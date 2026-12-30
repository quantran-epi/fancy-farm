import {clockText,minuteOf} from './climate.js'
const stamp=t=>clockText(minuteOf(t))
export function latestNews(w){
 const e=w.society?.events[0]
 if(!e)return ''
 return '<button class="valleyNews" data-a="news"><span>'+stamp(e.at)+' · Bản tin thung lũng ›</span><b>'+e.title+'</b></button>'
}
export function newsPanel(w){
 return (w.society?.events||[]).map(e=>'<article class="newsItem"><small>'+stamp(e.at)+' · #'+e.id+'</small><b>'+e.title+'</b>'+
  (e.after?'<small>Tiếp nối #'+e.after.id+' · '+e.after.title+'</small>':'')+
  (e.reason?'<p>'+e.reason+'</p>':'')+'<p>'+e.detail+'</p></article>').join('')
}
