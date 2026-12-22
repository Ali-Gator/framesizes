# gallery-wall-ideas Specification

## Purpose

The G2 page, "Gallery Wall Ideas by Room" (`/gallery-wall-ideas`), in the Gallery wall hub, and its ideas widget. A visitor picks a room and the size of its sofa, bed, TV or staircase, sees the gallery wall templates that fit drawn at true scale with their sizes, and reads why a template does not fit.

## Public Interface

```typescript
// apps/web/src/app/gallery-wall-ideas/page.tsx: the page, prerendered; opengraph-image.tsx: its
// 1200 × 630 social image; gallery-ideas.css: the widget's, the drawings' and the page's styles
// (on top of F5's frame-mat.css and F6's poster-frames.css)

// apps/web/src/components/gallery-ideas/gallery-ideas.tsx (client)
function GalleryIdeas(): JSX.Element; // WidgetCard "Gallery wall layout ideas that fit"

// apps/web/src/components/gallery-ideas/room-scene.tsx (server or client)
function viewOf(
  room: RoomId,
  size: string,
  idea: string,
): { x: number; top: number; w: number; h: number }; // inches, top = the wall's top y
function RoomScene(props: {
  room: RoomId;
  size: string;
  idea: string;
  label?: string; // role="img" with this aria-label
  thumb?: boolean; // no marks, no nosing line
  decorative?: boolean; // aria-hidden instead of role="img"
}): JSX.Element;

// apps/web/src/components/gallery-ideas/answer.ts (pure)
interface Both {
  in: string;
  cm: string;
}
const both: (write: (unit: Unit) => string) => Both;
const len: (inches: number, unit: Unit) => string; // "60 in", "88.7 in", "152.4 cm"
const area: (w: number, h: number, unit: Unit) => string; // "60 × 22 in"
function room(id: RoomId): Room;
function roomSize(id: RoomId, size: string): RoomSize;
function ideasAt(id: RoomId, size: string): RoomIdeas; // the engine's roomIdeas
function ideaAt(id: RoomId, size: string, idea: string): Idea; // the idea, or the first offered one
interface State {
  room: RoomId;
  size: string;
  idea: string;
}
const DEFAULT_STATE: State; // { room: "living", size: "sofa", idea: "row3" }
function pickRoom(id: RoomId): State; // default size, first offered idea
function pickSize(state: State, size: string): State; // keeps the idea when the size offers it
const framesText: (list: readonly string[]) => string; // "24x36 + 4 × 11x14"
const stepLabel: (list: readonly string[]) => string; // "24x36 + 11x14"
const SIZE_QUESTION: Record<RoomId, string>; // "Sofa width", "Bed (mattress width)", "TV size", "Steps in the flight"
function sizeChip(id: RoomId, s: RoomSize): { main: Both; sub: Both };
function label(id: RoomId, size: string, idea: string): string; // "Row of three in 16x20 frames above a three-seat sofa"
const drawingLabel: (id: RoomId, size: string, idea: string) => string; // "Gallery wall layout: …"
const familyLabel: () => string; // "Family photo gallery wall: …"
interface Row {
  k: string;
  v: Both;
}
interface Readout {
  heading: string;
  fit: Both;
  rows: Row[];
}
function readout(id: RoomId, size: string, idea: string): Readout;
interface Card {
  id: string;
  name: string;
  label: string;
  size: Both;
  radio: string; // "<idea>, <label>"
}
function cards(id: RoomId, size: string): Card[];
function notFit(id: RoomId, size: string): { name: string; why: Both }[];
const notFitLine: (n: { name: string; why: Both }, u: Unit) => string; // "<name> does not fit: <why>."
function caption(
  id: RoomId,
  size: string,
  idea: string,
): { name: string; frames: string; size: Both };
const BED_COLUMNS: readonly ["row3", "big", "grid6"];
function bedTable(): { id: string; name: string; value: Both; cells: (Both | null)[] }[]; // null = "Does not fit"
const BED_META: Both; // "8 in above a 48 in headboard"
const FOOT: Both; // the widget's foot line
const PLANNER: { href: "/gallery-wall-planner"; text: string; hint: string };
function copyNumbers(): {
  sofa: number;
  row3: { label: string; w: number };
  centreLine: number; /* … */
};
const itemBoxes: (
  id: RoomId,
  size: string,
  idea: string,
) => { x: number; y: number; w: number; h: number }[];
```

