# Điểm dừng các gói việc · 02/01/2027

Bản game đang chạy trên Pages là `be54e89`. Chưa gói nào dưới đây lên `main`. Yêu cầu và các bước chi tiết từng gói nằm ở `PLAN.md`. Đọc cả hai tệp và `AGENTS.md` trước khi làm.

## Ai làm gì

| Gói | Trạng thái | Nơi lưu | Người làm tiếp |
| --- | --- | --- | --- |
| A. 2 trại mẫu | Dở. Trại 2 đã có hình, trại 0 chưa xem lại | nhánh `wip/trai-mau` (752e9d8) | phiên mới |
| B. Nước | Dở. Có hình và dòng chảy, chưa có hiệu ứng | nhánh `wip/nuoc` (d1c9063) | phiên mới |
| E1. Đồi trên mỏm đá | Mới chụp ảnh gốc, chưa sửa mã | không có mã cần giữ | phiên mới |
| D. Trạm M4, M7 | Chờ bộ đồ vật của gói A | chưa có | phiên mới |
| E2, E3. Sân, vườn, vật nuôi, nhà cửa | Chờ người chơi duyệt E1 | chưa có | phiên mới |
| F. Rút gọn tính năng | Agent Haiku đang chạy chặng 1, chưa sửa tệp nào lúc ghi | worktree `agent-a6e15508001c8fa30` | phiên cũ giữ |

Hai nhánh `wip/` chỉ nằm trong kho git trên máy này, chưa đẩy lên GitHub. Ba agent Sonnet (A, B, E1) đã dừng theo lệnh người chơi.

## Ranh giới tệp để không đụng gói F

**Chỉ gói F được sửa:** `dist/index.html`, `game.js`, `crew-orders.js`, `crew.js`, `crew-board.js`, `intercom.js`, `cookbook.js`, `chef.js`, `steward.js`, `mess.js`, `household.js`, `electric-panel.js`, `drone-panel.js`, `field-panel.js`, `front-panel.js`, `rescue-panel.js`, `errands.js`, `operations.js`, và CSS giao diện.

**Chỉ phiên mới được sửa:** `dist/gpu.js`, `landscape.js`, `river.js`, `marine.js`, `foliage.js`, `valley-cpu.js`, `camp-*.js`, `settlements.js`, `territories.js`, `scouts.js`, `front-scene.js`, `defense.js`, `watch-scene.js`, `outpost-scene.js`, `outpost-sites.js`, `yard-plan.js`, `wildlife.js`, thư mục `tools/`, mọi tệp `.bin.gz` và `.webp`.

**Tệp chung:**

| Tệp | Phiên mới | Gói F |
| --- | --- | --- |
| `dist/world.js` | Đặt vật thể (dòng 441 đến 451, 505 đến 650), nạp gói mẫu (3081 đến 3170), sương thác (2640 đến 2660), vòng vẽ trại (1960 đến 2035) | Hàm camera, góc nhìn, chạm và tương tác |
| `tests.mjs` | Thêm test ngay cạnh test cùng chủ đề đang có | Thêm test ở cuối tệp, xóa test của tính năng bị bỏ |
| `dist/offline.js` | Không ghép tay. Luôn chạy lại `node tools/pwa.mjs` | Như bên trái |
| `README.md` | Chỉ thêm nguồn mẫu 3D và ảnh bề mặt | Phần tính năng, ở chặng 2 |
| `AGENTS.md` | Không sửa | Chặng 2 |
| `CHECKPOINT.md`, `CHECKLIST.md`, `PLAN.md` | Chỉ sửa mục của gói mình | Chỉ sửa mục F |

Số dòng tính theo bản `be54e89`. Không định dạng lại hay sắp xếp lại mã trong tệp chung.

Ở chặng 2, gói F cần `dist/pickup.js` và `dist/boats.js` cho chuyến thị sát. Phiên mới không sửa hai tệp này. Muốn đổi dáng xe của trạm thì đợi gói F lên `main`.

Nếu một gói cần tệp của bên kia, dừng phần đó và ghi vào đây, không tự sửa.

