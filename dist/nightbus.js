// The case belongs to one garden. Replaying a completed scene never
// rewrites the actual choice or adds a second journal entry.
import {parties} from './camp-people.js'
import {drawScout,patientOnLitter} from './scouts.js'
import {log} from './life.js'
import {channels} from './radio.js'
import {bus,camps,groundY,trailPoint} from './valley.js'
export const episodes=[
 {
  title:'Bát cơm thứ tám',
  wide:'Cô Mận đã úp bảy cái bát. Khi cô quay lại, cái thứ tám nằm cạnh chuông trường. Cơm bên trong còn nóng.',
  close:'“Có tiếng trẻ con gọi cô lên xe. Câu ấy cứ lặp lại, cả tiếng ho ở cuối cũng giống hệt.”',
  options:[
   ['Úp bát, chờ yên','Trên đáy bát có mảnh vé xe bằng giấy dầu. Mặt sau ghi 04:17 bằng nét chữ của cô lái xe Quyên.','Vé xe lúc 04:17'],
   ['Gõ chuông đáp','Cả bếp nín thở. Từ bên kia suối có ba vệt sáng ngắn. Lũ trẻ nhận ra hiệu đón khách của cô Quyên.','Ba chớp đèn đón khách']
  ]
 },{
  title:'Cây chỉ đường ngược',
  wide:'Anh Lâm vừa quay mũi tên về phía trại. Sáng nay nó lại chỉ ra vực. Trên thân cọc có một sợi chỉ đỏ ướt sũng.',
  close:'“Một hàng dấu giày đi từ rừng ra, mũi giày lại hướng vào rừng. Cả đất lẫn ngọn cây đều có dấu vết.”',
  options:[
   ['Xem dấu gót','Vết gót lún sâu. Có người vừa đi lùi vừa kéo một chiếc cáng về đường đèo. Trên bùn in hai chữ Q và Y.','Vệt cáng của Quyên'],
   ['Lần theo chỉ đỏ','Từ ngọn thông, sợi chỉ dẫn tới dây chuông căng qua khe. Có người dùng mũi tên làm tay giật dây báo sương.','Dây báo sương']
  ]
 },{
  title:'Chiếc xe không chìa',
  wide:'Chị Vy tìm thấy xe khách màu vàng nằm nghiêng bên đèo. Ổ khóa trống. Hộc ắc quy trống. Đôi đèn pha vẫn nháy ba lần.',
  close:'“Ghế lái nát rồi. Có dây đồng chui dưới sàn, còn máy bán vé vừa bật ra một cuống giấy mới. Tôi đã ghi lại cả hai đầu mối.”',
  options:[
   ['Mở máy bán vé','Mười hai vé được bấm cùng một giờ. Trong nắp máy là thư của Quyên. “Tôi đã đưa khách xuống hầm tránh sạt. Còn thiếu người giữ đèn.”','Danh sách mười hai khách'],
   ['Lần dây đồng','Dây nối tận máy phát guồng nước. Mỗi lần guồng quay, máy ghi âm trong xe phát lại lời gọi khách từ đêm sơ tán.','Máy phát chạy bằng nước']
  ]
 },{
  title:'Người bệnh không tên',
  wide:'Đội cáng vừa đưa một người phụ nữ về trạm. Bác Hà tháo găng tay cho cô. Trong lòng bàn tay là chiếc chìa khóa xe.',
  close:'“Cô ấy chỉ vào chiếc chuông rồi vẽ một vòng tròn lên chăn. Trên ngón tay cô có vệt máu khô.”',
  options:[
   ['Hỏi về hành khách','Bác Hà đọc tên từng người. Đến tên cuối, cô nắm chặt tay bác. Quyên đã quay lại một mình vì người trực đèn còn ở dưới hầm.','Người thứ mười ba'],
   ['Đưa chuông cho cô','Quyên gõ chiếc chìa lên chuông. Ba nhịp ngắn, im lặng, rồi một nhịp dài. Từ sau đồi có tiếng gõ trả lời.','Nhịp gọi người giữ đèn']
  ]
 },{
  title:'Sau tiếng ho',
  wide:'Tuấn thu được hai tín hiệu chồng nhau. Bản ghi giọng đứa trẻ cứ lặp lại. Giữa hai vòng băng, một người đàn ông đang đếm bước.',
  close:'“Mình đã tìm thấy cửa hầm. Anh ấy không nhìn thấy đường ra. Mọi người phân vân giữa gọi tên và thắp đèn.”',
  options:[
   ['Gọi tên trên vé','Tuấn đọc tên từng người. Đến tên “Lê Bình”, giọng đếm im bặt. Một giọng khàn đáp lại. “Có mặt. Cho tôi xin đường về.”','Tên người giữ đèn'],
   ['Thắp đèn năm trại','Từ rừng thông đến bên kia sông Mây, năm ngọn đèn lần lượt sáng lên. Dưới đèo, một đốm sáng nhấp nhô theo nhịp chân, mỗi lúc một gần.','Lối sáng qua suối']
  ]
 }
]
export const endings=[
 ['Đủ mặt','Bình bước xuống cầu. Quyên gọi tên anh sau cùng rồi bấm nốt chiếc vé thứ mười ba. Lần này tiếng ho trong hầm hóa thành tiếng cười.'],
 ['Đường đèn','Bình lần theo đèn từ trại này sang trại khác. Sáng hôm sau, năm trại tháo máy phát lại trên xe và lập đường đèn dẫn người qua suối mỗi đêm.'],
 ['Chuyến về','Cô Mận đem bát cơm thứ tám ra cầu. Bình vừa nhận bát, chuông trường bỗng reo. Từ phía rừng xa, một giọng lạ hỏi “Xe còn chỗ không cô?”']
]
export const answers=g=>g.life.nightBus??[]
export const finale=g=>{
 const list=answers(g)
 if(list.length!==episodes.length)return null
 const lamps=list.reduce((n,v)=>n+v,0)
 return endings[lamps>=4?1:lamps<=1?0:2]
}
export function decide(g,i,choice){
 if(!Number.isInteger(i)||!episodes[i]||answers(g).length!==i||![0,1].includes(choice))return false
 const options=g.life.nightBus??=[]
 options.push(choice)
 const [reply,,clue]=episodes[i].options[choice]
 log(g.life,'🚌 '+channels[i].name+' · '+reply+'. Tìm thấy '+clue.toLowerCase()+'.')
 const end=finale(g)
 if(end)log(g.life,'🚌 Chuyến xe 04:17 · '+end[0]+'. '+end[1])
 return true
}

