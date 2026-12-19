# poster-board-sizes Specification

## Purpose

The P2 page, "Poster Board Sizes and Dimensions" (`/poster-board-sizes`), in the Posters hub, and its layout grid widget. A visitor reads every poster board, foam board and tri-fold board size, picks one to see it drawn to scale with its panels and the Letter pages that fit on it, and prints that layout on one Letter page.

## Public Interface

```typescript
// apps/web/src/app/poster-board-sizes/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; poster-board-sizes.css: the widget's, the printout's and the page's styles
// (on top of F5's frame-mat.css, F6's poster-frames.css and P1's poster-sizes.css)

// apps/web/src/components/poster-board-sizes/poster-board-sizes.tsx (client)
function PosterBoardSizes(): JSX.Element; // "Print layout" sets data-print-layout on <html>

// apps/web/src/components/poster-board-sizes/board-drawing.tsx (server or client)
type Mode = "open" | "folded" | "print";
const STAGE: { open: { w: 556; h: 520 }; folded: { w: 170; h: 220 } }; // stage units
const BAND: { top: 34; left: 34; bottom: 34; right: 4; pad: 6 }; // label bands
function fit(
  b: Board,
  mode: "open" | "folded",
): { k: number; ox: number; oy: number; width: number; height: number };
function BoardShapes(props: {
  b: Board;
  mode: Mode;
  k: number;
  ox: number;
  oy: number;
}): JSX.Element;
function BoardDrawing(props: { b: Board; mode?: "open" | "folded" }): JSX.Element; // role="img"

// apps/web/src/components/poster-board-sizes/print-sheet.tsx (server or client)
function sheetSize(b: Board): { w: number; h: number; landscape: boolean }; // points, 72 per inch
function PrintSheet(props: { b: Board }): JSX.Element; // the on-screen preview, role="img"
function PrinterCopy(props: { b: Board }): JSX.Element; // 8.5 × 11 in, always upright, aria-hidden

// apps/web/src/components/poster-board-sizes/answer.ts (pure)
interface Both {
  in: string;
  cm: string;
}
const both: (write: (unit: Unit) => string) => Both;
const DEFAULT_BOARD = "22x28";
function chartBoard(id: string): Board; // throws on an id not on POSTER_BOARDS
function len(inches: number, unit: Unit): string; // "12 in", "4½ in", "30.5 cm"
function quarters(inches: number): string; // "½", "4¼"
const boardName: (b: Board) => string; // "22x28 poster board", "48x36 tri-fold board"
function chipText(b: Board): { name: string; sub: string }; // "48×36 tri-fold" / "Tri-fold board"
const kindText: (b: Board) => string;
const sizeText: (b: Board, unit: Unit) => string; // "48 × 36 in open"
function panelsText(b: Board, unit: Unit, form?: "readout" | "table"): string; // "12 · 24 · 12 in"
const PANELS_NOTE: string;
function foldedText(b: Board, unit: Unit, form?: "readout" | "table"): string; // "Does not fold" / "—"
function foldedSentence(b: Board, unit: Unit): string;
function layout(b: Board): BoardLayout; // throws when the engine has none
function pagesText(b: Board): { count: string; note: string }; // "3 · 6 · 3 = 12"
function cardSentence(b: Board): string;
function drawingLabel(b: Board): string;
const foldedLabel: (b: Board) => string;
const stripText: (unit: Unit) => string;
const stripNote: (b: Board) => string;
function caption(unit: Unit): string;
function scale(b: Board): PrintScale; // the engine's printScale, or a throw
function printText(b: Board): {
  scale: string; // "1:5"
  page: string; // "Sideways Letter page"
  hint: Both;
  title: string;
  header: Both;
  marks: { in: string[]; cm: string[] };
  grid: Both;
  caption: Both;
  label: string;
};
const HINT: string;
function readout(b: Board): {
  name: string;
  size: Both;
  use: string;
  panels: Both;
  panelsNote: string;
  folded: Both;
  pages: { count: string; note: string };
  strip: Both;
  stripNote: string;
  print: string;
  printNote: string;
  printHint: Both;
  printCaption: Both;
  folds: boolean;
  foldedSentence: Both;
};
```

