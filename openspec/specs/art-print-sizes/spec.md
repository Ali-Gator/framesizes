# art-print-sizes Specification

## Purpose

The PH2 page, "Art Print Sizes" (`/art-print-sizes`), in the Photo prints hub under PH1, and its fit finder. A visitor gives an artwork's shape as a ratio or a pixel size, sees the standard art print sizes that fit it without cropping (and the close ones, or the least-cut ones when none fit), and the frames that take each size, with or without a mat.

## Public Interface

```typescript
// apps/web/src/app/art-print-sizes/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; art-print-sizes.css: the widget's and the page's styles (on top of
// F5's frame-mat.css, F7's frame-mockup.css and F6's poster-frames.css, which the page imports)

// apps/web/src/components/art-prints/art-prints.tsx (client)
function ArtPrints(): JSX.Element;
// frames-panel.tsx: the open size's frames, under its row
function FramesPanel(props: { print: ArtPrint }): JSX.Element; // the print turned to the artwork

// state.ts (pure)
type ChipId = "2:3" | "3:4" | "4:5" | "11:14" | "5:7" | "A" | "1:1";
const CHIPS: readonly { id: ChipId; label: string; sub: string; w: number; h: number }[];
interface State {
  w: string; // the fields as typed; both "" is the default (2:3)
  h: string;
  open: string | null; // an ArtPrint id
}
function reducer(state: State, action: Action): State; // chip, field, clear, toggle, open, load
function readSide(text: string): { n: number } | { error: "number" | "positive" | "empty" };
function read(
  fields: Pick<State, "w" | "h">,
): { art: Art; chip: ChipId | null } | { errors; chip: null };
function openOf(state: State): string | null; // null unless the lists show it

// copy.ts (pure): every string the widget, the chart, the shape sections and the questions show
function answer(art: Art): Answer; // shape line, rows, headings, drawing name and caption
function frames(print: ArtPrint): Frames; // own frame, matted frames with borders and notes, custom frame
function chartRows(): ChartRow[];
const FACTS: {
  cut11x14on45;
  cutLetterOn34;
  cutTabloidOn23;
  cutA5onA4;
  cut8x10on23;
  cut5x7onA4;
  px24x36;
  pxA4;
  a5;
};

// query.ts (pure)
function writeQuery(state: State): string | undefined; // "" default, undefined while an error shows
function readQuery(search: string): State;

// apps/web/src/components/ui/size-compare.tsx gains `label?: string`: the whole accessible name
```

## Behavior

The server renders the widget on the 2:3 chip with empty fields and nothing open. Every number comes from the engine: `artFits` (fit, close and least-cut lists, prints turned to the artwork), `ratioName`, `artFrames`, `pixelSize` at 300 DPI, `photoCrop` for cuts outside the lists, `oneDecimal`, `toCm` and `inEighths`. Lengths go through `<U>` in both units; pixels, cuts, ratios and names do not change with the unit.

The query holds the shape in lowest whole terms and the open size, written with `replaceState` from the event that changes the state; other keys stay, before the widget's own. An effect follows the address only when its `ratio` and `size` differ from what the state writes (other keys never count; a repeated own key always differs), so the widget's own writes never come back as a load and typed values stay as typed; while a field shows an error the widget writes nothing, so any change of address then is followed. Hydration renders the default, then the query applies; when the loaded state writes other own keys than the address holds, the effect replaces them once without a history entry (an address with no `ratio` or `size` is never rewritten). Sides are written as plain decimals, never in exponent form.

One DOM serves both layouts, phone order first; a container query at 768 px of widget width makes the desktop grid. On a phone the widget's `h2` and the shape line are visually hidden but kept for screen readers, and the fits heading names the ratio and the count instead. Clear moves the focus to the Width field.

## Edge Cases

- "8." reads as 8 while the visitor types 8.5; "8,5", "3," and letters are errors; "3,000" is 3000.
- A ratio from the address that equals a chip's lowest terms presses that chip (`70:99` the A sizes); any other fills the fields with its terms as written.
- Two whole sides reduce exactly at any size (1e21 × 1.5e21 is 2:3); sides with decimals are scaled by 100 first. A side too long to hold (309 or more digits) is "not a number".
- A size in the address that the ratio does not list opens nothing and is dropped from the address; other keys stay.
- A fitting row shows its cut only when it rounds to 0.1% or more; close and least-cut rows always do.
- A pre-cut mat cut for another print names that print and the axis it overlaps least (A4 in 11x17, mat cut for 8x12).
- When nothing fits but sizes come close, the drawing shows the close sizes and is named "Art print sizes close to …".

