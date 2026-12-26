# Prompt chuẩn cho Muse: nhân vật, trang bị, chân dung

> Với nhân vật và chân dung, dùng [quy trình ImageGen và prompt dự phòng Muse](PROMPT-IMAGEGEN-MUSE.md). Tài liệu dưới đây ghi lại bộ Muse cũ và hướng dẫn trang bị.

## Đã có và còn thiếu

| Phần | Tình trạng |
|---|---|
| Sheet đi 14 người, sheet hành động 12 Đạo Ảnh, chân dung 14 người, 16 trang bị | Đã duyệt, nằm ở [assets/muse/sheets](../assets/muse/sheets/README.md). **Không vẽ lại** |
| Bảng tách lớp (A) | Mới có Tần Mặc và Lạc Thanh Y, ở `raw/muse/lop-*.png` |
| Lớp theo từng khung đi (D) | Chưa thử |

Dùng file này khi vẽ **người mới, trang phục mới, trang bị mới**, hoặc khi làm tiếp phần tách lớp.

## Thứ tự và ảnh đính kèm

Đính kèm đúng **thứ tự** trong bảng, vì prompt gọi ảnh theo số.

| Ảnh cần vẽ | Prompt | Tỉ lệ | Ảnh 1 | Ảnh 2 | Ảnh 3 |
|---|---|---|---|---|---|
| 1. Bảng tách lớp | A | 4:3 | `muse-style-reference.png` | `muse-layer-reference.png` | |
| 2. Sheet đi | B | 1:1 | bảng tách lớp vừa chọn | `muse-style-reference.png` | `assets/muse/sheets/nhan-vat/anim-char.png` |
| 3. Dáng khép chân, chỉ khi cần | B2 | 1:1 | sheet đi vừa chọn | | |
| 4. Sheet hành động | C | 1:1 | bảng tách lớp vừa chọn | `muse-style-reference.png` | `assets/muse/sheets/nhan-vat/cast-lamnghich.png` |
| 5. Chân dung | F | 1:1 | bảng tách lớp vừa chọn | `muse-portrait-reference.png` | |
| 6. Lớp theo khung đi | D | 1:1 | sheet đi đã duyệt | | |
| Trang bị rời | E | 1:1 | `muse-style-reference.png` | | |

`anim-char.png` làm mẫu bước đi vì sheet này đổi bước rõ ở cả 4 hướng. `cast-lamnghich.png` làm mẫu tư thế.

## Bốn quy tắc không đổi

1. **Lấy sheet nguyên.** Không để Muse tự cắt khung, đổi cỡ hay xóa nền. Lượt đầu Muse cắt theo lưới đều nên 416 khung bị mất chân, cụt vũ khí và lệch cỡ người.
2. **Không ánh sáng trên nền magenta.** Hào quang, vệt kiếm, hạt sáng hòa vào nền thành viền hồng, không tách sạch được. Game tự thêm hiệu ứng.
3. **Mỗi người vẽ từ một bảng tách lớp.** Bảng này là nguồn nhận dạng cho mọi sheet sau, nên phải đạt rồi mới vẽ tiếp.
4. **Giữ nguyên các khối viết hoa** (`STYLE`, `PROPORTIONS`, `SPACING`, `BACKGROUND`, `OUTPUT`). Chỉ thay phần trong ngoặc vuông. Nhờ vậy cả đội hình cùng một nét.

Mỗi ảnh mở một lượt mới. Lưu kết quả vào `raw/muse/`.

## Prompt A: bảng tách lớp

Thay `[CHARACTER]` và `[LAYERS]`.

