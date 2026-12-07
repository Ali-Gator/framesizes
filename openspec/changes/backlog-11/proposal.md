# Proposal

## Why

The owner asked on 2026-12-07 to batch up to nine important but small bugs and to check what could be checked live. Most of the nine are things a visitor sees on a live page:

- F3 moves 0.26 of the screen on a phone as it loads (a poor CLS reading), because both layouts paint before hydration.
- G3 cuts off its own measuring pills on a phone from an ordinary 24x36 landscape frame up.
- G3 marks a bad width with one hook and never says why, and can read its error twice.
- F3 offers screen sizes a small tablet cannot use, and says nothing when a typed size is ignored.
- About links the stores straight from their constants, so a rolled-back store leaves a dead link.

The rest is accessibility and test hygiene: F5's case tables and a latent CI date flake.

## What Changes

- **F3 paints one layout before hydration (BL-173).** The base `display: flex` rule for `.as-phone, .as-desk` moves above the two media blocks that hide one of them, so the server paint matches the layout `useScreen` picks. A new e2e loads the page with JavaScript off at 412 × 823 and at 1280 × 800 and checks which layout shows.
- **F3 offers only usable screen sizes (BL-98).** The size chips leave out every size whose scale falls outside the slider's range for that screen.
- **F3 says when a typed screen size is ignored (BL-94).** A muted, polite note under "Other size", in space kept for it, reads "This screen can't be 13 in. The check uses 11 in." once the typed value is a number of at least 3 whose scale is out of range.
- **G3 keeps its measuring line and pills on the stage (BL-180).** Where the approved crop (central 100 in on a phone, the 168 in wall on desktop) would cut the measuring line or a pill, the visible wall widens at true scale, just enough to hold them.
- **G3 marks a bad width only with two D-rings (BL-179).** With one hook the width only shapes the drawing, so it is never marked invalid.
- **G3 reads the no-answer error once (BL-181).** The error stays in the answer's polite live region and loses `role="alert"`, like F4, F5, F6 and P2.
- **About links only the stores that are live (BL-169).** Chrome, Edge and Opera each appear in About's extension section only while that store's values are set; with none set the section is left out.
- **F5 case-table cells name their headers (BL-163).** Each value cell in the 11x14 and 16x20 tables gets `headers` listing its column header and its row label, with ids unique on the page.
- **One time-zone-safe date check for the check records (BL-176, BL-162).** The five check-record tests share one helper that compares the record's date against the UTC date 14 h ahead, the latest calendar date anywhere on Earth.

## Members

| Id     | Title                                                     | Lane                                                                    |
| ------ | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| BL-173 | F3 lab CLS 0.264 on one PageSpeed run                     | A (root cause found live, `design.md`)                                  |
| BL-98  | F3 chips a small screen cannot use                        | B, decided: hide them (Decision 4)                                      |
| BL-94  | F3 says nothing when a typed screen size is ignored       | B, decided: note, copy approved in chat (Decision 4)                    |
| BL-180 | G3: a very wide frame pushes the nail measuring line off  | B, decided: fit the crop to the line and pills (Decision 3)             |
| BL-179 | G3: a bad width with one hook is marked but not explained | B, decided: mark only with two D-rings; test edit approved (Decision 1) |
| BL-181 | G3: the no-answer error may be read twice                 | B, decided: drop `role="alert"`; test edit approved (Decision 1)        |
| BL-169 | About's store links go empty on a store rollback          | A                                                                       |
| BL-163 | F5 case tables: tie each cell to its row label            | A                                                                       |
| BL-176 | Check-record date tests use the runner's local date       | B, decided: UTC + 14 h helper; five test edits approved (Decision 2)    |
| BL-162 | One local-today helper for the check-date tests           | B, ships with BL-176 as one fix (Decision 2)                            |
| BL-109 | URL Inspection for F4                                     | retire: passed 2026-12-07                                               |
| BL-114 | URL Inspection for F5                                     | retire: passed 2026-12-07                                               |
| BL-125 | URL Inspection for F6                                     | retire: passed 2026-12-07                                               |
| BL-134 | URL Inspection for F7                                     | retire: passed 2026-12-07                                               |
| BL-152 | URL Inspection for P1                                     | retire: passed 2026-12-07                                               |
| BL-159 | URL Inspection for P2                                     | retire: passed 2026-12-07                                               |
| BL-167 | Post-launch checks for G2                                 | retire: passed 2026-12-07                                               |

