# frame-mat-calculator Specification

## Purpose

The F5 page, "Frame and mat calculator" (`/frame-mat-calculator`), and its calculator. From a print and a mat border the visitor gets the frame size, the mat opening and the frames sold with a pre-cut mat for that print; in reverse, from a frame and a mat border, the largest print that fits and the mat the frame is sold with.

## Public Interface

```typescript
// apps/web/src/app/frame-mat-calculator/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; frame-mat.css: the calculator's and the page's styles

// apps/web/src/components/frame-mat/frame-mat.tsx (client)
function FrameMat(): JSX.Element;

// apps/web/src/components/frame-mat/mat-drawing.tsx (server or client)
function MatDrawing(props: { draw: Drawing; caption?: ReactNode; className?: string }): JSX.Element;
// `caption` replaces the drawing's caption and legend (the page's formula figure)

// apps/web/src/components/frame-mat/state.ts (pure)
type From = "print" | "frame";
type Field = "w" | "h" | "m"; // m: the mat border
const FIELDS: readonly Field[];
interface State {
  from: From;
  fields: Record<Field, string>; // as typed, in the visitor's unit
  submitted: boolean; // find pressed: errors show, the answer follows every edit
  exact?: Partial<Record<Field, number>>; // inches kept by a unit switch or a Reverse carry until the field changes
}
type Action =
  | { type: "type"; field: Field; text: string }
  | { type: "preset"; inches: number; unit: Unit } // a border chip
  | { type: "swap"; carry?: Size; unit: Unit } // carry: the answer's frame or print, in inches
  | { type: "find" }
  | { type: "reset"; unit: Unit } // sizes empty, border back to MAT_WIDTH
  | { type: "unit"; from: Unit; to: Unit }; // converts every field that reads
const INITIAL: State; // from a print, "", "", "2" (inches)
function reducer(state: State, action: Action): State;
function inches(text: string, unit: Unit): number | undefined;
type Outcome = { errors: Partial<Record<Field, string>> } | { answer: MatAnswer; width: number }; // width: the border in inches
function outcome(state: State, unit: Unit): Outcome; // readLength, whyNoMat, matSizes

// apps/web/src/components/frame-mat/answer.ts (pure)
interface Row {
  chip: string;
  custom?: boolean;
  border?: string;
  note?: string;
}
interface Card {
  title: string;
  rows: readonly Row[];
  text?: string;
}
interface Answer {
  head: string;
  label: string; // "Frame size" | "Largest print"
  value: string;
  opening: string;
  how: string;
  cards: readonly Card[];
}
function describe(result: { answer: MatAnswer; width: number }, from: From, unit: Unit): Answer;
interface Both {
  in: string;
  cm: string;
}
interface Drawing {
  frame: Size;
  opening: Size;
  print: Size;
  boxes: { oak: Box; mat: Box; opening: Box; print: Box }; // percent of a 440 × 320 stage
  sideAt: { l: number; t: number };
  topAt: { l: number; t: number };
  side: Both;
  top: Both;
  label: string; // in the unit given
  legend: readonly { name: string; value: Both; swatch: string }[];
  caption: string;
}
function drawing(
  result: { answer: MatAnswer; width: number } | undefined,
  from: From,
  unit: Unit,
  bothUnits?: boolean, // the page's formula figure: every label size as "X by Y in (X by Y cm)"
): Drawing;
```

## Behavior

The server renders the calculator from a print, sizes empty, the border "2" with the 2 in chip pressed, the empty text and the example drawing (the catalog's 11x14 with its 8x10 mat). Chips, hints, the drawing's legend and its border tags carry both units in `<U>`; the fields, the answer and the widget drawing's `aria-label` are written in the visitor's unit; the formula figure's `aria-label` (`drawing(…, true)`) gives both. The unit is the site's (`useUnit`), not reducer state: a layout effect dispatches `unit` from the last unit it saw, starting at "in" because `INITIAL` holds inches, so the header switch, the calculator's switch and a client-side visit in cm all convert the fields. While a stored cm is pending, `[data-unit-pending] .mc-input` hides the server's inch digits.

`outcome` reads each field with `readLength` (centimetres ÷ 2.54), then asks `whyNoMat`: "narrow" marks the border, "room" marks the print side no bigger than two overlaps (from a print) or the border (from a frame), naming the first side the border closes. `describe` follows the canvas's option A: a print is named only when `printMatch` is a US standard size, a standard frame shows the matched frame's size with "That is the standard X." or "That is within ⅜ in of X.", borders come from `matBorders`. From a frame, the frame's own mat, or a pairing the engine lists in `preCut` for the print (the diploma's 11x14), folds into the print card.

