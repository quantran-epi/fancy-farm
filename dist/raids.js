// Inter-camp raids stay entirely on the far bank. The two gang members
// share a skiff and a single cargo ledger, separate from Minh and his guard.
import {recordTheft} from './intervention.js'
import {outerRoute,pathPoint,camps,groundY} from './valley.js'
import {parties,gang,raidingPair} from './camp-people.js'
import {smooth} from './rig.js'
const {min,max,hypot,sin,cos,atan2,PI}=Math
const landings=[
 [[-26,7],[-21,7],[-18,8.1],[-15.5,11],[-10.7,14.5]],
 [[27.25,6.36],[22,6.36],[21.8,10.7],[18.5,13.8],[11,14.8]],
 [[-8.3,19.9],[-8.3,16.9],[-7.1,15.76]],
 [[9.2,20.4],[9.2,16.9],[7.52,15.75]],
 [[3.2,21],[3.2,16.8]]
].map((points,i)=>outerRoute(i,points))
export const raidTracks=landings.map((dest,i)=>{
 if(i===gang)return null
 const path=landings[gang].slice(),start=path.findLast(p=>!p.boat).length
 let end
 for(const p of dest.slice().reverse()){
   const a=path.at(-1)
   const length=a.length+hypot(p.x-a.x,p.y-a.y,p.z-a.z)
   if(!p.boat&&a.boat)end=length
   path.push({...p,length})
 }
 // Stop outside the palisade.
 return {path,start,end,limit:path.at(-1).length-1.36}
})
const walkIn=3.1
export function raidPoint(r,d=r.d){
 const {path,start,end}=raidTracks[r.target]
 return pathPoint(path,max(0,d-walkIn),r.phase==='back',start,end)
}
export function skiffPose(r){
 const {start,end,limit}=raidTracks[r.target],d=max(start+1.31,min(end-1.31,r.d-walkIn))+walkIn
 const p=raidPoint(r,d),before=raidPoint(r,d-.62),after=raidPoint(r,d+.62)
 return {...p,a:atan2(after.x-before.x,after.z-before.z)+(r.phase==='back'?PI*smooth((limit+walkIn-r.d)/4):0)}
}
export function alarm(r,i){
 return r?.target===i?smooth((r.d-walkIn-raidTracks[i].limit+6)/6):0
}
// Both sides and the gate sample the same clock. The decision to take
// supplies still belongs exclusively to defend(), including after a reload.
export function gateScene(r,t){
 if(!r||!r.until)return null
 const age=8.2+(t-r.until)*.001
 const retreat=r.phase==='back'?walkIn+raidTracks[r.target].limit-r.d:0
 if(retreat>=4.1||age<0)return null
 const open=(smooth((age-2.1)/1.65)*.53-smooth((age-3.9)/.89)*.31+smooth((age-5)/1.42)*.54)
 const close=smooth((retreat-(r.haul?.68:0))/1.24)
 return {age,retreat,gate:open*(1-close),grab:smooth((age-6.34)/1.75)*(1-smooth(retreat/1.14))}
}
function atEntrance(p,r,scene,j){
 const {age,retreat,grab}=scene,c=camps[r.target]
 const move=(start,duration)=>smooth((age-start)/duration)
 const clear=smooth((retreat-1.05)/3.05),turn=smooth((retreat-.47)/1.64)
 const flank=move(.1,1.8)-move(4.94,2.38)
 const push=move(.56,1.53),pushBack=move(3.91,.97)-move(4.98,1.39)
 const dx=j?-.62+1.02*push-.36*pushBack:.62+1.16*flank+.52*move(5.05,1.76)
 const dz=j?3.48-.32*push+.52*pushBack-.43*move(5.28,1.39):3.48+.73*flank+.47*move(5.14,1.73)
 const heading=j?PI-.49*(push-move(1.58,.69))-.24*pushBack:
   PI+.32*flank-.74*(move(3.41,1.08)-move(4.62,.86))-.24*move(5.3,1.75)
 const yaw=heading+(j?-1:1)*PI*turn
 p.yaw=yaw+atan2(sin(p.yaw-yaw),cos(p.yaw-yaw))*clear
 p.x+=(c.x+dx-p.x)*(1-clear)
 p.z+=(c.z+dz+min(retreat,2.8)*(j?.73:.58)-p.z)*(1-clear)
 p.y=groundY(p.x,p.z)
 const gait=j?push*(1-push)+pushBack*(1-pushBack)+grab*(1-grab):flank*(1-flank)
 p.step=(1-clear)*min(.83,gait*3.1+min(1,retreat)*.78)*sin(age*10+j)+p.step*clear
 p.aim=j?0:move(.31,1.28)*(1-turn)
 p.duck=j?.23*grab+.083*pushBack:.12*flank+.037*p.aim
 if(j){
   p.brace=move(1.55,.59)*(1-move(3.75,.32)+move(4.91,.41)-move(5.98,.41))
   p.grab=grab
   if(r.haul)p.lift=1-grab
 }
}
export function raidActors(r,t){
 const boat=skiffPose(r),scene=gateScene(r,t)
 const back=r.phase==='back',sign=back?-1:1,trail=raidTracks[r.target]
 const edge=min(r.d-walkIn-trail.start,trail.end+walkIn-r.d)
 const boarding=smooth((edge+.58)/1.89),line=smooth((r.d-walkIn)/1.77)
 return raidingPair.map((k,j)=>{
   const fan=smooth((r.d-walkIn-trail.limit+3.8)/3.8)
   const member=parties[gang][k],d=r.d-j*1.12*line*(1-fan),p=raidPoint(r,d)
   const before=raidPoint(r,d-.62),after=raidPoint(r,d+.62)
   p.yaw=atan2(after.x-before.x,after.z-before.z)+(back?PI:0)
   const distance=r.d-walkIn
   if(distance<0){
     const [u,v]=member.post,c=camps[gang],f=smooth(r.d/walkIn)
     const x=u+c.x,z=v+c.z
     p.yaw=atan2(p.x-x,p.z-z)+(back?PI:0)
     p.x=x+(p.x-x)*f;p.z=z+(p.z-z)*f
   }
   // Cross the bow to a seat, even while the hull is still moored.
   if(boarding){
     const offset=j?-.56:.56
     p.x+=(boat.x+sin(boat.a)*offset-p.x)*boarding
     p.z+=(boat.z+cos(boat.a)*offset-p.z)*boarding
     p.y+=(boat.y-p.y)*boarding
     const turn=boat.a-p.yaw
     p.yaw+=atan2(sin(turn),cos(turn))*boarding
   }
   const flank=(j?1:-1)*(.43*(1-line)*smooth(r.d/walkIn)+.62*fan+.204*line*(1-fan)*(1-boarding))
   p.x+=flank*cos(p.yaw)*sign;p.z-=flank*sin(p.yaw)*sign
   const shooting=!j&&t<r.flash,s=t/1000
   p.step=sign*.89*sin(5.35*r.d+j*2)*(1-boarding)
   if(scene)atEntrance(p,r,scene,j)
   return {...p,member,i:gang,boat:j?(p.boat||boarding>.46):edge>0,s,away:distance>0,raiding:true,
    phase:'move',prop:j&&r.haul?'box':null,shooting,
    yaw:shooting?r.aim:p.yaw,kick:shooting?(r.flash-t)/460:0}
 })
}

