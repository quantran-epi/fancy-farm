# Điểm dừng các gói việc · 02/01/2027

## Ưu tiên đồi chính · 02/01/2027 · đọc trước

Chỉ có một đồi của Minh. Các số trong tên commit cũ là thứ tự đợt sửa, không phải địa điểm. Người chơi duyệt hướng quân đội như M4/M7 và muốn đẩy ngay sau mỗi mốc. Phối cảnh là tham khảo, không phải ảnh trong app. Đã đẩy M1 `98de4f6`, M2 `e883cd4`, M3 `323a282`. M4 và M7 có sẵn. M5 `2ded766` và M6 đã xong trên main. Thị sát F3 giữ riêng, chưa ghép.

Đã viết kế hoạch ở đầu [PLAN.md](PLAN.md). Giữ sân trên mỏm đá, phối vật liệu M4 và M7, không tạo trạm mới. Mỗi bước cập nhật ba tệp tiến độ và đẩy lên `main`.

- **Hiên nhà Minh và đường lát đá** `a571efa`. Hiên nhà Minh đã có tường ốp đá, bàn bản đồ, bộ đàm và thùng dã chiến. Mái có khoảng hở cho thang. Sân thượng bỏ bạt sọc. Đường lát đá xám, đèn bọc thép, hàng rào gỗ và cổng chuồng cùng tông. Thêm test cửa và thang. Đạt 527/527 bài kiểm thử. Gói Blender 1.656.377 byte.

- **Nhà chung, bếp và kho** `2dade26`. Nhà chung có ba lô, giá đồ và mái tôn tối. Bếp có quầy chia suất. Kho có màn ngụy trang, thùng quân nhu và lối trượt cửa thông thoáng. Nhà nông cụ giữ đồng hồ và thay mái. Thêm kiểm tra khoảng hở cửa. Đạt 528/528 bài kiểm thử. Gói Blender 1.734.015 byte.

- **Sân tăng gia và bờ ao** `8769728`. Sân tăng gia đã có 12 giàn quay về mép sau, viền gỗ và đá, bàn dụng cụ và bờ ao. Thêm kiểm tra đất trồng, chỗ đứng khi thu hoạch, lối câu và vùng của guồng nước. Không thay đổi logic sinh hoạt hoặc vật nuôi. Đạt 529/529 bài kiểm thử. Gói Blender 1.784.120 byte.

**Bước kế tiếp** Kiểm tra sinh hoạt và góc nhìn ngay trên đồi này. Bản máy hiện tại thiếu Chrome. Đã dựng riêng các mô hình đồi và bảy trạm bằng OpenGL ES. Còn kiểm tra ngày, đêm, chuyển động, chạm trên điện thoại và đo thời gian khung hình. Mẫu vật nuôi giữ nguyên. Nếu chưa có máy phù hợp, giữ mục này mở và tiếp tục F3 theo chỉ dẫn bên dưới. Xem các lệnh ở đầu PLAN.md.

## Năm trạm sau hai mẫu đã duyệt · 02/01/2027

Người chơi đã duyệt M4 và M7 trong game và yêu cầu làm các trạm còn lại trước. Tiếp tục từ `main` sau `b6e9c33`. Không ghép lại các nhánh trạm mẫu, đồi hoặc bến thuyền. Mỗi mốc chạy `node tools/pwa.mjs`, `node tools/guide.mjs --check`, `npm test` và `git diff --check`. Bài kiểm tra hình học dùng cả lưới dự phòng và lưới đủ vật dụng, gồm chỗ đứng, đường ra xe, cổng, hai ô đỗ, nòng súng và mặt nền.

Các mốc đã đẩy
- **M1**. Tường đập, ba cửa van, sàn kỹ thuật, đường ống và thước mực nước phía hồ. Dùng biển số cho cả bảy trạm. Mỗi cặp lưới trạm và đồ vật có lớp bóng riêng, đèn bàn theo đúng phía phòng trực. Chỉ M7 có vệt phù sa. Kiểm thử 526/526.
- **M2**. Đồn rừng có tường gỗ chồng trên chân đá, mái dốc, lưới ngụy trang, gỗ dự trữ và kho phía sau. Dời thanh chống lưới để giữ lối cổng rộng 2 m. Kiểm thử 526/526.
- **M3**. Tường đá khối, cần trục giàn có đối trọng, cáp và móc treo trên bãi đá. Nhà trực có mái tôn trên dầm thép. Kiểm thử 526/526.
- **M5**. Đầu cầu gỗ có khung giằng chéo, cổng liên kết bằng dầm, máy tời và gỗ thay mặt cầu. Nâng dây giằng khỏi lối lính gác. Không thêm cầu hoặc đổi tuyến đường. Kiểm thử 529/529.
- **M6**. Đài quan sát có ăng-ten parabol, cột đo gió và bệ đá. Cả bảy trạm dùng chung cách dựng lưới dự phòng và lưới chi tiết, giữ lối ra xe và góc bắn. Kiểm thử 529/529.

Còn kiểm tra hình trong game. Giữ đường đi `fromWork` khi ghép F3, không đưa lại các hàm dựng trạm cũ. Các bàn giao cũ bên dưới chỉ dùng để tra cứu lịch sử và chỉ dẫn ghép F3.

