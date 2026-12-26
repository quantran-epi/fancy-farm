# Làng Nắng · Fancy Farm

Game quản lý nông trại 3D cho trình duyệt. Dữ liệu và tiến độ được lưu trên thiết bị bằng localStorage. Không cần tài khoản trong game hoặc máy chủ cơ sở dữ liệu.

## Chạy bản có sẵn

Từ thư mục gốc chạy lệnh sau, rồi mở http://localhost:8080.

```sh
python3 -m http.server 8080 --directory dist
```

Có thể triển khai toàn bộ nội dung trong `dist/` trên máy chủ web tĩnh qua HTTPS. Game dùng JavaScript module, WebAssembly và DecompressionStream nên cần trình duyệt hiện đại. Mở file HTML trực tiếp qua file:// có thể bị chặn tải module.

## Chơi

- Chạm một ô đã chín để thu, sau đó chạm ô trống để gieo. Chạm dụng cụ để dùng thao tác hàng loạt. Tưới hoặc chờ mưa để giảm 48% thời gian còn lại.
- Chạm chuồng hoặc vật nuôi để thu trứng và sữa. Lúa mì dùng nuôi gà, cà rốt dùng nuôi bò. Biểu tượng trên chuồng cho biết con vật cần ăn, đang sản xuất hay có thể thu sản phẩm.
- Chạm cối xay để làm bột. Vào Bản đồ rồi chọn Xưởng chế biến để tới lò nướng, máy trộn và nồi nấu. Mỗi máy có hàng đợi hai món và chạy độc lập. Nguyên liệu bị trừ khi đặt món. Bấm biểu tượng thành phẩm để nhận vào kho.
- Chạm hòm thư để giao đơn, cây táo để hái hoặc mặt sông để câu. Kéo cần khi vạch đỏ nằm trong vùng xanh.
- Mở Xây dựng để thêm ô ruộng, quầy bán, nhà vườn, trại nuôi hoặc cối xay. Công trình có vị trí định sẵn.
- Hoạt động mở các khu chức năng và ba chế độ. Làng quê là chế độ quản lý. Tự do cho phép xây và gieo miễn phí. Hội mùa tính điểm trong 180 giây thực, kể cả lúc chuyển sang chế độ khác.
- Kéo một ngón để xoay và nghiêng. Dùng hai ngón để thu phóng và dịch chuyển. Chuột hỗ trợ kéo, cuộn và kéo bằng nút phải. Bàn phím hỗ trợ phím trái, phải, cộng, trừ và Escape. Chạm la bàn để đặt lại góc nhìn.
- Chạm đồng hồ để chọn giờ thiết bị, giờ làng tăng tốc hay một buổi cố định. Thời tiết được mô phỏng trong game.
- Tiến độ riêng cho từng chế độ, lưu tại trình duyệt hiện tại. Giữ một thẻ chơi chính để tránh ghi đè giữa các thẻ. Không đồng bộ lên đám mây.

## Phát triển

Trên máy hỗ trợ WebGL 2, game dùng GPU để vẽ mô hình theo nhóm, lưu bản đồ bóng đổ và làm mượt camera theo thời gian. Cài đặt có ba mức chất lượng ảnh. Chuyển động camera không làm thay đổi độ phân giải. Nếu không có WebGL 2, game dùng bộ vẽ WebAssembly và Canvas 2D. Ở chế độ tương thích này, tốc độ xoay có thể giảm khi có nhiều vật thể.

Ba tệp `dist/farm.js`, `dist/world.js` và `dist/game.js` lần lượt chứa logic kinh tế, dựng cảnh 3D và điều khiển giao diện. `engine.ts` là bộ vẽ tam giác có bộ đệm độ sâu, bản đồ bóng và bộ nhớ đệm cảnh tĩnh.

- Node.js 22 hoặc mới hơn. Chạy `npm ci` rồi `npm run build` để biên dịch lại WebAssembly. Chạy `npm test` để kiểm tra logic, mô hình và kết xuất.
- Mở `Village.blend` bằng Blender 4.3 để xem thư viện mô hình. Đây là tệp nguồn dựng hình, mỗi mô hình là một mesh có màu đỉnh.
- Để tạo lại thư viện từ quy tắc hình học, chỉnh `models.py` và chạy `blender -b -t 4 -P models.py` tại thư mục gốc. Lệnh này tạo lại `Village.blend`, `dist/models.json` và `dist/village.bin.gz`. Sao lưu chỉnh sửa bằng tay trước khi tạo lại.
- Biểu tượng vẽ riêng cho trò chơi, phông Nunito kèm giấy phép OFL trong `dist/OFL.txt`.
