## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: The page copy keeps the top 4 in for the title

Where the page's copy places Letter pages under the title, it SHALL say the pages sit below the top 4 in (10.2 cm) kept for the title, never that the title strip is 4 in.

#### Scenario: No "4 in title strip"

- **WHEN** `/poster-board-sizes` is requested
- **THEN** the server HTML holds no "4 in title strip" and no "10.2 cm title strip", and the chart's intro and the answers to "How big is half a poster board?" and "How many pages fit on a tri-fold board?" place the pages below "the top 4 in" ("the top 10.2 cm"), kept for the title
