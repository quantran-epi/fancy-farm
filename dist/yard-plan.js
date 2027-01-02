// The hilltop base, in world metres. Two side yards flank the vegetable
// beds, and every building in the north row faces one straight street.
export const rearWall=-12.98
export const plateau={x:-.192,z:-1.835,w:11.7,d:8.27}
// 1 on the rim of the plateau, less inside.
export const radius=(x,z)=>((Math.abs(x-plateau.x)/plateau.w)**3.15+(Math.max(0,z-plateau.z)/plateau.d)**3.15)**(1/3.15)
// Metres of quay left before the moat. The two walls stand 1.61 and 2.97 m out from the
// rim and a raider still needs a ledge to step ashore below it.
export const quay=(x,z)=>{
 if(z<plateau.z)return Math.min(3.85+plateau.w-Math.abs(x-plateau.x),z-rearWall+2.24)
 const r=radius(x,z),slope=Math.hypot(radius(x+.01,z)-r,radius(x,z+.01)-r)*100
 return 3.85-(r-1)/Math.max(slope,.05)
}
// Offsets of everything that belongs to the west and to the east yard.
export const west=-2,east=2
// Minh's single storey stands against the west lawn and leaves the next plot to the kitchen.
export const home=west-1.2
export const house={x:-5.182+home,z:-4.517}
// The kitchen, with the oven, the mixer and the kettle.
export const kitchen={x:-3.8,z:-3.75,door:-2.731,scale:.947,step:-1.953}
export const barnYard={x:-.31,z:-6.438}
// The old models stand at a slant. Their replacements square up to the street.
export const slant={house:.115,barn:.13,mill:-.046}
export const store={x:6.62+east,z:barnYard.z}
export const lake={x:6.91+east,z:.52}
export const lodge={x:4.15,z:-4.047,door:-3.028,scale:.947,step:-2.25}
// The lane to the left of the lodge serves the mill behind it.
export const mill={x:4.412,z:-8.87,work:-6.85}
// Where the apple tree by the pen is picked: x, z, facing.
export const orchard=[-9.3,-1.15,-1.31]
// Inside the herd pen. Its outer corner is cut at 45 degrees to stay clear of the wall walk.
export const inPen=(x,z,gap=0)=>x>-10.5+gap&&x<-6.35-gap&&z>-.065+gap&&z<4.5-gap&&z-x<12.4-gap*Math.SQRT2
// Work marks inside the herd pen: x, z, facing.
export const grainTub={x:-6.45,z:3.3}
export const pen={milk:[-5.14+west,1.19,-.81],eggs:[-4.94+west,3.39,3.065],
 feedCow:[-4.74+west,2.49,-.84],feedHen:[-5+west,3.47,-1.19]}
// Through the gate from the west lane, then along the aisle by the troughs.
export const penGate=[-5.3,2.7],aisle=-4.775+west
// Paved lanes: left, back, right, front.
export const avenue=[-.41,-4.38,1.03,6.28],street=[-10.1,-2.34,7.2,-.98]
export const westLane=[-6.1,-.98,-4.5,6.28],eastLane=[5.18,-.98,6.66,6.28]
export const southLane=[-6.1,5.42,6.66,6.28]
export const paving=[avenue,street,westLane,eastLane,southLane,
 [-2.06,-4.72,1.44,-2.34],
 // To the kitchen porch, and past it to the lookout's ladder.
 [kitchen.x-1,-3.02,kitchen.x+1,-2.34],[-6.05,-6.9,-5.2,-2.34],
 // Approach the warehouse from the west, behind the hydro sluice.
 [6.24,-5.32,store.x+1.28,-2.34],[6.28,-7.08,6.98,-5.32],[3.67,-7.08,6.28,-6.35],[lodge.x-1.7,-3.02,lodge.x+1.7,-2.34]]
// Negative inside a lane, in metres to its kerb.
export const onPaving=(x,z)=>Math.min(...paving.map(([l,b,r,f])=>Math.max(l-x,x-r,b-z,z-f)))
export const atLodge=(x,z)=>Math.abs(x-lodge.x)<2.12&&z> -6.3&&z<lodge.z+1.281
export const atKitchen=(x,z)=>Math.abs(x-kitchen.x)<1.43&&z> -5.3&&z<kitchen.z+1.281
export const atMill=(x,z)=>Math.abs(x-mill.x)<1.694&&Math.abs(z-mill.z)<1.795