## Behavior

- **State.** `{ room, size, idea }` in `useState`, from `DEFAULT_STATE`. A room chip calls `pickRoom`, a size chip `pickSize`, a card sets the idea. The unit is not state: every length is written in both units (`U`, or `u-in` / `u-cm` spans on the drawing) and `<html data-unit>` shows one, so the server HTML is final.
- **Words.** Every string the widget, the room sections, the bed table, the labels and the copy show comes from `answer.ts` over the engine's `roomIdeas`. Inches to one decimal with a trailing .0 dropped; cm through `toCm`. Shares are whole percent. Labels name furniture, not lengths (a TV's size is its product name), so they read the same in both units.
- **Drawing.** One SVG in inches, y flipped. Sofa, bed and TV rooms: 144 in wide centred on the piece and 100 in tall (96 in wall, 4 in floor band). Stairs: the run plus an 18 in landing at each end, and from the floor to the group's top plus 12 in. Frames are drawn at their outside size with a 1 in moulding. The big drawing adds marks: the group's width above it, the 8 in to the piece (3 in beside a TV), and on stairs the 57 in from the middle item's centre to the nosing, drawn mid-gap beside that item. Mark text is HTML pills placed in percent, so it keeps its CSS size.
- **Widget layout.** One DOM; container queries on the widget body: from 560 px the rooms are four across, the controls two columns and the cards beside the main column; below that the rooms are 2 × 2 and the cards two across under the readout.
- **Page.** A server component; head values from `pageMetadata(livePage("G2"))`, breadcrumbs from `breadcrumbTrail(G2)`. It throws at build when the copy's wording assumptions stop matching the engine (the loveseat's shared sizes, the One big labels, the queen's Row of three and Grid of six sharing a size). The bed table's cells wrap below 64rem and its columns are fixed at 150 + 230 + 310 + 230 px with no wrapping from 64rem.
- **Social image.** At build time with `ogFonts`: the `h1`, the logo, and the three-seat sofa with the Row of three in 16x20 at 6 px per inch.

## Edge Cases

- **A size that drops the idea.** `pickSize` falls back to the size's first offered idea; every size offers at least one, and `answer.test.ts` pins it for all twelve sizes.
- **Climbing pairs.** The Group row, the card and the caption give the group's width × one pair's height (`89 × 55 in` for 18x24), as the canvas writes them.
- **Not-fit reasons.** The first ceiling step, then the first over-three-quarters step, else the last under-half step ("even" when no ceiling step came first), joined by "; ".
- **A 16-step flight on a phone.** About 1.7 px per inch on a 358 px card; the whole flight and every frame stay inside the drawing, and only the middle item's 57 in mark is drawn.
- **Card pictures.** `decorative` scenes are `aria-hidden`; the radio's name carries the idea, so no two labels on the page repeat.

## Requirements

### Requirement: The page follows the ideas outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, the four room sections, the family photo section, the other rooms section, the questions with the source line, and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the HTML has one `h1`, "Gallery Wall Ideas by Room", and its `h2`s in order are "Gallery wall layout ideas that fit", "Living room gallery wall", "Bedroom gallery wall", "TV gallery wall", "Staircase gallery wall", "Family photo gallery wall", "Dining room, hallway and kitchen", "Questions about gallery wall ideas" and "Related tools"; the bedroom section holds the `h3` "Gallery wall above bed, by bed size", and the other rooms section the `h3`s "Dining room gallery wall", "Gallery wall for hallway" and "Kitchen gallery wall"

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL open with "Gallery wall ideas" and give the two-thirds rule with the three-seat sofa's Row of three and the 57 in stair centre line, and on a phone the `h1`, that paragraph, the widget's title, the room chips and the size chips SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the paragraph after the `h1` starts with "Gallery wall ideas", says the group is about two-thirds as wide as the sofa or bed below it, names an 84 in sofa, a row of three 16x20 frames 60 in wide, and each frame's centre 57 in above the steps on stairs, and links "16x20 frames" to `/`

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 844
- **THEN** the `h1`, the answer paragraph, the widget's title, the four room chips and the three size chips are inside the first screen

### Requirement: The widget opens on the living room's Row of three

The server HTML SHALL render the widget with the living room, the three-seat sofa and the Row of three picked, its drawing, readout, idea cards and not-fit line shown.

