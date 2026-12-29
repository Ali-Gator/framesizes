# change-dpi Specification

## Purpose

The Q3 page, "Change the DPI of an Image" (`/change-dpi`), and its widget. A visitor picks a JPEG or PNG, sets a DPI, sees the print size the file says before and after, and downloads the same image with the new DPI stored in it. The page says when that helps and when it does not.

## Public Interface

```typescript
// apps/web/src/app/change-dpi/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; change-dpi.css: the widget's and the page's styles (on top of
// frame-mat.css, frame-mockup.css, photo-print-sizes.css, pixels-to-inches.css and dpi-checker.css)

// apps/web/src/components/change-dpi/change-dpi.tsx (client)
function ChangeDpi(): JSX.Element;

// state.ts (pure)
type Stored = { x: number; y: number } | "none"; // what a file stores
interface FileSource {
  kind: "file";
  url: string;
  width: number;
  height: number;
  name: string;
  format: DpiFormat;
  stored: Stored;
  file: File; // read again at the download
}
type Refusal = "notimg" | "decode" | "format" | "locked"; // locked: its DPI cannot be changed
interface State {
  source: { kind: "sample" } | FileSource;
  preset: number | null; // a pressed chip
  other: string; // the Other DPI field, as typed
  note?: "opened" | "replaced" | "back" | Refusal;
  reading?: { mb: number | null };
  saving: "idle" | "making" | "done" | "failed";
}
type Action =
  | { type: "reading"; bytes: number }
  | { type: "loaded"; file: Omit<FileSource, "kind"> }
  | { type: "failed"; kind: Refusal } // keeps the last image
  | { type: "sample" } // keeps the DPI
  | { type: "preset"; dpi: number }
  | { type: "other"; text: string }
  | { type: "saving"; state: "making" | "done" | "failed" }
  | { type: "load"; dpi: Pick<State, "preset" | "other"> };
const INITIAL: State; // the sample at 300 DPI
function readNewDpi(text: string): { dpi: number; grouped: boolean } | { error: NewDpiError }; // 1 to 9999, whole
function read(state: State): Read; // pixels, stored, the new DPI or its error, print sizes in inches
function reducer(state: State, action: Action): State;

// copy.ts (pure): every sentence the widget builds and every number the page prints
function fileName(name: string, dpi: number, format: DpiFormat): string; // photo-300dpi.jpg
function drawn(before: Size | undefined, after: Size | undefined): { before; after }; // one scale, per width, in BOXES

// query.ts (pure)
const KEYS: readonly ["dpi"];
function writeQuery(state: State): string | undefined; // "" at 300, undefined on an error
function readQuery(search: string): Pick<State, "preset" | "other">; // 300 for one it cannot read
```

The upload box is `ImageDrop`, shared with Q2 (`dpi-checker`, Public Interface).

## Behavior

The server renders the widget on Q2's drawn sample, 4032 × 3024 px, as a file that stores 72 DPI, with 300 picked and no download. Reading and writing a file's DPI is the size engine's (`dpiFormat`, `storedDpi`, `setStoredDpi`), as are the print sizes. Lengths are `<U>` pairs, so the server HTML holds both units.

A pick goes through `useImageFile`, which drops an older decode. The widget then reads the whole file and tries one write before it shows the file, so a file that cannot be downloaded never replaces the last good one. A ticket drops that read when a newer pick, a return to the sample or leaving the page came first, and revokes the stale object URL. A file with no type is named by its first bytes.

The download reads the picked file again, writes the DPI and saves it through F7's `save`. Its result shows only while nothing has changed since the click: a new DPI, a new file or the sample clears it.

Only a DPI change writes `?dpi=`, with `replaceState`; 300 leaves the address plain, an error keeps the last valid one, and a picked file never goes in. An effect loads the address when its own key differs from what the page last wrote, and keeps the picked file.

