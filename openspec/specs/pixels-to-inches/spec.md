# pixels-to-inches Specification

## Purpose

The Q1 page, "Pixels to Inches Converter" (`/pixels-to-inches`), in the Print quality hub, and its converter. A visitor types a pixel size and a DPI and reads the print size in inches or cm, or presses Swap, types a print size and reads the pixels. The page explains the formula and lists common pixel lengths at 72, 150 and 300 DPI.

## Public Interface

```typescript
// apps/web/src/app/pixels-to-inches/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; pixels-to-inches.css: the widget's and the page's styles (on top of
// F5's frame-mat.css, which the page imports)

// apps/web/src/components/pixels-inches/pixels-inches.tsx (client)
function PixelsInches(): JSX.Element;

// state.ts (pure)
type Dir = "px" | "len";
interface Side {
  text: string;
  unit: Unit;
  exact: number | null;
} // exact inches from a swap or a link
interface State {
  dir: Dir;
  w: Side;
  h: Side;
  preset: number | null;
  other: string;
}
type Action =
  | { type: "field"; side: "w" | "h"; text: string; unit: Unit } // drops exact
  | { type: "preset"; dpi: number } // empties other
  | { type: "other"; text: string } // releases preset
  | { type: "swap"; unit: Unit }
  | { type: "clear" } // keeps dir and DPI
  | { type: "load"; state: State };
const INITIAL: State; // px, 1800 × 600, preset 300
function reducer(state: State, action: Action): State;
function read(state: State, unit: Unit): Read; // DPI, pressed chip, each side, result
function readDpi(text: string): { dpi: number } | { error: "empty" | "notNumber" | "zero" };
function fieldForm(inches: number, unit: Unit): string; // "3.33"; "0.0033" under 0.005

// copy.ts (pure): every sentence the widget builds and every number the page prints
function title(dir: Dir, unit: Unit): string;
function swapName(dir: Dir, unit: Unit): string;
function resultLabel(dir: Dir, dpi?: number): string;
function printValue(px: Size, dpi: number, unit: Unit): { text: string; tiny: boolean };
function printSum(px: Size, dpi: number, unit: Unit): string;
function pixelSum(inches: Size, px: Size, dpi: number, unit: Unit): string;
function dpiUse(dpi: number): { key: string; text: string };
// errors and lines: pixelError, groupedHint, lengthError, DPI_ERRORS, emptyLine
// page numbers: chartRows, EXAMPLES, FACTS, PRINT_USES, SOURCE

// query.ts (pure)
const KEYS: readonly ["px", "in", "cm", "dpi"];
function writeQuery(state: State, unit: Unit): string | undefined; // "" opening/cleared, undefined on error
function readQuery(search: string): State;
```

## Behavior

The server renders the widget in the pixels direction on 1800 × 600 px at 300 DPI. Every number comes from the size engine: `printSize`, `pixelsOf` and `pixelSize`, `writeLength`, `writeConverted`, `readPixels`, `readLength`, `DPI_PRESETS`, `DPI_CHECK` and `PIXEL_CHART`. The title, the result value and the sum are `<U>` pairs in both units, so the server HTML holds both; the length fields, their suffix, Swap's name and the length errors follow `useUnit()`, and the widget calls `useUnitSettled` so a stored cm never hides its digits.

A length field keeps its text as typed with the unit it was typed in. Read in the other unit it shows `fieldForm` of its exact inches, so switching back shows the typed text. Swap from a result writes the other side's values (lengths carrying their exact inches); with a field in error it flips the direction and keeps the text the fields show. The 96 chip is in the DOM at every width and hidden below 48 rem of widget width by the container query; a typed DPI equal to a chip presses it.

