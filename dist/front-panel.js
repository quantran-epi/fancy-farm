import {operations,operationDeadline,planOperation} from './operations.js'
import {bases} from './outpost-sites.js'
import {timeLeft} from './decision-time.js'
// The map is Minh's view of the valley. Keep the ledger, relationships,
// stories and personal memories with the simulation, off the command desk.
import {campMap} from './atlas.js'
import {peacefulRoutes} from './valley-days.js'
import {atFoot} from './diplomacy.js'
import {districts} from './frontier.js'

export function frontPanel(g,t,{btn,viewOnly=false},air=false){
 const w=g.frontier,j=g.rescue?.job
 const map=campMap(null,null,g.guard.raid?.sector,g.outposts,j,air||viewOnly,null,w.groups,t)
 if(air)return map
 const legend='<div class="atlasKey"><span>Cộng đồng</span><span class="band">Băng nhóm</span><span class="station">Trạm Minh</span></div>'
 if(viewOnly)return map+legend
 const visitor=atFoot(g,t)
 const actions=[]
 const q=w.thread
 if(!j){
   const pending=[]
   const offer=(i,kind)=>{
     const end=operationDeadline(w,i,kind)
     if(end<=t||!bases.some((_,k)=>{const p=planOperation(g,i,kind,k,t);return p&&!p.late}))return
     pending.push({end,html:btn(operations[kind]+' · '+districts[i].name+' · '+timeLeft(end-t),'operation-'+i+'-'+kind+'-'+end)})
   }
   if(q&&t>=q.end)offer(q.site,0)
   w.groups.forEach((s,i)=>{
     if(s.captive)offer(i,2)
     if(s.owner!=null||w.battle?.target===i)offer(i,4)
   })
   actions.push(...pending.sort((a,b)=>a.end-b.end).map(p=>p.html))
 }
 if(j?.road&&!g.life.activity){
   const where=t>=j.back?'Về trạm':j.guest?districts[j.via&&t<j.via.leave?j.via.site:j.target].name:'M'+(j.target+1)
   const wing=j.support&&t<j.support.end
   actions.push(btn('Theo xe M'+(j.source+1)+(wing?'':' · '+where),'followRelief-'+j.start))
   if(wing)actions.push(btn('Theo xe M'+(j.support.source+1),'followRelief-'+j.start+'-1','alt'))
 }else if(j?.operation)actions.push(btn('Xem nhiệm vụ M'+(j.source+1),'operation-'+j.target))
 if(visitor)actions.push(btn(districts[visitor.i].name+' xin bảo hộ','front'))
 if(peacefulRoutes(w,t))actions.push(btn('Xem chợ','riverFair','alt'))
 for(const c of w.convoys??[])actions.push(btn('Theo đoàn · '+districts[c.from].name,'convoy-'+c.id,'alt'))
 return map+legend+(actions.length?'<div class="mapTools">'+actions.join('')+'</div>':'')
}
