# dpi-checker Specification

## Purpose

The Q2 page, "DPI Checker and Calculator" (`/dpi-checker`), the head page of the Print quality hub, and its checker. A visitor picks an image, or types its pixel size, and reads its DPI at 18 print sizes, each marked by how sharp it prints, the largest size that stays sharp, and the DPI at a print size they type.

## Public Interface

```typescript
// apps/web/src/app/dpi-checker/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; dpi-checker.css: the widget's and the page's styles (on top of
// frame-mat.css, frame-mockup.css, photo-print-sizes.css and pixels-to-inches.css, which the page imports)

// apps/web/src/components/ui/quality-badge.tsx: the design system's badge, icon plus word
function QualityBadge(props: { level: "good" | "fair" | "poor"; children: ReactNode }): JSX.Element;

// apps/web/src/components/ui/image-drop.tsx (client): the upload box, shared with Q3 (change-dpi);
// its styles are in dpi-checker.css
function ImageDrop(props: {
  busy: boolean; // a file is being read: the button waits, a drop still counts
  onFile: (file: File | undefined) => void;
  label: string;
  variant: ComponentProps<typeof Button>["variant"];
  privacy: string;
}): JSX.Element;

// apps/web/src/components/dpi-checker/dpi-checker.tsx (client)
function DpiChecker(): JSX.Element;

// state.ts (pure)
type Stored = { x: number; y: number } | "none" | null; // null: a format the reader does not read, or a header that runs past the part read
function storedOf(bytes: Uint8Array): Stored; // a file's first 256 KiB
type Source =
  | { kind: "sample" }
  | { kind: "file"; url: string; width: number; height: number; name: string; stored: Stored }
  | { kind: "typed" };
interface Side {
  text: string;
  unit: Unit;
  exact: number | null;
} // exact inches from a link
interface State {
  source: Source;
  pw: string;
  ph: string;
  printW: Side;
  printH: Side;
  note?: "opened" | "replaced" | "back" | "notimg" | "decode";
  reading?: { mb: number | null };
}
type Action =
  | { type: "reading"; bytes: number }
  | { type: "loaded"; file: Omit<FileSource, "kind"> } // empties the pixel fields
  | { type: "failed"; kind: "notimg" | "decode" } // keeps the last image
  | { type: "sample" } // keeps a typed print size
  | { type: "pixel"; side: "w" | "h"; text: string }
  | { type: "clearPixels" }
  | { type: "print"; side: "w" | "h"; text: string; unit: Unit }
  | { type: "clearPrint" }
  | { type: "load"; state: State };
const SAMPLE: { url: "/photo-print-sizes/sample.svg"; width: 4032; height: 3024 };
const INITIAL: State; // the sample, nothing typed
function reducer(state: State, action: Action): State;
function read(state: State, unit: Unit): Read; // pixels, fields, largest, 18 rows, the typed size

// copy.ts (pure): every sentence the widget builds and every number the page prints
function storedLine(stored: Stored): string | null;
function card(pixels: Size, verdict: "close" | "far"): { badge; size; dpi } | { none: string };
function wholeLine(pixels: Size, n: "photo" | "image", unit: Unit): string;
function printError(kind: "notNumber" | "zero", key: "w" | "h", unit: Unit): string;
// LEVEL maps the verdicts close, far and soft to the badge levels good, fair and poor
// page numbers: FACTS, FORMULA, VERDICT_CARDS, AT_300, RESOLUTION, SOURCE

// query.ts (pure)
const KEYS: readonly ["px", "print"];
function writeQuery(state: State, unit: Unit): string | undefined; // "" nothing typed, undefined on an error or half-typed size
function readQuery(search: string): State; // each key read alone, a bad one dropped
```

## Behavior

