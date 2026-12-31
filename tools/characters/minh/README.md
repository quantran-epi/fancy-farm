# Minh trên điện thoại

## Thử chân dung riêng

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
