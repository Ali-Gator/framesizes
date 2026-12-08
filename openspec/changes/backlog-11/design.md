# Design

## Context

On 2026-12-07 the owner asked to batch up to nine important but small bugs and to check what could be checked, with the computer, the iOS Simulator or Chrome. Four read-only investigators triaged eleven candidates (G3 ×3, F3 ×3, About/SEO ×3, tables and tests ×3). The live checks ran from this session against `https://framesizes.app`: a throttled DevTools browser for F3 and G3, `curl` for the G2 and G3 heads, and the iOS Simulator (iPhone 17, iOS 27.2) for F7. Claude in Chrome was not connected at first; once the owner reconnected it, Search Console and the Rich Results Test ran in the owner's signed-in Chrome the same day.

| Id             | Lane   | Why                                                                                                                                           |
| -------------- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| BL-173         | A      | Reproduced live: one 0.264 shift. Root cause is a CSS cascade order bug (below). CSS only.                                                    |
| BL-98          | B      | Real: Fire 7 (600 × 1024) gets 12.4–13 in chips under 100 px per inch. Hide or explain was the owner's choice.                                |
| BL-94          | B      | Real: the spec itself says "no other feedback". Needs copy; the owner approved it in chat instead of a canvas board.                          |
| BL-180         | B      | Real and wider than the bullet (measured below). The owner chose the rule in chat instead of a canvas board.                                  |
| BL-179         | B      | Real: `answer.ts:155` marks a bad width for every hanger. One existing test pins it.                                                          |
| BL-181         | B      | The nesting is real (`role="alert"` inside `aria-live="polite"`); double reading not checked with a screen reader. One existing test pins it. |
| BL-169         | A      | Real, and Chrome is affected too: `STORE_URL` rolled back is `…/detail/`.                                                                     |
| BL-163         | A      | Real: `scope="rowgroup"` is valid HTML but poorly exposed by VoiceOver and Chromium. `headers` is additive.                                   |
| BL-176, BL-162 | B      | Latent CI flake (no failure today) and five copies of one block. Five existing tests change.                                                  |
| BL-170         | —      | Investigated, B (spec reword). Below the nine; stays open.                                                                                    |
| BL-171         | —      | Investigated, A (spec link only; the unit test exists). Below the nine; stays open.                                                           |
| BL-109 … 159   | retire | All six on Google with their own canonical, 2026-12-07 (below).                                                                               |
| BL-167         | retire | G2: social image, Rich Results Test and URL Inspection all pass, 2026-12-07 (below).                                                          |
| BL-178         | D      | G3: social image and Rich Results Test pass; URL Inspection "unknown to Google" one day after launch.                                         |
| BL-135         | D      | Simulator run did not reach the page (below).                                                                                                 |
| BL-161         | D      | Not attempted.                                                                                                                                |

## Live evidence, 2026-12-07

**BL-173, F3 CLS.** DevTools, 412 × 823 mobile, 4× CPU, Slow 4G, a buffered `layout-shift` observer injected before load. One shift, value 0.2638 at 4,160 ms, `hadRecentInput` false, single source `div.as-phone` moving from below the fold (previous rect empty) to y 564.5, height 258.5. The investigator traced it: `actual-size.css:81-91` hides `.as-desk` below 48rem and `.as-phone` from 48rem, but `:98-103` then sets `.as-phone, .as-desk { display: flex }` with no media query and the same specificity, so it wins and both layouts paint before hydration. After hydration `useScreen` picks the phone and `actual-size.tsx:541` unmounts the desk (status row, 560 px box, readout, map), and everything below jumps up. A run where hydration beats first paint reads 0, which explains PageSpeed's 0 on the next run.

**BL-180, G3 pills.** DevTools, 390 × 844, against `.hg-stage` (`overflow: hidden`, x 33–357): with no drop, "Centre 57 in" is clipped on the left by 2 px for the default 22 in frame, 12 px at width 24, 31 px at width 36, 51 px at 48 and 90 px at 72. "Bottom" clips on the right from width 30, "Top" from 48. A 24 × 36 landscape frame reads "tre 57 in" and "Bottom 45 i" (screenshot sent to the owner). So the bullet's "past about 88 in" is the measuring line only; the pills clip at common sizes.

