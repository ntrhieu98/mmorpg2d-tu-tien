# ComfyUI: model và cách chạy

ComfyUI chỉ chạy trên máy local khi cần vẽ hình mới. Cần bản có sẵn node `RemoveBackground` (đã đối chiếu tên node với mã nguồn 0.50.0).

| Model | Đặt vào `ComfyUI/models/` | Dung lượng | License | Dùng để |
|---|---|---|---|---|
| [SDXL base 1.0](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0), `sd_xl_base_1.0.safetensors` | `checkpoints/` | 6,94 GB | CreativeML Open RAIL++-M | Vẽ sprite |
| [BiRefNet](https://huggingface.co/Comfy-Org/BiRefNet), `background_removal/birefnet.safetensors` | `background_removal/` | 444 MB | MIT | Tách nền |
| [IP-Adapter Plus SDXL](https://huggingface.co/h94/IP-Adapter), `sdxl_models/ip-adapter-plus_sdxl_vit-h.safetensors` | `ipadapter/` | 848 MB | Apache 2.0 | Giữ đúng nhân vật theo ảnh mẫu |
| CLIP ViT-H (cùng repo), `models/image_encoder/model.safetensors` | `clip_vision/CLIP-ViT-H-14-laion2B-s32B-b79K.safetensors` | 2,53 GB | Apache 2.0 | Đọc ảnh mẫu cho IP-Adapter |
| [ControlNet Union SDXL](https://huggingface.co/xinsir/controlnet-union-sdxl-1.0), `diffusion_pytorch_model.safetensors` | `controlnet/controlnet-union-sdxl-1.0.safetensors` | 2,51 GB | Apache 2.0 | Giữ tư thế theo khung cũ |

Custom node: [ComfyUI_IPAdapter_plus](https://github.com/cubiq/ComfyUI_IPAdapter_plus) (GPL-3.0, bản `a0f451a`, tác giả ngừng cập nhật từ 4/2025), clone vào `ComfyUI/custom_nodes/`. ControlNet dùng node có sẵn.

License của SDXL ghi bên cấp phép không đòi quyền với hình sinh ra, người dùng tự chịu trách nhiệm về hình đó. Riêng trang giới thiệu model lại ghi "for research purposes only", nên cần đọc kỹ license trước khi phát hành thương mại. Thêm model hoặc LoRA nào thì ghi thêm một dòng ở đây.

## Cài đặt (macOS, Apple silicon)

```sh
git clone --depth 1 https://github.com/Comfy-Org/ComfyUI.git ~/ComfyUI
cd ~/ComfyUI
uv venv --python 3.13 .venv
uv pip install --python .venv/bin/python -r requirements.txt
```

Sau đó tải các model ở bảng trên vào đúng thư mục.

## Vẽ hình

```sh
cd ~/ComfyUI && .venv/bin/python main.py

# trong repo này, ở cửa sổ khác
uv run tools/comfy_to_catalog.py                          # vẽ mọi dòng chưa có ảnh
uv run tools/comfy_to_catalog.py beast-suong-ung-idle-0   # vẽ lại một hình
```

1. Thêm một dòng vào `data/prompts.json`: tên, prompt, seed, model. Phong cách chung nằm ở `data/style.json`.
2. Chạy script. Ảnh gốc và bản tách nền vào `raw/` (không commit), sprite đã cắt vào `assets/`.
3. Đổi `data-img` trong `data/sections/` sang sprite mới, rồi chạy `node tools/build-catalog.mjs`.
4. Xem trong catalog. Chưa đạt thì đổi seed hoặc prompt rồi vẽ lại. Đạt thì chủ dự án cho đổi `status` từ `draft` sang `approved`; script sẽ không vẽ đè lên hình đã duyệt.

## Chưa có

- **Ảnh mẫu cho hình vẽ mới hoàn toàn:** `reference/` hiện chỉ dùng khi vẽ lại sprite cũ. Hình mới giữ phong cách bằng prompt.
- **`workflow-sheet.json` cho animation:** làm sau khi hình tĩnh đã đạt.