## Behavior

The server renders the widget on 22x28 with its drawing, readout and "Print layout" button and no preview. Every length goes through `<U>` or `.u-in` / `.u-cm` text in both units, in HTML and SVG, so the header's in/cm switch only toggles CSS, on screen and in print. The widget keeps no state in the URL.

Every number comes from the engine: `POSTER_BOARDS` for the boards and use lines, `boardPanels` and `foldedSize` for panels and the folded size, `boardLayout` with `LAYOUT_DEFAULTS` (Letter, ½ in margin and gap, 4 in title band) for the pages, `printScale` for the printout's 1:n and page way, `pixelSize` at 300 DPI. `answer.ts` writes each sentence once per unit.

The drawing is one SVG on a fixed stage (556 units wide open, 170 folded) with label bands, its height following the board, so CSS scales it and nothing is measured on the client. Pages are numbered in reading order when their box is 14 units wide or more; the title strip is labelled when it has room. A tri-fold also gets a small folded drawing.

"Print layout" shows the preview (`PrintSheet`, in points, landscape or portrait as `printScale` says) and portals `PrinterCopy` into `<body>`: always an upright Letter sheet, a landscape layout rotated 90° inside it. It adds `@page { size: letter portrait; margin: 0 }`, sets `data-print-layout` on `<html>` and calls `window.print()` on every press. Print CSS under that attribute hides every other child of `<body>`. `afterprint`, or the print media query turning false, removes the rule and the attribute, so a print from the browser's menu prints the page as usual. Unmounting cleans up too.

The page's chart, cards, how-to steps and questions read the engine at build time. The build throws if the copy's pairings (16x20 with 14x22, 20x30 with 22x28) or the worded tri-fold panel counts (3 · 6 · 3, 2 · 4 · 2) stop matching the engine.

## Edge Cases

- A flat board has one panel and no fold; its readout says "One flat panel" and "Does not fold", the chart "One" and "—".
- Tri-folds are named width first everywhere (48x36, 40x28); one sentence says stores list 36 x 48.
- The title strip is drawn from ½ in to 4 in, inside the top 4 in that the readout and the printout name.
- The printer copy is portrait even for a landscape layout, so one `@page` rule serves every board.
- Printing twice keeps one printer copy and one `@page` rule: each press cleans up the last one first.

## Requirements

### Requirement: The page follows the chart outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, "Poster board sizes chart", the three board groups, "How to choose a poster board", "Questions about poster boards" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the HTML has one `h1`, "Poster Board Sizes and Dimensions", and its `h2`s in order are "Poster board layout grid", "Poster board sizes chart", "Standard poster board sizes: 22x28 and 14x22", "Foam board sizes: 16x20 to 30x40", "Tri-fold poster board sizes", "How to choose a poster board", "Questions about poster boards" and "Related tools"; the how-to holds three numbered steps with the `h3`s "Where it stands or hangs", "What goes on it" and "How many pages you print"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL answer "poster board dimensions" with the standard and half poster board sizes and the standard tri-fold's open size, panels and folded size, and on a small phone the `h1`, that paragraph and the widget's title SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the first sentence of the paragraph after the `h1` contains "poster board dimensions" and 22x28, and the paragraph names half poster board 14x22 and the standard tri-fold 48x36: 48 in wide and 36 in tall open, panels of 12, 24 and 12 in, folding to 24x36

#### Scenario: The first screen on a small phone

- **WHEN** the page is opened at 360 × 740
- **THEN** the `h1`, the answer paragraph and the widget's title "Poster board layout grid" are inside the first screen

### Requirement: The widget opens on the 22x28 poster board

The server HTML SHALL render the widget with 22x28 picked, its drawing, its readout and the "Print layout" button shown, and the print preview closed.

#### Scenario: The widget in the server HTML

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the widget shows eight chips, "22×28", "14×22", "16×20", "20×30", "24×36", "30×40", "48×36 tri-fold" and "40×28 tri-fold", with only "22×28" pressed; a drawing labelled "22x28 poster board layout with 4 Letter pages, drawn to scale"; the readout "22x28 poster board", "22 × 28 in" and "4 upright"; a "Print layout" button; and no print preview

