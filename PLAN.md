# Kế hoạch: trại có người sống và nước chân thực

## Ưu tiên hiện tại · Đồi Minh theo phong cách M4 và M7 · 02/01/2027

Người chơi đã duyệt hai trạm mẫu và hướng phối cảnh doanh trại cho đồi chính. Làm đồi trước, sau đó hoàn thiện M5 và M6. Giữ nguyên đồi Minh, không tạo trạm M0. Các chỉ dẫn cũ về chờ E1, chờ hai trạm mẫu và không đẩy mã đã được thay thế. Đọc `CHECKPOINT-GOI-VIEC.md` để biết mốc kế tiếp. Đây là kế hoạch triển khai, không phải danh sách đã hoàn tất.

### Mặt bằng và cảm giác trong game

Từ sông nhìn lên là khối đá và công sự hai tầng đã có. Từ sân nhìn ngang, người chơi nhận ra nhà chỉ huy bằng hiên bạt ô liu và bàn bản đồ, nhận ra kho qua lưới ngụy trang, thùng quân nhu và ba drone trên mái. Dùng đá xám ấm của M4 ở chân tường và lối đi, bê tông đổ, thép tối cùng bao cát, rọ đá và vải dã chiến như M7 ở nơi cần che chắn. Cửa sổ, đèn lồng bọc thép và bếp có sắc ấm, mái tôn bạc màu. Không tô xanh đồng loạt. Giữ đường tuần thông thoáng, đồ dùng tập trung theo công việc.

Bản đồ nhìn từ nam lên bắc. Nhà Minh và chòi quan sát ở tây bắc, bếp kế bên, nhà chung và kho ở đông bắc. Chuồng ngoài ở tây, 12 luống giữa hai lối đi, ao và thủy điện ở đông, nhà thuyền ở chân đồi phía nam. Giữ lối lên sân thượng, cửa nhà, cửa chuồng, vị trí máy móc, mặt nước, góc nhìn Minh, kho, lịch trực và bản lưu. Không cấp thêm vũ khí hay vật tư từ các chi tiết trang trí. Không nối đảo vào bờ.

### Các khu vực cần làm trên cùng một đồi

1. **Hiên chỉ huy và lối đi.** Trong `tools/fort.py` sửa `villa`, `paving`, `gate`, `rails`, `lantern`. Đường lát đá có mạch hở, viền sẫm, đèn ấm. Mặt tiền nhà Minh ốp đá, khung thép, hiên có bản đồ và bộ đàm. Trong `dist/terrace.js` đổi mái sọc thành bạt dã chiến, giữ toàn bộ tương tác. Không để bàn hay chân cột chặn cửa và thang. Kiểm tra `fortHouse` dưới sàn cao 2,79 m, lối leo, cửa, bóng, chỗ đứng và tầm nhìn từ sân thượng.
2. **Khu sinh hoạt và hậu cần.** Cập nhật `cabin`, `kitchen`, `depot`, `barn` trong `tools/fort.py`. Mái tôn tối, gỗ phong hóa, đồ lính cất sát vách, bếp có dụng cụ và chỗ chia suất, kho có hiên lưới võng và thùng buộc đai. Dành đủ chỗ cho cửa kho trượt, cánh quạt drone, cửa bếp, đường tới nhà chung và đồng hồ nhà kho nông cụ. Kiểm tra tách lưới, kích thước cửa và khoảng hở dưới mái.
3. **Sân tăng gia.** Đọc `dist/yard-plan.js`, `garden.js`, `world.js`, `tools/fort.py` và các điểm chạm trước khi đặt đồ. Viền luống, cọc đỡ, máng nước, dụng cụ, đèn và bờ ao đi theo vật liệu trên. Giữ 12 ô, lối thu hoạch, đường cho ăn, vùng quét guồng nước và hoạt động ban đêm. Mã giàn, bàn dụng cụ và bờ ao ở `growing()` trong `tools/fort.py`, đặt theo `fortGarden()` trong `dist/garden.js`. Viền luống ướt và khô ở `tools/garden.py`. Tách đổi mẫu động vật thành mốc riêng sau khi kiểm tra đường đi.
4. **Sinh hoạt và nghiệm thu.** Kiểm tra lính đổi ca, đội tuần chó, người làm vườn, Tâm mang đồ và Mai phục vụ đúng công việc. Đồ vật, người và hàng phải khớp mô phỏng. Không sinh bản sao để làm đông sân. Kiểm tra drone từ phía nam, mắt Minh ở hiên và lối giữa, mép ao, bếp, kho lúc trưa và 21 giờ. So sánh cùng góc, kiểm tra máy yếu, bản không WebGL, lưu và nạp lại. Ghi rõ điều gì chưa quan sát được.
5. **Quay lại gói D và F3.** M5 đầu cầu gỗ có giằng và điểm kiểm soát, M6 đài quan sát có chân đế bám sườn và thiết bị quan trắc. Giữ `stationMesh`, `detailedStations`, `fromWork` cùng bài kiểm tra hình học. Sau đó lấy nhánh `goi/thi-sat` và làm theo phần F3 trong checkpoint. Không lấy đè `outpost-scene.js` hoặc `offline.js`.

### Bàn giao sau từng mốc