```text
Image 1 is the STYLE reference: copy only its art style, not its characters. Image 2 is the LAYOUT reference: copy only how it shows one full figure and the same outfit taken apart, not its character, wings or colors.

Create a character layer sheet for a 2D xianxia game. Original character, not based on any existing franchise.

CHARACTER: [CHARACTER]

LEFT THIRD: the complete dressed character, one single figure, standing upright, facing the viewer straight on, arms slightly away from the body, both feet flat and visible.

RIGHT TWO THIRDS: the same outfit taken apart into separate pieces, each drawn once, front view, neatly spaced: [LAYERS].
Each piece is complete and empty: no body, head, hands or mannequin inside, and hidden parts are drawn in full (the robe is whole under the sash). Every piece has exactly the same design, colors, pixel style and size as on the full figure: the robe piece is as tall as the robe on the body, the hair piece is as wide as the hair on the head.
Any long weapon on the back is one rigid straight object: the part above the shoulder and the part below the hip line up on one straight line behind the body.

STYLE: Chinese xianxia immortal-cultivation fantasy, matching the attached style reference: detailed high-resolution pixel art, elegant layered hanfu robes with crossed collars, wide or fitted sleeves, split flowing skirt panels, long ribbons, fine embroidered hems, sashes with jade pendants and tassels, ornate hair crowns and hairpins, long flowing hair. Rich fabric folds with soft shading. One continuous near-black brown outline (#261820) of even thickness. Soft warm light from the upper left. Readable at small size.

PROPORTIONS: full body 4.5 to 5 heads tall: from the top of the hair to the chin is about one fifth of the standing height. Slim and graceful with natural limbs. Not chibi, no oversized head.

SPACING: wide empty magenta gaps. No piece touches another piece, the figure or the image edge.

BACKGROUND: one flat solid magenta (#FF00FF) everywhere, also in the gaps between hair strands, arms and legs. No gradient, no floor, no cast shadow, no glow. Every edge is crisp; nothing is semi-transparent.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.

Do not add: extra pieces, extra weapons, other people, animals, wings, magic effects or particles; no text, numbers, labels, borders or grid lines; no Western medieval or modern clothing; no magenta, hot pink or bright purple on the art.
```

## Prompt B: sheet đi

Thay `[CHARACTER]`.

```text
Image 1 is the layer sheet of this character. Image 2 is the STYLE reference only. Image 3 is the POSE reference only. Use the full figure on the left side of the layer sheet as the only identity reference. Draw the SAME person in every frame: same face, hair, clothes, colors, weapon, body proportions, pixel style and outline. Draw only complete dressed figures, never the separate pieces.

CHARACTER: [CHARACTER]

SHARED ANIMATION TEMPLATE: every character of this game uses the same template. Copy the grid, step timing, body height in the cell, ground line and camera angle of the pose reference, but none of its face, hair, clothes or weapon.

Create a walk-cycle sprite sheet: exactly 16 full-body figures in an even grid of 4 columns and 4 rows.

ROWS (direction):
Row 1: walking toward the viewer, front view.
Row 2: walking to the LEFT side of the image, pure side profile, nose pointing left.
Row 3: walking to the RIGHT side of the image, pure side profile, nose pointing right.
Row 4: walking away from the viewer, back view, face not visible.

COLUMNS (step), the same in every row:
Column 1, CONTACT: a wide step, left foot in front.
Column 2, PASSING: feet together. The supporting leg is straight and vertical under the body, the other foot is lifted just off the ground right beside the supporting ankle. The skirt hangs narrow.
Column 3, CONTACT: a wide step, right foot in front.
Column 4, PASSING: feet together again, with the other foot lifted.
The four columns must NOT be copies of each other. In rows 1 and 4 the foot that is closer to the viewer changes sides between column 1 and column 3. Both feet are visible below the hem in every frame, even under a long robe.
Hair, sleeves, skirt panels and ribbons sway gently but keep the same length and shape.

CONSISTENCY: every figure has the same height and head size. In each row all feet rest on one shared ground line and the body stays centered in its cell. The weapon stays in the same place on the body in all 16 frames and on the correct side in the left and right views. Hair, robe, sash, boots and weapon stay clearly separated by color and outline.

STYLE: Chinese xianxia immortal-cultivation fantasy, matching the attached style reference: detailed high-resolution pixel art, elegant layered hanfu robes with crossed collars, wide or fitted sleeves, split flowing skirt panels, long ribbons, fine embroidered hems, sashes with jade pendants and tassels, ornate hair crowns and hairpins, long flowing hair. Rich fabric folds with soft shading. One continuous near-black brown outline (#261820) of even thickness. Soft warm light from the upper left. Readable at small size.

PROPORTIONS: full body 4.5 to 5 heads tall: from the top of the hair to the chin is about one fifth of the standing height. Slim and graceful with natural limbs. Not chibi, no oversized head.

SPACING: each figure fills about 70% of its cell height, with a wide empty magenta gap on all four sides. No hair, ribbon, cloth, foot or weapon touches a neighboring figure, crosses into another cell or reaches the image edge.

BACKGROUND: one flat solid magenta (#FF00FF) everywhere, also in the gaps between hair strands, arms and legs. No gradient, no floor, no cast shadow, no glow. Every edge is crisp; nothing is semi-transparent.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.

Do not add: magic effects, particles or extra weapons; no text, numbers, labels, borders or grid lines; no Western medieval or modern clothing; no magenta, hot pink or bright purple on the art.
```

