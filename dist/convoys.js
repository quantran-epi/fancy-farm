// People in transit belong to this manifest only. They do not add a guard,
// a worker or a consumer to either settlement until the last person arrives.
import {districts} from './frontier.js'
import {bond,record} from './valley-memory.js'
import {rememberPerson} from './residents.js'
import {refugePath,onPath} from './outer-trails.js'
const pace=1.37,gap=1.57
const name=i=>districts[i].name
function safe(g,i,count,t){
 const w=g.frontier,s=w.groups[i],b=w.battle
 return s.people&&s.people+count<=30&&!s.evacuation&&s.owner==null&&!s.captive&&s.spirit>=45&&
    s.food>s.people&&s.water>s.people&&b?.target!==i&&b?.from!==i&&b?.ally!==i&&
    g.rescue?.job?.target!==i&&!(s.secured>t)
}
function destination(g,from,count,t,skip){
 const w=g.frontier
 return districts.slice(5).filter(({i})=>{
   const reserved=(w.convoys??[]).reduce((n,c)=>n+(c.to===i?c.people.length:0),0)
   return i!==from&&i!==skip&&districts[i].hostile===districts[from].hostile&&
     safe(g,i,count+reserved,t)&&!(bond(w,from,i,t)?.value<0)
 }).sort((a,b)=>(bond(w,from,b.i,t)?.value||0)-(bond(w,from,a.i,t)?.value||0)||
    w.groups[b.i].food-w.groups[a.i].food)[0]?.i
}
function depart(w,c,from,to,t){
 const path=refugePath(from,to)
 c.from=from;c.to=to;c.at=t;c.cycle=w.groups[to].cycle
 c.arrive=t+Math.ceil((path.length+gap*(c.people.length-1))/pace*1000)
}
export function sendEvacuees(g,i,people,t){
 const w=g.frontier,list=w.towns[i].list
 if(w.convoys?.some(c=>c.home===i))return
 const j=destination(g,i,people.length,t)
 if(j==null)return
 const title='Sơ tán từ '+name(i)+' tới '+name(j)
 const e=record(w,t,'evacuate',[i],title,people.map(p=>p.name).join(', ')+' rời cổng. '+w.groups[j].leader+' đã đồng ý đón họ.')
 const c={id:e.id,home:i,people,slots:people.map(p=>list.indexOf(p)),title}
 for(const p of people){
   list.splice(list.indexOf(p),1)
   delete p.ties;delete p.resume
   p.action=12
   rememberPerson(p,t,title,e.id)
 }
 depart(w,c,i,j,t)
 const convoys=w.convoys??=[]
 convoys.push(c)
}
export function convoyPose(c,k,t){
 const path=refugePath(c.from,c.to)
 const d=(t-c.at)*.001*pace-gap*k
 const p=onPath(path,d,false,t)
 // The second walker waits just inside the gate. At the destination
 // the leader steps aside rather than occupying the same point.
 if(d<0){p.z+=d;p.step=0}
 if(d>path.length){
   p.x+=(k?-.45:.45)*Math.min(1,d-path.length)
   p.step=0
 }
 p.prop=k?'box':'lantern'
 return p
}
export function convoyStatus(c,t){
 return c.people.length+' người · '+(t>=c.arrive?'Đợi ngoài cổng':'Còn '+Math.ceil((c.arrive-t)/1000)+' giây')
}
export function receiveConvoys(g,t,page){
 const w=g.frontier
 if(!w.convoys?.length)return
 for(const c of w.convoys.slice()){
   if(t<c.arrive)continue
   const i=c.to,b=w.groups[i]
   if(!safe(g,i,c.people.length,t)){
     // A broken promise is discovered at the actual gate. A second leg
     // starts there, never at the old camp. If isolated, wait together.
     if(!c.waiting){
       c.waiting=t
       const j=destination(g,i,c.people.length,t,c.home)
       if(j!=null&&c.from===c.home){
         const e=record(w,t,'detour',[],'Đổi đường ở '+name(i),'Cổng chưa an toàn. Đoàn đi tiếp tới '+name(j)+'.',c)
         c.id=e.id;c.title=e.title
         depart(w,c,i,j,t)
       }else record(w,t,'waiting',[],'Chờ ở '+name(i),'Đoàn sơ tán chưa thể vào trại. Họ ở lại ngoài cổng.',c)
     }
     continue
   }
   const changed=b.cycle!==c.cycle
   const at=c.waiting||changed?t:c.arrive
   const title=name(i)+' đón người từ '+name(c.home)
   const detail=c.people.map(p=>p.name).join(', ')+' đã tới nơi. '+(changed?'Trưởng nhóm mới ':'')+b.leader+' nhận thêm '+c.people.length+' người vào trại.'
   const e=record(w,at,'refuge',[i],title,detail,c)
   for(const p of c.people){
     p.action=1
     rememberPerson(p,at,title,e.id)
     w.towns[i].list.push(p)
   }
   b.people=w.towns[i].list.length
   page(w,i,at,'refuge',detail,e)
   w.convoys.splice(w.convoys.indexOf(c),1)
 }
}