The server renders the widget on the drawn sample, 4032 × 3024 px, with its summary and its full table. Every number comes from the size engine: `printDpi`, `largestSharp`, `DPI_SIZES`, `VERDICTS`, `VERDICT_CHECK`, `storedDpi`, `pixelSize`, `printSize`, `readPixels` and `readLength`. Print sizes, the whole-image line and the typed size are `<U>` pairs in both units, so the server HTML holds both; the print fields, their placeholders and errors follow `useUnit()`.

A pick goes through `useImageFile`, which drops an older decode. On a decode the widget reads the file's first 256 KiB for its stored density; its own ticket drops that read when a newer pick, a return to the sample, a pixel keystroke or leaving the page came first, and revokes the stale object URL. A failed pick keeps the last image and names the problem; typing a pixel size replaces the image, and Clear brings the sample back.

The query holds `px=WxH` and `print=WxH`, with `cm` after a print size typed in cm and lengths to 6 decimals, written with `replaceState` from the event that changes the state; other keys stay and an uploaded file never goes in. An effect loads the address only when its own keys differ from what the state writes. A unit switch rewrites a print size in the new unit, but never writes an empty address over a link on hydration.

One DOM serves both layouts; a container query at 48 rem puts the upload box beside the file row, the pixel fields under the upload box, and shows the table's print size, DPI and pixels-needed columns. On a phone the order is the "Choose a photo" button, the file row, the summary, the pixel fields, the table and "Check a print size", so the summary fits the first screen; the table keeps two columns with no side scroll. The site header's hub links join the logo's row from 1024 px, and from 1120 px on a page with the language button (`site-shell`).

## Edge Cases

- "1,920" in a pixel field reads as 1920 with a hint; "1200.5" is named "Pixels are whole numbers. Use 1200 or 1201." and hides the summary and the table.
- A file that stores two densities reads "300 × 150 DPI"; a WebP or HEIC gets no stored line; a JPEG or PNG whose header runs past the first 256 KiB with no density found there gets none either.
- An image too small for any size green says the smallest, a wallet print, with its DPI; no size yellow says "No size on the list."
- A half-typed or wrong print size keeps the last address; `?px=abc` or `?print=0x5` drops that key and opens the rest.
- A cm link opened in inches shows the exact inches, `print=25.4x27.94cm` as 10 × 11 in.

## Requirements

### Requirement: The page follows the tool outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, the source line, "How to check DPI", "How to find the DPI of an image", "300 DPI: why labs ask for it", "Photo resolution for printing", "Questions" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/dpi-checker` is requested
- **THEN** the HTML has one `h1`, "DPI Checker and Calculator"; the page's `h2`s in order are "How to check DPI", "How to find the DPI of an image", "300 DPI: why labs ask for it", "Photo resolution for printing", "Questions" and "Related tools"
- **AND** the widget is a section named "DPI checker" that holds the `h3`s "No file? Type the pixel size" and "Check a print size"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL start with "A DPI checker", say the DPI is the image's pixels divided by the print's inches, and give the 8x10 and 16x20 DPI of a 4032 × 3024 px phone photo. On a phone the `h1`, that paragraph, the "Choose a photo" button and the summary's two cards SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/dpi-checker` is requested
- **THEN** the paragraph after the `h1` reads "A DPI checker divides your image’s pixels by the print’s inches. 300 DPI is sharp up close: a 4032 × 3024 px phone photo is 378 DPI at 8x10 and 189 DPI at 16x20."

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 664
- **THEN** the `h1`, the answer paragraph, the "Choose a photo" button and both summary cards are inside the first screen

### Requirement: The widget opens on the sample photo

The server HTML SHALL render the widget on PH1's drawn 4:3 sample photo, 4032 × 3024 px, with its summary and its full table, and no stored-DPI line.

#### Scenario: The widget in the server HTML