One DOM serves both layouts; a container query at 48 rem puts the upload box beside the file row and the comparison right of the DPI and the download. The two drawings share one scale for each layout, and each is capped at its share of its column, so both shrink alike where the column is narrower than the drawing box.

## Edge Cases

- "1,200" reads as 1200 with a hint; 72.5, 0, 10000 and text are named at the field, and the download waits.
- A file with two densities reads "200 × 100 DPI"; one DPI for both sides changes the print's shape, and a note says how.
- A file that stores no DPI has no print size before, and nothing drawn there.
- A WebP, GIF or HEIC is refused with how to fix it, whatever its extension; a JPEG or PNG whose header cannot be rewritten is refused at the pick.
- A file name with no image extension gets one in the download: "Scan 2026.12.29" saves as `Scan 2026.12.29-300dpi.jpg`.
- A DPI of 96 from a link shows in the field, because its chip is hidden on a phone.
- iOS Safari hands the page a JPEG for a HEIC in Photos, so the picker takes `image/*`.

## Requirements

### Requirement: The page follows the tool outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, "How to change the DPI of an image", "How to increase the DPI of an image", "When a DPI change helps", "Image DPI converter: one photo at four DPIs", "Questions" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** the HTML has one `h1`, "Change the DPI of an Image"; the page's `h2`s in order are "How to change the DPI of an image", "How to increase the DPI of an image", "When a DPI change helps", "Image DPI converter: one photo at four DPIs", "Questions" and "Related tools"
- **AND** the widget, a section named "Change the DPI of an image", stands before the first `h2`

### Requirement: The answer paragraph says how, with numbers

The paragraph under the `h1` SHALL start with "To change the DPI of an image", say the pixels stay the same, and give the print size of a 4032 × 3024 px photo at 72 and at 300 DPI in the header's unit. On a phone the `h1`, that paragraph and the "Choose a photo" button SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** the paragraph after the `h1` reads "To change the DPI of an image, pick it, set the number and download it. The pixels stay the same: a 4032 × 3024 px photo goes from 56 × 42 in at 72 DPI to 13.44 × 10.08 in at 300 DPI and is no sharper.", with 142.24 × 106.68 cm and 34.14 × 25.6 cm in cm

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 664
- **THEN** the `h1`, the answer paragraph and the "Choose a photo" button are inside the first screen

### Requirement: The widget opens on the sample photo at 300 DPI

The server HTML SHALL render the widget on the drawn 4:3 sample photo, 4032 × 3024 px, shown as storing 72 DPI, with 300 picked as the new DPI and "Choose a photo" as its main button.

#### Scenario: The widget in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** the file row shows the sample's thumbnail, "Sample photo", "4032 × 3024 px" and "The file says 72 DPI. That prints at 56 × 42 in." (142.24 × 106.68 cm in cm), with no "Use the sample again" button
- **AND** under "New DPI" the chips are 72, 96, 150 and 300 with 300 pressed, the "Other DPI" field is empty, and the line reads "300 DPI: What photo labs ask for."
- **AND** "Print size in the file" shows Before "72 DPI" "56 × 42 in" and After "300 DPI" "13.44 × 10.08 in", then "4032 × 3024 px" "before and after"

### Requirement: The sample has no download

While the sample is shown the widget SHALL offer no download and SHALL say to choose a photo.

#### Scenario: The sample's line

- **WHEN** the sample is shown with 300 picked, and then with "0" typed in "Other DPI"
- **THEN** no download button shows, and the line reads "This is the sample. Choose a photo to download it at 300 DPI.", then "This is the sample. Fix the DPI, then choose a photo."

### Requirement: A picked image replaces the one shown

The visitor SHALL pick a JPEG or PNG with the button or drop one on the upload box. The newest pick SHALL win, and a read still running when a newer pick starts, or when the visitor returns to the sample, SHALL be dropped. The new DPI SHALL stay as it was. One note SHALL say what happened.

