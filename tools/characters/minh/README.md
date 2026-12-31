# Minh · Last Survival

![Minh nhìn nghiêng, chính diện và từ sau](Minh-views.png)

Mẫu 3D để xem cận cảnh. Minh đội mũ len cam, đeo khăn đỏ, mang ba lô và cầm bộ đàm.

- [Minh.glb](Minh.glb) gồm 9 phần, tổng cộng 76.703 tam giác. Đầu, thân, tay, chân, khăn, ba lô và bộ đàm có thể chỉnh riêng.
- [Minh.blend](Minh.blend) lưu cả cảnh chụp, đèn, máy ảnh và đế trưng bày.
- [Minh.png](Minh.png) là ảnh kết xuất từ góc ba phần tư.

Để dựng lại mẫu và hai ảnh với Blender 4.3.2, chạy lệnh sau từ thư mục gốc của kho mã. Các tệp mới được ghi vào một thư mục tạm, tách riêng khỏi bản gốc.

```sh
script="$PWD/tools/characters/minh/minh.py"
output="$(mktemp -d)" && cd "$output" && pwd &&
  blender --background --factory-startup --python-exit-code 1 --python "$script" -- final
```

Mẫu chưa có khung xương hay hoạt ảnh. Game trên điện thoại vẫn dùng nhân vật hiện tại. Thư mục này nằm ngoài gói ngoại tuyến.

[Kế hoạch tích hợp vào game trên điện thoại](../../../CHECKLIST.md#minh-3d)
