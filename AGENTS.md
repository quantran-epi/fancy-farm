# Quy tắc dự án Last Survival

Áp dụng cho toàn bộ kho mã. Đọc cùng CHECKPOINT.md và CHECKLIST.md trước khi tiếp tục công việc.

## Thung lũng không có màn kết thúc

- Mọi người thuộc đội Minh, bao gồm lính gác, trạm trưởng và tổ cơ động, chỉ bị thương và sẽ hồi phục. Không tử trận, mất tích vĩnh viễn hoặc phản bội. Cấm tiêu hao quân số cố định của Minh sau giao tranh.
- Nhóm bên ngoài có thể mất người, tan rã, tái lập hoặc bị thay thế bởi người mới đến. Phải luôn có lịch tái định cư tự động, kể cả khi phe cuối cùng biến mất. Hết chương hay hết một chuỗi sự kiện không kết thúc thế giới.
- Thương lượng trực tiếp ở chân đồi. Các thỏa thuận bảo hộ cần Minh duyệt, có hạn và chỉ ràng buộc thế hệ ký. Không tự sinh hàng loạt thảm họa khi đóng ứng dụng.

## Minh và các trại là những bên độc lập

- Các trại dưới núi là người ngoài. Họ không thuộc hộ gia đình của Minh. Mỗi trại tự lo sinh hoạt, điện, chiếu sáng, thiết bị, kho và các tài nguyên của mình.
- Trạm thủy điện nằm trên núi, trong khuôn viên nhà Minh. Toàn bộ điện phát ra và pin lưu trữ thuộc riêng Minh. Chỉ đèn và thiết bị trong khuôn viên của Minh được tính vào bảng điện của Minh.
- Các lệnh bật, tắt, tự ngắt lúc bình minh và sự cố hết pin của Minh chỉ tác động đến nhà, sân vườn, chuồng và kho của Minh. Không nối đèn trại, đèn tuần tra, đèn hiệu, radio hay thiết bị của người ngoài vào lưới điện này. Khi Minh liên lạc, chỉ tính điện cho máy radio của Minh.
- Không tự động lấy hoặc chia sẻ vật tư, thức ăn hoặc đồ trong kho của Minh cho trại. Trao đổi và tiếp tế chỉ diễn ra khi người chơi chủ động chọn và xác nhận theo cơ chế trong game. Giao dịch không tạo quyền dùng chung tài nguyên.
- Khi sửa mô phỏng, giao diện, cảnh 3D, tính bù thời gian hoặc chuyển bản lưu cũ, kiểm thử tính độc lập ở cả hai chiều. Thay đổi trạng thái trại không làm đổi lượng điện của Minh. Mất điện hay tắt đèn ở nhà không làm tối các trại.
- Giữ lòng sông rộng quanh đồi Minh. Không bắc cầu đi bộ hoặc tạo đường trên mặt nước nối bờ ngoài vào chân đồi. Các cầu xa qua vực và sông Mây chỉ phục vụ đường đi bên ngoài.
- Vùng an toàn của Minh bao gồm toàn bộ bờ trong và chân vách. Zombie chỉ được xuất hiện, di chuyển và truy đuổi ở bờ ngoài. Không sinh zombie khi kẻ đột nhập ngã.
- Đường bên ngoài là đường mòn đất và cầu gỗ. Không dùng nhựa đường, vạch sơn hay cầu bê tông.
- Năm trại dùng thuyền của họ để nhận hàng dưới tời, rồi trở về bờ ngoài. Minh và người của Minh chỉ ra ngoài qua bến thuyền riêng dưới chân đồi phía nam. Nhà thuyền có hai lính gác của đội Minh, một ở hiên nhìn ra sông và một cạnh thang dây. Thuyền của Minh buộc trong khoang có mái khi không đi chuyến. Thang dây cuộn trên mép thành, chỉ thả khi có người của Minh lên xuống, xong thì kéo lên. Khách và năm trại không được vào bến này, họ dừng dưới tời hàng. Tời hàng và thang dây vận hành độc lập. Kẻ đột nhập phải bơi hoặc chèo thuyền tới bờ rồi mới leo dây.
- Không người ngoài nào được lên sân nhà Minh. Khách ở trên thuyền dưới chân đồi. Đội gác nổ súng ngay khi nhận diện kẻ xâm nhập. Nếu hết đạn, chặn chúng ở vành đai, cắt dây leo khi cần.