- **WHEN** `/dpi-checker` is requested
- **THEN** the file row shows the sample's thumbnail, "Sample photo" and "4032 × 3024 px, the size of a phone photo" (", the size of a phone photo" shown from 48 rem of widget width), with no stored-DPI line and no "Use the sample again" button
- **AND** the summary reads "Largest print sizes for this photo", a card "Sharp up close" with "Up to A4" and "344 DPI", a card "Sharp from a few feet away" with "Up to 18x24" and "168 DPI", and "Uncropped, the whole photo is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150 DPI." (34.14 × 25.6 cm and 68.28 × 51.21 cm in cm)
- **AND** the table lists all 18 sizes; the pixel fields are empty with the placeholders 4032 and 3024; the print fields are empty with the placeholders 10 and 11 (25.4 and 27.94 in cm); and the readout reads "Type a print size, like 10 × 11, to see its DPI."

### Requirement: A picked image replaces the one shown

The visitor SHALL pick an image with "Choose a photo" or drop one on the upload box. The newest pick SHALL win, a read still running when a newer pick starts SHALL be dropped, and the summary, table, typed print size and stored-DPI line SHALL follow the image shown. One note SHALL say what happened.

#### Scenario: A phone photo is picked

- **WHEN** the visitor picks `IMG_2041.jpg`, a 4032 × 3024 px JPEG
- **THEN** the note reads "Your photo is in. Every size shows its DPI."; the file row shows the image's thumbnail, "Your image · IMG_2041.jpg" and "4032 × 3024 px", and a "Use the sample again" button; the summary reads "Largest print sizes for this image"

#### Scenario: A second image is picked

- **WHEN** an uploaded image is shown and the visitor picks `DSC_0815.jpg`, a 6000 × 4000 px JPEG
- **THEN** the note reads "New photo. Every size shows its new DPI."; the summary shows "Up to 12x18" at "333 DPI" and "Up to 24x36" at "166 DPI"; and a typed print size stays and is checked against the new image

#### Scenario: A newer pick wins over a read still running

- **WHEN** the visitor picks a large JPEG and, before it is read, picks a 6000 × 4000 px JPEG that stores 300 DPI
- **THEN** the widget shows the 6000 × 4000 px image with its own stored-DPI line, and the first file never shows

#### Scenario: Reading a large file

- **WHEN** a 24 MB file is being read
- **THEN** the note reads "Opening your photo… (24 MB)", the "Choose a photo" button is disabled, and the image shown before stays until the new one is read
- **AND** for a file under 1 MB the note reads "Opening your photo…"

#### Scenario: Back to the sample

- **WHEN** an uploaded image is shown and the visitor presses "Use the sample again"
- **THEN** the sample, its summary and its table come back, the note reads "The sample photo is back.", and a typed print size stays

#### Scenario: A file that is not an image

- **WHEN** the visitor picks a PDF
- **THEN** the note reads "This file is not an image. Choose a JPEG or a PNG. The last image stays." and the image, summary and table shown before stay

#### Scenario: A file the browser cannot open

- **WHEN** the visitor picks an image the browser cannot decode, such as HEIC in desktop Chrome
- **THEN** the note reads "Your browser cannot open this file. Try a JPEG or a PNG. The last image stays." and the image, summary and table shown before stay

### Requirement: The visitor's image stays on the device

The image SHALL be read on the device. No request SHALL carry the file or its bytes, and the upload box and the phone's button SHALL say "JPEG or PNG. Your file stays on your device."

#### Scenario: No request carries the file

- **WHEN** the visitor picks a JPEG and reads its table
- **THEN** no request made after the pick sends a body or names the file, and "JPEG or PNG. Your file stays on your device." shows by the upload control at every width

### Requirement: The stored DPI shows beside the real answer

For an uploaded JPEG or PNG, the file row SHALL hold one line on the DPI written in the file's header, saying that number does not change the print. Other formats, the sample and typed pixels SHALL show no such line. A file whose header runs past the part the page reads, with no density found in that part, SHALL show no such line either.

#### Scenario: A JPEG that says 72 DPI