Giữ nhánh thị sát `goi/thi-sat` riêng. Khi tiếp tục F3, giữ `fromWork` và các vị trí làm việc mới ở tất cả trạm. Trước khi xác nhận hình trên điện thoại, dùng drone kiểm tra ban ngày và đêm. Máy làm trạm lần này không có tệp thực thi Chromium.

## Bàn giao trước khi duyệt · 02/01/2027

Mục này thay các bảng trạng thái cũ. Bắt đầu từ `origin/main`, không ghép lại nhà thuyền hoặc hai trạm. Đã push theo yêu cầu người chơi. Không còn phiên phụ hay khóa tệp. Không phụ thuộc vào worktree, ảnh, script hay thư mục tạm trên máy cũ.

### Đã có trên main

- **d60906f** nhà thuyền chân đồi hai lính. Đèn Sân vườn của Minh điều khiển đèn bến. Đã xem cùng góc qua Chrome lúc trưa và ban đêm bật/tắt. 525/525, Pages khớp 10/10 tệp. Đã kiểm tra hình học các hướng đột nhập 1, 6 và tuyến thuyền 0. Ảnh thử hai đợt đột nhập chưa bắt được người đang bơi, cần chụp lại lúc vừa áp sát trước khi gác bắn hạ. Không nới ngưỡng khoảng cách hay đổi lịch bắn.
- **7dd7e7b** yêu cầu F3 nguyên văn và 5 tiêu chí bắt buộc ở mục dưới. Người chơi muốn chứng kiến trọn hành trình qua mắt Minh.
- **4999f5f** ghép `goi/tram-m4-m7` 2bfc1d8 vào main theo lệnh “cứ ghép 2 trạm vào main, sẽ duyệt trên app deploy”. Đã chạy 526/526 test trên cây mã và bộ test y hệt bản ghép. Đã đối chiếu GitHub Pages, 6/6 tệp thay đổi khớp từng byte với 4999f5f. Người chơi xem hai mẫu bằng drone trên https://quantran-epi.github.io/fancy-farm/dist/ . Trạm M4 tựa vách đá, M7 ven sông. Đã gửi ảnh và đã ghép để duyệt trên app, đã được duyệt sau đó.
- Nhánh `goi/nha-thuyen` cũ không chứa các sửa sau kiểm thử. **Không** lấy đè mã bến trong main. `dist/offline.js` luôn tạo lại.

### Tiếp tục F3 sau các trạm · chưa có nút đi thị sát trên main

Nhánh **`goi/thi-sat` 17a5303** đã lưu phần logic. Dựa trên 7dd7e7b cùng bản nháp c3f03a6. **527/527** khi chưa có hai trạm mẫu. Không cộng dồn số test giữa các nhánh. Mã 3D và giao diện F3 chưa hoàn thành. Chưa xác nhận một chuyến chơi được trên app.

1. Kéo main, lấy nhánh trên. Tạo worktree mới từ main, ghép thử bằng `git merge --no-commit --no-ff origin/goi/thi-sat`. Khi xung đột, giữ bản bàn giao mới của main, giữ test M4/M7 và hai test Inspection cuối tests.mjs. Chạy `node tools/pwa.mjs` và stage lại offline.js. Không sửa tay hash. Chạy `node --test --test-name-pattern=Inspection tests.mjs` rồi cả `npm test`. Nếu không có thay đổi khác dự kiến 528 test trước khi thêm test giao diện.
2. `dist/errands.js` dùng `g.guard.inspection`, `inspectionBlock`, `startInspection`, `inspectionPose`, `inspectionTruck`, `cabPoint`, `inStation`, `inspectionAction`, `settleInspection`. Có 10 chặng yard → lower → rope → boat → trail → wait → board → truck → gate → station. Mốc giờ tuyệt đối tính bằng mili giây. Hạ thang 3,6 giây trước đoạn leo và lên thuyền 14,8 giây. Đợi xe 5,2 giây để nhìn thấy xe tới. Xe chạy theo stationRoute, tài xế lấy từ bases[source].squad[0]. Hai người đi cùng Kiên lấy từ ca nghỉ đủ dài, không lấy người trực. Xe bận cứu viện phải hiện giờ về. Đã chặn điều trùng xe trong rescue.js và operations.js, giữ người đi cùng qua watch.js, xử lý bù khi đóng game qua steward.js và settleErrand. Hai test mới kiểm 7 tuyến cả hai chiều, nạp lại, liên tục vị trí ở ranh giới, xe chính và hỗ trợ, không bỏ qua, cộng số chuyến đúng một lần khi xe về đỗ.
3. `dist/game.js` thêm nút Đi thị sát vào kienMenu. Bảng riêng chọn M1–M7, báo lý do khi bận, qua travel(false) để ra sân nếu ở trong nhà, kiểm tra lại khi bắt đầu. Truyền tọa độ thật từ hero và pathAcross đảo chiều, không dùng đường mặc định khi chơi. Hiện thanh hành trình, giữ góc nhìn khi đóng bảng, khôi phục khi vào app. Nút Về nhà chỉ bắt đầu lượt về, **không có nút nhảy chặng**. Chặn Escape, thao tác khác và tab cũ phá hành trình. Mốc tự về hiện là 180 giây sau khi đến theo nháp, cần phân biệt đóng lâu với chơi chủ động. Lưu vị trí sân và hướng nhìn khi rời app.
4. `dist/world.js`, `minh-view.js`, `eyes.js` dùng mắt Minh từ cùng một mẫu thời gian với mô hình, quay đầu tự do, tay nắm từng bậc qua reach. Thêm trạng thái lower trong privateBoat ở boats.js, **không** để thang mở khi không sử dụng. Kiên chèo, hai lính di chuyển cùng đoàn. Không để trùng người ở nhà, thuyền hay xe. Đừng dùng camera ngoài hoặc thay cảnh bằng chữ. Kiểm tra độ cao mắt khi đổi phương tiện. Tránh trễ hình do placeCrowd và afar.step khi chụp ảnh hoặc chuyển hướng.
5. `dist/pickup.js` cabin hiện có khối kín và kính đục. Cần cabin nhìn xuyên từ ghế, vô lăng và người lái thật trong xe từ lúc tới đón, đủ chỗ cho đoàn. `dist/outpost-scene.js` dùng duy nhất một xe đúng trạm, bỏ bản sao tài xế tại readyUnit, mở cổng theo đoàn, đưa trạm trưởng ra đón, báo cáo dựa trên dữ liệu trạm. Giữ fromWork của M4/M7. Cho đi trong sân, kiểm soát va chạm, joystick và WASD. Không nối xe hay cho người ngoài lên đồi. Trên đồi vẫn tự phòng thủ, đoàn an toàn.
6. Kiểm tra lưu, tải lại từng chặng, đổi ca, offline lâu, xe đang cứu viện và khi trạm có đột nhập. Ảnh cần chụp từ góc nhìn thật qua mắt Minh gồm lúc thả thang, tay bám thang, bến, trên sông, xe tới, trong cabin, qua cổng, gặp trạm trưởng và về nhà. Chrome headless một phiên, dữ liệu giả, không mở mục riêng tư hay bản lưu thật. Cập nhật checkpoint và push ngay từng phần. Đối chiếu Pages với byte tệp đã push.

