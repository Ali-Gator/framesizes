# photo-print-sizes Specification

## Purpose

The PH1 page, "Standard Photo Print Sizes" (`/photo-print-sizes`), head of the Photo prints hub, and its crop preview widget. A visitor reads every standard photo print size, wallet to 20x30, in inches, cm and pixels at 300 DPI, and sees how much of their own photo each size cuts and which part it keeps.

## Public Interface

```typescript
// apps/web/src/app/photo-print-sizes/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; photo-print-sizes.css: the widget's and the page's styles (on top of
// F5's frame-mat.css and F7's frame-mockup.css, which the page also imports)
// apps/web/public/photo-print-sizes/sample.svg: the drawn sample photo, 4032 × 3024

// apps/web/src/components/photo-prints/photo-prints.tsx (client)
function PhotoPrints(): JSX.Element;
// crop-view.tsx: a photo on its 4:3 stage with the kept part outlined
function CropView(props: {
  photo: Photo;
  crop: CropView;
  alt?: string;
  keep?: ReactNode;
}): JSX.Element;
// photo-compare.tsx (client): SizeCompare of the fifteen prints in the visitor's unit
function PhotoCompare(): JSX.Element;

// state.ts (pure)
interface State {
  photo: Photo; // the sample or an upload: url, width, height, name?, sample
  size: string; // the chart id shown large, "4x6" first
  focus: Readonly<Record<string, number>>; // per size, 0..1; missing = centred
  reading: boolean;
  note?: "opened" | "replaced" | "back" | "notimg" | "decode";
}
function reducer(state: State, action: Action): State;

// copy.ts (pure): every string the widget and the two tables show
function cropView(photo: Art, id: string, focus?: number): CropView; // whole-pixel split
function readout(photo: Art, id: string, focus?: number): Readout;
function tileText(photo: Art, id: string): { name: string; cut: string }; // also the tile's name
function chipText(photo: Art, id: string): { name: string; cut: string };
function chartRows(): ChartRow[];
function cutRows(): { id: string; label: string; cells: readonly string[] }[];

// apps/web/src/components/ui/use-image-file.ts (client), shared with F7
function useImageFile(
  url: string | undefined,
  on: { reading(): void; failed(kind: "notimg" | "decode"): void; loaded(file: ImageFile): void },
  accept?: (size: { width: number; height: number }) => boolean,
): { pick(file: File | undefined): Promise<void>; cancel(): void };
```

## Behavior

The server renders the widget on the sample with 4x6 large; lengths go through `<U>` in both units, pixels and percentages are unit-free. Nothing is kept in the URL, and a photo is read on the device only (`useImageFile`: newest pick wins, an older read and a replaced upload have their object URLs revoked).

Every number comes from the engine: `PHOTO_PRINTS`, `photoCrop` (the print turned to the photo, the exact cut and the kept rect), `pixelSize` at 300 DPI and `writeSize`. Tiles, chips and the readout share one whole-percent rule (`round(cut × 100 + 1e-9)`); the cut table rounds to one decimal with a trailing .0 dropped. The readout's kept side and first cut-off side are rounded and the second is the rest, clamped so no side goes below 0; the three always add up to the photo's side.

One DOM serves both layouts, phone order first; a container query at 768 px of widget width makes the desktop grid (drop box and photo line, four tiles in a row, wrapping chips, the large view beside its readout). Each tile is named by its caption alone ("4×6 11% cut"), with a real space between size and cut. Dragging marks the readout busy so a screen reader hears the result once.

The cut table (`.ph-cuts`) is at least 680 px wide with 118 px number columns; below 22rem it is 592 px and the pinned first column's names wrap, so it never hides the last column.

## Edge Cases

- A photo wider than tall turns every print landscape; a square photo keeps them upright; a 3025 × 3024 photo turns them.
- A cut under half a percent reads "Nothing cut" on its tile and "0% cut" on its chip, but the readout says "under 1%" and the kept part still moves.
- An upload resets every moved crop and keeps the size shown large; a refused file changes nothing but the note.
- A photo whose shape needs more than 50 in its lowest terms is written `N.NN:1`.
- Only the left mouse button starts a drag.

