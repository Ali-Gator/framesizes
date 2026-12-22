# hanging-height Specification

## Purpose

The G3 page, "How High to Hang Pictures" (`/how-high-to-hang-pictures`), in the Gallery wall hub, and its hanging height widget. A visitor types one frame's height and its hook drop, on an open wall or above furniture, and gets the nail's height above the floor, with the frame drawn at true scale between the floor and the ceiling.

## Requirements

### Requirement: The page follows the tool outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the answer paragraph, the widget, the how-to steps, the formula, the common cases, the questions with the source line, and "Related tools", all in the server HTML.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the HTML has one `h1`, "How High to Hang Pictures", and its `h2`s in order are "How high to hang a picture on the wall", "How to use the hanging height calculator", "The formula for how high to hang a picture", "How high to hang pictures on a wall: common cases", "Questions" and "Related tools"; the common cases section holds the `h3`s "How high above the couch to hang pictures", "Above a bed", "A mirror" and "How high to hang artwork and paintings" in that order

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the `h1` SHALL open with "How high to hang pictures", give the 57 in centre line in both units and say that the frame's height and hook drop give the nail height, on an open wall or above a couch. On a phone the `h1`, that paragraph and the top of the widget SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the paragraph after the `h1` starts with "How high to hang pictures", holds "57 in" and "144.8 cm", and names the frame's height, its hook drop, the nail height, an open wall and a couch

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 844
- **THEN** the `h1`, the answer paragraph, the widget's title and the top of the widget's drawing are inside the first screen

### Requirement: The widget opens on an open wall with the drop empty

The server HTML SHALL render the widget with "On an open wall", "One hook or wire" and "8 ft" picked, the frame height field holding 22, the width and drop fields empty, the frame drawn from 46 to 68 in, and the answer asking for the drop.

#### Scenario: The widget in the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the widget's title is "How high to hang a picture on the wall"; "On an open wall", "One hook or wire" and "8 ft" are checked; the Height field holds "22" and the Width and Drop fields are empty, the Width field showing the placeholder "Optional"; the answer reads "Nail height", a dash and "Type the drop to get the nail height"; its rows read Top of the frame "68 in", Centre "57 in", Bottom "46 in" and Room under the ceiling "28 in"; and the drawing is labelled "A 22 in frame on the wall, from 46 in to 68 in"

### Requirement: The answer gives the nail height

With a frame height and a drop the engine accepts, the widget SHALL show the nail's height above the floor from `hangFrame`, labelled "Nail height" with the line "above the floor, at the frame's centre", then the frame's top, centre and bottom, the gap above the furniture when it hangs above furniture, and the room under the ceiling. The answer region SHALL be announced politely when it changes.

#### Scenario: Open wall, nail answered

- **WHEN** the visitor types a 2 in drop on the default 22 in frame
- **THEN** the answer reads "Nail height" "66 in" "above the floor, at the frame's centre"; the rows read Top of the frame "68 in", Centre "57 in", Bottom "46 in", Room under the ceiling "28 in"; and the drawing is labelled "A 22 in frame on the wall, from 46 in to 68 in, nail at 66 in"

#### Scenario: The answer is announced

- **WHEN** the widget is rendered
- **THEN** the region holding the answer, its rows and its warnings has `aria-live="polite"`

### Requirement: Above furniture the frame hangs 8 inches over it

Picking "Above furniture" SHALL show the furniture height field, holding 34 in when first shown, and two chips that fill it: "Sofa" 34 in (`SOFA.back`) and "Headboard" 48 in (`HEADBOARD`), each pressed while the field holds its height. The frame's bottom SHALL be 8 in above the furniture. The gap row and the drawing SHALL name the sofa or the headboard when the field holds its height, and "furniture" otherwise. Switching between the two places SHALL keep the frame, hanger and ceiling values.

#### Scenario: Over a 34 in sofa

- **WHEN** the visitor types a 2 in drop on the default 22 in frame and picks "Above furniture"
- **THEN** the furniture field holds "34" and "Sofa" is pressed; the answer reads "62 in"; the rows read Top of the frame "64 in", Centre "53 in", Bottom "42 in", Gap above the sofa "8 in" and Room under the ceiling "32 in"; the drawing shows the sofa, an "8 in" mark between its back and the frame, and no 57 in line

