# Proposal

## Why

`/backlog-batch` run on 2026-12-17 with the owner's argument "take 7-8". Pass 1 ranked the open items by importance and ease. Three are visitor-facing defects with a stated fix: PH2 accepts a side that overflows to infinity (BL-205) and writes odd ratio terms for huge sides (BL-207), and F1 overwrites a referral tag such as `?ref=producthunt` on the first pick (BL-206). F2, G1 and the extension still draw the flat sample room, though the approved v2 room already exists as a shared component (BL-51). Four more close test gaps and repeated code: no size-table cell guard on six pages (BL-128), F3/F5 copies of the label style and the 48rem text switch (BL-164), five copies of the extension e2e IndexedDB reader (BL-75) and a split import (BL-99). BL-70 is retired.

## What Changes

- **PH2 refuses an infinite side (BL-205).** `readSide` counts a number that overflows to infinity (309 or more digits) as not a number, with the existing "Enter a number, like 3000 or 8.5." error.
- **PH2 reduces huge sides exactly (BL-207).** The lowest-terms step stays exact past 2^53, so 1000000000000000000000 × 1500000000000000000000 writes `ratio=2:3`, and a link with those terms presses the 2:3 chip.
- **F1 keeps a referral `ref` (BL-206).** A `ref` value F1 does not know stays in the address until the visitor picks a reference other than the default; picking one overwrites it.
- **F2, G1 and the extension draw the v2 room (BL-51).** `WallStage` and the extension page's figures use the shared `SampleRoom` (lamp, plant, baseboard, oak floor, cushioned sofa) on the same 144 × 96 in wall.
- **No size-table cell spills, on six more pages (BL-128).** One shared e2e checks every `.fs-table` cell, header cells included, on F1, F2, F4, F5, F6 and G1, in inches and cm at 1280. Headers that overflow wrap to two lines, like G1's template table, by page CSS.
- **F3 and F5 reuse shared styles (BL-164).** The `label` utility with `text-ink-muted` and Tailwind's `md:hidden` / `max-md:hidden` replace the page CSS copies; no visible change. A new e2e pins F5's "Print" label in a 37–39 px opening.
- **One IndexedDB reader for the extension e2e (BL-75).** One helper in `e2e/fixtures` opens the store with `onerror` and `onblocked`, using the name, version and store exported from `apps/extension/src/store.ts`.
- **One import line (BL-99)** in `saved.test.ts`.
- **BL-70 retired.** Phone visitors are told to use a computer, the text above the pin picture names both clicks, and the approved boards show the drawing scaled down as it is.

## Members

| Id     | Title                                                 | Lane                                                   |
| ------ | ----------------------------------------------------- | ------------------------------------------------------ |
| BL-205 | PH2 accepts an infinite side                          | A                                                      |
| BL-207 | PH2 writes odd terms for huge typed sides             | A                                                      |
| BL-206 | F1's `ref` key collides with referral tags            | A                                                      |
| BL-51  | Richer sample room on F2 and G1                       | A                                                      |
| BL-128 | E2e guard: no size-table cell spills into next column | B, decided: header cells count (Decision 1)            |
| BL-164 | One wide/phone text switch and one muted label class  | B, decided: edit the `.f3-phone` selector (Decision 2) |
| BL-75  | One shared IndexedDB reader for the extension e2e     | B, decided: edit the 8 tests (Decision 3)              |
| BL-99  | One import from `../saved` in saved.test.ts           | B, decided with BL-75 (Decision 3)                     |
| BL-70  | The pin picture is hard to read on a phone            | retire, decided (Decision 4)                           |

**Batch size:** eight fixes. The owner asked for "take 7-8" (2026-12-17), which overrides the skill's 3–5 ceiling.

**Parked:** none. Every member investigated landed in A, B or retire.

**Investigated, not taken (beyond the ceiling, left untouched in the backlog):** BL-118 (scroll hint on phone tables, lane C: needs a drawn board), BL-20 (phone picker and forced-colors marks in the design system, lane C: an edit to the design-system artifact). Both rank below the members by the importance order (polish, internal consistency).

**Base branch:** `origin/main` at `7db4cf4`.

**Approved test edits** (the owner, 2026-12-17):

- `e2e/actual-size-content.spec.ts:127`: the `.f3-phone` selector in `sheetSection` follows F3's new phone-only class; assertions unchanged (Decision 2).
- `e2e/extension-try.spec.ts`, `e2e/extension.spec.ts`, `e2e/extension-races.spec.ts`: the eight tests listed in design.md Decision 3 call the shared helper instead of their local copies (`storedKeys`, `storedPrints`, `savedRecord`, `storedGap`, `storedAdded`, and `seedTry`'s open); every expect and expected value unchanged (Decision 3).
- `apps/web/src/components/actual-size/__tests__/saved.test.ts:4-5`: the two `../saved` imports merge into one (Decision 3).

No other existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `art-print-sizes`: "Bad input is named at its field" refuses an infinite side; "The shape and the open size live in the address" and "A shared address opens its state" gain huge-side scenarios.
- `frame-size-chart`: "The widget's state lives in the URL" keeps an unknown `ref` until a reference is picked; ADDED a no-spill requirement for the table.
- `frames-on-wall`: "The widget opens in the sample room with the 16x20 selected" names the drawn room; ADDED a no-spill requirement for the wall table.
- `gallery-wall-planner`: "The template table fits its column" checks every cell.
- `measure-frame`, `frame-mat-calculator`, `poster-frame-sizes`: ADDED a no-spill requirement for the size table.

`actual-size` (BL-164, BL-99), `gallery-wall-extension` (BL-75) and `extension-site` (BL-51 figures, BL-70) change no requirement.

## Impact

- `apps/web/src/components/art-prints/state.ts`, `query.ts`; `frame-chart/frame-chart.tsx`; `frames-on-wall/stage.tsx`; `extension/figures.tsx`; `ui/sample-room.tsx` (comment); `apps/web/src/app/widgets.css` (dead `.ext-fig-*` rules); F4/F5 page CSS (header wrap); `frame-mat-calculator/page.tsx`, `frame-mat.css`; `how-big-is-8x10/page.tsx`, `actual-size.css`; `apps/extension/src/store.ts` (exports).
- New `e2e/table-spill.spec.ts`, `e2e/fixtures/wall-db.ts`; a new case in `e2e/frame-mat.spec.ts`; the approved test edits above.
- Extension users see the v2 room only after the next store build. The OG images and the approved store PNGs keep the flat room.
- Permanent spec prose edited by hand after archive: `extension-site/spec.md:77` Edge Cases line ("Figures draw the current flat sample room; BL-51 swaps it with F2 and G1."); `frame-mockup` shared-room interface note if it names F7 as the only user.
- Backlog: the eight fixed members and BL-70 are deleted at ship.
