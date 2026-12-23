# Kết quả sửa theo bản review

Các tài liệu và file zip ở thư mục gốc không bị sửa. Cột # là số thứ tự của file này, không phải số trong bản review. Số 1–10 trùng với tên test trong `test/regression.test.mjs`, riêng số 7 nằm ở `test/features.test.mjs`.

## Đã sửa

| # | Vấn đề | Cách xử lý | Kiểm tra bằng |
|---|---|---|---|
| 1 | Giá đấu giá và mức đặt âm tạo ra tiền | Giá phải là số nguyên dương trong giới hạn | regression 1 |
| 2 | Tự mua hàng của mình | Từ chối | regression 2 |
| 3 | Tự giao dịch với mình | Từ chối | regression 3 |
| 4 | Tiền trong thư nhận nhiều lần hoặc mất khi sai tên | Nhận một lần trong transaction, sai tên thì từ chối | regression 4, concurrency |
| 5 | Nhận thưởng nhiệm vụ lặp lại | Mỗi ngày hoặc tuần một lần, phải đủ tiến độ | regression 5 |
| 6 | Phòng chơi ghi đè thay đổi từ API khi đang online | API ghi phần chưa lưu của phòng trước, xong thì phòng tải lại | regression 6, concurrency |
| 7 | Khóa ký token mặc định nằm trong code | Production bắt buộc `AUTH_SECRET` từ 32 ký tự, máy cá nhân dùng khóa ngẫu nhiên | features: auth |
| 8 | Gắn email không kiểm tra mật khẩu, chiếm được tài khoản thường | Dùng chung kiểm tra với đăng ký, chỉ cho tài khoản khách | regression 8 |
| 8b | Thử mật khẩu không giới hạn | Giới hạn số lần theo IP | regression 8b |
| 9 | Hái, câu liên tục không chờ | Thời gian chờ phía server | regression 9 |
| 10 | Tên như `constructor` lọt vào dữ liệu game | Chỉ nhận khóa có thật | regression 10 |
| 11 | Bí cảnh, boss, PvP cày vô hạn | Chờ 10 phút cho bí cảnh và boss, PvP thưởng một lần mỗi đối thủ trong 10 phút | features: room (thời gian chờ của boss thế giới chưa có test) |
| 12 | HP, sát thương không theo cảnh giới và trang bị | Gom công thức vào `stats.ts` | features: room |
| 13 | Hủy đăng bán làm mất đồ, đấu giá treo mãi | Trả đồ khi hủy, đấu giá hết hạn tự chốt | features: market |
| 14 | Test chạy trên pg-mem nên không thấy lỗi khóa hàng | Chuyển sang PostgreSQL thật, thêm test đồng thời và load test | `pnpm test`, `load.mjs` |
| 15 | Đăng nhập sai thì tự tạo tài khoản mới, lỗi bị giấu | Tách ba nút, hiện lỗi ngay trên thẻ, thêm "Tiếp tục" | trình duyệt |
| 16 | Không gõ được W, A, S, D, F trong ô nhập | Chặn phím game khi đang nhập | trình duyệt |
| 17 | Nhiều hệ chỉ có API, giao diện in JSON | Bảng Hệ thống 11 tab, kết quả bằng câu chữ | trình duyệt |
| 18 | Mất kết nối không báo, di chuyển giật, HUD chồng chữ | Hộp thoại kết nối lại, di chuyển theo thời gian, dọn HUD | trình duyệt |
| 19 | Nền cỏ nhiễu hạt trên máy có GPU | Dùng mipmap thay cho nearest-neighbour | trình duyệt |
| 20 | README sai: Redis, pg-mem, lệnh test cũ | Viết lại README và DEPLOY | đọc lại |
| 21 | Portal quảng cáo tính năng chưa có, giftcode giả | Bản sửa trong `portal/`, gỡ 43 mục ảnh tên theo nguyên tác | trình duyệt |
| 22 | Tuyệt kỹ của boss trúng cả bản đồ, không báo trước | Bán kính 220, báo vùng đỏ trước 2,5 giây, chỉ gửi hiệu ứng cho người cùng bản đồ | đọc code |
| 23 | Yêu Thỏ hiện hình nhện | Chọn hình theo tên quái | ảnh chụp |
| 24 | Rương bí cảnh cần 3 quái cùng chết trong khi quái hồi sinh | Quái bí cảnh không hồi sinh trong lượt | features: room |
| 25 | Container chạy bằng root, thiếu `.dockerignore`, cổng database mở ra ngoài, API mở CORS | Chạy bằng user `node`, thêm `.dockerignore`, cổng chỉ mở cho `127.0.0.1`, tắt CORS mặc định của Colyseus | features: http, chạy Docker |
| 26 | Trang phát triển `:5173` không vào được thế giới | Vite chuyển tiếp cả WebSocket của game | trình duyệt |
| 27 | npm | Chuyển sang pnpm 12, khóa phiên bản trong `pnpm-lock.yaml` | typecheck, build, test, Docker |
| 28 | HUD vẽ chữ trên canvas | Chuyển sang HTML/CSS đặt trên canvas: thẻ nhân vật có HP, MP và tiến độ cảnh giới, bản đồ nhỏ có đồng hồ, thẻ nhiệm vụ, ô chiêu có hồi chiêu và ô đan, danh mục, hội thoại, bảng nhân vật, danh sách phím, túi đồ dạng lưới icon | Chrome ở 1920, 1366, 1280 và 390 px: phím, bấm, chat, thoại, cổng, mọi tab |
| 29 | Ban đêm không tối đi, màn nộ cũng không tối nền | Phaser nhân `fillAlpha` với `alpha` của đối tượng, nên lớp phủ tạo với `fillAlpha` 1 và ẩn bằng `setAlpha(0)` | RGB trung bình dải bên trái, rộng 1280: 10:00 (117,134,69); 22:00 trước khi sửa giống hệt, sau khi sửa (87,103,78) |
| 30 | Dùng Hồi Xuân Đan lúc đầy máu vẫn mất đan | `/life/alchemy/use` từ chối khi HP và MP đều đầy, áp dụng cho cả phím H và nút trong túi | `worldroom.test.mjs` |
| 31 | Bấm 4 khi không có quái vẫn chiếu cảnh Hắc Long Nộ | Chỉ chiếu khi server báo chiêu đã trúng, và không chiếu lúc treo máy | Chrome: đánh trượt và đánh trúng |
| 32 | Test ảnh quái không đọc được tên trong `world.ts` vì chỉ tìm nháy đơn | Đọc đúng tên từ `world.ts` và bí cảnh | `monster-tex.test.mjs` |

