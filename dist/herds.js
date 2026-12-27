// Existing save slots 0–1 are outdoors. The barn has a wide central
// aisle with grazing animals on the west side and nests on the east.
export const herds=[
 {name:'Gà Mơ',icon:'🐔',feed:1,qty:2,hours:24,item:6,amount:3,verb:'Nhặt trứng'},
 {name:'Bò Sữa',icon:'🐄',feed:0,qty:2,hours:24,item:7,amount:2,verb:'Vắt sữa'},
 {name:'Dê Núi',model:'goat',feed:2,qty:2,hours:8,item:151,product:'Sữa dê',amount:2,verb:'Vắt sữa',size:1.06},
 {name:'Cừu Bông',model:'sheep',feed:63,qty:2,hours:18,item:152,product:'Len cừu',amount:3,verb:'Xén lông',size:.96},
 {name:'Trâu Mực',model:'buffalo',feed:21,qty:2,hours:16,item:153,product:'Sữa trâu',amount:2,verb:'Vắt sữa',size:1.31},
 {name:'Vịt Cỏ',model:'duck',feed:52,qty:1,hours:6,item:154,product:'Trứng vịt',amount:3,verb:'Nhặt trứng',size:.85},
 {name:'Ngỗng Tuyết',model:'goose',feed:64,qty:2,hours:12,item:155,product:'Trứng ngỗng',amount:2,verb:'Nhặt trứng',size:.93},
 {name:'Cút Nâu',model:'quail',feed:1,qty:1,hours:4,item:156,product:'Trứng cút',amount:6,verb:'Nhặt trứng',size:.58}
]
export const barnHerds=herds.slice(2)
export const stall=i=>({side:i<5?-1:1,z:((i-2)%3-1)*2.86})
export const productSource=new Map(herds.map(h=>[h.item,h]))
