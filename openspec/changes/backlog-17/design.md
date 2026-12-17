# Design

## Context

Ten candidates picked on 2026-12-17 from the owner's argument "take 7-8", triaged the same day by ten read-only investigators (eight stopped on the weekly rate limit and were resumed; BL-206 was finished inline). Lanes:

| Id     | Lane      | Why                                                                                                       |
| ------ | --------- | --------------------------------------------------------------------------------------------------------- |
| BL-205 | A         | A finite check fits the spec's "anything but a number"; reuses the existing error; only new tests.        |
| BL-207 | A         | The spec already promises lowest whole terms; exact reduction, no cap, no copy; only new tests.           |
| BL-206 | A         | The spec already says an unknown value is ignored; the "Unknown values" scenario says nothing of the URL. |
| BL-51  | A         | The approved v2 room exists as `ui/sample-room.tsx` at the same geometry; no test asserts the flat room.  |
| BL-128 | B         | Whether header cells count (they likely overflow on F4/F5) is a scope and look choice.                    |
| BL-164 | B         | Moving F3's phone-only class changes a selector in an existing e2e.                                       |
| BL-75  | B         | Edits eight existing e2e tests.                                                                           |
| BL-99  | B         | Edits an existing unit test's imports; deferred until such an edit was approved (folded into Decision 3). |
| BL-70  | retire    | Owner's call between retire, CSS crop and a drawn variant (Decision 4).                                   |
| BL-118 | not taken | Lane C (no board for a scroll hint); beyond the 8-fix ceiling; left untouched.                            |
| BL-20  | not taken | Lane C (design-system artifact edit); beyond the ceiling; left untouched.                                 |

## Goals / Non-Goals

**Goals:** PH2's fields and address never hold a number they cannot reduce or read back; F1 never deletes a referral tag before the visitor picks a reference; F2, G1 and the extension share the v2 room; every size table on F1, F2, F4, F5, F6 and G1 is guarded against spills; F3/F5 stop repeating shared styles; the extension e2e fails fast on a schema change.

**Non-Goals:** the OG images and the approved store PNGs keep the flat room; the ~15 other copies of the muted label style on other pages stay (a separate item if wanted); G2, G3, G4 keep their own room drawings (different walls, on purpose); no visitor-facing copy changes, so no humanizer pass.

## Members

### BL-205: an infinite side is not a number

`readSide` (`apps/web/src/components/art-prints/state.ts:91-102`) returns a side when `n > 0`; a 309-digit string parses to `Infinity`, which passes. One side infinite is caught by the long-and-thin check; both infinite give a `NaN` ratio, which passes `read()`'s guard (`:132`), so the lists come out empty and `writeQuery` writes `ratio=Infinity:Infinity`. Fix: `Number.isFinite(n)` beside `n > 0`, returning the existing `"number"` error ("Enter a number, like 3000 or 8.5."). `readQuery` already falls back to the default for an infinite term; this makes it fail earlier. No new error kind, no copy.

Files: `state.ts`.

### BL-207: exact lowest terms for huge sides

`terms()` (`apps/web/src/components/art-prints/query.ts:30-36`) scales each side by 100 in `hundredths()` before the gcd; where `n * 100` is not exactly representable (from about 1e21) the scaled integers lose their common factor, so 1e21 × 1.5e21 writes `2980232238769531:4470348358154297`. Correction to the bullet: sides from 1e13 to 1e20 still reduce correctly; the break is wherever `n * 100` rounds. The read side is broken too, which the bullet does not say: `readQuery` matches chips through `terms`, so a link with those digits fills the fields instead of pressing 2:3, and the address effect then rewrites it to the odd terms. Fix (chosen over a side-length cap, which would need a limit, copy and a rewrite of the backlog-16 test "writes and fills a side of 1e21 with no exponent"): when both sides are whole numbers, take the gcd of the sides themselves, unscaled (every double at or past 2^53 is whole, and float `%` is exact on whole doubles); else scale by 100 as today. That test still passes: it checks only that the write has no `e` (it now writes `10:13`) and that the link fills the fields with its two terms (10:13 is no chip).

