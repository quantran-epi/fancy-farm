import {tradeKit} from './work-kit.js'
import {parties,outfitArms} from './camp-people.js'
// Hand targets, the held object and the head use the same local coordinates.
// Both the trail teams and the workers inside each gate use these poses.
import {reach,smooth} from './rig.js'
const {sin,cos,PI}=Math
// Match a local 3D body to the same resident as the roster. Travellers,
// story actors and fighters retain their dedicated animation while away.
const dutyProps=['page',null,'buns','pail','wateringCan','binoculars','medkit','hammer','novel',null,null,'box',null,'page','novel',null,'hammer']
export function residentPose(actor,p,cargo){
 if(!p||actor.away||actor.helper||actor.raiding||actor.shooting)return actor
 const a=p.action
 actor.resident=p.id
 actor.duty=a
 actor.wounded=actor.wounded||a===9
 const job=a===7?tradeKit(p):null
 const prop=job?job[1]:dutyProps[a]
 if(job)actor.trade=p.skill
 const patrol=a===5||a===7&&!prop
 actor.ready=patrol&&!!actor.member?.gun
 actor.prop=actor.ready?null:prop
 actor.phase=a===9||a===1?'rest':patrol&&actor.ready?'move':'work'
 if(!patrol)actor.step=0
 if(a===11){
   actor.exchange=true
   actor.prop=cargo==='water'?'pail':cargo==='meds'?'medkit':'box'
 }
 if(a===6)actor.type='medic'
 else if(a===4)actor.type='seed'
 else if(actor.type==='rescue')actor.type='shift'
 return actor
}
export function underAttack(b,i,t){
 if(!b||b.repelled||b.target!==i||t>=b.end)return 0
 return smooth((t-b.clash+14500)/6100)*smooth((b.end-t)/3900)
}
export function takeCover(p,c,alert,k){
 if(!alert||p.away||p.raiding||p.absent||p.helper||p.wounded||[6,9,10,15].includes(p.duty))return p
 const armed=!!p.member.gun&&p.member.scale>.6
 const side=p.x<c.x?-1:1
 const shift=armed?.19:.59
 p.z+=(armed?1:-1)*shift*alert
 const target=Math.atan2(c.x+side*.69-p.x,c.z+4.65-p.z)
 p.yaw+=Math.atan2(sin(target-p.yaw),cos(target-p.yaw))*alert
 p.aim=armed?alert:0;p.duck=(armed?.109:.216)*alert
 p.prop=null;p.phase='move';p.type='shift'
 p.step=sin(p.s*8+k)*.62*sin(PI*alert)
 p.duty=undefined;p.exchange=false;p.ready=armed;p.underFire=true
 return p
}
// Only pair residents who are physically present in this yard.
export function tendPatient(actors,c){
 const available=p=>!p.away&&!p.absent&&!p.raiding&&!p.helper
 const medic=actors.find(p=>p.duty===6&&available(p))
 const patient=actors.find(p=>p.duty===9&&available(p))
 if(!medic||!patient)return
 const side=patient.x>c.x?-1:1
 medic.x=patient.x+side*.81;medic.z=patient.z
 medic.yaw=-side*PI/2;patient.yaw=side*PI/2
 medic.step=patient.step=0
 medic.tending=true;patient.tended=true
}
export function drawScout(p,pose){
 const {x,y,z,yaw:a,step=0,s:t,prop,type,i}=p
 const member=p.member??parties[i][0],scale=member.scale,work=p.phase==='work'
 const dx=sin(a),dz=cos(a),beat=sin(t*4.1),swing=sin(t*2.37)
 const tap=(.5-.5*cos(t*5))**2
 const stoop=work&&['track','water','seed','medic','cache','herb','mend','latch','kit','brace'].includes(type)
 const resting=p.duty===1||p.duty===9
 const crouch=p.lower&&p.prop ? .216*p.lower : p.duck??(p.tending?.21:resting?.279+.008*beat:stoop?.137*(.75+.25*swing):0)
 const base=y-crouch+scale*.03*Math.abs(step)
 const at=(r,h,f)=>[x+scale*(r*dz+f*dx),base+scale*h,z+scale*(f*dz-r*dx)]
 const item=(name,r,h,f,size=1,roll=0,turn=0)=>{
   const [u,v,w]=at(r,h,f)
   pose(name,u,w,a+turn,size*scale,v,roll)
 }
 item(member.coat,0,0,0,1,-.028*step)
 const look=p.aim||p.brace||p.grab||work&&prop==='binoculars'?0:sin(1.79*t)*.16
 const nod=resting?-.065+.014*swing:.016*beat,lean=resting?.114:stoop?.132:0
 for(const mesh of [member.face,member.hat])item(mesh,0,.931+nod,lean,1,.017*beat,look)
 const arms=[]
 // Holster long guns behind the shoulder when hands are busy. The same
 // person keeps the same weapon on sentry duty, out on the road and afloat.
 if(p.cache)pose('box',p.cache.x,p.cache.z,PI,scale*.737,p.cache.y)
 const armed=p.lift==null&&!p.signal&&!p.parcel&&!p.grab&&!p.brace&&member.gun&&!p.carry&&!p.wounded&&(p.shooting||!work&&!prop||p.ready)
 if(member.gun&&!armed)item(member.gun,-.11,.628,-.311,.96,1.02)
 if(!p.boat)for(const side of [-1,1]){
   const [u,,v]=at(.161*side,0,0)
   pose('boot',u,v,a-PI/2,scale,y+.464*scale,side*(.57*step+crouch*2.9))
 }
 let left=[-.402,.413,.106-.24*step],right=[.402,.413,.106+.24*step]
 const lift=.023*beat,raise=.5+.5*swing
 if(p.parcel){
   // Aim both forearms at the same world-space corners of the crate.
   const q=p.parcel,rx=q.x-x,rz=q.z-z
   const target=(arm,side)=>{
     const point=[(rx*dz-rz*dx+side*.181)/scale,(q.y-base+.126)/scale,(rx*dx+rz*dz)/scale]
     const span=Math.hypot(point[0]-.327*side,point[1]-.796,point[2])
     const ratio=Math.min(1,.72/Math.max(.001,span))
     const shoulder=[.327*side,.796,0]
     return arm.map((v,k)=>v+(shoulder[k]+(point[k]-shoulder[k])*ratio-v)*q.grip)
   }
   left=target(left,-1);right=target(right,1)
 }else if(p.signal){
   const up=p.signal
   right=[.402+.14*up,.41+.64*up,.1+.28*up]
   left=[-.38,.44+.13*up,.21]
 }else if(resting){
   item('box',0,-.169,-.057,.57)
   const breath=.011*swing
   left=[-.18,.34+breath,.41];right=[.17,.356+breath,.406]
   if(p.wounded){
     if(!p.tended)item('medkit',-.45,-.13,.14,.59)
     right=[-.14,.61+.037*beat,.337]
   }
 }else if(p.exchange){
   const extend=.5-.5*cos(2.12*t),h=.77+.183*extend,f=.41+.33*extend
   left=[-.232,h,f];right=[.232,h,f]
   item(prop,0,h-.083,f,.563,.09*beat)
 }else if(p.duty===2){
   const bite=smooth((.5-.5*cos(t*2.26)-.19)/.68)
   const hand=[.26-.165*bite,.66+.448*bite,.56-.224*bite]
   left=[-.206,.62+lift,.499];right=hand
   item('plate',-.148,.652+lift,.489,.54)
   item('buns',...hand,.31,-.41*bite)
 }else if(p.duty===6||work&&type==='medic'){
   if(p.duty===6)item('medkit',-.326,.133,.478,.665)
   const dab=.5-.5*cos(3.35*t)
   left=[-.166,.45,.56];right=p.tending?[.115-.078*dab,.65+.09*dab,.656-.071*dab]:[.184-.11*dab,.66-.21*dab,.47+.221*dab]
   item('oeffae0',...right,.082,.21,0)
 }else if(p.carry){
   const f=p.front?-.228:.228
   left=[-.313,.534+lift,f];right=[.313,.534+lift,f]
 }else if(p.wounded){
   left=[-.089,.643,.345];right=[.238,.588,.387]
   item('medkit',0,.382,.438,.63)
 }else if(p.lower&&prop){
   const h=.532-.16*p.lower
   item(prop,0,h-.112,.517,.737)
   left=[-.25,h,.47];right=[.25,h,.47]
 }else if(p.grab||p.brace||p.lift!=null){
   const grip=p.grab||0,push=p.brace||0,load=p.lift!=null
   const extend=load?1:Math.max(grip,push)
   const h=load?.532-.042*grip+.39*(p.loadBed||0):.413+.077*grip+.412*push
   const f=.106+.426*extend+.095*push
   left=[-.29,h,f];right=[.29,h+.021*push,f]
   if(load)item('box',0,h-.112-.10*grip,f,.737,.064*beat*p.lift)
 }else if(armed){
   const fired=p.shooting,kick=fired?p.kick??0:0
   const aim=fired?1:p.aim||0
   const angle=-2.655+(2.655-PI/2)*aim,roll=-.21+.175*aim+.162*kick+.054*swing*(1-aim)
   const f=.364-.139*aim-.083*kick,u=.187-.076*aim,h=.745+.121*aim+.026*beat*(1-aim)
   // Stock, barrel and hand targets use the same two rotations.
   const line=d=>[u+d*cos(angle)*cos(roll),h+d*sin(roll),f-d*sin(angle)*cos(roll)]
   item(member.gun,u,h,f,1,roll,angle)
   right=[u,h-.083,f];left=line(.361);left[1]-=.041
   if(fired&&kick>.33){
     const muzzle=line(member.gun==='gunPump'?1.1:member.gun==='gunDrum'?.79:1.03)
     muzzle[1]+=.068
     item('offd939',...muzzle,.126*kick)
   }
 }else if(work&&type==='track'){
   const trace=.5-.5*cos(2.71*t)
   left=[-.24,.391,.322];right=[.106+.084*swing,.122+.083*trace,.484+.177*trace]
 }else if(work&&type==='mark'){
   const loop=t*3.4
   left=[-.12,.946+.047*beat,.656]
   right=[.12+.179*cos(loop),.856+.059*beat,.604+.15*sin(loop)]
   item('yarn',...right,.311)
 }else if(work&&type==='herb'){
   const pluck=smooth((.5-.5*cos(t*2.64)-.12)/.72)
   item('box',-.441,.18,.483,.438)
   left=[-.258,.403,.46]
   right=[.17-.427*pluck,.126+.413*pluck,.647-.248*pluck]
   if(pluck>.19&&sin(t*2.64)>0)item('daisy',...right,.183)
 }else if(work&&type==='fire'){
   const stoke=.5+.5*sin(t*3.46)
   left=[-.18,.379,.375];right=[.22,.358+.074*stoke,.506+.191*stoke]
   item('kindling',...right,.521,-.25)
 }else if(prop==='binoculars'){
   const h=work?1.21+nod:.66+lift,f=work?.693:.518
   item(prop,0,h,f,.849)
   left=[-.211,h-.032,f-.09];right=[.211,h-.032,f-.09]
 }else if(p.duty===3||work&&type==='water'&&prop==='pail'){
   // Dip into the tank, wait for the pail to fill, then lift it level.
   const dip=smooth((.5-.5*cos(t*1.86)-.1)/.67)
   const h=.858-.236*dip,f=.394+.285*dip
   if(p.duty===3){
     item('waterButt',0,0,.82,.519)
     item('o49c8cf',0,.445,.82,.206)
   }
   item('pail',0,h-.198,f,.664)
   if(dip<.85&&sin(t*1.86)<0)item('o49c8cf',0,h-.029,f,.112)
   left=[-.13,h,f];right=[.13,h,f]
 }else if(prop==='hammer'&&work){
   if(p.duty!=null||type==='shift'){
     const bench=p.duty===16||p.trade===5
     item(bench?'logs':'box',.11,0,.688,bench?.51:.89)
     item(bench?'kindling':'gear',.16,bench?.26:.4,.674,.49)
   }
   right=[.226,.592+.452*tap,.559-.116*tap]
   item(prop,...right,.964,-.37+.77*tap,-PI/2)
   left=[-.32,.52,.386]
 }else if(prop==='lantern'){
   const h=work?.673+.491*raise:.625+.061*step
   right=[.487,h,.336]
   item(prop,.487,h-.413,.336,.91,.056*beat)
   if(work)left=[-.482,.866,.397]
 }else if(prop==='trailRadio'){
   left=[-.21,.586+lift,.442];right=work?[.509,1.196+lift,.091]:[.213,.591,.44]
   if(work)item(prop,.498,1.08+lift,.11,.61,-.18)
   else item(prop,0,.502+lift,.526,.86)
 }else if(prop==='page'||prop==='novel'){
   const h=work?.737+lift:.534
   item(prop,0,h,.533,prop==='page'?1.035:.68,.073*beat)
   left=[-.22,h,.469];right=[work?.073+.114*swing:.21,h+.067,.513]
 }else if(prop==='wateringCan'||prop==='pail'||prop==='medkit'){
   const pour=work&&(prop==='wateringCan'||type==='water')?raise:0
   if(p.duty===4||type==='seed'&&work){
     if(p.duty===4)for(let k=-1;k<=1;k++){
       item('o573d39',.32+k*.274,.142,.79,.165)
       item('sprout',.32+k*.274,.229,.79,.22,.1*beat)
     }
     if(pour>.47)for(let k=0;k<4;k++){
       const q=(t*1.9+k*.25)%1
       item('o49c8cf',.37+.106*sin(t+k),.62-.38*q,.69+.119*q,.035)
     }
   }
   const h=.58+.113*pour+lift
   item(prop,.372,h-.216,.36+.114*pour,.764,-.749*pour,-PI/2)
   right=[.379,h,.371+.12*pour]
   if(work)left=[-.169,.498+lift,.524]
 }else if(prop==='yarn'&&p.trade===8){
   const pull=.5+.5*swing
   item('box',0,0,.638,.724)
   item('yarn',-.17,.342,.659,.633)
   left=[-.173,.438,.548];right=[.165+.184*pull,.484+.279*pull,.496]
   item('yarn',...right,.26)
 }else if(prop==='buns'&&p.trade===0){
   const press=.5+.5*beat
   item('box',0,0,.544,.92)
   item('plate',0,.418,.549,.76)
   item('buns',0,.478,.546,.68-.07*press)
   left=[-.126,.68-.116*press,.538];right=[.126,.68-.116*press,.538]
 }else if(work&&type==='pulley'){
   const crank=t*3
   left=[-.186,.43,.51];right=[.35+.097*cos(crank),.39+.094*sin(crank),.64]
 }else if(prop==='spoon'){
   if(p.trade===0){
     item('box',0,0,.59,.65)
     item('pail',.081,.288,.562,.92)
   }
   right=[.174+.14*swing,.638+.106*beat,.49+.074*cos(t*2.37)]
   item(prop,...right,.9,-.41+.3*swing,-PI/2)
   left=[-.291,.574,.42]
 }else if(prop==='box'&&p.trade!=null){
   const lower=smooth((.5-.5*cos(t*2.13)-.25)/.62)
   const h=.742-.247*lower,f=.43+.182*lower
   item('box',0,0,.61,.74)
   item('box',0,h-.125,f,.54)
   left=[-.231,h,f];right=[.231,h,f]
 }else if(prop){
   const h=.532+lift+(work?.074*swing:0),size=({logs:.393,box:.737,buns:.537,kindling:.89,plate:.837})[prop]??.72
   item(prop,0,h-(prop==='box'?.112:0),.532,size,.064*beat)
   left=[-.264,h,.481];right=[.264,h,.481]
 }else if(work)right=[.538+.115*sin(t*5),1.309+.1*beat,.198]
 for(const side of [-1,1])reach(arms,{x,z,a},base,scale,side,at(...(side<0?left:right)),a,0,.37*scale)
 outfitArms(arms,0,member)
 for(const [name,u,h,v,yaw,sx,sy,sz,roll] of arms)pose(name,u,v,yaw,sz,h,roll,sy,sx)
}

