# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/photo-prints.ts` (T15): `photoCrop(photo, print, focus?)` turns a print to a photo (landscape for a wider photo, else upright) and returns the turned print, the cut share and the kept `PixelRect`, by F7's `visiblePart`. `PHOTO_PRINTS` holds wallet to 20x30 and the four squares.
- `packages/sizes/src/poster-sizes.ts` (T9): `POSTER_CHART` (11x17, 18x24, 24x36, A4 to A0, and more) and `pixelSize(size, dpi)`, whole pixels half up.
- `packages/sizes/src/pixels.ts` (T17): `printSize(pixels, dpi, unit)` unrounded, `writeConverted` to the hundredth, `readPixels` for typed pixel counts, `DPI_PRESETS` with the 300 and 150 use lines Q2's verdict words echo, and the `DPI_CHECK` record shape.
- `packages/sizes/src/units.ts`: `Size`, `Unit`, `CM_PER_INCH`, `readLength`.
- `apps/web/src/components/ui/use-image-file.ts` (F7, PH1): reads a picked file's pixel size on the device after EXIF orientation. It does not read the file's bytes; the page change adds that read for the stored DPI (decision 7).
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so the new file is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number and verdict Q2's widget shows comes from the engine, tested in Node.
- Q2 and PH1 agree on one file: the same turn, the same crop, the same cut share.
- A written DPI and its verdict never disagree.

**Non-Goals:**

- Decoding images or reading pixel sizes from bytes. The browser decodes the file and `useImageFile` reports the size, as on F7 and PH1. The engine reads only the header's density.
- Writing a DPI into a file, or changing pixels (Q3, T19; upscale is later).
- A crop the visitor moves. The DPI uses the centred crop, which has the same kept size wherever the focus sits; PH1 owns the drag.
- Copy for the verdicts beyond their one word each; colors; which size the widget opens on; the address. Page state, settled by the canvas and the page change.

## Decisions

### 1. A module in `packages/sizes`: `dpi.ts`

`packages/sizes/src/dpi.ts`, exported from `index.ts` with a requirement citation on each export, as `pixels.ts` is. It imports `photoCrop`, `PHOTO_PRINTS`, `POSTER_CHART`, `printSize` and `CM_PER_INCH`.

- Alternative: add to `pixels.ts`. Rejected: that is Q1's converter, which gives no verdict; Q2 has its own sizes, verdicts, check record and a byte reader.
- Alternative: a new package for the header reader. Rejected: one function of a few dozen lines, pure TypeScript over a `Uint8Array`, needs no package of its own; Q3 (T19) can import it from the size engine when it writes the same fields.

### 2. The shapes

```ts
type Verdict = "close" | "far" | "soft";
const VERDICTS: readonly { id: Verdict; min: number; word: string }[];
// close 300 "Sharp up close", far 150 "Sharp from a few feet away", soft 0 "May look soft"
const VERDICT_CHECK: {
  date: string;
  sources: readonly { name: string; url: string; backs: readonly (300 | 150)[] }[];
};

interface CheckerSize extends Size {
  id: string;
} // upright, inches
const DPI_SIZES: readonly CheckerSize[]; // wallet … A1, 18 sizes

interface PrintDpi<T extends Size> {
  print: T; // turned to the file, inches
  dpi: number; // unrounded, binary error removed (decision 4)
  cut: number; // 0..1, photoCrop's share
  verdict: Verdict;
}
function printDpi<T extends Size>(pixels: Size, print: T, unit?: Unit): PrintDpi<T> | undefined;
function writeDpi(dpi: number): string; // "274 DPI"

interface Largest {
  close?: PrintDpi<CheckerSize>; // largest listed size still close
  far?: PrintDpi<CheckerSize>; // largest listed size still far or close
  at300: Size; // whole file, uncropped, in the unit asked
  at150: Size;
}
function largestSharp(pixels: Size, unit: Unit): Largest | undefined;

function storedDpi(bytes: Uint8Array): { x: number; y: number } | undefined;
```

`printDpi` takes a listed size or a typed one alike; with `unit` `"cm"` it divides the print's sides by `CM_PER_INCH` first, and the returned `print` is in inches. A typed 11 × 10 and 10 × 11 give the same answer because `photoCrop` turns the print either way.

### 3. DPI from `photoCrop`

`printDpi` refuses pixels that are not whole and at least 1 (the rule `printSize` uses), then calls `photoCrop({ width: w, height: h }, print)`. The DPI is `kept.w / turned.w`; since the kept part has the turned print's shape, `kept.h / turned.h` is the same number. `photoCrop` (through `visiblePart`) already refuses a print side that is not positive and finite, so the refusal scenarios need no second guard.