### Requirement: The chips name each board and its kind

Each chip SHALL show the board's name and, under it, its kind ("Poster board", "Foam board" or "Tri-fold board"), grouped by kind in the chart's order with a divider between kinds. Each chip SHALL be a toggle button whose pressed state says whether it is the picked board; exactly one board is picked, and tapping another chip picks it.

#### Scenario: Chip labels and groups

- **WHEN** the widget is shown
- **THEN** "22×28" and "14×22" read "Poster board", "16×20" to "30×40" read "Foam board", the two tri-folds read "Tri-fold board", and a divider stands before "16×20" and before "48×36 tri-fold"

#### Scenario: Picking another board

- **WHEN** the visitor taps "48×36 tri-fold" from the default state
- **THEN** only "48×36 tri-fold" is pressed, and the drawing and the readout show the 48x36 tri-fold board

### Requirement: The board is drawn to scale with its layout grid

The widget SHALL draw the picked board to fit its box at one scale: the board, a tri-fold's two fold lines and its three panel widths, the title strip, each Letter page numbered in reading order, panel by panel, and the board's width and height. Pages SHALL sit where the engine's layout grid places them. The drawing SHALL be one image whose label names the board and its page count.

#### Scenario: The 22x28 poster board

- **WHEN** 22x28 is picked
- **THEN** the drawing shows one panel, no fold line, a title strip across the top from ½ in to 4 in, four upright pages numbered 1 to 4 in two rows of two starting 4½ in from the top, and the labels "22 in" and "28 in"

#### Scenario: The 48x36 tri-fold open

- **WHEN** 48x36 is picked
- **THEN** the drawing shows fold lines 12 in and 36 in from the left edge, the panel labels "12 in", "24 in" and "12 in", the title strip on the centre panel only, and twelve pages: three upright on each side panel, page 1 ½ in from the top and 1¾ in from the left edge, and six sideways on the centre panel starting 4½ in from the top; its label is "48x36 tri-fold board layout with 12 Letter pages, drawn to scale"

#### Scenario: Sideways pages on a flat board

- **WHEN** 24x36 is picked
- **THEN** the drawing shows six sideways pages in three rows of two, and the label reads "24x36 foam board layout with 6 Letter pages, drawn to scale"

#### Scenario: One page

- **WHEN** 14x22 is picked
- **THEN** the drawing shows one upright page, and the label reads "14x22 poster board layout with 1 Letter page, drawn to scale"

### Requirement: The readout describes the picked board

Under "Your board" the widget SHALL show the board's name, size (tri-folds marked "open"), use line, and the facts Panels, Folded, Letter pages, Title strip and Print, each from the engine. The Title strip fact SHALL name the top band kept for the title as "Top" and its height, since the strip is drawn inside that band. A tri-fold SHALL also show a small drawing of it folded with one sentence. The readout SHALL be announced politely when the board changes.

#### Scenario: A flat board's readout

- **WHEN** 22x28 is picked
- **THEN** the readout reads "22x28 poster board", "22 × 28 in", "The standard poster board for school and event posters", Panels "One flat panel", Folded "Does not fold", Letter pages "4 upright" with "Two rows of two", Title strip "Top 4 in" with "Across the top of the board", and Print "1:3" with "Upright Letter page"

#### Scenario: A tri-fold's readout

- **WHEN** 48x36 is picked
- **THEN** the readout reads "48x36 tri-fold board", "48 × 36 in open", Panels "12 · 24 · 12 in" with "A quarter, a half and a quarter of the width", Folded "24 × 36 in", Letter pages "3 · 6 · 3 = 12" with "Upright on the side panels, sideways in the centre", Title strip "Across the top of the centre panel", Print "1:5" with "Sideways Letter page", and a folded drawing labelled "48x36 tri-fold board folded, drawn to scale" with the sentence "Folded, the side panels meet in the middle: 24 × 36 in."

