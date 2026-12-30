import {timeLeft} from './decision-time.js'
// The map is Minh's view of the valley. Keep the ledger, relationships,
// stories and personal memories with the simulation, off the command desk.
import {campMap} from './atlas.js'
import {distress} from './rescue.js'
import {peacefulRoutes} from './valley-days.js'
import {atFoot} from './diplomacy.js'
import {districts} from './frontier.js'

export function frontPanel(g,t,{btn},air=false){
 const w=g.frontier,j=g.rescue?.job
 const map=campMap(null,null,g.guard.raid?.sector,distress(g,t),j,air,null,w.groups)
 if(air)return map
 const legend='<div class="atlasKey"><span>Cộng đồng</span><span class="band">Băng nhóm</span><span class="station">Trạm Minh</span></div>'
 const visitor=atFoot(g,t)
 const actions=[]
 if(visitor)actions.push(btn(districts[visitor.i].name+' xin bảo hộ','front'))
 const q=w.thread
 if(q&&t>=q.end&&t<q.until&&w.groups[q.site].people&&!j){
   actions.push(btn('Hộ tống · '+districts[q.site].name+' · '+timeLeft(q.until-t),'operation-'+q.site))
 }
 if(j?.operation)actions.push(btn('Theo dõi M'+(j.source+1),'operation-'+j.target))
 if(peacefulRoutes(w,t))actions.push(btn('Xem chợ','riverFair','alt'))
 for(const c of w.convoys??[])actions.push(btn('Theo đoàn · '+districts[c.from].name,'convoy-'+c.id,'alt'))
 return map+legend+(actions.length?'<div class="mapTools">'+actions.join('')+'</div>':'')
}