#### Scenario: The widget in the server HTML

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** "Living room" and "84 in / Three-seat sofa" are the pressed chips; the drawing is labelled "Gallery wall layout: Row of three in 16x20 frames above a three-seat sofa"; the readout heading is "Row of three in 16x20" and its fit line "60 in wide, about 71% of the sofa"; the cards' legend reads "3 · Ideas that fit (3 of 4)" with "Row of three" checked; and one not-fit line names "Grid of nine"

### Requirement: The visitor picks a room and its size

The widget SHALL offer four room chips and, for the picked room, three size chips, each a toggle button whose pressed state says whether it is picked. Picking a room SHALL pick its default size and its first offered idea. Picking a size SHALL keep the picked idea when the new size offers it, and otherwise pick the first offered idea.

#### Scenario: Room and size chip labels

- **WHEN** each room is picked in turn
- **THEN** the room chips read "Living room", "Bedroom", "TV wall" and "Staircase"; the size group is labelled "2 · Sofa width", "2 · Bed (mattress width)", "2 · TV size" and "2 · Steps in the flight"; and the size chips read "60 in / Loveseat", "84 in / Three-seat sofa", "96 in / Large sofa"; "54 in / Full bed", "60 in / Queen bed", "76 in / King bed"; "55 in / TV, diagonal", "65 in / TV, diagonal", "75 in / TV, diagonal"; and "12 steps / Run 132 in", "14 steps / Run 154 in", "16 steps / Run 176 in"

#### Scenario: Picking a room

- **WHEN** the visitor picks "Staircase" from the default state
- **THEN** "14 steps" is pressed and the picked idea is "Climbing row of four in 18x24"

#### Scenario: Picking a size that drops the idea

- **WHEN** the visitor picks "Bedroom", checks "Grid of six", then picks "76 in / King bed"
- **THEN** the picked idea is "Row of three in 11x14", and "Grid of six" has no card

### Requirement: The room is drawn at true scale with the picked idea

The widget SHALL draw the room at one scale, 1 unit to the inch: the wall up to the 96 in ceiling with the sofa, the bed with its headboard, or the TV at the engine's place, or the whole flight on stairs, and the picked idea's frames at the engine's positions. It SHALL mark the group's width and its gap to the piece. The drawing SHALL be one image labelled by the idea, its frames and the piece.

#### Scenario: The default drawing

- **WHEN** the widget shows its default state
- **THEN** three 16x20 frames, each 18 × 22 in outside, hang side by side 3 in apart with their bottoms 42 in from the floor over an 84 in sofa, a width mark reads "60 in" and a height mark between the group and the sofa reads "8 in"

#### Scenario: Two on each side of a 65 in TV

- **WHEN** "TV wall" is picked
- **THEN** the drawing shows a 56.7 × 31.9 in screen centred 42 in from the floor, a column of two 11x14 frames 3 in from each side of it, a mark "3 in" between screen and column, and the label "Gallery wall layout: Two on each side in 11x14 frames beside a 65 in TV"

#### Scenario: The flight of stairs

- **WHEN** "Staircase" and "Climbing row of five" are picked on 14 steps
- **THEN** the drawing shows 14 steps of 7 in by 11 in, the nosing line dashed, five 16x20 frames climbing with it, and a mark "57 in" from the middle frame's centre down to the nosing line; the label is "Gallery wall layout: Climbing row of five in 16x20 frames on a 14-step staircase"

### Requirement: The readout describes the picked idea

Under the drawing the widget SHALL show the idea and its frames as a heading, a fit line, and a list of its numbers that depends on where the group hangs. The readout SHALL be announced politely when it changes.

#### Scenario: Over a sofa or a bed

- **WHEN** the default state is shown
- **THEN** the readout reads "Row of three in 16x20", "60 in wide, about 71% of the sofa", Frames "3 × 16x20", Group "60 × 22 in", Top edge "64 in from the floor", Above the sofa "8 in"; over a bed the last item is "Above the headboard"

#### Scenario: A mixed template names each frame size

- **WHEN** "One big, two on each side" is picked over the three-seat sofa
- **THEN** the heading reads "One big, two on each side in 24x36 + 11x14", the fit line "58 in wide, about 69% of the sofa", and Frames "24x36 + 4 × 11x14"

#### Scenario: Above a TV

