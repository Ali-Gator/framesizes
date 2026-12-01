# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/frames.ts`: the 19-size catalog (`CATALOG`, `findFrame`), which holds 20x30.
- `packages/sizes/src/poster-sizes.ts` (T9): P1's `POSTER_CHART` (holds 30x40), `POSTER_CHECK` (the shape this change's check record copies) and `pixelSize`.
- `packages/sizes/src/units.ts`: `toCm`, `writeSize` for the written forms.
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so a new file there is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number P2's widget and its chart table print (board sizes, panels, folded size, sheets per panel, print scale) comes from the engine, tested in Node.
- A size held in two places has one value.
- The printable layout grid the SEO description promises has its math: sheet positions and a one-page print scale.

**Non-Goals:**

- Drawing the grid. Grid lines, labels, the title strip's text and the print stylesheet are UI in the page change. The engine gives rectangles in inches; the page draws them.
- A wall scene or other true-scale reference for boards. A tri-fold stands on a table, not on a wall, and `REFERENCES` has no table; the Letter sheets on the board are the scale reference (canvas Q5).
- A custom board size, a full-size tiled print, sheet sizes other than Letter on the page (the engine takes any sheet size; which ones the page offers is canvas Q6).
- Changing `CATALOG`, `POSTER_CHART` or their tests.

## Decisions

### 1. A module in `packages/sizes`: `poster-board.ts`

`packages/sizes/src/poster-board.ts`, exported from `index.ts` with a requirement citation on each export, one file per page's data as `poster-sizes.ts` (P1) and `mockup.ts` (F7) do.

### 2. The shapes

```ts
type BoardKind = "poster" | "foam" | "tri-fold";
interface Board extends Size {
  id: string; // "22x28", "36x48" (tri-fold: height first, as sold)
  kind: BoardKind;
  use: string;
}
const POSTER_BOARDS: readonly Board[]; // the chart's order
const BOARD_CHECK: { date: string; sources: readonly { name: string; url: string }[] };

interface Panel {
  x: number;
  w: number;
  h: number;
} // x from the board's left edge
function boardPanels(board: Size & { kind?: BoardKind }): Panel[]; // 3 for a tri-fold, else 1
function foldedSize(board: Board): Size | undefined; // tri-fold only

interface Sheet {
  x: number;
  y: number;
  w: number;
  h: number;
} // from the board's top-left
interface LayoutOptions {
  sheet?: Size;
  margin?: number;
  gap?: number;
  title?: number;
}
const LAYOUT_DEFAULTS: { sheet: { w: 8.5; h: 11 }; margin: 0.5; gap: 0.5; title: 4 };
function boardLayout(
  board,
  options?,
): { panels: { panel: Panel; sheets: Sheet[] }[]; count: number } | undefined;

function printScale(
  board: Size,
): { n: number; page: "portrait" | "landscape"; drawn: Size } | undefined;
```

- `kind` drives the panels, not the id: a flat board with a wide aspect is still one panel.
- Rectangles are in inches with y down from the top edge, the way a page draws a board (unlike `scene.ts`, whose y runs up from the floor: a wall has a floor, a board does not).

### 3. The board list

Six boards, built from existing records where they exist: `findFrame("20x30")` and `POSTER_CHART`'s 30x40 entry, so the same size never has two values. 22x28, 14x22 and the two tri-folds are literals. A tri-fold literal is written open (`w` the open width) with `id` height first: `{ id: "36x48", w: 48, h: 36 }`.

- Alternative: store tri-folds upright (`w: 36, h: 48`) to follow "portrait first". Rejected: a tri-fold is never stood on its side; its panels split the width; and stored open, `writeSize` gives the open size directly. How the page names it is canvas Q3.
- The mini tri-fold (14x22 open) is left out: with a ½ in margin a Letter sheet fits none of its 5½ in side panels and only one on its centre panel without a title strip (canvas Q1 B adds it).

### 4. Panels and folds

A tri-fold's panels are `w/4`, `w/2`, `w/4`; fold lines at `w/4` and `3w/4`; folded `w/2 × h`. This matches the closed widths retailers list (24 in for 36x48, 20 in for 28x40) and the Royal Brites 10 · 20 · 10 split. Brands differ (Flipside 12¾ · 22½ · 12¾ on 36x48, 10½ · 19 · 10½ on 28x40); the engine keeps one rule and `verification.md` records the spread for the page's one-sentence note.

### 5. The layout grid

Per panel: the area is the panel minus the margin on each side; on the centre panel (a flat board's only panel) its top is `title + margin` instead of `margin`. For both sheet orientations, `cols = floor((areaW + gap) / (sheetW + gap))`, `rows` likewise; keep the orientation with the larger `cols × rows`, portrait on a tie. The block is centred across the panel's area and starts at its top. Sheets are listed row by row, left to right.

- Top-aligned, not centred down the panel: the space left goes to the bottom, where a board is usually blank, and the first row sits at the same height on every panel.
- The defaults (½ in margin and gap, 4 in title strip) were chosen so a Letter sheet fits the 28x40's 10 in side panels (a 1 in margin fits none) and the 22x28 holds four sheets under a title (a 6 in strip leaves two). The canvas may change them (Q4); the counts in the spec follow.

### 6. The print scale

Letter page, ½ in margin: printable 7.5 × 10 in portrait, 10 × 7.5 in landscape. For each, `n = ceil(max(w / pw, h / ph))`; keep the smaller n, portrait on a tie; `drawn = w / n × h / n`. A whole-number scale lets the page print "1 in on this page = n in on the board" and a ruler reads it. Floating error is guarded by rounding the ratio to 9 decimals before `ceil` (30x40 is exactly 1:4).

### 7. The check record

`BOARD_CHECK` has `POSTER_CHECK`'s shape: a date and named retail sources with URLs, filled from `verification.md` (task 1.2).

### 8. Guards

`boardLayout` and `printScale` return `undefined` for a non-positive or non-finite board length, sheet length, margin or gap, and a negative or non-finite title strip; a 0 title strip is valid. A sheet too large for a panel is not an error: that panel holds no sheets.

## Risks / Trade-offs

- Brands' panel widths differ by up to about an inch, so a printed layout can be off by that much on some boards. Mitigation: the page names the rule and the spread, and the margin absorbs most of it (sheets sit ½ in or more from a fold).
- The default margin, gap and title strip are design choices, not standards. Mitigation: they are options, and canvas Q4 settles them before apply.
- 22x28 is the guide's draft "standard". Mitigation: task 1.2 checks it at retail; a failing board is dropped with `/opsx:update` before code.

## Open Questions

The canvas answers these (designer prompt, "Open product questions"); recommended options are what this change specifies:

- Q1 board list (six boards; B adds the 14x22 mini tri-fold; C adds 24x36 and 16x20 foam board).
- Q3 how a tri-fold is written (`36x48 tri-fold`, open 48 × 36 in, folded 24 × 36 in).
- Q4 margin, gap and title strip (½, ½, 4 in).
- Q5 scale reference (the Letter sheets; B a person beside a table).
- Q6 sheet sizes (Letter only; B adds 4x6 photos).
- Q7 print (one Letter page at 1:n; B adds a full-size tiled print).
