// One order, one target and a single handoff. The longer route leads.
// The nearer crew boards later so both reach the gate together. On the
// way home the trailing pickup clears the shared road first.
import {stationRoute,boardingTime} from './station-roads.js'

export const teamName=j=>'M'+(j.source+1)+(j.support?' + M'+(j.support.source+1):'')
export const totalCrew=j=>(j.size??1)+(j.support?.size||0)
export const teamAt=(j,i)=>j?.support?.source===i?j.support:j?.source===i?j:null
export function depart(g,j,plans,t,duration){
 const {target}=j
 if(plans.length===2)plans.sort((a,b)=>stationRoute(b.source,target,true).length-stationRoute(a.source,target,true).length)
 const [lead,other]=plans,arrival=t+lead.travel,back=arrival+duration
 function team({source,food,water,ammo,size},travel){
   const s=g.outposts[source]
   s.food-=food;s.water-=water;s.ammo-=ammo
   return {source,truck:source,target,guest:true,road:true,board:boardingTime,size,spent:{food,water,ammo},
     start:arrival-travel,travel,arrival,back,end:back+travel}
 }
 Object.assign(j,team(lead,lead.travel))
 if(other){
   // Match cruise speeds, including the two 1.2s acceleration ramps.
   const distance=i=>stationRoute(i,target,true).length
   const fixed=boardingTime+1200
   const gap=target===7?7.35:5.95
   const length=distance(other.source)-gap
   // Leave extra room when the lead passes the nearer station's exit.
   const travel=fixed+Math.round((lead.travel-fixed)*(length-Math.min(5.5,length*.14))/distance(lead.source))
   j.support={...team(other,travel),stopShort:gap,reward:{},operation:true}
 }
 return j
}
export function recallTeams(g,j,t){
 const pre=t<j.arrival,walk=j.road&&!pre?Math.min(6100,t-j.arrival):0
 for(const team of [j,j.support]){
   if(!team)continue
   if(team!==j&&t<=team.start){
     for(const [k,n] of Object.entries(team.spent))g.outposts[team.source][k]+=n
     delete j.support
     break
   }
   const travel=Math.min(t-team.start,team.arrival-team.start)
   team.preArrival=pre;team.recalledAt=t;team.back=t+walk
   team.arrival=Math.min(t,team.arrival);team.end=team.back+Math.max(1000,travel)
   team.aborted=true;team.helped=true;team.reward={}
 }
}
