# Design

## Context

Five members from pass 1, triaged by read-only investigators on 2026-12-10, with BL-188 checked live in the dev server at 390 and 1280. Lanes:

| Id     | Lane | Why                                                                                                                                  |
| ------ | ---- | ------------------------------------------------------------------------------------------------------------------------------------ |
| BL-184 | B    | Fixable alone as A (commit on blur), but that leaves BL-183 on the same lines; the shared fix moves the note too, which edits tests. |
| BL-183 | B    | The code follows the approved "at least 3" rule; changing when the note speaks is the owner's call and edits existing tests.         |
| BL-185 | B    | What replaces an out-of-range guess is a product choice.                                                                             |
| BL-188 | C    | Seen live; the approved canvas drew the apart pill only on a 96 in frame. Boards drawn and approved this sitting.                    |
| BL-189 | A    | Technical. The bullet's own fix is wrong (below).                                                                                    |
| BL-165 | —    | Lane A, sixth by rank; not taken (ceiling 5). Stays open.                                                                            |

## Goals / Non-Goals

**Goals:** F3 never stores a half-typed or impossible screen size; G3's apart pill never covers another pill; G3's fit effect runs once per input change.

**Non-Goals:** the size engine's `guessDiagonal` and `guessScale` (size-engine spec) stay as they are; F3's desktop guesses that already fit stay as they are; BL-187 (desktop "Top" against the centre-line label) stays gated.

## Members

### BL-183 + BL-184: F3 "Other size" counts once the field is left

Today `check.tsx`'s input dispatches `diagonal` on every `onChange`, and the note is computed from the live draft with `typed >= 3 && !fits(typed)`. On 1920 × 1080 typing "100" passes through "10", whose 220.3 px per inch fits the desk range, so 10 is stored and "Use 10 in" saves it; typing "34" passes through "3" and announces "This screen can't be 3 in". The fix: `onChange` only sets the draft; `onBlur` and Enter (`onKeyDown`) dispatch `diagonal` with the draft and record the committed value the note reads; the next `onChange` clears it. With the floor gone the note must still say nothing for a committed value with no scale: empty, not a number, 0 or negative (the "abc" and 0 scenario). The reducer (`state.ts` `diagonal`) is unchanged: it already ignores empty, non-numeric and out-of-range values. In a browser a mouse or tap on "Use N in" blurs the field first, so the button sees the committed size; jsdom's `click()` does not blur, so tests fire `focusout` themselves. The live rescale of the drawing while typing goes away, by decision.

Files: `apps/web/src/components/actual-size/check.tsx` (the `Diagonals` field and note). Callers: `actual-size.tsx` desktop tab (`:299`) and phone step (`:507`); no change there.

### BL-185: F3's guess is a size the screen can have

The bullet's example is wrong: a coarse 1920 × 1080 screen counts as a tablet (`isTabletScreen`, shorter side ≤ 1100 since 2c3d261), guesses 11 in and gives 200.3 px per inch, above the touch range, not 23 in at 95.8. The defect is real in both directions: an unfolded foldable of about 690 × 829 CSS px with a coarse pointer guesses 11 in (98.1 px per inch) while its list offers only 8.3 and 10.2 in; a coarse 1920 × 1200 guesses 23 in (98.4). Only the phone layout is affected (the desktop layout passes `coarse={false}` and the 60–240 range). "Our guess is 11 in", "Use 11 in" and the note all name a size the list dropped, and "Use 11 in" saves 98.1 px per inch as "Checked with screen size".

The fix resolves the guess once, in the component, against the same `fits` and list the step uses: the engine's guess if it fits; else the listed size nearest to it (the larger on a tie); else the nearer end of the range and the diagonal that end gives, rounded to one decimal. `Diagonals` takes the resolved guess for "Our guess is" and the note, the finishing button's label uses it, and `done` saves its scale. In the empty-list case `done` must save the range end itself (100 or 200, or 60 or 240), not a scale worked out again from the rounded diagonal, which would land just outside the range (708.5 ÷ 7.1 = 99.8).

