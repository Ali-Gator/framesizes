# Design

## Context

See proposal.md for the take/leave split. Relevant current state:

- `apps/web/src/lib/seo.ts` builds every head tag, the sitemap and the JSON-LD from the site map (`site-map.ts`). `organizationNode()` is shared by the home page and by About and Contact (`organizationJsonLd`).
- `apps/web/src/lib/extension.ts` holds the store ids: `EXTENSION_ID` (Chrome), `EDGE_EXTENSION_ID`, and the Opera pair through `operaId(OPERA)`, which is "" until both the id and the URL are set. `STORES.*.pageUrl(id)` builds each listing URL.
- `RelatedTools` (`components/frame-chart/related-tools.tsx`) lists the current hub's live pages plus an `outside` list; F1 uses `CROSS_HUB`.
- The app icons are `app/icon.svg`, `app/favicon.ico` (16 and 32 px) and `app/apple-icon.png` (180 px). `public/brand/icon-192.png` exists for the manifest.
- Vercel deploys from Git but creates no GitHub Deployments for this repo (`gh api repos/{owner}/{repo}/deployments` returned 0 on 2026-12-05). A workflow cannot listen for `deployment_status`.
- `e2e/updated-line.spec.ts` already loops over `sitemapEntries()` and reads the server HTML with `page.request.get` + `DOMParser`; the new contract test follows that pattern.

## Goals / Non-Goals

**Goals:** close the five gaps with the least code, each derived from the site map so nothing drifts; one e2e file that guards every page against the checklist's per-URL points from now on.

**Non-Goals:** the `<html lang>` fix for translated versions (BL-78); Yandex; `Last-Modified`; social profiles in `sameAs` (none exist); submitting to Google (it does not take IndexNow); changing any visitor-facing copy.

## Decisions

### 1. `sameAs` comes from the store ids, not a list

`organizationNode()` adds `sameAs: [STORES.chrome.pageUrl(EXTENSION_ID), STORES.edge.pageUrl(EDGE_EXTENSION_ID), OPERA_STORE_URL]`, filtered to the stores whose id is set (Opera through `operaId(OPERA)`), and drops the key when the list is empty. The go-live edit for a store already sets its id, so `sameAs` follows with no second edit. A hand-written URL list was the alternative, but it would drift from the ids.

### 2. `llms.txt` is a static route handler

