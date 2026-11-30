# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/frames.ts`: the 19-size catalog (`CATALOG`, `findFrame`) with 8.5x11 to 27x40, and its check record `CHECK`.
- `packages/sizes/src/screen.ts` (T3): `ACTUAL_SIZES` holds A4 and A3 from their millimetre sizes; `fromMm`, `MM_PER_INCH`, `writeActual`.
- `packages/sizes/src/poster.ts` (T6): F6's ten `POSTERS` and `A_FRAMES` (A2, A1).
- `packages/sizes/src/scene.ts` (T2): `wallScene` hangs one frame and an optional second one beside `REFERENCES` (sofa, person, door) on a 96 in wall; `SOFA`, `ABOVE_SOFA`, `CENTRE_LINE`.
- `apps/web/src/components/ui/size-compare.tsx`: F1's "All sizes" view draws any list of sizes from one bottom-left corner at one scale, with its own label layout. A nested overlay of two or three sizes needs no engine code; it reuses this component in the page change.
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so a new file there is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number P1's widget and its chart table print (inches, cm, pixels, how much bigger) comes from the engine, tested in Node.
- A size held in two places has one value: P1's list is built from the records that already hold its sizes.
- The canvas's wall view (Q2 A) has its numbers: one to three posters on the wall scene at true scale.

**Non-Goals:**

- Changing F6's `POSTERS`, `CATALOG`, `METRIC_FRAMES` or `wallScene`. Each would edit existing tests or change F1, F2, F4, F5 or F6.
- Frames for posters. That is F6; P1's table never maps a poster to a frame.
- Poster board and tri-fold sizes (P2, T10), canvas sizes (C1, T20), DPI checking of an upload (Q2, T18).
- The widget's selection rules (at most three picks, what a fourth tap does, the default picks). Those are page state in `apps/web`, as F6's `state.ts` holds its own; the canvas settled them (see "Canvas answers").
- A custom size field. The canvas has none (Q6 A).

## Decisions

### 1. A module in `packages/sizes`: `poster-sizes.ts`

`packages/sizes/src/poster-sizes.ts`, exported from `index.ts` with a requirement citation on each export.

- Alternative: add the chart list to `poster.ts`. Rejected: `poster.ts` is F6's picker, with its own list, order and use lines; one file per page's data keeps each requirement's code in one place, as `screen.ts` (F3) and `mockup.ts` (F7) do.

### 2. The shapes

```ts
interface ChartPoster extends Size {
  id: string; // "24x36", "A2", "8.5x11"
  group: PosterGroup; // "us" | "a-series", reused from poster.ts
  use: string; // "The standard large poster"
}
const POSTER_CHART: readonly ChartPoster[]; // upright, the chart's order
const POSTER_CHECK: { date: string; sources: readonly { name: string; url: string }[] };

function pixelSize(size: Size, dpi: number): Size | undefined; // whole pixels; undefined: not positive

type Hung<T extends Size> = T & { rect: Rect }; // Rect from scene.ts: inches, x from the centre line, y above the floor
function posterScene<T extends Size>(
  posters: readonly T[],
  reference: ReferenceId,
): Hung<T>[] | undefined; // 1–3, largest first

type Compared<T extends Size> = T & { times: number; wider: number; taller: number };
function comparePosters<T extends Size>(posters: readonly T[]): Compared<T>[] | undefined; // 2–3, smallest first
```

- `posterScene` and `comparePosters` take any `Size`, so a chart poster passes as it is and keeps its `id` (they spread their input). The page turns a poster to landscape (`{ w: h, h: w }`) before the call, as F6 does.
- `pixelSize` takes any size and resolution. It is not poster-specific; Q1 (pixels to inches) and Q2 (DPI checker) can import it later. It lives in `poster-sizes.ts` until a second caller exists (then it moves to `units.ts`).

### 3. The list is built from existing records

- 8.5x11 to 27x40 come from `findFrame`, so their width and height are the catalog's. Only the use line is P1's.
- A4 and A3 come from `ACTUAL_SIZES`, A2 and A1 from `A_FRAMES`. A0 is `fromMm("A0", 841, 1189)`.
- 24x30, 30x40 and 36x48 are the literal sizes; the spec says none is a catalog size, so a later catalog change (BL-119) shows up as a failing test, not a silent second value.
- Each lookup throws at import when a size is missing, as `poster.ts` does, so a catalog edit cannot leave the chart short.

### 4. Pixels: round half up, per side

`Math.round(length × dpi)` on each side. This gives the values print guides publish (A4 at 300 DPI is 2480 × 3508; A0 is 9933 × 14043). Rejected: `Math.floor`, which gives 3507 for A4's height, one pixel short of the published figure.

### 5. The scene reuses the wall scene's rule, not its function

`posterScene` hangs each poster with `REFERENCES[reference].frameX`, `ABOVE_SOFA`, `SOFA.back` and `CENTRE_LINE`, with no moulding (a poster is drawn unframed). The rule is three lines, so it is repeated with the constants rather than widening `wallScene`'s contract (its second frame is a "ghost" with its own meaning on F1, and its tests are F1's).

