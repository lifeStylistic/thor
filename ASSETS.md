# Asset manifest

Every image on the site and where it came from. Keep this up to date when photos change.

## Brand

| File | Source | Notes |
|---|---|---|
| `logo.webp` | Original THOR Construction logo, copied from the live site (thorconstructionremodel.com/logo.webp) | Kept at the original path for continuity and structured data. |
| `assets/brand/thor-logo-light.webp` / `.png` | Derived from `logo.webp`: black background removed, letterforms recolored warm off-white (#f4f1ea) | Used in the header and footer. |
| `assets/brand/favicon.png`, `apple-touch-icon.png` | Derived from the Oregon outline inside the logo, recolored cedar on graphite | |

## Photography: all illustrative (AI-generated)

**None of these images shows a completed THOR Construction project.** They were generated with Canva's AI image generator (via the Canva connector, December 2026) as photorealistic *design inspiration*, and every placement on the site is labeled "Illustrative image" or carries a section-level disclaimer. Canva's terms let the account holder use AI-generated output commercially. Check the current terms for the Canva account that generated them before launch.

Do not caption these as THOR work, add locations or client names to them, or use them in before-and-after comparisons.

| Master (`assets/img/src/`) | Canva media ID | Used for | Subject |
|---|---|---|---|
| `hero-kitchen.jpg` | MAHdYYZV2ws | Hero, kitchen service | Kitchen with white oak and charcoal cabinets, copper pendants, evergreen view at dusk |
| `bathroom.jpg` | MAHdYQFXzfQ | Bathroom service, gallery | Floating oak vanity, handmade tile, walk-in shower |
| `whole-home.jpg` | MAHdYVn_2lY | Whole-home service, gallery | Open living/dining room with fir beams |
| `fencing.jpg` | MAHdYf5a18M | Fencing service | Horizontal cedar fence with black posts |
| `painting.jpg` | MAHdYm4MoK8 | Painting service, gallery | Painter's tape peeled from a crisp line between a deep green wall and white trim |
| `craft.jpg` | MAHdYbthoB4 | About, gallery | Hands fitting a white oak joint |
| `materials.jpg` | MAHdYR85Fg8 | Planning section, gallery | Flat-lay of wood, tile, stone and paint samples |
| `exterior-dusk.jpg` | MAHdYbnFbiU | Contact background | Craftsman-style house at blue hour |
| `mudroom.jpg` | MAHdYSX-0vs | Gallery | Mudroom built-in with green cabinetry |

Responsive AVIF / WebP / JPEG files in `assets/img/` are generated from these masters by `tools/build_images.py`.

## Reviews

Quotes on the Home, About and Contact pages are verbatim excerpts from public Google reviews of THOR Construction, as shown at https://reviews.birdeye.com/thor-construction-170386295416465 (read December 2026: 5.0 average, 17 Google reviews). Reviewers are shown by first name and last initial. Update the rating and count in `src/partials/reviews.html`, `src/pages/index.html`, `src/pages/about.html` and `src/pages/contact.html` as new reviews arrive. Out of courtesy, consider letting quoted reviewers know, or asking before featuring them.

## Fonts

| File | License |
|---|---|
| `assets/fonts/archivo-var.woff2` (Archivo variable, width + weight) | SIL Open Font License 1.1, see `assets/fonts/OFL-archivo.txt` |
| `assets/fonts/inter-var.woff2` (Inter variable) | SIL Open Font License 1.1, see `assets/fonts/OFL-inter.txt` |

## Wanted: authentic THOR photography

The strongest upgrade available is real photos of THOR's own work. Priority list:

1. A finished THOR kitchen (wide, natural light): would replace the hero and kitchen service image.
2. A finished THOR bathroom.
3. A THOR fence and a painting job.
4. A photo of the owner on a job site (for the About section).
5. Matched before-and-after pairs from the same project (would enable a before/after slider).

Shoot landscape at 3000 px or more where possible, in daylight with the lights on.
