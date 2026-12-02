# Proposal

## Why

Tracker row T10 is the P2 page, "Poster board sizes incl. tri-fold, layout grid" (`/poster-board-sizes`), in the Posters hub. Its head keyword is "poster board dimensions" (3,600 / KD 28; 5 keys, about 6,870 searches a month, all at KD ≤ 30). The research names the widget: "Board picker incl. tri-fold → panel dimensions + printable layout grid", unique by its "tri-fold panels, layout grid". The SEO guide's description promises the same three things verbatim: every poster board size, tri-fold panel dimensions and a printable layout grid.

P2 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T4 to T9 ran the same way):

1. This one, `t10-poster-board-engine`: P2's board list, tri-fold panels, the layout grid and its print scale in the size engine, with no UI and no page.
2. A page change, `t10-poster-board-sizes`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and P2 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change. The P2 canvas (https://claude.ai/artifact/CHwzjrBeyr26dA71DUvomz), drawn in a design session from that prompt alone, was approved on 2026-12-01 before this change was applied: option C on Q1 (16x20 and 24x36 foam board added, eight boards), option B on Q3 (tri-folds named width first, 48x36 and 40x28) and option A on the rest. Its engine answers are folded in here (`design.md`, "Canvas answers").

Some of it exists: `findFrame` holds 16x20, 20x30 and 24x36, P1's `POSTER_CHART` holds 30x40, `toCm` and `writeSize` write sizes, and `pixelSize` gives a size in pixels at any DPI. Nothing in the engine knows poster board, foam board or a tri-fold's three panels, and nothing lays sheets out on a board or scales a board to a printed page.

## What Changes

- New module `packages/sizes/src/poster-board.ts` in the size engine. Lengths are in inches.
- **P2's boards.** A list of eight boards in three kinds, each with its own use line:
  - Poster board: 22x28 (the standard size), 14x22 (half size).
  - Foam board: 16x20, 20x30, 24x36, 30x40.
  - Tri-fold board: 48x36 (the standard size), 40x28.
  - A size the engine already holds is built from that record (16x20, 20x30 and 24x36 from `findFrame`, 30x40 from `POSTER_CHART`), so one size never has two values. 22x28, 14x22 and both tri-folds are new; none joins the frame catalog or the poster chart.
  - Flat boards are stored upright (22 wide, 28 tall). A tri-fold is stored open, as it stands on a table: 48x36 is 48 in wide and 36 in tall. Its id is width first like every other size (`48x36`), as `writeSize` writes it (canvas Q3 B); stores often list it height first, as 36 x 48, and the page says so once.
  - The guide calls "22 x 28 inch poster board" a draft. This change checks every board at US retailers (`verification.md`); a board that fails is dropped with `/opsx:update`.
- **Tri-fold panels.** A tri-fold opens into a quarter, a half and a quarter of its width and folds to half its width: 48x36 is 12 · 24 · 12 in and folds to 24 × 36 in; 40x28 is 10 · 20 · 10 in and folds to 20 × 28 in. Brands differ by up to about an inch (Flipside sells 12¾ · 22½ · 12¾ in on 48x36); `verification.md` records the spread and the page names it in one sentence. A board sold as a "24 x 36 tri-fold" is the 48x36 board folded, not its own size (and not the 24x36 foam board).
- **Layout grid.** For a board and a sheet size (Letter, 8.5 × 11 in, by default), the engine places as many sheets as fit on each panel: a ½ in margin from every board edge and fold line, ½ in between sheets, a 4 in title strip across the top of the centre panel (the whole top of a flat board), each panel's sheets portrait or landscape, whichever fits more (portrait on a tie), the block centred across the panel and starting under the title strip. 48x36 holds 3 · 6 · 3 = 12 Letter sheets, 40x28 holds 2 · 4 · 2 = 8, 22x28 holds 4, 14x22 holds 1, 16x20 holds 1, 20x30 holds 4, 24x36 holds 6 (landscape), 30x40 holds 9.
- **Print scale.** A board's layout prints on one Letter page with a ½ in page margin, turned to whichever way fits, at the smallest whole-number scale 1:n that fits: 48x36 at 1:5 (9.6 × 7.2 in on the page), 40x28, 30x40 and 24x36 at 1:4, 22x28, 20x30, 16x20 and 14x22 at 1:3.
- **Pixels.** No new code: `pixelSize` gives a board's print file size (22x28 at 300 DPI is 6600 × 8400 px). The page shows it in one sentence (canvas Q8 A).
- **Check record.** The date P2's boards were checked and the sources, as `POSTER_CHECK` does for P1, so the page can show a "last checked" line.
- **Not a positive size.** The layout and the print scale give no answer for a board, sheet, margin or gap that is not a positive number (a 0 title strip is allowed). A sheet that fits nowhere on a panel leaves that panel empty; it is not an error.

Backlog: read 2026-12-01.

- BL-17 and BL-119 wait for "the next size data check" of the frame catalog. This change checks poster boards, not frames, so neither is folded in; both stay deferred.
- BL-110 (one eighths split in `units.ts`) touches F4's `measure-frame/state.ts` and an existing F4 test. This change adds no eighths rounding (its panel widths are whole or half inches), so it stays for a backlog batch.
- No other item is in the engine's area.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for the poster board chart:
  - the chart's boards, in three kinds, each with a use;
  - a tri-fold board has three panels and folds to half its width;
  - a board's layout grid places sheets on each panel;
  - a board's layout prints on one Letter page at a whole-number scale;
  - the chart's boards say when and against what they were checked;
  - a size that is not positive gets no layout or print answer.

  The existing requirements do not change.

## Impact

- Code:
  - new `packages/sizes/src/poster-board.ts` and `packages/sizes/src/__tests__/poster-board.test.ts`;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. Nothing on the site changes; P2 stays `live: false`. Its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited.
- Data: `verification.md` records each board's retail sources, the tri-fold panel spread, and the date.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Tracker: T10 becomes `In progress` at archive (the page change completes it).
- For the canvas and the page change, noted here so it is not lost. The SEO guide's P2 rows, verbatim:
  - URL `/poster-board-sizes`. Head keyword "poster board dimensions" (3,600 / KD 28).
  - Title "Poster Board Sizes & Dimensions Chart", with the " | Frame Sizes" suffix.
  - h1 "Poster Board Sizes and Dimensions".
  - Description "Standard poster board is 22 x 28 inches. See every poster board size, tri-fold panel dimensions and a printable layout grid for your project."
  - Secondary keywords: poster board sizes (1,900) · standard poster board (1,000) · tri fold poster board sizes (110). From the research's Keywords tab, also P2's: standard poster board sizes (260).
  - Page type Chart: h1 → answer paragraph → widget → h2 chart table → h2 per board group → h2 how to choose → h2 Questions → h2 Related tools.
  - Links: P2 must link Q1 (pixels to inches) once Q1 is live; Related tools carry its hub sibling P1. Breadcrumb Home › Poster sizes › Poster board sizes. The anchor "poster sizes" always means `/poster-sizes`.
  - Sibling headings: P1 and F6 already have small, large and A-series group h2s; P2's headings use other words.
  - The description promises "printable": the widget must print the layout grid. The canvas keeps it: a "Print layout" button prints one Letter page at 1:n (Q7 A).
  - Alt formulas: "Poster board sizes chart from 14x22 to 48x36 inches" (chart), "48x36 tri-fold board layout with 12 Letter sheets" (widget canvas, `role="img"` with an `aria-label` that follows the state).