- Alternative: call `wallScene({ frame, ghost, moulding: 0 })` twice for three posters. Rejected: it returns frame/art/ghost shapes the poster scene does not need, and a third poster has no slot.
- Fit: the tallest chart size is 36x48 portrait (48 in). Above the sofa it spans 42 to 90 in; A0 spans 42 to 88.8 in. Beside a person or a door the tallest spans 33 to 81 in. The widest, 48 in landscape, centred 10 in right of the centre line (the person), spans −14 to 34 in, clear of the person's box (−56.6 to −35.4 in); beside the door (14 in right) it spans −10 to 38 in, clear of the door's −64.5 to −29.5 in. The spec's fit scenario runs every pair.

### 6. Comparison numbers

Refuse a portrait size mixed with a landscape one (a square goes with either): the page turns every pick together (Q8 A), and a mixed pair would read as the same poster "wider" and "shorter". Sort by area, smallest first; `times = round1(area / smallest area)`; `wider = w − smallest.w`, `taller = h − smallest.h`, unrounded (the page writes them with `inEighths` or `toCm`). The smallest one is in the list at 1 times, so the page can draw a row for each poster from one array.

- Alternative: compare each to the largest ("18x24 is half of 24x36"). Rejected: "how big is a poster" visitors start from a small size they know; "2 times 18x24" reads as a step up. The canvas can still word it either way from these numbers.

### 7. Check record

`POSTER_CHECK` mirrors `CHECK` in `frames.ts`: the date of this change's `verification.md` check and its sources (two or more US poster print retailers, and ISO 216 for the A-series). A separate record because the chart's list is checked on its own date, against poster printers rather than frame shops.

## Canvas answers

The P1 canvas (https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC, version 1796062247-b830) was approved on 2026-11-30.

- Q1 C: 16 sizes, the 14 drafted plus 24x30 ("Large art posters") and 30x40 ("Extra-large wall posters"). Both are literal sizes (decision 3). 30x40 above the sofa tops out at 82 in; the fit numbers in decision 5 do not change.
- Q2 A: one wall at true scale beside a sofa, a person or a door, every pick on one centre line, outlines on top of each other (`posterScene`).
- Q3 A: one to three picks; a fourth tap takes off the oldest pick and says so; the last pick stays and says why. Page state.
- Q4 A: opens on 18x24 and 24x36, portrait, above the sofa. Page state.
- Q5 A: one pixel column at 300 DPI, plus one sentence on 150 DPI.
- Q6 A: no custom size.
- Q7 A: one table, US rows then A-series: size, inches, cm, pixels at 300 DPI, use.
- Q8 A: portrait by default; a switch turns every pick. A-series keep their names and swap the mm.
- Q9 A: one line per pick under the drawing, with area, width and height.
- Q10 A: the draft use lines, as drawn.
- Centimetres drop a trailing .0, as on F6: A4 is 21 × 29.7 cm. The engine's centimetre form (`writeSize`) already writes it so; the spec now pins that form for the A-series, and inches as `writeActual` writes them (8.3 × 11.7 in).

For the page change (wording the canvas settled; the engine gives the numbers, the page words them):

- Comparison base is the smallest pick by area. The multiple is written to one decimal with a trailing .0 dropped ("2 times"); a multiple that rounds to 1 says "almost the same area as" (8.5x11 and A4).
- Width and height differences are written to ⅛ in (`inEighths`) or 0.1 cm. A negative one says "narrower" or "shorter"; zero says "the same width" or "the same height". "about" leads the pair when either side was rounded (A2: "about 1½ in wider, ⅝ in taller"; 18x24 and 24x36: no "about").
- Wall line under the comparison, largest first, one decimal: above the sofa "every bottom edge is 42 in from the floor. Tops: 24x36 at 78 in, 18x24 at 66 in"; beside a person or a door "every centre is 57 in from the floor. 24x36 runs from 39 in to 75 in, …".
- Pick order is kept for the fourth-tap rule; the list and the drawing sort by area. The drawing fills by size rank (smallest tape, then tape-soft, then paper) and outlines by rank (solid, dashed, dotted), every outline drawn again on top so near twins stay visible; labels sit right of the stack at each top edge, at least 16 px apart.
- Reference positions copy `ScalePreview` (1 in = 3.5 units, floor at 352); below 520 px the stage is 4:3 and crops the empty wall at the sides.
- Chips show the size name with whole cm (or mm for A-series) under it, US first; on a phone they scroll in one row.
- The chart keeps both an Inches and a Centimetres column whatever the switch shows. Source line: common US poster printers, ISO 216 for A-series, last checked (from `POSTER_CHECK`).
- Poster board sizes and the DPI checker links stay hidden until those pages are live.

## Risks / Trade-offs

- [The draft list fails the retail check (24x30, 30x40, 36x48 or A0 rarely sold as posters)] → `verification.md` decides before any code; a failing size is dropped with `/opsx:update`, and the description's named sizes (11x17, 18x24, 24x36, 27x40, A-series) are all catalog or ISO sizes already.
- [Two lists of poster sizes (F6's and P1's) drift] → shared sizes are built from one record (decision 3) and a scenario pins them; the use lines differ on purpose (no repeated table text between siblings).
- [Pixels shown as print-ready to a visitor who has a smaller file] → the page's copy links to the DPI checker (Q2) once it is live; the engine only converts.

## Migration Plan

None: new exports only. Nothing in `apps/web` imports them until the page change.
