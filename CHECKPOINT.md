# Đỉnh An Yên · Điểm tiếp tục ngày 26/12/2026

## Bắt đầu phiên mới

Mở [quantran-epi/fancy-farm](https://github.com/quantran-epi/fancy-farm) và lấy nhánh `main` mới nhất. [Commit game 677a8d9](https://github.com/quantran-epi/fancy-farm/commit/677a8d95f50b21176fcc4066d723aebc1af0cc75) chứa các thay đổi gameplay và mô hình. Commit sau đó bổ sung tệp này. Dùng lịch sử GitHub làm mốc, tránh ghi đè bằng bản cũ trên trang chơi.

```sh
git pull --ff-only origin main
node --test tests.mjs
python3 -m http.server 8080 --directory dist
```

Mở http://localhost:8080 bằng trình duyệt hiện đại. Các tài nguyên đã build trong `dist/` đủ để chơi. Dùng Node 22 trở lên. Xem README.md khi cần build lại WebAssembly hoặc Blender.

## Trải nghiệm cần giữ

- Game web 3D mobile-first tiếng Việt, màu tươi, mô hình Blender phong cách dễ thương. Minh sống cùng mèo Miso ở nông trại yên bình trên vách núi, bên dưới là zombie và người sinh tồn. Giữ nhịp chơi thư giãn, góc nhìn xoay và zoom mượt, hình sắc nét. Người chơi dùng máy mới.
- Ở góc camera mặc định, hướng 12 giờ là vách đá liền khối. Chân núi chỉ mở về hướng 9, 6 và 3 giờ. Có 174 zombie gần và xa, 5 trại có lều, bếp và người hoạt động.
- Giữ trồng trọt, vật nuôi ăn rồi mới sản xuất, hàng chờ chế biến tại các máy, thời tiết, ngày đêm, nội thất, ăn uống, nhật ký và các chế độ chơi. Minh đi tới cửa, mở cửa, bước vào nhà, ngồi ghế hồi sức, ngồi câu ở cầu gỗ. Cá thỉnh thoảng nhảy lên và tạo vòng nước.
- Đã bỏ tiếp tế hằng ngày, quà mỗi ngày và lúa mì miễn phí từ radio. Giữ trao đổi với Trạm 7. Người chơi chủ động chia sẻ đồ thật từ kho với các trại dưới núi.

## Luồng thả đồ đã chạy được

Chạm tời cạnh ghế gỗ hoặc chọn **Sinh hoạt → Thả đồ tiếp tế** hay **Kho đồ → Thả đồ tiếp tế**. Chọn từ 1 đến 6 món rồi thả. Trừ kho đúng một lần khi xác nhận. Chỉ có một thùng đang vận chuyển. Có thể gửi tiếp ngay sau khi chuyến trước xong, không cần sang ngày mới.

Minh ra tời, hạ thùng. Các trại cử người đi theo đường tránh phạm vi tuần tra của zombie. Loại hàng, khoảng cách, thời gian xuất phát và trại vừa được nhận ảnh hưởng kết quả. Người tới trước nhặt thùng, các nhóm quay về. Camera theo người mang thùng. Có thể bấm **Về vườn** để làm việc khác rồi mở lại tời. Nhật ký và trại ghi nhận hàng khi chuyến kết thúc.

## Mã cần đọc

- `dist/valley.js` quản lý địa hình, đường đi theo lưới, trại, zombie và tiến trình thùng. Trạng thái lưu ở `g.drop` lần lượt là `loading → lowering → approach → pickup → return → null`. Dữ liệu kết quả nằm trong `g.life.deliveries`, `lastCamp`, `rescued`, `lastCargo`. Đường đi tính sẵn theo vùng tuần tra. Chưa có AI truy đuổi động.
- `dist/world.js` dựng cảnh, điều khiển camera, di chuyển, cửa, ghế, cá và diễn hoạt dưới núi. `dist/gpu.js` là WebGL 2 tự viết. `engine.ts` và `dist/engine.wasm` dùng cho chọn đối tượng và chế độ dự phòng bằng CPU. Game không dùng Three.js.
- `dist/game.js` xử lý điều khiển, bảng chọn, chuyển cảnh và lưu. `dist/life.js` xử lý nhu cầu và nhật ký. `dist/farm.js` xử lý kho, sản xuất và nâng cấp bản lưu cũ. Giữ dữ liệu localStorage theo chế độ và cơ chế ngăn hai thẻ ghi đè nhau.
- `models.py` sinh `Village.blend`, `dist/models.json`, `dist/village.bin.gz`. Commit đồng bộ cả bốn tệp khi sửa mô hình. Không sửa riêng tệp nhị phân. Theo dõi giới hạn bộ nhớ mesh trong world.js và tests.mjs khi thêm tài nguyên.

## Kết quả kiểm tra và việc ưu tiên

1. Bộ 21 kiểm thử đã đạt trong quá trình phát triển, gồm 100 chuyến với lưu và tải lại ở từng chặng. Đã chơi thử trình duyệt ở màn hình lớn và khung 390 × 816. Trại Thông Xanh nhận táo và bánh, Bếp Lửa nhận cá vừa câu trong cùng ngày. Đã kiểm tra ghế, câu trượt và thành công, vào nhà, nhật ký và tồn kho.
2. Kiểm tra lại góc câu cá ở 390 × 816 sau khi dời cây thông trong commit game. Tinh chỉnh bàn tay ôm cần và tay quay tời. Bản trên GitHub dùng tư thế ngồi chung và tay quay cố định. Có thể tạo mesh angler từ thân không tay cộng chân ngồi, nối sleeve ở vai và tách crank khỏi winch trong models.py. Chỉnh tên Đỉnh An Yên trên màn hình hẹp nếu xuống dòng.
3. Chạy thử trên GPU thật và điện thoại thật. Chế độ CPU trên máy thử chậm khi xoay camera. Đã giảm độ phân giải tạm thời khi di chuyển ở chế độ CPU chậm và khôi phục sau khi dừng. Chưa đo FPS trên thiết bị người chơi. Kiểm tra tình huống rời ghế hoặc cầu câu rồi lập tức chọn hoạt động khác, thoát giữa chuyến, đổi chế độ và tải lại.
4. Chưa triển khai commit game mới lên [trang chơi riêng tư](https://lang-nang-farm.caringbookmark16.chatgpt.site). Khi tiếp tục, đồng bộ mã GitHub vào dự án Sites hiện có `appgprj_6b2f761902fc81919f14bc785f593b41`, giữ cấu hình và quyền riêng tư, chạy thử rồi cập nhật phiên bản. Không đưa tệp thử nghiệm check.html vào bản phát hành. Kiểm tra trạng thái triển khai trước khi báo đã cập nhật link chơi.
5. Sau mỗi mốc quan trọng, push tiến độ lên GitHub theo yêu cầu của người chơi, kiểm tra SHA trên main và cập nhật tệp này.
