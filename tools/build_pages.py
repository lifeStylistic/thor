#!/usr/bin/env python3
"""Assemble the site's HTML pages from src/.

Usage:  python3 tools/build_pages.py

  src/partials/head.html, header.html, footer.html, cta.html   shared pieces
  src/pages/<slug>.html                                        one file per page

Each page file starts with a front-matter block:

  ---
  title: Services | THOR Construction
  description: ...
  path: /services/            (URL; "/" for home)
  nav: services               (menu item to mark as current; optional)
  hero: whole-home            (image to preload; optional)
  cta: yes                    (append the shared closing call to action)
  mobilebar: yes              (show the floating Call / Estimate bar)
  herow: 800,1280,1920        (hero image widths to preload; default up to 2560)
  ctaimg: whole-home          (background photo for the closing call to action)
  endscript: https://...      (one external script added once at the end of <body>)
  pagescript: /assets/js/x.js (a page-specific script, version-tagged like site.js)
  ---

Insert a shared partial anywhere with  [[include reviews]]

Inside pages, write images as a shortcode:

  [[img name="bathroom" w="640,1024,1600" sizes="(min-width: 1024px) 40vw, 100vw" alt="..."]]

  optional: eager (no lazy-loading), cls="class names"

The shortcode becomes a <picture> with AVIF + WebP sources and a JPEG
fallback, with width/height taken from the master image's proportions.
Then run tools/build_images.py to create any image sizes that are missing.
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
# The site's official public address, used for canonical links, sharing previews and
# search-engine data. Phones share THIS address, so it must be the address that shows
# the new site. When thorconstructionremodel.com is pointed at Netlify, change it to
# "https://thorconstructionremodel.com" and rebuild.
SITE = "https://thorconstruction.netlify.app"
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_images import CROPS  # noqa: E402

_aspect_cache = {}


def aspect(name):
    if name not in _aspect_cache:
        for ext in (".jpg", ".png", ".jpeg", ".webp"):
            p = ROOT / "assets" / "img" / "src" / f"{name}{ext}"
            if p.exists():
                w, h = Image.open(p).size
                a, _, _, trim = CROPS.get(name, (None, 0, 0, 0.0))
                if trim:
                    w, h = w * (1 - 2 * trim), h * (1 - 2 * trim)
                _aspect_cache[name] = a if a else w / h
                break
        else:
            sys.exit(f"No master image for '{name}'")
    return _aspect_cache[name]


def img_shortcode(m):
    attrs = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
    flags = set(re.findall(r'(?<![="\w])(\w+)(?=\s|$)', re.sub(r'\w+="[^"]*"', "", m.group(1))))
    name = attrs["name"]
    widths = [int(x) for x in attrs["w"].split(",")]
    sizes = attrs.get("sizes", "100vw")
    alt = attrs.get("alt", "")
    a = aspect(name)
    w0 = widths[1] if len(widths) > 1 else widths[0]
    h0 = round(w0 / a)
    srcset = lambda ext: ", ".join(f"/assets/img/{name}-{w}.{ext} {w}w" for w in widths)
    loading = "" if "eager" in flags else ' loading="lazy"'
    prio = ' fetchpriority="high"' if "priority" in flags else ""
    cls = f' class="{attrs["cls"]}"' if "cls" in attrs else ""
    return (
        f'<picture>'
        f'<source type="image/avif" srcset="{srcset("avif")}" sizes="{sizes}">'
        f'<source type="image/webp" srcset="{srcset("webp")}" sizes="{sizes}">'
        f'<img{cls} src="/assets/img/{name}-{w0}.jpg" width="{w0}" height="{h0}"{loading}{prio} decoding="async" alt="{alt}">'
        f'</picture>'
    )


def asset_ver(rel):
    import hashlib
    return hashlib.md5((ROOT / rel).read_bytes()).hexdigest()[:10]


def render(text):
    return re.sub(r"\[\[img\s+(.*?)\]\]", img_shortcode, text, flags=re.S)


def parse(page):
    raw = page.read_text()
    m = re.match(r"---\n(.*?)\n---\n", raw, re.S)
    meta = dict(line.split(":", 1) for line in m.group(1).splitlines() if ":" in line)
    meta = {k.strip(): v.strip() for k, v in meta.items()}
    return meta, raw[m.end():]


def main():
    part = {p.stem: p.read_text() for p in (SRC / "partials").glob("*.html")}
    built = []
    for page in sorted((SRC / "pages").glob("*.html")):
        meta, body = parse(page)
        path = meta["path"]
        head = part["head"]
        preload = ""
        if meta.get("hero"):
            n = meta["hero"]
            preload = (
                f'<link rel="preload" as="image" type="image/avif" imagesrcset="'
                + ", ".join(f"/assets/img/{n}-{w}.avif {w}w" for w in [int(x) for x in meta.get("herow", "800,1280,1920,2560").split(",")])
                + '" imagesizes="100vw" fetchpriority="high">'
            )
        og = f'{SITE}/assets/img/{meta.get("hero", "hero-kitchen")}-1280.jpg'
        robots = '<meta name="robots" content="noindex">' if meta.get("noindex") == "yes" else ""
        head = (head.replace("{{title}}", meta["title"])
                    .replace("{{description}}", meta["description"])
                    .replace("{{canonical}}", SITE + path)
                    .replace("{{preload}}", preload)
                    .replace("{{og_image}}", og)
                    .replace("{{robots}}", robots)
                    .replace("{{site}}", SITE))
        header = part["header"]
        nav = meta.get("nav")
        if nav:
            header = header.replace(f'data-nav="{nav}"', f'data-nav="{nav}" aria-current="page"')
        html = head + header + '<main id="main" class="page page--' + page.stem + '">\n' + body
        if meta.get("cta") == "yes":
            html += part["cta"].replace("{{ctaimg}}", meta.get("ctaimg", "exterior-dusk"))
        html += "</main>\n" + part["footer"]
        if meta.get("mobilebar") == "yes":
            html += part["mobilebar"]
        if "data-lightbox" in body:
            html += part["lightbox"]
        html += '<script src="/assets/js/site.js" defer></script>\n'
        if meta.get("pagescript"):
            html += f'<script src="{meta["pagescript"]}" defer></script>\n'
        if meta.get("endscript"):
            # A third-party script (e.g. Instagram embed.js), included once at the very end of the page.
            html += f'<script async src="{meta["endscript"]}"></script>\n'
        html += '</body>\n</html>\n'
        html = re.sub(r"\[\[include (\w+)\]\]", lambda m: part[m.group(1)], html)
        # Cache-busting: version the stylesheet and script by content, so browsers
        # fetch a fresh copy as soon as either changes (they are cached for a week).
        html = html.replace('href="/assets/css/site.css"', f'href="/assets/css/site.css?v={asset_ver("assets/css/site.css")}"')
        html = re.sub(r'src="/assets/js/([\w-]+)\.js"', lambda m: f'src="/assets/js/{m.group(1)}.js?v={asset_ver("assets/js/" + m.group(1) + ".js")}"', html)
        html = render(html)
        out = ROOT / ("index.html" if path == "/" else ("404.html" if page.stem == "404" else path.strip("/") + "/index.html"))
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_text(html)
        built.append(str(out.relative_to(ROOT)))
    print("built:", ", ".join(built))


if __name__ == "__main__":
    main()
