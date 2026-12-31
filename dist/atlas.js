import {roads,roadPose,tripRoad} from './station-roads.js'
import {districts} from './frontier.js'
import {bases} from './outpost-sites.js'
// North is up. Use world coordinates throughout so a moved gate or bridge
// also moves on the map. Buttons remain native, focusable touch targets.
import {mainChannel,eastChannel} from './river.js'
import {raidTracks,raidPoint} from './raids.js'
import {shore} from './coast.js'
import {camps,routes,spans} from './valley.js'
import {lakes,mainRiverZ,southRiverZ,eastStreamX,westStreamX} from './landscape.js'

const line=points=>points.map(([x,z])=>x.toFixed(1)+','+z.toFixed(1)).join(' ')
function curve(from,to,fn){
 const points=[]
 for(let i=from;i<=to;i+=2)points.push(fn(i))
 return line(points)
}
function water(points,width){
 return `<polyline points="${points}" stroke="#387e82" stroke-width="${width+1.7}"/>
 <polyline points="${points}" stroke="#73d9e7" stroke-width="${width}"/>
 <polyline points="${points}" stroke="#cefbff" stroke-width=".6" stroke-dasharray="3 5 1 8"/>`
}
function riverNetwork(){
 const south=water(curve(-100,100,x=>[x,southRiverZ(x)]),5.4)
 const stream=water(curve(-100,-12,x=>[x,mainRiverZ(x)]),2.7)
 // Sample the same tidal boundary as the terrain instead of drawing a
 // narrow stream through the ocean. Follow the eastern strait.
 const cuts=[]
 for(let x=18;x<=102;x+=.5){
  let a=12,b=12
  while(shore(x,a)<0)a-=.25
  while(shore(x,b)<0)b+=.25
  cuts.push([x,a,b])
 }
 const sea=line([...cuts.map(([x,z])=>[x,z]),...cuts.reverse().map(([x,,z])=>[x,z])])
 const bay='<polygon points="'+sea+'" fill="#53bbce" stroke="#378a98" stroke-width="1.4"/>'+
  '<ellipse cx="21" cy="-1" rx="11" ry="5" fill="#65d3de"/>'+
  '<path d="M32 12q2 2 4 0t4 0M56 10q2 2 4 0t4 0M84 13q2 2 4 0t4 0" stroke="#cefaff" stroke-width="1.1"/>'
 const bend=water(line(mainChannel.map(([x,z])=>[x-Math.max(0,1-z/10)*.9,z+(z>8?1.4:0)])),9)+
   water(line(eastChannel.map(([x,z])=>[x+1.35,z])),8.8)
 const falls=[-1,1].map(sign=>water(curve(-4,southRiverZ(24*sign)+2,z=>[
  sign*(22.059+Math.max(0,z-27)*.061+1.02*Math.sin(z*.414+sign*1.93)+.506*Math.cos(z*.613)),z]),2.3))
 const creeks=[eastStreamX,westStreamX].map(fn=>water(curve(48,74,z=>[fn(z),z]),1.8))
 const pools=lakes.map(({x,z,rx,rz})=>`<g transform="translate(${x} ${z}) scale(${rx} ${rz})">
 <path d="M-.97 -.1Q-1 -.8 -.3 -.94C.46 -1.15 .88 -.7 .98 -.25Q1.16 .23 .5 .77C.1 .96 -.83 1.08 -.97 -.1Z" fill="#68cce0" stroke="#398789" stroke-width=".12"/>
 <path d="M-.65 -.03h.54M.13 .21h.45" stroke="#bbf3f5" stroke-width=".12"/></g>`)
 return [south,stream,...falls,...creeks,...pools,bend,bay].join('')
}

