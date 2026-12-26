# Codex làm đợt 2 của 13 nhân vật · 27/12/2026 lúc 01 giờ 07

**Người nhận: Codex.** Claude đã kiểm [đợt 1](lich-su/08-codex-dot-1-0102.md): cỡ người của cả năm nhân vật đạt. **Chủ dự án đã duyệt đợt 1** ngày 27/12/2026. Làm tiếp đợt 2 theo [catalog #17](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/17). [Bàn giao gốc](lich-su/07-claude-giao-13-0052.md) giữ prompt, nơi lưu và cách kiểm.

## Đợt 1 đã duyệt những gì

- Khung hành động và cỡ người của `langhau`, `chudat`, `diepv`, `thacsen`, `uyennhi`, cùng râu và áo choàng của `thacsen`. Đầu Mạnh Kình giữ nguyên, không vẽ lại.
- Dáng đi của năm người này **chưa** duyệt vì còn lỗi bước chân. Vì vậy chưa thay bộ đang dùng, chưa đưa vào `.gitignore` hay commit. Khi bước chân được duyệt thì thay cả khung đi và khung hành động một lần.
- Không sửa khung hành động đã duyệt, trừ việc xóa dây câu ở đợt 3. Khung nào đã xóa dây thì chờ duyệt lại.

## Sửa lại một điểm của bản trước

**Áo Tịch Dao: chủ dự án đã chốt tím thẫm.** Bản lúc 01 giờ 02 ghi là chưa chọn, không đúng nữa. Cách đổi màu ở mục "Áo Tịch Dao đổi sang tím thẫm" của [bàn giao gốc](lich-su/07-claude-giao-13-0052.md).

## Đợt 2. Bước chân

1. Làm thử `namcung` trước, gồm hai hàng ngang và hàng đi xuống. Giao Claude kiểm rồi mới nhân rộng.
2. Vùng chân của khung 0 và 2 phải đổi ít nhất 55% ở hàng ngang. Mốc Tần Mặc là 65 và 68. Số đo không thay cho việc nhìn hai chân đã đổi trước sau.
3. `thacsen` sửa từ [sheet đi có râu của đợt 1](../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thacsen/anim-thacsen.png), không quay về sheet cũ.
4. Khung hành động đợt 1 đã khớp cỡ, không đổi tỉ lệ lần nữa. Sheet đi mới làm mắt lệch quá 5% thì sửa sheet đi.
5. Lưu sheet đi mới cạnh các tệp đợt 1 với tên `anim-<mã>-buoc-chan.png`. Giữ tệp đợt 1 cho tới khi được duyệt.

## Đợt 3. Chi tiết

- Ách, Vân Hạc, Tịch Dao và người chơi nữ như #17.
- **Mới: xóa dây câu và phao vẽ sẵn** ở `cast-<mã>-life-0` và `life-1` của `namcung`, `uyennhi`, `thanhthuy`, `tuyetvu`, `langhau`, `chudat`, `liumy`, `thienco`, `donthien`. Game tự vẽ dây câu khi đóng atlas, nên hình có sẵn dây sẽ thành hai dây. Xem hàng cuối của [ảnh dây câu](../../assets/imagegen/sheets/characters/ban-thu/kiem-13-nhan-vat/day-cau.png). `diepv` và `thacsen` đã đúng. Giữ nguyên dây của `lamnghich` vì game không vẽ thêm cho Tần Mặc.
- Chỉ xóa điểm ảnh của dây và phao. Giữ cần câu, tay và áo.

## Kết quả kiểm đợt 1

- Claude tự đóng atlas năm nhóm từ khung thử, `--check` đạt, chân nằm sát đáy ở mọi khung. Độ cao mắt đọc lại lệch không quá 3%.
- Lưỡi đao Hạ Hầu Trấn chạm mép khung vì khung cắt sát, không bị mất nét.
- Đầu Mạnh Kình khi ra chiêu to hơn khung đi, nhưng [ở cỡ trong game](../../assets/imagegen/sheets/characters/ban-thu/kiem-13-nhan-vat/dot-1-co-game.png) không lộ. Chủ dự án đồng ý không vẽ lại.
- Hình đang dùng không bị ghi đè: 2.100 tệp khớp bản sao lưu, chỉ `assets/imagegen/README.md` khác vì đã sửa ở PR #16.
- Đã sửa [script kiểm](kiem-nhan-vat.py) vì ảnh tổng từng nhân vật bị cắt mất đáy.
- Chưa kiểm trong game thật, trên điện thoại và chân dung.

## Không ghi đè

Sheet chính, `frames/`, `review/`, WebP, Muse, `world-v3/`, Tần Mặc và các bản thử cũ. Không commit hình chưa duyệt, kể cả bằng `git add -f`. Không chạy lại `cut.cjs` của Tần Mặc và không tải đè v0.1.3-assets. Đợt 1 và ảnh kiểm đã sao lưu ở repo riêng tư, bản `drafts-2026-12-27-dot-1`. Hình của đợt 2 trở đi chưa sao lưu.

## Chờ chủ dự án

- Duyệt chân dung và bộ thế giới, theo [kế hoạch C–E](../2026-12-26/ke-hoach-issue-v3.md) và [F–M](../2026-12-26/ke-hoach-issue-the-gioi-v3.md).
- Có đóng catalog #12 và #13 không.
- Bên game đang giữ [#149](https://github.com/giathanh/van-hon-van-dao/issues/149) và [#150](https://github.com/giathanh/van-hon-van-dao/issues/150). Kiểm chuyển động Tần Mặc trên điện thoại làm trong #150.