#### Scenario: A phone photo is picked

- **WHEN** the visitor picks `IMG_2041.jpg`, a 4032 × 3024 px JPEG that stores 72 DPI
- **THEN** the note reads "Your image is in. Set a DPI, then download."; the file row shows its thumbnail, "IMG_2041.jpg", "4032 × 3024 px", its stored line and "Use the sample again"; and the button reads "Choose another photo"

#### Scenario: A second image is picked

- **WHEN** a picked image is shown with 240 typed and the visitor picks `DSC_0815.jpg`, a 6000 × 4000 px JPEG
- **THEN** the note reads "New image. Your DPI stays at 240." and every size follows the new image
- **AND** with the DPI in error, the note reads "New image."

#### Scenario: A newer pick wins over a read still running

- **WHEN** the visitor drops a large JPEG on the upload box and, before it is read, drops a second one
- **THEN** only the second file is ever shown, with its own stored DPI

#### Scenario: Reading a large file

- **WHEN** a 24 MB file is being read, and then a file under 1 MB
- **THEN** the line reads "Opening your photo… (24 MB)", then "Opening your photo…", and the pick button is disabled meanwhile, as is the download of an image picked before

#### Scenario: A file with no extension

- **WHEN** the visitor picks `scan`, a JPEG whose name has no extension, so that the browser names no type for it
- **THEN** it is shown like any other JPEG

#### Scenario: Back to the sample

- **WHEN** the visitor presses "Use the sample again" with 150 picked
- **THEN** the sample is back with 150 still picked, and the note reads "The sample photo is back. Your DPI stays at 150."

### Requirement: A file the page cannot change is refused at the pick

A file that is not an image, that the browser cannot open, that is not a JPEG or PNG, or whose stored DPI cannot be changed SHALL be refused as it is picked, with a line that names the problem and ends "The last image stays." The image, DPI and sizes shown before SHALL stay.

#### Scenario: A file that is not an image

- **WHEN** the visitor picks a PDF
- **THEN** the line reads "This file is not an image. Choose a JPEG or a PNG. The last image stays."

#### Scenario: A file the browser cannot open

- **WHEN** the visitor picks an image the browser cannot decode
- **THEN** the line reads "Your browser cannot open this file. Try a JPEG or a PNG. The last image stays."

#### Scenario: Another image format

- **WHEN** the visitor picks a WebP, GIF or HEIC the browser can open
- **THEN** the line reads "This page changes JPEG and PNG files. Save the image as a JPEG or PNG first. The last image stays."

#### Scenario: A JPEG that cannot be changed

- **WHEN** a picked image is shown and the visitor picks a JPEG that the browser opens but whose camera data is cut off
- **THEN** the line reads "The DPI in this file cannot be changed. Save a new copy from a photo app, then choose that. The last image stays.", and the earlier image stays with its download

### Requirement: The visitor's image stays on the device

The file SHALL be read, changed and saved on the device. No request SHALL carry the file, its bytes or its name, and "JPEG or PNG. Your file stays on your device." SHALL show by the upload control at every width.

#### Scenario: No request carries the file

- **WHEN** the visitor picks a PNG and downloads it at 300 DPI
- **THEN** no request made after the pick sends a body or names the file

### Requirement: The file row says what the file stores

The file row SHALL give the DPI stored in the file and the print size that makes, each side divided by its own number, or say the file stores none.

#### Scenario: A file that stores no DPI

- **WHEN** the visitor picks a 1170 × 2532 px PNG that stores no DPI
- **THEN** the line reads "The file stores no DPI, so it has no print size yet."

#### Scenario: A file that stores two numbers

- **WHEN** the visitor picks a 1728 × 1100 px JPEG that stores 200 DPI across and 100 DPI down
- **THEN** the line reads "The file says 200 × 100 DPI. That prints at 8.64 × 11 in." (21.95 × 27.94 cm in cm)