## Prompt B2: dáng khép chân

Chỉ dùng khi sheet đi có cột 2 và 4 của hai hàng quay ngang vẫn dạng chân. Người mặc áo dài hay bị lỗi này. Script sẽ ghép hai dáng này vào sheet đi.

```text
The attached image is the walk sheet of this character. Draw the SAME person: same face, hair, clothes, colors, weapon, body proportions, pixel style and outline.

Draw exactly 2 full-body figures side by side, both in the PASSING step of a walk:
Left figure: pure side profile facing the LEFT edge of the image.
Right figure: pure side profile facing the RIGHT edge of the image.

PASSING STEP: the legs are together, not apart. The supporting leg is straight and vertical under the body with the foot flat. The other foot is lifted just off the ground directly beside the supporting ankle. The two feet overlap. The robe hangs narrow and straight down.

Both figures have the same height and stand on one shared ground line, with a wide empty magenta gap between them.

BACKGROUND: one flat solid magenta (#FF00FF) everywhere, also in the gaps between hair strands, arms and legs. No gradient, no floor, no cast shadow, no glow. Every edge is crisp; nothing is semi-transparent.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.

No text, no effects.
```

## Prompt C: sheet hành động

Thay `[CHARACTER]` và `[ATTACK]`. Người trong sheet này thường to hơn và đầu to hơn sheet đi một chút. Cỡ người được thu lại khi đóng gói, nên không cần vẽ lại vì lý do đó.

```text
Image 1 is the layer sheet of this character. Image 2 is the STYLE reference only. Image 3 is the POSE reference only, except for the ATTACK row. Use the full figure on the left side of the layer sheet as the only identity reference. Draw the SAME person in every frame: same face, hair, clothes, colors, weapon, body proportions, pixel style and outline. Draw only complete dressed figures, never the separate pieces.

CHARACTER: [CHARACTER]

SHARED ANIMATION TEMPLATE: every character of this game uses the same template. Copy the grid, step timing, body height in the cell, ground line and camera angle of the pose reference, but none of its face, hair, clothes or weapon.

Create an action sprite sheet: exactly 16 full-body figures in an even grid of 4 columns and 4 rows. In all rows the character is turned three-quarters toward the RIGHT side of the image.

Row 1, ATTACK: [ATTACK]
Column 1 wind-up, column 2 strike begins, column 3 full extension, column 4 recovery.
Draw the whole weapon in every frame. In column 3 the body stands on the left side of its cell so that the extended weapon still ends well inside the same cell.

Row 2, CASTING: standing, weapon in its resting place on the body.
Column 1 hands come together, column 2 cultivator hand seal in front of the chest, column 3 one open palm pushed forward to the right, column 4 standing with the arms lowered.

Row 3, MEDITATION: sitting cross-legged in lotus pose, eyes closed, hands resting on the lap, weapon not visible. All 4 columns are almost identical, with only a slight breathing movement.

Row 4, DAILY LIFE, weapon not visible:
Columns 1 and 2: sitting on the ground, holding a short bamboo fishing rod, tiny change between the two. Rod only, NO fishing line.
Columns 3 and 4: kneeling and planting one small green spirit herb with the hands, tiny change between the two.

CONSISTENCY: the head has the same size in all 16 frames. Seated and kneeling figures are shorter because of the pose, never enlarged to fill the cell. In each row everything rests on one shared ground line.

STYLE: Chinese xianxia immortal-cultivation fantasy, matching the attached style reference: detailed high-resolution pixel art, elegant layered hanfu robes with crossed collars, wide or fitted sleeves, split flowing skirt panels, long ribbons, fine embroidered hems, sashes with jade pendants and tassels, ornate hair crowns and hairpins, long flowing hair. Rich fabric folds with soft shading. One continuous near-black brown outline (#261820) of even thickness. Soft warm light from the upper left. Readable at small size.

PROPORTIONS: full body 4.5 to 5 heads tall: from the top of the hair to the chin is about one fifth of the standing height. Slim and graceful with natural limbs. Not chibi, no oversized head.

SPACING: a standing figure fills about 60% of its cell height, with a wide empty magenta gap on all four sides. No weapon, rod, hair, ribbon or cloth touches a neighboring figure, crosses into another cell or reaches the image edge.

BACKGROUND: one flat solid magenta (#FF00FF) everywhere, also in the gaps between hair strands, arms and legs. No gradient, no floor, no cast shadow, no glow. Every edge is crisp; nothing is semi-transparent.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.

Do not add: sword trails, magic effects, light, particles or extra weapons; no text, numbers, labels, borders or grid lines; no Western medieval or modern clothing; no magenta, hot pink or bright purple on the art.
```

