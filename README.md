# THOR Construction website

Static, multi-page site for THOR Construction (Corvallis, Oregon): plain HTML, CSS and a small vanilla JS file. Deploy the repository root to any static host. The built pages are committed, so no build step runs on the host.

| Page | URL | Source |
|---|---|---|
| Home | `/` | `src/pages/index.html` |
| Services | `/services/` | `src/pages/services.html` |
| Our Work (Instagram posts) | `/work/` | `src/pages/work.html` |
| Inspiration | `/inspiration/` | `src/pages/inspiration.html` |
| About | `/about/` | `src/pages/about.html` |
| Plan your project | `/planning/` | `src/pages/planning.html` |
| Contact | `/contact/` | `src/pages/contact.html` |
| Not found | `/404.html` | `src/pages/404.html` |

Old single-page links such as `/#contact` redirect to the matching page.

**Our Work** shows THOR's Instagram posts as official Instagram embeds. To add a post, copy one `<div class="ig-grid__item">…</div>` line in `src/pages/work.html`, change both links to the new post's address, keep newest first, and rebuild. Instagram's `embed.js` is included once at the end of that page through the page's `endscript:` setting. Don't paste it into the page body again.

## Preview locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. Pages use root-relative links (`/services/`), so open them through a server rather than as files.

## Site address

`SITE` at the top of `tools/build_pages.py` sets the address used for canonical links, share previews and search data. It is currently `https://thorconstruction.netlify.app`. When thorconstructionremodel.com is connected to Netlify, change it to `https://thorconstructionremodel.com`, rebuild the pages and publish. Until then phones would share the old site's address.

## Editing

1. Edit the page in `src/pages/`, or a shared piece (head, header, footer, closing call to action) in `src/partials/`.
2. Rebuild the pages: `python3 tools/build_pages.py`
3. If you referenced a new image size, rebuild images: `python3 tools/build_images.py`

The build also adds a version tag to the stylesheet and script links (`site.css?v=…`), so visitors' browsers always load the current styles. Always rebuild after editing `assets/css/site.css` or `assets/js/site.js`.

Do not edit the generated `index.html`, `*/index.html` or `404.html` directly: the next build overwrites them.

Images in page sources are written as a shortcode, which becomes a responsive `<picture>`:

```
[[img name="bathroom" w="640,1024,1600" sizes="(min-width: 1024px) 40vw, 100vw" alt="Describe the photo"]]
```

| What | Where |
|---|---|
| Colors, type scale, spacing, radii, motion timing | `:root` at the top of `assets/css/site.css` |
| Scroll reveals, parallax, menu, lightbox, inquiry form | `assets/js/site.js` |
| Photo masters | `assets/img/src/` |
| Generated responsive images | `assets/img/` (do not edit by hand) |
| Image sources and licenses | `ASSETS.md` |

## Replacing a photograph

1. Put the new master in `assets/img/src/` with the same base name (for example `hero-kitchen.jpg`). Use 2400–3200 px wide where possible.
2. Run `python3 tools/build_images.py` (needs Pillow 11 or newer: `pip install pillow`).
3. Update the `alt` text in the page source and rebuild the pages. If it is real THOR work, remove the "Illustrative image" tag for that photo and update `ASSETS.md`.

To use a new photo name, reference it with the `[[img ...]]` shortcode, build the pages, then run the image script. It creates whatever the pages reference.

## Motion and layering

Elements animate when they carry a `data-reveal` attribute:

- `line`: heading line rises into a mask (wrap text in `.line > .line__inner`)
- `left` / `right`: slides in 56 px from that side (24 px on phones)
- `up`: soft fade and rise
- `fade`: opacity only
- `image`: photo unmasks from a rounded inset while settling from a slight zoom
- `float`: floating tile rises, scales and straightens into place

Each page also crossfades into the next on navigation (View Transitions, in browsers that support it). Siblings stagger automatically (`--stagger`, 100 ms). Entrances replay when a visitor scrolls back up past a section and down into it again. Content above the viewport is never hidden.

Floating tiles and parallax:

- `.float-tile` (with `--img`, `--glass`, `--glass-dark` or `--card`) is a rounded, shadowed tile.
- Wrap a tile in `.float-wrap` with `data-parallax="-0.15"` to make it drift at its own speed while scrolling. Larger numbers drift more; negative values move up as the page scrolls.
- `.bg-parallax` on a full-bleed background container makes its photo drift slowly behind the content.

Corner radii (`--r-lg`, `--r-md`, `--r-sm`), shadows, durations, distances and easing are CSS variables in `:root`. Everything stays visible if JavaScript fails. Visitors who prefer reduced motion get no animation or parallax.

## Inquiry form

There is no form backend. The form opens the visitor's email app with a pre-filled message to kylethorsness10@gmail.com. The page tells visitors that the message is not sent until they press send, and shows the direct email and phone as a fallback. To receive submissions directly instead, connect a form service such as Netlify Forms, Formspree or Cloudflare Pages Functions, and show a success message only after that service confirms receipt.

## "See your remodel" AI tool (`/visualize/`)

Homeowners upload a room photo, pick a style and get an AI design concept from Google Gemini, then can send it to Kyle.

Settings (Netlify → Project configuration → Environment variables):

| Variable | Required | Default | What it does |
|---|---|---|---|
| `GEMINI_API_KEY` | yes | – | Google AI Studio API key (billing on). Without it the page runs in a labeled preview mode. |
| `GEMINI_IMAGE_MODEL` | no | `gemini-nano-banana-3` | The Gemini image model. Change this if Google renames or retires the model. |
| `RENDER_PER_VISITOR` | no | `3` | Concepts per visitor per day. |
| `RENDER_DAILY_LIMIT` | no | `100` | Concepts per day for the whole site (cost cap: about $0.034 each). |

Code: `src/pages/visualize.html` (page), `assets/js/visualize.js` (browser), `netlify/functions/` and `netlify/lib/render-shared.mjs` (server, including the AI instructions in `buildPrompt`).
Requests sent to Kyle arrive through Netlify Forms (`ai-concept`; the Contact page uses `estimate`). Set an email notification under Netlify → Project configuration → Notifications.
