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
export const skies=['Trời quang','Nhiều mây','Mưa','Sương mù','Dông bão','Tuyết rơi','Băng giá']
const icons=['☀️','☁️','🌧️','🌫️','⛈️','🌨️','❄️']
export const storm=4,snow=5,frost=6
export const isRain=sky=>sky===2||sky===storm
export const rainLevel=sky=>sky===storm?1.8:sky===2?1:0
export const skyStep=3*60000
export const nextSkyCheck=t=>(Math.floor(t/skyStep)+1)*skyStep

// A single reproducible timeline for the clock, forecast and wet soil.
// Five short intervals share a passing front. Multi-hour humidity leaves
// stretches of dry ground between wet spells, even with a fast sky.
function sample(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return ((n^(n>>>16))>>>0)/4294967296
}
function skyForSlot(slot){
 const block=Math.floor(slot/5),start=block*5*skyStep
 const s=season(start),hour=minuteOf(start)%1440/60
 const age=slot-block*5
 const night=hour<8||hour>=19
 const humid=sample(Math.floor(block/16)+413)<[.39,.55,.27,.21][s]
 const front=sample(block*13+3),shift=sample(block*13+4)
 const rainChance=humid?[.22,.34,.21,.11][s]:[.011,.019,.008,.004][s]
 if(s===3){
   const cold=sample(block*13+9)
   if(cold<(night?.18:.108)){
     if(age===0||age===4)return frost
     return snow
   }
   if(cold<(night?.36:.137))return frost
 }
 if(front<rainChance){
   const begin=shift<.5?0:1,end=sample(block*13+6)<.54?3:4
   if(age<begin||age>end)return 1
   if(age>begin&&age<end&&sample(block*13+7)<[.29,.78,.46,.07][s])return storm
   return 2
 }
 if(night&&front<rainChance+[.26,.09,.17,.29][s]&&age<2+Math.floor(shift*4))return 3
 const cloud=sample(slot*7+9)*.69+shift*.31
 return cloud<[.54,.44,.35,.48][s]+(humid?.08:0)?1:0
}
// Reuse recent slots across the main beds and Tâm's kitchen garden.
// Keep memory bounded even when catching up many months offline.
const history=new Int32Array(2048).fill(-1),conditions=new Uint8Array(history.length)
export function skyAt(t){
 const n=Math.floor(t/skyStep),index=n&(history.length-1)
 if(history[index]!==n){
   history[index]=n
   conditions[index]=skyForSlot(n)
 }
 return conditions[index]
}
export function skyForecast(t,horizon=30*60000){
 const spans=[]
 for(let at=t;at<t+horizon;at=nextSkyCheck(at)){
   const sky=skyAt(at),prior=spans.at(-1)
   if(!prior||prior.sky!==sky){
     const air=climate(at)
     spans.push({at,sky,icon:air.icon,label:air.label,clock:air.clock})
   }
 }
 return spans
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
   label:sky===0&&night<.4?'Nắng':skies[sky],icon:night>.48&&sky===0?'🌙':icons[sky]}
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
 const direct=[1,.59,.27,.2,.13,.33,.52][sky]*day+.12*night
 return [east,south,direct,dusk*direct]
}

// Distant sheet lightning and its rumble share the same clock in both
// camera modes. One soft pulse per front segment, with no rapid flashes.
export function thunderAge(t){
 const period=36000,slot=Math.floor(t/period)
 return t-slot*period-3200-Math.floor(sample(slot+842)*14800)
}
