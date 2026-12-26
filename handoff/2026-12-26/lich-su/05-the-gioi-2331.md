> Bản lưu. Xem [bàn giao hiện hành](../handoff-review-do-hoa-codex.md).

26/12/2026 23:31:01 UTC+0700

# Claude · kiểm tra bộ V3 và chuẩn bị issue tích hợp

Thông tin đúng lúc ghi và có thể thay đổi. Kiểm tra lại nhánh, PR, issue, release và phiên bản server trước khi hành động. Mở repo ntrhieu98/van-hon-van-dao-story-catalog. Đọc [AGENTS.md](../../../AGENTS.md) và [docs/agents/issue-tracker.md](../../../docs/agents/issue-tracker.md). Các đường dẫn assets/sheets trong bàn giao cũ đã thay đổi.

## Mở trước

- [assets/imagegen/README.md](../../../assets/imagegen/README.md) mô tả bộ dựng, cách kiểm tra và các giới hạn. Mở [assets/imagegen/world-v3/review/index.html](../../../assets/imagegen/world-v3/review/index.html) để so hình cũ, đổi nền và xem 32 địa điểm. Mở [assets/imagegen/sheets/characters/review/index.html](../../../assets/imagegen/sheets/characters/review/index.html) cho 14 nhân vật. Catalog duyệt nằm ở catalog/duyet-imagegen.html, dựng bằng node tools/build-catalog.mjs --imagegen.
- [assets/muse/README.md](../../../assets/muse/README.md) ghi nguồn bộ cũ. Không coi mọi ảnh tham chiếu là của Muse. Hai thư mục ở cạnh nhau để so sánh. 1.501 tệp tài nguyên cũ khớp nội dung trong Git, README của sheet đã cập nhật. Không di chuyển lại theo đường dẫn cũ. Không xóa ảnh tham chiếu chưa rõ nguồn gốc.
- Tần Mặc V3 tóc đen đã chốt. ImageGen là nguồn chính, Muse dự phòng. Đọc [catalog/PROMPT-IMAGEGEN-MUSE.md](../../../catalog/PROMPT-IMAGEGEN-MUSE.md) và [catalog/PROMPT-MUSE-THE-GIOI.md](../../../catalog/PROMPT-MUSE-THE-GIOI.md). Đừng mặc định ảnh còn lại đã được duyệt hay đã đạt 10/10. Thử tỉ lệ thật, đặc biệt họa tiết nền khi lặp, tay chân, nhận diện NPC và màu hiệu ứng trên map sáng tối.

## Việc chủ dự án giao Claude

1. Đọc [kế hoạch nhân vật](../ke-hoach-issue-v3.md) cho A–E và [kế hoạch thế giới](../ke-hoach-issue-the-gioi-v3.md) cho F–M. Hai tài liệu là đề xuất. Giữ tùy chỉnh tóc, mặt và áo cho nhân vật người chơi, bảo toàn diện mạo riêng của Đạo Ảnh. Lớp ghép tùy chỉnh và code chưa có. Không dùng ảnh toàn thân làm mặt nạ.
2. Kiểm tra lại giathanh/van-hon-ky hiện chuyển sang giathanh/van-hon-van-dao. Mốc main đã đọc là 24f7fe1439e56c870410e9f58561f15fa0e3fed1. Rà cả issue đóng và mở, đọc lại main, trình danh sách theo [AGENTS.md](../../../AGENTS.md) và chờ lệnh đăng nếu chưa được chốt. Không sửa source game từ catalog. Không gắn agent-approved. Không đưa đường dẫn máy vào issue công khai. Codex chưa đăng, đóng hay sửa issue trong đợt này.
3. Nhánh catalog main lúc làm việc chậm hơn origin/main bốn commit. Kiểm tra khác biệt trước khi đồng bộ, nhất là các sheet và README đã chuyển. Giữ nguyên thay đổi riêng trong catalog/2026-12-26/ và research/. Chưa commit, push hay phát hành. Bản dựng cũ và lịch sử có tại [bản bàn giao nhân vật](04-nhan-vat-2248.md).
4. Chạy lại các kiểm tra trong README ImageGen. Log duyệt cục bộ ở [kết quả kiểm tra V3](kiem-tra-2331.txt). Sau khi tích hợp mới kiểm tra localhost:2568, quay clip trong game, so desktop và mobile. Bản xem thử không thay thế kiểm tra trên game.

## Suggested skills

Gọi Skill tool với code-review để kiểm phạm vi, web-game-playtest khi có bản game mới, imagegen khi cần sửa hình, handoff khi bàn giao tiếp.
