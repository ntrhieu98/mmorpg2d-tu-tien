# Đưa lên server

Chưa có bước nào ở đây được chạy thử. Bản này mới chạy trên máy cá nhân bằng Docker Compose.

## Biến môi trường

| Biến | Yêu cầu |
|---|---|
| `NODE_ENV` | `production`. Khi đó server từ chối khởi động nếu `AUTH_SECRET` thiếu hoặc yếu |
| `AUTH_SECRET` | Chuỗi ngẫu nhiên từ 32 ký tự, ví dụ `openssl rand -hex 32`. Đổi giá trị này sẽ đăng xuất mọi người |
| `DATABASE_URL` | Chuỗi kết nối PostgreSQL |
| `TRUST_PROXY` | Số proxy đứng trước server, thường là `1`. Thiếu biến này, giới hạn số lần đăng nhập sẽ tính chung cho mọi người chơi |
| `PORT` | Mặc định 2567 |

## Cách 1: Render

1. Đẩy nội dung thư mục `game-cuu-tieu-tien-canh/` lên gốc một repo GitHub.
2. Render, New, Blueprint, chọn repo. Render đọc `render.yaml`.
3. Mở URL Render cấp và kiểm tra `/health`.

Xem lại giới hạn của gói miễn phí (server ngủ, database có hạn dùng) trước khi mời người chơi.

## Cách 2: VPS

`docker-compose.yml` dành cho máy cá nhân: mật khẩu PostgreSQL có sẵn trong file và hai cổng chỉ mở cho `127.0.0.1`. Trước khi dùng trên VPS:

1. Đổi mật khẩu PostgreSQL ở cả service `postgres` và `DATABASE_URL`, rồi bỏ dòng `ports` của `postgres`.
2. Đặt `NODE_ENV`, `AUTH_SECRET`, `TRUST_PROXY` cho service `server`.
3. Đặt Caddy hoặc Nginx phía trước để có HTTPS và WSS, trỏ vào `127.0.0.1:2567`.
4. Sao lưu định kỳ: `docker compose exec -T postgres pg_dump -U cuutieu cuutieu > backup.sql`, và thử khôi phục ít nhất một lần.

## Database đã có dữ liệu

Server chạy `db/schema.sql` mỗi lần khởi động: thêm cột và index còn thiếu, nhưng không thêm ràng buộc CHECK vào bảng đã có. Sao lưu trước, rồi chạy tay trên database cũ:

```sql
alter table characters add check (spirit_stones >= 0);
alter table guilds add check (fund >= 0);
```

Nếu lệnh báo lỗi nghĩa là dữ liệu cũ đang có số âm, cần sửa trước khi mở server.

Nhân vật cũ còn giữ tên Đạo Ảnh và pháp bảo trước khi đổi (bảng "Tên đã đổi" trong [FIXES.md](FIXES.md)) không được chuyển tự động. Các tên đó nằm trong cột `state`, cần tự viết lệnh `update` nếu muốn giữ.

## Địa chỉ của client và server

Client và server phải chung một địa chỉ. Server không gửi header CORS, nên trang đặt ở tên miền khác sẽ không vào được game.
