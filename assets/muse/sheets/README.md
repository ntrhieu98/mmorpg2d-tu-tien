# Sheet gốc Muse đã đạt (26/12/2026)

> [Bộ ImageGen](../../imagegen/sheets/characters/README.md) lưu riêng. Mẫu Tần Mặc V3 được ưu tiên cho lần tích hợp tiếp theo.

Bản phát hành `v0.1.2-assets` có mọi sheet trong `nhan-vat/` và 8 NPC cắt từ `npc/`. Trong bản đó, `anim-tuyetvu` thu còn 90% vì script cắt của game chỉ nhận người cao tối đa 400 px.

Chỉ giữ file đã kiểm. `raw/muse/` (không lưu vào git) chỉ còn những bản gốc khác với bản ở đây, và hai bảng tách lớp `lop-*`.

| Thư mục | Có gì | Lưu ý khi dùng |
|---|---|---|
| `nhan-vat/` | 26 sheet 4×4: `anim-*` của 14 nhân vật, `cast-*` của 12 Đạo Ảnh | `design/cat-sprite.py` của game cắt được đủ 16 khung mỗi sheet. Riêng `liumy` phải bỏ khỏi `PURPLE` trong script đó, nếu không tóc bạc bị dính màu hồng |
| `chan-dung/` | 14 bảng 3×2, nền magenta | Trên: bình thản, vui, ngạc nhiên. Dưới: buồn, giận, ngộ đạo. `design/chan-dung.py` hiện chưa tách nền magenta và chưa thêm nền trời, hào quang |
| `trang-bi/` | 16 món, mỗi món 4 hướng | Trên trái: trước; trên phải: quay trái; dưới trái: quay phải; dưới phải: sau |
| `npc/` | `npc-phu-*`: 36 NPC phụ, mỗi sheet 3×3. `npc-co-ten-01`: Phó Viêm, Thạch Trấn Nhạc, Trình Dĩ, Diêu Quang, Mặc Vô Cực | Một dáng đứng. 14 NPC phụ đã dùng cho quần chúng trong `data/crowds.json`, tên ảnh là `npc-phu-<sheet>-<ô>` |
| `icon/` | 35 icon | Nền magenta, cần cắt ô |
| `map/` | 32 tranh vùng, mỗi sheet 4×2 | Tranh minh họa, không phải tile: không ghép thành map đi lại được |
| `am-thanh/` | 3 nhạc nền, 7 hiệu ứng | Mới kiểm độ dài và mức âm, chưa nghe duyệt |

Đã sửa bằng code so với bản Muse:

- `anim` của `diepv`, `thacsen`, `liumy`, `thienco`, `donthien2`: ghép dáng khép chân vào cột 2 và 4 của hai hàng quay ngang.
- `anim-lamnghich`: sửa hai hàng quay ngang để đổi chân.
- Hàng trước và sau của `lamnghich`, `diepv`, `chudat2`, `thacsen`, `thienco`, `donthien2`, hàng trước của `tuyetvu`, `charf`: thay bằng bản Muse vẽ lại (`raw/muse/thang-*.png`), thu về cùng cỡ với hàng quay ngang. Trong đó `diepv` xóa một đầu vỏ kiếm thừa, `donthien2` đổi tay về màu xám và áo về màu đen, `charf` lật chân ở khung 4.
- `anim-char`: bóp ngang 3% hai khung bước rộng cho vừa khung thời trang 178 px của game; lật ngang khung 3 và 4 của hàng đi sang trái vì hai khung này quay sang phải.
- `cast-thacsen`: dời một khung đánh sang trái 8 px vì chạm khung bên cạnh.
- `chan-dung/`: thay ô ngộ đạo bằng bản không hào quang.