One render serves both layouts: below 48rem one column in DOM order (fields, button, answer, drawing) with "Your answer" visually hidden; from 48rem a grid with the fields and the drawing on the left and the answer on the right. Every number in the page's formula, table, cases and questions comes from `matSizes`, `matBorders`, `CATALOG` and `DIPLOMA`; the cases throw at build time if the catalog stops giving one or two pre-cut frames or a custom size between two. Related tools are the live Frames pages other than F5, then PH2.

## Edge Cases

- From a frame, a standard print up to ⅟₁₆ in bigger than the largest print still fits, so its card can show a border up to ⅟₃₂ in narrower than the one typed.
- Reverse after an answer carries the exact frame or print, not the matched standard, so Reverse twice returns the numbers typed.
- Switching in to cm and back rewrites the text rounded (cm to one decimal, in to the nearest eighth), but the answer keeps the typed length (`exact`) until the field is edited, a chip is pressed or Start over.
- An empty or unreadable field is left as it is on a unit switch; "-10" reads as "above 0", "abc" as "Use a number".
- An 8.5x11 print with a 1½ in border gives a custom 11 × 13½ in frame (a uniform border cannot reach 14 in); with 1⅝ in it matches the 11x14.

## Requirements

### Requirement: The page follows the approved outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the intro sentence, the calculator, "How to use the frame and mat calculator", "Frame and mat size formula" with the "Mat board sizes" table, "Frame sizes for common prints", "Questions about frame and mat sizes" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the HTML has one `h1`, "Frame and Mat Size Calculator", and its `h2`s in order are "Frame and mat calculator", "How to use the frame and mat calculator", "Frame and mat size formula", "Frame sizes for common prints", "Questions about frame and mat sizes" and "Related tools"; the how-to holds four numbered steps with the `h3`s "Pick a direction", "Enter the width and height", "Pick a mat border" and "Read the answer"

### Requirement: The intro sentence names the head keyword

The paragraph under the `h1` SHALL say what the calculator does, holding "picture frame size calculator", and answer it with the 8x10 print's mat opening and frame, from the size engine and in the visitor's unit; on a small phone the `h1`, that paragraph and the top of the calculator SHALL show without scrolling.

#### Scenario: The intro in the server HTML

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the paragraph after the `h1` reads, in inches, "A picture frame size calculator for prints with a mat: an 8x10 print with a 2 in mat border needs a 7½ × 9½ in mat opening and an 11½ × 13½ in frame, which is a custom size. You can also start from a frame to find the print that fits."

#### Scenario: The first screen on a small phone

- **WHEN** the page is opened at 360 × 740
- **THEN** the `h1`, the intro and the calculator's title "Frame and mat calculator" are inside the first screen

#### Scenario: The intro in centimetres

- **WHEN** a visitor whose unit is centimetres opens `/frame-mat-calculator`
- **THEN** the paragraph reads "…an 8x10 print with a 5.1 cm mat border needs a 19.1 × 24.1 cm mat opening and a 29.2 × 34.3 cm frame, which is a custom size." with the rest unchanged

### Requirement: The calculator starts from a print with a 2 inch border

The server HTML SHALL render the calculator from a print, with empty size fields, the mat border filled with 2 in and its chip pressed, no answer, and an example drawing.

#### Scenario: The calculator in the server HTML

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the calculator shows "You enter" "Print size", "You get" "Frame size", a "Reverse: start from a frame" button, empty "Print width" and "Print height" fields, a "Mat border" field holding "2" with the "2 in" chip pressed among "1½ in", "2 in", "2½ in" and "3 in", the button "Find my frame size", the text "Enter your print size and a mat border. The frame size and mat opening show here.", and a drawing captioned "Example: an 8x10 print in an 11x14 frame with a pre-cut mat."

