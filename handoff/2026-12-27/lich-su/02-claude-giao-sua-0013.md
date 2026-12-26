# Codex sửa bốn điểm ở dáng đi Tần Mặc · 27/12/2026 lúc 00 giờ 13

**Người nhận: Codex.** Sửa bản thử 1 bằng ImageGen, theo [catalog #14](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/14). Chủ dự án đã xem nhận xét và yêu cầu sửa thêm một lượt, chưa duyệt bản nào. [Bàn giao trước của Codex](01-codex-ban-thu-1.md).

Bản thử 1 đã đạt trâm gỗ, đuôi ngựa cao, chiều cao và hướng trái phải. **Giữ nguyên những phần đó, chỉ sửa bốn điểm dưới đây**, không vẽ lại từ đầu.

## Bốn điểm cần sửa

[Ảnh minh họa](../diem-can-sua.png): hàng 1 là khung bước 0 và 2 sang trái, rồi 0 và 2 sang phải. Hàng 2 là bốn khung quay lưng. Hàng 3 là khung hành động dùng làm chuẩn.

| # | Khung | Hiện tại | Cần đạt |
|---|---|---|---|
| 1. Màu tóc | Cả 16 | Nâu. Độ ngả nâu R−B đo được 21–23. | Đen ánh than như khung hành động, có R−B 6–9. Mục tiêu R−B không quá 10. |
| 2. Cán thương | 4 khung quay lưng | Cán nâu, không có đuôi kim loại. Đuôi cán dừng ở hông, hông, eo, rồi dưới hông. | Cán sẫm, đuôi bịt kim loại sáng như khung hành động. Cùng độ dài, góc và vị trí trên lưng ở cả bốn khung. |
| 3. Đổi chân | Khung 0 và 2, hàng sang trái và sang phải | Tay và tà áo đã đổi, nhưng hai chân cùng màu, cùng độ sáng nên trông như một chân luôn ở trước. | Chân xa người xem tối hơn rõ rệt cả quần lẫn ủng. Khung 0 chân gần ở sau, khung 2 chân gần ở trước. Nhìn ra ở cỡ 90 px. |
| 4. Màu quần | Cả 16 | Nâu, cùng tông với ủng. R−B đo được 25–27. | Xám đen như khung hành động, có R−B khoảng 9. Mục tiêu R−B không quá 12. Ủng, đai và bao tay vẫn màu nâu. |

## Cách làm

1. Đính kèm theo thứ tự: [sheet bản thử 1](../../../assets/imagegen/sheets/characters/ban-thu/tan-mac-di/anim-lamnghich.png) để sửa, rồi [sheet hành động](../../../assets/imagegen/sheets/characters/nhan-vat/cast-lamnghich.png) để lấy màu tóc, màu quần và cán thương. Dùng prompt bên dưới.
2. Lưu vào thư mục mới `assets/imagegen/sheets/characters/ban-thu/tan-mac-di-2/`, cùng cấu trúc với bản thử 1, kèm prompt. **Không ghi đè** `ban-thu/tan-mac-di/`, `nhan-vat/`, `frames/` hay WebP đang dùng.
3. `cut.cjs` của bản thử 1 ghi cứng tâm đai lưng và mép ô theo ảnh cũ. Ảnh mới lệch vị trí thì đo lại trước khi cắt.
4. Nếu ImageGen sửa được chân và thương nhưng tóc hoặc quần vẫn nâu, có thể chỉnh màu riêng hai vùng đó bằng script. Phải dùng mặt nạ từng vùng, vì đai, bao tay và ủng phải giữ màu nâu.
5. Đo lại màu tóc và quần bằng [do-mau.py](../do-mau.py) (vùng đo quần đặt theo tư thế bản thử 1, tư thế lệch thì chỉnh lại khung đo) và chiều cao bằng [so-khung-tan-mac.py](../../2026-12-26/so-khung-tan-mac.py) sau khi đóng atlas trong bản sao của game. Khung hành động đang thu 96%, chỉ đổi tỉ lệ nếu lệch quá 3%.
6. Dựng lại ảnh so sánh, GIF bốn hướng và clip đi rồi ra chiêu.

## Prompt đề xuất

~~~text
Edit image 1, a 4 by 4 pixel art walking sprite sheet. Keep the exact grid, all 16 poses, facing directions, body size, faces, high ponytail shape and length, wooden hairpin, robe, spacing and flat #FF00FF background. Image 2 is the color and spear reference only; do not copy its poses. Make ONLY these four corrections:
1. HAIR, all 16 cells: recolor the brown hair to the INK BLACK of image 2, near-black base with cool neutral charcoal highlights. No brown, no warm tint. Do not change the hair shape, skin, belt, bracers or boots.
2. SPEAR SHAFT, bottom row, all 4 back views: replace the light brown stick with the dark shaft of image 2, ending in a pale metal butt cap. The spear is one rigid object: identical length, angle and position across the back in all four cells, running from the blade above his left shoulder to the metal cap just below his right hip. Hands and sleeves may overlap it but never shorten it.
3. LEGS, rows 2 and 3, columns 1 and 3 only: make the two strides read as opposite legs. The leg FARTHER from the viewer, trousers and boot, is clearly darker, as if in shadow. The NEARER leg keeps the normal lighter color and overlaps the far leg at the thigh. Column 1: the nearer leg is the TRAILING leg and the darker far leg reaches forward. Column 3: the nearer leg reaches FORWARD and the darker far leg trails. Keep the arm swing and robe as they are.
4. TROUSERS, all 16 cells: recolor the brown trousers to the dark CHARCOAL GRAY of image 2, neutral, no brown tint. Keep folds and shape. Boots, belt and bracers stay leather brown, so trousers and boots are clearly different colors. The darker far leg from correction 3 is a darker shade of this same charcoal and of the same brown boot.
Change nothing else. No text, grid lines, shadows on the ground, glow or effects. Do not crop any spear tip, hair or boot.
~~~

## Tiêu chí hoàn thành

- [ ] Script đo màu tóc cho R−B không quá 10 ở bốn khung đi. Đặt cạnh khung hành động trên nền sáng và tối, tóc trông cùng màu.
- [ ] Script đo màu quần cho R−B không quá 12 ở hai khung đi ngang. Quần xám đen tách rõ với ủng nâu ở cả bốn hướng.
- [ ] Bốn khung quay lưng có cán sẫm, đuôi kim loại, cùng độ dài và góc. Phát lặp thì thương không co giãn.
- [ ] Phát hàng ngang ở 120 ms, cỡ khoảng 90 px: thấy rõ hai chân thay nhau bước lên.
- [ ] Những phần đã đạt không bị đổi: trâm, dáng tóc, áo, hướng nhìn. Chiều cao lệch không quá 3%.
- [ ] Đủ các tiêu chí còn lại của #14, `dong-atlas.py --check` đạt.

## Đã kiểm và chưa kiểm

- Claude đã đo màu tóc trên 4 khung đi và 3 khung hành động, đo màu quần trên 3 khung đi ngang và 1 khung hành động, xem phóng to 8 khung có lỗi. Chiều cao lệch −0,4% và kết quả atlas là số Codex đo, Claude chưa đo lại.
- Claude chưa xem clip và GIF. Chưa ai thử trong game hay trên điện thoại.
- Chủ dự án đã đồng ý thêm điểm 4, sửa màu quần, trong cùng lượt này.

## Việc còn lại sau khi duyệt

- Làm bước 7 trong [bàn giao ngày 26/12](../../2026-12-26/handoff-review-do-hoa-codex.md): thay sheet, `frames/`, WebP, prompt, trang duyệt và tạo lại gói zip. Lấy cả 16 PNG hành động đã thu 96%, dựng lại WebP hành động tương ứng, giữ nguyên sheet hành động gốc.
- Claude lo phần issue: [#149 của game](https://github.com/giathanh/van-hon-van-dao/issues/149) đã đăng. Mục A chờ duyệt hình và phát hành. C–M theo kế hoạch ngày 26/12.
- Bộ V3 và các bản thử chưa commit. Không tự commit, push hay phát hành.

Codex xong thì viết bàn giao cho Claude kiểm tra, theo mục "Tự động bàn giao" trong [AGENTS.md](../../../AGENTS.md).
