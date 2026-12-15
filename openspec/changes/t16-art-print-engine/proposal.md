# Proposal

## Why

Tracker row T16 is the PH2 page, "Art print sizes: ratio → no-crop list" (`/art-print-sizes`), the second page of the Photo & print hub. Its keywords are small and easy: "art print sizes" (590 / KD 5), "standard art print sizes" (480 / KD 4) and "standard print sizes for art" (140 / KD 13). The research names the widget: "Artwork ratio (or pixels) → print sizes that fit without cropping", unique by its "ratio input, 'no-crop' list (artists / designers)". The SEO guide's description promises three things: the visitor enters an aspect ratio or a pixel size, gets the standard art print sizes that fit without cropping, and sees frame sizes to match.

PH2 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T15 ran the same way):

1. This one, `t16-art-print-engine`: PH2's art print sizes grouped by shape, a check record, the rule for which sizes fit an artwork without cropping, the name of an artwork's ratio, and the frames that match each size, in the size engine, with no UI and no page.
2. A page change, `t16-art-print-sizes`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and PH2 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change. The canvas (https://claude.ai/artifact/YNpLbZvnmrtHvFWYkakAVr, version 1797316799-eb87) was approved 2026-12-15 with option A on every question; it settled the group lines and the order of the lists (design.md, "Canvas answers").

Some of it exists. The frame catalog holds most US sizes (`findFrame`), PH1 holds 16x24, P1 holds 24x30 and 30x40, P2 holds 22x28, the A-series sizes A4 to A1 exist (`ACTUAL_SIZES`, `A_FRAMES`, `fromMm`), `cutOf` (F7, shared with PH1) gives how much a shape cuts, `pixelSize` gives pixels at 300 DPI, and `posterFrames` (F6) names the standard frames that hold a print with a mat. What is missing is PH2's own list (8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 are in no list), the fit rule, the ratio name, and a "frame of the print's own size" rule: F6's frame without a mat matches the print as a measured inside size within ⅜ in, so it names an A4 frame (11.7 in tall) for an 8x12 print (12 in tall), which cannot hold it.

## What Changes

- New module `packages/sizes/src/art-prints.ts` in the size engine. Lengths in inches; an artwork is any two positive numbers (pixels, inches, cm or ratio terms), since only their ratio counts.
- **PH2's art print sizes.** A list of its own, upright, in eight groups by shape, the way print sellers group printable art files, each group with its own short use line (draft; the canvas settles the words):
  - 2:3: 4x6, 8x12, 12x18, 16x24, 20x30, 24x36.
  - 3:4: 6x8, 9x12, 12x16, 18x24, 30x40.
  - 4:5: 4x5, 8x10, 16x20, 24x30.
  - 11:14: 11x14, 22x28.
  - 5:7: 5x7, 10x14, 20x28.
  - ISO A: A5, A4, A3, A2, A1.
  - Square: 8x8, 10x10, 12x12, 16x16, 20x20.
  - US paper: 8.5x11 (letter), 11x17 (tabloid).
  - Every size another list already holds is built from that record, so one size never has two values. 8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 are new; none joins another list.
  - The list is a draft. This change checks every size at US art print sellers (`verification.md`); a size that fails is dropped with `/opsx:update`.
- **Fits without cropping.** For an artwork, every size turned to it (landscape art, landscape prints) with the share it cuts, by `cutOf`. A size fits when it cuts at most 0.5%: A-series sizes rounded to the millimetre are up to 0.3% off 1:√2, and 0.5% of a 24 in side is ⅛ in, under a frame's ¼ in lip. Sizes cutting up to 3% are "close" (11x14 for a 4:5 artwork cuts 1.8%, 11x17 for 2:3 cuts 2.9%). When nothing fits or is close (16:9, 1:2), the sizes that cut least, within one percentage point, are named (11x17 cuts 13.1% of a 16:9 artwork). Whether the page shows close and closest sizes is canvas Q5 and Q6.
- **The artwork's ratio.** A name for it: `2:3`, `3:2`, `16:9` in the lowest whole numbers when both are whole and neither term passes 30, else short side 1 with two decimals (`1:1.41`).
- **Frames to match.** For each size: the frame of exactly its size when one is sold ready-made (a catalog frame; A4 and A3 by F4's metric frames; A2 and A1 by name, as F6 does), else none; the standard frames that hold it with a mat and, when there are none, the frame a 2 in mat needs, both as F6's `posterFrames` gives them. 8x12 gets no frame of its own size, and 11x14, 11x17 (pre-cut), 12x16 and 12x18 with a mat.
- **Pixels.** No new rule: the page calls `pixelSize` at 300 DPI (8x12 is 2400 × 3600, A4 2480 × 3508).
- **Check record.** The date PH2's sizes were checked and the sellers they were checked against, as `PHOTO_CHECK` does.
- **Not a usable artwork.** An artwork whose side is not a positive finite number, or whose long side is more than 10 times its short side, gets no answer.

Backlog: read 2026-12-15. BL-119 (24x30 and 30x40 frames at retail) and BL-17 (20x30 and 27x40 frames with a mat) wait for "the next size data check". This change runs one, and PH2 lists 24x30 and 30x40 art prints that today get no frame of their own size, so BL-119 bears directly on "frames to match". Both are folded into the check as record-only rechecks, as T9 and T15 did: a catalog change would edit F1, F2, F4, F5 and existing tests, so evidence that asks for one goes to the user first; with no change, each note gets the new date. BL-118 (a wide table scrolls on a phone) and BL-128 (no size-table cell spills into the next column) are page work for the phase 2 change. No other item is in the engine's area.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for the art print sizes:
  - the art print list, in eight shape groups, each group with a use;
  - the list says when and against what it was checked;
  - which sizes fit an artwork without cropping, which come close and which cut least;
  - the name of an artwork's ratio;
  - the frame of a size's own size and the frames that hold it with a mat;
  - no answer for an artwork that is not a usable size.

  The existing requirements do not change. F6's poster frame requirements and F7's cut rule keep their scenarios; PH2 reuses their code.

## Impact

- Code:
  - new `packages/sizes/src/art-prints.ts` and `packages/sizes/src/__tests__/art-prints.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. PH2 stays `live: false`; its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited (BL-17 and BL-119 ask first).
- Data: `verification.md` records the sizes' sources and the BL-17 and BL-119 rechecks, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Tracker: T16 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's PH2 rows, verbatim:
  - URL `/art-print-sizes`. Head keyword "art print sizes" (590 / KD 5).
  - Title "Art Print Sizes: Find the Fit for Your Ratio", with the " | Frame Sizes" suffix.
  - h1 "Art Print Sizes".
  - Description "Enter your artwork's aspect ratio or pixel size and get the standard art print sizes that fit without cropping, with frame sizes to match."
  - Secondary keywords: standard art print sizes (480) · standard print sizes for art (140). The research's Keywords tab has no other PH2 keys.
  - The description is a promise: the widget takes a ratio or a pixel size, lists the sizes that fit without cropping, and names frames for them.
  - Sibling boundaries: PH1 shows the crop of a photo at each photo print size and owns "5:7 print sizes", so PH2's 5:7 heading uses other words and PH2 never shows a crop. F6 picks a frame for a poster and F5 sizes a mat; PH2 names the frames, then links to them. Q2 (T18) owns print quality: PH2 states pixels at 300 DPI as a fact and gives no verdict.
  - Links: PH2 sits in the Photo & print hub under PH1. F7 already links to PH2 in its copy once live (`IfLive page="PH2"`), and F5 already lists PH2 in Related tools (`outside={["PH2"]}`). `apps/web/src/lib/__tests__/site-map.test.ts` uses PH2 as its example of a page that is not live (lines 44 and 154), so that test needs a new example at go-live (an existing-test edit: the user approves it).
  - A ready-made frame for a turned print has a turned id (`artFrames(12x18 turned).own.id` is `18x12`, as F6 names landscape frames), while A frames keep `A4`. The page names the print by its upright id (canvas Q9 A); where it names the own frame, it writes the frame from its size, not `own.id`, so a landscape 12x18 row never reads "18x12 frame" beside "12x18" (phase review, 2026-12-15).
  - A-series lengths are written with one decimal (`8.3 × 11.7 in`, as P1 writes them), not by `writeSize`'s raw inches.
