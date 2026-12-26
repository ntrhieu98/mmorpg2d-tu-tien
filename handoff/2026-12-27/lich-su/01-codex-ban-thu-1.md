> Bản lưu. Xem [bàn giao hiện hành](../handoff-tan-mac.md).

# Claude kiểm tra bản thử Tần Mặc · 27/12/2026

[Bàn giao trước](../../2026-12-26/handoff-review-do-hoa-codex.md) · [Catalog #14](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/14)

**Chờ chủ dự án duyệt.** Claude kiểm tra lại hình và trình chủ dự án. Không phát hành hay thay bộ V3 trước khi duyệt. Gói cũ `tmp/tan-mac-v3-32.png.zip` vẫn chứa dáng đi cũ.

## Xem trước

- [Clip đi rồi ra chiêu](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/di-ra-chieu.mp4) dựng trực tiếp từ atlas thử. Hàng dưới là bốn hướng ở khoảng 90 px, mỗi khung 120 ms. [GIF lặp](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/bon-huong.gif) theo thứ tự trước, trái, sau, phải trên hai nền.
- [Ảnh so sánh](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/so-sanh.png) có hàng trên là bản thử và hàng dưới là bộ game v0.1.2. So thêm với [V3 trước khi sửa](../../2026-12-26/tan-mac-v3-so-sanh.png).
- [Sheet 4 × 4 nền hồng](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/anim-lamnghich.png), [32 PNG thử](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/frames/) và [prompt ba lượt](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/prompt.txt). Chỉ vẽ lại phần đi. Lượt đầu dùng cast rồi anim theo bàn giao, hai lượt sau sửa ảnh của lượt trước.
- Trong thư mục thử, `source.png` là đầu ra ImageGen cuối. Chạy `node cut.cjs` tại đó với sharp 0.35.6 để tách 16 ảnh đi 256 × 272, ghép lại sheet có lề đều và thu 16 ảnh hành động gốc cùng tỉ lệ 96% trên khung 520 × 272. Không dùng sheet nền hồng để cắt lại nếu đã có PNG.

## Đã kiểm

- Trên bản sao game 3dc30fd, tải theo scripts/assets.lock, SHA-256 khớp v0.1.2-assets. Build server đạt. Chép 32 PNG thử vào public/assets, đóng dao-lamnghich. `python3 design/dong-atlas.py --check` không có mục dưới 95 hoặc khung trôi.
- [Script so khung](../../2026-12-26/so-khung-tan-mac.py) đo đứng và thả tay sau đóng atlas. Khung đi mới 228 px. Hành động gốc 245 px (+7,5%), thử 228/245 ra 220 px (−3,5%), chốt bản thử 96% ra 227 px (−0,4%). Ngưỡng 3% đạt cho cặp này.
- Cả 16 ảnh đi có pixel chân ở hàng 271, không chạm mép trên hoặc hai bên. Không thấy viền hồng trên hai nền. Đã xem lần lượt bốn pha mỗi hướng. Dáng ngang đổi tay và tà áo rõ hơn đổi chân, cần người duyệt xem kỹ nhịp nối 4 về 1 và độ dài tóc khi quay lưng.
- Clip là bản xem từ atlas, chưa chạy nhân vật trên bản đồ thật hay kiểm tra thiết bị. Chưa sửa source game, ảnh chính, WebP, trang duyệt hay gói cũ. Chưa commit, push, phát hành hoặc thay đổi issue.

## Sau duyệt

Thực hiện bước 7 trong bàn giao trước. Nhớ lấy cả 16 PNG hành động đã thu trong bản thử. Xem lại việc dựng WebP hành động tương ứng. Giữ sheet hành động gốc. Claude phụ trách issue. Theo bàn giao trước B đã có #149, A chờ duyệt và phát hành, C–M vẫn theo kế hoạch trước.