## Prompt D: lớp theo từng khung đi

**Chưa thử, đừng chạy hàng loạt.** Thử một lớp áo của Tần Mặc trước. Đạt thì game thay được **hình dáng** món đồ. Không đạt thì game vẫn đổi được **màu** bằng bản đồ lớp như hiện tại.

Chạy một lần cho mỗi lớp, thay `[LAYER]` bằng từng món trong dòng Lớp của nhân vật.

```text
Edit the attached 4x4 walk sheet. Keep ONLY this layer in all 16 frames: [LAYER].

Erase everything else and replace it with flat solid magenta (#FF00FF). The kept layer stays at exactly the same position, size, angle, colors and pixels as in the attached sheet: do not move, rescale, re-center or redraw it. Where another part was covering this layer, complete the hidden area in the same style. If the layer is not visible in a frame, leave that cell empty magenta.

Same canvas size and same 4 by 4 grid. No body, no text, no shadow, no new details.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.
```

Riêng lớp thân nền thì thay dòng `Keep ONLY` bằng:

```text
Keep ONLY the base body in all 16 frames: head, face, hands and feet, with short plain tied-back hair, dressed in a plain modest off-white long-sleeved inner robe and long trousers.
```

## Prompt E: trang bị rời

Mỗi món vẽ đủ 4 hướng. Thay `[ITEM]`, ví dụ:

- **Cánh:** `a pair of compact white and pale-gold spirit feather wings, folded close, each wing about half the height of a person`
- **Pháp bảo:** `a small round crystal orb with one thin gold ring and a short jade tassel`
- **Đỉnh:** `a small three-legged bronze alchemy cauldron with cloud engravings, no fire and no smoke`
- **Ngọc quan:** `a small silver and jade hair crown with one hairpin and a short tassel`

```text
The attached image is the STYLE reference only: copy its art style, not its characters.

Create an equipment sheet for a 2D xianxia game: ONE item, drawn 4 times in an even 2 by 2 grid.
ITEM: [ITEM]

Top left: front view, as worn by a character facing the viewer.
Top right: side view, as worn by a character facing LEFT.
Bottom left: side view, as worn by a character facing RIGHT.
Bottom right: back view, as worn by a character facing away.

The item is alone and empty: no body, head, hands or mannequin. Same design, colors and length in all 4 views. Each view, including tassels and ribbons, fits inside the middle 70% of its own quarter of the image.

STYLE: Chinese xianxia immortal-cultivation fantasy, matching the attached style reference: detailed high-resolution pixel art, elegant layered hanfu robes with crossed collars, wide or fitted sleeves, split flowing skirt panels, long ribbons, fine embroidered hems, sashes with jade pendants and tassels, ornate hair crowns and hairpins, long flowing hair. Rich fabric folds with soft shading. One continuous near-black brown outline (#261820) of even thickness. Soft warm light from the upper left. Readable at small size.

BACKGROUND: one flat solid magenta (#FF00FF) everywhere, also in the gaps between hair strands, arms and legs. No gradient, no floor, no cast shadow, no glow. Every edge is crisp; nothing is semi-transparent.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.

Do not add: other items, magic glow or particles; no text, numbers, labels, borders or grid lines; no Western medieval or modern clothing; no magenta, hot pink or bright purple on the art.
```

## Prompt F: chân dung hội thoại

Thứ tự 6 biểu cảm khớp với game, đừng đổi. Nền trời và hào quang do script thêm sau.