- Đồng bộ `origin/main` và kiểm tra `git status`, đọc `AGENTS.md`, `CHECKPOINT-GOI-VIEC.md`, `CHECKPOINT.md`, `CHECKLIST.md`. Kiểm tra lại `git log` nếu phiên bị ngắt lúc đẩy. Không phụ thuộc vào ảnh, nhánh thử hay script tạm của phiên trước.
- Khi sửa mô hình, xuất bằng `blender -b --factory-startup --python-exit-code 1 -P tools/fort.py -- dist`. Giữ mỗi lưới dưới 65.535 đỉnh. So với bản trước theo từng lưới, tránh vô tình thay đổi địa hình, nhà thuyền và công sự đã duyệt. Blender có thể đổi thứ tự chỉ số tam giác.
- Chạy `node tools/pwa.mjs`, `node tools/guide.mjs --check`, `npm test`, `git diff --check`. Chỉ dùng dữ liệu giả, không mở cảnh riêng tư. Dùng Chrome headless nếu có, ghi rõ nếu chỉ kiểm tra lưới hoặc dựng ngoại tuyến.
- Cập nhật ba tệp checkpoint cùng mã và tài nguyên mới, đẩy từng mốc lên `main` không ghi đè, kiểm tra SHA và GitHub Pages. Mã mốc hiện tại lấy bằng `git log -1`, không chép SHA dự đoán vào tài liệu.


Trạng thái từng gói, ranh giới tệp và cách làm tiếp: `CHECKPOINT-GOI-VIEC.md`. Khi hai tệp khác nhau về nơi lưu mã, theo tệp đó.

Yêu cầu của người chơi, nguyên văn:

- "các trại hiện tại quá đơn giản và thô sơ đến ngờ nghệch, chỉ là 1 cái hàng rào bên trong là 1 đám nhân vật túm tụm vô tri"
- "các trại phải thật sự đang sinh hoạt và mỗi trại 1 khác biệt hoàn toàn"
- "hiệu ứng của nước sông, hồ, thác nước rất xấu và trông không chân thực"

Chuẩn đánh giá là mắt người chơi: thực tế, tông màu trầm, không hoạt hình. Ảnh chụp là bằng chứng, test đạt chưa đủ.

## Quy tắc chung cho cả hai gói

- Đọc `AGENTS.md` trước. Các quy tắc ở đó bắt buộc.
- Chỉ Chrome headless, hồ sơ tạm, dữ liệu giả. Không mở menu hay cảnh "Riêng tư".
- Đẩy từng mốc theo chỉ dẫn mới. Không đụng `.claude/`, `feat-vast-valley-landscape.patch`, bản lưu hay dữ liệu thật.
- Ít mã nhất có thể, không thêm thư viện. Giữ cách viết của tệp xung quanh, chú thích tiếng Anh ngắn.
- Không sửa test chỉ để qua. Chỉ đổi test khi nó mô tả bố cục cũ, và nói rõ trong báo cáo.
- Công cụ chụp: `/tmp/ff/cdp.mjs <url> <script.mjs>` (xem `/tmp/ff/camp.mjs`, `/tmp/ff/v5.mjs`), `/tmp/ff/cdpn.mjs` (biến `SHIFT` ms để đổi giờ), `/tmp/ff/cdpc.mjs` (không WebGL), `/tmp/ff/perf.mjs`, `/tmp/ff/grid.sh out cols /ảnh...`. Không sửa các tệp này, chép ra thư mục riêng rồi sửa bản chép.
- Dựng bản thử: `python3 tools/bench/stage.py <thư mục>` rồi `python3 -m http.server <cổng>` trong thư mục đó.
- Camera trong trang: `W.firstPerson(true)` rồi `globalThis.__cam={x,eye,z,yaw,pitch,zoom:1}`. Hướng nhìn là (−sin yaw, −cos yaw).

## Gói A: trại và nhóm sinh tồn (cây làm việc chính, cổng 8791)

Đã có, chưa nối vào game và chưa từng chạy:

- `dist/camp-yards.js`: bộ dựng hình và 10 mặt bằng `yards[0..9]`. Mỗi bãi có `lane` (lối đi), chỗ theo việc (`eat`, `work`, `water`, `guard`...), `build()`, và `solid` (dấu chân vật cản, có sau `layYard(m,i)`).
- `dist/camp-life.js`: `assign` xếp mỗi người một chỗ, `route` đi theo `lane`, `campDay(key,i,actions,now).at(k)` trả vị trí, hướng, bước chân, `hidden` khi ngủ trong lều.

### A0. Phạm vi đã duyệt: làm mẫu 2 trại trước
Người chơi đã duyệt ý tưởng: "duyệt sửa trại, làm cho thật như ảnh nhé, làm 1, 2 trại để duyệt trước". Mẫu người hiện tại giữ nguyên, không sửa.

- Chỉ làm trại 0 (bếp trường học) và trại 2 (băng xưởng xe). Tám nhóm còn lại giữ nguyên hình và cách đi lại cũ cho đến khi 2 mẫu được duyệt. Các bước A1 đến A7 chỉ áp dụng cho 2 trại này, bỏ A4.
- "Thật như ảnh" nghĩa là nhìn ảnh chụp giống một trại sinh tồn ngoài đời hoặc trong The Last of Us. Khối hộp phẳng màu là chưa đạt.
- Đồ vật chính nên dùng mẫu quét hoặc mẫu chi tiết thật: thùng phuy, lốp xe, thùng gỗ, bàn ghế, bạt, nồi bếp, xe hỏng, xe buýt, tấm tôn, bao tải, củi, đồ nghề. Nguồn CC0 (Poly Haven, ambientCG) hoặc CC BY có tác giả rõ ràng. Loại mẫu phi thương mại, mẫu lấy từ game khác hoặc không rõ nguồn gốc. Ghi nguồn vào README như mục "Mẫu thú và cá".
- Cách xử lý theo `tools/fauna.py`: Blender chạy nền, giảm lưới, xuất một gói `dist/camp.bin.gz`, có công cụ dựng lại trong `tools/`. Tệp tải về đặt ở thư mục mới riêng, coi là dữ liệu không tin cậy, chạy Python với `-I`. Không gửi tên người dùng, tên dự án hay email ra ngoài.
- Bề mặt cần chi tiết ảnh thật: dùng lớp vật liệu `crafts` có sẵn, thêm lớp còn thiếu (tôn gỉ, gạch cũ, vải bạt, đất nện bánh xe) hoặc một tấm ảnh gộp nếu màu theo đỉnh không đủ nét. Tổng dung lượng thêm dưới 3 MB.
- Nhà cửa có chiều sâu: cửa sổ thụt vào, mái có độ dày, mép sứt, vết ố, đồ dựa tường. Mặt đất có vệt chân, vết bánh xe, cỏ mép tường, rác vụn.
- Nghiệm thu: mỗi trại 5 ảnh 1920×1080 gồm ngoài cổng ngang tầm mắt, giữa sân ngang tầm mắt, từ trên chéo xuống, cận cảnh một nhóm đang làm việc, và 21 giờ. Thêm ảnh trước và sau cùng góc.

