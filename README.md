# Đỉnh An Yên · Fancy Farm

Minh, mèo Miso và chó Bắp sống trên một mỏm núi có vườn rau, chuồng trại, kho và hồ câu. 174 zombie lang thang dưới thung lũng. Vách đá giữ cho căn nhà an toàn suốt đêm. Người chơi có thể trồng trọt, nấu ăn và giúp những người sống sót ở trạm 7 mà không cần chiến đấu.

## Chạy bản có sẵn

Từ thư mục gốc, chạy lệnh sau rồi mở http://localhost:8080.

```sh
python3 -m http.server 8080 --directory dist
```

Có thể triển khai toàn bộ nội dung trong `dist/` lên máy chủ web tĩnh qua HTTPS. Game cần trình duyệt hiện đại hỗ trợ JavaScript module, WebAssembly và DecompressionStream. Mở HTML trực tiếp qua file:// có thể bị chặn tải module.

## Một ngày trên núi

- Đồng hồ lấy giờ thiết bị và hiển thị theo UTC+7 tại Sa Pa, Lào Cai. Mỗi giờ trong game dài đúng một giờ thật. Xuân từ tháng 2 đến 4, hạ từ 5 đến 7, thu từ 8 đến 10 và đông từ 11 đến tháng 1. Trò chơi ước tính bình minh và hoàng hôn theo ngày trong năm. Chạm đồng hồ để xem. Mưa, nắng, mây và sương mù được mô phỏng theo ngày, giờ và mùa, không cần kết nối dịch vụ thời tiết.
- Chạm đường đất hoặc sàn gỗ để Minh đi tới. Kéo để xoay và nghiêng, chụm hai ngón để thu phóng, dùng hai ngón để di chuyển. Trên máy tính có thể cuộn, kéo bằng chuột phải, dùng phím trái, phải, cộng, trừ. Chạm la bàn để đặt lại góc nhìn.
- Chạm ảnh Minh để xem độ no, sức lực và niềm vui. Minh vẫn đói dần khi bạn vắng mặt. Chọn **Sinh hoạt → Đi ngủ → Đi ngủ** hoặc chạm giường. Ngủ hồi 12,5% sức lực mỗi giờ và kéo dài đến khi bấm **Thức dậy**, kể cả lúc đầy sức. Bấm **Dừng**, **Rời bàn** hoặc **Đứng dậy** để kết thúc sinh hoạt khác. Các động tác lặp lại chỉ sử dụng một phần nguyên liệu mỗi lượt.
- Chọn liềm để thu hoạch, chạm ô trống để gieo hoặc chọn dụng cụ làm nhiều ô cùng lúc. Mỗi ô cho ba nông sản. Giọt nước báo đất khô. Chọn bình tưới hoặc chờ mưa. Đất giữ ẩm 24 giờ sau khi tưới hoặc sau mưa. Khi khô, cây tạm ngừng lớn và giữ nguyên tiến độ. Chạm cây để xem thời gian đủ ẩm còn thiếu. Táo ra quả mới sau 24 giờ.

| Cây | Số ngày thật khi đủ ẩm |
| --- | ---: |
| Lúa mì | 2 |
| Cà rốt | 3 |
| Bắp cải | 4 |
| Cà chua | 5 |
| Dâu tây | 6 |
| Bí ngô | 7 |

