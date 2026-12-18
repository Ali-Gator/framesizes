# Tasks

Branch `t17-pixels-inches-engine`, cut from `origin/main`; it sits on PR 77's merge commit (backlog-17, merged 2026-12-18). Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

Apply starts only after the Q1 canvas is approved, recorded under "Design source" in CLAUDE.md, and its engine answers are folded in with `/opsx:update` (CLAUDE.md, "A page with no approved design yet", step 3). Met 2026-12-18: canvas https://claude.ai/artifact/TqZ6a2PEgYZ7uqqkus5i3M, version 1797602839-8839.

## 1. Set-up and data check

- [x] 1.1 Check the branch still contains `origin/main` (rebase if `main` has moved since PR 77's merge; new backlog ids continue from `_Next id:_`, BL-209). Run `pnpm test` on the branch and verify it is green before any edit.
- [x] 1.2 Check the presets and write `verification.md` in this change: each of the three uses (72 "the old screen default, still in many web images", 150 "large prints seen from a few feet away", 300 "photo and art prints seen up close", the words the canvas kept) backed by two or more sources (print labs, a screen or web reference), with URLs and today's date; and which DPI presets and default the top five Google US results for "pixels to inches" offer, so 96 DPI is on record. Record each claim as holds or not. Verify every use has a line; a use that fails is reworded with an `/opsx:update` of the spec, design and designer prompt; the canvas did not take 96, so if 96 is the common default, raise it with the user before coding.

## 2. Print size from pixels (`packages/sizes/src/pixels.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/pixels.test.ts` for the print size: 1800 × 600 at 300, 150, 72 and 96 DPI; 6000 × 4000 at 300 in inches and cm; 2480 × 3508 at 300 (`toBeCloseTo` for the thirds). Implement `printSize` (design decision 2). Verify the tests pass.
- [x] 2.2 Add tests for the written length: one length 1920 px at 300 DPI as `6.4 in` and `16.26 cm`; pairs `3.33 × 3.33 in`, `6 × 2 in`, `6.5 × 4 in`, `8.47 × 8.47 cm`, `15.24 × 5.08 cm`; `under 0.01 × under 0.01 in` and `0.01 × 0.01 cm` for 1 px, and `under 0.01 in` for 0.004 in; A4's `8.27 × 11.69 in` / `21 × 29.7 cm`. Implement the internal `toHundredths`, `writeLength` and `writeConverted` (decision 4). Verify the tests pass.

## 3. Pixels from a size, and the round trip

- [x] 3.1 Add tests for `pixelsOf`: 21 × 29.7 cm at 300 is 2480 × 3508; 4 × 6 in and 10.16 × 15.24 cm at 300 are both 1200 × 1800; for `"in"` it equals `pixelSize` on every P1 chart size at 300 and 150. Implement `pixelsOf` on `pixelSize`. Verify the tests pass and `poster-sizes.test.ts` passes unedited.
- [x] 3.2 Add the round-trip tests: every whole pixel count 1 to 20000 at 72, 96, 150, 300 and 299.7 DPI, through inches and through cm, comes back unchanged; 3.33 in at 300 gives 999 while the exact length gives 1000. Verify they pass (decision 3; no code change expected).

## 4. Presets, check record and refusals

- [x] 4.1 Add tests for the presets: 72, 96, 150, 300 in order with the spec's uses verbatim, only 96 `desktopOnly`, `DEFAULT_DPI` 300, no use shared with `CATALOG`, `PHOTO_PRINTS`, `ART_GROUPS`, `POSTERS`, `POSTER_CHART` or `POSTER_BOARDS`. Implement `DpiPreset`, `DPI_PRESETS` and `DEFAULT_DPI` (decision 6). The uses are visitor-facing: take them verbatim from the spec (as the canvas settled them) and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [x] 4.2 Add the check record test (a date not in the future, two or more sources with URLs). Implement `DPI_CHECK` from `verification.md` (decision 7). Verify the test passes.
- [x] 4.3 Add the refusal tests: no print size for 1200.5, 0, −10, `NaN` or `Infinity` pixels, or for 0, −72, `NaN` or `Infinity` DPI; no pixel size for 0, −21 or `NaN` cm, or at 0 DPI. Implement the guards (decision 5). Verify the tests pass.
- [x] 4.4 Add tests for the chart's pixel lengths: `PIXEL_CHART` is 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000, 6000 in order, and 1920 at 72, 150 and 300 DPI writes `26.67 in`, `12.8 in` and `6.4 in` with `writeLength`. Implement `PIXEL_CHART` (decision 8). Verify the tests pass.
- [x] 4.5 Add tests for reading a typed pixel count: `1920`, `1920`, `1,920`, `10,000` give 1920, 1920, 1920, 10000 with `grouped` only on the comma forms; `1200.5` is `notWhole` with 1200 and 1201; an empty text is `empty`; `0` and `0.4` are `under1`; `abc`, `1,92`, `-10`, `1e3` are `notNumber`. Implement `PixelRead` and `readPixels` (decision 9). Verify the tests pass and `units.test.ts` passes unedited.

## 5. Exports and gate

- [x] 5.1 Export `DPI_PRESETS`, `DEFAULT_DPI`, `DPI_CHECK`, `PIXEL_CHART`, `printSize`, `pixelsOf`, `writeLength`, `writeConverted`, `readPixels` and the `DpiPreset` and `PixelRead` types from `packages/sizes/src/index.ts`, with a requirement citation on each export. Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.
- [x] 5.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat main` touches nothing under `apps/web` and no existing test or source file except `index.ts`.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items (next id from the file's `_Next id:_`, BL-209 once backlog-17 is in).
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T17 to `In progress`, put `t17-pixels-inches-engine` in its Change cell, and add the Log line "T17 phase 1 (t17-pixels-inches-engine): pixels-to-inches engine shipped (print size in inches and cm at any DPI, hundredths, cm to pixels through pixelSize, an exact round trip, the 72 / 150 / 300 DPI presets with a check record, the chart's twelve pixel lengths, typed pixel counts read as whole pixels); Q1 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the Q1 page change (`t17-pixels-to-inches`) from the approved canvas, with the humanizer step; it carries MODIFIED deltas for the four `photo-print-sizes` and `poster-board-sizes` scenarios that say no link points to `/pixels-to-inches` (their test edits need the user's approval), takes the canvas's page rules from `design.md` ("Page decisions from the canvas"), and folds in BL-118 and BL-128, since the canvas keeps the chart.
