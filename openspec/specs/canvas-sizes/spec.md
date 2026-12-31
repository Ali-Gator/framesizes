# canvas-sizes Specification

## Purpose

The C1 page, "Standard Canvas Sizes" (`/canvas-sizes`), and its widget. A visitor sees one canvas at true scale on a wall, standard or in a French artist format, and reads what it is sold for, how high it hangs and how big the print file must be for its depth. The page charts all 26 standard sizes and all 60 French formats.

## Public Interface

```typescript
// apps/web/src/app/canvas-sizes/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; canvas-sizes.css: the widget's and the page's styles (on top of frame-mat.css)

// apps/web/src/components/canvas-sizes/canvas-sizes.tsx (client)
function CanvasSizes(): JSX.Element;

// canvas-wall.tsx, canvas-corner.tsx, sample-picture.tsx
function CanvasWall(props: { view: View; reference: ReferenceId; onTurn: () => void }): JSX.Element;
function CanvasCorner(props: { depth: Depth; canvas?: string }): JSX.Element; // canvas names it: "the 24x36 canvas"
function SamplePicture(props: { width: number; height: number }): JSX.Element; // also drawn in the social image

// state.ts (pure)
type Orientation = "portrait" | "landscape";
type Depth = 0.75 | 1.5;
interface State {
  tab: "standard" | "artist";
  size: string; // an id of CANVAS_SIZES
  format: string; // an id of FRENCH_FORMATS
  wanted: Record<"standard" | "artist", Orientation>; // what the visitor asked for, per tab
  depth: Depth;
  reference: ReferenceId; // sofa, person or door
  group: CanvasGroup; // the group a narrow widget shows
}
type Action =
  | { type: "tab"; tab: State["tab"] }
  | { type: "size"; id: string }
  | { type: "group"; group: CanvasGroup }
  | { type: "series"; series: FrenchSeries }
  | { type: "number"; number: number }
  | { type: "turn"; to: Orientation }
  | { type: "depth"; depth: Depth }
  | { type: "reference"; id: ReferenceId }
  | { type: "load"; state: State };
const INITIAL: State; // 24x36, portrait, 1½ in deep, above the sofa
function reducer(state: State, action: Action): State;
function view(state: State): View; // the canvas as it hangs, whether it may turn, and why not

// copy.ts (pure): every sentence the widget builds and every number the page prints
function printFile(size: Size, depth: Depth): { size: Both; pixels: string; side: Both };

// query.ts (pure)
const KEYS: string[]; // size, depth
function writeQuery(state: State): string; // the pick, always in full
function ownQuery(search: string): string; // the address's own pairs, other keys left out
function readQuery(search: string): State; // 24x36 and 1½ in for what it cannot read, each on its own
```

## Behavior

The server renders the widget on 24x36, upright, 1½ in deep, above the sofa. The sizes, the French formats, the depths, the print files and the rule for a canvas too tall above the sofa come from the size engine (`CANVAS_SIZES`, `FRENCH_FORMATS`, `CANVAS_DEPTHS`, `wrapFile`, `shownCanvas`). Lengths are `<U>` pairs, so the server HTML holds both units.

The state keeps only what the visitor asked for. `view` derives what the wall forces on a canvas, so a canvas turned on its side above the sofa stands up again beside a person or a door. The "Turn the canvas" button lies over the drawing, because `role="img"` hides what is inside it.

Only a tab, size, series, number or depth writes the address, with `replaceState` and the pick in full; other keys stay. An effect loads the address when its own pairs differ from those the page last read or wrote, so an address it cannot read stays as it is until the first pick.

One DOM serves both layouts, in the phone's order. Container queries on the widget put the pickers left of the wall from 60 rem and the depth right of the result from 65 rem; below 60 rem one group of sizes shows at a time. The wall uses `ScalePreview`'s stage, 4:3 up to 520 px wide; its labels are placed for that narrow stage, so they fit the wide one too. The chart has three columns below a 59 rem container and six above, with no side scroll.

## Edge Cases