- Năm nhóm là người lạ. Không mở kênh radio hay cho họ gọi trực tiếp tới Minh. Bộ đàm chỉ dùng trong đội của Minh. Muốn cầu cứu, người của nhóm phải sống sót trên đường ra bến, tự chèo thuyền tới dưới tời và gọi lên. Lính trực báo cho lão đại khi khách đã đến. Không tự động ngắt sinh hoạt hoặc cam kết gửi hàng.
- Dùng đúng thuyền đang chờ khi duyệt hàng cho khách. Kiểm tra lượt khách, hạn chờ, vị trí và hàng có sẵn trước khi trừ kho. Từ chối hoặc bỏ qua thì khách quay về tay không.

## Cập nhật bản chơi ngoại tuyến

- Sau khi sửa nội dung trong `dist/`, chạy `node tools/pwa.mjs` trước `npm test` và đẩy cả `dist/offline.js`. Tệp này giúp ứng dụng nhận đúng phiên bản mới, gồm cả mô hình 3D. Giữ dữ liệu lưu của Minh khi thay bộ đệm.

## Drone trinh sát của Minh

- Ba drone trên mái kho thuộc riêng Minh. Chỉ bay một chiếc mỗi lần, dùng pin riêng từng chiếc, lấy đạn từ kho trên đồi khi cất cánh và trả đạn thừa đúng một lần khi hạ cánh. Đế sạc chỉ dùng điện nhà Minh.
- Trinh sát từ xa giữ Minh ở trên đồi. Chỉ tự vệ trước kẻ đang vượt sông tấn công đồi, sau drone trạm và trước ụ súng. Cấm nhắm khách, đồng đội, người đi cứu viện và các trại. Dùng cùng đồng hồ thực cho hành trình, pin, tự về, hạ cánh và sạc khi đóng game.

## Trạm gác của Minh

- Chỉ dùng mã M1–M7 cho trạm, không thêm địa danh vào tên trạm. Tên trạm trưởng là thông tin nhân sự riêng.

- Bảy trạm M1–M7 thuộc đội Minh, tách khỏi năm nhóm người lạ. Mỗi trạm có một trạm trưởng gọi Minh là “lão đại”, nhận lệnh qua bộ đàm nội bộ. Lệnh giữ nguyên đến khi Minh đổi.
- Từng trạm tự lo canh tác, nước, điện và đạn. Không trừ kho nhà hoặc kho nhóm người lạ. Chỉ chặn kẻ đột nhập trong đợt tấn công, không nhắm vào khách, người đưa hàng hay đồng đội.
- Chỉ điều lính sau khi Minh chọn trạm và có lời cầu cứu còn hiệu lực hoặc lệnh chiến dịch của Minh. Mỗi trạm có 8 người. Cử tổ 3 người, thêm người thứ tư khi giải vây. Giữ lại trạm trưởng, lính gác cổng, lính tuần và người tăng gia. Giữ nguyên lệnh thường trực. Bản lưu có chuyến một người đã xuất phát thì hoàn tất theo chi phí cũ. Trừ kho của trạm cử đi. Nhập thưởng vào tủ vật tư đúng một lần khi lính về. Người ngoài vẫn phải đến dưới tời, mỗi thuyền chỉ được duyệt một phương án. Kiên chỉ nhận lệnh tìm thuốc hoặc vật liệu. Hoàn tất các chuyến đã trả hàng ở bản lưu cũ.
- Mỗi trạm có một xe bán tải 4 chỗ. Xe đi cùng tổ cứu viện khi Minh duyệt, đỗ ở ô riêng tại điểm đến và trở lại đúng trạm. Xe chỉ hoạt động ở bờ ngoài. Giữ nguyên thời gian và chi phí của chuyến đang đi trong bản lưu cũ. Chỉ tăng số chuyến xe khi xe về tới trạm.

