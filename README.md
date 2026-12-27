# Đỉnh An Yên · Fancy Farm

[Theo dõi tiến độ trong CHECKLIST.md](CHECKLIST.md)

Minh, mèo Miso và chó Bắp sống trên một mỏm núi có vườn rau, chuồng trại, kho và hồ câu. 174 zombie lang thang dưới thung lũng. Vách đá giữ cho căn nhà an toàn suốt đêm. Người chơi có thể trồng trọt, nấu ăn và giúp những người sống sót ở năm trại mà không cần chiến đấu.

## Canh gác và radio

- Chạm khiên **Canh gác** để ngắm zombie, hoặc chạm cảnh báo **Đột nhập!** để theo dõi nhóm Khăn Đỏ. Vòng đỏ đánh dấu kẻ leo núi, vòng xanh đánh dấu zombie. Chạm vào vòng để bắn. Minh không thể bắn người trong trại. Dùng **Đổi góc** để tìm nhóm zombie khác. Zombie mới thay vị trí trống sau 5 phút.
- Mỗi vườn có 1 súng và 12 viên đạn ban đầu. Súng dự phòng giảm thời gian chờ giữa hai phát từ 0,56 xuống 0,28 giây. Tại tời, chọn **Tặng**, **Đổi đạn** (2 viên mỗi món) hoặc **Đổi súng** (4 món lấy 1 súng và 4 viên, mỗi món thêm lấy 2 viên). Thùng xanh đi lên mang đồ trao đổi. Đồ được cộng khi thùng lên đỉnh.
- Nhóm Khăn Đỏ tấn công theo đợt 2–3 tên. Cả 7 hướng leo đều có bẫy tự động. Kẻ mắc bẫy sẽ rơi xuống và bị zombie ăn thịt dưới chân vách. Minh có thể tiếp tục làm việc hoặc ngủ. Sau mỗi đợt, nhật ký ghi lại kết quả.
- Mở **Bản đồ → Xem vòng bẫy** để xem 45 bẫy nối kín quanh khu đất, kể cả sau nhà. Chạm chấm xanh để xem từng bẫy. Chấm cam báo có kẻ đang leo. Dây tời đi giữa hai bẫy.
- Chọn **Sinh hoạt → Radio** hoặc **Bản đồ → Xem → Gọi radio**. Mỗi trại có câu chuyện, đề nghị trao đổi và lời nhờ giúp riêng. Hai đề nghị thay đổi lúc 0 giờ Việt Nam, mỗi đề nghị hoàn thành một lần mỗi ngày. Chỉ trại đã hẹn cử người ra nhận hàng. Chuyến đang đi giữ nguyên giao kèo qua nửa đêm và khi tải lại. Đọc hồi âm trong nhật ký hoặc gọi lại để nghe phần tiếp theo.

| Trại | Liên lạc | Việc của nhóm |
| --- | --- | --- |
| Bếp Lửa | 88,2 MHz · Cô Mận | Nấu ăn cho học trò, tìm thầy giáo thất lạc |
| Thông Xanh | 90,5 MHz · Anh Lâm | Giữ nguồn nước và tìm người lạc trong rừng |
| Dốc Đỏ | 93,1 MHz · Chị Vy | Sửa cầu và máy phát điện |
| Sương Mai | 96,4 MHz · Bác sĩ Hà | Chăm sóc bệnh nhân ở trạm xá dã chiến |
| Đồi Xa | 101,7 MHz · Tuấn | Nối sóng để tìm người thân |

## GitHub Pages

