# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/poster-sizes.ts` (T9): `pixelSize(size, dpi)`, `Math.round` of each side times the DPI, `undefined` for a side or DPI that is not positive and finite. P1, P2, PH1 and PH2 use it.
- `packages/sizes/src/units.ts`: `Size`, `Unit` (`"in" | "cm"`), `CM_PER_INCH`, `toCm` (one decimal, for sizes), `writeSize` (raw numbers), `readLength` (typed lengths with fractions, for the page's fields).
- `packages/sizes/src/photo-prints.ts` and `art-prints.ts`: the `PHOTO_CHECK` / `ART_CHECK` shape (`{ date, sources: { name, url }[] }`) and the "uses are their own" test pattern.
- `apps/web/src/lib/unit.ts`: the header's in/cm switch, one site-wide preference (`useUnit`).
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so the new file is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number Q1's widget prints (inches, cm, pixels, the presets) comes from the engine, tested in Node.
- One inches-to-pixels rule for P1, P2, PH1, PH2 and Q1: `pixelSize`.
- The swap never drifts by a pixel.

**Non-Goals:**

- Parsing the length and DPI fields. The page reads lengths with `readLength` (where a comma is a decimal point, `8,5`). Pixel fields are the exception: their rule is new, so the engine reads them (decision 9). The canvas took width and height (Q1 A); see "Page decisions from the canvas".
- A DPI from pixels and a print size ("what DPI is 3000 px at 10 in"). That is Q2's "dpi calculator" (T18).
- A quality verdict, the largest print a file makes "at good quality", megapixels. Q2.
- An inches-to-pixels table of print sizes. Canvas Q6 B, not taken; the chart's pixel lengths are decision 8.
- Which DPI and size the widget opens on, the swap button, the empty state, the address. Page state, settled by the canvas: "Page decisions from the canvas".

## Decisions

### 1. A module in `packages/sizes`: `pixels.ts`

`packages/sizes/src/pixels.ts`, exported from `index.ts` with a requirement citation on each export, as `art-prints.ts` is.

- Alternative: put it in `poster-sizes.ts` next to `pixelSize`. Rejected: that file is P1's chart and scene; Q1 is its own page with its own presets and check record. `pixels.ts` imports `pixelSize` instead.

### 2. The shapes

```ts
interface DpiPreset {
  dpi: number;
  use: string; // "Photo and art prints seen up close"
  desktopOnly: boolean; // true for 96 only: the page hides its chip below 48 rem
}
const DPI_PRESETS: readonly DpiPreset[]; // 72, 96 (desktop only), 150, 300
const DEFAULT_DPI = 300;
const DPI_CHECK: { date: string; sources: readonly { name: string; url: string }[] };
const PIXEL_CHART: readonly number[]; // 600 … 6000, twelve lengths

type PixelRead =
  | { px: number; grouped: boolean } // grouped: read "1,920" as 1920
  | { error: "empty" | "under1" | "notNumber" }
  | { error: "notWhole"; below: number; above: number }; // "1200.5": 1200, 1201

function printSize(pixels: Size, dpi: number, unit: Unit): Size | undefined; // unrounded
function pixelsOf(size: Size, dpi: number, unit: Unit): Size | undefined; // whole px, half up
function writeLength(n: number, unit: Unit): string; // "6.4 in", "under 0.01 in"
function writeConverted(size: Size, unit: Unit): string; // "6.67 × 4 in", "16.93 × 10.16 cm"
function readPixels(text: string): PixelRead;
```

`toHundredths` stays inside `pixels.ts`: `writeLength` is the one public writer of a length, so a page cannot write a tiny length as `0`.

`printSize` divides each side by the DPI and multiplies by `CM_PER_INCH` for `"cm"`. `pixelsOf` divides a cm size by `CM_PER_INCH`, then calls `pixelSize`; for `"in"` it is `pixelSize` itself. A side that rounds to 0 px gets no answer, so a Swap never hands `printSize` a size it refuses without a reason (added after the phase review).

- Alternative: scalar functions (`pixelsToInches(px, dpi)`). Rejected: the research's widget and the key "1800 x 600 pixels to inches" are width × height, `pixelSize` is already a `Size` function, and the canvas took width and height (Q1 A).
- Alternative: let the page divide by 2.54. Rejected: the round-trip and A4 scenarios need the cm path inside the tested engine.

### 3. Exact values in, written values out

`printSize` returns unrounded numbers; only `writeLength` and `writeConverted` round. The page keeps the exact value in state and shows the written one, so the swap (designer prompt Q5 A) carries the exact value and 1000 px comes back as 1000 px. The round-trip scenario checks every pixel count to 20,000 at five resolutions, in both units (checked in Node before planning: no drift).

- Alternative: round in `printSize`. Rejected: 1000 px → 3.33 in → 999 px.

### 4. Hundredths, half up

`toHundredths(n)` is `Math.round` of `n * 100` taken to 12 significant digits, then over 100. The 12 digits drop the binary error, so 54 px at 72 DPI (exactly 1.905 cm, stored as 1.90499…) writes `1.91 cm`, half up as the spec says (added after the phase review). `writeLength` prints `String(toHundredths(n))` and the unit, which drops trailing zeros (`6.5 in`, `6 in`); `writeConverted` writes each side that way, the unit once. A length under 0.005 writes `under 0.01` (canvas board e), so 1 × 1 px at 300 DPI reads `under 0.01 × under 0.01 in`. The page sets that result in a smaller size; it tells by comparing the exact length with 0.005.

- Alternative: `toCm`'s one decimal for cm. Rejected: a converter is read for precision; 1 px at 300 DPI would be 0 cm.
- Alternative: eighths (`inEighths`) for inches beside the decimal. Rejected: the canvas took decimals only (Q4 A).

### 5. Whole pixels

`printSize` refuses a pixel side that is not `Number.isInteger` and at least 1. Image pixels are whole; a typed `1200.5` is a mistake the page should name, not round. The DPI can be any positive finite number (`299.7` in the round-trip scenario), since scanners and phones write odd values.

### 6. Presets and their uses

72, 150 and 300 DPI, as the SEO guide's description lists them, plus 96 on desktop only (added 2026-12-18, see below), with these uses:

| DPI | Use (draft)                                      |
| --- | ------------------------------------------------ |
| 72  | The old screen default, still in many web images |
| 96  | The CSS pixel and the Windows screen default     |
| 150 | Large prints seen from a few feet away           |
| 300 | Photo and art prints seen up close               |

The canvas kept these words (approved 2026-12-18). They are visitor-facing: `humanizer:humanizer` runs over them before the commit that adds them, and task 1.2 checks each claim against sources. The engine holds them without a full stop; the page adds one and shows only the picked DPI's line, under the chips (canvas Q3). 300 is the default: the site states pixels at 300 DPI on P1, PH1 and PH2, and print labs ask for it.

96 DPI, desktop only. Task 1.2's check found 96 the most common default among converters (`verification.md`). The canvas kept three chips so the phone keeps the result above the fold (Q3); the user approved, on 2026-12-18 and without a canvas redraw, a fourth chip, 96, shown only at 48 rem and wider, between 72 and 150. Below 48 rem the chip is hidden and a 96 from the address shows in the Other DPI field. The SEO guide's description stays true: 72, 150 and 300 are offered at every width. The engine marks the preset `desktopOnly`; the page reads the flag. The chart (decision 8) keeps 72, 150 and 300.

The uses state what each DPI is commonly used for, not whether a given file is good enough: that verdict is Q2's.

### 7. Check record

`DPI_CHECK` mirrors `ART_CHECK`: the date of task 1.2 and the sources that back the three uses (print labs for 300 and 150, a reference for the 72 screen default), from `verification.md`.

### 8. Chart pixel lengths

`PIXEL_CHART` lists the twelve pixel lengths of the page's chart (canvas Q6 A), in order: 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000, 6000. The page prints each at the three presets with `printSize` on a square size and `writeLength` of one side, in the unit the header's switch sets (both units in the HTML). The list is engine data, as P1's and PH1's charts are, so a test pins the rows.

- Alternative: a page constant. Rejected: every other chart's rows live in `packages/sizes`.

### 9. Reading a typed pixel count

`readPixels(text)` trims the text, then:

1. empty: `empty`;
2. digits grouped in threes by commas (`/^\d{1,3}(,\d{3})+$/`): the commas go, `grouped: true` (canvas board q, hint "Read as 1920 px.");
3. not plain digits with an optional decimal part (`/^\d+(\.\d+)?$/`): `notNumber` (`abc`, `1,92`, `-10`, `1e3`);
4. under 1: `under1` (`0`, `0.4`);
5. above `Number.MAX_SAFE_INTEGER`: `notNumber` (400 digits would read as `Infinity`);
6. not whole: `notWhole` with `Math.floor` and `Math.ceil` (canvas board o: "Pixels are whole numbers. Use 1200 or 1201.");
7. else `{ px, grouped }`.

The engine returns kinds, not copy: the error words are the page's ("Page decisions from the canvas"), as F5's are. `0.4` is `under1`, not `notWhole`, so the page never offers "Use 0 or 1". `readLength` stays as it is: a comma there is a decimal point, which is why pixels need their own reader.

- Alternative: the page parses pixels. Rejected: the rule is new, has edge cases (`1,92`, `0.4`) and a pure function is tested in Node like `readLength`.

## Page decisions from the canvas

For the page change, `t17-pixels-to-inches`. These are page rules, not engine requirements; the page change specs them in its own capability.

- DPI chips 72, 96, 150, 300 at 48 rem and wider; 72, 150, 300 below, where a 96 shows in the Other DPI field.
- Opens on 1800 × 600 px at 300 DPI, fields filled; the result updates as the visitor types.
- Swap sits in the widget's title row. It keeps the exact value; editing a field drops it for that side. With a field in error, Swap flips the direction and keeps the typed text, as F5's Reverse does before an answer.
- The header's in/cm switch sets the length fields and the result. A length typed in one unit shows converted when the switch changes and keeps its exact value.
- Address, written with `replaceState`: `?px=1800x600&dpi=300`, `?in=8x10&dpi=300`, `?cm=21x29.7&dpi=300`. After a swap a length keeps up to 6 decimals (`?in=3.333333x5`), so a reload keeps the exact value. Clear removes the query. While a field has an error, the address keeps the last valid size.
- Pixel fields go through `readPixels` (decision 9): `1,920` reads as 1920 and shows the hint "Read as 1920 px."; a comma in a length field is a decimal point (`readLength`).
- Error copy, under the field, in F5's style:
  - "Enter the width in pixels." (or height; `empty`, with the other side filled)
  - "Use a whole number of pixels, like 1920." (`notNumber`)
  - "Enter a width of 1 px or more." (`under1`)
  - "Pixels are whole numbers. Use 1200 or 1201." (`notWhole`, its `below` and `above`)
  - "Pick a DPI or type one."
  - "Use a number, like 300."
  - "Enter a DPI above 0."
  - Length fields keep F5's: "Use a number, like 8 or 8 1/2." / "Use a number, like 20.3." and "Enter a width above 0 in."
- Both fields empty: no error, the result box says "Type a width and height in pixels to see the print size." The result label drops "at … DPI" while the DPI is not valid.
- A length under 0.005 shows "under 0.01 in" (or cm), as `writeLength` writes it, in a smaller size.
- No quality verdict, no upload; DPI checker and Change DPI are "once live" links.

## Risks / Trade-offs

- [The data check finds that most top converters default to 96 DPI] → it did (`verification.md`); the user added 96 as a desktop-only preset (decision 6). The default stays 300.
- [A use line reads as a quality verdict, stepping on Q2] → the uses describe viewing distance and purpose, and the humanizer pass keeps them factual; the phase review checks the boundary.
- [A binary half misrounds] → `toHundredths` rounds at 12 significant digits (decision 4). `pixelSize` itself still rounds `1.13 in × 150` (169.4999…) to 169 instead of 170; it is shared by P1, P2, PH1 and PH2, so the fix is BL-209.

## Migration Plan

None: new exports only, no page uses them until the page change. Rollback is reverting the commit.
