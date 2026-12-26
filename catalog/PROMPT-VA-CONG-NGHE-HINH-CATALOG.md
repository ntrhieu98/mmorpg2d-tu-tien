# Hướng dẫn tái tạo catalog Vạn Hồn Vấn Đạo

Dành cho người hoặc agent cập nhật catalog. File `catalog/van-hon-van-dao-catalog-tong.html` do script sinh ra, đừng sửa tay; cách sửa và dựng lại xem [README.md](../README.md). Thuật ngữ xem [GLOSSARY.md](../GLOSSARY.md).

> **Đang công khai để thử nghiệm.** Nguồn gốc và mức độ giống tác phẩm có sẵn của các sprite cũ chưa được xác minh. Xem [Bản quyền hình](#bản-quyền-hình).

## Nguồn chuẩn

| Loại | Nguồn | Ghi chú |
|---|---|---|
| Cốt truyện | `docs/story/` của repo này | Khi khác catalog thì `docs/story/` đúng |
| Code game | [giathanh/van-hon-ky](https://github.com/giathanh/van-hon-ky), `main` tại `cb5e47e` | Để tra `poses.ts`, `skill-fx.ts`, `FIXES.md`. Tên và số chương trong code có thể khác docs |
| Hình | 1.399 ảnh WebP: hình đã chốt ở `assets/<loại>/`, hình cũ ở `assets/reference/` | Bản thu nhỏ, không dùng làm ảnh gốc cho game |

Kho PNG gốc (`public/assets` của game) không nằm trong git, mà ở bản phát hành [v0.1.0-assets](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/releases/tag/v0.1.0-assets) của repo này. Bản cũ `v0.2.1-assets` không còn tải được. Sheet gốc vẽ bằng Muse nằm ở `assets/sheets/`.

## Luật

1. Ưu tiên dùng lại sprite có sẵn. Thiếu hình thì sinh bằng ComfyUI trên máy local theo [comfyui/models.md](../comfyui/models.md); mỗi hình có một dòng trong `data/prompts.json`. Không nhắc tên tác phẩm, nhân vật hay họa sĩ có thật trong prompt. Chỉ chủ dự án được đổi `status` sang `approved`.
2. Hình có sẵn được phép lệch mô tả về tóc, trang phục, tuổi. Không được lệch giới tính, người/thú hay loài.
3. Mỗi chương có đúng 45 thẻ nhân vật, tính cả thẻ ký ức.
4. Nhân vật có tên khớp trường `characters` trong frontmatter chương. Ngoại lệ duy nhất: Khâu Bá có thẻ ký ức ở CH-09.
5. Nhãn trên thẻ (Có mặt, Được nhắc, Ký ức) lấy theo mục §3 "Nhân vật tham gia" của chương: "sau màn", "gián tiếp", "qua thư" là Được nhắc. Người có trong frontmatter mà §3 không nêu thì đọc §4. Không gắn bằng cách dò từ khóa.
6. Mỗi nhân vật có tên dùng một sprite ở mọi chương. Hai nhân vật có tên không dùng chung sprite; quần chúng không dùng sprite của nhân vật có tên.
7. Trong một chương không trùng tên thẻ, không trùng sprite. Quần chúng là người khi thêm hoặc thay chỉ dùng `npc*`; các thẻ `donghua*` cũ giữ tạm tới khi rà bản quyền. `mob*`, `beast*`, `boss*` chỉ dành cho thú.
8. Không có sprite đúng loài thì ghi "chưa có", không gán tạm. Hiện thiếu 8 hồn thú, đã có prompt nhưng chưa vẽ: Băng Giáp Tê, Sương Ưng, Phong Điêu, Hỏa Tích Dịch, Thanh Xà Đầm, Thiết Bối Hùng, Lôi Vũ Ưng, Cổ Mộc Linh Viên.
9. Số thưởng (đang ở mức ×3), thoại mẫu, quần chúng và ánh xạ sprite mang nhãn "Đề xuất".
10. File HTML mở offline được: không framework, không CDN, không link ngoài.

## Prompt mẫu

```text
Đọc catalog/PROMPT-VA-CONG-NGHE-HINH-CATALOG.md và GLOSSARY.md, làm đúng mục Luật.
Cập nhật catalog theo docs/story/ (sửa ở data/ và assets/, xem README.md):
1. Nhân vật theo frontmatter 10 file main-story/chapter-*.md; sprite theo data/characters.json.
2. Giữ 19 mục hiện có: nhân vật, map (32 LOC), bí cảnh, quest (57 phân cảnh), skills,
   hồn thú, thần binh/pháp bảo, bối cảnh, phần thưởng, animations, kiểm tra thiếu,
   bổ sung, còn thiếu, thế lực, cảnh giới, võ hồn, binh khí tông, timeline, hệ người chơi.
3. Ghi ID canon (CHR, SEC, FAC, LOC, EVT, WE, MS, WPN). Mọi ID phải có trong docs/story/.
4. Dựng lại bằng `node tools/build-catalog.mjs`, không sửa tay file HTML.
5. Chạy hết mục Nghiệm thu và dán kết quả. Không commit, không sửa docs/story/.
```

## Nghiệm thu

`node tools/build-catalog.mjs --check` phải báo OK. Script đã kiểm hầu hết các mục dưới; mở trình duyệt, xem sprite, tìm tên cũ và ô bị cắt thì vẫn phải tự làm.

- [ ] 10/10 chương: 45 thẻ, nhân vật khớp frontmatter (trừ thẻ ký ức Khâu Bá), không trùng sprite.
- [ ] Luật 6: không nhân vật nào đổi sprite, không sprite nào bị dùng chung.
- [ ] Mọi ID trong catalog có trong `docs/story/`.
- [ ] Tìm "Vạn Hồn Ký", `donghua-daupha`, `donghua-tiennghich` trong phần HTML: 0 kết quả.
- [ ] Không trùng `id`, không anchor hỏng, mọi `data-i` nằm trong mảng `I`, không có `http(s)://`.
- [ ] Mở bằng trình duyệt: mọi ảnh có `naturalWidth > 0`. Chỉ đếm thẻ ảnh thì không phát hiện được ảnh hỏng.
- [ ] Không cắt nội dung lấy từ docs theo số ký tự. Không còn ô chỉ có tiêu đề (`## ...`), YAML thô hay cú pháp Markdown.
- [ ] Nhìn trực tiếp các sprite vừa đổi, không suy từ tên file.

## Bản quyền hình

Hình đã công khai từ 26/12/2026 (bản `v0.1.0-assets` và repo này) khi mục này chưa rà xong. Phải rà xong trước khi phát hành game chính thức.

| Nhóm | Tình trạng |
|---|---|
| `donghua-daupha-*`, `donghua-tiennghich-*` (32 ảnh) | Đã gỡ khỏi catalog ngày 25/12/2026, không dùng lại. Repo code cũng đã ngừng dùng |
| 12 Đạo Ảnh và người chơi (`anim-*`, `cast-*`, `char-*`, `charf-*`) | Đã thay bằng hình vẽ mới bằng Muse ngày 26/12/2026 |
| `npc-lymouyen`, `npc-tudonam`, `npc-hongdiep` | Chưa xác minh. `FIXES.md` ghi ảnh `daoanh-*` cùng tên còn theo nguyên tác |
| `donghua-huyen-*` | Chưa xác minh. Vài hình gợi tới nhân vật Đấu La Đại Lục, ví dụ `donghua-huyen-2`, `-3`, `-4` |
| Các sprite còn lại | Chưa xác minh |

Đổi tên file không giải quyết được bản quyền. Cần đối chiếu từng hình, hình nào không rõ thì thay.

## Bảng ánh xạ sprite

Nằm ở mục `sprites` của [data/characters.json](../data/characters.json), đủ 50 nhân vật. Đây là đề xuất, chưa được duyệt. Nguyên Linh (CHR-801) để `null` vì không có hình dạng cố định.

## Công nghệ

| Việc | Cách làm |
|---|---|
| Thu nhỏ ảnh | Pillow `thumbnail()` tối đa 150–220 px, WebP quality 66–68 |
| Chân dung | Pillow: cắt bbox, lấy 52% phía trên của sprite |
| Nhúng offline | Base64 trong mảng `I`, khử trùng; script gán `src` cho `img[data-i]` |
| Animation khung vẽ tay | CSS flipbook: đi 130 ms, đánh 90 ms, thi triển 95 ms mỗi khung |
| Animation procedural | CSS transform mô phỏng `poses.ts` |
| Animation skill | Người thi triển + FX tween + mục tiêu, mô phỏng `skill-fx.ts` |

## Lịch sử

- **23–24/12/2026:** tạo kho sprite bằng mô hình sinh ảnh, cắt nền, thêm biến thể màu và lật hướng. Còn lẫn phong cách và sót viền tím ở một số sprite.
- **25/12/2026:** tạo catalog từ kho có sẵn, sau đó cập nhật v2 theo `docs/story/` và thêm mục 14–19.
- **25/12/2026, sau v2:** gỡ 32 ảnh gợi tới IP; sửa các ảnh hỏng do lệnh thay `D05` thành `WPN-D05` chạy cả vào base64.
- **26/12/2026:** tách catalog thành `data/`, `assets/` và script dựng; gộp 12 ảnh giống hệt nhau (1.437 còn 1.425). Cho phép sinh ảnh mới bằng ComfyUI local.