## Requirements

### Requirement: The page follows the chart outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, "Photo print sizes in inches, cm and pixels", the three size groups, "Photo sizes vs print shapes: why a photo gets cropped", "How to choose a photo print size", "Questions" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the HTML has one `h1`, "Standard Photo Print Sizes", and its `h2`s in order are "Photo print sizes in inches, cm and pixels", "Wallet to 5x7: common photo print sizes", "8x10 to 20x30: photo enlargements", "Square photo prints", "Photo sizes vs print shapes: why a photo gets cropped", "How to choose a photo print size", "Questions" and "Related tools"
- **AND** the chart section holds the `h3` "Photo sizes comparison", the shape section the `h3`s "2:3 prints: 4x6, 12x18, 16x24, 20x30", "5:7 print sizes: wallet and 5x7" and "4:5 prints: 8x10 and 16x20", and the how-to three numbered steps with the `h3`s "Where will it go?", "What shape is the photo?" and "How many pixels does it have?"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL answer "standard photo print sizes" with the common US sizes, the wallet size, the largest enlargement and the two common photo shapes, and on a phone the `h1`, that paragraph, the "Choose a photo" button and the first row of tiles SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the first sentence of the paragraph after the `h1` contains "standard photo print sizes", and the paragraph names 4x6, 5x7 and 8x10, wallets at 2.5 × 3.5 in (6.4 × 8.9 cm in cm), enlargements up to 20x30, and says a 4x6 (2:3) cuts a strip off a phone photo (4:3) and fits a camera photo (3:2) exactly

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 664
- **THEN** the `h1`, the answer paragraph, the "Choose a photo" button and the wallet and 4x6 tiles are inside the first screen

### Requirement: The widget opens on the sample photo with 4x6 large

The server HTML SHALL render the widget with the site's own drawn sample photo, 4032 × 3024 px, its four tiles, the chip row and 4x6 shown large with its readout.

#### Scenario: The widget in the server HTML

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the widget, named "Photo crop preview", shows "Sample photo" with "4032 × 3024 px · 4:3, the shape of a phone photo", the tiles "Wallet" "5% cut", "4×6" "11% cut", "5×7" "5% cut" and "8×10" "6% cut" with only "4×6" pressed, fifteen chips with only "4×6" pressed, and the readout "4x6 print, landscape", "6 × 4 in", "1800 × 1200 px at 300 DPI", "4x6 cuts 11% of this photo, from the top and bottom." and "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 168 px off the top, 168 px off the bottom."
- **AND** "Use the sample again" and "Centre it again" are not shown

### Requirement: The visitor's photo stays on the device

The widget SHALL read a chosen or dropped photo in the browser and SHALL NOT send it, or anything read from it, over the network. A line by the upload SHALL say so.

#### Scenario: Choosing a photo sends nothing

- **WHEN** the visitor chooses a JPEG with "Choose a photo"
- **THEN** the page makes no network request that carries the file or its pixels, and the line "JPEG or PNG. Your photo stays on your device." is shown by the upload

### Requirement: An uploaded photo replaces the sample everywhere

A readable image SHALL become the photo of every tile, chip and the large view, named "Your photo · <file name>" with its pixels and shape. An upload SHALL keep the picked size, reset every moved crop to the centre and say what happened; "Use the sample again" SHALL bring the sample back.

#### Scenario: The first upload

- **WHEN** the visitor chooses a 3024 × 4032 photo named `IMG_2077.jpg`
- **THEN** the photo line reads "Your photo · IMG_2077.jpg" and "3024 × 4032 px · 3:4, a phone photo held upright", the note reads "Your photo is in. Each size shows what it cuts from it.", and "Use the sample again" is shown

#### Scenario: Replacing a photo

- **WHEN** a photo is in, 4x6 is large and dragged to one end, and the visitor chooses a 3024 × 3024 photo
- **THEN** the note reads "New photo. Every size shows its new crop.", 4x6 stays large, and its kept part is centred again

#### Scenario: While a photo opens

