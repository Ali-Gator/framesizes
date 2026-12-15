# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/frames.ts`: the 19-size catalog (`CATALOG`, `findFrame`; landscape ids such as `12x8` resolve too).
- `packages/sizes/src/photo-prints.ts` (T15): `PHOTO_PRINTS` with the literal 16x24, `PHOTO_CHECK`, and a private `shape()` that doubles half-inch sides.
- `packages/sizes/src/poster-sizes.ts` (T9): `POSTER_CHART` with the literals 24x30 and 30x40, and `pixelSize`.
- `packages/sizes/src/poster-board.ts` (T10): `POSTER_BOARDS` with the literal 22x28.
- `packages/sizes/src/screen.ts`, `poster.ts`, `measure.ts`: `fromMm`, `ACTUAL_SIZES` (A4, A3), `A_FRAMES` (A2, A1), `METRIC_FRAMES` (the A4 and A3 frames F4 matches), `oneDecimal` / `writeActual` for A-series lengths.
- `packages/sizes/src/mockup.ts`: `cutOf(art, opening)` (exported in T15) and the `Art` type.
- `packages/sizes/src/poster.ts` (T6): `posterFrames(size)`, whose `matted` list (pre-cut frames plus catalog frames leaving a 1–4 in border, smallest first, turned for a landscape size) and `customFrame` (the frame a 2 in mat needs, only when `matted` is empty) are exactly "frames with a mat". Its `bare` is `identifyFrame` on the size as a measured inside size, within ⅜ in (`MEASURE_TOLERANCE`): right for F4 and F6, wrong for "which frame takes this print". For 8x12 it answers the A4 frame, which is 11.7 in tall.
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so the new file is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number PH2's widget and table print (the fitting, close and least-cut sizes with their cuts, the ratio's name, inches, cm, pixels, the matching frames) comes from the engine, tested in Node.
- One cut rule for F7, PH1 and PH2: `cutOf`.
- A size held in another list has one value.

**Non-Goals:**

- The crop of a photo at a size. That is PH1 (`photoCrop`).
- Print quality: DPI of a file at each size, a verdict, "largest print at 300 DPI". That is Q2 (T18). The page states pixels at 300 DPI as a fact through `pixelSize`. If the canvas asks for "this file prints up to W × H in at 300 DPI" (designer prompt Q8 B), it is one division, added with `/opsx:update`.
- Parsing typed text such as `2:3` or `6000 x 4000`. The canvas decides the input (designer prompt Q2); with two number fields and shape chips the page passes two numbers. If it picks one text field, a reader joins this module with `/opsx:update`.
- Reading pixels from an uploaded file. Designer prompt Q2 C; the page would reuse F7's `use-artwork.ts`, no engine code.
- Panoramic sizes (1:2, 1:3). Designer prompt Q1 C.
- Changing `CATALOG`, `PHOTO_PRINTS`, `POSTERS`, `POSTER_CHART`, `POSTER_BOARDS`, `posterFrames` or `cutOf`.
- Which ratio the widget opens on, the chips, the empty state. Page state, settled by the canvas.

## Decisions

### 1. A module in `packages/sizes`: `art-prints.ts`

`packages/sizes/src/art-prints.ts`, exported from `index.ts` with a requirement citation on each export, as `photo-prints.ts` is.

- Alternative: add the sizes to `photo-prints.ts`. Rejected: PH1's list is photo labs' sizes, checked against labs; PH2's is art sellers' sizes, grouped by shape, checked against sellers.

### 2. The shapes

```ts
type ArtGroup = "2:3" | "3:4" | "4:5" | "11:14" | "5:7" | "iso" | "square" | "paper";
interface ArtPrint extends Size {
  id: string; // "8x12", "A4", "8.5x11"
  group: ArtGroup;
}
const ART_GROUPS: readonly { id: ArtGroup; label: string; use: string }[];
const ART_PRINTS: readonly ArtPrint[]; // upright, the list's order
const ART_CHECK: { date: string; sources: readonly { name: string; url: string }[] };

const ART_FIT = 0.005; // cut that still counts as no crop
const ART_CLOSE = 0.03;
const ART_LONGEST = 10; // long side ÷ short side beyond which an artwork gets no answer

interface ArtFit {
  print: ArtPrint;
  cut: number;
} // print turned to the artwork
interface ArtFits {
  fit: ArtFit[];
  close: ArtFit[];
  closest: ArtFit[];
}
function artFits(art: Art): ArtFits | undefined;
function ratioName(art: Art): string | undefined;

interface ArtFrames {
  own: (Size & { id: string }) | null; // turned like the print
  matted: readonly MattedFrame[]; // from posterFrames
  customFrame?: Size; // from posterFrames, only when matted is empty
}
function artFrames(print: ArtPrint): ArtFrames | undefined;
```

