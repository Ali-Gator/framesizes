# Tasks

Branch `t16-art-print-engine`, cut from `main` after PR 73. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

The PH2 canvas (https://claude.ai/artifact/YNpLbZvnmrtHvFWYkakAVr, version 1797316799-eb87) was approved 2026-12-15 and is recorded under "Design source" in CLAUDE.md. Its engine answers are folded into the spec and design.md ("Canvas answers").

## 1. Set-up and data check

- [x] 1.1 Run `pnpm test` on the branch and verify it is green before any edit.
- [x] 1.2 Check the list and write `verification.md` in this change: each size (4x6, 8x12, 12x18, 16x24, 20x30, 24x36, 6x8, 9x12, 12x16, 18x24, 30x40, 4x5, 8x10, 16x20, 24x30, 11x14, 22x28, 5x7, 10x14, 20x28, A5 to A1, the five squares, 8.5x11, 11x17) sold or offered as an art print size at two or more US art print sellers or printable-art size guides, with the URLs and today's date; and that sellers group printable files by the shapes the list uses (2:3, 3:4, 4:5, 11:14, ISO). Also check the two facts the canvas copy adds: many sellers export one file per shape; most print shops also print custom sizes. Record each as holds or not; one that fails goes to the page change as a copy edit. Verify every size in the spec's list has a line; drop any size that fails (with an `/opsx:update` of the spec, design and designer prompt).
- [x] 1.3 BL-119 and BL-17: in the same check, look at how many retailers sell 24x30 and 30x40 frames (PH2 lists both sizes and today names no frame of their own size), and how 20x30 and 27x40 frames are sold with a mat (16x24 / 24x36 openings); record both in `verification.md`. Verify the outcome: if the evidence says to change the catalog, stop and ask the user before any data or test edit; otherwise add the check's date to each item's note in `docs/backlog.md` and keep it deferred.

## 2. Art print list and check record (`packages/sizes/src/art-prints.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/art-prints.test.ts` for the list: the 32 sizes in order and group; the eight group labels and uses verbatim; no use shared with `CATALOG`, `PHOTO_PRINTS`, `POSTERS`, `POSTER_CHART` or `POSTER_BOARDS`; the sizes held elsewhere equal to their records; 8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 in both forms and not in the catalog; the other lists still 19, 15, 10, 16 and 8 long. Implement `ArtGroup`, `ArtPrint`, `ART_GROUPS` and `ART_PRINTS` (design decisions 2 and 3). The group uses are visitor-facing: take them verbatim from the spec (as the canvas settled them) and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [x] 2.2 Add the check record test (a date not in the future, two or more sellers with URLs). Implement `ART_CHECK` from `verification.md` (decision 8). Verify the test passes.

## 3. Fit, close and closest

- [x] 3.1 Add tests for fitting sizes: the 2000 × 3000, 6000 × 4000 (turned), 3000 × 4000, 2400 × 3000, 3000 × 3000 and 2480 × 3508 artworks, and the 1000 × 1494 / 1000 × 1490 edge, with the spec's sizes and shares (`toBeCloseTo` at one decimal of a percent). Implement `ART_FIT`, the turn and `artFits`'s `fit` list on `cutOf` (decision 4). Verify the tests pass.
- [x] 3.2 Add tests for close sizes: the four common shapes, 8.5x11 past close for 4:5, 1000 × 1490, and 2550 × 3300 smallest first. Implement `ART_CLOSE` and the `close` list, smallest area first. Verify the tests pass.
- [x] 3.3 Add tests for the sizes that cut least: 1080 × 1920 (11x17 at 13.1%), 1000 × 2000 (11x17 at 22.7%), 1000 × 5000 least cut first (11x17 at 69.1%, then the 2:3 sizes at 70.0%), none for 2000 × 3000. Implement `closest` with F7's `TIE`, least cut first. Verify the tests pass.

## 4. Ratio name and refusals

- [x] 4.1 Add tests for `ratioName`: the eight whole-number names and the five decimal names in the spec. Implement it (decision 5). Verify the tests pass.
- [x] 4.2 Add tests for no answer: 0 × 3000, 2000 × NaN, −2 × 3, 2 × Infinity, 1 × 11 get none from `artFits` and `ratioName`; 1 × 10 gets an answer with empty `fit` and `close`. Implement the guard and `ART_LONGEST` (decision 7). Verify the tests pass.

## 5. Frames to match

- [x] 5.1 Add tests for `artFrames`: 8x12 (no own frame; 11x14, 11x17 pre-cut, 12x16, 12x18 with their borders), 12x18 upright and turned, A4, A2 and A5, 24x30 and 30x40 (custom 27.5 × 33.5 and 33.5 × 43.5), a size that is not positive, and, for every art print size upright and turned, `matted` equal to `posterFrames(size).matted`. Implement `artFrames` (decision 6). Verify the tests pass and `poster.test.ts` passes unedited.

## 6. Exports and gate

- [x] 6.1 Export `ART_GROUPS`, `ART_PRINTS`, `ART_CHECK`, `ART_FIT`, `ART_CLOSE`, `ART_LONGEST`, `artFits`, `ratioName`, `artFrames` and the `ArtGroup`, `ArtPrint`, `ArtFit`, `ArtFits` and `ArtFrames` types from `packages/sizes/src/index.ts`, with a requirement citation on each export. Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.
- [x] 6.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat main` touches nothing under `apps/web` and no existing test or source file except `index.ts` (and `docs/backlog.md` from 1.3).

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items (next id BL-200).
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T16 to `In progress`, put `t16-art-print-engine` in its Change cell, and add the Log line "T16 phase 1 (t16-art-print-engine): art print size engine shipped (32 sizes in eight shape groups with a check record, the sizes that fit an artwork without cropping or come close, the ratio's name, and the frames that match each size); PH2 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the PH2 page change (`t16-art-print-sizes`) from the approved canvas, with the humanizer step; fold in BL-118 and BL-128 (the size table on a phone and at 1280) and the `site-map.test.ts` example swap (the user approves the test edit).
