import {minuteOf,localDay,clockText,HOUR,OFFSET} from './climate.js'
export {clockText}
export function life(t=Date.now()){
 const minutes=minuteOf(t)
 return {minutes,last:t,firstDay:localDay(t),activity:null,hunger:74,rest:87,joy:65,wood:4,fire:minutes+210,bond:1,dogBond:1,visits:{},story:0,
   journal:[[minutes,'Đêm qua, Minh, Miso và Bắp theo lối mòn lên đỉnh núi. Cầu thang dây đã kéo lên. Căn nhà vẫn còn thơm mùi gỗ.']]}
}
export const dayOf=l=>1+Math.floor(l.minutes/1440)-l.firstDay
export const warm=l=>l.fire>l.minutes
export const fresh=(l,key)=>l.visits[key]!==dayOf(l)
export function alignLife(l,t){
 l.dogBond??=1
 if(Number.isFinite(l.last))return
 // Translate the old accelerated timeline once, preserving relative journal
 // ages and remaining fire time. No guessed idle time on the first upgrade.
 const delta=minuteOf(t)-l.minutes
 l.firstDay=localDay(t)-Math.floor(l.minutes/1440)
 l.minutes+=delta;l.fire+=delta;l.last=t;l.activity=null
 for(const entry of l.journal)entry[0]+=delta
}
export const meals={0:8,2:8,3:7,5:8,7:12,8:10,10:25,11:34,12:46,13:52,14:45,15:19,17:28,18:33,19:49,20:23}
export const chapters=[
 '“Trạm số 7 gọi các mái nhà trên cao. Đàn xác sống đi theo tiếng động. Tắt máy phát vào đêm nhé.” Hóa ra ngoài kia vẫn có người.',
 '“Minh nghe rõ không? Hạ đây. Trạm gác phía đông đã thấy khói bếp nhà anh.” Miso ngẩng đầu khi nghe tiếng người.',
 '“Nếu hái được táo, anh thả cho tụi nhỏ vài quả nhé.” Ở đầu dây bên kia có tiếng mèo kêu.',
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
export const sleeping=key=>key==='sleep'||key==='nap'
export function syncLife(g,t=Date.now()){
 const l=g.life
 alignLife(l,t)
 if(t<=l.last)return
 const key=l.activity?.pending?null:l.activity?.key,asleep=sleeping(key),resting=key==='bench'||key==='novel'
 const hours=(t-l.last)/HOUR
 const heated=Math.max(0,Math.min(hours,(l.fire*60000-OFFSET-l.last)/HOUR))
 // Apply the warm period first, so clamping at 100 is independent of frame rate.
 soothe(l,0,0,heated*(resting?5:1))
 soothe(l,-hours*(asleep?1.35:4.1),hours*(asleep?12.5:resting?6:-4.4),(hours-heated)*(resting?3:-1.5))
 l.minutes=minuteOf(t);l.last=t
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
 radio:['📻','Dò sóng trạm 7','Một mẩu tin mỗi ngày','',0,0,8],
 dog:['🐕','Xoa đầu Bắp','+1 thân thiết · +12 niềm vui','Bắp vẫy đuôi, nghiêng đầu chờ Minh gãi tai.',0,0,12],
 dogTreat:['🍞','Cho Bắp ăn','1 bánh mì · +3 thân thiết','Bắp ngồi ngoan chờ Minh đưa bánh, rồi chạy một vòng quanh sân.',0,0,9],
 pet:['🐈','Vuốt ve Miso','+1 thân thiết · +12 niềm vui','Miso dụi đầu vào tay Minh rồi nằm ngửa, bốn chân chổng lên trời.',0,0,12],
 treat:['🐟','Cho Miso ăn cá','1 cá · +3 thân thiết','Miso tha cá về cạnh lò sưởi, cái đuôi ve vẩy.',0,0,9],
 wood:['🪵','Gom cành khô','+3 củi · tốn 4 sức lực','Minh xếp cành thông khô dưới mái hiên. Đủ nhóm lửa mấy lần rồi.',0,-4,3],
 watch:['🔭','Quan sát thung lũng','Kiểm tra lối lên núi · +6 niềm vui','Dưới vực, những bóng người lững thững đi. Thang dây vẫn cuộn gọn trên đỉnh.',0,0,6],
 tidy:['🫧','Rửa bát','Dọn bàn ăn · +6 niềm vui','Bát đĩa đã sạch. Ánh sáng in thành những đốm nhỏ trên bồn rửa.',0,0,6],
 nap:['🛋️','Chợp mắt','Hồi sức đến khi bạn đánh thức','Minh chợp mắt trên sofa.',0,0,0],
 flame:['🔥','Thêm củi','1 củi · 6 giờ ấm áp','Lửa bén vào vỏ thông, tí tách. Căn phòng ấm dần lên.',0,0,6],
 sleep:['🛏️','Ngủ trên giường','Hồi sức theo giờ thực, chỉ dậy khi bạn gọi','Minh kéo chăn, lắng nghe gió ngoài hiên.',0,0,0]
}
// You can always return to a quiet activity. Only the first visit of
// the day gives a bonus or advances the book / radio story.
export const revisit=(l,key)=>['dog','pet','novel','radio','watch'].includes(key)&&!fresh(l,key)
export function can(g,key){
 const l=g.life
 if(key==='tidy')return l.plate!=null||l.cup
 if(key==='flame')return l.wood>0&&l.fire-l.minutes<=360
 if(sleeping(key))return true
 if(key==='dogTreat'&&!g.inv[10])return false
 if(key==='coffee'&&!g.inv[7]||key==='treat'&&!g.inv[9])return false
 return fresh(l,key)
}
export function enjoy(g,key){
 const l=g.life,r=rituals[key]
 if(!r||!can(g,key))return false
 l.visits[key]=dayOf(l)
 let story=r[3]
 if(key==='coffee'){g.inv[7]--;l.cup=true}
 if(key==='treat'){g.inv[9]--;l.bond+=3}
 if(key==='pet')l.bond++
 if(key==='dog')l.dogBond++
 if(key==='dogTreat'){g.inv[10]--;l.dogBond+=3}
 if(key==='flame'){l.wood--;l.fire=Math.max(l.fire,l.minutes)+360}
 if(key==='wood')l.wood+=3
 if(key==='radio'){story=chapters[l.story++%chapters.length]}
 if(key==='novel'){l.book=(l.book??-1)+1;story=pages[l.book%pages.length]}
 if(key==='tidy'){l.cup=false;l.plate=null}
 soothe(l,...r.slice(4))
 log(l,story)
 return story
}

// One durable activity per character. The animation can loop forever, while
// a serving, piece of firewood or reward is applied only on the first start.
export function beginActivity(g,key,options={},t=Date.now()){
 syncLife(g,t)
 const l=g.life
 if(l.activity)return false
 let story=''
 if(key==='eat'){
   if(!eat(g,options.id,options.name))return false
 }else if(revisit(l,key)){
   story=key==='novel'?pages[l.book??0]:key==='radio'?chapters[(l.story-1+chapters.length)%chapters.length]:rituals[key][3]
 }else if(rituals[key]){
   story=enjoy(g,key)
   if(!story)return false
 }
 l.activity={...options,key,since:t,story}
 return true
}
export function stopActivity(g,t=Date.now()){
 syncLife(g,t)
 const l=g.life,a=l.activity
 if(!a)return false
 if(!a.pending&&sleeping(a.key))log(l,'Minh thức dậy sau '+elapsed(t-a.since)+' nghỉ ngơi.')
 l.activity=null
 return true
}
export function elapsed(ms){
 const s=Math.max(0,Math.floor(ms/1000))
 if(s<60)return s+' giây'
 if(s<3600)return Math.floor(s/60)+' phút'
 return Math.floor(s/3600)+' giờ '+Math.floor(s/60)%60+' phút'
}
