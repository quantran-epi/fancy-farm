// The label and the hand targets use the same stable job within a trade.
// No world RNG or inventory access is required when displaying a profile.
const kits=[
 [['Nhào bánh','buns'],['Chia suất ăn','plate'],['Khuấy nồi','spoon'],['Gom củi','kindling']],
 [['Kiểm tra cây giống','sprout'],['Soi dấu chân','binoculars'],['Gom củi','kindling'],['Kiểm tra đèn','lantern']],
 [['Canh bãi xe',null],['Kiểm tra đèn','lantern'],['Tuần vành ngoài',null],['Sửa phụ tùng','hammer'],['Xếp hàng lên xe','box']],
 [['Soạn thuốc','medkit'],['Kiểm tra bệnh án','page'],['Chuẩn bị nước','pail'],['Vệ sinh dụng cụ','medkit']],
 [['Quan sát sườn đồi','binoculars'],['Rà bản đồ','page'],['Kiểm tra đèn','lantern']],
 [['Tuần bến',null],['Soạn hàng','box'],['Canh bến',null],['Quan sát bờ sông','binoculars'],['Vá thuyền','hammer'],['Kiểm đếm hàng','page'],['Tuần bến',null]],
 [['Gác chợ',null],['Kiểm hàng','page'],['Chia thuốc','medkit'],['Đóng hàng','box'],['Tuần chợ',null]],
 [['Theo dấu thú','binoculars'],['Canh bẫy',null],['Xếp củi','kindling'],['Kiểm tra đèn','lantern'],['Gác rừng',null]],
 [['Gỡ lưới','yarn'],['Phân cá vào thùng','box'],['Kiểm tra mồi','pail'],['Soi mặt nước','binoculars']],
 [['Sửa máy','hammer'],['Phân loại phụ tùng','box'],['Đọc sơ đồ','page'],['Thử đèn','lantern']]
]
const spare=['Làm nghề','box']
export function tradeKit(p){
 const row=kits[p.skill]
 return row?.[p.id%row.length]??spare
}
