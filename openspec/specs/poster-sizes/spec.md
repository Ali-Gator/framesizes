# poster-sizes Specification

## Purpose

The P1 page, "Standard Poster Sizes and Dimensions" (`/poster-sizes`), head of the Posters hub, and its compare widget. A visitor reads every standard US and A-series poster size in inches, cm and pixels, and picks one to three sizes to see them together on a wall at true scale, with how much bigger each one is.

## Public Interface

```typescript
// apps/web/src/app/poster-sizes/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; poster-sizes.css: the widget's and the page's styles (on top of
// F5's frame-mat.css and F6's poster-frames.css, which the page also imports)

// apps/web/src/components/poster-sizes/poster-sizes.tsx (client)
function PosterSizes(): JSX.Element;

// apps/web/src/components/poster-sizes/poster-wall.tsx (server or client)
const LABEL_GAP = 26; // least gap between two labels, stage units
const RANK = ["r1", "r2", "r3"] as const; // fill and outline by size rank, smallest first
function PosterWall(props: {
  posters: readonly ChartPoster[];
  reference: ReferenceId;
}): JSX.Element;

// apps/web/src/components/poster-sizes/state.ts (pure)
type Note = { kind: "replaced"; out: string; in: string } | { kind: "last"; id: string };
interface State {
  picks: readonly string[]; // chart ids in pick order, one to three
  landscape: boolean;
  reference: ReferenceId;
  note?: Note;
}
type Action =
  | { type: "tap"; id: string }
  | { type: "landscape"; on: boolean }
  | { type: "reference"; id: ReferenceId };
const INITIAL: State; // ["18x24", "24x36"], portrait, sofa
const MAX_PICKS = 3;
function reducer(state: State, action: Action): State;
function turned(p: ChartPoster, landscape: boolean): ChartPoster; // w and h swapped, id and use kept
function chartPoster(id: string): ChartPoster; // throws on an id not on POSTER_CHART
function posters(state: Pick<State, "picks" | "landscape">): ChartPoster[]; // pick order

// apps/web/src/components/poster-sizes/answer.ts (pure)
interface Both {
  in: string;
  cm: string;
}
function bySize<T extends Size>(posters: readonly T[]): T[]; // smallest area first
function posterName(p: ChartPoster): string; // "24x36", "36x24", "A2"
function posterTitle(p: ChartPoster): string; // "A2 (420 × 594 mm)"
function chipText(p: ChartPoster): { name: string; sub: string }; // "18×24" / "46×61 cm"
function sizeText(p: ChartPoster, unit: Unit): string; // "18 × 24 in", "16.5 × 23.4 in", "42 × 59.4 cm"
function pixels(p: Size): string; // at 300 DPI, no unit: "5400 × 7200"
function comparison(posters: readonly ChartPoster[], unit: Unit): string[]; // one line per pick after the smallest
function wallLine(posters: readonly ChartPoster[], reference: ReferenceId, unit: Unit): string;
function caption(reference: ReferenceId, unit: Unit): string;
function drawingLabel(posters: readonly ChartPoster[], reference: ReferenceId): string;
interface ListRow {
  id: string;
  title: string;
  size: Both;
  pixels: string;
  use: string;
}
function listRows(posters: readonly ChartPoster[]): ListRow[]; // smallest first
const HINT: string;
const DPI_NOTE: string;
function count(n: number): string; // "2 of 3 picked"
function noteText(note: Note, landscape: boolean): string;
function answer(
  posters: readonly ChartPoster[],
  reference: ReferenceId,
): {
  list: ListRow[];
  comparison: Both[];
  wall: Both;
  caption: Both;
  label: string;
};

// apps/web/src/components/ui/scale-preview.tsx (shared with F1)
function ReferenceSilhouette(props: { reference: ReferenceId }): ReactNode;
const sx: (x: number) => number; // inches from the centre line to stage units
const sy: (y: number) => number; // inches above the floor to stage units
const box: (r: Rect) => { x: number; y: number; width: number; height: number };
```

## Behavior

The server renders the widget on 18x24 and 24x36, portrait, above the sofa; every length goes through `<U>` in both units, so the HTML is right before hydration and the site header's in/cm switch only toggles CSS. Chip names and pixels are the same in both units. The widget keeps no state in the URL.

