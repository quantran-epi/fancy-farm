import {storm,snow,isRain,thunderAge} from './climate.js'
// Real-time environmental effects. No recordings or music, just filtered air,
// isolated fire pops and the changes in shelter as the player walks indoors.
export function atmosphere(ctx){
 const out=ctx.createGain()
 out.gain.value=0
 out.connect(ctx.destination)
 const noise=ctx.createBuffer(1,ctx.sampleRate*5,ctx.sampleRate)
 const data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const source=ctx.createBufferSource()
 source.buffer=noise;source.loop=true;source.start()
 const filter=ctx.createBiquadFilter()
 filter.type='lowpass';filter.frequency.value=345
 source.connect(filter).connect(out)
 const wind=ctx.createOscillator(),sway=ctx.createGain()
 wind.frequency.value=.111;sway.gain.value=103;wind.connect(sway).connect(filter.frequency);wind.start()
 let next=0,lastThunder=-Infinity
 // A brief low, distant roll from the existing wind noise. The volume
 // follows the same ambient switch even in the middle of a thunderclap.
 const rumble=ctx.createGain()
 rumble.connect(ctx.destination)
 function thunder(t){
   const src=ctx.createBufferSource(),gain=ctx.createGain(),f=ctx.createBiquadFilter()
   src.buffer=noise;f.type='lowpass';f.frequency.value=164
   f.frequency.exponentialRampToValueAtTime(52,t+3.2)
   gain.gain.setValueAtTime(.001,t)
   gain.gain.linearRampToValueAtTime(.51,t+.18)
   gain.gain.exponentialRampToValueAtTime(.001,t+3.7)
   src.connect(f).connect(gain).connect(rumble)
   src.start(t);src.stop(t+3.8)
 }
 function pop(t){
   const src=ctx.createBufferSource(),gain=ctx.createGain(),f=ctx.createBiquadFilter()
   src.buffer=noise;f.type='bandpass';f.frequency.value=520+Math.random()*1900
   gain.gain.setValueAtTime(.001,t)
   gain.gain.linearRampToValueAtTime(.09+Math.random()*.074,t+.003)
   gain.gain.exponentialRampToValueAtTime(.0001,t+.042+Math.random()*.074)
   src.connect(f).connect(gain).connect(ctx.destination)
   src.start(t,Math.random()*4);src.stop(t+.122)
 }
 const field=soundField(ctx,noise)
 function sync(on,inside,lit,weather){
   field.enable(on)
   sync.frame=on?field.frame:null
   const t=ctx.currentTime,rain=isRain(weather),strong=weather===storm
   rumble.gain.setTargetAtTime(on&&strong?(inside?.34:.74):0,t,.08)
   if(on&&strong){
     const now=Date.now(),age=thunderAge(now)
     if(age>=1300&&age<2450&&now-lastThunder>3000){lastThunder=now;thunder(t)}
   }
   out.gain.setTargetAtTime(!on?0:strong?inside?.079:.133:weather===snow?inside?.009:.046:rain?inside?.058:.091:inside?lit?.047:.009:.056,t,on?.38:.05)
   filter.frequency.setTargetAtTime(strong?inside?853:2350:weather===snow?208:rain?inside?1180:2840:inside&&lit?558:287,t,.46)
   if(on&&inside&&lit&&t>next){
     pop(t);next=t+.44+Math.random()*2.181
   }
 }
 return sync
}

// Same horizontal basis as eyeCamera. No camera culling: a sound behind
// Minh must still be heard. Each source has its own listening radius.
export function direction(cam,x,z,radius){
 const dx=x-cam.x,dz=z-cam.z,d=Math.hypot(dx,dz)
 const pan=(dx*cam.cy-dz*cam.sy)/Math.max(d,.4)
 const behind=Math.max(0,(dx*cam.sy+dz*cam.cy)/Math.max(.4,d))
 return {pan:Math.min(.96,Math.max(-.96,pan)),gain:Math.max(0,1-d/radius)**1.6*(1-.26*behind)}
}
export function stationPulse(s,now){
 const q=s?.sweep,age=now-(q?.at??0)-2000,i=Math.floor(age/700)
 if(!q||age<0||age%700>180||now>=q.released||q.spent<=i*2||q.contact.pack[i]==null)return
 return q.at+2000+700*i
}

