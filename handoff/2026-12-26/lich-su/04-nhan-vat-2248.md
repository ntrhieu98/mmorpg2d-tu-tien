> Bản lưu. Xem [bàn giao hiện hành](../handoff-review-do-hoa-codex.md). Các đường dẫn tạm và trạng thái issue bên dưới thuộc thời điểm ghi.

26/12/2026 22:48:54 UTC+0700

# Claude kiểm tra đồ họa V3 và chuẩn bị issue cho source game

Thông tin phản ánh thời điểm ghi và có thể thay đổi. Kiểm tra lại nhánh, PR, issue, release và server trước khi hành động. Mở ở gốc repo ntrhieu98/van-hon-van-dao-story-catalog, đọc AGENTS.md và docs/agents/issue-tracker.md. Bản bàn giao cũ ở [bản 21 giờ 41](03-codex-2141.md) chỉ để tra lịch sử.

## Quyết định và việc tiếp theo

Chủ dự án chọn Tần Mặc V3 tóc đen và ImageGen làm nguồn chính. Mẫu Muse thử và V2 không còn là lựa chọn triển khai. Tùy chỉnh tóc, mặt và màu áo cơ bản dành cho người chơi tạo mới. Trang bị là phần thay đổi về sau. Không tự đổi nhận diện Đạo Ảnh theo cảnh giới.

1. Mở assets/sheets/imagegen/README.md, catalog/PROMPT-IMAGEGEN-MUSE.md và [trang duyệt nhân vật](../../../assets/imagegen/sheets/characters/review/index.html). Kiểm cả khung tĩnh lẫn vòng lặp, hình mẫu ở tỉ lệ thật, đối chiếu hồ sơ từng CHR và bộ cũ. Mục tiêu 10/10, không mặc định đạt vì đã cắt được. Chỉ mẫu V3 đã chốt. Chưa duyệt các chân dung mới và nhân vật còn lại.
2. Đọc [kế hoạch nhân vật](../ke-hoach-issue-v3.md). Chủ dự án muốn Claude phụ trách tạo issue source game. Trình danh sách, nội dung và điều kiện chặn theo AGENTS.md, chờ lệnh đăng nếu chưa được chốt. Kiểm lại repo giathanh/van-hon-ky hiện chuyển đến giathanh/van-hon-van-dao. Mốc đã đọc là main 24f7fe1439e56c870410e9f58561f15fa0e3fed1. Tra cả issue mở và đóng, đặc biệt #54, #121 và #139. Không sửa source game từ catalog, không gắn agent-approved. Issue tiếng Việt có dấu, chỉ dẫn đường dẫn tương đối và URL công khai. Thay mã tạm bằng số thật, trả liên kết sau khi đăng.
3. Tạo hoặc giao việc vẽ lớp tóc, mặt và mặt nạ áo ở repo catalog khi đã chốt số mẫu. Gợi ý 2 × 2 × 3 mỗi giới tính. Không dùng bản ghép toàn thân làm mặt nạ. Dữ liệu cũ phải giữ khóa Đạo Ảnh theo src/server/dao-anh.ts. Khi có build game mới, kiểm trực tiếp trên localhost:2568, chụp trước và sau, quay clip để duyệt.
4. Catalog #8–11 còn cần vì liên quan tranh lớn, NPC phụ, thú và trang bị, UI. Đề nghị đóng #12–13 sau khi xác nhận kết thúc so sánh. Game #45, #46, #66, #138–141 còn phạm vi riêng. Với #138 kiểm phần nền và logo sau PR #143. Codex chưa thay đổi trạng thái issue hay phát hành tài nguyên. Kiểm git status và đồng bộ main trước khi phát hành, tránh ghi đè việc khác.

## Suggested skills

Dùng Skill tool gọi code-review để kiểm tra phạm vi và trùng lặp, web-game-playtest khi có build tích hợp, imagegen nếu cần sửa sheet và handoff khi chuyển lượt.
