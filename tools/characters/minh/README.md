# Minh · Last Survival

![Minh nhìn nghiêng, chính diện và từ sau](Minh-views.png)

Minh theo chất mô hình đất sét thu nhỏ chụp cận. Mặt có mí, cánh mũi, môi và gò má. Tóc chải rãnh, mũ len đan nổi, áo quần có nếp gấp thật. Giữ mũ cam, khăn đỏ, áo xanh, ba lô và bộ đàm.

- [minh.py](minh.py) nặn bằng trường khoảng cách có dấu (numpy và OpenVDB kèm Blender), rồi dựng sân nhà, đèn và máy ảnh.
- [Minh.blend](Minh.blend), [Minh.glb](Minh.glb) (nén Draco), [Minh.png](Minh.png) và ảnh ba góc ở trên là kết quả của lệnh dựng.
- `dist/minh-cast.bin.gz` là 14 khối chi tiết cho WebGL, tải sau khung hình đầu. `sculptMinh` trong `dist/minh-view.js` thay từng khối, giữ nguyên khớp và tư thế. Chưa tải xong, tải lỗi hoặc chạy CPU thì dùng khối nhẹ trong `village.bin.gz`.
- Shader `sculpted` trong `dist/gpu.js` chỉ áp dụng cho khối `npcMinh*`.

Để dựng lại với Blender 4.3.2, chạy từ thư mục gốc. Tệp mới nằm trong thư mục tạm.

```sh
script="$PWD/tools/characters/minh/minh.py"
output="$(mktemp -d)" && cd "$output" && pwd &&
  blender --background --factory-startup --python-exit-code 1 --python "$script" -- final
```

Sau khi chép `Minh.blend` mới vào đây, xuất cả hai mức chi tiết và chân dung:

```sh
out=$(mktemp -d)
for mode in close mobile; do
  blender -b --factory-startup --python-exit-code 1 \
    -P tools/characters/minh/mobile.py -- dist "$out" $mode
done
cp "$out"/* dist/
blender -b --factory-startup --python-exit-code 1 -P tools/characters/minh/portrait.py -- dist
node tools/pwa.mjs && npm test
```

Các mục bên dưới là nhật ký của mẫu cũ trước khi nặn lại. Số đo và ảnh ở đó không mô tả mẫu hiện tại.

