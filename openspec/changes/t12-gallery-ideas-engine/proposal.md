# Proposal

## Why

Tracker row T12 is the G2 page, "Gallery wall ideas by room presets" (`/gallery-wall-ideas`), in the Gallery wall hub. Its head keyword is "gallery wall ideas" (5,400 / KD 50; 14 keys, about 14,710 searches a month, 5,790 of them at KD ≤ 30). The research names the widget: "Room presets (sofa, bed, stairs, TV) → fitted templates", unique by its "room / furniture preset, template gallery". The SEO guide's description promises it: "Pick a room and a furniture size to get layout templates that fit."

G2 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T4 to T10 ran the same way):

1. This one, `t12-gallery-ideas-engine`: G2's rooms, their furniture sizes and the fitted templates in the size engine, with no UI and no page.
2. A page change, `t12-gallery-ideas`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and G2 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change. The G2 canvas (https://claude.ai/artifact/E3H9bkv5aFoW4hvWrTQrJQ, version 1796382632-2445), drawn from that prompt alone, was approved on 2026-12-04 with option A on Q1–Q11. It changes no engine rule. Two answers are folded in here (`design.md`, "Canvas answers"): Q7 A, where a template that does not fit is hidden with a line saying why, so the engine gives each step's reason; and Q4 A, where the hand-off address `?room=living&size=sofa&layout=row3` fixes the room, size and template ids.

Some of it exists. `gallery.ts` (T11) holds the `Stack` shape and `layoutTemplate`, which lays a template out with one gap and hangs it `ABOVE_SOFA` (8 in) over furniture. `scene.ts` holds `SOFA` (84 × 34 in), `CENTRE_LINE` (57 in) and `WALL_HEIGHT` (96 in). The wall tool's bed default is 60 in (a queen), and `findFrame` holds every frame size used below. Nothing in the engine knows a room, a bed's headboard, a TV, a staircase, or which size of a template fits a given piece of furniture.

## What Changes

- New module `packages/sizes/src/gallery-ideas.ts` in the size engine. Lengths are in inches.
- **Four rooms, each with three sizes to pick**, the four the SEO description names:
  - Living room, a sofa 60, 84 or 96 in wide (loveseat, three-seat, large); its back is `SOFA.back`, 34 in. Default: the 84 in three-seat sofa (`SOFA.width`).
  - Bedroom, a full, queen or king bed, 54, 60 or 76 in wide (the mattress); the headboard's top is 48 in from the floor. Default: queen (60 in, the wall tool's bed).
  - TV wall, a 55, 65 or 75 in TV (the diagonal), 16:9, its centre 42 in from the floor. Its width and height come from the diagonal: 47.9 × 27 in, 56.7 × 31.9 in and 65.4 × 36.8 in. Default: 65 in.
  - Staircase, a straight flight of 12, 14 or 16 steps, each step 7 in high and 11 in deep. Default: 14 steps.
- **Idea templates in size steps.** Each template is one shape drawn in several steps of standard frames, all from the catalog, e.g. a row of three in 5x7, 8x10, 11x14, 16x20 or 18x24. The rooms offer:
  - Living room and bedroom: Row of three, Grid of six, One big two on each side, Grid of nine.
  - TV wall: two frames on each side of the TV, and a row of three above it.
  - Staircase: a climbing row of four, a climbing row of five, and climbing pairs.
- **The fit rule.** Over a sofa, a bed or a TV, a template uses the step whose width is closest to two-thirds of the piece's width. The step must be between half and three-quarters of that width, and the group's top must stay at least 6 in below the 96 in ceiling. On a tie the narrower step wins. If no step passes, the room does not offer that template. On stairs the piece's width is the flight's run (steps × 11 in), with no ceiling check. Over the 84 in sofa this gives a row of three 16x20 (60 in, 71%), a grid of six 16x20 (60 × 47 in) and one 24x36 with two 11x14 on each side (58 × 38 in). The grid of nine does not fit.
- **Where a group hangs.** Over a sofa or a bed it hangs 8 in above the back or headboard (`ABOVE_SOFA`), centred on it. Beside a TV, a column of two frames stands on each side, 3 in from it, centred on the TV's centre. The step is the column whose height is closest to the TV's height. On stairs, each frame or pair's centre is 57 in above the stair's nosing line, measured straight up. The group follows the slope and is centred on the flight.
- **Check record.** The date the furniture, TV and stair sizes were checked and the sources, as `BOARD_CHECK` does for P2. `verification.md` records it. A size that fails the check is changed with `/opsx:update`.
- **Why a template is missing.** For a template a room does not offer, the engine gives each step's reason: under half, over three-quarters, or past the ceiling margin. The page says it in one line (canvas Q7 A).
- **Ids.** Rooms, sizes and templates carry the short ids from the canvas's hand-off address: `living`, `sofa`, `row3` and so on.
- **Unknown input.** An unknown room or size gives no ideas.

