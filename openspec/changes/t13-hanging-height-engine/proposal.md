# Proposal

## Why

Tracker row T13 is the G3 page, "Hanging height calculator" (`/how-high-to-hang-pictures`), in the Gallery wall hub. Its head keyword is "how high to hang pictures" (2,400 / KD 39; 12 keys, about 7,720 searches a month, 3,590 of them at KD ≤ 30). The research names the widget: "Ceiling, frame height, hook drop → nail height; 'above the couch' mode", unique as a "single calculator, no layout". The SEO guide's description promises it: "Enter the frame height and hook drop to get the exact nail height, also above a couch."

G1 and F2 already point here. Their copy says the hanging height calculator "does it for one frame" and "works it out for your frame", behind `IfLive page="G3"`.

G3 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T4 to T12 ran the same way):

1. This one, `t13-hanging-height-engine`: where one frame hangs and where its nail goes, in the size engine, with no UI and no page.
2. A page change, `t13-hanging-height`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and G3 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change. The G3 canvas (https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP, version 1796496888-c8c6), drawn from that prompt, was approved on 2026-12-05 with option A on Q1–Q10. Its engine answers are folded in (`design.md`, decision 9): the D-ring message order, a refused frame drawn where it would hang, and the 57 to 60 in range its copy names.

Most of the rules exist already:

- `scene.ts` holds `CENTRE_LINE` (57 in), `ABOVE_SOFA` (8 in), `SOFA.back` (34 in) and `WALL_HEIGHT` (96 in).
- `gallery-ideas.ts` (T12) holds `HEADBOARD` (48 in) and `CEILING_CLEAR` (6 in).
- `gallery.ts` (T11) holds the `Hanger` (one hook or wire with its drop, or two D-rings with a drop and an inset), `nailMarks` and `hangerProblem` with its `NoNail` reasons. The SEO description's "hook drop" is exactly `Hanger.drop`.

What does not exist: one frame placed on its own, with no layout and no photo; the nail's height above the floor as the answer; a ceiling to check against; and reasons for a question that gets no answer.

## What Changes

- New module `packages/sizes/src/hanging.ts` in the size engine. Lengths are in inches above the floor.
- **One frame, two places.**
  - On an open wall, the frame's centre is 57 in from the floor (`CENTRE_LINE`).
  - Above furniture, its bottom edge is 8 in above the furniture's top (`ABOVE_SOFA`). The furniture rule always applies there, even when the 57 in line would hang the frame higher. Over a 34 in sofa, the 57 in line would leave a 22 in tall frame 12 in above the sofa, outside the 8 to 10 in the site says everywhere. The canvas can still choose otherwise (prompt Q5).
- **The nail comes from the hanger.** The frame's outside rectangle, centred across on 0, goes through `nailMarks`. One hook or a wire gives one nail at the frame's centre, its drop below the top edge. Two D-rings give two nails at one height, the frame's width less two insets apart. No second nail formula.
- **Real numbers.** A 22 in tall frame (a 16x20 with a 1 in moulding) with a 2 in drop:
  - on an open wall: bottom 46 in, top 68 in, nail at 66 in;
  - over a 34 in sofa: bottom 42 in, top 64 in, nail at 62 in;
  - over a 48 in headboard: bottom 56 in, top 78 in, nail at 76 in.

  A 20 × 26 in frame (an 18x24) on two D-rings with a 3 in drop and 4 in insets, on an open wall: nails at 67 in, 12 in apart, 6 in each side of the centre.

- **A frame with no nail still gets its place.** With no drop, or a drop out of range, the answer gives the frame's bottom, centre and top and no nail, with `hangerProblem`'s reason. Two D-rings with no frame width give the new reason "no width", after the drop and before the inset, as the canvas orders them.
- **The ceiling.** Three ceilings: 8, 9 and 10 ft (96, 108 and 120 in), 8 ft by default (`WALL_HEIGHT`). The answer gives the room left between the frame's top and the ceiling. It is flagged as tight when that is under 6 in (`CEILING_CLEAR`). A 26 × 38 in frame (a 24x36) over the headboard reaches 94 in, 2 in under an 8 ft ceiling, and has 14 in to spare under a 9 ft one. The 57 in line does not move with the ceiling (prompt Q2).
- **No answer, with a reason.** Checked in this order:
  - "height": the frame's height is not a positive number;
  - "furniture": the furniture's height is not a positive number;
  - "floor": the frame would reach below the floor, which needs a frame over 114 in tall on the 57 in line;
  - "ceiling": the ceiling is not a number, or the frame's top would be above it.

  This copies `whyNoAnswer` (F4) and `whyNoMat` (F5).

