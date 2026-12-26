# Đề xuất issue cho Claude · kiểm tra lại trước khi đăng

Các mã A–E chỉ dùng khi chuẩn bị. Khi đăng, thay bằng số issue thật. Mỗi mục dùng mẫu ở AGENTS.md, giữ tiêu chí kiểm thử của từng issue. Thay tham chiếu ảnh bằng URL release công khai đã được duyệt. Không đưa đường dẫn trên máy vào GitHub.

## A · feat(art): đưa 32 khung Tần Mặc V3 tóc đen vào game

### Cần làm gì

Cập nhật lần tiếp theo sau #121. Dùng 32 PNG đã căn chân, giữ tên tài nguyên và khóa lưu Lâm Nghịch. Cập nhật manifest, atlas, mặt nạ liên quan và cách căn chân. Tách việc duyệt chân dung khỏi lần thay sprite. Kiểm tra cả nhân vật xuất hiện trong truyện qua src/client/looks.ts.

### Tiêu chí hoàn thành

- [ ] Đủ bốn hướng và bốn nhóm hành động. Kiểm góc nhìn, tỉ lệ cơ thể, trượt chân, vũ khí và viền nền khi đứng cạnh bản cũ ở cùng mức thu phóng.
- [ ] Không đổi mặt hay tóc theo cảnh giới. Mặc và tháo trang bị khôi phục đúng mẫu. Dữ liệu cũ còn dùng được.
- [ ] Có ảnh trước và sau, clip chạy trong game trên máy tính và điện thoại.
- [ ] Typecheck, build và các test hiện có vẫn đạt.

### Bị chặn bởi

- Bản phát hành chứa 32 khung đã duyệt, hoặc tệp được đính kèm trực tiếp.

## B · feat(character): lưu lựa chọn tóc, khuôn mặt và màu áo khi tạo nhân vật

### Cần làm gì

Mở rộng luồng /character ở src/server/auth.ts và dữ liệu nhân vật. Nhận ba mã lựa chọn độc lập, có giá trị mặc định khi thiếu. Dự kiến 2 kiểu tóc, 2 kiểu mặt, 3 màu áo cho mỗi mẫu người chơi. Chia sẻ danh sách hợp lệ giữa máy chủ và máy khách.

### Tiêu chí hoàn thành

- [ ] Kiểm tra mã ngoài danh sách, sai kiểu, thiếu từng trường, tài khoản cũ, khách và người chơi mới. Gửi yêu cầu tạo lại không được ghi đè nhân vật đã có.
- [ ] Đăng nhập lại vẫn giữ lựa chọn, máy khách khác nhận đúng ngoại hình. Không thay chỉ số, binh khí, quyền sở hữu hay khóa Đạo Ảnh.
- [ ] Typecheck, build và các test hiện có vẫn đạt.

### Bị chặn bởi

- Không có, làm được ngay với các mã mặc định.

## C · feat(appearance): hiển thị ngoại hình người chơi nhất quán khi xem trước và vào bản đồ

### Cần làm gì

Dùng chung cách dựng mẫu char và charf ở màn tạo nhân vật và trong game. Đối chiếu src/client/main.ts, src/client/wardrobe.ts và src/server/fashion-rules.ts. Tách tóc sau, khuôn mặt, tóc trước và mặt nạ vải. Trang bị che đúng vùng, khi tháo trả về lựa chọn ban đầu. Bảo toàn các mẫu Đạo Ảnh, bao gồm V3.

### Tiêu chí hoàn thành

- [ ] So đủ 12 tổ hợp mỗi mẫu nếu dùng phương án 2 × 2 × 3. Màu áo không nhuộm tóc, da hoặc viền. Mặt có nét khác biệt. Quay lưng không lộ mặt.
- [ ] Kiểm bốn hướng, chuyển động, đổi trang bị, đổi qua lại Đạo Ảnh và nhìn từ máy khách thứ hai. Ảnh trước và sau cùng clip trong game.
- [ ] Typecheck, build và các test hiện có vẫn đạt.

### Bị chặn bởi

- B và lớp tóc, mặt, mặt nạ áo đã duyệt cho char và charf. Các sheet nguyên người chưa đủ để ghép lớp.

## D · feat(ui): chọn tóc, mặt và màu áo ngay khi tạo nhân vật

### Cần làm gì

Trong index.html thêm ba nhóm lựa chọn gọn, có tên dễ đọc, xem trước tức thì và đặt lại mặc định. Giữ lựa chọn tên, giới tính và binh khí. Không thêm bước bắt buộc.

### Tiêu chí hoàn thành

- [ ] Dùng được bằng bàn phím và cảm ứng ở chiều rộng 360 px. Không che nút xác nhận, báo rõ mục đang chọn kể cả khi không phân biệt màu.
- [ ] Thử đổi mẫu, đặt lại, tạo tài khoản, vào bản đồ và đăng nhập lại. Có ảnh trước và sau và clip đối chiếu với nhân vật thật.
- [ ] Typecheck, build và các test hiện có vẫn đạt.

### Bị chặn bởi

- B và C.

## E · feat(art): cập nhật các sheet nhân vật và chân dung đã duyệt còn lại

### Cần làm gì

Sau duyệt, nhập theo danh sách tệp cụ thể của từng đợt. Đối chiếu mã tài nguyên, tên hội thoại và khóa lưu. Giữ nguyên các mục đang chờ duyệt. Chân dung của hai mẫu người chơi cần khớp lựa chọn ở C.

### Tiêu chí hoàn thành

- [ ] Kiểm danh sách tệp nhập, đủ khung và sáu biểu cảm cho từng mục được duyệt. Giữ đúng biểu cảm theo thoại. Không trộn mã của nhân vật khác.
- [ ] Có ảnh đối chiếu và clip cho từng bộ chuyển động được thay. Thử lại trang bị, bộ nhớ đệm và tải tài nguyên.
- [ ] Typecheck, build và các test hiện có vẫn đạt.

### Bị chặn bởi

- Duyệt hình và phát hành từng bộ. Riêng hai mẫu người chơi cần thống nhất với C. Tách theo đợt nếu chưa duyệt đồng thời.
