// A household keeps one project and a short, self-contained family album.
// The news feed can scroll away long before the next instalment is ready.
import {DAY,HOUR,minuteOf,skyAt,storm} from './climate.js'
import {civil,gangs,districts,reserveFood,availablePeople} from './frontier.js'
import {parties} from './camp-people.js'
import {bond,reputation,society,record,validMemory} from './valley-memory.js'
const minute=60000
const {min,max}=Math
// Work, first result, next-day use and the skill passed on to a neighbour.
const work={
 0:[
  ['Hũ men cạnh bếp','meal','spoon','giữ lại chút men từ mẻ bánh cuối. Trong bếp chẳng ai còn nhớ công thức cũ.',
   'Mẻ bột đầu hơi chua. Cả nhà vạch một đường lên thành hũ để canh lúc bột nở.',
   'Ổ bánh đầu tiên được cắt ra khi trời còn mờ sáng. Một mẩu bột lại được để dành.',
   'chép cách nuôi men lên giấy gói bánh'],
  ['Lớp học bên bếp','class','page','nhặt mấy mẩu than, tính dạy chữ cho người chưa đọc được biển chỉ đường.',
   'Mặt sau cánh tủ thành bảng. Bài đầu tiên là tên những người sống cùng nhà.',
   'Người học đã đọc đúng tên bến, dù chữ cuối bị mưa làm nhòe.',
   'đóng một tập vở từ những tờ giấy gói còn sạch']],
 1:[
  ['Mạch nước dưới rễ thông','water','pail','nhớ tiếng nước chảy sau một gốc thông đổ. Cả đội thử lần theo khe đá.',
   'Ống tre dẫn nước về tới bể. Nước đầu nguồn còn đục, cả đội để lắng rồi đun sôi.',
   'Sau một đêm, nước không còn mùi bùn. Đội lọc thay phiên kiểm tra từng đoạn ống.',
   'vẽ đường ống và đánh dấu những chỗ dễ sạt'],
  ['Những nút dây trên cây','mark','yarn','muốn người đi kiếm củi trở về được cả khi sương dày.',
   'Một nút chỉ lối về. Hai nút báo phía trước có vực.',
   'Đội đi sớm đã tìm được đường về nhờ lần theo nút dây trong tối.',
   'dạy cách lần dấu bằng tay khi không có đèn']],
 3:[
  ['Ca trực đầu tiên','medic','medkit','đề nghị học cách chăm người bị thương để người trực đêm được ngủ.',
   'Chiếc áo cũ được cuộn thành cánh tay giả. Lần này nút buộc đã vừa tay.',
   'Ca trực qua đi yên ổn. Lần đầu sau nhiều đêm, người phụ trách được ngủ trọn giấc.',
   'soạn bộ sơ cứu và chỉ cách bàn giao ca'],
  ['Vườn thuốc bên hiên','water','pail','xin mảnh đất sau trạm để ươm số cây thuốc còn sót lại.',
   'Giỏ tre thủng đáy vừa đủ để nước thoát. Mỗi cây được buộc một thẻ tên.',
   'Mấy cành giâm đã đứng thẳng trở lại. Đội trực dành nước rửa rau để tưới vườn.',
   'chia cây giống kèm thẻ ghi tên từng loại']],
 4:[
  ['Bức thư không có địa chỉ','mail','page','thấy trong hòm thư một tờ giấy chỉ vẽ ngọn núi và ba mái nhà.',
   'Đội cứu hộ đối chiếu bản vẽ với đường chân trời nhìn từ tháp.',
   'Một người đi đường nhận ra con dốc trong tranh. Lá thư cuối cùng cũng có địa chỉ.',
   'lập sổ chuyển thư theo dấu mốc trên đường'],
  ['Đốm sáng nơi cuối dốc','signal','lantern','thử sửa chiếc đèn cũ để người về muộn nhận ra lối vào thung lũng.',
   'Tấm thiếc hắt ánh đèn xuống đúng chỗ con đường tách đôi.',
   'Một đoàn về muộn kể rằng họ đã nhìn thấy đèn từ bên kia dốc.',
   'hướng dẫn cách đặt đèn khuất gió ở ngã rẽ']],
 8:[
  ['Đàn cá trở lại','mark','yarn','thấy cả cá con mắc lưới nên muốn thử đan lại mắt rộng hơn.',
   'Chiếc lưới đã được vá. Người giữ bến thả rổ cá nhỏ về dòng nước.',
   'Cá lớn vẫn mắc lưới, còn đàn cá con lách qua được. Bến cá dành một khoảnh làm nơi sinh sản.',
   'đan mẫu lưới mới rồi dạy cách vá từng mắt'],
  ['Khói bếp trên giàn phơi','fire','kindling','gom gỗ khô để thử giữ cá qua những ngày thuyền không thể ra khơi.',
   'Khói đi qua lớp phên tre thay vì táp thẳng vào cá. Người trực đã thôi phải dụi mắt.',
   'Mẻ cá đầu khô đều. Bến giữ riêng một giỏ cho đội trực đêm.',
   'truyền cách giữ lửa nhỏ dưới giàn cá']],
 9:[
  ['Chiếc xe kéo ba bánh','repair','hammer','tìm được vòng bi còn tốt dưới gầm xe và tính làm xe kéo cho người gánh hàng.',
   'Xe lăn được nửa sân thì lệch sang trái. Một miếng đệm đã giữ được trục.',
   'Người đầu tiên đẩy xe mang được cả hai thùng nước trên cùng chuyến.',
   'chỉ cách tháo trục và thay vòng bi'],
  ['Cánh cổng thôi kêu','mend','hammer','muốn sửa bản lề để mỗi lần đổi ca không đánh thức cả xóm.',
   'Chốt mới được tiện từ một thanh thép cong. Cánh cổng khép lại gần như không tiếng động.',
   'Sáng ra, người trực phải mở sổ để kiểm tra xem ca đêm đã về chưa.',
   'chia bản vẽ chốt cửa và hướng dẫn lắp thử']]
}
const names=['Hạ','Linh','Phú','Khôi','Nghĩa','Mây','Trí','Uyên','Sáu','Đông','Xuân','Trúc','Duy','Tú','Ngọc','Phát','Chi']
export function resident(i,cycle){
 if(!cycle)return parties[i]?.[2]?.name??(i===8?'Mộc':'Sơn Ca')
 return names[(cycle*7+i)%names.length]
}
const hasTeam=(g,i,t)=>{
 const w=g.frontier,s=w.groups[i]
 return s.people&&!s.evacuation&&s.owner==null&&!s.captive&&availablePeople(s,t)>=2&&w.battle?.target!==i&&
   g.outside?.raid?.target!==i&&reserveFood(g,i).food>0&&s.water>0
}
export function projectStatus(g,i,t){
 const w=g.frontier,s=w?.groups[i],p=s?.project
 if(!p||!s.people||p.cycle!==s.cycle)return
 if(p.phase===3)return 'Đã hoàn thành'
 if(!hasTeam(g,i,t))return 'Tạm gác để lo cho trại'
 if(p.phase===0&&skyAt(t)===storm&&[1,4,8].includes(i))return 'Đợi dông qua'
 if(p.phase===0)return 'Đang làm'
 if(p.phase===1)return 'Chờ qua một đêm'
 return 'Đang truyền nghề'
}
export function projectRole(g,i,t){
 const p=g.frontier?.groups[i]?.project
 if(!p||p.phase||t<p.start||g.frontier.thread?.site===i||projectStatus(g,i,t)!=='Đang làm')return
 const [label,type,prop]=work[i][p.which]
 const progress=min(1,(t-p.start)/(p.due-p.start))
 const s=(t-p.start)/1000
 return {i,type,prop,label,phase:'work',s,step:0,x:i>=5?-2.34:.972,z:i>=5?.53:.326,
   yaw:-.22+.16*Math.sin(s*.6),progress}
}
function write(g,i,t,type,title,detail,parent,other){
 const w=g.frontier,p=w.groups[i].project
 const e=record(w,t,type,other==null?[i]:[i,other],title,detail,parent)
 p.pages.push({id:e.id,title,detail,at:t})
 p.recent=t
 return e
}
function openProject(g,i,t){
 const w=g.frontier,s=w.groups[i],memory=reputation(w,i,t)
 const which=s.project?1-s.project.which:(s.fear>0?1:((g.guard.seed+i+s.cycle)&1))
 const [title,,,hook]=work[i][which],worker=resident(i,s.cycle)
 const parent=memory||s.project?.pages.at(-1)
 s.project={cycle:s.cycle,title,which,worker,start:t,due:t+(memory?.value>0?6:memory?.value<0?14:10)*minute,phase:0,pages:[]}
 const intro=memory?.value>0?s.leader+' nhớ lần được Minh giúp nên đồng ý cho làm ngay.':
   memory?.value<0?s.leader+' muốn giữ thêm người trực nên chỉ cho làm lúc rảnh.':''
 return write(g,i,t,'home',title,(worker+' '+hook+' '+intro).trim(),parent)
}
function neighbour(g,i,t){
 const w=g.frontier
 return civil.filter(j=>i!==j&&hasTeam(g,j,t)&&!(w.groups[j].cautiousUntil>t))
   .map(j=>({j,score:bond(w,i,j,t)?.value||0})).filter(o=>o.score>0)
   .sort((a,b)=>b.score-a.score)[0]?.j
}
function nextPage(g,i,t){
 const w=g.frontier,s=w.groups[i],p=s.project
 const [title,,,,first,second,teach]=work[i][p.which],last=p.pages.at(-1)
 if(p.phase===0){
   p.phase=1;p.due=t+DAY
   s.spirit=min(100,s.spirit+6)
   return write(g,i,t,'home',title+' · Lần thử đầu',first,last)
 }
 if(p.phase===1){
   p.phase=2;p.due=t+2*DAY
   s.fear=max(0,s.fear-8)
   return write(g,i,t,'home',title+' · Một ngày sau',second,last)
 }
 const j=neighbour(g,i,t)
 p.phase=3
 p.due=t+DAY
 // A skill stays with this generation. A successor may learn the trade
 // but will start again with their own relationships and agreements.
 s.apprentice=p.worker
 const other=j==null?'người trực cùng trại':w.groups[j].leader+' ở '+districts[j].name
 const detail=p.worker+' '+teach+' cho '+other+'. '+s.leader+' giao cho '+p.worker+' phụ trách việc này.'
 if(j!=null){
   w.groups[j].spirit=min(100,w.groups[j].spirit+5)
   w.groups[j].fear=max(0,w.groups[j].fear-5)
 }
 return write(g,i,t,j==null?'home':'visit',title+' · Người nối nghề',detail,last,j)
}
// Resolve at most one page on a live tick. A long absence never generates
// a whole sequence of events or makes a player miss a chapter.
export function syncDays(g,t){
 const w=g.frontier,n=society(w)
 n.nextPage??=w.last+2*minute
 if(t<n.nextPage)return
 n.nextPage=t+minute
 const market=marketDay(g,t)
 if(market)return market
 const candidates=civil.filter(i=>hasTeam(g,i,t)&&projectStatus(g,i,t)!=='Đợi dông qua')
 const due=candidates.filter(i=>w.groups[i].project?.due<=t&&w.groups[i].project.phase<3)
   .sort((a,b)=>w.groups[a].project.due-w.groups[b].project.due)
 if(due.length){
   n.nextPage=t+3*minute
   return nextPage(g,due[0],t)
 }
 if(t<n.nextStart)return
 const open=candidates.filter(i=>!w.groups[i].project||w.groups[i].project.due<=t)
 const priority=i=>{
   const s=w.groups[i],memory=reputation(w,i,t)
   return (memory?12:0)+(s.fear>0?3:0)+(s.spirit<50?2:0)+(g.guard.seed+i*7)%11
 }
 const i=open.sort((a,b)=>priority(b)-priority(a))[0]
 if(i==null)return
 n.nextStart=t+15*minute
 n.nextPage=t+3*minute
 return openProject(g,i,t)
}