function launch(o,t,seed){
 if(o.runners[gang].vacant||o.runners[gang].secured>t){o.nextRaid=t+30000;return}
 const candidates=o.runners.map((r,i)=>({i,weight:r.vacant?0:min(6,r.food)})).filter(c=>c.i!==gang&&c.weight)
 if(!candidates.length){o.nextRaid=t+30000;return}
 const choices=candidates.length>1?candidates.filter(c=>c.i!==o.lastRaid?.target):candidates
 const n=o.raidIndex=(o.raidIndex||0)+1
 let roll=Math.imul(seed^Math.imul(n,0x9e3779b1),0x45d9f3b)>>>0
 roll=Math.imul(roll^(roll>>>16),0x45d9f3b)>>>0
 let pick=roll%choices.reduce((v,c)=>v+c.weight,0)
 const target=choices.find(c=>(pick-=c.weight)<0).i
 o.raid={id:t,target,d:0,phase:'out',rounds:18+((roll>>>5)%23),contact:0,haul:0,stolen:0,roll:roll>>>8}
}
function defend(o,r,t,posted){
 const i=r.target,v=o.runners[i]
 const adults=parties[i].filter(p=>p.scale>.6).length
 const absent=(v.d>0||v.hurt>t?1:0)+(o.visit?.order.i===i?1:0)
 const resistance=10+8*max(0,adults-absent)+(r.rounds<6?12:0)
 if(posted)r.reason='Lính của Minh đã đẩy lui toán cướp'
 else if(v.escortUntil>t){
   r.reason='Đội bảo hộ của Minh giữ được cổng'
   if(v.escortOnce){v.usedEscort=true;v.escortUntil=t}
 }else if(!v.food)r.reason='Kho đã trống'
 else if(r.roll%100<resistance)r.reason='Người trong trại giữ được cổng'
 else{
   r.haul=r.stolen=min(v.food,1+r.roll%2)
   v.food-=r.stolen
   v.report='Bị Dốc Đỏ cướp '+r.stolen+' phần ăn'
   v.next=min(v.next,t+2400)
 }
 r.phase='back'
}
export function raidEncounter(o,id,a,p,t,dist){
 const r=o.raid
 if(dist>1.51)return
 if(r.rounds&&!(r.flash>t)){
   r.rounds--;r.flash=t+460;r.aim=atan2(a.x-p.x,a.z-p.z)
   o.down[id]=t+35000;delete o.pursuit.actors[id]
 }else if(!r.rounds&&dist<1.43&&++r.contact>=6&&!r.reason){
   r.reason=r.haul?'Bị zombie vây, bỏ lại chiến lợi phẩm':'Bị zombie chặn đường'
   r.phase='back';r.haul=0
 }
}
export function advanceRaid(o,t,dt,live,seed,posted=false,world){
 o.nextRaid??=t+60000
 if(!o.raid&&live&&t>=o.nextRaid)launch(o,t,seed)
 const r=o.raid
 if(!r)return
 if(r.phase==='siege'){
   if(t>=r.until)defend(o,r,t,posted)
   return
 }
 const speed=raidPoint(r).boat?3.48:r.d<walkIn?1.75:r.phase==='back'?3.55:3.09
 if(r.phase==='out'){
   const end=walkIn+raidTracks[r.target].limit
   r.d=min(end,r.d+dt*speed)
   if(r.d===end){r.phase='siege';r.until=t+8200}
 }else{
   r.d=max(0,r.d-dt*speed)
   if(r.d)return
   const home=o.runners[gang]
   home.food+=r.haul
   recordTheft(world,r.target,gang,r.haul)
   o.lastRaid={target:r.target,at:t,stolen:r.stolen,delivered:r.haul,reason:r.reason||''}
   // A loaded skiff or a wounded, empty-handed crew won't head straight
   // back out. The gang regroups and eats from its own stock.
   o.nextRaid=t+(12+min(8,home.food)*3+(r.reason?8:0)+r.roll%13)*60000
   delete o.raid
 }
}
export function robberyStatus(o){
 const r=o.raid??o.lastRaid
 if(!r)return ''
 const site=camps[r.target].name
 if(!o.raid)return site+' · '+(r.reason||'Dốc Đỏ đã mang về '+r.delivered+' phần ăn')
 if(r.phase==='siege')return site+' đang chống cướp ở cổng'
 if(r.phase==='back')return site+' · '+(r.reason||'Đang mang về '+r.haul+' phần ăn')
 return (raidPoint(r).boat?'Đang chèo thuyền tới ':'Đang đi cướp ')+site+(r.pressure?' · Zombie đuổi theo':'')
}
