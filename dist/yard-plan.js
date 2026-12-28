// World metres. The lane to the left of the lodge serves the mill behind it.
export const lodge={x:3.812,z:-4.047,door:-3.028,scale:.947,step:-2.25}
export const mill={x:3.673,z:-7.693,work:-5.68}
export const atLodge=(x,z)=>Math.abs(x-lodge.x)<1.678&&Math.abs(z-lodge.z)<1.281
export const atMill=(x,z)=>Math.abs(x-mill.x)<1.694&&Math.abs(z-mill.z)<1.795