#### Scenario: Over a 48 in headboard

- **WHEN** from that state the visitor presses "Headboard"
- **THEN** the furniture field holds "48", "Headboard" is pressed and "Sofa" is not; the answer reads "76 in"; the rows read Top of the frame "78 in", Centre "67 in", Bottom "56 in", Gap above the headboard "8 in" and Room under the ceiling "18 in"; and the drawing shows a bed with its headboard

#### Scenario: Back to the open wall

- **WHEN** from that state the visitor picks "On an open wall"
- **THEN** the Height field still holds "22" and the Drop field "2", and the answer reads "66 in"

#### Scenario: Other furniture

- **WHEN** above furniture the visitor types 30 in the furniture field
- **THEN** no chip is pressed, the gap row reads "Gap above the furniture" "8 in", and the answer with a 2 in drop on the 22 in frame reads "58 in"

### Requirement: Two D-rings give two nails at one height

Picking "Two D-rings" SHALL show the inset field, make the width required, and change the answer's label to "Both nails at" with the line "above the floor, <apart> apart: <half> left and right of the centre". The drawing SHALL show both nails and their distance apart.

#### Scenario: A 20 × 26 in frame on two D-rings

- **WHEN** on an open wall the visitor picks "Two D-rings" and types height 26, width 20, drop 3 and inset 4
- **THEN** the answer reads "Both nails at" "67 in" "above the floor, 12 in apart: 6 in left and right of the centre"; the rows read Top of the frame "70 in", Centre "57 in", Bottom "44 in"; and the drawing shows two nails and a mark "12 in apart"

### Requirement: A frame with no nail yet keeps its place and says what to type

While the engine places the frame but gives no nail, the widget SHALL draw and measure the frame, show "Nail height" with a dash and one line for the first missing or bad value, in the canvas's order (drop, then width, then inset), and SHALL mark the field at fault invalid, except an empty one. The Width field SHALL be marked invalid only with "Two D-rings": with "One hook or wire" the width only shapes the drawing, so a bad width there is never marked and the answer stands.

#### Scenario: The no-nail lines

- **WHEN** the frame is placed and the hanger gives no nail
- **THEN** the line is:

  | Input                                        | Line                                                       |
  | -------------------------------------------- | ---------------------------------------------------------- |
  | Drop empty (`no-drop`)                       | Type the drop to get the nail height                       |
  | Drop not a number, or below 0                | The drop must be a number, 0 or more                       |
  | Drop at or above the frame's height          | The drop must be less than the frame's height              |
  | Two D-rings, width empty or bad (`no-width`) | Type the frame's width to place both nails                 |
  | Two D-rings, inset empty or bad (`no-inset`) | Type the inset to place both nails                         |
  | Two D-rings, inset ≤ 0 or ≥ half the width   | The inset must be more than 0 and less than half the width |

#### Scenario: A drop as tall as the frame

- **WHEN** the visitor types a 22 in drop on the 22 in frame
- **THEN** the line reads "The drop must be less than the frame's height", the Drop field has `aria-invalid="true"`, and the rows still read Top of the frame "68 in" and Bottom "46 in"

#### Scenario: A drop that is not a number

- **WHEN** the visitor types "abc" in the Drop field
- **THEN** the line reads "The drop must be a number, 0 or more" and the Drop field has `aria-invalid="true"`

#### Scenario: Two D-rings with no width

- **WHEN** the visitor picks "Two D-rings" and types height 26, drop 3 and inset 4, leaving the width empty
- **THEN** the line reads "Type the frame's width to place both nails", the Width field is not marked invalid, and the caption ends "The frame's width is a guess until you type it."

#### Scenario: One hook with a width that is not a number

- **WHEN** with "One hook or wire" the visitor types "abc" in the Width field and a 2 in drop on the default frame
- **THEN** the answer reads "66 in", the Width field has no `aria-invalid="true"`, and the caption ends "The frame's width is a guess until you type it."

#### Scenario: An inset of half the width

