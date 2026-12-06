# Tasks

Branch `t13-hanging-height-engine`, cut from `main` after PR 63. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta: the citation gate reads the ADDED headings of unarchived changes.

The G3 canvas (https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP, version 1796496888-c8c6) was approved on 2026-12-05 with option A on Q1–Q10. Its link is under "Design source" in CLAUDE.md, and its engine answers are folded in (design.md, decision 9).

## 1. Set-up and rule check

- [x] 1.1 Run `pnpm test` on the branch and verify it is green before any edit.
- [x] 1.2 Check the rules and write `verification.md` in this change. Record each source's URL and today's date. It must cover:
  - the 57 in centre line, at two or more sources (gallery or museum practice, a framing retailer, a design guide), and 60 in as the top of the range some galleries use;
  - 8 to 10 in between furniture and a frame's bottom edge, at two or more sources;
  - a three-seat sofa's back at about 34 in, at two or more US retailers;
  - 8 ft as the usual US ceiling, and 9 and 10 ft as common taller ones, at one or more sources.

  Verify every number in the spec has a line. A number that fails is changed with `/opsx:update` before any code.

## 2. Placement (`packages/sizes/src/hanging.ts`)

- [x] 2.1 Write `packages/sizes/src/__tests__/hanging.test.ts` for:
  - the open wall: a 22 in frame at 46, 57 and 68 in;
  - above furniture: the same frame over 34 in (42, 53, 64) and over 48 in (56, 67, 78);
  - `ABOVE_FURNITURE` is 8 to 10 in, its `min` equal to `ABOVE_SOFA`; `CENTRE_RANGE` is 57 to 60 in, its `min` equal to `CENTRE_LINE`;
  - the frame centred across on 0.

  Implement `HangSpot`, `HangQuestion`, `Hung` (exported as `HungFrame`, since poster-sizes already exports a `Hung`), `ABOVE_FURNITURE`, `CENTRE_RANGE`, `hangPlace` and the placement part of `hangFrame` (design decisions 2 and 3). Take 57, 8, 34 and 48 from `CENTRE_LINE`, `ABOVE_SOFA`, `SOFA.back` and `HEADBOARD`, never typed again. Verify the tests pass.

## 3. Nails

- [x] 3.1 Add tests:
  - one hook with a 2 in drop: the nail at 66 in on the open wall and 62 in over 34 in, `across` 0;
  - two D-rings, a 20 × 26 in frame with a 3 in drop and a 4 in inset: frame 44 to 70 in, nails at 67 in, `across` −6 and 6;
  - no drop: the frame still at 46 to 68 in, no nails, `"no-drop"`;
  - the four hangers that give no nail, in the spec's order: `"drop-out-of-range"`, `"no-width"` (width `null`), `"no-width"` (width 0), `"inset-out-of-range"`, and `"no-drop"` for two D-rings with neither a drop nor a width.

  Implement `HungNail` and the nails through `nailMarks` and `hangerProblem`, with `"no-width"` checked after the drop and before the inset for two D-rings (decision 4). Verify the tests pass.

## 4. Ceiling and no answer

- [x] 4.1 Add tests:
  - `CEILINGS` is 96, 108 and 120, its first equal to `WALL_HEIGHT`;
  - a 26 × 38 in frame over 48 in: top 94, `clear` 2 and tight under 96; `clear` 14 and not tight under 108;
  - a 34 in frame over 48 in under 96: top 90, `clear` 6, not tight;
  - the 57 in line the same under all three ceilings.

  Implement `CEILINGS`, `clear` and `tight` with `CEILING_CLEAR` (decisions 5 and 6). Verify the tests pass.

- [x] 4.2 Add tests for `whyNoHang` and `hangFrame`:
  - height 0, furniture 0 and a ceiling of `NaN`: `"height"`, `"furniture"`, `"ceiling"`, and `hangFrame` gives `undefined` for each;
  - a 116 in frame on the open wall under 120: `"floor"`;
  - a 42 in frame over 48 in under 96: `"ceiling"`;
  - a 22 in frame on the open wall under 96: no reason, and an answer;
  - a frame whose top touches the ceiling gets an answer with `clear` 0 and `tight`;
  - `hangPlace` for the two refused frames: −1 to 115 in, and 56 to 98 in; `undefined` for height 0 and furniture 0.

  Implement `NoHang` and `whyNoHang`, and make `hangFrame` return `undefined` exactly when there is a reason (decision 5). Verify the tests pass.

## 5. Check record, exports and gate

- [x] 5.1 Add the check record test: a date not in the future, and two or more named sources, each with a URL. Implement `HANGING_CHECK` from `verification.md` (decision 7). Verify the test passes.
- [x] 5.2 Export from `packages/sizes/src/index.ts`, with a requirement citation on each export:
  - `hangFrame`, `hangPlace`, `whyNoHang`, `ABOVE_FURNITURE`, `CENTRE_RANGE`, `CEILINGS`, `HANGING_CHECK`;
  - the types `HangSpot`, `HangQuestion`, `Hung` (exported as `HungFrame`, since poster-sizes already exports a `Hung`), `HungNail` and `NoHang`.

  Verify `pnpm typecheck` and `pnpm test:unit` (including the citation gate) pass, and that every new requirement is cited by at least one test.

- [x] 5.3 Add a `BL-nn` item to `docs/backlog.md` ("Site"): G1 (`gallery-wall-planner/page.tsx`) and F2 (`frame-sizes-on-wall/page.tsx`) each hold `GAP_TOP = 10`; both should use the engine's `ABOVE_FURNITURE.max`. Verify the `_Next id:_` line is bumped.
- [x] 5.4 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green. Verify that `git diff --stat main` touches nothing under `apps/web`, does not touch `gallery.ts`, `scene.ts` or `gallery-ideas.ts`, and edits no existing test file.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items.
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker:
  - set T13 to `In progress` and put `t13-hanging-height-engine` in its Change cell;
  - add the Log line "T13 phase 1 (t13-hanging-height-engine): hanging height engine shipped (one frame centred at 57 in on an open wall or 8 in above furniture, nails from its hook or D-rings as heights above the floor, 8, 9 and 10 ft ceilings with a 6 in margin, reasons for no answer, a check record); G3 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the G3 page change (`t13-hanging-height`) from the approved canvas, with the humanizer step.
