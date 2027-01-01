# Nhân vật trong thung lũng

![Mai, Tâm và Kiên trong cùng cảnh trước và sau](home.jpg)

Mỗi cột là cùng một vị trí trước và sau khi thay mô hình. Cảnh để so sánh dùng Chromium, lấy riêng từng người trong sân, cùng giờ và hướng nhìn. Trong game họ vẫn ở đúng vị trí theo lịch.

## Các góc nhìn trong game

![Mắt Minh, chòi, toàn cảnh và drone](views.jpg)

Bản nhẹ được rút gọn từ chính mô hình Blender mới. Dựng lại sau bốn gói bên dưới, trong cùng thư mục với `models.json` và `village.bin.gz`.

## Drone trong game

![Trạm M1, gia đình, băng nhóm và zombie ở bờ sông](drone.jpg)

Bốn cảnh trên bản đồ lấy từ camera drone ở cùng mức phóng 1,34×, WebGL2 trong Chromium dọc 390×844. Mẫu nhẹ hiện trước khi tải xong các gói chi tiết. Gói nhẹ có sẵn mắt và bàn tay riêng.

## Dựng lại bằng Blender 4.3.2

Chạy từ gốc kho. Có thể thay `dist` bằng một thư mục tạm có sẵn để xem trước. Ba nhóm đầu dựng lại lưới và chân dung từ cùng tọa độ. Nhóm cuối chỉ có lưới. Tệp nguồn Python tạo hình trực tiếp trong Blender.

```sh
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/home.py -- dist
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/clay.py -- dist final
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/gear.py -- dist final
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/guards.py -- dist
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/crew.py -- dist final
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/valley.py -- dist
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/hazards.py -- dist
blender -b --factory-startup --python-exit-code 1 -P tools/characters/cast/range.py -- dist
node tools/pwa.mjs
npm test
```

`home.py` ghi mẫu dự phòng và chân dung cũ. Chạy `clay.py` sau đó để lấy lại chân dung đất sét. Muốn xem nhanh một người: `clay.py -- look Tam` ghi `look.png` vào thư mục đang đứng.

`guards.py` ghi mẫu dự phòng và chân dung cũ của đội gác. Chạy `crew.py` sau đó để lấy mười hai người đất sét và chân dung mới. `crew.py -- look 0 4` chỉ nặn hai người và ghi `crew.png`. Kiểu mũ, màu da và màu khăn trong hai tệp phải khớp nhau, để mặt không đổi khi lại gần.

`gear.py` nặn đồ cầm tay: đèn pin, bao súng, đai dắt chó, súng, dây đeo, ống nhòm, sổ trực, bút chì, xô, bình tưới, thìa, sách. Mỗi món dùng lại gốc tọa độ và điểm cầm của lưới cũ trong `village.bin.gz`. `gear.py -- look` ghi `gear.png`.

`folk.py` nặn trạm trưởng, người năm nhóm, Khăn Đỏ và zombie, xuất `folk-cast.bin.gz` và `foes-cast.bin.gz`. Thêm tên (`Vy`, `M0`, `R3`, `Z1`, `Leather`) để nặn riêng. `folk.py -- look` ghi `folk.png`, thêm `back` để xem mặt lưng. Khi đổi màu da của một khuôn mặt, sửa cả bảng `palms` trong `dist/cast.js`.

`pets.py` nặn Bắp, Miso và chó tuần, xuất `pets-cast.bin.gz`. Khối `HoundNeck` nằm dọc trục +x, gốc ở vai và dài 0,217 m tới khớp đầu; `clayCast` tự xoay và kéo theo đầu. Khi sửa khớp vai (.28, .60), sửa cả `hound` trong `watch-scene.js`. `pets.py -- look` ghi `pets.png`.

## Kiểm tra khi sửa

- Bộ xương nhìn theo +Z, trục Y hướng lên. Gốc của đầu ở 1,408 m, khớp vai ở 1,088 m trước khi nhân tỷ lệ. Dùng lại hình học bàn tay, quần và giày của Minh. Bàn tay làm việc theo đích gốc của dụng cụ. Tay rảnh đánh ngược chân.
- Đồ đeo lưng và súng trước ngực đi theo thân trong `worn`, kể cả lúc cúi và xoay. Đồ cầm tay giữ tọa độ của bàn tay. Khi đổi điểm cầm, sửa cả lưới trong `gear.py` lẫn đích tay trong `rig.js`, rồi chạy bài kiểm tra 'Slung rifles ride on the torso…'.
- `dressCast` trả về danh sách vẽ riêng. Danh sách gốc còn dùng cho va chạm, ví dụ khi Mai đi trong bếp. Đầu và mắt tách nhau để có thể chớp mắt. Tư thế ngồi hạ thân trên theo ghế.
- Khi một mét của mô hình chiếm hơn 43 pixel CSS trong tầm mắt hoặc drone, dùng bản chi tiết. Khi xa hoặc thiếu gói, giữ mẫu nhẹ. Kiểm tra cả hai phía của ngưỡng khi đổi camera.
- Mỗi khối có 12 byte mỗi đỉnh, 6 byte mỗi tam giác. WebGL tải từng khối khi cần. CPU chép một khối vào cuối vùng tạm, kiểm tra đủ chỗ cho đỉnh đã chiếu trước khi cài cả gói. Giữ nguyên vùng đệm sân, nhà chung và bản đồ. Thử với cả hai bộ dựng hình và khi mất mạng.

## Lính gác và đội tuần chó

![Sáu người thuộc hai ca](watch.jpg)

Chỉ số bản ghi 0–5 và 8–13 là người trực và người thay. Hai vị trí 6 và 7 thuộc Kiên và Tâm. Không dùng số chòi để chọn gương mặt. Mũ, kính, râu và tai nghe theo từng người. Khi đi ngủ, dùng đầu nằm không đội mũ, mắt nhắm.

## Trạm gác và năm nhóm bên ngoài

![Hai trạm trưởng và người thuộc cả năm nhóm](valley.jpg)

Bảy trạm trưởng có đầu riêng theo thứ tự M1 đến M7. Người của trạm và cư dân năm nhóm lấy mũ tóc, trang phục, trang bị và tỉ lệ ngay từ hồ sơ người đó. Một số người trong toán đông dùng chung mẫu. Khi chèo thuyền, tay vẫn nhắm đúng tọa độ của mái chèo.

## Khăn Đỏ và zombie

![Bảy kiểu đột nhập và ba kiểu zombie](hazards.jpg)

Mỗi bộ đồ đi theo cùng người từ khi vượt sông đến lúc leo dây. Trong hình là dáng đi trên cạn. Zombie có tay vươn và mắt đục cố định. Gói này chỉ dựng mô hình vì không có hồ sơ chân dung của kẻ đột nhập.