// A safe-conduct covers the routes between signatories, never the hill.
// If one of the signatories disappears, a new leader is free to walk away.
export function peacefulRoutes(w,t){
 const market=w?.society?.market
 return !!market&&market.at<=t&&market.until>t&&validMemory(w,market)
}
export function marketDay(g,t){
 const w=g.frontier,n=society(w)
 if(n.market){
   if(peacefulRoutes(w,t))return
   const previous=n.market
   delete n.market
   if(t<previous.until&&w.next===previous.until)w.next=Math.max(t+60000,previous.previousNext??0)
   return record(w,t,'closing',[],t>=previous.until?'Tan phiên chợ':'Đường chợ đổi chủ',
     t>=previous.until?'Các sạp đã dọn. Đoàn cuối cùng rời bến trước khi thỏa thuận hết hạn.':
       'Một bên đã rời địa bàn. Các đoàn tạm dừng đi chợ cho tới khi có người đứng ra bảo đảm an toàn.',previous)
 }
 const hour=minuteOf(t)%1440/60
 if(w.battle||w.thread||g.outside?.raid||t>=w.next||t<n.fairAfter||hour<6||hour>=17||skyAt(t)===storm)return
 // A visiting civilian brings one spare meal. No free stock or player debit.
 const guests=civil.filter(i=>{
   const s=w.groups[i]
   return hasTeam(g,i,t)&&s.project?.phase>=2&&reserveFood(g,i).food>(i<5?3:s.people)&&
     civil.some(j=>bond(w,i,j,t)?.value>=2&&hasTeam(g,j,t))
 })
 if(guests.length<3||!gangs.every(i=>hasTeam(g,i,t)&&!(w.groups[i].secured>t)))return
 for(const i of guests){
   reserveFood(g,i).food--
   w.groups[i].spirit=min(100,w.groups[i].spirit+8)
   w.groups[i].fear=max(0,w.groups[i].fear-12)
 }
 const duration=guests.length>=5?24:4
 const e=record(w,t,'market',[...guests,...gangs],'Chợ phiên bờ sông',
   guests.map(i=>districts[i].name).join(', ')+' góp mỗi nơi một phần ăn cho bữa cơm chung. Bốn băng đồng ý ngừng đánh và cướp hàng trong '+duration+' giờ để đưa người đi chợ.',
   w.groups[guests[0]].project.pages.at(-1))
 n.market={...e,until:t+duration*HOUR,previousNext:w.next}
 w.next=Math.max(w.next,n.market.until)
 n.fairAfter=t+2*DAY
 return e
}
