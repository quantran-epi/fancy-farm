// The cabinet belongs to Minh. Personal trade rewards stay in his field kit.
// An old slot receives the reserve once, even if its existing kit is empty.
export function issueStock(b){
 return b.armory??={guns:12,rounds:2400,issued:4,watch:180}
}
export function rearm(b,who){
 const store=issueStock(b)
 if(who==='spare'){
   if(!store.guns||b.guns>=2)return false
   store.guns--;b.guns++
   return 'Đã lấy 1 súng dự phòng'
 }
 if(who!=='minh'&&who!=='watch')return false
 const mine=who==='minh'
 const n=Math.min(store.rounds,mine?60-b.ammo:180-store.watch)
 if(n<=0)return false
 store.rounds-=n
 if(mine)b.ammo+=n
 else store.watch+=n
 return (mine?'Minh nhận ':'Đội gác nhận ')+n+' viên'
}
// Leave the passage between the kitchen sink and Mai's room clear.
export const cabinet={x:5.49,z:3.32,a:-1.406}
export function cabinetScene(put,stock){
 const {x,z,a}=cabinet
 const part=(id,u,v,w,s)=>put(id,x+u*Math.cos(a)+w*Math.sin(a),z-u*Math.sin(a)+w*Math.cos(a),s,a,v)
 part('gunCabinet',0,0,0,1)
 for(let j=0;j<Math.min(stock.guns,3);j++)part('rifle',-.304,.884+j*.502,.084,1.079)
 for(let j=0;j<Math.min(2,Math.ceil(stock.rounds/1200));j++)part('ammoCase',j?.42:-.42,.206,.072,1)
}
export function atCabinet(x,z){
 const dx=x-cabinet.x,dz=z-cabinet.z,c=Math.cos(cabinet.a),s=Math.sin(cabinet.a)
 return Math.abs(c*dx-s*dz)<1.05&&Math.abs(s*dx+c*dz)<.53
}
