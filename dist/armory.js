// The cabinet belongs to Minh. Personal trade rewards stay in his field kit.
// An old slot receives the reserve once, even if its existing kit is empty.
const racks=12,perRack=3,caseSize=12500
export function issueStock(b){
 const s=b.armory??={issued:4,watch:180}
 if(!s.expanded){
   s.guns=Math.max(s.guns??0,racks*perRack)
   s.rounds=Math.max(s.rounds??0,racks*2*caseSize)
   s.expanded=true
 }
 return s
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
export const cabinet={x:1.36,z:2.75,a:-1.5708}
function furnishRack(put,{x,y=0,z=0,a=0},stock,index){
 const part=(id,u,v,w,s)=>put(id,x+u*Math.cos(a)+w*Math.sin(a),z-u*Math.sin(a)+w*Math.cos(a),s,a,y+v)
 part('gunCabinet',0,0,0,1)
 const guns=stock.guns-index*perRack,cases=Math.ceil(stock.rounds/caseSize)-index*2
 for(let j=0;j<Math.min(guns,perRack);j++)part('rackGun'+((index+j)%3),0,.922+j*.496,.077,1.035)
 for(let j=0;j<Math.min(2,cases);j++)part('ammoCase',j?.42:-.42,.206,.072,1)
}
export function cabinetScene(put,stock){
 furnishRack(put,cabinet,stock,0)
}
// Fit the entire collection between the live inventory and the transfer buttons.
// Shelf numbers stay in reading order on rotation. Detail view isolates one rack.
export function rackPlan(width,height,selected=-1){
 const close=selected>=0
 let unit=0,cols=1
 for(const n of close?[1]:[2,3,4,6,12]){
   const fit=Math.min(width/(close?2.34:n*2.09+.1),height/(close?2.49:racks/n*2.31+.13))
   if(fit>unit){unit=fit;cols=n}
 }
 const rows=close?1:racks/cols
 const places=Array.from({length:rows*cols},(_,i)=>({
   index:close?selected:i,
   x:(i%cols-(cols-1)/2)*2.09,
   y:.4+((rows-1)/2-Math.floor(i/cols))*2.31-1.13
 }))
 return {unit,places}
}
export function rackScene(put,stock,places){
 for(const place of places)furnishRack(put,place,stock,place.index)
}
export function atCabinet(x,z){
 const dx=x-cabinet.x,dz=z-cabinet.z,c=Math.cos(cabinet.a),s=Math.sin(cabinet.a)
 return Math.abs(c*dx-s*dz)<1.05&&Math.abs(s*dx+c*dz)<.53
}
