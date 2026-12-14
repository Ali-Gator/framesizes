# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/frames.ts`: the 19-size catalog (`CATALOG`, `findFrame`) with 4x6 to 20x30 and the squares 8x8 to 20x20, and its check record `CHECK`.
- `packages/sizes/src/poster-sizes.ts` (T9): `POSTER_CHART` built from existing records, `POSTER_CHECK`, and `pixelSize(size, dpi)`. T9's design said `pixelSize` moves to `units.ts` once a second caller exists; PH1 is that caller (decision 4).
- `packages/sizes/src/mockup.ts` (T8): `cutOf(art, opening)` (private) gives the share of an artwork an opening of another shape cuts; `visiblePart(art, opening, focus)` (exported) gives the part that shows, centred, slid by a focus point and clamped; `focusStep` turns a key press into a focus change. Their requirements: "Each mockup size says how much of the artwork it cuts" and "The visible part of a mockup artwork is centred and follows a focus point".
- `packages/sizes/src/**` maps to `size-engine` in `openspec/specs/README.md`, so a new file there is gated by the existing spec.

## Goals / Non-Goals

**Goals:**

- Every number PH1's widget and table print (inches, cm, pixels, shape, cut share, the kept part) comes from the engine, tested in Node.
- One rule for "how much does this shape cut": F7 and PH1 call the same code.
- A size held in the frame catalog has one value.

**Non-Goals:**

- A list of the sizes that fit a ratio without cropping. That is PH2's widget (T16, "ratio → no-crop list"); PH1 shows the crop of a photo at each size.
- Print quality of an upload (effective DPI per size). That is Q2's widget (T18); the canvas decides whether PH1 links to it.
- Saving or downloading the cropped photo. The research parks it as a later paid feature, and the SEO description promises only upload and preview.
- Metric photo sizes (10x15 cm, 13x18 cm). The research is US-only; the canvas can ask for them (designer prompt Q1 C).
- A wall scene or true-scale drawing. If the canvas wants F1's "All sizes" nested drawing, `apps/web/src/components/ui/size-compare.tsx` draws any list of sizes with no engine code.
- Which sizes the widget opens on, which size is selected, and the sample photo. Page state in `apps/web`, settled by the canvas.
- Changing `CATALOG`, `POSTERS`, `POSTER_CHART`, or the mockup's cut and visible-part behaviour.

## Decisions

### 1. A module in `packages/sizes`: `photo-prints.ts`

`packages/sizes/src/photo-prints.ts`, exported from `index.ts` with a requirement citation on each export, as `poster-sizes.ts` (P1) and `poster-board.ts` (P2) are.

- Alternative: add the list to `frames.ts`. Rejected: the catalog is frames sold in shops, with its own checks and tests on four pages; wallet or 16x24 there would change F1's "4x6 to 27x40" and "all 19".

### 2. The shapes

```ts
type PhotoGroup = "small" | "enlargement" | "square";
interface PhotoPrint extends Size {
  id: string; // "wallet", "4x6", "8.5x11"
  group: PhotoGroup;
  use: string;
  shape: string; // "2:3", "5:7", "1:1"
}
const PHOTO_PRINTS: readonly PhotoPrint[]; // upright, the chart's order
const PHOTO_CHECK: { date: string; sources: readonly { name: string; url: string }[] };

interface Crop<T extends Size> {
  print: T; // turned to the photo; keeps the input's other fields
  cut: number; // 0..1
  kept: PixelRect; // from mockup.ts
}
function photoCrop<T extends Size>(photo: Art, print: T, focus?: number): Crop<T> | undefined;
```

- `photoCrop` takes any `Size`, so a `PhotoPrint` passes as it is and keeps its `id`, `use` and `shape`. `Art` (`{ width, height }` in pixels) and `PixelRect` are reused from `mockup.ts`, not redefined.
- One function gives the turned print, the cut and the kept part: the widget always needs all three together, and the turn has to be the same for each.
- Wallet's `id` is `wallet`, not `2.5x3.5`: that is how labs and searchers name it ("wallet print size"); the page writes its inches next to the name.

### 3. The list is built from existing records

- 4x6, 5x7, 8x10, 8.5x11, 11x14, 12x18, 16x20, 20x30, 8x8 and 12x12 come from `findFrame`, so their width and height are the catalog's; only the use line is PH1's. Same helper shape as `poster-sizes.ts`'s `catalog()`, which throws at import when a size is missing.
- Wallet (2.5 × 3.5), 3.5x5, 16x24, 4x4 and 5x5 are literal sizes. The spec says none is a catalog size, so a later catalog change shows up as a failing test, not a silent second value.
- The draft list is checked before code (tasks 1.2); a size that fails is dropped with `/opsx:update`, and the spec's lists change with it.

### 4. `pixelSize` stays in `poster-sizes.ts`