```text
Image 1 is the layer sheet of this character: use the full figure for identity. Image 2 is the LAYOUT reference only: copy its 3 by 2 arrangement and framing, but not its person, borders, backgrounds or light.

Create a portrait expression sheet of ONE character: 6 bust portraits in an even grid of 3 columns and 2 rows.
CHARACTER: [CHARACTER]

Top row, left to right: calm and neutral; gentle happy smile; surprised with wide eyes.
Bottom row, left to right: sad; angry; enlightened with gently closed eyes and a faint peaceful smile.

Same person, hair, clothes, head size, head position and camera angle in all 6 portraits: ONLY the facial expression changes. Colors and lighting stay normal and identical in all 6. Body turned slightly to the right, collar closed.
Hair, ornaments and shoulders stay inside their own cell, with a wide empty magenta gap to every neighbor and to the image edge.

Detailed high-resolution pixel art in the style of the layer sheet, one continuous near-black brown outline (#261820).

BACKGROUND: one flat solid magenta (#FF00FF) everywhere, also in the gaps between hair strands, arms and legs. No gradient, no floor, no cast shadow, no glow. Every edge is crisp; nothing is semi-transparent.

OUTPUT: one single PNG image at the highest resolution, exactly as generated. Do not slice it into frames, crop, resize, or remove the background.

Do not add: halo, golden light, rim light, sparkles, scenery, hands, other people; no text, numbers, labels, borders or grid lines; no Western medieval or modern clothing; no magenta, hot pink or bright purple on the art.
```

Riêng **Ách** đeo mặt nạ kín: thay hai dòng biểu cảm bằng 6 góc nghiêng đầu, giữ mặt nạ trắng trơn:

```text
Top row, left to right: head straight; head tilted slightly up and to the side; head pulled back.
Bottom row, left to right: head lowered; head lowered and turned, chin forward; head slightly raised, shoulders relaxed.
The mask stays plain white with no face in all 6.
```

## Nhân vật

Theo mục Ngoại hình trong `docs/story/`. Họa tiết thêu, ngọc bội, mão tóc là chi tiết tiên hiệp thêm vào, truyện không ghi. Chỗ khác truyện hoặc tự chọn ghi ở *Đề xuất*. Lời và hình đã duyệt khác nhau thì theo **hình đã duyệt**.

### 1. Tần Mặc (CHR-001), `anim-lamnghich`, `cast-lamnghich`

*Đề xuất:* áo xám chì của Thương Tông dựng thành đạo bào võ tu; tóc lởm chởm theo truyện nhưng buộc nửa đầu cho hợp tiên hiệp.

`[CHARACTER]`

```text
a lean, wiry teenage boy, a spear cultivator. Black shoulder-length hair with jagged uneven ends, half tied up with a plain dark cord. Ash-gray eyes, serious face. A pale ring-shaped scar on his left wrist. Layered lead-gray cultivator robe with crossed collar, silver cloud embroidery on the hems, split skirt panels over dark trousers, black sash with one small bone pendant, dark leather bracers, black cloth boots. Weapon: one long spear with a dark shaft, a silver-steel blade and a dull-blue tassel, strapped diagonally across his back: the blade rises above his left shoulder and the butt of the shaft comes out below his right hip, one straight unbroken line.
```

`[LAYERS]`

```text
hair with its cord; robe; dark trousers; sash with bone pendant; pair of boots; pair of bracers; spear
```

`[ATTACK]`

```text
a two-handed spear thrust to the right.
```

### 2. Lạc Thanh Y (CHR-002), `anim-diepv`, `cast-diepv`

`[CHARACTER]`

```text
a tall young woman, a sword cultivator, with a perfectly straight posture. Black hair in a high ponytail tied with a silver cord and a small silver crown, the tail reaching her waist. Light brown eyes, direct gaze. Immaculate layered sky-blue sword-sect robe with a white inner collar, silver wind-pattern embroidery, flowing skirt panels, dark blue sash with a white jade pendant and long ribbons, white boots. A cloth wrap around her right wrist. Weapon: one slim straight jian sword in a pale blue scabbard with a silver guard, worn at her left hip.
```

`[LAYERS]`

```text
hair with silver crown and cord; robe; sash with jade pendant and ribbons; pair of boots; sword in its scabbard; the drawn sword
```

`[ATTACK]`

```text
a fast one-handed sword thrust to the right.
```

### 3. Hạ Hầu Liệt (CHR-003), `anim-namcung`, `cast-namcung`

*Đề xuất:* kiểu áo và cách đeo đao.

`[CHARACTER]`

```text
a tall, broad-shouldered young man, a fire saber cultivator, with sun-tanned skin. Long dark red hair roughly tied back with a leather cord. Amber eyes, confident grin. A wolf-tooth necklace. Three parallel claw scars on his bare right shoulder. Layered rust-red robe worn off the right shoulder, flame embroidery in dull gold on the hems, wide brown leather belt with a red tassel, loose dark trousers, brown leather boots. Weapon: one broad single-edged dao saber with a reddish-brown steel blade, carried on his back.
```

`[LAYERS]`

```text
hair with leather cord; robe; belt with tassel; pair of boots; wolf-tooth necklace; saber
```

