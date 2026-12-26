# Sửa 13 nhân vật V3 trước khi duyệt · 27/12/2026 lúc 00 giờ 52

**Người nhận: Codex.** Sửa theo [catalog #17](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/17). Issue ghi lỗi của từng nhân vật và tiêu chí hoàn thành. Bản này chỉ ghi cách làm. [Bàn giao trước](06-tan-mac-phat-hanh-0032.md).

## Ảnh minh họa

Các ảnh nằm trong `assets/imagegen/sheets/characters/ban-thu/kiem-13-nhan-vat/`, chỉ có trên máy vì hình chưa duyệt:

- [Thước cỡ người](../../../assets/imagegen/sheets/characters/ban-thu/kiem-13-nhan-vat/thuoc.png): khung đi bên trái, khung hành động bên phải, mỗi vạch 5 px tính từ chân.
- Bước chân [nhóm 1](../../../assets/imagegen/sheets/characters/ban-thu/kiem-13-nhan-vat/chan-1.png) và [nhóm 2](../../../assets/imagegen/sheets/characters/ban-thu/kiem-13-nhan-vat/chan-2.png): từng cặp khung 0 và 2 của hàng xuống, trái, phải, lên.
- `<mã>.png`: đủ khung của từng nhân vật.

## Thứ tự làm

Xong mỗi đợt thì giao Claude kiểm, không cần chờ đủ ba đợt.

**Đợt 1. Cỡ người, 5 nhân vật**

| Mã | Việc | Tỉ lệ khung hành động để thử đầu tiên |
|---|---|---|
| `langhau` | Chỉ đổi tỉ lệ | 92% |
| `chudat` | Chỉ đổi tỉ lệ | 96% |
| `diepv` | Cắt lại từ sheet gốc ở cỡ lớn hơn | 112% |
| `thacsen` | Đổi tỉ lệ. Thêm râu cho 16 khung đi, áo choàng cho 16 khung hành động | 90% |
| `uyennhi` | Vẽ lại sheet hành động, dùng sheet đi làm chuẩn dáng người | Theo hình mới |

Đo lại sau khi đóng atlas, không đo trên PNG: game tự đổi tỉ lệ khung đi ở bước đó. Nếu mắt đã khớp mà đầu hoặc vai vẫn to hơn hẳn, nhất là `langhau`, thì ghi lại để chủ dự án chọn có vẽ lại không.

**Đợt 2. Bước chân, cả 13 nhân vật.** Làm thử `namcung` trước vì chỉ có lỗi bước chân. Đạt rồi mới áp dụng cho người khác.

**Đợt 3. Chi tiết:** `donthien`, `thienco`, `liumy`, `charf`.

**Áo Tịch Dao đổi sang tím thẫm.** Chủ dự án đã chốt ngày 27/12/2026, đúng với truyện.

- Áp dụng cho cả sheet đi, sheet hành động và sáu chân dung, để ba bộ cùng một màu. Sửa bước chân và giày trước, đổi màu sau cùng.
- Dùng mặt nạ vùng áo và đổi màu bằng script, không vẽ lại. Đổi hue sang 270–275°, giữ nguyên độ đậm và độ sáng. Màu trung bình của áo trên sprite khoảng RGB 58, 38, 72. Hiện tại hue là 255–260°.
- Giữ nguyên tóc bạc, chỉ bạc, đai, đàn, ngọc trai đen và da.
- Không ngả sang hồng tím. Bước đóng atlas của game coi tím ở sát viền là nền hồng còn sót và làm tối đi. Claude đã thử hue 270–275° trên ba khung: viền tối thêm một chút, không mất nét. Vẫn phải xem lại sau khi đóng atlas.
- Prompt của bản thử thay `midnight violet and navy clothing` bằng `deep violet purple robe with silver embroidery, no navy`. Chỉ sửa ba prompt gốc của `liumy` khi hình được duyệt.

## Nơi lưu

Lưu vào `ban-thu/13-nhan-vat/<mã>/`, cùng cấu trúc với `ban-thu/tan-mac-di-2/`, kèm prompt đã dùng, ảnh trước và sau, GIF bốn hướng.

**Không ghi đè:** `nhan-vat/`, `frames/`, `review/`, WebP trong `assets/imagegen/characters/`, `assets/muse/`, `world-v3/`, bộ Tần Mặc và các bản thử cũ. Không commit hình chưa duyệt, kể cả bằng `git add -f`.

## Cách kiểm

1. Tạo bản sao của `review/frames/` ở thư mục tạm, rồi chép đè khung mới lên bản sao đó.
2. Chép các khung vào `public/assets/` của một bản sao game và chạy `design/dong-atlas.py dao-<mã>`, sau đó `design/dong-atlas.py --check`.
3. Chạy [kiem-nhan-vat.py](../kiem-nhan-vat.py), tham số ghi ở đầu file. Số in ra là phần vùng chân đổi giữa khung 0 và 2. Số này chỉ đo độ khác nhau nên vẫn phải nhìn ảnh để chắc hai chân đã đổi.

## Prompt đề xuất

Bước chân. Ảnh 1 là sheet đi của nhân vật:

~~~text
Edit image 1, a 4 by 4 pixel art walking sprite sheet. Keep the exact grid, all 16 poses, facing directions, body size, face, hair, costume, weapon, colors, spacing and flat #FF00FF background. Make ONLY this correction:
LEGS, rows 2 and 3, columns 1 and 3 only: make the two strides read as opposite legs. The leg FARTHER from the viewer, clothing and footwear, is clearly darker, as if in shadow. The NEARER leg keeps the normal lighter color and overlaps the far leg. Column 1: the nearer leg is the TRAILING leg and the darker far leg reaches forward. Column 3: the nearer leg reaches FORWARD and the darker far leg trails. Swing the arms opposite to the legs.
Change nothing else. No text, grid lines, shadows on the ground, glow or effects. Do not crop any weapon, hair or footwear.
~~~

Với `uyennhi`, `langhau`, `liumy` thêm câu dưới. Với `namcung` chỉ thêm câu này cho hàng 1. Với `thanhthuy` thêm cho hàng 1 và 4. Với `tuyetvu`, `char`, `charf` chỉ thêm cho hàng 4:

~~~text
Rows 1 and 4, columns 1 and 3: opposite feet step forward, left foot in column 1 and right foot in column 3, with equal stride width. Columns 2 and 4 stay as they are.
~~~

Hành động của Tiêu Chiêu Nguyệt. Ảnh 1 là sheet hành động cũ, ảnh 2 là sheet đi:

~~~text
Redraw image 1, a 4 by 4 pixel art action sheet, keeping its grid, all 16 poses and flat #FF00FF background. The character must be the SAME PERSON with the SAME BODY as image 2: small and youthful, same large head, same short body and legs, same head to body ratio, same face, braid, feathers, green robe, trousers and boots. Image 1 is the pose reference only; do not copy its tall slender body. Standing height in every cell equals the standing height of image 2. No text, grid lines, ground shadow, glow or effects. Do not crop the flute, fishing rod, hair or footwear.
~~~

Hạ Hầu Trấn, sheet đi rồi sheet hành động:

~~~text
Edit image 1. Keep everything the same except the face: add the short trimmed gray beard of image 2 in every cell where the face is visible. Change nothing else.
~~~

~~~text
Edit image 1. Keep all 16 poses, body, face, armor and blade the same. Add the black cape with gold lined edges of image 2, hanging from the shoulders behind the body and following each pose. Change nothing else.
~~~

## Đã kiểm và chưa kiểm

- Đã đóng atlas 11 Đạo Ảnh, `--check` đạt. Đã xem đủ khung của cả 13 nhân vật.
- Độ cao mắt đọc bằng mắt trên thước, sai số khoảng 2%.
- Chưa kiểm chân dung, chuyển động trong game thật và trên điện thoại. Chưa đóng atlas hai người chơi, nên chưa biết game có tự xóa đốm hồng của `charf` không.

## Chờ chủ dự án

- Duyệt [chân dung và nhân vật](../../../assets/imagegen/sheets/characters/review/index.html), và bộ thế giới. C–E theo [kế hoạch nhân vật](../../2026-12-26/ke-hoach-issue-v3.md), F–M theo [kế hoạch thế giới](../../2026-12-26/ke-hoach-issue-the-gioi-v3.md).
- Có đóng catalog #12 và #13 không.

## Mang sang từ bản trước

- Tần Mặc V3 đã phát hành trong [v0.1.3-assets](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/releases/tag/v0.1.3-assets), không tải đè. Bên game làm [#150](https://github.com/giathanh/van-hon-van-dao/issues/150) và [#149](https://github.com/giathanh/van-hon-van-dao/issues/149). Kiểm chuyển động và điện thoại làm trong #150.
- Không chạy lại hai script `cut.cjs` của Tần Mặc: khung hành động đã thu 96%, chạy lại sẽ thu hai lần.
- Hình chưa duyệt đã sao lưu ở repo riêng tư, bản `drafts-2026-12-27`. Bản đó chưa có thư mục `kiem-13-nhan-vat/`.