T9 planned to move it to `units.ts` at its second caller. The move buys nothing a reader can see: `index.ts` exports it either way, and `poster-sizes.test.ts` imports it from `../poster-sizes`, so a move needs either an edit to that existing test (the user approves those) or a re-export that leaves two homes. The page imports it from the package index. If a third caller appears (Q1, Q2), move it then with the test edit approved.

### 5. Shape: lowest whole-number ratio of the doubled sides

Every size is a whole or half inch, so `shape` doubles both sides, divides by their greatest common divisor and writes `short:long` (2.5 × 3.5 → 5 × 7 → `5:7`; 8.5 × 11 → 17 × 22 → `17:22`). Computed when the list is built, not typed, so it cannot disagree with the size.

- Alternative: a rounded "close to" ratio (8.5x11 as "about 3:4"). Rejected for the engine: it is wording; the page or the canvas can add it in copy.

### 6. The crop reuses F7's rule

- Turn: landscape when the photo's width is greater than its height, else upright. A square photo keeps the print upright; either way cuts the same share.
- Cut: `cutOf(photo, turnedPrint)` from `mockup.ts`. It is made exported with no other edit, so F7's tests and scenarios stand as they are.
- Kept part: `visiblePart(photo, turnedPrint, focus)` as it is, centred at 0.5, focus clamped to 0..1, a `NaN` focus read as 0.5, an overhang under half a pixel read as no cut. The kept part therefore matches the cut to within half a pixel.
- No answer when the photo or print is not a positive size (the guard runs before the turn; `visiblePart` already refuses a bad photo).
- Alternative: compute the cut from the kept part's area (1 − kept area ÷ photo area). Rejected: equal in value, but a second formula next to `cutOf` is what the shared rule is meant to avoid.
- Alternative: reuse `mockupOptions`. Rejected: it offers F7's frame and A-series sizes and handles mats; PH1's list is its own.
- Moving the crop by keyboard can reuse `focusStep(photo, turnedPrint, step)` in the page; no new engine code.

### 7. Check record

`PHOTO_CHECK` mirrors `POSTER_CHECK`: the date of this change's `verification.md` and its sources, two or more US photo labs (for example Walgreens Photo, Walmart Photo, CVS Photo, Shutterfly, Mpix, Snapfish), each with a URL. A separate record because the list is checked against photo labs on its own date.

## Canvas answers

The PH1 canvas (https://claude.ai/artifact/1uS7VwHQHLduNNVDCdmdM2, version 1797177590-264f) was approved 2026-12-13 with option A on Q1–Q10. Most answers are page state for the page change. What they mean for the engine:

- Q1 A: the 15 sizes as drafted. No list change.
- Q2 A, Q4 A, Q5 A: four tiles, a chip row of all 15 and one size large, each showing its cut; drag or arrow keys move that size's crop. `photoCrop` with a focus per size covers it. Tiles and chips show whole percents ("11% cut") and the tables one decimal. That rounding is the page's job; the engine keeps the exact share.
- Q3 A: an original 4032 × 3024 sample photo before any upload. The spec's 4032 × 3024 scenarios are its numbers.
- Q6 A: no quality verdict. The engine adds no DPI rule; `pixelSize` at 300 DPI is the fact shown.
- Q8 A, with one edit: 4x4's use line is "Small square prints of square photos", since a square print cuts 25% of a phone photo. The spec carries it.
- Q10 A: prints turn to the photo, with no switch, as `photoCrop` already does. Names stay upright ("4x6"); the readout writes the turned size.
- Q7 A and Q9 A (one grouped table, F1's SizeCompare of all 15) need no engine code.
- The canvas copy adds three facts for the data check (tasks 1.2): four wallets on one 5x7 sheet, home photo paper sizes, and labs printing 4x6 by default.

## Risks / Trade-offs

- [The draft list fails the lab check (wallet is not 2.5 × 3.5, or 16x24 or the small squares are rare)] → `verification.md` decides before any code; a failing size is dropped with `/opsx:update`. The description names only "wallet to 20x30", 4x6, 5x7 and 8x10, so a dropped square or 16x24 needs no SEO guide edit; a different wallet size changes the spec's numbers and the designer prompt's table.
- [Exporting `cutOf` widens `mockup.ts`'s surface] → it is exported from the module, not from `index.ts`; F7's code and tests do not change.
- [PH1 and PH2 drift into the same widget] → the engine gives a crop for a given photo; PH2's "which sizes fit this ratio" is not added here (Non-Goals), and the designer prompt keeps the boundary.
- [An uploaded phone photo reports its pixels before EXIF rotation] → the page reads the decoded image's natural size, as F7's `use-artwork.ts` does; the engine only sees width and height.

## Migration Plan

None: new exports and one `export` keyword. Nothing in `apps/web` imports them until the page change.
