# Vạn Hồn Vấn Đạo · Vẽ nhân vật bằng ImageGen hoặc Muse

Ưu tiên ImageGen. Khi hết lượt, giao Muse **một sheet mỗi lần**. Lấy đúng tệp cùng tên trong [prompts](../assets/imagegen/sheets/characters/prompts/) hoặc ghép khối chung với đúng một khối bên dưới. Đính kèm bản đã duyệt của nhân vật trước, sheet gốc cùng động tác sau. Nếu có khác biệt, ảnh đầu quyết định nhận diện, ảnh sau chỉ quyết định tư thế. Tra tên theo [bảng nhân vật](../assets/imagegen/sheets/characters/README.md) và đối chiếu chương đang vẽ trong docs/story.

## Ví dụ có thể gửi ngay cho Muse khi cần sửa bước đi Tần Mặc

Đính kèm [V3](../assets/imagegen/sheets/characters/nhan-vat/anim-lamnghich.png). Giữ tên anim-lamnghich.png khi xuất vào thư mục bản thử.

~~~text
Vẽ một PNG vuông 4×4 đúng 16 khung toàn thân của Tần Mặc V3 theo ảnh đính kèm. Giữ gương mặt trẻ góc cạnh, mắt xám tro, tóc đen ánh than buộc đuôi ngựa cao bằng trâm gỗ, độ dài như ảnh mẫu, hai lọn mai, áo xám chì viền bạc và thương bạc tua xanh. Cán thương sẫm có đuôi bịt kim loại sáng. Khi nhìn từ sau, giữ nguyên độ dài, góc và vị trí thương trên lưng ở cả bốn khung. Quần xám đen tách rõ với ủng da nâu. Đai và bao tay vẫn nâu. Giữ nguyên tỷ lệ đầu, vai, giày và chất pixel art của ảnh. Bốn hàng từ trên xuống lần lượt nhìn thẳng về người xem, nghiêng trái, nghiêng phải, quay lưng. Trong từng hàng, chân trái bước trước, thu chân, chân phải bước trước, thu chân. Ở hai hàng đi ngang, chân xa người xem tối hơn ở cả quần và ủng. Cột 1 cho chân gần ở sau, cột 3 cho chân gần bước lên trước. Tay đánh ngược chân, tóc và vạt áo trễ một nhịp. Gót chân trụ cùng đường nền. Để đủ khoảng trống quanh mũi thương, ngọn tóc và đế giày. Nền phẳng #FF00FF kể cả khe giữa các ô. Không đường kẻ, chữ, bóng đổ, hào quang, hiệu ứng hoặc người phụ. Không đổi tóc hay gương mặt theo cảnh giới.
~~~

## Khối chung

~~~text
Vẽ đúng một sheet PNG của [Tên, CHR, mã sprite] trong [chương hoặc bộ trang bị]. Theo ảnh 1 giữ nguyên [dáng, tuổi, mặt, tóc, dấu hiệu riêng], [trang phục, bảng màu], [đạo cụ và tay cầm]. Theo ảnh 2 giữ đúng thứ tự tư thế. Pixel art tiên hiệp chi tiết, viền tối rõ, ánh sáng trên trái, đọc được dáng ở 64 px. Giữ tỷ lệ, góc máy và điểm tựa nhất quán. Nền phẳng #FF00FF, mỗi ô cách biên tối thiểu 6%, không dùng màu nền trên người, không cắt tóc, chân hay đạo cụ. Không bóng nền, hiệu ứng, chữ, khung, đường lưới hoặc watermark.
~~~

### Đi · anim

~~~text
Vuông 4 cột × 4 hàng. Hàng 1 chính diện, 2 mặt nhìn sang trái màn hình, 3 sang phải, 4 nhìn từ sau. Mỗi hàng bước trái, thu, bước phải, thu. Đảo chân chịu lực và tay, giữ chân trụ sát đất. Đọc rõ hai bước khác nhau. Không đổi tay cầm vũ khí khi quay người.
~~~

### Hành động · cast · chỉ 12 Đạo Ảnh

~~~text
4 cột × 4 hàng, đủ 16 dáng. Hàng 1 thủ thế, lấy đà, đánh ra, thu đòn bằng đúng vũ khí. Hàng 2 gom lực, kết ấn, phóng chiêu, thả tay. Hàng 3 ngồi xếp bằng, tay trên gối, nâng lên bụng, chắp trước ngực, hạ xuống. Hàng 4 câu cá cần thấp, giật cần cao, quỳ cầm cây giống, đặt cây xuống đất. Không nối dây câu qua ô. Giữ vị trí hông ổn định theo từng động tác.
~~~

### Hội thoại · portrait

~~~text
Khổ ngang 3:2, ba cột hai hàng. Sáu chân dung từ vai trở lên, toàn bộ búi tóc trong ô, mắt cùng cao độ, vai và cổ áo cố định. Hàng trên bình thản, vui, ngạc nhiên. Hàng dưới buồn, giận, nhắm mắt ngộ đạo. Chỉ thay biểu cảm. Với Ách giữ mặt trống, dùng góc cúi đầu và nếp mũ trùm.
~~~

### Tùy chỉnh người chơi · char và charf

~~~text
Dùng đúng sheet nền người chơi đính kèm. Vẽ một biến thể [tóc buộc thấp / nét mặt mềm hơn] cho cùng 16 tư thế, chỉ đổi vùng được chỉ định. Giữ vị trí cổ, mắt, tai, đường chân tóc và vai để chồng được với mẫu gốc. Góc quay lưng không có mắt. Tóc sau nằm sau áo, tóc mái nằm trước trán. Không thêm vũ khí, trang sức hay hiệu ứng. Giữ nguyên màu da và áo. Xuất riêng bản xem thử, không ghi đè mẫu nền.
~~~

Dự kiến mỗi mẫu có 2 kiểu tóc, 2 mặt, 3 màu áo gồm màu gốc, xanh ngọc và chàm. Màu áo dùng mặt nạ vải, giữ độ sáng tối và viền. Kiểm tra chồng lớp từng khung trước khi tách tóc trước, tóc sau và mặt. Hình toàn thân do AI vẽ chưa phải lớp ghép dùng ngay. Trang bị chỉ che phần tương ứng. Tháo ra trả về lựa chọn đã lưu. Không thay nhận diện Đạo Ảnh bằng lựa chọn của người chơi.

## Kiểm tra và sửa

- Dùng công cụ trong [hướng dẫn build](../assets/imagegen/sheets/characters/README.md). Kiểm ở 64 px và 100% trên nền sáng, tối. So mặt với chân dung, vật cầm với hồ sơ và đối chiếu cả bốn hướng.
- Phát lặp, rà trượt gót, lặp chân, rung đầu, viền hồng, vũ khí cụt và dính ô. Xem riêng cặp câu cá và cặp trồng cây. Đạt số khung mới là kiểm tra kỹ thuật.
- Khi lỗi, gửi lại sheet kèm câu “Chỉ sửa hàng [h], cột [c] để [mô tả lỗi và kết quả]. Giữ mọi ô khác, kích thước và điểm tựa như ảnh.” So lại cả sheet sau khi nhận. Lưu prompt, ảnh nguồn, kết quả và bản xem trước riêng để duyệt.