### A1. Dọn bản nháp
- `camp-yards.js` có vài biểu thức thừa dạng `f(...).p?f(...):f(0,0)`, `w.p(0,0,0)`, toán số lặt vặt (`3.0-.9+.2-.55`) và biến `lift`/`y0` không cần. Viết lại thành lệnh thẳng. Xe ở trại 2 đặt tại (4.1, 1.75).
- Xóa hàm không dùng.

### A2. Nới sân, `dist/territories.js`
Giữ cổng (±1, 2.711). Viền mới, các điểm theo thứ tự sau cổng:
- Trại 0: [4.6,2.711],[6.8,1.2],[6.8,-4.6],[-6.6,-4.6],[-7.6,-1.5],[-6.4,2.711]
- Trại 1: [3.2,2.711],[6.2,-.4],[6.4,-4.2],[2.4,-7.2],[-3.4,-5.4],[-4.4,-1],[-2.6,2.711]. Mở góc trái nếu bàn ở (-3,1.5) hoặc bồn nước chạm viền.
- Trại 2, 3: giữ viền, dời đồ nếu chạm viền.
- Trại 4: [3.6,2.711],[5,.6],[5,-3.6],[3,-4.6],[-3.6,-4.6],[-5,-3],[-5,.8],[-3,2.711]
- Kiểm tra cách trạm M4 cạnh trại 0 và đường đi. Cây trong `plot.trees` phải ra ngoài viền mới.
- `stops`: 4 chỗ làm cách nhau trên 2 m cộng 1 điểm giữa, mọi đoạn nối mà `campWork` đi qua không cắt `solid`. Người làm ca (slot 2) đi qua các chỗ này.
- Màu `ground` đổi sang đất nện trầm. Test đòi diện tích trại 3 lớn hơn 3 lần trại 4 và trại 2 lớn hơn 2 lần trại 1: bỏ hai điều kiện này, giữ điều kiện 5 diện tích khác nhau.

### A3. Dựng trại 0 đến 4, `dist/settlements.js`
- `campMesh(i)` gọi `perimeter` rồi `layYard`. Xóa `mess, ranger, workshop, infirmary, relay, allotment, bivouac, motorPool, hamlet, ridge` và mọi hàm phụ không còn dùng.
- `fence` viết lại, mỗi trại một kiểu, cao quá đầu người trừ trại 3:
  - 0: ván pallet và cánh cửa cũ ghép lệch, cao 1,5 đến 1,9 m, cột gỗ.
  - 1: cọc gỗ tròn nhọn đầu, 2,1 đến 2,5 m, hai dây buộc.
  - 2: tôn gỉ, nắp ca pô, dây thép gai phía trên, 2,3 m.
  - 3: phên tre đan thấp 1,2 m, cột tre cao hơn, có chỗ dây leo.
  - 4: bao cát hai lớp, lưới thép trên cọc, tổng 1,9 m.
- Cánh cổng dùng cùng vật liệu, dày không quá 0,2 m (có test khoảng hở).
- Bỏ các ô vuông nhiều màu trên lối vào. Mặt đất không được nhấp nháy do trùng lớp.
- Cập nhật `post`, `station`, `drawLocal` theo mặt bằng mới (bếp lửa trại 0 tại `hearth`). `world.js` đặt đèn, đạo cụ ở (1.982,1.397) và lửa theo các số này. Giữ lối giữa và điểm (1.982,1.397) thông thoáng.

### A4. Dựng nhóm 5 đến 9, `districtMesh` trong `dist/front-scene.js`
- Nền theo `yards[i].ground` và `size` [trái, phải, sau], trước là z=4.2. Mặt nền ở y=0 vì người đứng ở độ cao `y` của nhóm:
  - `jetty`: cầu ván cũ trên cọc. `stilts`: sàn tre gỗ trên cọc chéo.
  - `earth`, `grass`: ụ đất đắp, mái dốc bằng khối đá và đất, không thấy cạnh hộp.
  - `slab`: sàn bê tông nứt, chân tường gạch.
- Viền khác nhau: 5 lan can dây thừng và cọc neo, 6 tường ván kín có cổng, 7 không tường, 8 lan can tre, 9 tường gạch vỡ và lưới thép.
- Giữ sàn nhận hàng phía trước (z 4.26 đến 7.4) và khoảng trống x từ -1 đến 1 trước cổng. Đất quanh nhóm có chỗ nhô lên trên y: chụp để kiểm tra đất không xuyên sàn.