### Thứ tự sau F3

F8 dọn mã cũ và F9 kiểm thử, cập nhật luật và hướng dẫn theo PLAN. Trại 0 và 2 đã được duyệt, còn tám nhóm khác. E1 đã được duyệt nên E2 sân vườn và vật nuôi, E3 nhà cửa được phép triển khai. Tiến độ các trạm xem mục đầu. Xem PLAN và AGENTS, không sửa .claude, patch cũ hoặc dữ liệu cá nhân.

## M4 và M7 lên main để duyệt trong game · 02/01/2027

- Người chơi yêu cầu “cứ ghép 2 trạm vào main, sẽ duyệt trên app deploy”. Đã ghép `goi/tram-m4-m7` 2bfc1d8, giữ yêu cầu F3 ngay bên dưới. Chưa nhân ra năm trạm còn lại. Dùng drone của Minh bay đến M4 và M7 để kiểm tra.
- M4 dưới vách hang có tường đá, M7 ven sông có cổng bê tông và rọ đá. Cả hai có sân, vật dụng, rào chắn, luống rau và chỗ làm mới. Giữ đường xe, kho, quân số, ca trực, góc bắn và cổng. Đã kiểm tra ảnh Chrome mô phỏng đủ lính, súng, xe. Kiểm tra khoảng trống dùng lưới ô 1 m để rút thời gian, không đổi ngưỡng.
- 526/526 kiểm thử trên chính cây mã của hai mẫu cộng nhà thuyền. Đối chiếu `dist/` và test với nhánh trước khi đẩy. PWA tạo lại bằng công cụ. Trên nhánh F3 riêng, thử logic đi về 527/527 trước khi ghép trạm. Khi đưa F3 vào main cần giữ `fromWork` và các điểm làm việc riêng của M4/M7.

## F3 · Yêu cầu mới nhất của người chơi ngày 02/01/2027 · bắt buộc giữ nguyên

> phần thị sát phải đúng theo quy trình user nhìn thấy được là thả thang dây và leo thang xuống bến thuyền, đi thuyền sang bờ bên kia, Minh đến thị sát trại nào thì trại đó cử người đưa xe đến đón, trên đường đi Minh vẫn phải góc nhìn thứ nhất, toàn bộ hành trình Minh phải trải nghiệm đủ, góc nhìn thứ nhất