- **WHEN** the visitor picks "Two D-rings" and types height 26, width 20, drop 3 and inset 10
- **THEN** the line reads "The inset must be more than 0 and less than half the width" and the Inset field has `aria-invalid="true"`

### Requirement: A question with no answer says why

When `whyNoHang` gives a reason, the widget SHALL show "No nail height" with the reason's line inside the answer's polite live region, with no `role="alert"` of its own so it is announced once, and no rows, and for the floor and the ceiling SHALL draw the frame where it would hang as a dashed outline.

#### Scenario: The no-answer lines

- **WHEN** `whyNoHang` gives a reason
- **THEN** the line is:

  | Reason      | Line                                                   |
  | ----------- | ------------------------------------------------------ |
  | `height`    | The frame's height must be a number above 0            |
  | `furniture` | The furniture's height must be a number above 0        |
  | `floor`     | Its bottom would be <depth> below the floor            |
  | `ceiling`   | Its top would be at <top>, above the <ceiling> ceiling |

#### Scenario: A frame height that is not a number

- **WHEN** the visitor types "abc" in the Height field
- **THEN** the answer reads "No nail height" and "The frame's height must be a number above 0" inside the `aria-live="polite"` answer region, the widget holds no `role="alert"` element, no rows show, the Height field has `aria-invalid="true"`, and the drawing is labelled "An empty wall, floor to ceiling"

#### Scenario: No furniture height

- **WHEN** above furniture the visitor empties the furniture field
- **THEN** the line reads "The furniture's height must be a number above 0"

#### Scenario: Below the floor

- **WHEN** on an open wall with a 10 ft ceiling the visitor types a 116 in frame
- **THEN** the line reads "Its bottom would be 1 in below the floor" and the frame is drawn as a dashed outline

#### Scenario: Above the ceiling

- **WHEN** over the 48 in headboard with an 8 ft ceiling the visitor types a 42 in frame
- **THEN** the line reads "Its top would be at 98 in, above the 96 in ceiling" and the frame is drawn as a dashed outline

### Requirement: The ceiling chips move the drawing and the tight warning only

The ceiling SHALL be picked from "8 ft", "9 ft" and "10 ft" (`CEILINGS`), 8 ft by default, with the hint "Moves the drawing and the tight warning. The centre line stays put." When the frame's top is less than 6 in below the ceiling (`tight`), the widget SHALL show "Tight under the ceiling" and "The top is <clear> from the <n> ft ceiling. Leave 6 in or more, or pick a smaller frame." The nail height SHALL not change with the ceiling.

#### Scenario: Tight under 8 ft, room under 9 ft

- **WHEN** over the 48 in headboard the visitor types height 38, width 26 and drop 3
- **THEN** with "8 ft" the answer reads "91 in", Room under the ceiling "2 in", and the warning reads "The top is 2 in from the 8 ft ceiling. Leave 6 in or more, or pick a smaller frame."; after picking "9 ft" the answer still reads "91 in", Room under the ceiling reads "14 in" and no warning shows

### Requirement: The wall is drawn at true scale

The widget SHALL draw the wall at 1 unit to the inch from the floor to the picked ceiling, in the v2 room style: the frame, the dashed 57 in line on an open wall or the furniture under the frame, a measuring line from the floor to the nail (to the centre while there is no nail), the frame's top and bottom, and the nails. With no width the frame SHALL be drawn 18/22 as wide as it is tall. The drawing SHALL be one image labelled by the state, with a to-scale caption.

#### Scenario: The default drawing

- **WHEN** the widget shows its default state
- **THEN** the drawing's view is 96 in tall plus a 4 in floor band, a 57 in line is dashed across it, the frame is 22 in tall with its bottom 46 in from the floor, a measuring line reads "Centre 57 in", the pills read "Top 68 in", "Bottom 46 in", "8 ft ceiling" and, at 60 rem and wider, "57 in centre line", and the caption reads "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor. The frame's width is a guess until you type it."

#### Scenario: The nail on the drawing

- **WHEN** the visitor types a 2 in drop on the default frame
- **THEN** the measuring line ends at 66 in with the pill "66 in", and one nail is drawn at the frame's centre 66 in from the floor

