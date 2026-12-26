> Bản lưu. Xem [bàn giao hiện hành](../../README.md).

# Claude kiểm tra đợt 1 của 13 nhân vật · 27/12/2026 lúc 01 giờ 02

**Người nhận là Claude.** Kiểm lại cỡ người của năm bản thử theo [catalog #17](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/17) và trình chủ dự án. [Bàn giao gốc](07-claude-giao-13-0052.md) giữ nguyên yêu cầu, ảnh mẫu và prompt cho các đợt sau. Chưa có hình nào của đợt này được duyệt.

## Đối chiếu trên máy

[Ảnh tổng hợp](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/tong-hop.png) theo thứ tự bảng dưới. [Thước sau khi đóng atlas](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thuoc.png) dùng vạch 5 px. Mắt đo từ chân lên ở khung down-1 và cast-3, đọc bằng mắt với sai số khoảng 2%. Tỉ lệ áp dụng một lần cho khung hành động. Hai sheet vẽ mới dùng tỉ lệ tính từ ảnh cắt mới.

| Nhân vật | Tỉ lệ thử → cuối | Mắt đi → hành động | Tệp xem |
|---|---|---|---|
| Mạnh Kình | 92% → 89% | 184 → 185 px | [Trước và sau](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/langhau/so-sanh.png) · [GIF](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/langhau/bon-huong.gif) · [Nguồn và prompt](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/langhau/prompt.txt) |
| Lạc Kinh Hồng | 96% → 92% | 198 → 199 px | [Trước và sau](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/chudat/so-sanh.png) · [GIF](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/chudat/bon-huong.gif) · [Nguồn và prompt](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/chudat/prompt.txt) |
| Lạc Thanh Y | 112% → 113% | 197 → 196 px | [Trước và sau](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/diepv/so-sanh.png) · [GIF](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/diepv/bon-huong.gif) · [Nguồn và prompt](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/diepv/prompt.txt) |
| Hạ Hầu Trấn | 90% → 87% | 189 → 190 px | [Trước và sau](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thacsen/so-sanh.png) · [GIF](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thacsen/bon-huong.gif) · [Nguồn và prompt](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thacsen/prompt.txt) |
| Tiêu Chiêu Nguyệt | 100% → 102% | 199 → 195 px | [Trước và sau](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/uyennhi/so-sanh.png) · [GIF](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/uyennhi/bon-huong.gif) · [Nguồn và prompt](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/uyennhi/prompt.txt) |

Hàng trên ảnh đối chiếu là bản V3 trước sửa, hàng dưới là bản thử. GIF phát 120 ms mỗi khung, hàng trên gồm xuống, trái, phải, lên. Hàng dưới gồm đánh, thi triển, tọa thiền và đời sống. Mỗi thư mục có 32 PNG, gồm cả khung đi giữ nguyên nếu chỉ sửa hành động.

- Cả năm cặp đạt ngưỡng 5% theo thước. **Mạnh Kình** vẫn có phần đầu lớn hơn khi ra chiêu, nhất là tóc và mão. Đề nghị chủ dự án xem có cần vẽ lại. Không thu tiếp chỉ để ép đầu nhỏ vì sẽ lệch chiều cao mắt. Kiểm cả vai giáp Hạ Hầu Trấn và tỉ lệ đầu Tiêu Chiêu Nguyệt khi lặp.
- Mạnh Kình và Lạc Kinh Hồng chỉ thu khung hành động. Lạc Thanh Y cắt lại từ sheet gốc. Hạ Hầu Trấn có [râu khi đi](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thacsen/anim-thacsen.png) và [áo choàng khi hành động](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/thacsen/cast-thacsen.png). [Hành động Tiêu Chiêu Nguyệt](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/uyennhi/cast-uyennhi.png) vẽ lại theo dáng đi.
- Đã dùng bản sao game 3dc30fd, chép bản sao review/frames và đóng atlas trước, sau đó thay khung thử vào bản sao rồi đóng lại năm nhóm. Dùng design/cat-sprite.py với sheet mới, bỏ đường cắt riêng của Muse. Cả hai lần thử tỉ lệ đều đạt design/dong-atlas.py --check. Đã kiểm 160 PNG và thời lượng 5 GIF. Chưa thử trong game thật, trên điện thoại hoặc kiểm chân dung.

## Chuyển tiếp

1. [Kết quả bước chân](../../../assets/imagegen/sheets/characters/ban-thu/13-nhan-vat/buoc-chan.txt) do [script kiểm](../kiem-nhan-vat.py) xuất. Cả 13 nhân vật còn dưới 55% ở hàng ngang. **Đợt 2** thử Hạ Hầu Liệt (namcung) trước, đạt mới nhân rộng. Giữ râu và áo choàng của Hạ Hầu Trấn, đo lại chiều cao sau mỗi lần đổi sheet đi. Kiểm thêm các hàng trước và sau nêu trong #17.
2. **Đợt 3** sửa lưỡi hái và áo đen của Ách, viền lông Vân Hạc, giày Tịch Dao, đốm hồng người chơi nữ. Chủ dự án chưa chọn tím thẫm hay xanh chàm cho Tịch Dao. Không tự đổi màu.
3. Không ghi đè sheet chính, frames, review, WebP, Muse, world-v3, Tần Mặc hay bản thử cũ. Hình thử chỉ ở máy, không đưa lên repo công khai. Bản sao riêng drafts-2026-12-27 chưa gồm đợt này và thư mục kiem-13-nhan-vat. Không chạy lại cut.cjs Tần Mặc hoặc tải đè v0.1.3-assets. Game #149 và #150 đã có, kiểm chuyển động Tần Mặc và điện thoại thuộc #150.
4. Chờ chủ dự án duyệt nhân vật, chân dung và thế giới, quyết định catalog #12 và #13. Giữ [kế hoạch C–E](../../2026-12-26/ke-hoach-issue-v3.md) và [F–M](../../2026-12-26/ke-hoach-issue-the-gioi-v3.md). Chưa commit, push, phát hành hoặc thay đổi issue.
