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
 let next=0
 function pop(t){
   const src=ctx.createBufferSource(),gain=ctx.createGain(),f=ctx.createBiquadFilter()
   src.buffer=noise;f.type='bandpass';f.frequency.value=520+Math.random()*1900
   gain.gain.setValueAtTime(.001,t)
   gain.gain.linearRampToValueAtTime(.09+Math.random()*.074,t+.003)
   gain.gain.exponentialRampToValueAtTime(.0001,t+.042+Math.random()*.074)
   src.connect(f).connect(gain).connect(ctx.destination)
   src.start(t,Math.random()*4);src.stop(t+.122)
 }
 return function sync(on,inside,lit,weather){
   const t=ctx.currentTime,rain=weather===2
   out.gain.setTargetAtTime(!on?0:rain?inside?.058:.091:inside?lit?.047:.009:.056,t,on?.38:.05)
   filter.frequency.setTargetAtTime(rain?inside?1180:2840:inside&&lit?558:287,t,.46)
   if(on&&inside&&lit&&t>next){
     pop(t);next=t+.44+Math.random()*2.181
   }
 }
}