#### Scenario: Above furniture's caption

- **WHEN** the frame hangs over the 34 in sofa
- **THEN** the caption reads "Drawn to scale, floor to ceiling. The frame's bottom sits 8 in above the sofa." followed by the width sentence while the width is empty

### Requirement: Fields read fractions and follow the unit

Each length field SHALL read whole numbers, decimals and fractions (22, 22.5, 22 1/2, 22½) in the header's unit. Switching the unit SHALL convert what is typed, inches to centimetres to one decimal and centimetres to inches in eighths, and switching back without an edit SHALL restore the value first typed.

#### Scenario: A fraction

- **WHEN** the visitor types "22 1/2" in the Height field and a 2 in drop
- **THEN** the rows read Top of the frame "68¼ in" and the answer "66¼ in"

#### Scenario: To centimetres and back

- **WHEN** with a 2 in drop on the default frame the visitor switches the header to cm, then back to inches without editing
- **THEN** in cm the Height field reads "55.9" and the Drop field "5.1"; back in inches they read "22" and "2"

### Requirement: Every length follows the unit

Every length the widget shows SHALL follow the header's unit: inches to the nearest eighth with the site's fraction glyphs (`inEighths`), centimetres inches × 2.54 to one decimal with a trailing .0 dropped (`toCm`). Ceiling chips SHALL read in feet in both units. With centimetres stored, the page SHALL wait for the widget's fields under the site's pending marker.

#### Scenario: The answer in centimetres

- **WHEN** with a 2 in drop on the default frame the header is on cm
- **THEN** the answer reads "167.6 cm"; the rows read Top of the frame "172.7 cm", Centre "144.8 cm", Bottom "116.8 cm" and Room under the ceiling "71.1 cm"; the "Sofa" chip, once above furniture, reads "86.4 cm"; and the ceiling chips still read "8 ft", "9 ft" and "10 ft"

#### Scenario: A whole number of centimetres

- **WHEN** over the 48 in headboard with a 2 in drop the widget is shown in cm
- **THEN** the answer reads "193 cm", not "193.0 cm"

#### Scenario: Centimetres stored

- **WHEN** a visitor whose stored unit is centimetres opens `/how-high-to-hang-pictures`
- **THEN** the root element carries the pending marker before the page's script runs, and does not carry it once the Height field reads "55.9"

### Requirement: The widget lays out for desktop and phone

At 768 px and wider the widget SHALL show the four groups in a left column and the answer and drawing in the right one, with no group buttons. Below 60 rem of page width the taller drawing SHALL NOT part the groups: all four stay evenly spaced. Below 768 px it SHALL be one column: the drawing, four buttons "Where", "Frame", "Hanger" and "Ceiling" that each show their group and its current value, the open group, then the answer. "Hanger" SHALL be open first. The page SHALL not scroll sideways.

#### Scenario: Desktop

- **WHEN** the page is shown at 1280 × 800
- **THEN** the Height field's left edge is left of the drawing's left edge, all four groups show, and no "Where" / "Frame" / "Hanger" / "Ceiling" buttons show

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844 and the visitor types a 2 in drop
- **THEN** the drawing is above the four buttons, "Hanger" has `aria-expanded="true"` and reads "2 in drop", "Frame" reads "22 in", "Where" reads "Open wall" and "Ceiling" reads "8 ft"; the Drop field shows and the Height field does not; the answer is below the Drop field; and no element is wider than 390 px

#### Scenario: Phone, another group

- **WHEN** at 390 × 844 the visitor presses "Where"
- **THEN** "Where" has `aria-expanded="true"`, "Hanger" has `aria-expanded="false"`, the place switch shows and the Drop field does not

#### Scenario: The groups beside a tall drawing

- **WHEN** the page is opened at 940 × 1000 and the visitor types a 2 in drop
- **THEN** the space above "The ceiling" equals the space above "The hanger", and the spare room beside the drawing is under "The ceiling"

### Requirement: The steps say how to measure

"How to use the hanging height calculator" SHALL hold four numbered steps (measure the outside height, measure the drop to the hook or the wire pulled tight, pick the place, mark the nail) and a sentence linking to Frames on your wall.

