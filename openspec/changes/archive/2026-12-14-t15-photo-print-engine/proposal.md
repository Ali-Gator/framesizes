# Proposal

## Why

Tracker row T15 is the PH1 page, "Photo print sizes + crop preview per size" (`/photo-print-sizes`), the head of the Photo & print hub. Its keyword group is the site's third largest: 33 keys, about 79,000 searches a month, head "standard photo print sizes" (6,600 / KD 18) with "photo sizes", "standard photo sizes" and "picture sizes" at 9,900 each. The research names the widget: "Print chart + upload a photo → see the crop at 4x6, 5x7, 8x10, wallet", unique by its "photo upload, crop preview per size". The SERP is print-lab guides with no tool.

PH1 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T9 to T13 ran the same way):

1. This one, `t15-photo-print-engine`: PH1's photo print sizes, their shapes, a check record and the crop each size makes of a photo, in the size engine, with no UI and no page.
2. A page change, `t15-photo-print-sizes`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and PH1 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change.

Some of it exists: the frame catalog holds 4x6 to 20x30 and the 8x8 and 12x12 squares (`findFrame`), `writeSize` writes inches and cm, `pixelSize` (T9) gives pixels at any DPI, and F7's mockup computes how much of an artwork an opening cuts (`cutOf`, private) and which part shows (`visiblePart`, with a focus point). What is missing is PH1's own list (wallet, 3.5x5, 16x24 and the small squares are in no list), each size's shape, and a crop that turns a print to the photo it is asked for.

## What Changes

- New module `packages/sizes/src/photo-prints.ts` in the size engine. Lengths in inches, photos in pixels.
- **PH1's photo print sizes.** A list of its own, upright, in three groups, each with its own use line (as the approved canvas settled them; not F1's, F6's or P1's lines, so sibling tables do not repeat each other):
  - Small prints: wallet (2.5 × 3.5 in), 3.5x5, 4x6, 5x7.
  - Enlargements: 8x10, 8.5x11, 11x14, 12x18, 16x20, 16x24, 20x30.
  - Square prints: 4x4, 5x5, 8x8, 12x12.
  - Sizes the frame catalog holds (4x6, 5x7, 8x10, 8.5x11, 11x14, 12x18, 16x20, 20x30, 8x8, 12x12) are built from `findFrame`, so one size never has two values. Wallet, 3.5x5, 16x24, 4x4 and 5x5 are new; none joins the frame catalog.
  - The SEO guide's description ("from wallet to 20x30") calls the range a draft. This change checks every size at US photo labs (`verification.md`); a size that fails is dropped with `/opsx:update`. Wallet's size is checked, not assumed.
- **Shape.** Each size names its width-to-height ratio in whole numbers: 4x6 is 2:3, 5x7 and wallet 5:7, 8x10 and 16x20 4:5, 11x14 11:14, squares 1:1. The research keeps "5:7 print sizes" on PH1.
- **Crop per size.** For a photo in pixels and a print size, the engine turns the print to the photo (landscape photo, landscape print) and gives the share of the photo the print cuts and the part that prints, centred, with F7's focus point to slide it. It reuses F7's rule: `cutOf` is exported from `mockup.ts` unchanged, and `visiblePart` is called as it is, so F7 and PH1 never disagree on a cut. A 4032 × 3024 phone photo loses 11.1% at 4x6, 4.8% at 5x7 and 6.3% at 8x10; a 6000 × 4000 camera photo loses nothing at 4x6.
- **Pixels.** No new rule: the page calls `pixelSize` at 300 DPI (4x6 is 1200 × 1800, 8x10 2400 × 3000, 20x30 6000 × 9000). It stays in `poster-sizes.ts` (design decision 4).
- **Check record.** The date PH1's sizes were checked and the photo labs they were checked against, as `POSTER_CHECK` does, for the page's "last checked" line.
- **Not a positive size.** A photo or print whose side is not a positive number gets no crop answer.

