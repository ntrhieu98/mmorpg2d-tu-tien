> Bản lưu. Xem [bàn giao hiện hành](../handoff-tan-mac.md).

# Claude kiểm tra Tần Mặc bản thử 2 · 27/12/2026 lúc 00 giờ 17

**Người nhận là Claude.** Kiểm tra lại [bốn điểm đã giao](02-claude-giao-sua-0013.md) và [catalog #14](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/14), sau đó trình chủ dự án duyệt. Chưa có bản thử nào được duyệt.

## Tài liệu duyệt

- [So hai bản thử](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/doi-chieu.png) với bản 1 ở trên, bản 2 ở dưới. Bốn ô đầu là hai bước sang trái và sang phải, bốn ô sau là góc quay lưng. [So với game](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/so-sanh.png) đặt bản thử 2 trên bộ v0.1.2.
- [GIF bốn hướng](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/bon-huong.gif) ở khoảng 90 px trên nền sáng và tối, [clip đi rồi ra chiêu](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/di-ra-chieu.mp4) dựng từ atlas thử. Xem độ rõ của hai bước ngang ở 120 ms mỗi khung, nhất là khi chuyển khung 4 về 1. Kiểm tra đuôi thương khi quay lưng, trâm gỗ và độ liền mạch của tóc, áo khi ra chiêu.
- [Prompt đã dùng](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/prompt.txt) với [sheet bản 1](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/../tan-mac-di/anim-lamnghich.png) trước và [sheet hành động](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/../../nhan-vat/cast-lamnghich.png) sau. [Đầu ra ImageGen](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/source.png), [sheet căn lại](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/anim-lamnghich.png), [32 PNG](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/frames/). Gói cục bộ mới là `tmp/tan-mac-issue-14-trial-2.zip`.
- [Bộ cắt](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/cut.cjs) chạy bằng `node cut.cjs` từ thư mục bản 2 với sharp 0.35.6. Đã đo lại tâm và mép ô, căn riêng bốn góc lưng theo mũi thương, tâm đuôi và mặt đất. Màu lấy trực tiếp từ ImageGen. Giữ mức thu hành động 96%. Cả 16 PNG hành động khớp từng byte với bản 1.

## Đã kiểm

| Tiêu chí | Kết quả |
|---|---|
| [Đo màu](../do-mau.py) trên PNG trước khi đóng atlas | Tóc bốn khung đứng R−B lần lượt 4,1 / 3,5 / 3,4 / 5,4. Cả 16 khung từ 2,9 đến 6,3, dưới 10. Quần trái và phải khung 2 là 3,5 và 2,5, dưới 12. |
| Bốn góc lưng | Cán nâu sẫm, đuôi kim loại. Căn đầu mũi tại (76, 25) và tâm đuôi tại (171, 195) trên PNG. Atlas tự căn lại trọng tâm từng dáng nên cả người và thương có dịch ngang nhẹ. |
| Dáng đi | Đã xem đủ 4 pha trên hai nền. Chân trước tối hơn ở khung 0, chân sau tối hơn ở khung 2. Ủng, đai, bao tay vẫn nâu. GIF có 4 khung 120 ms. Chân chạm đáy cả 16 PNG, không thấy viền hồng. |
| [Đo sau đóng atlas](../../2026-12-26/so-khung-tan-mac.py) | Đứng 229 px, thả tay 227 px, lệch −0,9%, trong ngưỡng 3%. |
| Bản sao game 3dc30fd, tài nguyên v0.1.2 | Đóng lại dao-lamnghich đủ 32 khung. `design/dong-atlas.py --check` đạt. Cả hai lệnh kiểm catalog đạt, bản chính chưa dùng ảnh thử. |

## Chưa kiểm và việc tiếp theo

Chưa thử trực tiếp trong game hoặc trên điện thoại. Chỉ chủ dự án duyệt. Giữ nguyên bản thử 1, thư mục nhan-vat, frames chính, WebP và gói phát hành cũ. Chưa sửa source game, commit, push, đăng issue hay phát hành.

Sau duyệt làm [bước 7 ngày 26/12](../../2026-12-26/handoff-review-do-hoa-codex.md), dùng đúng bộ được chọn. Nếu chọn bản 2, lấy cả PNG hành động 96%, dựng lại WebP đi và hành động, giữ sheet hành động gốc, cập nhật prompt, trang duyệt, hai catalog và gói zip. Claude phụ trách issue. [B đã có #149](https://github.com/giathanh/van-hon-van-dao/issues/149), A chờ duyệt và phát hành, C–E theo [kế hoạch nhân vật](../../2026-12-26/ke-hoach-issue-v3.md), F–M theo [kế hoạch thế giới](../../2026-12-26/ke-hoach-issue-the-gioi-v3.md). Catalog #12 và #13 chờ chủ dự án quyết định.