### Requirement: The new DPI comes from a chip or the other field

The new DPI SHALL be a whole number from 1 to 9999, from the chips 72, 96, 150 and 300 or the "Other DPI" field. Below 48 rem of widget width the 96 chip SHALL not show. Typing SHALL release the chip, a chip SHALL empty the field, and a typed number that matches a shown chip SHALL press it. A line SHALL say what the DPI is for.

#### Scenario: The chips' lines

- **WHEN** the visitor presses 72, 96, 150 and 300 in turn
- **THEN** the line reads "72 DPI: The old screen default, still in many web images.", "96 DPI: The CSS pixel and the Windows screen default.", "150 DPI: Large prints seen from a few feet away." and "300 DPI: What photo labs ask for."

#### Scenario: A DPI of one's own

- **WHEN** the visitor types 240 over the sample
- **THEN** no chip is pressed, the line reads "240 DPI: your own DPI. Any whole number from 1 to 9999 works.", and After reads "240 DPI" "16.8 × 12.6 in"

#### Scenario: A grouped number

- **WHEN** the visitor types "1,200"
- **THEN** the DPI is 1200, the field keeps "1,200", and the line reads "1200 DPI: read from “1,200”."

#### Scenario: The ends of the range

- **WHEN** the visitor types 1, and then 9999
- **THEN** each is taken with no error

### Requirement: A wrong DPI is named at its field

A DPI that is empty, zero, not a whole number, over 9999 or not a number SHALL show its error under the field, marked invalid and described by that error. The text typed SHALL stay. While it shows, the After side, the line and the download SHALL wait.

#### Scenario: The DPI errors

- **WHEN** "Other DPI" holds "0", "72.5", "72,5", "0.4", "10000", "9999.5" and "abc" in turn, and is then emptied
- **THEN** the errors read "Enter a DPI above 0.", "DPI is a whole number here. Use 72 or 73." twice, "DPI is a whole number here. Use 1 or more.", "Enter a DPI of 9999 or less." twice, "Use a number, like 300." and "Pick a DPI or type one."

#### Scenario: What waits for a valid DPI

- **WHEN** a picked image is shown and "Other DPI" holds "0"
- **THEN** After reads "– DPI" and "Fix the DPI first", its drawing says "Waiting for a DPI", the line on the change is gone, and the button reads "Download", is disabled, and has "The download is ready once the DPI is fixed." under it

### Requirement: The print before and after is drawn at one scale

"Print size in the file" SHALL show the print the file says now and the one it will say, each with its DPI and size, drawn from one image at one scale, and the pixels, "before and after", once. Neither drawing SHALL be wider than its own column at any width.

#### Scenario: From 72 to 150 DPI

- **WHEN** the sample is shown and the visitor picks 150
- **THEN** Before reads "72 DPI" "56 × 42 in" and After "150 DPI" "26.88 × 20.16 in", the drawn widths stand in the ratio 56 to 26.88 within 1 px, and the header says "Drawn at one scale" ("To one scale" below 48 rem)

#### Scenario: Each drawing stays in its column

- **WHEN** the sample is shown at 1280, 840 or 390 px, then a 6000 × 4000 px PNG that stores no DPI
- **THEN** no drawing is wider than its column, and the sample's two drawings keep one scale

#### Scenario: A file with no DPI

- **WHEN** a 1170 × 2532 px PNG that stores no DPI is shown with 300 picked
- **THEN** Before reads "None stored" and "No print size", its drawing says "No size to draw", After reads "300 DPI" "3.9 × 8.44 in", and the header names no scale

### Requirement: One line says what the change does

A line SHALL say what the new DPI does to the image shown, calling the sample a photo and a picked file an image, and end "The DPI checker shows what the pixels are enough for." with "DPI checker" linking to `/dpi-checker`. It SHALL give no verdict on how the image prints.

#### Scenario: A higher DPI