// About ten seconds of work, with visible progress at the destination.
// All props belong to the local camp. Nothing here accesses Minh's supplies.
export function workSite(type,t,point,height,yaw,pose,progress){
 const beat=sin(4.1*t),swing=sin(2.37*t),growth=smooth(progress)
 const put=(name,f,r,size,h=0,turn=0,roll=0,sy=size)=>{
   const [x,z]=point(f,r)
   pose(name,x,z,yaw+turn,size,height(x,z)+h,roll,sy)
 }
 switch(type){
 case 'latch':case 'kit':{
   const opened=type==='latch'?smooth((progress-.59)/.26):1
   put('aidChest',.724,0,.939)
   put('aidLid',.724,-.393,.939,.36,0,1.39*opened)
   if(opened>.93)put('medkit',.692,.136,.633,.323+.028*beat)
   break
 }
 case 'pulley':
   put('trailPulley',.751,0,.885)
   put('gear',.751,.376,.83,.299,PI/2,3*t)
   break
 case 'brace':
   put('stretcher',.793,.02,.674,0,PI/2,.137*(1-growth))
   put('kindling',.623,.064,.727,.047)
   break
 case 'pack':case 'mail':
   put('box',.718,0,.957)
   put(type==='pack'?'buns':'novel',.718,0,.639,.421)
   break
 case 'bell':
   put('schoolBell',.732,0,.846)
   break
 case 'shelter':
   put('trailTent',1.084,.12,.844,0,.24,0,.112+.732*growth)
   put('lantern',.694,-.54,.687)
   break
 case 'seed':case 'herb':
   for(let k=-1;k<=1;k++){
     put('o573d39',.652,k*.317,.191,.032,0,0,.046)
     const size=type==='herb'?.37-.248*growth:.117+.194*growth
     put(type==='herb'?'daisy':'sprout',.649,k*.317,size,.049,.18*beat)
   }
   break
 case 'medic':
   put('stretcher',.887,.02,.666,0,PI/2)
   put('sleepy',.887,.02,.456,.303+.008*swing,PI/2)
   put('medkit',.587,-.634,.683)
   break
 case 'beacon':case 'relay':
   put('aerial',.894,.26,.425,0,.52*swing)
   put('trailRadio',.623,-.286,.79,0,PI)
   if(t%1.8<.22||t%1.8>.41&&t%1.8<.65)put('offd939',.894,.26,.084,1.989)
   break
 case 'class':
   put('schoolBell',.808,.027,.727)
   put('novel',.474,-.414,.65,.049)
   break
 case 'meal':case 'fire':
   put('cookfire',.723,0,.68)
   put('fire',.723,0,.419,.132,0,.16*swing,.468+.086*beat)
   if(type==='meal'){
     put('pail',.723,0,.774,.29)
     for(let k=0;k<3;k++){
       const u=(t*.64+k/3)%1
       put('oeffae0',.713,.071*sin(t+k),.032+.043*u,.589+.436*u,0,0,.061*(1-u))
     }
   }
   break
 case 'mend':case 'timber':
   put('logs',.836,-.031,.54)
   for(let k=0;k<3;k++)if(growth>k/4)put('kindling',.493,-.261,.722,.071+.074*k,.129*k)
   break
 case 'water':
   put('waterButt',.79,0,.606)
   put('o49c8cf',.79,0,.235,.519+.023*swing,0,0,.038)
   break
 case 'repair':case 'salvage':
   put('generator',.806,0,.711)
   put('gear',.547,-.224,.514,.584,t*1.31)
   if(cos(5*t)>.56)for(let k=0;k<4;k++)put('offd939',.683+.125*cos(k+t),.14+.104*sin(k+t),.034,.569+.114*sin(k*2+t))
   break
 case 'signal':case 'mark':
   put('trailPost',.82,0,.618)
   if(type==='signal'&&t%2<.91)put('offd939',.82,0,.133,1.317)
   if(type==='mark')put('yarn',.73,.066,.553,.937)
   break
 case 'track':case 'scan':
   for(let k=0;k<5;k++)put('o573d39',.5+k*.179,.122*cos(k*PI),.075,.018,0,0,.019)
   break
 case 'cache':case 'sort':
   put('box',.813,0,1.03)
   if(type==='sort')put('box',.788,.012,.615,.453+.027*beat)
   break
 }
}