Backlog: read 2026-12-13. Two items wait for "the next size data check": BL-17 (20x30 and 27x40 frames sold with a mat) and BL-119 (24x30 and 30x40 frames at retail). This change runs a data check, and 16x24, a common photo lab size, is exactly the print BL-17's 20x30 mat would hold. Both are folded into the check as record-only rechecks, as T9 did: a change to either would edit the frame catalog and existing tests, so the evidence goes to the user first; with no change, each note gets the new check's date. Two items are page work for the phase 2 change: BL-118 (show that a wide table scrolls on a phone) and BL-128 (no size-table cell spills into the next column), since PH1's table has six columns. No other item is in the engine's area.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for the photo print chart:
  - the chart's photo print sizes, wallet to 20x30 and four squares, each with a use;
  - each size names its shape;
  - the chart's sizes say when and against what they were checked;
  - each size says how much of a photo it cuts and which part prints, turned to the photo, with no answer for a size that is not positive.

  The existing requirements do not change. F7's cut and visible-part requirements keep their scenarios; PH1 reuses their code.

## Impact

- Code:
  - new `packages/sizes/src/photo-prints.ts` and `packages/sizes/src/__tests__/photo-prints.test.ts`;
  - `packages/sizes/src/mockup.ts`: `cutOf` gains an `export`, nothing else;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. Nothing on the site changes; PH1 stays `live: false`. Its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited (BL-17 and BL-119 ask first).
- Data: `verification.md` records the sizes' sources and the BL-17 and BL-119 rechecks, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Tracker: T15 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's PH1 rows, verbatim:
  - URL `/photo-print-sizes`. Head keyword "standard photo print sizes" (6,600 / KD 18).
  - Title "Standard Photo Print Sizes: Inches, cm, Pixels", with the " | Frame Sizes" suffix.
  - h1 "Standard Photo Print Sizes".
  - Description "Standard photo print sizes from wallet to 20x30, in inches, cm and pixels at 300 DPI. Upload a photo to preview the crop at 4x6, 5x7 and 8x10."
  - Secondary keywords: photo sizes (9,900) · standard photo sizes (9,900) · picture sizes (9,900) · photo print sizes (4,400) · 8x10 photo prints (3,600) · 4x6 print size (2,400). The guide notes "photo sizes" is the research's biggest key and stays a secondary, since the h1 names what the page does.
  - From the research's Keywords tab, also PH1's: photo developing sizes (5,400) · print sizes (2,900) · picture print sizes (2,400) · common photo sizes (2,400) · 8x10 prints (2,400) · standard picture print sizes (1,900) · common photo print sizes (1,600) · normal photo print size (1,600) · wallet print size (1,600; moves to N1 when that page launches) · standard print sizes (1,300) · common picture print sizes (1,000) · photo sizes print (1,000) · print sizes chart (590) · photo sizes chart (590) · typical photo sizes (590) · photo paper sizes (480) · photo print sizes in inches (390) · 4x6 photo print size (390) · 5:7 print sizes (320) · 8x10 print size (260) · photo sizes comparison (210) · examples of photo sizes (210), and the question forms ("what are standard photo print sizes", "what are the standard photo sizes", "what is a standard photo print size", "what are photo sizes"), which become the questions.
  - Page type Chart: h1 → answer paragraph → widget → h2 chart table → h2 per size group → h2 how to choose → h2 Questions → h2 Related tools.
  - Links: PH1 must link F1 and Q2 (Q2 only once it is live). PH1 is the Photo & print hub head, so its breadcrumb is Home › Photo print sizes. At go-live F1, F3 and F4 must link to PH1 (their rows in the guide's internal-link table), and `apps/web/src/lib/__tests__/site-map.test.ts` uses PH1 as its example of a page that is not live, so that test needs a new example (an existing-test edit: the user approves it).
  - Sibling headings: F1, F6 and P1 already have size-group h2s ("Small poster sizes…" and the like); PH1's use other words.
  - The table lists photo print sizes in inches, cm, pixels and shape. It never maps a print to a frame: that is F1 and F5.
  - Alt formulas: "Standard photo print sizes chart from wallet to 20x30 inches" (chart), "4x6 and 8x10 photo prints compared at the same scale" (comparison). The visitor's upload gets a fixed, unindexed label ("Your photo").
  - The photo stays in the browser; nothing is uploaded to a server (as on F2 and F7).