## Requirements

### Requirement: The page follows the tool outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, the chart section, seven shape sections, "What “without cropping” means", "How to choose a print size for your art", "Questions" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the HTML has one `h1`, "Art Print Sizes"; the widget holds the `h2` "Your artwork’s shape"; and the page's other `h2`s in order are "Standard art print sizes in inches, cm and pixels", "2:3 prints: 4x6 to 24x36", "3:4 prints: 6x8 to 30x40", "4:5 prints: 4x5 to 24x30", "11x14 and prints in the 5:7 shape", "A sizes: A5 to A1", "Square art prints", "US letter and tabloid prints", "What “without cropping” means", "How to choose a print size for your art", "Questions" and "Related tools"
- **AND** the how-to holds four numbered steps with the `h3`s "Find your file’s shape", "Pick from the standard print sizes for art in that shape", "Check the pixels at 300 DPI" and "Pick the frame"
- **AND** no heading or sentence on the page contains "5:7 print sizes"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL answer "art print sizes" with the shapes and their size ranges and end with "standard art print sizes". On a phone the `h1`, that paragraph, the shape chips and the two fields SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the first sentence of the paragraph after the `h1` contains "art print sizes" and says every size in one shape fits the same file without cropping, and the paragraph names 2:3 (4x6 to 24x36), 3:4 (6x8 to 30x40), 4:5 (4x5 to 24x30), 11:14, 5:7, the A sizes and squares, and "standard art print sizes"

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 664
- **THEN** the `h1`, the answer paragraph, the shape chips and the Width and Height fields are inside the first screen

### Requirement: The widget opens on 2:3 portrait

The server HTML SHALL render the widget on the 2:3 chip with empty fields showing 2 and 3 as placeholders, the sizes that fit 2:3 and the close ones, and no size open.

#### Scenario: The widget in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the widget, a section named "Art print sizes that fit your artwork", shows seven chips, "2:3" "6 sizes", "3:4" "5 sizes", "4:5" "4 sizes", "11:14" "2 sizes", "5:7" "3 sizes", "A sizes" "A5–A1" and "1:1" "5 sizes", with only "2:3" pressed; the Width and Height fields are empty with the placeholders "2" and "3"; and no "Clear" button is shown
- **AND** the shape line reads "Shape", "2:3", "Portrait" and "6 sizes fit without cropping"
- **AND** "Fits without cropping" lists six rows in this order: 4x6 "4 × 6 in" "1200 × 1800 px" "4x6 frame"; 8x12 "8 × 12 in" "2400 × 3600 px" "No ready-made frame"; 12x18 "12 × 18 in" "3600 × 5400 px" "12x18 frame"; 16x24 "16 × 24 in" "4800 × 7200 px" "No ready-made frame"; 20x30 "20 × 30 in" "6000 × 9000 px" "20x30 frame"; 24x36 "24 × 36 in" "7200 × 10800 px" "24x36 frame"; every row closed
- **AND** "Close, with a small crop" ("Up to 3% comes off two sides") lists one row, 11x17 "cuts 2.9%" "11 × 17 in" "3300 × 5100 px" "11x17 frame"

### Requirement: The shape comes from a chip or two typed sides

A chip SHALL fill the fields with its two numbers (2:3 with 2 and 3, the A sizes with 210 and 297). Typed sides in pixels, inches, cm or ratio numbers SHALL give the same answer for the same shape. A chip SHALL be pressed only while the fields are empty (2:3) or hold its own two numbers. "Clear" SHALL show while either field holds text and bring back the default; emptying both fields SHALL do the same.

#### Scenario: Picking the 4:5 chip

- **WHEN** the visitor presses "4:5"
- **THEN** the fields read 4 and 5, only "4:5" is pressed, the shape line reads "4:5", "Portrait" and "4 sizes fit without cropping", the fitting rows are 4x5, 8x10, 16x20 and 24x30, and the close rows are 11x14 and 22x28, each "cuts 1.8%"

