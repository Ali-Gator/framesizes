# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/scene.ts`: `CENTRE_LINE` (57), `ABOVE_SOFA` (8), `SOFA.back` (34), `WALL_HEIGHT` (96), `Rect`.
- `packages/sizes/src/gallery-ideas.ts` (T12): `HEADBOARD` (48), `CEILING_CLEAR` (6), `IDEAS_CHECK` (the check record shape).
- `packages/sizes/src/gallery.ts` (T11): `Hanger`, `NoNail`, `hangerProblem(rect, hanger)` and `nailMarks(rect, hanger)`. Its requirement says the engine holds no default drop or inset.
- `packages/sizes/src/wall.ts`: `EPSILON`, `Point`.
- `packages/sizes/src/units.ts`: `readLength`, `inEighths`, `toCm`. The page reads and writes lengths with these. The engine takes and gives plain inches.
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so a new file there is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number G3's widget prints comes from the engine, tested in Node: the frame's bottom, centre and top, the nail heights, the D-ring spacing, the room under the ceiling.
- A rule held in two places has one value: 57 in, 8 in, the 34 in sofa back, the 48 in headboard, the 96 in wall, the 6 in ceiling margin.
- One nail formula. G3's nails are G1's nails.

**Non-Goals:**

- Drawing. The wall, the sofa, the frame and the tape measure are UI in the page change. The engine gives a `Rect` in inches.
- Groups. G1 places, measures and nails a group, and its copy sends single frames here. G3 does not take several frames.
- Reading typed text and cm. The page calls `readLength`, and converts cm with `CM_PER_INCH`, before it calls the engine, as F4 and F5 do.
- Furniture names and chips. The canvas decides them (prompt Q4). The engine takes a height. Its known heights are `SOFA.back` and `HEADBOARD`.
- A 60 in centre line or an adjustable gap above furniture. They are canvas questions (Q2, Q3). Either one is a parameter added with `/opsx:update`.
- Editing G1 or F2. Their `GAP_TOP = 10` becomes a backlog item (task 5.3).

## Decisions

### 1. A module in `packages/sizes`: `hanging.ts`

`packages/sizes/src/hanging.ts`, exported from `index.ts` with a requirement citation on each export. It follows the one-file-per-page pattern of `gallery-ideas.ts` (G2) and `poster-board.ts` (P2). It imports from `scene.ts`, `gallery.ts`, `gallery-ideas.ts` and `wall.ts` and edits none of them.

### 2. The shapes

```ts
type HangSpot = { kind: "wall" } | { kind: "above"; furniture: number }; // furniture: its top, inches
interface HangQuestion {
  height: number; // the frame's outside height
  width: number | null; // the frame's outside width; only two D-rings need it
  hanger: Hanger; // gallery.ts
  spot: HangSpot;
  ceiling: number; // inches
}
interface HungNail {
  ring: "left" | "right" | null;
  height: number; // above the floor
  across: number; // from the frame's centre, negative to the left
}
interface Hung {
  frame: Rect; // outside; x centred on 0, y = bottom above the floor
  centre: number;
  nails: HungNail[]; // [] when the hanger gives none
  noNail: NoNail | "no-width" | null;
  clear: number; // ceiling − top
  tight: boolean; // clear < CEILING_CLEAR
}
type NoHang = "height" | "furniture" | "floor" | "ceiling";

const ABOVE_FURNITURE = { min: ABOVE_SOFA, max: 10 } as const;
const CENTRE_RANGE = { min: CENTRE_LINE, max: 60 } as const; // the copy's "some galleries go up to 60 in"
const CEILINGS = [96, 108, 120] as const; // CEILINGS[0] === WALL_HEIGHT
const HANGING_CHECK: { date: string; sources: readonly { name: string; url: string }[] };

function hangPlace(q: HangQuestion): Rect | undefined; // where it would hang; undefined only for "height" or "furniture"
function whyNoHang(q: HangQuestion): NoHang | undefined;
function hangFrame(q: HangQuestion): Hung | undefined; // index.ts exports Hung as HungFrame: poster-sizes already exports a Hung
```

`whyNoHang` and `hangFrame` follow `whyNoAnswer`/`identifyFrame` (F4) and `whyNoMat`/`matSizes` (F5): `hangFrame` returns `undefined` exactly when `whyNoHang` gives a reason.

A missing drop is not a `NoHang`. It is the widget's normal state before the visitor types the drop. The frame still has its place, and the page can draw it and say "type the drop". That keeps "no default drop" from G1's requirement without a blank widget.

### 3. Placement is one line per spot

- Wall: `bottom = CENTRE_LINE − height / 2`.
- Above: `bottom = furniture + ABOVE_SOFA`.

`frame = { x: −w / 2, y: bottom, w, h: height }`, where `w` is the width when it is a positive number and 0 otherwise. One hook does not need the width: its nail is at the centre, `across: 0`.

- Alternative: above furniture, take the higher of the two rules (`max(57 line, furniture + 8)`). Rejected. Over a 34 in sofa it hangs a 22 in frame 12 in above the sofa, outside the 8 to 10 in that G1 and F2 print, and G1 hangs groups over furniture at exactly 8 in. The canvas is asked (Q5) so the visitor sees the rule stated.