#### Scenario: The steps in the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the steps are an `ol` of four items, the third contains "How high over a couch to hang a picture", and a link reads "Frames on your wall" with `href="/frame-sizes-on-wall"`

### Requirement: The formula gives the worked numbers

"The formula for how high to hang a picture" SHALL give the open wall and furniture formulas with their worked numbers in both units, say that some galleries go up to 60 in (`CENTRE_RANGE.max`) while the page keeps 57 in, and that above furniture the frame's bottom sits 8 to 10 in (`ABOVE_FURNITURE`) over it, the calculator using 8 in.

#### Scenario: The formula in the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the open wall formula reads "57 + 11 − 2 = 66 in" and "144.8 + 27.9 − 5.1 = 167.6 cm"; the furniture formula reads "34 + 8 + 22 − 2 = 62 in" and "86.4 + 20.3 + 55.9 − 5.1 = 157.5 cm"; and the section names "60 in" and "8 to 10 in"

### Requirement: The common cases give their numbers

The common cases SHALL give the sofa, bed, mirror and artwork cases with numbers from the engine, the bed case with the ceiling limit, the sofa case with a true-scale figure, and a sentence that sends groups to the planner.

#### Scenario: The common cases in the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the sofa paragraph names a 22 in frame from "42 to 64 in" with its nail at "62 in"; the bed paragraph "56 to 78 in", "76 in", and a 26 × 38 in frame (a 24x36) topping out at "94 in", "2 in" under an 8 ft ceiling and "14 in" under a 9 ft one; the mirror paragraph the 57 in centre and 8 in above furniture; the artwork paragraph a 20 × 26 in frame on two D-rings with nails at "67 in", "12 in" apart; the sofa figure is labelled "16x20 frame at true scale above a three-seat sofa" with the caption "How high to hang pictures over a sofa: the frame's bottom edge 8 in above the back."; and a link reads "Gallery wall planner" with `href="/gallery-wall-planner"`

### Requirement: The questions answer in the server HTML

The page SHALL hold five questions with their answers in the server HTML, the first open, none repeating G1's or F2's hanging question, then a source line naming the sources for the 57 in centre line, the 8 to 10 in gap and the ceilings, with the check month from `HANGING_CHECK`.

#### Scenario: The questions and the source line

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the questions are "How high to hang art?", "How high to hang a picture above a couch?", "How high to hang a mirror?", "How high to hang a painting?" and "What does eye level mean here?" in that order with the first open; none is "How high should a gallery wall hang?" or "How high should I hang a frame?"; the mirror answer says a 30 in tall mirror on an open wall runs from 42 to 72 in; and the source line names Framebridge, Apartment Therapy, Abrams Artists, DG Floors and Bob Vila and ends "Last checked December 2026."

### Requirement: The page links only to live pages

Related tools SHALL list F2 under Frames, then the live Gallery wall pages other than G3 under Gallery wall, grouped by hub in header order. The link to `/frame-sizes-on-wall` in the steps and to `/gallery-wall-planner` in the common cases SHALL always appear; a link to G4 SHALL appear only while G4 is live.

#### Scenario: F1 to F7, P1, P2, G1, G2 and G3 are live

- **WHEN** `/how-high-to-hang-pictures` is requested while only F1 to F7, P1, P2, G1, G2, G3, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/frame-sizes-on-wall`, then "Gallery wall" with three cards linking to `/gallery-wall-planner`, `/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2 and G1 to G4 are live

- **WHEN** `/how-high-to-hang-pictures` is requested while only F1 to F7, P1, P2, G1 to G4, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/frame-sizes-on-wall`, then "Gallery wall" with four cards linking to `/gallery-wall-planner`, `/gallery-wall-ideas`, `/guides/how-to-make-a-gallery-wall` and `/extensions/gallery-wall-layout-generator` in that order; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL carry the SEO guide's title, description and canonical, the nine social tags with its own 1200 × 630 image, breadcrumbs Home › Gallery wall › How high to hang pictures with "Gallery wall" linking to `/gallery-wall-planner`, one `BreadcrumbList` matching them, and an updated line. No two images on the page SHALL share a label.

#### Scenario: Head values in the server HTML

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the title is "How High to Hang Pictures: Height Calculator | Frame Sizes", the description "Hang pictures with the center 57 inches from the floor. Enter the frame height and hook drop to get the exact nail height, also above a couch.", the canonical `https://framesizes.app/how-high-to-hang-pictures`, `og:image:alt` "16x20 frame at true scale on a wall, its centre 57 inches from the floor", and every `role="img"` label on the page is different

