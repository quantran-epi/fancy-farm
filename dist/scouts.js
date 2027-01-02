import {tradeKit} from './work-kit.js'
import {parties,outfitArms} from './camp-people.js'
// Hand targets, the held object and the head use the same local coordinates.
// Both the trail teams and the workers inside each gate use these poses.
import {reach,smooth,keyed} from './rig.js'
const {sin,cos,PI}=Math
// Each gesture has an approach, a pause at the object and a release.
// All linked parts sample the same phase, even after pausing the game.
const phase=(t,period)=>t/period-Math.floor(t/period)
const hold=(u,a,b,c,d)=>smooth((u-a)/(b-a))*smooth((d-u)/(d-c))
const blend=(a,b,h)=>a+(b-a)*h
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
 if(!armed)p.shelter=alert
 return p
}
// Only pair residents who are physically present in this yard.
export function tendPatient(actors,c){
 const available=p=>!p.away&&!p.absent&&!p.raiding&&!p.helper
 const medic=actors.find(p=>p.duty===6&&available(p))
 const patient=actors.find(p=>p.duty===9&&available(p))
 if(!medic||!patient)return
 const side=patient.i===0||patient.i===2?1:patient.x>c.x?-1:1
 medic.x=patient.x+side*.81;medic.z=patient.z
 medic.yaw=-side*PI/2;patient.yaw=side*PI/2
 medic.step=patient.step=0
 medic.tending=true;patient.tended=true
 // Track the seated patient's forearm rather than swabbing empty air.
 medic.patient={scale:patient.member.scale,dy:patient.y-medic.y}
}
export function drawScout(p,pose){
 const {x,y,z,yaw:a,step=0,s:t,prop,type,i}=p
 const member=p.member??parties[i][0],scale=member.scale,work=p.phase==='work'
 const dx=sin(a),dz=cos(a),beat=sin(t*4.1),swing=sin(t*2.37)
 const workshop=i===2&&p.trade===2
 const cycle=phase(t,1.46)
 const tap=hold(cycle,0,.26,.31,.42)+.74*hold(cycle,.53,.73,.75,.84)
 const bite=p.duty===2?hold(phase(t,4.82),.05,.28,.41,.62):0
 const radio=work&&prop==='trailRadio'?hold(phase(t,7.32),.04,.2,.69,.87):0
 const focus=work&&prop==='binoculars'?hold(phase(t,8.6),.05,.19,.73,.91):0
 const study=work&&(prop==='page'||prop==='novel')
 const working=work&&(prop==='hammer'||prop==='wateringCan'||prop==='medkit'||prop==='buns'||prop==='pail')
 const bend=working?(prop==='hammer'?.086*(1-tap):.046*(1+cos(t*1.63))):0
 const stoop=work&&['track','water','seed','medic','cache','herb','mend','latch','kit','brace'].includes(type)
 const resting=p.sit&&!p.underFire||p.phase!=='move'&&(p.duty===1||p.duty===9)
 const crouch=p.lower&&p.prop ? .216*p.lower : p.duck??(p.tending?.21:resting?.279+.008*beat:stoop?.137*(.75+.25*swing):0)
 const base=y-crouch-scale*bend
 const at=(r,h,f)=>[x+scale*(r*dz+f*dx),base+scale*h,z+scale*(f*dz-r*dx)]
 const item=(name,r,h,f,size=1,roll=0,turn=0)=>{
   const [u,v,w]=at(r,h,f)
   return pose(name,u,w,a+turn,size*scale,v,roll)
 }
 const coat=item(member.coat,0,0,0,1,-.028*step)
 if(Array.isArray(coat))coat.kit=member
 const look=p.aim||p.brace||p.grab?0:focus?.24*sin(t*1.26)*focus:study?.084*sin(t*2.43):radio?.19*radio:sin(1.79*t)*.16
 const chew=p.duty===2?.019*sin(t*10)*hold(phase(t,4.82),.33,.44,.77,.95):0
 const nod=resting?-.065+.014*swing:.016*beat-.05*bite+chew-(study?.046:0)-.36*bend
 const lean=resting?.114:stoop?.132:study?.084:.065*bite+.71*bend
 for(const mesh of [member.face,member.hat])item(mesh,0,.931+nod,lean,1,.017*beat-.079*radio,look)
 const arms=[]
 // Holster long guns behind the shoulder when hands are busy. The same
 // person keeps the same weapon on sentry duty, out on the road and afloat.
 if(p.cache)pose('box',p.cache.x,p.cache.z,PI,scale*.737,p.cache.y)
 const busy=p.exchange||[1,2,3,6,9].includes(p.duty)
 const armed=!busy&&!p.shelter&&p.lift==null&&!p.signal&&!p.parcel&&!p.grab&&!p.brace&&member.gun&&!p.carry&&!p.wounded&&(p.shooting||!work&&!prop||p.ready)
 if(member.gun&&!armed)item(member.gun,-.11,.628,-.235,.96,1.02)
 if(!p.boat)for(const side of [-1,1]){
   const [u,,v]=at(.161*side,0,0)
   pose('boot',u,v,a-PI/2,scale,y+.464*scale,side*(.57*step+crouch*2.9))
 }
 const hanging=[[-.402,.413,.106-.24*step],[.402,.413,.106+.24*step]]
 let [left,right]=hanging
 const lift=.009*sin(1.9*t),raise=.5+.5*swing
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
 }else if(p.shelter){
   const up=p.shelter
   // Cover the head with the forearms and keep the weapon slung.
   for(const [hand,side] of [[left,-1],[right,1]]){
     hand[0]=blend(hand[0],side*.27,up)
     hand[1]=blend(hand[1],1.47+side*.02*beat,up)
     hand[2]=blend(hand[2],.17+.02*swing,up)
   }
 }else if(p.signal){
   const up=p.signal
   right=[.36+(.07+.10*sin(t*6.2))*up,.55+.9*up,.1+.1*up]
   left=[-.38,.44+.13*up,.21]
 }else if(resting&&p.duty!==2){
   if(!p.sit)item('box',0,crouch/scale,-.2,.57)
   const breath=.011*swing
   left=[-.18,.74+breath,.36];right=[.17,.75+breath,.355]
   if(p.wounded){
     if(!p.tended)item('medkit',-.45,-.13,.14,.59)
     right=p.tended?[-.078,.656,.371]:[-.14,.61+.037*beat,.337]
   }
 }else if(p.exchange){
   const extend=.5-.5*cos(2.12*t),h=.77+.183*extend,f=.41+.33*extend
   left=[-.232,h,f];right=[.232,h,f]
   item(prop,0,h-.083,f,.563,.09*beat)
 }else if(p.duty===2){
   const u=phase(t,4.82),pick=hold(u,.02,.17,.54,.73)
   const h=.626+lift+.067*bite
   left=[-.202,h,.472];right=[.046+.132*pick-.03*bite,h+.105+.63*bite,.479-.10*bite]
   item('plate',-.127,h+.032,.466,.54)
   item('buns',-.168,h+.081,.466,.29)
   item('buns',...right,.213-.088*hold(u,.3,.4,.76,.93),-.41*bite)
 }else if(p.duty===6||work&&type==='medic'){
   if(p.duty===6)item('medkit',-.326,.133,.478,.665)
   const u=phase(t,5.14),treat=hold(u,.11,.38,.78,.96)
   const dab=sin(u*PI*14)*treat
   const patient=p.patient
   const f=patient?(.81-.371*patient.scale)/scale:.646
   const h=patient?(patient.dy+y-base-.279+.656*patient.scale)/scale:.52
   left=[-.167,.42+.079*treat,.452+.074*treat]
   right=[blend(-.217,.069,treat)+.043*dab,blend(.341,h,treat)+.102*sin(PI*treat)+.024*dab,blend(.427,f,treat)]
   item('oeffae0',...right,.087,.21,0)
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
   const h=load?.532-.042*grip:.413+.077*grip+.412*push
   const f=.106+.426*extend+.095*push
   left=[-.29,h,f];right=[.29,h+.021*push,f]
   if(load)item('box',0,h-.112-.10*grip,f,.737,.064*beat*p.lift)
 }else if(armed){
   const fired=p.shooting,kick=fired?Math.max(0,Math.min(1,p.kick??0)):0
   const aim=fired?1:p.aim||0
   // Across the chest on the road, into the shoulder to fire.
   const angle=-.74+(.74-PI/2)*aim,roll=-.50+.465*aim+.162*kick+.03*swing*(1-aim)
   const f=.265+.02*aim-.083*kick,u=-.165+.05*aim,h=.90+.10*aim+.012*beat*(1-aim)
   // Stock, barrel and hand targets use the same two rotations.
   const line=d=>[u+d*cos(angle)*cos(roll),h+d*sin(roll),f-d*sin(angle)*cos(roll)]
   item(member.gun,u,h,f,1,roll,angle)
   left=[u,h-.083,f];right=line(.30);right[1]-=.041
   if(fired&&kick>.33){
     const muzzle=line(member.gun==='gunPump'?.86:member.gun==='gunDrum'?.70:.86)
     muzzle[1]+=.068
     item('offd939',...muzzle,.126*kick)
   }
 }else if(work&&type==='track'){
   // Measure the print, feel its edge, then look where it leads.
   left=[-.24,.46,.30]
   right=keyed(t,5.4,[[0,.10,.16,.50],[.9,.02,.14,.60],[1.5,.16,.15,.58],[2.1,.05,.14,.50],[2.6,.10,.30,.48],[3.1,.22,.96,.46],[4.6,.24,.98,.45]])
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
   const h=blend(.80+lift,1.42+nod,focus),f=.40+.03*focus+.05*sin(PI*focus)
   const r=f*sin(look)*focus
   item(prop,r,h,f,.849,0,look)
   left=[r-.172,h-.055,f-.075+.19*sin(look)];right=[r+.172,h-.055,f-.075-.19*sin(look)]
 }else if(p.duty===3||work&&type==='water'&&prop==='pail'){
   // Dip into the tank, wait for the pail to fill, then lift it level.
   const u=phase(t,5.6),dip=hold(u,.05,.29,.49,.75)
   const h=.858-.236*dip,f=.394+.285*dip
   if(p.duty===3){
     item('waterButt',0,0,.82,.519)
     item('o49c8cf',0,.445,.82,.206)
   }
   item('pail',0,h-.198,f,.664)
   if(u>.41&&u<.93)item('o49c8cf',0,h-.029,f,.112)
   left=[-.13,h,f];right=[.13,h,f]
 }else if(prop==='hammer'&&work){
   if(!workshop&&(p.duty!=null||type==='shift')){
     const bench=p.duty===16||p.trade===5
     item(bench?'logs':'box',.11,0,.688,bench?.51:.89)
     item(bench?'kindling':'gear',.16,bench?.26:.4,.674,.49)
   }
   const hit=hold(cycle,.39,.417,.43,.49)+hold(cycle,.81,.837,.85,.914)
   // Work against the existing bench or body panel in the motor yard.
   const raise=workshop?.83/scale-.5:0
   right=[.226,.592+raise+(.66-raise*.47)*tap-.036*hit,.52-.24*tap]
   item(prop,...right,.964,-.37+.77*tap,-PI/2)
   left=[-.213,.474+raise+.066*tap,.548]
   if(hit&&p.trade===9)item('offd939',.182,.512+.058*hit,.719,.069*hit)
 }else if(prop==='lantern'){
   const h=work?.673+.491*raise:.625+.061*step
   right=[.487,h,.336]
   if(workshop)item('handTorch',...right,.94,.23*beat)
   else item(prop,.487,h-.413,.336,.91,.056*beat)
   if(work)left=[-.482,.866,.397]
 }else if(prop==='trailRadio'){
   const u=phase(t,7.32),talk=work?hold(u,.36,.45,.59,.67):0
   const r=.145+.17*radio-.17*talk,h=.70+lift+.72*radio-.10*talk,f=.36-.22*radio+.20*talk
   left=[-.21-.11*radio,.586+lift-.12*radio,.442-.24*radio];right=[r,h,f]
   item(prop,r,h-.093,f,.67,-.154*radio)
 }else if(prop==='page'||prop==='novel'){
   const u=phase(t,5.71),turn=work?hold(u,.68,.8,.86,.97):0
   const h=work?.759+lift+.053*turn:.534
   item(prop,0,h,.533,prop==='page'?1.035:.68,.029*beat-.16*turn)
   left=[-.22,h,.469]
   right=[work?.024+.122*sin(t*2.43)-.104*turn:.21,h+.055+.09*turn,.501-.043*turn]
 }else if(work&&prop==='medkit'&&p.trade!=null){
   const u=phase(t,4.32),pick=hold(u,.08,.27,.61,.81),sort=hold(u,.23,.47,.79,.94)
   item('box',0,0,.583,.8)
   item('medkit',-.163,.352,.573,.584)
   item('plate',.206,.354,.571,.44)
   left=[-.265,.461,.491]
   right=[-.09+.29*sort,.451+.218*pick,.511+.061*sort]
   item('oeffae0',...right,.079)
 }else if(prop==='wateringCan'||prop==='pail'||prop==='medkit'){
   const u=phase(t,6.82),pour=work&&(prop==='wateringCan'||type==='water')?hold(u,.07,.2,.72,.88):0
   const sweep=prop==='wateringCan'&&work?.26*sin((u-.44)*PI*1.98):0
   if(p.duty===4||type==='seed'&&work){
     if(p.duty===4)for(let k=-1;k<=1;k++){
       item('o573d39',.32+k*.274,.142,.79,.165)
       item('sprout',.32+k*.274,.229,.79,.22,.1*beat)
     }
     if(pour>.47)for(let k=0;k<4;k++){
       const q=phase(t*2.73+k*.25,1)
       item('o49c8cf',.368+sweep+.022*sin(t*6+k),.57-.34*q*q,.686+.11*q,.033)
     }
   }
   const h=.58+.113*pour+lift
   item(prop,.372+sweep,h-.216,.36+.114*pour,.764,-.749*pour,-PI/2)
   right=[.379+sweep,h,.371+.12*pour]
   if(work)left=[-.169+.252*pour+.61*sweep,.498+lift-.108*pour,.464]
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
   if(!workshop)item('box',0,0,.61,.74)
   item('box',0,h-.125,f,.54)
   left=[-.231,h,f];right=[.231,h,f]
 }else if(prop){
   const h=.532+lift+(work?.074*swing:0),size=({logs:.393,box:.737,buns:.537,kindling:.89,plate:.837})[prop]??.72
   item(prop,0,h-(prop==='box'?.112:0),.532,size,.064*beat)
   left=[-.264,h,.481];right=[.264,h,.481]
 }else if(work)right=[.43+.11*sin(t*6.2),1.44-.05*sin(t*6.2)**2,.2]
 for(const side of [-1,1])reach(arms,{x,z,a},base,scale,side,at(...(side<0?left:right)),a,0,.37*scale)
 outfitArms(arms,0,member)
 for(const part of arms){
   const [name,u,h,v,yaw,sx,sy,sz,roll]=part
   const drawn=pose(name,u,v,yaw,sz,h,roll,sy,sx)
   if(name==='grip'&&Array.isArray(drawn)){
     drawn.side=part.side
     const j=part.side>0?1:0
     if((j?right:left)===hanging[j])drawn.swing=step
     // The shoulder behind the barrel drops back as the gun comes up.
     if(armed)drawn.turn=.16+.46*(p.shooting?1:p.aim||0)
   }
 }
}

// About ten seconds of work, with visible progress at the destination.
// All props belong to the local camp. Nothing here accesses Minh's supplies.
export function patientOnLitter(pose,x,z,a,y,size,t){
 const part=(id,f,h,s,w=s)=>pose(id,x+f*size*sin(a),z+f*size*cos(a),a,s,y+h*size,0,s,w)
 const breath=.011*sin(t*2.14)
 part('stretcher',0,0,size)
 part('duvet',.17,.54+breath,.68*size,.457*size)
 const patient=part('sleepy',-.54,.65+breath,.575*size)
 if(Array.isArray(patient))patient.patient=true
}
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
   {
     const [x,z]=point(.887,.02)
     patientOnLitter(pose,x,z,yaw+PI/2,height(x,z),.666,t)
   }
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