1. Qua Kiên, Minh chọn chính xác trạm M1–M7. Kiên và hai lính đang nghỉ đi cùng, không bỏ vị trí gác. Người lái xe là quân của **chính trạm được chọn**. Xe rời trạm đi đón, có người cầm lái. Nếu xe đang đi cứu viện phải báo giờ về.
2. Minh đi bộ đến mép đồi, **nhìn thấy thang dây được thả dần xuống nhà thuyền** trước khi đặt tay lên thang. Tự trải nghiệm leo từng bậc, bước xuống sàn bến, lên thuyền riêng, qua sông, cập bến bên kia, xuống thuyền và tới chỗ xe đón. Không tạo cầu hay lối tắt.
3. Lên ghế hành khách, nhìn được tài xế, vô lăng, mui xe và đường qua kính trước. Xe chạy thật theo tuyến đường có sẵn. Đến cổng mở, xuống xe, đi bộ vào trong, gặp trạm trưởng báo cáo tại chỗ. Minh tự đi lại trong sân. Lệnh Về nhà bắt đầu hành trình ngược lại qua xe, thuyền và thang.
4. **Mọi chặng kể cả các bước chuyển tiếp đều nhìn qua mắt Minh**, xoay đầu được. Không cắt sang camera khác, không thay bằng lời kể, không dịch chuyển thẳng tới đích. Yêu cầu trải nghiệm đủ hành trình này được ưu tiên hơn nút “Tới nơi luôn” trong PLAN cũ. Đồng hồ thực và lưu giữa chặng vẫn hoạt động, đóng lâu đoàn về nhà an toàn. Không nhân đôi tài xế, xe, lính hoặc số chuyến. Giữ nguyên luật không ai ngoài đội Minh được lên đồi.
5. Trước khi đánh dấu hoàn thành cần thử cả lượt đi và về trên 7 tuyến, khi xe bận, khi tải lại và qua mốc đổi ca. Chụp từ chính mắt Minh khi thả thang, leo, đi thuyền, nhìn xe tới, trên xe và gặp trạm trưởng.

**Tiến độ tại lúc ghi yêu cầu** · Nhà thuyền đã lên `main` d60906f, Pages khớp 10/10 tệp. F3 chưa có nút trên bản này. Đã lấy mã trạng thái nháp c3f03a6 về worktree riêng, chưa ghép. Hai mẫu M4/M7 đang kiểm tra ở nhánh riêng. Các mục dưới là lịch sử, đọc tiến độ mới nhất trước.

## Nhà thuyền đã ghép · 02/01/2027 · thay phần bàn giao cũ bên dưới

- Từ `main` 716c30e, lấy thay đổi của `goi/nha-thuyen` ef6a499, giữ PWA tạo từ mã ghép. Không ghép nhánh này lần nữa. Hai lính riêng ở hiên và chân thang, một khoang thuyền có mái. Đèn chạy theo khu Sân vườn của Minh. README và luật đã cập nhật.
- Đã đếm đủ 34 cổ tay của 17 người. Rẽ thuyền trại 0 xa góc hiên hơn, giữ nguyên ngưỡng kiểm tra khoảng cách. Hai hướng đột nhập 1 và 6 vòng ra hai bên. `alignMooring` đổi quãng đường trên nước một lần cho hàng và khách đang đi. Chuyến Kiên cũ tính lại chiều dài, giữ mốc giờ và phần thưởng. Đã thử nạp lại giữa đường và đúng lúc nhận ở tời.
- Đã chạy `node tools/pwa.mjs`, `npm test` **525/525**, `node tools/guide.mjs --check`, `git diff --check`. Kiểm tra hình bằng hồ sơ Chrome tạm.
- Tiếp theo kiểm tra M4/M7 trên nhánh riêng và chờ duyệt ảnh trước khi ghép. F3 lấy từ `goi/thi-sat` c3f03a6, nối chuyến đi với Kiên, cảnh và mắt Minh. Giữ xử lý `j.length` khi ghép errands.js. F8/F9, tám nhóm còn lại, E2/E3 vẫn chờ. Người chơi đã duyệt trại 0, 2 và E1.

**Mã dở của gói A và B đã ghép vào `main` theo lệnh người chơi** ("merge hết vào main đi, và checkpoint đầy đủ để session khác làm tiếp được là được"). `npm test` đạt 510/510. Phiên mới làm tiếp thẳng từ `main`, không cần nhánh `wip/`. Bản trước khi ghép là `be54e89`, dùng để so ảnh và lùi lại khi cần.

Hai gói này **chưa xong và chưa được duyệt hình**. Yêu cầu và các bước chi tiết từng gói nằm ở `PLAN.md`. Đọc cả hai tệp và `AGENTS.md` trước khi làm.

## BÀN GIAO (02/01/2027, tối): phiên cũ đã dừng hẳn

Người chơi lệnh dừng, sẽ làm tiếp ở phiên khác. Mục này mới hơn mọi bảng phân công bên dưới: **không còn phiên phụ nào chạy, không còn ai giữ tệp nào**. Người chơi cũng dặn: nếu phiên phụ quá chậm thì tự làm từng việc, xong việc nào cập nhật checkpoint và push việc đó.

Mã game trên `main` và bản deploy: `a6517c8`, test 523/523, Pages khớp 12/12 tệp. Các commit sau đó trên `main` chỉ sửa checkpoint.

Ba nhánh dở, **đã push lên GitHub theo lệnh người chơi, chưa ghép `main`**. Lấy về ở máy nào cũng được:

```
git fetch origin
git switch goi/nha-thuyen   # hoặc goi/thi-sat, goi/tram-m4-m7
```

Nhánh chưa đạt đủ test thì chưa được ghép `main`. `dist/offline.js` không ghép tay, chạy lại `node tools/pwa.mjs`.


