# Bàn giao Claude · 26/12/2026 lúc 23 giờ 46

**Bước tiếp theo là chờ chủ dự án chốt danh sách issue.** Có thể bắt đầu B độc lập. A đã có gói ảnh cục bộ, cần đính kèm hoặc phát hành để bên game lấy được. Đọc [quy ước](../../../AGENTS.md) và [cách dùng GitHub](../../../docs/agents/issue-tracker.md). Khi chủ dự án bảo “tạo issues”, đăng các mục đã chốt theo thứ tự phụ thuộc. Không tự gắn `agent-approved`. Chỉ tra cứu source game.

## Trạng thái đã kiểm tra

- Catalog `main` đã đồng bộ đến `8ec87e2`. Đã chuyển cả bản sửa đi trái của người chơi nam từ PR #6 sang [bộ Muse](../../../assets/muse/README.md). 1.501 tệp khớp Git. Các thay đổi V3 vẫn nằm trong thư mục làm việc, chưa commit, push hay phát hành. Giữ riêng `catalog/2026-12-26/` và `research/`. Khi lưu thay đổi cần lấy cả thư mục mới cùng các đường dẫn cũ đã xóa.
- Game [giathanh/van-hon-van-dao](https://github.com/giathanh/van-hon-van-dao) tại `3dc30fd`. Từ `24f7fe1` chỉ đổi phần tải tài nguyên, server thử và tài liệu, kiểm thử liên quan. `scripts/assets.lock` vẫn dùng [v0.1.2-assets](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/releases/tag/v0.1.2-assets). Hai repo đều không có PR mở khi kiểm tra.
- Đã rà 55 issue game cả mở và đóng. Tìm bằng tên cũ với `--search` trả rỗng ngay cả với “Tần Mặc”. Cần tìm thêm bằng tên mới, ví dụ `gh issue list -R giathanh/van-hon-van-dao --state all --search "Tần Mặc"`. Kiểm tra lại ngay trước khi đăng. Chưa tạo, sửa hay đóng issue.
- Catalog #8–11 vẫn mở, cần duyệt riêng tranh truyện, NPC, tách nền và khung UI. #12–13 so sánh với V2, chờ chủ dự án quyết định có kết thúc sau khi chọn V3.

## Thứ tự tích hợp

1. [Nhân vật A–E](../ke-hoach-issue-v3.md). #121–123, #125 và #54 của game đã đóng. A là đợt mới cho Tần Mặc tóc đen. Gói `tmp/tan-mac-v3-32.png.zip` chỉ có trên máy, có thể tạo lại từ [32 PNG](../../../assets/imagegen/sheets/characters/frames/) bằng cách nén phẳng. Giữ khóa Lâm Nghịch. Chưa duyệt chân dung. B thêm ba lựa chọn vào luồng tạo nhân vật hiện chỉ nhận tên, giới tính và binh khí. C đợi B cùng các lớp tóc, mặt, áo tách riêng. D đợi C. E chia theo đợt duyệt.
2. [Thế giới F–M](../ke-hoach-issue-the-gioi-v3.md). Đã loại phần trùng các issue game đang mở. Không đăng lại việc thêm hình vào thẻ #139, icon nông sản #141, tên boss #140, đăng nhập #138, chuyển động #46 hay ánh sáng #45. #66 mô tả truyện, chưa chốt bảng ánh xạ 32 LOC.
3. Sau tích hợp, dùng hướng dẫn `test-server/README.md` của game tại cổng 2568. Cần ảnh trước và sau, clip chạy thật cho chuyển động, kiểm tra máy tính và điện thoại. Lúc bàn giao server chưa chạy.

## Duyệt tại máy

Mở [14 nhân vật](../../../assets/imagegen/sheets/characters/review/index.html), [32 địa điểm](../../../assets/imagegen/world-v3/review/index.html) và [catalog duyệt](../../../catalog/duyet-imagegen.html). Mục 6 dùng tám hình riêng từ `beasts-extra0`, mục 13 ghi rõ chờ duyệt. Đây là mã catalog. Đối chiếu riêng `src/client/monster-tex.ts` khi nhập game. Chỉ thiết kế Tần Mặc tóc đen đã chốt. Rà dáng đi, tay chân, viền, họa tiết lặp và màu hiệu ứng trên nền sáng tối.

Xem [kết quả](../kiem-tra-v3.txt), [cách dựng lại](../../../assets/imagegen/README.md), [prompt nhân vật](../../../catalog/PROMPT-IMAGEGEN-MUSE.md), [prompt thế giới](../../../catalog/PROMPT-MUSE-THE-GIOI.md) và [bản trước](05-the-gioi-2331.md).
