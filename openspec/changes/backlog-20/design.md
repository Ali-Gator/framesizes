# Design

## Context

Members and motivation are in proposal.md. The three behaviour fixes and the guide dates were built together in a throwaway copy of the repo on 2026-12-22 (Next 16.4.5), because BL-78's bullet said the fix needs a root layout per language and nobody had tried a lighter one. Results on that copy:

- `next build` passes and every route is still static or prerendered.
- Unit suite: 1,879 of 1,882 pass. Two failures are the `seo.test.ts` dates (Decision 1); the third is `spec-mapping.test.ts`, which needs a git checkout and had none.
- 156 e2e tests (`extension-page-locales`, `shell*`, `not-found`, `unit*`, `updated-line`, `gallery-guide-content`, `frames-on-wall*`, one new in-app move test): the only failures were the two guide date tests and `extension-page-locales` "a Russian browser gets the English page", which looks for the literal `<html lang="en"`. Writing `lang` first in the component fixed that one, unedited.

| Id     | Lane   | Why                                                                                             |
| ------ | ------ | ----------------------------------------------------------------------------------------------- |
| BL-78  | A      | A small client component renders `<html>`; no design, no test edit                              |
| BL-194 | B      | Social image, `BreadcrumbList`, `Article` and indexing pass; four date warnings need test edits |
| BL-77  | B      | The alt can ship without font work; its wording was the owner's choice                          |
| BL-45  | A      | One argument; no test pins today's behaviour                                                    |
| BL-166 | B      | Two `export`s and two tests; the existing test file's import line grows                         |
| BL-178 | retire | G3 indexed 2026-12-07, Google chose its own canonical, breadcrumbs valid                        |
| BL-198 | retire | PH1 indexed 2026-12-18, own canonical, breadcrumbs valid, own social image                      |
| BL-200 | retire | PH2 indexed 2026-12-17, own canonical, breadcrumbs valid, own social image                      |
| BL-210 | D      | Q1: image and Rich Results Test pass; Google has not crawled it                                 |
| BL-211 | D      | Q2: the same                                                                                    |
| BL-49  | D      | Real, but the cost cannot be seen                                                               |

## Goals / Non-Goals

**Goals:** the five fixes, each with a test that fails first; the three passed checks leave the backlog.

**Non-Goals:** translating the shell or the text inside the social image; moving pages into route groups; any change to the snap engine or to which G2 layouts are offered.

## Changes per member

**BL-78.** New `apps/web/src/components/i18n/locale-html.tsx`, a client component `LocaleHtml` that takes the `<html>` props except `lang`. It reads `usePathname()`, splits it with `localeOf`, and uses the locale's `hreflang` only when `translatedPage(path)` is true, else "en". It renders `<html lang={…} {...props} suppressHydrationWarning>`, `lang` first. `app/layout.tsx` renders it in place of `<html>`; the head script, fonts and `data-unit="in"` stay in the layout. `<header>` in `site-header.tsx` and `<footer>` in `site-footer.tsx` get `lang="en"`. The picker button's `sr-only` prefix in `language-picker.tsx` gets `lang={current.hreflang}`. The component must not import `language-picker` or `picker-copy`: site-shell forbids picker code on pages without translations.

**BL-194.** `apps/web/src/lib/seo.ts`: one helper turns a site map date into `<date>T12:00:00Z`, used by `headTags` (the two article times) and `articleJsonLd` (the two dates). The site map keeps plain dates; the byline, the "Updated" line and the sitemap do not use the helper.

**BL-77.** `generateMetadata` in `app/[locale]/extensions/gallery-wall-layout-generator/page.tsx` spreads `localizedMetadata`'s result and adds `openGraph.images`: one entry with the URL `localizedPath(locale, X1.path) + "/opengraph-image"`, `size` and `contentType` from the English image module, and `alt: copy.seo.h1`. Next then sends no file-based image tags for the page, and the X card's image and alt follow Open Graph. The route file stays, since it serves the PNG; its comment about the English alt is corrected. `localizedMetadata` and `headTags` do not change, so no other page is touched and no test fixture needs a new field.

