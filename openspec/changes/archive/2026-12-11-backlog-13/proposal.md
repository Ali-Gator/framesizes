# Proposal

## Why

Pass 1 of `/backlog-batch` (no argument), 2026-12-10. The top open items by the importance order are widget defects a visitor sees: F3's "Other size" field saves a half-typed size and speaks before the size is finished (BL-183, BL-184), F3's first guess on a big touch screen can be a size the screen cannot have and gets saved as a check (BL-185), and G3's "N in apart" pill covers other pills on common two-D-ring frames, seen live at 390 and 1280 (BL-188). BL-189 rides along: it is the same fit effect BL-188 edits, and it must be reshaped first so the new e2e has a re-fit on input change to rely on.

## What Changes

- **F3's "Other size" counts once the field is left (BL-183, BL-184).** Typing only updates the field. Leaving it (blur, which also covers tapping "Use N in") or pressing Enter commits the size and judges the note. A half-typed "10" on the way to "100" is never stored, and "3" on the way to "34" says nothing. The "at least 3" floor goes: a committed "1" that the screen cannot have gets the note. The drawing no longer rescales while a size is typed.
- **F3's guess is a size the screen can have (BL-185).** When the guessed diagonal's scale is outside the slider's range, "Our guess is", the finishing button and the note name the nearest listed size that fits instead (10.2 in on an unfolded foldable of 690 × 829 CSS px). If no listed size fits, the scale is the nearer end of the range and the size it gives is named to one decimal. A card or ruler check that opens with the scale outside its slider's range starts at the nearer end.
- **G3's "N in apart" pill keeps clear of the other pills (BL-188).** Per the approved boards: it hangs 4 px under the D-ring line; where it would meet the measuring pill, "Top", "Bottom" or "8 in", it moves down just past that pill, then stays inside the stage. No other pill moves for it.
- **G3's pill fit stops rebuilding its observer on every render (BL-189).** One `ResizeObserver` and one `fonts.ready` callback for the stage's life, and a re-measure keyed on the inputs that change the pills (positions, words, unit). The bullet's own fix (key on the stage only) would leave the fit stale after typing and is not taken (design.md).

## Members

| Id     | Title                                                   | Lane                                                                       |
| ------ | ------------------------------------------------------- | -------------------------------------------------------------------------- |
| BL-184 | F3 "Other size" commits every keystroke                 | B, decided with BL-183 (Decision 1)                                        |
| BL-183 | F3's size note speaks while a size is still being typed | B, decided: judge on leaving the field, floor dropped (Decision 1)         |
| BL-185 | F3's guessed size can fall outside the touch range      | B, decided: nearest listed size that fits (Decision 3)                     |
| BL-188 | G3: the "N in apart" pill is not kept in or apart       | C, design approved 2026-12-10, canvas version 1796920629-2cfe (Decision 4) |
| BL-189 | G3: the pill fit effect re-subscribes on every render   | A (bullet's fix corrected, design.md)                                      |

**Batch size:** five members, four fixes (BL-183 and BL-184 are one change to one field). Within the 3–5 range.

**Parked:** none. Every member investigated landed in A, B or C.

**Not in the batch:** BL-165 (G1 writes the two-thirds rule twice) was investigated as the sixth candidate and is lane A, but the ceiling is five and it ranks lowest (internal refactor). It stays open, untouched. Its investigation found a third copy of the rule in `apps/web/src/app/frame-sizes-on-wall/page.tsx:39` (`TWO_THIRDS`); the batch that takes BL-165 should change that site too.

**Base branch:** `origin/main` at `719f12a`.

**Approved test edits** (Decision 2, the owner, 2026-12-10):

- `apps/web/src/components/actual-size/__tests__/actual-size.test.tsx`: "says which size it uses when the typed one can't be this screen's" and "says the same in the phone layout, naming the guess" each get one line after `typeSize` that leaves the field (`focusout`); their expected text stays. The `typeSize` helper and the two "stays quiet" tests are not edited.
- `e2e/actual-size-load.spec.ts`, "the screen-size note appears without moving the button under it": press Enter after `fill("50")`. Its assertions stay as they are.

No other existing test may change. If a fix needs one, stop and ask the owner.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `actual-size`: "The screen size can set the scale" commits and judges a typed size when the field is left or Enter is pressed, drops the "at least 3" floor, and replaces a guess the slider cannot show; a check starts inside its slider's range.
- `hanging-height`: "No pill leaves the stage" keeps the "N in apart" pill clear of the frame's other pills and inside the stage.

## Impact

- `apps/web/src/components/actual-size/check.tsx`, `actual-size.tsx`, possibly `state.ts` (clamp on open); tests in `__tests__/actual-size.test.tsx` (new cases plus the approved helper edit), `e2e/actual-size-load.spec.ts` (approved edit).
- `apps/web/src/components/hanging-height/hang-scene.tsx` (fit effect split, apart pill in the fit); new unit test in `__tests__/hanging-height.test.tsx`, new e2e in `e2e/hanging-height.spec.ts`.
- `openspec/specs/actual-size/spec.md` prose outside the requirement (Behavior, Edge Cases) reworded at archive.
- No new dependency, no paid run. Visitor-facing text changes only in which size F3 names; no new sentences.
