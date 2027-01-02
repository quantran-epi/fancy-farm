window.__bench=async () => {
  for (let i = 0; i < 120 && !(window.__geo?.fortDeck && __geo.npcClayCoatZ8 && window.__scene?.some(o => o[0] === 'fortBunker')); i++) await new Promise(r => setTimeout(r, 500))
  const W = await import('/world.js')
  const P = WebGL2RenderingContext.prototype
  const stat = window.__stat ??= { on: false, draws: 0, tris: 0, bytes: 0, ups: 0 }
  if (!window.__wrapped) {
    window.__wrapped = true
    const d = P.drawElementsInstanced, b = P.bufferSubData, c = P.bufferData
    P.drawElementsInstanced = function (m, n, t, o, k) { stat.draws++; stat.tris += n / 3 * k; return d.call(this, m, n, t, o, k) }
    P.bufferSubData = function (...a) { stat.ups++; stat.bytes += (a[4] ?? a[2].length) * 4; return b.apply(this, a) }
    P.bufferData = function (...a) { stat.ups++; stat.bytes += a[1]?.byteLength ?? 0; return c.apply(this, a) }
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = cb => raf(t => { const s = performance.now(); cb(t); const e = performance.now(); if(window.__probing){const g=document.querySelector('#world').getContext('webgl2');g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));window.__probe.push(performance.now()-s)}; if (stat.on) { stat.cpu.push(e - s); stat.at.push(t) } })
  }
  const canvas = document.querySelector('#world'), gl = canvas.getContext('webgl2')
  const pct = (a, p) => { a = [...a].sort((x, y) => x - y); return +(a[Math.min(a.length - 1, Math.floor(a.length * p))] ?? 0).toFixed(2) }
  const run = async name => {
    await new Promise(r => setTimeout(r, 1800))
    Object.assign(stat, { on: true, draws: 0, tris: 0, bytes: 0, ups: 0, cpu: [], at: [] })
    await new Promise(r => setTimeout(r, 4000))
    stat.on = false
    const n = new Set(stat.at).size, gaps = stat.at.slice(1).map((v, i) => v - stat.at[i]).filter(v => v > .1)
    return { name, fps: +(n / 4).toFixed(1), gap95: pct(gaps, .95), cpu50: pct(stat.cpu, .5), cpu95: pct(stat.cpu, .95), draws: Math.round(stat.draws / n), ktris: Math.round(stat.tris / n / 1000), upKB: Math.round(stat.bytes / n / 1024), live: __live.length }
  }
  const out = [canvas.width + 'x' + canvas.height]
  delete window.__cam
  W.firstPerson(true); out.push(await run('mat Minh'))
  window.__cam = { x: 4, z: 12.6, eye: 15, yaw: .2, pitch: .85, zoom: 1.16 }; out.push(await run('tren cao'))
  delete window.__cam
  W.firstPerson(false)
  W.overlook(0, 1, .8, .2, .72); out.push(await run('toan canh .8'))
  W.overlook(0, 1, .478, .2, .72); out.push(await run('toan canh .478'))
  W.firstPerson(true)
  return out
}

window.__gpuTime=async(n=60)=>{
 const gl=document.querySelector('#world').getContext('webgl2'),px=new Uint8Array(4),raf=window.requestAnimationFrame
 // Time a frame until the GPU has actually finished it.
 window.__probe=[];window.__probing=true
 await new Promise(r=>setTimeout(r,n*40));window.__probing=false
 const a=window.__probe.sort((x,y)=>x-y);return [+a[a.length>>1].toFixed(2),+a[Math.floor(a.length*.95)].toFixed(2),a.length]
}
window.__tallyRun=async()=>{window.__tally={};await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))));window.__tally={};await new Promise(r=>requestAnimationFrame(r));await new Promise(r=>requestAnimationFrame(r));const t=window.__tally;window.__tally=null;const e=Object.entries(t).sort((a,b)=>b[1][0]-a[1][0]);return [e.reduce((n,x)=>n+x[1][0],0),e.slice(0,26).map(([k,v])=>k+' '+Math.round(v[0]/1000)+'k n'+v[1]+'/'+v[2])]}
