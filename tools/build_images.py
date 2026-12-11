#!/usr/bin/env python3
"""Generate responsive images for index.html.

Usage:  python3 tools/build_images.py

Reads every reference like  assets/img/<name>-<width>.<avif|webp|jpg>  in
the site's built HTML pages, then creates that file from the master  assets/img/src/<name>.(png|jpg).
To replace a photograph, drop a new master with the same name into
assets/img/src/ and run this script again.

CROPS lets you set a target aspect ratio (w/h) and focal point (0-1) per image.
Requires Pillow >= 11 (AVIF support).
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets" / "img" / "src"
OUT = ROOT / "assets" / "img"

# name: (aspect w/h or None, focal x, focal y, trim fraction on each edge)
CROPS = {
    "hero-kitchen": (16 / 9, 0.5, 0.48, 0.0),
    "materials": (3 / 2, 0.5, 0.5, 0.035),
}

QUALITY = {"avif": 52, "webp": 78, "jpg": 80}


def load_master(name):
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        p = SRC / f"{name}{ext}"
        if p.exists():
            im = ImageOps.exif_transpose(Image.open(p)).convert("RGB")
            aspect, fx, fy, trim = CROPS.get(name, (None, 0.5, 0.5, 0.0))
            if trim:
                w, h = im.size
                im = im.crop((int(w * trim), int(h * trim), int(w * (1 - trim)), int(h * (1 - trim))))
            if aspect:
                w, h = im.size
                if w / h > aspect:  # too wide
                    nw = int(h * aspect)
                    x = int(max(0, min(w - nw, fx * w - nw / 2)))
                    im = im.crop((x, 0, x + nw, h))
                else:
                    nh = int(w / aspect)
                    y = int(max(0, min(h - nh, fy * h - nh / 2)))
                    im = im.crop((0, y, w, y + nh))
            return im
    sys.exit(f"Missing master image for '{name}' in {SRC}")


def main():
    pages = [p for p in ROOT.rglob("*.html") if "src" not in p.relative_to(ROOT).parts[:1] and "node_modules" not in p.parts]
    html = "\n".join(p.read_text() for p in pages)
    refs = sorted(set(re.findall(r"assets/img/([a-z0-9-]+?)-(\d+)\.(avif|webp|jpg)", html)))
    masters = {}
    sizes = {}
    for name, width, ext in refs:
        width = int(width)
        if name not in masters:
            masters[name] = load_master(name)
        im = masters[name]
        if width > im.size[0]:
            sys.exit(f"{name}: requested {width}px but master is only {im.size[0]}px wide")
        h = round(im.size[1] * width / im.size[0])
        out = OUT / f"{name}-{width}.{ext}"
        sizes[f"{name}-{width}"] = (width, h)
        if out.exists() and out.stat().st_mtime > max(p.stat().st_mtime for p in SRC.glob(f"{name}.*")):
            continue
        r = im.resize((width, h), Image.LANCZOS)
        if ext == "avif":
            r.save(out, "AVIF", quality=QUALITY["avif"], speed=4)
        elif ext == "webp":
            r.save(out, "WEBP", quality=QUALITY["webp"], method=6)
        else:
            r.save(out, "JPEG", quality=QUALITY["jpg"], optimize=True, progressive=True)
        print(f"wrote {out.relative_to(ROOT)} {width}x{h} {out.stat().st_size // 1024} KB")
    for k, (w, h) in sorted(sizes.items()):
        print(f"{k}: {w}x{h}")


if __name__ == "__main__":
    main()