#### Scenario: Typed pixels give the chip's list

- **WHEN** the visitor types 3000 and 4500
- **THEN** no chip is pressed, the shape line reads "2:3", and the fitting and close rows equal the default's

#### Scenario: A landscape artwork turns the sizes

- **WHEN** the visitor types 6000 and 4000
- **THEN** the shape line reads "3:2", "Landscape: sizes turn to match" and "6 sizes fit without cropping"; the 8x12 row reads "landscape", "12 × 8 in" and "3600 × 2400 px" with "No ready-made frame"; the 12x18 row reads "18 × 12 in" with "12x18 frame"; and the close row 11x17 reads "landscape, cuts 2.9%" and "17 × 11 in"

#### Scenario: An A4 file

- **WHEN** the visitor types 2480 and 3508
- **THEN** the shape line reads "1:1.41"; the fitting rows in order are A5 "cuts 0.3%" "5.8 × 8.3 in" "1748 × 2480 px" "No ready-made frame", A4 "8.3 × 11.7 in" "2480 × 3508 px" "A4 frame", A3 "11.7 × 16.5 in" "A3 frame", A2 "16.5 × 23.4 in" "A2 frame" and A1 "cuts 0.1%" "23.4 × 33.1 in" "A1 frame"; and the close rows are 5x7, 10x14 and 20x28, each "cuts 1.0%"

#### Scenario: The A sizes chip

- **WHEN** the visitor presses "A sizes"
- **THEN** the fields read 210 and 297, the shape line reads "1:1.41", and the rows equal the A4 file's

#### Scenario: A square artwork

- **WHEN** the visitor presses "1:1"
- **THEN** the shape line reads "1:1", "Square" and "5 sizes fit without cropping", the fitting rows are 8x8, 10x10, 12x12, 16x16 and 20x20, and the line "No size is close: the next shapes cut more than 3%." stands where the close rows would

#### Scenario: Letter-shaped pixels

- **WHEN** the visitor types 2550 and 3300
- **THEN** the shape line reads "17:22", the one fitting row is 8.5x11, and the close rows in order are 6x8, 9x12, 11x14, 12x16, 18x24, 22x28 and 30x40

#### Scenario: Clearing the fields

- **WHEN** the visitor has typed 6000 and 4000 and presses "Clear"
- **THEN** both fields are empty with the placeholders 2 and 3, "2:3" is pressed, "Clear" is gone and the rows equal the default's

### Requirement: Nothing fits names the sizes that cut least

When no size fits or comes close, the widget SHALL say so with the ratio's name, list the sizes that cut least with their cut under "Least cut", and say that print shops print custom sizes.

#### Scenario: A phone screenshot

- **WHEN** the visitor types 1080 and 1920
- **THEN** the shape line reads "9:16", "Portrait" and "No standard size fits"; a note reads "No standard size fits 9:16." with "The sizes below cut the least."; "Least cut" ("A strip comes off two sides") lists one row, 11x17 "cuts 13.1%"; and the line "Many print shops also print custom sizes cut to your file’s shape, and a custom frame or mat can follow it." follows

### Requirement: Bad input is named at its field

A field that is empty while the other holds text, holds anything but a number, or holds zero or less SHALL show its own error; a number too long to hold, one that overflows to infinity, SHALL count as not a number; and the lists and the drawing SHALL give way to "Enter both sides of your artwork to see the sizes that fit it." An artwork whose long side is more than 10 times its short side SHALL get the same, with the error at the long side's field. A comma between groups of three digits SHALL read as a thousands separator; any other comma SHALL be an error.

#### Scenario: One field empty

- **WHEN** the visitor types 3000 in Width and leaves Height empty
- **THEN** Height shows "Enter a height." and the line "Enter both sides of your artwork to see the sizes that fit it." replaces the lists

#### Scenario: Zero

- **WHEN** the visitor types 3000 and 0
- **THEN** Height shows "Enter a height above 0."

#### Scenario: Letters

- **WHEN** the visitor types 3000 and "abc"
- **THEN** Height shows "Enter a number, like 3000 or 8.5."

#### Scenario: Too long and thin

