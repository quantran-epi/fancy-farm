// Metres, north up. Widths are half-widths, measured normal to the
// current. The two headwaters meet the estuary east of the hill.
const westBank=[
 [-17.35,-10.33,2.35],[-16.92,-6.1,2.85],[-17.26,-1.8,3.12],
 [-17.05,3.86,3.15],[-15.65,7.15,3.05],[-12.37,9.92,2.82],
 [-9.18,11.48,2.93],[-5.17,13.1,3.16],[.98,13.86,3.51],
 [5.48,13.18,3.58],[9.74,12.09,3.32],[14.9,12.33,3.66],[20,12.55,4.17]
]
const eastBank=[
 [16.74,-10.29,2.34],[16.25,-5.52,2.98],[16.41,-.5,3.1],
 [16.16,5.1,2.78],[15.36,8.91,3.43],[14.9,12.33,3.66]
]
const {min,max,sin,cos,sqrt,abs}=Math
// The fairway bends around the lower wall, independently of the outer bank.
export const mainChannel=westBank.map(([x,z,w],i)=>[x-(i?min(1.3,max(0,(10-z)/6)):.54),z+min(.82,max(0,z/10)),w])
export const eastChannel=eastBank.map(([x,z,w],i)=>[x+(i?1.32:.7),z,w])
export const northChannel=[mainChannel[0],[-18.58,-15.82,2.82],[-16,-19.34,4.3],[-8,-19.92,4.6],[0,-20.18,4.93],[8,-19.91,4.7],[16,-19.35,4.32],[18.26,-15.4,2.8],eastChannel[0]]
const tributary=[[-19.3,11.51,1.03],[-16.52,11.37,1.23],[-12.37,9.92,2.82]]
// Precompute bounds so the terrain and daily patrol queries don't need
// a nearest-point search on every segment in the world.
const reaches=[westBank,eastBank,tributary,northChannel].flatMap(channel=>
 channel.slice(1).map(([u,v,w],i)=>{
  const [x,z,r]=channel[i],a=u-x,b=v-z,pad=max(w,r)+7.8
  return {x,z,r,a,b,dr:w-r,inv:1/(a*a+b*b),
    left:min(x,u)-pad,right:max(x,u)+pad,top:min(z,v)-pad,bottom:max(z,v)+pad}
 }))
export const westExpansion=(x,z)=>x< -18&&x> -28?1.19*max(0,1-(z/3.1)**2)**2:0
export function riverBank(x,z){
 if(x< -28||x>30||z< -28||z>24)return 100
 let d=100
 for(const s of reaches){
  if(x<s.left||x>s.right||z<s.top||z>s.bottom)continue
  const dx=x-s.x,dz=z-s.z,t=max(0,min(1,(dx*s.a+dz*s.b)*s.inv))
  d=min(d,sqrt((dx-s.a*t)**2+(dz-s.b*t)**2)-s.r-t*s.dr)
 }
 // Widen towards the valley, leaving the cliff, beaches and landing
 // points on the inner bank intact. The wider pools feed the two coves.
 if(d<9&&!insideBend(x,z)){
   const head=min(1,max(0,(z+11)/6))
   const cove=max(0,1-((z-4.5)/5.8)**2)**2*min(1,max(0,(abs(x)-14)/4))
   const bus=min(1,max(0,(Math.hypot(x+16.4,z-15.5)-3.32)/4.7))
   // Keep the western navigation channel broad opposite the second wall.
   d-=westExpansion(x,z)
   d-=head*(bus*2.92+cove*2.21)
 }
 return d+.112*sin(x*1.42+z*.91)+.073*cos(z*1.72-x*.86)
}

// Close the island along the middle of the northern channel. The patrol
// population stays outside even on the strips of sand beneath the cliff.
const rim=[...westBank.slice(0,-1),...eastBank.slice(0,-1).reverse()]
export function insideBend(x,z){
 if(abs(x)>18||z>14||z< -19)return false
 if(z< -10.29)return abs(x)<17.1
 let inside=false
 for(let i=0,j=rim.length-1;i<rim.length;j=i++){
  const [a,b]=rim[j],[u,v]=rim[i]
  if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
 }
 return inside
}
