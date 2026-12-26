# Bàn giao Codex · 26/12/2026 lúc 23 giờ 57

## Việc cần làm

**Vẽ lại sheet đi và 16 sprite đi của Tần Mặc V3 bằng ImageGen**, theo [issue #14 của catalog](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/14). Chủ dự án giao Codex vẽ, Claude không vẽ. Không vẽ lại sheet hành động, chân dung hay nhân vật khác.

Lý do: khung đi và khung hành động trông như hai người khác nhau. Chủ dự án đã chọn khung hành động làm chuẩn. Xem [ảnh so sánh](tan-mac-v3-so-sanh.png), hàng trên là V3, hàng dưới là hình đang có trong game. Ba ô đầu là đi, bốn ô sau là hành động.

| | Khung đi V3 | Khung hành động V3, lấy làm chuẩn |
|---|---|---|
| Tóc | Dài tới eo, trâm đỏ, nhìn trước và sau thấy tóc xõa | Đuôi ngựa buộc cao, ngắn hơn, trâm gỗ |
| Áo | Xám ngả be | Xám xanh |
| Chiều cao khi đứng, sau khi đóng atlas | 227 px | 245 px, cao hơn 7,9% |

Prompt cũ yêu cầu tóc dài tới eo ở cả hai sheet. Lần này theo độ dài tóc **thực tế** của khung hành động.

## Các bước

1. Đính kèm theo thứ tự: [sheet hành động](../../assets/imagegen/sheets/characters/nhan-vat/cast-lamnghich.png) để giữ nhận dạng, rồi [sheet đi hiện tại](../../assets/imagegen/sheets/characters/nhan-vat/anim-lamnghich.png) chỉ để lấy hướng và tư thế. Dùng prompt bên dưới.
2. Lưu sheet mới, prompt và sprite vào thư mục riêng `assets/imagegen/sheets/characters/ban-thu/tan-mac-di/`. **Không ghi đè** `nhan-vat/`, `frames/` hay WebP trong `assets/imagegen/characters/` trước khi chủ dự án duyệt.
3. Tách nền, cắt 16 PNG cùng khổ, chân sát mép dưới, giữ tên `anim-lamnghich-<down|left|right|up>-<0..3>.png`. Bộ hiện tại dùng khổ 256 × 272.
4. Kiểm trong một bản sao của game, không sửa repo game:
   - Tải asset theo `scripts/assets.lock`, chép 16 sprite đi mới và 16 sprite hành động V3 vào `public/assets/`.
   - Chạy `pnpm run build:server`, `python3 design/dong-atlas.py dao-lamnghich`, rồi `python3 design/dong-atlas.py --check`.
   - Đo bằng [script so khung](so-khung-tan-mac.py), cách chạy ghi ở đầu tệp. Script chỉ đo khung đứng nhìn thẳng và khung thả tay, các khung khác cần xem bằng mắt.
5. Nếu chiều cao còn lệch quá 3%, chỉnh cỡ cả 16 sprite hành động theo cùng một tỉ lệ, giữ chân ở mép dưới. Với khung đi hiện tại, tỉ lệ đó khoảng 0,93, cần đo lại với khung mới. Lưu bản đã chỉnh vào thư mục thử.
6. Làm ảnh đặt cạnh nhau và clip đi rồi ra chiêu, gửi chủ dự án duyệt. Đối chiếu đủ tiêu chí hoàn thành trong #14.
7. Sau khi được duyệt mới thay sheet, `frames/`, bốn WebP `anim-lamnghich-down-*`, prompt và trang duyệt. Chạy lại hai lệnh dựng catalog kèm `--check`. Tạo lại `tmp/tan-mac-v3-32.png.zip` vì gói hiện tại chứa bộ cũ.

## Prompt đề xuất

~~~text
Create one square PNG sprite sheet, 4 rows by 4 columns, exactly 16 separate full-body walking poses of the young man in image 1. Image 1 is the ONLY identity reference: copy his face, gray eyes, hair, hairpin, robe colors, embroidery, bracers, boots, head size and body proportions exactly. Image 2 is ONLY for facing direction and leg and arm poses; ignore its hair, red hairpin and beige robe.
Hair in all 16 poses: ink black HIGH PONYTAIL tied at the crown with a plain BROWN WOODEN hairpin, ponytail the same length as in image 1, two short face-framing strands. From the front, no loose hair hangs over the shoulders. From behind, one ponytail falls from the crown and the nape and collar stay visible.
Robe: cool blue-gray with silver cloud embroidery on the hem, same as image 1, never beige or warm gray. One straight spear with silver blade and blue tassel strapped diagonally across his back in every pose.
Row 1 walks toward the viewer. Row 2 faces screen LEFT in profile in all four poses. Row 3 faces screen RIGHT in profile in all four poses. Row 4 walks away, back view.
Column 1 left foot strides forward, right arm forward. Column 2 stands with feet together under the hips, both soles flat, arms relaxed. Column 3 right foot strides forward, left arm forward. Column 4 passing pose, standing leg straight, other heel slightly raised.
Same head size, body height and ground line within each row. Premium pixel art with dark outlines, light from upper left. Flat pure #FF00FF background with wide empty gaps around every figure including spear tip and hair. No text, grid lines, shadows, glow or effects.
~~~

## Trạng thái

- **Đã đăng:** [#149 của game](https://github.com/giathanh/van-hon-van-dao/issues/149), mục B, lưu lựa chọn tóc, khuôn mặt và màu áo. Không phụ thuộc hình.
- **Chưa đăng:** mục A chờ #14 được duyệt và có bản phát hành asset mới. C–E và F–M chờ duyệt hình, xem [kế hoạch nhân vật](ke-hoach-issue-v3.md) và [kế hoạch thế giới](ke-hoach-issue-the-gioi-v3.md). Chỉ đăng khi chủ dự án bảo tạo.
- **Issue game** đăng ở `giathanh/van-hon-van-dao`. Tên `van-hon-ky` trong AGENTS.md là tên cũ và vẫn trỏ về đó. Không tự gắn `agent-approved`.
- **#12 và #13** là bản thử tóc búi nhỏ do Muse vẽ để so với V2, chủ dự án chưa quyết định đóng.
- **Chưa commit, push hay phát hành** bộ V3. Cây thư mục đang có khoảng 1.500 tệp đổi chỗ từ `assets/` sang `assets/muse/`, đừng khôi phục hay dọn chúng.

## Đã kiểm tra trong phiên Claude

- `node tools/build-catalog.mjs --check` và thêm `--imagegen` đều đạt.
- Đóng atlas `dao-lamnghich` với 32 khung V3 trong bản sao của game tại `3dc30fd`: `dong-atlas.py --check` đạt, viền tím được khử sạch. Kiểm tra tự động này không phát hiện khác biệt về tóc, màu áo và chiều cao, nên vẫn phải so bằng mắt.
- Chưa kiểm: chuyển động trong game, và `tools/check-world-v3.cjs` vì máy thiếu `sharp`.

Bản trước: [Codex giao Claude lúc 23 giờ 49](lich-su/07-codex-giao-claude-2349.md).
