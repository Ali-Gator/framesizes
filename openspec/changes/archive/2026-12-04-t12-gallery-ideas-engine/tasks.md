# Tasks

Branch `t12-gallery-ideas-engine`, cut from `main` after PR 58. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

The G2 canvas (https://claude.ai/artifact/E3H9bkv5aFoW4hvWrTQrJQ, version 1796382632-2445) was approved on 2026-12-04 with option A on Q1–Q11. Its link is under "Design source" in CLAUDE.md, and its engine answers are folded in: the not-offered reasons (Q7) and the canvas ids (Q4), as in design.md, decision 9.

## 1. Set-up and data check

- [x] 1.1 Run `pnpm test` on the branch and verify it is green before any edit.
- [x] 1.2 Check the sizes and write `verification.md` in this change. Record each source's URL and today's date. It must cover:
  - sofa widths: a loveseat about 60 in, a three-seat sofa about 84 in and a large sofa about 96 in, each at two or more US retailers (IKEA, Wayfair, Ashley, Pottery Barn, West Elm);
  - mattress widths 54, 60 and 76 in (full, queen, king), from a mattress maker and a retailer;
  - the height of a queen headboard's top from the floor, at two or more retailers;
  - one retail spec sheet for each of the 55, 65 and 75 in TVs, giving the set's width and height beside the 16:9 screen numbers;
  - IRC R311.7.5 (riser at most 7¾ in, tread at least 10 in) and the reason for 7 in by 11 in;
  - the 42 in TV centre, from two TV-mounting guides.

  Verify every size in the spec has a line. A size that fails is changed with `/opsx:update` before any code.

## 2. Rooms, sizes and the check record (`packages/sizes/src/gallery-ideas.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/gallery-ideas.test.ts` for:
  - the rooms in order, with each size's name and value and the defaults;
  - the room and size ids (`living`, `bedroom`, `tv`, `stairs`; `loveseat` … `s16`);
  - the three-seat sofa equal to `SOFA.width` and the queen equal to the bed known thing's default.

  Implement `RoomId`, `RoomSize`, `Room` and the room and size part of `ROOMS` (design decision 2). The room, size and template names are visitor-facing: take them verbatim from the spec, as the canvas settled them, and run `humanizer:humanizer` over them before the commit that adds them. A rewording goes to the user first. Verify the tests pass.

- [x] 2.2 Add the check record test: a date not in the future, two or more named retail sources and the building code, each with a URL. Implement `IDEAS_CHECK` from `verification.md` (decision 7). Verify the test passes.

## 3. TV size and the pieces

- [x] 3.1 Add tests for `tvSize` on 55, 65 and 75 in (to 0.01 in), and for the default pieces: the sofa (−42 to 42, 0 to 34), the bed (−30 to 30, 0 to 48), the 65 in TV (−28.33 to 28.33, 26.07 to 57.93) and the 14-step nosing line (7, 56 and 105 in at 0, 77 and 154 in across). Implement `tvSize` and the piece and stair part of `roomIdeas` (decision 5). Verify the tests pass.

## 4. Templates and the fit rule

- [x] 4.1 Add tests:
  - every template's id (`row3` … `pairs`) and every step's outside size, as listed in the spec;
  - every frame in every step found by `findFrame`;
  - `TEMPLATES` still the five G1 templates, unchanged.

  Implement the templates and their steps (decision 3). Verify the tests pass.

- [x] 4.2 Add tests for the fit rule:
  - the 84 in sofa: row of three 16x20 at −30 to 30 and 42 to 64; grid of six 16x20 with its top at 89; one big 24x36 with 11x14; no grid of nine;
  - the loveseat against the queen: the grid of nine only over the loveseat, at 36 × 42;
  - the loveseat's one big: the 46 in step is past three-quarters, so it is 12x16 with 5x7 (the band is checked before the nearest; no current size reaches a real tie);
  - the king: row of three 11x14, one big 18x24 with 8x10, no grid of six or nine;
  - the row of three above the 65 in TV (8x10, bottom at 65.93) and above the 55 in TV (5x7);
  - each idea's share.

  Implement `FIT`, `CEILING_CLEAR`, `HEADBOARD`, the fit step choice and the sofa, bed and row-above ideas (decision 4). Verify the tests pass.

## 5. Beside a TV and on stairs

- [x] 5.1 Add tests for "Two on each side":
  - the 65 in TV: 11x14 columns 13 × 35, inner edges at −31.33 and 31.33, centred at 42, group 88.65 wide, share absent;
  - the 55 in TV: 8x10 columns, 27 in tall.

  Implement it (decision 6). Verify the tests pass.

- [x] 5.2 Add tests for the staircase:
  - 14 steps: climbing row of five 16x20, 102 wide, left edge at 26; middle centre at (77, 113); each next centre 21 across and 13.36 higher; row of four 18x24 (89); pairs 18x24 (89 × 55);
  - 12 steps: row of five 11x14, 77 wide, 58%.

  Implement the stair layout (decision 6). Verify the tests pass.

- [x] 5.3 Add tests for the not-offered reasons, the canvas's five cases. Over the 84 in sofa, the grid of nine: 5x7 and 8x10 under half, 11x14 top at 96. Over the 96 in sofa: all under half, 11x14 at 47%. Over the queen: 5x7 under half, 8x10 top at 98, 11x14 top at 110. Over the king, the grid of nine: 5x7 and 8x10 under half, 11x14 top at 110. Over the king, the grid of six: 5x7 and 8x10 under half, 11x14 top at 91, 16x20 over three-quarters at 79%. Also check that an offered template is never in `notOffered`. Implement the reasons in the fit step choice (design decision 4). Verify the tests pass.
- [x] 5.4 Add tests for no answer: `living` with `sofa70`, and a room `kitchen`. Verify `roomIdeas` returns `null` for both.

## 6. Exports and gate

- [x] 6.1 Export from `packages/sizes/src/index.ts`, with a requirement citation on each export:
  - `ROOMS`, `IDEAS_CHECK`, `tvSize`, `roomIdeas`, `nosing` (added at review, so the page draws the nosing line from the engine), `FIT`, `CEILING_CLEAR`, `HEADBOARD`, `TV_CENTRE`, `STAIR`;
  - the types `RoomId`, `RoomSize`, `Room`, `IdeaTemplate`, `Idea`, `RoomIdeas`, `Miss`, `StepMiss` and `NotOffered`.

  Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.

- [x] 6.2 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green. Verify that `git diff --stat main` touches nothing under `apps/web`, does not touch `gallery.ts`, and edits no existing test file.
- [x] 6.3 Add a `BL-nn` item to `docs/backlog.md` ("Site"): G1 writes the two-thirds rule twice (`TWO_THIRDS` in `gallery-wall-planner/page.tsx`, `fits: box.w * 1.5` in `gallery-wall/state.ts`); both should use the engine's `FIT.target`. Verify the `_Next id:_` line is bumped.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items.
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker:
  - set T12 to `In progress` and put `t12-gallery-ideas-engine` in its Change cell;
  - add the Log line "T12 phase 1 (t12-gallery-ideas-engine): gallery wall ideas engine shipped (four rooms with three sizes each, idea templates in catalog-frame steps fitted at two-thirds of the sofa, bed or TV under a 6 in ceiling margin, frames beside a TV, groups climbing a 7/11 staircase, a check record); G2 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the G2 page change (`t12-gallery-ideas`) from the approved canvas, with the humanizer step.