**BL-167, BL-178, G2 and G3 heads.** `curl` of `/gallery-wall-ideas` and `/how-high-to-hang-pictures`: each answers 200 with its own canonical, an `og:image` 1200 × 630 that answers 200 `image/png` (39,380 and 37,075 bytes) with alt text, and `BreadcrumbList` in the JSON-LD. The Rich Results Test asked to sign in in the DevTools browser.

**URL Inspection (Search Console, property `sc-domain:framesizes.app`, owner's Chrome).** Each reads "URL is on Google", Page indexing "Page is indexed", user-declared canonical the page's own URL, Google-selected canonical "Inspected URL", Breadcrumbs "1 valid item detected":

| Id     | URL                      | Last crawl           |
| ------ | ------------------------ | -------------------- |
| BL-109 | `/measure-picture-frame` | Dec 5, 2026, 4:18 PM |
| BL-114 | `/frame-mat-calculator`  | Dec 5, 2026, 6:40 PM |
| BL-125 | `/poster-frame-sizes`    | Dec 5, 2026, 4:19 PM |
| BL-134 | `/frame-mockup`          | Dec 5, 2026, 4:28 PM |
| BL-152 | `/poster-sizes`          | Dec 5, 2026, 8:00 PM |
| BL-159 | `/poster-board-sizes`    | Dec 5, 2026, 4:20 PM |
| BL-167 | `/gallery-wall-ideas`    | Dec 5, 2026, 5:43 PM |

`/how-high-to-hang-pictures` (BL-178) reads "URL is not on Google: URL is unknown to Google", no referring sitemap or page. Request indexing clicked the same day ("URL was added to a priority crawl queue").

**Rich Results Test.** `/gallery-wall-ideas` and `/how-high-to-hang-pictures` each: crawled successfully on Dec 7, 2026, "1 valid item detected", Breadcrumbs valid.

**BL-135, F7 on iOS.** iPhone 17 simulator, Safari: "Choose a JPEG or PNG" opens Photo Library / Take Photo / Choose File; the picker opened and one photo was selected, but its confirm control returned to the grid and the selection never reached the page. Not a site defect as far as seen; the run is inconclusive.

## Members

**BL-173.** Move the base `.as-phone, .as-desk { display: flex }` rule (`actual-size.css:98-103`) above the two media blocks (`:81-91`), or fold the `display: none` into media queries placed after it. `actual-size.tsx` stays. New e2e: JavaScript off at 412 × 823 and 1280 × 800, checks which layout is displayed; plus a CLS check like F1's "Loading the page shifts nothing". Files: `apps/web/src/app/how-big-is-8x10/actual-size.css`, new e2e.

**BL-98.** `Diagonals` (`check.tsx:87-111`) filters its list with `scaleFromDiagonal(screen.w, screen.h, d)` inside the slider's range (the same `range` used by the reducer). The two callers need no new props. The guess stays in the list because it is in range by construction. Files: `apps/web/src/components/actual-size/check.tsx`; new unit tests for the 7 in tablet and the small laptop.

**BL-94.** Under the "Other size" field, a line with `aria-live="polite"`, kept in the layout when empty (fixed `min-height`, like `.as-edge`), muted like `.as-why`. It shows "This screen can't be <typed> in. The check uses <used> in." when the field's text parses as a number of at least 3 (the field's `min`) and its scale is outside the range; otherwise it is empty. That rule keeps "1" on the way to "13" silent. <used> is what the finishing button names (`state.diagonal ?? guess`). The diagonal is always in inches. Run `humanizer:humanizer` over the line at apply, keeping both numbers and their order; a rewording that changes what it says goes to the owner. Files: `check.tsx`, `actual-size.css`; new unit tests (not an edit of "names the screen size it uses, and ignores one the screen cannot have").

