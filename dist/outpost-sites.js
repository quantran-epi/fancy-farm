// Index = guarded approach in defense.sectors. Never use an outside clan ID.
// The plateau height h is relative to the valley floor.
export const bases=[
 {name:'Suối Đá',captain:'Long',x:-78,z:53,h:.47,color:[.15,.55,.63]},
 {name:'Đồi Trúc',captain:'Tùng',x:-44,z:91,h:3.33,color:[.53,.65,.26]},
 {name:'Sống Núi',captain:'Trí',x:82,z:42,h:4.4,color:[.85,.4,.18]},
 {name:'Đèo Mây',captain:'Hoàng',x:-48,z:-13,h:4.22,color:[.32,.54,.78]},
 {name:'Rừng Sồi',captain:'Duy',x:43,z:-12,h:1.88,color:[.18,.6,.44]},
 {name:'Thung Lũng',captain:'Huy',x:60,z:87,h:5.05,color:[.7,.28,.31]},
 {name:'Bến Nam',captain:'Khánh',x:-9,z:55,h:2.67,color:[.89,.62,.16]}
]

// Stable slots. The captain, sentry, patrol and grower never deploy.
// The mobile unit moves as a group, with an optional fourth escort.
const units=[
 ['Hưng','Thành','Xuân','Tài','Đông','Khoa','Việt'],
 ['Trung','Lý','Thịnh','Đăng','Thiện','Tín','Nam Anh'],
 ['Hậu','Tuấn Vĩ','Thế','Tuấn Anh','Toàn','Khôi','Mạnh'],
 ['Trường','Nghĩa','Hiếu','Lân','Quý','Nhân','Hào'],
 ['Tú','Phước','Hà Nam','Thắng','Lương','Kiệt','Vũ'],
 ['Hồ','Hiệp','Phát','Châu','Trực','Sang','Công'],
 ['Nguyên','Dương','Văn','Hoài','Khánh An','Phi','Trọng']
]
for(const [i,b] of bases.entries()){
 b.driveSide=i%2?-1:1
 b.watch=units[i].slice(0,3)
 b.squad=units[i].slice(3)
}

export const baseAt=(x,z,pad=0)=>bases.find(b=>Math.abs(x-b.x)<4.45+pad&&Math.abs(z-b.z)<3.78+pad)