- **WHEN** the visitor types 1 and 50
- **THEN** Height shows "Too long and thin: keep the long side within 10 times the short side." and no list is shown

#### Scenario: A thousands comma

- **WHEN** the visitor types "3,000" and "4,500"
- **THEN** the shape line reads "2:3" and the rows equal the default's

#### Scenario: A decimal comma

- **WHEN** the visitor types "8,5" in Width
- **THEN** Width shows "Enter a number, like 3000 or 8.5."

#### Scenario: A side too long to hold

- **WHEN** the visitor types 3000 in Width and a 1 followed by 309 zeros in Height
- **THEN** Height shows "Enter a number, like 3000 or 8.5.", no list is shown and the address is unchanged

### Requirement: A size opens its frames

Pressing a size's row SHALL open its frames under it and close any other; pressing it again SHALL close it. Picking another chip or editing a field SHALL close it.

#### Scenario: Closing an open size

- **WHEN** 8x12 is open and the visitor presses its row again
- **THEN** no row is expanded and the 8x12 row keeps the focus

#### Scenario: Typing closes the open size

- **WHEN** 8x12 is open and the visitor presses another chip or edits a field
- **THEN** no row is expanded

### Requirement: An open size names the frames that take it

The open frames SHALL show the frame of its own size, or "No ready-made frame"; the standard frames that hold it with a mat, named upright, each with its border in the print's orientation and "Pre-cut mat" with its note, or "Mat cut to order"; when there are none, the frame a 2 in mat needs, made to order; and links to the Frame and mat calculator and Poster frame sizes. A mat cut for another print SHALL name that print and how much it overlaps.

#### Scenario: 8x12 opened

- **WHEN** the default widget is shown and the visitor presses the 8x12 row
- **THEN** the row is expanded and no other is; "Frame of its own size" reads "No ready-made frame"; "Frames with a mat" lists 11x14 "1¾ in at the sides, 1¼ in at the top and bottom" "Mat cut to order", 11x17 "1¾ in at the sides, 2¾ in at the top and bottom" with "Pre-cut mat" and "Sold with a mat cut for this size.", 12x16 "2¼ in all round" "Mat cut to order", and 12x18 "2¼ in at the sides, 3¼ in at the top and bottom" "Mat cut to order"
- **AND** the links "Other mat widths: Frame and mat calculator" to `/frame-mat-calculator` and "Poster frame sizes" to `/poster-frame-sizes` follow

#### Scenario: A size with a frame of its own size

- **WHEN** the 12x18 row is opened on the default widget
- **THEN** "Frame of its own size" reads "12x18 frame" with "Takes the print as it is, no mat.", and the frames with a mat are 16x20 "2¼ in at the sides, 1¼ in at the top and bottom" and 18x24 "3¼ in all round"

#### Scenario: 24x30 opened

- **WHEN** the 4:5 chip is pressed and the 24x30 row opened
- **THEN** "Frame of its own size" reads "No ready-made frame" and "Frames with a mat" reads "No ready-made frame takes it with a mat. A 2 in mat needs a 27.5 × 33.5 in frame, made to order."

#### Scenario: A4 in an 11x17 frame cut for 8x12

- **WHEN** the A4 file is entered and the A4 row opened
- **THEN** "Frame of its own size" reads "A4 frame"; the frames with a mat are 11x14 "1⅝ in at the sides, 1⅜ in at the top and bottom", 11x17 "1¾ in at the sides, 2¾ in at the top and bottom" with "Pre-cut mat" and "Mat cut for 8x12: it overlaps the A4 by under ⅛ in at the top and bottom.", 12x16 "2⅛ in at the sides, 2⅜ in at the top and bottom" and 12x18 "2⅛ in at the sides, 3⅜ in at the top and bottom"

#### Scenario: A landscape size opened

- **WHEN** the visitor types 6000 and 4000 and opens the 8x12 row
- **THEN** the frames with a mat are named 11x14, 11x17, 12x16 and 12x18, and 11x14 reads "1¼ in at the sides, 1¾ in at the top and bottom"

### Requirement: The drawing shows the listed sizes from one corner

Beside the lists on a wide widget and under them on a narrow one, a drawing SHALL show the fitting sizes, else the close sizes, else the least-cut sizes, turned to the artwork, from one corner at one scale. The open size SHALL be highlighted, else the first listed; picking a size in the drawing SHALL open it.