### 4. Nails reuse `nailMarks`

`nailMarks(frame, hanger)` gives points in the same inches, x across from the frame's centre because the frame is centred on 0. `HungNail` is `{ ring, height: point.y, across: point.x }`. `noNail` is `hangerProblem(frame, hanger)`, except that two D-rings with a width that is not a positive number give `"no-width"` after the drop checks and before the inset ones, the order the approved canvas uses: `hangerProblem` compares the inset with `rect.w / 2` and cannot tell a missing width from a narrow one.

- Alternative: add `"no-width"` to `NoNail` in `gallery.ts`. Rejected. G1 always knows each frame's width, and widening its exported union touches G1's state and messages for nothing.

### 5. The checks, in order

`whyNoHang` checks with `Number.isFinite`:

1. `"height"`: not a finite number above 0.
2. `"furniture"`: an above spot whose furniture is not a finite number above 0.
3. `"floor"`: the bottom is below 0 by more than `EPSILON`. Only the wall spot can do this, for a frame over 114 in.
4. `"ceiling"`: the ceiling is not finite, or the top is above it by more than `EPSILON`. A frame whose top touches the ceiling gets an answer with `clear: 0` and `tight: true`.

`tight` is `clear < CEILING_CLEAR − EPSILON`, so a top exactly 6 in below the ceiling is not tight. That matches T12's ceiling margin, where a top at 90 in under 96 is allowed.

### 6. The ceiling does not move the 57 in line

Some guides raise art a little under tall ceilings. The engine keeps 57 in on every ceiling: it is the site's one centre line, used by F1, F2, G1 and G2. The ceiling only gives `clear` and `tight`, and the room the drawing shows. The canvas is asked (Q2) whether a 60 in option is worth a control.

### 7. Rules from sources, checked once

`verification.md` records, with today's date and each URL:

- the 57 in centre line, at two or more sources (gallery or museum practice, a framing retailer, a design guide);
- 8 to 10 in between furniture and the frame's bottom, at two or more sources;
- the back of a three-seat sofa at about 34 in, at two or more retailers;
- 8 ft as the usual ceiling, and 9 and 10 ft as common taller ones, at one or more sources.

A rule that fails is changed with `/opsx:update` before any code. `HANGING_CHECK` holds the date and the sources (spec: the check record), as `IDEAS_CHECK` does. The 48 in headboard was checked in T12 and is not checked again.

### 8. A refused frame keeps its place

The canvas draws a frame refused by the floor or the ceiling as a dashed ghost, and says "Its bottom would be 1 in below the floor" or "Its top would be at 98 in". So `hangPlace` gives the frame's `Rect` whenever the height and the furniture are good, whatever the floor and the ceiling say. `hangFrame` and `whyNoHang` build on it, so the placement is written once.

- Alternative: `hangFrame` returns an answer with a `problem` field. Rejected. A refused frame has no nail and no room under the ceiling, and every caller would have to check the field before reading them.

### 9. Canvas answers

The G3 canvas (https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP, version 1796496888-c8c6) was approved on 2026-12-05 with option A on Q1–Q10. Q2 A, Q3 A and Q5 A keep the engine's rules: 57 in fixed, 8 in fixed, the furniture rule always wins above furniture. Three things reach the engine:

- The D-rings' messages come in the canvas widget's order: drop, then width, then inset (decision 4).
- A refused frame is drawn as a ghost with its numbers (decision 8).
- The copy says "Some galleries go up to 60 in", so the engine holds `CENTRE_RANGE` (57 to 60 in) beside `ABOVE_FURNITURE`, and `verification.md` checks the 60.

The rest is page work: the Sofa and Headboard chips, typed height and width with a where-to-measure drawing, the hook or D-rings switch, the true-scale v2 room drawing, the empty-drop default, copy for mirrors and groups, and the phone tabs (Where, Frame, Hanger, Ceiling). The canvas's sources line holds `[SOURCE n]` and `[DATE]` until `HANGING_CHECK` fills them.

### 10. No names in the engine

The engine holds no visitor-facing strings: no spot, ceiling or furniture names. The page change writes them from the canvas and runs `humanizer:humanizer` over them. So phase 1 has no humanizer step.

## Risks / Trade-offs

- [The 57 in rule is a gallery convention, not a measurement. Some guides say 57 to 60 in.] → One value, checked at sources and stated in the copy. A 60 in option is canvas Q2.
- [Furniture heights vary: sofa backs run about 30 to 38 in, headboards 40 to 60 in.] → The engine takes any height. The page offers the two the site already uses as starting points.
- [A wire stretches when the frame hangs, so the measured drop is short.] → Copy work: measure the drop with the wire pulled up tight. The engine uses the drop it is given.
- [A visitor enters the frame size (16x20) instead of the outside height (22 in).] → Canvas Q6 decides whether frame size chips fill in the outside height. The engine takes an outside height either way.
- [Two D-rings need the width, which one hook does not.] → `"no-width"` lets the page ask for it only when D-rings are picked.

## Migration Plan

None. Nothing on the site uses the new exports until the page change.

## Open Questions

None. The canvas answered the designer prompt's questions (decision 9), and its engine answers are folded in.