`[ATTACK]`

```text
a powerful two-handed downward saber slash to the right.
```

### 4. Tiêu Chiêu Nguyệt (CHR-004), `anim-uyennhi`, `cast-uyennhi`

*Đề xuất:* bộ áo ở Vạn Linh Cốc, không phải triều phục; màu áo tự chọn.

`[CHARACTER]`

```text
a small, nimble teenage girl, a spirit-beast cultivator. Long black hair in one thick braid decorated with small white and brown feathers. Large brown eyes, one small mole under her right eye. Modest layered cream and moss-green robe with long sleeves, leaf and moon embroidery on the hems, knee-length skirt panels over long trousers, brown cloth sash with small wooden beads, woven straw shoes. Weapon: one pale green jade flute with a white tassel, tucked into her sash.
```

`[LAYERS]`

```text
braided hair with feathers; robe; sash with beads; pair of shoes; jade flute
```

`[ATTACK]`

```text
she draws the jade flute and swings it to the right like a short baton.
```

### 5. Tô Vấn (CHR-101), `anim-thanhthuy2`, `cast-thanhthuy`

`[CHARACTER]`

```text
a slender scholarly man in his twenties, a formation cultivator. Long black hair, half tied up with a small dark-silver crown and a gray ribbon. Narrow single-lidded eyes, a faint smile. Layered smoke-gray scholar robe with wide sleeves, thin silver spider-thread embroidery on the hems, darker gray sash with a small bronze compass pendant, black cloth boots. Thin silver threads wound around his fingers. Weapon: one folding paper fan whose ribs end in tiny flags, held closed in his right hand.
```

`[LAYERS]`

```text
hair with crown and ribbon; robe; sash with compass pendant; pair of boots; open fan; closed fan
```

`[ATTACK]`

```text
he snaps the fan open and sweeps it to the right.
```

### 6. Cầm Vân Khanh (CHR-104), `anim-tuyetvu`, `cast-tuyetvu`

`[CHARACTER]`

```text
a delicate, graceful young woman, a music cultivator. Very long loose black hair with one jade hairpin shaped like a mythical luan bird. Calm, gentle face. Modest layered white robe with sky-blue borders, wide flowing sleeves, feather and cloud embroidery, blue sash with long ribbons and a jade pendant, white shoes. Weapon: one slim dark-wood seven-string guqin zither with a blue tassel, carried upright on her back.
```

`[LAYERS]`

```text
hair with jade hairpin; robe; sash with ribbons and pendant; pair of shoes; guqin zither
```

`[ATTACK]`

```text
she holds the zither level in front of her with one arm and plucks the strings sharply toward the right.
```

### 7. Mạnh Kình (CHR-107), `anim-langhau`, `cast-langhau`

`[CHARACTER]`

```text
a tall, sturdy young officer, a thunder spear cultivator, with wind-burned skin and a square face. Black hair in a tight warrior topknot with a small steel crown. A horizontal scar across his chin. Ornate light steel-gray lamellar armor with engraved lightning patterns over a layered dark blue robe, a short gray wolf-fur cloak on the shoulders, armored sash with a yellow tassel, dark boots. No helmet. Fully human. Weapon: one long spear with a dark shaft, a bright steel blade and a yellow tassel, strapped diagonally across his back: the blade rises above his left shoulder and the butt of the shaft comes out below his right hip, one straight unbroken line.
```

`[LAYERS]`

```text
hair with steel crown; armor and robe; wolf-fur cloak; sash with tassel; pair of boots; spear
```

`[ATTACK]`

```text
a wide two-handed spear sweep to the right.
```

### 8. Lạc Kinh Hồng (CHR-203), `anim-chudat2`, `cast-chudat`

`[CHARACTER]`

```text
a tall man, thin as a blade, a sword master who looks about forty. Long black hair with silver streaks, neatly tied under a slim silver crown. Cold, handsome face. Spotless layered pure white sword-sect robe with pale silver wind embroidery, long straight skirt panels, narrow silver-gray sash with a white jade pendant, white boots. Weapon: one long straight jian sword in a white and dark-blue scabbard, worn at his left hip.
```

`[LAYERS]`

```text
hair with silver crown; robe; sash with jade pendant; pair of boots; sword in its scabbard; the drawn sword
```

`[ATTACK]`

```text
a precise one-handed horizontal sword slash to the right.
```

### 9. Hạ Hầu Trấn (CHR-302), `anim-thacsen`, `cast-thacsen`

`[CHARACTER]`