#### Scenario: The smaller tri-fold and the other flat boards

- **WHEN** each board is picked in turn
- **THEN** 40x28 reads "2 · 4 · 2 = 8" with "All upright" and "1:4" sideways; 24x36 reads "6 sideways" with "Three rows of two" and "1:4" upright; 30x40 reads "9 upright" with "Three rows of three" and "1:4" upright; 20x30 reads "4 upright" with "Two rows of two" and "1:3"; 14x22 and 16x20 read "1 upright" with no row line and "1:3"

#### Scenario: The readout is announced

- **WHEN** the visitor picks another board
- **THEN** the readout region is `aria-live="polite"` and holds the new board's name

### Requirement: The widget follows the site's unit

Every length in the widget, its drawing and its printout SHALL follow the header's in/cm switch, in centimetres to one decimal with a trailing .0 dropped. Board names, chip labels, page counts and the print scale SHALL stay the same in both units.

#### Scenario: Centimetres

- **WHEN** the site's unit is cm and 48x36 is picked
- **THEN** the readout reads "121.9 × 91.4 cm open", Panels "30.5 · 61 · 30.5 cm", Folded "61 × 91.4 cm", Title strip "Top 10.2 cm", the drawing's labels read "121.9 cm", "91.4 cm" and "30.5 cm", "61 cm", "30.5 cm", the caption reads "Drawn to scale. Letter pages are 21.6 × 27.9 cm, 1.3 cm apart and 1.3 cm from every edge and fold line.", and the chips, "3 · 6 · 3 = 12" and "1:5" are unchanged

### Requirement: The layout prints on one Letter page

A "Print layout" button SHALL show a print preview under the widget and open the print dialog. That printout SHALL be one Letter page laid out the way the engine's print scale says: the board at 1:n with its panels, folds, title strip, pages and dimensions, a header line naming the site, the board and the scale, a two-step scale bar and a grid note, and nothing else. A print started any other way SHALL print the page as usual.

#### Scenario: The 48x36 tri-fold printout

- **WHEN** 48x36 is picked and the visitor presses "Print layout"
- **THEN** the print preview shows a sideways Letter page with "framesizes.app · 48x36 tri-fold board, open", "1 in on this page = 5 in on the board", a scale bar marked "0", "5 in" and "10 in", the note "Pages 8.5 × 11 in · ½ in gaps and edges · title in the top 4 in", and the caption "Sideways Letter page at 1:5. The board prints 9.6 × 7.2 in inside the ½ in margin."; the print dialog is opened once

#### Scenario: The 22x28 printout

- **WHEN** 22x28 is picked and the visitor presses "Print layout"
- **THEN** the print preview shows an upright Letter page with "1 in on this page = 3 in on the board" and the caption "Upright Letter page at 1:3. The board prints 7.3 × 9.3 in inside the ½ in margin."

#### Scenario: The printout in centimetres

- **WHEN** the site's unit is cm, 48x36 is picked and the visitor presses "Print layout"
- **THEN** the preview reads "1 cm on this page = 5 cm on the board", the scale bar is marked "0", "10 cm" and "20 cm", the note reads "Pages 21.6 × 27.9 cm · 1.3 cm gaps and edges · title in the top 10.2 cm", and the caption ends "The board prints 24.4 × 18.3 cm inside the 1.3 cm margin."

#### Scenario: Only the Letter page prints

- **WHEN** the page is printed to PDF on Letter paper after "Print layout" with any board picked
- **THEN** the PDF has exactly one page, and it holds the print preview's page and none of the header, the chart, the copy or the footer

#### Scenario: Printing again

- **WHEN** the visitor presses "Print layout" a second time
- **THEN** the preview stays open and the print dialog is opened again

#### Scenario: A print without "Print layout"

- **WHEN** the page is printed from the browser's own menu, with or without the preview open, and "Print layout" was not pressed for that print
- **THEN** the printout is the page as usual, not the Letter page alone

#### Scenario: The printout's labels

- **WHEN** 48x36 is picked and the visitor presses "Print layout"
- **THEN** the preview is one image labelled "Print layout: 48x36 tri-fold board on a sideways Letter page at 1:5", and the board drawn inside it carries no label of its own

