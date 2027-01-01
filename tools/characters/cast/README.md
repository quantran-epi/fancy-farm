# Nhân vật trong thung lũng

![Mai, Tâm và Kiên trong cùng cảnh trước và sau](home.jpg)

Mỗi cột là cùng một vị trí trước và sau khi thay mô hình. Cảnh để so sánh dùng Chromium, lấy riêng từng người trong sân, cùng giờ và hướng nhìn. Trong game họ vẫn ở đúng vị trí theo lịch.

## Dựng lại bằng Blender 4.3.2

Chạy từ gốc kho. Có thể thay `dist` bằng một thư mục tạm có sẵn để xem trước. Mỗi lệnh dựng lại lưới và chân dung từ cùng tọa độ. Tệp nguồn Python tạo hình trực tiếp trong Blender.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/home.py -- dist
node tools/pwa.mjs
npm test
```

## Kiểm tra khi sửa

- Bộ xương nhìn theo +Z, trục Y hướng lên. Gốc của đầu ở 1,408 m, khớp vai ở 1,088 m trước khi nhân tỷ lệ. Dùng lại hình học bàn tay, quần và giày của Minh. Bàn tay làm việc theo đích gốc của dụng cụ. Tay rảnh đánh ngược chân.
- `dressCast` trả về danh sách vẽ riêng. Danh sách gốc còn dùng cho va chạm, ví dụ khi Mai đi trong bếp. Đầu và mắt tách nhau để có thể chớp mắt. Tư thế ngồi hạ thân trên theo ghế.
- Khi một mét của mô hình chiếm hơn 43 pixel CSS trong tầm mắt hoặc drone, dùng bản chi tiết. Khi xa hoặc thiếu gói, giữ mẫu nhẹ. Kiểm tra cả hai phía của ngưỡng khi đổi camera.
- Mỗi khối có 12 byte mỗi đỉnh, 6 byte mỗi tam giác. WebGL tải từng khối khi cần. CPU chép một khối vào cuối vùng tạm, kiểm tra đủ chỗ cho đỉnh đã chiếu trước khi cài cả gói. Giữ nguyên vùng đệm sân, nhà chung và bản đồ. Thử với cả hai bộ dựng hình và khi mất mạng.