- A square has neither orientation picked and both off, with one line that says why; the orientation asked for comes back with the next size that is not square.
- A canvas too tall above the sofa turns on its side with a notice. One that hangs sideways anyway, such as 120P, gets a quieter line on why "Portrait" is off.
- Pressing the series already chosen keeps the way the canvas hangs.
- Where the wall runs out, a label moves inside the canvas; beside the smallest sideways canvases the height moves down, clear of the width; "True scale" hides where a canvas or a label would cover it on a narrow phone.
- An unknown size opens 24x36 and an unknown depth 1½ in, each on its own. A depth on an artist format is kept for the standard tab.
- French formats are whole centimetres, so their size reads in centimetres first even with inches on.

## Requirements

### Requirement: The page follows the canvas outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, "Canvas sizes chart", "Common canvas sizes", "Canvas depth: 0.75 or 1.5 inch", "Painting canvas sizes", "Artist canvas sizes: the French formats", "Questions about canvas sizes" and "Related tools", all in the server HTML. It SHALL hold no shop links until T21.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/canvas-sizes` is requested
- **THEN** the HTML has one `h1`, "Standard Canvas Sizes", and the `h2`s in order are "Preview a canvas size at true scale", "Canvas sizes chart", "Common canvas sizes", "Canvas depth: 0.75 or 1.5 inch", "Painting canvas sizes", "Artist canvas sizes: the French formats", "Questions about canvas sizes" and "Related tools"
- **AND** "Large canvas sizes", "Square canvas sizes" and "Panoramic canvas sizes" are `h3`s under "Common canvas sizes", and "How big the print file must be" is an `h3` under "Canvas depth: 0.75 or 1.5 inch"

#### Scenario: No shop block yet

- **WHEN** `/canvas-sizes` is requested
- **THEN** no heading says "Where to buy", and no link has `rel` "sponsored"

### Requirement: The answer paragraph names the common sizes and depths