### Requirement: The fields take inches with fractions, or centimetres

Each size and border field SHALL accept a whole number, a decimal with `.` or `,`, and in inches a fraction typed as `a/b`, `n a/b` or a glyph. In centimetres it SHALL take one decimal. The hint under the size fields SHALL say which.

#### Scenario: Three ways to type 8½

- **WHEN** the print width is typed as "8 1/2", "8.5" or "8½" in inches, with height 11 and border 2
- **THEN** each gives the same answer, a 12 × 14½ in frame, and the hint reads "Fractions work: 8 1/2, 8.5 or 8½."

#### Scenario: Centimetres

- **WHEN** the unit is cm
- **THEN** the hint reads "Centimetres, to one decimal, like 20.3." and the chips read "3.8 cm", "5.1 cm", "6.4 cm" and "7.6 cm"

### Requirement: The mat border chips set the border

Pressing a chip SHALL fill the border field with its width and press only that chip. A typed border SHALL press the chip of equal width, or none. The hint under the field SHALL say the border is the cut width and that the frame's lip covers about ¼ in (0.6 cm) of it.

#### Scenario: A chip and a typed border

- **WHEN** the visitor presses "2½ in", then types "1.75" in the border field
- **THEN** the field first reads "2½" with only "2½ in" pressed, then no chip is pressed; the hint reads "The cut width on each side. The frame's lip covers about ¼ in of it."

### Requirement: Switching the unit converts the numbers already typed

The in/cm switch in the calculator's head and the one in the site header SHALL set one unit for the page. Switching SHALL rewrite every field that holds a number, in centimetres to one decimal and in inches to the nearest eighth, and leave other text as it is. Until the visitor edits a rewritten field, the answer SHALL use the length the field held before the switch, so a switch alone never changes the answer.

#### Scenario: Inches to centimetres and back

- **WHEN** the fields hold 8, 10 and 2 in inches and the visitor switches to cm, then back to in
- **THEN** they read "20.3", "25.4" and "5.1", then "8", "10" and "2"

#### Scenario: The header switch

- **WHEN** the visitor switches the site header's unit to cm with 8, 10 and 2 typed
- **THEN** the calculator's own switch shows cm and its fields read "20.3", "25.4" and "5.1"

#### Scenario: A switch keeps a near-standard print standard

- **WHEN** the visitor finds a mat for an 8⅜ × 10 in print, which is the standard 8x10, then switches to cm
- **THEN** the width field reads "21.3" and the answer still treats the print as the standard 8x10

### Requirement: The answer shows after the button and then follows every edit

No answer SHALL show until the visitor presses the find button. After that the answer SHALL follow every edit of a field, a chip or the unit. "Start over" SHALL empty the size fields, set the border back to 2 in (5.1 cm) and remove the answer.

#### Scenario: The answer follows an edit

- **WHEN** the visitor enters 8 and 10, presses "Find my frame size", then changes the height to 14
- **THEN** the answer first names an 11½ × 13½ in frame, then an 11½ × 17½ in frame, with no second press

#### Scenario: Start over

- **WHEN** the visitor presses "Start over" after an answer with a 3 in border
- **THEN** both size fields are empty, the border reads "2" with "2 in" pressed, and the answer area shows the empty text

### Requirement: A standard frame answer says how it was found

When the frame a print needs is within ⅜ in of a US catalog size, the answer SHALL name that frame, give the frame size, the mat opening and how it was worked out, and a "Ready-made frame" card with the border that frame gives.

#### Scenario: A 5x7 print with a 1¾ inch border

- **WHEN** the visitor enters a 5 × 7 in print with a 1¾ in border and presses the button
- **THEN** the answer reads "Use an 8x10 frame.", "Frame size" 8 × 10 in (20.3 × 25.4 cm), "Mat opening" 4½ × 6½ in, and "The opening is your print less ¼ in on each side. The frame adds the 1¾ in border on each side: 8 × 10 in. That is the standard 8x10."; the "Ready-made frame" card names an 8x10 frame, "Mat border 1¾ in all round." and "Sold with this mat pre-cut, for a 5x7 print."

