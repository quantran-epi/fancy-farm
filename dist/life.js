// In-game time counts minutes spent here. Crops and livestock also mature offline.
export function life(){
 return {minutes:450,hunger:74,rest:87,joy:65,wood:4,fire:660,bond:1,visits:{},story:0,
   journal:[[450,'Đêm qua, Minh và Miso theo lối mòn lên đỉnh núi. Cầu thang dây đã kéo lên. Căn nhà vẫn còn thơm mùi gỗ.']]}
}
export const dayOf=l=>1+Math.floor(l.minutes/1440)
export const warm=l=>l.fire>l.minutes
export const fresh=(l,key)=>l.visits[key]!==dayOf(l)
export const clockText=m=>[Math.floor(m/60)%24,Math.floor(m)%60].map(v=>String(v).padStart(2,'0')).join(':')
export const meals={0:8,2:8,3:7,5:8,7:12,8:10,10:25,11:34,12:46,13:52,14:45,15:19,17:28,18:33,19:49,20:23}
export const chapters=[
 '“Trạm số 7 gọi các mái nhà trên cao. Đàn xác sống đi theo tiếng động. Tắt máy phát vào đêm nhé.” Hóa ra ngoài kia vẫn có người.',
 '“Minh nghe rõ không? Hạ đây. Trạm gác phía đông đã thấy khói bếp nhà anh.” Miso ngẩng đầu khi nghe tiếng người.',
 '“Mình gửi ít hạt giống bằng drone. Nếu có táo, cho tụi nhỏ xin vài quả nhé.” Trong hộp thiếc còn kẹp một bức vẽ con mèo.',
 '“Đêm qua bọn chúng đi khỏi con đường cũ. Cây lê sau trạm ra hoa rồi.” Minh ép một chiếc lá vào sổ để dành.',
 '“Có ai biết vì sao con gà ở đây cứ gáy lúc nửa đêm không?” Trên đài bỗng vang lên cả một tràng cười.',
 '“Tối nay nhớ nhìn về phía bắc.” Ba đốm đèn nhấp nháy bên kia thung lũng. Minh bật đèn đáp lại.',
 '“Bọn mình sửa xong tháp nước rồi. Hôm nay trạm làm bánh táo.” Ngoài cửa sổ, mây trôi thấp hơn hàng rào.',
 '“Chúc Minh ngủ ngon. Cả Miso nữa.” Lần đầu tiên sau nhiều ngày, Minh để quyển sổ kế hoạch úp trên bàn.'
]
export const pages=[
 'Có một giống đậu phải nghe đủ ba cơn mưa mới chịu nảy mầm. Minh gấp mép trang sách, ngày mai sẽ thử xem.',
 'Cuốn sổ nấu ăn của mẹ có một dòng bé xíu bên lề. “Đợi súp nguội một chút rồi mới cho sữa.”',
 'Ở độ cao này, muốn tìm đường về nhà chỉ cần nhận ra ngôi sao ngay trên ngọn thông chẻ đôi.',
 'Một tấm vé tàu cũ rơi ra. Chuyến sáu giờ, toa cuối. Minh nhớ mùi cà phê trên sân ga.'
]
const clamp=n=>Math.min(100,Math.max(0,n))
function soothe(l,food,rest,joy){
 l.hunger=clamp(l.hunger+food);l.rest=clamp(l.rest+rest);l.joy=clamp(l.joy+joy)
}
export function log(l,text){
 l.journal.unshift([Math.floor(l.minutes),text]);l.journal.length=Math.min(l.journal.length,48)
}
export function tick(g,minutes){
 if(!Number.isFinite(minutes)||minutes<=0)return
 const l=g.life
 const heated=Math.max(0,Math.min(minutes,l.fire-l.minutes))
 l.minutes+=minutes
 soothe(l,-minutes/17,-minutes/14,heated/22-(minutes-heated)/35)
}
export function eat(g,id,name){
 const l=g.life
 if(!meals[id]||!(g.inv[id]>0)||l.hunger>=99.5)return false
 g.inv[id]--
 soothe(l,meals[id],3,id>=10?9:3)
 l.plate=id
 log(l,'Minh '+([7,17,20].includes(id)?'uống ':'ăn ')+name.toLowerCase()+(warm(l)?' bên lò sưởi.':' trong căn bếp nhỏ.'))
 return true
}
export const rituals={
 coffee:['☕','Pha cà phê sữa','1 sữa · +22 sức lực','Hơi cà phê bốc lên. Trên ngọn thông, mây còn chưa tan.',0,22,8],
 novel:['📖','Đọc vài trang','+12 sức lực · +15 niềm vui','',0,12,15],
 radio:['📻','Dò sóng trạm 7','Một mẩu tin mỗi ngày · +2 lúa mì','',0,0,8],
 pet:['🐈','Vuốt ve Miso','+1 thân thiết · +12 niềm vui','Miso dụi đầu vào tay Minh rồi nằm ngửa, bốn chân chổng lên trời.',0,0,12],
 treat:['🐟','Cho Miso ăn cá','1 cá · +3 thân thiết','Miso tha cá về cạnh lò sưởi, cái đuôi ve vẩy.',0,0,9],
 wood:['🪵','Gom cành khô','+3 củi · tốn 4 sức lực','Minh xếp cành thông khô dưới mái hiên. Đủ nhóm lửa mấy lần rồi.',0,-4,3],
 watch:['🔭','Quan sát thung lũng','Kiểm tra lối lên núi · +6 niềm vui','Dưới vực, những bóng người lững thững đi. Thang dây vẫn cuộn gọn trên đỉnh.',0,0,6],
 tidy:['🫧','Rửa bát','Dọn bàn ăn · +6 niềm vui','Bát đĩa đã sạch. Ánh sáng in thành những đốm nhỏ trên bồn rửa.',0,0,6],
 nap:['🛋️','Chợp mắt','Nghỉ một giờ · +30 sức lực','Minh thiếp đi trên sofa. Khi tỉnh giấc, một cục lông vàng đang gối lên đôi dép.',0,30,5],
 flame:['🔥','Thêm củi','1 củi · 6 giờ ấm áp','Lửa bén vào vỏ thông, tí tách. Căn phòng ấm dần lên.',0,0,6],
 sleep:['🛏️','Ngủ đến sáng','Thức dậy lúc 06:30 · hồi sức','Mở cửa đón nắng sớm. Miso đã chờ trước bếp tự bao giờ.',0,100,9]
}
export function can(g,key){
 const l=g.life
 if(key==='tidy')return l.plate!=null||l.cup
 if(key==='flame')return l.wood>0&&l.fire-l.minutes<=360
 if(key==='sleep')return true
 if(key==='coffee'&&!g.inv[7]||key==='treat'&&!g.inv[9])return false
 return fresh(l,key)
}
function skip(g,minutes){
 tick(g,minutes)
 for(const p of g.plots)if(p)p.end-=minutes*1000
 for(const jobs of g.queues)for(const job of jobs){job.start-=minutes*1000;job.end-=minutes*1000}
 g.animals=g.animals.map(end=>end?Math.max(1,end-minutes*1000):0)
 g.fruit=Math.max(0,g.fruit-minutes*1000)
}
export function enjoy(g,key){
 const l=g.life,r=rituals[key]
 if(!r||!can(g,key))return false
 l.visits[key]=dayOf(l)
 let story=r[3]
 if(key==='coffee'){g.inv[7]--;l.cup=true}
 if(key==='treat'){g.inv[9]--;l.bond+=3}
 if(key==='pet')l.bond++
 if(key==='flame'){l.wood--;l.fire=Math.max(l.fire,l.minutes)+360}
 if(key==='wood')l.wood+=3
 if(key==='radio'){g.inv[1]+=2;story=chapters[l.story++%chapters.length]}
 if(key==='novel'){l.book=(l.book??-1)+1;story=pages[l.book%pages.length]}
 if(key==='tidy'){l.cup=false;l.plate=null}
 if(key==='nap')skip(g,60)
 if(key==='sleep'){
   let delta=390-Math.floor(l.minutes%1440)
   if(delta<=0)delta+=1440
   const beforeSleep=l.hunger
   skip(g,delta)
   l.hunger=Math.max(0,beforeSleep-Math.min(24,delta/38))
 }
 soothe(l,...r.slice(4))
 log(l,story)
 return story
}

// The evening patrol can leave one parcel at the base of the manual lift.
const parcels=[{10:1,1:3},{9:2,8:3},{7:1,16:2},{6:3,4:2},{5:2,7:2},{13:1,0:2},{12:1,20:1}]
export const parcel=l=>parcels[(dayOf(l)-1)%parcels.length]
export function retrieve(g){
 const l=g.life
 if(fresh(l,'watch')||!fresh(l,'parcel'))return false
 const cargo=parcel(l)
 for(const [id,n] of Object.entries(cargo))g.inv[id]+=n
 l.visits.parcel=dayOf(l)
 log(l,'Minh quay tời kéo thùng của trạm 7 qua mép đá. Miso vồ lấy chiếc nơ buộc trên nắp.')
 return cargo
}
