# Tasks

Branch `t15-photo-print-engine`, cut from `main` after PR 70. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

The PH1 canvas (https://claude.ai/artifact/1uS7VwHQHLduNNVDCdmdM2, version 1797177590-264f) was approved 2026-12-13 and is recorded under "Design source" in CLAUDE.md. Its engine answers are in design.md ("Canvas answers") and the spec.

## 1. Set-up and data check

- [x] 1.1 Run `pnpm test` on the branch and verify it is green before any edit.
- [x] 1.2 Check the chart's sizes and write `verification.md` in this change: each size (wallet, 3.5x5, 4x6, 5x7, 8x10, 8.5x11, 11x14, 12x18, 16x20, 16x24, 20x30, 4x4, 5x5, 8x8, 12x12) sold as a photo print at two or more US photo labs, with the URLs and today's date, and wallet's width and height as the labs state them. Also check the three facts the canvas copy adds (its "Draft data" note): four wallets print on one 5x7 sheet; home printer photo paper comes in 4x6, 5x7, 8x10 and letter; labs print 4x6 unless asked. Record each as holds or not; one that fails goes to the page change as a copy edit. Verify every size in the spec's list has a line; drop or resize (with an `/opsx:update` of the spec, design and designer prompt) any size that fails.
- [x] 1.3 BL-17 and BL-119: in the same check, look at how 20x30 and 27x40 frames are sold with a mat (16x24 / 24x36 openings), and how many retailers sell 24x30 and 30x40 frames; record both in `verification.md`. Verify the outcome: if the evidence says to change the catalog, stop and ask the user before any data or test edit; otherwise add the check's date to each item's note in `docs/backlog.md` and keep it deferred.

## 2. Photo print sizes and check record (`packages/sizes/src/photo-prints.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/photo-prints.test.ts` for the list: the fifteen sizes in order and group, each with a use; the use lines verbatim; no line shared with `CATALOG`, `POSTERS` or `POSTER_CHART`; the shared sizes equal to `findFrame`; wallet, 3.5x5, 16x24, 4x4 and 5x5 in both forms and not in the catalog; `CATALOG`, `POSTERS` and `POSTER_CHART` still 19, 10 and 16 long. Implement `PhotoGroup`, `PhotoPrint` and `PHOTO_PRINTS` (design decisions 2 and 3). The use lines are visitor-facing: take them verbatim from the spec (as the canvas settled them) and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [x] 2.2 Add the shape test (the fifteen shapes in order, `17:22` for 8.5x11 and `5:7` for wallet included). Implement `shape` (decision 5). Verify the test passes.
- [x] 2.3 Add the check record test (a date not in the future, two or more photo labs with URLs). Implement `PHOTO_CHECK` from `verification.md` (decision 7). Verify the test passes.

## 3. Crop per size

- [x] 3.1 Add tests for the cut: the 4032 × 3024 phone photo at every chart size (each turned to landscape), the 6000 × 4000 camera photo, the portrait 3024 × 4032 photo at 4x6, and the 1920 × 1080 and 3024 × 3024 photos at 4x6, with the spec's shares (`toBeCloseTo` at one decimal of a percent; 6.25% exact to four places). Export `cutOf` from `mockup.ts` with no other edit and implement the turn and cut in `photoCrop` (decision 6). Verify the tests pass and `mockup.test.ts` passes unedited.
- [x] 3.2 Add tests for the kept part: 4032 × 3024 at 4x6 centred, at focus 0 and 1; 3024 × 4032 and 3024 × 3024 at 4x6; 6000 × 4000 at 4x6 whole. Return `visiblePart`'s rectangle as `kept`. Verify the tests pass.
- [x] 3.3 Add tests for no answer: a 0 × 3024 photo, a `NaN` height, a print with a negative width. Add the guard before the turn. Verify the tests pass.

## 4. Exports and gate

- [x] 4.1 Export `PHOTO_PRINTS`, `PHOTO_CHECK`, `photoCrop` and the `PhotoGroup`, `PhotoPrint` and `Crop` types from `packages/sizes/src/index.ts`, with a requirement citation on each export. Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.
- [x] 4.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat main` touches nothing under `apps/web`, no existing test file, and in `mockup.ts` only the `export` on `cutOf`.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items.
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T15 to `In progress`, put `t15-photo-print-engine` in its Change cell, and add the Log line "T15 phase 1 (t15-photo-print-engine): photo print size engine shipped (wallet to 20x30 and four square sizes with their own use lines, shapes and a check record, and the crop each size makes of a photo, on F7's cut rule); PH1 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the PH1 page change (`t15-photo-print-sizes`) from the approved canvas and design.md's "Canvas answers", with the humanizer step; fold in BL-118 and BL-128 (the six-column table on a phone) and the `site-map.test.ts` example swap (user approves the test edit).