The query holds `px=` or `in=`/`cm=` (the header's unit, 6 decimals) with `dpi=`, written with `replaceState` from the event that changes the state; other keys stay. An effect loads the address only when its own keys differ from what the state writes, and never while that is `undefined`; a loaded state that writes its keys differently (a cm link read in inches, `?dpi=96` alone) replaces them once. A unit switch rewrites a length address in the new unit. A number the address cannot hold as a plain decimal above 0 is treated as an error, so the address stays.

One DOM serves both layouts; a container query at 48 rem puts the result beside the inputs, shows the sum line and the 96 chip. On a phone the hero sits 24 px above the widget so the result fits the first 664 px. The chart drops the shared table's 600 px floor and fixed column widths so its four columns fit 390 px; below 22rem its text is 13 px so "211.67 cm" fits its column at 320 px.

## Edge Cases

- "1,920" in a pixel field reads as 1920 with a hint; "1,200" in Other reads as 1200 DPI and "299,7" as 299.7; "300." reads as 300 while typing.
- A length that rounds to 0 px at the DPI ("0.001" in at 300 DPI) is named at its field: "Too small for 1 px at 300 DPI.".
- 1 px at 300 DPI reads "under 0.01 × under 0.01 in" in the smaller size; its field form after a swap is "0.0033".
- A DPI of 1e21 or more or under 1e-6, or a length that rounds to 0 at 6 decimals, keeps the last address.
- A visitor who presses 96 on a desktop and narrows the window sees no chip pressed and an empty Other; the use line and the result still say 96 DPI.
- `?px=1,920x1080`, `?px=abc`, `dpi=0` and `in=0x5` open the opening state; `?dpi=96` alone opens 1800 × 600 px with Other 96.

## Requirements

### Requirement: The page follows the tool outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, "How to convert pixels to inches", "Pixels to inches at 72, 150 and 300 DPI", "Inches to pixels for print sizes", "Pixels to inches for printing", "Questions" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the HTML has one `h1`, "Pixels to Inches Converter"; the widget holds the `h2` "Pixels to inches" (inches) or "Pixels to centimetres" (cm), one shown by the unit; and the page's other `h2`s in order are "How to convert pixels to inches", "Pixels to inches at 72, 150 and 300 DPI", "Inches to pixels for print sizes", "Pixels to inches for printing", "Questions" and "Related tools"
- **AND** "Inches to pixels for print sizes" holds the `h3` "Use the swap button as an inches to pixels converter"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL start with "Pixels to inches", give the formula and the 300 and 72 DPI sizes of 1800 × 600 pixels. On a phone the `h1`, that paragraph and the whole widget SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the paragraph after the `h1` starts with "Pixels to inches", says inches = pixels ÷ DPI, and says 1800 × 600 pixels prints 6 × 2 in (15.24 × 5.08 cm in cm) at 300 DPI and 25 × 8.33 in (63.5 × 21.17 cm) at 72 DPI

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 664
- **THEN** the `h1`, the answer paragraph, the Swap button, the Width and Height fields, the DPI chips, the use line and the result are inside the first screen

### Requirement: The widget opens on 1800 × 600 px at 300 DPI

The server HTML SHALL render the widget converting pixels to a print size, with 1800 and 600 in the fields, 300 DPI picked and its result shown.

#### Scenario: The widget in the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the widget is a section named by its `h2`; the Swap button reads "Swap"; the fields are labelled "Width" and "Height", read 1800 and 600 and are marked "px"; the chips read "72", "96", "150" and "300" with only "300" pressed; the Other DPI field is empty
- **AND** the use line reads "300 DPI: Photo and art prints seen up close."
- **AND** the result reads "Print size at 300 DPI" and "6 × 2 in" (or "15.24 × 5.08 cm"), with the sum "1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in" (or "1800 ÷ 300 × 2.54 = 15.24 cm · 600 ÷ 300 × 2.54 = 5.08 cm"), and a "Clear" button

### Requirement: Pixels convert to a print size as the visitor types

In the pixels direction, every valid change of a field or the DPI SHALL update the result at once, with no Convert button: each side is the pixels divided by the DPI, to the hundredth with trailing zeros dropped, in the header's unit, with the sum under it.

#### Scenario: 1920 × 1080 at 300 DPI

- **WHEN** the visitor types 1920 and 1080
- **THEN** the result reads "6.4 × 3.6 in" and the sum "1920 ÷ 300 = 6.4 in · 1080 ÷ 300 = 3.6 in"

#### Scenario: Picking 72 DPI

- **WHEN** the fields read 1920 and 1080 and the visitor presses "72"
- **THEN** only "72" is pressed, the use line reads "72 DPI: The old screen default, still in many web images.", and the result reads "Print size at 72 DPI" and "26.67 × 15 in"

#### Scenario: 6000 × 4000 in cm

- **WHEN** the unit is cm and the visitor types 6000 and 4000 at 300 DPI
- **THEN** the result reads "50.8 × 33.87 cm" and the sum "6000 ÷ 300 × 2.54 = 50.8 cm · 4000 ÷ 300 × 2.54 = 33.87 cm"

#### Scenario: A tiny result

- **WHEN** the visitor types 1 and 1 at 300 DPI
- **THEN** the result reads "under 0.01 × under 0.01 in" in the smaller result size; in cm it reads "0.01 × 0.01 cm" in the normal size

### Requirement: The DPI comes from a chip or the Other field

Chips 72, 150 and 300 SHALL show at every width and 96 between 72 and 150 from 48 rem. A chip SHALL be pressed while the DPI equals it, picked or typed. Pressing a chip SHALL empty Other; typing in Other SHALL release a picked chip. One use line SHALL follow the DPI: a preset's use, else "your own DPI. Any number above 0 works.", after the DPI in bold.

#### Scenario: A typed DPI

- **WHEN** the visitor types 299.7 in Other
- **THEN** no chip is pressed, the use line reads "299.7 DPI: your own DPI. Any number above 0 works.", and the result reads "Print size at 299.7 DPI"

#### Scenario: 96 on a desktop

- **WHEN** the page is 1280 wide, the fields read 1920 and 1080, and the visitor presses "96"
- **THEN** only "96" is pressed, Other is empty, the use line reads "96 DPI: The CSS pixel and the Windows screen default.", and the result reads "20 × 11.25 in"

#### Scenario: 96 on a phone

- **WHEN** `/pixels-to-inches?px=1920x1080&dpi=96` is opened at 390 × 844
- **THEN** the chips 72, 150 and 300 show with none pressed and no 96 chip is visible, Other reads 96, the use line reads "96 DPI: The CSS pixel and the Windows screen default.", and the result reads "20 × 11.25 in"

#### Scenario: A thousands comma in the DPI

- **WHEN** the visitor types "1,200" in Other, then "299,7"
- **THEN** the result reads "Print size at 1200 DPI", then "Print size at 299.7 DPI"

### Requirement: Swap turns the direction and keeps the exact value

Swap SHALL turn pixels-to-length into length-to-pixels and back. From a valid result the new fields SHALL hold the result: lengths written to the hundredth but carried at their exact value, so a second Swap gives back the same pixels. Editing a field SHALL drop the exact value for that side. With a field in error, Swap SHALL flip the direction and keep the typed text.

#### Scenario: Swapping the opening state

- **WHEN** the visitor presses Swap on the opening state
- **THEN** the `h2` reads "Inches to pixels", the fields read 6 and 2 marked "in", the result reads "Pixels at 300 DPI" and "1800 × 600 px" with the sum "6 in × 300 = 1800 px · 2 in × 300 = 600 px", and the Swap button's accessible name is "Swap: convert pixels to inches"

#### Scenario: Swap pressed twice

- **WHEN** the visitor presses Swap twice from the opening state
- **THEN** the widget is back on 1800 and 600 px at 300 DPI with "6 × 2 in"

#### Scenario: The exact value survives the round trip

- **WHEN** the visitor types 1000 and 1000, presses Swap, then Swap again
- **THEN** after the first Swap the fields read 3.33 and 3.33 and the result reads "1000 × 1000 px"; after the second the fields read 1000 and 1000

#### Scenario: Editing drops the exact value

- **WHEN** after swapping 1000 × 1000 px the visitor retypes the width as 3.33
- **THEN** the result reads "999 × 1000 px"

#### Scenario: Inches to pixels

- **WHEN** in the length direction the visitor types 8 and 10 at 300 DPI
- **THEN** the result reads "2400 × 3000 px" and the sum "8 in × 300 = 2400 px · 10 in × 300 = 3000 px"

#### Scenario: Centimetres to pixels

- **WHEN** the unit is cm and in the length direction the visitor types 21 and 29.7 at 300 DPI
- **THEN** the `h2` reads "Centimetres to pixels", the fields are marked "cm", the result reads "2480 × 3508 px" and the sum "21 cm ÷ 2.54 × 300 = 2480 px · 29.7 cm ÷ 2.54 × 300 = 3508 px"

#### Scenario: Swap with a field in error

- **WHEN** the Height field holds "abc" and the visitor presses Swap
- **THEN** the `h2` reads "Inches to pixels", the fields still read 1800 and "abc" marked "in", Height shows "Use a number, like 8 or 8 1/2.", and the result reads "Pixels at 300 DPI" with "The pixels show once the marked field is fixed."

### Requirement: The header's unit sets the length fields and the result

In the length direction the fields SHALL take the header's unit. When the unit changes, a length typed in the other unit SHALL show converted, to the hundredth, and keep its exact value. Pixels SHALL not change with the unit.

#### Scenario: Switching to cm after a swap

- **WHEN** after swapping the opening state the visitor switches the header to cm
- **THEN** the `h2` reads "Centimetres to pixels", the fields read 15.24 and 5.08 marked "cm", and the result still reads "1800 × 600 px"

#### Scenario: A typed length keeps its value across the switch

- **WHEN** in the length direction in inches the visitor types 8 and 10, switches to cm, then back to inches
- **THEN** the fields read 20.32 and 25.4 in cm, then 8 and 10, and the result reads "2400 × 3000 px" throughout

### Requirement: Bad input is named at its field

A field with an error SHALL say what to type, and the result SHALL say it waits for the fix. Pixel fields SHALL take whole numbers of 1 or more and read digits grouped by commas as thousands, with a hint. Length fields SHALL take decimals and fractions, a comma being a decimal point. Both fields empty SHALL be the cleared state, with no error.

#### Scenario: An empty field

- **WHEN** the visitor types 1920 in Width and leaves Height empty
- **THEN** Height shows "Enter the height in pixels." and the result reads "Print size at 300 DPI" with "The print size shows once the marked field is fixed."

#### Scenario: Zero pixels

- **WHEN** the visitor types 0 and 1080
- **THEN** Width shows "Enter a width of 1 px or more."

#### Scenario: Letters

- **WHEN** the visitor types 1920 and "abc"
- **THEN** Height shows "Use a whole number of pixels, like 1920."

#### Scenario: Part of a pixel

- **WHEN** the visitor types 1200.5 and 800
- **THEN** Width shows "Pixels are whole numbers. Use 1200 or 1201."

#### Scenario: A DPI of 0

- **WHEN** the visitor types 0 in Other
- **THEN** no chip is pressed, Other shows "Enter a DPI above 0.", no use line shows, and the result reads "Print size" with "The print size shows once the marked field is fixed."

#### Scenario: Other DPI errors

- **WHEN** the visitor empties Other with no chip pressed, then types "abc"
- **THEN** Other shows "Pick a DPI or type one.", then "Use a number, like 300."

#### Scenario: A thousands comma in pixels

- **WHEN** the visitor types "1,920" and "1,080"
- **THEN** Width shows the hint "Read as 1920 px." and Height "Read as 1080 px.", with no error, and the result reads "6.4 × 3.6 in"

#### Scenario: Length field errors

- **WHEN** in the length direction in inches the visitor types "abc" in Width, then 0, then empties it while Height holds 10
- **THEN** Width shows "Use a number, like 8 or 8 1/2.", then "Enter a width above 0 in.", then "Enter the width in inches."; in cm the first reads "Use a number, like 20.3."

#### Scenario: A length under half a pixel

- **WHEN** in the length direction in inches the visitor types 0.001 and 10 at 300 DPI
- **THEN** Width shows "Too small for 1 px at 300 DPI." and the result reads "Pixels at 300 DPI" with "The pixels show once the marked field is fixed."

#### Scenario: Lengths with a fraction and a comma

- **WHEN** in the length direction in inches the visitor types "8 1/2" and "11", then "8,5" and "11"
- **THEN** the result reads "2550 × 3300 px" both times

#### Scenario: Clearing the fields

- **WHEN** the visitor presses "Clear"
- **THEN** both fields are empty with no error, the direction and DPI stay, "Clear" is gone, and the result reads "Type a width and height in pixels to see the print size." (in the length direction, "Type a width and height in inches to see the pixels.")

### Requirement: The size, DPI and direction live in the address

The widget SHALL keep its state in the query, `px=<w>x<h>` one way and `in=` or `cm=` (the header's unit, up to 6 decimals) the other, with `dpi=`, replacing the address without a history entry. The opening state and cleared fields SHALL write no query. While a field shows an error the query SHALL stay as it was.

#### Scenario: Typed pixels and a chip

- **WHEN** the visitor types 1920 and 1080 and presses "72"
- **THEN** the address reads `/pixels-to-inches?px=1920x1080&dpi=72` and the browser history has no new entry

#### Scenario: After a swap

- **WHEN** the visitor types 1000 and 1500 and presses Swap
- **THEN** the address reads `?in=3.333333x5&dpi=300`; in cm it reads `?cm=8.466667x12.7&dpi=300`

#### Scenario: An error keeps the address

- **WHEN** the address reads `?px=1920x1080&dpi=300` and the visitor types "abc" in Height
- **THEN** the address still reads `?px=1920x1080&dpi=300`

#### Scenario: Back to no query

- **WHEN** the visitor presses "Clear"
- **THEN** the address has no query

### Requirement: A shared address opens its state

On load, `px` SHALL fill the pixel fields, `in` or `cm` SHALL fill the length fields in the length direction with their exact values, and `dpi` SHALL press its chip when it is 72, 150 or 300 and fill Other otherwise. A query that is not usable SHALL give the opening state.

#### Scenario: Opening a pixel link

- **WHEN** `/pixels-to-inches?px=1920x1080&dpi=72` is opened
- **THEN** the fields read 1920 and 1080, "72" is pressed and the result reads "26.67 × 15 in"

#### Scenario: Opening a swapped link

- **WHEN** `/pixels-to-inches?in=3.333333x5&dpi=300` is opened
- **THEN** the `h2` reads "Inches to pixels", the fields read 3.33 and 5, and the result reads "1000 × 1500 px"

#### Scenario: Opening a cm link with the unit in inches

- **WHEN** `/pixels-to-inches?cm=21x29.7&dpi=300` is opened with the header in inches
- **THEN** the fields read 8.27 and 11.69 marked "in" and the result reads "2480 × 3508 px"

#### Scenario: A link that is not usable

- **WHEN** `/pixels-to-inches?px=abc&dpi=300` or `/pixels-to-inches?px=1920x1080&dpi=0` is opened
- **THEN** the widget shows the opening state

### Requirement: The widget fits a phone and a desktop

From 48 rem of widget width the result SHALL sit beside the fields and DPI row; below, it SHALL follow them, and the 96 chip SHALL be hidden. No width from 320 px SHALL scroll the page sideways.

#### Scenario: A desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** the four chips sit on one line and the result is right of the fields

#### Scenario: A phone

- **WHEN** the page is opened at 390 × 844
- **THEN** the chips 72, 150 and 300 and the Other field sit on one line, the result is under the DPI row, and the document does not scroll sideways

#### Scenario: The narrowest screen

- **WHEN** the page is opened at 320 × 640 after a swap in cm
- **THEN** the document does not scroll sideways

### Requirement: The widget can be used with a keyboard and a screen reader

Chips, Swap, "Clear" and the fields SHALL be native controls reachable by Tab. Chips SHALL carry `aria-pressed`, a field with an error `aria-invalid` and a description naming the error, and Swap an accessible name saying where it turns. The result SHALL be a polite live region. The page SHALL have no accessibility violations.

#### Scenario: Controls and states

- **WHEN** the default widget is rendered
- **THEN** the chips are buttons with only "300" `aria-pressed="true"`, the fields are labelled "Width" and "Height", Other is labelled "Other DPI", the Swap button's accessible name is "Swap: convert inches to pixels", and the result is `aria-live="polite"`

#### Scenario: An error is announced with its field

- **WHEN** Height shows "Enter the height in pixels."
- **THEN** the Height input has `aria-invalid="true"` and an `aria-describedby` pointing to that text

#### Scenario: No violations

- **WHEN** an accessibility check runs on the default widget, after a swap in cm, and with the 1200.5 error, at 390 × 844 and 1280 × 800
- **THEN** it reports no violations

### Requirement: The formula section works one example each way

"How to convert pixels to inches" SHALL give both formulas with one worked example each and how to reach centimetres.

#### Scenario: The formula section in the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the section shows "inches = pixels ÷ DPI" with "1920 ÷ 300 = 6.4 in", "pixels = inches × DPI" with "8 × 300 = 2400 px" and rounding to the nearest whole pixel, and says to multiply inches by 2.54 for centimetres, 6.4 in being 16.26 cm, or to divide by 2.54 first when starting from cm

### Requirement: The chart lists twelve pixel lengths at three DPIs

The chart section SHALL hold one sentence and a table captioned with "pixels to inches calculator", one row per pixel length from 600 to 6000 and one column each for 72, 150 and 300 DPI, every cell in both units from the size engine. The table SHALL fit a phone without scrolling sideways.

#### Scenario: The chart in the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the table's caption holds "Pixels to inches calculator chart" and "Print length at 72, 150 and 300 DPI"; its columns are "Pixels", "72 DPI", "150 DPI" and "300 DPI"; its rows are 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000 and 6000
- **AND** the 600 row reads "8.33 in", "4 in" and "2 in" ("21.17 cm", "10.16 cm", "5.08 cm"); the 1920 row "26.67 in", "12.8 in" and "6.4 in" ("67.73 cm", "32.51 cm", "16.26 cm"); the 6000 row "83.33 in", "40 in" and "20 in" ("211.67 cm", "101.6 cm", "50.8 cm")
- **AND** the sentence says to read a 1920 × 1080 image as the 1920 row and the 1080 row

#### Scenario: No cell spills at 1280

- **WHEN** the page is opened at 1280 × 800 in inches and in cm
- **THEN** no cell of the chart is wider than its box and the chart does not scroll sideways

#### Scenario: The chart on a phone

- **WHEN** the page is opened at 390 × 844 in inches and in cm
- **THEN** the chart does not scroll sideways

### Requirement: The inches-to-pixels section names print sizes

"Inches to pixels for print sizes" SHALL turn the formula round, say how to use Swap for it, list 4x6, 5x7, 8x10 and A4 with both units and their pixels, and link to Standard photo print sizes and Poster sizes.

#### Scenario: The inches-to-pixels section in the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** it says a 4x6 print at 300 DPI needs 1200 × 1800 px and that 8 × 10 in at 300 DPI gives 2400 × 3000 px after Swap
- **AND** it lists 4x6 "4 × 6 in" ("10.16 × 15.24 cm") "1200 × 1800 px" with "150 DPI: 600 × 900 · 72 DPI: 288 × 432"; 5x7 "5 × 7 in" ("12.7 × 17.78 cm") "1500 × 2100 px" with "150 DPI: 750 × 1050 · 72 DPI: 360 × 504"; 8x10 "8 × 10 in" ("20.32 × 25.4 cm") "2400 × 3000 px" with "150 DPI: 1200 × 1500 · 72 DPI: 576 × 720"; and A4 "8.27 × 11.69 in" ("21 × 29.7 cm") "2480 × 3508 px"
- **AND** it links "Standard photo print sizes" to `/photo-print-sizes` and "Poster sizes" to `/poster-sizes`

### Requirement: The printing section explains DPI without a verdict

"Pixels to inches for printing" SHALL say what DPI means on paper with the 300 and 150 DPI sizes of 1800 × 600 px, give the 300, 150 and 72 DPI uses from the size engine, say DPI and PPI mean the same for this sum, link the DPI checker and Change DPI only once each is live, and end with the source line. It SHALL give no quality verdict.

#### Scenario: The printing section with Q2 and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are not live
- **THEN** it says 1800 × 600 px is 6 × 2 in (15.24 × 5.08 cm) at 300 DPI and 12 × 4 in (30.48 × 10.16 cm) at 150 DPI; lists "300 DPI" "Photo and art prints seen up close.", "150 DPI" "Large prints seen from a few feet away." and "72 DPI" "The old screen default, still in many web images."; says printers say DPI and screens say PPI; holds no link to `/dpi-checker` or `/change-dpi`
- **AND** its last line reads "DPI uses from photo labs’ and print shops’ file guides and screen standards, checked December 2026.", the month from the size engine's check record
- **AND** no text on the page says a file is sharp enough or too small

#### Scenario: The printing section with Q2 live and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live and Q3 is not
- **THEN** after the DPI and PPI sentence it reads "To check a file, use the DPI checker." with "DPI checker" linking to `/dpi-checker`; it holds no link to `/change-dpi`; its last line is the source line
- **AND** no text on the page outside Related tools says a file is sharp enough or too small (a Related tools card asks the site map's question, such as "Is my image sharp enough to print at this size?", and gives no verdict)

#### Scenario: The printing section with Q2 and Q3 live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are live
- **THEN** after the DPI and PPI sentence it reads "To check a file, use the DPI checker." with "DPI checker" linking to `/dpi-checker`, then "To change the DPI written in a file, use Change DPI." with "Change DPI" linking to `/change-dpi`; its last line is the source line
- **AND** no text on the page outside Related tools says a file is sharp enough or too small

### Requirement: The questions answer with numbers

"Questions" SHALL hold five questions, the first open: "How many pixels is an inch?", "How many inches is 1920 pixels?", "How many pixels is 8x10 at 300 DPI?", "What DPI should I use for printing?" and "Is DPI the same as PPI?", each answered from the size engine with lengths in both units.

#### Scenario: The questions in the server HTML

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the five questions are there in that order, the first open; the first answer names 72, 150 and 300 pixels; the second names 26.67 in (67.73 cm) at 72 DPI, 6.4 in (16.26 cm) at 300 and 12.8 in (32.51 cm) at 150; the third names 2400 × 3000 px; and the fourth names 300 DPI for prints seen up close and 150 DPI for large prints seen from a few feet away

### Requirement: The page links only to live pages

Related tools SHALL list F1 under Frames, P1 under Posters, PH1 and PH2 under Photo prints, then Q2 and Q3 under Print quality when live.

#### Scenario: Q1 live with Q2 and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are not live
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; and Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; no link points to `/dpi-checker` or `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q1 and Q2 live with Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live and Q3 is not
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/dpi-checker`; no link points to `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q1, Q2 and Q3 live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are live
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/dpi-checker` and `/change-dpi` in that order; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, show its updated line, carry breadcrumbs Home › Pixels to inches (Home › Print quality › Pixels to inches once the DPI checker is live) with a matching `BreadcrumbList` and no `FAQPage`, `HowTo` or `WebApplication`, and send its own 1200 × 630 social image with the alt "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale".

#### Scenario: The head of the page

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the title is "Pixels to Inches Converter & Calculator | Frame Sizes", the description is "Convert pixels to inches and inches to pixels at any DPI. Type a size, choose 72, 150 or 300 DPI, and swap the direction with one button.", the canonical is `https://framesizes.app/pixels-to-inches`, and `og:image:alt` is "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale"
- **AND** the breadcrumbs read "Home", then "Pixels to inches", with one `BreadcrumbList` script of two items and no `FAQPage`, `HowTo` or `WebApplication`, and no header link carries `aria-current="page"` while Q2 is not live

#### Scenario: The social image

- **WHEN** the page's Open Graph image is requested
- **THEN** it is a 1200 × 630 PNG under 300 KB

#### Scenario: The breadcrumbs and header with Q2 live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live
- **THEN** the breadcrumbs read "Home", "Print quality" linking to `/dpi-checker`, then "Pixels to inches", with one `BreadcrumbList` script of three items ending `https://framesizes.app/dpi-checker` and `https://framesizes.app/pixels-to-inches`, and no `FAQPage`, `HowTo` or `WebApplication`
- **AND** the header's "Print quality" link carries `aria-current="page"`

### Requirement: The chart reads on the narrowest phones

From 320 px wide, in inches and in centimetres, no text in the "Pixels to inches calculator chart" table SHALL cover the text of the next cell or run past the table's edge.

#### Scenario: The chart at 320 px

- **WHEN** the page is shown at 320, 390 and 768 px, in inches and then in centimetres
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and the last cell's text ends inside the table
