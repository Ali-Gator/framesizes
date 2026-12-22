# Proposal

## Why

`/backlog-batch` run on 2026-12-22 (no argument). Two other sessions held every `open` item that day (`backlog-18` was being fixed, `backlog-19` planned), so this batch is the gated and deferred sweep. Several of those items wait on "whole-site translation" or "the next change here", which are choices, not blockers, and turned out to have small fixes. The 27 translated extension pages tell assistive technology they are English (BL-78) and describe their social image in English (BL-77). The six post-launch checks were run: four pages are indexed and pass, and one check found that Google's Rich Results Test flags both dates of the gallery wall guide (BL-194). F2's drag drops a snap that fits when a nearer one would leave the wall (BL-45), and G2's tie rules have no test (BL-166).

## What Changes

- **A translated page's `<html lang>` is its own language (BL-78).** The English header and footer are marked `lang="en"`, and the picker button's hidden prefix gets the page's language. `dir` stays on the content wrapper. No page moves and every route stays static.
- **The guide's dates carry a time and a zone (BL-194).** `article:published_time`, `article:modified_time`, `datePublished` and `dateModified` become `2026-12-12T12:00:00Z` instead of `2026-12-12`. The visible date does not change.
- **A translated page's social image alt is its translated `h1` (BL-77).** The picture stays the English one.
- **F2's drag gives the engine its wall (BL-45).** The nearest snap that keeps the frame on the wall wins, as on G1 and in the extension.
- **G2's tie rules get tests (BL-166).** `over` and `beside` are exported from their module for the tests, not from the package.
- **Three post-launch checks close (BL-178, BL-198, BL-200).** All passed; their bullets are deleted.

## Members

| Id     | Title                                                             | Lane   |
| ------ | ----------------------------------------------------------------- | ------ |
| BL-78  | `<html lang>` stays English on translated pages                   | A      |
| BL-194 | Post-launch checks for G4: the Article dates have no time or zone | B      |
| BL-77  | Translated OG image alt (the alt only)                            | B      |
| BL-45  | F2 drag should pass the wall to `snapFrame`                       | A      |
| BL-166 | G2's tie rules have no test                                       | B      |
| BL-178 | Post-launch checks for G3                                         | retire |
| BL-198 | Post-launch checks for PH1                                        | retire |
| BL-200 | Post-launch checks for PH2                                        | retire |

**Batch size:** five fixes, within the 3–5 range; the three retire members do not count.

**Parked:**

- BL-210 (Q1) and BL-211 (Q2): social image and Rich Results Test passed on 2026-12-22; URL Inspection reads "URL is unknown to Google". Request indexing was clicked for both that day with the owner's yes. They wait for Google's crawl.
- BL-49 (G1 re-lays out on every drag move): measured at under 0.1 ms per move on a 6x-slowed CPU, so there is nothing to see. Deferred until the frame cap rises above 12.

**Not taken, held by other sessions:** BL-208, 212, 213, 214 (`backlog-18`; it also re-triaged BL-62 and BL-66 the same day); BL-16, 20, 25, 82, 115, 118, 187, 192, 193 (`backlog-19`).

**Not investigated, trigger plainly unmet:** BL-1 (typescript-eslint 8.77 still needs TypeScript below 6.1), BL-2, 9, 15, 17, 46, 47, 57, 119, 186; and the checks that need a person or a device: BL-100, 102, 135, 161.

**Base branch:** `origin/main` at `8561cf5`.

**Approved test edits** (the owner, 2026-12-22, design.md Decision 1):

- `apps/web/src/lib/__tests__/seo.test.ts`, "gives a page with a published date og:type article and both times" and "describes the guide as an Article by the organization": four expected dates gain `T12:00:00Z`.
- `e2e/gallery-guide-content.spec.ts`, "title, description, canonical, article tags and the social image" and "breadcrumbs, one BreadcrumbList and one Article": four expected dates gain `T12:00:00Z`.
- `packages/sizes/src/__tests__/gallery-ideas.test.ts`: the import from `../gallery-ideas` gains `beside` and `over`. No existing check changes.

No other existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `localization`: "A language version marks its own language" covers the document, the English header and footer, and an in-app move.
- `seo-base`: "A guide describes itself as an article" gives the dates a time and zone; "A translated version takes its head values from its translation" covers the social image's alt.
- `frames-on-wall`: "Frames are dragged and snap" names the snap that wins at the wall's edge.

BL-166 changes no requirement: `size-engine` already states both tie rules.

## Impact

- `apps/web/src/app/layout.tsx`, new `apps/web/src/components/i18n/locale-html.tsx`, `components/i18n/language-picker.tsx`, `components/site/site-header.tsx`, `components/site/site-footer.tsx`.
- `apps/web/src/lib/seo.ts`; `apps/web/src/app/[locale]/extensions/gallery-wall-layout-generator/page.tsx` and `opengraph-image.tsx` (comment).
- `apps/web/src/components/frames-on-wall/state.ts`; `packages/sizes/src/gallery-ideas.ts` (two `export`s).
- No file is shared with `backlog-18` except `docs/backlog.md`.
- No new dependency, no paid run. No new visitor-facing wording (the alt reuses each approved `h1`), so no humanizer pass. No page's content date changes.
- On-page SEO guide: one sentence in the X1 note, saying the translated versions' social image alt is their `h1`.