| Việc | Nhánh | Commit | Tình trạng |
| --- | --- | --- | --- |
| Nhà thuyền, hai lính | `goi/nha-thuyen` | `ef6a499` | 522/524 test đạt, 2 hỏng |
| Thị sát M1–M7 (F3), lát 1 | `goi/thi-sat` | `c3f03a6` | Chỉ có trạng thái và vị trí chuyến đi trong `errands.js`. Chưa có nút, chưa nối mắt Minh. Phiên chính chưa duyệt, chưa tự chạy test |
| Trạm mẫu M4, M7 | `goi/tram-m4-m7` | `fd17623` | Mã đã commit. Phiên chính chưa duyệt, chưa tự chạy test sau lần ghép main. Lời cuối của phiên phụ: đá M4 còn lộ mặt tam giác phẳng, rọ đá M7 nhạt như giấy kẻ ô. Ảnh ở `/tmp/ff/stationwork/v9`, chỉ có trên máy cũ |

Nhà thuyền còn phải làm:

1. `tests.mjs:475`, `allHands()` hỏng trong test camera WebGL. Nhiều khả năng vì số lính tăng từ 16 lên 17, chưa xác minh.
2. Test mới "two distinct boathouse guards" báo thuyền chạm hiên tại đúng một điểm (-6,09; 14,40) trên tuyến trại 0. Mép hiên ở x=-5,62, z=13,5. Xem lại ngưỡng của test hay tuyến thuyền, đừng chỉ nới cho qua.
3. Đã đổi điểm rẽ của thuyền trong `valley.js`, nên độ dài tuyến đổi. Chưa kiểm bản lưu cũ có chuyến đang đi dở.
4. Đã dời đường leo của hai hướng tấn công (`sectors` trong `defense.js`, góc trong `river-raid.js`). Chưa xem cảnh đột nhập bằng hình.
5. Cửa kính ban ngày vẫn trắng, ban đêm nhà chưa thấy sáng đèn. Đã thêm hai nguồn sáng vào `lightSources()` ở nhóm "Sân vườn".
6. `AGENTS.md` và `README.md` vẫn ghi một lính gác, sửa thành hai.
7. Xong thì chạy `node tools/pwa.mjs`, `npm test`, ghép `main`, push, đối chiếu Pages.

Thang dây: trên bản deploy chưa có cách nào làm nó thả xuống, vì nút cử Kiên đã bỏ. F3 xong mới thấy.

Thứ tự đang làm dở: nhà thuyền, M4/M7, thị sát, tám trại còn lại, rồi sân vườn và vật nuôi mẫu thật. Tám trại, sân vườn và vật nuôi chưa bắt đầu.

## Người chơi đã duyệt (02/01/2027, chiều)

Nguyên văn: "mục 3: ưng, làm tiếp đi, 2 trại ok, làm nốt đi. và bến thuyền làm hẳn thành nhà nhé, sao có mỗi cái cầu nhỏ thế. 2 lính canh".

- E1 đồi trên mỏm đá: **đã duyệt**. Được làm E2, E3: sân, vườn, nhà cửa, chó mèo và đàn vật nuôi mẫu thật.
- Trại 0 và 2: **đã duyệt**. Làm nốt tám trại còn lại theo cùng chất lượng, mỗi trại một kiểu khác hẳn.
- Bến thuyền: dựng hẳn thành nhà thuyền, **hai** lính canh. Phiên chính làm.

## Ai làm gì

| Gói | Trạng thái | Nơi lưu | Người làm tiếp |
| --- | --- | --- | --- |
| A. 2 trại mẫu | Đã sửa hai trại, chờ duyệt ảnh và đo trên Chrome | `main` | phiên mới |
| B. Nước | Đã nối dòng chảy, thác và sương. Chờ duyệt ảnh và đo trên Chrome | `main` | phiên mới |
| E1. Đồi trên mỏm đá | Đã lên `main` theo lệnh "được cái nào thì push main luôn". Người chơi xem trên game rồi mới làm E2 | `main` | phiên cũ |
| D. Trạm M4, M7 | Đang làm mẫu, chờ duyệt ảnh rồi mới ghép | worktree trên máy người chơi, sẽ đẩy nhánh `goi/tram-m4-m7` | **phiên cũ nhận từ 14:10 ngày 02/01/2027**, phiên khác đừng làm |
| E2, E3. Sân, vườn, vật nuôi, nhà cửa | Chờ người chơi duyệt E1 | chưa có | phiên mới |
| F. Rút gọn tính năng | Chặng 1 đã lên `main`. F7 tự động đã lên `main`. Còn F3 thị sát (Haiku đang làm), F8 dọn mã, F9 test | `main` | phiên cũ giữ |

Phiên cũ có Chrome trên máy, đang chụp ảnh và đo khung hình cho gói A, B và E1. Kết quả sẽ ghi vào mục từng gói. Phiên khác không cần cài Chromium để làm phần này.

Ba agent Sonnet (A, B, E1) đã dừng theo lệnh người chơi. Agent Haiku được phiên cũ trông và ghép sau.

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

1. Mỗi gói một worktree tách từ `origin/main` mới nhất, ví dụ `git worktree add ../ff-trai -b goi/trai origin/main`. Không dùng lại các worktree trong `.claude/worktrees/`.
2. Cổng: 8791 trại, 8792 nước, 8794 đồi, 8796 trạm. Gói F dùng 8795, bản ghép thử dùng 8797. Cổng 8793 phục vụ bản cũ, đừng dùng. Máy chủ cũ có thể vẫn chạy, kiểm tra thư mục nó phục vụ trước khi chụp.
3. Trước khi lên `main`: `git fetch`, đưa nhánh lên `origin/main` mới nhất, chạy `node tools/pwa.mjs`, `npm test`, `git diff --check`. Không đẩy đè.
4. Trạm mẫu và đồi phải được người chơi duyệt ảnh trước khi lên `main`. Với trại và nước đã ở trên `main`, gửi ảnh để duyệt khi hoàn tất, và chưa nhân ra 8 nhóm còn lại trước khi 2 trại mẫu được duyệt.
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

