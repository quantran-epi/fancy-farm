# Đỉnh An Yên · Điểm tiếp tục ngày 26/12/2026

## Bắt đầu phiên mới

Lấy nhánh `main` mới nhất từ [quantran-epi/fancy-farm](https://github.com/quantran-epi/fancy-farm). [Bản game bf93852](https://github.com/quantran-epi/fancy-farm/commit/bf9385283f5354ab7f3c64062343db68375c760d) bổ sung chuyển động khi câu cá và quay tời trên nền [bản tiếp tế 677a8d9](https://github.com/quantran-epi/fancy-farm/commit/677a8d95f50b21176fcc4066d723aebc1af0cc75). Dùng GitHub làm nguồn mã chính. Có thể có commit tài liệu sau bản game.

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
- `dist/rig.js` tính vị trí khuỷu tay và bàn tay theo điểm nắm. Khi câu, hai tay bám vào cùng một cán cần. Dây nối từ đầu cần tới phao trong cả năm trạng thái. Khi tiếp tế, `hoistPose` lấy góc tay quay và chiều dài dây từ chặng và thời gian của thùng, kể cả khi tải lại. Dùng đúng hệ trục trong `models.py` khi thay điểm nắm.
- `dist/world.js` dựng cảnh, điều khiển camera, di chuyển, cửa, ghế, cá và diễn hoạt dưới núi. `dist/gpu.js` là WebGL 2 tự viết. `engine.ts` và `dist/engine.wasm` dùng cho chọn đối tượng và chế độ dự phòng bằng CPU. Game không dùng Three.js.
- `dist/game.js` xử lý điều khiển, bảng chọn, chuyển cảnh và lưu. `dist/life.js` xử lý nhu cầu và nhật ký. `dist/farm.js` xử lý kho, sản xuất và nâng cấp bản lưu cũ. Giữ dữ liệu localStorage theo chế độ và cơ chế ngăn hai thẻ ghi đè nhau.
- `models.py` sinh `Village.blend`, `dist/models.json`, `dist/village.bin.gz`. Commit đồng bộ cả bốn tệp khi sửa mô hình. Không sửa riêng tệp nhị phân. Theo dõi giới hạn bộ nhớ mesh trong world.js và tests.mjs khi thêm tài nguyên.

## Đã hoàn thành ngày 26/12/2026

- Tạo lại cả bộ mô hình bằng Blender 4.3.2. Tư thế `angler` có chân ngồi và tay tách rời. Tay quay `crank` nằm phía Minh đứng. Camera lấy cận cảnh lúc quay tời rồi theo thùng xuống núi. Mô hình giải nén chiếm 3.016.320 byte trước khi cộng offset 65.536 byte, giới hạn hiện tại là 3.240.000 byte.
- Chỉnh góc máy để phao nằm trong vùng nước thoáng. Đã thử trên trình duyệt ở 390 × 816, xem tên game trên một dòng ở chiều rộng 320, 360 và 390 px, thử khung ngang 1040 × 680.
- Kiểm tra câu trượt, thả lại, câu thành công, rời cầu ra ghế, rời ghế đi tới tời và vào nhà. Đã tải lại khi đang đi ra tời và khi trại mang thùng về, chuyển sang Tự do giữa lúc hạ thùng rồi về Trên núi. Ba chuyến trong ngày ghi nhận Dốc Đỏ, Đồi Xa và Bếp Lửa, mỗi chuyến trừ kho một lần.
- `node --test tests.mjs` đạt 24/24, gồm 100 chuyến tiếp tế, đổi chế độ ở từng chặng, các điểm nối trên cần và tay quay, chuyển hoạt động và khôi phục tư thế. Bộ kiểm thử WebGL dùng mô phỏng. Trình duyệt thử nghiệm dùng bộ vẽ CPU.

## Trang chơi và việc tiếp theo

1. Đã phát hành riêng tư bản game `bf93852` trên Sites với tên **Đỉnh An Yên • Fancy Farm**. Lần phát hành này đã trả về `succeeded`. Tìm đúng dự án theo tên trong danh sách Sites của chủ sở hữu, kiểm tra quyền và phiên bản trước khi cập nhật. Giữ URL riêng tư ngoài repo công khai. Dự án Làng Nắng trước đây không tìm thấy trong tài khoản triển khai và không bị sửa. Dữ liệu localStorage không tự chuyển giữa hai địa chỉ.
2. Ưu tiên kiểm tra trên điện thoại và GPU thật. Chưa đo FPS trên thiết bị người chơi. Thử xoay, chụm để zoom khi chờ cá, hạ thùng và bám theo người mang thùng. Đo riêng WebGL 2 và chế độ CPU, đặc biệt lúc thay đổi góc máy.
3. Sau mỗi mốc, chạy kiểm thử, đẩy tiến độ lên GitHub và xác nhận SHA trên `main`. Đồng bộ bản game đã kiểm tra vào Sites, giữ cấu hình và quyền riêng tư, loại trang thử nghiệm khỏi `dist/`. Kiểm tra kết quả triển khai và cập nhật tệp này.