**Batch size:** nine fixes (BL-176 and BL-162 are one fix: one helper, the same five sites), at the owner's request ("Batch up to 9 important but small bugs", 2026-12-07). That is above the skill's usual ceiling of five. Retire members do not count toward it.

**Investigated, not in the batch** (open, untouched, wait for the next batch): BL-170 (llms.txt sections follow HUBS; latent, needs a spec-reword decision) and BL-171 (About and Contact `sameAs`; the unit test exists, only the company-pages spec link is missing). Both rank below the nine.

**Parked** (status lines corrected in `docs/backlog.md`):

- BL-178 (G3 post-launch checks). Its social image and the Rich Results Test passed on 2026-12-07; URL Inspection reads "URL is unknown to Google" (no referring sitemap or page yet; G3 went live 2026-12-06). Request indexing was clicked the same day. It now waits only for Google to crawl it.
- BL-135 (F7 PNG on an iPhone). Tried in the iOS Simulator on 2026-12-07: the photo picker opened and a photo was selected, but the selection never reached the page.
- BL-161 (P2 print on Safari and iOS). Not attempted.

**Base branch:** `origin/main` at `0956d00`.

**Approved test edits** (owner, 2026-12-07):

- BL-179 (Decision 1): `apps/web/src/components/hanging-height/__tests__/answer.test.ts`, "marks a bad width with one hook and still answers": `invalid` becomes `{}` and the test is renamed; its answer and caption assertions stay.
- BL-181 (Decision 1): `apps/web/src/components/hanging-height/__tests__/hanging-height.test.tsx`, "alerts on a frame height that is not a number": the query moves from `[role="alert"]` to `.hg-err` inside `[aria-live="polite"]`; the text assertion stays.
- BL-176 / BL-162 (Decision 2): the check-record tests in `packages/sizes/src/__tests__/frames.test.ts`, `poster-sizes.test.ts`, `poster-board.test.ts`, `gallery-ideas.test.ts` and `hanging.test.ts` swap their local-today block for the shared helper.

No other existing test may change. If a fix turns out to need one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `actual-size`: the screen-size list drops sizes the screen cannot use, an ignored typed size gets a note (MODIFIED "The screen size can set the scale"), and the page paints one layout before hydration (ADDED).
- `hanging-height`: a bad width is marked only with two D-rings (MODIFIED "A frame with no nail yet keeps its place and says what to type"), the no-answer line has no alert role (MODIFIED "A question with no answer says why"), and the drawing keeps its line and pills on the stage (MODIFIED "The wall is drawn at true scale").
- `extension-site`: About links only the stores whose values are set (ADDED).
- `frame-mat-calculator`: each case-table value names its column and row headers (ADDED).

`size-engine` keeps its wording ("not in the future"); BL-176 changes only how the tests check it.

## Impact

- F3: `apps/web/src/app/how-big-is-8x10/actual-size.css`, `apps/web/src/components/actual-size/check.tsx`; new e2e; new unit tests.
- G3: `apps/web/src/components/hanging-height/answer.ts`, `hanging-height.tsx`, `hang-scene.tsx`, `apps/web/src/app/how-high-to-hang-pictures/hanging-height.css`; two approved test edits; new unit and e2e tests.
- About: `apps/web/src/app/about/page.tsx`, maybe a small store-list helper in `apps/web/src/lib/`; new unit test.
- F5: `apps/web/src/app/frame-mat-calculator/page.tsx`; new e2e check.
- Engine tests: `packages/sizes/src/__tests__/` (five tests and one new helper file).
- Spec prose outside requirements to edit by hand at archive: actual-size Edge Cases (drop "(BL-94: no other feedback)", rewrite the BL-98 line), extension-site Behavior ("plus naming Opera on About" goes).