**A5–A6 · 02/01/2027, sau `c89e2fc`**

- Tách người sửa máy, xếp hàng và kiểm tra đèn. Người làm ca ở vị trí thứ ba dùng chỗ dành cho nghề của mình. Luân phiên kiểm hàng và bốc hàng. Người đi việc phụ cầm dụng cụ tương ứng. Giữ quyền ưu tiên cho sự kiện, giao nhận, cứu viện, báo động và đột kích.
- Dời hai chỗ gác có đường đi vướng xe và thùng. Dời chỗ lấy nước, làm vườn và gom củi. Tính cả máy phát và chuông trường trong vật cản. Giờ ngủ lấy từ `minuteOf` như lịch cư dân.
- Thử cả lưới có và không có gói vật thể. Kiểm tra từng chỗ trong hàng rào, lối cổng rộng 2 m, khoảng cách tối thiểu 0,15 m tới vật cản và 0,55 m giữa chỗ đứng. Đã kiểm tra 10 phút mỗi trại, bước tối đa 0,30 m trong 250 ms khi chuyển chỗ. Khoảng cách 0,55 m áp dụng cho chỗ đứng, chưa có tránh nhau giữa đường.
- `node tools/pwa.mjs`, `npm test` đạt 513/513, `git diff --check`, `node tools/guide.mjs --check`. Bước làm hình được ghi bên dưới.

**A0–A3, A7 · 02/01/2027, sau `498e8fa`**

- Đất sân trường có lối đi bộ, sân xưởng có vệt bánh xe. Bớt sắc cam và xanh trên tôn, thêm mép may và đường nối bạt. Dựng lại xe dỡ máy, nắp ca-pô, cửa, ghế, dầm, lưới tản nhiệt và hai vè. Đèn bọc khung thép tại cổng và bàn làm việc, có ánh sáng ban đêm. Dùng lại gói Poly Haven, không tải thêm tệp.
- `dist/scouts.js` cho thợ ở trại 2 sửa ngay tại bàn hoặc trên xe, không sinh thêm thùng làm bệ và không tạo chồng thùng dưới tay người bốc hàng. Kiểm tra đèn bằng đèn pin có sẵn. Không đổi lưới người.
- Bản CPU không tải ba ảnh WebP của GPU và gói vật dụng chi tiết. Đã chạy ngoại tuyến 12 khung ở trại, 22 khung nước bằng WASM. Kiểm tra hai trại bằng OpenGL ES 3.2 ở 1920 × 1080, gồm cổng, sân, nhìn chéo, cận cảnh và 21 giờ. Ảnh của lớp 3D không gồm bầu trời động và giao diện. Đã chạy `node tools/pwa.mjs`, `npm test` (513/513), `node tools/guide.mjs --check` và `git diff --check`.
- Còn duyệt ảnh và đo thời gian khung hình trên Chrome headless. Chưa sửa tám nhóm còn lại, M4, M7 hoặc phần F. Trước khi tiếp tục, đối chiếu trạng thái duyệt. E1 có thể làm riêng, chưa đưa vào `main` khi chưa duyệt.

## Gói B: nước

**Đã tìm ra**
- Sông quanh đồi Minh và biển dùng `seaTiles`, sông ngoài dùng dải `ribbon`. Cả hai đi vào nhánh `uKind==1` trong `dist/gpu.js`. Ao và suối trong sân dùng shader mặt đất.
- Lỗi nhìn thấy: gợn là các vệt song song, vệt nắng cháy thành mảng trắng, đáy hồ nhạt, thác là tấm trắng phẳng, chân thác là vòng bọt đa giác.

**Đã có trong `dist/landscape.js`**
- Mỗi đỉnh nước mang vận tốc ngang và độ gần bờ (`flow`) thay cho pháp tuyến phẳng. Giá trị bờ âm đánh dấu màn thác.
- Sông chia 13 điểm ngang, chậm ở bờ, rẽ quanh đá. Hồ có độ sâu liền mạch. Hàm mới `tidalWater`, `waterColor`.

**B2–B3 · 02/01/2027, sau `f2d4b32`**