## Cách làm việc của phiên mới

1. Không làm trực tiếp trên cây chính: ở đó đang còn bản chưa commit của gói A, nội dung giống `wip/trai-mau`. Mỗi gói một worktree:
   - Trại: `git worktree add ../ff-trai wip/trai-mau`
   - Nước: worktree `.claude/worktrees/agent-af3ff614dec91b961`, `git switch wip/nuoc`
   - Đồi: `git worktree add ../ff-doi -b wip/doi main`
2. Cổng: 8791 trại, 8792 nước, 8794 đồi, 8796 trạm. Gói F dùng 8795. Cổng 8793 phục vụ bản cũ, đừng dùng. Máy chủ cũ có thể vẫn chạy, kiểm tra thư mục nó phục vụ trước khi chụp.
3. Trước khi lên `main`: `git fetch`, đưa nhánh lên `origin/main` mới nhất, chạy `node tools/pwa.mjs`, `npm test`, `git diff --check`. Không đẩy đè.
4. Trại mẫu, trạm mẫu và đồi phải được người chơi duyệt ảnh trước khi lên `main`.
5. Chỉ kiểm tra bằng Chrome headless, hồ sơ tạm, dữ liệu giả. Không mở phần riêng tư trong trình duyệt. Không đụng bản lưu thật, `.claude/` hay `feat-vast-valley-landscape.patch`.

## Quyết định của người chơi

- Trại: duyệt ý tưởng 10 trại, "làm cho thật như ảnh", làm 1 đến 2 trại mẫu để duyệt trước. Đang làm trại 0 (bếp trường học) và trại 2 (băng xưởng xe). Tám nhóm kia giữ nguyên.
- Mẫu người hiện tại giữ nguyên, không sửa.
- Trạm của Minh: duyệt bảng 7 địa hình, làm mẫu M4 và M7 trước.
- Đồi: duyệt hướng "pháo đài trên mỏm đá", làm đợt 1, người chơi duyệt rồi mới làm đợt 2.
- Chó, mèo và đàn vật nuôi đổi sang mẫu thật, sau khi đợt 1 của đồi được duyệt.
- Nước sông, hồ, thác hiện tại bị chê giả.
- Tính năng (gói F): Minh chỉ còn drone, danh sách đàn em, bộ đàm nghe báo cáo, gọi món và bưng món, Kiên. Mọi việc khác ra lệnh cho Kiên. Giữ việc riêng của Minh. Chỉ xem nơi xa bằng drone hoặc đi tận nơi.

## Gói A: 2 trại mẫu

**Đã có**
- `dist/camp-yards.js`: bộ dựng hình và mặt bằng. `dist/camp-life.js`: xếp mỗi người một chỗ, đi theo lối, ngủ đêm.
- `tools/camp.py` xuất `dist/camp.bin.gz` (492 KB) và `dist/camp.webp` (918 KB), tổng 1,41 MB, dưới mức 3 MB. Mẫu và ảnh bề mặt tải từ Poly Haven (CC0), bản 1k. Tên từng mẫu nằm trong `tools/camp.py`, tệp gốc ở `/tmp/ff/campwork/downloads`.
- `dist/gpu.js`: mảng ảnh thứ ba `yard`, hàm `salvage` chọn bề mặt, `setCamps`, `uKind` từ 7 trở lên dành cho hai trại, ánh lửa ban đêm.
- Đã nối vào `camp-cast.js`, `settlements.js`, `territories.js`, `scouts.js`, `world.js`.

**Nhìn từ ảnh mới nhất của trại 2** (`/tmp/ff/campwork/v12.png`)
- Đạt: tường tôn gỉ cao quá đầu, dây thép gai, hai chòi có lính, xe buýt bọc gỗ, mái bạt.
- Chưa đạt: nền đất đỏ cam quá đậm. Xe hỏng và mái bạt còn khối phẳng xanh xám. Đèn lồng xanh vàng kiểu đồ chơi. Khoảng 7 người vẫn dồn quanh bàn thợ, nhiều người cùng cầm một kiểu thùng gỗ. Cột thép quá xanh.

