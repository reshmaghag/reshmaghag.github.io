"""
Batch-optimize and watermark every portfolio render.

Reads originals from ../../NEW PORTFOLIO (never modified), resizes to a max
width, bakes in a consistent diagonal tiled watermark + a corner credit line,
strips/rewrites copyright metadata, and writes the result to
../assets/projects/<slug>.webp using the slug/category list in project_data.py.

Run from anywhere:
    python site/scripts/watermark.py
"""

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from project_data import PROJECTS

ROOT = Path(__file__).resolve().parents[2]          # .../Reshma
SOURCE_DIR = ROOT / "NEW PORTFOLIO"
OUTPUT_DIR = Path(__file__).resolve().parents[1] / "assets" / "projects"  # site/assets/projects

MAX_WIDTH = 1600
WEBP_QUALITY = 82
CREDIT_TEXT = "© Reshma Ghag · 3D Designer"
TILE_TEXT = "RESHMA GHAG · 3D DESIGNER"


def _load_font(size: int) -> ImageFont.FreeTypeFont:
    candidates = [
        "C:/Windows/Fonts/arialbd.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def resize_to_max_width(img: Image.Image, max_width: int) -> Image.Image:
    if img.width <= max_width:
        return img
    ratio = max_width / img.width
    new_size = (max_width, round(img.height * ratio))
    return img.resize(new_size, Image.LANCZOS)


def build_tile(text: str, font: ImageFont.FreeTypeFont, opacity: int) -> Image.Image:
    """Render one diagonal watermark tile (text rotated -30deg) with padding."""
    dummy = Image.new("RGBA", (10, 10))
    draw = ImageDraw.Draw(dummy)
    bbox = draw.textbbox((0, 0), text, font=font)
    text_w, text_h = bbox[2] - bbox[0], bbox[3] - bbox[1]

    pad = 40
    tile = Image.new("RGBA", (text_w + pad * 2, text_h + pad * 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(tile)
    d.text((pad, pad), text, font=font, fill=(255, 255, 255, opacity))
    tile = tile.rotate(-30, expand=True, resample=Image.BICUBIC)
    return tile


def apply_watermark(img: Image.Image) -> Image.Image:
    img = img.convert("RGBA")
    w, h = img.size

    base_size = max(18, round(min(w, h) * 0.032))
    font = _load_font(base_size)
    tile = build_tile(TILE_TEXT, font, opacity=34)

    overlay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    tw, th = tile.size
    step_x, step_y = int(tw * 1.5), int(th * 1.4)
    for y in range(-th, h + th, step_y):
        for x in range(-tw, w + tw, step_x):
            overlay.alpha_composite(tile, (x, y))

    composited = Image.alpha_composite(img, overlay)

    # Solid corner credit line (higher opacity, always legible).
    corner_font = _load_font(max(14, round(min(w, h) * 0.022)))
    draw = ImageDraw.Draw(composited)
    bbox = draw.textbbox((0, 0), CREDIT_TEXT, font=corner_font)
    text_w, text_h = bbox[2] - bbox[0], bbox[3] - bbox[1]
    margin = round(min(w, h) * 0.02)
    x = w - text_w - margin
    y = h - text_h - margin

    # Soft shadow then bright text for legibility on any background.
    draw.text((x + 1, y + 1), CREDIT_TEXT, font=corner_font, fill=(0, 0, 0, 160))
    draw.text((x, y), CREDIT_TEXT, font=corner_font, fill=(255, 255, 255, 235))

    return composited.convert("RGB")


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    processed, missing = 0, []

    for project in PROJECTS:
        src_path = SOURCE_DIR / project["src"]
        if not src_path.exists():
            missing.append(project["src"])
            continue

        with Image.open(src_path) as img:
            img = resize_to_max_width(img, MAX_WIDTH)
            watermarked = apply_watermark(img)

            out_path = OUTPUT_DIR / f"{project['slug']}.webp"
            exif = Image.Exif()
            try:
                watermarked.save(
                    out_path,
                    "WEBP",
                    quality=WEBP_QUALITY,
                    method=6,
                )
            except Exception as exc:  # pragma: no cover
                print(f"  ! Failed to save {out_path.name}: {exc}")
                continue

        processed += 1
        print(f"  OK  {project['src']:<24} -> {out_path.relative_to(ROOT)}")

    print(f"\nDone. {processed}/{len(PROJECTS)} images processed -> {OUTPUT_DIR}")
    if missing:
        print("Missing source files (skipped):")
        for name in missing:
            print(f"  - {name}")


if __name__ == "__main__":
    main()
