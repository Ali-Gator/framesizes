# Tasks

Branch `t9-poster-sizes-engine`, cut from `main` after PR 53. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

The P1 canvas (https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC) was approved 2026-11-30 with option C on Q1 and option A on Q2–Q10; its engine answers are folded in (design.md, "Canvas answers") and the link is under "Design source" in CLAUDE.md.

## 1. Set-up and data check

- [x] 1.1 Run `pnpm test` on the branch and verify it is green before any edit.
- [x] 1.2 Check the chart's sizes and write `verification.md` in this change: each US size (8.5x11, 11x17, 12x18, 16x20, 18x24, 20x30, 24x30, 24x36, 27x40, 30x40, 36x48) sold as a poster size at two or more US poster print retailers, and A4 to A0 from ISO 216, with the URLs and today's date. Verify every size in the spec's list has a line, and drop (with an `/opsx:update`) any size that fails.
- [x] 1.3 BL-17 and BL-119: in the same check, look at how 20x30 and 27x40 frames are sold with a mat (16x24 / 24x36 openings), and how many retailers sell 24x30 and 30x40 frames; record both in `verification.md`. Verify the outcome: if the evidence says to change the catalog, stop and ask the user before any data or test edit; otherwise update each item's note in `docs/backlog.md` with the check's date and keep it deferred.

## 2. Chart sizes and check record (`packages/sizes/src/poster-sizes.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/poster-sizes.test.ts` for the list: the sixteen sizes in order and group, each with a use; the use lines verbatim; no line shared with F6's `POSTERS` or the `CATALOG` entries; the shared sizes equal to `findFrame`, `ACTUAL_SIZES` and `A_FRAMES`; A4 to A0 in the centimetre form (`writeSize`) and in inches with `writeActual`; 24x30, 30x40 and 36x48 in both forms and not in the catalog; `POSTERS` still ten and `CATALOG` unchanged in length. Implement `ChartPoster` and `POSTER_CHART` (design decisions 2 and 3). The use lines are visitor-facing: take them verbatim from the spec (as the canvas settled them) and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [x] 2.2 Add the check record test (a date not in the future, two or more sources with URLs, one for ISO 216). Implement `POSTER_CHECK` from `verification.md` (decision 7). Verify the test passes.

## 3. Pixels

- [x] 3.1 Add tests for the pixel size: 11x17, 18x24, 24x30, 24x36, 30x40 and 36x48 at 300 DPI; A4 to A0 at 300 DPI; 24x36 and A1 at 150 DPI; the landscape 36x24; and no answer for 0 by 36, 0 DPI and a `NaN` resolution. Implement `pixelSize` (decision 4). Verify the tests pass.

## 4. Posters on a wall

- [x] 4.1 Add tests for the scene: 18x24 and 24x36 above the sofa and beside the person, three posters beside the door, every chart size in both orientations alone and with each other chart size beside each reference (inside the 96 in wall, clear of the person and the door), and no scene for none, four, or a negative width. Implement `posterScene` (decision 5) from `REFERENCES`, `SOFA`, `ABOVE_SOFA` and `CENTRE_LINE`. Verify the tests pass and `scene.test.ts` passes unedited.

## 5. Comparison

- [x] 5.1 Add tests for the comparison: 24x36 with 18x24, the three-poster case, 18x24 with A2, 8.5x11 with A4, and no comparison for one size, four sizes or a `NaN` height. Implement `comparePosters` (decision 6). Verify the tests pass.

## 6. Exports and gate

- [x] 6.1 Export `POSTER_CHART`, `POSTER_CHECK`, `pixelSize`, `posterScene`, `comparePosters` and the `ChartPoster`, `Hung` and `Compared` types from `packages/sizes/src/index.ts`, with a requirement citation on each export. Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.
- [x] 6.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat main` touches nothing under `apps/web` and no existing test file.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items.
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T9 to `In progress`, put `t9-poster-sizes-engine` in its Change cell, and add the Log line "T9 phase 1 (t9-poster-sizes-engine): poster size chart engine shipped (16 US and A-series poster sizes with their own use lines and a check record, pixel sizes at any DPI, two or three posters on the wall scene, how much bigger each compared poster is); P1 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the P1 page change (`t9-poster-sizes`) from the approved canvas (https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC) and design.md's "Canvas answers", with the humanizer step; fold BL-74 in if it reuses `ScalePreview`.