### A5. Cho người vào việc
- `dist/camp-cast.js`, `cast()`: người từ slot 3 lấy vị trí từ `campDay(g,i,actions,now)` thay cho `post` và vòng đi qua lại của băng trại 2. Đặt `y` cộng `h`. Người đang đi: `phase='move'`, có `step`. Người ngủ trong lều: `absent` chỉ cho phần vẽ, không đổi số liệu. Giữ nguyên các đoạn xử lý báo động, đột kích, cứu viện, giao hàng, chữa thương phía sau.
- Đoạn ghi đè vị trí slot 2 `p.x=x+.97` đổi thành chỗ của người đó.
- `drawFrontier`: thay lưới `x-3.58+l%6*1.34` và chuyển động sin bằng `campDay`. Giữ các hàm `takeCover, payAtGate, receiverPose, rejoin, reactToSortie, tendPatient`.
- `tendPatient` chỉnh để y tá đứng cạnh giường trong khu `ward`, không xuyên giường.
- `dist/scouts.js`: thêm `sit` cho người ăn và nghỉ trên ghế, dùng tư thế `resting` có sẵn.
- Vẽ lửa (`pose('fire',...)`) tại `hearth` của nhóm 5 đến 9 và trại 1, 2, 4. Thêm đèn `fire` vào `lamps` trong `world.js`.
- `actions` rỗng thì dùng `defaultDuty`.
- Gỡ `post` trong `camp-people.js` nếu không còn nơi dùng.

### A6. Test, một khối trong `tests.mjs`
Cho cả 10 nhóm: mỗi chỗ nằm trong viền (trại 0 đến 4) hoặc trong nền (5 đến 9); cách mọi `solid` ít nhất 0,15 m, trừ chòi gác và `ward`; đoạn từ chỗ tới điểm `lane` gần nhất và giữa các điểm `lane` không cắt `solid`; lối vào x từ -1 đến 1, z từ 0 đến cổng không có `solid`; với `assign` đủ người, không ai trùng chỗ và khoảng cách đôi một từ 0,55 m; chạy `campDay` 10 phút từng 250 ms thì bước không quá 0,3 m. Sai thì sửa mặt bằng, không nới điều kiện.

### A7. Nghiệm thu
- Ảnh trước ở `/tmp/ff/camps.jpg`. Chụp 10 nhóm ban ngày, tối 21 giờ, và góc từ trên chéo xuống. Xem từng ảnh, sửa đồ lơ lửng, chìm, xuyên nhau, người quay lưng vào việc, màu chói. Lặp đến khi mỗi trại nhận ra được khi bỏ tên.
- `node tools/pwa.mjs`, `npm test`, `node /tmp/ff/cdpc.mjs` không lỗi.

## Gói B: nước (worktree riêng, cổng 8792)

Chỉ sửa `dist/gpu.js` (nhánh `uKind==1` và phần nước của chương trình đất), phần nước và thác trong `dist/landscape.js` (từ "Build continuous rivers"), sương thác trong `dist/world.js` quanh dòng 2650, `dist/valley-cpu.js` nếu cần, và test liên quan. Không đụng tệp trại.

### B1. Chụp hiện trạng
Sông quanh đồi Minh (tầm mắt Minh và sát mặt nước), sông ngoài, hai hồ, từng thác (gần, xa), biển, ngày, hoàng hôn, đêm. Liệt kê lỗi nhìn thấy trước khi sửa.

### B2. Mặt nước
- Gợn sóng: pháp tuyến từ nhiều lớp nhiễu nhiều tỷ lệ, hai pha trôi theo dòng trộn nhau để không thấy lặp và không giật. Không dùng các sọc sin đều.
- Dòng chảy: theo hướng sông từ hình học sẵn có, nhanh ở giữa, chậm sát bờ, xoáy nhẹ quanh đá. Hồ gần như đứng yên, gợn gió nhỏ.
- Màu: hấp thụ theo độ sâu. Nông thấy đáy đá, sâu xanh rêu trầm. Không xanh ngọc đều màu.
- Phản chiếu: Fresnel, trời và bóng vách núi hoặc cây tối ở mép, vệt nắng vỡ nhỏ chứ không thành mảng trắng.
- Bọt: chỉ ở ghềnh, quanh đá, chân thác, mép bờ mỏng. Bọt tan theo nhiễu, không thành vành trắng đều.
- Mép nước và bờ ướt sẫm màu, không có đường cắt cứng.

### B3. Thác
- Màn nước gồm các dải sợi rơi nhanh dần, đứt quãng khi xuống thấp, mép rách, thấy đá ướt phía sau. Độ đục thay đổi theo sợi.
- Đỉnh thác nước trong cuộn qua mép, chân thác có bọt trắng lan và sương mềm, không phải hình cầu hay đĩa.
- Bỏ các hình khối bọt cứng nếu còn.

### B4. Giới hạn
- Không thêm lượt vẽ toàn màn hình. Thời gian khung hình ở `/tmp/ff/perf.mjs` không tăng quá 1 ms so với bản gốc đo cùng lúc.
- WebGL2 `mediump/highp` chạy được trên điện thoại: thời gian đưa vào shader phải được quấn vòng để không mất độ chính xác.
- Không đổi cao độ mặt nước, lòng sông, vị trí thác, vì thuyền, cá và đường đi dựa vào đó.
- Bản CPU chỉ cần màu gần giống.

### B5. Nghiệm thu
Ảnh trước, sau cùng góc, hai khung cách 0,5 giây để thấy dòng chảy. `npm test` đạt sau `node tools/pwa.mjs`.

## Gói C: ghép và phát hành (phiên chính)
1. Xem ảnh cả hai gói, trả lại nếu chưa đạt.
2. Ghép worktree nước, chạy lại `node tools/pwa.mjs`, `npm test`, `git diff --check`.
3. Kiểm tra giao diện ở 360, 390, 768, 1280 px. Đo khung hình.
4. Cập nhật `CHECKPOINT.md`, `CHECKLIST.md`, xóa `PLAN.md`, commit, đẩy `main`, so mã băm trên Pages.