- **WHEN** the visitor picks a 4032 × 3024 px JPEG whose header stores 72 DPI
- **THEN** the line reads "The file says 72 DPI. That number does not change the print; the pixels do." and the table still gives 8x10 378 DPI

#### Scenario: A PNG that stores no DPI

- **WHEN** the visitor picks a 1170 × 2532 px PNG with no density in its header
- **THEN** the line reads "The file stores no DPI. That changes nothing: the pixels set the print."; the summary shows "Up to Wallet" at "468 DPI" and "Up to 5x7" at "234 DPI"; and prints stay upright

#### Scenario: A file that stores two densities

- **WHEN** the visitor picks a JPEG whose header stores 300 DPI across and 150 DPI down
- **THEN** the line reads "The file says 300 × 150 DPI. That number does not change the print; the pixels do."

#### Scenario: A format the reader does not read

- **WHEN** the visitor picks a WebP image
- **THEN** its table shows and the file row holds no stored-DPI line

#### Scenario: A header longer than the part read

- **WHEN** the visitor picks a PNG that stores 300 DPI after a 300,000-byte colour profile
- **THEN** its table shows and the file row holds no stored-DPI line

### Requirement: Typed pixels check a size with no file

"No file? Type the pixel size" SHALL hold Width and Height pixel fields with the shown image's pixels as placeholders. Typing in either SHALL replace the image with the typed size, filling the other field with the image's other side, and give the same summary and table. Clear SHALL bring the sample back.

#### Scenario: Typing 1200 × 1800

- **WHEN** the sample is shown and the visitor types 1200 in Width and 1800 in Height
- **THEN** the file row shows a "px" box, "Typed size" and "1200 × 1800 px"; the summary reads "Largest print sizes for this image" with "Up to 4x6" at "300 DPI" and "Up to 8x10" at "150 DPI"; and the table follows

#### Scenario: The other field fills itself

- **WHEN** the sample is shown and the visitor types 5 in the empty Width field
- **THEN** Width reads 5 and Height reads 3024

#### Scenario: Clearing typed pixels

- **WHEN** typed pixels are shown and the visitor presses the pixel fields' Clear button
- **THEN** both fields empty, the sample comes back, and `px=` leaves the address
- **AND** the button reads "Clear" from 48 rem of widget width and "Clear the pixel size" below

#### Scenario: A picked image replaces typed pixels

- **WHEN** typed pixels are shown and the visitor picks a JPEG
- **THEN** the pixel fields empty, the picked image shows, and `px=` leaves the address

### Requirement: Pixel fields name what is wrong

A pixel field SHALL take a whole number of 1 or more, and SHALL read digits grouped by commas as thousands with a hint. A field in error SHALL be marked with `aria-invalid` and its message; the summary SHALL then show only "The sizes show once the marked field is fixed.", and the table and "Check a print size" SHALL hide.

#### Scenario: The pixel errors

- **WHEN** the visitor types, in Width: nothing (Height 1080), then 0, then 1200.5, then "abc"
- **THEN** Width says "Enter the width in pixels.", then "Enter a width of 1 px or more.", then "Pixels are whole numbers. Use 1200 or 1201.", then "Use a whole number of pixels, like 1920."
- **AND** each time the file row reads "Type a width and a height", the summary reads "Largest print sizes" and "The sizes show once the marked field is fixed.", and neither the table nor "Check a print size" shows

#### Scenario: A grouped number

- **WHEN** the visitor types "1,920" in Width and 1080 in Height
- **THEN** Width keeps "1,920", shows the hint "Read as 1920 px.", and the table is for 1920 × 1080 px

### Requirement: The summary names the largest size for each verdict

The summary SHALL show a "Sharp up close" card and a "Sharp from a few feet away" card, each naming the largest listed size, by area, that the image prints at that verdict or better, with its DPI, then the whole image's size at 300 and 150 DPI with no crop. A card no size reaches SHALL say so.

