# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/frames.ts`: the 19-size catalog (`findFrame`), which holds 14 of the draft sizes.
- `packages/sizes/src/photo-prints.ts`, `art-prints.ts` and `poster-sizes.ts`: the records of 16x24; 9x12; and 24x30, 30x40 and 36x48.
- `packages/sizes/src/poster-sizes.ts`: `posterScene(posters, reference)` hangs one to three unframed sizes by the wall scene's rule and does not check the ceiling; `pixelSize(size, dpi)`.
- `packages/sizes/src/scene.ts`: `WALL_HEIGHT` (96), `SOFA.back` (34) and `ABOVE_SOFA` (8), so 54 in of wall above the sofa; `CENTRE_LINE` (57), so a piece up to 78 in tall fits beside a person or a door.
- `packages/sizes/src/screen.ts`: `fromMm` and `oneDecimal`.
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so the new file is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number C1's widget and tables print comes from the engine, tested in Node.
- A size held in another list has one value.
- The depth selector changes a number, not only a label.
- A canvas that would go through the ceiling is caught by the engine, not by eye.

**Non-Goals:**

- Comparing canvases. That is P1 (`comparePosters`).
- Naming a frame. F6 covers a canvas framed at its own size; the page can call `findFrame`.
- A nearest US size for a French format. The approved canvas does without it (Q5 A).
- Mirrored or solid edges, which need no extra picture. Copy only.
- Drawing the depth. The wall scene is seen from the front, where a canvas's depth does not show. The page draws it as an edge detail from the depth value (Q3 A).
- A typed custom size. The approved canvas has none (Q11 A).
- Changing any existing list, `wallScene` or `posterScene`.
- Page state, settled by the canvas: which size, tab, depth and reference the widget opens on, the orientation the visitor wants on each tab, and what the address holds.

## Decisions

### 1. A module in `packages/sizes`: `canvas.ts`

Exported from `index.ts` with a requirement citation on each export, as `art-prints.ts` is.

- Alternative: add the sizes to `POSTER_CHART`. Rejected: a different list, checked against other sellers, and P1's page shows its whole chart.

### 2. The shapes

```ts
type CanvasGroup = "small" | "medium" | "large" | "square" | "panoramic";
type CanvasSold = "both" | "prints";
interface CanvasSize extends Size {
  id: string; // "16x20"
  group: CanvasGroup;
  sold: CanvasSold;
  common: boolean;
}
const CANVAS_GROUPS: readonly { id: CanvasGroup; label: string; use: string }[];
const CANVAS_SIZES: readonly CanvasSize[]; // upright, the list's order
const CANVAS_CHECK: {
  date: string;
  sources: readonly { name: string; url: string; sells: "prints" | "blank" }[];
};

type FrenchSeries = "F" | "P" | "M";
interface FrenchFormat extends Size {
  id: string; // "10F"
  number: number;
  series: FrenchSeries;
}
const FRENCH_SERIES: readonly {
  id: FrenchSeries;
  label: string;
  french: string;
  use: string;
  orientation: "portrait" | "landscape";
}[];
const FRENCH_FORMATS: readonly FrenchFormat[]; // upright; Figure, then Landscape, then Marine

const CANVAS_DEPTHS: readonly { depth: number; wrap: number; use: string }[]; // wrap: extra per side

function wrapFile(front: Size, depth: number): { side: number; file: Size } | undefined;
function canvasOnWall(
  size: Size,
  reference: ReferenceId,
): { rect: Rect; clears: boolean } | undefined;
function shownCanvas(
  size: Size,
  wanted: "portrait" | "landscape",
  reference: ReferenceId,
): { orientation: "portrait" | "landscape"; tooTall: boolean; rect: Rect } | undefined;
```

- Use lines live on the group and the series, not on 86 sizes, as PH2's do.
- One list with a `sold` field, not a list for prints and one for painting: 25 of the 26 sizes are in both, and "painting canvas sizes" and "sizes for canvas prints" are both C1 keys. No size is for painting only, so there is no such value.

### 3. The list is built from existing records

- From `findFrame`: 5x7, 8x10, 11x14, 12x16, 16x20, 18x24, 20x24, 20x30, 24x36, 8x8, 10x10, 12x12, 16x16, 20x20.
- From `PHOTO_PRINTS`: 16x24. From `ART_PRINTS`: 9x12. From `POSTER_CHART`: 24x30, 30x40, 36x48.
- Literal: 40x60, 24x24, 30x30, 36x36, 10x20, 12x24, 12x36.
- One lookup over the four lists by id, throwing at import when a literal-free id is missing. None of those modules imports `canvas.ts`, so there is no cycle.
- The list was checked before code (`verification.md`). `sold` and `common` come from the same check: a size is sold for prints when two US canvas print sellers list it, for painting when two US sellers of blank stretched canvas do, and it is dropped when neither holds. A shop that makes any size to order does not count: its page for a size does not show the size is standard. That keeps 16x24 prints only.

