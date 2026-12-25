# Công nghệ cho 2 repo: catalog và source game — Vạn Hồn Vấn Đạo

Nguyên tắc: repo catalog là **nhà máy sản xuất + duyệt hình**, repo game là **nơi chạy game**.
Catalog xuất bản asset pack có version; game chỉ nạp asset pack đã duyệt, không sinh hình lúc chạy.

## 1. Repo catalog — sản xuất và duyệt sprite/animation

- ComfyUI local (SDXL/Flux + LoRA phong cách) — sinh sprite/sheet theo prompt + seed cố định
- Ảnh tham chiếu chuẩn phong cách + IPAdapter/ControlNet — giữ tỉ lệ ~4,5 đầu, palette nắng ấm, đúng loài/giới tính
- Python + Pillow — tách nền, cắt khung animation, cắt chân dung, thu nhỏ WebP, kiểm giải mã/trùng hash
- Aseprite/Krita (tùy chọn, sửa tay) — chỉnh khung pixel-perfect, hurt/death/idle, portrait biểu cảm
- Tiled/LDtk — thiết kế map/autotile, xuất JSON cho game nạp
- Dữ liệu catalog dạng JSON/YAML (id, tên, loài, seed, model, license, trạng thái duyệt) — HTML catalog chỉ là bản xem sinh ra từ dữ liệu, không sửa tay HTML 17MB
- HTML/CSS/JS thuần — catalog offline xem/duyệt, flipbook animation, cảnh skill mẫu
- Texture atlas packer (free-tex-packer hoặc script Pillow) — đóng atlas theo map/chương + JSON khung
- Git LFS hoặc Release asset pack — kho PNG/atlas nặng không phình repo text
- Script nghiệm thu — giải mã thật mọi ảnh, trùng sprite, đúng loài/giới tính, anchor/id, dung lượng
- Prompt/skill cho agent — `.agents/skills/comfyui-catalog/SKILL.md` dùng chung Claude Code/AGY/Codex

Đầu ra bàn giao sang repo game: `asset-pack-vX.zip` gồm atlas WebP + JSON khung/animation + manifest (id, seed, model, license, hash).

## 2. Repo source game — chạy MMORPG

- Phaser 4.3 + Vite 8 + TypeScript — client 2D trình duyệt, pixelArt, Y-sorting
- Colyseus 0.18 + Express 5 — server authoritative, WebSocket, chia room theo bản đồ/instance
- PostgreSQL + pg — tài khoản/nhân vật/kinh tế; Redis khi cần cache/hàng đợi/sự kiện
- pnpm + Docker Compose — môi trường dev/deploy một cổng, render.yaml/VPS
- Nạp atlas theo map/chương (bổ sung thật cần) — thay PNG lẻ 132MB, tải theo khu vực, preload cảnh kế
- Animation 3 lớp (bổ sung thật cần):
  - Khung vẽ tay/sinh sheet: idle/walk 4 hướng/attack/cast/hurt/death/meditate/life cho nhân vật chính, boss, hồn thú quan trọng
  - Procedural pose `poses.ts`: phủ NPC/quái thường, chuyển pose mượt, tôn trọng giảm chuyển động
  - Tween/FX `skill-fx.ts` + particle Phaser: hồn kỹ theo cơ chế × thú tính × vòng, tên chiêu ult, rung màn hình có kiểm soát, SFX thi triển
- Ánh sáng/đồ họa đẹp (bổ sung thật cần): chuẩn phong cách duy nhất, bóng đổ dưới chân, ambient ngày/đêm, đèn/cửa sổ phát sáng, thời tiết theo vùng, parallax map, postFX nhẹ (glow/vignette) có ngân sách FPS
- UI tiên hiệp đồng bộ: panel gỗ ngọc, icon vẽ tay, minimap theo vùng, HUD mobile ngang vùng chạm ≥44px
- Âm thanh: nhạc nền theo vùng/chương, SFX chiến đấu/UI, tắt tiếng/reduced motion
- Kiểm chứng: typecheck, test node, load test, E2E trình duyệt desktop + mobile ngang, CI cổng merge
- Vận hành: backup/restore DB, monitoring, admin/GM, anti-cheat/rate limit, portal/giftcode

## 3. Không cần thêm

- Không đổi engine (Unity/Godot/Blender) — Phaser đúng cho 2D pixel web, đổi chỉ tốn port lại
- Không sinh hình trong repo game lúc chạy — hình sản xuất ở repo catalog, duyệt rồi mới đóng gói
- Không React/Tailwind overlay khi HUD Phaser đang chạy được — chỉ thêm nếu panel phức tạp vượt khả năng hiện tại
- Không Redis/microservice sớm — thêm khi đo được nghẽn thật

## 4. Thứ tự bổ sung ưu tiên

1. Catalog: dữ liệu JSON nguồn + script sinh HTML/atlas + nghiệm thu giải mã ảnh
2. Game: nạp atlas theo map + nén WebP (giảm tải đầu)
3. Animation: khung hurt/death/idle cho NPC/quái/boss + tên chiêu ult/SFX skill
4. Đồ họa: chuẩn phong cách + ánh sáng ngày/đêm + bóng đổ/parallax
5. Chia room Colyseus theo map khi người chơi đông thật