- **WHEN** the browser is still reading a chosen file
- **THEN** "Choose a photo" is disabled and the line "Opening your photo…" is shown

#### Scenario: Back to the sample

- **WHEN** a photo is in and the visitor presses "Use the sample again"
- **THEN** every tile and the large view show the sample photo again, the note reads "The sample photo is back.", and "Use the sample again" is gone

### Requirement: A file that cannot be used leaves the photo as it was

A file that is not an image, or an image the browser cannot open, SHALL leave the current photo, the picked size and every crop as they were, and SHALL say why and that the last photo stays.

#### Scenario: Not an image

- **WHEN** the visitor chooses a PDF
- **THEN** the note reads "This file is not an image. Choose a JPEG or a PNG." with "The last photo stays.", and every tile still shows the photo it showed before

#### Scenario: An image the browser cannot open

- **WHEN** a photo is in and the visitor chooses a file of type `image/heic` the browser cannot decode
- **THEN** the note reads "Your browser cannot open this file. Try a JPEG or a PNG." with "The last photo stays.", and the photo that was in stays

### Requirement: Prints turn to the photo

Every print SHALL be shown landscape when the photo is wider than tall, and upright otherwise, including a square photo. There SHALL be no orientation switch. Size names SHALL stay as people search them ("4x6"); lengths SHALL be written in the turned orientation.

#### Scenario: A portrait phone photo

- **WHEN** the photo is 3024 × 4032 and 4x6 is large
- **THEN** the readout reads "4x6 print, upright", "4 × 6 in", "1200 × 1800 px at 300 DPI", "4x6 cuts 11% of this photo, from the left and right." and "It prints 2688 × 4032 px of the photo’s 3024 × 4032 px: 168 px off the left, 168 px off the right."

#### Scenario: A square photo

- **WHEN** the photo is 3024 × 3024 and 4x6 is large
- **THEN** the readout reads "4x6 print, upright" and "It prints 2016 × 3024 px of the photo’s 3024 × 3024 px: 504 px off the left, 504 px off the right.", and the tiles read "Wallet" "29% cut", "4×6" "33% cut", "5×7" "29% cut" and "8×10" "20% cut"

#### Scenario: A photo one pixel wider than tall

- **WHEN** the photo is 3025 × 3024 and 4x6 is large
- **THEN** the readout reads "4x6 print, landscape" and "6 × 4 in", and the 4x6 chip reads "33% cut"

### Requirement: Each tile shows its size's cut and opens it large

The four tiles SHALL be wallet, 4x6, 5x7 and 8x10, each showing the whole photo with the cut strips shaded and the kept part outlined, and its cut in whole percent, or "Nothing cut" when it cuts nothing. A tile SHALL be a toggle button named by its caption, its size and its cut, pressed when its size is the large one; pressing it SHALL show that size large.

#### Scenario: A camera photo

- **WHEN** the photo is 6000 × 4000
- **THEN** the tiles read "Wallet" "7% cut", "4×6" "Nothing cut", "5×7" "7% cut" and "8×10" "17% cut", and the 4x6 tile is named "4×6 Nothing cut"

#### Scenario: Pressing a tile

- **WHEN** the visitor presses the 8x10 tile on the sample
- **THEN** only the 8x10 tile and the "8×10" chip are pressed, and the readout reads "8x10 print, landscape", "10 × 8 in" and "8x10 cuts 6% of this photo, from the left and right."

### Requirement: The chip row offers every size with its cut

Under the `h3` "Every size", one chip per chart size SHALL be shown in chart order, each with its name ("Wallet", "3.5×5", "4×6" … "12×12") and its cut in whole percent ("11% cut"). Each chip SHALL be a toggle button, pressed when its size is the large one.

#### Scenario: The chips on the sample

- **WHEN** the widget shows the sample photo
- **THEN** the chips read, in order, "Wallet" "5% cut", "3.5×5" "7% cut", "4×6" "11% cut", "5×7" "5% cut", "8×10" "6% cut", "8.5×11" "3% cut", "11×14" "5% cut", "12×18" "11% cut", "16×20" "6% cut", "16×24" "11% cut", "20×30" "11% cut", "4×4" "25% cut", "5×5" "25% cut", "8×8" "25% cut" and "12×12" "25% cut"