### Requirement: The widget lays out for desktop and phone

On a wide screen the chips and the drawing SHALL sit left of "Your board". On a phone the widget SHALL be one column with the chips in one row that scrolls sideways, the readout under the drawing, and no horizontal page scroll; a tri-fold SHALL still fit the width.

#### Scenario: Desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** "Your board" sits right of the chips, and the drawing sits under the chips

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844 and 48x36 is picked
- **THEN** the chips sit in one row that scrolls sideways, "Your board" sits under the drawing, the drawing is no wider than the widget, and the page does not scroll sideways

### Requirement: The chart lists every board in inches and cm

The chart SHALL be one table of the eight boards in the engine's order, with the columns Board, Kind, Inches, Centimetres, Panels, Folded and Letter pages, under one sentence on what it counts and above a source line with the month the boards were checked. Inches and Centimetres SHALL both show in either unit; Panels and Folded SHALL follow the unit. No cell's text SHALL spill into the next column at 1280 px.

#### Scenario: The chart in the server HTML

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the table titled "Poster board dimensions in inches and cm" with the meta "Tri-folds measured open" has eight rows from "22×28" to "40×28 tri-fold"; the 22x28 row reads "Poster board", "22 × 28 in", "55.9 × 71.1 cm", "One", "—", "4 upright"; the 48x36 row reads "Tri-fold board", "48 × 36 in open", "121.9 × 91.4 cm open", "12 · 24 · 12 in", "24 × 36 in", "3 · 6 · 3 = 12"; and the source line reads "Sizes: US office and craft retailers. Last checked December 2026."

#### Scenario: The chart in centimetres

- **WHEN** the site's unit is cm
- **THEN** the 48x36 row's Panels reads "30.5 · 61 · 30.5 cm" and Folded "61 × 91.4 cm", and the Inches column still reads "48 × 36 in open"

#### Scenario: No cell spills at 1280

- **WHEN** the page is opened at 1280 × 800 in inches and again in cm
- **THEN** no chart cell's content is wider than its cell, and the page does not scroll sideways

### Requirement: The board groups describe each board

Each group SHALL show one card per board in it: the board's name, its size in the site's unit, a sentence on the Letter pages that fit, and its use line. The tri-fold group SHALL say how a tri-fold folds, how stores name the standard board, and that panel widths differ by brand.

#### Scenario: The cards

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the standard poster board group holds 2 cards (22x28, 14x22), the foam board group 4 (16x20, 20x30, 24x36, 30x40) and the tri-fold group 2 (48x36, 40x28); the 22x28 card reads "It holds four Letter pages in two rows under the title strip." and the 24x36 card "It holds six Letter pages, turned sideways, in three rows of two."

#### Scenario: The tri-fold group

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the tri-fold group says the side panels fold in over the centre panel so the board folds to half its width, that stores often list the standard board as 36 x 48 and some call it 24 x 36, its folded size, and that some 48x36 boards are 12¾ · 22½ · 12¾ in; the 48x36 card reads "Panels 12 · 24 · 12 in" and "Folded 24 × 36 in"

### Requirement: The how-to gives page counts and pixel sizes

Step 3 of "How to choose a poster board" SHALL list the Letter pages each board holds, link "poster sizes" to `/poster-sizes`, give the 300 DPI pixel sizes of 22x28 and the open 48x36, and link Pixels to inches only while that page is live.

#### Scenario: Step 3 before Pixels to inches is live

- **WHEN** `/poster-board-sizes` is requested while Q1 is not live
- **THEN** step 3 reads "Letter pages that fit: 1 on 14x22 or 16x20, 4 on 22x28 or 20x30, 6 on 24x36, 9 on 30x40, 8 on the 40x28 tri-fold and 12 on the 48x36.", links "poster sizes" to `/poster-sizes`, says a 22x28 print is 6600 × 8400 px and the open 48x36 is 14400 × 10800 px at 300 DPI, and holds no link to `/pixels-to-inches`