Files: `query.ts`.

### BL-206: F1 keeps a referral `ref`

F1 owns `?ref=` for its reference object (`frame-chart/state.ts:34`); `frame-chart.tsx:85` calls `replaceSearch(chartSearch(…), CHART_KEYS)`, so `ref` is always treated as F1's own key and a landing like `?ref=producthunt` is deleted on the first pick. Fix, local to F1: at `frame-chart.tsx:85`, when the address's `ref` is not a known reference id and the next state's `ref` is the default, pass the keys without `ref`, so `replaceSearch` keeps the foreign pair in its place. Picking a reference other than the default writes `ref=<id>`, which replaces the tag. The shared `replaceSearch` (used by PH2 and G4) stays as it is. Known limit, by design: a visitor who picks Door or Person loses the referral tag; the landing page view has already recorded it. Renaming the key was rejected: it breaks every shared `?ref=door` link and edits several existing tests.

Files: `frame-chart.tsx` (and a small helper in `frame-chart/state.ts` if it reads better).

### BL-51: the v2 room on F2, G1 and the extension

The approved T23 "Sample room v2" boards already exist as code: `apps/web/src/components/ui/sample-room.tsx` `SampleRoom({ sofa, className })`, one SVG on a 144 × 96 viewBox (lamp, glow, shade, baseboard, oak floor, plant, cushioned sofa), built by T8 for this reuse; F7 is its only user. Its sofa geometry equals F2's flat sofa. What is left:

