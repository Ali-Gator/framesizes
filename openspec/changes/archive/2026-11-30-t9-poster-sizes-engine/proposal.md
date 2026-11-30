# Proposal

## Why

Tracker row T9 is the P1 page, "Poster size chart (US + A-series), compare overlay" (`/poster-sizes`), the Posters hub head. "poster sizes" is the site's biggest head keyword (22,200 / KD 43; 30 keys, about 105,000 searches a month). The research names the widget: "Poster chart (US + A-series) with true-scale preview and compare overlay", unique by its poster presets and "compare 2–3 sizes overlay". "poster sizes on wall" (1,000 / KD 9) was moved to P1 for that overlay (SERP overlap 4 with "poster sizes").

P1 had no approved design when T9 started, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T4 to T8 ran the same way):

1. This one, `t9-poster-sizes-engine`: P1's size list, pixel sizes, a check record, a multi-poster wall scene and the comparison numbers in the size engine, with no UI and no page.
2. A page change, `t9-poster-sizes`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and P1 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change. The P1 canvas (https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC, version 1796062247-b830) was approved on 2026-11-30, before this change was applied: option C on Q1 (24x30 and 30x40 added, 16 sizes) and option A on Q2–Q10. Its engine answers are folded in here (`design.md`, "Canvas answers").

Some of it exists: F6's `POSTERS` holds ten poster sizes, `fromMm` stores A-series sizes from millimetres, `toCm` and `writeSize` write sizes, and `wallScene` hangs a frame and one second frame beside a sofa, a person or a door. What is missing is the chart's own size list (with A4, A0 and the sizes past 27x40), pixel sizes at a print resolution, a scene that hangs two or three posters at once, and the numbers that say how two sizes differ.

## What Changes