#### Scenario: A diploma-size print with a 1⅝ inch border

- **WHEN** the visitor enters an 8½ × 11 in print with a 1⅝ in border
- **THEN** the answer reads "Use an 11x14 frame.", "Frame size" 11 × 14 in, and "The opening is your print less ¼ in on each side. The frame adds the 1⅝ in border on each side: 11¼ × 13¾ in. That is within ⅜ in of 11x14."; the "Ready-made frame" card names an 11x14 frame, "Mat border 1½ in at the sides, 1¾ in at the top and bottom." and "Sold with this mat pre-cut, for an 8.5x11 print.", and an "Also sold with a pre-cut mat" card names a 12x16 frame, 2 in at the sides and 2¾ in at the top and bottom

### Requirement: A metric frame answer names the metric frame

When a metric frame (A4, A3, 30 × 40, 40 × 50 or 50 × 70 cm) is closer than any US size, the answer SHALL name it as a metric size, give its border in a "Metric frame" card, and list the frames sold with a pre-cut mat for the print, or say none is.

#### Scenario: A 12x16 print with a 2 inch border

- **WHEN** the visitor enters a 12 × 16 in print with a 2 in border
- **THEN** the answer reads "Use a 40 × 50 cm frame, a metric size.", the "Metric frame" card says "40 × 50 cm frames are sold in the US too. Have the mat cut for a 12x16 print.", and the pre-cut card says "No frame is sold with a pre-cut mat for a 12x16 print. Have one cut to size."

### Requirement: A custom frame answer offers the exact size and ready-made frames

When no standard or metric frame is within ⅜ in, the answer SHALL give, in order: "Order this size" with the exact frame; "Ready-made, with a pre-cut mat" with each pre-cut frame and its border; "Next size up" only when that frame is not pre-cut; and, for a near-square print, "Square frames" with the square above and the square below named as too small.

#### Scenario: An 8x10 print with a 2 inch border

- **WHEN** the visitor enters an 8 × 10 in print with a 2 in border
- **THEN** the answer reads "Your frame: 11½ × 13½ in. Not a standard size.", "Mat opening" 7½ × 9½ in, and its cards are "Order this size" (11½ × 13½ in, "Mat border 2 in all round."), "Ready-made, with a pre-cut mat" (11x14 frame, "Mat border 1¾ in at the sides, 2¼ in at the top and bottom.", "Sold with a mat cut for an 8x10 print."), "Next size up" (12x16 frame, 2¼ in at the sides, 3¼ in at the top and bottom) and "Square frames" (16x16 frame, 4¼ in at the sides, 3¼ in at the top and bottom, "10x10 is too small for this mat.")

#### Scenario: Two pre-cut frames, one the next size up

- **WHEN** the visitor enters a 16 × 20 in print with a 2 in border
- **THEN** the answer names a 19½ × 23½ in frame, the pre-cut card lists the 18x24 frame (1¼ in at the sides, 2¼ in at the top and bottom) and the 20x24 frame (2¼ in all round, "Also the next size up.") with "Both are sold with a mat cut for a 16x20 print.", and there is no "Next size up" card and no "Square frames" card

#### Scenario: A diploma-size print with a custom frame

- **WHEN** the visitor enters an 8½ × 11 in print with a 1½ in border
- **THEN** the answer reads "Your frame: 11 × 13½ in. Not a standard size.", the "Ready-made, with a pre-cut mat" card lists the 11x14 frame (1½ in at the sides, 1¾ in at the top and bottom, "Also the next size up.") and the 12x16 frame (2 in at the sides, 2¾ in at the top and bottom) with "Both are sold with a mat cut for an 8.5x11 print.", and there is no "Next size up" card and no "Square frames" card

#### Scenario: A landscape print

- **WHEN** the visitor enters a 10 × 8 in print with a 2 in border
- **THEN** the answer names a 13½ × 11½ in frame and the pre-cut card lists a 14x11 frame

### Requirement: A reverse answer gives the largest print and the frame's own mat

