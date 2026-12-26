# Nhân vật ImageGen · Vạn Hồn Vấn Đạo

**Ngày 27/12/2026, chủ dự án duyệt 32 khung đi và hành động của Tần Mặc V3 từ [bản thử 2](ban-thu/tan-mac-di-2/).** [Sheet đi](nhan-vat/anim-lamnghich.png) đã được thay. Trong `frames/`, 16 khung hành động đã thu đồng đều còn 96% so với kích thước gốc, giữ nguyên điểm đặt chân. [Sheet hành động gốc](nhan-vat/cast-lamnghich.png) vẫn ở 100%. Catalog hiển thị 4 khung đi xuống và 16 khung hành động của V3. Sáu biểu cảm mới của Tần Mặc và các sheet còn lại chờ duyệt hình. Bộ Muse gốc nằm ở [thư mục Muse](../../../muse/sheets/README.md) để đối chiếu. Đây là bản duyệt trước khi đưa vào game.

## Phạm vi

| Nhân vật | Mã đi | Mã hành động và ảnh nguồn chân dung |
|---|---|---|
| Tần Mặc V3 | lamnghich | lamnghich |
| Lạc Thanh Y | diepv | diepv |
| Hạ Hầu Liệt | namcung | namcung |
| Tiêu Chiêu Nguyệt | uyennhi | uyennhi |
| Tô Vấn | thanhthuy2 | thanhthuy |
| Cầm Vân Khanh | tuyetvu | tuyetvu |
| Mạnh Kình | langhau | langhau |
| Lạc Kinh Hồng | chudat2 | chudat |
| Hạ Hầu Trấn | thacsen | thacsen |
| Tịch Dao | liumy | liumy |
| Vân Hạc | thienco | thienco |
| Ách | donthien2 | donthien |
| Người chơi nam | char | char, chỉ chân dung |
| Người chơi nữ | charf | charf, chỉ chân dung |

[roster.json](roster.json) ánh xạ mã CHR. Bộ 40 sheet bám phạm vi nhân vật có sheet đi hiện tại. NPC phụ, quái, thú cưỡi, trang bị và tranh minh họa chương có quy trình riêng. Đối chiếu trang phục với từng giai đoạn truyện khi duyệt. Cảnh giới không tự thay mặt hay tóc của Tần Mặc.

- `nhan-vat/anim-*.png` gồm 14 sheet đi, mỗi sheet 4 hướng × 4 khung.
- `nhan-vat/cast-*.png` gồm 12 sheet hành động, mỗi sheet 4 hàng × 4 khung.
- `chan-dung/portrait-*.png` gồm 14 sheet biểu cảm, mỗi sheet 3 cột × 2 hàng.
- `prompts/` lưu gợi ý vẽ lại theo tên tệp. Xem [hướng dẫn Muse](../../../../catalog/PROMPT-IMAGEGEN-MUSE.md) khi thiếu lượt ImageGen.

[Bản sao V3 cũ](ban-thu/tan-mac-v3-cu/) giữ sheet đi, prompt, 32 PNG và 20 WebP trước khi thay. Không chạy lại `cut.cjs` của hai bản thử với `frames/` hiện tại vì sẽ thu nhỏ hành động lần thứ hai. Nếu cần tái tạo bản thử, dùng 16 PNG hành động trong `ban-thu/tan-mac-v3-cu/frames/` làm đầu vào cho bước thu 96%.

## Dựng bản xem thử

Từ thư mục gốc catalog, dùng thư mục design của bản game tin cậy có cat-sprite.py và chan-dung.py. Bản đã đối chiếu là `24f7fe1439e56c870410e9f58561f15fa0e3fed1`. Đặt biến GAME tới thư mục gốc game. Chọn thư mục xuất mới.

~~~sh
uv run --no-project --with pillow --with numpy --with scipy python tools/build-imagegen-sheets.py --design "$GAME/design" --out /tmp/vhvd-review
~~~

Mở `index.html` trong thư mục xuất. Có 416 PNG động tác và 84 WebP hội thoại. Công cụ dùng điểm cắt của hình mới, bỏ đường cắt thủ công của bộ cũ và đọc trực tiếp nền hồng của chân dung. Các mã hội thoại lấy theo DRAWN của game. Riêng char và charf dùng tên tạm khi duyệt. Các chân dung WebP đã có nền theo cảm xúc.

## Trước khi phát hành

- So trực tiếp bộ mới với bộ đang dùng. Rà dáng bước, bàn tay, vũ khí, tỉ lệ khi đổi động tác và chuyển động ở hai khung cuối hàng đời sống, nhất là Lạc Thanh Y.
- Với Tần Mặc dùng trực tiếp 32 PNG đã căn. Khung đi 256 × 272, hành động 520 × 272, chân ở y = 271. Không chạy lại bộ cắt mặc định lên hai sheet thô để thay các PNG này.
- Mặt nạ trang bị cũ có thể lệch. Cần kiểm tại tỉ lệ thật trong game, dựng lại atlas và thử trên di động. Tệp toàn thân hiện có chưa bao gồm các lớp tóc và mặt thay thế cho màn tạo nhân vật.