`app/llms.txt/route.ts` exports `dynamic = "force-static"` and a `GET` that returns `new Response(llmsText(), { headers: { "content-type": "text/plain; charset=utf-8" } })`. `llmsText(pages = PAGES)` lives in `seo.ts` beside `sitemapEntries` and uses `livePages`, `HUBS` order and `absoluteUrl`. The format follows llmstxt.org: an `h1` name, a `>` summary (the layout's description, "Standard frame sizes, shown at true scale on a real wall."), then `## <hub name>` sections and a final `## Company` section for the pages with no hub. Each line is `- [name](url): seo.description`. Translated versions stay out; they repeat X1. A file in `public/` was the alternative, but a hand-written copy would drift from the site map.

### 3. PNG icon through the file convention

Next allows several `icon*` files: `app/icon.svg` stays and a 96 × 96 `app/icon.png` is added (96 is a multiple of 48, the size Google's favicon guide names). It is rendered from `public/brand/logo-mark.svg` the way `scripts/extension-icons.mjs` renders the extension icons, or downscaled from `public/brand/icon-192.png` if that is the same artwork. The apply step checks after a build that the head holds both `<link rel="icon">` tags with the right `type` and `sizes`. If Next keeps only one of `icon.svg` and `icon.png`, the fallback is `icon1.svg` and `icon2.png` (the numbered convention). Not chosen: `metadata.icons` in the layout, because it overrides the file convention for every icon at once.

### 4. IndexNow: a diff against the last run, kept in the Actions cache

- **Key.** A random 32-character hex key, generated once at apply. It is stored as `apps/web/public/<key>.txt`, whose body is the key. The key is public by protocol, so it is not a secret and lives in the repo.
- **`scripts/indexnow.ts`**, run by Node 22's type stripping like `render-store-graphics.ts`:
  - It exports a pure `changedUrls(previous, current)` over `Map<url, lastmod>`.
  - `main` fetches `https://framesizes.app/sitemap.xml` and reads the previous snapshot from a path argument (missing means first run, all URLs).
  - It POSTs `{ host, key, keyLocation, urlList }` to `https://api.indexnow.org/indexnow`, in batches of up to 10,000.
  - It fails on any status other than 200 or 202, then writes the new snapshot.
  - With nothing changed it exits 0 without a request. `--dry-run` prints the URLs it would send and posts nothing.
- **`.github/workflows/indexnow.yml`**:
  - Triggers: `schedule` (daily, 06:00 UTC) and `workflow_dispatch`.
  - `actions/cache/restore` with `restore-keys: indexnow-sitemap-` restores the last snapshot. After a successful post, `actions/cache/save` stores the new one under `indexnow-sitemap-${{ github.run_id }}`; cache keys are immutable, so a new key each run and the prefix restore the latest.
  - A cache evicted after 7 idle days means one full resubmission, which IndexNow accepts.
- **Rejected alternatives:**
  - **Trigger on deploy.** Vercel sends no GitHub deployment events here, and a Vercel deploy hook would need a secret and project settings.
  - **Send URLs whose `lastmod` falls in the last N days.** It misses a page merged later than its content date and resends unchanged pages.
  - **Ping on every push to `main`.** The push runs before Vercel finishes, so the new sitemap is not live yet.

### 5. Inbound links through Related tools only

The three missing links come from widening `outside` lists that already exist. `CROSS_HUB` on F1 adds `P2`, F6's `outside` becomes `["P1", "P2"]`, and F2's becomes `["C1", "G1", "G2", "X1"]`. Each card reuses the page's site map name and `card.question`, so no new copy needs a humanizer pass. Not chosen: new sentence links in page copy, which need copy review and, for F-pages, canvas sign-off. X1 has no `card` entry; its card falls back to the default ratio like it does today on G1 and G2.

### 6. One contract e2e over the sitemap

`e2e/seo-pages.spec.ts` gets the URL list from `sitemapEntries()`, like `updated-line.spec.ts`, mapped to paths. It fetches each path once with `maxRedirects: 0` and parses the HTML in the page context.

- **Per page:** status 200; no `meta[name=robots]`; the canonical equals `absoluteUrl(path)`.
- **Across pages:** each sitemap URL appears once; every same-origin `href` is collected and its target path requested once with `maxRedirects: 0`, expecting no 3xx.
- **Inbound links:** a map is built from the anchors in `main`, minus `nav[aria-label="Breadcrumb"]`. Each live page with a `hub` needs at least three distinct other source pages.

Translated X1 versions are fetched for the per-page checks. They are left out of the inbound count, because they carry no Related tools by spec and are not link sources for English pages.

## Risks / Trade-offs

- [Next drops one of two `icon.*` files] → the build check in tasks catches it; the numbered-file fallback is in Decision 3.
- [IndexNow returns 403 (key file not yet deployed) on the first scheduled run] → the snapshot is saved only after a 200/202, so the next run retries everything. Tasks run the workflow by hand once after the deploy.
- [A later page with a hub ships with fewer than three links in] → the new e2e fails in CI. That is the intended guard, and the fix is an `outside` entry.
- [The contract e2e adds about 40 requests per run] → they hit the local production build, so the cost is a few seconds.
- [`llms.txt` has no adoption by Google] → it costs one route and serves ChatGPT, Claude and Perplexity agents, as the checklist intends.

## Migration Plan

Ships in one PR. After merge and deploy:

1. Request `/llms.txt`, `/<key>.txt` and `/icon.png` on production.
2. Run the IndexNow workflow by hand and check the 200 or 202 in its log.
3. Do the dashboard steps from tasks.md section 5 in the owner's Chrome (Claude in Chrome). Read-only checks run without asking. Account changes run after the owner's yes in chat. Sign-ins and consent screens stay with the owner.

Rollback is a plain revert. A stale IndexNow key file causes no harm.

## Open Questions

- Is Bing Webmaster Tools already verified for framesizes.app? This changes only the owner step's wording (import from Search Console vs. check the existing site). IndexNow works either way.