**BL-180.** `hang-scene.tsx` works out the extent the measuring line and every pill need in wall inches and widens the visible wall (the SVG `viewBox` on desktop; the phone crop, now a CSS `left: -34%` on a 168%-wide world, becomes a computed crop) around its centre just enough to hold them, at true scale. Where nothing is cut, the approved crop stays. Pills are CSS-px sized, so the fit needs the stage's pixel width: measure the stage (a `ResizeObserver` or the existing layout hook) or estimate pill widths from their text length at the pill font; the implementer picks the simpler one that passes the e2e. The phone/desktop split stays a CSS media query for the server paint; the fit applies after hydration. The stage keeps its CSS aspect ratio; only the world inside it rescales, anchored to the floor line (Decision 3 follow-up). Existing assertions on pill order and text (`hang-scene.test.tsx`, the e2e cm test on `.hg-world .hg-pill .u-cm`) must pass unedited: keep the pills in `.hg-world` and in the same order. Files: `apps/web/src/components/hanging-height/hang-scene.tsx`, `apps/web/src/app/how-high-to-hang-pictures/hanging-height.css`; new e2e for the three scenarios.

**BL-179.** Gate `answer.ts:155` on `hanger === "drings"`. Files: `apps/web/src/components/hanging-height/answer.ts`; the approved test edit and a new widget test.

**BL-181.** Drop `role="alert"` at `hanging-height.tsx:247`; the error stays inside the polite answer region (`:223`). Files: `hanging-height.tsx`; the approved test edit.

**BL-169.** About builds its store list from the same check `storeListings()` uses (`seo.ts:107-117`), as name and URL pairs; a small sibling helper in `apps/web/src/lib/` that takes the ids as parameters (like `StoreLink`) so a unit test can render the rolled-back case. Names join with the page's existing "A, B and C" pattern. No stores, no section. Drop "plus naming Opera on About" from the extension-site Behavior prose by hand at archive. Files: `apps/web/src/app/about/page.tsx`, `apps/web/src/lib/extension.ts` or `seo.ts`; new unit test after `store-link.test.tsx`.

**BL-163.** In `frame-mat-calculator/page.tsx:403-427`, give the two `thead` `th`s and each group's label `th` an `id` prefixed with `f5-` and the print id (`pid`), and give each `td` `headers="<column id> <label id>"`. Both ids, because a `td` with `headers` drops its implicit `scope="col"` link. F3's sheet table already associates by `scope="row"` with explicit roles; no change. VoiceOver can't run in CI: the automated check is that every `headers` id resolves to the right `th` and no id repeats. Files: `page.tsx`; new e2e in `e2e/frame-mat-content.spec.ts`.