Starting scale (decided here, not asked: the spec already says a scale outside the range is not accepted): `init` and `done` never clamp today, so in the card or ruler check the touch slider's thumb sits pinned at 100 while the lines draw at 98.1, and Done saves 98.1. A check that opens with the scale outside its slider's range starts at the nearer end. The range lives in the component (`SCALE_RANGE`, chosen by layout and pointer), so the clamp goes where the check opens with the range known (the `open`/`see` actions carry it, or the component dispatches a `slide` to the clamped value on open); the fix lane picks the smaller diff. `init` stays keyed on the screen, as the Behavior paragraph says.

Files: `apps/web/src/components/actual-size/actual-size.tsx` (`done`, the phone step's `guess` prop and button label, the clamp on open), `check.tsx` (the note's `<used>`), possibly `state.ts`. `packages/sizes/src/screen.ts` does not change.

### BL-188: G3's "N in apart" pill keeps clear

The fit in `hang-scene.tsx` measures and moves pills 0–3 only (measuring pill, Top, Bottom, "8 in"); the apart pill, pushed last, is never measured, clamped or pushed, and its `is-below` placement hangs 4–24 px under its line. Seen live on 2026-12-10: at 390, 11x14 on two D-rings, 2 in drop and inset, "7 in apart" covers "Bottom 50 in" by 23 × 13 px; at 1280, 8x10 with 1 in drop and inset, "6 in apart" covers "Bottom 52 in", and 6x4 does the same. The investigator's arithmetic: on a phone any two-D-ring frame narrower than about 25 in with less than about 15 in from nail to bottom meets "Bottom"; above furniture a frame up to about 8 in tall meets "8 in".

The fix follows the approved boards: measure the apart pill too; start it 4 px under the D-rings' line; for each of the frame's other pills, top to bottom, if the apart pill's box meets it (2 px clear), move its top to just under that pill; then clamp it inside the stage. The other pills keep the positions the current fit gives them. The new e2e reuses `misfits()` in `e2e/hanging-height.spec.ts`, which already includes the apart pill.

Files: `apps/web/src/components/hanging-height/hang-scene.tsx` (fit; the comments at the header, `EDGE` and `Fit` that name the pushed pairs).

### BL-189: one observer, re-measure on input change