#### Scenario: The default drawing

- **WHEN** `/art-print-sizes` is requested
- **THEN** the drawing, under the label "All sizes in this shape", is named "Art print sizes that fit 2:3, drawn from one corner, 4x6 highlighted", shows 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36 with 4x6 highlighted, and its caption reads "Every size that fits 2:3 shares one corner and one diagonal: one file prints at all of them."

#### Scenario: The drawing with nothing fitting

- **WHEN** the visitor types 1080 and 1920
- **THEN** the drawing is named "Least-cut art print sizes for 9:16, drawn from one corner, 11x17 highlighted", shows 11x17, and its caption reads "These sizes have another shape, so each one cuts a strip off your artwork."

#### Scenario: The drawing with only close sizes

- **WHEN** the visitor types 25 and 34
- **THEN** the drawing is named "Art print sizes close to 1:1.36, drawn from one corner, 5x7 highlighted", shows 5x7, 6x8, 9x12, 10x14, 12x16, 18x24, 20x28 and 30x40, and its caption reads "These sizes have another shape, so each one cuts up to 3% off your artwork."

#### Scenario: The drawing of a landscape artwork

- **WHEN** the visitor types 6000 and 4000
- **THEN** the drawing shows the six 2:3 sizes wider than tall, from one corner, with 4x6 highlighted

#### Scenario: Picking in the drawing

- **WHEN** the visitor picks 16x24 in the default drawing
- **THEN** the 16x24 row is expanded and 16x24 is highlighted in the drawing

### Requirement: The shape and the open size live in the address

The widget SHALL keep its state in the query, `ratio=<w>:<h>` and `size=<id>`, replacing the address without a history entry. It SHALL set or delete only those two keys: every other key SHALL stay as it was, in its place, with the widget's keys after it. No `ratio` or `size` SHALL mean the default (2:3, empty fields, nothing open). The ratio SHALL be written in the lowest whole terms of the two sides when both have at most two decimals, else as typed; a number SHALL be written in plain decimal form, never in exponent form. While a field shows an error, the query SHALL stay as it was.

#### Scenario: Picking a chip and opening a size

- **WHEN** the visitor presses "4:5" and opens 16x20
- **THEN** the address reads `/art-print-sizes?ratio=4:5&size=16x20` and the browser history has no new entry

#### Scenario: A pick keeps another key

- **GIVEN** the page is open at `/art-print-sizes?utm_source=news`
- **WHEN** the visitor presses "4:5"
- **THEN** the address reads `/art-print-sizes?utm_source=news&ratio=4:5`

#### Scenario: Typed pixels write their lowest terms

- **WHEN** the visitor types 3000 and 4500, then 2480 and 3508
- **THEN** the address reads `?ratio=2:3`, then `?ratio=620:877`

#### Scenario: Tiny typed sides read back

- **WHEN** the visitor types 0.0000001 and 0.00000015
- **THEN** the address reads `?ratio=0.0000001:0.00000015`, and opening that address fills the fields with 0.0000001 and 0.00000015

#### Scenario: Huge typed sides write their lowest terms

- **WHEN** the visitor types 1000000000000000000000 and 1500000000000000000000
- **THEN** the address reads `?ratio=2:3`

#### Scenario: The A sizes chip writes its lowest terms

- **WHEN** the visitor presses "A sizes"
- **THEN** the address reads `?ratio=70:99`

#### Scenario: Back to the default

- **WHEN** the visitor presses "Clear"
- **THEN** the address has no query

### Requirement: A shared address opens its state

On load, a ratio equal to a chip's lowest terms SHALL press that chip; another usable ratio SHALL fill the fields with its two terms; a size SHALL open only if it is listed for that ratio. A query that is not usable SHALL give the default. When the address carries `ratio` or `size` and the loaded state would write different values for them, the widget SHALL replace its own two keys with what the loaded state writes, deleting any it does not write, without a history entry; every other key SHALL stay.

#### Scenario: Opening a shared link

- **WHEN** `/art-print-sizes?ratio=4:5&size=16x20` is opened
- **THEN** "4:5" is pressed, the fields read 4 and 5, the 16x20 row is expanded, and the address is unchanged