#### Scenario: No size sharp up close

- **WHEN** the image is 800 × 600 px
- **THEN** the "Sharp up close" card reads "No size on the list. The smallest, a wallet print, is 228 DPI."; the "Sharp from a few feet away" card reads "Up to Wallet" and "228 DPI"; and the line reads "Uncropped, the whole image is 2.67 × 2 in at 300 DPI and 5.33 × 4 in at 150 DPI."

#### Scenario: No size sharp from a few feet away

- **WHEN** the visitor types 300 × 200 px
- **THEN** the "Sharp up close" card says "No size on the list." with the wallet print's DPI, and the "Sharp from a few feet away" card reads "No size on the list."

### Requirement: The table gives every size's DPI and verdict

The table SHALL be titled "DPI calculator: this image at every print size" and list the 18 sizes in four groups: "Photo prints" (Wallet to 11x14), "Large prints and posters" (11x17 to 24x36), "Square prints" (8x8, 12x12) and "A sizes" (A4 to A1). Each row SHALL give its DPI, rounded down, its verdict badge, and the pixels it needs at 300 DPI, turned to the image.

#### Scenario: The table on desktop

- **WHEN** the sample is shown at 1280 × 800
- **THEN** the columns are "Size", "Print size", "DPI", "Print quality" and "Needs at 300 DPI"; the meta reads "Prints turned landscape, like the photo"; the 8x10 row reads "8x10", "10 × 8 in" (or "25.4 × 20.32 cm"), "378", "Sharp up close" and "3000 × 2400"; the 11x14 row reads "274" and "Sharp from a few feet away"; the A1 row reads "121", "May look soft" and "9933 × 7016"
- **AND** the A4 row carries the tag "Largest sharp up close" and the 18x24 row "Largest from a few feet away"

#### Scenario: The table on a phone

- **WHEN** the sample is shown at 390 × 844
- **THEN** the table has two columns, "Size, px at 300 DPI" and "DPI, quality"; the 8x10 row reads "8x10" over "3000 × 2400 px", and "378 DPI" over "Sharp up close"; and the page does not scroll sideways

#### Scenario: An upright image

- **WHEN** the image is 1170 × 2532 px
- **THEN** the meta reads "Prints upright, like the image" and the 8x10 row needs "2400 × 3000"

#### Scenario: Every verdict has a word

- **WHEN** any row, card or readout shows a verdict
- **THEN** it shows the badge's word, "Sharp up close", "Sharp from a few feet away" or "May look soft", next to its colour, and no text on the page names a colour as a verdict

### Requirement: A typed print size gets its own DPI

"Check a print size" SHALL take a print width and height in the header's unit, with fractions and a decimal comma, and give that print's DPI on the image shown, its verdict and the pixels it needs at 300 DPI, turned to the image. While it is valid, a "Your size" row SHALL sit at the top of the table.

#### Scenario: 10 × 11 in on a phone photo

- **WHEN** a 4032 × 3024 px image is shown and the visitor types 10 and 11
- **THEN** the readout reads "Your 10 × 11 in print", "302 DPI", "Sharp up close" and "Needs 3300 × 3000 px at 300 DPI", and the table's first row is marked "Your size" with "10 × 11 in" and 302 DPI

#### Scenario: The same in cm

- **WHEN** the header is set to cm and the visitor types 25.4 and 27.94
- **THEN** the fields are marked "cm" and the readout reads "Your 25.4 × 27.94 cm print" and "302 DPI"

#### Scenario: A typed size across the unit switch

- **WHEN** the visitor types 10 and 11 in inches and sets the header to cm, then back to inches
- **THEN** the fields read 25.4 and 27.94 in cm, then 10 and 11 again, and the DPI stays 302

#### Scenario: Empty, half typed and wrong