Every number comes from the engine: `POSTER_CHART` for the sizes and use lines, `pixelSize` at 300 DPI, `posterScene` for where each pick hangs and `comparePosters` for the multiples and differences. `answer.ts` writes each sentence once per unit. Wall lengths are inches to one decimal with a trailing .0 dropped, or cm from `toCm`; the centre height and the caption's measures are whole cm, as the caption writes them. A comparison difference is written to ⅛ in or 0.1 cm, and "about" leads the pair when either side changed in rounding.

The drawing uses ScalePreview's stage (720 × 384 units, 3.5 units per inch) and silhouettes, so a poster on P1 is the size it is on F1. Picks are drawn largest first, each outline drawn again on top, ranked by area: solid on the tape fill, dashed on the soft fill, dotted on paper. Labels sit right of the stack at each top edge, stepped at least `LABEL_GAP` apart, a fixed gap so the server render is final. Below a 520 px container the stage turns 4:3 and `xMidYMax slice` keeps the middle 512 units.

One render serves both layouts: below 48rem one column in DOM order (chips and controls, the drawing, "Your sizes", whose heading is visually hidden) with the chips in one row that scrolls sideways; from 48rem F5's grid, the chips, controls and drawing on the left and "Your sizes" on the right.

The page's chart, cards, wall facts and questions read the engine at build time. The person sentence throws at build if 18x24's top next to a person stops being the person's height.

## Edge Cases

- A fourth tap replaces the oldest pick, not the smallest; the note names both sizes as they face.
- A tap on the only pick keeps it; the note says why and the next action clears it.
- Landscape turns every pick, so `comparePosters` always gets posters facing one way.
- An A-series pick keeps its name in landscape; only its millimetres swap.
- The card notes and the wall facts' fractions ("an eighth", "under a third") are canvas copy, not computed; only the head-height sentence is guarded.

## Requirements

### Requirement: The page follows the chart outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, "Standard poster sizes chart", the three size groups, "Poster sizes on a wall", "How to choose a poster size", "Questions about poster sizes" and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/poster-sizes` is requested
- **THEN** the HTML has one `h1`, "Standard Poster Sizes and Dimensions", and its `h2`s in order are "Compare poster sizes at true scale", "Standard poster sizes chart", "Small poster sizes for flyers and events", "Common poster sizes for walls: 16x20 to 36x48", "A-series poster sizes in mm", "Poster sizes on a wall", "How to choose a poster size", "Questions about poster sizes" and "Related tools"; the how-to holds three numbered steps with the `h3`s "Where it hangs", "How far people stand" and "What file you have"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL answer "poster sizes" with the common US sizes, the movie poster size and two A-series sizes, and on a small phone the `h1`, that paragraph and the widget's title SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/poster-sizes` is requested
- **THEN** the first sentence of the paragraph after the `h1` contains "poster sizes", and the paragraph names 11x17 (small), 18x24 (medium), 24x36 (large), 27x40 for movie posters, and A2 (420 × 594 mm) and A1 (594 × 841 mm) outside the US

#### Scenario: The first screen on a small phone

- **WHEN** the page is opened at 360 × 740
- **THEN** the `h1`, the answer paragraph and the widget's title "Compare poster sizes at true scale" are inside the first screen

### Requirement: The widget opens on 18x24 and 24x36 above the sofa

The server HTML SHALL render the widget with 18x24 and 24x36 picked, "Portrait" and "Sofa" chosen, and their drawing, size list, comparison line and wall line shown.

#### Scenario: The widget in the server HTML

- **WHEN** `/poster-sizes` is requested
- **THEN** the widget shows sixteen chips, "8.5×11", "11×17", "12×18", "16×20", "18×24", "20×30", "24×30", "24×36", "27×40", "30×40", "36×48", then "A4", "A3", "A2", "A1" and "A0", with only "18×24" and "24×36" pressed, the count "2 of 3 picked", "Portrait" and "Sofa" chosen, the comparison line "24x36 is 2 times the area of 18x24: 6 in wider, 12 in taller." and a drawing labelled "18x24 and 24x36 posters at true scale above a three-seat sofa"

### Requirement: The chips name each poster in both units

Each chip SHALL show the poster's name and, under it, its size in whole centimetres, or in millimetres for an A-series size, with US sizes first and a divider before A4. Each chip SHALL be a toggle button whose pressed state says whether the size is picked.

#### Scenario: Chip labels

- **WHEN** the widget is shown in portrait
- **THEN** the "18×24" chip reads "46×61 cm" under its name and the "A2" chip reads "420×594 mm"

### Requirement: One to three sizes are picked

