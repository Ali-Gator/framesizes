# Tasks

Branch `t10-poster-board-engine`, cut from `main` after PR 55. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

The P2 canvas (https://claude.ai/artifact/CHwzjrBeyr26dA71DUvomz) was approved 2026-12-01 with option C on Q1, option B on Q3 and option A on the rest; its engine answers are folded in (design.md, "Canvas answers") and the link is under "Design source" in CLAUDE.md.

## 1. Set-up and data check

- [ ] 1.1 Run `pnpm test` on the branch and verify it is green before any edit.
- [ ] 1.2 Check the boards and write `verification.md` in this change: each board (22x28 and 14x22 poster board, 16x20, 20x30, 24x36 and 30x40 foam board, 48x36 and 40x28 tri-fold) sold at two or more US retailers (Staples, Walmart, Target, Office Depot, Michaels, Dick Blick), with URLs and today's date; for each tri-fold, the panel widths and folded width each listing states, so the spread is on record; and the "24 x 36 tri-fold" naming (the 48x36 board folded). Verify every board in the spec's list has a line, and drop (with an `/opsx:update`) any board that fails.

## 2. Boards and check record (`packages/sizes/src/poster-board.ts`)

- [ ] 2.1 Write `packages/sizes/src/__tests__/poster-board.test.ts` for the list: the eight boards in order and kind, each with a use; the use lines verbatim; the inch and centimetre forms; 16x20, 20x30 and 24x36 equal to `findFrame` and 30x40 to `POSTER_CHART`'s entry; `CATALOG` still nineteen and `POSTER_CHART` sixteen, neither holding 22x28 or 14x22. Implement `Board`, `BoardKind` and `POSTER_BOARDS` (design decisions 2 and 3). The use lines are visitor-facing: take them verbatim from the spec (as the canvas settled them) and run `humanizer:humanizer` over them before the commit that adds them; a rewording goes to the user first. Verify the tests pass.
- [ ] 2.2 Add the check record test (a date not in the future, two or more named retail sources with URLs). Implement `BOARD_CHECK` from `verification.md` (decision 7). Verify the test passes.

## 3. Panels and folds

- [ ] 3.1 Add tests for 48x36 (12 · 24 · 12, folds at 12 and 36, folded 24 × 36), 40x28 (10 · 20 · 10, folds at 10 and 30, folded 20 × 28) and 22x28 (one panel, no folded size). Implement `boardPanels` and `foldedSize` (decision 4). Verify the tests pass.

## 4. Layout grid

- [ ] 4.1 Add tests for the defaults on every board (12, 8, 4, 1, 1, 4, 6 and 9 sheets, with each panel's count and orientation; 24x36 landscape), the 48x36 left and centre panel positions, 22x28 with no title strip, a 10 × 10 in sheet on 40x28, and no layout for a 0 sheet width, a -1 margin, a -4 title strip and a `NaN` board height. Implement `LAYOUT_DEFAULTS` and `boardLayout` (decisions 5 and 8). Verify the tests pass.

## 5. Print scale

- [ ] 5.1 Add tests for 48x36 (1:5 landscape, 9.6 × 7.2 in), 40x28 (1:4 landscape), 30x40 and 24x36 (1:4 portrait), 22x28, 20x30, 16x20 and 14x22 (1:3 portrait), and no scale for a `NaN` height. Implement `printScale` (decision 6). Verify the tests pass.

## 6. Exports and gate

- [ ] 6.1 Export `POSTER_BOARDS`, `BOARD_CHECK`, `boardPanels`, `foldedSize`, `LAYOUT_DEFAULTS`, `boardLayout`, `printScale` and the `Board`, `BoardKind`, `Panel`, `Sheet` and `LayoutOptions` types from `packages/sizes/src/index.ts`, with a requirement citation on each export. Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.
- [ ] 6.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat main` touches nothing under `apps/web` and no existing test file.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items.
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T10 to `In progress`, put `t10-poster-board-engine` in its Change cell, and add the Log line "T10 phase 1 (t10-poster-board-engine): poster board engine shipped (eight poster, foam and tri-fold boards with use lines and a check record, tri-fold panels and folded size, Letter sheets laid out per panel, one-page print scale); P2 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the P2 page change (`t10-poster-board-sizes`) from the approved canvas, with the humanizer step.