- **WHEN** the visitor types only the width, then "ten" in the width, then 0, then clears both fields
- **THEN** the readout reads "Type the other side too.", then "The DPI shows once the marked field is fixed." with the width saying "Use a number, like 10 or 8 1/2." ("Use a number, like 25.4." in cm), then "Enter a width above 0 in." ("… 0 cm."), then "Type a print size, like 10 × 11, to see its DPI."
- **AND** while it is not valid the table holds no "Your size" row and keeps its 18 sizes

#### Scenario: Clearing a typed size

- **WHEN** a typed size is shown and the visitor presses its "Clear" button
- **THEN** both print fields empty, the "Your size" row leaves the table, and `print=` leaves the address

### Requirement: Lengths follow the unit and pixels and DPI do not

Print sizes, the whole-image line and the typed size SHALL show in the header's unit, inches or cm, to the hundredth with trailing zeros dropped. Pixels and DPI SHALL not change with the unit. The server HTML SHALL hold both units.

#### Scenario: The unit switch

- **WHEN** the sample is shown and the header is set to cm
- **THEN** the 8x10 row's print size reads "25.4 × 20.32 cm", the whole-photo line reads 34.14 × 25.6 cm and 68.28 × 51.21 cm, and every DPI and pixel count is unchanged

### Requirement: Typed values live in the address

Typed pixels and a typed print size SHALL be written to the query as `px=1200x1800` and `print=10x11` (`print=25.4x27.94cm` in cm), lengths to at most 6 decimals with trailing zeros dropped, with `replaceState`. A field in error SHALL leave the address as it was. A picked file SHALL never go in the address, and a link with those values SHALL open on them.

#### Scenario: Writing the address

- **WHEN** the visitor types 1200 × 1800 px and the print size 10 × 11 in
- **THEN** the address reads `/dpi-checker?px=1200x1800&print=10x11` with no new history entry

#### Scenario: A print size in cm

- **WHEN** the header is in cm and the visitor types 25.4 and 27.94
- **THEN** the address holds `print=25.4x27.94cm`

#### Scenario: An error keeps the address

- **WHEN** the address reads `?px=1200x1800` and the visitor changes Width to 1200.5
- **THEN** the address still reads `?px=1200x1800`

#### Scenario: A picked file stays out of the address

- **WHEN** the visitor picks a JPEG, goes to another page and comes back with the browser's back button
- **THEN** the address holds no file, and the page opens on the sample with any typed print size from the query

#### Scenario: Opening a shared link

- **WHEN** `/dpi-checker?px=1200x1800&print=10x11` is opened
- **THEN** the widget shows typed 1200 × 1800 px and the typed print size 10 × 11 in, whose readout reads "120 DPI", "May look soft" and "Needs 3000 × 3300 px at 300 DPI"

#### Scenario: A link it cannot read

- **WHEN** `/dpi-checker?px=abc&print=0x11` is opened
- **THEN** the widget opens on the sample with empty print fields

### Requirement: The widget lays out by width

From 48 rem of widget width the upload box and the file row SHALL sit side by side with the pixel fields under the upload box. Below 48 rem the widget SHALL show the "Choose a photo" button, then the file row, the summary, the pixel fields, the table and "Check a print size". The page SHALL not scroll sideways at 320 px.

#### Scenario: Desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** the upload box reads "Drop an image here" with a "Choose a photo" button, the file row is right of it, and "No file? Type the pixel size" sits under the upload box, above the summary

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844
- **THEN** no drop box shows; "Choose a photo" spans the widget with the privacy line under it; the summary comes before "No file? Type the pixel size"; and the page does not scroll sideways

#### Scenario: Narrow phone

- **WHEN** the page is opened at 320 × 640 with a typed print size in cm
- **THEN** the page does not scroll sideways

### Requirement: The source line says where the verdict edges come from

A line under the widget SHALL name the edges, 300 and 150 DPI, where they come from and the month they were checked, from the size engine's check record.

#### Scenario: The source line

