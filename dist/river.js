// Metres, north up. Widths are half-widths, measured normal to the
// current. The two headwaters meet the estuary east of the southern pier.
export const mainChannel=[
 [-17.35,-10.33,2.35],[-16.92,-6.1,2.85],[-17.26,-1.8,3.12],
 [-17.05,3.86,3.15],[-15.65,7.15,3.05],[-12.37,9.92,2.82],
 [-9.18,11.48,2.93],[-5.17,13.1,3.16],[.98,13.86,3.51],
 [5.48,13.18,3.58],[9.74,12.09,3.32],[14.9,12.33,3.66],[20,12.55,4.17]
]
export const eastChannel=[
 [16.74,-10.29,2.34],[16.25,-5.52,2.98],[16.41,-.5,3.1],
 [16.16,5.1,2.78],[15.36,8.91,3.43],[14.9,12.33,3.66]
]
const {min,max,sin,cos,sqrt,abs}=Math
const tributary=[[-19.3,11.51,1.03],[-16.52,11.37,1.23],[-12.37,9.92,2.82]]
// Precompute bounds so the terrain and daily patrol queries don't need
// a nearest-point search on every segment in the world.
const reaches=[mainChannel,eastChannel,tributary].flatMap(channel=>
 channel.slice(1).map(([u,v,w],i)=>{
  const [x,z,r]=channel[i],a=u-x,b=v-z,pad=max(w,r)+2.6
  return {x,z,r,a,b,dr:w-r,inv:1/(a*a+b*b),
    left:min(x,u)-pad,right:max(x,u)+pad,top:min(z,v)-pad,bottom:max(z,v)+pad}
 }))
export function riverBank(x,z){
 if(x< -22||x>27||z< -16||z>21)return 100
 let d=100
 for(const s of reaches){
  if(x<s.left||x>s.right||z<s.top||z>s.bottom)continue
  const dx=x-s.x,dz=z-s.z,t=max(0,min(1,(dx*s.a+dz*s.b)*s.inv))
  d=min(d,sqrt((dx-s.a*t)**2+(dz-s.b*t)**2)-s.r-t*s.dr)
 }
 return d+.112*sin(x*1.42+z*.91)+.073*cos(z*1.72-x*.86)
}

// Close the inside bend against the impassable north wall. The patrol
// population stays outside even on the strips of sand beneath the cliff.
const rim=[...mainChannel.slice(0,-1),...eastChannel.slice(0,-1).reverse()]
export function insideBend(x,z){
 if(abs(x)>18||z>14||z< -11)return false
 let inside=false
 for(let i=0,j=rim.length-1;i<rim.length;j=i++){
  const [a,b]=rim[j],[u,v]=rim[i]
  if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside
 }
 return inside
}
export const southBridge={x:1,z:13.86,length:9.72,yaw:0,h:0}
export function onSouthBridge(x,z,pad=0){
 return abs(x-southBridge.x)<=.83+pad&&abs(z-southBridge.z)<=southBridge.length/2+pad
}