- **WHEN** "Row of three above" is picked over the 65 in TV
- **THEN** the readout reads "36 in wide, about 64% of the TV", Group "36 × 12 in", Bottom edge "65.9 in from the floor" and Above the TV "8 in"

#### Scenario: Beside a TV

- **WHEN** "Two on each side" is picked beside the 65 in TV
- **THEN** the readout reads "88.7 in wide with the TV, the frames 3 in from its sides", Frames "4 × 11x14", Each column "13 × 35 in", Column centres "42 in from the floor" and TV screen "56.7 × 31.9 in"

#### Scenario: On stairs

- **WHEN** "Climbing row of five" is picked on 14 steps
- **THEN** the readout reads "102 in wide, about 66% of the 154 in run", Frames "5 × 16x20", Group "102 in along the stairs", Frame centres "57 in above the steps", Each next frame "21 in along, 13.4 in up" and Starts "26 in from the foot of the stairs"; with "Climbing pairs" the Group reads "89 × 55 in" and the item is "Each next pair"

#### Scenario: The readout is announced

- **WHEN** the visitor picks another room, size or idea
- **THEN** the readout's region is `aria-live="polite"`

### Requirement: The offered ideas are radio cards

The widget SHALL list each idea the picked size offers as one radio card in the room's order, with the idea's name, its frames and its size and share, and a small picture of it at the drawing's scale. The legend SHALL count the offered ideas against the room's templates. The card pictures SHALL be hidden from assistive technology.

#### Scenario: The three-seat sofa's cards

- **WHEN** the default state is shown
- **THEN** the cards read "Row of three · 16x20 · 60 × 22 in, 71%", "Grid of six · 16x20 · 60 × 47 in, 71%" and "One big, two on each side · 24x36 + 11x14 · 58 × 38 in, 69%", each card's radio is named by its idea and frames, and each card picture is `aria-hidden`

#### Scenario: Cards beside a TV and on stairs

- **WHEN** the 65 in TV and then 14 steps are picked
- **THEN** the TV's "Two on each side" card reads "88.7 in wide" with no share, and the stairs' cards give the width and the share of the run, e.g. "102 in, 66%", except Climbing pairs, "89 × 55 in, 58%"

### Requirement: A template that does not fit says why

For each template the picked size does not offer, the widget SHALL show one line under the cards: "<template> does not fit:" and, from the engine's reasons, the smallest step that passes the ceiling margin with its top, the smallest step over three-quarters with its share, and, when no step is over three-quarters, the widest step under half with its share.

#### Scenario: The five not-fit cases

- **WHEN** each size is picked in turn
- **THEN** the not-fit lines read:
  - three-seat sofa: "Grid of nine does not fit: in 11x14 it would reach 96 in, above the ceiling's 6 in margin; in 8x10 it is only 43% of the sofa."
  - large sofa: "Grid of nine does not fit: even in 11x14 it is only 47% of the sofa."
  - queen bed: "Grid of nine does not fit: in 8x10 it would reach 98 in, above the ceiling's 6 in margin; in 5x7 it is only 45% of the bed."
  - king bed: "Grid of six does not fit: in 11x14 it would reach 91 in, above the ceiling's 6 in margin; in 16x20 it is 79% of the bed, more than three-quarters." and "Grid of nine does not fit: in 11x14 it would reach 110 in, above the ceiling's 6 in margin; in 8x10 it is only 47% of the bed."
  - every other size shows no not-fit line

### Requirement: The widget links to the planner's start

The widget SHALL hold one plain link to `/gallery-wall-planner`, with no query, and a hint that does not say the picked idea opens there.

#### Scenario: The planner link

- **WHEN** any room, size and idea are picked
- **THEN** the widget's link to the planner points to `/gallery-wall-planner` with no query string, and it reads "Plan your own in the planner" with the hint "Start from a template, move the frames, try your own wall photo and get the nail marks."

### Requirement: The widget follows the site's unit

Every length the widget and the page show SHALL be in the server HTML in inches and in centimetres, the header's unit switch showing one. Centimetres SHALL be inches × 2.54 to one decimal with a trailing .0 dropped. Shares, frame names and step counts SHALL read the same in both units.

#### Scenario: The default state in centimetres