#### Scenario: Opening a shared link for an A4 file

- **WHEN** `/art-print-sizes?ratio=620:877` is opened
- **THEN** no chip is pressed, the fields read 620 and 877, and A5 to A1 are the fitting rows

#### Scenario: Opening the A sizes link

- **WHEN** `/art-print-sizes?ratio=70:99` is opened
- **THEN** "A sizes" is pressed and the fields read 210 and 297

#### Scenario: A link with a size that is not listed

- **WHEN** `/art-print-sizes?ratio=2:3&size=8x10` is opened
- **THEN** the 2:3 rows show, no row is expanded, and the address reads `/art-print-sizes?ratio=2:3` with no new history entry

#### Scenario: A link that is not usable

- **WHEN** `/art-print-sizes?ratio=1:50` or `/art-print-sizes?ratio=abc` is opened
- **THEN** the widget shows the default and the address has no query

#### Scenario: A link whose ratio is not in lowest terms

- **WHEN** `/art-print-sizes?ratio=8:10` is opened
- **THEN** "4:5" is pressed and the address reads `/art-print-sizes?ratio=4:5`

#### Scenario: A link that is not usable keeps another key

- **WHEN** `/art-print-sizes?ratio=abc&utm_source=news` is opened
- **THEN** the widget shows the default and the address reads `/art-print-sizes?utm_source=news`

#### Scenario: A campaign link with no widget keys

- **WHEN** `/art-print-sizes?utm_source=news` is opened
- **THEN** the widget shows the default and the address is unchanged

#### Scenario: A link with huge sides presses its chip

- **WHEN** `/art-print-sizes?ratio=1000000000000000000000:1500000000000000000000` is opened
- **THEN** "2:3" is pressed and the address reads `/art-print-sizes?ratio=2:3`

### Requirement: Lengths follow the unit and pixels do not

Every length in the widget, the chart and the shape sections SHALL be in the HTML in both units, with the header's in/cm switch showing one. Inches SHALL be whole or half inches for US sizes, one decimal for A sizes and eighths for borders; centimetres SHALL have one decimal with no trailing ".0". Pixels, cuts, ratios and size names SHALL not change with the unit.

#### Scenario: 8x12 in cm

- **WHEN** the unit is cm and 8x12 is open on the default widget
- **THEN** the row reads "20.3 × 30.5 cm" and "2400 × 3600 px"; 11x14 reads "4.4 cm at the sides, 3.2 cm at the top and bottom" and 12x16 "5.7 cm all round"

#### Scenario: 24x30 in cm

- **WHEN** the unit is cm and 24x30 is open on the 4:5 chip
- **THEN** the custom frame line reads "A 5.1 cm mat needs a 69.9 × 85.1 cm frame, made to order."

#### Scenario: A sizes in cm

- **WHEN** the unit is cm and the A4 file is entered
- **THEN** the A4 row reads "21 × 29.7 cm" and the A5 row "14.8 × 21 cm"

### Requirement: The widget fits a phone and a desktop

From 768 px of widget width, the chips SHALL wrap and the drawing SHALL sit beside the lists; below, the chips SHALL scroll sideways in one row and the drawing SHALL follow the lists, and the fits heading SHALL name the ratio ("Fits 2:3 without cropping") with the count, plus a line on the orientation and how to use the widget. No width from 320 px SHALL scroll the page sideways.

#### Scenario: A phone

- **WHEN** the page is opened at 390 × 844
- **THEN** the chips scroll inside the widget, the drawing is under the lists, the fits heading reads "Fits 2:3 without cropping" with "6 sizes", the line "Portrait artwork, upright sizes. Tap a size for its frames. The fields take pixels, inches, cm or ratio numbers: only the shape counts." is shown, and the document does not scroll sideways

#### Scenario: A desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** the chips sit on one line, the drawing is right of the lists, and the fits heading reads "Fits without cropping" with "Tap a size for its frames"

#### Scenario: The narrowest screen

- **WHEN** the page is opened at 320 × 640 with 8x12 open
- **THEN** the document does not scroll sideways

### Requirement: The widget can be used with a keyboard and a screen reader

