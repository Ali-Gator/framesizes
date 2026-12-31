# Tasks

Branch `t20-canvas-sizes-engine`, cut from `origin/main` at PR 91's merge. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta.

The C1 canvas is approved (2026-12-30), its link is under "Design source" in CLAUDE.md, and its rule for a canvas too tall upright is folded in. The data check (group 1) changed 9x12 and 40x60 to both uses and the ¾ in wrap to 1 in per side; the owner approved that on 2026-12-31.

## 1. Set-up and data check

- [x] 1.1 Check the branch contains `origin/main` (rebase if `main` has moved). Run `pnpm test` and verify it is green before any edit.
- [x] 1.2 Check the list and start `verification.md` in this change. For each of the 26 sizes, name two or more US sellers of canvas prints and two or more US sellers of blank stretched canvas that list it, with URLs and today's date, and from that its `sold` value (design decision 3). Record the evidence for the six common sizes. Dick Blick's pages refuse automated reads: read them in the browser, or use other art shops. Verify every size has a line; a size, `sold` value or common mark that fails is changed with `/opsx:update` in the spec and design, and the user is told how it differs from the approved canvas.
- [x] 1.3 Check the French table's 60 values against at least one canvas maker or art shop, besides Wikipedia and ArtMajeur, and the three series' use lines. Record any value that differs. Verify all 20 numbers have a line in `verification.md`.
- [x] 1.4 Check the depths and the wrap rule: that ¾ in and 1½ in are the common US depths for prints and for blank canvas (record that some 1½ in canvases are 1⅜ in); that a ¾ in canvas is sold to be framed and a 1½ in one to hang bare; and what at least three printers ask per side at each depth. Verify at least one printer states 1¼ in for ¾ in canvas and two state 2 in for 1½ in; otherwise stop and settle the rule with `/opsx:update`. (No printer states 1¼ in; settled at 1 in with the owner, 2026-12-31.)
- [x] 1.5 BL-119 and BL-17: in the same check, look at how 24x30 and 30x40 frames are sold, and how 20x30 and 27x40 frames are sold with a mat (16x24 / 24x36 openings). Record both. Verify the outcome: if the evidence says to change the catalog, stop and ask the user before any data or test edit; otherwise add the check's date to each item's note in `docs/backlog.md` and keep it deferred.

## 2. Canvas sizes and check record (`packages/sizes/src/canvas.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/canvas.test.ts` for the list: the sizes in order and group; the five group labels and uses verbatim; no use shared with another list; the sizes held elsewhere equal to their records; the seven new sizes in both forms and in no other list; the other lists still 19, 15, 32, 10, 16 and 8 long; what each size is sold for; the common six, all sold for both. Implement `CANVAS_GROUPS` and `CANVAS_SIZES` (decisions 2 and 3). The use lines here and in groups 3 and 4 are visitor-facing: take them verbatim from the spec and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [x] 2.2 Add the check record test (a date not in the future, two print sellers and two blank canvas sellers with URLs). Implement `CANVAS_CHECK` from `verification.md`. Verify the test passes.

## 3. French formats

- [x] 3.1 Add tests for the formats: sixty, twenty per series, unique names, number order; the eight sizes in centimetres and three in inches; whole centimetres for all; one long side per number, with Figure wider than Landscape and Landscape wider than Marine; the three series with their names, uses and orientations. Implement `FRENCH_SERIES` and `FRENCH_FORMATS` from the 20-row table (decision 4). Verify the tests pass.

## 4. Depths and the print file

- [x] 4.1 Add tests for the two depths and for `wrapFile`: 16x20 at both depths, its pixels at 300 DPI through `pixelSize`, 36 by 24 on its side, a file for every listed size, and the refusals for a size and a depth. Implement `CANVAS_DEPTHS` and `wrapFile` (decision 5). Verify the tests pass.

## 5. On the wall

- [x] 5.1 Add tests for `canvasOnWall`: 24x36 above the sofa; 40x60 upright and on its side; every canvas size and French format beside each reference in both orientations, failing only for the ten in the spec; nothing below the floor or over the person or door; the refusals. Implement it on `posterScene` (decision 6). Verify the tests pass and `poster-sizes.test.ts` and `scene.test.ts` pass unedited.
- [x] 5.2 Add tests for `shownCanvas`: 40x60 turned above the sofa and upright beside the person; 120F upright beside the door; 80P already on its side; 24x36 both ways; every size and format, wanted both ways beside each reference, shown under the ceiling; the refusals. Implement it on `canvasOnWall` (decision 7). Verify the tests pass.

## 6. Exports and gate

- [x] 6.1 Export `CANVAS_GROUPS`, `CANVAS_SIZES`, `CANVAS_CHECK`, `CANVAS_DEPTHS`, `FRENCH_SERIES`, `FRENCH_FORMATS`, `wrapFile`, `canvasOnWall`, `shownCanvas` and the `CanvasGroup`, `CanvasSold`, `CanvasSize`, `FrenchSeries` and `FrenchFormat` types from `packages/sizes/src/index.ts`, with a requirement citation on each. Verify `pnpm typecheck` and `pnpm test:unit` (with the citation gate) pass, and that every new requirement is cited by a test.
- [x] 6.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat origin/main` touches nothing under `apps/web`, no existing test, and no source file but `canvas.ts` and `index.ts`.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items (next id from the file's `_Next id:_`, BL-244 today).
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T20 to `In progress`, put `t20-canvas-sizes-engine` in its Change cell, and add the Log line "T20 phase 1 (t20-canvas-sizes-engine): canvas size engine shipped (26 canvas sizes for prints and painting in five groups with a check record, the 60 French formats, two depths and the print file each needs, and which way round a canvas fits under the ceiling on the wall scene); C1 page change next", with the size count as shipped.
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the C1 page change (`t20-canvas-sizes`) from the approved canvas and the four build fixes the proposal lists, with the humanizer step, the sixth hub in the header, and the test and spec edits the proposal lists (the user approves the test edits). The affiliate block stays with T21.