#### Scenario: A square size on a landscape photo

- **WHEN** the visitor presses the "8×8" chip on the sample
- **THEN** the readout reads "8x8 print, square", "8 × 8 in", "2400 × 2400 px at 300 DPI", "8x8 cuts 25% of this photo, from the left and right." and "It prints 3024 × 3024 px of the photo’s 4032 × 3024 px: 504 px off the left, 504 px off the right."

### Requirement: The readout gives the large size's cut and kept pixels

The readout SHALL name the large size and its orientation, its size in the current unit, its pixels at 300 DPI, the whole-percent cut and the sides it is cut from, and the kept part in whole pixels with what is cut off each side; the two cut-off sides and the kept part SHALL add up to the photo's side. A wallet SHALL be named "A wallet print".

#### Scenario: A size that does not divide evenly

- **WHEN** 8.5x11 is large on the sample, centred
- **THEN** the readout reads "8.5x11 print, landscape", "11 × 8.5 in", "3300 × 2550 px at 300 DPI", "8.5x11 cuts 3% of this photo, from the left and right." and "It prints 3913 × 3024 px of the photo’s 4032 × 3024 px: 59 px off the left, 60 px off the right."

#### Scenario: The wallet

- **WHEN** wallet is large on the sample
- **THEN** the readout reads "A wallet print, landscape", "3.5 × 2.5 in", "1050 × 750 px at 300 DPI", "A wallet print cuts 5% of this photo, from the top and bottom." and "It prints 4032 × 2880 px of the photo’s 4032 × 3024 px: 72 px off the top, 72 px off the bottom.", and the hint ends "Only the wallet moves."

#### Scenario: A size that cuts nothing

- **WHEN** the photo is 6000 × 4000 and 4x6 is large
- **THEN** the readout reads "4x6 cuts nothing from this photo.", "It prints the whole photo, 6000 × 4000 px." and "Nothing to move: the photo already has this shape.", and the kept part cannot be moved

### Requirement: The kept part moves for one size at a time

Dragging the large view's outline, or the arrow keys on it, SHALL slide the kept part along the cut side only, never past the photo's edges: an arrow moves it 5% of the way, Shift and an arrow 25%, Home and End to either end. Only the large size SHALL move; its tile SHALL follow. Once moved, "Centre it again" SHALL put it back.

#### Scenario: 4x6 moved fully up

- **WHEN** 4x6 is large on the sample and the visitor presses Home on the outline
- **THEN** the readout reads "It prints 4032 × 2688 px of the photo’s 4032 × 3024 px: 0 px off the top, 336 px off the bottom.", the 4x6 tile's outline is at the top, the wallet, 5x7 and 8x10 tiles stay centred, and "Centre it again" is shown

#### Scenario: Arrow keys

- **WHEN** 4x6 is large on the sample and the visitor presses Shift + ArrowDown twice, then ArrowDown once
- **THEN** the kept part ends at the bottom: "336 px off the top, 0 px off the bottom."

#### Scenario: Back to the centre

- **WHEN** 4x6 has been moved and the visitor presses "Centre it again"
- **THEN** the readout reads "168 px off the top, 168 px off the bottom." and "Centre it again" is gone

#### Scenario: Moving one size leaves the others

- **WHEN** 8x10 is large on the sample, the visitor presses Home on the outline, then presses the 4x6 tile
- **THEN** 4x6's readout reads "168 px off the top, 168 px off the bottom.", and pressing the 8x10 tile again reads "It prints 3780 × 3024 px of the photo’s 4032 × 3024 px: 0 px off the left, 252 px off the right."

#### Scenario: The outline is named

- **WHEN** 4x6 is large on the sample
- **THEN** the outline is a focusable control named "The part of the photo the 4 by 6 print keeps. Arrow keys move it." with the hint "Drag the outline, or use the arrow keys, to choose what stays. Only 4x6 moves."

### Requirement: Lengths follow the unit and pixels do not