#### Scenario: Step 3 with Pixels to inches live

- **WHEN** `/poster-board-sizes` is requested while Q1 is live
- **THEN** step 3 reads "Letter pages that fit: 1 on 14x22 or 16x20, 4 on 22x28 or 20x30, 6 on 24x36, 9 on 30x40, 8 on the 40x28 tri-fold and 12 on the 48x36.", links "poster sizes" to `/poster-sizes`, says a 22x28 print is 6600 × 8400 px and the open 48x36 is 14400 × 10800 px at 300 DPI, and ends with "Convert other sizes with Pixels to inches.", linking "Pixels to inches" to `/pixels-to-inches`

### Requirement: The questions answer in the server HTML

"Questions about poster boards" SHALL hold five questions with their answers in the server HTML, the first open, lengths in the site's unit.

#### Scenario: The five questions

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the questions are "What size is a standard poster board?", "What are the dimensions of a tri-fold poster board?", "How big is half a poster board?", "What size is a science fair board?" and "How many pages fit on a tri-fold board?", and the first answer is visible without a click

### Requirement: The page links only to live pages

Related tools SHALL list the live Posters pages other than P2 and the live pages among F1, F6 and Q1, grouped by hub in header order, and SHALL be left out, heading included, while none is live. Copy that sends the visitor to poster sizes SHALL link `/poster-sizes`; a link to Pixels to inches SHALL appear only while that page is live.

#### Scenario: F1 to F7, P1, P2 and G1 are live

- **WHEN** `/poster-board-sizes` is requested while only F1 to F7, P1, P2, G1, X1 and the company pages are live
- **THEN** Related tools holds two groups, "Frames" with cards linking to `/` and `/poster-frame-sizes` in that order, then "Posters" with one card linking to `/poster-sizes`; how-to step 3 links "poster sizes" to `/poster-sizes`; no link points to `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1 and Q1 are live

- **WHEN** `/poster-board-sizes` is requested while Q1 is live with F1 to F7, P1, P2, G1, X1 and the company pages
- **THEN** Related tools holds three groups, "Frames" with cards linking to `/` and `/poster-frame-sizes` in that order, then "Posters" with one card linking to `/poster-sizes`, then "Print quality" with one card linking to `/pixels-to-inches`; how-to step 3 links "poster sizes" to `/poster-sizes` and "Pixels to inches" to `/pixels-to-inches`; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, show its updated line, carry the shared breadcrumb trail with a matching `BreadcrumbList` and no `FAQPage` or `HowTo`, and send its own 1200 × 630 social image with the alt "Poster board sizes chart from 14x22 to 48x36 inches".

#### Scenario: The head of the page

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the title is "Poster Board Sizes & Dimensions Chart | Frame Sizes", the description is "Standard poster board is 22 x 28 inches. See every poster board size, tri-fold panel dimensions and a printable layout grid for your project.", the canonical is `https://framesizes.app/poster-board-sizes`, and `og:image:alt` is the alt above

#### Scenario: P2's breadcrumbs

- **WHEN** `/poster-board-sizes` is requested while P1 is live
- **THEN** the breadcrumbs read Home › Posters › Poster board sizes, "Posters" linking to `/poster-sizes` and the last marked `aria-current="page"`, and the one JSON-LD `BreadcrumbList` names the same three items ending `https://framesizes.app/poster-sizes` and `https://framesizes.app/poster-board-sizes`; there is no `FAQPage` or `HowTo` markup

#### Scenario: The header marks the Posters hub

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the header's "Posters" link points to `/poster-sizes` and carries `aria-current="page"`

### Requirement: The page copy keeps the top 4 in for the title

Where the page's copy places Letter pages under the title, it SHALL say the pages sit below the top 4 in (10.2 cm) kept for the title, never that the title strip is 4 in.

#### Scenario: No "4 in title strip"

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the server HTML holds no "4 in title strip" and no "10.2 cm title strip", and the chart's intro and the answers to "How big is half a poster board?" and "How many pages fit on a tri-fold board?" place the pages below "the top 4 in" ("the top 10.2 cm"), kept for the title