function landmarks(){
 const ridges=[[-95,-3,1.3],[-58,-13,1.5],[-41,-18,1.4],[-22,-12,1.6],[-3,-15,1.3],[16,-11,1.7],[37,-19,1.3],[52,-9,1.2],[91,-4,1.6],[-87,91,1.45],[-69,99,1.1],[74,111,1.8],[95,98,1.5]]
 const pines=[[-88,1],[-43,6],[39,3],[86,4],[-86,46],[-71,62],[-44,57],[-12,38],[12,51],[36,46],[73,53],[84,34],[-48,81],[-31,104],[34,95],[58,105]]
 return ridges.map(([x,z,s])=>`<use href="#peak" transform="translate(${x} ${z}) scale(${s})"/>`).join('')+
 pines.map(([x,z])=>`<g transform="translate(${x} ${z})"><use href="#pine" x="-4" y="2"/><use href="#pine" x="4" y="3"/><use href="#pine" y="-2"/></g>`).join('')
}
function paths(){
 const trails=routes.map(path=>{
  const land=path.filter(p=>!p.boat)
  const points=land.filter((_,i)=>i%3===0||i===land.length-1).map(p=>[p.x,p.z])
  return `<polyline points="${line(points)}"/>`
 }).join('')
 const boats=routes.map(path=>{
   const points=path.filter(p=>p.boat).map(p=>[p.x,p.z])
   return `<polyline points="${line(points)}" stroke="#f5fffc" stroke-width=".67" stroke-dasharray="1 2"/>`
 }).join('')
 const decks=spans.map(({x,z,length,yaw})=>
  `<g transform="translate(${x} ${z}) rotate(${yaw?90:0})"><path d="M0 ${-length/2}v${length}" stroke="#834827" stroke-width="3.5"/><path d="M0 ${-length/2}v${length}" stroke="#f3c386" stroke-width="2.2" stroke-dasharray=".9 .65"/></g>`
 ).join('')
 return `<g stroke="#a79069" stroke-width="1.8">${roads.map(route=>'<polyline points="'+line(route)+'"/>').join('')}</g><g stroke="#93633d"  stroke-width="2.45">${trails}</g>
 <g stroke="#ffebac" stroke-width="1.45" stroke-dasharray="2 2">${trails}</g>${decks}${boats}`
}
function footprints(){
 return camps.map(({x,z,plot})=>
  `<polygon class="territory" points="${line(plot.outline)}" transform="translate(${x} ${z})" stroke="#fff2bc" stroke-width="1.1" fill="${plot.ink}"/>`).join('')
}
// Keep exact world points for navigation. Offset only the printed names,
// with a short leader to the real site where neighbouring labels are close.
const labels=[[13,6],[84,8],[27,40],[78,39],[47,81],[31,51],[86,70],[31,29],[60,70.5],[14,73]]
function groupPin(d,event,site){
 const {i,name,x,z,hostile}=d,[u,v]=labels[i]
 const left=(x+100)/2,top=(z+40)/1.55
 const action=(i<5?'camp-':'frontLook-')+i
 const live=event?.lead===i||event?.other===i
 const style='left:'+left+'%;top:'+top+'%;--dx:'+(u-left)+'cqw;--dy:'+(v-top)+'cqw'
 return '<button class="atlasName'+(hostile?' band':'')+(live?' atlasLive':'')+(site===i?' clueSite':'')+'" style="'+style+
   '" data-a="'+action+'" aria-label="Đến trại '+name+(site===i?' · Manh mối':'')+'">'+name+'</button>'
}
function anchor({x,z,i,hostile}){
 const [u,v]=labels[i],ink=hostile?'#923c28':'#125b50'
 return '<path d="M'+x+' '+z+'L'+(u*2-100)+' '+(v*1.55-40)+'" stroke="'+ink+'" stroke-width=".9"/>'+
   '<circle cx="'+x+'" cy="'+z+'" r="1.85" fill="'+ink+'" stroke="#fff4cf" stroke-width=".8"/>'
}
let cached
const raidLines=[]
function raidLine(r){
 if(!r)return ''
 const {x,z}=raidPoint(r)
 const route=raidLines[r.target]??=line(raidTracks[r.target].path.filter((_,j)=>j%3===0).map(p=>[p.x,p.z]))
 return `<polyline points="${route}" stroke="#a92820" stroke-width="1.75" stroke-dasharray="3 2"/>
 <circle cx="${x}" cy="${z}" r="2.35" stroke="#fff1c1" stroke-width="1" fill="#b4211e"/>`
}
// The marker samples the same eased turns and reverse trip as the 3D pickup.
// The route stays still. Recalling a team trims it to the actual turn point.
export function truckTransform(j,t){
 const {x,z,a}=roadPose(j,t)
 return 'translate('+x+' '+z+') scale(1 .775) rotate('+(-a*180/Math.PI)+')'
}
function tripLine(j,t){
 if(!j?.road||t>=j.end)return ''
 const {legs,length}=tripRoad(j,t)
 const end=j.via&&!j.aborted?{distance:length,x:legs.at(-1).b[0],z:legs.at(-1).b[1]}:roadPose(j,j.back)
 const points=line([...legs.filter(p=>p.at<end.distance).map(p=>p.a),[end.x,end.z]])
 return `<polyline points="${points}" stroke="#fff8d8" stroke-width="3.2"/>
 <polyline points="${points}" stroke="${j.stopShort?'#8a3d9b':'#1159b1'}" stroke-width="1.85"/>`
}
function tripPin(j,t){
 if(!j?.road||t>=j.end)return ''
 return `<svg style="position:absolute;inset:0" preserveAspectRatio="none" viewBox="-100 -40 200 155" aria-hidden="true">
 <g id="${j.stopShort?'supportTruck':'mapTruck'}" transform="${truckTransform(j,j.start)}">
  <circle r="6.2" fill="#fffde5" stroke="#104688" stroke-width="1"/>
  <path fill="${j.stopShort?'#8a3d9b':'#1953a0'}" d="M-5 -3h8l2 1v4l-2 1h-8z"/>
  <path fill="#ffa633" d="M-4 -2h3v4h-3z"/>
  <path fill="#baf5ff" d="M1 -2.4h1.4L3 0l-.6 2.4H1z"/>
 </g></svg>`
}
function stationMark({x,z,name,captain},i,attack,posts,j,air){
 const wing=j?.support?.source===i&&!j.support.returned
 const status=posts?.[i]?.sweep?'holding':j&&(wing||j.source===i||!j.guest&&j.target===i)?'assisting':''
 const follow=j?.road&&(wing||j.source===i||!j.guest&&j.target===i)
 const title=name+' · Trạm trưởng '+captain+(status==='holding'?' · Giữ rào':status?' · '+(j.operation?j.work:'Cứu viện'):'')
 return `<button class="atlasBase${attack===i?' invaded':status?' '+status:''}" style="left:${(x+100)/2}%;top:${(z+40)/1.55}%" data-a="${!air&&follow?'followRelief-'+j.start+(wing?'-1':''):'lookBase-'+i}" title="${title}" aria-label="Xem trạm ${title}">M${i+1}</button>`
}
export function campMap(event,raid,attack,posts,j,air=false,site,groups,t=j?.start){
 cached??=`<div class="atlas" role="group" aria-label="Nhà Minh, bảy trạm gác và các nhóm sinh tồn">
 <svg preserveAspectRatio="none" viewBox="-100 -40 200 155" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <defs>
   <linearGradient id="hills" x2=".2" y2="1"><stop stop-color="#72b380"/><stop offset=".42" stop-color="#bfdb7a"/><stop offset=".78" stop-color="#dfcf77"/><stop offset="1" stop-color="#8fbd74"/></linearGradient>
   <g id="pine"><ellipse rx="3.5" ry="1.4" fill="#51784d" opacity=".4"/><path d="M-3.6 -1L-2 -5H-3L0 -11 3 -5H2L3.6 -1Z" fill="#387f59"/><path d="M0 -11L0 -1H-3.6L-2 -5H-3Z" fill="#589a55"/></g>
   <g id="peak"><path d="M-11 0L0 -18 11 0Q-1 3 -11 0" fill="#69938a"/><path d="M0 -18L11 0Q6 1.4 1 1L-2 -6Z" fill="#457775"/><path d="M-5 -10L0 -18 5 -10 1 -12 0 -9 -2 -12Z" fill="#fffce2"/></g>
  </defs>
  <path fill="url(#hills)" d="M-100 -40H100V115H-100Z"/>
  <path fill="#80b773" d="M-100 32Q-53 2 -14 39T100 21V-40H-100ZM-100 88Q-58 66 -28 95T100 90V115H-100Z"/>
  <path fill="#b1d278" d="M-100 35Q-58 18 -30 40T32 24Q56 5 100 30V48Q63 32 29 56T-41 52Q-66 36 -100 63Z"/>
  ${landmarks()}${riverNetwork()}${paths()}${footprints()}
  <text x="-55" y="73" text-anchor="middle" fill="#286061" font-size="6" font-style="italic" font-weight="900">Sông Mây</text>
`
 const active=districts.filter(d=>!groups||groups[d.i]?.people>0)
 return cached+raidLine(raid)+active.map(anchor).join('')+tripLine(j,t)+tripLine(j?.support,t)+'</svg>'+
   active.map(d=>groupPin(d,event,site)).join('')+
   '<button class="atlasMark atlasHome" style="left:50%;top:25.80645%" data-a="homeView" aria-label="Về sân nhà Minh">Nhà Minh</button>'+
   bases.map((b,i)=>stationMark(b,i,attack,posts,j,air)).join('')+
   tripPin(j,t)+tripPin(j?.support,t)+(air?'<span id="airDot" aria-label="Drone của Minh">▲</span>':'')+'</div>'
}
