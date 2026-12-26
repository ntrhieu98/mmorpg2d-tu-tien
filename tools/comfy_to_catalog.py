#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10"
# dependencies = ["pillow"]
# ///
"""Generate sprites with a local ComfyUI: data/prompts.json -> raw/ -> assets/.

Usage: uv run tools/comfy_to_catalog.py [name ...]
Without names it draws every entry that has no file in assets/ yet.
With names it redraws those entries (change the seed or prompt first); approved ones are refused.
"""
import datetime, io, json, sys, time, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parent.parent
SERVER = "http://127.0.0.1:8188"
PROMPTS = ROOT / "data/prompts.json"
TIMEOUT = 30 * 60  # one image, including the first model load


def call(path, body=None, kind="application/json"):
    data = json.dumps(body).encode() if isinstance(body, dict) else body
    req = urllib.request.Request(SERVER + path, data, {"Content-Type": kind})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        sys.exit(f"ComfyUI refused {path.split('?')[0]}: {e.read().decode(errors='replace')[:2000]}")
    except urllib.error.URLError as e:
        sys.exit(f"Cannot reach ComfyUI at {SERVER} ({e.reason}). Start it first, see comfyui/models.md")


def upload(file, background):
    """Put a sprite from comfyui/reference/ on a 1024 px canvas and send it to ComfyUI."""
    ref = Image.open(ROOT / "comfyui/reference" / file).convert("RGBA")
    scale = 940 / max(ref.size)
    ref = ref.resize((round(ref.width * scale), round(ref.height * scale)), Image.LANCZOS)
    canvas = Image.new("RGB", (1024, 1024), background)
    canvas.paste(ref, ((1024 - ref.width) // 2, (1024 - ref.height) // 2), ref)
    png = io.BytesIO()
    canvas.save(png, "PNG")
    mark = "----vhvd"
    body = b"".join([
        f'--{mark}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n'.encode(),
        f'--{mark}\r\nContent-Disposition: form-data; name="image"; filename="vhvd-{background[1]}-{file}"\r\nContent-Type: image/png\r\n\r\n'.encode(),
        png.getvalue(), f"\r\n--{mark}--\r\n".encode()])
    return json.loads(call("/api/upload/image", body, f"multipart/form-data; boundary={mark}"))["name"]


def draw(entry, style, workflow):
    node = {n["_meta"]["title"]: (i, n["inputs"]) for i, n in workflow.items()}
    node["checkpoint"][1]["ckpt_name"] = entry["model"]
    if "reference" in entry:  # redraw an existing sprite: its prompt is used word for word
        # reference = who it is (IPAdapter), pose = the old frame to follow (img2img + ControlNet)
        node["reference"][1]["image"] = upload(entry["reference"], (235, 235, 235))
        node["pose"][1]["image"] = upload(entry["pose"], (255, 0, 255))
        node["sampler"][1]["denoise"] = entry["denoise"]
        node["positive"][1]["text"], node["negative"][1]["text"] = entry["prompt"], entry["negative"]
    else:
        node["positive"][1]["text"] = f'{style["prefix"]} {entry["prompt"]}, {style["suffix"]}'
        node["negative"][1]["text"] = style["negative"]
    node["sampler"][1]["seed"] = entry["seed"]
    job = json.loads(call("/api/prompt", {"prompt": workflow}))["prompt_id"]
    end = time.monotonic() + TIMEOUT
    while not (done := json.loads(call(f"/api/history/{job}")).get(job)):
        if time.monotonic() > end:
            sys.exit(f'{entry["name"]}: no result after {TIMEOUT // 60} minutes')
        time.sleep(2)
    if done["status"]["status_str"] != "success":
        sys.exit(f'{entry["name"]}: ComfyUI failed: {json.dumps(done["status"]["messages"][-1])[:2000]}')
    images = []
    for title in ("raw", "cut"):
        info = done["outputs"][node[title][0]]["images"][0]
        images.append(call("/api/view?" + urllib.parse.urlencode(info)))
    return images


def to_sprite(cut, size):
    img = Image.open(io.BytesIO(cut)).convert("RGBA")
    alpha = img.getchannel("A").point(lambda a: a if a > 16 else 0)
    # drop leftovers of the magenta canvas between hair, sleeves and legs
    r, g, b = (img.getchannel(k) for k in "RGB")
    magenta = ImageChops.darker(ImageChops.darker(r, b).point(lambda v: 255 * (v > 150)), g.point(lambda v: 255 * (v < 90)))
    alpha = ImageChops.subtract(alpha, magenta)
    corners = [alpha.getpixel((x, y)) for x in (0, img.width - 1) for y in (0, img.height - 1)]
    box = alpha.getbbox()
    # nothing left, background kept, or only a fragment survived the cutout
    if not box or max(corners) > 0 or max(box[2] - box[0], box[3] - box[1]) < 0.4 * max(img.size):
        return None
    img.putalpha(alpha)
    img = img.crop(box)
    img.thumbnail((size, size), Image.LANCZOS)
    return img


def main(names):
    entries = json.loads(PROMPTS.read_text("utf-8"))
    styles = json.loads((ROOT / "data/style.json").read_text("utf-8"))  # one style per assets folder
    workflow = lambda e: json.loads((ROOT / "comfyui" / ("workflow-img2img-api.json" if "reference" in e else "workflow-sdxl-api.json")).read_text("utf-8"))
    path = lambda e: ROOT / "assets" / "muse" / "comfy" / e["folder"] / f'{e["name"]}.webp'
    if unknown := set(names) - {e["name"] for e in entries}:
        sys.exit(f"Not in data/prompts.json: {', '.join(sorted(unknown))}")
    sources = [ROOT / "assets" / source for source in ("muse", "imagegen")]
    have = {
        p.name for base in sources for p in base.rglob("*.webp")
        if not {"replaced", "sheets", "world-v3"}.intersection(p.relative_to(base).parts)
    }
    todo = [e for e in entries if (e["name"] in names if names else path(e).name not in have)]
    if locked := [e["name"] for e in todo if e["status"] != "draft"]:
        sys.exit(f"Already approved, will not redraw: {', '.join(locked)}")
    if missing := {e["folder"] for e in todo} - styles.keys():
        sys.exit(f"No style in data/style.json for: {', '.join(sorted(missing))}")
    (ROOT / "raw").mkdir(exist_ok=True)
    failed = []
    for e in todo:
        raw, cut = draw(e, styles[e["folder"]], workflow(e))
        (ROOT / f'raw/{e["name"]}-{e["seed"]}.png').write_bytes(raw)
        (ROOT / f'raw/{e["name"]}-{e["seed"]}-cut.png').write_bytes(cut)
        sprite = to_sprite(cut, styles[e["folder"]]["max_size"])
        if sprite is None:
            failed.append(e["name"])
            print(f'FAIL {e["name"]}: bad cutout, look at raw/ and change the seed or prompt')
            continue
        path(e).parent.mkdir(parents=True, exist_ok=True)
        sprite.save(path(e), "WEBP", quality=90)
        e["created"] = datetime.date.today().isoformat()
        PROMPTS.write_text("[\n" + ",\n".join("  " + json.dumps(x, ensure_ascii=False) for x in entries) + "\n]\n", "utf-8")
        print(f'OK {e["name"]} {sprite.width}x{sprite.height}')
    print(f"{len(todo) - len(failed)}/{len(todo)} drawn")
    return bool(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
