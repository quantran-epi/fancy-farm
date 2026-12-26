# Đỉnh An Yên · Fancy Farm

Minh và mèo Miso sống trên một mỏm núi có vườn rau, chuồng trại, kho và hồ câu. 174 zombie lang thang dưới thung lũng. Vách đá giữ cho căn nhà an toàn suốt đêm. Người chơi có thể trồng trọt, nấu ăn và giúp những người sống sót ở trạm 7 mà không cần chiến đấu.

## Chạy bản có sẵn

Từ thư mục gốc, chạy lệnh sau rồi mở http://localhost:8080.

```sh
python3 -m http.server 8080 --directory dist
```

Có thể triển khai toàn bộ nội dung trong `dist/` lên máy chủ web tĩnh qua HTTPS. Game cần trình duyệt hiện đại hỗ trợ JavaScript module, WebAssembly và DecompressionStream. Mở HTML trực tiếp qua file:// có thể bị chặn tải module.

## Một ngày trên núi

- Chạm đường đất hoặc sàn gỗ để Minh đi tới. Kéo để xoay và nghiêng, chụm hai ngón để thu phóng, dùng hai ngón để di chuyển. Trên máy tính có thể cuộn, kéo bằng chuột phải, dùng phím trái, phải, cộng, trừ. Chạm la bàn để đặt lại góc nhìn.
- Chạm rau chín để thu, chạm ô đất trống để gieo. Chọn dụng cụ để làm nhiều ô cùng lúc. Tưới nước hoặc chờ mưa để rút ngắn 48% thời gian trồng còn lại.
- Gà ăn lúa mì và cho trứng, bò ăn cà rốt và cho sữa. Nhãn tại chuồng hiển thị thức ăn, thời gian chờ và sản lượng. Khi chuồng đã có sản phẩm, cần thu trước khi cho ăn tiếp.
- Chạm nhà mái đỏ hoặc **Vào nhà** để chuyển sang phòng mở mái. Chạm đồ đạc để tương tác. Trên núi có cối xay bột, trong nhà có lò nướng, máy trộn và nồi nấu. Các máy chạy độc lập với 11 công thức, mỗi máy xếp tối đa hai món. Nguyên liệu bị trừ khi đặt món. Nhận thành phẩm vào kho rồi chọn **Dùng bữa**.
- **Sinh hoạt** mở các hoạt động như hái táo, câu cá, cho Miso ăn, nhóm lửa, pha cà phê sữa, đọc sách, nghe bản tin qua radio, rửa bát, chợp mắt và ngủ đến 06:30. Có thể ẩn giao diện để ngắm cảnh. Chạm ảnh Minh để xem độ no, sức lực, niềm vui và thưởng kinh nghiệm.
- Chọn **Sinh hoạt → Thả đồ tiếp tế** để chia sẻ 1–6 món với 5 trại. Minh quay tời để hạ thùng. Bấm **Về vườn** để tiếp tục làm việc, chạm tời để theo dõi người mang thùng về hoặc xem lời cảm ơn trong nhật ký.
- Chạm ghế gỗ để hóng mát và cầu gỗ để câu cá. Đợi phao chìm rồi bấm **Giật cần**. Mỗi lần thành công thêm một cá hồ vào kho. Bấm **Thả lại** để câu tiếp hoặc **Đứng dậy** để làm việc khác.
- Đồng hồ trên núi chạy một phút mỗi giây chơi. Giờ thiết bị và các buổi cố định chỉ đổi ánh sáng và giờ hiển thị. Thời tiết được mô phỏng. Vào cài đặt để đổi âm thanh, chất lượng hình ảnh hoặc chế độ. Chế độ chính không giới hạn thời gian. Tự do miễn phí trồng và nâng cấp. Thu hoạch nhanh là thử thách 180 giây thực.
- Tiến độ lưu riêng cho mỗi chế độ qua localStorage trên trình duyệt hiện tại. Bản lưu Làng Nắng được bổ sung nhật ký và thông tin sinh hoạt khi mở. Khi đóng trang, cây, vật nuôi và máy vẫn tiến triển, còn các nhu cầu của Minh tạm dừng. Chơi trong một thẻ để tránh xung đột. Dữ liệu không đồng bộ giữa thiết bị.

## Phát triển

- `dist/rig.js` tính vị trí khớp tay, cán cần, dây câu và tay quay theo thời gian. Khi chỉnh mô hình trong Blender, giữ các điểm nối khớp với toạ độ trong tệp này và kiểm tra lại bằng `node --test tests.mjs`.
- `dist/farm.js` quản lý vụ mùa, chăn nuôi và kinh tế. `dist/life.js` quản lý bữa ăn, nhu cầu, sinh hoạt và nhật ký. `dist/valley.js` quản lý thùng tiếp tế, các trại và đường đi. `dist/game.js` xử lý điều khiển, lưu tiến độ và các màn hình. `dist/ambience.js` tạo hiệu ứng môi trường bằng Web Audio sau lần chạm đầu tiên.
- `dist/world.js` dựng địa hình, chọn đối tượng và tìm đường trên lưới. `dist/gpu.js` dùng WebGL 2, instancing và bản đồ bóng. Bộ vẽ WebAssembly trong `engine.ts` xử lý chọn đối tượng và dự phòng khi thiếu WebGL 2. Tốc độ khung hình phụ thuộc thiết bị, đặc biệt ở chế độ tương thích.
- Dùng Node.js 22 trở lên. Chạy `npm ci` và `npm run build` để biên dịch lại WebAssembly. Chạy `npm test` để kiểm tra trạng thái, dữ liệu mô hình, bộ vẽ và các vùng tương tác. Kiểm thử WebGL tự động dùng giao diện mô phỏng, cần kiểm tra thêm trên GPU thật.
- Mở `Village.blend` bằng Blender 4.3 để xem thư viện mesh có màu đỉnh. Chỉnh `models.py` rồi chạy `blender -b -t 4 --python-exit-code 1 -P models.py` từ thư mục gốc để tạo lại `Village.blend`, `dist/models.json` và `dist/village.bin.gz`. Sao lưu trước nếu từng chỉnh tệp Blender bằng tay.
- Biểu tượng vẽ riêng cho trò chơi. Phông Nunito kèm giấy phép OFL trong `dist/OFL.txt`.
