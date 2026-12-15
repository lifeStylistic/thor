# Asset manifest

Every image on the site and where it came from. Keep this up to date when photos change.

## Brand

| File | Source | Notes |
|---|---|---|
| `logo.webp` | Original THOR Construction logo, copied from the live site (thorconstructionremodel.com/logo.webp) | Kept at the original path for continuity and structured data. |
| `assets/brand/thor-logo-light.webp` / `.png` | Derived from `logo.webp`: black background removed, letterforms recolored warm off-white (#f4f1ea) | Used in the header and footer. |
| `assets/brand/favicon.png`, `apple-touch-icon.png` | Derived from the Oregon outline inside the logo, recolored cedar on graphite | |

## Photography: THOR Construction projects (real)

Supplied by the site owner in December 2026 as THOR Construction's own work. Saved upright with all camera metadata (EXIF, including any location data) removed. On the site these carry a "THOR project" label; photos taken before a job was finished are marked "In progress" on the Our Work page.

| Master (`assets/img/src/`) | Subject | Used on |
|---|---|---|
| `thor-fireplace.jpg`, `thor-fireplace-hearth.jpg` | Herringbone tile fireplace with stone-capped hearth | Home banner, Services (tile), Our Work gallery |
| `thor-wave-shower.jpg`, `thor-wave-shower-night.jpg`, `thor-wave-shower-bench.jpg` | Wave-tile shower with lit mosaic niche and bench | Our Work banner, Home floating tile and About teaser, Services (bathroom), Our Work gallery |
| `thor-grey-shower-corner.jpg`, `thor-grey-shower-niche.jpg`, `thor-grey-shower-valve.jpg` (in progress) | Handmade grey tile shower with stone-shelf niche | About, Our Work |
| `thor-white-subway-shower.jpg`, `thor-white-subway-vanity.jpg`, `thor-white-subway-corner.jpg`, `thor-white-subway-niche.jpg`, `thor-white-subway-pan.jpg`, `thor-white-subway-floor.jpg` | Black and white tile bathroom: subway tile shower, hexagon floors, niche, double vanity | Home bathroom card (shower), Our Work |
| `thor-glass-shower.jpg`, `thor-glass-bath-wall.jpg`, `thor-glass-vanity.jpg`, `thor-glass-floor.jpg` (all in progress) | Iridescent glass tile bathroom | Home statement tile, Our Work |
| `thor-stone-shower.jpg`, `thor-stone-shower-seat.jpg`, `thor-stone-shower-floor.jpg` (in progress) | Stone-look tile shower, pebble niche and floor, teak seat | Home statement tile, Our Work |
| `thor-mosaic-backsplash.jpg` | Linear glass and marble mosaic backsplash | Home and Services kitchen cards, Our Work gallery |
| `thor-white-shower.jpg` | Vertical white tile shower with mosaic band | Our Work |

The phone photos are about 1500 px wide, so the largest size served is 1440 px. Higher-resolution originals from Kyle's camera roll would sharpen the full-screen banners.

## Owner photo

`kyle-portrait.jpg` (About page, "Meet Kyle") and `kyle-avatar.jpg` (Home owner card) are crops of a photo of Kyle supplied by the site owner in December 2026, saved without camera metadata. Swap in a newer or on-the-job photo any time using the same file names.

## Photography: illustrative (AI-generated)

**None of these images shows a THOR Construction project.** They remain only where no real photo exists yet (drywall, painting, mood-board and background images). They were generated with Canva's AI image generator (via the Canva connector, December 2026) as photorealistic *design inspiration*, and every placement on the site is labeled "Illustrative image" or carries a section-level disclaimer. Canva's terms let the account holder use AI-generated output commercially. Check the current terms for the Canva account that generated them before launch.

Do not caption these as THOR work, add locations or client names to them, or use them in before-and-after comparisons.

| Master (`assets/img/src/`) | Canva media ID | Used for | Subject |
|---|---|---|---|
| `hero-kitchen.jpg` | MAHdYYZV2ws | Hero, kitchen service | Kitchen with white oak and charcoal cabinets, copper pendants, evergreen view at dusk |
| `bathroom.jpg` | MAHdYQFXzfQ | Bathroom service, gallery | Floating oak vanity, handmade tile, walk-in shower |
| `whole-home.jpg` | MAHdYVn_2lY | Drywall service, gallery, backgrounds | Open living/dining room with fir beams |
| `fencing.jpg` | MAHdYf5a18M | Not used (fencing is no longer offered) | Horizontal cedar fence with black posts |
| `painting.jpg` | MAHdYm4MoK8 | Painting service, gallery | Painter's tape peeled from a crisp line between a deep green wall and white trim |
| `craft.jpg` | MAHdYbthoB4 | About, gallery | Hands fitting a white oak joint |
| `materials.jpg` | MAHdYR85Fg8 | Planning section, gallery | Flat-lay of wood, tile, stone and paint samples |
| `exterior-dusk.jpg` | MAHdYbnFbiU | Contact background | Craftsman-style house at blue hour |
| `mudroom.jpg` | MAHdYSX-0vs | Gallery | Mudroom built-in with green cabinetry |

Responsive AVIF / WebP / JPEG files in `assets/img/` are generated from these masters by `tools/build_images.py`.

## Instagram posts (Our Work page)

`/work/` embeds 22 public posts from THOR's own Instagram account, @thor_construction, using Instagram's official embed code. The photos are served by Instagram, not stored in this repository. These are the only images on the site that show real THOR projects. Because the embeds load from Instagram (Meta), visitors' browsers connect to Instagram on that page only.

## Reviews

Quotes on the Home, About and Contact pages are verbatim excerpts from public Google reviews of THOR Construction. The review text was supplied by the site owner in December 2026 (copied from the Google Business Profile); the rating and count come from https://reviews.birdeye.com/thor-construction-170386295416465 (read December 2026: 5.0 average, 17 Google reviews). Excerpts stop at a full sentence before Google's "More" cut-off, and "…" marks a skipped sentence. Reviewers are shown by first name and last initial. Update the rating and count in `src/partials/reviews.html`, `src/pages/index.html`, `src/pages/about.html` and `src/pages/contact.html` as new reviews arrive. Out of courtesy, consider letting quoted reviewers know, or asking before featuring them.

## Fonts

| File | License |
|---|---|
| `assets/fonts/archivo-var.woff2` (Archivo variable, width + weight) | SIL Open Font License 1.1, see `assets/fonts/OFL-archivo.txt` |
| `assets/fonts/inter-var.woff2` (Inter variable) | SIL Open Font License 1.1, see `assets/fonts/OFL-inter.txt` |

## Wanted: authentic THOR photography

The strongest upgrade available is real photos of THOR's own work. Priority list:

1. A THOR drywall job and a painting job (the last services still shown with illustrative images).
2. Finished photos of the in-progress jobs (iridescent glass bathroom, grey tile shower with fixtures).
3. A finished THOR kitchen remodel. The earlier kitchen photos were removed in December 2026 because THOR can't use them.
4. A photo of the owner on a job site (for the About section).
5. Matched before-and-after pairs from the same project (would enable a before/after slider).

Shoot landscape at 3000 px or more where possible, in daylight with the lights on.