The fit's `useLayoutEffect` has no dependency array, so after every render (each keystroke, and the extra render `setFit` causes) it rebuilds the `ResizeObserver` and measures three times (directly, the observer's first callback, `fonts.ready`). **Correction to the bullet:** keying the effect on the stage only would leave the fit stale, because typing Height, Width, Drop or Inset and toggling the unit change the pills without resizing the stage, and the existing 390 e2e cases fill fields after load. Shape taken: a mount-only `useLayoutEffect` holds the observer and `fonts.ready`, both calling a `measure` wrapped in `useEffectEvent` (React 19.3; writing a ref during render trips eslint-plugin-react-hooks v7's `refs` rule); a second `useLayoutEffect(() => measure(), [key])` re-measures before paint when a primitive key changes. The key serialises every pill's `y`, word, tone and placement (which covers the apart pill), the nails, `fw`, `furniture`, `H`, and the unit (through the `label` prop or `useUnit()`). `fit` does not feed back into what is measured, so no re-measure after `setFit`. No spec delta: the existing scenarios already require a re-fit after typing.

Files: `hang-scene.tsx` (imports, the fit effect). Order: before BL-188, which edits the same `measure` body.

## Decisions

### Decision 1: when F3's "Other size" counts (BL-183, BL-184)

- **Options:** (a) on leaving the field or Enter, the "at least 3" floor dropped; (b) the same, keeping the floor; (c) after a pause of about 600 ms; (d) leave as is and close BL-183 as by design.
- **Trade-off:** (a) and (b) fix both items with one hook and match backlog-11's approved intent ("only once the typed value is complete"); the drawing stops rescaling while typing. (c) is an arbitrary delay that still misfires for slow typists, still stores 10 for "100" if it drives the commit, and needs fake timers. (d) leaves the wrong note.
- **Recommendation:** (a). Once judging waits for the field to be left, the floor only hides a deliberate wrong size.
- **Answer:** (a), on leaving the field or Enter, floor dropped (owner, 2026-12-10).

### Decision 2: edit three existing F3 tests

- **What:** `apps/web/src/components/actual-size/__tests__/actual-size.test.tsx`: the `typeSize` helper stays input-only; "says which size it uses when the typed one can't be this screen's" (note "This screen can't be 50 in. The check uses 27 in.") and "says the same in the phone layout, naming the guess" (note "… 13 in. The check uses 11 in.") each get one new line after `typeSize` that leaves the field (a `focusout` on it), their expected text unchanged. "stays quiet while a size is still being typed" and "stays quiet for a length that is not a number" are not edited: with no blur they keep checking that nothing counts before the field is left. `e2e/actual-size-load.spec.ts`, "the screen-size note appears without moving the button under it": press Enter after `fill("50")`; assertions unchanged.
- **Why:** Decision 1 moves the note off the input event on purpose; jsdom's input dispatch and Playwright's `fill` do not blur.
- **Options:** edit them; or do not, and the F3 fix leaves the batch.
- **Recommendation:** edit them.
- **Answer:** edit them (owner, 2026-12-10). First asked as "the `typeSize` helper also fires a blur"; the planner then found that would break "stays quiet while a size is still being typed" (its "1" would count, and with no floor gets the note), and the owner approved the per-test line above instead, the same day.

### Decision 3: what replaces a guess the slider cannot show (BL-185)

- **Options:** (a) the nearest listed size that fits, named by "Our guess is", the button and the note; with no listed size, the nearer end of the range and the size it gives, to one decimal; (b) no guess: "Use N in" stays off until a size is picked or typed, with new copy; (c) clamp the scale and name the size it implies ("Use 10.8 in"), a number not in the list.
- **Trade-off:** (a) keeps the one-tap finish and names a size from the list; (b) needs copy and a disabled state; (c) names an odd size.
- **Recommendation:** (a), and a card or ruler check starts inside its slider's range (decided as correctness, not asked).
- **Answer:** (a) (owner, 2026-12-10).

### Decision 4: G3 boards for the apart pill (BL-188)

- **Options drawn or offered:** (a) the apart pill moves down past the pills it meets, then is clamped; (b) it flips above the D-rings' line when the space below is taken; (c) it is pushed half and half like the existing pairs; (d) it is hidden when crowded (needs a delta to "The drawing SHALL show both nails and their distance apart").
- **Recommendation:** (a): the approved pills stay where they are.
- **Who draws:** the agent, on the G3 phone-labels canvas (owner, 2026-12-10).
- **Boards:** canvas https://claude.ai/artifact/XkUr1EeBPcV1xNPwvcCVss, version 1796920629-2cfe, row "BL-188 'N in apart' pill": "Phone 390 · BL-188 today: 11x14, 2 in drop · in" (the live overlap), "Phone 390 · BL-188 A: 11x14, 2 in drop" in and cm, "Phone 390 · BL-188 A: 8x10, 1 in drop" in and cm, "Phone 390 · BL-188 A: 6x4 above the sofa" in and cm, and "Desktop 1280 · BL-188 A: 8x10, 1 in drop · in". The canvas's widget component carries the rule behind a `bl188` prop (off only on the "today" board).
- **Answer:** (a) **Approved:** owner, 2026-12-10.

## Risks / Trade-offs

- F3 loses the live rescale while a size is typed; the drawing updates when the field is left.
- A visitor on iOS's decimal pad has no return key; blur (tapping "Use N in" or elsewhere) covers it.
- G3's apart pill can now sit over the frame or the furniture below the D-rings; the boards show that is acceptable. In an absurd state (a very tall frame with a drop near its height) the clamp could bring it back against a pill; the spec's no-overlap rule still applies and the e2e covers the drawn states only.
- BL-189's key must include the unit, or the cm toggle leaves the fit measured for inch widths.