The paragraph under the `h1` SHALL name the six common canvas sizes and the two depths. On a phone the `h1`, that paragraph, the size buttons and most of the drawn canvas SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/canvas-sizes` is requested
- **THEN** the paragraph after the `h1` reads "The most common canvas sizes are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40 inches. Most canvases are 0.75 or 1.5 inches deep."

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 664
- **THEN** the `h1`, the answer paragraph, the 24×36 button and at least three quarters of the drawn canvas's height are inside the first screen

### Requirement: The widget opens on a 24x36 canvas above the sofa

The server HTML SHALL render the widget on "Standard sizes" with 24x36 picked, portrait, 1½ in deep, above the sofa. In "Artist formats" the first pick SHALL be 10F.

#### Scenario: The widget in the server HTML

- **WHEN** `/canvas-sizes` is requested
- **THEN** "Standard sizes", 24×36, "Portrait", "Sofa" and "1½ in" are picked, and the drawing is named "24x36 canvas at true scale above a three-seat sofa"
- **AND** the result reads "24x36 canvas", "Common size", "24 × 36 in" (61 × 91.4 cm in cm), Sold for "Canvas prints and blank canvas", Suits "One canvas above a sofa or a bed" and Hangs "Bottom 42 in from the floor, top 78 in" (106.7 and 198.1 cm in cm)

#### Scenario: Artist formats opened for the first time

- **WHEN** the visitor opens "Artist formats"
- **THEN** 10F is picked, portrait, and the result reads "10F canvas", "46 × 55 cm" and, with inches on, "18.1 × 21.7 in"

### Requirement: The standard sizes are picked from five groups

"Standard sizes" SHALL offer the 26 canvas sizes of the size engine under Small, Medium, Large, Square and Panoramic, one picked at a time, and SHALL mark the six common ones by a dot and by text for screen readers. From 60 rem of widget width every group SHALL show at once, each size with its whole centimetres.

#### Scenario: The groups on a desktop

- **WHEN** the widget is shown at 1280 px wide
- **THEN** the group "Canvas size" holds five labelled groups with 5, 4, 6, 8 and 3 sizes, 24×36 also says "61×91 cm", and 8×10, 11×14, 16×20, 18×24, 24×36 and 30×40 are the only ones marked as common, with "Common size" as the key to the dot

#### Scenario: Another size is picked

- **WHEN** the visitor picks 16×20
- **THEN** only 16×20 is pressed, and the drawing, the result and the print file show 16x20

### Requirement: A narrow widget shows one group of sizes at a time

Below 60 rem of widget width "Standard sizes" SHALL show the sizes of one group, four to a row, and a "Group of sizes" control that changes the group. Changing the group SHALL pick nothing. The group shown SHALL be the picked size's group whenever a size is picked or read from the address.

#### Scenario: The visitor looks through the groups

- **WHEN** the widget opens at 390 px wide and the visitor chooses "Square"
- **THEN** the eight square sizes show, none pressed, and the drawing, the result and the address stay on 24x36

#### Scenario: A size from the address

- **WHEN** `/canvas-sizes?size=12x36` is opened at 390 px wide
- **THEN** "Panoramic" is chosen and 12×36 is pressed

### Requirement: The artist formats are picked by series and number

"Artist formats" SHALL offer the series Figure, Landscape (Paysage) and Marine and the 20 numbers from 0 to 120. Changing the series SHALL keep the number and hang the canvas the series' usual way: Figure upright, the other two sideways. Changing the number, or choosing the series already chosen, SHALL keep the way the canvas hangs.

#### Scenario: Another series

- **WHEN** 10F is picked and the visitor chooses "Landscape (Paysage)"
- **THEN** 10P is picked, landscape, and the result reads "10P canvas", "55 × 38 cm", Series "Landscape (Paysage), No. 10", Suits "Landscapes; narrower than Figure" and Hangs "Bottom 42 in from the floor, top 57 in" (106.7 and 144.7 cm in cm)

#### Scenario: Another number

- **WHEN** 10P is picked, turned to portrait, and the visitor picks number 20
- **THEN** 20P is picked and still portrait

#### Scenario: The same series again

- **WHEN** 10F is turned to landscape and the visitor presses "Figure", or the pressed 10F row under "No. 10 in the three series"
- **THEN** 10F is still picked and still landscape

#### Scenario: Numbers on a phone

- **WHEN** "Artist formats" is open at 390 px wide with Figure chosen
- **THEN** the 20 numbers show seven to a row without the letter, and the button "10" is named "10F, 46 × 55 cm"

### Requirement: One number is compared across the three series

"Artist formats" SHALL show the picked number in all three series, each with a drawing in proportion, its id, its centimetres and its series name. Pressing a row SHALL choose that series.

#### Scenario: Number 10 in the three series

- **WHEN** 10F is picked
- **THEN** under "No. 10 in the three series" the rows read "10F 46 × 55 cm Figure", "10P 55 × 38 cm Landscape (Paysage)" and "10M 55 × 33 cm Marine", and the first is pressed
- **AND** pressing the third picks 10M, landscape

#### Scenario: On a phone the comparison comes last

- **WHEN** "Artist formats" is open at 390 px wide
- **THEN** "No. 10 in the three series" stands below the drawing and the result

### Requirement: Each tab keeps its own pick

Each tab SHALL keep its size and the orientation the visitor wants while the other tab is used. The depth and what stands next to the canvas SHALL be shared by both.

#### Scenario: To the artist formats and back

- **WHEN** the visitor picks 30x40 at ¾ in, turns it to landscape, chooses "Door", opens "Artist formats", picks 20F and returns to "Standard sizes"
- **THEN** 30x40 is shown again in landscape at ¾ in, beside the door, and 20F is shown again, portrait, when "Artist formats" is reopened

### Requirement: The canvas hangs on the wall at true scale

The drawing SHALL show the canvas on a wall 96 in high at one scale with a three-seat sofa, a person or a door, with its width and height labelled in the header's unit. Above the sofa its bottom SHALL be 42 in from the floor; beside the person or the door its centre SHALL be 57 in from the floor. No label SHALL leave the drawing.

#### Scenario: What stands next to the canvas

- **WHEN** 24x36 is shown in portrait and the visitor chooses "Person", then "Door"
- **THEN** the drawing is named "24x36 canvas at true scale next to a person", then "24x36 canvas at true scale next to a door", and Hangs reads "Centre 57 in from the floor, top 75 in" (144.8 and 190.5 cm in cm) both times

#### Scenario: The caption says the scale

- **WHEN** each of "Sofa", "Person" and "Door" is chosen with 24x36
- **THEN** the caption reads "8 in above a sofa 84 in wide. Wall 96 in high.", "Next to a person 5 ft 9 in tall. Wall 96 in high." and "Next to a door 6 ft 8 in tall. Wall 96 in high.", each followed by "Tap the canvas to turn it."
- **AND** in cm "20 cm above a sofa 213 cm wide. Wall 244 cm high.", "Next to a person 175 cm tall. Wall 244 cm high." and "Next to a door 203 cm tall. Wall 244 cm high."

#### Scenario: The largest canvas stays inside the drawing

- **WHEN** 120F is shown in portrait beside the person and in landscape above the sofa, at 320, 390 and 1280 px wide
- **THEN** the whole canvas and both labels are inside the drawing

### Requirement: The visitor turns the canvas

The visitor SHALL turn a canvas between portrait and landscape with the "Orientation" control or with a button named "Turn the canvas" that lies over the drawn canvas and is at least 44 × 44 px. The size, the height it hangs at and the print file SHALL turn with it, while the name stays as it was.

#### Scenario: Tapping the canvas

- **WHEN** 24x36 is shown in portrait above the sofa and the visitor presses "Turn the canvas"
- **THEN** "Landscape" is picked, the result still says "24x36 canvas" and reads "36 × 24 in", its top 66 in from the floor (167.6 cm), and the print file reads "40 × 28 in" and "12000 × 8400 px at 300 DPI"

#### Scenario: A small canvas is still easy to press

- **WHEN** 5x7 is shown at 390 px wide
- **THEN** "Turn the canvas" is at least 44 × 44 px, centred on the drawn canvas

### Requirement: A canvas too tall above the sofa is shown on its side

When a canvas is too tall upright for the wall above the sofa, the widget SHALL show it in landscape, turn "Portrait" off, offer no "Turn the canvas" button and say why in one line. The orientation the visitor wants SHALL be kept, so the canvas stands upright again wherever it fits.

#### Scenario: 40x60 above the sofa

- **WHEN** the visitor picks 40×60 with portrait wanted and "Sofa" chosen
- **THEN** the canvas is drawn in landscape, "Portrait" cannot be picked, and a line announced to screen readers reads "40 × 60 in is too tall above a sofa upright, so it is shown on its side." ("101.6 × 152.4 cm is too tall…" in cm)

#### Scenario: It stands up again

- **WHEN** that canvas is shown and the visitor chooses "Door"
- **THEN** it is drawn in portrait, its top 87 in from the floor (221 cm), "Portrait" is picked and the line is gone

#### Scenario: Landscape was wanted already

- **WHEN** landscape is wanted and the visitor picks 40×60 above the sofa
- **THEN** "Portrait" cannot be picked and the line reads "40 × 60 in is too tall above a sofa upright.", without saying the canvas was turned

#### Scenario: A French format

- **WHEN** 80P is wanted in portrait above the sofa
- **THEN** the line reads "80P is too tall above a sofa upright, so it is shown on its side." in both units

### Requirement: A square canvas has no orientation

For a square size both orientations SHALL be off with neither picked, and the widget SHALL say "A square looks the same either way." It SHALL offer no "Turn the canvas" button. The wanted orientation SHALL be kept for the next size that is not square.

#### Scenario: A square between two others

- **WHEN** 24x36 is wanted in landscape and the visitor picks 20×20, then 16×20
- **THEN** 20x20 shows both orientations off, neither picked, with that line and no turn button, and 16x20 is shown in landscape

### Requirement: The widget gives the print file for the depth

For a standard size the widget SHALL give the print file for the picked depth: its size in the header's unit, its pixels at 300 DPI, and how much it adds on every side. The depth control SHALL stand before the print file, on phones too. An artist format SHALL show neither.

#### Scenario: Both depths of 24x36

- **WHEN** 24x36 is shown in portrait at 1½ in deep, and then at ¾ in
- **THEN** "Print file, 1½ in deep" reads "28 × 40 in" (71.1 × 101.6 cm), "8400 × 12000 px at 300 DPI" and "2 in more on every side, for the edge and the back." (5.1 cm)
- **AND** "Print file, ¾ in deep" reads "26 × 38 in" (66 × 96.5 cm), "7800 × 11400 px at 300 DPI" and "1 in more on every side, for the edge and the back." (2.5 cm)

#### Scenario: The depth drawing

- **WHEN** the depth is ¾ in, and then 1½ in, with 24x36 picked
- **THEN** the corner drawing is named "Corner of the 24x36 canvas with an edge ¾ in (1.9 cm) deep. The picture runs around the edge.", then the same with 1½ in (3.8 cm), both at one scale, and the line reads "Slim edge, made to go in a frame.", then "Deep edge that can hang without a frame."
- **AND** the two drawings in the depth section say "Corner of a canvas" instead, so no two pictures on the page share a name

#### Scenario: A size sold for prints only

- **WHEN** 16×24 is picked
- **THEN** Sold for reads "Canvas prints only", and it has a print file like every other size

#### Scenario: Artist formats have no print file

- **WHEN** "Artist formats" is open
- **THEN** no depth control, corner drawing or print file is shown

### Requirement: The pick lives in the address

Picking a tab, a size, a series, a number or a depth SHALL write the pick to the address without a history step: a standard size as `?size=30x40&depth=0.75`, an artist format as `?size=10P`. The page opened without a query SHALL keep a plain address until the first pick. The group shown on a phone, the orientation and what stands next to the canvas SHALL never be written.

#### Scenario: The address follows the picks

- **WHEN** the visitor picks 30×40, then ¾ in, then opens "Artist formats", then chooses "Landscape (Paysage)", then returns to "Standard sizes"
- **THEN** the query is `size=30x40&depth=1.5`, `size=30x40&depth=0.75`, `size=10F`, `size=10P` and `size=30x40&depth=0.75` in turn, and the browser's history has no new entry

#### Scenario: Choices that are not in the address

- **WHEN** the page is opened without a query and the visitor chooses "Door", "Landscape" and, on a phone, the group "Square"
- **THEN** the address has no query

### Requirement: A shared address opens its pick

An address with a known size and depth SHALL open that pick, in the way that size usually hangs. A missing or unknown size SHALL open 24x36 and a missing or unknown depth 1½ in, with no error shown, and the address SHALL stay as it was until the first pick.

#### Scenario: A pick from the address

- **WHEN** `/canvas-sizes?size=30x40&depth=0.75` and `/canvas-sizes?size=10P` are opened
- **THEN** the first shows 30x40 in portrait at ¾ in, and the second "Artist formats" with 10P in landscape

#### Scenario: A size that does not exist

- **WHEN** `/canvas-sizes?size=99x99` is opened
- **THEN** 24x36 at 1½ in is shown with no error, the address still says `size=99x99`, and picking 16×20 makes it `size=16x20&depth=1.5`

#### Scenario: A size without a usable depth

- **WHEN** `/canvas-sizes?size=30x40` and `/canvas-sizes?size=30x40&depth=2` are opened
- **THEN** each shows 30x40 at 1½ in and the address stays as it was

#### Scenario: Back from another page

- **WHEN** the visitor picks 30×40 at ¾ in, follows a link to another page and presses Back
- **THEN** 30x40 at ¾ in is shown

### Requirement: The chart lists every canvas size

"Canvas sizes chart" SHALL list the 26 sizes in their five groups, each with its front, what it is sold for, the print file at each depth, and the pixels at 300 DPI at 1½ in, in the header's unit, all from the size engine. The common six SHALL be tagged. A line below SHALL say what the sizes were checked against and when.

#### Scenario: Rows of the chart

- **WHEN** `/canvas-sizes` is requested
- **THEN** the table "Every canvas size, what it is sold for and the print file it needs" has 26 size rows under "Small", "Medium", "Large", "Square" and "Panoramic", each group with its use line
- **AND** the 24x36 row is tagged "Common" and reads "24 × 36 in" (61 × 91.4 cm), "Prints and painting", "26 × 38 in" (66 × 96.5 cm), "28 × 40 in" (71.1 × 101.6 cm) and "8400 × 12000 px"; the 16x24 row says "Prints only", and it alone does
- **AND** the line below reads "Sizes: US sellers of canvas prints and blank canvas. Last checked December 2026."

#### Scenario: The chart on a phone

- **WHEN** the page is opened at 320 and 390 px wide
- **THEN** the chart shows three columns, with the front and what the size is sold for under its name and the pixels under the 1½ in file, and neither the table nor the page scrolls sideways

### Requirement: The French table lists the 60 formats

"Artist canvas sizes: the French formats" SHALL explain the number and the letter and list the 20 numbers in the three series, each in the series' usual orientation, in cm first. With inches on, each SHALL also give inches to one decimal.

#### Scenario: Rows of the French table

- **WHEN** `/canvas-sizes` is requested
- **THEN** the table "French canvas formats: 20 numbers in three series" has 20 rows and the columns "No.", "Figure (F), upright", "Landscape (Paysage, P), sideways" and "Marine (M), sideways", and row 10 reads "46 × 55 cm" and "18.1 × 21.7 in", "55 × 38 cm" and "21.7 × 15 in", "55 × 33 cm" and "21.7 × 13 in"

#### Scenario: Centimetres on

- **WHEN** the header's switch is on cm
- **THEN** the table shows centimetres only

#### Scenario: The text above the table

- **WHEN** `/canvas-sizes` is requested
- **THEN** the text says that the number sets the long side, names F, P and M as Figure, Landscape (Paysage) and Marine, gives 10F as 46 × 55 cm or 18.1 × 21.7 in, and says that Figure is the widest and Marine the narrowest at each number

### Requirement: The common, large, square and panoramic sizes have their own text

"Common canvas sizes" SHALL describe the six common sizes in cards named "8x10 canvas" and so on, each with its size in the header's unit, one fact and one use. Its three `h3` sections SHALL list the Large, Square and Panoramic groups of the size engine.

#### Scenario: The cards and lists

- **WHEN** `/canvas-sizes` is requested
- **THEN** the six cards are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40 canvas in that order, and the lists hold 6 large, 8 square and 3 panoramic sizes, each in both units
- **AND** the large sizes' text says that under a ceiling 8 ft (244 cm) high a 40x60 fits above a sofa only on its side

### Requirement: The depth section explains the print file

"Canvas depth: 0.75 or 1.5 inch" SHALL describe both depths and how much larger than the front the print file is, as what many printers ask for and not as a rule, and SHALL tell the visitor to check the printer's template. It SHALL work one example at both depths with the size engine's numbers.

#### Scenario: The rule and the example

- **WHEN** `/canvas-sizes` is requested
- **THEN** the text says many printers ask for 1 in (2.5 cm) more on every side at ¾ in deep and 2 in (5.1 cm) at 1½ in, that some ask for more or less, and to check the printer's template; it never says "add the depth"
- **AND** a 16x20 canvas needs 20 × 24 in (50.8 × 61 cm), 6000 × 7200 px, at 1½ in and 18 × 22 in (45.7 × 55.9 cm), 5400 × 6600 px, at ¾ in

#### Scenario: The picture of the file

- **WHEN** `/canvas-sizes` is requested
- **THEN** a drawing at one scale is named "The print file for a 16x20 canvas 1½ in deep: the front in the middle, a band for the edge around it, and a narrow band for the back."

### Requirement: The painting section lists the blank canvas sizes

"Painting canvas sizes" SHALL list the sizes that the size engine marks as sold for painting, by group, and SHALL say that a canvas takes a frame of its own size, linking to F6.

#### Scenario: The painting sizes

- **WHEN** `/canvas-sizes` is requested
- **THEN** the section says blank canvas comes in 25 of the 26 sizes, lists 9x12 and 40x60 but not 16x24 among them, says 16x24 is a print size, and says a 16x20 canvas goes in a 16x20 frame, with a link to `/poster-frame-sizes`

### Requirement: The questions cover the page's question keywords

"Questions about canvas sizes" SHALL answer six questions in two or three sentences each, all in the server HTML, the first open.

#### Scenario: The six questions

- **WHEN** `/canvas-sizes` is requested
- **THEN** the questions in order are "What is the most common canvas size?", "What size canvas goes above a sofa?", "Is a 0.75 or 1.5 inch canvas better?", "What does 10F mean on a canvas?", "Does an 8x10 canvas fit an 8x10 frame?" and "Which canvas sizes for painting can I buy?"
- **AND** the first answer holds "popular canvas sizes" and names 16x20; the second gives 56 in (142 cm) for a sofa 84 in (213 cm) wide and says a 40x60 on its side covers 71% of it; the fourth gives 46 × 55 cm and 18.1 × 21.7 in; and the sixth says 25 sizes, from 5x7 to 40x60

### Requirement: The page links only to live pages

Related tools SHALL list, when live, F2 and F7 under Frames, P1 under Posters, PH2 under Photo prints, Q2 under Print quality and G1 under Gallery wall. A sentence whose only purpose is to send the visitor to another page SHALL appear only when that page is live.

#### Scenario: Every launch page is live

- **WHEN** `/canvas-sizes` is requested while every launch page is live
- **THEN** Related tools holds the groups Frames, linking to `/frame-sizes-on-wall` and `/frame-mockup` in that order, Posters, linking to `/poster-sizes`, Photo prints, linking to `/art-print-sizes`, Print quality, linking to `/dpi-checker`, and Gallery wall, linking to `/gallery-wall-planner`; no `href` starts with `#`
- **AND** the text links "Frame sizes on your wall" to `/frame-sizes-on-wall`, "Poster sizes" to `/poster-sizes`, "DPI checker" to `/dpi-checker` and "Poster frame sizes" to `/poster-frame-sizes`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, carry breadcrumbs Home › Canvas sizes with a matching `BreadcrumbList` and no `FAQPage` or `HowTo`, mark "Canvas" as the current hub in the header, and send its own 1200 × 630 social image with an alt that names both canvases it draws.