- `dist/gpu.js` dùng `flow` ở vị trí pháp tuyến trên GPU, giữ pháp tuyến riêng cho CPU. Gợn chạy theo hai pha lệch nhau. Bản đồ gợn 128 × 128 tạo một lần, dùng chung cho hồ, sông và ao. Đồng hồ nước lặp sau 256 giây, không thêm lượt vẽ. Giảm chói, hạ màu nước sâu, làm tối bờ ướt và giữ bọt quanh đá.
- Màn thác dùng bề ngang và căn bậc hai độ rơi. Sương đặt trong lòng vực nước. Loại phần suối thừa cắt qua thác phía tây. Giữ nguyên địa hình, cao độ sông và vị trí thác.
- `node tools/pwa.mjs`, `npm test` (511/511), `node tools/guide.mjs --check`, `git diff --check`. Đã kiểm tra lưới và tọa độ dòng tại biên, hồ lặng, đầu và cuối màn thác, đồng hồ dài hạn.
- Đã xem khung hình dựng lại bằng OpenGL ES 3.2 với dữ liệu giả, kiểm tra năm thác, hai hồ, sông và biển, hai khung cách 0,5 giây, chiều và đêm. Đây là lớp 3D, thiếu nền trời và các lớp giao diện của trình duyệt.
- Còn B4–B5. Xin duyệt ảnh và đo mốc tăng tối đa 1 ms trên Chrome headless cùng máy với bản đối chiếu. Máy hiện tại thiếu chương trình Chromium. Chưa xác nhận trên thiết bị di động. Làm tiếp hai trại, chưa mở rộng sang nhóm khác.

**Sửa thêm ngày 02/01/2027, sau khi xem trên Chrome headless**

- Nước mới trong hơn nên lộ ba lỗi cũ: lòng sông quanh đồi mang màu cỏ và vân vách đá, bóng đổ của đồi dừng ở một đường thẳng tại mép bản đồ bóng, chân tường có dải nhạt như bãi cạn dù hào sâu. Đã đổi đáy sang sỏi sẫm ở cả lưới trong và lưới ngoài, làm mờ 14% mép bản đồ bóng, bỏ bóng dưới đáy, bỏ bãi cạn sát tường.
- Mây hết viền vỏ trứng xanh: độ trong giảm dần theo góc nhìn.
- Bộ ảnh so sánh ở `/tmp/ff/do/out`. Bản dựng để đo phải qua `tools/bench/stage.py`, `dist` thô không nhận `__cam`.
- Còn: vài đường chấm mảnh ở mép ô nước khi nhìn từ trên cao. Chưa làm.

## Gói E1: đồi trên mỏm đá

**Bản thử ngày 02/01/2027 trên nhánh `goi/doi-e1-0201`, tách từ `78f9d4f`. Chưa ghép mã E1 vào `main`.**

- Xuất lại bản gốc với Blender 4.3.2. Trong 21 lưới, 17 lưới trùng từng byte. 4 lưới còn lại có cùng đỉnh, pháp tuyến, màu và tam giác có hướng, khác thứ tự ghi chỉ số. So theo tên lưới và bộ ba chỉ số xoay vòng khi kiểm tra lần sau.
- Tạo vòng đá `fortRock` từ `lowerRim`, gồm 15 tảng đá chân vách, thớ đá, rêu, đường nước và cây bám khe. Bổ sung chiếu vân đá trên mặt ngang trong vật liệu 5. Tường trên xây đá và bê tông, trụ vuông, thép vá. Sàn tuần trầm màu, công sự có bao cát, chòi lợp tôn một mái. Không đổi sân, nhà, vật nuôi, vị trí súng, đường thuyền hoặc logic phòng thủ.
- Gói `fort-cast.bin.gz` từ 1.449.857 lên 1.485.736 byte, tăng 35.879 byte. Kiểm tra vòng đá kín theo cạnh, độ cao, hào nước, dải leo và vị trí súng. Giữ nguyên hai phép kiểm tra mặt sàn. `node tools/pwa.mjs`, `node tools/guide.mjs --check`, `git diff --check`, `npm test` đạt 514/514 trên nhánh thử. Trên `main` có 513 bài.
- 10 cặp ảnh trước và sau ở 1920 × 1080, gồm bốn mặt, sát nước, nhìn chéo, lối tuần dưới, mép sân, 21 giờ và lúc súng khai hỏa. Dựng lớp 3D ngoại tuyến với dữ liệu thử bằng OpenGL ES 3.2. Đã chạy 10 khung bằng WASM khi không có WebGL. Tệp xem nhanh `Phao-dai-E1.jpg` và bộ ảnh `Phao-dai-E1.zip` gửi riêng cho người chơi.
- Tiếp theo, xem phản hồi về E1, đối chiếu ảnh tham khảo và đo trên Chrome headless từ trong sân và bờ nam so với `78f9d4f` (tăng tối đa 0,8 ms). Chỉ sau khi duyệt mới ghép nhánh thử, tạo lại `dist/offline.js` và chạy lại toàn bộ test. Chưa làm E2 và E3.

**E1 sửa lần 2, đang làm (phiên cũ), từ góp ý "chưa tốt lắm, có vùng bị nhấp nháy, tại sao không làm mỏm đá to ở dưới, nhỏ dần và thoai thoải ở trên"**

- Nhấp nháy: bậc đá ở `FLOOR` và `FLOOR+.016` trùng mặt đất cũ. Bỏ bậc, cho đá phủ kín gờ đất (gờ rộng 0,9 đến 1,3 m tính từ `lowerRim`).
- Dáng: dưới lưới điện (y -6,75) đá xòe dần ra 1,5 đến 2,6 m tùy bề rộng sông. `slope(i,y)` trong `dist/defense.js` là đường dốc chung cho `tools/fort.py`, điểm cập bờ và đường trèo.
- Cách làm: nới `quay()` trong `dist/yard-plan.js` thêm tối đa 1,7 m ở phía nam (`z` từ -1 đến 4) để bờ, nước, điểm cập thuyền tự dời theo. Kẻ trèo đi lên theo độ cao của mặt đá, giữ nguyên các mốc giờ đã lưu. Trên -6,75 giữ nguyên. Xong thì xuất lại bằng Blender, chạy test, chụp `/tmp/ff/do/shots.mjs` (ONLY=doi), đẩy `main`.

