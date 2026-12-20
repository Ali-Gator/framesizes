# Tasks

Branch `t18-dpi-checker-engine`, cut from `origin/main` at PR 79's merge (T17 phase 2, merged 2026-12-19). Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

Apply starts only after the Q2 canvas is approved, recorded under "Design source" in CLAUDE.md, and its engine answers are folded in with `/opsx:update` (CLAUDE.md, "A page with no approved design yet", step 3): the size list (Q1), the verdict rule and words (Q2), the stored DPI (Q3; if not taken, drop requirement "A JPEG or PNG file's stored DPI is read from its header", "A file with no readable stored DPI gets none", design decision 7 and task 2.4).

## 1. Set-up and data check

- [ ] 1.1 Check the branch still contains `origin/main` (rebase if `main` has moved since PR 79's merge; new backlog ids continue from `_Next id:_`, BL-211). Run `pnpm test` on the branch and verify it is green before any edit.
- [ ] 1.2 Check the verdict edges and write `verification.md` in this change: for each edge (300 DPI "Sharp up close", 150 DPI "Sharp from a few feet away"), two or more print labs or references (a lab's low-resolution warning, its recommended minimum, a print guide), with URLs and today's date; record each as holds or not, and the DPI each lab warns at. Also record which of JFIF and EXIF a file shows when both differ in two common readers (Windows file properties, macOS Preview), to confirm design decision 7's "EXIF wins". Verify every edge has two sources. If the labs point to other edges (such as 200 and 100), stop and raise it with the user with a recommendation; on their answer, `/opsx:update` the spec, design and designer prompt before coding.

## 2. DPI at a print size (`packages/sizes/src/dpi.ts`)

- [ ] 2.1 Write `packages/sizes/src/__tests__/dpi.test.ts` for the DPI: 4032 × 3024 at 8x10, 16x20 and 4x6 (378, 189, 672; 8x10's print turned to 10 × 8 and its cut 0.0625); 3024 × 4032 at 8x10 (378); 3000 × 3000 at 8x10 (300) and 4032 × 3024 at 8x8 (378); every `PHOTO_PRINTS` size's cut equals `photoCrop`'s for 4032 × 3024. Implement `printDpi` on `photoCrop` (design decisions 2 and 3). Verify the tests pass and `photo-prints.test.ts` passes unedited.
- [ ] 2.2 Add tests for the written DPI and the verdicts: 4032 × 3024 at 11x14 is 274.909… and writes `274 DPI`; 1500 × 2100 at 5x7 and 2400 × 3000 at 8x10 write `300 DPI` with verdict `close`; DPIs 300, 299.9, 150, 149.9 give `close`, `far`, `far`, `soft`, and 299.9 writes `299 DPI`; 4032 × 3024 at 8x10, 11x14, 16x20, 24x36 give `close`, `far`, `far`, `soft`; `VERDICTS` holds the three ids, edges and words in order. Implement `VERDICTS`, `verdictOf` inside `printDpi`, and `writeDpi` (decisions 4 and 5). The words are visitor-facing: take them verbatim from the spec (as the canvas settled them) and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [ ] 2.3 Add tests for typed sizes and refusals: 4032 × 3024 at 10 × 11 in, 11 × 10 in and 25.4 × 27.94 cm all give 302 DPI `close`; a typed 8 × 10 in equals the listed 8x10; no DPI for 1200.5, 0, −10, `NaN` or `Infinity` pixels, or for a print side of 0, −8, `NaN` or `Infinity`. Implement the `unit` argument and the pixel guard (decision 3). Verify the tests pass.
- [ ] 2.4 Add tests for `storedDpi` with headers built as bytes in the test (a helper writes the JFIF APP0, the EXIF APP1 in both byte orders, and the PNG signature with a pHYs chunk): JFIF 72 per inch → 72 × 72; JFIF 118 per cm → 300 × 300; EXIF 300/1 per inch → 300 × 300; JFIF 72 plus EXIF 300 → 300 × 300; EXIF 300 by 150 → 300 × 150; pHYs 2835 and 11811 per metre → 72 and 300; and no answer, without a throw, for JFIF unit 0, a JPEG with neither density, a PNG with no pHYs, GIF bytes, empty bytes, EXIF 300/0, and a PNG cut short inside pHYs. Implement `storedDpi` (decision 7). Verify the tests pass.

## 3. Sizes, largest sizes and check record

- [ ] 3.1 Add tests for `DPI_SIZES`: the 18 ids in the spec's order; wallet, 8x10 and A4 equal `PHOTO_PRINTS`' wallet, `CATALOG`'s 8x10 and `POSTER_CHART`'s A4; every entry upright (`w ≤ h`). Implement `DPI_SIZES` by id lookup (decision 6). Verify the tests pass.
- [ ] 3.2 Add tests for `largestSharp`: 4032 × 3024 gives `close` A4 (writes `344 DPI`), `far` 18x24 (`168 DPI`), `at300` 13.44 × 10.08 in and `at150` 26.88 × 20.16 in (and the cm sides through `printSize`); 800 × 600 gives no `close` entry and `at300` 2.67 × 2 in written by `writeConverted`; bad pixels give no answer. Implement `largestSharp` (decision 8). Verify the tests pass.
- [ ] 3.3 Add the check record test (a date not in the future; every source has a name, an https URL and the edges it backs; each of 300 and 150 is backed by two or more sources). Implement `VERDICT_CHECK` from `verification.md` (decision 9). Verify the test passes.

## 4. Exports and gate

- [ ] 4.1 Export `VERDICTS`, `VERDICT_CHECK`, `DPI_SIZES`, `printDpi`, `writeDpi`, `largestSharp`, `storedDpi` and the `Verdict`, `CheckerSize`, `PrintDpi` and `Largest` types from `packages/sizes/src/index.ts`, with a requirement citation on each export. Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.
- [ ] 4.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat main` touches nothing under `apps/web` and no existing test or source file except `index.ts`.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items (next id from the file's `_Next id:_`, BL-211 today).
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T18 to `In progress`, put `t18-dpi-checker-engine` in its Change cell, and add the Log line "T18 phase 1 (t18-dpi-checker-engine): DPI checker engine shipped (a file's DPI at a print size on PH1's crop, whole DPI rounded down, three verdicts with a check record, the checker's 18 sizes, the largest size per verdict, typed print sizes, the stored DPI from JPEG and PNG headers); Q2 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the Q2 page change (`t18-dpi-checker`) from the approved canvas, with the humanizer step. It carries MODIFIED deltas for the 17 scenarios that say no link points to `/dpi-checker` (`actual-size` 6, `photo-print-sizes` 3, `art-print-sizes` 2, `frame-mockup` 2, `pixels-to-inches` 2, `poster-sizes` 2; their test edits need the user's approval) and takes the page notes from `design.md`.
