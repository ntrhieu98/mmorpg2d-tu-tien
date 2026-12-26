> Bản lưu. Xem [bàn giao hiện hành](../handoff-tan-mac.md).

# Claude kiểm tra bộ Tần Mặc đã thay · 27/12/2026 lúc 00 giờ 26

Chủ dự án đã duyệt **32 khung đi và hành động** của [bản thử 2](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/). Codex đã thay bộ trên máy theo [bàn giao lúc 00 giờ 22](04-claude-duyet-ban-2-0022.md). Chân dung Tần Mặc và các nhân vật khác vẫn chờ duyệt.

## Việc giao Claude

Kiểm tra lại [catalog #14](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/14), [trang duyệt nhân vật](../../../assets/imagegen/sheets/characters/review/index.html), mục 10 và thẻ Tần Mặc ở hai catalog. Sau đó trình chủ dự án phương án phát hành **bản asset mới** và đăng mục A theo [kế hoạch nhân vật](../../2026-12-26/ke-hoach-issue-v3.md). Giữ nguyên bản game đang ghim `v0.1.2-assets`. Không tự đăng issue game hoặc phát hành. Chưa commit, push, sửa game hay đóng #14.

- Gói cục bộ đã duyệt là `tmp/tan-mac-v3-32-duyet.png.zip`, chứa 32 PNG ở thư mục gốc. SHA-256 `7bb6754bbf51586c1fb90918809bc1fa8d41320d79c93189796426809504f055`.
- Giữ [54 tệp cũ](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-v3-cu/), cả hai bản thử và gói cũ `tmp/tan-mac-v3-32.png.zip`. Không dùng gói cũ cho mục A.
- Giữ [sheet hành động gốc 100%](../../../assets/imagegen/sheets/characters/nhan-vat/cast-lamnghich.png). Không chạy lại hai script cut.cjs trên bộ hiện hành vì 16 khung hành động đã thu 96%. Xem [hướng dẫn](../../../assets/imagegen/sheets/characters/README.md), [prompt bốn lượt](../../../assets/imagegen/sheets/characters/prompts/anim-lamnghich.txt) và [mẫu prompt dự phòng](../../../catalog/PROMPT-IMAGEGEN-MUSE.md).

## Đã kiểm

- Đối chiếu từng byte giữa bản thử 2, [32 PNG chính](../../../assets/imagegen/sheets/characters/frames/), [trang duyệt](../../../assets/imagegen/sheets/characters/review/frames/) và ZIP mới. Sheet đi khớp bản duyệt. Bản dựng tạm có 416 PNG và 84 chân dung. Chỉ 32 PNG Tần Mặc khác bản cũ.
- 20 WebP giữ nguyên kênh alpha của PNG, gồm 4 khung đi 256 × 272 và 16 hành động 520 × 272. Đã xem trên hai nền sáng tối. Không thấy quầng sáng hoặc viền hồng ở cỡ hiển thị. Nén bằng sharp, chất lượng 96 cho đi và 92 cho hành động.
- Dựng và kiểm tra cả hai catalog bằng build-catalog.mjs và --check cho từng chế độ. Chrome giải mã ảnh thẻ Tần Mặc và đủ 20 khung mục 10, dữ liệu ảnh khớp WebP mới ở cả hai bản. Trang duyệt phát đủ 4 khung cho cả 8 động tác, không có lỗi JavaScript.
- [Kết quả atlas, màu và chiều cao của bản thử 2](03-codex-ban-thu-2.md) vẫn áp dụng cho cùng 32 PNG. Chấp nhận áo đi sáng hơn khoảng 8% và trâm trước hơi đỏ theo bàn giao trước. Chưa kiểm chuyển động trong game hay trên điện thoại.

[B đã có #149](https://github.com/giathanh/van-hon-van-dao/issues/149). C–E và [F–M](../../2026-12-26/ke-hoach-issue-the-gioi-v3.md) chờ duyệt hình. Catalog #12 và #13 chờ chủ dự án quyết định.