- Cho gà ăn 2 lúa mì và bò ăn 2 cà rốt để bắt đầu một đợt 24 giờ. Mỗi đợt cho 3 trứng từ đàn gà và 2 bình sữa từ bò, gấp đôi sau khi nâng cấp. Chạm **Nhặt trứng** hoặc **Vắt sữa**, đợi Minh thực hiện thao tác tại chuồng rồi bấm **Cất trứng** hoặc **Cất sữa**. Nếu bấm **Dừng** trước khi cất, sản phẩm vẫn ở chuồng. Vườn mới có sẵn một đợt để thử.
- Chạm nhà mái đỏ hoặc **Vào nhà** để chuyển sang phòng mở mái. Trên núi có cối xay bột, trong nhà có lò nướng, máy trộn và nồi nấu. Các máy chạy độc lập với 11 công thức, mỗi máy xếp tối đa hai món. Nguyên liệu bị trừ khi đặt món. Máy tiếp tục chạy khi Minh ngừng thao tác. Nhận thành phẩm vào kho rồi chọn **Dùng bữa**. Sau khi ăn, chạm bồn rửa để rửa bát.
- **Sinh hoạt** mở các lựa chọn như xoa đầu chó Bắp, cho mèo Miso ăn cá, gom củi, nhóm lửa, pha cà phê sữa, đọc sách hay nghe bản tin. Tới Trạm 7 đổi đồ trong kho lấy thực phẩm và dùng củi để nâng cấp.
- Chọn **Sinh hoạt → Thả đồ tiếp tế** để chia sẻ 1–6 món với 5 trại. Minh quay tời để hạ thùng. Bấm **Về vườn** để tiếp tục làm việc, chạm tời để theo dõi người mang thùng về hoặc xem lời cảm ơn trong nhật ký. **Bản đồ** đưa camera đến từng trại, suối, rừng và vực sâu.
- Chạm ghế gỗ để hóng mát và cầu gỗ để câu cá. Đợi phao chìm rồi bấm **Giật cần**. Mỗi lần thành công thêm một cá hồ vào kho. Bấm **Thả lại** để câu tiếp hoặc **Đứng dậy** để làm việc khác.

## Lưu và mở lại

Ba vườn lưu riêng trong localStorage trên trình duyệt hiện tại. Game tính bù thời gian đã trôi qua khi mở lại, kể cả mưa từng giờ, tăng trưởng, chế biến, vật nuôi, tiếp tế và chỉ số sinh tồn. Game dùng đồng hồ máy, nên đổi giờ hệ thống có thể ảnh hưởng kết quả. Mỗi lần chơi nên dùng một thẻ. Bản lưu không tự chuyển giữa các địa chỉ web, trình duyệt hay thiết bị.

## Phát triển

- `dist/rig.js` tính vị trí khớp tay, cán cần, dây câu và tay quay theo thời gian. Khi chỉnh mô hình trong Blender, giữ các điểm nối khớp với toạ độ trong tệp này và kiểm tra lại bằng `node --test tests.mjs`.
- `dist/farm.js` quản lý vụ mùa, chăn nuôi, trao đổi và máy chế biến. `dist/climate.js` tính lịch, ánh sáng và thời tiết. `dist/life.js` quản lý bữa ăn, nhu cầu, sinh hoạt và nhật ký. `dist/valley.js` quản lý thùng tiếp tế, các trại và đường đi. `dist/game.js` xử lý điều khiển, lưu tiến độ và các màn hình. `dist/ambience.js` tạo hiệu ứng môi trường bằng Web Audio sau lần chạm đầu tiên.
- `dist/world.js` dựng địa hình, chọn đối tượng và tìm đường trên lưới. `dist/gpu.js` dùng WebGL 2, instancing và bản đồ bóng. Bộ vẽ WebAssembly trong `engine.ts` xử lý chọn đối tượng và dự phòng khi thiếu WebGL 2. Tốc độ khung hình phụ thuộc thiết bị, đặc biệt ở chế độ tương thích.
- Dùng Node.js 22 trở lên. Chạy `npm ci` và `npm run build` để biên dịch lại WebAssembly. Chạy `npm test` để kiểm tra trạng thái, dữ liệu mô hình, bộ vẽ và các vùng tương tác. Kiểm thử WebGL tự động dùng giao diện mô phỏng, cần kiểm tra thêm trên GPU thật.
- Mở `Village.blend` bằng Blender 4.3 để xem thư viện mesh có màu đỉnh. Chỉnh `models.py` rồi chạy `blender -b -t 4 --python-exit-code 1 -P models.py` từ thư mục gốc để tạo lại `Village.blend`, `dist/models.json` và `dist/village.bin.gz`. Sao lưu trước nếu từng chỉnh tệp Blender bằng tay.
- Biểu tượng vẽ riêng cho trò chơi. Phông Nunito kèm giấy phép OFL trong `dist/OFL.txt`.