- **WHEN** `/dpi-checker` is requested
- **THEN** the line after the widget reads "Verdict edges, 300 and 150 DPI, from photo labs’ and print shops’ file guides, checked December 2026."

### Requirement: "How to check DPI" explains the check

The section SHALL give three steps, the three verdicts with their edges from the size engine, the formula with a worked 8x10, and why a print is cropped, with the 8x10's cut share and a link to Standard photo print sizes.

#### Scenario: The how-to in the server HTML

- **WHEN** `/dpi-checker` is requested
- **THEN** "How to check DPI" holds three numbered steps, the third naming "print to size" and the typed 10 × 11; three verdict cards, "Sharp up close" with "300 DPI and up", "Sharp from a few feet away" with "150 to 299 DPI" and "May look soft" with "Under 150 DPI"; the formula "DPI = pixels ÷ inches" with "3780 px ÷ 10 in = 378 DPI"
- **AND** a paragraph says an 8x10 cuts 6.25% of a 4:3 phone photo and keeps 3780 × 3024 px of 4032 × 3024, with "Standard photo print sizes" linking to `/photo-print-sizes`

### Requirement: "How to find the DPI of an image" sets the stored number apart

The section SHALL say where Windows and a Mac show a file's stored DPI, that the stored number does not change how sharp a print is, show how to tell the DPI of an image on paper with a worked example, and say the page never writes a DPI. It SHALL link Change DPI only once that page is live.

#### Scenario: The section with Q3 not live

- **WHEN** `/dpi-checker` is requested while Q3 is not live
- **THEN** the section names Windows' Properties, under Details, and Preview's Inspector on a Mac; says "To tell the DPI of an image on paper, divide its pixels by the print’s inches"; says a 4032 × 3024 px photo that says 72 DPI still prints an 8x10 at 378 DPI; says the page reads the DPI and never writes one; and holds no link to `/change-dpi`

#### Scenario: The section with Q3 live

- **WHEN** `/dpi-checker` is requested while Q3 is live
- **THEN** the section names Windows' Properties, under Details, and Preview's Inspector on a Mac; says "To tell the DPI of an image on paper, divide its pixels by the print’s inches"; says a 4032 × 3024 px photo that says 72 DPI still prints an 8x10 at 378 DPI; says the page reads the DPI and never writes one; and ends "If a lab asks for a file that says 300 DPI, Change DPI sets the number without touching the pixels." with "Change DPI" linking to `/change-dpi`

### Requirement: "300 DPI: why labs ask for it" gives pixels per size

The section SHALL say what 300 and 150 DPI are good for, give the 300 DPI pixels of a 3.5 × 5 image, and list 3.5x5, 4x6, 5x7, 8x10, 16x20 and 24x36 with their size in the header's unit and their pixels at 300 and 150 DPI from the size engine, then link Poster sizes and Pixels to inches.

#### Scenario: The 300 DPI section

- **WHEN** `/dpi-checker` is requested
- **THEN** the section says "A 3.5 × 5 image at 300 DPI is 1050 × 1500 px."; its list reads 3.5x5 "1050 × 1500 px" "150 DPI: 525 × 750", 4x6 "1200 × 1800 px" "150 DPI: 600 × 900", 5x7 "1500 × 2100 px" "150 DPI: 750 × 1050", 8x10 "2400 × 3000 px" "150 DPI: 1200 × 1500", 16x20 "4800 × 6000 px" "150 DPI: 2400 × 3000" and 24x36 "7200 × 10800 px" "150 DPI: 3600 × 5400"
- **AND** "Poster sizes" links to `/poster-sizes` and "Pixels to inches" to `/pixels-to-inches`

### Requirement: "Photo resolution for printing" lists common files

The section SHALL hold a table of five common files with their pixels and the largest listed size, with its DPI, each prints at 300 and at 150 DPI, from the size engine, then say what the best and high resolution files for printing are.