**BL-176, BL-162.** One helper file in `packages/sizes/src/__tests__/` (not `*.test.ts`, so vitest doesn't collect it) exporting the latest calendar date in effect anywhere: `new Date(Date.now() + 14 * 3600e3).toISOString().slice(0, 10)`. The five check-record tests assert `record.date <= latestToday()`. That matches "not in the future" exactly, so `size-engine` keeps its wording. Files: the five tests (approved) and the helper.

## Decisions

### 1. BL-179 and BL-181: G3's width mark and the error's role

- **BL-179.** Options: (1) mark a bad width only with two D-rings; (2) keep the mark and add an explanation line under the one-hook answer (new UI, not on the canvas). Trade-off: (1) is one line and matches the no-nail rule's "the field at fault"; (2) tells the visitor more but needs a design. **Recommendation:** (1). Test edit: `apps/web/src/components/hanging-height/__tests__/answer.test.ts`, "marks a bad width with one hook and still answers" expects `invalid` `{}` instead of `{ width: true }` and is renamed; the "66 in" and caption assertions stay.
- **BL-181.** Options: (a) keep the polite region and drop `role="alert"`; (b) keep the alert and move the error out of the polite region. Trade-off: (a) is one attribute and matches F4, F5, F6 and P2; (b) interrupts, which an error typed into a field doesn't need. **Recommendation:** (a). Test edit: `apps/web/src/components/hanging-height/__tests__/hanging-height.test.tsx`, "alerts on a frame height that is not a number" queries `.hg-err` inside `[aria-live="polite"]` instead of `[role="alert"]`; the text assertion stays.

**Answer:** both, as recommended, with both test edits approved (owner, 2026-12-07).

### 2. BL-176 and BL-162: the check-record date rule

Options: (a) one shared helper comparing against the UTC date 14 h ahead; (b) a flat one-day slack; (c) not now. Trade-off: (a) is exact ("not in the future" anywhere on Earth) and independent of the runner's zone; (b) also accepts a date that is tomorrow everywhere, which the spec doesn't allow. Test edits: the check-record tests in `frames.test.ts` ("holds a past date and a named source with a URL"), `poster-sizes.test.ts` ("holds a past date and named sources, one for the A-series"), `poster-board.test.ts` ("holds a past date and two or more named retail sources"), `gallery-ideas.test.ts` ("is dated, names retail sources and the building code, each with an address") and `hanging.test.ts` ("is dated, not in the future, and names two or more sources, each with an address"). **Recommendation:** (a).

**Answer:** (a), five test edits approved (owner, 2026-12-07).

### 3. BL-180: how G3 keeps its line and pills on the stage

First answer: "Widen the crop" over clamping the pills, drawing a board first, or not now (owner, 2026-12-07). Measuring it then showed the pills clip from ordinary widths (evidence above), so a follow-up was asked the same sitting. Options: (a) fit the crop to the labels: widen only as much as the line and pills need, so narrow frames look as approved and wide ones draw smaller, still at true scale; (b) keep the crop and clamp the pills to the stage's edges, over the frame or the wall's edge; (c) draw phone boards for 24x36 landscape and a 96 in frame first and leave BL-180 out of this batch. **Recommendation:** (a).

**Answer:** (a), fit the crop to the labels; no canvas board (owner, 2026-12-07).

Follow-up, same sitting: fitting the crop at true scale makes the drawing smaller, and `.hg-stage` takes its height from `aspect-ratio: <crop width> / var(--hv)`, so the stage would shrink while the visitor types a width (on a phone the Width field sits under it). Options: (a) keep the stage's approved size and sit the smaller drawing on the floor line with the room's background above; (b) let the stage shrink. **Recommendation:** (a).

**Answer:** (a), keep the stage's height (owner, 2026-12-07). The approved canvas (https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP) stays the source for everything else on the drawing; only the crop's width changes.

Review follow-up, 2026-12-08: the fit was built and passed its e2e, but the phase review found, and a screenshot confirmed, that on a 390 px phone the default 22 in frame in cm drew at about 40% of its approved size (the cm pills are about 133 px each, so a symmetric fit leaves little room for inches) and "Top" landed on the "57 in centre line" pill. Options: (a) pull BL-180 and draw a phone board for the pills first; (b) ship the fit and log both; (c) two-line pills on phones with no board. **Recommendation:** (a).

**Answer:** (a), pull BL-180, draw a board (owner, 2026-12-08). The fit commit was reverted, the "The wall is drawn at true scale" delta removed, and BL-180 parked as gated in `docs/backlog.md` with the review's measurements.

### 4. BL-98 and BL-94: F3's screen sizes

Options: (a) hide the chips the screen can't use, and add a muted polite note under "Other size", copy approved in chat; (b) hide only; (c) draw a board first. Trade-off: (a) closes both with the site's existing muted style and no new design; (c) waits on a canvas. **Recommendation:** (a). Proposed copy: "This screen can't be 13 in. The check uses 11 in.", shown only once the typed value is complete (here: a number of at least 3).

**Answer:** (a), hide plus the note, copy approved in chat; no canvas board (owner, 2026-12-07). The humanizer may smooth the wording at apply but keeps both sizes and their meaning.

## Corrections to the bullets

- **BL-180** says the line falls off "past about 88 in" on a phone. That is the measuring line only; "Centre 57 in" already clips on the default frame (2 px) and badly from about 24 in wide, Top and Bottom from 30 to 48 in.
- **BL-169** names Edge and Opera. Chrome has the same problem: About builds its link from `STORE_URL`, which reads `https://chromewebstore.google.com/detail/` with an empty id.
- **BL-163** says to point both cells at the label. A `td` with `headers` loses its column header unless it lists it too, so each lists both.
- **BL-162** names three files. T12 and T13 copied the block, so there are five.
- **BL-173** suspects the box, a late font or the calibration line. It is the CSS cascade; fonts and the phone-screens line are minor at most.
