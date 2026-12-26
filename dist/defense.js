// The patrol is independent of Minh's current activity. Only three climbing
// lanes on one face are active at a time. Heights are absolute world metres.
import {log} from './life.js'
import {edge,floor,horde} from './valley.js'
const {sin,cos,min,max,floor:integer}=Math
const clamp=k=>max(0,min(1,k))
export const sectors=[
 {name:'Vách Tây',angle:-.829},
 {name:'Vách Nam',angle:-.355},
 {name:'Vách Đông',angle:.98}
]
export const mechanisms=['Lưới thả','Tấm đẩy','Thanh chắn']
export const lanes=sectors.map(({angle})=>[-1,0,1].map((side,id)=>{
 const a=angle+.158*side
 const [x,z]=edge(a,1.61)
 return {x,z,a,id}
}))
export function newGuard(t){
 return {guns:1,ammo:12,ready:0,down:{},trapped:0,repelled:0,zombies:0,
   next:t+18000,raid:null,seed:Math.floor(Math.random()*4294967296)}
}
export const fallTime=1350,feastTime=7300
const limit=-2.08
export const raidEnd=r=>(r.hit??r.stop)+fallTime+(r.hit==null?feastTime:0)
export function raidStatus(raid,t=Date.now()){
 if(!raid)return 'clear'
 if(raid.raiders.some(r=>r.hit==null&&t<r.stop))return 'climbing'
 return raid.raiders.some(r=>r.hit==null&&t>=r.stop+fallTime&&t<raidEnd(r))?'feeding':'falling'
}
export function climber(raid,r,t){
 if(t<r.start)return null
 const lane=lanes[raid.sector][r.lane],{x,z,a}=lane
 // The climb itself ends below the lip. Even a suspended tab, missed
 // animation or a very large time step cannot put a runner on the farm.
 const end=min(r.hit??Infinity,r.stop)
 const up=clamp((min(t,end)-r.start)/(r.stop-r.start))
 const fall=clamp((t-end)/fallTime)
 if(t>=raidEnd(r))return null
 const step=sin(up*66)
 const y=max(floor,min(limit,floor+(limit-floor)*up+.044*step))*(1-fall*fall)+floor*fall*fall
 const out=fall*.85
 return {x:x+sin(a)*out,z:z+cos(a)*out,a,y,step,fall,ground:(t-end-fallTime)/1000,active:t<end,trap:r.hit==null&&t>=r.stop}
}
export function tickGuard(g,t=Date.now(),random=Math.random){
 const b=g.guard
 if(!b.raid){
   if(t<b.next)return
   const sector=integer(random()*sectors.length),skip=random()<.45?integer(random()*3):-1
   const raiders=[]
   for(let lane=0;lane<3;lane++){
     if(lane===skip)continue
     const start=t+raiders.length*1850
     raiders.push({lane,start,stop:start+18000+integer(random()*9500)})
   }
   b.raid={sector,raiders}
   return 'incoming'
 }
 const {raiders,sector}=b.raid
 let event
 for(const r of raiders){
   if(r.hit==null&&!r.trapped&&t>=r.stop){
     r.trapped=true;b.trapped++;event=mechanisms[r.lane]
   }
 }
 if(raiders.every(r=>t>=raidEnd(r))){
   const n=raiders.filter(r=>r.trapped).length
   const summary=[]
   if(n)summary.push('Bẫy chặn '+n+' tên. Zombie đã ăn thịt '+(n===1?'hắn':'chúng')+' dưới chân vách.')
   if(raiders.length>n)summary.push('Minh đã đẩy lui '+(raiders.length-n)+' tên.')
   log(g.life,sectors[sector].name+' an toàn. '+summary.join(' ')+' Không ai lên được đỉnh.')
   b.raid=null;b.next=t+90000+integer(random()*90001)
   return 'clear'
 }
 return event
}
export function shoot(g,kind,id,t=Date.now()){
 const b=g.guard
 if(!Number.isInteger(id)||id<0||!b.guns||b.ammo<1||t<b.ready)return false
 if(kind==='raider'){
   const r=b.raid?.raiders[id]
   if(!r||r.hit!=null||r.trapped||t<r.start||t>=r.stop)return false
   r.hit=t;b.repelled++
 }else if(kind==='zombie'){
   if(!horde[id]||b.down[id]>t)return false
   b.down[id]=t+300000;b.zombies++
 }else return false
 b.ammo--;b.ready=t+(b.guns>1?280:560)
 return true
}

// Workers take a different shift every 24 seconds. Shuffle by garden, camp
// and block to keep the same scene on reload, also while the app is closed.
const tasks=[
 ['Gom củi khô về bếp','logs',-2.17,.04,-1.45,1.22],
 ['Gánh nước từ thùng lớn','pail',2.16,.04,.34,1.05],
 ['Mang bánh ra cổng trại','buns',.4,.04,0,1.52],
 ['Tuần tra hàng rào','lantern',-2.29,1.48,2.25,1.48],
 ['Chuyển lương thực vào lều','box',2,1.41,.37,-.26],
 ['Đưa thuốc cho người gác','medkit',-1.91,.32,-.65,1.66],
 ['Sửa cọc rào','hammer',2.49,1.37,2.51,.17],
 ['Soi đèn kiểm tra kho củi','lantern',-.49,1.41,-2.31,.03],
 ['Chia súp nóng cho cả trại','pail',-.29,1.15,1.86,1.26],
 ['Đóng thùng hàng trao đổi','hammer',.42,.24,1.48,.17],
 ['Nhặt củi dọc hàng rào','logs',2.39,1.54,-1.97,1.46],
 ['Mang túi cứu thương về lều','medkit',1.07,1.34,.18,-.29]
]
export function campWork(g,i,t=Date.now()){
 const shift=t/24000+i*.197,slot=integer(shift),u=shift-slot
 let seed=(g.guard.seed+Math.imul(i+1,2654435761)+Math.imul(integer(slot/tasks.length),2246822519))>>>0
 const order=tasks.slice()
 for(let j=order.length-1;j>0;j--){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const k=integer(seed/4294967296*(j+1))
   ;[order[k],order[j]]=[order[j],order[k]]
 }
 const [label,prop,x,z,x1,z1]=order[slot%tasks.length]
 // Leave and return to the common meeting point between jobs.
 const path=[[.34,1.32],[x,z],[x1,z1],[x,z],[x1,z1],[.34,1.32]]
 const j=integer(u*5),[a,b]=path[j],[c,d]=path[j+1],p=clamp((u*5-j)*1.32)
 const work=p===1&&j<4
 return {label,prop,x:a+(c-a)*p,z:b+(d-b)*p,yaw:Math.atan2(c-a,d-b),
   step:work?0:sin(p*17)*.71,bob:work?.076*sin(t*.013):.021*sin(p*34),work}
}
