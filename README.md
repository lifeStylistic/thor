# THOR Construction website

Static, single-page site for THOR Construction (Corvallis, Oregon): plain HTML, CSS and a small vanilla JS file. No framework and no build step is needed to serve it. Deploy the repository root as-is to any static host.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Where things live

| What | Where |
|---|---|
| Page content and copy | `index.html` (sections are marked `A. OPENING` … `F. CONTACT`) |
| Colors, type scale, spacing, motion timing | `:root` at the top of `assets/css/site.css` |
| Scroll reveals, menu, lightbox, inquiry form | `assets/js/site.js` |
| Photo masters | `assets/img/src/` |
| Generated responsive images | `assets/img/` (do not edit by hand) |
| Image sources and licenses | `ASSETS.md` |

## Replacing a photograph

1. Put the new master in `assets/img/src/` with the same base name (for example `hero-kitchen.jpg`). Use 2400–3200 px wide where possible.
2. Run `python3 tools/build_images.py` (needs Pillow 11 or newer: `pip install pillow`).
3. Update the `alt` text in `index.html`. If it is real THOR work, remove the "Illustrative image" tag for that photo and update `ASSETS.md`.

To use a new photo name, reference it in `index.html` as `assets/img/<name>-<width>.<avif|webp|jpg>` and run the script. It creates whatever the HTML references.

## Motion and layering

Elements animate when they carry a `data-reveal` attribute:

- `line`: heading line rises into a mask (wrap text in `.line > .line__inner`)
- `left` / `right`: slides in 56 px from that side (24 px on phones)
- `up`: soft fade and rise
- `fade`: opacity only
- `image`: photo unmasks from a rounded inset while settling from a slight zoom
- `float`: floating tile rises, scales and straightens into place

Siblings stagger automatically (`--stagger`, 100 ms). Entrances replay when a visitor scrolls back up past a section and down into it again. Content above the viewport is never hidden.

Floating tiles and parallax:

- `.float-tile` (with `--img`, `--glass`, `--glass-dark` or `--card`) is a rounded, shadowed tile.
- Wrap a tile in `.float-wrap` with `data-parallax="-0.15"` to make it drift at its own speed while scrolling. Larger numbers drift more; negative values move up as the page scrolls.
- `.bg-parallax` on a full-bleed background container makes its photo drift slowly behind the content.

Corner radii (`--r-lg`, `--r-md`, `--r-sm`), shadows, durations, distances and easing are CSS variables in `:root`. Everything stays visible if JavaScript fails. Visitors who prefer reduced motion get no animation or parallax.

## Inquiry form

There is no form backend. The form opens the visitor's email app with a pre-filled message to kylethorsness10@gmail.com. The page tells visitors that the message is not sent until they press send, and shows the direct email and phone as a fallback. To receive submissions directly instead, connect a form service such as Netlify Forms, Formspree or Cloudflare Pages Functions, and show a success message only after that service confirms receipt.