Chips, rows, "Clear" and the fields SHALL be native controls reachable by Tab. Chips SHALL carry `aria-pressed`, rows `aria-expanded`, a field with an error `aria-invalid` and a description naming the error. The shape line SHALL be a polite live region. The page SHALL have no accessibility violations.

#### Scenario: Controls and states

- **WHEN** the default widget is rendered
- **THEN** the seven chips are buttons with only "2:3" `aria-pressed="true"`, the seven rows are buttons with `aria-expanded="false"`, the fields are labelled "Width" and "Height", and the shape line is `aria-live="polite"`

#### Scenario: An error is announced with its field

- **WHEN** Height shows "Enter a height."
- **THEN** the Height input has `aria-invalid="true"` and an `aria-describedby` pointing to that text

#### Scenario: No violations

- **WHEN** an accessibility check runs on the default widget, with 8x12 open and in cm, and with the 1 × 50 error, at 390 × 844 and 1280 × 800
- **THEN** it reports no violations

### Requirement: The chart lists every art print size by shape

The chart section SHALL hold one sentence, a table titled "Art print size chart" with "Pixels at 300 DPI", one group row per shape with its use line and one row per size, and the source line with the month of the check. Every number SHALL come from the size engine. No text of the chart SHALL end past the chart's own right edge at any width. On a phone the group rows stay in view with the Size column, so a use line wider than the screen SHALL wrap rather than be cut.

#### Scenario: The chart in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the chart's columns are "Size", "Inches", "Centimetres", "Pixels at 300 DPI" and "Frame of its own size"; it holds 32 size rows under eight group rows reading "2:3 · camera photos and most printable art", "3:4 · phone photos and digital paintings", "4:5 · portraits and the classic 8x10", "11:14 · mid-size portrait and art prints", "5:7 · cards and small art prints", "ISO A · metric paper sizes, A5 to A1", "Square · square art and square photos" and "US paper · letter and tabloid from a home or office printer"
- **AND** the 8x12 row reads "8 × 12 in", "20.3 × 30.5 cm", "2400 × 3600" and "No ready-made frame"; the A4 row "8.3 × 11.7 in", "21 × 29.7 cm", "2480 × 3508" and "A4 frame"; the 30x40 row "30 × 40 in", "76.2 × 101.6 cm", "9000 × 12000" and "No ready-made frame"; and the 11x17 row "11 × 17 in", "27.9 × 43.2 cm", "3300 × 5100" and "11x17 frame"
- **AND** the line after the table reads "Sizes from US art print sellers, checked December 2026."

#### Scenario: No cell spills at 1280

- **WHEN** the page is opened at 1280 × 800 in inches and in cm, with 8x12 open
- **THEN** no cell of the chart and no part of a widget row is wider than its box, and the chart does not scroll sideways

#### Scenario: The chart on a phone

- **WHEN** the page is opened at 390 × 844 and the chart is scrolled sideways
- **THEN** its Size column stays in place

#### Scenario: The chart's last column on a phone

- **WHEN** the page is opened at 320, 390 and 768 px wide, in inches and in cm, and the chart is scrolled to its right end
- **THEN** every cell's text in "Frame of its own size", the header included, ends inside the chart and is not covered by the Size column

#### Scenario: The group lines on a phone

- **WHEN** the page is opened at 320 and 390 px wide and the chart is at rest, then scrolled to its right end
- **THEN** every group row's line lies wholly inside the visible part of the chart, left of the 56 px where a scrolling table fades, and inside its own row, both times

### Requirement: Each shape section lists its sizes

Each shape section SHALL say which sizes share the shape and what it is for, and list its sizes with both units and pixels at 300 DPI, from the size engine.

#### Scenario: The shape sections in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the sections list 6, 5, 4, 5, 5, 5 and 2 sizes in order; the 2:3 section says one 2:3 file of 7200 × 10800 px covers all six; the A sizes section lists A4 as "8.3 × 11.7 in" ("21 × 29.7 cm") and "2480 × 3508 px" and says an A4 print also sits in an 11x17 frame sold with a mat cut for 8x12; and the US paper section says tabloid cuts 2.9% of a 2:3 file

### Requirement: The cut section explains "without cropping"

The section SHALL give the cut rule, three worked cuts from the size engine, the lip a mat or frame covers, and links to Poster frame sizes, the Frame and mat calculator and Standard photo print sizes.