- **The 8 to 10 in range.** G3's copy says it, and G1 and F2 each write the 10 in as a local `GAP_TOP`. The engine holds the range as `ABOVE_FURNITURE` (8 to 10 in, its bottom `ABOVE_SOFA`). A backlog item moves G1 and F2 onto it, without editing them here.
- **Check record.** The date the rules were checked and the sources, as `IDEAS_CHECK` does for G2: the 57 in centre, the 8 to 10 in gap, the 34 in sofa back and the 8, 9 and 10 ft ceilings. `verification.md` records it. A rule that fails the check is changed with `/opsx:update`.

Backlog: read 2026-12-05.

- BL-47 (`measureGroup` checks each hanger twice) stays deferred. This change calls `nailMarks` once per frame and leaves `measureGroup` alone.
- BL-165 (G1 writes the two-thirds rule twice) is a G1 page item. G3 hangs one frame and has no width rule.
- BL-51 (the drawn v2 sample room) is a question for the G3 canvas, since G3 may draw a wall with a sofa (prompt Q8).
- No other item is in the engine's area.

## Capabilities

### New Capabilities

None. The G3 page's own capability comes with the page change.

### Modified Capabilities

- `size-engine`: adds requirements for hanging one frame:
  - on an open wall at the 57 in centre line;
  - above furniture, 8 in over its top, with the 8 to 10 in range;
  - its nails from its hanger, as heights above the floor;
  - its place without a nail, with the reason;
  - the ceiling heights and the tight flag;
  - the reasons for no answer;
  - the check record.

  The existing requirements do not change. "The engine SHALL hold no default drop or inset" still holds: G3 gets no default drop.

## Impact

- Code:
  - new `packages/sizes/src/hanging.ts` and `packages/sizes/src/__tests__/hanging.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - `gallery.ts`, `scene.ts`, `gallery-ideas.ts` and their tests do not change. No change in `apps/web`. G3 stays `live: false`, and its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited.
- Data: `verification.md` records the 57 in centre line, the 8 to 10 in gap above furniture, the 34 in sofa back and the common ceiling heights against named sources, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Backlog: one `BL-nn` item for G1 and F2 to replace their local `GAP_TOP = 10` with `ABOVE_FURNITURE.max`.
- Tracker: T13 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's G3 rows, verbatim:
  - URL `/how-high-to-hang-pictures`. Head keyword "how high to hang pictures" (2,400 / 39).
  - Title "How High to Hang Pictures: Height Calculator", with the " | Frame Sizes" suffix.
  - h1 "How High to Hang Pictures".
  - Description "Hang pictures with the center 57 inches from the floor. Enter the frame height and hook drop to get the exact nail height, also above a couch."
  - Secondary keywords: how high to hang art (880) · how high to hang a picture (720) · how high to hang artwork (720) · how high to hang picture above couch (390) · how high to hang a mirror (210). From the research's Keywords tab, also G3's: how high to hang a painting (590) · how high to hang pictures on wall (590) · how high above the couch to hang pictures (320) · how high over couch to hang picture (320) · how high to hang pictures over sofa (320) · how high to hang picture on wall (260).
  - Page type "Tool": h1 tool name with keyword → one sentence: what it does, for whom → widget → h2 `How to use …` (numbered steps) → h2 the reference answer (formula or table) → h2 common cases from secondary keywords → h2 Questions → h2 Related tools.
  - Links: G3 must link F2 (frame sizes on your wall). Related tools carry its hub siblings G1, G2 and, once live, G4. Breadcrumb Home › Gallery wall › How high to hang pictures.
  - Distinct content: G1 asks "How high should a gallery wall hang?" and F2 "How high should I hang a frame?". G3 does not repeat those questions. It answers for one frame, and links to G1 for a group.
  - Alt formulas: a true-scale diagram follows `<size> <object> at true scale next to <reference>`, and the widget canvas is `role="img"` with an `aria-label` that follows the state.
  - The research's SERP note: "Short answer ("57″") → high AI-Overview risk". The answer paragraph gives the number, and the widget gives what an AI answer cannot: the nail for this frame.