From a frame, the answer SHALL give the largest print, the mat opening and how they were worked out, then the standard or metric print that fits with its border (and the next print up as too big), then "Sold with this frame": the print the frame's own pre-cut mat takes, that the frame is usually sold without a mat, or that no frame this size comes with one. A print more than ⅟₁₆ in bigger than the largest print SHALL never be named as the print that fits. The border shown for the print that fits SHALL be that print's own, so a standard print up to ⅟₁₆ in bigger than the largest print shows a border up to ⅟₃₂ in narrower than the one typed.

#### Scenario: An 11x14 frame with a 2 inch border

- **WHEN** the visitor reverses to a frame, enters 11 × 14 in with a 2 in border and presses "Find the print that fits"
- **THEN** the answer reads "Largest print: 7½ × 10½ in. Not a standard print size.", "Mat opening" 7 × 10 in, "The opening is your frame less the 2 in border on each side. The print is ¼ in bigger on each side, under the mat."; the "Standard print that fits" card names a 5x7 print, "Mat border 3¼ in at the sides, 3¾ in at the top and bottom." and "The next print up, 8.5x11, is too big for a 2 in border."; the "Sold with this frame" card names an 8x10 print, 1¾ in at the sides and 2¼ in at the top and bottom, and "An 11x14 frame comes with a mat pre-cut for an 8x10 print."

#### Scenario: A frame whose own mat is the answer

- **WHEN** the visitor enters an 8 × 10 in frame with a 1¾ in border, from a frame
- **THEN** the answer reads "A 5x7 print fits.", its card says "Mat border 1¾ in all round." and "An 8x10 frame is sold with this mat pre-cut.", and there is no separate "Sold with this frame" card

#### Scenario: A metric frame size

- **WHEN** the visitor enters a 15¾ × 19¾ in frame with a 2 in border, from a frame
- **THEN** the answer names a 12x16 print and the "Sold with this frame" card says "No frame this size is sold with a pre-cut mat."

#### Scenario: A standard print a little too big is not named

- **WHEN** the visitor enters an 8 × 10 in frame with a 1⅞ in border, from a frame
- **THEN** the answer reads "Largest print: 4¾ × 6¾ in. Not a standard print size.", the "Standard print that fits" card names a 4x6 print with "Mat border 2¼ in all round." and "The next print up, 5x7, is too big for a 1⅞ in border.", and the answer never reads "A 5x7 print fits."

#### Scenario: A print bigger than the frame is not named

- **WHEN** the visitor enters a 10 × 15 cm frame with a 0.7 cm border, from a frame
- **THEN** the answer does not read "A 4x6 print fits."

#### Scenario: A print a hair bigger shows its own mat's border

- **WHEN** the site's unit is cm and the visitor enters a 20.3 × 25.4 cm frame with a 4.5 cm border, from a frame
- **THEN** the answer reads "A 5x7 print fits.", its card says "Mat border 4.4 cm all round." and "An 8x10 frame is sold with this mat pre-cut."

### Requirement: Reverse swaps the direction and carries the answer over

The Reverse button SHALL switch between "from a print" and "from a frame", changing the end labels, the field labels and the find button. After an answer it SHALL carry the exact frame or largest print over as the new sizes and keep the border; before an answer it SHALL keep the typed numbers. Until the visitor edits a carried field, the answer SHALL use the carried length, not the rounded text the field shows, in either unit.

#### Scenario: There and back

- **WHEN** the visitor gets the answer for an 8 × 10 in print with a 2 in border, presses Reverse, then presses Reverse again
- **THEN** after the first press the fields "Frame width" and "Frame height" read "11½" and "13½" and the answer reads "An 8x10 print fits."; after the second the fields "Print width" and "Print height" read "8" and "10" and the answer names an 11½ × 13½ in frame

#### Scenario: Reverse before an answer

- **WHEN** the visitor types 8 and 10 and presses Reverse without pressing the find button
- **THEN** "You enter" reads "Frame size", the fields read "8" and "10" under "Frame width" and "Frame height", the button reads "Find the print that fits", and no answer shows

#### Scenario: Reverse keeps the carried size exact

- **WHEN** the site's unit is cm, the visitor gets the answer for a 27.9 × 34.6 cm frame with a 5 cm border, from a frame, and presses Reverse
- **THEN** "Print width" and "Print height" read "19.2" and "25.9", and the answer reads "Not a standard size." and never "Use an 11x14 frame."

