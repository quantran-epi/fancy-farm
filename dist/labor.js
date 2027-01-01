// Tâm at work. Every job is a short routine: reach, take hold, put the back
// into it, set down. Hands and props share one path. The cast bends the spine
// and the knees to follow them.
import {cropMeshes} from './farm.js'
import {herds} from './herds.js'
import {worker,smooth,keyed} from './rig.js'
const {sin,cos,abs,max,min}=Math
const mix=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k)
const rest=side=>[side*.33,.62,.10]
// Loose things leave the hand at `born` and fall to `floor`.
function fall(object,mesh,t,period,path,births,{floor=.24,size=.022,push=[0,0,0],tall=size}){
 births.forEach((born,i)=>{
   const age=((t-born)%period+period)%period
   const from=path(born),y=from[1]+push[1]*age-3.6*age*age
   if(y<floor||age>1)return
   const wide=.35*sin(i*5.1)
   object(mesh,[from[0]+(push[0]+wide)*age,y,from[2]+(push[2]+.2*cos(i*3.7))*age],size,i,0,tall)
 })
}
const spread=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*i/(n-1))

// A handful from the pail, a wide cast low over the soil.
function sow({object,hold},t,lift){
 const pail=[.27,.70,.27],path=t=>keyed(t,1.45,[[0,.19,.68,.33],[.16,.17,.64,.34],[.42,-.12,.84,.42],[.66,-.33,.66,.50],[1.05,.10,.60,.66],[1.2,.17,.70,.52]])
 object('pail',[pail[0],pail[1]-.204,pail[2]],.6);object('cornmeal',[pail[0],pail[1]-.145,pail[2]],.2)
 hold(1,pail);hold(-1,mix(rest(-1),path(t),lift))
 if(lift>.9)fall(object,'offd939',t,1.45,path,spread(.70,1.02,9),{size:.017,push:[.3,-.2,.25]})
}
// The can tips forward from the shoulders and sweeps across the bed once.
function water({point,object,hold},t,lift){
 const period=2.9,pose=t=>keyed(t,period,[[0,.03,.64,.38,0],[.35,-.16,.70,.46,.06],[.7,-.19,.66,.56,.50],[1.3,.02,.69,.58,.46],[1.9,.21,.66,.55,.50],[2.25,.16,.72,.44,.05]])
 const spout=(t,v,w)=>{const [u,y,z,tip]=pose(t);return [u,y+v*cos(tip)-w*sin(tip),z+v*sin(tip)+w*cos(tip)]}
 const [u,y,z,tip]=pose(t)
 object('wateringCan',[u,y,z],1.126).pitch=tip
 // One hand on the top handle, the other steadies the back.
 hold(1,[u+.056,...spout(t,.265,0).slice(1)]);hold(-1,[u-.191,y,z])
 if(lift>.5)for(const shift of [-.05,0,.05])
   fall(object,shift?'o49c8cf':'oeffae0',t,period,t=>{const p=spout(t,.13,.50);p[0]+=shift;return p},spread(.72+abs(shift),1.95,26),{size:.012,push:[2*shift,-.1,.5],tall:.045})
}
// Pick, tug, pull free, then lower it into the basket on the ground.
function gather({object,hold},t,lift,item,{low=.30,far=.60,size=.5,tug=1,soft=false}){
 const period=1.45,basket=[.40,.0,.30]
 const path=t=>keyed(t,period,[[0,-.06,low+.16,far-.04],[.2,-.07,low+.02,far],[.36,-.07,low+.05*tug,far-.02],[.46,-.07,low+.01,far],
   [.72,-.10,low+.40+.06*tug,far-.20],[1.02,.24,.56,.40],[1.16,.27,.45,.36],[1.28,.20,.55,.42]])
 const held=t>=.2&&t<1.16
 object('harvestBasket',basket,.91)
 object(item,[basket[0],.155,basket[2]],size*.62)
 const p=path(t)
 hold(-1,mix(rest(-1),p,lift))
 // The left hand holds back the leaves, then steadies the rim.
 const help=keyed(t,period,[[0,.12,low+.22,far-.10],[.3,.10,low+.14,far-.06],[.6,.13,low+.24,far-.12],[.95,.38,.44,.34],[1.25,.36,.45,.33]])
 hold(1,mix(rest(1),help,lift))
 if(held)object(item,[p[0],p[1]-(soft?.05:.19),p[2]+.035],size,0,.3*sin(21*t)*smooth((t-.44)*8)*smooth((.95-t)*3))
 else if(t>=1.16)object(item,[.30,.40-1.9*(t-1.16)**2*3,.33],size*(1-.38*smooth((t-1.16)*4)))
}
// Up on straight legs for an apple, twist it off, lay it in the basket.
function fruit({object,hold},t,lift){
 const period=1.45,u=t%period
 const p=keyed(t,period,[[0,-.16,1.20,.36],[.28,-.20,1.47,.34],[.42,-.20,1.49,.33],[.54,-.17,1.36,.34],[.86,.08,.92,.36],[1.02,.14,.80,.32],[1.2,.02,.95,.38]])
 object('harvestBasket',[.24,.34,.26],.91);object('dish8',[.24,.47,.26],.5)
 hold(1,[.24,.682,.26]);hold(-1,mix(rest(-1),p,lift))
 if(u>.3&&u<1.04)object('dish8',[p[0],p[1]+.055,p[2]+.05],.42)
}
// Scoop from the pail and throw it out underarm.
function toss({object,hold},t,lift,mesh,item,ahead){
 const period=1.45,pail=[.29,.66,.24]
 const path=t=>keyed(t,period,[[0,.20,.63,.31],[.16,.18,.59,.32],[.42,-.20,.70,.18],[.60,-.33,.64,-.02],[.88,-.13,.84,.47],[1.04,-.02,1.00,.45],[1.22,.10,.80,.40]])
 object('pail',[pail[0],pail[1]-.204,pail[2]],.6);object('cornmeal',[pail[0],pail[1]-.145,pail[2]],.2)
 if(item)object(item,[pail[0],pail[1]-.13,pail[2]],.3)
 hold(1,pail);hold(-1,mix(rest(-1),path(t),lift))
 if(lift>.9)fall(object,mesh,t,period,path,spread(.78,.95,12),{floor:.06,size:.021,push:[.25,1.0,ahead]})
}
// On the stool, one hand closes while the other opens.
function milk({object,hold},t){
 object('log',[0,-.05,-.02],.9)
 object('pail',[0,0,.66],.95)
 for(const side of [-1,1]){
   // Fast squeeze down, slow refill.
   const u=((t/1.05+(side+1)/4)%1+1)%1,pull=smooth(u/.34)*(1-smooth((u-.42)/.5))
   hold(side,[side*.115,.50-.085*pull,.62-.02*pull])
   if(pull>.35&&u<.45)object('offffff',[side*.085,.33,.655],.009,0,side*.12,.26)
 }
 object('offffff',[0,.17+.01*sin(6*t),.66],.155,0,0,.012)
}
// Long strokes through the fleece. The left hand parts the wool.
function shear({object,hold},t,lift){
 const p=keyed(t,1.45,[[0,-.20,.86,.50],[.5,-.10,.66,.58],[.85,.02,.58,.56],[1.05,-.02,.74,.44]])
 hold(-1,mix(rest(-1),p,lift));object('clippers',p,.9,-1.24,.25*sin(40*t))
 const q=keyed(t,1.45,[[0,.16,.80,.52],[.6,.18,.72,.56],[1.05,.14,.82,.50]])
 hold(1,mix(rest(1),q,lift))
 object('produce152',[.42,.06,.42],1.04)
}
// Fold the paper over the box, smooth it flat, tie it off.
function wrap({object,hold},t){
 object('box',[0,.02,.54],.86)
 const [u,v,w,k]=keyed(t,2.9,[[0,.22,.62,.44,0],[.5,.24,.72,.52,.1],[1.0,.06,.66,.54,1],[1.6,.20,.64,.50,1],[2.1,.07,.66,.48,1],[2.5,.12,.70,.44,.6]])
 object('page',[0,.60,.52],.5*max(.2,k),0,.3*(1-k))
 for(const side of [-1,1])hold(side,[side*u,v,w])
}
// Lower each egg into the straw with both hands.
function nest({object,hold},t){
 object('hay',[0,.05,.58],.42)
 const u=t%1.45,[x,y,z]=keyed(t,1.45,[[0,.20,.62,.40],[.25,.16,.72,.42],[.75,0,.44,.56],[.95,0,.42,.57],[1.15,.05,.56,.46]])
 if(u<.9)object('offf7ca',[x,y+.03,z+.05],.055,0,0,.072)
 for(const i of [0,1,2])object('offf7ca',[.10*(i-1),.30,.60+.05*(i%2)],.052,i,.3,.068)
 for(const side of [-1,1])hold(side,[x+side*.075,y,z])
}

