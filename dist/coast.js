// East-facing tidal inlet. Positive distances are on land. The two
// coves meet at the eastern inlet.
import {riverBank,insideBend} from './river.js'
import {quay} from './yard-plan.js'
import {floor,riverZ} from './highlands.js'
const {sin,cos,min,max,abs}=Math
const join=(a,b,k)=>min(a,b)-max(0,k-abs(a-b))**2/(4*k)
const blend=(x,a,b)=>{
 const k=max(0,min(1,(x-a)/(b-a)))
 return k*k*(3-2*k)
}
export const sea=floor-.318
export function shore(x,z){
 // The moat: inside the bend, deep water reaches the quay under the wall.
 if(insideBend(x,z))return quay(x,z)
 const river=riverBank(x,z)
 if(x<8)return river
 return join(river,tidalBank(x,z),1.18)
}
function tidalBank(x,z){
 if(x<8||z< -49||z>56)return 100
 const far=blend(x,78,137)
 const swell=.39*sin(.63*x)+.23*cos(1.07*x)
 const flood=blend(x,11,22)
 const north=-2.23-5.05*flood+swell
 const south=2.11+.45*flood-.28*sin(x*1.12)+.18*cos(x*2.32)
 const cove=max(9.49+.045*z*z-x,north-z,z-south, x-33+.24*(z+2)**2)
 // Preserve both ends of the footbridge and the upper trail to the NE camp.
 const strait=max(18.97+.33*sin(1.28*z)-x,x-25.11+.38*sin(1.59*z),1-z,z-9)
 const mouth=blend(x,11,20)
 const river=riverZ(x)
 const a=river-1+(7.35+swell-river+1)*mouth-10*blend(x,32,82)-35*far
 const b=river+1+(18.18+1.35*sin(x*.4)-river-1)*mouth+2.4*blend(x,30,72)+29*far+.68*blend(x,13,21)*blend(28-x,0,5)*cos(x*1.29)
 const bay=max(10.5-x,a-z,z-b)
 return join(join(cove,strait,1.68),bay,1.73)
}

// The same beach profile feeds footsteps, the inner grid and distant tiles.
export function beachRise(distance,original,x,z){
 // A short rocky lip at the foot of the hill keeps the winch, the
 // cliff path and the landing ledges dry and level.
 // The quay is a sheer step from the ledge into the moat.
 if(distance>0&&insideBend(x,z))return 0
 if(distance>=1.5)return original
 if(distance<0)return -.318-1.65*blend(-distance,0,1.5)
 const sand=-.318+.272*blend(distance,0,1.04)
 const height=sand+(original-sand)*blend(distance,.41,1.5)
 return height
}

// Use indexed rows with more samples at the coast. The sheet reaches
// slightly beneath the sand. Depth testing defines the actual waterline.
export function seaTiles(Builder){
 const columns=[]
 for(let i=-148;i<=88;i++)columns.push(9+i*.25)
 for(let i=1;i<=69;i++)columns.push(31+i*.7)
 for(let x=80;x<=152;x+=1.5)columns.push(x)
 const rows=[]
 for(let z=-52;z< -27;z+=1)rows.push(z)
 for(let i=-72;i<=124;i++)rows.push(-9+i*.25)
 for(let z=23;z<=58;z++)rows.push(z)
 // Share the boundary row/column between tiles, never a triangle. Use
 // a single packing scale on CPU so neighbouring edges round identically.
 const tiles=[]
 const cuts=[0,rows.indexOf(-9),rows.indexOf(5),rows.indexOf(22),rows.length-1]
 for(let i=0;i<columns.length-1;){
  const end=min(columns.length-1,i+(i<148?37:i<236?44:i<305?23:16))
  for(let row=1;row<cuts.length;row++){
   const j=cuts[row-1],k=cuts[row]
   const m=new Builder()
   buildPatch(m,columns.slice(i,end+1),rows.slice(j,k+1))
   if(!m.idx.length)continue
   const mesh=m.build('sea'+tiles.length)
   const left=columns[i],right=columns[end],top=rows[j],bottom=rows[k]
   tiles.push({...mesh,cx:(left+right)/2,cz:(top+bottom)/2,cy:sea,
     radius:Math.hypot(right-left,bottom-top)*.5+.01,unit:5})
  }
  i=end
 }
 return tiles
}
function buildPatch(m,columns,rows){
 let last=[]
 for(const x of columns){
  const row=[]
  for(let j=0;j<rows.length;j++){
   const z=rows[j],d=-shore(x,z)
   if(d< -(x<31?insideBend(x,z)||z< -10?1:.38:x<80?.94:1.8))continue
   const foam=1-blend(d,-.03,.23)
   const shallow=1-blend(d,.1,3.7)
   const deep=blend(x,20,64)*(1-shallow)
   const ray=sin(x*2.8+z*7.1+cos(z*2.6))*.5+.5*sin(x*1.83-z*3.24+.8*cos(.56*x+z))
   const gleam=ray*8+max(0,ray-.63)*64
   const fresh=1-blend(x,9,21)
   // No shelving beach under the wall. The moat drops straight into the dark.
   const moat=insideBend(x,z)?1-blend(d,.5,4.6):0,sunk=(v,to)=>v+(to-v)*.8*moat
   const rgb=[sunk(12+shallow*56-deep*3,7),sunk(153+shallow*39-48*deep+fresh*6,74),sunk(177+shallow*5-deep*20-fresh*8,112)]
   const id=m.pos.length/3
   row[j]=id
   m.pos.push(x,sea,z);m.norm.push(0,1,0)
   for(const c of rgb)m.col.push(min(247,(c+gleam)*(1-foam*(.82-.5*moat))+237*foam*(.82-.5*moat))/255)
   if(row[j-1]!=null&&last[j-1]!=null&&last[j]!=null)
     m.idx.push(last[j-1],last[j],row[j-1],last[j],id,row[j-1])
  }
  last=row
 }
}

// The overview reuses the original stream's saved camera slot.
export const riverView=['Sông ôm đồi',0,5.6,.406,'🏞️','Bốn mặt giáp sông · Bến thuyền dưới vách',.04,1.04,-3]
// Append at the end of both location lists. Existing saves store numeric IDs.
export const coastViews=[
 ['Vịnh Cá Heo',22.65,13.15,1.57,'🐬','Cá heo nối đuôi nhau nhảy sóng',.06,.78,sea],
 ['Ngoài khơi',81.8,10.95,1.22,'🐋','Cá voi phun nước rồi lặn sâu',-.34,.76,sea],
 ['Bãi Rùa',17.66,-.54,2.66,'🐢','Rùa biển ngoi lên hít thở',.28,.95,sea],
 ['Cửa sông',18.54,7.18,.60,'🌊','Dòng sông gặp biển dưới chân đồi',.68,.96,sea]
]