### Requirement: Bad input marks the field and gets no answer

A field that is empty, not a number, not above 0, a border no wider than the mat's overlap, a print side no bigger than the overlap on both sides, or a border that leaves no opening in the frame SHALL be marked with its message after the find button. Focus SHALL move to the first marked field, and the answer area SHALL read "Check the marked fields, then try again."

#### Scenario: Empty fields

- **WHEN** the visitor presses "Find my frame size" with both size fields empty
- **THEN** "Print width" shows "Enter the print width.", "Print height" shows "Enter the print height.", both have `aria-invalid="true"`, and focus is on "Print width"

#### Scenario: Not a number, 0 or negative

- **WHEN** the print width is "abc", "0" or "-10" in inches
- **THEN** it shows "Use a number, like 8 or 8 1/2." for "abc" and "Enter a print width above 0 in." for "0" and "-10"

#### Scenario: A border of 0

- **WHEN** an 8 × 10 in print gets a border of 0
- **THEN** the border field shows "Enter a mat border above 0 in. With no mat, the frame is the print size." and no chip is pressed

#### Scenario: A border no wider than the overlap

- **WHEN** an 8 × 10 in print gets a border of 0.1 in, or 0.2 cm in centimetres
- **THEN** the border field shows "Enter a mat border above ¼ in. A narrower one leaves the frame no bigger than the print.", or in cm "Enter a mat border above 0.6 cm. A narrower one leaves the frame no bigger than the print."

#### Scenario: A print too small for the mat

- **WHEN** a print ½ in wide and 6 in tall gets a 2 in border
- **THEN** "Print width" shows "Enter a print width above ½ in. The mat covers ¼ in on each side."

#### Scenario: A border too wide for the frame

- **WHEN** a 4 × 6 in frame gets a 2 in border, from a frame
- **THEN** the border field shows "A 2 in border on each side leaves no opening in a frame 4 in wide. Pick a narrower border."

### Requirement: The answer is announced and drawn

The answer area SHALL be a polite live region. A drawing SHALL show the frame, the mat, the opening and the print's edge under the mat, as one image with a label that gives the frame, the borders and the opening, and a legend with the frame size, the mat opening, the print and the mat border. While a field is marked after a find, no drawing SHALL show, so the drawing never disagrees with the fields. The print's name SHALL show inside the opening only where it fits across and down; a narrower or shorter opening SHALL show no name. The formula section's drawing, rendered once on the server, SHALL give every size in its label in both units.

#### Scenario: The drawing before an answer

- **WHEN** the calculator has no answer and no field is marked
- **THEN** the drawing shows an 8x10 print in an 11x14 frame, its legend reads "Frame size" 11 × 14 in, "Mat opening" 7½ × 9½ in, "Print, edge under the mat" 8 × 10 in and "Mat border, sides / top" 1¾ / 2¼ in

#### Scenario: The drawing of a custom answer

- **WHEN** the answer is for an 8 × 10 in print with a 2 in border
- **THEN** the drawing's label names an 11½ by 13½ in frame with a 2 in border at the sides and at the top and bottom and a 7½ by 9½ in opening, its legend's last row reads "Mat border" 2 in, and its caption reads "Drawn at the exact frame size."

#### Scenario: No drawing while a field is marked

- **WHEN** the visitor has an answer for a 10 × 15 cm frame with a 2 cm border, from a frame, then changes the border to 5 cm and presses "Find the print that fits"
- **THEN** the border field is marked and no drawing shows, in particular not the 11x14 example

#### Scenario: A print name that does not fit the opening

- **WHEN** the answer is for a 10 × 15 cm frame with a 4.5 cm border, from a frame
- **THEN** the drawing shows no "Print" text inside the 1 cm opening, and no text overlaps the border's side tag

#### Scenario: The formula figure in both units

- **WHEN** the page's server HTML is read
- **THEN** the formula section's drawing label gives the frame as "11½ by 13½ in (29.2 by 34.3 cm)", the border as "2 in (5.1 cm)" and every other size the same way, in inches with centimetres in brackets

