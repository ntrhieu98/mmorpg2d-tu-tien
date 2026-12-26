# Claude · danh sách dự kiến cho phần thế giới

Bổ sung cho A–E trong [kế hoạch nhân vật](ke-hoach-issue-v3.md). Tất cả đều cần hình được duyệt và có release hoặc tệp đính kèm. Kiểm tra main, tìm lại issue mở và đã đóng theo từng chủ đề, báo trùng, trình người dùng theo AGENTS.md trước khi đăng. Không dán nguyên tài liệu nội bộ vào repo game. Thêm tiêu chí ảnh trước và sau, clip cho chuyển động, typecheck, build và các test liên quan.

| Mã | Tiêu đề dự kiến | Kết quả người chơi nhìn thấy | Bị chặn bởi |
|---|---|---|---|
| F | feat(map): dùng tranh đúng địa điểm khi xem bản đồ | Đối chiếu 32 mã LOC với tên hiển thị. Một vùng truyện có thể khác một bản đồ chạy thật. Tránh tải cả 32 tranh khi vào game. | Duyệt bảng LOC và nơi hiển thị. #66 chỉ mô tả truyện |
| G | feat(map): thay nền ghép và vật thể của từng vùng | Rà 28 nền và 168 hình rời, giữ chân công trình, lối đi, ngưỡng che người, nước và va chạm. Kiểm dưới ánh sáng hiện có. #45 phụ trách chuẩn phong cách và ánh sáng. | Chốt phong cách với #45 và duyệt vùng mẫu |
| H | feat(items): hiển thị đúng vật phẩm và trang bị trong túi | Xác nhận mã theo tên vật phẩm, tỉ lệ 32–64 px, kiểm cả ô trống và số lượng. Không thay hình vũ khí đang cầm bằng icon. | Duyệt bảng mã, loại nông sản thuộc #141 |
| I | feat(art): đồng bộ quái và boss với tên trong truyện | Kiểm quái đích danh, tỉ lệ, bóng, hướng, phân biệt boss với quái thường. | Duyệt ảnh tĩnh. Loại chuyển động #46 và chữ trên HUD #140 |
| J | feat(art): đồng bộ thú cưỡi và hồn thú với ảnh xem trước | Dùng thẻ đã có sau #139 để so với khi triệu hồi, ghép yên, cánh và vị trí người cưỡi. | #139 và các lớp ghép đã duyệt |
| K | feat(npc): ghép đúng hình NPC trên bản đồ và trong hội thoại | Xác nhận danh tính của từng cặp trước khi nhập. 185 hình gồm cả hình minh họa và tư thế, 24 chân dung phụ không đủ để ghép tự động toàn bộ. | Duyệt từng cặp theo CHR. Loại ba NPC chờ catalog #9 |
| L | feat(fx): đồng bộ hiệu ứng theo hệ kỹ năng | So chiêu trên nền sáng và tối, thử alpha và cộng sáng, hiệu năng điện thoại và chế độ giảm hiệu ứng. Không phát cả một sheet như một clip. | Duyệt bảng hiệu ứng theo chiêu, loại ánh sáng map #45 |
| M | feat(ui): thay bộ biểu tượng theo chức năng | Kiểm ngữ nghĩa, trạng thái nút, tỉ lệ và vùng chạm của 48 icon. | Duyệt danh sách icon, loại phạm vi #138–141 và khung catalog #11 |

## Mốc kỹ thuật đã đọc

- src/client/repo-art.ts ưu tiên ảnh có trong source trước public/assets. Xác nhận tên đầy đủ, ví dụ mã có tiền tố village/. Không chép hàng loạt WebP vào đường dẫn PNG. Kiểm src/client/atlas.ts và atlas-claims.ts để tránh trùng quyền sở hữu texture.
- src/server/scenery.ts và src/client/main.ts quy định vị trí, độ sâu và hai mã lá sen tree4-7, tree3-11. Bản ghép trong HTML chỉ để duyệt, không được ghi đè dữ liệu bản đồ.
- src/client/monster-tex.ts gán loài theo tên. Xem manifest và report để lấy ô mới từ named-monsters, guardians và cuu-dau-mang. Giữ ánh xạ boss3-3 và mob3-snow-7. Một số mã phụ có hậu tố .2 hoặc .3 thuộc catalog.
- Đối chiếu src/client/looks.ts trước khi thay NPC. Kiểm tra cặp hình và chân dung, không dựa duy nhất vào tên tệp. Đối chiếu src/client/fx.ts và skill-icons.ts để phân biệt hiệu ứng với icon.
- Catalog #8–11 chưa tự hoàn thành vì có sheet thế giới mới. Không đóng tự động. Chờ quyết định của chủ dự án với #12–13.