- **WHEN** the sample, 72 DPI, is shown with 300 picked, and then a picked file that says 72 DPI
- **THEN** the line starts "Same pixels, so the photo is no sharper. It only prints smaller at this DPI.", then "Same pixels, so the image is no sharper. It only prints smaller at this DPI."

#### Scenario: A lower DPI

- **WHEN** a picked file that says 300 DPI is shown with 150 picked
- **THEN** the line starts "Same pixels, so the image loses nothing. It only prints bigger at this DPI."

#### Scenario: The same DPI

- **WHEN** a picked file that says 300 DPI is shown with 300 picked, and then the sample with 72
- **THEN** the line starts "This file already says 300 DPI. The download is the same image at the same print size." and the download stays on; on the sample it starts "This file already says 72 DPI."

#### Scenario: A first DPI

- **WHEN** a picked file that stores no DPI is shown with 300 picked
- **THEN** the line starts "Same pixels, so the image is no sharper. The file only gains a print size."

#### Scenario: Two numbers become one

- **WHEN** a 1728 × 1100 px file that says 200 × 100 DPI is shown with 300 picked, and then one that says 100 × 200 DPI
- **THEN** a note reads "One DPI for both sides changes this print’s shape: next to before, it prints squashed.", then "… it prints stretched.", and the line starts "Same pixels, so the image is no sharper."

### Requirement: The download is the same image with the new DPI

"Download at N DPI" SHALL save the picked file with N stored as its DPI on both sides. The pixels SHALL be the same as in the picked file, with nothing compressed again, and the visitor's own file SHALL not change.

#### Scenario: A PNG saved at 300 DPI

- **WHEN** the visitor picks a PNG that stores 72 DPI and presses "Download at 300 DPI"
- **THEN** the saved file stores 300 DPI on both sides and its image data is the same, byte for byte, as in the picked file

#### Scenario: A JPEG saved at a typed DPI

- **WHEN** the visitor picks a JPEG that stores 72 DPI, types 240 and presses "Download at 240 DPI"
- **THEN** the saved file is a JPEG that stores 240 DPI on both sides, with the same compressed image data

### Requirement: The download's name says its DPI

The saved file SHALL be named after the picked one, with "-Ndpi" before its extension, and a name with no image extension SHALL get ".jpg" or ".png" by the file's format. The widget SHALL show the name before the download.

#### Scenario: The names

- **WHEN** `IMG_2041.jpg`, `my.photo.JPG`, `Screenshot 2026-12-29.png` `scan` and `Scan 2026.12.29`, both JPEGs, are each shown with 300 picked
- **THEN** the line under the button reads "Saves as IMG_2041-300dpi.jpg. Your original stays as it is.", with `my.photo-300dpi.JPG`, `Screenshot 2026-12-29-300dpi.png` `scan-300dpi.jpg` and `Scan 2026.12.29-300dpi.jpg` for the others, and each file is saved under that name

### Requirement: The download says how it went

While the file is made the button SHALL be disabled and read "Making your file…". Then a line SHALL say it was saved, or that it could not be. A change of the DPI or the image SHALL clear that line, and SHALL not change a file already being made.

#### Scenario: Making and saved

- **WHEN** the visitor presses "Download at 300 DPI" for `IMG_2041.jpg`
- **THEN** "Writing the new DPI. Every pixel stays." shows while the file is made, then "Saved IMG_2041-300dpi.jpg"

#### Scenario: A change after a download

- **WHEN** a file was saved and the visitor picks another DPI, or another image
- **THEN** the "Saved" line gives way to "Saves as …" with the new name

#### Scenario: A change while the file is made

- **WHEN** the visitor presses "Download at 300 DPI" and picks 150 before it is saved
- **THEN** the saved file stores 300 DPI under its 300 DPI name, and the widget shows "Download at 150 DPI" with no "Saved" line

#### Scenario: A file that cannot be saved

