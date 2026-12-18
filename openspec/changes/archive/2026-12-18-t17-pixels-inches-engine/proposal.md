# Proposal

## Why

Tracker row T17 is the Q1 page, "Pixels ↔ inches converter" (`/pixels-to-inches`), the first page of the Print quality hub. It carries the hub's biggest keyword: "pixels to inches" (12,100 / KD 41), with 13 keys and 31,970 searches a month in the research, most of them KD 10 to 29 ("inches to pixels" 4,400 / KD 12, "inches to pixels converter" 2,400 / KD 10, "pixels to inches calculator" 1,300 / KD 10). The research names the widget: "Converter: px ↔ in with DPI field and a swap button", unique as a "number-only converter, no upload". The SEO guide's description promises three things: convert both ways at any DPI, 72, 150 or 300 DPI to choose, and one button that swaps the direction.

Q1 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T15 and T16 ran the same way):

1. This one, `t17-pixels-inches-engine`: pixels to a print size in inches and cm at a DPI, the written form of the result, the DPI presets with a check record, and the refusals, in the size engine, with no UI and no page.
2. A page change, `t17-pixels-to-inches`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and Q1 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change. The canvas, https://claude.ai/artifact/TqZ6a2PEgYZ7uqqkus5i3M (version 1797602839-8839), was approved 2026-12-18 and is recorded under "Design source" in CLAUDE.md; its answers are folded in below ("Canvas answers").

Some of it exists. `pixelSize` (P1) already turns inches into whole pixels at a DPI, half up, and P1, P2, PH1 and PH2 use it; Q1's inches-to-pixels direction reuses it, so the site has one rounding rule. `readLength` reads a typed length with fractions (`8 1/2`, `8½`), `CM_PER_INCH` and `toCm` convert units, and the header's in/cm switch is one site-wide preference. What is missing is the other direction (pixels to inches, which no page does), a written form fine enough for a converter (`writeSize` prints raw floats, so 1000 px at 300 DPI would read `3.3333333333333335 in`; `toCm` keeps one decimal), the presets, and the rule that pixels are whole.

## What Changes

