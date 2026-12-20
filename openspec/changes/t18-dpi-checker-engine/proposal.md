# Proposal

## Why

Tracker row T18 is the Q2 page, "DPI checker: upload → quality per print size" (`/dpi-checker`), the head page of the Print quality hub (`site-map.ts` names Q2 the hub's head). The research gives it 15 keys and 17,980 searches a month, 16,080 of them at KD 30 or under: "dpi calculator" (2,900 / KD 13, in the title and h1), "dpi checker" (2,400 / 24), "300 dpi" (1,900 / 45), "3.5 image 300 dpi is what in pixels" (1,900 / 25), "whats dpi for 10x11 print" (1,600 / 8), and the "how to check / find / tell dpi of image" group (about 5,200 together). The research names the widget: "Upload image → DPI at every print size, green / yellow / red", unique as "image upload, quality traffic light". The SEO guide's description makes three promises: upload an image, see its DPI at every print size marked by how sharp it will print, and find out how large it prints before it looks soft. It said "marked green, yellow or red" until 2026-12-20; the approved canvas keeps the design system's badges (teal-blue, amber, orange, chosen for colour-blind readers), so the guide's description changed first (colour option A).

Q2 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T15, T16 and T17 ran the same way):

1. This one, `t18-dpi-checker-engine`: the DPI a file has at a print size, the three verdicts with a check record, the largest print per verdict, the checker's size list, a typed print size, and the DPI a file stores in its header, in the size engine, with no UI and no page.
2. A page change, `t18-dpi-checker`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and Q2 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change.

Some of it exists. `photoCrop` (PH1) turns a print to a photo and gives the part of the photo it keeps, by F7's crop rule; the DPI at a print size is that kept part's pixels over the print's inches, so Q2 and PH1 can never disagree about one file. `pixelSize` (P1) gives the pixels a size needs at a DPI ("3.5 image 300 dpi is what in pixels" is 1050 px). Q1's `readPixels` reads a typed pixel count, `printSize` and `writeConverted` write a pixel size at a DPI as inches or cm, and `readLength` reads a typed length. `useImageFile` (F7, PH1) reads a picked file's pixel size on the device, after EXIF orientation. What is missing is the verdict and its edges, the largest size per verdict, the checker's own size list, and any reading of the DPI number a file stores, which is what "how to check dpi of image" asks for and what no page reads today.

## What Changes

- New module `packages/sizes/src/dpi.ts` in the size engine.
- **DPI at a print size.** A file's pixel size at a print size gives its DPI: the print turned to the file, as PH1 turns it, cropped to fill, and the kept part's pixels divided by the print's inches. 4032 × 3024 px at 8x10 keeps 3780 × 3024 px over 10 × 8 in, 378 DPI; at 16x20 it is 189 DPI; at 4x6 it is 672 DPI. The DPI is written as a whole number, rounded down, so a written number never claims more than the file has (299.6 writes 299).
- **Three verdicts.** Every DPI gets one of three verdicts, each with a word for the page, never a color alone. The draft edges: 300 DPI and up "Sharp up close", 150 to under 300 "Sharp from a few feet away", under 150 "May look soft". The words reuse Q1's preset use lines for 300 and 150, so the two pages say the same thing about one DPI. The verdict reads the unrounded DPI, and since the written DPI is rounded down, a written 299 is never `close` and a written 300 is never `far`. The canvas took fixed edges and these words (Q2 A); task 1.2 still checks the edges against print labs before any code.
- **Largest print per verdict.** For a file, the largest size on the checker's list that each verdict still reaches, and the size of the whole file at 300 and 150 DPI with no crop (4032 × 3024 px is 13.44 × 10.08 in at 300 DPI, 26.88 × 20.16 in at 150), through Q1's `printSize`. This is the description's "how large you can print before it looks soft".
- **The checker's sizes.** One ordered list of print sizes, drawn from PH1's 15 photo sizes and P1's larger poster sizes, so a 6000 × 4000 px camera file still finds a size where it turns `far` (PH1's list stops at 20x30). The canvas took this list (Q1 A): wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 8x8, 12x12, A4, A3, A2, A1. Sizes come from their existing records, never retyped.
- **A typed print size.** A width and height typed in inches or cm ("whats dpi for 10x11 print") gives the same DPI and verdict as a listed size; `readLength` reads the fields. With typed pixels (Q1's `readPixels`) this is the "dpi calculator" path, no upload needed (canvas Q5 A).
- **Pixels a size needs.** No new rule: the pixels for a print size at 300 or 150 DPI come from `pixelSize`, so 3.5 × 5 in at 300 DPI is 1050 × 1500 px, as PH1 and P1 already say.
- **The DPI a file stores.** The DPI number written in a file's header, read from its first bytes: JPEG JFIF density, JPEG EXIF XResolution and YResolution with their unit, PNG pHYs. A file with none, or an unknown format, has no stored DPI. The page shows it next to the real answer: the stored number does not change how a file prints; the pixels do. The canvas shows it (Q3 A) in one line under the file name.
- **Check record.** The date the verdict edges were checked and the sources, as `PHOTO_CHECK` and `DPI_CHECK` do. Task 1.2 writes `verification.md`.
- **Refusals.** No DPI for a pixel side that is not a whole number of at least 1, or a print side that is not a positive finite number; no stored DPI for a header that is cut short or holds a zero or absurd density.
- Not here: writing a DPI into a file (Q3, T19), upscaling, a crop the visitor drags (PH1 owns it), and any converter UI (Q1).

Backlog: read 2026-12-20 on `main` at PR 79's merge (`_Next id:_` BL-211). No item is in this area. BL-209 (`pixelSize`'s half-up misround, which Q2's "needs at 300 DPI" column would use) shipped with T17 phase 2 and is gone from the file; BL-210 (Q1's post-launch checks) is Q1's. BL-135 (F7 PNG download on an iPhone, gated on an iOS run whose photo picker never handed the file over) touches the same picker; the page change notes it and does not take it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for Q2:
  - a file's pixel size at a print size gives its DPI, the print turned to the file and cropped to fill;
  - the DPI is written as a whole number, rounded down;
  - every DPI gets one of three verdicts, with its word;
  - the largest listed size each verdict reaches, and the uncropped size at 300 and 150 DPI;
  - the checker's ordered size list, from the existing size records;
  - a typed print size in inches or cm gets the same answer as a listed one;
  - the DPI a JPEG or PNG stores in its header;
  - the verdict check record;
  - no answer for pixels that are not whole, a print side that is not positive, or a header that is cut short.

  The existing requirements do not change. `photoCrop`, `pixelSize`, `printSize` and `readPixels` keep their scenarios; Q2 reuses their code.

