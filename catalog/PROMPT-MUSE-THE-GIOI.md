# Prompt dự phòng cho Muse · Thế giới V3

Ưu tiên ImageGen. Khi thiếu lượt, mở [manifest](../assets/imagegen/world-v3/manifest.json), tìm mã hình trong danh sách ids, rồi lấy [prompt cùng tên sheet](../assets/imagegen/world-v3/prompts/). Đính kèm PNG ImageGen tương ứng làm chuẩn. Đối chiếu tên vùng và loại địa hình trong [bản đồ truyện](../docs/story/world/world-map.md). Chỉ gửi một sheet mỗi lần.

## Lệnh sửa một ô

~~~text
Vẽ lại duy nhất hàng [H], cột [C] của sheet [tên] cho Vạn Hồn Vấn Đạo. Ô này là [mã], thể hiện [đối tượng, ngoại hình, hành động đúng truyện]. Sửa [lỗi quan sát được]. Giữ kích thước, lưới, góc nhìn, nguồn sáng và mọi ô khác. Pixel art rõ viền, màu sáng tối có chủ đích, đọc được ở 48–96 px. Giữ chủ thể và toàn bộ chi, vũ khí, đuôi, cánh trong vùng giữa 76% của ô. Không thêm chữ, viền ô, đường kẻ, bóng đổ xuống nền hay logo. Xuất PNG gốc.
~~~

Tính H và C từ vị trí trong ids, bắt đầu đếm từ 1 khi nói với Muse. Ô trống hoặc null giữ nguyên. Nếu cần tái tạo cả sheet, gửi nguyên văn lệnh tiếng Anh đã lưu thay cho lệnh sửa ô.

| Nhóm | Yêu cầu bổ sung |
|---|---|
| Tranh LOC | Bốn góc bằng nhau, kín mép, không có rãnh, đúng thứ tự vùng. Tránh chữ và HUD. |
| Địa hình | Nhìn thẳng từ trên xuống, ánh sáng đều, không phối cảnh, không vật thể cao hoặc bóng đổ. |
| Cây, công trình, đồ vật | Góc nhìn chếch xuống, rõ chân đế. Nền #FF00FF. Kiểm tra chiều cao cạnh nhân vật. |
| Vật phẩm và UI | Nền #FF00FF, hình dáng đọc được ở kích thước túi đồ, giữ chức năng biểu tượng. |
| Boss, thú, NPC, chân dung | Nền #FF00FF. Giữ loài, vũ khí, số chi, tuổi và đặc điểm nhận diện. Kiểm từng chân dung theo hồ sơ. |
| Hiệu ứng | Nền đen #000000. Giữ tia sáng trong ô. Nếu là chuỗi thì phải có nhịp khởi phát, đỉnh, tắt. |

Ví dụ sửa Sương Ưng trong named-monsters.png, hàng 1 cột 1. Yêu cầu đại bàng trắng cánh băng đang xòe, chân vuốt nhìn rõ, mỏ hướng về trái. Đừng sửa sheet mob3-snow cũ vì ô đó đã được thay thế. Sau khi nhận, dựng và kiểm tra lại theo [hướng dẫn](../assets/imagegen/README.md).
