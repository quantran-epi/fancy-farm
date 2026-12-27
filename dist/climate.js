// All farm dates use UTC+7, including when the browser is in another zone.
export const HOUR=3600000,DAY=24*HOUR,OFFSET=7*HOUR
export const localDay=t=>Math.floor((t+OFFSET)/DAY)
export const minuteOf=t=>Math.floor((t+OFFSET)/60000)
export const pad=n=>String(n).padStart(2,'0')
export const clockText=m=>[Math.floor(m/60)%24,Math.floor(m)%60].map(pad).join(':')
export const dateText=t=>{
 const d=new Date(t+OFFSET)
 return pad(d.getUTCDate())+'/'+pad(d.getUTCMonth()+1)
}
export const seasons=['Xuân','Hạ','Thu','Đông']
export const season=t=>Math.floor(((new Date(t+OFFSET).getUTCMonth()+11)%12)/3)
export const skies=['Trời quang','Nhiều mây','Mưa','Sương mù']
// Reproducible weather. A front may last several hours across a date change.
// Reopening an old save never rerolls a shower or needs a network request.
function sample(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
export function skyAt(t){
 const hr=Math.floor(t/HOUR),h=(hr+7)%24,s=season(t)
 for(let k=0;k<3;k++){
   const n=hr-k,chance=[.026,.047,.023,.012][season(n*HOUR)]
   if(sample(n*11+1)<chance&&sample(n*11+2)*3>=k)return 2
 }
 const front=sample(Math.floor(hr/3)*11+3),local=sample(hr*11+5)
 if((h<9||h>19)&&front<[.38,.1,.19,.51][s])return 3
 return front*.72+local*.28<[.59,.48,.38,.55][s]?1:0
}
export function sunTimes(t){
 const d=new Date(t+OFFSET),day=1+Math.floor((t+OFFSET-Date.UTC(d.getUTCFullYear(),0,1))/DAY)
 // Approximate solar noon and the horizon crossing at Sa Pa (22.34 N).
 const rad=Math.PI/180,b=2*Math.PI*(day-81)/365
 const decl=23.44*rad*Math.sin(b)
 const noon=12+(4*(105-103.844)-(9.87*Math.sin(2*b)-7.53*Math.cos(b)-1.5*Math.sin(b)))/60
 const lat=22.34*rad
 const half=Math.acos((Math.sin(-.833*rad)-Math.sin(lat)*Math.sin(decl))/(Math.cos(lat)*Math.cos(decl)))/(15*rad)
 return {noon,half,rise:Math.round(60*(noon-half)),set:Math.round(60*(noon+half))}
}
export function climate(t){
 const minutes=minuteOf(t),hour=(minutes%1440)/60
 const {noon,half,rise,set}=sunTimes(t)
 const edge=Math.abs(hour-noon)-half
 const night=Math.min(1,Math.max(0,.36+edge*1.25))
 const dusk=Math.max(0,1-Math.abs(edge)/.88)
 const sky=skyAt(t),s=season(t)
 return {minutes,date:dateText(t),clock:clockText(minutes),season:s,sky,night,dusk,
   sunrise:clockText(rise),sunset:clockText(set),
   label:sky===0&&night<.4?'Nắng':skies[sky],icon:['☀️','☁️','🌧️','🌫️'][sky]}
}

export function remaining(ms){
 const m=Math.max(1,Math.ceil(ms/60000))
 if(m<60)return m+' phút'
 if(m<1440)return Math.floor(m/60)+' giờ'+(m%60?' '+m%60+' phút':'')
 const h=Math.floor(m/60)%24
 return Math.floor(m/1440)+' ngày'+(h?' '+h+' giờ':'')
}

// Display the first full minute at which an action can be collected.
export function appointment(t){
 const at=Math.ceil(t/60000)*60000
 return clockText(minuteOf(at))+' ngày '+dateText(at)+'/'+new Date(at+OFFSET).getUTCFullYear()
}
export function countdown(ms){
 const m=Math.ceil(ms/60000)
 if(m<=0)return 'Đã đến lúc'
 const days=Math.floor(m/1440),hours=Math.floor(m/60)%24,minutes=m%60
 return [days&&days+' ngày',hours&&hours+' giờ',minutes&&minutes+' phút'].filter(Boolean).join(' ')
}

// Projected direction of the light over Sa Pa, direct intensity and warmth.
// Keep shadows finite near the horizon. The clock already advances in minutes.
export function sunlight(t,night,sky,dusk){
 const {noon,half}=sunTimes(t)
 const phase=Math.max(-1,Math.min(1,(minuteOf(t)%1440/60-noon)/half))
 const day=1-night
 const east=-Math.sin(phase*Math.PI/2)*1.23*day-.38*night
 const south=.22+.26*(1-phase*phase)*day
 const direct=[1,.59,.27,.2][sky]*day+.12*night
 return [east,south,direct,dusk*direct]
}