export function labor(out,p,t,size){
 const {key,id,x,z,a,food}=p
 // Age counts from the moment he arrives, so each job starts from its first move.
 const age=p.age??t,lift=smooth(min(age,p.left??9)/.28)
 const h=herds[id],milking=key==='collect'&&id===1
 const man=worker(out,x,z,a,.02,size,t,milking,'steward',0)
 const beat=(age%1.45+1.45)%1.45
 if(key==='sow')sow(man,age,lift)
 else if(key==='water')water(man,age,lift)
 else if(key==='reap')gather(man,beat,lift,cropMeshes[id],{})
 else if(key==='fruit')fruit(man,age,lift)
 else if(key==='feed'){
   // Grain for the birds, chopped greens for the rest.
   toss(man,age,lift,h.hatch?'offd939':'o87c935',h.hatch?null:cropMeshes[food],h.hatch?1.5:1.1)
 }else if(key==='butcher')wrap(man,age)
 else if(key==='incubate')nest(man,age)
 else if(milking)milk(man,age)
 else if(h.model==='sheep')shear(man,age,lift)
 else gather(man,beat,lift,id?'produce'+h.item:'offf7ca',id?{low:.22,far:.52,size:.55,tug:0,soft:true}:{low:.34,far:.56,size:.07,tug:0,soft:true})
}