## Gói F: rút gọn tính năng

- **Chặng 1 xong, đã lên `main` ngày 02/01/2027.** Bốn nút Kiên, Đàn em, Mai, Drone. Kiên báo cáo địa bàn và nhận lệnh đèn, lưới điện, ụ súng, lệnh trạm, khách dưới tời. Mai báo thiếu đúng số, Tâm chỉ làm thịt sau xác nhận, món chờ nằm trong bản lưu (`kitchen.waiting`), bưng món qua `plate.bring`. Gỡ camera từ xa, chạm bản đồ chỉ gợi ý gửi drone. Đã soát diff, lối vào việc riêng còn nguyên, xóa một test của lệnh cá nhân đã bỏ.
- Chặng 2: F3, F7, F8, F9.
- Khi duyệt, soát kỹ: bản lưu cũ vẫn mở, chuyến đang chạy vẫn hoàn tất, làm thịt chỉ sau xác nhận và đúng một con, lối vào việc riêng của Minh còn nguyên.

## Tệp tạm

Công cụ chụp, ảnh và mẫu tải về nằm trong `/tmp/ff`, sẽ mất khi máy dọn thư mục tạm. Bản sao tệp dở lúc 12:39 ở `/tmp/ff/backup-1239`.

## Bến thuyền chân đồi (người chơi yêu cầu ngày 02/01/2027, phiên cũ làm ngay sau E1 sửa lần 2)

Nguyên văn: "làm 1 bến thuyền có người gác ở dưới chân đồi, Minh nếu muốn ra ngoài thế giới sẽ dùng bến thuyền đó. thang dây từ trên xuống, khi dùng thì thả, xong thì kéo lên".

- Bến gỗ nhỏ ở chân đá, thuyền của Minh buộc sẵn, có lính gác của đội Minh đứng bến.
- Minh ra ngoài: thả thang dây, leo xuống, lên thuyền, kéo thang lên. Về thì ngược lại. Bình thường thang cuộn trên cao để kẻ đột nhập không dùng được.
- Khách và thuyền năm trại vẫn dừng dưới tời hàng, không được vào bến này.
- **Đã xong và lên `main`**: bến, lính gác, thang dây, thuyền buộc sẵn, Kiên đi về qua bến. Thông số ở `jetty` (`valley.js`), đường leo ở `ladderWalk` (`errands.js`), hình ở `privateBoat` (`boats.js`), `climbLadder` (`household.js`), `pierGuard` (`watch-scene.js`), `dock()` (`tools/fort.py`). Thời gian mọi chuyến giữ nguyên.
- **Còn lại**: Minh tự đi qua bến. Chờ F3 (thị sát trạm) của Haiku, rồi nối mắt Minh vào `ladderWalk`.

## Lag, bản cũ kẹt lại và chân đồi (xong ngày 02/01/2027)

- Nguyên nhân lag đo được: (1) Chrome headless của các phiên chạy cùng GPU với máy người chơi. Kèm 2 bản game chạy ngầm, góc nhìn ra ngoài tụt từ 60 còn 31 đến 39 FPS. (2) Tính dáng đám đông bên kia sông mỗi khung. CPU chậm 4 lần chỉ còn 33 FPS ở góc bắc, nay 44 đến 45. Đám đông giờ xếp chỗ một khung, mặc đồ khung kế tiếp (`placeCrowd`, `drawLive` trong `world.js`).
- Giảm đa giác ở xa đã thử: bớt 15% tam giác, thời gian khung không đổi, nên bỏ.
- **Luật cho mọi phiên: mỗi lúc chỉ một Chrome headless trên cả máy, xong phải tắt, không để chạy quá 3 phút.** Kiểm bằng `ps -Ao pid,etime,command | grep -- --headless`.
- Tải lại trang trước đây không đổi sang bản mới (`pwa.js`). Giờ trang chưa ai chạm vào sẽ tự chuyển.
- Bản đồ bóng chỉ phủ tới độ cao -7,5 nên chân đồi luôn tối trên Chrome Mac. Đã nới tới đáy sông.
- Chân đá xòe theo `flare` và `scarp` trong `river-raid.js`, `tools/fort.py` dùng chung. Chờ người chơi duyệt.
- Đã vá trên `main`: mảng tối dưới hào phía tây nam do lòng suối cũ còn khoét dưới mặt sông (`world.js`, điều kiện `coast<0`), nét chấm trắng giữa sông do mép tam giác nội suy lọt vào nhánh thác (`gpu.js`, ngưỡng `-.5`), vệt màu thẳng ở cửa vịnh đông (`terrainColor`).
- Từ chặng 1 gói F, giao diện không còn nút cử Kiên đi (`field-panel.js` không nơi nào gọi). Thang dây vì thế chưa thả lần nào trên bản deploy, chỉ thấy khi F3 xong.