Backlog: read 2026-12-04.

- BL-47 (`gallery.ts` re-measures subtrees) stays deferred: its trigger is a frame cap above 12, and no idea template has more than nine frames.
- BL-46 (centring with one marked side edge) stays gated: G2 lays out on fixed rooms, not on marked photos.
- BL-49 and BL-51 are G1 widget items, not engine work. BL-51 (the drawn v2 sample room) is a question for the G2 canvas and the page change, since G2 draws rooms too.
- BL-17 and BL-119 wait for the next check of the frame catalog. This change checks furniture, TVs and stairs, not frames, so both stay deferred.
- No other item is in the engine's area.

## Capabilities

### New Capabilities

None. The G2 page's own capability comes with the page change.

### Modified Capabilities

- `size-engine`: adds requirements for gallery wall ideas by room:
  - the four rooms and their sizes;
  - a TV's size from its diagonal;
  - where each room's piece sits on the wall;
  - each room's templates in size steps;
  - the fit rule over a sofa, a bed or a TV;
  - why a template that does not fit is missing;
  - frames on both sides of a TV;
  - a group that climbs a staircase;
  - the check record;
  - no ideas for an unknown room or size.

  The existing requirements do not change.

## Impact

- Code:
  - new `packages/sizes/src/gallery-ideas.ts` and `packages/sizes/src/__tests__/gallery-ideas.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - `gallery.ts`, `TEMPLATES` and G1's code and tests do not change. No change in `apps/web`. G2 stays `live: false`, and its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited.
- Data: `verification.md` records the sofa, bed, headboard, TV and stair sizes against retail listings and the building code, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Backlog: G1 writes the two-thirds rule twice (`TWO_THIRDS` in `gallery-wall-planner/page.tsx`, `fits: box.w * 1.5` in `gallery-wall/state.ts`). This change adds the rule to the engine and logs a `BL-nn` item for G1 to use it, without editing G1.
- Tracker: T12 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's G2 rows, verbatim:
  - URL `/gallery-wall-ideas`. Head keyword "gallery wall ideas" (5,400 / KD 50).
  - Title "Gallery Wall Ideas by Room: Layouts That Fit", with the " | Frame Sizes" suffix.
  - h1 "Gallery Wall Ideas by Room".
  - Description "Gallery wall ideas for the living room, bedroom, staircase and TV wall. Pick a room and a furniture size to get layout templates that fit."
  - Secondary keywords: gallery wall layout ideas (1,600) · living room gallery wall (1,600) · family photo gallery wall (1,300) · bedroom gallery wall (1,000) · staircase gallery wall (480) · gallery wall above bed (390). From the research's Keywords tab, also G2's: mirror gallery wall (720) · stairway gallery wall (480) · kitchen gallery wall (390) · tv gallery wall (390) · dining room gallery wall (320) · gallery wall for dining room (320) · gallery wall for hallway (320).
  - Page type "Ideas and guide": h1 → answer paragraph → h2 per room → embedded mini planner → h2 Questions → h2 Related tools. The checklist also wants the widget's top on a phone's first screen, so the canvas settles where the widget sits.
  - Hand-off (canvas Q4 A, flagged on the canvas): each idea's "Open in the planner" link needs G1 work, namely bed, TV and stair scenes, a Grid of six, the climbing templates, and reading `room`, `size` and `layout` from its address. Without that work, only the living-room ideas G1 already draws open in the planner, and the rest link to the planner's start. The page change's proposal decides which.
  - Links: G2 must link F1 (frame size chart). Related tools carry its hub siblings G1 and, once live, G3 and G4. Breadcrumb Home › Gallery wall › Gallery wall ideas.
  - Distinct content: G1 already answers spacing (2–3 in), hanging height (57 in, 8–10 in above furniture) and group width (two-thirds). G2 does not repeat G1's questions or headings. It links to G1 for them.
  - Alt formulas: "Row of three 16x20 frames above an 84 in sofa" (an idea picture), and the widget canvas as `role="img"` with an `aria-label` that follows the state.
