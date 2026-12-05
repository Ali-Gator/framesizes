# Tasks

## 1. Before code

- [x] 1.1 Get the owner's approval for the three existing e2e edits (Related tools card lists in `e2e/frame-chart-content.spec.ts`, `e2e/poster-frames-content.spec.ts`, `e2e/frames-on-wall-content.spec.ts`). Done when the approval is quoted in the PR description.
- [x] 1.2 Add `apps/web/src/app/llms.txt/**` to the `seo-base` row in `openspec/specs/README.md`. Verify: `pnpm test:unit` (spec-mapping test) passes.

## 2. Tests first

- [x] 2.1 `apps/web/src/lib/__tests__/seo.test.ts`: `sameAs` holds the Chrome, Edge and Opera listing URLs in that order, leaves out a store whose id is empty, and the key is absent when no store id is set. Cite `{@link openspec/specs/seo-base/spec.md#requirement-the-home-page-describes-the-site-in-structured-data}`. Verify: it fails before 3.1.
- [x] 2.2 Same file: `llmsText()` starts with `# Frame Sizes`, has one `##` per hub with a live page in header order, then Company, and holds the P1 line with its description. A site map with P2 not live has no `/poster-board-sizes`. Cite the llms.txt requirement. Verify: it fails before 3.2.
- [x] 2.3 `scripts/__tests__/indexnow.test.ts`: `changedUrls` returns the new and changed URLs only, everything on a first run, and nothing when equal. The request body has host, key and keyLocation. Cite the IndexNow requirement. Verify: it fails before 3.4.
- [x] 2.4 `e2e/seo-pages.spec.ts` (design Decision 6): per sitemap URL it checks 200 with no redirect, no robots meta, a self canonical, one sitemap entry and no redirecting internal `href`; it also checks at least three inbound content links per live hub page. In `e2e/seo-home.spec.ts` it adds the PNG and SVG icon links, `/llms.txt` as `text/plain`, and `/<key>.txt`. Cite each scenario. Verify: the inbound check fails on P2, G2 and X1 before 3.5.
- [x] 2.5 After 1.1's approval, update the three Related tools expectations to the new delta scenarios. Verify: they fail before 3.5.

## 3. Code

- [x] 3.1 `seo.ts` `organizationNode()`: `sameAs` from the live store ids (design Decision 1). Verify: 2.1 passes; About and Contact tests still pass.
- [x] 3.2 `seo.ts` `llmsText()` and `app/llms.txt/route.ts`, static (Decision 2). Verify: 2.2 passes, and `pnpm build` lists `/llms.txt` as static (○).
- [x] 3.3 A 96 × 96 `app/icon.png` from the brand mark (Decision 3). After `pnpm build`, check that the head of `/` holds both icon links with type and sizes; switch to numbered files if not. Verify: the icon part of 2.4 passes.
- [x] 3.4 IndexNow (Decision 4): a 32-hex key in `apps/web/public/<key>.txt`, `scripts/indexnow.ts` and `.github/workflows/indexnow.yml` (daily cron + `workflow_dispatch`, cache restore and save). Verify: 2.3 passes. `node scripts/indexnow.ts <snapshot.json> --dry-run` (no snapshot file) against production lists every sitemap URL without posting.
- [x] 3.5 Related tools: `CROSS_HUB` gets `P2`; F6's `outside` becomes `["P1", "P2"]`; F2's becomes `["C1", "G1", "G2", "X1"]` (Decision 5). Verify: 2.4's inbound check and 2.5 pass.

## 4. Gate and review

- [x] 4.1 `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify: all green.
- [x] 4.2 Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest as `BL-nn` in `docs/backlog.md` (next id on its `_Next id:_` line). Verify: the PR names the added ids.
- [x] 4.3 After archive, re-add Public Interface, Behavior and Edge Cases notes for `llms.txt`, `sameAs` and IndexNow to `openspec/specs/seo-base/spec.md` if the archive drops them. Verify: `openspec validate --all` is green.

## 5. After deploy (Claude, in the owner's Chrome)

Claude runs these through Claude in Chrome, in the owner's signed-in sessions. Read-only checks run without asking. A step that changes the owner's account (submitting a sitemap, requesting indexing, adding a site) is asked in chat first, one message naming every item, and runs on the owner's yes. Sign-ins, passwords, verification codes and Google consent screens stay with the owner (section 6).

- [ ] 5.1 Production checks (curl): `/llms.txt` answers 200 `text/plain`, `/<key>.txt` returns the key, `/icon.png` answers 200 `image/png`, and the home page JSON-LD has the three `sameAs` URLs. Verify: the results are in the PR or the Tracker log.
- [ ] 5.2 Run the IndexNow workflow by hand (`gh workflow run indexnow.yml`). Verify: its log shows a 200 or 202 and a saved cache.
- [ ] 5.3 Chrome: Rich Results Test (search.google.com/test/rich-results) on `/` and `/poster-sizes`. Verify: `Organization` with `sameAs` and `BreadcrumbList` are detected with no errors, recorded in the PR or the Tracker log.
- [ ] 5.4 Chrome: PageSpeed Insights (pagespeed.web.dev, mobile) on every live English page. Log each page whose Core Web Vitals or Lighthouse SEO is not green as a backlog item. Verify: the scores are in the PR or the Tracker log.
- [ ] 5.5 Chrome: isitagentready.com on `https://framesizes.app`. Log any real gap as a backlog item. Verify: the result is in the PR or the Tracker log.
- [x] 5.6 Chrome, Search Console, after the owner's yes: submit `https://framesizes.app/sitemap.xml` in Sitemaps. Verify: its status reads "Success" with the URL count.
- [ ] 5.7 Chrome, Search Console, same yes: run URL Inspection and click "Request indexing" for `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup`, `/poster-sizes` and `/poster-board-sizes`. Once a page reads "URL is on Google" with its own canonical, delete its item (BL-109, BL-114, BL-125, BL-134, BL-152, BL-159). A page still unknown at archive keeps its item, its status updated with the request date. Verify: each deleted item's page reads "URL is on Google".
- [ ] 5.8 Chrome, Bing Webmaster Tools, after the owner's yes: if the site exists, submit the sitemap. If it does not, start "Import from Google Search Console" and hand the Google consent screen to the owner (6.1), then submit the sitemap. Check that the IndexNow page shows the 5.2 submissions. Verify: the sitemap reads "Success" in Bing.

## 6. Owner only

- [ ] 6.1 Sign in where Chrome is not signed in (Search Console, Bing Webmaster Tools), and click through the Google consent screen when Bing imports from Search Console. Verify: Claude can open both dashboards in Chrome.
- [ ] 6.2 Keep every verification record (DNS, meta or file) in place after verifying. Verify: no verification record is removed in this change.

## Workflow follow-up

- `/opsx:archive t22-site-seo`, push, PR to `main` with auto-merge (merge commit).
- Tracker: T22 → In progress, plus a Log line for what shipped. T22 → Done once sections 5 and 6 are complete.