- Use lines live on the group, not on each size: 32 per-size lines would repeat each other inside a group, and sellers describe a file by its shape. The canvas can ask for per-size lines (designer prompt Q10 B).
- The group is the shape for seven groups. US paper holds two shapes (17:22, 11:17), so its label says what the sizes are, not a ratio. No `shape` field: PH1's `shape()` doubles half-inch sides and gives nonsense for A-series millimetres, and the group already names the shape.
- `artFits` returns all three lists in one call: the page needs the empty state ("nothing fits") decided by the same thresholds.
- `artFrames` takes an `ArtPrint` (with its `id`) so the own frame is found by name, not by a tolerance.

### 3. The list is built from existing records

- From `findFrame`: 4x6, 12x18, 20x30, 24x36, 12x16, 18x24, 8x10, 16x20, 11x14, 5x7, 8x8, 10x10, 12x12, 16x16, 20x20, 8.5x11, 11x17.
- From `PHOTO_PRINTS`: 16x24. From `POSTER_CHART`: 24x30, 30x40. From `POSTER_BOARDS`: 22x28.
- From `ACTUAL_SIZES`: A4, A3. From `A_FRAMES`: A2, A1. A5 is `fromMm("A5", 148, 210)`.
- Literal: 8x12, 6x8, 9x12, 4x5, 10x14, 20x28.
- One helper per source, throwing at import when the id is missing, as `poster-sizes.ts` and `poster-board.ts` do. The spec says the seven new sizes are in no frame catalog entry, so a later catalog change fails a test instead of making a second value.
- Import order: `photo-prints.ts`, `poster-sizes.ts` and `poster-board.ts` do not import `art-prints.ts`, so there is no cycle.
- The draft list is checked before code (tasks 1.2); a size that fails is dropped with `/opsx:update`, and the spec's lists and numbers change with it.

### 4. Fit thresholds

- `cutOf(art, turned)` for every size; the turn is `photoCrop`'s: landscape when the artwork's width is greater than its height, else upright.
- Fit at `cut <= 0.005`. The A-series sizes, rounded to the millimetre, cut up to 0.34% of each other (A5 cuts 0.33% of an A4 file, A3 0.34% of an A5 file), and should fit an A-series file. 0.5% of a 24 in side is ⅛ in, half the ¼ in a frame's lip covers anyway. The next shapes apart are 1.0% (5:7 against ISO), so no other group fits by accident.
- Close at `0.005 < cut <= 0.03`. It catches the near pairs sellers mention (11x14 for 4:5 at 1.8%, 5:7 for ISO at 1.0%, 11x17 for 2:3 and 8.5x11 for 3:4 at 2.9%) and stops before 3:4 against 11:14 (4.5%) or 4:5 against 8.5x11 (3.4%).
- Closest: only when `fit` and `close` are both empty, the sizes within F7's `TIE` (one percentage point) of the least cut. A 16:9 artwork gets 11x17 at 13.1%; the 2:3 sizes at 15.6% are out.
- Order, as the approved canvas lists them: `fit` and `close` smallest area first, ties in the list's order (a 17:22 file's close sizes mix the 11:14 and 3:4 groups: 6x8, 9x12, 11x14, 12x16, 18x24, 22x28, 30x40); `closest` least cut first, ties smallest first.
- Floats: shares computed from pixel files land on exact equality only by luck, so the edge scenarios use 0.4% and 0.7%, not 0.5%.
- Alternative: exact equality of reduced ratios. Rejected: it fails every A-series size and every file a pixel off its shape.

### 5. Ratio name

Width and height as given. When both have at most two decimals, scale both by 100 (rounding away float noise such as `0.29 * 100`) and divide by their greatest common divisor; if neither term is over 30, write `w:h`. Otherwise scale so the shorter side is 1 and write the other to two decimals with a trailing zero dropped, width first (`1:1.41`, `1.41:1`, `1:1.4`). A square writes `1:1` either way. 30 keeps 11:14, 17:22, 16:9 and 21:9 whole and turns 620:877 (an A4 file) into `1:1.41`.