- **WHEN** the visitor switches the header to cm
- **THEN** the readout reads "152.4 cm wide, about 71% of the sofa", Group "152.4 × 55.9 cm", Top edge "162.6 cm from the floor" and Above the sofa "20.3 cm"; the drawing's marks read "152.4 cm" and "20.3 cm"; the size chips read "213.4 cm / Three-seat sofa", and with the TV wall picked "165.1 cm / TV, diagonal"; and the foot line reads "Frames drawn at their outside size, with a 2.5 cm moulding and 7.6 cm apart, on a 243.8 cm (8 ft) wall."

#### Scenario: A whole number of centimetres

- **WHEN** the staircase section is shown in cm
- **THEN** the start of its row of five reads "66 cm", not "66.0 cm"

### Requirement: The widget lays out for desktop and phone

On a wide card the widget SHALL show the room and size controls side by side above, the drawing and readout left and the cards right; on a narrow card one column, the four rooms in two rows of two, the three sizes in one row. The whole room SHALL be drawn inside the card, and the page SHALL not scroll sideways.

#### Scenario: Desktop

- **WHEN** the page is shown at 1280 × 800
- **THEN** the cards are right of the drawing and the size chips right of the room chips

#### Scenario: A 16-step flight on a phone

- **WHEN** at 390 × 844 the visitor picks "Staircase", "16 steps" and "Climbing row of five"
- **THEN** the cards are under the readout, the whole flight is drawn inside the card, and the page has no horizontal scroll

### Requirement: Each room section shows its ideas at its default size

Each room section SHALL hold a paragraph and one picture per idea the room's default size offers, in the room's order, each in a `figure` with a caption of the idea's name, its frames, its size and its share. The pictures SHALL be in the server HTML.

#### Scenario: The living room's pictures

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** "Living room gallery wall" holds three pictures over the three-seat sofa captioned "Row of three", "3 × 16x20", "60 × 22 in, 71% of the sofa"; "Grid of six", "6 × 16x20", "60 × 47 in, 71% of the sofa"; and "One big, two on each side", "24x36 + 4 × 11x14", "58 × 38 in, 69% of the sofa"; its paragraph says the grid of nine does not fit and that over a loveseat all four fit

#### Scenario: The other rooms' pictures

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** "Bedroom gallery wall" holds three pictures over the queen bed (Row of three, Grid of six, One big, two on each side, in 8x10, 8x10 and 12x16 + 5x7); "TV gallery wall" two beside and above the 65 in TV ("88.7 in wide with the TV" and "36 × 12 in, 64% of the TV"); and "Staircase gallery wall" three on 14 steps (Climbing row of four in 18x24, Climbing row of five in 16x20, Climbing pairs in 18x24), each captioned with its width and share of the run, the pairs with their width × one pair's height

#### Scenario: The staircase paragraph

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the staircase section's first sentence contains "stairway gallery wall", and it says that on 14 steps a row of five 16x20 frames starts 26 in from the foot of the stairs and each frame sits 21 in further along and 13.4 in higher than the one before

### Requirement: Every picture has its own label

Each idea picture and the widget's drawing SHALL be an image labelled "<idea> in <frames> frames above a <piece>", "beside a <TV>" or "on a <n>-step staircase", naming no length other than a TV's size. The widget's label SHALL start with "Gallery wall layout:", and the family photo picture's with "Family photo gallery wall:". No two images on the page SHALL share a label.

#### Scenario: Labels in the server HTML

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the living room's first picture is labelled "Row of three in 16x20 frames above a three-seat sofa", the family photo picture "Family photo gallery wall: Grid of six in 8x10 frames above a queen bed", and every `role="img"` label on the page is different

### Requirement: The bed table gives each bed's group size

Under "Gallery wall above bed, by bed size" the page SHALL show a table of the full, queen and king bed against the Row of three, One big, two on each side and Grid of six, each cell the step's frames and the group's size, or "Does not fit". At 1280 px no cell SHALL be wider than its column in either unit.

#### Scenario: The bed table

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the table titled "Group size by bed", with the note "8 in above a 48 in headboard", has three rows: Full bed 54 in "8x10 · 36 × 12 in", "12x16 + 5x7 · 34 × 21 in", "8x10 · 36 × 27 in"; Queen bed 60 in, the same three cells; King bed 76 in "11x14 · 45 × 16 in", "18x24 + 8x10 · 46 × 27 in", "Does not fit"

#### Scenario: The bed table fits its columns

- **WHEN** the page is shown at 1280 × 800 in inches and in cm
- **THEN** no cell of the bed table is wider than its box and the table does not scroll sideways

