# Ví dụ prompt chuẩn ComfyUI vẽ dựa theo bộ sprite có sẵn

Nhân vật: Tần Mặc (sprite gốc anim-lamnghich-*).

## Đầu vào
- Ảnh tham chiếu nhân vật: 1 khung đẹp nhất của bộ sprite sẵn (khóa tóc/áo/kiếm).
- Ảnh tư thế: từng khung animation cũ (khóa pose qua ControlNet).
- Seed cố định: 2026122601 cho mọi khung cùng nhân vật.

## Prompt dương (nguyên văn mọi khung)
same character as reference, young male cultivator, long black hair in high
ponytail, ivory white robe with jade green and crimson trim, gold belt,
sword at waist, chibi proportion about 4.5 heads, top-down 3/4 view,
painted game sprite, clean silhouette readable at small size, warm late
afternoon palette, thin dark violet outline, full body, plain magenta
background, no text

## Prompt âm
different character, different outfit, extra limbs, extra weapon, blurry,
photorealistic, 3d render, white background, text, watermark, purple fringe

## Tham số workflow
- img2img denoise 0.45-0.6 (thấp giữ gốc, cao đẹp hơn nhưng lệch)
- IPAdapter reference weight 0.7-0.85
- ControlNet pose/lineart weight 0.8-1.0 theo khung cũ
- SDXL 1024x1024, CFG 6-7, steps 28-35, sampler DPM++ 2M Karras
- LoRA phong cách game (nếu có) weight 0.6-0.8
- Batch: chạy lần lượt từng khung trong bộ, cùng seed + prompt nguyên văn

## Hậu xử lý
Tách nền magenta -> PNG trong suốt -> căn điểm neo chân -> đóng atlas ->
phát thử clip kiểm nhấp nháy -> duyệt mới gắn catalog/game.
