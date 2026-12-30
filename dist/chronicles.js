// Two alternating leads per type of conflict. Each leads to a *different*
// settlement. The witness can be replaced before the first clue, never after it.
import {civil,faction} from './frontier.js'
import {guaranteed} from './diplomacy.js'
export const chapters=[
 // Cướp kho
 {title:'Bao gạo biết đi',site:0,prop:'box',
  hook:'Kho còn nguyên khóa. Dưới chân tường, một vệt gạo trắng rẽ vào rừng.',
  clue:'Trên sân có hai lớp dấu chân. Một người đã đi giật lùi, kéo theo bao rỗng.',
  safe:'Đội tìm kiếm lần theo vết kéo đến hầm đá. Trong hầm là cả một bếp ăn đang chờ trời sáng.',
  quiet:'Gió cuốn hết vỏ trấu. Đêm sau, giữa lối mòn xuất hiện một bát cơm còn nóng.'},
 {title:'Phiếu nhận hàng số 0',site:9,prop:'page',
  hook:'Mỗi thùng bị lấy đều được thay bằng một mảnh giấy đóng cùng con dấu.',
  clue:'Số 0 trên phiếu là vành một vòng bi. Dấu mực trùng với nét in trên bạt xe.',
  safe:'Đoàn xe thật đổi dấu nhận hàng ngay tại cổng. Chiếc xe mang phiếu giả phải bỏ lại cả lô thùng rỗng.',
  quiet:'Tấm bạt biến mất. Trong sổ kho, một người vừa ký nhận chuyến hàng của ngày mai.'},
 // Giành nguồn nước
 {title:'Những chiếc phao ngược dòng',site:8,prop:'pail',
  hook:'Ba chiếc phao đỏ trôi ngược dòng suối. Mực nước trong bể tụt từng nấc.',
  clue:'Dưới phao là dây kéo một ống hút nước. Đầu bên kia khuất dưới mái bạt.',
  safe:'Người giữ bến kéo được đầu ống lên. Nước trở lại máng và đẩy chiếc phao cuối cùng ra sông.',
  quiet:'Đến sáng, người đi lấy nước thấy ba chiếc phao đã buộc gọn trên một cành cao.'},
 {title:'Mưa dưới tán thông',site:1,prop:'wateringCan',
  hook:'Trên đèo khô ráo, riêng một khoảnh rừng rơi mưa đúng mười nhịp rồi ngưng.',
  clue:'Một khớp nối nứt phun nước mỗi khi bánh xe bơm quay hết vòng. Có người vừa đánh dấu chỗ rò.',
  safe:'Đội sửa ống lần được đường về bể cũ. Khi nước đầy, cả khoảnh rừng ngừng mưa.',
  quiet:'Vệt ẩm khô dần. Từ tán cây vọng xuống tiếng kim loại đều như một chiếc đồng hồ.'},
 // Bắt người
 {title:'Người thứ hai trên cáng',site:3,prop:'medkit',
  hook:'Trạm gác thấy một chiếc cáng phủ chăn đi qua. Trên đường về có hai hàng dấu chân trần.',
  clue:'Hai đôi dép cạnh hiên đều buộc chỉ xanh. Người dẫn đường đã để lại dấu cho đoàn sau.',
  safe:'Đội tuần đón được hai nhân chứng đang dìu nhau. Họ mang theo danh sách những người từng đi qua đèo.',
  quiet:'Một đôi dép biến mất. Đôi còn lại được treo lên cao, mũi hướng về con dốc.'},
 {title:'Tiếng gõ trong cột đèn',site:4,prop:'trailRadio',
  hook:'Sau tiếng kêu cứu, cột đèn ven đường phát ra ba tiếng gõ ngắn. Cứ bảy giây lại lặp lại.',
  clue:'Dây thép trên cột nối tới một mái tôn. Có người ở đó đang kéo dây theo nhịp.',
  safe:'Người gác mái được đưa khỏi chỗ nấp. Anh chỉ cho tổ tuần lối khuất sau cột đèn.',
  quiet:'Tiếng gõ im bặt. Lúc đổi gác, một tiếng thứ tư vang lên từ phía bên kia khe.'},
 // Phong tỏa
 {title:'Đám cưới không có cô dâu',site:0,prop:'lantern',
  hook:'Đèn lồng đỏ sáng thành hàng dọc đường bị chặn. Chẳng thấy khách dự cưới.',
  clue:'Bên dưới mỗi đèn là một mũi tên bằng sáp. Chúng chỉ tới lối người dân dùng để chuyển trẻ nhỏ.',
  safe:'Đoàn người cuối đã qua trạm. Từng chiếc đèn tắt từ xa đến gần, chỉ còn đèn dẫn đường về.',
  quiet:'Đến cuối phiên, tất cả đèn cùng tắt. Một dải khăn đỏ được phơi trên hàng rào.'},
 {title:'Bức tường có bánh xe',site:9,prop:'hammer',
  hook:'Rào chắn kín mặt đường nhưng mỗi lần nhìn lại, nó gần trại hơn một sải tay.',
  clue:'Bóng dưới chân rào lộ hai bánh xe goòng. Vệt bánh thứ ba dẫn vào lối trống bên hông.',
  safe:'Tổ mở đường đưa được xe hàng qua lối hông. Phía sau rào chỉ còn chiếc xe goòng với một cái chuông.',
  quiet:'Rào biến mất trước lúc đổi gác. Tiếng bánh sắt vẫn vọng lên từ dưới thung.'},
 // Đánh đoàn hàng
 {title:'Thùng lạnh vẫn kêu',site:3,prop:'medkit',
  hook:'Đoàn xe đã tản đi. Cứ đúng một phút, một thùng lạnh bỏ lại ven đường lại rung lên.',
  clue:'Bên trong nắp có gắn đồng hồ báo giờ uống thuốc. Mặt kính khắc số giường bệnh.',
  safe:'Người vận chuyển nhận ra nét khắc của cha. Hộp thuốc được chuyển tiếp đúng giờ hẹn.',
  quiet:'Khi đồng hồ ngừng kêu, bên kia con dốc có tiếng chuông trả lời.'},
 {title:'Chuyến cá không bóng người',site:8,prop:'box',
  hook:'Một xe cá tuột xuống dốc rồi dừng đúng trước chốt. Ghế lái khô ráo, sàn xe đầy nước.',
  clue:'Có dây buộc vào trục sau, vắt qua hàng cây. Người kéo xe đang nấp ở mép lưới.',
  safe:'Ngư dân ra khỏi chỗ nấp khi đường đã an toàn. Dưới lớp đá là sổ ghi các bến còn an toàn.',
  quiet:'Mặt đường chỉ còn một vảy cá bạc. Dây kéo đã bị cuốn gọn mang đi.'},
 // Tranh địa bàn
 {title:'Cột mốc đổi bóng',site:1,prop:'binoculars',
  hook:'Hai băng cùng nhận một khoảnh đồi. Bóng cột mốc hôm nay lại đổ sang lối khác.',
  clue:'Cọc mới được cắm trên một đế trượt. Bên dưới vẫn còn chữ khắc của đội đo rừng.',
  safe:'Người đo rừng về được trại với tấm bản đồ gốc. Họ đánh dấu đường dân đi vòng qua vùng tranh chấp.',
  quiet:'Cột mốc lại dịch thêm một đoạn. Chiếc la bàn treo trên đó vẫn chỉ về phía bắc.'},
 {title:'Bản tin của ngày mai',site:4,prop:'page',
  hook:'Một tờ thông báo đổi chủ rơi từ đỉnh đèo. Nó đề giờ muộn hơn hiện tại đúng một phiên gác.',
  clue:'Sau tờ giấy còn một bản in ngược. Hai cái tên khác nhau cùng nằm ở ô người thắng.',
  safe:'Người in giấy trình cả hai khuôn chữ. Các trại nhận ra có kẻ muốn họ bỏ đi trước khi trận đánh kết thúc.',
  quiet:'Một cơn gió cuốn tờ giấy qua hàng rào. Mặt sau vừa có thêm một cái tên thứ ba.'}
]
export function beginChapter(g,b){
 const w=g.frontier
 w.chapterSeed??=g.guard.seed
 const variant=((w.chapterSeed>>>b.kind)+Math.floor((w.round-1)/6))&1
 const index=b.kind*2+variant
 const start=civil.indexOf(chapters[index].site)
 const site=civil.map((_,k)=>civil[(start+k)%civil.length]).find(i=>i!==b.target&&w.groups[i].people)
 if(site==null)return
 const {at:id,from,target,end}=b
 // Leave enough time for a pickup to go out after the encounter, without
 // delaying the next battle (at least 155 s after the present one).
 w.thread={id,index,from,target,site,end,until:end+135000,
   cast:[from,target,site].map(i=>({i,cycle:w.groups[i].cycle,name:faction(g,i)}))}
}
export function sameCast(w,q){
 return q.cast.every(({i,cycle})=>w.groups[i].people&&w.groups[i].cycle===cycle)
}
// A previous survey or a map tap is not a sighting. Only a live overflight
// during this story reveals the clue, with an early warning before combat ends.
export function spotClue(g,i,t){
 const w=g.frontier,q=w.thread
 if(!q||q.site!==i||q.spotted||t<q.id||t>=q.until||!sameCast(w,q))return false
 q.spotted=t
 if(t<q.end&&w.battle?.at===q.id)w.battle.intel=12
 return true
}
// Called only at the actual hand-off. Keep the timestamp in case a save
// settles a truck and its earlier battle together on the first tick back.
export function chapterMission(g,j){
 const w=g.frontier,q=w.thread
 if(!q||j.aborted||j.start<q.id||j.back>=q.until||!sameCast(w,q))return
 if(j.kind===0&&j.target===q.site){q.escort=j.back;q.unit=j.source}
 if(j.kind===5&&j.target===q.from)q.capture=j.back
}
export function finishChapter(g,t,report){
 const w=g.frontier,q=w.thread
 if(!q)return
 const story=chapters[q.index],s=w.groups[q.site],valid=sameCast(w,q)
 let at=Math.min(t,q.until)
 if(valid&&at<q.end)return
 // Only protection explicitly agreed for this generation can secure the
 // witness. A single-use escort must remain available for its own journey.
 const pactAt=Math.max(q.end,s.pact?.start??q.end)
 const pact=s.pact?.mode>=3&&pactAt<q.until&&guaranteed(s,pactAt)
 const first=Math.min(q.escort??Infinity,q.capture??Infinity,pact?pactAt:Infinity)
 const path=!valid?'lost':first<=at?(first===q.escort?'escort':first===q.capture?'capture':'pact'):
   at>=q.until?q.spotted?'scout':'quiet':null
 if(!path)return
 if(valid)at=Math.min(at,Math.max(q.end,first))
 const opening={escort:'Xe M'+(q.unit+1)+' đã đón đoàn.',capture:'Băng cầm đầu đã bị khống chế.',pact:'Đội bảo hộ đã mở lối.'}
 let text,change=''
 if(!valid)text='Một nhóm đã tan rã. Đội gác khép hồ sơ, chờ người mới đến.'
 else if(opening[path]){
   const prev=s.trust
   s.trust=Math.min(100,s.trust+(q.spotted?12:8))
   text=opening[path]+' '+story.safe
   change='Lòng tin '+prev+' → '+s.trust
 }else if(path==='scout'){
   const prev=s.fear
   s.fear=Math.max(0,s.fear-6)
   text='Đội gác đã xác minh dấu vết từ trên cao. Người dân tự tìm đường tránh.'
   change='Nỗi sợ '+prev+' → '+s.fear
 }else text=story.quiet
 const archive=w.chronicles??=[]
 archive.unshift({...q,at,path,text,change})
 archive.length=Math.min(archive.length,12)
 delete w.thread
 report(g,at,story.title+' · '+q.cast[2].name+' · '+text+(change?' '+change:''))
}
