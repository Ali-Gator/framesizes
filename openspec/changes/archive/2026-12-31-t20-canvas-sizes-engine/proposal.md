# Proposal

## Why

Tracker row T20 is the C1 page, "Canvas sizes: depth selector, artist formats tab; affiliate block" (`/canvas-sizes`), the only page of the Canvas hub and the last of the 19 launch pages that is not live. The research gives it 12 keys and 18,070 searches a month, led by "canvas sizes" (8,100 / KD 33), and names the widget: a canvas chart with depth (0.75 / 1.5 in), an on-wall preview and an "artist formats" tab (US, French figure, landscape and marine). The SEO guide's description promises the same: sizes for prints and painting, in inches and cm, both depths, any size on a wall, and artist formats.

C1 had no approved design when this was proposed, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T15 to T19 ran the same way):

1. This one, `t20-canvas-sizes-engine`: C1's canvas sizes, the French formats, the two depths with the print file each needs, and where a canvas fits on the drawn wall, in the size engine, with no UI and no page.
2. A page change, `t20-canvas-sizes`, proposed once this change is applied. It covers the widget, the copy, the SEO head values and C1 going live.

The canvas is approved: https://claude.ai/artifact/JQzKxKjnb6FtRyF2Twpkvq, version 1798657030-316b, 2026-12-30, option A for Q1 to Q11 (the record is under "Design source" in CLAUDE.md). It was drawn from `designer-prompt.md` in this change, which stays as it was sent. The canvas changes no number here and adds a rule: a canvas too tall upright is shown on its side. The data check of 2026-12-31 (`verification.md`) then changed three things the canvas draws, and the owner approved following it the same day; they are listed under Impact.

Most of the math exists. 19 of the 26 draft sizes are in another list, `posterScene` (P1) hangs one unframed piece at true scale beside a sofa, a person or a door, and `pixelSize` gives pixels at 300 DPI. Missing are C1's own list, the French formats, anything about depth, and a ceiling check: `posterScene` never had a poster too tall for the wall. Above the sofa there are 54 in of drawn wall, and a 40x60 or a French 120 hung upright is taller.

## What Changes

- New module `packages/sizes/src/canvas.ts` in the size engine. Lengths in inches.
- **C1's canvas sizes.** A list of its own, upright, in five groups, each group with a use line. Every size says whether it is sold both as a canvas print and as a blank canvas for painting, or as a print only (16x24), and six are marked common:
  - Small: 5x7, 8x10, 9x12, 11x14, 12x16.
  - Medium: 16x20, 16x24, 18x24, 20x24.
  - Large: 20x30, 24x30, 24x36, 30x40, 36x48, 40x60.
  - Square: 8x8, 10x10, 12x12, 16x16, 20x20, 24x24, 30x30, 36x36.
  - Panoramic: 10x20, 12x24, 12x36.
  - A size another list holds is built from that record, so one size never has two values. 40x60, 24x24, 30x30, 36x36, 10x20, 12x24 and 12x36 are new; none joins another list.
  - Every size was checked at US sellers of canvas prints and of blank canvas (`verification.md`). None was dropped; 9x12 and 40x60 turned out to be sold for both.
- **French formats.** The 20 numbers from 0 to 120, each as Figure, Landscape (Paysage) and Marine: 60 sizes, from whole centimetres. Each series has a use line and the way it usually hangs: Figure upright, Landscape and Marine sideways.
- **Two depths.** ¾ in and 1½ in, each with a use line.
- **The print file for a wrapped canvas.** The front plus, on every side, what printers most often ask for at that depth: 1 in for ¾ in, 2 in for 1½ in. A 16x20 canvas needs an 18 × 22 in file at ¾ in, and 20 × 24 in at 1½ in, 6000 × 7200 px at 300 DPI. This gives the depth selector a number that changes.
- **On the wall.** One canvas, either way round, hangs by the wall scene's rule, and the engine says whether it clears the 96 in ceiling. Of the 86 sizes, ten are too tall above the sofa when upright: 40x60 and the French 80, 100 and 120 in each series. All of them fit sideways, and all fit beside the person or the door.
- **Which way round to show it.** From the orientation the visitor wants and the reference, the engine gives the one to show: on its side when the canvas is too tall upright there, else the wanted one. It also says that upright is too tall, so the page can turn Portrait off and give the reason. The wanted orientation is an input and is never changed, so the canvas stands up again where it fits.
- **Check record.** The date the sizes were checked and the sellers they were checked against.
- **No answer** for a size that is not a positive number, or a depth other than the two.

Not here: comparing sizes (P1), naming a frame for a canvas (F6 says a canvas takes a frame of its own size), a print quality verdict (Q2), uploads, custom sizes (the approved canvas keeps to the listed sizes, Q11), floater frames, and the affiliate block (see Impact).