Tapping a size that is not picked SHALL add it while fewer than three are picked. With three picked, it SHALL take off the oldest pick, add the new one and say so. Tapping a picked size SHALL take it off, unless it is the only pick: then it SHALL stay and the widget SHALL say why. Each note SHALL be announced politely and cleared by the next change.

#### Scenario: A third pick

- **WHEN** the visitor taps 11x17 from the default state
- **THEN** 11x17, 18x24 and 24x36 are pressed, the count reads "3 of 3 picked", and the comparison lines read "18x24 is 2.3 times the area of 11x17: 7 in wider, 7 in taller." and "24x36 is 4.6 times the area of 11x17: 13 in wider, 19 in taller."

#### Scenario: A fourth tap

- **WHEN** the visitor taps 11x17 and then 36x48 from the default state
- **THEN** 18x24, the oldest pick, comes off, 11x17, 24x36 and 36x48 are pressed, and the note reads "Compare up to three sizes. 18x24 came off to make room for 36x48."

#### Scenario: Taking a pick off

- **WHEN** the visitor taps 18x24 from the default state
- **THEN** only 24x36 is pressed, the count reads "1 of 3 picked", and no comparison line is shown

#### Scenario: The last pick

- **WHEN** only 24x36 is picked and the visitor taps it
- **THEN** 24x36 stays pressed and the note reads "One size always stays on the wall. Pick another size first, then take 24x36 off."

### Requirement: Landscape turns every pick

Choosing "Landscape" SHALL swap the width and height of every pick, every chip label and every number in the list, the comparison and the drawing. An A-series size SHALL keep its name and swap its millimetres.

#### Scenario: Landscape

- **WHEN** the visitor chooses "Landscape" from the default state
- **THEN** the chips read "24×18" over "61×46 cm" and "A2" over "594×420 mm", the list names 24x18 and 36x24, and the wall line reads "Above the sofa, every bottom edge is 42 in from the floor. Tops: 36x24 at 66 in, 24x18 at 60 in."

### Requirement: The picks hang on one wall at true scale

The drawing SHALL show every pick unframed at one fixed scale on a 96 in (8 ft) wall beside the chosen reference, all on one centre line, the largest drawn first, each outline drawn again on top so a smaller pick stays visible, with each size's label at its top edge. Above the sofa every bottom edge SHALL sit 8 in above the sofa's back; beside a person or a door every centre SHALL sit 57 in above the floor.

#### Scenario: Above the sofa

- **WHEN** 18x24 and 24x36 are picked with "Sofa"
- **THEN** the caption reads "Bottom edges 8 in above a sofa 84 in wide. Wall 96 in (8 ft) high. Posters drawn without frames." and the wall line reads "Above the sofa, every bottom edge is 42 in from the floor. Tops: 24x36 at 78 in, 18x24 at 66 in."

#### Scenario: Next to a person

- **WHEN** 18x24 and 24x36 are picked with "Person"
- **THEN** the caption reads "Centred 57 in from the floor, next to a person 5 ft 9 in tall. Wall 96 in (8 ft) high. Posters drawn without frames." and the wall line reads "Every centre is 57 in from the floor. 24x36 runs from 39 in to 75 in, 18x24 runs from 45 in to 69 in."

#### Scenario: Next to a door

- **WHEN** 18x24 and 24x36 are picked with "Door"
- **THEN** the caption starts "Centred 57 in from the floor, next to a door 6 ft 8 in tall." and the drawing's label reads "18x24 and 24x36 posters at true scale next to a door"

#### Scenario: The largest sizes

- **WHEN** 36x48 and A0 are picked with "Sofa"
- **THEN** the wall line reads "Above the sofa, every bottom edge is 42 in from the floor. Tops: 36x48 at 90 in, A0 at 88.8 in." and both posters are drawn inside the wall

#### Scenario: One pick

- **WHEN** only 24x36 is picked with "Sofa"
- **THEN** the wall line reads "Above the sofa, every bottom edge is 42 in from the floor. The top is at 78 in." and the drawing's label reads "24x36 poster at true scale above a three-seat sofa"

### Requirement: The list gives each pick's size, pixels and use

"Your sizes" SHALL list every pick, smallest area first, each with a swatch matching its fill and outline in the drawing, its name (an A-series size with its millimetres), its size in the current unit, its pixels at 300 DPI and its use line, followed by one sentence on 150 DPI.

#### Scenario: A US size and an A-series size