Every length on the page SHALL be in the HTML in both inches and centimetres, and the header's unit SHALL show one. Pixels and percentages SHALL be the same in both units.

#### Scenario: Centimetres

- **WHEN** the visitor selects "cm" with 4x6 large on the sample
- **THEN** the readout shows "15.2 × 10.2 cm" and not "6 × 4 in", and "1800 × 1200 px at 300 DPI" and "4x6 cuts 11% of this photo, from the top and bottom." are unchanged

### Requirement: The widget lays out for desktop and phone

From 768 px of widget width the widget SHALL show the drop box with the photo line beside it, the four tiles in one row, the chips wrapping, and the large view with the readout beside it. Below that it SHALL show the "Choose a photo" button and the privacy line, the tiles 2 × 2, the photo line, the chips in one row that scrolls sideways, then the large view and the readout. Neither SHALL scroll the page sideways.

#### Scenario: Desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** "Drop a photo here" is shown, the four tiles share one row, and the readout is to the right of the large view

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844
- **THEN** no drop box is shown, the tiles sit two by two, the chip row scrolls sideways inside the widget, the readout is under the large view, and the document does not scroll sideways

#### Scenario: The narrowest phone

- **WHEN** the page is opened at 360 × 640
- **THEN** the document does not scroll sideways

### Requirement: The chart lists every photo print size

The chart SHALL be one table titled "Photo sizes chart" listing all fifteen sizes, upright, under the group rows "Small prints", "Enlargements" and "Square prints", each with its inches, centimetres and pixels at 300 DPI, its shape and its use line, both length columns always shown. A source line SHALL name the labs and the month of the last check.

#### Scenario: The chart in the server HTML

- **WHEN** `/photo-print-sizes` is requested with "cm" selected
- **THEN** the table holds fifteen size rows and three group rows; the wallet row reads "Wallet", "2.5 × 3.5 in", "6.4 × 8.9 cm", "750 × 1050", "5:7", "Wallets, school photos and keepsakes"; the 8.5x11 row "8.5 × 11 in", "21.6 × 27.9 cm", "2550 × 3300", "17:22"; the 20x30 row "20 × 30 in", "50.8 × 76.2 cm", "6000 × 9000", "2:3"; the 4x4 row's use reads "Small square prints of square photos"
- **AND** the line under it reads "Sizes from common US photo labs, checked December 2026."

#### Scenario: All sizes from one corner