[Kế hoạch tích hợp vào game trên điện thoại](../../../CHECKLIST.md#minh-3d)


## Đối chiếu mẫu Blender với game

[![Mẫu Blender, bản cũ và hai góc sau khi chỉnh](studio.jpg)](studio.jpg)

Hai ảnh chính diện trong game chụp cùng vị trí ở 10:05 giờ Sa Pa, Chromium 141, 390×844. Để thấy rõ đường may, dùng camera kiểm thử ở 2,8 m. Drone trong game vẫn có giới hạn bay ban đầu. Mốc cũ là `f581a65`. Ánh sáng, bóng đổ và độ chi tiết của lưới trong game khác cảnh Cycles.

Lưới chuyển động lấy trực tiếp tọa độ đầu, áo và ba lô. Gốc cổ cao 1,30 m và đỉnh mũ cao 1,847 m trước khi áp dụng tỷ lệ của cảnh. Giữ riêng 48 gân mũ khi giảm lưới. Tay phải đi theo quai, tay trái vung ngược chân cùng bên. Bộ đàm hiển thị khi Minh điều khiển drone hoặc liên lạc, nhường tay cho tời. Vị trí bàn tay và đế giày được kiểm tra trong `tests.mjs`.

Để tạo lại ảnh hồ sơ từ cảnh gốc với Blender 4.3.2, chạy ở thư mục gốc dự án.

```sh
blender --background --factory-startup --python-exit-code 1 -P tools/characters/minh/portrait.py -- dist
node tools/pwa.mjs
```

## Thử chân dung riêng trước đây

Từ thư mục gốc, dùng Blender 4.3.2 và thư mục tạm. Dùng dữ liệu gốc của `d77c18f` để so sánh đúng mốc ban đầu. Không ghi vào bản Blender hoặc bản chơi.

```sh
work=$(mktemp -d)
git archive d77c18f dist | tar -xf - -C "$work"
cp -R "$work/dist" "$work/preview"
blender -t 2 --background --factory-startup --python-exit-code 1 \
  -P tools/characters/minh/mobile.py -- "$work/dist" "$work/preview" portrait
python3 -m http.server --directory "$work/preview" 8090
```

Dùng hồ sơ trình duyệt mới để tránh dùng lại bộ đệm PWA. Tại 10:05 ngày 01/01/2027 giờ Việt Nam, ảnh trên là bản gốc, ảnh dưới là bản thử. Mỗi hàng gồm màn hình dọc 390×844, ngang 740×380 và ảnh 192×192 do game dựng. Cả hai dùng Chromium 141.0.7390.0 trên Linux, cảm ứng mô phỏng, chất lượng 0, CPU, cùng điểm xuất phát. Đây là ảnh ở kích thước thật trước khi GitHub thu nhỏ.

[![Hồ sơ trước và sau](portrait.jpg)](portrait.jpg)

| Mốc | Đỉnh | Tam giác | farmer (byte) | Cả gói thô | Gzip | Còn trước Nhà chung |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| d77c18f | 4.108 | 7.860 | 96.456 | 4.273.224 | 2.266.231 | 1.240 |
| Thử riêng | 3.565 | 6.743 | 83.238 | 4.260.006 | 2.258.018 | 14.458 |

Chỉ lấy đầu, khăn, áo và ba lô. Đổi (X,Y,Z) thành (X,Z,−Y), phóng 1,98 lần và hạ 1,638 để giữ máy ảnh hồ sơ. Giảm lưới riêng theo vật liệu, giữ huy hiệu, mắt, má và nụ cười. Màu má lấy từ thuộc tính Blush, ánh sáng môi trường được tính sẵn trên từng đỉnh. Mỗi đỉnh 12 byte và mỗi tam giác 6 byte. Hai lần xuất độc lập cho tệp giống hệt nhau. Đã so điểm ảnh ấm, sách, Miso và suất ăn, không có khác biệt.

## Ghép chuyển động vào game

[![Drone, ba lô, tay và bộ đàm](movement.jpg)](movement.jpg)

Hàng trên là `d77c18f`, hàng dưới là bản ghép chuyển động đầu tiên. Bảng bên dưới ghi số liệu sau khi chỉnh theo Blender. Cùng máy mô phỏng, thời gian và điểm đứng như ảnh hồ sơ. Hai ảnh đầu dùng camera drone hạ tạm xuống 2,8 m trong phiên kiểm thử để nhìn rõ khớp. Giới hạn trong trò chơi vẫn từ 10 m đến 36 m. Hai ảnh cuối là tầm mắt Minh.

| Nguồn | Khối trong game | Đỉnh | Tam giác | Gắn vào |
| --- | --- | ---: | ---: | --- |
| Head | farmer | 3.972 | 7.234 | Cổ |
| Body và Scarf | torso | 1.080 | 2.012 | Áo và khăn theo thân |
| Pack | minhPack | 701 | 1.294 | Cùng gốc với áo khi đứng |
| Arm.R, Arm.L | sleeve | 84 | 164 | Vai tới khuỷu |
| Arm.R, Arm.L | minhCuff | 192 | 368 | Khuỷu tới cổ tay |
| Arm.R | minhGripR | 234 | 444 | Tay phải của Minh |
| Arm.L | minhGripL | 234 | 444 | Tay trái của Minh |
| Leg.R, Leg.L | minhThigh | 72 | 140 | Hông |
| Leg.R, Leg.L | minhShin | 144 | 280 | Gối |
| Leg.L dùng chung | minhBoot | 349 | 618 | Cổ chân, bỏ góc xoay tạo dáng |
| Hai chân gập | angler | 432 | 840 | Quần khi ngồi |
| Đôi giày | seated | 698 | 1.236 | Giày khi ngồi |
| Body | minhHem | 415 | 742 | Thay áo toàn thân khi nhìn xuống |
| Radio | minhRadio | 222 | 404 | Đưa về gốc máy, chỉ vẽ lúc dùng |

Hai ống tay và ống quần được dựng lại theo các đoạn khớp của game với màu vải trong Blender. Giữ bàn tay đã tách quai và máy. Tư thế đứng gồm 7.903 đỉnh và 14.568 tam giác tính cả hai bên và ba lô. Thêm bộ đàm là 14.972 tam giác. Ở góc nhìn thứ nhất, chỉ giữ chi tiết trong tầm mắt. Lính, Mai và người trên cáng vẫn dùng các phần cũ.

### Nhìn xuống áo và giày

[![Góc cúi trước và sau, lúc bước chân và hồ sơ](first-person.jpg)](first-person.jpg)

Áo góc nhìn thứ nhất giữ túi, cúc và nẹp từ thân áo gốc. Phần trên lùi về sau dưới tầm mắt. Khi cúi, hông dịch về sau và hạ thấp. Tính lại độ dài và góc đùi theo vị trí gối để bàn chân ở đúng vị trí như khi xem qua drone. Khi nhìn thẳng, bỏ vạt áo và hai chân khỏi danh sách vẽ. Dùng lại khuy đồng trên ống tay cả khi rửa bát, ăn, đọc sách và cầm bộ đàm.

### Xuất lại

Từ gốc kho với Blender 4.3.2, tái xuất riêng Minh để không thay đổi các khối khác. So sánh trước khi thay cả cặp tệp và chạy lại công cụ PWA.

```sh
out=$(mktemp -d)
blender -t 2 --background --factory-startup --python-exit-code 1 \
  -P tools/characters/minh/mobile.py -- dist "$out" mobile
cmp "$out/models.json" dist/models.json
cmp "$out/village.bin.gz" dist/village.bin.gz
```

Để dựng lại cả thư viện, chạy `blender -b -t 4 --factory-startup --python-exit-code 1 -P models.py` trong bản sao sạch. Lệnh lưu cảnh thư viện rồi mở nguồn Minh và ghép vào dữ liệu game. Lần kiểm tra cũ với 13 khối cho thấy dựng lại mọi vật thể từ nguồn làm 250 khối khác sai khác so với gói cũ. Với 14 khối hiện tại, đã kiểm tra xuất riêng lần hai bằng lệnh trên và đối chiếu từng byte của cả hai tệp. Bản phát hành dùng cách xuất riêng ở trên để giữ nguyên từng byte ngoài Minh.

Cả gói mới có 4.088.292 byte thô và 2.133.689 byte nén, còn 186.172 byte trước Nhà chung. Không tải GLB hoặc ảnh so sánh khi chơi.

### So bản lưu trước và sau

```sh
old=$(mktemp -d)
git archive d77c18f dist package.json | tar -xf - -C "$old"
node tools/characters/minh/compare-saves.mjs "$old"
```

Lệnh trên dùng năm bản lưu tạm tạo từ mã cũ ở cùng giờ. Mỗi bản được đọc lại ở giữa hoạt động và sau khi xử lý. So số vật phẩm khi thu hoạch, lượng thức ăn đã dùng, trạng thái ngủ, cá trong kho, điểm theo xe, đạn, pin và khẩu phần ở trạm. Chỉ chạy với mã nguồn cũ tin cậy. Thử nghiệm không đọc dữ liệu người chơi.

## Kiểm tra tầm mắt và hiệu năng

[![Đồng hồ, tời và bộ đàm trước và sau](hands.jpg)](hands.jpg)

Bên trái là trước khi sửa từng lỗi, bên phải là sau khi sửa. Ảnh trên giữ nguyên khung 740×380. Hàng dưới cắt cận tay quay và bộ đàm. Đã thử xoay dọc, ngang, vuốt, chụm hai ngón và điều khiển cần di chuyển trên ba khung 320×568, 390×844 và 740×380. Cảnh quay tời được gọi trong bộ thử. Việc tiếp tế vẫn tự động.

### Số đo mô phỏng ngày 01/01/2027

So sánh `d77c18f` với `12dae21` trên Chromium 141.0.7390.0, Linux, CPU, chất lượng 0, 390×844, 10:05 Sa Pa. Mỗi cảnh lấy 45 lần gọi hàm dựng sau khi bỏ bốn lần đầu. Riêng xe lấy 15 mẫu ở mỗi đoạn lên xe, giải vây và về trạm. Dùng cùng đường đi, đồng hồ mô phỏng và góc máy. Ghi thời gian dựng hình bằng performance.now, chưa tính thời gian chờ màn hình. Mũi tên chỉ từ bản cũ sang bản mới.

| Cảnh | Trung vị (ms) | Phân vị 95 (ms) | Lần vượt 100 ms | Số khung/giây quy đổi từ trung vị |
| --- | ---: | ---: | ---: | ---: |
| Đi ngoài sân, xoay và nâng bộ đàm | 71,5 → 74,2 | 89,4 → 96,3 | 1 → 1 | 14,0 → 13,5 |
| Drone bay vòng quanh Minh ở độ cao 10 m | 58,6 → 53,3 | 75,0 → 69,7 | 1 → 0 | 17,1 → 18,8 |
| Drone bay vòng quanh M1 | 30,3 → 30,4 | 37,1 → 38,9 | 0 → 0 | 33,0 → 32,9 |
| M1 và M6 giải vây, mỗi xe bốn người | 25,4 → 23,5 | 40,4 → 42,0 | 0 → 0 | 39,4 → 42,6 |

Trong lần đo ngắn này, thời gian dựng ngoài sân tăng 2,7 ms ở trung vị. Cần đo lại hành trình liên tục từ sân vào bếp trên điện thoại. Khi so hình ban ngày và ban đêm, WebGL2 dùng SwiftShader. Chưa có số đo Safari iPhone, Chrome Android hoặc GPU vật lý.

Trong một lượt thử PWA qua máy chủ cục bộ, bản cũ mở lần đầu sau 3,278 giây và mở ngoại tuyến sau 2,986 giây khi đã ngắt một lượt cập nhật. Sau khi tải lại đủ 157 tài nguyên, bản mới mở ngoại tuyến sau 3,621 giây và mất 2,549 giây ở lần mở kế tiếp. Các số này tính tới khi giao diện hiện ra và trình duyệt có quyền điều khiển qua service worker. Thời gian tải trên mạng di động còn phụ thuộc thiết bị và kết nối.