- Alternative: `Math.min(w / pw, h / ph)` on the turned print. The same number, but a second copy of the turn and crop rule that could drift from PH1. Rejected: one rule, and the "cut matches the photo print chart" scenario checks it.
- Alternative: fit the whole file inside the print (white borders), the larger DPI. Rejected: print labs fill the print and crop, PH1 shows that crop, and the fill DPI is the honest lower number.

### 4. One cleaned number for the verdict and the written DPI

`printDpi` stores `Number(raw.toPrecision(12))`, the same 12-digit clean-up `pixelSize` and Q1's `toHundredths` use, so 1500 × 2100 px at 5x7 is exactly 300, not 299.9999…. `verdictOf` reads that number against `VERDICTS`' `min` (inclusive), and `writeDpi` writes `Math.floor` of it. Because `floor(x) ≥ 300` exactly when `x ≥ 300`, a written 299 is never `close` and a written 300 never `far`.

- Alternative: round half up, as `pixelSize` does. Rejected: 299.6 would write "300 DPI" next to "Sharp from a few feet away".

### 5. Verdict edges

| Verdict | From    | Word                       |
| ------- | ------- | -------------------------- |
| `close` | 300 DPI | Sharp up close             |
| `far`   | 150 DPI | Sharp from a few feet away |
| `soft`  | 0       | May look soft              |

The edges are the two DPIs the site already names: Q1's presets say 300 is for "Photo and art prints seen up close" and 150 for "Large prints seen from a few feet away", and P1, PH1 and PH2 state pixels at 300 DPI. Yellow's word says what 150 is good for instead of calling it a fail, so a 24x36 poster at 168 DPI reads "Sharp from a few feet away", which agrees with Q1. The approved canvas kept these words (Q2 A); `humanizer:humanizer` runs over them before the commit that adds them, and a rewording goes to the user first.

Task 1.2 checks the edges before any code: two or more print labs or references per edge, the DPI at which labs warn of a low-resolution print, recorded in `verification.md`. If the labs disagree with 300 and 150 (a common other pair is 200 and 100), that goes to the user with a recommendation, and the spec, this table and the designer prompt change by `/opsx:update`.

- Alternative: edges by print size (larger prints allowed fewer DPI, as viewing distance grows). Rejected as the default: it needs a distance per size that no source fixes, and the yellow word already carries the distance. The canvas took fixed edges (Q2 A).
- Alternative: two verdicts. Rejected: the research names three levels (green / yellow / red), and "how large you can print before it looks soft" needs the middle step.

### 6. The checker's sizes

`DPI_SIZES` builds each entry by id from `PHOTO_PRINTS`, then `POSTER_CHART`, and throws at load if an id is missing, so no size is retyped and a test pins the list: wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 8x8, 12x12, A4, A3, A2, A1. Rectangular US sizes by area, then squares, then A-series, the grouping PH1's and P1's charts use.

Why this list: PH1's 15 sizes stop at 20x30, so "how large can I print" saturates; P1's 18x24 and 24x36 are the posters people print from phone and camera files; A4 to A1 cover metric visitors. Dropped from the union: 3.5x5, 16x24, 4x4, 5x5 (near neighbours of listed sizes), 24x30, 27x40, 30x40, 36x48 and A0 (a 24-megapixel camera file, 6000 × 4000 px, is 166 DPI at 24x36 but 148 at 27x40, so 24x36 already marks where such files stop being `far`). The canvas took this list (Q1 A).

### 7. The stored DPI: a header reader

`storedDpi(bytes)` reads a `DataView` over the bytes, never past their end, and returns `undefined` instead of throwing.

