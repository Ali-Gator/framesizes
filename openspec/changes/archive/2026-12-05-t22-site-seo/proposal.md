# Proposal

## Why

On 2026-12-05 the owner shared a site-level SEO checklist (Google Doc "SEO на уровне сайта", eight sections) and asked what to take from it and what to leave as is. Most of it already holds on framesizes.app, and each point that holds is pinned by `seo-base` or checked live. Five gaps remain.

- `/llms.txt` answers 404.
- The `Organization` node has no `sameAs`, though the Chrome, Edge and Opera listings are live.
- Nothing pings Bing when a page changes.
- There is no raster favicon of 48 px or more.
- Three live pages get fewer than three links from other pages' content: P2 has 1, G2 has 2 and X1 has 2 (counted on production on 2026-12-05, links inside `main` minus the breadcrumbs).

Google has not found six live pages yet. URL Inspection on 2026-12-03 said "URL is unknown to Google" for F4–F7, P1 and P2, and no sitemap is submitted in Search Console (BL-109, BL-114, BL-125, BL-134, BL-152, BL-159). Internal links and the webmaster set-up matter now. Tracker row T22 ("Launch: Search Console, Bing, indexing check, CWV pass") owns this work.

## What Changes

**Take (code):**

- **`/llms.txt`.** A static text route built from the site map: the site's name and one-line description, then each live page as a Markdown link with its SEO description, grouped by hub. It changes when the site map changes.
- **`sameAs` on `Organization`.** The home page's `Organization` (and About and Contact, which extend it) lists the live store listings: Chrome Web Store, Microsoft Edge Add-ons and Opera add-ons (Opera went live 2026-12-05; its go-live ships first, on branch `t28-opera-go-live`). There are no social profiles yet.
- **IndexNow for Bing.** A key file in `apps/web/public/`, a script that compares the live sitemap with the copy from its last run and posts each new or changed URL to `api.indexnow.org`, and a daily GitHub Actions run (plus a manual run). Vercel reports no deployments to GitHub here (checked 2026-12-05: zero GitHub deployments), so the run is scheduled rather than tied to a deploy. The service is free and the key is public by design.
- **A PNG favicon.** A 96 × 96 PNG `rel="icon"` beside `icon.svg`. Google wants a square icon larger than 48 px, and browsers without SVG favicons get a sharp one.
- **Three content links into every hub page.** Related tools adds P2 on F1 and F6, and G2 and X1 on F2. No new copy.
- **One all-pages contract test.** For each sitemap URL, the test checks these points:
  - it answers 200 without a redirect and has no robots meta;
  - its canonical is absolute and names itself;
  - it is in the sitemap once;
  - no internal `href` on it points to a redirect;
  - each live page with a hub has at least three links in from other pages' `main`.

**Dashboard steps (T22, after deploy, run by Claude in the owner's Chrome; account changes after the owner's yes, sign-ins and consent screens by the owner):** submit the sitemap in Search Console, then run URL Inspection and request indexing for F4–F7, P1 and P2 (this folds in BL-109, BL-114, BL-125, BL-134, BL-152 and BL-159; each item is deleted when its page shows as indexed with its own canonical); set up Bing Webmaster Tools (import from Search Console) and submit the sitemap there; keep the verification records; run PageSpeed Insights on every live page and the Rich Results Test on `/` and one inner page; run isitagentready.com once.

**Leave as is (doc point, and why):**

- **301 for www, http and trailing slash.** The site already redirects all three in one hop with a 308. Google treats 308 and 301 the same, and `seo-base` pins the trailing-slash rule.
- **404 for meaningless query parameters.** Not for this site. Pages read `?pinned`, `?store`, `?room`, `?size` and `?layout`, and UTM tags must not break. The self-referencing canonical already drops junk parameters.
- **`Last-Modified` header.** The doc's reason is Yandex, which the doc defers. Production already sends an `ETag` and answers `304` to `If-None-Match` (checked 2026-12-05 on `/poster-sizes`).
- **`datePublished` / `dateModified` in JSON-LD.** No date is in the markup, so nothing can disagree with the visible "Updated" line. The site map has no publish date to report honestly.
- **`<html lang>` on the 27 translated X1 versions.** Each version's content wrapper already carries its `lang` and `dir`, and Google ignores `lang`. The proper fix needs two root layouts, which moves every page folder and every README glob. BL-78 already tracks it.
- **Already in place:** charset, viewport, one absolute self-canonical, no robots meta on live pages, the nine OG/Twitter tags with a 1200 × 630 image and its alt, `og:site_name`, `header`/`nav`/`main`/`footer`, hreflang with `x-default`, `Organization` + `WebSite` without `SearchAction`, `BreadcrumbList` matching the visible crumbs, no `FAQPage`/`HowTo`/`SoftwareApplication`/ratings, a sitemap with honest `lastmod`, robots.txt that allows all and names the sitemap, AI crawlers allowed (GPTBot, ClaudeBot, OAI-SearchBot, Claude-SearchBot and Google-Extended all get 200 on 2026-12-05), static HTML, hashed assets, links through `<a href>`, clean URLs, a real 404 and no page overflow at 320 px (all 17 live English pages checked 2026-12-05).
- **The Yandex section** (meta keywords, `Clean-param`, microdata, Yandex Webmaster, Metrica crawl). The doc defers it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-base`: the home page's `Organization` lists live store listings in `sameAs`; new requirements for `/llms.txt`, the PNG icon, IndexNow, three content links into every hub page, and the all-pages indexability contract.
- `frame-size-chart`: Related tools on `/` also lists P2 when it is live.
- `poster-frame-sizes`: Related tools on `/poster-frame-sizes` lists P1 and P2 when live.
- `frames-on-wall`: Related tools on `/frame-sizes-on-wall` lists the live Gallery wall pages (G1, G2, X1).

## Impact

- **Code:** `apps/web/src/lib/seo.ts` (`organizationNode`, a new `llmsText`), a new `apps/web/src/app/llms.txt/route.ts`, `apps/web/src/components/frame-chart/related-tools.tsx` (`CROSS_HUB`), the `outside` props in `apps/web/src/app/poster-frame-sizes/page.tsx` and `apps/web/src/app/frame-sizes-on-wall/page.tsx`, a PNG icon in `apps/web/src/app/`, a key file in `apps/web/public/`, `scripts/indexnow.ts` and `.github/workflows/indexnow.yml`.
- **Tests:** a new `e2e/seo-pages.spec.ts`, new unit tests for `llmsText`, `sameAs` and the IndexNow diff. Three existing e2e expectations change and need the owner's approval: the Related tools card lists in `e2e/frame-chart-content.spec.ts`, `e2e/poster-frames-content.spec.ts` and `e2e/frames-on-wall-content.spec.ts`.
- **README:** the `seo-base` row gains `apps/web/src/app/llms.txt/**`.
- **Backlog:** folds in BL-109, BL-114, BL-125, BL-134, BL-152 and BL-159 as owner steps. BL-78 (`<html lang>`) stays as it is.
- **Tracker:** T22 goes In progress at archive. It goes Done only after the owner steps and the CWV pass.
- **No new dependencies, no paid calls, no visitor-facing copy** (Related tools cards reuse each page's existing card text; `llms.txt` reuses the SEO descriptions verbatim).