## Người của Minh

- Minh điều hành địa bàn, nghe báo cáo và quyết định. Giữ quyền ghé thăm, quan sát mọi nơi và các sinh hoạt thư giãn. Tại ruộng, chuồng, bếp, kho, tời và chòi gác chỉ hiển thị tình trạng, lệnh cho người phụ trách hoặc lựa chọn phê duyệt. Mở bảng xem không tự trừ đồ hay bắt Minh làm việc.

- Đội gác, hai đội tuần chó, Kiên, Tâm và Mai tuyệt đối trung thành với Minh. Khi nói với Minh, họ gọi Minh là “lão đại”. Không áp dụng quan hệ này cho người của năm trại dưới núi.
- Không đặt tên Quân cho lính. Đạt thay ca với Dũng ở Đội tuần 2. Giữ mã thành viên khi sửa tên để bảo toàn lịch trực và bản lưu.
- Kiên mang súng tuần tra bên trong sân nhà. Tâm tự chăm vườn và đàn vật nuôi, được dùng thức ăn phù hợp từ kho của Minh. Lệnh của Minh được ưu tiên. Chỉ làm thịt một con khi Minh chọn đàn và xác nhận. Không tự động làm thịt, tiêu vật tư của trại khác hoặc chia đồ cho người ngoài.
- Mai là đầu bếp của nhà Minh. Mai ngủ ở phòng riêng tách khỏi khu giường luân phiên của đội lính canh. Phòng riêng của Mai nằm trong Nhà chung, có cửa thông với khu sinh hoạt. Mai làm việc tại Nhà bếp riêng cạnh nhà Minh và về Nhà chung khi hết ca. Lò nướng, máy trộn, nồi nấu, tủ lạnh, bồn rửa và bàn ăn đều nằm trong Nhà bếp, không đặt lại vào nhà Minh. Nhà bếp dùng điện của Minh. Khi Mai ngủ, chỉ đóng cửa. Vẫn hiển thị phòng, nội thất và Mai ngủ trên giường. Không che phòng hay khóa góc nhìn theo giờ.
- Khi nghỉ ngơi hoặc ngủ, quản gia Tâm về Nhà chung cùng đội lính canh. Tâm có giường trong Nhà chung. Giữa các công việc, Tâm chờ ở Nhà chung. Mỗi chuyến làm việc ngoài nhà bắt đầu và kết thúc tại cửa Nhà chung. Không dùng phòng riêng của Mai làm chỗ nghỉ của Tâm hay lính gác.
- Tâm tự cân đối kho, bếp, vụ mùa, khẩu phần và ấp trứng dư. Minh đọc hoặc nghe báo cáo, không cần duyệt chuyển lương thực nội bộ, chia bữa hay bật lại việc chăm trại. Khi mở báo cáo chỉ đọc dữ liệu. Mai phụ trách nấu bữa cho Minh và người trong nhà. Bếp hoạt động mặc định, dùng điện riêng của Minh. Mặc định Mai phục vụ lão đại khi Minh rảnh, độ no còn 80% trở xuống. Người chơi vẫn có thể tắt tự phục vụ, tự chọn giờ ăn, gọi món, thức dậy hoặc dừng công việc. Không đánh thức Minh hoặc ngắt việc đang làm.

## Góc nhìn và điều khiển của Minh

- Chơi bằng mắt Minh xuyên suốt cả hành trình, hành động và lúc tải lại. Theo đúng vị trí tay, dụng cụ và độ cao của tư thế. Không bật lại toàn cảnh qua giao diện hoặc phím F. Drone là cách quan sát Minh từ bên ngoài. Giữ vị trí và mô phỏng khi xem bản đồ.
- Thanh chính có Minh, Căn cứ, Bản đồ, Kho. Mỗi bảng giải quyết một việc, dùng chung màn hình giữa các đường tắt. Không khôi phục nhật ký hay tán gẫu, không ngắt giấc ngủ và hành động bằng cảnh báo.