#### Scenario: Breadcrumbs and structured data

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** the breadcrumbs read Home › Gallery wall › How high to hang pictures, there is one three-item `BreadcrumbList` with the same names, there is no `FAQPage` or `HowTo`, and the header's "Gallery wall" link has `aria-current="page"`

### Requirement: The side pills wrap on a phone

Below 60 rem, where the drawing sits in a narrow column or fills a phone, the measuring pill while it reads "Centre", and the "Top" and "Bottom" pills, SHALL show the word above the length on two lines, with a space kept between them in the text; the nail, "8 in", "apart" and "8 ft ceiling" pills SHALL stay on one line. At 60 rem and wider every pill SHALL be one line. Below 60 rem the drawing SHALL show 100 in of wall unless a pill needs more, and the "57 in centre line" label SHALL be hidden while the dashed line and the caption stay.

#### Scenario: The default frame in cm on a phone

- **WHEN** the default frame is shown in cm at 390 × 844
- **THEN** the measuring pill reads "Centre" above "144.8 cm", "Top" and "Bottom" are two lines, every pill lies wholly inside the stage, the pill sits left of the measuring line, and the drawing still shows 100 in of wall

#### Scenario: The centre-line label on a phone

- **WHEN** the default frame is shown at 390 × 844
- **THEN** the dashed 57 in line is drawn, the "57 in centre line" label is not displayed, and the caption names the dashed line

#### Scenario: The default frame on a tablet

- **WHEN** the default frame is shown at 768 × 1024 and at 820 × 1180, in inches and in cm
- **THEN** the fields and the drawing sit side by side, the drawing shows 100 in of wall, "Centre", "Top" and "Bottom" are two lines each, every pill lies wholly inside the stage, no two of the frame's pills overlap, and no centre-line label, lamp or plant is drawn

#### Scenario: Two D-rings above the sofa on a tablet

- **WHEN** a 20 in tall, 16 in wide frame on two D-rings, 2 in drop and 2 in inset, hangs above the 34 in sofa at 820 × 1180
- **THEN** the pills read "60 in", "Top 62 in", "Bottom 42 in", "8 in" and "12 in apart", every pill lies wholly inside the stage, and no two pills overlap

### Requirement: The drawing shows more wall only when a pill needs it

The measuring pill SHALL sit left of its line; with no room there it SHALL sit right of it, over the frame, unless a nail lies under it. When the "Top" and "Bottom" pills cannot fit right of the frame, or the measuring pill fits on neither side, the drawing SHALL show just enough more wall, centred on the frame and at true scale, with the stage's size and its floor line kept; otherwise the wall shown SHALL stay as approved.

#### Scenario: A 24x36 landscape frame on a phone

- **WHEN** the frame is 24 in tall and 36 in wide with no drop, at 390 × 844, in inches and in cm
- **THEN** "Centre 57 in" (or "Centre 144.8 cm"), "Top 69 in" and "Bottom 45 in" lie wholly inside the stage and no two pills overlap

#### Scenario: A 96 in wide frame on two D-rings on a phone

- **WHEN** the frame is 24 in tall and 96 in wide on two D-rings, drop 2, inset 4, at 390 × 844
- **THEN** the drawing shows more than 100 in of wall, the stage keeps its height, the floor line stays at the stage's bottom, no lamp or plant is drawn, both nails, the measuring line, "67 in", "Top 69 in", "Bottom 45 in" and "88 in apart" lie wholly inside the stage, and no two pills overlap

#### Scenario: A 160 in wide frame on the desktop

- **WHEN** the frame is 24 in tall and 160 in wide with no drop, at 1280 × 800
- **THEN** the drawing shows more than 168 in of wall, "Centre 57 in", "Top 69 in", "Bottom 45 in" and "57 in centre line" are one line each, lie wholly inside the stage, and no two pills overlap