## Impact

- Code:
  - new `packages/sizes/src/dpi.ts` and `packages/sizes/src/__tests__/dpi.test.ts`, with small JPEG and PNG header fixtures built as bytes in the test;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. Q2 stays `live: false`; its `site-map.ts` entry already exists.
- Dependencies: none added. The header reader is a few dozen lines over a `Uint8Array`; no EXIF library. No paid API.
- Tests: new unit tests only. No existing test is edited.
- Data: `verification.md` records the verdict edges' sources, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Branch: `t18-dpi-checker-engine`, cut from `origin/main` at PR 79's merge (T17 phase 2, merged 2026-12-19); new backlog ids start at BL-211.
- Tracker: T18 becomes `In progress` at archive (the page change completes it).
- For the page change, noted here so it is not lost. The approved canvas: https://claude.ai/artifact/PoTM1s5hR5FJo914wDqdSo, version 1797774687-76b6, approved 2026-12-20 (Q1–Q7 option A, colour option A). The SEO guide's Q2 rows, verbatim:
  - URL `/dpi-checker`. Head keyword "dpi checker" (2,400 / 24).
  - Title "DPI Checker & Calculator for Photo Prints", with the " | Frame Sizes" suffix.
  - h1 "DPI Checker and Calculator".
  - Description "Upload an image to see its DPI at every print size, marked by how sharp it will print. Find out how large you can print before it looks soft." (changed 2026-12-20 from "marked green, yellow or red", colour option A)
  - Secondary keywords: dpi calculator (2,900) · 300 dpi (1,900) · how to check dpi (1,300) · how to find dpi of image (1,000) · photo resolution for printing (170). The guide notes "dpi calculator" is the bigger key and sits in the title and h1.
  - The research's Keywords tab holds ten more Q2 keys: 3.5 image 300 dpi is what in pixels (1,900 / 25), whats dpi for 10x11 print (1,600 / 8), print to size (1,300 / 24), check dpi (1,000 / 0), how to tell dpi of image (1,000 / 25), how to check dpi of image (880 / 11), high resolution images for printing (320 / 23), best resolution for printing photos (170 / 24), poster sizes in pixels (140 / 6). The first two are worked examples for the widget (a 3.5 × 5 print, a typed 10x11 size).
  - The description is a promise: the widget takes an upload, shows a DPI at every listed size with a verdict (a word and a colour), and says the largest size before it looks soft.
  - Sibling boundaries: Q1 (`/pixels-to-inches`) is number-only and gives no verdict; Q2 links to it for the formula. Q3 (T19, `/change-dpi`) writes a DPI into a file; Q2 only reads it. PH1 owns the crop preview and the drag; Q2 shows the cut share as a fact, not a crop tool. P1, PH1 and PH2 state pixels at 300 DPI per size.
  - Links at go-live: `<IfLive page="Q2">` blocks on P1, PH1 (three), PH2, F7 and Q1, and `outside` entries for Q2 in Related tools on P1, F3, PH1 and PH2, start to render. Seventeen scenarios that say "no link points to `/dpi-checker`" flip: `actual-size` (6), `photo-print-sizes` (3), `art-print-sizes` (2), `frame-mockup` (2), `pixels-to-inches` (2) and `poster-sizes` (2). The page change carries MODIFIED deltas for them, and their tests need edits the user approves. Q1's breadcrumb gains "Print quality", linking to `/dpi-checker`, once its hub head is live (`breadcrumbTrail` adds the hub crumb only when the head is live and is not the page itself, so Q2's own trail is Home › DPI checker). No test names Q2 or `/dpi-checker` today, so no test breaks at go-live beyond the 17 scenarios' tests.