#### Scenario: The cut section in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** it says the share cut is 1 minus the smaller width-to-height ratio divided by the larger; lists "11x14 on a 4:5 file: cuts 1.8%", "8.5x11 on a 3:4 file, 11x17 on a 2:3 file: cut 2.9%" and "A5 on an A4 file: cuts 0.3%"; says a mat or a frame’s lip covers about ¼ in (6 mm in cm) so a cut of 0.5% or less hides under it; and links "Poster frame sizes" to `/poster-frame-sizes`, "Frame and mat calculator" to `/frame-mat-calculator` and "Standard photo print sizes" to `/photo-print-sizes`

### Requirement: The questions answer with numbers

"Questions" SHALL hold six questions, the first open: "What are standard art print sizes?", "What size should I make my art for prints?", "What ratio is 8x10?", "Does 8x10 fit a 2:3 file?", "What size frame for an 8x12 print?" and "What sizes does an A4 file print at?", each answered from the size engine.

#### Scenario: The questions in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the six questions are there in that order, the first open; the second answer names 7200 × 10800 px at 300 DPI; the fourth says an 8x10 cuts 16.7% of a 2:3 file; the fifth names 11x14, 12x16 and 12x18 with a mat and an 11x17 frame sold with a mat cut for 8x12; and the sixth names 2480 × 3508 px and A5 at 5.8 × 8.3 in (14.8 × 21 cm in cm)

### Requirement: The page links only to live pages

Related tools SHALL list the live Frames pages F5, F6 and F7, then PH1 under Photo prints, then C1 when live, then Q1 and Q2 under Print quality when live. The how-to's DPI checker sentence SHALL show only once Q2 is live.

#### Scenario: PH2 live with C1 and Q2 not live

- **WHEN** `/art-print-sizes` is requested while C1, Q1 and Q2 are not live
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, and Photo prints, linking to `/photo-print-sizes`; no link points to `/dpi-checker`, `/canvas-sizes` or `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: PH2 and Q1 live with C1 and Q2 not live

- **WHEN** `/art-print-sizes` is requested while Q1 is live and C1 and Q2 are not
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, Photo prints, linking to `/photo-print-sizes`, and Print quality, linking to `/pixels-to-inches`; no link points to `/dpi-checker` or `/canvas-sizes`; and no `href` starts with `#`

#### Scenario: PH2, Q1 and Q2 live with C1 not live

- **WHEN** `/art-print-sizes` is requested while Q1 and Q2 are live and C1 is not
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, Photo prints, linking to `/photo-print-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker` in that order; the how-to step "Check the pixels at 300 DPI" ends "The DPI checker checks a file." with "DPI checker" linking to `/dpi-checker`; no link points to `/canvas-sizes`; and no `href` starts with `#`

#### Scenario: PH2, C1, Q1 and Q2 live

- **WHEN** `/art-print-sizes` is requested while C1, Q1 and Q2 are live
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, Photo prints, linking to `/photo-print-sizes`, Canvas, linking to `/canvas-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker` in that order; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, carry breadcrumbs Home › Photo prints › Art print sizes with a matching `BreadcrumbList` and no `FAQPage` or `HowTo`, mark "Photo prints" as the current hub in the header, and send its own 1200 × 630 social image with the alt "8x12 and 24x36 art prints compared at the same scale".

#### Scenario: The head of the page

- **WHEN** `/art-print-sizes` is requested
- **THEN** the title is "Art Print Sizes: Find the Fit for Your Ratio | Frame Sizes", the description is "Enter your artwork's aspect ratio or pixel size and get the standard art print sizes that fit without cropping, with frame sizes to match.", the canonical is `https://framesizes.app/art-print-sizes`, and `og:image:alt` is "8x12 and 24x36 art prints compared at the same scale"
- **AND** the breadcrumbs read "Home", "Photo prints" linking to `/photo-print-sizes`, then "Art print sizes", with one `BreadcrumbList` script of three items and no `FAQPage` or `HowTo`, and the header's "Photo prints" link carries `aria-current="page"`

#### Scenario: The social image

- **WHEN** the page's Open Graph image is requested
- **THEN** it is a 1200 × 630 PNG under 300 KB