1. `frames-on-wall/stage.tsx:51-66` has a private flat `SampleRoom`, used at `:206` inside `WallStage`. `WallStage` serves F2 (`frames-on-wall.tsx:222`), G1 (`gallery-wall.tsx:375`) and the extension (try view `hang-view.tsx:171`; tab and panel through G1's `GalleryWall`). Delete the private one; render the shared `SampleRoom sofa className="wf-scene"`. One swap covers all three.
2. `extension/figures.tsx:47-61` `Room()` draws the flat room from `SOFA_PARTS` for the extension page's and the G1/F2 extension sections' figures; it nests the shared room instead. Drop the `SOFA_PARTS` import there if unused (`display.ts` keeps `SOFA_PARTS` for the OG images). Remove the now-dead `.ext-fig-wall` / `.ext-fig-furn` rules in `widgets.css`.
3. Update `sample-room.tsx`'s doc comment (now used by F2, G1 and the extension).

Correction to the bullet: no new design-system colour is needed in code. The plant uses `--leaf` (added by T8 to `globals.css`), the lamp light uses `--tape` at low opacity; the extension imports `globals.css`. Store users see the room only after the next extension build is published. The accessible name ("Sample room: a wall 144 by 96 in with a sofa…") is unchanged; the room stays `aria-hidden`.

Files: `stage.tsx`, `figures.tsx`, `sample-room.tsx` (comment), `widgets.css`.

### BL-128: one shared no-spill e2e for six pages

P1, P2, G2, PH1, PH2 and F7 have their own per-cell guard (copied inline each time); F1, F2, F4, F5, F6 and G1 have none. G1's template-table test checks only the wrapper. F3's `.f3-sheets` is not an `.fs-table` and F7's guard already exists; the G1 nail table is `table-layout: auto` and absent at load. New `e2e/table-spill.spec.ts`: for each of the six paths, at 1280 × 800, in inches then cm, every `th` and `td` of every `.fs-table` has `scrollWidth <= clientWidth` and each `.fs-table-wrap` has `scrollWidth <= clientWidth`; one test per page citing that page's new scenario. Estimate from CSS (not measured): body cells fit (the longest, F1's "68.6 × 101.6 cm", is exactly the 146 px column less padding); headers are `white-space: nowrap` in the 146 px column (`widgets.css:334-345`), so F4's "Inside (frame size)" and F5's "Mat border (sides / top)" likely overflow and F1's "Image with a mat" is borderline. Write the e2e first, watch which fail, then add G1's rule (`gallery.css:523`, `white-space: normal` on the header) in that page's own CSS only — never in `widgets.css`, which reaches every table. If F1's header fails, its rule goes in a page-scoped selector for F1's chart.

Files: `e2e/table-spill.spec.ts` (new); `measure-frame.css`, `frame-mat.css`, and an F1-scoped rule only where the e2e fails.

### BL-164: F3 and F5 reuse shared styles

Corrections to the bullet: nothing needs adding to `globals.css`. It already has `@utility label` (`globals.css:128-135`), used with `text-ink-muted` in eight places, and Tailwind's `md` is 48rem, so `md:hidden` / `max-md:hidden` are the show/hide. The text switch exists only on F3 and F5. One more label copy sits in the same F5 rule: `.f5-cmp-k th`.

- F5: `frame-mat.css:635-647` (`.f5-cmp caption`, `.f5-cmp-k th` type lines; the caption's padding stays) and `:677-680` (`.f5-cmp-wide`) go; `page.tsx:404, 411, 419` take `label text-ink-muted` and `max-md:hidden`.
- F3: `actual-size.css:573-580` (`.f3-sheets-tag`), `:603-609`, `:619-621` (`.f3-wide`, `.f3-phone`), and the type lines in `:642-650` go; `page.tsx:78, 108, 291, 307, 315` take the utilities (`max-md:label` etc. for the phone-only row labels).
- Page CSS is unlayered and beats `@layer utilities`: any declaration left on the same element overrides the utility. Check each remaining declaration.
- `e2e/actual-size-content.spec.ts:127` selects `.f3-phone`; it follows the new class (Decision 2). Use `md:hidden` as the selector.
- F5's "Print" cutoff is `@container (max-width: 36px) or (max-height: 17px)` (`frame-mat.css:494-501`); the e2e "the Print label shows in an opening about 46 px wide" (`e2e/frame-mat.spec.ts:179-193`) asserts 40–51 px. New sibling test in the same viewport loop: a 5 × 7 in print from a frame with a slightly wider border (estimate about 1.97 in at 1280, 1.66–1.69 in at 390 — measure while writing), asserting an opening of 37 to 39 px and the label inside. It cites "The answer is announced and drawn" like its sibling.

No visible change is intended. No spec delta: no requirement names these classes.

Files: `frame-mat.css`, `frame-mat-calculator/page.tsx`, `actual-size.css`, `how-big-is-8x10/page.tsx`, `e2e/frame-mat.spec.ts` (new test), `e2e/actual-size-content.spec.ts:127` (approved edit).

### BL-75 and BL-99: one IndexedDB reader for the extension e2e

Corrections to the bullet: `savedRecord` (`extension.spec.ts:72`) already has `onerror` and `onupgradeneeded`; the readers with no `onerror` are four, `storedKeys` and `storedPrints` (`extension-try.spec.ts:94, 309`) and `storedGap` and `storedAdded` (`extension-races.spec.ts:51, 145`); none handles `onblocked`; `seedTry` (`extension-try.spec.ts:52`) is a fifth hardcoded copy of the name and version. A reader that runs before the extension opened the DB would also create an empty v1 DB with no store.

Decided here (technical): export the DB name, version and store name from `apps/extension/src/store.ts` (today `DB`, `STORE` are private at `:10-11` and the version is a literal at `:42`), so a schema bump reaches the e2e. The helper `e2e/fixtures/wall-db.ts` passes them into `page.evaluate` as an argument (the evaluated function cannot see imports) and opens with `onerror`, `onblocked` and `onupgradeneeded` all rejecting, so a mismatch fails at once. It returns the raw read; each spec keeps its own projection, so `storedAdded`'s null-before-write, `storedPrints`'s `[]` and `savedRecord`'s null-on-error stay as they are. `seedTry`'s open moves to the helper too. `e2e/fixtures/` holds only binaries today; Playwright does not run a non-spec file there, and the root `tsconfig.json` type-checks it.

BL-99: merge `saved.test.ts:4-5` into one import.

Files: `apps/extension/src/store.ts` (exports only), `e2e/fixtures/wall-db.ts` (new), the three extension specs, `saved.test.ts`.

### BL-70: retired

Deleted from the backlog at ship (Decision 4). No code change.

## Decisions

### Decision 1: BL-128 — do header cells count?

- (a) Every `th` and `td`, header cells included, as the bullet says ("every `.fs-table` cell") and as F7's guard does. Probably red on F4 and F5 (maybe F1) at first; those headers wrap to two lines like G1's template table, by page CSS.
- (b) Body cells only, like the P1–PH2 guards. Likely green with no code change; overflowing headers stay.

Trade-off: (a) finds and fixes the same defect in headers and changes how two or three headers look (two lines); (b) is cheaper and leaves them.

Recommendation: (a). A header spilling into the next column is the same defect.

**Answer:** (a), headers count; overflowing headers wrap like G1's (the owner, 2026-12-17).

### Decision 2: BL-164 — the `.f3-phone` selector in an existing e2e

- (a) Edit `e2e/actual-size-content.spec.ts:127` (`sheetSection`) so its selector follows F3's new phone-only class; assertions unchanged.
- (b) Keep `f3-phone` in the markup as an unstyled marker so no test changes.

Trade-off: (a) edits a test; (b) leaves a class that exists only for a test.

Recommendation: (a).

**Answer:** (a), approve the edit (the owner, 2026-12-17).

### Decision 3: BL-75 — edit eight extension e2e tests (and BL-99)

The tests that change, only in the helper call; every expect, matcher and expected value stays:

- `e2e/extension-try.spec.ts`: "Add to my layout makes the print frame F, kept with its picture" (`:262`), "a stale page's print gets its own id and picture" (`:337`), "Back to my layout leaves the print out" (`:378`); and every test that seeds a try runs through `seedTry`'s moved open.
- `e2e/extension.spec.ts`: "a changed gap and a moved frame survive a reload" (`:182`), "Open full size opens the tab on the same wall, desktop layout" (`:231`), "the wall select goes to the sample room and back to the saved photo" (`:274`).
- `e2e/extension-races.spec.ts`: "the panel and the tab edited at once end on the same last write" (`:88`), "a stale page's added frame gets its own id" (`:163`).

Options: (a) yes, plus BL-99's merged import in `saved.test.ts`; (b) yes, BL-75 only; (c) no, BL-75 stays open.

Recommendation: (a).

**Answer:** (a), approve the eight edits and BL-99 (the owner, 2026-12-17).

### Decision 4: BL-70 — the pin picture on a phone

- (a) Retire: phone visitors are told to use a computer, the text above the drawing and its `aria-label` name both clicks, and the approved boards (backlog-6 m-rtl at 375, T28 d3/d5 checked at 390) show the drawing scaled down as it is.
- (b) CSS crop below a width on the same SVG (menu and both markers at about 0.8×); the owner approves the crop.
- (c) A drawn phone variant: six boards (Chrome, Edge, Opera × LTR/RTL at 375), id renames, test edits.
- (d) Leave it open.

Recommendation: (a).

**Answer:** (a), retire (the owner, 2026-12-17).

## Risks / Trade-offs

- BL-128's e2e may fail on a header the estimate missed, or pass where it predicted a failure; the fix follows the run, not the estimate. Only add a wrap rule where a cell fails.
- BL-164: an unlayered page declaration left on an element silently beats the utility; compare computed styles before and after on F3 and F5 at 390 and 1280.
- BL-51 changes the extension's look, but users only get it with the next store build; the store PNGs then show the older room until re-rendered (not in scope).
- BL-207's exact path uses float `%` on whole doubles; sides with up to two decimals keep the ×100 path, which is exact below about 9e13.