## Gói D: trạm M1 đến M7 của Minh (ĐÃ DUYỆT HƯỚNG, làm mẫu M4 và M7 trước)
Người chơi yêu cầu đề xuất sau gói trại: các trạm lệch với cảnh và gặp lỗi tương tự. Ảnh hiện trạng: `/tmp/ff/minh/now2.jpg`. Mã: `dist/outpost-scene.js` (`fortress`, `tower`, `bastion`, `drawOutposts`), `dist/outpost-sites.js`.
Hướng: cùng một quân đội, bảy địa hình. M1 đập hồ, M2 đồn rừng, M3 mỏ đá, M4 hang dưới vách, M5 đầu cầu gỗ, M6 đài quan sát đỉnh cao, M7 tiền đồn chính gần sông. Giữ 8 người, lệnh, súng, drone, xe, kho, thời gian chuyến đi. Làm mẫu M4 và M7 trước, sau khi 2 trại mẫu được duyệt.
Người chơi duyệt ngày 2027-01-02: "duyệt bảng trên, làm mẫu 2 trạm trước, đồi cũng cần nghiên cứu chỉnh". Bắt đầu khi bộ đồ vật của 2 trại mẫu xong. Năm trạm còn lại chờ duyệt ảnh M4 và M7.

## Gói E · Đề bài ban đầu, E1 đã được duyệt
Người chơi duyệt ngày 2027-01-02: "ok duyệt hướng pháo đài trên mỏm đá, làm mẫu đợt 1 trước, giao subagent làm, bạn viết implementation chi tiết., xong đợt 1 tôi duyệt thì tiếp tục". E2 và E3 chưa được làm. Chó, mèo và đàn vật nuôi: đã duyệt đổi sang mẫu thật ("chó mèo và đàn vật nuôi cũng đổi mẫu thật nhé", "nhưng sẽ làm sau khi tôi duyệt đợt 1"), thuộc E2, không làm trong E1. Ảnh hiện trạng: `/tmp/ff/minh/h2.jpg` (từ trên), `/tmp/ff/minh/yard.jpg` (trong sân).
- E1 vỏ ngoài: tầng dưới thành mỏm đá tự nhiên, tường bê tông cũ và đá, chòi bớt giống mái đình. `tools/fort.py`.
- E2 sân vườn: lát đá xám, lối sỏi, rau và cây ăn quả thật, bò, gà, vịt, chó, mèo mẫu thật.
- E3 nhà cửa: gỗ bạc màu, mái tôn tối, bỏ bạt kẻ sọc, đồ dùng hằng ngày.
Giữ nguyên `dist/yard-plan.js`, tuyến tuần, chỗ trèo, tời, ụ súng, drone, điện, bản lưu và mẫu người.

### E1 chi tiết: pháo đài trên mỏm đá (worktree riêng, cổng 8794)

Mục tiêu: nhìn từ bờ sông, đây là một mỏm đá mọc lên từ lòng sông, trên lưng đá có tường phòng thủ cũ, dày, đã qua nhiều trận. Không còn cảm giác cái trống bê tông hai tầng. Vẫn phải là công trình mạnh nhất thung lũng.

Tệp được sửa: `tools/fort.py`, `dist/fort-cast.bin.gz` (do Blender xuất), `dist/watch-scene.js` (danh sách `fortParts`), `dist/world.js` (chỉ đoạn đặt tường quanh dòng 547 đến 575), `materialOf` trong `dist/gpu.js`, `tests.mjs`, `dist/offline.js`. Không đụng tệp trại, trạm, mã nước.
Xuất gói: `blender -b --factory-startup --python-exit-code 1 -P tools/fort.py -- dist`. Chạy lần đầu khi chưa sửa và xác nhận kết quả trùng gói hiện có, để biết công cụ còn tái lập được.

Độ cao: sân y=0, lối tuần dưới `LOW`=`lowerY` (khoảng -4), mặt nền `FLOOR`, mặt sông -9.168, đáy `BED`. Tọa độ trong gói là Int16 theo mm, mỗi lưới dưới 65536 đỉnh.

**E1.0 Ảnh gốc và ràng buộc.** Chụp trước khi sửa: 4 hướng từ bờ ngoài ngang tầm mắt, sát mặt nước, từ trên chéo xuống, mắt lính ở lối tuần dưới, mắt Minh nhìn ra từ mép sân, và 21 giờ. Đọc `lanes`, `climber`, `gunMounts`, `northMounts`, `links`, `lowerRim`, `segments`, `inward` trong `dist/defense.js`, `lowerPatrol` trong `dist/watch-scene.js`, `quay` trong `dist/yard-plan.js`, chỗ treo thuyền và tời trong `dist/boats.js`, `dist/river-scene.js`.

**E1.1 Mỏm đá, thay cho tường ngoài tầng dưới trong `quay()`.**
- Lưới mới `fortRock`, một khối liền bao quanh vòng `lowerRim`, từ `BED` lên đến ngay dưới lối tuần dưới. Chia đủ mịn (khoảng 0,35 đến 0,5 m), đẩy lồi lõm bằng nhiều lớp nhiễu: khối đá lớn, thớ đá nghiêng cùng hướng với vách núi phía sau, khe nứt. Pháp tuyến phẳng theo mặt đá ở cạnh gãy, không mượt như đất sét. Seed cố định.
- Hình dáng không đều theo vòng: vài chỗ đá nhô thành bậu, vài chỗ dốc đứng, chân đá xòe ra dưới nước. Bỏ hẳn các tấm `base`, `steel` và viền cam dưới `LOW`.
- Màu đỉnh: đá xám ấm cùng tông `cliff`, sẫm và ướt từ mặt nước lên 0,5 m, dải rêu xanh nâu loang phía trên vạch ướt, khe tối hơn.
- Vật liệu: cho `materialOf` trả 5 (đá, hàm `cliff()`) với `fortRock`, để khớp ảnh đá của thung lũng.
- Thêm 10 đến 16 tảng đá rời ở chân, chìm một phần, lệch cỡ. Vài bụi cây, cỏ, dây leo bám khe đá bằng mẫu tán lá có sẵn, chỉ ở chỗ không cản súng và lối trèo.
- Cấm: nhô ra quá mặt tường cũ ở dải trèo của từng `lanes` và chỗ kẻ địch đặt chân (`quay`); chạm lưới thép gai, đường thuyền, tời, tầm quay nòng súng; đá nối sang bờ ngoài; đá cao hơn mặt lối tuần dưới. Giữ một mặt ngửa duy nhất ở `lowerY` và ở y=0,045 như test đang đòi.

