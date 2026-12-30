// New offers use an absolute deadline in the save. Being offline is
// elapsed time, not an opportunity to restart or replay a decision.
import {HOUR} from './climate.js'
export const replyFor=Object.freeze({
 station:HOUR,visitor:2*HOUR,protection:3*HOUR,chapter:2*HOUR,rescue:HOUR,blockade:HOUR
})
export function timeLeft(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000))
 if(seconds<60)return seconds+' giây'
 const minutes=Math.ceil(seconds/60),hours=Math.floor(minutes/60),left=minutes%60
 return [hours?hours+' giờ':'',left?left+' phút':''].filter(Boolean).join(' ')
}
export function extendLiveDecisions(g,t){
 const extend=(e,from,kind,old=120000)=>{
   const start=e?.[from]
   if(Number.isFinite(start)&&e.until===start+old&&e.until>t&&!e.handled)e.until=start+replyFor[kind]
 }
 const boat=g.outside?.visit
 if(boat?.phase==='pickup')extend(boat,'arrived','visitor')
 extend(g.rescue?.call,'at','station')
 extend(g.frontier?.envoy,'arrive','protection')
 extend(g.frontier?.thread,'end','chapter',135000)
}
