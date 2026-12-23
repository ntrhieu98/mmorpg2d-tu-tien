# Cửu Tiêu Tiên Cảnh: bản chạy trên máy

MMORPG tu tiên 2D trên trình duyệt. Client Phaser 4 (Vite, TypeScript), server Colyseus 0.18 giữ toàn bộ luật chơi, dữ liệu trong PostgreSQL. Một server phục vụ cả trang game, API và WebSocket trên cổng 2567.

Thư mục này là bản đã sửa của gói `cuu-tieu-tien-canh-production.zip`. Danh sách lỗi đã sửa và phần chưa làm nằm trong [FIXES.md](FIXES.md).

## Chạy thử

Cần Docker.

```bash
docker compose up -d --build
```

Mở <http://localhost:2567>, nhập đạo hiệu rồi bấm **Chơi khách ngay**. Server tự tạo bảng khi khởi động.

- Dừng, giữ dữ liệu: `docker compose down`
- Dừng, xóa luôn dữ liệu: `docker compose down -v`

Nếu không đặt `AUTH_SECRET`, server tự sinh khóa mới mỗi lần khởi động và mọi người phải đăng nhập lại. Nhân vật khách khi đó không lấy lại được, nên hãy gắn email trong tab Tài khoản nếu muốn giữ.

## Phát triển

Cần Node.js 22 trở lên và pnpm. Node 22 và 24 có sẵn corepack: chạy `corepack enable`. Node 25 trở lên: `npm install -g corepack` rồi `corepack enable`. Corepack tự dùng đúng phiên bản pnpm ghi trong `package.json`.

```bash
pnpm install
docker compose up -d postgres
export DATABASE_URL=postgres://cuutieu:cuutieu_dev@127.0.0.1:5432/cuutieu
pnpm run dev:server   # :2567
pnpm run dev:client   # :5173, chạy ở cửa sổ khác
```

PowerShell dùng `$env:DATABASE_URL = "..."` thay cho `export`.

## Kiểm tra

```bash
pnpm run typecheck
pnpm test                 # cần PostgreSQL đang chạy, mỗi file test tự tạo rồi xóa database riêng
node test/load.mjs        # LOAD_CLIENTS=50 để đổi số người chơi giả lập
```

Test dùng PostgreSQL thật vì khóa hàng và transaction là phần dễ sai nhất. Đặt `TEST_DATABASE_URL` nếu PostgreSQL không ở địa chỉ mặc định.

## Phím

| Phím | Việc |
|---|---|
| WASD | Di chuyển |
| Space, 1–4 | Đánh thường, kỹ năng |
| G, H | Pháp bảo, dùng Hồi Xuân Đan |
| P, B | Bật/tắt PvP, gọi boss thế giới |
| F | Nói chuyện, đóng hội thoại, qua cổng |
| T, X | Treo máy, thiền |
| V | Đổi tạo hình Đạo Ảnh |
| C, J | Bảng nhân vật, danh sách phím |
| I / E, K | Túi đồ, Tu luyện trong bảng Hệ thống |
| M | Nhạc |
| Esc | Đóng hội thoại, bảng nhân vật hoặc phím, bảng Hệ thống |

Ô chiêu, ô đan, danh mục và thẻ nhiệm vụ trên màn hình đều bấm được.

Điểm danh, chợ, đấu giá, động phủ, thư, tông môn, bang hội và các hệ khác nằm trong nút **Hệ thống**.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `src/server/WorldRoom.ts` | Phòng chơi: di chuyển, chiến đấu, boss, bí cảnh, PvP |
| `src/server/character.ts` | Đọc, khóa và ghi nhân vật. Mọi API đổi nhân vật đều đi qua đây |
| `src/server/{auth,economy,social,progression,life,extras}.ts` | API theo từng hệ |
| `src/server/stats.ts` | Cảnh giới, HP, sát thương, tốc độ |
| `src/server/rules.ts` | Kỹ năng, thời gian hồi chiêu, mốc cảnh giới. Server và client dùng chung |
| `src/server/world.ts` | 11 map, cổng, NPC, quái |
| `src/client/main.ts`, `panel.ts` | Màn chơi và bảng Hệ thống |
| `src/client/hud.ts`, `hud.css` | HUD bằng HTML/CSS đặt trên canvas, khung HTML nằm trong `index.html` |
| `design/anh-hud.py` | Tạo icon và chân dung WebP cho HUD vào `public/assets/hud/` |
| `db/schema.sql` | Bảng và ràng buộc, chạy lại nhiều lần được |
| `portal/` | Trang giới thiệu tĩnh, mở `portal/index.html` |
| `assets-unused/` | Ảnh không còn dùng, không vào bản build |

Khi thêm API đổi tiền hoặc vật phẩm: khóa hàng nhân vật trước (nhiều nhân vật thì theo thứ tự id), rồi mới khóa hàng khác. Làm ngược thứ tự có thể gây deadlock.

## Giới hạn

- Chỉ chạy một tiến trình server. Muốn chạy nhiều tiến trình phải thêm Redis và cách khác để đồng bộ nhân vật đang online.
- Có 6 chương chính tuyến. Chưa có công thành, raid, sư đồ, đạo lữ, sự kiện xoay vòng.
- Trên điện thoại nên xoay ngang. Màn dọc chơi được nhưng khung hình nhỏ.