```text
a massive, rock-solid old warrior, a grandmaster saber cultivator, with sun-darkened skin. Completely shaved bald head, short trimmed gray beard. A claw-shaped burn scar from his neck to his chest. Ornate dark crimson leather armor with engraved tiger patterns over a layered black robe, long black cloak with a dull-gold border, wide armored belt with a tiger-head buckle, heavy black boots. Weapon: one huge saber curved like a crescent moon, black spine and dark red edge, carried on his back over the cloak.
```

`[LAYERS]`

```text
armor and robe; black cloak; belt with tiger buckle; pair of boots; crescent saber
```

`[ATTACK]`

```text
a heavy two-handed overhead saber chop to the right.
```

### 10. Tịch Dao (CHR-309), `anim-liumy`, `cast-liumy`

*Đề xuất:* áo tím dễ lẫn nền magenta nên dùng tím ngả xanh.

`[CHARACTER]`

```text
a tall, elegant mature woman with a long neck, the matriarch of a music sect. Silver-white hair pinned in a high ornate bun with one black pearl hairpin and thin silver chains. Half-closed eyes as if listening, pale lips. Modest layered very dark blue-violet robe (#2E2350) with wide flowing sleeves, embroidered with seven thin parallel silver lines, long skirt panels, silver-gray sash with a black pearl pendant, dark shoes. No pink and no bright purple. Weapon: one long, slim seven-string guqin zither with a bone-white body, carried upright on her back.
```

`[LAYERS]`

```text
hair with black pearl hairpin; robe; sash with pearl pendant; pair of shoes; bone-white guqin zither
```

`[ATTACK]`

```text
she holds the zither level in front of her with one arm and strikes the strings toward the right.
```

### 11. Vân Hạc (CHR-404), `anim-thienco`, `cast-thienco`

*Đề xuất:* bỏ hạc trên vai, để không phải vẽ khớp hạc trong 32 khung.

`[CHARACTER]`

```text
a tall, thin old man, an immortal Taoist master. Long pure white hair with a topknot and a carved white jade crown, long white beard down to his chest. Calm, dignified face. Layered white Taoist robe with very wide sleeves and wide black borders like crane feathers, faint silver crane embroidery, black sash with long ribbons, black cloth boots. Weapon: one fist-sized square white jade seal with a small golden bird on top, hanging from his sash.
```

`[LAYERS]`

```text
hair with jade crown; beard; robe; sash with ribbons; pair of boots; jade seal
```

`[ATTACK]`

```text
he raises the jade seal in one hand and stamps it forward to the right.
```

### 12. Ách (CHR-406), `anim-donthien2`, `cast-donthien`

`[CHARACTER]`

```text
a skeletal, gaunt man with ash-gray skin and dark veins on his neck, a priest of a dark cult. Layered black hooded robe covering the whole body, hood up, tattered split hems with faint dark-gray rune embroidery, black rope sash with small bone charms. A smooth blank white mask with no eyes, no mouth and no markings. Gray bony hands, black wrapped boots. Weapon: one black long-handled sickle with a narrow dark steel blade, carried on his back.
```

`[LAYERS]`

```text
blank white mask; hooded robe; rope sash with bone charms; pair of boots; sickle
```

`[ATTACK]`

```text
a wide two-handed sickle sweep to the right.
```

### Người chơi nam, `char`

Vẽ tay không, để game đặt vũ khí của từng hệ vào tay. Chỉ cần prompt A, B, D, F; động tác khác game tự tạo từ khung đi.

`[CHARACTER]`

```text
a handsome young male cultivator with a calm face. Long black hair, half tied in a topknot with a small silver and jade crown, the rest flowing down his back. Layered white cultivator robe with pale blue cloud embroidery, crossed collar, wide sleeves, split skirt panels over dark trousers, dark blue sash with a jade pendant, a gold tassel and two short ribbons, dark blue cloth shoes. Empty hands, no weapon anywhere.
```

`[LAYERS]`

```text
hair without the crown; silver and jade crown; robe; sash with pendant and ribbons; pair of shoes
```

### Người chơi nữ, `charf`

Vẽ tay không, để game đặt vũ khí của từng hệ vào tay. Chỉ cần prompt A, B, D, F; động tác khác game tự tạo từ khung đi.

`[CHARACTER]`