- Two decimals count as whole so that 8.5 × 11 in is `17:22`, the shape PH1's chart gives 8.5x11, and 2550 × 3300 px names the same shape. A third decimal (8.267 × 11.693, A4 in inches) falls to the decimal form.

### 6. Frames

- A turned print keeps its upright `id` (`12x18` with `w` 18, `h` 12), as PH1 keeps names upright and writes the turned size in the readout. The orientation comes from `w > h`.
- `own`: the frame catalog entry of the print's size in its orientation (`findFrame(`${w}x${h}`)`, which resolves `18x12`); else A4 or A3 from `METRIC_FRAMES` or A2 or A1 from `A_FRAMES`, matched by `id`, turned for a landscape print; else `null`.
- `matted` and `customFrame`: `posterFrames(print)` unchanged. Its `bare` and `aFrame` are not used.
- Alternative: reuse `posterFrames(...).bare`. Rejected: it names the nearest frame within ⅜ in (the A4 frame for 8x12), which answers the measuring question, not the framing one.
- Alternative: own frame for 24x30 and 30x40 because retailers sell them. Rejected for now: that is BL-119's question for the whole catalog; the data check records it (tasks 1.3) and the user decides.

### 7. Not a usable artwork

`artFits` and `ratioName` refuse an artwork whose side is not positive and finite, or whose long side is more than `ART_LONGEST` (10) times its short side: past that no size is anywhere near, and a typo such as 1 by 50 should read as a bad entry, not as "11x17 cuts 94%". `artFrames` refuses a size that is not positive, as `posterFrames` does.

### 8. Check record

`ART_CHECK` mirrors `PHOTO_CHECK`: the date of this change's `verification.md` and two or more US art print sellers with a URL (for example Society6, Fine Art America, Desenio, Printful, Etsy's printable-art size guidance, Mpix). A separate record because the list is checked against art sellers on its own date.

## Canvas answers

The PH2 canvas (https://claude.ai/artifact/YNpLbZvnmrtHvFWYkakAVr, version 1797316799-eb87) was approved 2026-12-15 with option A on Q1–Q13 and is recorded under "Design source" in CLAUDE.md. What the answers mean for the engine:

- Q1 A: the 32 sizes as drafted. No list change.
- Q2 A: shape chips and two number fields; the page passes two numbers. The "A sizes" chip passes 210 × 297, which `ratioName` writes `1:1.41`. No text reader in the engine.
- Q3 A: opens on 2:3 portrait. Page state.
- Q4 A, Q7 A: one row per size, tap to open its frames: `artFrames` as designed. A ★ frame whose mat is cut for another print names it from `MattedFrame.print` (A4 in 11x17: "mat cut for 8x12"). Borders assume the ¼ in overlap, as F6.
- Q5 A, Q6 A: close sizes up to 3% and the least-cut sizes when nothing fits, as `artFits` gives them. The canvas lists fit and close sizes smallest first and least-cut sizes by cut (decision 4).
- Q8 A: no quality verdict; `pixelSize` at 300 DPI only. No "prints up to" rule.
- Q9 A: sizes turn to the artwork, names stay upright (decision 6).
- Q10 A: one line per shape. The canvas's US paper row reads "Letter and tabloid from a home or office printer"; the spec carries it.
- Q11 A, Q12 A: one grouped chart table and F1's SizeCompare of the fitting (or least-cut) sizes. No engine code.
- Q13 A: `?ratio=2:3&size=8x12` written with `replaceState`; typed pixels write their ratio name. Reading `ratio=` back (split on `:`, then `artFits`'s guard) is page code.
- The canvas copy adds two facts for the data check (tasks 1.2): many sellers export one file per shape; most print shops also print custom sizes.

## Risks / Trade-offs

- [The draft list fails the check (10x14, 22x28 or 4x5 are rare as art prints)] → `verification.md` decides before any code; a failing size is dropped with `/opsx:update`. The SEO description names no size, so a drop needs no guide edit.
- [Thresholds feel arbitrary to a visitor] → the page shows the cut share next to each close size, and the canvas decides whether close sizes show at all (designer prompt Q5).
- [24x30 and 30x40 read as "no ready-made frame" though retailers sell them] → BL-119 recheck in tasks 1.3; the user decides a catalog change.
- [A-series inches printed with float tails] → the page writes A-series lengths with `writeActual` / `oneDecimal`, as P1 does (noted in the proposal).

## Migration Plan

None: new exports only. Nothing in `apps/web` imports them until the page change.