### Requirement: The page covers family photos and other rooms in copy

The family photo section SHALL say to use one frame size for every photo, with a grid of six 8x10 frames and its size, beside its picture. The other rooms section SHALL give the dining room the sofa rule over a sideboard, and the hallway and the kitchen the 57 in centre line, the kitchen linking to the planner.

#### Scenario: Family photos and other rooms

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** "Family photo gallery wall" names a grid of six 8x10 frames, 36 × 27 in, and links "8x10" to `/`; "Dining room gallery wall" says to hang the group 8 in above a sideboard and that over a 60 in sideboard the loveseat's ideas fit; "Gallery wall for hallway" and "Kitchen gallery wall" give a 57 in centre line, and the kitchen's text links "gallery wall planner" to `/gallery-wall-planner`

### Requirement: The questions answer in the server HTML

The page SHALL hold five questions with their answers in the server HTML, the first open: "Which gallery wall layout ideas fit most rooms?", "How big should a gallery wall above a bed be?", "How do you hang a gallery wall on stairs?", "What goes around a TV on a gallery wall?" and "Can I make a mirror gallery wall?". A source line SHALL follow, naming the furniture retailers, IRC R311.7.5 and 16:9 screens, the check month and the planner for spacing and height.

#### Scenario: The questions and the source line

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the five questions are present in order with the first open; the TV answer says two 11x14 frames make a column 35 in tall beside a 65 in TV; the mirror answer names a mirror about 26 in across in place of a 24x36 frame; no question asks about spacing or hanging height; and the source line ends its dates with "Last checked December 2026." and links "gallery wall planner" to `/gallery-wall-planner`

### Requirement: The page links only to live pages

Related tools SHALL list the live Gallery wall pages other than G2 and F1, grouped by hub in header order, and SHALL be left out, heading included, while none is live. The answer paragraph's "16x20 frames" and the family section's first "8x10" SHALL link to `/`; other frame sizes named in the copy MAY link to `/` or stay plain text. Links to G3 and G4 SHALL appear only while those pages are live.

#### Scenario: F1 to F7, P1, P2, G1 and G2 are live

- **WHEN** `/gallery-wall-ideas` is requested while only F1 to F7, P1, P2, G1, G2, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with two cards linking to `/gallery-wall-planner` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/how-high-to-hang-pictures` or `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1, G2 and G3 are live

- **WHEN** `/gallery-wall-ideas` is requested while only F1 to F7, P1, P2, G1, G2, G3, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with three cards linking to `/gallery-wall-planner`, `/how-high-to-hang-pictures` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2 and G1 to G4 are live

- **WHEN** `/gallery-wall-ideas` is requested while only F1 to F7, P1, P2, G1 to G4, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with four cards linking to `/gallery-wall-planner`, `/how-high-to-hang-pictures`, `/guides/how-to-make-a-gallery-wall` and `/extensions/gallery-wall-layout-generator` in that order; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL carry the SEO guide's title, description and canonical, the nine social tags with its own 1200 × 630 image, breadcrumbs Home › Gallery wall › Gallery wall ideas with "Gallery wall" linking to `/gallery-wall-planner`, one `BreadcrumbList` matching them, and an updated line.

#### Scenario: Head values in the server HTML

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the title is "Gallery Wall Ideas by Room: Layouts That Fit | Frame Sizes", the description "Gallery wall ideas for the living room, bedroom, staircase and TV wall. Pick a room and a furniture size to get layout templates that fit.", the canonical `https://framesizes.app/gallery-wall-ideas`, and `og:image:alt` "Three 16x20 frames at true scale above a three-seat sofa"

#### Scenario: Breadcrumbs and structured data

- **WHEN** `/gallery-wall-ideas` is requested
- **THEN** the breadcrumbs read Home › Gallery wall › Gallery wall ideas, there is one three-item `BreadcrumbList` with the same names, there is no `FAQPage` or `HowTo`, and the header's "Gallery wall" link has `aria-current="page"`

### Requirement: The bed table reads on a phone

From 320 px wide, in inches and in centimetres, no text in the "Group size by bed" table SHALL cover the text of the next cell. A cell too long for its column SHALL wrap. The table MAY scroll sideways inside its own box.

#### Scenario: The bed table on a phone

- **WHEN** the page is shown at 320, 390 and 768 px, in inches and then in centimetres
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and the document does not scroll sideways