- **WHEN** the picked file can no longer be read as the visitor presses the button
- **THEN** the line reads "Your browser could not save the file. Try again. Your image and DPI stay.", and the button is on again

### Requirement: The DPI lives in the address

A valid new DPI SHALL be written to the address as `dpi=N` with no new history entry, and 300 SHALL leave it out. An error SHALL keep the last valid address. The picked file SHALL never be in the address. Opening an address SHALL set its DPI and keep a picked image.

#### Scenario: Writing the address

- **WHEN** the visitor picks 150, types 240, then types "0", then picks 300
- **THEN** the address ends `?dpi=150`, `?dpi=240`, `?dpi=240`, then `/change-dpi`, and the back button leaves the page

#### Scenario: Opening a shared link

- **WHEN** `/change-dpi?dpi=150`, `/change-dpi?dpi=240` and `/change-dpi?dpi=96` are opened
- **THEN** the sample shows with 150 pressed; with 240 in "Other DPI"; and with 96 in "Other DPI" and its chip pressed where it shows

#### Scenario: A link it cannot read

- **WHEN** `/change-dpi?dpi=0`, `?dpi=72.5`, `?dpi=10000` or `?dpi=abc` is opened
- **THEN** the widget opens at 300 DPI and the address becomes `/change-dpi`

### Requirement: Lengths follow the unit and pixels and DPI do not

Every print size on the page SHALL show in the header's unit, with both units in the server HTML. Pixels, DPI and the address SHALL not change with it.

#### Scenario: The unit switch

- **WHEN** the visitor switches the header to cm with the sample at 300 DPI
- **THEN** Before reads "142.24 × 106.68 cm", After "34.14 × 25.6 cm", and the pixels, the DPIs and the address stay

### Requirement: The widget lays out by width

From 48 rem of widget width the upload box and the file row SHALL sit side by side, with the DPI, the line and the download on the left below and the before and after on the right. Below 48 rem the order SHALL be the button, the file row, the DPI, the before and after, the line and the download. The page SHALL not scroll sideways at 320 px.

#### Scenario: Desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** the upload box reads "Drop an image here" ("Drop to use this file" while a file is over it), the file row is right of it, and "Print size in the file" is right of "New DPI" and of the line below it

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 664 and a photo is picked
- **THEN** no drop box shows, the button spans the widget with the privacy line under it, the parts follow in order, and the stretch from "New DPI" to the end of the download button is no taller than the screen

#### Scenario: Narrow phone

- **WHEN** the page is opened at 320 × 640 in cm with a picked file that says two numbers
- **THEN** the page does not scroll sideways

### Requirement: "How to change the DPI of an image" gives the steps

The section SHALL give three numbered steps, pick, set and download, then say what changes in the file and what stays.

#### Scenario: The how-to in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** the section holds three numbered steps, naming the JPEG or PNG to pick, "any DPI from 1 to 9999" and the new name "photo-300dpi.jpg"
- **AND** "What changes" names the DPI number stored in the file and the print size other programs show, and "What stays" names every pixel, the colours and the camera data, and says a JPEG is not compressed again

### Requirement: "How to increase the DPI of an image" sets the number apart from detail

The section SHALL set raising the stored number apart from getting more detail, with the sizes and DPIs of a 4032 × 3024 px photo from the size engine, and link the DPI checker.

#### Scenario: The increase section in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** "Raise the number" says the detail stays the same and that a 4032 × 3024 px photo at 300 DPI instead of 72 goes from 56 in (142.24 cm) wide to 13.44 in (34.14 cm)
- **AND** "Get more detail" names the full-size file, a new scan at a higher DPI and a smaller print, lists "At 8x10" "378 DPI" and "At 16x20" "189 DPI", and says software that enlarges a photo guesses the new pixels
- **AND** "DPI checker" links to `/dpi-checker`

### Requirement: "When a DPI change helps" says when it does not

The section SHALL list when a new DPI number helps and when it does not.