**E1.2 Tường trên, `ward`, `crest`, `column`.**
- Giữ mặt phẳng trong, ngoài và chiều cao lan can (có test khoảng trống cho lính và chó).
- Thay tấm bê tông đều bằng hai loại xen nhau theo đoạn, không theo nhịp đều: đá hộc xây vữa (viên to nhỏ khác nhau, mạch lõm) ở chân và góc, bê tông đổ có vệt ván khuôn ở trên. Mép sứt, vài chỗ vá bằng thép tấm bắt bu lông hoặc gỗ dày.
- Vệt ố chảy từ miệng thoát nước, chân tường ẩm, rêu ở mặt bắc. Làm bằng màu đỉnh và lớp `crafts` có sẵn.
- Trụ tròn đều tăm tắp đổi thành trụ đá vuông ở góc và chỗ súng, chỗ khác bỏ bớt. Lan can răng cưa không đều tăm tắp: vài đoạn chèn bao cát, tấm thép, lưới ngụy trang rủ nhẹ ra ngoài.
- Bỏ các vạch cam `d69243`. Thép xanh đen `233849`, `37576b` đổi sang xám thép trung tính, có gỉ nhẹ ở mối nối.

**E1.3 Lối tuần, `deck`, `quay`, `bunker`.**
- Mặt lối tuần từ gần trắng (`bdbbb1`, `c7c4b5`) về xám đá và đất bám, sẫm hơn khoảng 35%, vẫn đọc rõ ban đêm.
- `fortBunker`: mái tôn cũ phủ bao cát và lưới ngụy trang, tường bao cát hai bên. Giữ cửa sau và khe bắn.

**E1.4 Chòi gác `turret`.** Giữ chân cột, sàn, thang, cao độ mái 3,889 và khoảng trống cho lính đi dưới. Khung thép và gỗ dày, tường bao cát cùng thép tấm, mái tôn tối dốc nhẹ một phía, có dầm đua ra. Bỏ màu xanh ngọc và dáng mái đình. Ăng ten, đèn pha, hòm đạn giữ lại, tông trầm.

**E1.5 Ngoài phạm vi.** Không sửa nền sân, vườn, nhà, vật nuôi, người, cổng chuồng, hàng rào vườn. Nếu nền sân trắng làm ảnh lệch thì ghi vào báo cáo cho E2.

**E1.6 Test.** Giữ mọi test đang có về hai tầng tuần tra, lưới, hào nước và gói tường. Thêm một test đọc `fortRock` trong gói: mỗi đỉnh phía trên mặt nước nằm trong giới hạn cho phép so với mặt tường cũ ở dải trèo và ở chỗ đặt súng; không đỉnh nào cao hơn `lowerY`; vòng đá kín, không hở; không đỉnh nào chạm bờ ngoài.

**E1.7 Dung lượng và tốc độ.** `fort-cast.bin.gz` tăng không quá 600 KB. Thời gian khung hình nhìn từ trong sân và từ bờ nam tăng không quá 0,8 ms so với đo ngay trước đó.

**E1.8 Nghiệm thu.** Ảnh trước và sau cùng góc theo E1.0, 1920×1080, thêm một ảnh đang có giao tranh (kẻ địch trèo và súng bắn) để thấy không ai chui vào đá. So với ảnh thật của pháo đài đá ven sông hoặc đồn đảo. Bản không WebGL vẫn chạy. `node tools/pwa.mjs` rồi `npm test`.

## Gói F: rút gọn tính năng, Kiên làm đầu mối (ĐÃ DUYỆT, worktree riêng, cổng 8795, agent Haiku, 2 chặng)
Nguyên văn ngày 2027-01-02: "hiện tại đang có rất nhiều tính năng thừa [...] tuần nhanh 3 phút [...] Minh chỉ cần các tính năng sau: drone, xem list đàn em đang được phân công việc gì, đang làm gì. gọi bộ đàm cho nhân viên yêu cầu báo cáo tình hình công việc hiện tại. yêu cầu nấu món ăn, nếu không đủ nguyên liệu thì mai phải báo, nếu thiếu thịt cần thịt thì có chức năng báo tâm thịt và đưa cho mai làm. tính năng yêu cầu mai bưng đồ ăn lên để ăn. bỏ hết các tính năng của Kiên hiện tại, thêm tính năng cho Minh yêu cầu Kiên và đàn em chở Minh đến thị sát các trạm. Kiên chỉ có tính năng báo cáo tình hình chung của địa bàn và tháp tùng Minh đi thị sát các trạm va tất cả các thứ Minh muốn làm, ví dụ bật tắt đèn, etc, đều ra lệnh cho Kiên làm, Minh không cần trực tiếp tương tác"
Điểm vào mã: `dist/crew-orders.js` (`personalOrders`, `focusWatch`), `dist/game.js` (bảng và `data-a`), `dist/errands.js` (chuyến của Kiên), `dist/operations.js`, `dist/cookbook.js`, `dist/chef.js`, `dist/steward.js`, `dist/intercom.js` (`reportFrom`), `dist/pickup.js`, `dist/boats.js`. Bản lưu cũ phải mở được, chuyến đang đi của Kiên phải hoàn tất. Cần sửa các dòng trái quy tắc mới trong `AGENTS.md` và README.

Chốt ngày 2027-01-02, nguyên văn: "việc riêng của Minh thì giữ. 2. bỏ. 3. ok duyệt, bỏ tính năng ấn bản đồ thì xem trại đi, phải xem bằng drone chứ, phải làm cho như góc nhìn của Minh thật, không có drone thì đương nhiên ko thể xem các vùng đất khác"
(Mục 2 là Chuyến xe 04:17 và thương lượng với các trại: bỏ khỏi giao diện, giữ dữ liệu. Mục 3 là Bản đồ và Kho: chỉ để xem, nằm trong mục Kiên.)