- **JPEG** (`FF D8`): walk the markers (`FF xx`, then a 2-byte big-endian length that counts itself) until SOS (`FF DA`) or the bytes end.
  - APP0 (`FF E0`) starting `JFIF\0`: units at offset 7 (0 none, 1 per inch, 2 per cm), X and Y density as 2-byte big-endian at 8 and 10.
  - APP1 (`FF E1`) starting `Exif\0\0`: a TIFF header (`II` little-endian or `MM` big-endian, 42, IFD0 offset); in IFD0, tags `0x011A` XResolution and `0x011B` YResolution (RATIONAL: two 4-byte numbers at the entry's offset) and `0x0128` ResolutionUnit (SHORT; 2 inch, 3 cm, absent means 2 by the TIFF rule, 1 means none).
  - EXIF wins when it has both resolutions with a unit; else JFIF with unit 1 or 2. Editors that write both write them equal, so a conflict is rare; EXIF wins, and task 1.2 checks that rule against two common readers before code.
- **PNG** (the 8-byte signature): walk chunks (4-byte length, 4-byte type, data, 4-byte CRC) until IDAT or IEND; pHYs holds X and Y pixels per unit (4-byte big-endian each) and a unit byte (1 metre, 0 none).
- Per cm × 2.54, per metre × 0.0254, then `Math.round` per side: JFIF 118 per cm is 299.72 → 300; pHYs 2835 per metre is 72.009 → 72. A zero density, a zero denominator, or a result that is not finite gives `undefined`.
- Anything else (GIF, WebP, HEIC, empty bytes, a header cut short): `undefined`. WebP and HEIC rarely carry a density, and the browser cannot decode HEIC for the pixel size anyway (F7's existing error).

The page change reads `file.slice(0, 256 * 1024).arrayBuffer()` beside `useImageFile`: an EXIF APP1 segment is at most 64 KiB and comes before the image data, and a PNG's pHYs comes before IDAT, so 256 KiB holds the density in every file a camera, phone or editor writes. The bytes stay on the device, as the file does on PH1.

- Alternative: an EXIF library (`exifr`, `exif-js`). Rejected: a dependency for three tags, and none reads PNG pHYs and JFIF density with one rule.
- Alternative: skip the stored DPI. Rejected on the canvas, which shows it (Q3 A).

### 8. Largest size per verdict

`largestSharp` runs `printDpi` over `DPI_SIZES`, keeps those whose verdict is `close` (or `far` or better), and picks the largest by area, the earlier on a tie. `at300` and `at150` are `printSize(pixels, 300 | 150, unit)`, the whole file with no crop, which Q1 already writes with `writeConverted`. A file that reaches no listed size at `close` gets no `close` entry, and the page says so.

- Alternative: the largest size per group (US, square, A-series). Rejected for now: one answer is what the description promises; the page can still mark every row's verdict in the table.

### 9. Check record

`VERDICT_CHECK` mirrors `DPI_CHECK`: the date of task 1.2 and the sources from `verification.md`, each with `backs: (300 | 150)[]`, the edges it supports, so a test can check that each edge has two sources. One lab page that states both numbers backs both.

## Page notes for the canvas and the page change

Not engine rules; recorded so the page change does not lose them. The approved canvas: https://claude.ai/artifact/PoTM1s5hR5FJo914wDqdSo, version 1797774687-76b6 (CLAUDE.md, "Design source").

- The widget runs on `useImageFile` as PH1 does, plus the 256 KiB header read for `storedDpi`. The file never leaves the device; PH1's "stays on the device" requirement is the model.
- Every verdict shows its word beside its color; color alone fails people who cannot tell green from red. The badges keep the design system's teal-blue, amber and orange, so the copy never names green, yellow or red (colour option A).
- The address holds typed values only: `?px=1200x1800&print=10x11` with `replaceState`; a print size typed in cm writes `?print=25.4x27.94cm` (a canvas assumption the page change confirms); an uploaded file never goes in it.
- A table row per checker size: size, DPI (`writeDpi`), verdict, and the pixels that size needs at 300 DPI (`pixelSize`, turned to the file), so "3.5 image 300 dpi is what in pixels" reads off the table.
- The stored DPI, when shown, sits beside one sentence: it is a number in the file's header and does not change how sharp the print is; the pixels do. Changing it is Q3's job (linked once live).
- A typed pixel size (`readPixels`) and a typed print size (`readLength`) are the "dpi calculator" path, with Q1's and F5's error words.

## Risks / Trade-offs

- [Print labs set the edges elsewhere, such as 200 and 100] → task 1.2 checks before code; a change of edges goes to the user, then `/opsx:update`.
- [A visitor reads "72 DPI" in the stored value as a bad file] → the page puts the stored value next to the real per-size answer with one plain sentence (page notes).
- [Q2 and PH1 drift apart] → `printDpi` calls `photoCrop`; a test compares every PH1 size's cut share.
- [A malformed header crashes the reader] → every read is bounds-checked against the byte length and the reader returns `undefined`; tests feed cut-short and zero-denominator headers.
- [EXIF orientation swaps width and height] → the pixel size comes from the decoded image, oriented; the stored X and Y are shown as stored, and an unequal pair is rare.

## Migration Plan

None: new exports only, no page uses them until the page change. Rollback is reverting the commit.