"Trình duyệt" là kịch bản Chrome chạy tay, không nằm trong `pnpm test`.

## Tên đã đổi

Mới thay một số tên trùng với nguyên tác bằng tên tạm, danh sách còn lại nằm ở mục Chưa làm. Muốn đổi, tìm và thay trong `src/` và `test/`.

| Cũ | Mới | | Cũ | Mới |
|---|---|---|---|---|
| Thanh Thủy | Thanh Lôi | | Hứa Lập Quốc | Ma Tiểu Quỷ |
| Liễu Mi | Tử Mị Nhi | | Côn Cực Tiên | Phá Hồn Tiên |
| Chu Dật | Bạch Kiếm Sinh | | Diêu Tích Tuyết | Tuyết Vũ Dao |
| Độn Thiên | Ảnh Vô Tung | | Lăng Thiên Hầu | Kim Giáp Hầu |
| Thác Sâm | Cự Nham | | | |

## Chưa làm

- **Tên còn theo nguyên tác.** Nhân vật: Lý Nguyên Phong, Mộc Băng Mi, Nhiễm Vân Tinh, Thất Thải Tiên Tôn, Trần Đào, Tôn Thái, Văn Thú, Lôi Oa. Tông môn và địa danh: Huyền Đạo Tông, Vân Thiên Tông, Luyện Hồn Tông, Vực Ngoại Chiến Trường, Yêu Linh Chi Địa, Động Phủ Giới, Thanh Lâm. Công pháp: Phong Tiên Ấn, Sát Lục Tiên Quyết, Thủy Mạc Thiên Hoa. Tên các cảnh giới cũng vậy.
- **Mất kết nối chưa rõ nguyên nhân.** Một lần chạy trình duyệt bị ngắt lúc vào game, log server ghi `seat reservation expired`. Chạy lại nhiều lần, cả khi không có GPU, đều không lặp lại. Nếu gặp, người chơi bấm "Kết nối lại" là vào tiếp được.
- **Token không thu hồi được.** Token sống 7 ngày. Muốn đăng xuất mọi người phải đổi `AUTH_SECRET`.
- **Một phòng cho mọi bản đồ.** Tối đa 200 người và chỉ chạy được một tiến trình server.
- **Migration.** `db/schema.sql` chạy lại mỗi lần khởi động, chưa có migration đánh số.
- **Client không có va chạm.** Nhân vật đi xuyên nhà và cây.
- **Sprite còn viền hồng, tím** do tách nền.
- **Sự kiện cốt truyện chỉ xảy ra một lần.** Người bỏ lỡ có thể không đủ điểm cho kết cục nào.
- **Gộp tài liệu cũ.** Các file ở thư mục gốc giữ nguyên.
- **Bản quyền hình ảnh.** Tên file như `daoanh-vuonglam`, `daoanh-lymouyen`, `daoanh-tudonam`, `daoanh-hongdiep` vẫn theo nguyên tác, và chưa ai xác nhận hình vẽ đủ khác. Cần xem lại trước khi phát hành. 32 ảnh `donghua-tiennghich-*` và `donghua-daupha-*` đã chuyển sang `assets-unused/`.
- **Cốt truyện.** Tài liệu ghi 12 chương, game có 6.
- **Dung lượng.** `public/assets` nặng 132 MB. Ảnh tải dần theo nhu cầu nhưng chưa nén sang WebP.
- **Tài liệu gốc lệch số liệu.** 1.307 và 1.691 ảnh, test 7/7 và 9/9, PostgreSQL 17 và 18, 7 và 8 binh khí.
- **Hệ chưa có.** Công thành, raid, sư đồ, đạo lữ, sự kiện xoay vòng.
- **CI.** `.github/workflows/ci.yml` đã viết nhưng chưa chạy lần nào.
- **`.env.example`.** Chưa được kiểm tra, có thể còn biến cũ. Danh sách biến đúng nằm trong [DEPLOY.md](DEPLOY.md).
