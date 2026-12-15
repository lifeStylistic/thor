# THOR Construction website: notes for Claude

Read this first, then README.md (how the site is built) and ASSETS.md (where every photo and review came from).

## The business

- **Thor Construction LLC.** Owner: Kyle Thorsness.
- **Phone:** 541-829-3803. **Email:** thorconstructionco@gmail.com. **Hours:** 8 am – 5 pm. Days and texting are not confirmed, so don't add them.
- **Oregon CCB #230111.** Licensed, bonded and insured.
- **Service area:** Corvallis, Philomath, Albany, Salem and Eugene.
- **Services (owner's list):**
  - Kitchen remodels
  - Bathroom remodels
  - Tile
  - Drywall
  - Painting

  THOR no longer offers fencing or whole-home remodeling.
- **Instagram:** https://www.instagram.com/thor_construction/

## Publishing

- **Live site:** https://thor.construction. Netlify project "thorconstruction".
- **To publish:** push to `main`. Netlify builds every push and the site is live in about a minute.
- **Pages:** edit sources in `src/`, then run `python3 tools/build_pages.py` (and `python3 tools/build_images.py` for new photos), and commit the generated HTML too. Never hand-edit the generated `index.html`, `*/index.html` or `404.html`.
- **Before pushing:** check layout at phone and desktop widths.
- **One person at a time:** only one person (or Claude session) should make changes at a time, to avoid conflicts.

## Rules (from the owner; keep following them)

- **Real versus illustrative photos:**
  - Photos named `thor-*` are real THOR work. Caption them "THOR project".
  - Every other image is AI-generated and must be labeled "Illustrative". Never present one as THOR's work.
- **Banned photos:** the kitchen project photos (`thor-kitchen-wide`, `-range`, `-window`) were removed in December 2026 because THOR can't use them. Don't bring them back.
- **Nothing invented:** no testimonials, ratings, statistics, prices or credentials that aren't documented in ASSETS.md or given by the owner.
  - Review quotes are verbatim Google reviews, shown as first name plus last initial.
- **Forms:**
  - Only show a success message after Netlify confirms the submission.
  - Never send test submissions through the estimate or "Send to Kyle" forms without the owner's OK. They email Kyle.
- **Secrets:** the AI tool's Google Gemini key lives only in Netlify's environment variables (`GEMINI_API_KEY`). Never ask anyone to paste a key into chat or commit one.

## Status (December 2026)

- **Pricing sheet:** Kyle is filling in a Google Sheet, "THOR Construction – Cost Estimator Pricing". Once his prices are in, build a cost-estimator page from his numbers only, with the disclaimer from the sheet's Settings tab. Show it as a preview first.
- **Old domain:** thorconstructionremodel.com (DNS on Cloudflare) still shows the old site. The plan is a Cloudflare redirect rule to thor.construction. Don't touch its MX records (email forwarding).
- **Wanted photos:**
  - A finished THOR kitchen
  - Drywall and painting jobs (those services still use illustrative images)
  - Landscape (sideways) shots for banners