function soundField(ctx,noise){
 const mix=ctx.createGain(),next=new Map(),moving=new Map(),voices=new Set()
 let last=0,phase=-1,wild=0
 mix.gain.value=0;mix.connect(ctx.destination)
 function voice(key,cam,x,z,reach,vol,hz,end,duration,wait,kind='noise'){
   const t=ctx.currentTime
   if(t<next.get(key)||voices.size>=12)return
   const {gain}=direction(cam,x,z,reach)
   if(gain<.014)return
   next.set(key,t+wait)
   const src=kind==='noise'?ctx.createBufferSource():ctx.createOscillator()
   const filter=ctx.createBiquadFilter(),env=ctx.createGain(),pan=ctx.createStereoPanner?.()??ctx.createGain()
   if(kind==='noise')src.buffer=noise
   else src.type=kind
   filter.type='lowpass'
   const freq=kind==='noise'?filter.frequency:src.frequency
   if(kind!=='noise')filter.frequency.value=hz*3
   freq.setValueAtTime(hz,t);freq.exponentialRampToValueAtTime(end,t+duration)
   env.gain.setValueAtTime(.0001,t)
   env.gain.linearRampToValueAtTime(vol,t+duration*.095)
   env.gain.exponentialRampToValueAtTime(.0001,t+duration)
   const weight=ctx.createGain(),v={x,z,reach,pan,weight}
   weight.gain.value=gain
   src.connect(filter).connect(env).connect(pan).connect(weight).connect(mix)
   voices.add(v)
   src.onended=()=>{voices.delete(v);weight.disconnect()}
   if(kind==='noise')src.start(t,Math.random()*3)
   else src.start(t)
   src.stop(t+duration)
 }
 return {
   enable(on){mix.gain.setTargetAtTime(on?1:0,ctx.currentTime,.035)},
   frame(cam,actors,game,now,places,phaseNow,night,nearest){
     const t=ctx.currentTime
     if(ctx.state!=='running'||t-last<.045)return
     last=t
     const local=cam.indoor
     if(phaseNow>=0&&phaseNow!==phase)
       voice('walk',cam,cam.x,cam.z,2,.14,local?620:1450,110,.145,.19)
     phase=phaseNow
     for(const [key,x,,z] of actors){
       if(key==='hound'&&!(t<next.get(key))){
         voice(key,cam,x,z,23,.048,285,104,.239,game.guard.raid?1.45:16+Math.random()*18,'sawtooth')
         voice('bark',cam,x,z,23,.11,1350,265,.22,.6)
       }else if(key==='chef'&&game.estate?.kitchen?.pot&&!game.estate.kitchen.pot.ready&&!game.power.cut){
         voice(key,cam,x,z,9,.025,4300,1160,.72,.52)
         voice('pot',cam,x,z,8,.023,1570,1440,.13,1.4+Math.random()*2,'triangle')
       }else if(key==='bodyguard'||key==='steward'){
         const old=moving.get(key)
         if(old&&t-old.t<.22&&Math.hypot(old.x-x,old.z-z)>.022)
           voice(key,cam,x,z,9,.106,1180,95,.18,.39)
         moving.set(key,{x,z,t})
       }
     }
     if(!local){
       for(let i=0;i<places.length;i++){
         const pulse=stationPulse(game.outposts?.[i],now),p=places[i]
         if(pulse)voice('station'+i,cam,p.x,p.z,156,.275,810,69,.48,.45)
       }
       if(night>.45&&t>wild){
         wild=t+9+Math.random()*15
         const p=nearest(cam)
         if(p)voice('valley',cam,p.x,p.z,85,.037,127,63,1.28,8,'sawtooth')
       }
     }
     for(const v of voices){
       const {pan,gain}=direction(cam,v.x,v.z,v.reach)
       v.pan.pan?.setTargetAtTime(pan,t,.024)
       v.weight.gain.setTargetAtTime(gain,t,.036)
     }
   }
 }
}