- **WHEN** 18x24 and A2 are picked
- **THEN** the list holds "A2 (420 × 594 mm)", 16.5 × 23.4 in, "Pixels at 300 DPI 4961 × 7016 px", "Medium metric wall posters", then "18x24", 18 × 24 in, "Pixels at 300 DPI 5400 × 7200 px", "Medium wall posters", and ends with "Large posters seen from a few feet away print well at 150 DPI, half these pixels."

### Requirement: Each pick after the smallest says how much bigger it is

Under the list, each pick after the smallest SHALL get one line: its area as a multiple of the smallest's, to one decimal with a trailing .0 dropped, then its width and height difference to ⅛ in or 0.1 cm. A multiple that rounds to 1 SHALL read "almost the same area as". A negative difference SHALL read "narrower" or "shorter", a zero one "the same width" or "the same height", and "about" SHALL lead the pair when either side was rounded.

#### Scenario: A US size compared with an A-series size

- **WHEN** 18x24 and A2 are picked
- **THEN** the line reads "18x24 is 1.1 times the area of A2: about 1½ in wider, ⅝ in taller."

#### Scenario: Near twins

- **WHEN** 8.5x11 and A4 are picked
- **THEN** the line reads "A4 is almost the same area as 8.5x11: about ¼ in narrower, ¾ in taller."

#### Scenario: Rounded differences in centimetres

- **WHEN** 18x24 and 24x36 are picked with the unit set to cm
- **THEN** the line reads "24x36 is 2 times the area of 18x24: about 15.2 cm wider, 30.5 cm taller.", while in inches it reads "24x36 is 2 times the area of 18x24: 6 in wider, 12 in taller." with no "about"

### Requirement: The widget follows the site's unit

Every length in the widget (list sizes, comparison lines, wall line, caption) SHALL be in the HTML in both inches and centimetres, and the site header's unit SHALL choose which shows. Chip names and pixels SHALL stay the same in either unit.

#### Scenario: Centimetres

- **WHEN** the unit is cm in the default state
- **THEN** the list shows 45.7 × 61 cm and 61 × 91.4 cm, the caption reads "Bottom edges 20 cm above a sofa 213 cm wide. Wall 244 cm high. Posters drawn without frames.", the wall line reads "Above the sofa, every bottom edge is 106.7 cm from the floor. Tops: 24x36 at 198.1 cm, 18x24 at 167.6 cm.", and the pixels still read 5400 × 7200 px and 7200 × 10800 px

### Requirement: The widget lays out for desktop and phone

At 1280 px wide the chips, the controls and the drawing SHALL sit left of "Your sizes". At 390 px wide the widget SHALL be one column, the chips SHALL scroll sideways in one row, and nothing SHALL be wider than the screen.

#### Scenario: Desktop

- **WHEN** the page is opened at 1280 × 800
- **THEN** "Your sizes" is right of the chips and the drawing is under the controls

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844
- **THEN** the chips sit in one row that scrolls sideways, "Your sizes" is under the drawing, and the page has no horizontal scroll

### Requirement: The chart lists every size in inches, cm and pixels

The chart SHALL be one table, titled "Poster dimensions in inches, cm and pixels", with one row per size, US sizes then A-series: size (A-series with mm first), inches, centimetres, pixels at 300 DPI and common use. It SHALL show both the inches and the centimetres column whatever the unit. Under it a line SHALL name the sources and the month they were last checked.

#### Scenario: The chart table

- **WHEN** `/poster-sizes` is requested
- **THEN** the table has sixteen rows; the 24x36 row reads "24×36", "24 × 36 in", "61 × 91.4 cm", "7200 × 10800", "The standard large poster"; the A0 row reads "A0 (841 × 1189 mm)", "33.1 × 46.8 in", "84.1 × 118.9 cm", "9933 × 14043", "Metric research and display posters"; and the line under it reads "Sizes: common US poster printers; A-series from ISO 216. Last checked November 2026."

#### Scenario: No cell spills into the next column

- **WHEN** the page is opened at 1280 × 800 in inches and again in centimetres
- **THEN** every cell of the chart fits its column (its content is no wider than the cell) and the table does not scroll sideways

### Requirement: The size groups describe each poster

The three size groups SHALL hold one card per size: 8.5x11, 11x17 and 12x18; 16x20, 18x24, 20x30, 24x30, 24x36, 27x40, 30x40 and 36x48; A4, A3, A2, A1 and A0. Each card SHALL give the size in both units (an A-series card leads with mm), a short note and the use line.

#### Scenario: The cards

