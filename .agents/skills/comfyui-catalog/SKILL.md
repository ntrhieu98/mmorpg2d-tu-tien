---
name: comfyui-catalog
description: Draw, redraw or replace sprites with local ComfyUI and rebuild the Vạn Hồn Vấn Đạo catalog. Use this skill in this repo whenever someone asks for a new or better image (vẽ, sinh hình, tạo sprite, thiếu hình, hồn thú/nhân vật/vật phẩm chưa có ảnh, đổi seed, vẽ lại), mentions ComfyUI, prompts.json or style.json, wants to swap a sprite or edit cards in the catalog, or wants to rebuild or check the catalog HTML, even if they do not name the tool.
---

# Sprites and catalog

The catalog HTML is generated. Data and images are the source, so every change follows the same path:

`data/` + `assets/` + `docs/story/` → `node tools/build-catalog.mjs` → `catalog/van-hon-van-dao-catalog-tong.html`

`README.md` lists which file holds what. `docs/story/` is canon: read it for facts, and change it only when the user asks for a story change. Answer the user in Vietnamese.

## 1. Decide whether to draw at all

Look for an existing sprite first (`assets/imagegen/<folder>/ or assets/muse/<folder>/`, then the older art in `assets/muse/reference/<folder>/`). Open the image; file names do not tell you the species or gender. Reusing one needs only a data edit and step 5, not ComfyUI.

Draw only when nothing fits. A sprite may differ from the docs in hair, clothes or age, but not in gender, species, or human versus beast.

What to draw depends on how the game animates it. This is decided in `catalog/CHOT-ANIMATION-HUONG-LAI.md`:

| Subject | Draw here |
|---|---|
| NPC, crowd, common monster | One still idle sprite. The game poses it in code, so extra frames are wasted work |
| Boss, important beast | An idle sprite first; a frame sheet only after the owner approves that sprite |
| Player character | Separate parts (hair, face, armour, cape, weapon, outfit) on one shared base body and anchor points, never a full-body frame set, because players swap and dye the parts |
| Skill effects | Nothing. The game makes them with tweens and particles |

The repo has no workflow yet for frame sheets or player parts. If asked for one, say so and agree on the base body, anchors or frame list before generating anything.

## 2. Write the prompt entry

Add one line to `data/prompts.json`:

```json
{"name": "beast-suong-ung-idle-0", "for": "Sương Ưng", "folder": "beasts", "prompt": "frost hawk, bird of prey with ...", "seed": 20261227, "model": "sd_xl_base_1.0.safetensors", "status": "draft", "created": null}
```

- `name` is `<type>-<id>-<pose>-<frame>`, ASCII, unique across all of `assets/`. `folder` is a category under `assets/muse/comfy/`.
- Write the prompt in English and describe only the subject: species, body, colours, element, pose. Take the facts from `docs/story/`. The shared look is in `data/style.json`, one style per `assets/` folder. It applies to every sprite in that folder, so do not change it to fix a single image. A folder without a style needs one first.
- Name the plain animal and its posture first ("rhinoceros on four legs", "eagle in flight"), then one or two fantasy features. Words such as "RPG monster", "armor" or "warrior" make SDXL draw an upright creature in clothes holding a weapon.
- Do not name real works, characters, studios or artists. The catalog is blocked from release until image rights are cleared, and such prompts make that worse.

### Redrawing a character or beast that already has a sprite

The old sprite decides how it looks, even where `docs/story/` describes it differently. Tần Mặc drawn from the docs alone was rejected as "not him". Mention the difference to the user instead of drawing the docs version.

Save the old frames as PNG in `comfyui/reference/` and add these fields to the entry:

- `reference`: the clearest frame, the same for every frame of one character. IPAdapter takes the identity from it.
- `pose`: the old frame being redrawn. Img2img and ControlNet follow it.
- `denoise`: 0.45 to 0.6. Lower stays closer to the old frame.
- `negative`: written out here, because `style.json` is not applied. `prompt` is also used word for word.

Keep the seed and prompt identical across all frames of a character. Describe only what the old sprite shows: every colour in the prompt that is not in the sprite leaks into the result. Settings and an example are in `catalog/VI-DU-PROMPT-COMFYUI-TU-SPRITE-SAN.md`.

## 3. Start ComfyUI

```sh
curl -s http://127.0.0.1:8188/system_stats     # already running?
cd ~/ComfyUI && .venv/bin/python main.py       # if not: run in the background, wait until the line above answers
```

If `~/ComfyUI` or a model is missing, follow `comfyui/models.md`. That is a download of more than 7 GB, so ask the user first. A sandboxed shell may be unable to reach the local port.

## 4. Draw and look

```sh
uv run tools/comfy_to_catalog.py                    # every entry without an image
uv run tools/comfy_to_catalog.py <name> [<name>]    # redraw these
```

For a new kind of subject, draw one entry by name and look at it before the rest: one image took about 3 minutes on an M4 with 16 GB, or 8 to 11 minutes when redrawing from an old sprite, so a wrong prompt is expensive in a batch. Do not edit `data/prompts.json` or the workflow files while the script runs; it reads and rewrites them. Run it in the background.

Stopping the script does not stop ComfyUI. To cancel, also run:

```sh
curl -X POST http://127.0.0.1:8188/api/interrupt
curl -X POST -H 'Content-Type: application/json' -d '{"clear":true}' http://127.0.0.1:8188/api/queue
```

The full-size original and the cutout go to `raw/` (not committed), the finished sprite to `assets/`.

Open every new image in `assets/` and check it: right species, one creature, whole body, correct limbs, clean edges, no text. The script only detects a background that was not removed. Change the seed when the idea is right but the drawing is bad; change the prompt when the idea is wrong. After about four tries, stop and show the user the best one with what is still wrong.

## 5. Use it and rebuild

1. Point the catalog at the new sprite: `data/characters.json` for a named character, `data/crowds.json` for crowds, otherwise `data-img="<name>"` (with matching `alt` and visible label) in `data/sections/*.html`.
2. Update any text that says the image is missing. Search for the subject's name in `data/sections/` and in `catalog/PROMPT-VA-CONG-NGHE-HINH-CATALOG.md`.
3. Run `node tools/build-catalog.mjs`. It writes nothing when it finds an error, so fix the source, never the HTML. "is not used" means that a sprite in `assets/` is on no page.
4. Open the HTML in a browser when you can, and look at the changed cards. The script does not decode images.

## 6. Report

Tell the user which sprites changed, what is wrong with any of them, and that they are `draft`. Only the project owner approves art: leave `status` as `draft` until they say that a sprite is good, then set `approved`. The script refuses to redraw approved sprites.
Stop ComfyUI if you started it. Do not commit unless asked.