- New module `packages/sizes/src/poster-sizes.ts` in the size engine. Lengths are in inches; A-series sizes are stored from their millimetre sizes.
- **P1's poster sizes.** A list separate from F6's `POSTERS`, upright, US then A-series, each with its own use line (the canvas's lines; they are not F6's or the catalog's lines, so the tables do not repeat each other):
  - US: 8.5x11 (Letter), 11x17 (Tabloid), 12x18, 16x20, 18x24, 20x30, 24x30, 24x36, 27x40, 30x40, 36x48.
  - A-series (ISO 216): A4 (210 × 297 mm), A3 (297 × 420 mm), A2 (420 × 594 mm), A1 (594 × 841 mm), A0 (841 × 1189 mm).
  - Each entry is built from an existing record where one exists (`findFrame` for the catalog sizes, `ACTUAL_SIZES` for A4 and A3, F6's `A_FRAMES` for A2 and A1), so the same size never has two values. 24x30, 30x40, 36x48 and A0 are new; none of them joins the frame catalog.
  - The SEO guide's description names "11x17, 18x24, 24x36, 27x40 and A-series" and calls the list a draft. This change checks it against US print retailers and ISO 216 (`verification.md`); a size that fails is dropped with `/opsx:update`.
- **Pixels.** A size at a print resolution gives its pixel width and height, each rounded to the nearest whole pixel: 24x36 at 300 DPI is 7200 × 10800 px; A3 is 3508 × 4961 px; A1 is 7016 × 9933 px. The function is generic (any size, any positive DPI), so Q1 and Q2 can reuse it. Which resolutions the page shows is a canvas question (recommended: 300 DPI, with 150 DPI for the large sizes in copy).
- **Check record.** The date P1's sizes were checked and the sources, as `CHECK` does for the frame catalog, so the page can show a "last checked" line, as the SEO guide asks.
- **Posters on a wall.** A new scene hangs one to three posters at true scale, unframed, beside the sofa, the person or the door, by `wallScene`'s rule: above the sofa each bottom edge is 8 in above its back; beside a person or a door each centre is 57 in above the floor; every poster centred on one line. Largest first, so the page can draw it behind. `wallScene` and its tests do not change. Every P1 size, in either orientation, fits the 96 in wall (A0 above the sofa tops out at 88.8 in).
- **How two sizes differ.** For the posters being compared (all facing the same way), smallest area first, each one's area as a multiple of the smallest (one decimal) and its extra width and height: 24x36 is 2 times the area of 18x24, 6 in wider and 12 in taller; 24x36 is 4.6 times 11x17.
- **Not a positive size.** The pixel call and the comparison give no answer for a size or a DPI that is not a positive number.

Backlog: read 2026-11-29. Two items wait for "the next size data check", and this change runs one, so both are folded into its check, recorded only:

- BL-17 (20x30 and 27x40 mat pairings): look again at how they are sold with a mat.
- BL-119 (24x30 and 30x40 frames at retail): count how many retailers sell them. P1 now lists 24x30 and 30x40 as poster sizes (canvas Q1 C); whether they become catalog frames for F6 is still BL-119's question.

A change to either would edit the frame catalog and existing tests (F1's "No mat", "4x6 to 27x40", F2's "all 19"), so the evidence goes to the user before any data or test edit; with no change, each note gets the new check's date. BL-74 (`ScalePreview`'s unused `unit` prop) is UI: it goes to the page change if P1 reuses that component. No other item is in the engine's area.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for the poster size chart:
  - the chart's poster sizes, US then A-series, each with a use;
  - a size at a print resolution gives its pixel size;
  - the chart's sizes say when and against what they were checked;
  - one to three posters hang together on the wall scene;
  - compared posters say how much bigger each one is;
  - a size or resolution that is not a positive number gets no pixel or comparison answer.

  The existing requirements do not change.

## Impact

- Code:
  - new `packages/sizes/src/poster-sizes.ts` and `packages/sizes/src/__tests__/poster-sizes.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. Nothing on the site changes; P1 stays `live: false`. Its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited (BL-17 and BL-119 ask first).
- Data: `verification.md` records the sizes' sources and the BL-17 and BL-119 rechecks, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Tracker: T9 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's P1 rows, verbatim:
  - URL `/poster-sizes`. Head keyword "poster sizes" (22,200 / KD 43).
  - Title "Poster Sizes: Standard Dimensions Chart", with the " | Frame Sizes" suffix (53 characters in all).
  - h1 "Standard Poster Sizes and Dimensions".
  - Description "Standard poster sizes and dimensions in inches, cm and pixels: 11x17, 18x24, 24x36, 27x40 and A-series. Compare two or three sizes at true scale."
  - Secondary keywords: standard poster sizes (12,100) · poster default size (12,100) · poster dimensions (12,100) · common poster sizes (8,100) · poster size (8,100) · average poster size (3,600) · what is standard poster size (1,900).
  - From the research's Keywords tab, also P1's: poster sizes on wall (1,000) · compare poster sizes (210) · poster sizes comparison (260) · small poster sizes (260) · popular poster sizes (480) · typical poster sizes (1,300) · poster print dimensions (1,600) · poster paper size (880) · how big is a poster (480), and the question forms ("what is the average poster size", "what size is a poster", "what is a normal poster size"), which become the questions.
  - Page type Chart: h1 → answer paragraph → widget → h2 chart table → h2 per size group → h2 how to choose → h2 Questions → h2 Related tools.
  - Links: P1 must link F6 and Q2 (Q2 only once it is live); the anchor "poster sizes" always means `/poster-sizes`. P1 is the Posters hub head, so its breadcrumb is Home › Poster sizes, and it becomes the header's "Posters" link. At go-live F1, F6 and F7 gain P1 in Related tools, and F6's and F7's copy links to it.
  - Sibling headings: F6 already has small, large and A-series group h2s; P1's group headings use other words (no two pages share a heading text).
  - The table lists poster sizes in inches, cm and pixels. It never maps a poster to a frame: that is F6.
  - Alt formulas: "Standard poster sizes chart from 8.5x11 to 36x48 inches" (chart), "18x24 and 24x36 posters compared at the same scale" (comparison), "24x36 poster at true scale next to a three-seat sofa" (wall).