### Requirement: A desktop shows the inputs beside the answer, a phone one column

At 768 px and wider the calculator SHALL show the direction, the fields and the drawing on the left and "Your answer" on the right. Below 768 px it SHALL be one column: the fields, the button, the answer, then the drawing. Nothing SHALL be wider than the screen.

#### Scenario: Desktop

- **WHEN** the page is opened at 1280 wide and an answer is shown
- **THEN** the answer's left edge is right of the fields' right edge, and the drawing is below the fields

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844 and an answer is shown
- **THEN** the answer is below the find button, the drawing is below the answer, and no element is wider than 390 px

### Requirement: The formula section gives the rules and the mat board sizes

The formula section SHALL give the three rules (from a print, from a frame, the mat opening) in the visitor's unit with worked examples, a drawing of an 8x10 print with a 2 in border, and a table titled "Mat board sizes" with every catalog frame sold with a pre-cut mat: frame, mat opening, print and mat border at the sides and top. A sentence under it SHALL name the frames usually sold without a mat.

#### Scenario: The rules in inches

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the section holds "frame = print − ½ in + 2 × mat border", "An 8x10 print with a 2 in mat: 8 − ½ + 4 = 11½ and 10 − ½ + 4 = 13½. The frame is 11½ × 13½ in.", "print = frame − 2 × mat border + ½ in" and "opening = print − ½ in"

#### Scenario: The rules in centimetres

- **WHEN** the unit is cm
- **THEN** the from-a-print rule reads "frame = print − 1.3 cm + 2 × mat border" and its example "An 8x10 print (20.3 × 25.4 cm) with a 5.1 cm mat needs a 29.2 × 34.3 cm frame."

#### Scenario: The table

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the "Mat board sizes" table has 15 rows, among them 11x14 with a 7½ × 9½ in opening, an 8x10 print and "1¾ / 2¼ in", and 20x20 with a 15½ × 15½ in opening, a 16x16 print and "2¼ in"; the text under it holds "frame mat sizes" and names 4x6, 8.5x11, 20x30 and 27x40 as usually sold without a mat

### Requirement: The common prints section answers three frame questions

"Frame sizes for common prints" SHALL open with one line saying that a pre-cut mat comes with a standard frame and a 2 in mat cut to order needs a custom one, then answer what frame an 11x14 print, a 16x20 print and a diploma take. Each of the two prints SHALL get a table that compares a pre-cut mat with a 2 in mat cut to order, with the rows Frame, Mat border and Mat. The diploma case SHALL stay prose: the frames sold with a pre-cut mat for it and their borders.

#### Scenario: The section's line

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the section opens with "A pre-cut mat comes with a standard frame. A 2 in mat cut to order needs a custom one."

#### Scenario: An 11x14 print

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the 11x14 case names a 16x20 frame and holds a table captioned "11x14 print: two ways to mat it" with the columns "Pre-cut mat" and "Mat cut to order, 2 in": Frame "16x20" with "Standard size" and "14½ × 17½ in" with "Custom, between 12x16 and 16x20"; Mat border "2¾ in at the sides, 3¼ in at the top and bottom" and "2 in all round"; Mat "Sold with the frame" and "Cut to order"

#### Scenario: A 16x20 print

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the 16x20 case names an 18x24 or 20x24 frame and holds a table captioned "16x20 print: two ways to mat it" with the same columns: Frame "18x24 or 20x24" with "Standard sizes" and "19½ × 23½ in" with "Custom, between 16x20 and 20x24"; Mat border "18x24: 1¼ in at the sides, 2¼ in at the top and bottom. 20x24: 2¼ in all round" and "2 in all round"; Mat "Sold with the frame" and "Cut to order"

#### Scenario: The tables on a phone

- **WHEN** `/frame-mat-calculator` is shown 390 px wide
- **THEN** both tables fit the page width without scrolling sideways, and their second column reads "Cut to order, 2 in"

#### Scenario: A diploma

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the diploma case names an 11x14 frame with a mat cut for an 8.5x11 diploma, 1½ in at the sides and 1¾ in at the top and bottom, and a 12x16 frame with a pre-cut 8.5x11 mat, 2 in at the sides and 2¾ in at the top and bottom; no text on the page says "Unverified"