[Chơi trên GitHub Pages](https://quantran-epi.github.io/fancy-farm/). GitHub Pages lấy thư mục gốc của nhánh `main`. Trang gốc chuyển tới `./dist/` để trò chơi tải đúng tài nguyên theo đường dẫn tương đối. Cấu hình Jekyll loại trừ tài liệu, công cụ phát triển và tệp Blender. Khi thay đổi trò chơi, chạy `npm test`, kiểm tra các tệp đã build trong `dist/` rồi đẩy thay đổi lên `main`. Xem kết quả tại [Actions](https://github.com/quantran-epi/fancy-farm/actions).

## Chạy bản có sẵn

Từ thư mục gốc, chạy lệnh sau rồi mở http://localhost:8080.

```sh
python3 -m http.server 8080 --directory dist
```

Có thể triển khai toàn bộ nội dung trong `dist/` lên máy chủ web tĩnh qua HTTPS. Game cần trình duyệt hiện đại hỗ trợ JavaScript module, WebAssembly và DecompressionStream. Mở HTML trực tiếp qua file:// có thể bị chặn tải module.

## Điều khiển trên điện thoại

- Chạm **Sinh hoạt** để chọn một trong 18 hoạt động. Miso, Bắp và Radio ở hàng đầu. Vuốt tiêu đề bảng xuống để đóng, bấm mũi tên để quay lại khi mở bảng con.
- Chạm ô trống và chọn hạt để gieo đúng ô đó. Muốn gieo cả vườn, chọn **Gieo hạt**, chọn loại cây rồi **Gieo hết**. Chọn **Tưới cây → Tưới tất cả** để tưới những ô khô. Minh đi lần lượt từng ô, kể cả sau khi tải lại giữa chừng.
- Mở **Kho đồ** để xem số lượng từng món, nấu ăn hoặc dùng bữa. Các vườn đã nâng cấp kho, vườn hoặc chuồng được hoàn lại củi khi chuyển sang bản mới. Tốc độ máy chế biến và quan hệ với năm trại vẫn được giữ.

## Một ngày trên núi

- Đồng hồ lấy giờ thiết bị và hiển thị theo UTC+7 tại Sa Pa, Lào Cai. Mỗi giờ trong game dài đúng một giờ thật. Xuân từ tháng 2 đến 4, hạ từ 5 đến 7, thu từ 8 đến 10 và đông từ 11 đến tháng 1. Trò chơi ước tính bình minh và hoàng hôn theo ngày trong năm. Chạm đồng hồ để xem. Mưa, nắng, mây và sương mù được mô phỏng theo ngày, giờ và mùa, không cần kết nối dịch vụ thời tiết.
- Chạm đường đất hoặc sàn gỗ để Minh đi tới. Kéo để xoay và nghiêng, chụm hai ngón để thu phóng, dùng hai ngón để di chuyển. Trên máy tính có thể cuộn, kéo bằng chuột phải, dùng phím trái, phải, cộng, trừ. Chạm la bàn để đặt lại góc nhìn.
- Chạm ảnh Minh để xem độ no, sức lực và niềm vui. Minh vẫn đói dần khi bạn vắng mặt. Chọn **Sinh hoạt → Đi ngủ → Đi ngủ** hoặc chạm giường. Ngủ hồi 12,5% sức lực mỗi giờ và kéo dài đến khi bấm **Thức dậy**, kể cả lúc đầy sức. Bấm **Dừng**, **Rời bàn** hoặc **Đứng dậy** để kết thúc các sinh hoạt kéo dài như đọc sách hay dùng bữa. Các động tác lặp lại chỉ sử dụng một phần nguyên liệu mỗi lượt.
- Vườn có 12 ô. Chạm ô trống để chọn hạt riêng từng ô. Bấm **Thu hết** trên thanh dụng cụ hoặc trong hồ sơ Minh để Minh tự đi lần lượt qua các luống chín. Mỗi ô cho ba nông sản, cất ngay sau khi hái. Số trên liềm báo số ô chín. Những ô cũ vượt quá 12 được hoàn củi và trả nông sản một lần. Gieo, tưới, hái táo và cho ăn cũng tự kết thúc. Giọt nước báo đất khô. Chọn bình tưới hoặc chờ mưa. Đất giữ ẩm 24 giờ sau khi tưới hoặc sau mưa. Khi khô, cây tạm ngừng lớn và giữ nguyên tiến độ. Chạm cây để xem thời gian đủ ẩm còn thiếu. Táo ra quả mới sau 24 giờ.

| Cây | Thời gian thật khi đủ ẩm |
| --- | ---: |
| Dưa leo | 6 giờ |
| Nấm hương | 12 giờ |
| Ớt chuông | 18 giờ |
| Ngô ngọt | 1 ngày |
| Lúa mì | 2 ngày |
| Khoai tây | 2 ngày |
| Dưa hấu | 3 ngày |
| Cà rốt | 3 ngày |
| Bắp cải | 4 ngày |
| Cà chua | 5 ngày |
| Dâu tây | 6 ngày |
| Bí ngô | 7 ngày |

- Cho gà ăn 2 lúa mì và bò ăn 2 cà rốt để bắt đầu một đợt 24 giờ. Máng chỉ đầy khi Minh đã đến chuồng và rải thức ăn. Mỗi đợt cho 3 trứng từ đàn gà và 2 bình sữa từ bò. Chạm **Nhặt trứng** hoặc **Vắt sữa**, đợi Minh thực hiện thao tác tại chuồng rồi bấm **Cất trứng** hoặc **Cất sữa**. Nếu bấm **Dừng** trước khi cất, sản phẩm vẫn ở chuồng. Vườn mới có sẵn một đợt để thử.
- Chạm nhà mái đỏ hoặc **Vào nhà** để chuyển sang phòng mở mái. Trên núi có cối xay bột, trong nhà có lò nướng, máy trộn và nồi nấu. Các máy chạy độc lập với 25 công thức (bột mì và 24 món ăn, thức uống). Mỗi máy xếp tối đa hai món. Món đủ nguyên liệu hiện trước cùng thời gian chế biến và số điểm hồi no. Khi Minh đến máy và cho nguyên liệu vào, kho mới trừ nguyên liệu và máy mới nhận món. Máy tiếp tục chạy khi Minh ngừng thao tác. Nhận thành phẩm vào kho rồi chọn **Dùng bữa**. Sau khi ăn, chạm bồn rửa để rửa bát.
- Chạm Miso để vờn len hoặc nhảy bắt lông vũ, chạm Bắp để bắt tay, tung bóng hoặc xoay vòng. Cả hai đều chơi được trong nhà và ngoài vườn. Lượt đầu của mỗi trò trong ngày tăng một điểm thân thiết và hồi niềm vui. Chơi lại tùy thích rồi bấm **Chơi xong**.
- **Sinh hoạt** mở các lựa chọn như xoa đầu chó Bắp, cho mèo Miso ăn cá, gom củi, nhóm lửa, pha cà phê sữa, đọc sách hay gọi các trại. Có thể dùng 6 củi để tăng gấp đôi tốc độ máy trong bếp.
- Chọn **Sinh hoạt → Tiếp tế** để chia sẻ 1–6 món với 5 trại. Minh quay tời để hạ thùng. Bấm **Về vườn** để tiếp tục làm việc, chạm tời để theo dõi người mang thùng về hoặc xem lời cảm ơn trong nhật ký. **Bản đồ** đưa camera đến từng trại, suối, rừng và vực sâu.
- Chạm ghế gỗ để hóng mát và cầu gỗ để câu cá. Đợi phao chìm rồi bấm **Giật cần**. Mỗi lần thành công thêm một cá hồ vào kho. Bấm **Thả lại** để câu tiếp hoặc **Đứng dậy** để làm việc khác.

## Lưu và mở lại

Ba vườn lưu riêng trong localStorage trên trình duyệt hiện tại. Game tính bù thời gian đã trôi qua khi mở lại, kể cả mưa từng giờ, tăng trưởng, chế biến, vật nuôi, tiếp tế và chỉ số sinh tồn. Game dùng đồng hồ máy, nên đổi giờ hệ thống có thể ảnh hưởng kết quả. Mỗi lần chơi nên dùng một thẻ. Bản lưu không tự chuyển giữa các địa chỉ web, trình duyệt hay thiết bị.

## Phát triển

- `dist/work.js` ghi lại lệnh của người chơi và áp dụng kết quả sau khi Minh tới nơi và thực hiện động tác.
- `dist/defense.js` quản lý đổi ca, bẫy, tấn công, đạn và zombie. `dist/radio.js` quản lý liên lạc, câu chuyện và đề nghị riêng của năm trại.
- `dist/rig.js` tính vị trí khớp tay, cán cần, dây câu và tay quay theo thời gian. Khi chỉnh mô hình trong Blender, giữ các điểm nối khớp với toạ độ trong tệp này và kiểm tra lại bằng `node --test tests.mjs`.
- `dist/farm.js` quản lý vụ mùa, chăn nuôi, trao đổi và máy chế biến. `dist/climate.js` tính lịch, ánh sáng và thời tiết. `dist/life.js` quản lý bữa ăn, nhu cầu, sinh hoạt và nhật ký. `dist/valley.js` quản lý thùng tiếp tế, các trại và đường đi. `dist/game.js` xử lý điều khiển, lưu tiến độ và các màn hình. `dist/ambience.js` tạo hiệu ứng môi trường bằng Web Audio sau lần chạm đầu tiên.
- `dist/world.js` dựng địa hình, chọn đối tượng và tìm đường trên lưới. `dist/gpu.js` dùng WebGL 2, instancing và bản đồ bóng. Bộ vẽ WebAssembly trong `engine.ts` xử lý chọn đối tượng và dự phòng khi thiếu WebGL 2. Tốc độ khung hình phụ thuộc thiết bị, đặc biệt ở chế độ tương thích.
- Dùng Node.js 22 trở lên. Chạy `npm ci` và `npm run build` để biên dịch lại WebAssembly. Chạy `npm test` để kiểm tra trạng thái, dữ liệu mô hình, bộ vẽ và các vùng tương tác. Kiểm thử WebGL tự động dùng giao diện mô phỏng, cần kiểm tra thêm trên GPU thật.
- Mở `Village.blend` bằng Blender 4.3 để xem thư viện mesh có màu đỉnh. Chỉnh `models.py` rồi chạy `blender -b -t 4 --python-exit-code 1 -P models.py` từ thư mục gốc để tạo lại `Village.blend`, `dist/models.json` và `dist/village.bin.gz`. Sao lưu trước nếu từng chỉnh tệp Blender bằng tay.
- Biểu tượng vẽ riêng cho trò chơi. Phông Nunito kèm giấy phép OFL trong `dist/OFL.txt`.