### 4. French formats from one compact table

20 rows of `[number, long, figure, landscape, marine]` in centimetres, expanded into 60 records with `fromMm` (centimetres × 10). The long side is written once per number, so the three series cannot drift apart.

- Stored upright like every other list. `orientation` on the series says how the page shows it at first.
- The page writes centimetres with `writeSize(size, "cm")`, which gives whole numbers for all 60, and inches with `oneDecimal`, since `writeSize`'s inch form prints the raw float.
- The labels are English, with the French name beside them, because "landscape" is also the site's word for a turned size. The page should write "Landscape (Paysage)" for the series.
- Wikipedia's and ArtMajeur's tables agree on all 60 values (read 2026-12-30), but one may be a copy of the other, so task 1.3 checked Encadrement Paris (all 60 agree) and Couleurs Leroux (1 to 120; one typo, its 10M) too.

### 5. The wrap rule

The extra per side is a value on each depth: 1 in for ¾ in, 2 in for 1½ in. WHCC, Lumaprints and Simply Color state 2 in at 1½ in; Lumaprints and Printkeg state 1 in at ¾ in and CanvasPop about 1 in (read 2026-12-31). The draft rule, depth plus ½ in, gives 1¼ in at ¾ in, which no printer states. Printers differ: Bay Photo asks for 1⅜ in and Simply Color for 1½ in at ¾ in. So the page says "many printers ask for" and tells the visitor to check their printer's template.

- `wrapFile` looks the depth up in `CANVAS_DEPTHS`, so a depth that is not offered, not positive or not a number gets `undefined` with no guard of its own.
- Alternative: keep the formula. Rejected: it is wrong for one of the two depths.
- Alternative: no file size, only the depth's use line. Rejected: the selector would change no number.
- The approved canvas had no file for a painting-only size. No size is one, so there is no such rule.

### 6. The ceiling check wraps `posterScene`

`canvasOnWall` calls `posterScene([size], reference)`, takes its one `rect` and sets `clears` when `rect.y + rect.h <= WALL_HEIGHT`. The rectangle comes back either way, so `shownCanvas` (decision 7) can decide what to show.

- `posterScene` already refuses a size that is not positive, so `canvasOnWall` needs no guard of its own.
- Alternative: move the check into `posterScene`. Rejected: P1's charted posters always fit, and its scenarios would change.
- Computed 2026-12-30 with the engine: of 26 + 60 sizes in both orientations beside three references, only the ten named in the spec fail, all upright above the sofa, and nothing overlaps the person or the door.

### 7. The orientation to show is worked out, never stored

`shownCanvas(size, wanted, reference)` sorts the sides, asks `canvasOnWall` about the upright canvas and sets `tooTall` when it does not clear. It shows the canvas on its side when `tooTall`, else as wanted, and returns the shown rectangle.

- The page keeps only `wanted`. Two texts come from the pair: `tooTall` with `wanted` upright is "so it is shown on its side"; `tooTall` with `wanted` sideways is only "is too tall above a sofa upright". `tooTall` also turns Portrait off.
- A listed square returns `wanted` as it came; both ways are the same rectangle, and the page turns its switch off.
- Alternative: let the page combine two `canvasOnWall` calls. Rejected: the rule would live in a component, where only a browser test sees it.

### 8. Check record

`CANVAS_CHECK` mirrors `ART_CHECK`, with one more field: each source says whether it sells prints or blank canvas, because the page makes a claim about each.

## Risks / Trade-offs

- [The approved canvas draws the draft: 9x12 painting only, 40x60 prints only, 1¼ in at ¾ in] → the page change takes its sizes and files from the engine, and the proposal lists what differs. The SEO description names no size.
- ["1.5 inch" is a nominal depth: Blick lists an Art Alternatives gallery canvas at 1⅜ in and puts 1⅜ in bars on its Premier Belgian Linen] → recorded in `verification.md`; the page says depths are nominal.
- [A visitor's printer asks for more than 1 in at ¾ in] → the page tells them to check the printer's template.

## Migration Plan

None: new exports only. Nothing in `apps/web` imports them until the page change.
