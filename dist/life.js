import {additions} from './catalog.js'
import {fishCount,chooseFish} from './lake.js'
import {minuteOf,localDay,clockText,HOUR,OFFSET} from './climate.js'
export {clockText}
export function life(t=Date.now()){
 const minutes=minuteOf(t)
 return {minutes,last:t,firstDay:localDay(t),activity:null,hunger:74,rest:87,joy:65,wood:4,fire:minutes+210,bond:1,dogBond:1,visits:{},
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
export const meals={0:8,2:8,3:7,5:8,7:12,8:10,10:25,11:34,12:46,13:52,14:45,15:19,17:28,18:33,19:49,20:23,
 23:6,26:10,27:22,28:37,29:43,30:46,31:25,32:18,33:27,34:17,35:39,36:36,37:33,38:61,39:21,40:38}
for(const [id,entry] of Object.entries(additions))if(entry[4])meals[id]=entry[4]
export const isDrink=id=>[7,17,20,32,33,34].includes(id)||additions[id]?.[5]==='drink'
export const isBowl=id=>[2,11,13,15,19,31,35,36,38,39].includes(id)||['soup','rice','noodle','bowl'].includes(additions[id]?.[5])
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
// 0 outdoors, 1 in Minh's house, 2 in the kitchen next door.
export const roomFor=a=>!a.inside?0:['eat','coffee','tidy','cook','collect'].includes(a.key)?2:1
export function log(l,text,at){
 l.journal.unshift([Math.floor(at==null?l.minutes:minuteOf(at)),text]);l.journal.length=Math.min(l.journal.length,48)
}
export const sleeping=key=>key==='sleep'||key==='nap'
export function syncLife(g,t=Date.now()){
 const l=g.life
 alignLife(l,t)
 if(t<=l.last)return
 const key=l.activity?.pending?null:l.activity?.key,asleep=sleeping(key),resting=key==='novel'||key==='terrace'||key==='salon'
 // While his household runs the farm, Minh can spend idle hours relaxing.
 const leisure=!!g.estate?.enabled&&!l.activity
 const hours=(t-l.last)/HOUR
 const heated=Math.max(0,Math.min(hours,(l.fire*60000-OFFSET-l.last)/HOUR))
 // Apply the warm period first, so clamping at 100 is independent of frame rate.
 soothe(l,0,0,heated*(resting?5:1))
 soothe(l,-hours*(asleep?1.35:leisure?3:4.1),hours*(asleep?12.5:resting?6:leisure?2:-4.4),(hours-heated)*(resting?3:leisure?.6:-1.5))
 l.minutes=minuteOf(t);l.last=t
}
export function eat(g,id,name,inLodge=false,plateAt=null,served=false,onRoof=false){
 const l=g.life
 if(!meals[id]||l.hunger>=99.5)return false
 if(plateAt!=null){
   const k=g.estate?.kitchen
   if(k?.plate?.at!==plateAt||k.plate.id!==id)return false
   k.plate=null
 }else{
   if(!(g.inv[id]>0))return false
   g.inv[id]--
 }
 soothe(l,meals[id],3,id>=10&&id!==23&&id!==26?9:3)
 if(served){
   l.plate=null
   log(l,'Mai phục vụ lão đại món '+name.toLowerCase()+' và dọn bát đĩa.')
   return true
 }
 l.plate=id
 log(l,'Minh '+(isDrink(id)?'uống ':'ăn ')+name.toLowerCase()+(onRoof?' trên sân thượng.':inLodge?' ở bàn ăn nhà chung.':' trong nhà bếp.'))
 return true
}
export const petGames=['yarn','feather','dogBall','dogPaw','dogSpin']
export const withPet=key=>petGames.includes(key)||['pet','dog','treat','dogTreat'].includes(key)
export const rituals={
 yarn:['🧶','Vờn cuộn len','+1 thân thiết · +8 niềm vui','Miso khều cuộn len qua lại, rồi chặn nó bằng cả hai chân trước.',0,0,8],
 feather:['🪶','Bắt lông vũ','+1 thân thiết · +10 niềm vui','Miso bật lên tóm chiếc lông vũ. Minh vừa kịp nhấc tay lên.',0,0,10],
 dogBall:['🎾','Tung bóng','+1 thân thiết · +10 niềm vui','Bắp nhảy đón bóng, hất trả vào tay Minh rồi chờ lượt nữa.',0,0,10],
 dogPaw:['🐾','Bắt tay','+1 thân thiết · +8 niềm vui','Bắp đặt chân lên tay Minh. Cái đuôi vẫn chưa chịu yên.',0,0,8],
 dogSpin:['🌀','Xoay vòng','+1 thân thiết · +8 niềm vui','Minh xoay ngón tay. Bắp quay một vòng, ngẩng mặt chờ khen.',0,0,8],
 coffee:['☕','Cà phê sữa','1 sữa · +22 sức lực','Hơi cà phê bốc lên. Trên ngọn thông, mây còn chưa tan.',0,22,8],
 novel:['📖','Đọc vài trang','+12 sức lực · +15 niềm vui','',0,12,15],
 dog:['🐕','Xoa đầu Bắp','+1 thân thiết · +12 niềm vui','Bắp vẫy đuôi, nghiêng đầu chờ Minh gãi tai.',0,0,12],
 dogTreat:['🍞','Cho Bắp ăn','1 bánh mì · +3 thân thiết','Bắp ngồi ngoan chờ Minh đưa bánh, rồi chạy một vòng quanh sân.',0,0,9],
 pet:['🐈','Vuốt ve Miso','+1 thân thiết · +12 niềm vui','Miso dụi đầu vào tay Minh rồi nằm ngửa, bốn chân chổng lên trời.',0,0,12],
 treat:['🐟','Cho Miso ăn cá','1 cá · +3 thân thiết','Miso tha cá về cạnh lò sưởi, cái đuôi ve vẩy.',0,0,9],
 wood:['🪵','Gom cành khô','+3 củi · tốn 4 sức lực','Minh xếp cành thông khô dưới mái hiên. Đủ nhóm lửa mấy lần rồi.',0,-4,3],
 watch:['🔭','Quan sát thung lũng','Kiểm tra lối lên núi · +6 niềm vui','Từ tháp ngắm, Minh nhìn qua ống nhòm dọc thung lũng.',0,0,6],
 tidy:['🫧','Rửa bát','Dọn bàn ăn · +6 niềm vui','Bát đĩa đã sạch. Ánh sáng in thành những đốm nhỏ trên bồn rửa.',0,0,6],
 nap:['🛋️','Chợp mắt','Hồi sức đến khi bạn đánh thức','Minh chợp mắt trên sofa.',0,0,0],
 flame:['🔥','Thêm củi','1 củi · 6 giờ ấm áp','Lửa bén vào vỏ thông, tí tách. Căn phòng ấm dần lên.',0,0,6],
 sleep:['🛏️','Ngủ trên giường','Hồi sức theo giờ thực, chỉ dậy khi bạn gọi','Minh kéo chăn, lắng nghe gió ngoài hiên.',0,0,0]
}
// You can always return to a quiet activity. Only the first visit of
// the day gives a bonus or advances the book.
export const revisit=(l,key)=>(petGames.includes(key)||['dog','pet','novel','watch'].includes(key))&&!fresh(l,key)
export function can(g,key){
 const l=g.life
 if(key==='tidy')return l.plate!=null||l.cup
 if(key==='flame')return l.wood>0&&l.fire-l.minutes<=360
 if(sleeping(key))return true
 if(key==='dogTreat'&&!g.inv[10])return false
 if(key==='coffee'&&!g.inv[7]||key==='treat'&&!fishCount(g))return false
 return fresh(l,key)
}
export function enjoy(g,key,inLodge=false){
 const l=g.life,r=rituals[key]
 if(!r||!can(g,key))return false
 l.visits[key]=dayOf(l)
 let story=r[3]
 if(key==='coffee'){g.inv[7]--;l.cup=true;if(inLodge)story='Minh nhâm nhi một tách cà phê sữa bên bàn ăn nhà chung.'}
 if(key==='treat'){g.inv[Object.keys(chooseFish(g,1))[0]]--;l.bond+=3}
 if(petGames.includes(key))l[key.startsWith('dog')?'dogBond':'bond']++
 if(key==='pet')l.bond++
 if(key==='dog')l.dogBond++
 if(key==='dogTreat'){g.inv[10]--;l.dogBond+=3}
 if(key==='flame'){l.wood--;l.fire=Math.max(l.fire,l.minutes)+360}
 if(key==='wood')l.wood+=3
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
   if(!eat(g,options.id,options.name,false,options.plateAt))return false
 }else if(revisit(l,key)){
   story=key==='novel'?pages[l.book??0]:rituals[key][3]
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