Backlog: read 2026-12-30 (`_Next id:_` BL-244). BL-17 (20x30 and 27x40 frames with a mat) and BL-119 (24x30 and 30x40 frames at retail) wait for "the next size data check". This change runs one, so both are folded in as record-only rechecks, as T9, T15 and T16 did: a catalog change would edit F1, F2, F4, F5 and existing tests, so evidence that asks for one goes to the user first. No other item is in the engine's area.

## Capabilities

### New Capabilities

None. The page's `canvas-sizes` capability comes with phase 2.

### Modified Capabilities

- `size-engine`: adds requirements for C1:
  - the canvas size list, in five groups, with what each size is sold for and the common six;
  - the list says when and against what it was checked;
  - the French formats, 20 numbers in three series;
  - the two canvas depths;
  - the print file a wrapped canvas needs;
  - a canvas hangs on the wall scene and says whether it clears the ceiling;
  - a canvas too tall upright is shown on its side;
  - no answer for a canvas that is not a positive size or a depth that is not offered.

  The existing requirements do not change. P1's poster scene keeps its scenarios; C1 reuses its code.

## Impact

- Code:
  - new `packages/sizes/src/canvas.ts` and `packages/sizes/src/__tests__/canvas.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. C1 stays `live: false`; its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited (BL-17 and BL-119 ask first).
- Data: `verification.md` records the sizes' sources, the French table's, the depths', the wrap rule's, and the BL-17 and BL-119 rechecks, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Tracker: T20 becomes `In progress` at archive (the page change completes it).
- For the page change: where the engine differs from the approved canvas (owner approved 2026-12-31). The page takes these from the engine, not from the canvas:
  - 9x12 is for prints and painting, not painting only, so it has a print file like every other size. The "No print file" box and the chart's "No file" cells have no size left to show and are not built.
  - 40x60 is for prints and painting, not prints only. 16x24 is the one prints-only size.
  - ¾ in deep asks for 1 in on each side, not 1¼ in: a 16x20 file is 18 × 22 in, not 18½ × 22½ in, and every ¾ in file on the canvas changes the same way. The 1½ in files stay. Copy that says "the depth plus ½ in" is wrong for ¾ in. Printers differ (1 to 1½ in at ¾ in), so the page tells the visitor to check their printer's template.
- For the page change too, noted here so it is not lost. The four fixes the owner approved with the canvas, to build without a redraw:
  - on phones the depth buttons go above the print file they change;
  - the widget's "Sold as" becomes "Sold for", the chart's words;
  - the header keeps the live order, the language button before in/cm;
  - the "8x10 canvas" shop block stays out until T21.
- For the page change too, the SEO guide's C1 rows, verbatim:
  - URL `/canvas-sizes`. Head keyword "canvas sizes" (8,100 / KD 33).
  - Title "Canvas Sizes Chart: Prints & Painting", with the " | Frame Sizes" suffix.
  - h1 "Standard Canvas Sizes".
  - Description "Standard canvas sizes for prints and painting, in inches and cm, with 0.75 and 1.5 inch depths. Preview any size on a wall or browse artist formats."
  - Secondary keywords: standard canvas sizes (1,900) · common canvas sizes (1,600) · canvas sizes chart (1,000) · painting canvas sizes (1,000) · artist canvas sizes (720). Affiliate key: 8x10 canvas (2,900).
  - More C1 keys in the research's Keywords tab: typical canvas sizes (1,300) · popular canvas sizes (720) · canvas sizes for painting (720) · large canvas sizes (480) · sizes for canvas prints (320) · square canvas sizes (210).
  - Sibling boundaries: "canvas sizes on wall" is F2's key, so C1 links to F2 and gives it no heading. F6 owns "painting frame sizes". P1 owns comparing sizes, Q2 owns print quality: C1 states pixels at 300 DPI as a fact.
  - Affiliate block: T20's row names one, and it waits for T21, as F3's and G1's do. No program is wired, and T21 updates the Privacy Policy before any affiliate link ships. The canvas draws the block (Q9), so T21 has a design.
  - C1 going live adds a sixth hub to the header (T18 had to rework it to fit five in German; the canvas draws six: 10 px link padding at 600, and two rows up to 1119 px on pages with the language button), the Canvas crumb, and C1 in F1's, F2's and PH2's Related tools, where it is already listed.
  - Existing tests and specs that assume C1 is not live change at go-live, and the user approves each test edit. At least: `apps/web/src/lib/__tests__/seo.test.ts` (line 237), `apps/web/src/lib/__tests__/site-map.test.ts` (lines 44 and 160, and the list of live hubs at line 71), `e2e/photo-prints-content.spec.ts` (the header's hubs, line 433) and its `photo-print-sizes` scenario, `e2e/shell.spec.ts` (five hub links, line 26), the `dpi-checker` spec's line on when the hub links join the logo's row, `e2e/art-prints-content.spec.ts` (line 351), and the `art-print-sizes` scenarios that say no link points to `/canvas-sizes`. No other launch page is left to take C1's place as the example of a page that is not live, so those tests need a made-up page.
