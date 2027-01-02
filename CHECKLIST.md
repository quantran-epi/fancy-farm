# Last Survival · Tiến độ ngày 02/01/2027

## Đồi Minh theo phong cách M4/M7 · 02/01/2027

- [x] Người chơi duyệt phong cách và yêu cầu kế hoạch triển khai, cập nhật từng mốc.
- [x] Hiên chỉ huy, mái bạt sân thượng, đường lát đá.
- [x] Nhà lính, bếp, nhà nông cụ, kho và mái drone.
- [x] Sân tăng gia và bờ ao.
- [ ] Kiểm tra sinh hoạt, góc nhìn, ban đêm và máy yếu.

## Thị sát M1–M7 · 02/01/2027

- [x] Ghi yêu cầu đầy đủ vào CHECKPOINT-GOI-VIEC.md.
- [x] Lưu logic 7 tuyến và kiểm tra cả lượt đi và về trên `goi/thi-sat` 17a5303.
- [ ] Ghép với main 4999f5f, giữ hai mẫu M4/M7.
- [ ] Nối Kiên, mắt Minh, thang, thuyền, xe đón có tài xế, trạm trưởng, đi bộ và về nhà.
- [ ] Kiểm tra ảnh toàn bộ hành trình trong app, lưu và mở lại, đổi ca, sự cố xe bận và ngoại tuyến.

## Thế giới bên ngoài và khuôn viên · 02/01/2027

- [x] Thay đường nhựa và cầu bê tông bằng đường mòn đất, cầu gỗ. Giữ nguyên tọa độ, giờ đi và chi phí.
- [x] Chia vùng cây, một đồi anh đào, nền cỏ liền màu, cảnh xa nhạt dần, zombie tụ đàn.
- [x] Ảnh bề mặt thật cho cỏ, đất, đá, cát; cây bằng cành lá cắt từ ảnh; nước phản chiếu trời.
- [x] Ảnh gỗ, bê tông, sơn gỉ, vải, lông cho trại, tường thành, cầu, xe, người, thú.
- [x] Giảm thú rừng, thay bằng mẫu thật cho hươu, dê, lợn rừng, cáo, đại bàng, hải âu, cá chép, cá heo, cá voi, rùa. Nước hồ trong, lá súng và đá sông tự nhiên.
- [x] Gói A5–A6. Chia thợ theo việc ở xưởng xe, sửa đường đi quanh vật cản, thử 10 phút ở trại 0 và 2.
- [x] Cập nhật vật liệu, xe tháo máy, đèn và cử chỉ làm việc. Kiểm tra năm góc ở mỗi trại mẫu, gồm cảnh 21 giờ.
- [ ] Đo chi phí vẽ hai trại trên Chrome headless.
- [x] Gói B2–B3. Dùng dòng chảy riêng của sông, hồ và biển. Làm lại bọt, màu nước nông sâu, màn nước và sương chân thác.
- [ ] Gói B4–B5. Duyệt ảnh và kiểm tra mức tăng thời gian khung hình tối đa 1 ms trên Chrome headless.
- [ ] Dựng lại trại dân cho giống nơi có người sống.
- [x] Người chơi duyệt trại mẫu 0 và 2.
- [x] Nhà thuyền chân đồi, hai lính, lối vào tời, bản lưu cũ.
- [x] Đưa hai mẫu M4 và M7 lên main để duyệt trong game.
- [x] Người chơi đã duyệt M4 và M7 trong game.
- [x] M1 bên đập hồ.
- [x] M2 trong rừng.
- [x] M3 ở mỏ đá.
- [x] M5 tại đầu cầu gỗ.
- [x] M6 trên đỉnh cao.
- [x] Bản thử E1 trên nhánh `goi/doi-e1-0201`. Dựng mỏm đá, tường và chòi, kiểm tra 10 góc cả lúc giao tranh.
- [x] E1 đã ghép và được duyệt. Đã sửa sân, vườn và nhà cửa trên đồi.
- [ ] Đo trên Chrome, kiểm tra các trạm khi vào game và thay mẫu vật nuôi theo kế hoạch.
- [ ] Rút gọn tính năng, mọi việc vận hành qua Kiên, chỉ xem nơi xa bằng drone hoặc đi thị sát.
- [x] Nhà bếp riêng, nhà Minh một tầng, Nhà chung hai tầng, bỏ bàn bi-a. `npm test` đạt 509/509.
- [ ] Xem trên điện thoại thật.

## Mặt bắc, tường thành và tốc độ vẽ · 02/01/2027

- [x] Xoay, kéo và phóng toàn cảnh không còn mất tường thành.
- [x] Hai chòi súng mặt bắc có xạ thủ và đèn, không chặn lối tuần của lính dắt chó.
- [x] Giảm thời gian vẽ ban đêm 10–29% tùy góc, tự hạ độ nét khi máy chậm. `npm test` đạt 507/507.
- [ ] Đo trên điện thoại thật.

## Mẫu Mai theo GLB có xương · 02/01/2027

- [x] Gắn 17 xương, khớp chiều dài tay chân, giữ nguyên file GLB gốc bằng SHA-256.
- [x] Mắt, mí, miệng và tóc dùng chung cho cảnh mặc đồ; kiểm tra bốn khung hình, kéo, nhìn xuống/ lên và Dừng.
- [x] Dùng chung lưới thân và tay chân với lớp trang phục tách riêng. Kiểm tra đường nối vai tới bàn tay, chiều dài xương và đỉnh đùi không đi theo đai váy.
- [x] Kiểm tra phản lực trên đỉnh lưới, năm tư thế, thanh trạng thái theo nhịp kéo, giảm khi dừng và chu kỳ hồi phục. `npm test` đạt 499/499.
- [x] Chỉnh môi khép và mở, kiểm tra ba góc cận mặt. Kiểm tra khối hông, màu trên lưới chung, khôi phục khi mặc đồ, hiệu ứng không lặp và không chuyển sang phiên mới. `npm test` đạt 501/501.
- [ ] Nếu cần tà váy và tua lưng chuyển động độc lập với hông, thêm xương riêng.

## Trọng lực và phản lực trong phiên riêng · 02/01/2027

- [x] Cập nhật hai lưới thân. Kiểm tra độ dàn theo tư thế, độ nảy khi tiếp xúc, giới hạn khi đảo chiều liên tục, giảm chuyển động, điểm neo và góc nhìn.
- [x] Dựng lại bộ đệm, kiểm thử tự động và thử điều khiển bằng Chrome headless cách ly.

## Biểu cảm và chuyển động của Mai · 01/01/2027

- [x] Giữ khuôn mặt khi nghỉ. Kiểm tra mí, màu má, môi, gốc lưỡi, chuyển động lồng ngực và độ hồi của bề mặt ở cả ba tư thế.
- [x] Kiểm thử Chrome headless với hồ sơ tạm, hai bộ dựng, bốn chiều rộng, thao tác kéo, đổi góc, đổi tư thế giữa chừng và Dừng.

## Tỉ lệ và dáng đi của Mai trong buổi hẹn · 01/01/2027

- [x] Chọn Mai cao 1,67 m. Căn độ cao vai, eo, hông và gối theo tỉ lệ cơ thể nữ trưởng thành. Dùng chung chiều dài đùi và cẳng chân khi đi tới, chờ và đổi tư thế trong phiên riêng.
- [x] Đồng bộ nhịp tay với chân đối diện, thả lỏng bàn tay, hạ trọng tâm khi bước dài và giữ chân trụ trên sàn. Chỉ thay tốc độ đi trong nhà của Mai khi tới buổi hẹn.
- [x] Dựng lại má, cằm, mí mắt, lông mày và môi. Sửa vai áo, vạt áo, đai eo, ống quần và giày cho vừa dáng mới. Giữ nguyên mẫu khi nấu ăn và sinh hoạt thường ngày.
- [x] Căn hai đầu hành trình và chuyển động khi tiếp xúc cho cả ba tư thế. Kiểm tra đổi tư thế giữa chừng, chuyển góc, kéo ngược chiều và dừng.
- [x] Đã kiểm tra hình ở nhiều góc bằng WASM và chạy lại 496/496 bài kiểm thử sau khi dựng gói cuối.
- [ ] Đo trên Safari iOS và Chrome Android. Xem lại bàn chân lúc qua cửa và dừng, khuỷu tay khi xoay người, độ mượt khi kéo và khả năng khóa lại khi rời ứng dụng.

## Mô hình Mai và tiếp xúc trong phiên riêng · 01/01/2027

- [x] Dựng liền lưng, eo và hông Mai. Chỉnh đường hàm, mắt, môi và dáng người cho mẫu riêng. Giữ các mẫu làm việc, đi lại và ngủ.
- [x] Neo tay vào vai và điểm tì ở cả ba tư thế. Kéo lùi hết cỡ tạo khoảng cách. Khi chạm, bề mặt thay đổi theo độ sâu và thu lại khi rời nhau. Đồng bộ môi, hàm và lưỡi với thao tác của người chơi.
- [x] Thêm **Nhìn xuống** và **Nhìn lên** ngay trong phiên. Giữ góc nhìn thứ nhất, thao tác kéo, phím mũi tên, khóa khi ẩn trang và nút Dừng.
- [x] Kiểm tra lưới, điểm chạm và độ che khuất trên bộ dựng phần mềm ở khung dọc và ngang. Cả 494 bài kiểm thử đều qua.
- [ ] Kiểm tra trên điện thoại thật, nhất là độ mượt khi vừa kéo ngang vừa đổi góc nhìn và khi quay lại sau khi khóa màn hình.

## Điều khiển hai nhân vật 3D trong phiên riêng · 01/01/2027

- [x] Tách hai mẫu người lớn 3D khỏi nhân vật sinh hoạt. Mai vẫn mặc trang phục khi đi tới và chờ. Sau khi mở khóa, xác nhận 18+ và tự chọn tư thế, cảnh riêng diễn ra trên giường Minh. Giữ điều khiển kéo và phím mũi tên, đổi ba tư thế, thả tay giữ vị trí, bấm Dừng để kết thúc.

## Chân dung Mai ở cự ly gần · 01/01/2027

- [x] Làm lại đường nét gương mặt, mắt và tóc của Mai ngoài giờ làm. Cập nhật chớp mắt, trâm hoa và khuyên tai. Giữ nguyên các mẫu khi làm bếp, ngủ và đi lại trong khu nhà.

## Camera khi điều khiển trực tiếp · 01/01/2027

- [x] Căn góc mắt Minh theo chiều cao đầu của Mai khi đổi tư thế. Giữ khuôn mặt trong khung ở màn hình ngang và dọc. Cảm biến nghiêng tạm nhường cho điều khiển bằng tay trong lúc gặp. Thả tay vẫn giữ độ nghiêng, không chạy lặp.

## Cuộc hẹn riêng của Minh và Mai · 01/01/2027

- [x] Minh rảnh có thể mời Mai bất kỳ giờ nào từ nhà hoặc sân. Mai tạm ngừng ca, kể cả khi đang ngủ hoặc nấu ăn. Cuộc hẹn ở ngôi thứ nhất có ba tư thế, kéo dọc để điều khiển, kéo ngang để nghiêng, hỗ trợ phím mũi tên. Thả tay giữ vị trí, bấm Dừng để kết thúc. Đã thử đổi liên tục và khóa lại khi ẩn ứng dụng.

## Ánh sáng · 01/01/2027

- [x] Đèn sân, thành, nhà, Nhà chung, kho và bốn chòi súng đúng vị trí bóng đèn ở zoom 0,34 / 0,62 / 1,3 / 1,7.
- [x] Mất điện thì tắt hết đèn nhà, đèn rọi và đèn báo lưới. Đèn pin chạy pin riêng vẫn sáng.
- [x] Sửa lỗi nhìn xa làm mất người, thú và đèn.
- [x] WebGL thật lúc 21 giờ không có lỗi shader. Khổ 360, 390, 768, 1280 không tràn ngang, nút nhỏ nhất 44 px.

## Đảo của Minh · 01/01/2027

- [x] Hạ nền ngoài, khép sông bắc và tách đường xe khỏi hào. Chuyển mốc đường, bến, chợ về cao độ tương đối.
- [x] Bốn chòi cho xạ thủ, kho cách chòi, mặt sàn không chồng. Kiểm diện tích tam giác trong gói thật.
- [x] Kiểm khóa cục bộ và hủy cuộc gọi trên đường đi bằng Node với dữ liệu giả.

## Hai lớp thành · 01/01/2027

- [x] Thành trên: dời chân chòi và giằng chéo khỏi đường tuần. Tách sân bằng rào gỗ có cổng, không cấp điện.
- [x] Thành dưới: hai đội dắt chó, bốn xạ thủ giữ ụ và lưới điện ngoài vách. Không nối điện hoặc đạn từ trại ngoài.
- [x] Guồng quay trên nước. Gà và máng nằm trong chuồng vát góc, cách đường tuần.

## Đội chó tập theo lệnh và chòi báo hiệu · 01/01/2027

- [x] Ra lệnh trực tiếp cho người đang trực. Bài tập 15 giây gồm huýt sáo gọi đàn, ra hiệu ngồi, cho đánh hơi, tỏa ra và thu đội hình. Chờ hết cua mới tập. Giữ nguyên quãng đường khi dừng, tải lại hoặc chuyển sang tuần nhanh.
- [x] Lính chòi nghe lệnh, quan sát, ghi sổ, quay vào sân ra hiệu rồi canh tiếp. Từ sân có thể bấm Xem ngay. Báo động thật ngắt bài tập, không làm mất người trực.
- [x] 10 bài kiểm tra liên quan đạt. Đã cập nhật bộ nhớ đệm.
- [ ] Tiếp theo thêm cử chỉ giữa Minh và người tới gặp, giao việc riêng cho Tâm và Mai.

## Ra lệnh tại điểm hẹn · 01/01/2027

- [x] Khi gặp trong sân, có thể giao cho lính gác tại đó 3 phút nếu còn đủ ca. Họ quay ra quan sát, giơ ống nhòm, nghe bộ đàm rồi trở về nhận lại chòi hoặc đội chó. Có thể cho về sớm. Kiên nhận lệnh Đi cùng tôi từ chính điểm hẹn.
- [x] Lúc gặp, Nghe báo cáo cho biết tình hình gác và tuần tra, thức ăn vật nuôi hoặc số bữa bếp có thể nấu. Hướng dẫn điều khiển ở đầu README.md.
- [x] 457/457 bài kiểm thử đạt. Đã thử gọi Hải, chạm người, giao gác tại chỗ, mở lại qua bộ đàm và cho về trên Chromium cảm ứng 358×712. Kiểm tra trên 740×384 khi nâng bản f1cd24d lên bản có lối tắt bộ đàm, giữ lượt chơi đang mở và khôi phục bàn giao sau khi tải lại ngoại tuyến.
- Phạm vi hiện tại gồm sân, nhà Minh và điểm hẹn ngoài sân khi xem chòi hoặc Nhà chung. Ở trạm M1–M7, Minh ra lệnh qua trạm trưởng. Không gọi người ngoài vào căn cứ. Chưa đo hiệu năng trên điện thoại thật.

## Chạm trực tiếp trong sân và trong nhà · 01/01/2027

- [x] Nút bộ đàm cạnh ngón cái phải mở danh sách đội ở nhà hoặc người đang tới. Đổi đèn khi họ đến. Giữ nguyên bốn mục điều hướng chính.
- [x] Khi chạm, dò mặt tam giác gần nhất theo hướng nhìn. Gắn người vào từng bộ phận của mẫu 3D, chó tuần vào người dắt, cây vào ô ruộng. Chạm bộ phận của con vật mở đúng đàn, chạm chòi để gọi người trực, chạm ụ súng để xem đúng ụ. Chạm lính tại màn hình trạm để liên lạc trạm trưởng.
- [x] Chạm công trình, cầu câu, máy móc, đồ đạc và thú cưng để tương tác. Chạm nền trống có lối để đi, đẩy cần để ngắt. Các chi tiết trang trí không có hành động riêng. Không tự chi vật tư khi mở bảng.
- [x] 455/455 kiểm thử và kiểm tra hướng dẫn đạt. Trên Chromium cảm ứng 390×780 đã thử gọi qua nút nhanh, chạm Hải khi đến, cho về sớm rồi chạm từ xa vào chuồng để Minh đi tới.
- [x] Đã kiểm tra cập nhật ngoại tuyến và bổ sung lệnh khi gặp trực tiếp.

## Hẹn gặp bằng bộ đàm · 01/01/2027

- [x] Chọn Đến chỗ tôi trên bảng lệnh. Tại chòi và Nhà chung có thể hẹn ra sân. Mỗi lần hẹn một người tại vị trí Minh lúc gọi. Khi đến, họ quay về phía Minh, vẫy tay, chờ 45 giây rồi trở về hoặc nghe lệnh Về vị trí.
- [x] Tính đường qua lối đi, cửa và cổng trượt. Người thay đến chòi hoặc đón đội chó rồi người trực mới rời đi. Lưu giờ bàn giao và đường về cùng bản lưu. Kiểm tra ca, nguồn điện, bữa ăn và việc đang làm.
- [x] Thử bằng Chromium giả lập cảm ứng 390×780. Gọi Hải qua bộ đàm, tua đến lúc gặp, chạm vào người mở đúng bảng lệnh. 5 bài hồi quy chọn lọc đạt, gồm tải lại, WebGL, đèn trên cầu, quyền mở thẻ và kiểm tra đủ 4 chòi, 2 đội tuần.
- [x] Chạm đồ vật, thêm lối tắt bộ đàm và chạy lại toàn bộ kiểm thử.

## Lệnh trực tiếp theo người · 01/01/2027

- [x] Chạm vào người trong góc nhìn của Minh, tên trong Nhà chung, thẻ nhân sự hoặc người đang trực ở màn hình chòi để mở đúng bảng lệnh. Dùng mã của người đang trực, không dùng số chòi làm tên lính.
- [x] Có thể tăng nhịp tuần chó, yêu cầu lính dùng ống nhòm, cho Kiên theo Minh hoặc tìm thuốc và vật liệu, nhờ Tâm ưu tiên việc đã sẵn sàng, nhờ Mai làm món đủ nguyên liệu. Không tự nhận việc khi chỉ mở bảng.
- [x] 19 bài chọn lọc cùng 2 bài mới đạt. Kiểm tra chạm từ đầu tới chân trước và sau đổi ca, nhịp tuần, tải lại và hủy lệnh.
- [x] Nối bộ đàm với đường đi tới Minh.

## Chuyến xe và cáng cứu thương · 01/01/2027

- [x] Bắt đầu từ main f1cd24d. Mỗi nhóm cử đúng người trong cảnh xe khách. Người khuân cáng đồng bộ bước và tay, người bệnh có gối, chăn và nhịp thở. Dùng lại một mẫu đầu đang ngủ trong gói Blender cho người bệnh, không gán vào lịch trực. Giữ nguyên lựa chọn và kết thúc.
- [x] 9 bài kiểm tra chọn lọc đạt, gồm các góc quay và hai lựa chọn. Đã tạo lại bộ nhớ đệm.
- [x] Lệnh trực tiếp và bộ đàm được tiếp tục ở mốc bên trên.

## Nhân vật ngoài Minh

- [x] Mắt Minh, chòi, ống nhòm, toàn cảnh và drone dùng chung mẫu Blender ở cả hai mức chi tiết.
- [x] Xử lý nhân vật riêng ở cảnh kể chuyện xe khách và bệnh nhân nằm cáng.

- [x] Mai, Tâm, Kiên. [So hình trong game](tools/characters/cast/home.jpg), chân dung, hai bộ dựng hình, điểm chạm tay và dự phòng lưới xa.
- [x] 12 người trực chòi và tuần chó, cả hai ca và khi nghỉ tại Nhà chung.
- [x] Người của 7 trạm và 5 nhóm bên ngoài.
- [x] Kẻ đột nhập và zombie. Kiểm tra ngưỡng chi tiết cùng bộ nhớ ngoại tuyến.
- [x] [Drone trên bản đồ thật](tools/characters/cast/drone.jpg), hai bộ dựng hình. Mở được game khi gói zombie chưa về, phục hồi sau lỗi cập nhật PWA.

## Minh 3D

- [x] **01/01/2027 · Chân dung** Dùng ảnh 480×544 kết xuất từ Minh.blend cho HUD, thanh dưới và hồ sơ. Chụp lại màn hình dọc nhỏ, dọc thường và ngang. Bản ngoại tuyến có cả ảnh và nền núi.
- [x] **Tạo hình** [So dáng đứng, mặt, quần áo](tools/characters/minh/studio.jpg) và kiểm tra bước chân qua drone. 14.884 tam giác kể cả bộ đàm.
- [x] **Tầm mắt** [Chụp trước và sau](tools/characters/minh/first-person.jpg) khi cúi và bước. Vạt áo và khuy đồng, tay vung ngược chân. Kiểm tra chỗ đặt giày ở 40 tổ hợp góc, tỷ lệ và bước. Sau khi thêm cúc, toàn thân và bộ đàm có 14.972 tam giác.

**Kế hoạch tích hợp trên điện thoại · 01/01/2027**