#### Scenario: The two lists in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** "It helps when" lists a lab or form that refuses a file without 300 DPI, a layout program that places an image at its stored size (56 in, 142.24 cm, wide for a phone photo at 72 DPI), and a scan or screenshot that says the wrong size
- **AND** "It does not help when" lists a soft or blocky print, too few pixels for the size, and an image for a website

### Requirement: A table shows one photo at four DPIs

"Image DPI converter: one photo at four DPIs" SHALL hold a table of the print size a 4032 × 3024 px photo's file says at 72, 96, 150 and 300 DPI, from the size engine, with the same pixels in every row, and link Pixels to inches.

#### Scenario: The table in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** the table is titled "A 4032 × 3024 px photo at four DPIs", with columns "DPI", "Print size in the file" and "Pixels" and rows 72 "56 × 42 in", 96 "42 × 31.5 in", 150 "26.88 × 20.16 in" and 300 "13.44 × 10.08 in" (142.24 × 106.68, 106.68 × 80.01, 68.28 × 51.21 and 34.14 × 25.6 cm), each with "4032 × 3024"
- **AND** "Pixels to inches" links to `/pixels-to-inches`

#### Scenario: The table at every width

- **WHEN** the page is shown at 320, 390, 768 and 1280 px, in inches and in cm
- **THEN** no cell's text covers the next cell or leaves the table

### Requirement: Five questions answer what visitors ask

"Questions" SHALL hold five questions with their answers in the server HTML, the first open.

#### Scenario: The questions in the server HTML

- **WHEN** `/change-dpi` is requested
- **THEN** "Questions" holds "Does changing the DPI lose quality?" (no, only the stored number changes), "How do I make a 72 DPI image 300 DPI?", "Does a higher DPI make a photo sharper?" (no), "Why does my photo say 72 DPI?" and "Can I change the DPI of a HEIC or WebP image?" (not on this page), in that order, the first open

### Requirement: The page links its hub and the photo print pages

Related tools SHALL list PH1 and PH2 under Photo prints, then Q1 and Q2 under Print quality.

#### Scenario: The links of the page

- **WHEN** `/change-dpi` is requested
- **THEN** Related tools holds the groups Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker`, each in that order; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, show its updated line, carry breadcrumbs Home › Print quality › Change DPI with a matching `BreadcrumbList` and no `FAQPage`, `HowTo` or `WebApplication`, mark "Print quality" as the current hub, and send its own social image with its alt.

#### Scenario: The head of the page

- **WHEN** `/change-dpi` is requested
- **THEN** the title is "Change or Increase Image DPI Online | Frame Sizes", the description is "Upload an image, set 300 DPI or any other value, and download it with the new DPI. Learn when a DPI change helps print quality and when it does not.", the canonical is `https://framesizes.app/change-dpi`, and `og:image:alt` is "A 4032 × 3024 px photo as a print at 72 DPI and at 300 DPI, compared at the same scale"
- **AND** the breadcrumbs read "Home", "Print quality" linking to `/dpi-checker`, then "Change DPI", with one `BreadcrumbList` script of three items and no `FAQPage`, `HowTo` or `WebApplication`, and the header's "Print quality" link carries `aria-current="page"`

#### Scenario: The social image

- **WHEN** the page's Open Graph image is requested
- **THEN** it is a 1200 × 630 PNG under 300 KB

### Requirement: The widget is accessible

The widget SHALL pass an automated accessibility check with no violations at 390 and 1280 px wide. Notes, the before and after and the download's state SHALL be announced with `aria-live="polite"`, and the drawings SHALL be hidden from assistive technology, since the text beside them says the same.

#### Scenario: Accessibility checks

- **WHEN** an accessibility check runs on the default page, after a pick, after a refused pick, and with 72.5 in "Other DPI", each at 390 × 844 and 1280 × 800
- **THEN** it reports no violations
