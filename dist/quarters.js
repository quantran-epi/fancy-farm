// The annex is on the same circuit as Minh's kitchen. No camp state is
// copied into the room. Even the dishes come from the actual meal order.
import {chefId,chefName,diningRound,privateRoom,privateActor,suite,serveActor} from './chef.js'
import {minhParts} from './minh-view.js'
import {worker,houseWork,smooth,keyed,leafing} from './rig.js'
import {crewNames,onWatch,partner,uniform,roleOf} from './watch.js'
import {offDuty} from './crew.js'
import {stewardPose} from './steward.js'
import {stature} from './household.js'
import {HOUR} from './climate.js'
const {PI,sin,cos}=Math
const bedX=i=>(i-3.5)*1.296
const tableZ=1.53
export const windowX=[-3.9,-1.3,1.3,3.9]
const body=i=>i===6?'bodyguard':i===7?'steward':uniform(i)
const bench=(slot,i=slot)=>slot===8?{x:-2.63,z:tableZ,a:PI/2}:
 {x:((slot%4)-1.5)*1.086,z:tableZ+(slot<4?-1.174:1.174),a:slot<4?0:PI,body:body(i)}
const lounge=(side,play,i=side)=>({x:3.84,z:(play?1.938:-.678)+(side?.863:-.863),a:side?PI:0,body:body(i)})
export function furnish(put){
 privateRoom(put)
 put('lodgeBase',0,0,10.58,0,-.084,9.21,1.3)
 for(let i=0;i<20;i++)for(let j=0;j<4;j++)
   put('lodgePlank'+((i*5+j*7+Math.floor(i/3))%3),windowX[j],(i-9.5)*.455,1,0,0,1,1,false)
 for(const x of windowX)put('lodgeWindow',x,-4.49)
 for(let i=0;i<8;i++)put('crewBed',bedX(i),-3.187)
 for(const z of [-1.133,.804])put('lodgeBath',-4.348,z)
 put('lodgeBooks',4.952,-.86,1,-PI/2)
 put('lodgeBooks',-4.948,3.139,1,PI/2)
 put('wovenRug',0,tableZ,6.265,0,.006,3.657,1,false)
 put('wovenRug',3.829,1.873,2.113,0,.007,2.51,1,false)
 put('supperTable',0,tableZ,1,0,.03)
 put('lodgePosy',0,tableZ,1,0,.949)
 for(let i=0;i<=8;i++){
   const {x,z,a}=bench(i)
   put('lodgeSeat',x,z,1,a,.031)
 }
 for(const i of [0,1])for(const play of [false,true]){
   const {x,z,a}=lounge(i,play)
   put('lodgeSeat',x,z,1,a,play?.028:0)
 }
 put('checkers',3.84,1.938,1,0,.028)
 for(let j=0;j<6;j++)for(let k=0;k<2;k++){
   if(!j&&!k)continue
   put('checker'+k,3.84+(j-2.5)*.151,1.938+(k?-1:1)*(.378-(j%2)*.151),1,0,.878)
 }
 put('lodgePosy',4.928,-.65,1.334,0,1.615)
 put('lodgePosy',-4.91,3.2,1.25,0,1.615)
}
export function roomSpace(w,h){
 const side=h<=510&&w>h&&w>=560?Math.min(w*.385,288)+16:0
 return {side,bottom:side?12:w>h?156:w<360?222:203,top:side?14:48}
}
function seatActor(out,p,t,key){
 const {object,hold}=worker(out,p.x,p.z,p.a,.246,.859,t,true,p.body)
 if(key==='read'||key==='standby'){
   const {turn,hand}=leafing(t,.69,.546)
   object('novel',[0,.623,.554],1)
   object('page',[0,.69,.546],.96,0,turn)
   hold(1,hand)
   hold(-1,[-.295,.677,.478])
 }else if(key==='play'){
   // Think with a hand at the chin, then take a piece across the board.
   const [x,y,z,held]=keyed(t,6.4,[[0,.30,.70,.42,0],[.5,.36,.70,.50,0],[.9,.34,.84,.56,1],[1.5,.10,.84,.68,1],[1.9,.08,.72,.70,1],[2.2,.10,.86,.62,0],[2.9,.13,1.02,.34,0],[5.6,.14,1.03,.33,0]])
   if(held>.5)object('checker0',[x,y-.087,z+.031])
   hold(1,[x,y,z])
   hold(-1,[-.303,.666,.507])
 }else{
   // Talking with open hands, one point at a time.
   hold(1,keyed(t,4.6,[[0,.26,.70,.44],[.5,.34,.92,.46],[.9,.36,.84,.50],[1.3,.34,.95,.44],[2.1,.24,.70,.44]]))
   hold(-1,keyed(t,4.6,[[0,-.24,.70,.46],[2.3,-.24,.70,.46],[2.8,-.32,.86,.48],[3.3,-.30,.78,.50],[3.8,-.24,.70,.46]]))
 }
}
// Keep the end of the table and the strip between bunks and seats free.
// A folded towel is picked up when the next shower starts.
function attend(out,p,t,now){
 const food=p.key==='supper'
 const progress=smooth((now-p.start)/(p.end-p.start))
 const x=food?2.87:2.95-5.81*progress,z=food?tableZ:-1.386
 const a=food?-PI/2:-PI+.69*sin(PI*progress)
 const {object,hold}=worker(out,x,z,a,.044,food?stature.Mai:stature.Tam,t,false,food?'chef':'steward')
 const reach=.5-.5*cos(4*PI*progress)
 const y=food?1.045-.139*reach:.88+.07*reach,w=.47+.38*reach
 if(food)object('dish'+p.food,[0,y,w],.91)
 else for(let j=0;j<3;j++)object('quilt'+j,[0,y+j*.079,w],.44,0,0,.47,.29)
 for(const side of [-1,1])hold(side,[side*.207,y+.035,w-.095])
 return {x,z,i:food?chefId:7,key:p.key}
}
export function roomActors(out,g,t,now,visiting=true,eyes=false){
 privateActor(out,t,now)
 const seats=[]
 const p=g.steward?.care&&stewardPose(g,now)
 if(p?.room&&p.key!=='standby')seats.push(attend(out,p,t,now))
 const tray=diningRound(g,now)
 if(tray)seats.push(attend(out,tray,t,now))
 const tidy=g.estate?.care?.tidied
 // Each pair shares one bed and one place at the table on opposite shifts.
 const chairs={read:0,play:0}
 for(let slot=0;slot<8;slot++){
   const i=slot<6?partner(onWatch(g.guard,slot,now)):slot
   const p=offDuty(g,i,now),key=p?.key,time=t+i*1.37,nap=key==='sleep',x=bedX(slot)
   const breath=.012*sin(time*1.82)
   out.push(['quilt'+(slot%4),x,.476,-2.858,0,1,nap?2.6+breath*5:1,1,0])
   if(slot<6&&tidy!=null&&now>=tidy&&now-tidy<2*HOUR&&key!=='wash'&&!nap){
     const since=now-g.guard.team[slot].breakAt
     if(since<0||now-tidy<since%(4*HOUR))out.push(['quilt'+((slot+1)%4),x,.65,-2.476,0,.42,.49,.26,0])
   }
   if(!key||key==='called')continue
   let spot
   const first=out.length
   if(nap){
     out.push(['dozing',x,.76+breath,-3.709,0,1,1,1,0])
     spot={x,y:1.27,z:-3.625}
   }else if(key==='wash'){
     const z=slot>=6?.804:-1.133
     spot={x:-4.348,y:2.134,z}
     // The curtain stays closed. Droplets and rising foam mark use.
     for(let j=0;j<13;j++){
       const k=(time*1.98+j*.314)%1,s=.011+j%4*.003
       out.push(['oeffae0',spot.x+.163*sin(j),1.882-k*.922,z+.132*cos(j),0,s,.09,s,0])
     }
     for(let j=0;j<5;j++){
       const k=(time*.57+j*.2)%1,s=.125*(1-k)+.023
       out.push(['offffff',spot.x+.255*cos(j+k),1.549+k*.731,z+.341+.083*sin(j),0,s,s,s,0])
     }
   }else{
     spot=(key==='read'||key==='play')&&chairs[key]<2?lounge(chairs[key]++,key==='play',i):bench(slot,i)
     if(key==='eat'||key==='visit')houseWork(out,{key:key==='visit'?'coffee':key,id:p.meal},time,spot)
     else seatActor(out,spot,time,key)
   }
   if(key!=='wash')out[first].crew=i
   seats.push({...spot,key,i})
 }
 if(!visiting)return seats
 const start=out.length
 const a=g.life.table
 if(a&&now<a.until)houseWork(out,a,t,bench(8))
 else if(!serveActor(out,g,t,now,'lodge',bench(8)))seatActor(out,bench(8),t,'sit')
 minhParts(out,start,!!eyes)
 return seats
}
// Keep names legible at phone scale. Move a label to a free row and
// connect it to the owner instead of squeezing text to the bed width.
const tagHeight=34
export function roomTags(project,scale,seats,w,h,visiting=true){
 const {side,bottom}=roomSpace(w,h)
 const right=w-side-4,limit=h-bottom
 const people=[]
 const visitors=visiting?[...seats,{...bench(8),i:-1}]:seats
 // Reserve the bed and the doorway. A shift label must not hide Mai or
 // intercept taps meant for her door.
 const corners=[suite.doorX,suite.x+2.74].flatMap(x=>[-2.39,2.39].flatMap(z=>[0,2.26].map(y=>project(x,y,z))))
 const leftEdge=Math.min(...corners.map(c=>c[0]))-2
 const end=Math.max(...corners.map(c=>c[0]))+2
 const upper=Math.min(...corners.map(c=>c[1]))-2,lower=Math.max(...corners.map(c=>c[1]))+2
 for(const {x,y=1.962,z,i,key} of visitors){
   const [u,v]=project(x,y,z)
   const foot=v+scale*(key==='sleep'?.42:.99)
   if(u<0||u>right+4||foot<0||v>limit)continue
   const name=i<0?'Minh':i===chefId?chefName:crewNames[i]+(key==='sleep'?' · zZ':'')
   const role=i<0?'Lão đại':i===chefId?'Đầu bếp':roleOf(i)
   const width=Math.max(58,Math.ceil(role.length*6.5)+12)
   people.push({u,v,foot,i,name,role,width,key})
 }
 const tags=[]
 const occupied=(x,y,width)=>x+width>leftEdge&&x<end&&y+tagHeight>upper&&y<lower||
   x+width>w-152&&y<60||
   tags.some(q=>x<q.x+q.width+4&&x+width+4>q.x&&y<q.y+tagHeight+4&&y+tagHeight+4>q.y)
 for(const p of people.sort((a,b)=>a.v-b.v||a.u-b.u)){
   const half=p.width/2
   let best=Infinity,box
   for(let level=0;level<=tags.length+1;level++){
     const gap=level*(tagHeight+4)+4
     if(gap-4>best)break
     for(const under of [false,true]){
       const y=under?p.foot+gap:p.v-gap-tagHeight
       if(y<4||y+tagHeight>limit)continue
       for(const dx of [0,-half,half,-p.width,p.width,-3*half,3*half]){
         const x=Math.max(4,Math.min(right-p.width,p.u+dx-half))
         const cost=gap+Math.abs(x+half-p.u)*1.25+(under?18:0)
         if(cost>=best||occupied(x,y,p.width))continue
         const blocked=people.some(q=>q.u>x-scale*.33&&q.u<x+p.width+scale*.33&&q.v<y+tagHeight&&q.foot>y)
         const score=cost+(blocked?150:0)
         if(score<best){best=score;box={...p,x,y,under}}
       }
     }
   }
   // On short screens the regular rows may run out. Search the free
   // edges of existing labels before dropping a name.
   if(!box){
     for(const y of [4,limit-tagHeight,...tags.flatMap(q=>[q.y-tagHeight-4,q.y+tagHeight+4])]){
       if(y<4||y+tagHeight>limit)continue
       for(const x of [4,right-p.width,...tags.flatMap(q=>[q.x+q.width+4,q.x-p.width-4])]){
         if(x<4||x+p.width>right||occupied(x,y,p.width))continue
         const cost=Math.abs(y+tagHeight/2-p.v)+Math.abs(x+half-p.u)
         if(cost<best){best=cost;box={...p,x,y,under:y>p.v}}
       }
     }
   }
   if(box)tags.push(box)
 }
 return tags
}
export function tagAt(tags,u,v){
 return tags.find(p=>u>=p.x&&u<=p.x+p.width&&v>=p.y&&v<=p.y+tagHeight)?.i
}
export function roomLabels(pen,project,scale,seats,lit,w,h,visiting=true){
 pen.save()
 if(lit)for(const x of windowX){
   const [u,v]=project(x,2.041,-4.079)
   const halo=pen.createRadialGradient(u,v,1,u,v,scale)
   halo.addColorStop(0,'#fff5a9c9');halo.addColorStop(.32,'#ffc25957');halo.addColorStop(1,'#ffc25900')
   pen.fillStyle=halo;pen.beginPath();pen.arc(u,v,scale,0,PI*2);pen.fill()
 }
 const tags=roomTags(project,scale,seats,w,h,visiting)
 pen.textAlign='center'
 for(const {x,y,width,u,v,foot,under} of tags){
   pen.beginPath();pen.moveTo(x+width/2,under?y:y+tagHeight);pen.lineTo(u,under?foot:v)
   pen.lineWidth=3;pen.strokeStyle='#392113bf';pen.stroke()
   pen.lineWidth=1.5;pen.strokeStyle='#fff0bb';pen.stroke()
 }
 for(const {x,y,width,name,role,key,i} of tags){
   const mid=x+width/2
   pen.fillStyle=i<0?'#733b19fa':key==='wait'?'#913e26f5':'#123e39f5'
   pen.beginPath();pen.roundRect(x,y,width,tagHeight,9);pen.fill()
   pen.lineWidth=1;pen.strokeStyle=i<0?'#ffce60':'#fff0c0af';pen.stroke()
   pen.fillStyle='#fff9e6';pen.font='950 13px Nun,system-ui'
   pen.fillText(name,mid,y+14,width-7)
   pen.fillStyle='#ffdd88';pen.font='850 11px Nun,system-ui'
   pen.fillText(role,mid,y+28,width-7)
 }
 pen.restore()
 return tags
}
