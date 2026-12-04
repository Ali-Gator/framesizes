# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/gallery.ts` (T11): the `Stack` shape, `row` and `column` nesting, `GALLERY_GAP` (3 in) and `layoutTemplate(stack, gap, wall, furniture)`. It centres a group on the furniture, `ABOVE_SOFA` above it, and returns each frame's outside rectangle and the group's box. `null` for an unknown id.
- `packages/sizes/src/scene.ts`: `SOFA` (84 × 34), `ABOVE_SOFA` (8), `CENTRE_LINE` (57), `WALL_HEIGHT` (96), `Rect`.
- `packages/sizes/src/wall.ts`: `KNOWN_THINGS`, whose bed default is 60 in; `Wall`.
- `packages/sizes/src/frames.ts`: `findFrame`, `MOULDING` (1 in).
- `packages/sizes/src/poster-board.ts` (T10): `BOARD_CHECK`, the shape this change's check record copies.
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so a new file there is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number G2's widget and its idea pictures print comes from the engine, tested in Node: piece sizes, group sizes, shares, heights, the stair slope.
- A size held in two places has one value: the sofa, the bed, the gap, the hanging gap, the centre line, the ceiling, every frame.
- The SEO description's promise, "layout templates that fit", has one stated rule per room.

**Non-Goals:**

- Drawing. Sofa, bed, TV and stair silhouettes, the room picture and the idea cards are UI in the page change. The engine gives rectangles and lines in inches.
- Changing G1. `TEMPLATES`, `layoutTemplate`, G1's state and its tests stay as they are. G1 writing the two-thirds rule twice becomes a backlog item (task 6.3).
- Dragging, nail marks and a photo of the visitor's wall in G2. G1 does those; the canvas decides whether G2 hands an idea over to G1 (designer prompt, Q4).
- Rooms beyond the four the SEO description names. Dining room, hallway and kitchen are a canvas question (Q1); adding one later is a list entry.
- Round mirrors and other non-rectangular pieces ("mirror gallery wall" is a copy question, Q8).

## Decisions

### 1. A module in `packages/sizes`: `gallery-ideas.ts`

`packages/sizes/src/gallery-ideas.ts`, exported from `index.ts` with a requirement citation on each export. It follows the one-file-per-page pattern of `poster-sizes.ts` (P1) and `poster-board.ts` (P2). It imports from `gallery.ts` and does not edit it.

### 2. The shapes

```ts
type RoomId = "living-room" | "bedroom" | "tv-wall" | "staircase";
interface RoomSize {
  id: string; // "loveseat", "sofa", "large-sofa", "full", "queen", "king", "55", "65", "75", "12", "14", "16"
  name: string; // "Loveseat", "Queen bed", "65 in TV", "14 steps"
  value: number; // inches wide (sofa, bed), inches diagonal (TV), steps (staircase)
}
interface IdeaTemplate {
  id: string; // "row-of-three", "grid-of-six", "one-big-two-each-side", "grid-of-nine",
  //             "tv-two-each-side", "tv-row-above", "climbing-row-of-four", "climbing-row-of-five", "climbing-pairs"
  name: string;
  steps: readonly Stack[]; // smallest first
}
interface Room {
  id: RoomId;
  name: string; // "Living room", "Bedroom", "TV wall", "Staircase"
  sizes: readonly RoomSize[];
  defaultSize: string;
  templates: readonly IdeaTemplate[];
}
const ROOMS: readonly Room[];

interface Idea {
  template: string;
  name: string;
  step: number; // index into the template's steps
  frames: { id: string; rect: Rect }[];
  box: Rect;
  share: number | null; // box.w / the piece's width (run on stairs); null beside a TV
}
interface RoomIdeas {
  piece: Rect | null; // sofa, bed (to the headboard's top) or TV; null on stairs
  stairs: { steps: number; rise: number; run: number } | null;
  ideas: Idea[]; // offered templates only, in the room's order
}
function tvSize(diagonal: number): Size;
function roomIdeas(room: string, size: string): RoomIdeas | null;
const IDEAS_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
```

`roomIdeas` takes plain strings, so a URL value goes straight in and an unknown one gives `null` (spec: "An unknown room or size gives no ideas").

### 3. Steps are whole stacks, not a size ladder

A template's steps are listed as complete `Stack`s built with small local helpers (`rowOf(n, id)`, `gridOf(rows, cols, id)`, `oneBig(small, big)`, `pairs(n, id)`). This is plainer than one shape with a size slot. It also handles "One big, two on each side", whose big and small sizes change together (12x16 with 5x7, 18x24 with 8x10, 24x36 with 11x14) so that each side column's height matches the big frame. Every id is a catalog id. A test lays out every step, and `layoutTemplate` returns `null` for an unknown id.

### 4. The fit rule is one function over a width, a bottom and a height limit

```ts
const FIT = { target: 2 / 3, min: 1 / 2, max: 3 / 4 } as const;
const CEILING_CLEAR = 6;
const HEADBOARD = 48;
const TV_CENTRE = 42;
const STAIR = { rise: 7, run: 11 } as const;
```