#### Scenario: The head of the page

- **WHEN** `/canvas-sizes` is requested
- **THEN** the title is "Canvas Sizes Chart: Prints & Painting | Frame Sizes", the description is "Standard canvas sizes for prints and painting, in inches and cm, with 0.75 and 1.5 inch depths. Preview any size on a wall or browse artist formats.", the canonical is `https://framesizes.app/canvas-sizes`, and `og:image:alt` is "16x20 and 24x36 canvases compared at the same scale"
- **AND** the breadcrumbs read "Home", "Canvas sizes", with one `BreadcrumbList` script and no `FAQPage` or `HowTo`, and the header's "Canvas" link carries `aria-current="page"`

#### Scenario: The social image

- **WHEN** the `og:image` URL is requested
- **THEN** it answers 200 with a PNG of 1200 × 630 px under 300 KB

### Requirement: The page works at every width and by keyboard

From 320 px wide the page SHALL not scroll sideways and no control's text SHALL be cut off; controls that do not fit on one line SHALL wrap. Every control SHALL work with the keyboard, and a change of size, depth or orientation SHALL be announced to screen readers.

#### Scenario: The narrowest phone

- **WHEN** the page is opened at 320 px wide, in inches and in cm, on both tabs
- **THEN** all five groups, all three series, and every size and number can be read and pressed, and the page does not scroll sideways

#### Scenario: On a tablet

- **WHEN** the page is opened at 768 and 1024 px wide, in inches and in cm, on both tabs
- **THEN** the wall drawing is at least 400 px wide, no text in the result, the print file or the depth control is cut off or overlaps, and the page does not scroll sideways

#### Scenario: With the keyboard

- **WHEN** the visitor uses Tab, the arrow keys, Enter and Space
- **THEN** they can change the tab, the size, the orientation, what stands next to the canvas and the depth, press "Turn the canvas", and always see which control has focus
