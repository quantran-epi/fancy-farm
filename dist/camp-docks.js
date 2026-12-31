import {sites,floor,bayZ} from './highlands.js'
export const additions=[
 ['Khăn Đỏ',-35,44,-2.17],['Chợ Đen',68,106,-1.21],['Bầy Sói',-81,-1,1.14],
 ['Làng Chài',41,98,-1.63],['Xưởng Máy',-59,102,-2.1]
]

// Permanent loading points never depend on the clan living here.
export const loadingBays=[...sites.map(c=>[c.x,c.z,floor+c.h,c.driveSide]),
 ...additions.map(([,x,z,y],i)=>[x,z,y,[-1,1,1,-1,-1][i]])]
 .map(([x,z,y,side])=>[x+4.45*side,z+bayZ,y+.03,side])