Chặng 1: F4, F5, F2 (chưa có thị sát), F6, F1. Phiên chính duyệt diff và ảnh. Chặng 2: F3, F7, F8, F9.

### F0. Ba luật
1. **Minh chỉ thấy thứ mắt mình thấy.** Camera rời khỏi mắt Minh chỉ khi lái drone. Muốn thấy trại, trạm, đường, khách, zombie, kẻ đột nhập ở xa thì bay drone, đi thị sát, hoặc đứng trên chòi dùng ống nhòm từ đúng chỗ Minh đứng.
2. **Minh không tự thao tác thiết bị.** Mọi việc vận hành đi qua Kiên. Việc riêng của Minh thì tự làm.
3. **Không mất dữ liệu.** Bản lưu cũ mở được, số liệu kho giữ nguyên, chuyến đang chạy (Kiên đi tìm đồ, đội cứu viện, khách đang chờ) hoàn tất đúng như cũ. Không chuẩn hóa hay xóa trường trong bản lưu, chỉ ngừng dùng.

### F1. Thanh chính và khung ngoài, `dist/index.html`, `dist/game.js`
- Bốn nút: **Kiên**, **Đàn em**, **Mai**, **Drone**. Thay `activities, territory, map, bag`.
- Giữ: hồ sơ Minh, đồng hồ và thời tiết, độ no, sức lực, cài đặt, nút gần vật (`reach`) cho việc riêng của Minh.
- Bỏ nút bật tất cả đèn. Ô điện chỉ hiện số, chạm vào mở báo cáo điện của Kiên. Bỏ nút phóng to, thu nhỏ, góc nhìn ban đầu nếu chỉ dùng cho camera ngoài.
- `quickCall` mở danh sách Đàn em.
- Việc riêng của Minh (ngủ, ngồi ăn, câu cá, xem TV, ngắm sao, tắm, nghỉ sân thượng, phần riêng tư...) giữ nguyên chức năng, mở từ ô sức lực và độ no hoặc khi lại gần đồ vật. Không sửa, không mở để thử phần riêng tư, chỉ bảo đảm lối vào hiện có còn dùng được và kiểm tra bằng Node.
- Mỗi bảng một việc, nút cao ít nhất 44 px, không tràn ngang ở 360, 390, 768, 1280 px.

### F2. Kiên
Một bảng, ba phần:
- **Báo cáo địa bàn** (mở bảng là thấy, chỉ đọc): an ninh và đột nhập, điện, lương thực người và đàn, đạn, súng hỏng, 7 trạm M1 đến M7 (lệnh, quân số, người bị thương), khách dưới tời, tình hình các nhóm bên ngoài một dòng. Viết thành lời Kiên nói với "lão đại", tối đa khoảng 8 dòng, việc cần quyết định lên đầu. Lấy dữ liệu từ các hàm trạng thái có sẵn (`reportFrom`, `guardMenu`, `postStatus`, `stationList`, `broadcast`...). Liên kết phụ: **Kho** (chỉ xem) và **Bản đồ** (chỉ xem).
- **Đi thị sát**: chọn M1 đến M7, xem F3.
- **Sai việc**: đèn từng khu và tất cả, đèn rọi, hàng rào điện, ụ súng, lệnh thường trực của từng trạm, duyệt hoặc từ chối khách dưới tời. Dùng lại các hàm đổi trạng thái đang có. Chạm là thực hiện ngay, Kiên đáp một câu ngắn kiểu "Rõ, lão đại. ..." nói đúng việc vừa làm. Hết điện hay không làm được thì nói lý do.
- Duyệt khách: chỉ còn gửi hoặc đổi hàng trong kho và từ chối. Vẫn kiểm tra hạn chờ, lượt khách, hàng có sẵn trước khi trừ kho. Khách xin bảo hộ thì Kiên thay mặt từ chối khi hết hạn, không còn bảng thương lượng.
- Bỏ: tìm thuốc, tìm vật liệu, đi cùng trong sân, về tuần tra, theo dõi Kiên. Chuyến đã đi thì hoàn tất.

### F3. Thị sát trạm
- Đoàn: Minh, Kiên và 2 lính đang nghỉ ca. Không lấy người đang trực, không để trống chòi.
- Hành trình: Minh ra chỗ treo thuyền, thuyền riêng hạ xuống, qua sông tới bến của Minh, lên xe bán tải của trạm được chọn đang chờ ở bờ ngoài, chạy theo đường có sẵn tới trạm, trạm trưởng ra đón và báo cáo tại chỗ. Về theo đường ngược lại. Dùng lại `boats.js`, `privateRoutes`, `pickup.js`, đường trạm. Không tạo cầu hay đường mới.
- Nhìn qua mắt Minh ở đúng ghế, xoay đầu được. Thấy tay lái, mui xe, người ngồi cùng. Tới nơi Minh xuống xe và đi được trong sân trạm.
- Nút **Tới nơi luôn** và **Về nhà**. Trạng thái tính theo đồng hồ thực, lưu trong bản lưu, tải lại giữa đường vẫn đúng chỗ. Đóng game lâu thì đoàn đã về tới nhà.
- An toàn tuyệt đối: zombie và kẻ đột nhập không tấn công đoàn, không ai bị thương. Nếu trên đồi có đột nhập lúc Minh vắng, đội gác tự xử lý.
- Không mở chuyến khi xe của trạm đó đang đi cứu viện: Kiên báo lý do và giờ xe về. Số chuyến xe chỉ tăng khi xe về trạm.

