// Persistent identity by role. Slots 0, 1 and 2 are the trail scout,
// boat courier and shift worker. The others have individual home posts.
function member(name,role,coat,hat,face,scale,post,gun){
 return {name,role,coat:'coat'+coat,arm:'arm'+coat,cuff:'cuff'+coat,
   hat:typeof hat==='number'?'trailHat'+hat:'look'+hat,face:'trailFace'+face,
   scale,post,gun:gun&&'gun'+gun}
}
export const parties=[
 [
  member('Chú Phúc','Bố · tìm thức ăn','Indigo','Denim',1,.83),
  member('Cô Mận','Mẹ · lo bếp và chèo thuyền','Apron',0,0,.79),
  member('Bà Tư','Bà ngoại · trông hai cháu','Lilac','Silver',2,.75),
  member('Cốm','Chị · chia bánh','Honey','Buns',0,.54,[1.26,2.03,.41,'buns']),
  member('Đậu','Em · đọc truyện','Sky','Sun',2,.5,[2.82,1.11,-.38,'novel'])
 ],[
  member('An','Dò đường','Hike',1,1,.84),
  member('Lâm','Dẫn đoàn · chèo thuyền','Clay','Denim',0,.82),
  member('Diệp','Lọc nước','Lilac','Braids',2,.74),
  member('Bình','Canh lối vào','Sky','Rose',0,.79,[-1.68,.56,.22,'binoculars'])
 ],[
  member('Hổ','Mở đường','Leather','Hawk',1,.91,null,'Viper'),
  member('Chị Vy','Thủ lĩnh · đi thương lượng','Chief','Vy',2,.85,null,'Drum'),
  member('Lộc','Thợ súng','Ox','Beanie',0,.81,null,'Pump'),
  member('Sẹo','Gác cửa tây','Leather','Punk',1,.85,[-4.55,2.57,-.27],'Pump'),
  member('Bảy','Gác cửa đông','Ox','Blade',0,.87,[4.75,2.59,.28],'Viper'),
  member('Kha','Toán cướp · dẫn đầu','Leather','Shade',1,.87,[-1.21,.14,.38],'Viper'),
  member('Rắn','Toán cướp · khuân hàng','Leather','Fang',2,.83,[2.14,.16,-.34],'Drum')
 ],[
  member('Đức','Nhà Hà · tìm thuốc','Mint','Blue',1,.82),
  member('Bác sĩ Hà','Nhà Hà · chăm bệnh và chèo thuyền','Linen',3,0,.78),
  member('Liên','Nhà Liên · chia suất ăn','Medic','Braids',2,.75),
  member('Thái','Nhà Liên · phụ cáng','Storm','Denim',0,.82,[-3.54,.41,.32,'medkit']),
  member('Vân','Nhà Vân · soạn thuốc','Lilac','Knit',0,.74,[4.78,.03,-.31,'medkit']),
  member('Bách','Nhà Vân · trực đêm','Indigo','Rose',1,.8,[-5.76,.34,.06,'lantern']),
  member('Na','Nhà Hà · học chữ','Honey','Buns',2,.48,[3.39,2.64,.18,'page']),
  member('Tí','Nhà Liên · chia bánh','Sky','Sun',0,.53,[-3.65,2.85,.26,'buns']),
  member('Mít','Nhà Vân · đọc truyện','Apron','Blue',1,.49,[4.39,2.21,-.34,'novel'])
 ],[
  member('Hạnh','Tìm kiếm','Rescue','Cloud',2,.78),
  member('Tuấn','Đội trưởng · chèo thuyền','Storm','Amber',0,.85),
  member('Cường','Ghi dấu đường','Rescue','Lime',1,.82)
 ]
]
// The two original raiders retain their slots when the yard expands.
for(const [k,name] of ['Đen','Dần','Vện','Chín','Dế','Lụa','Bình Xám','Mười','Trác','Gấu','Năm'].entries()){
 const outfit=parties[2][(k*3)%7]
 const [x,z]=[[-5.65,1.86],[-4.76,.37],[-3.7,1.23],[-2.54,2.36],[-1.6,1.49],[.32,1.05],[1.69,1.95],[2.96,1.55],[4.47,.25],[5.38,1.69],[3.51,-1.24]][k]
 parties[2].push({...outfit,name,role:k%2?'Trông xe':'Tuần vành ngoài',post:[x,z,.18]})
}
export const gang=2
export const raidingPair=[5,6]
export function outfitArms(out,start,member){
 for(let k=start;k<out.length;k++){
   const p=out[k]
   if(p[0]==='upperArm')p[0]=member.arm
   if(p[0]==='forearm')p[0]=member.cuff
 }
}