- **WHEN** `/photo-print-sizes` is requested
- **THEN** under the `h3` "Photo sizes comparison" a drawing named "Standard photo print sizes chart from wallet to 20x30 inches, 4x6 highlighted" (the guide's chart alt formula) holds fifteen outlines from one corner, with the caption "All 15 prints drawn from one corner at one scale, from wallet to 20x30. A drawing to compare, not true size."

### Requirement: Each size group lists its sizes

"Wallet to 5x7: common photo print sizes", "8x10 to 20x30: photo enlargements" and "Square photo prints" SHALL each hold one card per size of its group, with the size, its pixels at 300 DPI and its use line.

#### Scenario: The cards

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the three groups hold 4, 7 and 4 cards; the 4x6 card reads "4x6", "4 × 6 in", "1200 × 1800 px" and "The everyday snapshot print"; the first group's paragraph says "4x6 is the standard print size at most labs" and does not say labs print 4x6 unless asked

### Requirement: The shape section shows what each print shape cuts

The section SHALL hold a table titled "How much each print size cuts": one row per print shape, in chart order, naming its sizes ("Any square size" for the squares), with the share it cuts of a 4032 × 3024 phone photo, a 6000 × 4000 camera photo, a 1920 × 1080 wide photo and a 3024 × 3024 square photo, to one decimal with a trailing ".0" dropped.

#### Scenario: The cut table

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the table's columns are "Print size", "Phone 4:3", "Camera 3:2", "Wide 16:9" and "Square 1:1", and its seven rows read "Wallet, 5×7" 4.8% 6.7% 21.3% 28.6%; "3.5×5" 6.7% 4.8% 19.6% 30%; "4×6, 12×18, 16×24, 20×30" 11.1% 0% 15.6% 33.3%; "8×10, 16×20" 6.3% 16.7% 29.7% 20%; "8.5×11" 2.9% 13.7% 27.2% 22.7%; "11×14" 4.5% 15.2% 28.4% 21.4%; "Any square size" 25% 33.3% 43.8% 0%

### Requirement: The questions answer the photo size searches

"Questions" SHALL hold six questions, the first open: "What are the standard photo sizes?", "What are normal picture sizes to print?", "What is the wallet print size?", "What is the 4x6 print size in pixels?", "What are photo paper sizes?" and "Are 8x10 photo prints the same shape as 4x6?", each answered in two or three sentences with lengths in both units.

#### Scenario: The questions in the server HTML

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the six questions are there in that order, the first open; the wallet answer names 2.5 × 3.5 in, 750 × 1050 px at 300 DPI and the 5:7 shape; the 4x6 answer names 1200 × 1800 px at 300 DPI and 4032 × 2688 px with 168 px cut from the top and the bottom; and no answer says labs print 4x6 unless asked

### Requirement: The page links only to live pages

Related tools SHALL list F1, F3 and F7 under Frames, then PH2, Q1, Q2 and Q3 when live. The copy SHALL link "Frame size chart" to `/` where it mentions framing, and SHALL link the DPI checker only once it is live.

#### Scenario: PH1 live with Q1, Q2 and PH2 not live

- **WHEN** `/photo-print-sizes` is requested while Q1, Q2 and PH2 are not live
- **THEN** Related tools holds three cards, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order; the enlargements paragraph and step 1 link "Frame size chart" to `/`; no link points to `/dpi-checker`, `/art-print-sizes` or `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: PH1 and PH2 live with Q1 and Q2 not live

- **WHEN** `/photo-print-sizes` is requested while PH2 is live and Q1 and Q2 are not
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, and Photo prints, linking to `/art-print-sizes`; the enlargements paragraph and step 1 link "Frame size chart" to `/`; no link points to `/dpi-checker` or `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: PH1, PH2 and Q1 live with Q2 not live

- **WHEN** `/photo-print-sizes` is requested while PH2 and Q1 are live and Q2 is not
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, Photo prints, linking to `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches`; the enlargements paragraph and step 1 link "Frame size chart" to `/`; no link points to `/dpi-checker`; and no `href` starts with `#`

#### Scenario: PH1, PH2, Q1 and Q2 live

- **WHEN** `/photo-print-sizes` is requested while PH2, Q1 and Q2 are live
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, Photo prints, linking to `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker` in that order; the enlargements paragraph and step 1 link "Frame size chart" to `/`
- **AND** "DPI checker" links to `/dpi-checker` in three sentences: the how-to step "How many pixels does it have?" ending "The DPI checker tells you how sharp your file will print.", the answer to "What is the 4x6 print size in pixels?" ending "To check how sharp your file will print, use the DPI checker.", and the enlargements paragraph's "To see how sharp your file will print, use the DPI checker."; and no `href` starts with `#`

#### Scenario: PH1, PH2, Q1, Q2 and Q3 live

- **WHEN** `/photo-print-sizes` is requested while PH2, Q1, Q2 and Q3 are live
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, Photo prints, linking to `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches`, `/dpi-checker` and `/change-dpi` in that order; the enlargements paragraph and step 1 link "Frame size chart" to `/`
- **AND** "DPI checker" links to `/dpi-checker` in three sentences: the how-to step "How many pixels does it have?" ending "The DPI checker tells you how sharp your file will print.", the answer to "What is the 4x6 print size in pixels?" ending "To check how sharp your file will print, use the DPI checker.", and the enlargements paragraph's "To see how sharp your file will print, use the DPI checker."; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, carry breadcrumbs Home › Photo print sizes with a matching `BreadcrumbList` and no `FAQPage` or `HowTo`, mark "Photo prints" as the current hub in the header, and send its own 1200 × 630 social image with the alt "4x6 and 8x10 photo prints compared at the same scale".

#### Scenario: The head of the page

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the title is "Standard Photo Print Sizes: Inches, cm, Pixels | Frame Sizes", the description is "Standard photo print sizes from wallet to 20x30, in inches, cm and pixels at 300 DPI. Upload a photo to preview the crop at 4x6, 5x7 and 8x10.", the canonical is `https://framesizes.app/photo-print-sizes`, and `og:image:alt` is "4x6 and 8x10 photo prints compared at the same scale"
- **AND** the breadcrumbs read "Home", "Photo print sizes", with one `BreadcrumbList` script and no `FAQPage` or `HowTo`, and the header's "Photo prints" link carries `aria-current="page"`

#### Scenario: Four hubs in the header just above the menu width

- **WHEN** the page is opened at 600 × 800, with Frames, Posters, Photo prints and Gallery wall live
- **THEN** the four hub links are shown on one line without a menu button, and the document does not scroll sideways

#### Scenario: Five hubs in the header just above the menu width

- **WHEN** the page is opened at 600 × 800, with Frames, Posters, Photo prints, Print quality and Gallery wall live
- **THEN** the five hub links "Frames", "Posters", "Photo prints", "Print quality" and "Gallery wall" are shown in that order on one line without a menu button, each inside the viewport, and the document does not scroll sideways

#### Scenario: Six hubs in the header just above the menu width

- **WHEN** the page is opened at 600 × 800 while all six hubs are live
- **THEN** the six hub links "Frames", "Posters", "Photo prints", "Canvas", "Print quality" and "Gallery wall" are shown in that order on one line without a menu button, each inside the viewport, and the document does not scroll sideways

### Requirement: The description's sizes are the chart's

Every size the description names SHALL be a chart size, and its range SHALL run from the chart's smallest size to its largest.

#### Scenario: The description against the chart

- **WHEN** PH1's description is compared with the chart
- **THEN** wallet is the chart's smallest size by area, 20x30 its largest, and 4x6, 5x7 and 8x10 are chart sizes

### Requirement: The tables fit their columns

At 1280 px, in inches and in centimetres, no cell of the page's two tables SHALL be wider than its column, and neither table SHALL scroll sideways. On a phone each table SHALL scroll sideways inside its own box with its first column kept in place.

#### Scenario: Desktop, both units

- **WHEN** the page is opened at 1280 × 800 in inches and then in cm
- **THEN** every cell of both tables has a `scrollWidth` no larger than its `clientWidth`, and neither table's box scrolls sideways

#### Scenario: The chart on a phone

- **WHEN** the page is opened at 390 × 844 and the chart is scrolled sideways inside its box
- **THEN** the Size column stays at the box's left edge and the document does not scroll sideways

### Requirement: The page has no detectable accessibility violations

The page SHALL pass an automated WCAG 2.2 A and AA check with no violations on the sample, with a square size large and with centimetres selected. In forced colors the pressed tile and the pressed chip SHALL stay marked and the kept outline SHALL stay visible.

#### Scenario: The widget states are checked

- **WHEN** an automated accessibility check runs on `/photo-print-sizes` in those three states at 390 × 844 and at 1280 × 800
- **THEN** it reports no violations

#### Scenario: Forced colors

- **WHEN** `/photo-print-sizes` is opened at 1280 × 800 with forced colors active
- **THEN** the pressed 4x6 tile has a visible outline or border that the other tiles lack, the pressed "4×6" chip is marked, and the large view's kept outline has a visible border

### Requirement: The cut table reads on a phone

From 320 px wide, no text in the "How much each print size cuts" table SHALL cover the text of the next cell before the visitor scrolls it. The table MAY scroll sideways inside its own box; scrolled to its end, no pinned cell SHALL cover the last column.

#### Scenario: The cut table on a phone

- **WHEN** the page is shown at 320, 390 and 768 px and the table has not been scrolled
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and "4×6, 12×18, 16×24, 20×30" shows whole in the first column

#### Scenario: The cut table scrolled to its end

- **WHEN** the page is shown at 320, 390 and 768 px and the table is scrolled fully to the right
- **THEN** in every row, headers included, the last cell's text shows whole and the pinned first cell covers none of it