- **WHEN** `/poster-sizes` is requested
- **THEN** the small group has three cards, the common group eight and the A-series group five; the "11x17 poster" card gives 11 × 17 in (27.9 × 43.2 cm) and "Event posters and tabloid prints", and the "A1 poster" card gives 594 × 841 mm with 23.4 × 33.1 in (59.4 × 84.1 cm) under it

### Requirement: The wall section shows posters above a sofa

"Poster sizes on a wall" SHALL draw 11x17, 18x24 and 24x36 above the sofa at true scale, list the top edge of 11x17, 18x24, 24x36 and 36x48 above the sofa in both units, and say where 18x24 and 24x36 sit next to a person, every number from the engine.

#### Scenario: The wall section

- **WHEN** `/poster-sizes` is requested
- **THEN** the section's figure is labelled "11x17, 18x24 and 24x36 posters at true scale above a three-seat sofa", the tops read 59 in (149.9 cm), 66 in (167.6 cm), 78 in (198.1 cm) and 90 in (228.6 cm), and the person sentence gives 24x36 from 39 in to 75 in (99.1 cm to 190.5 cm)

### Requirement: The questions answer in the server HTML

The page SHALL answer five questions in its server HTML, the first open, with every size in both units from the engine.

#### Scenario: The five questions

- **WHEN** `/poster-sizes` is requested
- **THEN** the questions are "What is the standard poster size?", "What is the average poster size?", "Is there a default poster size?", "How big is a 24x36 poster?" and "What size is a poster in pixels?", and the first answer is visible without a click

### Requirement: The page links only to live pages

Related tools SHALL list the live Posters pages other than P1 and the live pages among F1, F6, F7 and Q2, grouped by hub in header order, and SHALL be left out, heading included, while none is live. Copy that sends the visitor to poster frame sizes SHALL link `/poster-frame-sizes`; copy that sends the visitor to the DPI checker SHALL appear only while that page is live.

#### Scenario: F1 to F7, P1 and G1 are live

- **WHEN** `/poster-sizes` is requested while only F1 to F7, P1, G1, X1 and the company pages are live
- **THEN** Related tools holds one group, "Frames", with three cards linking to `/`, `/poster-frame-sizes` and `/frame-mockup` in that order; the common sizes group and how-to step 1 link "poster frame sizes" to `/poster-frame-sizes`; no link points to `/dpi-checker` or `/poster-board-sizes`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2 and G1 are live

- **WHEN** `/poster-sizes` is requested while only F1 to F7, P1, P2, G1, X1 and the company pages are live
- **THEN** Related tools holds two groups, "Frames" with three cards linking to `/`, `/poster-frame-sizes` and `/frame-mockup` in that order, then "Posters" with one card linking to `/poster-board-sizes`; the common sizes group and how-to step 1 link "poster frame sizes" to `/poster-frame-sizes`; no link points to `/dpi-checker`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1 and Q2 are live

- **WHEN** `/poster-sizes` is requested while F1 to F7, P1, P2, Q2, G1, X1 and the company pages are live
- **THEN** Related tools holds three groups, "Frames" with three cards linking to `/`, `/poster-frame-sizes` and `/frame-mockup` in that order, then "Posters" with one card linking to `/poster-board-sizes`, then "Print quality" with one card linking to `/dpi-checker`; the common sizes group and how-to step 1 link "poster frame sizes" to `/poster-frame-sizes`; the how-to's "What file you have" ends "Check your file in the DPI checker." with "DPI checker" linking to `/dpi-checker`; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, show its updated line, carry breadcrumbs Home › Poster sizes with a matching `BreadcrumbList` and no `FAQPage` or `HowTo`, and send its own 1200 × 630 social image with the alt "18x24 and 24x36 posters compared at the same scale".

#### Scenario: The head of the page

- **WHEN** `/poster-sizes` is requested
- **THEN** the title is "Poster Sizes: Standard Dimensions Chart | Frame Sizes", the description is "Standard poster sizes and dimensions in inches, cm and pixels: 11x17, 18x24, 24x36, 27x40 and A-series. Compare two or three sizes at true scale.", the canonical is `https://framesizes.app/poster-sizes`, and `og:image:alt` is the alt above

#### Scenario: P1's breadcrumbs

- **WHEN** `/poster-sizes` is requested
- **THEN** the breadcrumbs read Home › Poster sizes, and the one JSON-LD `BreadcrumbList` names the same two items; there is no `FAQPage` or `HowTo` markup

#### Scenario: The header marks the Posters hub

- **WHEN** `/poster-sizes` is requested
- **THEN** the header's "Posters" link points to `/poster-sizes` and carries `aria-current="page"`