Mục tiêu là nhận ra cùng một Minh ở ảnh hồ sơ, qua camera drone và khi nhìn xuống tay áo, giày hoặc bộ đàm. Giữ cách chơi bằng mắt Minh. [Mẫu ba góc](tools/characters/minh/Minh-views.png) · [Ảnh cận cảnh](tools/characters/minh/Minh.png) · [Nguồn Blender và GLB](tools/characters/minh/) · [Điểm tiếp tục](CHECKPOINT.md#minh-3d).

### 0. Những gì đã xác minh trên `b286adf`

- [x] **M0.1** Đọc [Minh.glb](tools/characters/minh/Minh.glb). Tệp có 2.243.000 byte, 9 phần, 76.703 tam giác, chưa có khung xương hoặc hoạt ảnh. Riêng đầu và ba lô chiếm 44.687 tam giác.
- [x] **M0.2** Xác định đường tải trong [world.js](dist/world.js). Chân dung dùng `farmer` có 7.860 tam giác. Thân `torso` có 7.300, mỗi `boot` có 320. Động tác tay và các tư thế khác được dựng riêng.
- [x] **M0.3** Đo [village.bin.gz](dist/village.bin.gz) được 2.266.231 byte nén và 4.273.224 byte giải nén. [Bộ nạp](dist/world.js) đặt gói tại byte 65.536, trước [vùng Nhà chung](dist/warehouse.js) bắt đầu ở byte 4.340.000. Phần có thể tăng thêm là **1.240 byte**. Mốc 4.390.000 ở sau Nhà chung, không dùng để tính phần trống của gói này.

### 1. Chuẩn bị bản nhẹ và thử chân dung trước

- [ ] **M1.1** Chụp bản hiện tại ở cùng giờ, ánh sáng và độ phân giải cho bốn cảnh gồm hồ sơ, đứng ngoài sân qua drone, cúi nhìn tay và nghe bộ đàm. Lưu số đo ban đầu theo bảng ở mục 5.
- [x] **M1.2** Tạo bản làm việc từ [Minh.blend](tools/characters/minh/Minh.blend). Giữ nguyên bản gốc, bỏ đế, phông, đèn và máy ảnh khi xuất nhân vật. Chuyển tay đang giữ quai và cầm máy về tư thế có thể cử động, tách bộ đàm khỏi bàn tay.
- [x] **M1.3** Giảm chi tiết ở mặt khuất, tóc, gân mũ, cuộn chăn và khóa ba lô trước. Giữ đường nét khuôn mặt, mũ cam có huy hiệu cây, khăn đỏ, áo xanh, giày nâu và ba lô. Chuyển chi tiết nhỏ sang màu đỉnh và bóng đổ sẵn để cả hai bộ dựng hình đọc được.
- [x] **M1.4** Thử khoảng 8.000–15.000 tam giác cho một nhân vật toàn thân đang hiển thị, tính cả đồ đeo. Ghi số đỉnh và tam giác từng phần. Đây là mục tiêu thử nghiệm, quyết định cuối theo số đo trên máy thật và giới hạn ở M0.3. Chân dung và toàn thân có thể dùng mức chi tiết khác nhau.
- [x] **M1.5** Làm lệnh xuất lặp lại được với Blender từ thư mục tạm. Đổi trục và tỉ lệ theo [models.py](models.py) và [meshlib.py](tools/meshlib.py). Kiểm tra chân chạm đất, mặt hướng đúng, trái phải đúng, màu da và pháp tuyến không đảo.
- [x] **M1.6** Thử thay riêng `farmer` trong bản dựng thử. So ảnh hồ sơ ở kích thước thật trên màn hình dọc và ngang. Mặt, mũ và khăn hiện đủ trong khung tròn, hình rõ ở cỡ nhỏ và các biểu tượng khác giữ nguyên.
- [x] **M1.7** Tính mỗi mẫu theo công thức `12 × số đỉnh + 6 × số tam giác`. Mẫu `farmer` hiện chiếm 96.456 byte. Nếu chỉ thay mẫu này, bản mới được dùng tối đa 97.696 byte trong gói hiện tại. Kiểm tra lại toàn gói theo `65.536 + số byte giải nén ≤ lodgeBase`. Nếu vượt ngưỡng, giảm tiếp chi tiết hoặc dùng chung bộ phận giữa các tư thế. Nếu cần gói riêng, kiểm tra vùng nhớ và cách tải trước khi dùng. Giữ nguyên phép kiểm tra giới hạn.

[Ảnh dọc, ngang, lệnh Blender và số đo M1](tools/characters/minh/README.md). [Ảnh toàn thân, tay, bộ đàm và bảng bộ phận M2](tools/characters/minh/README.md#ghép-chuyển-động-vào-game). Còn thiếu số đo điện thoại thật.

**Mốc bàn giao đầu tiên** gồm ảnh chân dung trước và sau, lệnh xuất, số tam giác và dung lượng gói. Chỉ đánh dấu các mục đã kiểm chứng.

### 2. Ghép bộ phận và chuyển động

- [x] **M2.1** Lập bảng đối chiếu 9 phần nguồn với đầu, thân, cánh tay, cẳng tay, bàn tay, đùi, cẳng chân, giày và phụ kiện trong game. Đặt điểm xoay ở cổ, vai, khuỷu, cổ tay, hông, gối và cổ chân. Dùng thử các khớp hiện có trong [rig.js](dist/rig.js) trước khi bổ sung khung xương.
- [x] **M2.2** Đối chiếu `torso`, `boot`, `upperArm`, `forearm`, `grip`, `seated`, `angler`, `seatedLegs` và `sleepy`. Tách phần riêng của Minh ở nơi lính hoặc người khác dùng chung. Kiểm tra Kiên, lính gác và người trên cáng vẫn có đúng tay chân, trang phục.
- [x] **M2.3** Gắn khăn theo cổ, quai và ba lô theo thân, bộ đàm theo tay khi sử dụng. Khi hai tay bận, cất bộ đàm. Kiểm tra lúc quay đầu, giơ tay, ngồi và nằm để đồ đeo không xuyên mặt, ghế hay giường.
- [x] **M2.4** Xuất đồng bộ dữ liệu hình học và [models.json](dist/models.json). Kiểm tra từng chỉ số tam giác, vị trí đầu và cuối mỗi khối dữ liệu, không chồng vùng nhớ. Dựng lại từ đầu trong thư mục sạch và so danh sách bộ phận cùng kích thước.
- [x] **M2.5** Xem Minh qua drone từ trước, sau, hai bên và trên cao khi đứng, đi, dừng, xoay và qua cửa. Bàn chân bám mặt đất, bước trái phải so le, bóng theo người và không có nhân vật thứ hai.

### 3. Góc nhìn của Minh và thao tác

- [x] **M3.1** Trong [minh-view.js](dist/minh-view.js), kiểm tra `firstBody` và `minhParts` khi nhìn thẳng, cúi hết mức, ngẩng và quay nhanh. Thấy tay áo, bàn tay và giày đúng lúc. Đầu, tóc, khăn, ba lô không che máy quay. Chỉ ẩn bộ phận của Minh.
- [x] **M3.2** Đi từ sân vào nhà, mở cửa, lên tháp, dùng ống nhòm rồi quay về. Mắt theo đúng độ cao từng tư thế, bàn tay chạm đúng tay nắm. Mở và đóng bản đồ giữ vị trí và hướng nhìn, không thêm nút đổi sang toàn cảnh.
- [x] **M3.3** Dùng bộ đàm, xem giờ và cất đồ theo [gestures.js](dist/gestures.js). Máy theo tay từ lúc lấy ra, đưa lên tai, hạ gần miệng rồi cất. Mỗi tay chỉ xuất hiện một lần, truyền tin và lượng điện dùng đúng như trước.
- [x] **M3.4** Thử ngồi ăn, uống, đọc sách, đi ngủ và thức dậy. Kiểm tra các mốc chạm đồ, đưa lên miệng, đặt xuống, ngả lưng và đứng dậy. Cốc, bát và sách khớp bàn tay, giường và chăn đúng vị trí.
- [x] **M3.5** Thử thả câu, chờ cá, kéo cần, quay tời và ngắm bắn trong game. Hai tay bám đúng dụng cụ trong suốt động tác. Giữ đường dây, tâm ngắm, thời điểm bắn và cách tính đạn hiện tại.
- [x] **M3.6** Chuyển sang drone, theo xe giải vây rồi trở lại Minh. Kiểm tra không dịch chuyển Minh, không để lại người hoặc dụng cụ thừa. Khi đang giải vây vẫn thấy đủ tổ lính từ lúc lên xe tới lúc về trạm.

### 4. Bản lưu và kiểm thử tự động

- [x] **M4.1** Thêm kiểm thử tên bộ phận, số đỉnh, số tam giác, màu, dữ liệu hữu hạn, giới hạn chỉ số và kích thước giải nén. Báo rõ tên bộ phận và số byte vượt nếu xuất sai.
- [x] **M4.2** Lấy mẫu đầu, giữa và cuối mỗi động tác trong [tests.mjs](tests.mjs). So vị trí cầm với tay cầm của đạo cụ, kiểm tra đủ hai tay, không vẽ đầu Minh ở góc nhìn thứ nhất và không làm mất người đứng cạnh.
- [x] **M4.3** Mở bản lưu trước khi thay mẫu, lưu lại rồi tải lại khi đang đi, ngồi, ngủ, câu cá và theo xe. So với chuyến chạy đối chứng cùng thời điểm. Mỗi hoạt động chỉ quyết toán một lần, không nhận trùng đồ hoặc trừ thêm đạn, điện hay khẩu phần.
- [x] **M4.4** Thử cả WebGL2 và bộ dựng hình bằng CPU ở ban ngày, ban đêm, trong nhà và ngoài sân. Không vỡ hình, sai lớp che khuất, mất tay hoặc màn hình đen. So màu trang phục dưới cùng nguồn sáng.
- [x] **M4.5** Mô phỏng thiếu tệp, bộ đệm cũ và cập nhật bị gián đoạn. Dùng lại trọn bộ tài nguyên còn hợp lệ hoặc báo cách tải lại an toàn. Không ghép bảng chỉ số cũ với dữ liệu hình học mới, không xóa bản lưu.

[Lệnh so bản lưu cũ và mới](tools/characters/minh/README.md#so-bản-lưu-trước-và-sau). Đã so ảnh 10:05 và 21:05 trên Chromium 141 Linux với CPU và WebGL2 qua SwiftShader. Các kiểm thử khớp chạy cả đầu, giữa và cuối động tác. Cần thử lại trên GPU điện thoại ở M5.

### 5. Đo trên điện thoại và nghiệm thu

Dùng cùng bản lưu, giờ trong game, góc máy và thiết lập chất lượng cho hai lần đo. Ghi riêng tên máy, hệ điều hành, trình duyệt và bộ dựng hình. Phân biệt kết quả mô phỏng với kết quả trên máy thật.

| Cảnh so sánh | Số liệu cần ghi trước và sau | Dấu hiệu đạt |
| --- | --- | --- |
| Mở lần đầu và mở lại ngoại tuyến | Dung lượng tải, dung lượng giải nén, thời gian tới lúc điều khiển được | Không tải GLB gốc, không vượt vùng nhớ, mở được khi mất mạng |
| Hồ sơ và góc nhìn xuống tay | Ảnh cùng kích thước, ảnh dọc và ngang | Nhận ra Minh, mặt không bị cắt, tiêu điểm và nút không bị che |
| Đi từ sân vào bếp, lấy bộ đàm | FPS trung vị, thời gian của khung hình ở phân vị 95, số lần khựng | Tay bám đồ, chuyển cảnh liên tục, không giật lặp lại |
| Drone nhìn Minh và trạm đông người | Cùng đường bay, số người, FPS và thời gian khung hình | Bóng đúng, không biến mất khi thu phóng, thao tác vẫn phản hồi |
| Hai xe giải vây và về trạm | Cảnh ở cổng, thời gian khung hình, quân số trước và sau | Đủ người, không trùng mẫu Minh, kết quả nhiệm vụ giữ nguyên |

- [x] **M5.1** Kiểm tra bố cục ở 320×568, 390×844 và 740×380. Thử xoay máy, thu phóng, vuốt và dùng cần di chuyển. Ghi ảnh nếu tay, đồ vật hoặc nút bị che.
- [ ] **M5.2** Đo trên iPhone với Safari và Android với Chrome. Đề xuất chạy mỗi cảnh chuyển động 3 lượt, mỗi lượt 30 giây. Nếu chậm đi rõ rệt, đo lại từng phần đầu, ba lô, vật cầm và bóng để chọn mức giảm phù hợp.
- [x] **M5.3** Ghi số đo, ảnh đối chiếu, thiết bị chưa thử và lỗi còn lại vào [checkpoint](CHECKPOINT.md#minh-3d). Chỉ xác nhận hiệu năng trên thiết bị đã đo.

[Ảnh trước và sau, bảng độ trễ, phạm vi kiểm thử](tools/characters/minh/README.md#kiểm-tra-tầm-mắt-và-hiệu-năng). **M1.1** đã có đủ bốn ảnh mốc và số đo dựng hình mô phỏng. Còn thiếu hành trình liên tục từ sân vào bếp và thời gian hiển thị thực tế trên điện thoại. **M5.2** còn mở. Đã kiểm tra qua cửa bằng mắt Minh, còn cảnh bước đi cận qua drone dùng đường đi do bộ thử cấp. Đo riêng bốn góc và góc cao ở ngoài sân.

### 6. Phát hành và quay lại bản trước

- [x] **M6.1** Khi thay đổi `dist/`, chạy `node tools/pwa.mjs` trước `npm test`, rồi `node tools/guide.mjs --check` và `git diff --check`. Đối chiếu với 437 bài hiện có và các bài mới. Ghi số đạt, lỗi và bài bị bỏ qua.
- [x] **M6.2** Kiểm tra [offline.js](dist/offline.js) có đúng các tệp chạy game. Lưu mã phiên bản cũ, đẩy tài nguyên cùng mã dùng chúng, checklist và checkpoint trong cùng đợt. Xác nhận GitHub Pages triển khai thành công.
- [x] **M6.3** Thử cập nhật từ bản đã cài, mở lạnh, tắt mạng, mở lại và tiếp tục bản lưu cũ. Kiểm tra chân dung, tay, dụng cụ và drone. Nếu phát sinh lỗi hiển thị hoặc dữ liệu, hoàn tác đồng bộ thay đổi của đợt tích hợp, tạo lại bộ đệm và kiểm tra bản lưu lần nữa.

### 7. Mở rộng sau khi Minh đạt yêu cầu

- [ ] **M7.1** Thử riêng Mai ở bếp, Tâm chăm vườn và Kiên tuần tra. Mỗi người có khuôn mặt, dáng, trang phục và cách cầm dụng cụ riêng. Giữ vai trò, lịch sinh hoạt và mã nhân vật cũ.
- [ ] **M7.2** Thử lính gác, đội tuần chó và tổ cơ động M1–M7 ở nhiều khoảng cách. Kiểm tra đội hình đông, lên xuống xe và giao tranh. Trạm vẫn tự phòng thủ, không tái tạo lời cầu cứu nội bộ.
- [ ] **M7.3** Thử người dân từng trại theo nghề và địa hình. Tái sử dụng bộ phận phù hợp, đo lại cảnh đông nhất trước khi mở rộng tiếp. Giữ nguyên quan hệ, giao thương và tài nguyên độc lập của từng nhóm.

## Mẫu 3D của Minh · 31/12/2026

- [x] Lưu [mẫu Minh](tools/characters/minh/) gồm tệp Blender, GLB, mã dựng hình và hai ảnh kết xuất. Đã mở lại cả hai định dạng và kiểm tra 9 phần với 76.703 tam giác trong GLB.
- [x] Giữ mẫu riêng ngoài gói chơi trên điện thoại. Mẫu chưa có khung xương hay hoạt ảnh. Bản ngoại tuyến giữ nguyên `f9828b9f1eef65788722`.

## Theo xe giải vây từ sân và trong nhà · 31/12/2026

- [x] Hiện lệnh giải vây cả khi trận đánh đang diễn ra và còn đủ thời gian. Ẩn lệnh khi đối phương đã rút. Khi Minh rảnh, chuyển thẳng tới xe từ lúc tổ lên xe. Rời camera trả Minh về chỗ cũ. Tải lại cùng thẻ theo tiếp đúng xe nếu còn nhiệm vụ và trình duyệt giữ phiên.
- [x] Hai góc máy cùng hướng vào cổng khi giao tranh rồi theo xe riêng về trạm. Chỉnh chỗ đứng ở hai trại phía nam và cho tổ thứ hai lên xuống theo hướng xe đỗ trên khúc cua. Kiểm tra 6 trại dân, 8 lính và 2 xe mỗi 125 mili giây.
- [x] Đạt 437/437 bài kiểm thử và kiểm tra hướng dẫn. Đã xem M2 đi Xưởng Máy trên Chromium 390×844 và 320×568, tải lại lượt đi và về, theo từ trong nhà rồi trở lại bếp. Bản ngoại tuyến `f9828b9f1eef65788722`. Chưa đo hiệu năng trên điện thoại thật.

## Lối ra vào trại khi giao tranh · 31/12/2026

- [x] Bố trí riêng chỗ nấp cho 18 người ở Dốc Đỏ, tách khỏi thùng phuy và kho. Ở ba căn cứ còn lại, giữ khoảng trống ở cổng cho đội giải cứu và người mang hàng. Người nấp dùng hai tay che đầu, súng đeo sau vai. Lính canh lùi lần lượt rồi quay lại vị trí khi đội rời đi.
- [x] Dời xe đỗ tại Dốc Đỏ, Chợ Đen và Xưởng Máy ra khỏi đường đi của đội. Kiểm tra 4 đường tiến và rút ở 3 nơi mỗi 125 mili giây. Kiểm tra vị trí nấp tách biệt ở 4 băng. Xem lại cảnh mang thùng ra khỏi Dốc Đỏ rồi trao ở Bếp Lửa bằng Chromium 390×780.
- [x] 433/433 bài kiểm thử đạt, không bỏ qua bài nào. Kiểm tra hướng dẫn và tạo lại bộ nhớ đệm. Các mục bên dưới ghi lại từng lần đẩy lên main.
- [ ] Khi tiếp tục, kiểm tra trên điện thoại thật và ở nhiều góc máy hơn, nhất là các nhiệm vụ chồng lên giờ đi chợ, giao thương hoặc cứu thương. Chưa đo tốc độ khung hình trên thiết bị thật.

## Sinh hoạt và thao tác với đồ vật · 31/12/2026

- [x] Tách các nhịp cầm, đưa lên, làm việc và hạ tay. Nhân vật cầm bánh từ đĩa, ăn từng miếng, hướng ống nhòm theo mắt, đưa bộ đàm lên tai rồi về gần miệng. Người chăm sóc lấy gạc và đưa tay đến cẳng tay người bệnh. Tưới dọc luống, múc nước, sửa máy, soạn thuốc, đọc sách đều có cử động riêng.
- [x] Chiếm căn cứ chỉ nhấc thùng khi còn thuốc. Trừ kho khi lấy, đặt hàng lên đúng thùng bán tải rồi xe về mới nhập tủ vật tư một lần. Áp dụng đường di chuyển của thùng cho cả cướp trại và lấy lại lương thực. Lính đặt hàng ở cổng nếu người nhận đi vắng hoặc bị thương.
- [x] Kiểm tra 431 bài đều đạt, kể cả tải lại khi đang khuân đồ, kho trống và người nhận vắng mặt. Tạo lại bộ nhớ đệm và kiểm tra hướng dẫn. Chromium 390×780 có WebGL2 chạy được chuyến lấy lại lương thực đến lúc trao tay, không báo lỗi JavaScript. Đã xem các mốc chính, chưa đo tốc độ khung hình trên điện thoại thật.
- [x] Tách chỗ nấp và lối rút của quân canh ở các trại.

## Giải vây ở cổng · 31/12/2026

- [x] Khi có lệnh giải vây, tổ chính và tổ đi cùng xuống xe, tản ra và đẩy lui toán đang vây trại. Người dân tìm chỗ nấp, quân canh hướng súng ra cổng. Kẻ vây trại bỏ chạy khỏi khu vực, tổ trưởng ra hiệu an toàn rồi lính trở lại xe.
- [x] Từng phát đạn có thời điểm, người bắn và mục tiêu. Đạn chưa bắn về đúng kho, tính cả rút lui giữa loạt. Không tính lại đạn đã trừ lúc băng cướp khởi hành. Không cộng công khi chủ trại hoặc bên tấn công đã thay đổi trước khi đội đến.
- [x] 428 bài kiểm thử đạt. Sáu trại dân đều có kiểm tra bước chân của 8 người từ 2 xe, tính đạn, tải lại, rút lui và đến trước kẻ địch. Xem 4 mốc ở Bếp Lửa bằng Chromium 390×780, chỉnh lại khoảng cách giữa hai bên. Chưa kiểm tra trên máy thật.
- [x] Rà tiếp động tác sinh hoạt và thao tác với đồ vật trong trại.

## Lấy lại lương thực và giải cứu · 31/12/2026

- [x] Đổi “Thu hồi hàng” thành “Lấy lại lương thực”. Ghi nơi cất đồ khi vụ cướp xảy ra. Đội đi đến đúng trại cướp, lấy tối đa 4 phần, xếp lên bán tải và trả cho nơi bị mất. Bản lưu cũ thiếu thông tin thủ phạm thì nhặt hàng gần cổng, không gán tội cho trại khác.
- [x] Giải cứu đi qua nơi giam người. Người bị bắt giữ nguyên diện mạo, được đón lên xe rồi dìu về qua cổng trại mình. Đội thứ hai hỗ trợ tại nơi giao tranh. Bản đồ, xe, cổng và lời báo cùng theo từng chặng. Không cộng hàng vào kho Minh.
- [x] 426 bài kiểm thử đạt, sau khi chỉnh cảnh nhặt thùng của bản lưu cũ đã chạy lại 23 bài liên quan. Kiểm tra đường đi và giao hàng trên 24 cặp trại, xem các mốc của hai nhiệm vụ bằng Chromium 390×780. Chưa thử điện thoại thật.
- [x] Tách cảnh giải vây khỏi động tác canh gác chung.

## Hộ tống và giao lương thực · 31/12/2026

- [x] Tách cảnh giao hàng khỏi động tác tuần tra. Tổ trưởng ra hiệu, lính lấy thùng ở đuôi xe và mang tới cổng. Người nhận bước ra, hai bên cùng đỡ thùng, người nhận quay vào và đặt hàng xuống. Hai cánh tay dùng chung tọa độ với kiện hàng. Cổng mở theo lúc đi qua.
- [x] Hộ tống cộng 2 phần ăn đúng một lần khi trao tay. Chặn rút quân sau khi trao. Giữ cách quyết toán của chuyến cứu viện đã duyệt dưới tời. 9 bài kiểm thử chọn lọc đạt, có kiểm tra quỹ đạo thùng và hai bàn tay ở cả 6 trại dân.
- [x] Truy nguồn số lương thực bị cướp, đưa người bị bắt về đúng trại và tách cảnh giải vây.

## Khôi phục tên và vai trò, nhãn chuồng và kệ kho theo góc nhìn của Minh · 31/12/2026

- [x] Hoàn thành đợt rà soát hiệu ứng góc nhìn thứ nhất từ main 6ce6a8f. Phần cuối khôi phục nhãn, kiểm tra chạm đúng đối tượng và kiểm tra lại PWA. 423/423 bài npm test đạt, không có bài bỏ qua.

## Khôi phục đèn pin đội tuần, rào điện và vệt đạn ở mắt Minh · 31/12/2026

- [x] Đã khôi phục luồng đèn pin của hai đội tuần chó, chỉ báo rào điện và vệt đạn từ ụ súng và tháp canh. Tám bài kiểm tra chọn lọc đạt. Kiểm tra tại hàng rào bằng Chromium với WebGL và CPU.

## Khôi phục khói, hơi nước, thời tiết trên kính và hiệu ứng sân vườn ở góc nhìn thứ nhất · 31/12/2026

- [x] Đã sửa nhánh effects() cho khói ống nhà, hơi lò và nồi, mưa tuyết trên bốn cửa kính, gợn nước ở ao, sương thác, côn trùng, tín hiệu ngoài thung lũng, trái tim theo thú cưng, đất khô, cây chín và viền luống đang chọn. Đã kiểm tra với WebGL và CPU.

## Giữ người trên cáng và động tác ngồi khi nhìn bằng mắt Minh · 31/12/2026

- [x] Bỏ lọc toàn cảnh theo tên mesh. Chỉ ẩn phần đầu và thân liền khối trong đoạn dựng Minh, giữ người bệnh dùng chung mẫu sleepy, bàn tay, dụng cụ, chăn và chân khi ngồi. Kiểm tra chọn lọc đạt 6/6.

## Đồng bộ tia đèn rọi ở mắt Minh với bốn công tắc trên tháp · 31/12/2026

- [x] Tia đèn rọi hiện trên mặt sông theo đúng hướng quét từ từng tháp. Tắt riêng một đèn giảm 6 W, tắt cả bốn giảm 24 W. Công tắc của bốn khu sinh hoạt vẫn độc lập. Đã kiểm tra bằng Chromium với WebGL và CPU, 416/416 bài kiểm thử đạt.

## Sửa đèn ở góc nhìn thứ nhất trên WebGL và CPU · 31/12/2026

- [x] Đồng bộ main tới fe0a9c3. Tái hiện lúc 20:05 ở sân bằng Chromium 390×760. Trước sửa, bật cả bốn khu làm bảng điện tăng 74 W lên 126 W nhưng effects() thoát sớm ở góc nhìn thứ nhất. Đã đưa vùng chiếu của đèn vào cảnh 3D. dist/local-light.js lọc theo vị trí, mạch và tình trạng mất điện. WebGL dùng khoảng cách từ bề mặt tới đèn, làm tối nền trước khi cộng sáng. CPU dùng bộ đệm độ sâu và quầng sáng theo khoảng cách. Không đổi cách tính điện hay quyền sở hữu.

## Chọn trạm và theo từng xe · 31/12/2026

- [x] Trong Chỉ huy và Cứu viện, chọn 1 trạm hoặc 2 trạm trên cùng màn hình. Gợi ý các trạm đến nhanh nhất, chạm mã trạm để thay đổi. Nút xác nhận hiện hai mã trạm và thời gian. Không điều trùng trạm hoặc trừ vật tư khi một bên không còn đủ điều kiện.
- [x] Chọn từng xe trên bản đồ hoặc chuyển xe ngay khi đang theo dõi. Chỉ báo quân số, trạng thái xuất phát, giao tranh, thu hàng và trở về dùng chung lịch nhiệm vụ. Một nhiệm vụ mỗi lần, tối đa 8 người. Cướp trại luôn thắng nếu Minh không rút và mục tiêu vẫn còn. Trinh sát và tổ yểm trợ giảm thương tích.
- [x] 413/413 bài kiểm thử đạt. Kiểm tra hướng dẫn và gói ngoại tuyến. Trên Chromium mô phỏng điện thoại 320×568, đã chuyển giữa 1 và 2 trạm, đổi trạm, theo hai xe, xem M1 và M4 đánh Dốc Đỏ rồi đưa hàng lên xe. Chưa thử trên thiết bị vật lý.

## Hai trạm cùng thực hiện một lệnh · 31/12/2026

- [x] Trạm xa xuất phát trước. Trạm gần căn giờ lên xe. Hai đội tới cùng lúc, dừng cách nhau, mỗi trạm vẫn có ít nhất 4 người trực. Tổ thứ hai giữ sườn và yểm trợ, giúp giảm thương tích. Một lần giao hàng, một phần thưởng, hai xe về đúng trạm của mình.
- [x] Kiểm tra cả hai trạm trước khi trừ kho. Mỗi trạm tự cấp vật tư, nhận lại đạn chưa bắn khi cướp trại. Rút quân trước khi đội gần xuất phát thì hoàn lại vật tư cho đội đó. Tính từng chuyến xe đúng một lần kể cả sau khi tải lại.
- [x] 9 bài kiểm thử đạt, gồm cả 210 tổ hợp hai trạm đến 10 trại, 70 tuyến riêng, rút quân, bảo kê, cướp trại, cứu viện và lưu giữa hai lượt xe về.
- [x] Mở lựa chọn hai trạm trong Chỉ huy và Cứu viện, hiện cả hai xe trên bản đồ.

## Quân Minh luôn thắng khi cướp trại · 31/12/2026

- [x] Nếu Minh không rút quân và trại vẫn còn, lính luôn vượt qua cổng và lấy đồ có thật trong kho. Giữ thương tích, đạn tiêu hao, lợi thế trinh sát, giới hạn bảo hộ và quyền rút quân.
- [x] Đã kiểm tra 7 trạm × 4 trại có vũ khí, kho ít đạn, không trinh sát, tải lại và thu chiến lợi phẩm. Cả 3 bài kiểm thử liên quan đạt.
- [x] Điều một hoặc hai trạm cùng làm một nhiệm vụ.

## Theo xe trên bản đồ · 31/12/2026

- [x] Mở Bản đồ để xem xe và tuyến đường màu xanh. Nút “Theo xe M…” mở thẳng cảnh 3D. Rút quân dọc đường thì bản đồ chỉ vẽ tới chỗ quay đầu. Vị trí và hướng xe lấy từ cùng một phép tính với cảnh 3D.
- [x] Tên trại tránh các bãi đỗ. Dấu xe nổi trên tên trại, không chặn thao tác chạm. Trạm và danh sách lính ghi đúng nhiệm vụ, bỏ thông báo chở đồ khi xe về tay không.
- [x] Kiểm tra trên Chromium mô phỏng 390×844 và 320×568. Đã mở bản đồ khi xe đang chạy, theo xe, ra lệnh rút và xem lại đường về. 407 bài kiểm thử đã qua trước khi dời nhãn. Sau khi dời, 6 bài về bản đồ, xe, bảo kê và giao tranh đều đạt.

## Cướp trại và giao tranh · 31/12/2026

- [x] Bản đồ → chọn trại → Chỉ huy → Cướp trại. Trạm cử 4 người đi và giữ 4 người trực. Không đánh trại đang được Minh bảo vệ. Có thể theo xe và ra lệnh rút trước khi lấy đồ.
- [x] Hai bên bắn trả theo từng đợt, trừ đạn thật. Người không có súng chạy tìm chỗ nấp. Trinh sát giúp đội có lợi thế. Lính có thể bị thương và trại bị cướp sẽ mất lòng tin. Quy tắc cũ cho phép bị đẩy lùi đã được thay bằng quân Minh luôn thắng.
- [x] Thắng trận, lính vào lấy đồ, mang thùng lên xe rồi về trạm. Lấy tối đa 3 túi thuốc và 24 viên đạn tùy kho trại. Chỉ cộng một lần khi xe về, kể cả khi tải lại. Tách nền bãi xe khỏi lối ra bến và nối sàn đi bộ tới nơi bốc hàng.
- [x] Đã kiểm tra hướng dẫn và chạy đủ 406 bài kiểm thử. Đã theo dõi trên Chromium mô phỏng điện thoại cả trận bị đẩy lui ở Dốc Đỏ (390×844) và trận thắng ở Chợ Đen (320×568). Ở phiên bản này chỉ điều được một đội. Phiên bản sau cho phép phối hợp hai trạm.

## Ca bảo kê có trả công · 31/12/2026

- [x] Trong Chỉ huy, chọn Bảo kê. 4 lính xuống xe, chia nhau tuần tra và giữ cổng trong 3 phút. Khi trại bị tấn công họ yểm trợ, chặn vụ cướp đồ ở cổng. Xong ca, trại trả 1 túi thuốc nếu còn. Trại hết thuốc ngay từ đầu không thể thuê lính. Thuốc chỉ vào tủ vật tư khi xe về.
- [x] Rút sớm không được trả công. Không giữ hiệu lực bảo vệ khi đội đã đi. Giữ riêng thỏa thuận với đại diện tới chân đồi và xử lý các lệnh cũ theo luật cũ. 10 bài chọn lọc đạt, gồm chặn cướp, nhận thuốc, hồi quân và tải lại.
- [x] Đã triển khai lệnh Cướp trại, các đợt giao tranh và đưa hàng lên xe.

## Xe của M1–M7 đến trại · 31/12/2026

- [x] Nối đường đến 10 trại. Chuyến cứu viện và điều quân dùng chung mặt đường, bãi đỗ, thời gian lên xe và lộ trình. Cổng trạm mở cho người ra vào. Chọn Theo xe để nhìn đội đi, làm nhiệm vụ và trở về. Rút giữa đường quay về từ đúng vị trí đang chạy.
- [x] Bản lưu giữ lịch chuyến đã trả phí. Đã kiểm tra 70 tuyến đến trại, 42 tuyến liên trạm, rút sớm, lưu lại, quân số và bộ nhớ WebGL. 12 bài chọn lọc đạt sau khi dùng lại hình khối có sẵn cho cửa trượt.
- [x] Đã làm rõ lệnh bảo kê, cướp trại, lợi ích và hoạt cảnh giao tranh.

## Mai mang cà phê tới bàn · 31/12/2026

- [x] Trong Minh → Ăn uống, chọn Cà phê sữa. Khi rảnh trong ca bếp, Mai đi vòng qua ghế, đặt cốc xuống và trở lại bếp. Minh nhìn về phía Mai rồi đón cốc. Vuốt để tự nhìn quanh. Không đổi lịch nghỉ, không ngắt việc nấu ăn hoặc bữa chung.
- [x] Dùng cùng một mốc giờ cho việc chuyển cốc và uống. Mở lại giữa chừng giữ đúng một cốc, chỉ trừ một phần sữa. Chỉnh dáng đứng trong bếp để mặt Mai cao hơn mặt bàn. Kiểm tra đường đi tránh ghế và hai tay nhận đúng vị trí.
- [x] 402/402 bài đạt, trợ giúp đã đồng bộ. Đã thử cảnh ở bàn ăn, tải lại và đối chiếu sữa trong tủ lạnh trên Chromium 390 × 844. Bản ngoại tuyến 9cdb75fc082d856fe30a. Các bước còn cần điện thoại thật gồm thử nghiêng máy, giọng đọc tiếng Việt, âm thanh và độ mượt khi chơi lâu.

## Cử chỉ và vật dụng của Minh · 31/12/2026

- [x] Chạm giờ để xem đồng hồ đeo tay. Khi rảnh, dùng Bộ đàm → Gọi người trong nhà để nghe báo cáo. Minh đưa máy lên, lời thoại hiện ngắn gọn. Có thể nghe giọng đọc nếu máy có giọng tiếng Việt. Minh cầm ô khi đi dưới mưa, đưa tay về phía tay nắm cửa khi vào nhà.
- [x] Cà phê vơi dần, đồ ăn trên đĩa ít đi sau từng miếng. Khi cá cắn và lúc kéo, cần uốn theo lực, dây bám đầu cần. Bổ sung hướng dẫn trong README.
- [x] Đã thử xem giờ, nghe Kiên báo cáo, vào nhà, trở lại từ bồn tắm và gọi cà phê trên Chromium. Chạy lại toàn bộ sau khi hoàn tất các phòng, 401/401 bài đạt. Đã kiểm tra trợ giúp và cập nhật bản ngoại tuyến. Cần thử độ nhạy cảm biến, loa, tai nghe và giọng đọc trên điện thoại thật.

## Giải trí và chỉ huy trong nhà · 31/12/2026

- [x] Vào Minh → Góc riêng. Màn hình trên bàn chỉ huy đánh dấu từng trạm, chọn số để xem hình trực tiếp hoặc chuyển trạm và gọi qua bộ đàm. Mất điện tắt màn hình, không ảnh hưởng điện của trạm. Minh ở trong nhà.
- [x] Phòng giải trí có sofa, TV, loa và bàn bi-a. Chạm mặt bàn để ngắm hoặc chỉnh hướng bằng vuốt, đánh, va băng, vào lỗ, đặt lại bi cái và xếp lại. Thời gian đóng game không tự đánh tiếp.
- [x] Đã mở M1, đổi M2, gọi trạm, trở về bàn, ngồi ghế xem TV và đánh bi trên Chromium 320 × 568. Sáu bài chọn lọc đạt, gồm kiểm tra chạm bảy điểm, va chạm và WebGL.

## Sân thượng và chòi câu · 31/12/2026

- [x] Trong mục Minh, chọn Sân thượng hoặc Tắm nóng. Có thang, mái che, ghế và bàn, bếp nướng ngoài trời, bồn gỗ. Ngồi nghỉ hồi sức. Chọn cà phê khi có sữa hoặc ăn cá nướng đã có trong kho lạnh. Mỗi lượt lên sân nhận một món. Khôi phục đúng ghế hoặc bồn khi tải lại. Thêm mái che cầu câu và bàn nhỏ.
- [x] Đã thử đi từ vườn lên sân, đổi chỗ, uống cà phê, mở lại giữa lúc tắm và xuống sân trên Chromium 390 × 844. Đã sửa lỗi chạm thủy điện bị mái chòi che. Kiểm tra lại WebGL, vị trí tay, bộ nhớ và trừ kho một lần đều đạt. Đã chạy lại toàn bộ sau khi hoàn tất các phòng.

## Gặp gỡ trong sân · 31/12/2026

- [x] Nhìn Kiên ở gần để chọn “Đi cùng tôi” hoặc “Về tuần tra”. Kiên đi theo lối đi được, giữ khoảng cách. Lệnh đi cùng dùng trong sân, hết hiệu lực khi vào nhà, đổi ca, nhận việc, báo động hoặc tải lại. Mở bảng không tự điều người.
- [x] Kiên, Tâm và lính trên chòi chào theo từng lần gặp khi rảnh. Giữ động tác làm việc và ưu tiên báo động. Bắp quay đầu, vẫy đuôi. Miso xoay người khi thức. Gặp Mai ở bếp có thể gọi món hoặc chọn cà phê.
- [x] 10 bài chọn lọc đạt. Dùng Chromium 390 × 844 đi trên lối giữa vườn, gặp Kiên, chọn “Đi cùng tôi”, đi lùi và thấy Kiên theo sau.

## Ngắm cảnh và tương tác gần · 31/12/2026

- [x] Chạm giường, sofa và sách để vào thẳng hoạt động. Trên tháp, khi tâm ống nhòm hướng vào M1–M7, nút gọi trạm dùng bộ đàm hiện có. Không tự điều quân.
- [x] Sau 5,2 giây không thao tác lúc ngồi nghỉ, đọc, dùng bữa, chờ cá hoặc ngắm cảnh, giao diện mờ đi. Chạm để hiện lại. Cá cắn tự hiện nút giật cần. Có thể tắt ở Cài đặt.
- [x] Thử đọc sách, ẩn nút, chạm hiện lại và dừng trên Chromium 390 × 844. Kiểm tra hướng của cả bảy trạm ở hai khổ màn hình và trạng thái chờ câu.

## Âm thanh theo vị trí · 31/12/2026

- [x] Bước chân, tiếng chó tuần, tiếng bếp, tiếng zombie ban đêm và loạt đạn ở trạm đổi âm lượng theo khoảng cách và hướng quay. Trong nhà tách âm thanh ngoài sân. Chỉ phát tiếng trạm lúc có đạn và đúng lượt bắn. Giới hạn số âm thanh phát đồng thời.
- [x] 11 bài chọn lọc đạt. Chromium 390 × 844 đã đi, nhìn xuống tay và chân, thử công tắc âm thanh. Âm thanh được tổng hợp bằng Web Audio. Chưa nghe thử trên tai nghe điện thoại.

## Tầm mắt và bước chân của Minh · 31/12/2026

- [x] Vuốt để nhìn sang bên khi tự đi. Tư thế mới lấy hướng theo việc đang làm. Cúi xuống thấy giày, tay và bóng dưới chân. Nhịp bước dịu dần lúc dừng. Thích nghi ánh sáng ở cửa vào ban ngày và tôn trọng giảm chuyển động.
- [x] Cài đặt có tùy chọn nghiêng máy trong phiên hiện tại. Chỉ hỏi quyền cảm biến khi bật. Đã chạy 10 bài chọn lọc. Cần thử cảm biến trên điện thoại thật.
- [x] Đã hoàn thành âm thanh theo vị trí, tương tác gần, ẩn giao diện khi nghỉ, phản ứng của người và thú cưng, chỗ thư giãn và góc chỉ huy.

## M1–M7 có bốn tháp súng và chòi chỉ huy mới · 31/12/2026

- [x] Tiếp tục từ main 2e4694d. Cả 7 trạm có tường bê tông cao 3,65 m, cổng thép mang mã trạm, đèn riêng, sàn chòi cao 5,08 m có trạm trưởng, cờ và radar quay. Radar là chi tiết hiển thị. Mỗi góc có một tháp súng máy nòng đôi.
- [x] Hai tháp cùng phía chia mục tiêu theo vị trí zombie trên bản đồ. Nếu có kẻ đột nhập giữa lúc giữ rào, hai tháp trước bảo vệ cổng và tháp sau cùng phía tiếp tục giữ sườn. Mỗi loạt chỉ trừ đạn một lần tại trạm. Các trạm khác vẫn hoạt động khi một trạm bị tấn công. Không có SOS nội bộ. Bộ đàm báo giờ, hướng, số zombie, số đạn và kết quả giữ cổng. Mở Quân số và dự trữ để xem lượt chặn đột nhập và drone đánh chặn.
- [x] Bước 5. Chỉnh góc quan sát và nút thu phóng, sửa đường vào Chiếu sáng và bỏ nút xem trùng khi gọi trạm. Cập nhật trợ giúp và README về điều quân, hạn xử lý tại hiện trường và bốn mục điều hướng. Chạy node tools/guide.mjs --check thành công.
- [x] 392/392 bài đạt, gồm mất điện, 0, 1, 3 và 6 viên, giao tranh đồng thời và tải lại. Mô phỏng thung lũng 3 lượt × 7 ngày, 84 lần mở lại. Quan sát M1–M7 trên Chromium. 15 trạng thái ở mỗi cỡ 320×568, 390×844, 740×380 và 1024×700 đều đạt. Bản lưu thử giữ lệnh Tăng gia của M6, xóa SOS cũ và giữ yêu cầu trại ngoài.
- [x] PWA 3effb8e434a47840b622. Đã thử Lưu và mở bản mới, 143 tài nguyên trong bộ đệm, 135/135 lượt tải qua service worker. Kiểm thử ngoại tuyến bằng mô phỏng mất mạng trên cả hai đường dẫn.
- [ ] Sau khi cập nhật main, kiểm tra GitHub Pages và mở bản mới trên điện thoại thật. Đối chiếu mã PWA 3effb8e434a47840b622 và lệnh thường trực của từng trạm.

## M1–M7 tự phòng thủ và tự lo dự trữ · 31/12/2026

- [x] Theo yêu cầu mới, thay cơ chế báo vây nội bộ ở mốc 262596a. Bảy trạm không cầu cứu Minh. Tự xử lý zombie khi cùng nhóm áp sát từ hai phía đủ 2,5 giây, kể cả nhà Minh mất điện. Đọc kết quả qua Căn cứ → Bộ đàm → M1–M7. Không gọi xe, không tự chuyển đồ, không tạo thưởng. Xóa yêu cầu cũ chưa duyệt. Chuyến đã trả phí hoàn tất đúng một lần. Giữ khách dưới đồi và lệnh của Minh ở trại ngoài.
- [x] Tường có trụ gia cố, cổng bọc thép, chòi chỉ huy có người trực cao hơn, hai tháp súng máy nòng đôi có cơ cấu xoay, hạ nòng và nhả đạn theo mục tiêu. Chỉ trừ đạn của trạm. Hết đạn thì giữ cửa. Giữ một ngày ăn uống trước khi cử đội, tăng thu gom và lấy nước tại chỗ khi cần.
- [x] 388/388 bài đạt. Đã thử 7 trạm, mất điện, hết đạn, bản lưu cũ và các chuyến bên ngoài. PWA 0a8f7585eae7403b9a28.
- [ ] Bước 5 còn đối chiếu hình ảnh, bản ngoại tuyến và sửa các hướng dẫn cũ.

## Bước 5 · Kiểm tra hạn điều quân · 31/12/2026

- [x] Từ 03316cf. Đã xác nhận lần triển khai trước và chạy 383 bài ban đầu. Hạn hộ tống, khống chế bên gây chuyện, giải cứu và giải vây tính lúc xong tại hiện trường. Chặn lệnh quá muộn hoặc lệnh cũ khi vụ đã khép. Giữ chuyến đã trả phí trong bản lưu cũ, không cộng công giải cứu hoặc giải vây trễ hạn.
- [x] Bản đồ sắp xếp các yêu cầu theo hạn. Nút điều quân cho biết khi nào xong. Thẻ cảnh báo hàng rào ghi tên người báo và mở đúng vị trí, giữ một thẻ ưu tiên. Không đánh thức Minh. Chạy 386/386 bài đạt, gồm biên 1 ms, trả xe sau hạn và mở lại khi mất mạng. PWA 400e999df57b6e0e54c8.
- [ ] Tiếp theo đối chiếu hướng dẫn, kiểm tra màn hình hẹp, bản PWA và triển khai cuối.

## Giữ cơ hội hộ tống hai giờ và cho các địa bàn khác tiếp tục giao tranh · 30/12/2026

- [x] Mỗi vụ mới có 2 giờ sau trận để hoàn thành hộ tống hoặc khống chế băng cầm đầu. Vụ còn hạn 135 giây từ bản cũ được nâng lên cùng mốc, không mở lại vụ đã khép. Bản đồ hiện nút Hộ tống kèm trại và thời gian còn lại khi có thể cử đội. Không đưa nhật ký trở lại. Bắt người và phong toả mới kéo dài 1 giờ. Lệnh giải cứu, giải vây, hộ tống hiển thị thời gian còn lại. Hoạt cảnh, đường đi và ca canh sau cứu viện vẫn dùng thời lượng riêng.

## Dành 1–3 giờ thực để trả lời và giữ thuyền chờ khi đóng game · 30/12/2026

- [x] dist/decision-time.js quy định 1 giờ cho trạm M1–M7, 2 giờ cho thuyền cầu cứu hoặc giao dịch, 3 giờ cho thuyền xin bảo hộ. Tính từ khi có tín hiệu hoặc thuyền tới nơi. Thời gian thực vẫn chạy ngoại tuyến. Đồng hồ HUD, bảng và cảnh điều quân dùng giờ, phút, giây cuối. Không thay đổi thời gian di chuyển, thời hạn hợp đồng đã ký hay chu kỳ trả hàng.

## Ưu tiên một cảnh báo sống và tương tác trực tiếp tại căn cứ · 30/12/2026

- [x] Bước 4. domain.alerts lấy sự kiện đang hiệu lực. Một thẻ có nút chuyển nếu có nhiều việc. Kiểm tra lại mã trước khi mở, chỉ phát tiếng một lần trong phiên, không ngắt ngủ hoặc chuyển cảnh. Không phát lại tiến độ đi đường. Tách Quân y khỏi nhiệm vụ, chỉ tiêu thuốc khi lão đại chọn và trạng thái vết thương vẫn đúng.

## Tách màn hình theo từng việc và bỏ bảng báo cáo trùng lặp · 30/12/2026

- [x] Bước 3. Căn cứ là danh mục bốn nhóm điều hướng. Tách Điện chỉ đọc, Chiếu sáng gồm đèn rọi, Phòng thủ gồm ụ súng và hàng rào. Bỏ Báo cáo nhiều thẻ. Căn cứ → Bộ đàm chọn M1–M7. Lệnh trạm, điều quân, cứu viện cho khách và xác nhận làm thịt mở từng trang riêng trong cùng hộp thoại. Tên trạm trưởng để trong phần thông tin.

## Giữ mắt Minh khi đi, làm việc, ăn ngủ và leo tháp · 30/12/2026

- [x] world.js nhận cơ chế chuyển tư thế trong minh-view.js. Tầm mắt đi theo đường, cửa, bàn, giường, ghế, ao, công việc nhà và nông trại. Bỏ phần thân chứa đầu của Minh khi nhìn gần, vẫn vẽ tay, vật dụng, sách, thìa, cần câu, thú cưng và chăn. Quay đầu sau khi ổn định tư thế. Tôn trọng giảm chuyển động. Dùng chung toạ độ bậc thang với tay trong summit.js, không chuyển ra ngoài lúc xuống, ngắm điểm từ ống nhòm. Drone vẫn độc lập. Tắt các nút che góc nhìn khi sinh hoạt.

## Mở game ở tầm mắt Minh và rút thanh chính còn bốn mục · 30/12/2026

- [x] Bước 2. Khởi động mắt Minh sau World.init. Thanh dưới còn Minh, Căn cứ, Bản đồ, Kho. Xoá nút trở lại toàn cảnh và phím F trên sân. Giữ WASD, phím E, cần đi bộ, chạm và vuốt. Ẩn ghim toàn cảnh cũ trên HUD. Ăn, nghỉ chỉ mở bảng chọn, Minh di chuyển khi chọn hành động. Có Dừng khi đi đến chỗ thực hiện.

## Gỡ hai nhật ký, tán gẫu và lời mời nghỉ trà · 30/12/2026

- [x] Bước 1. Gỡ nhật ký Minh và phòng thủ, câu chuyện ngẫu nhiên, thưởng +3 niềm vui, mời lính nghỉ và thông báo tự động về kho/bữa ăn. Chạm người ở nhà chung để xem nhiệm vụ. Vẫn mô phỏng lịch ăn, ngủ, thay ca, hồi phục. Dữ liệu nhật ký cũ vẫn đọc được. Giữ logic hoàn tất ca nghỉ trà từ bản lưu trước.

## Chỉ dùng mã M1–M7 cho các trạm của Minh · 30/12/2026

- [x] M1–M7 là tên duy nhất của bảy trạm. Bản đồ, tiêu đề quan sát, bộ đàm, cảnh báo, phòng thủ và cứu viện dùng chung mã. Không đổi chỉ số trạm, trạm trưởng, lệnh thường trực hay toạ độ.

[Chơi trên GitHub Pages](https://quantran-epi.github.io/fancy-farm/) · [Lịch sử cập nhật](https://github.com/quantran-epi/fancy-farm/commits/main/) · [Kiểm tra triển khai](https://github.com/quantran-epi/fancy-farm/actions)

## Góc theo chân và lời báo · 30/12/2026

- [x] Theo chân từng người, chuyển ngay bằng nút “Người khác”. Chỉ hiện việc người đó đang làm. Khi xảy ra cướp trại, có thể chọn “Xem vụ cướp” ngay trên màn hình quan sát.
- [x] Chỉnh động tác dò dấu, hái thuốc, nhóm lửa, đánh dấu đường, rót nước và dùng bộ đàm. Giữ diễn biến tự động của các nhóm.
- [x] Tâm báo việc đang làm khi mới bắt đầu ca. Rút gọn lời báo của đội tuần và các tin từ hai trại.
- [x] Đạt 376/376 bài kiểm thử. Đã kiểm tra góc theo chân, đổi người và báo cáo của Tâm trên Chromium ở chiều rộng 320 px.

## Báo cáo và canh gác · 30/12/2026

- [x] Chọn Tâm, Mai, Kiên, chòi gác hoặc đội tuần ngay trên một màn. Mỗi lần chỉ hiện một báo cáo và các nút liên quan. Ưu tiên lời cầu cứu và cảnh báo. Bộ đàm, giọng đọc và góc theo dõi dùng chung nội dung.
- [x] Canh gác hiện số chòi, đội tuần và giờ đổi ca. Lịch, thiết bị, tiếp tế và nhật ký mở ngay trên màn. Rút gọn trang của Tâm, giữ dự báo và dự trữ khi cần xem.
- [x] Chromium 390 px đã mở đủ năm báo cáo, lịch canh, trạm M4 và điều quân. 375/375 bài kiểm thử đạt. Tiếp tục xem lại cách nói khi mới bắt đầu công việc và cách trình bày vật phẩm.

## Cầu cứu và ra lệnh · 30/12/2026

- [x] Thuyền đến chân đồi mới báo. Hiện lý do, thời gian chờ, lựa chọn tiếp tế, đổi hàng hoặc cử lính. Phân biệt hết và sắp hết lương thực. Chỉ hiện vật phẩm và số lượng liên quan.
- [x] Màn cứu viện và điều quân đưa trạm sẵn sàng đến nhanh nhất lên trước. Có thể đổi trạm ngay tại chỗ. Chi phí, thời gian và đồ nhận về lấy từ nhiệm vụ thật. Rút gọn cuộc gọi, kết quả, lời xin bảo hộ và thông báo.
- [x] Đã mở thuyền và các lựa chọn trên Chromium 390 px. Đã sửa xuống dòng ở nút đổi hàng, kiểm tra lại bốn bài liên quan sau khi chỉnh lời báo. Chạy lại toàn bộ khi hoàn tất phần báo cáo.

## Giao tranh ở thung lũng · 30/12/2026

- [x] Sáu mục tiêu có đường áp sát khác nhau. Toán đánh chặn tản ra, đội phong tỏa giữ khoảng cách, người cảnh giới quan sát hai bên. Bốn phát bắn luân phiên theo số đạn đã trừ khi xuất phát. Người trấn giữ đi tuần sau giao tranh.
- [x] Người trong trại ngừng việc khi gặp nguy hiểm, dân thường cúi né, người có vũ khí quay ra canh. Giữ người đang chữa bệnh hoặc đã đi xa đúng vị trí. Không đổi cách phân xử thắng thua, cốt truyện hay lưu game.
- [x] 374/374 bài kiểm thử đạt, gồm đường đi, tư thế và số phát bắn. Tiếp theo rút gọn lời báo và lựa chọn của Minh.

## Sinh hoạt và đội chi viện · 30/12/2026

- [x] Quân y quay sang người bị thương trong trại. Thêm mặt bàn, dụng cụ và động tác cho lấy nước, nhào bánh, nấu, gỡ lưới, sửa và xếp hàng. Bộ đàm đưa lên tai. Lính tưới cây dừng theo từng luống.
- [x] Tổ chi viện đi từ xe, mang hàng đúng loại, hạ xuống rồi quay về. Tổ giải vây ngắm và bắn ngắt quãng khi còn bị vây. Tách tư thế đi tuần và giao hàng.
- [x] 373/373 bài kiểm thử đạt, kể cả tải lại, tư thế, vị trí đồ vật và hướng quay về xe. Không thay đổi chi phí, mô phỏng hoặc dữ liệu lưu.

## Cảnh ở cổng trại · 30/12/2026

- [x] Kha tách ra cảnh giới, Rắn xô cửa, bị đẩy lùi và cúi với lấy thùng. Người trong trại giữ cửa, trẻ lùi vào trong. Cổng, nhân vật và góc máy dùng cùng thời điểm.
- [x] Chỉ nhấc thùng khi thật sự cướp được đồ. Thất bại thì bỏ chạy tay trắng. Giữ nguyên đường đi, giao tranh với zombie và cách tính lương thực.
- [x] Kiểm tra 4 trại với 2 kết quả, xem trực tiếp góc theo dõi trên Chromium 390 px. 371/371 bài kiểm thử đạt. Tiếp theo là sinh hoạt, cứu viện, giao tranh giữa các nhóm và các màn ra lệnh.

## Bản đồ cho Minh · 30/12/2026

- [x] Hiện tên tối đa 10 nhóm đang sống trên hai bản đồ. Chạm thẳng vào nhóm để xem cảnh hoặc ra lệnh. Giữ đường đến trạm, nhà, cứu viện và các cuộc gặp.
- [x] Tách chuyện của các nhóm khỏi nhật ký Minh, bỏ bảng kể chuyện và thông báo vụn. Giữ lịch sử, các mối quan hệ, sự kiện và việc tự ra quyết định của nhóm. Vẫn có thể chủ động theo dõi.
- [x] 370/370 bài kiểm thử đạt. Kiểm tra 18 điểm bấm trên Chromium ở 320, 390 và 740 px, không còn chồng nhau. Tiếp tục rà động tác 3D và lời thoại.

## Lính gác trong trạm · 30/12/2026

- [x] Kéo main e2d4e43. Hai lính dự bị mỗi trạm trước đây đi dọc phía ngoài tường. Dời vào hai lối bên trong, thu gọn luống rau và dời vị trí quân y. Tách vị trí lính khỏi điểm phát hiện zombie bên ngoài. Cảnh giải vây và đường xe vẫn diễn ra khi Minh điều quân. Khi tải bản lưu cũ, người giữ rào cũng ở trong.
- [x] Kiểm tra cả 56 người qua 181 thời điểm, cả lúc vây và sau khi mở lại. Bộ kiểm thử đạt 369/369. PWA 41a73f7e4241ae6504d2.
- [ ] Tiếp theo rút gọn giao diện của Minh còn tên nhóm trên bản đồ và các lệnh theo ngữ cảnh. Giữ nguyên mô phỏng, diễn biến, sinh hoạt và hoạt cảnh.

## Sửa lỗi kẹt ở Đang nhóm lửa trên núi · 30/12/2026

- [x] Đã kéo main b96490e, tái hiện ở localhost và GitHub Pages trên Chromium. game.js nạp relief-scene.js trước, kéo theo vòng valley.js → valley-memory.js → residents.js → frontier.js → valley.js. frontier.js đọc camps trước khi khởi tạo. Lỗi xảy ra trước cả khối bắt lỗi World.init, trang chỉ hiện màn hình chờ.
- [x] frontier.js lấy vị trí, độ cao từ highlands.js và tên từ radio.js, bỏ phụ thuộc vào mô phỏng valley.js. dist/index.html bắt cả lỗi nạp mô-đun và cho tải lại. Giữ nguyên ID, thứ tự trại và dữ liệu lưu. PWA 41dc29d2afd9bb0720c7.
- [x] Hai kiểm thử Cold game entry và Rescue scene can chạy Node ở tiến trình mới, tái hiện đúng lỗi trước khi sửa. Bộ cũ nạp farm.js sớm nên không lộ lỗi. 368/368 kiểm thử đạt, node tools/guide.mjs --check đạt. Chromium CPU và WebGL vào được Địa bàn của Minh, bản CPU mở lại được khi ngoại tuyến.
- [ ] Khi kiểm tra bản phát hành mới, mở trực tiếp /fancy-farm/dist/ bằng phiên trình duyệt mới và thử bấm Địa bàn. Nếu PWA còn giữ bản cũ, đóng tất cả cửa sổ game rồi mở lại khi có mạng. Không xóa dữ liệu lưu. Chưa kiểm thử trên điện thoại thật.

## Chốt kiểm tra giải vây · 30/12/2026

- [x] 737a0e1 và d13130c đã triển khai trên GitHub Pages. Thử trên Chromium với bản lưu mô phỏng ở 390×844, 320×568 và 740×380. Chạm cảnh báo Sang ở rào tây M6, cử M3, xem xe qua cầu, đổi góc nhìn, xem đội mở lối, về vườn rồi vào Báo cáo → Theo đội, theo tới lúc xe về nhận vật tư.
- [x] Tách vị trí xuống xe của bốn lính. Từ hiện trường chỉ mở bảng chọn đội. Giữ tin báo vây trên màn hình khi có khách tới cùng lúc. Hai kiểm thử trực tiếp cho cảnh báo và đội cứu viện đạt. PWA ce78cd84e6fba47812d5.
- [ ] Chưa thử trên điện thoại thật. Lần sau kiểm tra đội hình xuống xe trên thiết bị và góc nhìn tại các trạm còn lại.

## Theo tổ giải vây M1–M7 · 30/12/2026

- [x] Từ 737a0e1. Đường và cầu ngoài đồi, thời gian chạy theo chiều dài tuyến. Cùng dữ liệu cho xe, camera và bản đồ. Minh chọn trạm mới xuất quân. Chuyển Hiện trường ↔ Theo đội khi xe chạy. Bốn lính xuống xe, tới đúng người bị vây, mở lối, kiểm tra đồng đội rồi về bãi. Chạm Báo cáo → Theo đội hoặc trạm trên bản đồ để mở lại.
- [x] 366/366 kiểm thử. Lấy mẫu mỗi 0,1 giây cả hai chiều trên 42 cặp trạm, không rơi vào bờ trong, địa bàn người ngoài hoặc mất xe. Kiểm tra vị trí bốn người đi bộ, tải lại ba giai đoạn và chỉ nhận thưởng một lần. Hướng dẫn đồng bộ. PWA 57b507fd973aed37173c.
- [x] Áp dụng tuyến mới cho các chuyến nội bộ M1–M7. Chuyến cũ, giao hàng cho khách và chiến dịch tại địa bàn khác giữ cơ chế cũ.
- [x] Đã thử từ thông báo tới khi xe về. GitHub Pages triển khai thành công ở d13130c.

## Cảnh báo từ hiện trường · 30/12/2026

- [x] Từ fa3b1df. Bỏ ba tình huống xoay vòng theo giờ. Báo khi cùng ít nhất ba zombie áp sát cả hai hướng của lính tuần trong 2,5 giây khi đang chơi. Dùng chung vị trí, tên, mã zombie và thời gian giữa báo cáo, CPU và WebGL. Thêm các nhóm đi lang thang trên sườn núi. Hết hạn hoặc từ chối thì trạm tự xử lý. Sau khi xử lý có thời gian nghỉ, hết thời gian nghỉ vẫn cần nguy hiểm thực tế.
- [x] Chạm thông báo, Báo cáo → Xem vị trí hoặc dấu trạm gặp nạn trên bản đồ. Thiếu nước hoặc thức ăn phải có số liệu kho thật. Tính cả hàng giao vào kho trạm cử đi. Huỷ tin cũ chưa duyệt, giữ chuyến đã lên đường. Minh không mất hàng trong kho nhà.
- [x] 364/364 kiểm thử và hướng dẫn đạt. PWA 4171eefc9667fd1dc1bc. Thử mất điện, hết hạn, khôi phục, hai hướng chặn, quân số và kho.
- [x] Đã nối đường xe, dựng cảnh mở lối và thêm góc theo tổ. Xem mốc tiếp theo.

## Kiểm tra hai hành trình và chỉnh bến chợ · 30/12/2026

- [x] Từ bf2d1ae. Diệp và người đi chợ từ Thông Xanh lên bến bằng lối bên hông, qua lối trống giữa các quầy. Lan can chừa chỗ rẽ. Thuyền neo lại tới lượt về. Khi đi xuống sát mặt nước, góc theo tự nâng để mái che không khuất người. Vẫn xoay được bằng tay.
- [x] Thử bằng bản lưu mô phỏng trên Chromium ở 320×568, 390×844 và 740×380. Đã chuyển người đi chợ, xem bến, về vườn, theo hai người từ Làng Chài qua cầu sang Xưởng Máy và mở lịch sử Làng Chài. Kiểm tra lại đoạn qua vịnh và cầu dẫn sau khi sửa góc nhìn.
- [x] 361/361 kiểm thử. Có kiểm tra đường ngắm, vị trí thuyền hai chiều và khi neo. Kiểm tra hướng dẫn đạt. PWA 83758618a43dc7418c03. Ba lần 7 ngày và ba lần 24 giờ có tuyến kiếm ăn, tổng 96 lượt tải lại. Không thấy trùng mã cư dân hoặc kho âm.
- [ ] Ưu tiên tiếp theo nếu mở rộng hành trình là tách và sáp nhập trại theo hội đồng trong dist/council.js. Hiện hai quyết định đó vẫn chuyển người ngay. Cần giữ các gia đình đi cùng nhau, quyền sở hữu vật tư và lịch tái định cư. Không lấy người hoặc hàng của Minh.
- [ ] Chưa có điện thoại thật để xác minh cảm ứng, FPS, cài và mở lại PWA. Khi tiếp tục, kéo main, đọc AGENTS.md và hai bảng tiến độ. Sau khi sửa dist, chạy node tools/pwa.mjs trước npm test, kiểm tra thêm bằng node tools/guide.mjs --check, node tools/bench-residents.mjs và node tools/check-valley.mjs, thêm --trails để kiểm tra tuyến kiếm ăn.

## Hành trình sơ tán · 30/12/2026

- [x] Từ 0ea2291. Tách cư dân đang sơ tán khỏi danh sách tại trại. Đoàn 1–2 người đi nối đuôi, giữ tên, mã và ký ức khi tải lại. Khi người cuối cùng đến, kiểm tra lại trại nhận, chỗ trống và mức an toàn. Đổi đường một lần tại cổng nếu có nơi phù hợp khác, hoặc chờ khi cổng chưa an toàn.
- [x] Địa bàn → Thế lực thung lũng → Theo đoàn khi có sơ tán. Mở lại sau chuyến chỉ ghi nhận nhập trại một lần. Bốn cặp tuyến cùng phe giữa năm trại xa. Các cuộc tách và sáp nhập theo hội đồng vẫn giữ cách chuyển cũ.
- [x] 360/360 kiểm thử, hướng dẫn đồng bộ. Ba lượt mô phỏng 7 ngày có kiểm tra mã cư dân trên đường, hạn mức nhóm, kho và quân số. Ba đoàn sơ tán đã đến nơi. Đo góc gần Khăn Đỏ còn 216 so với 315 lệnh dựng. PWA e23895bff2f8f593981f.
- [x] Đã thử Theo đoàn ở chiều dọc và ngang, mô phỏng có tuyến kiếm ăn và kiểm tra hai lượt triển khai 0ea2291, bf2d1ae trên GitHub Pages.

## Tiếp tục từ 5415a8e · Hành trình chợ phiên · 30/12/2026

- [x] Sáu tuyến từ cổng trại, qua cầu vượt khe hoặc thuyền ở vịnh phía đông, đến từng sạp và trở về trước khi hết đình chiến. Đường đi và góc theo chân dùng cùng vị trí, cùng mã cư dân và thời gian đã lưu. Không nối sang đồi Minh, không thêm giao dịch hoặc tiêu hao.
- [x] Mở Địa bàn → Thế lực thung lũng → Theo đoàn khi có người đang đi, hoặc Xem chợ phiên → Theo đoàn. Đổi người để xem các tuyến khác.
- [x] 357/357 kiểm thử đạt. Đối chiếu vị trí mỗi 0,1 giây trên sáu tuyến, góc nhìn thuyền, mở lại giữa vịnh, tan chợ và đổi thế hệ. PWA 8c59e7eca1e317e36fd1.
- [x] Đã nối hành trình sơ tán giữa các trại xa. Xem kết quả xác minh ở mốc tiếp theo.

## Bàn giao sau 5 giai đoạn · Đạo cụ theo nghề · 30/12/2026

- [x] Từ a2a7c64. PWA 76f0798a49fecc606258. Mười nghề dùng chung dist/work-kit.js cho nhãn và đạo cụ khi làm nghề. Người đi tuần di chuyển, người làm việc tại chỗ đứng vững. Sửa cảnh Khăn Đỏ đồng loạt giơ búa. Dữ liệu trò chơi giữ nguyên. 355/355 kiểm thử, hướng dẫn đồng bộ. Mở lại chợ và zoom Khăn Đỏ trên Chromium cảm ứng. Đo riêng cảnh gần sau khi đổi nghề còn 216 so với 315 lệnh dựng mỗi khung khi bỏ qua tối ưu, không phải số FPS toàn game.
- [x] Mốc khởi đầu f79a03c. Kế hoạch 61ef4ad. GĐ1 f68f1e2 đồng bộ người. GĐ2 9f1c23d bến chợ 3D. GĐ3 9d2536e băng nhóm. GĐ4 ba9274d tái định cư. GĐ5 a2a7c64 tối ưu và mô phỏng dài ngày. Các mục ngay dưới mô tả tập tin, luật và giới hạn từng phần.
- [x] Phiên sau kéo main mới nhất, đọc AGENTS.md, CHECKPOINT.md và CHECKLIST.md. Kiểm tra bằng node tools/guide.mjs --check, npm test, node tools/bench-residents.mjs và node tools/check-valley.mjs, thêm --trails cho tuyến kiếm ăn. Mỗi lần thay dist chạy node tools/pwa.mjs trước npm test. Mở Địa bàn → Thế lực thung lũng, xem Cư dân, Lịch sử địa bàn ở trại từng thay đổi, Xem chợ phiên khi có đình chiến. Không áp lại bản nháp 10 cảnh cũ trong stash.
- [ ] Còn kiểm tra cảm ứng, FPS, cài đặt và mở lại PWA trên điện thoại thật khi có thiết bị.

## GĐ5 · Tối ưu góc gần và kiểm tra mô phỏng dài ngày · 30/12/2026

- [x] Từ ba9274d, PWA c791d82b65ae10f53736. dist/front-scene.js và world.js bỏ tính tay chân cho người chắc chắn khuất ngoài màn hình, giữ biên cho vật cầm tay. Không giảm tốc độ cập nhật. Dùng lại mẫu trang phục, bỏ tính lại ca khi trại không thay đổi. Kiểm thử đối chiếu các bộ phận còn thấy ở 4 góc. node tools/bench-residents.mjs tại Khăn Đỏ giảm 325 còn 221 lệnh dựng mỗi khung, thời gian riêng phần dựng tư thế từ 0,074 xuống 0,052 ms trong lần đo này.
- [x] 354/354 kiểm thử, hướng dẫn đồng bộ. Chạy node tools/check-valley.mjs 3 lượt 7 ngày. Thêm --trails chạy 3 lượt 24 giờ, bước 2 giây, có syncOutside. Không trùng mã, không kho âm, danh sách khớp quân số, 7 trạm đủ 8 người mỗi trạm. Không thấy hồ sơ còn báo hồi phục ở năm trại xa đã hết thương tích trong các mẫu mỗi phút.
- [x] Chromium cảm ứng giả lập 320×640, 740×375, 390×844, cả CPU và WebGL phần mềm. Không tràn ngang hay lỗi JS. Ở góc gần Khăn Đỏ máy thử báo CPU 30 FPS, WebGL SwiftShader 14 FPS, không dùng để suy ra tốc độ máy thật.
- [x] Đạo cụ nghề đã được cập nhật trong bản kế tiếp. Kiểm thử điện thoại thật vẫn đang chờ thiết bị.

## GĐ4 · Sơ tán, dựng lại địa bàn và ký ức qua các thế hệ · 30/12/2026

- [x] Từ 9d2536e, PWA 0ba545009eee296b94be. dist/site-history.js lưu tối đa 8 mốc cho mỗi vị trí ở frontier.places, xem Lịch sử địa bàn trong thẻ trại. Khi trại xa tan rã do mất tinh thần, tối đa 2 người lớn độc thân phù hợp có thể giữ ID và ký ức, đến một địa bàn cùng loại còn an toàn, đủ chỗ và có lương thực. Không chuyển tài nguyên từ Minh. Trại mới do người học nghề kế nhiệm giữ tay nghề, không nhận hợp đồng cũ.
- [x] Sau khi tái lập hoặc tách nhóm ra địa bàn bỏ trống, dân cần 3 ca làm khi đang chơi, có nước, thức ăn và an toàn để dựng chốt +4 phòng thủ, bể hứng nước hoặc vườn ươm. Đạo cụ tại địa bàn thay đổi theo công trình. Mốc trong council.transfer, conflict.casualties/rebuild, residents.liveShift. Chưa mô phỏng hành trình sơ tán từng bước.
- [x] 353/353 kiểm thử đạt. Đã chạy 3 lượt syncConflict 7 ngày, bước 20 giây, seed 0, 157, 454, tải lại 28 lần mỗi lượt. Có 28, 17, 9 lần tái lập và lần lượt đủ 28, 17, 9 lần hoàn thành sửa trại. Tất cả giữ đúng quân số, mã cư dân và kho không âm. GĐ5 cần đo hiệu năng và chạy lại với syncOutside, kiểm tra UI, Pages.

## GĐ3 · Giao ước, phản bội và phục kích theo tuyến hàng · 30/12/2026

- [x] Từ 9f1c23d, PWA 2da96e257ec0273a3489. dist/band-politics.js, valley-pressure.js và conflict.js. Chỉ bốn băng được lập giao ước 2 giờ khi cùng phong tỏa, trả đạn hỗ trợ, chia phần thực lấy được. Có thể lật kèo khi thiếu ăn, thiếu nước hoặc cùng thua 2 trận và bên kia có kho dư. Đổi thế hệ hủy giao ước. Thẻ trại có thời hạn. Không mở liên lạc với Minh.
- [x] Phục kích chỉ dựa trên lượt nhận hàng 8 phút gần đây, phân biệt hàng trả với hàng giao. Chặn theo số còn trong kho và lượng thực chở. Bị phát hiện sớm hoặc có cứu viện thì mất lợi thế. Không truy thu khi offline. Giữ quyền bất tử của lính Minh.
- [x] 351/351 kiểm thử đạt, hướng dẫn đồng bộ. Hai lượt syncConflict 48 giờ từ 07h Sa Pa 30/12/2026, seed 0 và 157, bước 20 giây, tải lại mỗi 6 giờ. Ghi nhận 15 và 7 giao ước, mỗi lượt 5 lần phản bội, 6 và 3 vụ phục kích. Các lượt này không chạy tuyến kiếm ăn. GĐ4 tiếp tục từ council.transfer, conflict.rebuild và workshop.finishJob, lưu lịch sử theo địa bàn tách khỏi hợp đồng từng nhóm.

## GĐ2 · Hoạt cảnh sinh hoạt và chợ phiên 3D ở bờ ngoài · 30/12/2026

- [x] Từ f68f1e2, PWA 09c99821821d27bd279a. Địa bàn → Thế lực thung lũng → Xem chợ phiên khi thỏa thuận đang hiệu lực. Bến 44, 22.5 trong dist/fair.js. Ba sạp có mái, khách và hàng chỉ xuất hiện trong phiên. Mỗi trại cử tối đa một người lớn còn rảnh, giữ ID qua bản lưu, không vẽ lặp ở trại. Bữa góp lấy đúng một lần như cũ. Cảnh mô phỏng trao hàng tại bến, không tự sinh giao dịch. Người dự chợ chuyển thẳng đến bến, chưa có hoạt cảnh đi suốt tuyến.
- [x] dist/scouts.js có động tác đưa bánh lên miệng, chăm sóc, ngồi nghỉ, tưới rau và chuyển hàng. Người giao hàng làm 30 giây sau giao dịch. Nhãn theo chân tự cập nhật khi đổi việc. Các ca đặc biệt 11 và 15 không tham gia bầu cử, dự án hay làm nhân chứng trong lúc bận.
- [x] 349/349 kiểm thử đạt, hướng dẫn đồng bộ. Đã mở chợ từ bản lưu 6 nhóm bằng Chromium 840×580. Đối chiếu số người, đạo cụ, tọa độ, kho, khi chợ đóng. GĐ3 xử lý liên minh, phản bội và phục kích trong nhóm ngoài.

## GĐ1 · Đồng bộ hồ sơ, ca trực và hoạt cảnh khi có thương tích · 30/12/2026

- [x] Từ 61ef4ad, PWA 287ef7ccf9fc3162c8a1. dist/residents.js giữ đúng người bị thương qua bản lưu và ca làm. syncDuties trong syncConflict xử lý thương tích, người bị giữ, người đi đường, người chăm sóc và hồi phục trước khi tính hoạt động trại. Tách khỏi khẩu phần và tiến độ 5 phút. dist/camp-cast.js và front-scene.js dùng residentPose trong scouts.js để chọn đạo cụ theo mã người và công việc.
- [x] 347/347 kiểm thử đạt, hướng dẫn đồng bộ. Kiểm thử Wounds, custody kiểm tra ca mới, tải lại, hồi phục sau 45 giây, bị bắt, được trả về và số bữa. Không tác động kho Minh.
- [x] GĐ2 tiếp tục từ hoạt cảnh cơ bản, làm rõ động tác tay, nghỉ, chăm sóc, chợ và giao thương. Đối chiếu nhãn theo chân khi người đổi việc, ưu tiên chuyến đi, diễn viên nhiệm vụ và nhân chứng đang diễn.

## Năm giai đoạn đã duyệt · Mốc xuất phát f79a03c · 30/12/2026

- [x] Đã kéo main. Mốc đối chiếu 346 kiểm thử. Khởi tạo start(0, Date.UTC(2026,11,30,0)), guard.seed = 0, chạy syncOutside rồi syncConflict mỗi 2 giây. Tại giây 358 Xưởng Máy có 6/6 người khỏe nhưng hai hồ sơ vẫn báo hồi phục, đổi toàn bộ hành động không làm thay đổi 74 lệnh dựng hình.
- [x] GĐ1. Đồng bộ ngay khi bị thương, khỏi, bị bắt, trở về, đổi việc. Giữ mã người và đồng bộ hoạt cảnh với hồ sơ. Không tính thêm ca làm hoặc khẩu phần.
- [x] GĐ2. Dựng chăm sóc, bữa ăn, nghỉ, canh tác, mang hàng và chợ phiên có người ở bờ ngoài. Dùng giao dịch, thời hạn và hàng thật.
- [x] GĐ3. Để các băng chọn mục tiêu theo nhu cầu, liên minh, phản bội và phục kích. Chỉ các nhóm ngoài, giữ các thỏa thuận ngừng bắn.
- [x] GĐ4. Di cư, tái lập, thay đổi địa bàn và ký ức nhiều thế hệ. Không truyền nợ hoặc quyền bảo hộ sang nhóm mới, không có kết thúc.
- [x] GĐ5. Đo và tối ưu khi quan sát gần, mô phỏng dài ngày, kiểm tra di động và bản phát hành. Ghi rõ máy thật hay giả lập.
- [x] Mỗi mốc đọc đầu CHECKPOINT.md và AGENTS.md, chạy node tools/pwa.mjs khi đổi dist, node tools/guide.mjs --check và npm test. Đẩy từng phần kèm CHECKLIST.md và CHECKPOINT.md ngay lên main. Bản nháp cũ trong stash có trước mô phỏng cư dân, không áp lại lên main.

## Hồ sơ cư dân và tủ thuốc · 30/12/2026

- [x] Từ c853b44, mở Địa bàn → Thế lực thung lũng → Cư dân để xem lượng thuốc, mức dự phòng tính theo quy tắc đổi hàng và thời gian hồi phục ở 6 trại dân sự. Mở Ký ức trước đó để xem tới 4 ký ức mỗi người. Giao dịch và ca chữa thương mới lưu cả kết quả sau khi tin bị đẩy khỏi bảng. Bản lưu cũ giữ nguyên ghi chép đã có.
- [x] 346/346 kiểm thử đạt, hướng dẫn đồng bộ. Thử mở và đóng ký ức bằng Chromium ở 320×640, 390×844 và 740×375, không tràn ngang hay lỗi JavaScript. Chưa thử trên điện thoại thật. PWA b88c7574ae9a504a9749.
- [x] Đã dựng cảnh chợ phiên ở bờ ngoài trong GĐ2.

## Chữa thương sau khi đổi thuốc · 30/12/2026

- [x] Đã kéo main tới 48b6559 và chạy lại 342/342 kiểm thử. Giao dịch hai chiều giữ mức thuốc dự phòng của bên xuất thuốc dù bên nào đề nghị trước. Vẫn có thể tự nguyện tiếp tế khẩn cấp.
- [x] Khi chữa thương, tìm đúng lượt nhận thuốc trong 20 phút qua dù sau đó có chuyến hàng khác. Người chăm sóc có thể giúp ở đợt bị thương tiếp theo. Ba kiểm thử mới tái hiện lỗi trước khi sửa, 345/345 đạt sau khi sửa, hướng dẫn đồng bộ. PWA c8ed2a9ac21ca4f30d10.
- [x] Đã bổ sung tủ thuốc và ký ức vào hồ sơ cư dân, kiểm tra giao diện hẹp.

## Đổi hàng dự phòng · 30/12/2026

- [x] Từ f405be6, trại gặp nguy hiểm chủ động đổi lương thực dư lấy thuốc dự phòng trước khi có người bị thương. Bên bán thuốc giữ đủ mức dự trữ cho trại mình. Lượt chạy 6 giờ gồm tuyến kiếm ăn ghi nhận 11 giao dịch hai chiều. Ba kiểm thử liên quan đều đạt. PWA 823558588445063ebc0c.
- [x] Đã chạy lại bộ kiểm thử đầy đủ khi chuẩn bị đẩy. Nếu tiếp tục phiên sau, kiểm tra lại bằng npm test. Dừng theo yêu cầu để giữ quota.

## Mô phỏng cư dân · Đối chiếu quyết định và tin báo · 30/12/2026

- [x] Từ 474f9e7, tin báo ước lượng theo người chứng kiến, mệt mỏi, nhiệm vụ, trời tối, sương và dông. Drone xác định được cả báo thừa lẫn báo thiếu. Băng mất tinh thần có thể ở nhà khi còn đủ ăn uống. Trại dân sự có thể đổi lượng dư theo nhu cầu hai bên, không ghi nợ hoặc tự lấy đồ trên đồi. Hồ sơ hiện tiến độ các ca làm.
- [x] Với cùng trạng thái ban đầu, seed 0 và bước 20 giây, mô phỏng riêng thung lũng 7 ngày. Khi từ chối vị khách đầu tiên, Bếp Lửa bị nhắm đầu tiên và sau 7 ngày có 650 vụ. Giúp miễn phí thì mục tiêu đầu là Làng Chài, tổng 497 vụ. Bỏ qua thì tổng 560 vụ. Các lượt đều có bầu cử, liên minh, kết hôn và nhập trại. Đã đối chiếu mã người, cặp đôi, quân số, thủ lĩnh, mức kho. Có thể lặp tiêu đề và loại sự kiện.
- [x] 341/341 kiểm thử đạt, hướng dẫn đồng bộ, Chromium ở 320, 390, 740 px không tràn ngang. PWA c9980a06d3693964037f. Lượt 6 giờ có cả tuyến kiếm ăn ghi nhận 24 vụ, 91 chuyến tiếp tế và 2 liên minh. Trao đổi hai chiều đã qua kiểm thử chủ động nhưng hiếm gặp tự nhiên. Chưa thử trên điện thoại thật.

## Việc thật ở các trại · 30/12/2026

- [x] Từ f9350ec, thay lịch chọn 12 chuyện trong nhà bằng việc mà từng người đề xuất dựa vào kho, thương tích, an toàn và tay nghề. Làm đủ ca mới có kết quả. Cổng gia cố tăng phòng thủ trong 6 giờ. Người có kinh nghiệm có thể dạy người khác ở trại hoặc ở nơi thân thiết.
- [x] Thẻ phối hợp trên bản đồ lấy giao dịch, ca gác chung, liên minh và chuyến truyền nghề từ bản tin. Bỏ xoay vòng 20 tình huống và 8 bài học cho lượt chơi mới. Vẫn đọc được các vụ đang dở của bản cũ. Chuyến xe 04:17 là truyện tùy chọn riêng.
- [x] 339/339 kiểm thử đạt. PWA 05741af658cbd93354c8. Ba lượt mô phỏng 7 ngày cho 594, 590 và 491 vụ, có khoảng lặng khi họp chợ. Một lượt 6 giờ gồm cả người đi kiếm thức ăn ghi nhận 16 vụ, 2 liên minh và 1 lần bầu lại. Tiếp theo rà trải nghiệm báo cáo, ký ức và sức ảnh hưởng của nhu cầu lên quyết định.

## Vụ việc từ giao tranh · 30/12/2026

- [x] Từ aa7e1f3, bỏ hẳn bộ bốc 60 vụ cho giao tranh mới. Tìm nhân chứng trong danh sách người lớn đang có mặt, cân nhắc tay nghề, nhiệm vụ, sức lực. Ghi lại tên, công việc, mục tiêu, quân số và quan hệ dẫn tới sự việc ngay lúc khởi hành. Người làm chứng ghi nhớ điều đã thấy. Không có nhân chứng thì không mở hồ sơ.
- [x] 336/336 kiểm thử đạt, gồm 250 lượt giao tranh và mở lại đủ 60 vụ cũ từ bản lưu. PWA 02659a8d93d5c5cbab13. Tiếp theo thay lịch phối hợp hai trại và lịch chọn chuyện từng nhà.

## Chính sự và di cư · 30/12/2026

- [x] Từ 607ae83, người lớn trong trại có thể bầu lại thủ lĩnh khi mất tín nhiệm. Người tham vọng trong băng có thể giành quyền. Tính cách của trưởng nhóm ảnh hưởng ưu tiên tiếp tế và đánh chiếm. Đồng minh dân sự hỗ trợ cảnh giới nếu còn đủ người gác. Tan trại thì mất liên minh.
- [x] Năm địa bàn xa có thể tách nhóm sang địa bàn trống cùng loại hoặc sáp nhập trại yếu vào nơi có quan hệ tốt. Di chuyển từng người cùng ký ức và phần kho, không tách đôi người yêu, không kế thừa cam kết với Minh. Giữ năm đội thuyền tại chỗ. 336/336 kiểm thử đạt. PWA 1ac2563d7c90c4ab1083.
- [x] Mô phỏng riêng thung lũng 7 ngày ghi nhận 15 liên minh, 8 lần bầu lại và 6 lần giành quyền. Đã kiểm thử riêng trường hợp tách rồi nhập trại. Tiếp theo thay phần bốc vụ việc có sẵn bằng tường thuật từ người thật trong trại.

## Cư dân · Quan hệ và hồ sơ tại chỗ · 30/12/2026

- [x] Từ 12410c3, mở Cư dân trong thẻ từng địa bàn để xem tên, việc đang làm, sức khỏe, ký ức và quan hệ. Hai người tự đánh giá nhau qua công việc, trò chuyện và tranh chấp khẩu phần. Chỉ người lớn không cùng gia đình, có tình cảm hai chiều mới hẹn hò và tiến tới hôn nhân qua nhiều ngày.
- [x] 333/333 kiểm thử đạt. Kiểm tra giao diện Chromium rộng 320, 390 và 740 px, không tràn ngang. PWA ce11724adb8a417718c3. Tiếp theo để cư dân tác động tới lãnh đạo và quan hệ giữa các trại.

## Cư dân · Danh tính, nhu cầu và ký ức · 30/12/2026

- [x] Sau 1722649, khởi tạo 104 người ở 10 địa bàn. Mỗi người có mã riêng, tên, tuổi, tính cách, độ đói, mệt, tinh thần, tay nghề và ký ức. Mỗi năm phút khi chơi, họ cân nhắc nhu cầu và tình hình để chọn việc. Khẩu phần của năm trại gần đồi được trừ một lần trên tuyến kiếm ăn sẵn có.
- [x] Nâng cấp bản lưu cũ, thay người khi tái lập và đồng bộ lịch giao tranh với thời gian họp chợ. 331/331 kiểm thử đạt. PWA 79653ade6531f6296114. Tiếp theo mở hồ sơ từng người và bổ sung quan hệ, chia nhóm, quyết định chung.

## Mô phỏng từng cư dân · Kế hoạch từ ea84fbc · 30/12/2026

- [x] Tạo danh tính bền vững cho cư dân ở 10 địa bàn bên ngoài. Tính nhu cầu, tính cách, mục tiêu, việc đang làm và ký ức riêng. Kết nối với kho của trại và bản lưu cũ.
- [x] Cho cư dân tự kết bạn, xích mích, yêu đương và lập gia đình. Chỉ ghép đôi người trưởng thành phù hợp, có sự đồng thuận hai bên. Cho cá nhân cân nhắc lãnh đạo, lập liên minh, rời nhóm hoặc hợp nhóm theo hoàn cảnh.
- [x] Để nhu cầu và lựa chọn thực tế của từng người dẫn tới sự kiện, thương lượng, tranh chấp và hệ quả tiếp theo. Thay việc chọn kịch bản cho các sự kiện tự phát bằng bản tin rút từ hành động đã xảy ra. Giữ hồ sơ và vụ đang dở của bản cũ.
- [x] Hiển thị cuộc sống từng người trong giao diện hiện có. Đối chiếu nhiều lựa chọn từ cùng bản lưu, mô phỏng dài ngày, kiểm tra bản lưu và màn hình nhỏ. Giữ miền an toàn, lòng trung thành và quân số đội Minh. Không sinh chuỗi thảm họa khi vắng mặt.
- [x] Đã đồng bộ main. Mỗi phần hoàn thành cần cập nhật tiến độ và đẩy lên main ngay.

## Thung lũng · Kiểm chứng tin báo và chia sẻ tay nghề · 30/12/2026

- [x] Từ 556c27e, một số nhân chứng ước lượng quân số. Gửi drone tới trại làm chứng để đối chiếu với đội thực sự xuất phát. Ghi kết quả vào bản tin đúng một lần. Báo sớm mới có lợi cho phòng thủ.
- [x] Tám cảnh phối hợp mới dựa trên việc đã làm của Bếp Lửa, Thông Xanh, Sương Mai và Đồi Xa. Ngừng ghép hoạt động khi trại vắng, bị chiếm, có người bị bắt hoặc bận giao tranh. Đội chuyển đồ nghỉ giữa chuyến, thuốc khẩn vẫn được ưu tiên. Thu gọn tin cũ trên màn hình nhỏ.
- [x] Đạt 329/329 kiểm thử và kiểm tra hướng dẫn. Thử Địa bàn, Thế lực thung lũng, Chuyện từng nhà trong Chrome trên ba kích thước màn hình bằng CPU và WebGL, chưa thử máy thật. PWA e61e71a4e49c640824a9.
- [x] Sau khi thêm thời gian nghỉ, mô phỏng 6 giờ liên tục (seed 157, bước 2 giây, gồm syncOutside và syncConflict) cho 35 vụ với 32 tiêu đề, lặp tiêu đề lần đầu ở vụ 29. Bản gốc cùng điều kiện có 72 vụ, lặp từ vụ 9. Mô phỏng riêng syncConflict trong 7 ngày (bước 5 giây) có 732 vụ, 3 phiên chợ, cả 7 ngày có diễn biến. Các số liệu là một lượt mô phỏng, không ấn định tần suất.
- [x] Các mốc sau đã bổ sung tin báo nhân chứng, lịch sử địa bàn, ký ức cư dân và chợ 3D. Các sự kiện cùng loại vẫn có thể lặp.

## Thung lũng · Chuyện từng nhà và chợ phiên bờ sông · 30/12/2026

- [x] Sau 1b6c214, thêm 12 câu chuyện của sáu cộng đồng. Một người thực hiện công việc có diễn hoạt trong trại, thử lần đầu sau 6–14 phút, hôm sau xem kết quả, sau hai ngày nữa truyền nghề. Từng thế hệ giữ bốn mốc gần nhất của việc đang làm. Nhóm tái lập có thể do người học nghề cũ dẫn dắt, mất các cam kết cũ.
- [x] Xem Địa bàn → Thế lực thung lũng → Bản tin thung lũng → Chuyện từng nhà. Công việc tạm gác nếu bị vây hoặc thiếu người, lương thực, nước. Tin cậy và trao đổi giúp mở chợ khi ít nhất ba cộng đồng đủ sức góp bữa. Bốn băng cùng giữ yên tuyến hàng trong 4 giờ hoặc 24 giờ. Hết thế hệ ký thì tan phiên. Không tự trừ đồ nhà Minh.
- [x] Đạt 327/327 kiểm thử. Thử Chrome ở 320 × 568, 390 × 844 và 740 × 380 bằng bộ dựng CPU, mở lại bản tin và kiểm tra chuyện từng nhà. Mô phỏng 6 giờ gồm người đi kiếm ăn và các chuyến thuyền với seed 157 có 27 vụ, 27 tiêu đề. Mô phỏng 7 ngày riêng hệ thống thung lũng có 674 vụ và 3 phiên chợ. PWA ca5d3b9b4445f8d6e652.

## Thung lũng · Ký ức của từng thế hệ và nhịp giao tranh · 30/12/2026

- [x] Quyết định của Minh tác động trực tiếp 24 phút, sau đó dư âm còn tới 7 ngày. Các trại ghi nhớ lần chia hàng, hỗ trợ, xung đột và chọn người giúp hoặc đối thủ từ các mối quan hệ ấy. Xem trong Thế lực thung lũng. Khi trại đổi người, xóa quan hệ của nhóm cũ. Không gia hạn cam kết bảo hộ.
- [x] Các phe phải tập hợp lại sau trận, có thể nghỉ lâu hơn khi đêm xuống, bão hoặc nhiều bên kiệt sức. Giãn chuyến đi cướp, giảm tử vong, tránh lặp tiêu đề của 24 vụ gần đây. Tin có ngày và giờ.
- [x] Đạt 324/324 kiểm thử. Mô phỏng riêng 7 ngày với seed 157, 718 vụ so với 2.004 trước đây. Còn nhiều ca gác lặp lại. Bước tiếp theo là sinh hoạt dài ngày và những khoảng yên bình. PWA a6479a774587691a7af6.

## Thung lũng · Cân bằng hệ quả khi từ chối · 30/12/2026

- [x] Điều chỉnh cách băng nhóm đánh giá trại vừa bị Minh từ chối. Trại ổn định ít bị tác động hơn trại đang hoảng sợ. Tình trạng kho, đường tiếp cận và tổ canh vẫn có thể khiến băng chọn nơi khác.
- [x] Mô phỏng 600 tình huống mở màn với sáu đoàn đại diện, mỗi tình huống chạy ba lần từ cùng trạng thái. Số lần trại xin giúp bị nhắm tới ngay trận sau là 178 khi từ chối, 100 khi chưa trả lời và 25 khi giúp miễn phí. Đây là kết quả thử, không phải xác suất áp đặt trong game.
- [x] 322/322 kiểm thử đạt. PWA fc931a0ab2f6003b22c6.

## Thung lũng · Truy lại nguyên nhân và theo dõi hồi phục · 30/12/2026

- [x] Từ 6c50410, mở Địa bàn → Thế lực thung lũng → Bản tin thung lũng. Chạm Tiếp nối để xem lại các sự việc dẫn tới tin hiện tại, gồm cả những lần Minh cử người giúp. Các liên kết hết lịch sử vẫn giữ tiêu đề.
- [x] Thuốc tiếp tế đến kịp có thể giúp trại mở điểm chữa thương, dùng đúng một túi và rút thời gian hồi phục còn 45 giây. Giữ lịch này khi mở lại bản lưu.
- [x] 321/321 kiểm thử đạt. Thử màn hình Chrome 320 × 568 và 390 × 844 với tình huống Làng Chài tiếp tế Đồi Xa, Khăn Đỏ lần theo tuyến hàng. Đã kiểm tra nút và mở lại bản tin trước đó. PWA 7ecc66d046c7b4dc3293.

## Thung lũng · Sự kiện nối tiếp theo tình hình thực tế · 30/12/2026

- [x] Thay lịch luân phiên bằng đánh giá kho, sức người, đường đi, thế lực, bảo hộ, tiếp tế và ký ức của từng nhóm. Sự kiện tiếp tục phát sinh sau 60 vụ. Giữ 60 bí ẩn cũ và các bản lưu đang dở.
- [x] Chọn trại làm chứng theo quan hệ, địa hình và nghề. Ghi nguyên nhân, dấu vết và kết quả. Minh hộ tống, chiếm căn cứ hoặc bảo hộ có thể mở ca gác 6 phút. Trinh sát giúp giảm nỗi sợ, bỏ qua có thể khiến trại rút người 5 phút.
- [x] Mô phỏng 250 trận liên tục, thử hai quyết định từ cùng một lượt khách và ba cách xử lý sau chuyến hàng Làng Chài → Đồi Xa. 320/320 kiểm thử đạt. PWA e27fc78eb44848c30326.

## Sự kiện tự phát · Tương trợ và ký ức của từng nhóm · 30/12/2026

- [x] Từ main 8188d2c, các cộng đồng kiểm tra kho thật, dân số, người khỏe và nhu cầu. Trại có dư tự chuyển nước, thức ăn hoặc thuốc. Khi hết khó, họ có thể trả ơn bằng hàng hoặc canh đường 6 phút. Việc này chỉ dùng tài nguyên của người ngoài.
- [x] Ghi lại lựa chọn bảo hộ, giao hàng, cứu viện, hoàn thành nhiệm vụ, rút quân và từ chối. Xem sự việc liên quan trong Bản tin thung lũng. Hết thế hệ thì xóa ràng buộc cũ. Không chạy bù hàng loạt khi ngoại tuyến.
- [x] 317/317 kiểm thử đạt. PWA 1239c768626ca55bdf48.
- [x] Đã thay lịch luân phiên giao tranh bằng tính toán động cơ, chọn đối tượng và nhân chứng theo những quan hệ này.

## Thung lũng · 5/5 hoàn tất · Theo dấu trên bản đồ và xem lại 12 vụ gần nhất · 30/12/2026

- [x] Bản 60 vụ đã lên main tại 117e22f. Địa bàn → Thế lực thung lũng có thẻ vụ đang diễn ra, bay drone đến nơi, xem trại 3D hoặc chọn trạm hộ tống. Viền vàng đánh dấu trại có manh mối trên cả hai bản đồ. Dùng người trong trại để diễn hoạt cảnh. Sổ vụ việc ghi diễn biến, kết cục và thay đổi của trại.
- [x] Đã thử vụ Mặt giếng không in bóng trên trình duyệt ở 320 × 568, 390 × 844 và 740 × 380. Drone ghi nhận dấu vết, tổ M3 đến Sương Mai rồi hoàn tất hộ tống. Đã thấy kết quả lòng tin 10 → 22 trong sổ. Chưa thử điện thoại thật.
- [x] 314/314 kiểm thử đạt, gồm 60 tình huống tại sáu trại, vị trí bản đồ, nút hết hạn và báo cáo chỉ đọc. PWA 8c4601997d6f96a7120d.

## Thung lũng · 5/5 · Mở rộng lên 60 câu chuyện · 30/12/2026

- [x] Tiếp nối c5f96cf. Viết thêm 48 vụ có mở đầu, manh mối trên cao và hai đoạn kết riêng. Mỗi loại tranh chấp rút ngẫu nhiên trong 10 vụ, hết bộ mới lặp và tránh trùng ngay lúc sang vòng sau. Dùng lại mã 12 vụ cũ. Giữ riêng danh sách đã gặp với 12 báo cáo gần nhất.
- [x] 312/312 kiểm thử đạt. Đã chạy 60 trận liên tiếp, kiểm tra đủ 60 vụ khác nhau và mở lại một vụ từ bản trước. PWA 7a313d5aa77e7d603a1e.

## Thung lũng · 5/5 · Mô phỏng 12 chuỗi sự kiện · 30/12/2026

- [x] Từ c3e6935, mỗi cuộc tranh chấp mở một câu chuyện ở một cộng đồng khác nếu còn người. Sáu dạng tranh chấp, mỗi dạng có hai kịch bản luân phiên. Drone phải đến trong phạm vi 10 m để ghi hình. Phát hiện sớm giúp bên phòng thủ. Sau trận có thêm 135 giây để theo dấu.
- [x] Hộ tống nhân chứng, khống chế băng tấn công, bảo hộ dài hạn đã duyệt, chỉ trinh sát hoặc để người dân tự lo đều có kết quả riêng. Chỉ tính lệnh đã làm xong, giữ nguyên quân số Minh, không cấp hàng tự động. Khi nhóm tan rã, hồ sơ khép lại. Lưu tối đa 12 vụ, không tạo chuỗi mới lúc đóng game.
- [x] 311/311 kiểm thử đạt, gồm 25 trận liên tục, tải lại giữa chuyến và qua hạn, rút quân, thế hệ thay đổi, thỏa thuận và kho độc lập. PWA 0159cc8d872209bb434a.
- [x] Đã đưa manh mối vào cảnh 3D, bản đồ và màn hình chỉ huy, thêm sổ xem lại kết cục trên điện thoại.

## Thung lũng · 4/5 · Chỉ huy tổ cơ động, trinh sát, rút quân và hồi phục không mất lính · 30/12/2026

- [x] Giai đoạn 3 đã lên main tại 6cf9a68. Thế lực thung lũng → Chỉ huy bật trinh sát, điều xe từ M1–M7 để hộ tống, đóng quân, giải vây, giải cứu, thu hồi đồ và chiếm căn cứ. Có thu quân và quân y chữa thương. Lính Minh luôn đủ người, không bao giờ tử trận.
- [x] Kiểm tra dùng chung xe cứu viện, giữ bốn người trực, điều trị khi có thuốc hoặc tự hồi phục, mở lại giữa chuyến. DOM mô phỏng 390×844 đã thử từ xin bảo hộ qua điều xe, xem địa bàn, bộ đàm tới trinh sát và trở về. Còn giai đoạn 5 là các chuỗi sự kiện.
- [x] 307/307 kiểm thử đạt. PWA 524936ba0cd1b28964fc.

## Thung lũng · 3/5 · Cho Minh thương lượng bảo hộ với sáu cộng đồng tại chân đồi · 30/12/2026

- [x] Giai đoạn 2 lên main tại 2e96351. Thuyền đại diện đến bến riêng dưới chân đồi, lính gác báo. Chọn Thế lực thung lũng để quan sát, giúp miễn phí, hộ tống một lần, đổi đặc quyền, nhận hàng định kỳ hoặc từ chối. Không mở bộ đàm cho người ngoài.
- [x] Chống nhận trùng, quá hạn, sai thế hệ, tự ký khi đóng game. Tiếp theo là điều xe, điều quân, rút quân và chữa thương.
- [x] 305/305 kiểm thử đạt. PWA 8a223c18629e053a2cc9.

## Thung lũng · 2/5 · Mô phỏng tranh chấp, thương vong và tái lập trại không giới hạn · 30/12/2026

- [x] Giai đoạn 1 đã lên main tại e5d8431. Các băng có 6 kiểu xung đột, chiếm đóng, tổn thất, giành nước và cướp hàng, có liên minh và zombie kéo đến. Theo dõi cảnh giao tranh tại Thế lực thung lũng. Đóng game chỉ giải quyết trận đang diễn ra.
- [x] Trại mất người, thiếu người canh sẽ sơ tán, được tái lập hoặc có người mới sau 4–7 phút. Đã thử tình huống cả 10 phe biến mất, mở lại bản lưu rồi chạy tiếp. Bước tiếp theo là thỏa thuận bảo hộ.
- [x] 303/303 kiểm thử đạt. PWA 003d7af99f34b3a83500.

## Thung lũng · 1/5 · Mở rộng thành bốn băng nhóm và sáu cộng đồng · 30/12/2026

- [x] Pull main fb99df4, ghi quy tắc lính Minh chỉ bị thương và thế giới luôn tái lập. Dốc Đỏ 18 người, Khăn Đỏ 25, Chợ Đen 14, Bầy Sói 12, thêm Làng Chài và Xưởng Máy. Có 5 địa bàn 3D mới, trang bị và kho riêng. Xem trong Địa bàn → Thế lực thung lũng, chạm ký hiệu để quan sát hoặc lái drone đến.
- [x] Đã dựng thử 10 địa bàn bằng WebGL/Mesa. Giữ nguyên mã hai người đi cướp, tuyến thuyền và các trạm. Tiếp theo là xung đột và tái định cư.
- [x] 301/301 kiểm thử đạt. PWA 05e919a77baf0120d032.

## Drone của Minh · Điều khiển và camera 3D · 30/12/2026

- [x] Tiếp nối 45d5f05. Ba drone Cắt Gió, Chim Ưng, Đại Bàng trên mái kho, có cánh quạt, bệ vũ khí và hiệu ứng tự vệ. Mở Canh gác, Địa bàn hoặc Bản đồ → Thung lũng → Drone của Minh. Bảng điện → Thiết bị hiển thị tải các đế sạc.
- [x] Lái bằng cần cảm ứng hoặc WASD, vuốt hoặc phím mũi tên để xoay. M để chọn điểm bất kỳ trên bản đồ, V đổi góc nhìn, Q/E chỉnh cao độ, phím cách giữ chỗ, R gọi về. Có nút nhìn xuống, thu phóng và bật tắt tự vệ. Tải lại giữa chuyến tiếp tục theo dõi đúng chiếc. Không ngắt giấc ngủ hay công việc.
- [x] 300/300 kiểm thử đạt, kiểm tra PWA và hướng dẫn đạt. Đã thử chuyến bay, bản đồ, bàn phím, cần lái, đế sạc và tự về trong DOM mô phỏng, dựng 15 góc trên WebGL/Mesa và CPU. Chưa thử điện thoại thật. PWA dbb949431579f7b829f2.

## Drone riêng của Minh · Mô phỏng chuyến bay · 30/12/2026

- [x] Ba drone, pin riêng 10 phút, một bộ điều khiển. Bay tự do hoặc chọn điểm trên bản đồ, tự về mái kho khi còn 30 giây. Mỗi đế sạc dùng 24 W điện trên đồi khi có pin cần sạc. Mỗi chuyến lấy tối đa 18 viên từ kho, hoàn đạn thừa lúc hạ cánh. Chỉ chặn kẻ đang vượt sông tấn công đồi trong tầm, sau drone trạm ngoài và trước ụ súng.
- [x] 298/298 kiểm thử đạt, gồm bản lưu cũ, bay tự do, trả đạn, sạc khi đóng game, mất điện và các hướng tiếp cận. PWA ea507ab6e2420c65769c.

## Súng máy nòng đôi trên đồi Minh · 30/12/2026

- [x] Đã cập nhật từ main 9163d17. Gắn bốn ụ tự động phía ngoài chòi Tây, Đông Nam, Tây Nam và Đông Bắc. Canh gác → Xem ụ để xem cận cảnh, bật tắt và đổi vị trí. Trong cảnh Đột nhập, nút Xem ụ chọn đúng chòi phụ trách. Canh gác và Bảng điện đều có công tắc từng ụ và cả bốn.
- [x] Mặc định tự động. Drone trạm ngoài có thể chặn trước. Súng máy bám mục tiêu vượt sông, xoay, hạ nòng, giật và lóe sáng. Khi nổ súng trừ 4 viên từ kho nhà. Mỗi chu kỳ chạy 4,2 giây ở 64 W, chờ dùng 0 W. Lính gác xử lý các mục tiêu còn lại bằng đạn cấp riêng. Không lấy đạn trạm ngoài và không nhắm khách hay đội cứu viện.
- [x] Khi nâng cấp, xử lý các đợt cũ trước khi gắn súng. Tính điện và đạn theo cùng mốc thời gian khi tắt game, kể cả tải lại giữa loạt. Kiểm tra mất điện, ngừng bám khi tắt, thiếu đạn, bảy hướng vượt sông, chuyển camera và bảng điện trong DOM mô phỏng. Đã dựng cả bốn góc qua WebGL/Mesa và CPU, chưa thử trên điện thoại thật. 294/294 kiểm thử đạt. PWA 4da0fe772591c1cf8bc2.

## Xe bán tải cho bảy trạm · 30/12/2026

- [x] Mỗi trạm M1–M7 có một xe bán tải 4 chỗ, sơn màu trạm và ghi số trên nóc. Khi Minh chọn trạm, lính tự lên xe đi cứu viện. Tổ 3–4 người mang theo vật tư, 4–5 người giữ trạm. Giữ nguyên chi phí. Mỗi lượt đi hoặc về mất 8 giây chuẩn bị cộng thời gian di chuyển với vận tốc 6,5 m/s. Tổ làm nhiệm vụ tại chỗ trong 18 giây.
- [x] Bộ đàm hiển thị vị trí hoặc hướng đi của xe, số chuyến đã về và thời gian còn lại. Chạm **Xem xe về M…** để quan sát bãi đỗ trạm nhà. Xe lăn bánh ở hai đầu hành trình. Đoạn giữa hai nơi được tính theo thời gian và khoảng cách, chưa có camera bám dọc đường hay điều khiển xe.
- [x] Bãi trước cổng trạm có chỗ riêng cho xe nhà và ô dấu cộng cho xe cứu viện. Chỉnh địa hình, cây, vùng di chuyển của zombie và góc nhìn. Kiểm tra lối xe ở bảy trạm và năm trại khách. Quan sát cảnh 3D của cả bảy trạm bằng bộ dựng hình CPU ở khung dọc, chưa thử trên điện thoại thật.
- [x] Tải lại giữa chuyến giữ đúng xe, số chuyến và vật phẩm trả công chỉ cộng một lần khi trở về. Chuyến đã xuất phát từ bản lưu cũ giữ nguyên thời gian và chi phí. Đạt 290/290 kiểm thử. PWA 1d1980dd8f7b81ae8292.

## Quan sát đội hình ở bảy trạm · 30/12/2026

- [x] Mở rộng khung hình dọc, tách đường tuần trong sân khỏi vị trí gác cổng, giữ khoảng trống cho lính hai bên tường và đội cứu viện trước cổng. Kiểm tra hình ảnh 3D cả bảy trạm bằng bộ dựng hình CPU ở khung 390 × 844, gồm cảnh 4 người giữ trạm, 8 người thường trực và 12 người khi có chi viện. Chưa thử trên điện thoại thật.
- [x] Kiểm thử vùng di chuyển của zombie quanh trạm. Đạt 287/287 kiểm thử. PWA ef492843595574cbd9f3.

## Tăng quân cho bảy trạm và cứu viện theo tổ · 30/12/2026

- [x] M1–M7 có 8 người mỗi trạm, tổng 56 người có tên riêng. Một trạm trưởng, một người gác cổng, một người tuần tra và một người tăng gia luôn ở lại. Minh chọn trạm như trước. Tổ trưởng, quân y và tiếp vận cùng đi. Lính yểm trợ đi thêm nếu cần giải vây hoặc mở đường qua zombie. Mỗi lần điều một tổ. Kiên không tham gia.
- [x] Danh bạ, bộ đàm và cảnh 3D cập nhật theo người đi, người đang ở trạm và quân chi viện. Chạm Xem trong báo cáo chuyến đi để quan sát điểm đến. Tổ xuất hiện ở cổng trạm hoặc cổng trại khách trong thời gian làm nhiệm vụ. Hành trình giữa hai nơi vẫn tính theo khoảng cách, chưa có camera bám dọc đường.
- [x] Chi phí tính theo quân số. Trạm để dành ít nhất một bữa và nước cho cả đội cùng đạn phòng thủ. Không tính lại bữa của người đã mang khẩu phần đi. Tăng sản lượng và nước giếng. Bản lưu cũ tính xong các ca cũ, bổ sung quân và đồ mang theo một lần, giữ nguyên chuyến đã xuất phát.
- [x] 287/287 kiểm thử đạt. Đã mô phỏng đủ ba tình huống trên giao diện và kiểm thử phòng thủ cả bảy trạm khi tổ 4 người vắng mặt. PWA ad9495ac3705786497ec.

## Cứu viện liên trạm · 30/12/2026

- [x] Mở thông báo hoặc Báo cáo → Cử lính. Trạm trưởng cầu cứu trong 2 phút. Chọn trạm, để tự xử lý hoặc bỏ qua. Ba tình huống gồm hộ tống đội lấy nước, kéo xe lương thực và đưa tổ trinh sát về. Lần đầu sau 45 giây khi có điện và đang chơi. Mỗi chuyến chỉ cử một người, giữ hai người tại trạm và giữ nguyên lệnh thường trực.
- [x] Người ngoài phải tới đúng tời trước khi xin viện trợ. Chọn lính trạm thì thuyền về, lính mang thêm 3 phần ăn đến trại. Không trừ kho nhà. Kiên chỉ tìm thuốc và vật liệu, hoàn tất chuyến đổi hàng đã trả trước từ bản lưu cũ.
- [x] Trạm gác của Minh hiển thị thời gian cả chuyến, chi phí, tiến độ và thưởng. Bản đồ đánh dấu trạm, cảnh 3D cập nhật quân số lúc cử đi và chi viện. Mô phỏng thời gian giữa các điểm theo khoảng cách, chưa có cảnh bám theo lính trên đường. Tủ vật tư chỉ nhận một lần khi lính về. Kiểm thử 283/283, PWA bb3c347cf1a808933cf0.

## Bảy trạm gác 3D và đánh chặn trên sông · 30/12/2026

- [x] Bản đồ → Thung lũng → M1–M7. M1 Suối Đá do Long chỉ huy, M2 Đồi Trúc do Tùng, M3 Sống Núi do Trí, M4 Đèo Mây do Hoàng, M5 Rừng Sồi do Duy, M6 Thung Lũng do Huy, M7 Bến Nam do Khánh. Đổi trạm, gọi trạm trưởng, xem hướng vượt sông khi có báo động.
- [x] Mỗi trạm có tháp, cờ hiệu, số trạm, cổng, bao cát, nhà ở, pin mặt trời, bồn nước, ba luống cây, giá súng, lính tuần và người tưới. Cấu hình ban đầu gồm 6 súng trường tấn công, 2 súng bắn tỉa, ụ súng xoay, drone và 24.000 viên. Trạm tự chặn trinh sát, drone chỉ yểm trợ hướng vượt sông được phân công khi có lệnh Chặn từ xa. Kho riêng, chưa có giao đạn tự động giữa các trạm.
- [x] Đã kiểm tra bố trí bảy cảnh qua WebGL/Mesa và CPU, xử lý cây và vách che M4–M5. Thử giao diện trong DOM mô phỏng gồm gọi, chuyển trạm, mất điện, xem trạm ↔ xem sông. 280/280 kiểm thử đạt. PWA bbda4797d5f8184c36b7.

## Bảy trạm trưởng trên bộ đàm · 30/12/2026

- [x] Bộ đàm hoặc Địa bàn → Trạm gác của Minh → M1–M7. Mỗi trạm có ba người, một trạm trưởng nhận lệnh Giữ trạm, Chặn từ xa hoặc Tăng gia, tự lo nước, 3 luống và khẩu phần cả khi đóng game. Tách khỏi năm nhóm người lạ.
- [x] Trạm tự chặn trinh sát địch cùng đợt đột nhập. Lệnh Chặn từ xa điều drone yểm trợ một hướng trên sông. Số đạn và số địch bị chặn lưu riêng từng trạm. Không thay lịch 48 giờ khi đóng game.
- [x] 278/278 kiểm thử đạt. Đã thử danh bạ, đổi lệnh và quay lại trong DOM mô phỏng. PWA a4f137326ed41f3a34b4.

## Năm địa bàn có hình dáng và quy mô riêng · 30/12/2026

- [x] Bếp Lửa 52 m² có vườn bên hông bếp trường. Thông Xanh 47 m² ôm theo sườn rừng, có chòi trên cao và lều. Dốc Đỏ 112 m² có bãi xe, tháp gác, rào thép và kho container. Sương Mai 119 m² có ba nhà sàn và trạm xá. Đồi Xa 35 m² là chốt cứu hộ trên mỏm đá.
- [x] Bản đồ vẽ viền từng khu và hiển thị diện tích khi xem trại. Góc máy, cổng động, vị trí gác, đường làm việc, nền đất, nơi thú rừng và zombie được phép đi đều theo mặt bằng trong dist/territories.js. Hai zombie cũ được dời ra ngoài rào. Khi tải bản lưu giữ chuyến đi, hàng và đồ cướp, loại điểm đuổi không còn hợp lệ.
- [x] 274/274 kiểm thử đạt. Đã dựng năm cảnh trên WebGL qua Mesa và CPU, kiểm tra màn hình Bản đồ, theo chân, xem thành viên trong DOM mô phỏng. PWA f161795a396440b55b40.

## Giảm khựng khi camera bám sát người ngoài trại · 29/12/2026

- [x] Chế độ CPU giữ lại màu và độ sâu phần nền còn nhìn thấy khi đi hết mép ảnh đệm, chỉ vẽ các dải mới. Người và vật chuyển động được vẽ lại trong vùng màn hình. Đổi góc, thay mức zoom hoặc đổi cảnh vẫn dựng lại nền. WebGL tiếp tục dùng nội suy theo khung hình.
- [x] Đo khi theo Kha trên khung 527 × 729, 16 lần mỗi cách xen kẽ. Trung vị cập nhật nền giảm từ 161,2 ms xuống 50,8 ms trên máy kiểm thử. Chưa đo FPS trên điện thoại thật. Kiểm tra màu và độ sâu khi cuộn cả hai chiều, không giữ bóng nhân vật cũ.
- [x] 272/272 kiểm thử đạt. PWA 86ec36cd0236bbee8944.

## Dốc Đỏ cướp lương thực ở bờ ngoài · 29/12/2026

- [x] Kha và Rắn rời xưởng, đi bộ, dùng thuyền riêng và áp sát cổng một trong bốn trại khác. Người lớn giữ cổng, trẻ lùi vào trong. Zombie có thể rượt đuổi, buộc chúng quay đầu hoặc bỏ đồ. Dùng quân số và đạn riêng. Bốn tuyến hoàn toàn ngoài khu của Minh.
- [x] Bản đồ → Theo dõi có vạch đường và chấm đỏ. Có thể xem từ trại bị nhắm tới hoặc Dốc Đỏ. Sau khoảng 60 giây chơi có thể xuất phát, nghỉ 4–6 phút sau khi về. Trại mất 1–2 phần khi bị cướp thành công. Dốc Đỏ chỉ cộng phần thật sự mang về. Lưu và mở lại tính nốt chuyến đang dở, không mở chuyến mới khi vắng mặt.
- [x] 271/271 kiểm thử đạt. Đã kiểm tra luồng theo dõi ở Bản đồ và trại trong DOM mô phỏng, dựng cảnh chèo thuyền, phá cổng, vác đồ bằng WebGL qua Mesa và CPU. PWA ba0b6c555ec539486aca.
- Gợi ý kiểm tra tiếp trên máy thật bằng Cài đặt → Hiện FPS, phóng gần lúc bám theo thuyền và gặp zombie. Phép thử 60 mẫu vị trí/giây không đo được FPS của điện thoại.

## 28 người lạ tại năm trại · 29/12/2026

- [x] Bếp Lửa 5 người, Thông Xanh 4, Dốc Đỏ 7, Sương Mai 9, Đồi Xa 3. Bản đồ → trại → Thành viên cho xem từng người, tên và vai trò. Quân số ở nhà và ngoài trại cùng lấy từ danh sách này, kể cả khi bị thương, chèo thuyền hay khiêng cáng.
- [x] Dốc Đỏ có bảy người vũ trang, ba kiểu súng, mang sau vai khi bận tay. Các gia đình có người lớn và trẻ nhỏ, đội cứu hộ có đồng phục. Dựng lại bằng blender -b --factory-startup --python-exit-code 1 -P tools/outsiders.py. Bổ sung vùng nhớ mô hình trong engine.ts và kho đồ họa.
- [x] 267/267 kiểm thử đạt. Đã xem khung hình 3D các trại và kiểm tra luồng xem từng người, quay về trại, theo chân trong DOM mô phỏng. PWA ef73e91640d6f1f5ae76.

## Theo chân ở cự ly gần · 29/12/2026

- [x] Vị trí người kiếm ăn, thuyền và zombie được nội suy giữa hai bước mô phỏng. Camera theo chân, mũi tên và nhân vật dùng cùng vị trí. Dữ liệu chuyển động tạm không vào bản lưu.
- [x] Kiểm thử 60 mẫu mỗi giây cho người kiếm ăn và người chèo thuyền, kiểm tra cả truy đuổi và mở lại game. 266/266 đạt. PWA af711aa6d9f89251b75d.

## Người lạ và lời cầu cứu dưới chân đồi · 29/12/2026

- [x] Gia đình cô Mận, nhóm bạn của Lâm, băng xã hội đen của Vy, ba gia đình ở trạm xá và đội cứu hộ của Tuấn có nơi trú cùng cách kiếm ăn khác nhau. Zombie thật trên bờ ngoài đuổi theo, làm họ mất chuyến, bỏ chạy, bị thương và phải nghỉ. Dốc Đỏ dùng đạn của băng.
- [x] Người đi cầu cứu tự đi bộ rồi chèo thuyền. Tới dưới tời mới vẫy gọi, lính trực báo cho lão đại. Khách chờ hai phút, không ai lên đồi. Xem ở Báo cáo, Địa bàn hoặc Bản đồ. Duyệt hàng dùng đúng thuyền, từ chối hay bỏ qua không trừ kho. Không ngắt giấc ngủ. Bộ đàm chỉ gọi người nhà.
- [x] Bỏ tần số, cuộc gọi và góp ý từ xa. Hai trại tự xử lý các sự kiện. Chuyến xe 04:17 dùng hồ sơ cũ. Giữ các chuyến hàng, nhật ký, tiến độ và ba vườn độc lập.
- [x] 265/265 kiểm thử đạt. Đã kiểm tra luồng thao tác trong môi trường DOM mô phỏng và dựng khung hình 3D truy đuổi, nơi trú, thuyền gọi dưới vách bằng Mesa. PWA 38a4da8ecf877ea34c51.

## Chặn xâm nhập ở vành đai · 29/12/2026

- [x] Chòi bắn ngay lúc nhận diện mục tiêu, mỗi lần hạ dùng một viên đạn trực. Đèn rọi giúp phát hiện sớm. Hết đạn và không còn chó hoặc rào điện hỗ trợ thì cắt dây ở vách. Không còn đường vào sân kể cả khi mở bản lưu cũ.
- [x] Đã chạy bộ kiểm thử và kiểm lại mốc bắn, số đạn khi đổi ca, bảy sườn dốc và phương án hết đạn.

## Đêm đầy sao trên đỉnh núi · 29/12/2026

- [x] Khi trời quang sau hoàng hôn, Minh có thể ngắm dải Ngân Hà, trăng lưỡi liềm, sao lấp lánh và sao băng từ sân hoặc trên tháp. Hướng nhìn và ống nhòm dùng cùng một bầu trời. Sao nhạt dần lúc bình minh và khuất khi có mây, sương, mưa hoặc tuyết.
- [x] Khi Minh rảnh, chạm đồng hồ 🌌 rồi chọn Ngắm Ngân Hà. Trong nhà có thể chọn Ra sân ngắm Ngân Hà. Chấm ngắm ẩn khi nhìn lên trời. Chế độ giảm chuyển động tắt nhấp nháy và sao băng. Giữ nguyên đồng hồ và dữ liệu lưu.
- [x] 261/261 kiểm thử đạt. Đã xem trên khung điện thoại 320 × 568, 390 × 844 và 740 × 380 với thời tiết thử lúc 21:12. PWA cd8e11a7aa531eb4c886.

## Cập nhật giữa hai lần kiểm kho · 29/12/2026

- [x] Tâm nhận ra khi kho có thêm trứng dư, kiểm tra lại số lượng tại ổ để không dùng mất trứng cuối. Mai kiểm tra nhu cầu bữa phụ ngay khi điều chuyển nguyên liệu.
- [x] Kiểm tra các bảng báo cáo ở khung điện thoại 390 × 844, 320 × 568 và 720 × 360. Kho thiếu có trạng thái Tâm đang bù. Không yêu cầu Minh duyệt lương thực.
- [x] 257/257 kiểm thử đạt. Ba lượt 90 ngày vẫn đạt cả hai mục tiêu dự trữ sau 25,5 giờ. PWA fb1605bc5542e9bab7a5.

## Bữa phụ và ưu tiên đàn đang đói · 29/12/2026

- [x] Qua thử giao diện với bản lưu ngày 4, có trường hợp Minh hết độ no, ba đàn thiếu thức ăn và bếp vừa mở sau giờ tối. Tâm ưu tiên cho ăn trước khi ấp, có thể lấy rau dư ngay từ lứa đầu nếu vẫn giữ đủ số bữa cần bảo vệ.
- [x] Mai tự nấu thêm khi độ no còn tối đa 35%, cách bữa chính hơn một giờ, trong giờ nhận món và Minh đang rảnh, bật phục vụ tự động. Bữa phụ dùng bếp, điện, nguyên liệu và lịch phục vụ thật. Không dời bữa chính hay đánh thức Minh.
- [x] 256 kiểm thử đạt. Tái hiện kho cạn lúc 20:52, trong 20 phút mô phỏng cả ba đàn đã ăn và Minh được phục vụ, kết quả trùng khi mở lại. Kiểm tra lại 3 lượt 90 ngày ở bước 30 phút, không ghi nhận thiếu suất hay ca gác trống. PWA d78495bad28466329b74.

## Tâm tự lo lương thực, Minh nghe báo cáo · 29/12/2026

- [x] Tâm tự cân đối bếp và thức ăn cho bảy đàn, xét vụ sắp thu và phần đã giữ cho bữa ăn. Thiếu trong 24 giờ thì bù phần dư. Khi đàn đủ ăn cả tuần, lúa dư có thể bù cho bếp. Bản lưu cũ từng tạm dừng sẽ tự tiếp tục.
- [x] Bỏ yêu cầu duyệt chuyển đồ, chia suất, bật lại tự chăm trại và ấp trứng. Tâm luân canh 36 giống, ấp từng trứng dư, giữ ít nhất một trứng cho bếp và ngừng khi tổng số con vượt đàn ban đầu. Không tự làm thịt hoặc gửi hàng ra ngoài.
- [x] Báo cáo và bộ đàm nêu dự trữ, dự báo, lần điều chuyển gần nhất trong 24 giờ. Xem báo cáo không tiêu vật tư. Mai tự chia bữa, Minh vẫn có thể ngồi ăn cùng đội.
- [x] 255 kiểm thử đạt. Ba lượt mô phỏng 90 ngày bắt đầu 0h, 6h, 20h, mỗi lượt nấu 270 bữa. Lấy mẫu 30 phút không thấy thiếu khẩu phần, bỏ trống vị trí canh gác hay hụt dự trữ tuần sau khi đạt. PWA f07301f2ec2d6cf468d5.

## Mùa vụ dư dả · 29/12/2026

- [x] Rút thời gian đủ ẩm của 36 giống và vườn bếp xuống còn 1/4 so với 9dd5a87. Vụ ngắn nhất 6 giờ, dứa 63 giờ, táo 42 giờ mỗi lứa. Giữ lịch đàn, giờ sinh hoạt và tỷ lệ đã lớn của cả hai đời bản lưu.
- [x] 251 kiểm thử đạt. Mô phỏng 10 ngày từ 0h, 6h và 20h, lấy mẫu 30 phút. Cả ba lần có đủ thức ăn 7 ngày cho đàn sau 18,5 giờ và đủ nguyên liệu cho 21 bữa sau 25,5 giờ, duy trì đến hết lượt.
- [x] Tâm tự điều phối thức ăn và báo cáo, bỏ yêu cầu Minh duyệt việc nhà.

## Dự trữ 7 ngày · 29/12/2026

- [x] Giảm một nửa vụ mùa cho 36 giống cây, vườn bếp và táo. Giữ tỷ lệ tăng trưởng khi nâng bản lưu. Giữ nguyên lịch sinh sản và trưởng thành. Vườn mới có thêm 10 đậu Hà Lan, 10 củ cải trắng, 10 xà lách và 14 suất ăn, chỉ cấp lúc bắt đầu.
- [x] Tâm ưu tiên dự trữ 7 ngày. Mai giữ lúa cho 21 bữa và phần đệm. Chạy thử 90 ngày từ 0h, 6h, 20h, lấy mẫu 30 phút. Mỗi lượt nấu 270 bữa, không quan sát thấy đàn thiếu thức ăn hoặc ca gác bị trống.
- [x] Sau faa94c3, Địa bàn và Quản gia hiện Tự chủ lương thực. Hai chỉ số riêng cho 21 bữa theo nguyên liệu, thực đơn và 7 ngày dự trữ theo lịch ăn đàn. Dự báo của Tâm tính cả vụ đang trồng và chỉ đề nghị chuyển phần dư trước hạn khi cần. Kiểm tra lại kho khi duyệt, không tự chia đồ với người ngoài.
- [x] 245 kiểm thử cũ và 5 ca bổ sung đạt khi chạy riêng. PWA dc5c2321f6984a1421e7. Kiểm tra mới gồm nâng bản lưu, chống tính trùng khẩu phần, duyệt sớm, định lượng món và khởi đầu lúc 20h.

## Minh điều hành địa bàn · 29/12/2026

- [x] Giữ vào xem từng khu trong vai lão đại, dùng chung thanh điều hành trong nhà và ngoài sân, thay công việc tay chân bằng thăm trại và chỉ thị.
- [x] Báo cáo theo ca, cảnh báo thiếu khẩu phần, duyệt cấp đạn, quản lý bữa ăn, chuyển nguyên liệu và giao việc cho Tâm, Kiên, Mai. Có đọc báo cáo khi máy hỗ trợ giọng Việt cục bộ.
- [x] Giữ cơ chế xác nhận làm thịt và tiếp tế. Minh xem phòng thủ, máy và tời tự vận hành. Kiểm tra 245/245 và làm mới danh sách ngoại tuyến.
- [ ] Thử trên điện thoại thật với giọng Việt. Đánh bắt sông biển đang ở bước ý tưởng.

## Bờ sông của Minh an toàn trước zombie · 29/12/2026

- [x] Bỏ cảnh zombie kéo tới khi kẻ đột nhập ngã. Giữ bờ trong, vách núi và khu vườn an toàn trước zombie cả khi tải lại. Kiểm tra 21 lối vào và năm tuyến tiếp tế.

## Sông rộng và tời thuyền riêng của Minh · 29/12/2026

- [x] Mở rộng lòng sông, bỏ cả ba cầu vào đồi Minh, giữ các cầu ngoài khu phòng thủ.
- [x] Năm trại nhận hàng bằng thuyền. Kiên dùng thuyền riêng có ròng rọc nâng hạ. Có góc ngắm tời thuyền và chuyển tiếp bản lưu.

## Khăn Đỏ vượt sông trước khi leo dây · 29/12/2026

- [x] Người bơi và thuyền chèo vào bờ theo 21 tuyến, di chuyển tới vách rồi mới leo dây. Minh và chòi gác bắn được khi địch còn dưới nước. Giữ cảnh zombie trên đất và tương thích bản lưu cũ.

## Thác đầu nguồn và dòng chảy · 29/12/2026

- [x] Bổ sung hai thác, chuyển động dòng sông và trụ đỡ dưới cả ba cầu.

## Sông lớn bảo vệ đồi Minh · 29/12/2026

- [x] Sông bảo vệ ba mặt đồi, ba cầu vào chân núi, năm tuyến đến tời, bản đồ và góc ngắm toàn cảnh.

## Tối ưu cảnh biển · 29/12/2026

- [x] Bỏ qua các mảnh biển ngoài khung hình và chuyển thẳng giữa các điểm ngắm trên CPU chậm. Cần đo hiệu năng WebGL 2 trên điện thoại thật.

## Ngắm biển từ tháp · 29/12/2026

- [x] Minh ngắm cá heo, cá voi, rùa và cửa sông từ tháp. Có đường tắt trong Sinh hoạt, đổi góc, về tháp và xuống sân.

## Vịnh phía đông · 29/12/2026

- [x] Cửa sông, biển phía đông và đảo đá vôi. Đường bộ qua cầu, lối tiếp tế và các điểm đột nhập vẫn hoạt động.

## Zombie đến ăn xác dưới chân vách · 29/12/2026

- [x] Zombie đi đến từng kẻ đột nhập rơi xuống, quỳ ăn và rời đi, gồm cả các phát bắn của Minh và đội gác.

## Kho súng 3D riêng của Minh · 29/12/2026

- [x] Kho riêng 36 khẩu, 300.000 viên, giá súng 3D tương tác theo tồn kho, nâng bản lưu một lần và giữ riêng trang bị.

## Thời tiết Sa Pa theo phút · 29/12/2026

- [x] Thời tiết theo phút, giông có sấm chớp, tuyết và sương giá mùa đông, dự báo và tưới vườn ngoại tuyến.

## Đột nhập theo phút khi chơi và mỗi 48 giờ khi vắng mặt · 29/12/2026

- [x] Chuyển nhịp đột nhập khi chơi sang phút, khi vắng mặt sang 48 giờ. Đã kiểm tra lịch cũ và số đạn khi tính bù.

## Khăn Đỏ đột nhập thường xuyên hơn · 29/12/2026

- [x] Rút ngắn thời gian chờ giữa hai đợt đột nhập, giữ giờ đã lưu và kiểm tra 218/218 bài.

## Mắt Minh trên tháp ngắm · 29/12/2026

- [x] Góc nhìn từ sàn tháp, xoay tự do, la bàn, ống nhòm giữ hướng và mức zoom, trở lại toàn cảnh hoặc xuống sân. Đã thử cả hành trình từ trong nhà và mở lại trên tháp. Gói b4462296bbf8c5aaf071.

## Gặp người trong sân và nhà · 29/12/2026

- [x] Kiên và Tâm tránh đứng chắn sát camera khi đi ngang. Chạm nhân vật trong tầm nhìn để mở bảng tương ứng. Giữ quy tắc của AGENTS.md, 215/215 kiểm thử đạt. PWA c2feec8c47d6821e178b.

## Góc nhìn thứ nhất của Minh · 29/12/2026

- [x] Di chuyển và tương tác qua mắt Minh trong sân và nhà, đổi qua lại với góc toàn cảnh. Có điều khiển cảm ứng và bàn phím.
- [x] Khép vách phía đông và phía nam, thêm trần và cửa khi ở trong phòng. Kiểm tra va chạm, chọn vật, qua cửa, khôi phục camera, kết xuất WebGL và WebAssembly. 214/214 kiểm thử đạt. Gói ngoại tuyến bbac403c1adfc9bd12ee.

## Đã phát hành bản phục vụ lão đại · 28/12/2026

- [x] Mã game [5d1ea41](https://github.com/quantran-epi/fancy-farm/commit/5d1ea410813ae89473be6cb8ead0e3cad1d260b4) đã [triển khai lên GitHub Pages](https://github.com/quantran-epi/fancy-farm/actions/runs/52339164763). Trang vào và 87 tệp trong dist đều khớp mã đã đẩy. 210/210 kiểm thử đạt. Bản ngoại tuyến 223b73f2acf9e66a5151.
- [x] Đã hoàn tất các yêu cầu về Đạt, chỗ ở của Mai, sinh hoạt của Tâm và bữa ăn tự động của Minh. Ưu tiên quy tắc hiện tại trong AGENTS.md khi các ghi chú cũ nói về phòng cạnh bếp hoặc chờ người chơi tự đến bàn ăn. Đã thử trên Chrome mô phỏng điện thoại, chưa kiểm tra trên máy thật.

## Mai tự phục vụ lão đại trong thời gian nghỉ · 28/12/2026

- [x] Mai nấu các bữa 07:00, 12:00 và 18:00. Khi có phần riêng, Minh rảnh và độ no còn 80% trở xuống, Mai mang món đến, Minh nhận món và ăn, Mai dọn bát. Giữ nguyên lựa chọn món, không đánh thức Minh và không ngắt hoạt động. Muốn tự chọn giờ ăn, mở Sinh hoạt → Đầu bếp Mai → Tự chọn. Bật lại bằng Giao Mai lo.
- [x] Khi Tâm tự chăm trại, thời gian rảnh giúp Minh hồi sức và tăng niềm vui. Bếp và trại chỉ dùng nguồn lực của Minh. Bộ đàm, nút phục vụ và nhật ký phản ánh việc giao món. Đã thử bữa sáng ngoài sân, chuyển sang tự chọn bữa trưa rồi giao Mai phục vụ trong nhà, kiểm tra nhãn Nhà chung 320 × 568 và phòng Mai khi đi ngủ.
- [x] 210/210 kiểm thử và kiểm tra hướng dẫn đạt, gồm mở lại giữa lúc giao, cất món, tự chọn, ngủ, đang làm việc và 7 ngày thư giãn với 21 bữa. Gói ngoại tuyến 223b73f2acf9e66a5151.

## Phòng riêng của Mai ở Nhà chung · 28/12/2026

- [x] Đây là vị trí chính thức, thay cho phòng cạnh bếp trong các bản cũ. Tám giường của đội gác, Kiên và Tâm vẫn ở gian lớn. Mai có gian riêng bên phải với giường thứ chín và cửa trượt. Lúc nghỉ có thể nhìn thấy Mai trong phòng, lúc đi làm bếp vẫn ở nhà Minh.
- [x] Chạm cửa trong Nhà chung hoặc chọn Phòng Mai, Bản đồ → Khuôn viên → Phòng Mai hoặc Sinh hoạt → Đầu bếp Mai. Trở về đúng cảnh trước khi mở. Bảng phân công và bộ đàm đều dùng vị trí mới. Đã thử cửa, đổi ca, bảng phân công và kiểm tra nhà Minh trên Chrome mô phỏng, căn lại vùng nhãn ở màn hình hẹp. 207/207 kiểm thử đạt.
- [x] Tự phục vụ Minh khi đói. Giữ quyền chọn món và không đánh thức Minh.

## Tâm về Nhà chung sau khi làm việc · 28/12/2026

- [x] Tâm đi từ cửa Nhà chung đến chỗ làm, quay về đúng cửa kể cả khi hủy lệnh. Khi rảnh, Tâm ngồi đọc sách ở bàn, có thể trò chuyện và báo vị trí qua bộ đàm. Đến giờ nghỉ Tâm vẫn tắm, ăn, ngủ và dùng giường riêng như trước. Việc thay khăn diễn ra trong nhà.
- [x] Đã kiểm tra hoàn thành công việc, hủy giữa đường, mở lại bản lưu và tính bù 30 ngày. 207/207 kiểm thử đạt.
- [x] Chuyển phòng riêng của Mai vào Nhà chung và tự phục vụ bữa cho Minh khi rảnh, giữ lựa chọn tự ăn.

## Đạt thay ca với Dũng ở Đội tuần 2 · 28/12/2026

- [x] Đổi tên người dẫn chó phía đông thành Đạt trên bộ đàm, bảng phân công, nhãn nhân vật và các dòng nhật ký do game ghi. Giữ nguyên mã 13, lịch đổi ca, khẩu phần và quãng đường đã đi. Đã kiểm tra tải lại bản lưu, 206/206 kiểm thử đạt.
- [x] Chuyển phòng riêng của Mai sang Nhà chung và đưa Tâm về Nhà chung khi không làm việc. Yêu cầu này thay thế vị trí cạnh bếp trước đây.

## Đã phát hành phòng Mai · 28/12/2026

- [x] Mã game [aec24fc](https://github.com/quantran-epi/fancy-farm/commit/aec24fc74780312bb1d34cb4c6334f7136d96f7a) gồm phòng Mai từ 0f36e19 và bố cục điện thoại đã qua 205 kiểm thử. [GitHub Pages](https://github.com/quantran-epi/fancy-farm/actions/runs/52334510243) đã triển khai thành công. Đối chiếu trang vào và 87 tệp trong dist, cả 88 tệp đều khớp với kho mã.
- [x] Bộ đệm ngoại tuyến d2083276a300b192e5d7. Nếu ứng dụng đang chạy bản cũ, chọn Cài đặt → Bản mới → Lưu và mở bản mới.

## Đã kiểm tra phòng Mai qua đêm và khi xoay máy · 28/12/2026

- [x] Trên Chrome mô phỏng 390 × 844, 320 × 568, 720 × 360 và 568 × 320, đã đưa hai nhãn xuống dưới sàn, tránh che cửa và thanh nấu ăn. Thông báo radio nằm bên cạnh khi xoay ngang. Góc mặc định tự căn lại khi xoay máy, kể cả khi trở về từ phòng Mai.
- [x] Đã chạm cửa, nhãn phòng và kho súng, mở từ Bản đồ, theo dõi Mai đọc sách, đóng cửa, đi ngủ, tải lại lúc 00:05, mở qua Đầu bếp Mai và xem đến khi Mai trở lại bếp lúc 05:20. Đồng hồ và bản lưu thử nằm ngoài kho mã. Chưa thử trên điện thoại thật.
- [x] 205/205 kiểm thử và kiểm tra hướng dẫn đạt. Có kiểm thử bố cục 7 kích thước, chuyển ca qua nửa đêm, dọn bữa và kiểm tra mỗi 5 phút trong 24 giờ rằng chỉ có một Mai và Tâm ngủ đúng giường ở Nhà chung. Đã cập nhật bộ đệm PWA d2083276a300b192e5d7.

## Phòng Mai liền bếp trong nhà Minh · 28/12/2026

- [x] Đã kéo main tới 66ebac7. Phòng hiện trong cảnh nhà cả ngày lẫn đêm. Cửa trượt ở cạnh bồn rửa, tủ súng dịch ra cuối tường để chừa lối. Chạm cửa, nội thất, nhãn Phòng Mai, Bản đồ → Nhà Minh hoặc mở từ Đầu bếp Mai để xem gần.
- [x] Giữ lịch cũ. Mai đọc sách lúc 21:30, đóng cửa lúc 21:40, ngủ từ 22:00 đến 05:00 và trở lại bếp lúc 05:20. Bỏ khóa giờ và tự thoát. Đã dựng mô hình cửa, khung và Mai nằm ngủ bằng Blender. Hướng dẫn đã cập nhật, PWA f2b32f946a482253feb4, 202/202 kiểm thử đạt, gồm chạm cửa và vật dụng bếp.

## Phòng Mai trên bản đồ · 28/12/2026

- [x] Đã xác nhận Tâm nghỉ và ngủ ở Nhà chung cùng đội lính canh. Giữ nguyên khi dựng phòng Mai.
- [x] Dựng phòng riêng của Mai trong nhà Minh, tách khỏi đội lính canh, có cửa ra vào cạnh bếp và nhìn thấy trực tiếp trên bản đồ.
- [x] Khi Mai ngủ, chỉ đóng cửa. Vẫn thấy phòng, nội thất và Mai nằm trên giường. Bỏ nút bị khóa theo giờ và việc tự thoát khỏi phòng.
- [x] Kiểm tra tương tác với cửa, chuyển ca, mở lại ban đêm, hiển thị trên điện thoại và bảo đảm Mai chỉ xuất hiện ở một nơi.
- [x] Cập nhật hướng dẫn, chạy kiểm thử và làm mới bộ đệm PWA trước khi đẩy bản game.

## Mai nhận đặt món, dọn bàn và mời Minh · 28/12/2026

- [x] Mai nhận đặt món, nấu, mang đồ ra bàn, mời Minh và chia phần cho đội.
- [x] Giữ đúng trạng thái khi Minh ngủ, đang đi đến bàn, ăn hoặc đã cất phần của mình.
- [x] Thử trên Chrome khổ điện thoại, kiểm tra mô hình, bộ đệm ngoại tuyến và 202 kiểm thử.

## Bếp ăn tự động và vườn bếp của Tâm · 28/12/2026

- [x] Tâm lo nguồn nguyên liệu, Mai phụ trách bếp, bữa ăn tự động theo giờ Việt Nam.
- [x] Cho Minh chọn món, nhận lời mời và đến bàn ăn.

## Mai và phòng riêng cạnh bếp · 28/12/2026

- [x] Tách phòng Mai khỏi Nhà chung, thêm lịch riêng và liên lạc.
- [x] Hoàn thiện bữa ăn tự động và việc dọn món cho Minh.

## Tên và vai trò ngay trong cảnh Nhà chung · 28/12/2026

- [x] Hiện tên và vai trò trong cảnh cho Minh và người đang ở Nhà chung. Chạm đúng nhãn để trò chuyện hoặc xem bảng.
- [x] Kiểm tra nhãn qua hai ca ở sáu cỡ màn hình và 199 bài kiểm thử.

## Bảng phân công trong Nhà chung · 28/12/2026

- [x] Bảng Phân công của 14 thành viên và Minh, cập nhật người trực và giờ thay ca.
- [x] Nhãn vai trò trực tiếp trong phòng và thử bố cục di động.

## Đủ 4 chòi và 2 đội tuần cả ngày · 28/12/2026

- [x] Thêm sáu lính thay ca, 4/4 chòi và 2/2 đội luôn trực, camera và bộ đàm đúng người.
- [x] Bữa ăn, mời trà, ngủ, trang bị trực, thay người giữa báo động và đường tuần liên tục khi tải lại. 197 kiểm thử đạt.

## Góc tuần chó và kiểm tra Nhà chung · 28/12/2026

- [x] Thử trên trình duyệt đường vào nhà, báo cáo bữa và vệ sinh, bật tắt việc chăm đội độc lập, xem chòi và theo đàn chó.
- [x] Kiểm tra khung hình từng đội kể cả lúc quay đầu và giữ chỗ cho nút điều khiển. 193 kiểm thử đạt.

## Giao Tâm lo ăn nghỉ · 28/12/2026

- [x] Giao và tạm ngưng chăm đội gác độc lập với làm vườn. Giữ suất cho Minh, báo số thiếu, chốt khi tới bàn, phục vụ theo ca, thay khăn và hiển thị trong nhà.
- [x] Kiểm thử trạng thái sau một tuần chơi và sau một tuần đóng game trùng nhau về đồ ăn, vệ sinh và phòng thủ.

## Nhà chung mái xanh trong sân · 28/12/2026

- [x] Nhà có mái, cửa mở và bậc hiên độc lập với nhà Minh. Kiểm thử hai điểm chạm và đường trở về sân.
- [x] Nối quản gia với việc chia bữa theo ca và dọn phòng.

## Trực chòi và tuần chó trong giờ ăn · 28/12/2026

- [x] Chia lượt nghỉ và ăn, người đói vẫn trực, theo dõi đúng đội gác và đội tuần đang làm nhiệm vụ. Đã kiểm thử 186/186.
- [ ] Nhà chung trong sân, giao Tâm lo bữa và sinh hoạt.

## Phòng sinh hoạt 3D và bàn ăn chung · 28/12/2026

- [x] Nhà chung 3D, cà phê sữa, ngồi ăn, chạm tên nghe chuyện. Tám giường và hai buồng tắm kín, đọc sách và xếp cờ. Kiểm thử 184/184.
- [x] Khắc phục lỗi mở danh sách khi người đang đói chưa từng được chia món. Chỉnh camera và bảng điều khiển cho màn hình ngang.

## Nhà chung và ca nghỉ của tám người · 28/12/2026

- [x] Bảng ca và phần ăn cho 8 người, nghỉ trà, 16 lời kể, bộ đàm và thời gian thực. Kiểm thử 182/182.
- [x] Dựng nhà chung 3D, Minh ăn và uống cà phê bên đồng đội.

## Góc quay và dụng cụ cứu trợ · 28/12/2026

- [x] Kiểm tra góc nhìn, dụng cụ 3D, chỉ báo pin khi xoay ngang và nội dung của cả hai trại. 179/179 kiểm thử đạt.

## Hai trại cùng xử lý sự việc · 28/12/2026

- [x] Tin phối hợp hai trại, đổi góc, phản hồi radio, tự xử lý và ghi nhật ký khi Minh trả lời.
- [ ] Làm rõ góc xem trong sân, kiểm tra giao diện hẹp và phát hành.

## Bốn mươi chuyến đi của năm trại · 28/12/2026

- [x] Tám chuyến cho từng trại, hoạt cảnh mới, kiểm tra bản lưu và chuyển động hai tay.
- [ ] Sự kiện phối hợp và phản hồi radio của Minh.

## Đã phát hành hoạt động chòi gác và hai đội tuần chó · 28/12/2026

- [x] Từ 2559bf9 đã đẩy lần lượt 617bc98, ba4a428 và 7d92ca2. [GitHub Pages đã triển khai thành công](https://github.com/quantran-epi/fancy-farm/actions/runs/52202982532). Trang gốc và 73 tệp dist đều khớp. Bản riêng v10 đã hoạt động, giữ quyền truy cập cũ. Mã PWA 3b984c26b54a1a42401d.
- [x] 172/172 kiểm thử đạt. Đã thử luồng Canh gác → Bộ đàm → Gọi → Theo dõi trên khung 320 × 640, chưa thử điện thoại thật. Hoạt động theo đồng hồ trong game, không cần đổi định dạng bản lưu.
- [x] Phiên sau kéo main và đọc AGENTS.md. Giữ đồng bộ towerPose, patrolPose và báo cáo bộ đàm. Khi sửa thân hoặc đầu chó, dựng lại cả hai mô hình theo trục +X trong tools/watch.py, giữ nguyên điểm móc dây ở vòng cổ.

## Góc theo dõi đội gác trên điện thoại · 28/12/2026

- [x] Đã kiểm tra giao diện 320 × 640. Khải dùng ống nhòm và ghi sổ, Hải cho chó đánh hơi và dàn ra, Dũng ra hiệu ngồi. Đưa camera ra ngoài hai tuyến, thu gọn một cây thông cạnh đường tuần và tăng độ phóng đại ở chòi. Không đổi đường đi, lượt nghỉ, khẩu phần, lượng đạn và thời điểm ứng cứu.
- [x] Đã đối chiếu trang gốc và 73 tệp của bản [ba4a428 trên GitHub Pages](https://github.com/quantran-epi/fancy-farm/actions/runs/52202440380). Sau khi chỉnh góc theo dõi, 172/172 kiểm thử đạt, hướng dẫn và git diff --check đạt. Mã PWA 3b984c26b54a1a42401d. Chưa thử trên thiết bị thật.
- [x] Đối chiếu bản camera trên GitHub Pages và bản riêng.

## Hải, Dũng và sáu chó tuần tra · 28/12/2026

- [x] Đã đẩy phần chòi gác ở 617bc98. Hai đội tuần có sáu hoạt động khi dừng. Chó đánh hơi, ngồi lần lượt theo tay, nhìn về người huấn luyện khi được gọi, vẫy đuôi, dàn ra hoặc thu đội hình. Đèn pin theo tay, dây nối từ bàn tay đến vòng cổ. Giữ tuyến riêng và đồng hồ ca cũ.
- [x] Đã dựng lại phần thân và đầu chó trong watch.bin.gz bằng Blender. Khi có báo động, chó được cử đi mới tách dây. Bộ đàm phân biệt lúc chặn địch và lúc gọi chó về. 172/172 kiểm thử đạt, gồm phát lại sau tải bản lưu và theo dõi tia đèn khi cắt điện nhà.
- [x] Kiểm tra trên khung điện thoại và xác minh bản phát hành.

## Bốn lính gác chòi đổi động tác · 28/12/2026

- [x] Khải, Lâm, Sơn và Tuấn có nhịp trực riêng. Họ soi ống nhòm, xem giờ, ghi sổ, nghe bộ đàm, kiểm tra trang bị, ra hiệu cho đội tuần, che nắng ban ngày hoặc lắng nghe dưới vách ban đêm. Canh gác và bộ đàm dùng cùng trạng thái với cảnh 3D.
- [x] Súng đeo sau lưng khi yên bình. Chỉ chòi phụ trách có người trực và còn đạn mới ngắm kẻ đang leo. Hết đạn thì bám mục tiêu bằng ống nhòm. Đã chạy 169/169 kiểm thử, gồm cả trường hợp Minh và Khải cùng dùng ống nhòm.
- [x] Bổ sung hiệu lệnh và phản ứng riêng của hai đội tuần chó, thử giao diện và phát hành.

## Last Survival đã phát hành · 28/12/2026

- [x] Từ 9e6c7b6 đã đẩy lần lượt 18fdf60, f2aa78a, 1ddfbae và f7ff79b. GitHub Pages [đã triển khai thành công](https://github.com/quantran-epi/fancy-farm/actions/runs/52196949693). Trang gốc và 73 tệp dist đều khớp với mã đã đẩy. Bản riêng v9 giữ quyền truy cập cũ. Mã PWA 8d9f9a52020d7a5f4dd9.
- [x] 167/167 kiểm thử đạt. Đã kiểm tra cập nhật qua Cài đặt → Bản mới → Lưu và mở bản mới trên GitHub Pages, giữ được tiến độ cũ. Đã thử khung di động 320 × 640 và 390 × 844, chưa đo hiệu năng trên điện thoại thật.
- [x] Phiên sau kéo main mới nhất và đọc AGENTS.md. Dự báo giả định tưới và thu hoạch đúng hạn. Giữ ưu tiên lệnh của Minh và chỉ trừ nguyên liệu khi nhân vật thực hiện công việc tại chỗ.

## Last Survival trên màn hình hẹp · 28/12/2026

- [x] Đã thử màn hình 320 × 640 và 390 × 844, nới chỗ cho tên game và kiểm tra Kiên đổi động tác. Khi kín 12 luống, Tâm báo bao lâu nữa có ô trống để gieo cây được gợi ý. Hướng dẫn trong game và README đã cập nhật.
- [x] 167/167 kiểm thử đạt, hướng dẫn và git diff --check đều sạch. Đã kiểm lại số liệu gốc của kịch bản lấy nguyên liệu hằng tuần và sửa tổng thành 143 lượt. Mã PWA 8d9f9a52020d7a5f4dd9.
- [x] Xác minh triển khai trên GitHub Pages và bản riêng.

## Tâm chia khẩu phần và dự báo vụ mùa · 28/12/2026

- [x] Tính lịch ăn và thu hoạch 13 ngày cho bảy đàn, xét 30 lựa chọn thức ăn và từng luống trong cùng chuyến gieo. Ưu tiên khẩu phần khó thay thế, giữ nguyên liệu Minh sắp dùng, hạn chế lấy loại chậm trồng khi kho chỉ còn ít. Kiểm tra lại ngay khi kho thay đổi. Bảng quản gia và bộ đàm có dự báo ba ngày kèm gợi ý gieo.
- [x] 167/167 kiểm thử đạt. Mô phỏng 90 ngày lấy tối đa 2 đơn vị mỗi tuần từ lúa mì, dưa leo, đậu Hà Lan, củ cải trắng và xà lách. Kiểm tra bảy đàn mỗi sáu giờ, số lượt ghi nhận đàn đói giảm từ 143 xuống 118 trên 2.520 lượt. Tải lại theo tuần cho cùng tồn kho, lịch đàn và luống. Không cấp hàng miễn phí.
- [x] Kiểm tra tư thế Kiên, tên mới và bảng dự báo trên màn hình hẹp, hoàn thiện hướng dẫn, đối chiếu bản triển khai.

## Kiên đeo súng khi tuần tra · 28/12/2026

- [x] Kiên đi bộ thả tay, dừng dùng ống nhòm, nghe tai nghe, xem sổ trực, che nắng quan sát, kiểm tra trang bị hoặc giãn vai. Chỉ nâng súng khi có người đang đột nhập. Khi xuống núi vẫn đeo súng, rảnh tay kiểm hàng và leo dây.
- [x] Bộ đàm báo đúng hành động. 162/162 kiểm thử đạt, gồm sáu động tác lúc dừng và hạ súng sau báo động. Đổi tên game đã đẩy ở 18fdf60.
- [x] Tối ưu cách Tâm phân chia thức ăn, ưu tiên nguyên liệu và gieo cho các đợt tiếp theo.

## Đổi tên thành Last Survival · 28/12/2026

- [x] Cập nhật màn hình tải, hồ sơ, trang gốc, tên cài đặt trên iOS và manifest. Giữ địa chỉ chơi, định danh ứng dụng và khóa bản lưu để thiết bị cũ nhận cập nhật.
- [x] 161/161 kiểm thử đạt, gồm kiểm tra tên và bộ đệm ngoại tuyến.
- [x] Đa dạng tư thế của Kiên, cải thiện kế hoạch kho và mùa vụ của Tâm, kiểm tra di động và phát hành.

## Đã phát hành tuần tra, bộ đàm và nhiệm vụ của Kiên · 27/12/2026

- [x] Từ 4059d54 đã đẩy lần lượt 52d5d54, 5df1a94, 53dac1f, 0cfe2ed và fddb031. GitHub Pages [đã chạy thành công](https://github.com/quantran-epi/fancy-farm/actions/runs/52141024811). Kiểm tra trang gốc và 72 tệp dist đều khớp. Bản riêng v8 triển khai thành công với quyền truy cập cũ. PWA 2eb59390359faff15ed9.
- [x] Đã chạy 161/161 kiểm thử, kiểm tra bảng hướng dẫn và git diff --check. Thử khung di động 390 × 844 và 320 × 640. Đã theo dõi Kiên đổi hàng, tìm thuốc, tìm vật liệu và nhận cuộc gọi. Khi mở sẵn Tủ vật tư, sắt vụn tăng từ 1 lên 4 lúc Kiên về. Chế tạo còn 2 và kết quả nằm trong tủ, không đè lên nút.
- [x] Phiên sau kéo main mới nhất, đọc AGENTS.md và giữ quy tắc chỉ trừ hàng khi Minh xác nhận, chỉ nhận vật tư khi Kiên trở về. Đồng hồ nhiệm vụ nằm trong guard.errand của từng vườn. Chưa đo trên điện thoại thật.

## Cử động leo vách và phản hồi trong kho · 27/12/2026

- [x] Kiên đeo súng bên người, luân phiên bám dây với hai tay khi xuống và lên. Bỏ thông báo che nút theo dõi, cập nhật tủ khi Kiên về và hiển thị kết quả sử dụng vật tư ngay tại tủ.
- [x] 161/161 kiểm thử đạt. Sổ tay, bảng hướng dẫn và mã PWA 2eb59390359faff15ed9 đã đồng bộ. GitHub Pages đã triển khai 0cfe2ed.
- [x] Đối chiếu bản triển khai 2eb59390359faff15ed9 và mở lại trên màn hình hẹp.

## Báo tin từ đường núi và kiểm tra trên di động · 27/12/2026

- [x] Kiên chủ động gọi khi đến nơi và khi trở về nếu Minh đang ở màn hình vườn. Đèn rọi quét đủ 21 lối. Góc theo dõi hai đội chó rộng hơn. Đã cập nhật README và Sổ tay trong game.
- [x] 160/160 kiểm thử đạt. Đã kiểm tra 320 × 640 ban ngày, tải lại chuyến trước, cả hai tin Kiên gọi và camera dây leo. Kho còn 0 túi thuốc khi Kiên đang đi, tăng lên 2 khi về sân. Thử hồi 25 sức lực, chế tạo và sửa đồ thành công. Pages của 53dac1f đã chạy.
- [x] Chỉnh thông báo trên màn hình hẹp, lúc Kiên leo dây và kiểm tra triển khai cuối.

## Kiên xuống núi theo lệnh Minh · 27/12/2026

- [x] Canh gác → Giao việc cho Kiên. Mỗi ngày có hai cuộc hẹn luân phiên giữa năm trại. Tổ bị kẹt gặp Kiên trên đường mòn, trại chính vẫn có thể giao dịch thường qua tời. Minh có thể chọn tìm thuốc hoặc vật liệu riêng.
- [x] Camera theo Kiên qua sân, dây xuống vách, đường núi, điểm hẹn và lượt về. Bộ đàm báo vị trí, quãng đường còn lại, hàng đang mang và thời gian trở về. Kho đồ → Tủ vật tư để hồi sức, chế tạo bộ dụng cụ và sửa súng hỏng.
- [x] 159/159 kiểm thử đạt, gồm chống trừ hai lần, qua nửa đêm, tải lại, đổi bản lưu và đủ năm tuyến. Thử 390 × 844 ban đêm với cuộc hẹn Đồi Xa, gọi Kiên, theo camera, gọi Hải và xem đèn.
- [x] Kiểm tra màn hình 320 × 640, đối chiếu hướng dẫn và xác nhận bản phát hành trên hai trang.

## Bộ đàm nội bộ · 27/12/2026

- [x] Canh gác hoặc Radio → Bộ đàm → Gọi. Cả tám người báo cáo theo ca trực, góc quan sát, báo động, đạn, đèn, bữa ăn hoặc việc Tâm đang làm. Có thể theo dõi ngay từ cuộc gọi. Chỉ tính điện máy radio của Minh.
- [x] 156/156 kiểm thử đạt. GitHub Pages đã triển khai 52d5d54 thành công.
- [x] Nối lệnh xuống núi, báo cáo hành trình và hàng mang về của Kiên vào kênh này. Kiểm tra màn hình hẹp và bản triển khai.

## Hai đội tuần chó và chòi hướng 5 giờ · 27/12/2026

- [x] Kéo main tại 4059d54. Chòi Đông Nam ở hướng 5 giờ. Mỗi vách trong bảy vách báo động cho chòi gần nhất. Giữ ID chòi, giờ gác, bữa ăn và công tắc cũ.
- [x] Hải và Dũng đi hai cung đối diện, mỗi người dắt ba chó, mang súng lục bên hông và bật đèn pin cá nhân khi trực đêm. Cả hai và Kiên dừng quan sát, đổi hướng rồi đi tiếp. Camera theo đúng chiều đi.
- [x] 155/155 kiểm thử đạt, gồm khoảng cách trên 8 m kể cả khi lệch ca, dừng quan sát và đèn pin ban đêm lúc nhà mất điện.
- [x] Thêm bộ đàm cho cả tám người, giao nhiệm vụ xuống núi cho Kiên, kiểm tra di động và triển khai.

## Dự trữ thức ăn và kiểm tra bản chơi · 27/12/2026

- [x] Khẩu phần bò, heo, gieo theo lượng tiêu thụ, báo thiếu thức ăn và kiểm tra 60 ngày.
- [x] Thử PWA và công tắc từng chòi ở 320 × 640, bảng Quản gia ở 390 × 844.
- [x] Xác minh bản triển khai.
- [ ] Đo hiệu năng trên điện thoại thật khi có thiết bị.

## Ra lệnh và theo dõi quản gia · 27/12/2026

- [x] Bảng ra lệnh, xác nhận và hủy, theo dõi Tâm trong sân và chuồng, hoạt cảnh bảy đàn.
- [ ] Kiểm tra giao diện hẹp và xác minh bản triển khai.

## Quản gia Tâm tự chăm vườn và đàn vật nuôi · 27/12/2026

- [x] Mô phỏng Tâm tự chăm trại theo thời gian thực, thử ngoại tuyến và chống tự làm thịt.
- [ ] Bảng quản gia, hoạt cảnh, theo dõi, xác nhận làm thịt và bản triển khai.

## Kiên tuần tra trong khuôn viên · 27/12/2026

- [x] Kiên tuần tra trong sân, góc theo dõi, cách xưng hô và quy tắc của người nhà.
- [ ] Quản gia Tâm nhận lệnh, kiểm tra giao diện và phát hành.

## Hoạt cảnh ba lớp phòng thủ · 27/12/2026

- [x] Kiểm tra hoạt cảnh đột nhập từ vách lên chông, sàn tuần, rào và sân.
- [ ] Vệ sĩ, quản gia nhận lệnh, xưng hô lão đại và kiểm tra bản chơi.

## Bảy tạo hình của nhóm Khăn Đỏ · 27/12/2026

- [x] Bảy tạo hình tấn công, không lặp trong một nhóm, giữ nguyên qua bản lưu.
- [ ] Kiểm tra hoạt cảnh khi lọt qua từng lớp và bản triển khai.

## Giãn lịch đột nhập · 27/12/2026

- [x] Giảm tần suất tấn công, giữ lịch qua lần tải lại, giữ đợt đang diễn ra.
- [ ] Thêm nhiều tạo hình khác nhau cho nhóm tấn công và kiểm tra hoạt cảnh.

## Tính bù phòng thủ theo giờ thực · 27/12/2026

- [x] Tính đúng đợt tấn công đã qua và đợt đang diễn ra khi mở lại, không tính hai lần, không đổi giờ lên lịch.
- [ ] Hoạt cảnh từng lớp và xác minh giao diện, bản phát hành.

## Chòi Đông Bắc, hai đội tuần và bốn công tắc đèn rọi · 27/12/2026

- [x] Chòi Đông Bắc, hai người dẫn sáu chó, ngồi ăn và nghỉ tại chỗ, sáu vị trí có thể theo dõi.
- [x] Công tắc từng đèn rọi và cả bốn, tính tải riêng, tương thích bản lưu và lúc tắt app.
- [ ] Hoạt cảnh đột nhập, tính bù các đợt cũ, thử màn hình điện thoại và xác minh bản phát hành.

## Đưa hoạt động ngắm cảnh lên tháp · 27/12/2026

- [x] Bỏ ghế, đưa ngắm cảnh lên tháp và giữ hoạt động khi mở lại game.
- [ ] Thêm chòi đông bắc và đội tuần thứ hai. Tách từng đèn rọi, kiểm tra công suất, hoạt cảnh và tính bù.

## Tháp ngắm riêng và ống nhòm của Minh · 27/12/2026

- [x] Tháp riêng của Minh, leo và xuống thang, ống nhòm với 13 điểm quan sát. Kiểm thử lộ trình, tay cầm ống nhòm, mô hình và điều khiển.
- [ ] Đội tuần khi ăn nghỉ, hiệu ứng chặn từng lớp và các đợt tấn công lúc tắt app.

## Ba lớp phòng thủ và đội gác của Minh · 27/12/2026

- [x] Bỏ vòng bẫy, thêm ba chòi gác, chông, tuần tra cùng chó và rào điện. Bổ sung ca nghỉ, khẩu phần, đạn và công tắc điện.
- [ ] Tháp ngắm riêng cho Minh, ống nhòm và kiểm tra hoạt cảnh từng lớp trên điện thoại.

## Kho súng trong nhà đã hoạt động · 27/12/2026

- [x] Tủ súng 3D trong nhà, dự trữ, cấp phát và chuyển đổi bản lưu đã qua kiểm thử riêng.

## Chốt ba lớp bảo vệ và kho vũ khí trong nhà · 27/12/2026

- [ ] Bỏ vòng bẫy cũ. Triển khai chông và lính gác, tuần chó, rào thép gai chạy điện theo thứ tự từ ngoài vào.
- [ ] Dựng kho súng đạn trong nhà, kiểm tra số dư, phát đạn, tương thích tiến độ cũ và cập nhật ngoại tuyến.

## Kế hoạch bố trí lại đỉnh núi và đội gác · 27/12/2026

- [ ] Bố trí vành đai chông nhọn và dựng ba chòi gác.
- [ ] Bốn người gác, chó tuần, trực, ăn và nghỉ, điện rào và đèn, tương tác với đột nhập.
- [ ] Tháp quan sát của Minh có ống nhòm, thử giao diện và bản lưu, kiểm tra bản phát hành.

## Biểu tượng trong bảng Vật nuôi · 27/12/2026

- [x] Bỏ nét thừa ở dấu mở chi tiết cạnh tên đàn. Đã kiểm tra hai trạng thái trên trình duyệt, làm mới gói ngoại tuyến và chạy đủ 133 kiểm thử.

## Đã kiểm tra bản chơi sau khi cập nhật · 27/12/2026

- [x] Xác nhận GitHub Pages khớp 59/59 tệp, trang riêng triển khai thành công và phiên cũ nhận được bảng Vật nuôi mới.
- [ ] Đo độ mượt, kiểm tra xoay và thu phóng đa điểm trên điện thoại thật.

## Chăm cả bảy đàn trên một bảng · 27/12/2026

- [x] Xem bảy đàn, cho ăn, lấy sản phẩm, đổi khẩu phần và quản lý đàn tại chỗ. Kiểm tra trực quan trên hai cỡ màn dọc, xác nhận 133/133 kiểm thử đạt và làm mới gói ngoại tuyến.

## Bố cục thoáng hơn trên điện thoại · 27/12/2026

- [x] Dồn lối tắt thành hàng dưới trên điện thoại, giãn nút và luống. Kiểm tra thao tác vuốt gieo, đổi chiều màn hình, lưu và cập nhật PWA. 131/131 kiểm thử đạt.

## Làm vườn trực tiếp trên luống · 27/12/2026

- [x] Từ `c1707f1`, gieo nhiều ô ngay trên vườn 3D. Tưới sau gieo có lựa chọn, tưới hết bằng một chạm, hiện số việc và cho dừng giữa lượt. 131/131 kiểm thử đạt, đã tạo lại bộ đệm.

## Bảng lệnh và thao tác nhanh · 27/12/2026

- [x] Kéo main tới `1343367`. Tách vùng chung khỏi danh sách cuộn. Thay ba thẻ Bảng điện bằng một khối pin, bốn công tắc, hai mục có thể mở rộng. Lệnh cả nhóm chỉ hiện khi dùng được.
- [x] Thử Bảng điện ở 320 × 568 và 568 × 320, bật đèn sân riêng và xem công suất thiết bị. Đạt 127/127 kiểm thử.
- [x] [Bảng điện và khối dùng chung](https://github.com/quantran-epi/fancy-farm/commit/acd5225bc78cf2a4d3b99f493105c812730ba93a) đã lên Pages.
- [x] Sinh hoạt hiện thẳng 12 lối tắt. Vật nuôi có một danh sách bảy đàn. Radio đưa lời nhờ và đề nghị lên trên. Cài đặt và sổ tay mở chi tiết theo nhu cầu.
- [x] Kho đồ và bếp tách lệnh chung khỏi bộ chọn ngăn hoặc máy. Xem máy không buộc Minh di chuyển. Quay lại giữ từ khóa, bộ lọc, ngăn, máy và vị trí cuộn.
- [x] 128/128 kiểm thử đạt. Trên Chrome đã thử quay lại từ Phô mai qua Pizza nấm húng quế tới kết quả “pizza nam”, từ trại về danh bạ radio và từ công thức về đúng Tủ lạnh. Khung 568 × 320 nhìn thấy đủ năm trại.
- [x] Kiểm tra bố cục ở 320 × 568, 390 × 816, 568 × 320 và 844 × 390 trên trình duyệt. Bản [e9b9409](https://github.com/quantran-epi/fancy-farm/commit/e9b9409145ea60783d5368c7cd16376b960d05ef) khớp 57/57 tệp trên [GitHub Pages](https://github.com/quantran-epi/fancy-farm/actions/runs/52107628223). Đã cập nhật từ bản PWA cũ, mở Sinh hoạt và Bảng điện trên trang công khai. Trang riêng lên phiên bản 7.

## Bản sắc năm trại và thao tác trên điện thoại

- [x] Kéo main đến `6e99a9d`. Xác nhận 122 bài kiểm thử cũ đều đạt.
- [x] Tách Sinh hoạt, Bản đồ, Đàn vật nuôi, Bảng điện và Cài đặt thành các thẻ. Rút gọn Kho đồ và các máy trong bếp. Dùng khoảng cách chung giữa các nhóm lệnh.
- [x] Chạm thử bảng điện, chuyển thẻ, quay lại, mở nhà kho 3D và quản lý đàn ở 320 × 568. Thử bếp và mở rộng danh sách món ở 844 × 390. 124 bài kiểm thử đạt.
- [x] Đã đẩy [giao diện điện thoại](https://github.com/quantran-epi/fancy-farm/commit/bf2dc8048f7413f1628516ce537dfe249b811fd6). Nút “Bảng điện và công tắc đèn” nằm tách khỏi sáu lệnh ở nhà. Nút Vào nhà kho nằm trên một hàng riêng ở Kho khô.
- [x] Dựng bếp trường, chòi kiểm lâm, xưởng cứu hộ, trạm xá nhà sàn và đài tiếp sóng. Mỗi trại có góc máy, dụng cụ và tám việc riêng bên cạnh bốn ca chung.
- [x] Xem cả năm trại ở 390 × 816, mở radio ở 320 × 568 và thử góc ngang 844 × 390. Chỉnh mái xưởng và mái bếp để thấy cabin và đồng hồ.
- [x] Tạo lại bộ nhớ đệm ngoại tuyến. 126/126 kiểm thử đạt, gồm lối ra cổng, vật tư và đèn riêng của cả năm trại khi Minh tắt điện hoặc cạn pin.
- [x] [GitHub Pages](https://github.com/quantran-epi/fancy-farm/actions/runs/52101120909) khớp 56/56 tệp của [ac04608](https://github.com/quantran-epi/fancy-farm/commit/ac046082cbcd794bb4edc66ca41b480bf7e0c120). Bản riêng đã lên phiên bản 6. Thử cập nhật PWA từ bản cũ qua “Lưu và mở bản mới”, vào lại vườn và đến đài tiếp sóng Đồi Xa.

## Phát hành năm trại · 27/12/2026

- [x] Xác nhận 54/54 tệp công khai, Sites riêng tư phiên bản 5 và luồng nâng cấp PWA đến sơ đồ mới.

## Chọn trại trên sơ đồ · 27/12/2026

- [x] Bản đồ có sơ đồ chọn trại và nút về nhà. Thử trên Chrome, kiểm tra nhãn trên hai bề rộng nhỏ và 122/122 bài kiểm thử.

## Năm trại trên bản đồ rộng · 27/12/2026

- [x] Rải 5 trại trên cả bản đồ, 5 cầu mới, bảo vệ cổng trại, tuyến tuần tra và tiếp tế, tương thích bản lưu. 121/121 kiểm thử đạt.

## Bản phát hành thung lũng · 27/12/2026

- [x] GitHub Pages khớp 52/52 tệp của `264f77c`. Sites riêng tư phiên bản 4. Đã mở Thác Bạc và Toàn cảnh, kiểm tra trạng thái ngoại tuyến trên bản phát hành.
- [ ] Cài trên điện thoại thật và đo FPS, p95 ở sân, rừng trúc và toàn cảnh.

## Đồ họa 5 · Nắng và mặt nước WebGL · 27/12/2026

- [x] Nắng Sa Pa và mặt nước WebGL trong sân, suối, hồ và sông. Xác minh thay đổi thời tiết, tái sử dụng bản đồ bóng và kiểm thử 119/119.

## Ghép thung lũng mở rộng · 27/12/2026

- [x] Ghép thung lũng với PWA và sân vườn mới nhất. Kiểm tra 8 góc ở cả CPU và GLES, giữ quy tắc tách tài nguyên. 117/117 kiểm thử đạt.

## Ứng dụng cài được và chơi ngoại tuyến · 27/12/2026

- [x] PWA mở độc lập trên hai đường dẫn, lưu tài nguyên để chơi ngoại tuyến, có hướng dẫn theo thiết bị, xử lý cập nhật và kiểm thử bản lưu.

## Đồ họa 4 · Vật nuôi ở sân · 27/12/2026

- [x] Thử thẻ luống 320/390 px và thu một luống trên bản thử. Dựng lại gà, bò và khớp hàm. Kiểm tra hoạt cảnh ăn, trứng và vịt rỉa lông.

## Đồ họa 3 · Thẻ luống và thu hoạch · 27/12/2026

- [x] Thẻ tiến độ, điểm chạm theo camera, nút tưới và hiệu ứng cất nông sản. Kiểm thử 103/103.

## Đồ họa 2 · Chuồng mái đỏ và 12 luống · 27/12/2026

- [x] Dựng chuồng mái ngói đỏ, hai đèn, đồng hồ, gà gió, luống gỗ, hoa, bướm và giỏ cho Minh. Kiểm tra hai khoảng zoom và 102/102 bài kiểm thử.

## Đồ họa 1 · Mô hình nhìn xa và chi phí vẽ · 27/12/2026

- [x] Dựng 45 mô hình nhìn xa, dùng chung bộ đệm WebGL, giữ mật độ điểm ảnh và thêm P95. Đạt 101/101 kiểm thử.

## Bản phát hành mới nhất · 27/12/2026

- [x] Triển khai mã `98b8ced`, so khớp 35/35 tệp GitHub Pages, xác nhận bản riêng tư đã phát hành. 99/99 kiểm thử đạt.

## Kiểm tra trên màn hình dọc · 27/12/2026

- [x] Thử luống khô, tưới, kho và tủ lạnh, bảng điện và hướng dẫn trên màn hình dọc. Chỉnh nhãn sát biên và rút gọn thời gian. Kiểm thử 99/99.
- [ ] So sánh WebGL 2 và CPU trên thiết bị thực, kiểm tra lại nhãn khi quay camera.

## Giải thích bảng điện · 27/12/2026

- [x] Diễn giải dòng điện, đơn vị, mốc đầy hoặc cạn và thời gian chờ cấp điện. Thử các trạng thái pin cùng kiểm tra tách trại. Đạt 99/99.

## Nhà kho và tủ lạnh · 27/12/2026

- [x] Phân loại tự động 182 vật phẩm. Chỉ vẽ đồ khô trong kho, mở tủ lạnh ở bếp và trong Kho đồ.
- [x] Kiểm tra sản phẩm, nấu ăn, giao hàng, mất điện và tải lại bản lưu. Đạt 98/98.

## Đề xuất mỹ thuật cho phiên tới · 27/12/2026

- [x] Ghi định hướng UI và mô hình 3D riêng theo yêu cầu tham khảo độ hoàn thiện của Township.
- [ ] Làm thử một góc vườn, thẻ thông tin neo theo cây và hoạt ảnh cất đồ. Đo trên điện thoại trước khi nhân rộng.

## Lịch thu hoạch và sinh sản · 27/12/2026

- [x] Xem giờ chín và lịch tưới trực tiếp trên luống, xử lý đất khô và mưa.
- [x] Chuyển 7 đàn sang lịch thực theo loài, kiểm tra lưu cũ và thời gian ngoại tuyến. 97/97 kiểm thử đạt.

## Bản chơi đã triển khai · 27/12/2026

- [x] 95/95 kiểm thử, gồm đối chiếu ánh sáng trại trước và sau khi Minh mất điện. GitHub Pages khớp 35/35 tệp của bản 9f9d455. Bản riêng tư dùng cùng tài nguyên.

## Guồng nước trên núi · 27/12/2026

- [x] Guồng nước bên hồ trên đỉnh núi, dòng chảy qua máng, dây đai và puly. Chạm trạm hoặc vào từ bản đồ và bảng điện. Trạm thuộc riêng Minh.

## Điện thuộc riêng Minh · Quy tắc bắt buộc

- [x] Quy tắc trong AGENTS.md. Nhà, sân, chuồng, kho là bốn khu của Minh. Trại tự lo tài nguyên, độc lập với pin và công tắc của Minh.

## Lịch sử đã thay thế · Bảng điện và chín công tắc · 27/12/2026

- [x] Đã thay cấu hình thử chín khu bằng bốn khu thuộc riêng Minh. Không khôi phục các công tắc trại.

## Bốn món cho mỗi đàn · 27/12/2026

- [x] Gà, bò, heo, cừu, vịt, ngỗng, cút có bốn lựa chọn mỗi bữa, kèm hướng dẫn trồng và kiểm tra khi tải lại.

## Thủy điện · Mô phỏng nguồn và tải

- [x] Tính pin và công suất theo giờ thực, tự ngắt và nối điện, tính bù khi đóng game. 89/89 bài đạt.

## Nhà kho riêng

- [x] Dựng tám mô hình trong Blender và kiểm tra chỉ mục, vùng nhớ. [77f3fb6](https://github.com/quantran-epi/fancy-farm/commit/77f3fb6aae1f7dc868f89775c4a750c11771eb14)
- [x] Đặt kho cạnh cối xay, tách cửa kho và cửa chuồng, cho Minh vào và xem từng kệ.
- [x] 84/84 kiểm thử đạt. Kho dùng chung 182 loại hàng. 32/32 tệp trên Pages khớp. Đã cập nhật trang riêng tư. [37036bc](https://github.com/quantran-epi/fancy-farm/commit/37036bc9f8f13cea0ff3d911f4a592a6623e39d8)
- [x] Thử vào nhà kho ở 320 × 568 và 844 × 390 trong trình duyệt. Ở chiều ngang thấy đủ năm kệ, chạm Ngũ cốc hiện đúng 9 lúa mì, quay lại kho và ra sân được.

## Camera và hoạt cảnh dưới núi

- [x] Giữ tâm chụm hai ngón và tâm zoom bằng chuột, ổn định lúc nhấc ngón và tái dùng bộ đệm WebGL. Thêm **Cài đặt → Hiện FPS**. Đạt 74 bài kiểm thử. [c261ed2](https://github.com/quantran-epi/fancy-farm/commit/c261ed2b9aff9913a65f31f0f1fe9a1364ab3ab6)
- [x] Cho zombie phát hiện người nhận hàng, đuổi và trở lại khi mất dấu. Bảo toàn kho, lượt trao đổi, lưu ngoại tuyến và an toàn trên đỉnh. Đã đạt 77 bài kiểm thử. [461dabf](https://github.com/quantran-epi/fancy-farm/commit/461dabfb170c04585c917ec0e33c43fbfea04c3e)
- [x] Cho Minh yểm trợ khi theo dõi thùng. Đếm người đuổi theo từng trại, kiểm tra đạn và mục tiêu ở thời điểm bắn. Đạt 78 bài kiểm thử. [ef9a3d7](https://github.com/quantran-epi/fancy-farm/commit/ef9a3d7066fbfddbbd52987e5b7a05a00a4ae68c)
- [x] Dùng lại cảnh tĩnh và độ sâu trên CPU khi đi theo người giao. 80 bài kiểm thử đạt, bao gồm độ chính xác lúc chạm sau khi di chuyển. [fe01a83](https://github.com/quantran-epi/fancy-farm/commit/fe01a834966bfcb86f9d51a7c242f69d880d8bf7)
- [x] Chỉ đường từ đàn đang đói đến luống thức ăn. Kiểm tra cả bảy đàn, khi vườn đầy và khi Minh chưa hái xong. 82 bài kiểm thử đạt. [d4d9b35](https://github.com/quantran-epi/fancy-farm/commit/d4d9b359c3cea1f4f7be4e064aec4749acb1d34d)
- [x] Kiểm tra giao hàng, rừng, chuồng và chăm vật nuôi trên các khung 390 × 816, 844 × 390 và 320 × 568. Đối chiếu 30/30 tệp trên Pages và triển khai bản riêng tư thành công.
- [ ] Đo FPS trên điện thoại có GPU thật khi có thiết bị.

## Đàn vật nuôi và bí ẩn dưới chân núi

- [x] Dựng năm nền trại, đồng cỏ, thềm đá, đồi và thung lũng suối. Cập nhật độ cao của người, cây, tâm ngắm, đường tiếp tế và camera.
- [x] Kiểm tra đường qua cầu, các điểm rơi dưới bẫy và việc tiếp tế trên sườn dốc. Đã qua 61 bài kiểm thử. [397d751](https://github.com/quantran-epi/fancy-farm/commit/397d751616d2b5a3fb89ed0391d57dcbbe580434)
- [x] Dựng chuồng mái đỏ và mô hình 3D. [cbe5d23](https://github.com/quantran-epi/fancy-farm/commit/cbe5d23dc63f44253ba09e86454dd3c48c8b14c9)
- [x] Thêm thao tác tại chuồng, thức ăn và sản phẩm riêng. Bảo toàn vườn cũ.
- [x] Dùng sản phẩm mới trong bếp và tiếp tế. Sổ công thức tăng từ 100 lên 110 mục.
- [x] Thử chạm đủ sáu ô chuồng trên màn hình mô phỏng 390 × 816, thu sản phẩm và cho cút ăn. Đã qua 64 bài kiểm thử.
- [x] Bỏ trâu và dê theo yêu cầu mới. Giữ bò, heo, cừu, gà, vịt, ngỗng và chim cút. Vịt bơi ở hồ và không ở chuồng.
- [x] Thêm số lượng, sinh con, ấp trứng và trưởng thành khi ngoại tuyến. Giữ một cặp bố mẹ mỗi đàn.
- [x] Thêm bước xác nhận làm thịt, 7 loại thịt và các món ăn mới. Sổ công thức có 120 mục.
- [x] Thử ấp một trứng vịt, sau đó làm thịt một con. Còn 3 con trưởng thành, một trứng trong ổ ấp, 2 trứng trong kho và 2 phần thịt. Sữa cũ được giữ đủ 4 bình. 67 bài kiểm thử đạt. [bd4566f](https://github.com/quantran-epi/fancy-farm/commit/bd4566f36621a69b64357aa8351c70b7af5f8777)
- [x] Thêm 20 chuyến đi riêng của năm trại và nút **Theo chân**. Thử cả năm giai đoạn của mỗi chuyến và kiểm tra lưu lại. 68 bài kiểm thử đạt. [d5198ef](https://github.com/quantran-epi/fancy-farm/commit/d5198efcf40285fd07b8f1bb614c13123d4bfb82)
- [x] Dựng các cảnh điều tra có chuyển động, lời thoại và lựa chọn theo từng trại.
- [x] Cho Minh nghe tín hiệu, quyết định qua radio, ghép manh mối và xem kết cục. Lưu tiến độ riêng từng vườn.
- [x] Kiểm thử cả 32 chuỗi quyết định và ba kết cục, gồm vé xe, đường đèn và bát cơm. 72 bài kiểm thử đạt.
- [x] Thử chơi năm chương trên khung 390 × 816 và 320 × 568, tải lại khi có 3/5 manh mối, xem lại 5/5 ở 844 × 390. Cập nhật hướng dẫn.
- [x] Mở lại cảnh đội cáng và dãy đèn trên cầu. Xác nhận trứng đã nở khi rời hồ, thấy 3 vịt lớn và 1 vịt con bơi cùng nhau. Trong kho còn 2 trứng.
- [x] [GitHub Pages đã triển khai 42721ae](https://github.com/quantran-epi/fancy-farm/actions/runs/52062188892). Đối chiếu đủ 28/28 tệp, mở bảng bảy đàn và thử **Nghe radio** ở Bếp Lửa trên trang công khai.
- [x] Cập nhật điểm tiếp tục và hướng dẫn cho 182 vật phẩm và 120 công thức gồm 11 nguyên liệu sơ chế, 109 món ăn và thức uống.

## Đồ đạc trong nhà

- [x] Dùng một lần chạm để mở bảng. Bỏ qua thao tác kéo, hủy chạm và sự kiện bấm lặp. [7ae2520](https://github.com/quantran-epi/fancy-farm/commit/7ae25205877b30d4072ac32007cd0ca652f96559)
- [x] Chạm thử trực tiếp 11 vị trí ở khung 390 × 816. Lò nướng, máy trộn, nồi, tủ lạnh, bồn rửa, bàn ăn, radio, kệ sách, giường, sofa và lò sưởi đều mở đúng bảng.

## Câu cá

- [x] Thêm 12 loài cá, mô hình riêng, khung giờ, thời tiết, độ hiếm và cân nặng. [b4a2f4d](https://github.com/quantran-epi/fancy-farm/commit/b4a2f4d44b82c41832808a16cad50cefcd7f7bb7)
- [x] Giữ số cá cũ ở ô cá rô đồng. Lưu số lần câu và kỷ lục riêng cho từng loài trong **Kho đồ → Sổ câu cá**.
- [x] Thử câu cá diếc 477 g và cá trê 945 g. Tải lại vẫn giữ hai kỷ lục. Nướng chung trừ đúng hai con cá và một quả cà chua.
- [x] Kiểm tra đưa cá cho Miso và trao đổi với trại Đồi Xa. Ưu tiên cá thường cho yêu cầu không chỉ định loài.
- [x] Sửa thứ tự lấy cá khi cá hiếm đứng trước cá thường trong kho. Thử với cá lóc, rô phi, mè, bống và tầm. [9160fe2](https://github.com/quantran-epi/fancy-farm/commit/9160fe2287eb2fbc4023d0a1e6a1a64a9d50ed48)

## Vườn và bếp

- [x] Tăng từ 12 lên 36 giống, chia nhóm Rau, Củ, Quả và Hạt. Giữ giới hạn 12 ô đất. [a5de3a2](https://github.com/quantran-epi/fancy-farm/commit/a5de3a24c389e59ff7b3e0f4761448476261dc60)
- [x] Tăng từ 25 lên 100 công thức, gồm 11 nguyên liệu sơ chế và 89 món ăn, thức uống. Mỗi loài cá có một món riêng.
- [x] Kiểm tra nguồn của mọi nguyên liệu và việc giữ hàng chờ, cây trồng, vật phẩm cũ khi mở rộng danh mục lên 151 mục.
- [x] Thêm **Sổ công thức**. Tìm có dấu hoặc không dấu, lọc theo nguyên liệu sẵn có, cá, đồ uống, sơ chế. Chạm nguyên liệu trong kho để tìm món. [979c06e](https://github.com/quantran-epi/fancy-farm/commit/979c06e2920ec03a77d56d311c73b555cbb1c0f0)
- [x] Thử tìm “pizza nam”, xem cách làm phô mai rồi quay lại đúng từ khóa. Kiểm tra màn hình dọc 320 × 568 và màn hình ngang 844 × 390.
- [x] Kiểm tra chuỗi lúa tẻ → gạo trắng → bột gạo → bánh gạo hành lá. Mở lại vườn ở mỗi bước, nhận bánh và ăn đúng một lần.

## Phát hành trước khi mở rộng đàn vật nuôi

- [x] Chạy 59 bài kiểm thử tự động và kiểm tra cú pháp các tệp JavaScript.
- [x] Thử tìm “ca tam” trên khung 320 × 355. Lẩu cá tầm đứng đầu, mở được chi tiết và giữ từ khóa khi quay lại. Các kích thước được mô phỏng trong trình duyệt, chưa thử với bàn phím trên iPhone thật.
- [x] Cập nhật [hướng dẫn](README.md) cho 36 giống, 12 loài cá và 100 công thức. Đối chiếu các bảng với dữ liệu game bằng `node tools/guide.mjs --check`.
- [x] Đối chiếu đủ 25 tệp game trên GitHub Pages với [bản 979c06e](https://github.com/quantran-epi/fancy-farm/actions/runs/52056530686).
- [x] [Triển khai 9160fe2](https://github.com/quantran-epi/fancy-farm/actions/runs/52056940309) thành công. Đối chiếu lại 25/25 tệp. Mở Kho đồ trên GitHub Pages, kiểm tra nút Xem 12 loài, 100 công thức và bộ lọc 18 món cá.

## Các phần đã có trước đợt này

- [x] Thu hết, gieo hết và tưới theo từng ô. Chỉ cập nhật trạng thái sau khi Minh đến nơi.
- [x] Bỏ Trạm 7, nâng cấp đất, vườn, chuồng và kho. Giữ nâng tốc độ máy chế biến.
- [x] Năm trò với Miso và Bắp, 18 hoạt động và giao diện điện thoại.
- [x] Năm trại liên lạc qua radio và đổi hàng qua tời. Minh có thể canh gác, 45 bẫy bảo vệ toàn bộ đường viền.
