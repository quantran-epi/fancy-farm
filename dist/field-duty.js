// The radio, camp and truck all use this shift. No second virtual squad
// remains at the gate after the real one has gone home.
export const shiftLength=180000,approach=7000
export const onGuard=(j,i,t,cycle=j?.cycle)=>!!(j?.guardShift&&!j.aborted&&j.target===i&&j.cycle===cycle&&
  t>=j.arrival+approach&&t<j.collectAt)
export function collectFee(g,j,t){
 if(!j.guardShift||j.aborted||j.paid!=null||t<j.collectAt)return false
 const s=g.frontier.groups[j.target]
 j.paid=!!(s?.people&&s.cycle===j.cycle&&s.meds>0)
 if(j.paid){s.meds--;j.reward={medicine:1}}
 j.outcome=j.paid?'Đã nhận 1 túi thuốc':'Trại không còn thuốc để trả công'
 return true
}
export function watchThreat(g,j,t){
 if(!onGuard(j,j.target,t,g.frontier.groups[j.target].cycle))return null
 const r=g.outside?.raid,b=g.frontier.battle
 if(r?.target===j.target&&r.phase==='siege')return {start:r.until-8200,x:.6,z:3.45}
 if(b?.target===j.target&&t>=b.clash&&t<b.end)return {start:b.clash,x:0,z:6.55}
 return null
}