**Còn lại**
1. `npm test` có 2 test hỏng:
   - "camp boundaries, terrain, gates, jobs and map agree on five different footprints": báo `Bếp Lửa on sloped ground`, một điểm trên viền trại 0 nằm trên đất dốc. Kiểm tra viền mới trong `dist/territories.js`.
   - "With every sculpted pack loaded, the overview draws people, walkers and lamps at each zoom": chưa tìm nguyên nhân.
2. Sửa các điểm chưa đạt ở trên, chụp và xem trại 0.
3. Chụp đủ 5 ảnh mỗi trại theo mục A0, kể cả 21 giờ, kèm ảnh trước và sau.
4. Thêm test ở mục A6 cho hai trại, ghi nguồn mẫu vào README, đo khung hình, kiểm tra bản không WebGL.
5. Gửi ảnh để người chơi duyệt.

## Gói B: nước

**Đã tìm ra**
- Sông quanh đồi Minh và biển dùng `seaTiles`, sông ngoài dùng dải `ribbon`. Cả hai đi vào nhánh `uKind==1` trong `dist/gpu.js`. Ao và suối trong sân dùng shader mặt đất.
- Lỗi nhìn thấy: gợn là các vệt song song, vệt nắng cháy thành mảng trắng, đáy hồ nhạt, thác là tấm trắng phẳng, chân thác là vòng bọt đa giác.

**Đã có trong `dist/landscape.js`**
- Mỗi đỉnh nước mang vận tốc ngang và độ gần bờ (`flow`) thay cho pháp tuyến phẳng. Giá trị bờ âm đánh dấu màn thác.
- Sông chia 13 điểm ngang, chậm ở bờ, rẽ quanh đá. Hồ có độ sâu liền mạch. Hàm mới `tidalWater`, `waterColor`.

**Còn lại**
1. Chưa sửa `dist/gpu.js`: shader chưa đọc `flow`, nên nhánh này chưa dùng được một mình. Làm B2 và B3 trong kế hoạch.
2. Sương chân thác trong `dist/world.js`, màu cho bản CPU, đo khung hình.
3. `npm test` đạt 509 trên 510. Test hỏng là danh sách tệp ngoại tuyến, vì chưa chạy `node tools/pwa.mjs`.
4. Ảnh gốc ngày, hoàng hôn, đêm: `/tmp/ff/waterwork/before*.jpg`.

Gói A và B cùng sửa `dist/gpu.js`: A thêm `uKind` từ 7 và mảng ảnh, B chỉ nên sửa nhánh `uKind==1` và dữ liệu đỉnh của nước. Ghép B trước, A sau.

## Gói E1: đồi trên mỏm đá

- Mới chụp 9 ảnh gốc ở `/tmp/ff/fortwork/before/`, tải vài ảnh tham khảo, và xuất thử gói tường khi chưa sửa.
- Gói xuất thử không trùng gói trong kho sau khi giải nén. Chưa rõ vì sao. So từng lưới trước khi thay gói, vì cùng tệp chứa cả nhà, chuồng và bếp.
- Chưa sửa `tools/fort.py`. Bắt đầu từ E1.0 và E1.1 trong `PLAN.md`.

## Gói F: rút gọn tính năng

- Chặng 1: F4, F5, F2 (chưa có thị sát), F6, F1. Chặng 2: F3, F7, F8, F9, chỉ giao sau khi duyệt diff và ảnh chặng 1.
- Khi duyệt, soát kỹ: bản lưu cũ vẫn mở, chuyến đang chạy vẫn hoàn tất, làm thịt chỉ sau xác nhận và đúng một con, lối vào việc riêng của Minh còn nguyên.

## Tệp tạm

Công cụ chụp, ảnh và mẫu tải về nằm trong `/tmp/ff`, sẽ mất khi máy dọn thư mục tạm. Bản sao tệp dở lúc 12:39 ở `/tmp/ff/backup-1239`.
