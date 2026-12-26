# Vạn Hồn Vấn Đạo — repo cốt truyện và catalog

Repo này giữ cốt truyện (`docs/story/`) và catalog hình để xem và duyệt. Game chạy ở repo [van-hon-ky](https://github.com/giathanh/van-hon-ky).

> Repo và hình đang công khai để thử nghiệm. Nguồn gốc các sprite cũ (`assets/reference/`) chưa được xác minh. Xem [Bản quyền hình](catalog/PROMPT-VA-CONG-NGHE-HINH-CATALOG.md#bản-quyền-hình).

## Dựng catalog

Chỉ cần Node, không phải cài thêm gì. Vẽ hình mới thì cần thêm ComfyUI và `uv`.

```sh
node tools/build-catalog.mjs          # kiểm tra rồi ghi catalog/van-hon-van-dao-catalog-tong.html
node tools/build-catalog.mjs --check  # chỉ kiểm tra, báo lỗi nếu HTML chưa được dựng lại
```

File HTML được sinh ra nên không lưu vào git: clone về thì chạy lệnh đầu để có. Đừng sửa tay. Có lỗi thì script dừng và không ghi file.

## Sửa ở đâu

| Muốn sửa | Sửa ở |
|---|---|
| Cốt truyện, thông số nhân vật, sự kiện, thế lực, võ hồn, timeline | `docs/story/` |
| Sprite của nhân vật có tên, nhãn hiện diện theo chương | `data/characters.json` |
| Quần chúng | `data/crowds.json` |
| Thời hạn sự kiện thế giới (tóm tắt tay từ docs) | `data/world-event-durations.json` |
| Nội dung khác của 19 mục | `data/sections/*.html` |
| Prompt, seed, trạng thái duyệt của hình sinh mới | `data/prompts.json`, phong cách chung ở `data/style.json` |
| Hình đã chốt, nhúng vào catalog | `assets/<loại>/<tên>.webp`, tên không trùng nhau giữa các thư mục |
| Hình cũ chưa vẽ lại, vẫn nhúng vào catalog | `assets/reference/<loại>/` |
| Bản cũ đã có hình mới thay, chỉ để tham khảo | `assets/reference/replaced/`, chỉ có trên máy, không lưu vào git; script dựng catalog không đọc |
| Sheet gốc cỡ lớn để giao cho game (PNG, WAV) | `assets/sheets/`, script dựng catalog không đọc thư mục này |

Trong `data/sections/`, gọi ảnh bằng `<img data-img="tên-ảnh">`. Dòng `<!-- gen:tên -->` là chỗ script chèn bảng sinh từ docs.

Script kiểm: đủ 45 thẻ mỗi chương, nhân vật khớp chương, sprite không trùng, ảnh thiếu/thừa/giống hệt nhau, ID có trong docs, anchor và link ngoài. Script chỉ kiểm phần đầu và độ dài file ảnh, nên vẫn cần mở catalog bằng trình duyệt để chắc ảnh hiện được.

## Vẽ hình mới

Nhân vật, trang bị và chân dung vẽ bằng Muse theo [prompt chuẩn](catalog/PROMPT-MUSE-NHAN-VAT.md). Hình đã đạt nằm ở [assets/sheets](assets/sheets/README.md). Phần dưới đây là cách vẽ bằng ComfyUI.

Khi một hình cũ được vẽ lại và chốt: chuyển bản cũ từ `assets/reference/<loại>/` sang `assets/reference/replaced/`, rồi đặt bản mới cùng tên vào `assets/<loại>/`. Hình trong `reference/` chỉ cao khoảng 150 px; cần ảnh rõ để gửi Muse thì lấy PNG cùng tên trong [bản phát hành v0.1.0-assets](https://github.com/ntrhieu98/van-hon-van-dao-story-catalog/releases/tag/v0.1.0-assets).

Chỉ cần khi thiếu sprite. ComfyUI chạy trên máy local, không chạy trong game hay trên server. Cách cài và vẽ: [comfyui/models.md](comfyui/models.md).

## Công nghệ

### Repo này: làm hình và dựng catalog

| Việc | Công nghệ |
|---|---|
| Dựng và kiểm catalog | Node, không thư viện ngoài (`tools/build-catalog.mjs`) |
| Dữ liệu | JSON trong `data/`, frontmatter YAML trong `docs/story/` |
| Trang catalog | Một file HTML/CSS/JS thuần, ảnh WebP nhúng base64, mở offline được |
| Vẽ sprite | ComfyUI trên máy local, model SDXL base 1.0; IPAdapter + ControlNet khi vẽ lại sprite cũ |
| Tách nền | BiRefNet, bằng node có sẵn của ComfyUI |
| Gọi ComfyUI, cắt và thu nhỏ ảnh | Python + Pillow, chạy bằng `uv` (`tools/comfy_to_catalog.py`) |
| Agent | Skill `.agents/skills/comfyui-catalog/`, dùng chung cho Claude Code và các agent khác |

### Repo game: chạy game

| Việc | Công nghệ |
|---|---|
| Client | Phaser 4, Vite 8, TypeScript |
| Server | Colyseus 0.18, Express 5 |
| Cơ sở dữ liệu | PostgreSQL |
| Hình | Atlas WebP nạp theo bản đồ |

### Animation

| Đối tượng | Cách làm |
|---|---|
| Nhân vật người chơi | Tách lớp và rig nhẹ: một base body, thay tóc, mặt, giáp, vũ khí, thời trang, nhuộm màu |
| NPC, quần chúng | Pose procedural từ một sprite tĩnh (`poses.ts`) |
| Boss, hồn thú quan trọng | Sheet khung hình vẽ bằng ComfyUI |
| Skill | Tween và particle (`skill-fx.ts`) |

Hình và animation làm ở repo này; game chỉ nạp atlas và phát. Chi tiết: [công nghệ cho 2 repo](catalog/CONG-NGHE-2-REPO-CATALOG-VA-GAME.md), [chốt animation](catalog/CHOT-ANIMATION-HUONG-LAI.md).

## Đã áp dụng tới đâu

So với [cấu trúc thư mục](catalog/CAU-TRUC-THU-MUC-REPO-CATALOG.md) và [công nghệ cho 2 repo](catalog/CONG-NGHE-2-REPO-CATALOG-VA-GAME.md):

| Phần | Tình trạng |
|---|---|
| `data/`, `assets/`, `tools/`, HTML sinh từ dữ liệu, script nghiệm thu | Đã có |
| `maps`, `beasts`, `quests`, `skills`, `items` dạng JSON | Chưa, còn là HTML trong `data/sections/` |
| `canon/` | Không cần, `docs/story/` nằm ngay trong repo |
| Atlas, `asset-pack-vX.zip`, manifest | Chưa. Chưa sprite nào được duyệt và rõ license; ảnh ở đây chỉ là bản thu nhỏ |
| ComfyUI: workflow, `prompts.json`, `style.json`, script vẽ | Đã có, đã vẽ hình thật. Mọi hình còn là `draft` |
| Skill cho agent | Đã có: `.agents/skills/comfyui-catalog/`, Claude Code đọc qua link ở `.claude/skills/` |
| Vẽ lại sprite cũ bằng IPAdapter + ControlNet (`reference/`, `workflow-img2img-api.json`) | Đã có, thử với 2 khung của Tần Mặc |
| `workflow-sheet.json` | Chưa |
| [Animation hướng lai](catalog/CHOT-ANIMATION-HUONG-LAI.md): part nhân vật người chơi, sheet cho boss và hồn thú quan trọng | Chưa, cần chốt base body và điểm neo trước |
| Git LFS | Chưa cần, `assets/` khoảng 18 MB, chưa tính `assets/sheets/` 93 MB |