#### Scenario: The resolution table

- **WHEN** `/dpi-checker` is requested
- **THEN** the table is titled "Largest sharp print by file" with columns "File", "Pixels", "Sharp up close (300+)" and "From a few feet (150+)", and rows "24 MP camera" 6000 × 4000, 12x18 · 333 DPI, 24x36 · 166 DPI; "12 MP phone photo" 4032 × 3024, A4 · 344 DPI, 18x24 · 168 DPI; "Phone screenshot" 1170 × 2532, Wallet · 468 DPI, 5x7 · 234 DPI; "Small file" 1200 × 1800, 4x6 · 300 DPI, 8x10 · 150 DPI; "Web image" 800 × 600, None, Wallet · 228 DPI
- **AND** the paragraphs after it name "best resolution for printing photos" and "high resolution images for printing", and the table fits 390 px with no sideways scroll

### Requirement: Five questions answer the research keys

"Questions" SHALL hold five questions with their answers in the server HTML, the first open: what DPI a 10x11 print is, whether 72 DPI is bad for printing, how many pixels a 3.5 × 5 image is at 300 DPI, how to check the DPI of an image, and whether DPI is the same as PPI.

#### Scenario: The questions in the server HTML

- **WHEN** `/dpi-checker` is requested
- **THEN** "Questions" holds "What DPI is a 10x11 print?" (302 DPI for a 4032 × 3024 px photo), "Is 72 DPI bad for printing?" (378 DPI at 8x10), "How many pixels is a 3.5 × 5 image at 300 DPI?" (1050 × 1500 px), "How do I check the DPI of an image?" and "Is DPI the same as PPI?", in that order, the first open

### Requirement: The page links only to live pages

Related tools SHALL list P1 under Posters, PH1 and PH2 under Photo prints, then Q1 and, when live, Q3 under Print quality. Copy SHALL link Change DPI only once it is live.

#### Scenario: Q2 live with Q3 not live

- **WHEN** `/dpi-checker` is requested while Q3 is not live
- **THEN** Related tools holds the groups Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/pixels-to-inches`; no link points to `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q2 and Q3 live

- **WHEN** `/dpi-checker` is requested while Q3 is live
- **THEN** Related tools holds the groups Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/pixels-to-inches` and `/change-dpi` in that order; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, show its updated line, carry breadcrumbs Home › DPI checker with a matching `BreadcrumbList` and no `FAQPage`, `HowTo` or `WebApplication`, mark "Print quality" as the current hub, and send its own 1200 × 630 social image with its alt.

#### Scenario: The head of the page

- **WHEN** `/dpi-checker` is requested
- **THEN** the title is "DPI Checker & Calculator for Photo Prints | Frame Sizes", the description is "Upload an image to see its DPI at every print size, marked by how sharp it will print. Find out how large you can print before it looks soft.", the canonical is `https://framesizes.app/dpi-checker`, and `og:image:alt` is "A 4032 × 3024 px photo at 8x10, 16x20 and 24x36: 378, 189 and 112 DPI"
- **AND** the breadcrumbs read "Home", then "DPI checker", with one `BreadcrumbList` script of two items and no `FAQPage`, `HowTo` or `WebApplication`, and the header's "Print quality" link carries `aria-current="page"`

#### Scenario: The social image

- **WHEN** the page's Open Graph image is requested
- **THEN** it is a 1200 × 630 PNG under 300 KB

### Requirement: The widget is accessible

The widget SHALL pass an automated accessibility check with no violations in its opening state, with an uploaded image, with typed pixels in error and with a typed print size in cm, at 390 and 1280 px wide. Notes and the summary SHALL be announced with `aria-live="polite"`.

#### Scenario: Accessibility checks

- **WHEN** an accessibility check runs on the default page, after a pick of an image, with 1200.5 in Width, and with a typed print size in cm, each at 390 × 844 and 1280 × 800
- **THEN** it reports no violations