```text
a graceful young female cultivator with a gentle face. Long black hair, partly pinned up with a pale peony flower and small gold hairpins, the rest flowing down her back with two short ribbons. Modest layered ivory robe with soft peach borders and gold floral embroidery, crossed collar, wide sleeves, long skirt panels, peach sash with a small bow and a gold tassel, ivory cloth shoes. Empty hands, no weapon and no fan anywhere.
```

`[LAYERS]`

```text
hair without ornaments; peony and hairpins; robe; sash with bow and tassel; pair of shoes
```

## Kiểm trước khi gửi hình

Mọi ảnh:

- [ ] Một file PNG nguyên, nền magenta phẳng, không bóng, không chữ, không ánh sáng.
- [ ] Đặt cạnh `muse-style-reference.png` thấy cùng một bộ.
- [ ] Không hình nào chạm hình khác hoặc chạm mép ảnh.
- [ ] Mặt, tóc, áo, vũ khí giống bảng tách lớp.

Theo từng loại:

- [ ] **A:** đủ món, mỗi món nguyên vẹn, đúng cỡ như trên người. Vũ khí sau lưng là một đường thẳng.
- [ ] **B:** đủ 16 hình. Hàng 2 quay **trái**, hàng 3 quay **phải**. Cột 1 và 3 dạng chân, cột 2 và 4 khép chân.
- [ ] **C:** đủ 16 hình. Vũ khí ở cột 3 hàng đánh không bị cụt và không lấn ô bên cạnh. Cần câu không có dây.
- [ ] **E:** đủ 4 hướng, dài bằng nhau, tua rua không bị cắt.
- [ ] **F:** đủ 6 biểu cảm đúng thứ tự, không hào quang, màu da và áo giống nhau ở cả 6 ô.

Tên file: `lop-<mã>.png` (A), `anim-<mã>.png` (B), `buoc-<mã>.png` (B2), `cast-<mã>.png` (C), `anim-<mã>-<lớp>.png` (D), `trang-bi-<mã>-<món>.png` (E), `portrait-<mã>.png` (F). Mã lấy từ tiêu đề nhân vật. Giữ mã cũ vì code game gọi theo mã đó.

## Câu sửa khi hình bị lỗi

Đính kèm hình lỗi trước, bảng tách lớp sau, rồi dùng câu phù hợp. Sửa hai lần vẫn sai thì vẽ lại từ bảng tách lớp, đừng sửa chồng tiếp.

| Lỗi | Cách sửa |
|---|---|
| Muse gửi khung đã cắt | `Do not draw anything new. Send the ORIGINAL full sheet exactly as generated: not sliced, not cropped, not resized, magenta background kept, one PNG.` |
| Chân không khép ở hàng quay ngang | Dùng prompt B2 |
| Chân không đổi, hoặc lộ đế giày to, ở hàng trước và hàng sau | Vẽ lại hai hàng đó bằng prompt trong [issue #3](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/issues/3) |
| Hình chạm nhau, lấn ô | `Keep the characters identical but scale every figure down slightly and leave a wide magenta gap between all figures. No weapon or cloth crosses into another cell.` |
| Có hào quang, ánh sáng | `Keep everything else identical. Remove all halo, glow, golden light, rim light and sparkles. Normal colors and lighting, crisp outline, flat #FF00FF background.` |
| Lẫn trái, phải | `Keep everything else identical. Row 2 must face the LEFT edge of the image and row 3 must face the RIGHT edge.` |
| Khác bảng tách lớp | `Match the face, hair, clothes and weapon of the full figure in the layer sheet exactly in all frames.` |
| Chưa ra chất tiên hiệp | `Keep the pose and layout identical. Redraw in the xianxia style of the style reference: layered hanfu, flowing panels and ribbons, embroidered hems, jade ornaments.` (đính kèm thêm ảnh phong cách) |
| Vũ khí sau lưng gãy khúc | `Keep everything else identical. The weapon on the back is one rigid straight shaft: the part above the shoulder and the part below the hip lie on one straight line behind the body.` |
| Món rời sai cỡ hoặc dính thân người | `Keep everything else identical. Each separate piece is empty clothing with no body inside, at exactly the size it has on the full figure.` |
| Trang bị bị cắt mép | `Keep the same item, colors and 2 by 2 layout. Scale all four views down equally so each one fits inside its own quarter with a wide empty margin.` |
| Đầu quá to ngay ở bảng tách lớp hoặc sheet đi | Vẽ lại. Nhờ Muse thu đầu trên hình có sẵn đã thử và không được |
| Nền không phẳng | `Keep the figures identical. Replace the background with one flat solid #FF00FF, no shadow and no gradient.` |
