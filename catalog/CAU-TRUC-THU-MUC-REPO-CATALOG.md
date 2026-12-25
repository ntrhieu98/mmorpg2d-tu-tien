# Cấu trúc thư mục repo catalog — Vạn Hồn Vấn Đạo

```text
van-hon-catalog/
├── README.md                  # cách chạy pipeline, luật duyệt, bàn giao asset pack
├── AGENTS.md                  # luật cho Claude Code/AGY/Codex khi vào repo này
├── LICENSE                    # license code
├── LICENSE-ART.md             # license art/cốt truyện, ghi model/LoRA đã dùng
├── .gitattributes             # Git LFS cho *.png *.webp trong assets/ và dist/
├── .gitignore                 # raw/, tmp/, model ComfyUI, file sinh tạm
│
├── .agents/
│   └── skills/
│       └── comfyui-catalog/
│           └── SKILL.md       # skill dùng chung 3 agent: sinh → cắt → duyệt → đóng gói
│
├── canon/                     # bản sao chỉ-đọc từ repo game, không sửa ở đây
│   ├── registry.md            # CHR/SEC/FAC/LOC/WE/WPN/MS
│   ├── chapters/              # chapter-01..10.md (frontmatter nhân vật)
│   └── systems/               # cảnh giới, hồn hoàn, hồn kỹ, pháp bảo
│
├── data/                      # NGUỒN THẬT của catalog, sửa ở đây
│   ├── characters.json        # nhân vật có tên: id, giới, thế lực, sprite, chương
│   ├── crowds.json            # quần chúng 45 bộ/chương, vai theo bối cảnh
│   ├── beasts.json            # hồn thú: loài, vùng, niên hạn, giới hạn săn
│   ├── maps.json              # 32 LOC: nền, tile, thời tiết, chương
│   ├── quests.json            # 57 phân cảnh, EVT, thưởng (nhãn Đề xuất)
│   ├── skills.json            # hồn kỹ C01–C14, chiến pháp, FX
│   ├── items.json             # kho đồ, thần binh WPN-D, pháp bảo
│   ├── prompts.json           # prompt + seed + model cho từng sprite sinh bằng ComfyUI
│   └── style.json             # chuẩn phong cách: tỉ lệ, palette, negative prompt
│
├── comfyui/                   # máy vẽ
│   ├── workflow-sdxl-api.json # workflow gọi API, agent không cần mở node graph
│   ├── workflow-sheet.json    # workflow sinh sprite sheet animation
│   ├── reference/             # ảnh chuẩn phong cách cho IPAdapter/ControlNet
│   └── models.md              # model/LoRA dùng, nguồn tải, license từng cái
│
├── assets/                    # sprite đã duyệt, PNG trong suốt (Git LFS)
│   ├── characters/            # anim-*, cast-*, npc*, donghua*
│   ├── beasts/                # mob*, boss*, hồn thú sinh mới
│   ├── maps/                  # bg-*, tile-*, prop
│   ├── fx/                    # fx*, critfx, skill effect
│   ├── items/                 # icon trang bị/pháp bảo/vật phẩm
│   ├── portraits/             # chân dung hội thoại, biểu cảm
│   └── ui/                    # icon skill, panel, minimap
│
├── raw/                       # ảnh gốc ComfyUI sinh ra, chưa tách nền (gitignore)
├── tmp/                       # file tạm khi cắt/ghép (gitignore)
│
├── tools/                     # script Python, agent chạy thay người
│   ├── comfy_to_catalog.py    # gọi ComfyUI API → tách nền → assets/
│   ├── cut_sheet.py           # cắt sprite sheet thành khung animation
│   ├── build_catalog.py       # data/*.json + assets/ → catalog/index.html
│   ├── build_atlas.py         # đóng atlas WebP + JSON theo map/chương
│   ├── verify.py              # nghiệm thu: giải mã ảnh, trùng, loài/giới tính, id
│   └── pack_release.py        # đóng asset-pack-vX.zip + manifest + SHA-256
│
├── catalog/                   # bản xem để duyệt, SINH RA từ data/, không sửa tay
│   └── index.html             # catalog tổng offline, flipbook animation
│
└── dist/                      # bàn giao sang repo game (Git LFS/Release)
    ├── asset-pack-v1.zip
    ├── manifest.json          # id, file, seed, model, license, hash, trạng thái duyệt
    └── SHA256SUMS
```

## Luồng dữ liệu

```text
Ý tưởng → data/prompts.json → tools/comfy_to_catalog.py → ComfyUI local
        → raw/ → tách nền/cắt khung → assets/ → tools/build_catalog.py
        → catalog/index.html (bạn duyệt) → tools/build_atlas.py + pack_release.py
        → dist/asset-pack-vX.zip → repo game nạp atlas
```

## Quy ước đặt tên

- Sprite: `<loại>-<id>-<pose>-<khung>.png`, ví dụ `beast-bang-giap-te-idle-0.png`, `anim-tan-mac-walk-down-2.png`
- ID kỹ thuật giữ nguyên theo canon: `CHR-001`, `LOC-02`, `WPN-D01`, `MS-01`
- Trạng thái duyệt trong data: `draft` (chưa xem) → `approved` (đã duyệt) → `packed` (đã đóng gói); chỉ `approved` mới vào asset pack
- Mỗi sprite sinh bằng ComfyUI bắt buộc có dòng trong `data/prompts.json`: prompt, seed, model, ngày sinh, người/agent sinh