// Keep a shot anchored to the same geometry as ordinary camp visits.
export function filmSite(i,cut){
 const c=camps[i]
 if(cut===3)return {x:1,z:12.14,yaw:-.79,zoom:2.24}
 if(i===2)return {x:bus[0],z:bus[1],yaw:cut===0?-.328:-.99,zoom:cut===0?1.92:3.06}
 if(i===3&&cut===0){
   const {x,z}=trailPoint(3,4.85)
   return {x,z,yaw:.52,zoom:2.29}
 }
 const detail=cut>0
 return {x:c.x+(detail?1.774:.424),z:c.z+(detail?1.198:.044),
   yaw:detail?-.32:.226,zoom:detail?i===4?2.48:3.45:1.856}
}
const {sin,cos,PI,min,max}=Math
const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)}
export function stage(g,film,pose,person,now){
 const {i,cut,choice}=film,c=camps[i],s=max(0,(now-film.start)/1000)
 const actor=(x,z,yaw,member,prop,step=0,extra={})=>drawScout({
   x,z,y:groundY(x,z),yaw,step,s,member,prop,phase:step?'move':'work',...extra},pose)
 if(cut===3){
   const f=ease(s/6),z=10.49+3.266*f
   actor(1,z,0,parties[4][2],'lantern',sin(f*28)*.799*(f<1))
   const end=finale(g)
   actor(1,14.716,PI,end===endings[2]?parties[0][1]:parties[3][2],
     end===endings[0]?'page':end===endings[1]?'lantern':'plate')
   if(end===endings[1]){
     for(const side of [-1,1])for(let k=0;k<3;k++){
       const x=1+.43*side,z=10.83+k*1.431
       if(s>=k*1.42)pose('lantern',x,z,0,.58,groundY(x,z)+.128)
     }
   }
   return
 }
 if(i===3&&cut===0){
   const p=trailPoint(3,6-2.4*ease(s/4),true),step=sin(s*8)*.62*sin(PI*ease(s/4))
   for(const k of [-1,1]){
     actor(p.x+sin(p.yaw)*k*.648,p.z+cos(p.yaw)*k*.648,p.yaw,parties[3][k===1?3:0],null,step,
       {carry:true,front:k===1,y:p.y,phase:'move'})
   }
   patientOnLitter(pose,p.x,p.z,p.yaw,p.y+.16+.018*sin(s*4.1),.78,s)
   return
 }
 const x=i===2?bus[0]:c.x+1.982,z=i===2?bus[1]:c.z+1.397
 const y=groundY(x,z),pulse=sin(7*s),respond=cut===2,inspect=respond&&choice===0
 if(i===2){
   const u=x+.71-1.06*ease(s/3)
   actor(u,z+1.312,PI,parties[2][1],respond?(inspect?'page':'gear'):'lantern',s<3?.56*sin(5*s):0)
   return
 }
 const u=x-.714-.515*(1-ease(s/2)),v=z-.102
 const prop=['plate','binoculars','gear','medkit','page'][i]
 actor(u,v,1.45,parties[i][1],respond?(inspect?'page':'lantern'):prop,s<2?.41*sin(5*s):0,
   i===3&&!respond?{type:'medic'}:{})
 if(i===0){
   pose('plate',x,z+.444,0,.797,y+.028)
   pose('buns',x,z+.444,0,.41,y+.109)
   if(!inspect)pose('hammer',x-.263,z+.104,1.55,.486,y+.817,.439*pulse)
 }else if(i===1){
   for(let j=0;j<7;j++)pose('off7680',x+j*.183,z-.15*j,.65,.078,y+1.527+.063*cos(j+s*3),0,.046)
   for(let j=0;j<5;j++)pose('o573d39',x+.166*cos(j*PI),z-.276*j,0,.084,y+.014,0,.019)
 }else if(i===3){
   patientOnLitter(pose,x,z,-.453,y,.78,s)
   pose('medkit',x-.48,z-.623,.56,.572,y)
 }else if(i===4){
   pose('generator',x+.372,z-.461,.1,.627,y)
   if(!inspect)pose('offd939',x,z,0,.17+.033*pulse,y+4.317)
 }
}