### Requirement: The shop block stays out until affiliate links are wired

The page SHALL hold no affiliate link and no "Where to buy" heading until T21 wires them.

#### Scenario: No affiliate links

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** no link has a `rel` containing "sponsored" and no heading reads "Where to buy"

### Requirement: The page links only to live pages

Related tools SHALL list the live Frames pages other than F5, then PH2 when live, and SHALL be left out, heading included, while none is live.

#### Scenario: F1, F2, F3, F4, F5 and G1 are live

- **WHEN** `/frame-mat-calculator` is requested while only F1, F2, F3, F4, F5, G1 and the company pages are live
- **THEN** Related tools holds four cards, linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10` and `/measure-picture-frame` in that order; no link points to `/art-print-sizes`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4, F5, F6 and G1 are live

- **WHEN** `/frame-mat-calculator` is requested while only F1, F2, F3, F4, F5, F6, G1 and the company pages are live
- **THEN** Related tools holds five cards, linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame` and `/poster-frame-sizes` in that order; no link points to `/art-print-sizes`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4, F5, F6, F7 and G1 are live

- **WHEN** `/frame-mat-calculator` is requested while only F1, F2, F3, F4, F5, F6, F7, G1 and the company pages are live
- **THEN** Related tools holds six cards, linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/poster-frame-sizes` and `/frame-mockup` in that order; no link points to `/art-print-sizes`; and no `href` starts with `#`

#### Scenario: F1 to F7, G1 and PH2 are live

- **WHEN** `/frame-mat-calculator` is requested while F1, F2, F3, F4, F5, F6, F7, G1, PH2 and the company pages are live
- **THEN** Related tools holds the Frames cards linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/poster-frame-sizes` and `/frame-mockup` in that order, then a Photo prints group with one card linking to `/art-print-sizes`; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, carry breadcrumbs Home › Frame and mat calculator with a matching `BreadcrumbList`, and send its own 1200 × 630 social image with the alt "8x10 print in an 11½ × 13½ in frame with a 2 in mat and a 7½ × 9½ in opening".

#### Scenario: The head of the page

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the title is "Picture Frame & Mat Calculator | Frame Sizes", the canonical is `https://framesizes.app/frame-mat-calculator`, and `og:image:alt` is the alt above

#### Scenario: F5's breadcrumbs

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the breadcrumb `nav` holds "Home" linking to `/` and "Frame and mat calculator" as the current page, and the HTML holds one `BreadcrumbList` with the same two items and no `FAQPage` or `HowTo`

### Requirement: The page answers five questions in the server HTML

The page SHALL answer five questions in its server HTML, the first open, with every size in both units from the engine. No question SHALL repeat a case the "Frame sizes for common prints" section answers.

#### Scenario: The five questions

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the questions are "How much bigger than the print is the frame?", "Why is the mat opening smaller than the print?", "How wide is a pre-cut mat?", "Does the frame cover part of the mat?" and "Can I use centimetres?", and the first answer is visible without a click

### Requirement: Each case-table value names its column and its row label

In the 11x14 and 16x20 tables of "Frame sizes for common prints", every value cell SHALL carry `headers` listing the `id` of its column header and the `id` of its row label (Frame, Mat border or Mat), so a screen reader reads both with the value. Every such `id` SHALL be unique on the page.

#### Scenario: The headers resolve

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** each `td` in both case tables has a `headers` attribute naming two ids, one of a `th` in the table's `thead` and one of a row-label `th` in the same `tbody`, and no `id` repeats on the page

### Requirement: No cell of the mat board table spills into the next column

At 1280 px, in inches and in centimetres, no cell of the "Mat board sizes" table, header cells included, SHALL be wider than its box, and the table SHALL NOT scroll sideways. A header too long for its column SHALL wrap.

#### Scenario: The mat board table at 1280

- **WHEN** `/frame-mat-calculator` is opened at 1280 × 800 in inches, then in centimetres
- **THEN** every `th` and `td` of the "Mat board sizes" table has a `scrollWidth` no larger than its `clientWidth`, and the table's box does not scroll sideways
