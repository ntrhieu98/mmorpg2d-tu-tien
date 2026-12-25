# Chốt animation hướng lai — Vạn Hồn Vấn Đạo (26/12/2026)

Người dùng chốt ngày 26/12/2026:

- **Nhân vật người chơi: tách lớp + rig nhẹ, custom được.** Một base body, điểm neo chung;
  part tóc/mặt/giáp/cape/vũ khí/thời trang thay nhau; nhuộm màu tóc/mắt/da/giáp bằng
  palette-swap/tint. Đây là nơi custom và thời trang endgame.
- **NPC/quần chúng: pose procedural** (`poses.ts` 9 pose từ sprite tĩnh).
- **Boss/hồn thú quan trọng: khung vẽ tay/sheet** sinh qua ComfyUI ở repo catalog.
- **Skills: FX tween/particle** (`skill-fx.ts`), lớn dần theo cảnh giới.

Sản xuất hình/animation ở repo catalog; repo game chỉ nạp atlas và phát animation.
Không rig toàn bộ NPC/quái; không khung nguyên khối cho nhân vật người chơi.