`fitStep(steps, width, bottom | null)` measures each step and keeps those inside `[min, max] × width`. When `bottom` is given it also keeps only those with `bottom + h ≤ WALL_HEIGHT − CEILING_CLEAR`. It returns the step closest to `target × width`, the narrower on a tie, or `null`. Comparisons use the engine's `EPSILON`.

- Alternative: pick the step closest to two-thirds first, then reject it if it falls outside the band. Rejected. Over the 55 in TV it rejects the row above outright (36 in is just over three-quarters of 47.94), although the 27 in step fits.
- The band and the 6 in ceiling clearance are new numbers. G1 has no ceiling margin: it only warns once a frame passes the ceiling. Six inches keeps a 47 in grid of six over the 84 in sofa (top at 89 in) and drops a grid of nine over a bed (top at 98 in). Both are stated in the spec, so a canvas change is an `/opsx:update`.

### 5. Pieces and coordinates

Sofa, bed and TV are centred across at 0, like `scene.ts`'s references. The pieces are:

- sofa: `{ x: −w/2, y: 0, w, h: SOFA.back }` for every sofa width;
- bed: `{ x: −w/2, y: 0, w, h: HEADBOARD }`;
- TV: `{ x: −w/2, y: TV_CENTRE − h/2, ...tvSize(d) }`.

The row of three and the bedroom and living-room templates call `layoutTemplate` with the piece as the furniture. The wall it gets is a fixed `IDEA_WALL` (144 × 96, every edge known), which `layoutTemplate` only uses when there is no furniture.

A staircase is measured across from the foot of the flight, at the face of the first riser. Step k's nosing is at (`(k − 1) × 11`, `k × 7`), so the nosing line is `y = 7 + 7x / 11`. It has no `piece`; `stairs` carries the numbers the page needs to draw it.

### 6. Beside a TV and on stairs, items are laid out one by one and shifted

Neither layout is a `layoutTemplate` group over furniture, so both reuse it per item. Each column (TV) or each top-level item of the row (stairs) is laid out on its own with `furniture: null`, which gives its frames and box. It is then shifted into place:

- TV: the left column's box right edge at `tv.x − GALLERY_GAP`, the right column's left edge at `tv.x + tv.w + GALLERY_GAP`, both box centres at `TV_CENTRE`.
- Stairs: items left to right with `GALLERY_GAP` between boxes, the row centred on `run / 2`. Each item is moved up so its box centre is `CENTRE_LINE` above the nosing line at its centre x.

The idea's `box` is the box around all frames. Nothing in `gallery.ts` is exported for this.

- Alternative for the TV: put the TV in a `Stack` as a pseudo-frame, as the big piece of "One big, two on each side". Rejected, because it widens G1's exported `Stack` type for one caller.

### 7. Sizes from the code and from retail, checked once

- TV width and height are computed from the diagonal at 16:9, not stored. The engine gives the screen. A set's body is up to about an inch bigger, and `verification.md` records one retail spec sheet per size.
- The stair step is 7 in high and 11 in deep: the common "7-11" stair, inside IRC R311.7.5 (riser at most 7¾ in, tread at least 10 in). `verification.md` records the code section and why 7/11 rather than the code limits.
- Sofa widths (60, 84, 96), mattress widths (54, 60, 76) and the 48 in headboard top are checked at two or more US retailers each. A size that fails is changed with `/opsx:update` before the code. The 84 and 60 in come from `SOFA.width` and the wall tool's bed default, never typed twice.
- `IDEAS_CHECK` holds the date and sources (spec: the check record), as `BOARD_CHECK` does.

### 8. Names are visitor-facing

Room, size and template names reach the page, so they get the humanizer pass when the code that adds them is committed. A rewording that changes the spec's strings goes to the user first.

## Risks / Trade-offs

- [Headboard heights vary, from about 40 to 60 in.] → One 48 in value, checked at retail and asked on the canvas (Q5). A taller headboard only makes fewer tall templates fit.
- [A loveseat and a queen bed are both 60 in, so their ideas look alike.] → Only the bottom differs (42 against 56 in). The grid of nine shows the difference. The canvas may pick other sizes (Q2).
- [The climbing row of four and the climbing pairs pick the same 18x24 step on every flight.] → Both are offered because they look different. A third stair shape is a canvas question.
- [On stairs the group has no ceiling check.] → A stairwell is open to the upper floor's ceiling. The canvas decides whether the drawing shows one.
- [A share of 50% or 75% sits on the band's edge.] → The band is inclusive and compared with `EPSILON`. The full bed's grid of nine, at exactly 50%, is offered.

## Migration Plan

None. Nothing on the site uses the new exports until the page change.

## Open Questions

None that change this change. The canvas questions are in `designer-prompt.md`. The answers that change an engine number are folded in with `/opsx:update` before `/opsx:apply`.