**BL-45.** `dragFrame` in `apps/web/src/components/frames-on-wall/state.ts` passes `wall` as `snapFrame`'s fourth argument. The wall only filters: it adds no snap target. When the nearest pair fits, the result is the same as today. A snap can then no longer leave the bounds, so the branch that dropped the lines of a clamped snap goes, here and in G1's `dragFrame`, which already passed the wall (phase review).

**BL-166.** `packages/sizes/src/gallery-ideas.ts`: `export` on `over` and `beside`, each with the short "Internal: not exported from `index`" note `usableArea` in `wall.ts` has. `index.ts` does not change.

## Decisions

### 1. Edits to existing tests (BL-194, BL-166)

Google's Rich Results Test, run on the live guide on 2026-12-22, passes the `Article` with four optional warnings: "Invalid datetime value" and "missing a timezone" for each date. The existing tests pin the plain dates.

- **A:** send all four dates as noon UTC and update eight expected values (four in `seo.test.ts`, four in `gallery-guide-content.spec.ts`); add two names to an import line for BL-166.
- **B:** change only the JSON-LD and loosen the rule that both pairs match.
- **C:** leave the dates.

Trade-off: A touches the most test values and keeps one rule. Midnight UTC was rejected because it reads as the day before in US time zones. **Recommendation:** A.

**Answer:** A (user, 2026-12-22)

### 2. What the translated social image's alt says (BL-77)

- **A:** the page's translated `h1`, which exists in all 27 languages and is the headline drawn on the image; the company pages do the same.
- **B:** a translation of the English scene description; closer to the SEO guide's alt rule, but 27 new unreviewed texts.
- **C:** stay English.

**Recommendation:** A.

**Answer:** A (user, 2026-12-22)

### 3. Request indexing for Q1 and Q2 (BL-210, BL-211)

**Answer:** yes (user, 2026-12-22). Done the same day: Search Console answered "Indexing requested" for `/pixels-to-inches` and `/dpi-checker`.

### 4. How `<html lang>` gets the language (technical, BL-78)

A client component reading the path, over two root layouts in route groups. Route groups would move 22 page folders, change every social image URL (Next adds a hash inside a group), and need Next's experimental `globalNotFound`. An inline script would leave the server HTML English, and `headers()` would make every page dynamic. `dir` stays off `<html>`: it would flip the English header and footer.

**Answer:** the client component (technical choice, decided by Claude per CLAUDE.md, 2026-12-22)

## Corrections to the bullets

- **BL-78** and the t22 proposal say a per-language root layout is needed. It is not (see Context).
- **BL-166** says flipping `<` to `<=` passes every test. That flip changes nothing even at a tie, because the comparison is `off < best.off - EPSILON`. The changes that break the rule are `off <= best.off` and `off < best.off + EPSILON`; the new tests must fail under the first.
- **BL-77** says the social image's font lacks most scripts. Checked against each `h1`: it covers 18 of 27 and lacks glyphs for ar, el, hi, ja, ko, ru, th, uk and zh-hans.
- **BL-49**'s own fix takes the layouts per move from two to one, not to none, since the render lays out again.
- **BL-178, 194, 198, 200, 210, 211** said the owner runs the checks. Claude ran them in the owner's Chrome.

## Risks / Trade-offs

- [React could overwrite a stored `data-unit="cm"` when `lang` changes] → the prototype kept "cm" across an in-app move; test 2.1 pins it.
- [The translated pages' `og:image` URL loses its `?hash`] → a later change to the picture may stay cached by chat apps. The guide's `Article` image already uses the plain URL.
- [Google's verdict on the new dates is known only once it runs] → before the bullet is deleted, paste the built guide page's HTML into the Rich Results Test's "Code" tab (task 3.2). If the tab cannot be used, BL-194 stays as a gated recheck after deploy.
- [`docs/backlog.md` conflicts with `backlog-18` and `backlog-19`] → each batch edits only its own bullets. On a merge keep both sides, delete by id, and keep the highest `_Next id:_`.
