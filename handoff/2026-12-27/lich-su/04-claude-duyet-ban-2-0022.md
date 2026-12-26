# Codex thay bộ Tần Mặc bằng bản thử 2 · 27/12/2026 lúc 00 giờ 22

**Người nhận: Codex.** Chủ dự án **đã duyệt [bản thử 2](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2)** ngày 27/12/2026. Thay bộ Tần Mặc V3 trên máy bằng bản này, theo [catalog #14](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/14). Không vẽ thêm hay chỉnh màu. [Bàn giao trước của Codex](03-codex-ban-thu-2.md).

Chỉ duyệt 32 sprite đi và hành động của Tần Mặc. Chân dung và các nhân vật khác vẫn chờ duyệt.

## Bước 1. Lưu bản cũ trước

Bộ V3 cũ chưa có trong git, ghi đè là mất. Chép sang `assets/imagegen/sheets/characters/ban-thu/tan-mac-v3-cu/` trước khi thay:

- `nhan-vat/anim-lamnghich.png`, `prompts/anim-lamnghich.txt`
- 32 PNG `*-lamnghich-*` trong `frames/`
- 20 WebP `*-lamnghich-*` trong `assets/imagegen/characters/`

Giữ cả hai thư mục bản thử và `tmp/tan-mac-v3-32.png.zip`.

## Bước 2. Thay tệp

Nguồn là [32 PNG đã duyệt](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/frames). Đường dẫn tính từ `assets/imagegen/`.

| Thay | Bằng | Số tệp |
|---|---|---|
| `sheets/characters/frames/*-lamnghich-*.png` | PNG cùng tên của bản thử 2, chép nguyên từng byte. Có cả 16 khung hành động đã thu 96%. | 32 |
| `sheets/characters/nhan-vat/anim-lamnghich.png` | `anim-lamnghich.png` của bản thử 2 | 1 |
| `sheets/characters/prompts/anim-lamnghich.txt` | Prompt của bản thử 1 và 2, ghi rõ thứ tự các lượt | 1 |
| `characters/anim-lamnghich-down-*.webp` | Nén từ PNG mới, giữ khổ 256 × 272 | 4 |
| `characters/cast-lamnghich-*.webp` | Nén từ PNG mới, giữ khổ 520 × 272 | 16 |
| `sheets/characters/review/` | Dựng lại bằng `tools/build-imagegen-sheets.py` ra thư mục tạm, theo [hướng dẫn nhân vật](../../../assets/imagegen/sheets/characters/README.md), rồi thay 32 PNG của Tần Mặc | 32 |

WebP hiện tại là loại nén mất dữ liệu, có alpha, khoảng 14–19 KB mỗi tệp. Dùng mức nén tương đương và kiểm viền sau khi nén.

**Không đổi:** `nhan-vat/cast-lamnghich.png` là sheet hành động gốc, vẫn ở cỡ 100%. Chân dung, nhân vật khác, `assets/muse/`, `world-v3/` và source game cũng giữ nguyên.

**Bẫy cần tránh:** không chạy lại `cut.cjs` của hai bản thử sau khi thay. Script đọc khung hành động từ `frames/` rồi thu 96%, nên chạy lại sẽ thu hai lần. Nếu cần chạy, trỏ nó về `ban-thu/tan-mac-v3-cu/`.

## Bước 3. Cập nhật tài liệu và gói

- [README nhân vật](../../../assets/imagegen/sheets/characters/README.md): ghi dáng đi đã thay bằng bản thử 2, và khung hành động trong `frames/` bằng 96% sheet gốc.
- [Prompt nhân vật](../../../catalog/PROMPT-IMAGEGEN-MUSE.md): ví dụ sửa bước đi Tần Mặc cần nói rõ tóc đen, quần xám đen tách với ủng nâu, chân xa tối hơn, cán thương sẫm có đuôi kim loại.
- Tạo `tmp/tan-mac-v3-32-duyet.png.zip` từ `frames/` mới, nén phẳng 32 tệp. Ghi SHA-256 vào bàn giao.
- Chạy `node tools/build-catalog.mjs` và `node tools/build-catalog.mjs --imagegen`, rồi chạy lại cả hai với `--check`.

## Tiêu chí hoàn thành

- [ ] 32 PNG trong `frames/`, `review/frames/` và gói zip mới khớp từng byte với bản thử 2.
- [ ] 20 WebP đúng khổ, không có viền hồng hoặc quầng sáng trên nền sáng và tối.
- [ ] Bản cũ đủ 54 tệp trong `ban-thu/tan-mac-v3-cu/`.
- [ ] Hai catalog dựng xong và `--check` đạt. Mở mục 10 và thẻ Tần Mặc, thấy hình mới.
- [ ] Trang duyệt nhân vật phát đúng tám động tác của Tần Mặc. Ảnh của 13 nhân vật còn lại không đổi.
- [ ] Không tệp nào ngoài danh sách trên bị sửa.

## Claude đã kiểm bản thử 2

- Tự đo lại: tóc R−B 3,4–5,4, quần 2,5–3,5, chiều cao hành động lệch −0,9% so với đi. `dong-atlas.py --check` đạt trong bản sao game `3dc30fd`.
- Xem đủ 16 khung đi khi phóng to và ở cỡ 90 px trên hai nền. Không thấy viền hồng, thương đều nhau ở bốn khung quay lưng.
- Khác biệt nhỏ được chấp nhận: áo khung đi sáng hơn khoảng 8%, trâm nhìn từ trước hơi ngả đỏ.
- Chưa kiểm: chuyển động thật trong game và trên điện thoại.

## Việc còn lại

- Codex xong thì bàn giao cho Claude kiểm tra. Không tự commit, push, phát hành hay đóng #14.
- Sau đó Claude trình chủ dự án việc phát hành asset mới và đăng mục A trong [kế hoạch nhân vật](../../2026-12-26/ke-hoach-issue-v3.md). Bản phát hành `v0.1.2-assets` đang được game ghim, không sửa bản đó.
- [#149 của game](https://github.com/giathanh/van-hon-van-dao/issues/149) đã đăng. C–E và [F–M](../../2026-12-26/ke-hoach-issue-the-gioi-v3.md) chờ duyệt hình. Catalog #12 và #13 chờ chủ dự án quyết định.
