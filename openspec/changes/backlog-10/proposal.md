# Proposal

## Why

The owner asked on 2026-12-03 to close the small check items and to batch up to nine fixes that fit well together. Five checks could be run from this session, and all five passed. The nine fixes are mostly wrong or inconsistent numbers a visitor sees:

- P2's readout and printout call a 3½ in strip "4 in".
- F5's Reverse answers from rounded text.
- F4 drops the kept length when the lit eighth is pressed.
- F5 hides "Print" in openings that have room for it.

Two pages also get the comparison tables the owner approved on 2026-11-29. The rest is engine and test hygiene.

## What Changes

- **P2 says "top 4 in" (BL-160).** The readout's Title strip reads "Top 4 in" ("Top 10.2 cm"). The print note ends "title in the top 4 in". Three page sentences say the pages sit below the top 4 in, kept for the title. The drawing, the printout geometry and the engine stay as they are.
- **F5 reverse card keeps the matched mat's border (BL-136).** No code change. The scenario that reads as "never below the typed border" is narrowed to what it tests, and a new scenario pins the 20.3 × 25.4 cm, 4.5 cm case at "Mat border 4.4 cm all round".
- **F5 Reverse carries the exact size (BL-137).** After Reverse, the answer uses the carried frame or print, not its rounded text, until a field is edited. This applies in both units.
- **F5 shows "Print" where it fits (BL-139).** F5's label gets its own container-query cutoff. F6 keeps the 51 px cutoff for "Poster".
- **F5 comparison tables (BL-150).** The 11x14 and 16x20 cases each become a two-column table: pre-cut mat, or a 2 in mat cut to order; rows Frame, Mat border and Mat. One line above the cases says a pre-cut mat comes with a standard frame and a 2 in mat cut to order needs a custom one. The diploma case stays.
- **F4 keeps the kept length when the lit eighth is pressed (BL-138).** A field set to the value it already holds is not an edit.
- **One eighths split in the engine (BL-110).** `units.ts` exports the whole-and-eighths split. `inEighths` and F4's field both use it.
- **F3 8x10 / Letter / A4 table (BL-151).** It replaces the Letter and A4 cards in "How big is 8x10 next to things you know". The credit card becomes one sentence. The table says that neither sheet fits an 8x10 frame, and which frame each one takes.
- **Time-zone-safe check-date tests (BL-155).** The P1 and catalog tests compare `YYYY-MM-DD` strings with local today.
- **Five passed checks close.** BL-153, BL-154, BL-157, BL-158 and BL-101 were run on production on 2026-12-03 (evidence in `design.md`). Their bullets are deleted.

## Members

| Id     | Title                                                  | Lane                                                                        |
| ------ | ------------------------------------------------------ | --------------------------------------------------------------------------- |
| BL-160 | P2 title strip drawn 3½ in under a "4 in" label        | B, decided: reword as "top 4 in" (Decision 1)                               |
| BL-136 | F5 reverse card can show a border smaller than typed   | B, decided: keep the matched mat's border (Decision 2)                      |
| BL-137 | F5 swap with a carried size answers from rounded text  | A                                                                           |
| BL-139 | F5 hides "Print" in openings that have room for it     | A                                                                           |
| BL-150 | F5 comparison table for the 11x14 and 16x20 cases      | B, decided: test edits approved (Decision 3); copy from the approved canvas |
| BL-138 | F4 pressing the lit eighth drops the kept length       | A                                                                           |
| BL-110 | One eighths split in the size engine                   | A                                                                           |
| BL-151 | F3 8x10 / Letter / A4 table                            | B, decided: test edit approved (Decision 4); copy from the approved canvas  |
| BL-155 | Time-zone-safe check dates in the P1 and catalog tests | B, decided: test edits approved (Decision 5)                                |
| BL-153 | Preview card for P1                                    | retire: passed 2026-12-03                                                   |
| BL-154 | Rich Results Test for P1                               | retire: passed 2026-12-03                                                   |
| BL-157 | Preview card for P2                                    | retire: passed 2026-12-03                                                   |
| BL-158 | Rich Results Test for P2                               | retire: passed 2026-12-03                                                   |
| BL-101 | Check G1's extension section on production             | retire: passed 2026-12-03                                                   |

**Batch size:** nine fixes, at the owner's request ("choose up to 9 bugs to the batch", 2026-12-03). That is above the skill's usual ceiling of five. Retire members do not count toward it.

**Parked** (status lines corrected in `docs/backlog.md`):

- BL-109, BL-114, BL-125, BL-134, BL-152, BL-159 (URL Inspection for F4–F7, P1, P2). On 2026-12-03 every one reads "URL is unknown to Google", with no referring sitemap or page, and no sitemap is submitted in Search Console. The owner will submit the sitemap themselves.
- BL-100 (pin switch on production) and BL-102 (install tab in Chrome's language). Both need a fresh store install, unpinned or with Chrome set to another language.
- BL-135 and BL-161 (iOS / Safari). They need an iPhone or Safari run. Not attempted this batch.

**Base branch:** `origin/main` at `8ddcb2b`.

**Approved test edits:**

- BL-160 (Decision 1): the "Title strip" and print-note assertions in `apps/web/src/components/poster-board-sizes/__tests__/answer.test.ts`, `print-sheet.test.tsx` and `poster-board-sizes.test.tsx`, and the cm grid note in `e2e/poster-board-sizes.spec.ts`.
- BL-150 (Decision 3): `e2e/frame-mat-content.spec.ts`. "the 11x14 case" is rewritten against the table, and the shared `rows` reader is limited to the formula section, so "the mat board sizes table" still counts 15.
- BL-151 (Decision 4): `e2e/actual-size-content.spec.ts`. The `serverHtml` table reader is limited to the "8x10 picture frame sizes compared" section.
- BL-155 (Decision 5): `packages/sizes/src/__tests__/poster-sizes.test.ts` and `frames.test.ts` check-record tests.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `poster-board-sizes`: the readout, the unit and the printout requirements say "top 4 in".
- `frame-mat-calculator`: Reverse keeps the carried size exact; the reverse-answer requirement gains the 4.5 cm scenario and loses the over-broad clause; the common-prints requirement becomes a conclusion line plus two tables.
- `measure-frame`: pressing a lit eighth after a switch keeps the kept length.
- `size-engine`: the engine exposes the whole-and-eighths split that its eighths writing uses.
- `actual-size`: a new requirement for the 8x10 / Letter / A4 table; the frame-size comparison requirement names its own section.

## Impact

- `apps/web/src/components/poster-board-sizes/answer.ts`, `poster-board-sizes.tsx`, `apps/web/src/app/poster-board-sizes/page.tsx`: copy only.
- `apps/web/src/components/frame-mat/state.ts` (`swap`), `apps/web/src/app/frame-mat-calculator/page.tsx` (common prints), `frame-mat.css` (label cutoff, case tables).
- `apps/web/src/components/measure-frame/state.ts` (`setField`, `toEighths`).
- `packages/sizes/src/units.ts`, `packages/sizes/src/index.ts`: one new export.
- `apps/web/src/app/how-big-is-8x10/page.tsx`, `actual-size.css`.
- Spec prose outside requirements, edited directly in the fix lane: `poster-board-sizes` Edge Cases (BL-160); `frame-mat-calculator` Public Interface `exact` comment and Edge Cases (BL-136, BL-137); `size-engine` Public Interface (BL-110).
- Tests: the new ones in `tasks.md` and the approved edits above.