### F4. Đàn em
- Danh sách theo nhóm: Trong nhà (Kiên, Tâm, Mai), Chòi gác, Tuần chó, Đang nghỉ ca, rồi M1 đến M7 (trạm trưởng và quân số). Mỗi dòng: tên, việc được giao, đang làm gì lúc này.
- Chạm một người: nút duy nhất **Gọi bộ đàm**. Người đó báo cáo công việc hiện tại bằng lời riêng, có giọng nói như hiện tại. Người đang ngủ thì báo đang ngủ, không đánh thức.
- Bỏ: tuần nhanh, quan sát kỹ, tập lệnh cho chó, gác ở đây, đi cùng, về vị trí, lệnh tưới, thu hoạch, hái táo, xem camera theo người. Xóa `focusWatch` phía người chơi. Nếu hoạt cảnh tập lệnh còn được tự động gọi thì giữ.
- Chạm vào lính trong cảnh mở đúng bảng này.

### F5. Mai
- **Gọi món**: danh sách món, tìm nhanh. Món đủ đồ bấm là nấu. Món thiếu vẫn bấm được: Mai nói rõ thiếu gì và thiếu bao nhiêu.
- Thiếu thịt: hiện **Bảo Tâm làm thịt**. Chọn đàn đúng loại thịt, xác nhận rõ làm một con nào, giữ quy tắc còn ít nhất hai con trưởng thành. Tâm làm thịt, mang sang bếp, Mai tự nấu món đã gọi. Món chờ được lưu trong bản lưu, có nút hủy. Không bao giờ làm thịt khi chưa xác nhận.
- Thiếu thứ Tâm trồng hoặc thu được: Mai báo Tâm lo và ước tính lúc có, lấy từ dự báo sẵn có.
- **Bưng lên đây**: khi món xong, Mai mang tới chỗ Minh ngồi gần nhất. Giữ chế độ tự phục vụ lúc độ no từ 80% trở xuống.
- Minh không tự nấu, không mở lò, máy trộn. Công thức 120 món giữ làm danh sách gọi món.

### F6. Drone và bản đồ
- Drone giữ nguyên, kể cả bản đồ chọn điểm bay (`airMap`). Từ bảng Kiên, chạm một trại hay trạm trên bản đồ không đổi camera, chỉ hiện tên và câu gợi ý dùng drone hoặc đi thị sát, kèm nút **Cho drone bay tới** mở drone với điểm đến đó nếu còn pin.
- Gỡ khỏi giao diện mọi camera từ xa: xem trại, xem trạm, theo xe, theo đoàn, theo khách, xem chợ, xem ụ, xem đột nhập, xem rìa, xem zombie, xem lính, xem đàn vật nuôi, xem phòng Mai từ xa, ngắm cảnh, chuyến xe 04:17. Các hàm tương ứng trong `world.js` (`observe, observeOutpost, districtView, followTraveler, inspectMember, trailView, overlook, screening, scope, inspectGun, inspectRim, vista, followSteward, depart`...) xóa khi không còn nơi nào gọi, kể cả phần riêng tư và test.
- Cảnh báo đột nhập và khách tới: chỉ là một câu của Kiên, không đổi camera.
- Chòi quan sát và ống nhòm: giữ, vì là mắt Minh ở đúng vị trí.

### F7. Tự động thay cho việc đã bỏ
- Cấp đạn cho đội gác, chế bộ dụng cụ, sửa súng: đội tự làm theo giờ khi có vật tư, trừ kho như cũ, chạy đúng cả khi đóng game.
- Rà từng tài nguyên trước đây chỉ có từ chuyến của Kiên hoặc chiến dịch (củi, sắt, vải, thuốc, đạn). Thứ nào mất nguồn thì cho nguồn nhỏ tự động từ các trạm gửi về mỗi ngày, để không bao giờ cạn vĩnh viễn. Ghi rõ con số trong báo cáo.
- 7 loại chiến dịch: bỏ bảng ra lệnh. Việc đang chạy hoàn tất. Các nhóm bên ngoài và trạm vẫn tự sống theo mô phỏng.

### F8. Dọn mã và quy tắc
- Xóa mã, CSS, chữ trợ giúp không còn dùng. Mục tiêu là tổng số dòng giảm.
- Sửa `AGENTS.md` cho khớp luật mới: phần Kiên chỉ nhận lệnh tìm thuốc, phần ghé thăm và quan sát mọi nơi, phần thanh chính Minh, Căn cứ, Bản đồ, Kho, phần duyệt thỏa thuận bảo hộ, phần điều lính chiến dịch. Thêm ba luật ở F0. Giữ nguyên các quy tắc khác.
- Sửa README và hướng dẫn trong game (`tools/guide.mjs` nếu dùng) cho đúng tính năng còn lại.

### F9. Test và nghiệm thu
- Test mới: thiếu đồ thì Mai báo đúng số; thiếu thịt thì chưa xác nhận không con nào bị làm, xác nhận thì một con, thịt vào bếp đúng một lần, món được nấu, tải lại giữa chừng vẫn đúng; thị sát đủ 7 trạm, tải lại từng chặng, đi về đúng chỗ, không ai bị thương, không trừ kho; mọi lệnh sai việc đổi đúng trạng thái; không nút nào trong giao diện gọi camera từ xa; bản lưu cũ có chuyến của Kiên, chiến dịch và chương 04:17 đang dở vẫn mở và hoàn tất; đội tự cấp đạn, tự sửa súng khi đóng game.
- Test cũ của tính năng đã bỏ: xóa và liệt kê trong báo cáo. Test mô phỏng không liên quan giữ nguyên.
- Chụp 4 bảng ở 360, 390, 768, 1280 px, và chuỗi ảnh một chuyến thị sát: lên thuyền, trên sông, trong xe, tới trạm, trạm trưởng báo cáo.
- `node tools/pwa.mjs`, `npm test`, `git diff --check`.