### Requirement: Only the desktop drawing has the lamp and the plant

At 60 rem and wider the drawing SHALL have the lamp and the plant at the edges of the wall it shows, which move out when the wall widens. Below 60 rem, on a phone or a tablet, it SHALL have neither.

#### Scenario: The lamp and plant on a widened desktop wall

- **WHEN** the frame is 24 in tall and 160 in wide at 1280 × 800
- **THEN** the lamp stands 16 in in from the shown wall's left edge and the plant 16 in in from its right edge

### Requirement: No pill leaves the stage

No pill SHALL extend past the stage: a pill that would SHALL move down or up just enough, still beside its edge. The "Top" and "Bottom" pills SHALL move apart when they would touch, and so SHALL the measuring pill and the "8 in" pill, each pair still inside the stage; no two of the frame's pills SHALL overlap, except the "N in apart" pill in the case below. The "57 in centre line" label, pinned to the stage's edge, SHALL hide while one of the frame's pills would cover its words; the dashed line and the caption stay. The "N in apart" pill of two D-rings SHALL hang just under the D-rings' line; where it would meet the measuring pill, "Top", "Bottom" or "8 in", it SHALL move down just past that pill, and then stay inside the stage, even where no room is left below it and it touches that pill again; no other pill SHALL move for it.

#### Scenario: A frame near the ceiling

- **WHEN** the frame is 76 in tall on an open wall under the 8 ft ceiling, at 390 × 844 and at 1280 × 800
- **THEN** "Top 95 in" lies wholly inside the stage, below its top edge, and "Bottom 19 in" and "Centre 57 in" lie wholly inside it too, with no two pills overlapping

#### Scenario: A small frame above the sofa on a phone

- **WHEN** a 6 in tall, 4 in wide frame hangs above the 34 in sofa at 390 × 844
- **THEN** "Centre 45 in", "Top 48 in", "Bottom 42 in" and "8 in" lie wholly inside the stage and no two pills overlap

#### Scenario: A short frame right under the ceiling

- **WHEN** an 8 in tall frame hangs above 80 in furniture under the 8 ft ceiling at 390 × 844
- **THEN** "Top 96 in" and "Bottom 88 in" lie wholly inside the stage, below its top edge, and no two pills overlap

#### Scenario: An 11x14 frame on two D-rings on a phone

- **WHEN** a 14 in tall, 11 in wide frame on two D-rings, 2 in drop and 2 in inset, hangs on an open wall at 390 × 844, in inches and in cm
- **THEN** the pills read "62 in", "Top 64 in", "Bottom 50 in" and "7 in apart" ("17.8 cm apart" in cm), "7 in apart" lies below "Bottom 50 in", every pill lies wholly inside the stage, and no two pills overlap

#### Scenario: An 8x10 frame on two D-rings

- **WHEN** a 10 in tall, 8 in wide frame on two D-rings, 1 in drop and 1 in inset, hangs on an open wall at 390 × 844 and at 1280 × 800
- **THEN** the pills read "61 in", "Top 62 in", "Bottom 52 in" and "6 in apart", every pill lies wholly inside the stage, and no two pills overlap

#### Scenario: A small frame on two D-rings above the sofa

- **WHEN** a 4 in tall, 6 in wide frame on two D-rings, 1 in drop and 1 in inset, hangs above the 34 in sofa at 390 × 844
- **THEN** the pills read "45 in", "Top 46 in", "Bottom 42 in", "8 in" and "4 in apart", "4 in apart" lies below "8 in", every pill lies wholly inside the stage, and no two pills overlap

#### Scenario: Top on the centre-line label

- **WHEN** a frame typed as 27.9 cm tall and 35.6 cm wide (11 × 14 in) hangs on an open wall with no drop at 1024 × 800
- **THEN** "Top 158.7 cm" is shown, the centre-line label is not, the dashed line is drawn, and the caption names it

#### Scenario: Top clear of the centre-line label

- **WHEN** the default frame is shown at 1280 × 800
- **THEN** the "57 in centre line" label is shown