- New module `packages/sizes/src/pixels.ts` in the size engine.
- **Pixels to inches.** A pixel width and height at a DPI give the print size in inches, each side the pixels divided by the DPI, unrounded: 1800 × 600 px is 6 × 2 in at 300 DPI, 12 × 4 in at 150 and 25 × 8.33 in at 72 (the research key "1800 x 600 pixels to inches", 1,000 / KD 16).
- **Inches to pixels.** No new rule: `pixelSize`. A length typed in cm is divided by `CM_PER_INCH` first, so 21 × 29.7 cm at 300 DPI is 2480 × 3508 px, the same as A4 on P1 and PH2.
- **The written length.** A converted length is written to the hundredth, trailing zeros dropped, in inches or cm: `3.33 in` / `8.47 cm` for 1000 px at 300 DPI, `6 in`, `6.5 in`. A length under half a hundredth writes `under 0.01 in` (or cm), as the canvas draws it.
- **The swap keeps the exact value.** Swapping the direction carries the exact length, not the written one: 1000 px → 3.33 in → back is 1000 px. Carrying the written 3.33 would give 999 px. The canvas took Q5 A: the page keeps the exact value, and the engine guarantees the round trip.
- **DPI presets.** 72, 150 and 300 DPI, as the SEO guide's description names them, each with a short use line, 300 the default. The canvas kept the draft words. Any other positive DPI can be typed. 96 DPI (the CSS and Windows screen pixel, the most common converter default per task 1.2) is a fourth preset on desktop only, between 72 and 150, approved by the user 2026-12-18 without a canvas redraw; the phone keeps the canvas's three chips.
- **Chart pixel lengths.** The page's chart (canvas Q6 A) lists twelve pixel lengths, 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000 and 6000, each printed at 72, 150 and 300 DPI with `printSize` and `writeConverted`. The list lives in the engine, as the other pages' charts do.
- **Reading a typed pixel count.** The pixel fields read whole numbers of at least 1. `1,920` reads as 1920 and is marked so the page can say "Read as 1920 px."; `1200.5` is refused with 1200 and 1201 named; empty, under 1 and not a number get their own refusals. The engine returns the kind, the page writes the words (canvas boards l to q).
- **Check record.** The date the preset uses were checked and the sources, as `PHOTO_CHECK` and `ART_CHECK` do. Task 1.2 checks the use lines and what the top converters offer as presets (`verification.md`).
- **Refusals.** No answer for a pixel side that is not a whole number of at least 1, or a DPI that is not a positive finite number. `pixelSize` already refuses a length or DPI that is not positive.
- Not here: an inches-to-pixels table of print sizes (canvas Q6 B, not taken: PH1 and P1 list those pixels), a DPI from pixels and inches (Q2's "dpi calculator", T18), and any quality verdict.

Backlog: read 2026-12-18 (backlog-17's copy, now on `main` with PR 77's merge; `_Next id:_` BL-209). No item is in this area. BL-17 and BL-119 wait for "the next size data check", but they are frame-catalog rechecks and Q1 checks no sizes, so they stay deferred for PH or C1's next check. BL-118 (a wide table scrolls on a phone) and BL-128 (no size-table cell spills) are page work; the canvas keeps the chart, so the page change folds them in.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for Q1:
  - a pixel size at a DPI gives its size in inches;
  - a converted length is written to the hundredth in inches or cm;
  - a length typed in cm converts to pixels through inches;
  - a pixel size survives the round trip to inches and back;
  - the DPI presets, their uses and the default;
  - the pixel lengths of the converter's chart;
  - a typed pixel count is read as whole pixels;
  - the preset check record;
  - no answer for pixels that are not whole or a DPI that is not positive.

  The existing requirements do not change. `pixelSize` keeps its scenarios; Q1 reuses its code.

## Canvas answers (approved 2026-12-18)

- Q1 A: width and height fields.
- Q2 A: opens on 1800 × 600 px at 300 DPI, showing 6 × 2 in.
- Q3 A, with one change: chips for 72, 150 and 300 plus an Other DPI field; only the picked DPI's use line shows, under the chips, so the phone keeps the whole widget above the fold. Added after task 1.2 (2026-12-18): a 96 chip at 48 rem and wider.
- Q4 A: lengths to the hundredth, no eighths.
- Q5 A: the swap keeps the exact value (1000 px → 3.33 in → 1000 px); editing a field drops it for that side.
- Q6 A: one chart, twelve pixel lengths at 72, 150 and 300 DPI, inches or cm.
- Q7 A: the header's in/cm switch sets the length fields and the result.
- Q8 A: the size, DPI and direction live in the query, written with `replaceState`.
- Q9 A: the result updates as the visitor types; no Convert button.

The page decisions that are not engine rules (query keys, Swap with an error, the error words) are in `design.md`, "Page decisions from the canvas", for the page change.

## Impact

- Code:
  - new `packages/sizes/src/pixels.ts` and `packages/sizes/src/__tests__/pixels.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. Q1 stays `live: false`; its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited.
- Data: `verification.md` records the preset uses' sources and the converters checked, with the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Branch: cut from `origin/main`, on PR 77's merge commit (backlog-17 merged 2026-12-18); new backlog ids start at BL-209.
- Tracker: T17 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's Q1 rows, verbatim:
  - URL `/pixels-to-inches`. Head keyword "pixels to inches" (12,100 / KD 41).
  - Title "Pixels to Inches Converter & Calculator", with the " | Frame Sizes" suffix.
  - h1 "Pixels to Inches Converter".
  - Description "Convert pixels to inches and inches to pixels at any DPI. Type a size, choose 72, 150 or 300 DPI, and swap the direction with one button."
  - Secondary keywords: inches to pixels (4,400) · convert pixels to inches (3,600) · inches to pixels converter (2,400) · pixels to inches calculator (1,300) · pixels to inches for printing (320).
  - The research's Keywords tab holds seven more Q1 keys: pixels to inches converter (1,900 / 28), converting pixels to inches (1,300 / 13), pixels conversion to inches (1,300 / 29), conversion of pixels to inches (880 / 11), convert pixels to inches calculator (880 / 20), 1800 x 600 pixels to inches (1,000 / 16), how many pixels to inches (590 / 13). They are variants of the head and the guide's five, so no heading needs them; "1800 x 600" is the widget's worked example.
  - The description is a promise: the widget converts both ways, offers 72, 150 and 300 DPI, and has a swap button.
  - Sibling boundaries: Q2 (T18, `/dpi-checker`) owns uploads, the DPI a file has at each print size, "dpi calculator" and every quality verdict ("sharp enough", green / yellow / red); it also holds "3.5 image 300 dpi is what in pixels" (1,900), so Q1 may use 3.5 in as an example but does not target that phrase. Q3 (T19, `/change-dpi`) owns writing DPI into a file. Q1 is number-only: no upload, no verdict. P1, PH1 and PH2 state pixels at 300 DPI per size; Q1 links to them for sizes.
  - Links: P2's how-to step already holds `<IfLive page="Q1">` "Convert other sizes with Pixels to inches", and PH1 and P2 list Q1 in Related tools (`outside`). At go-live these render, and four scenarios that say "no link points to `/pixels-to-inches`" flip: `photo-print-sizes` (Related tools, both states) and `poster-board-sizes` (how-to step 3, Related tools). The page change carries MODIFIED deltas for them, and their tests need edits the user approves. The tests that name Q1 (`related-tools.test.tsx`, `site-footer.test.tsx`, `seo.test.ts`) set it live with `withLive` or use only its path, so none breaks at go-live.
