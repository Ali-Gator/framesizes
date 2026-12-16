# gallery-wall-guide Specification

## Purpose

The G4 page, "How to Make a Gallery Wall" (`/guides/how-to-make-a-gallery-wall`), in the Gallery wall hub: the site's first guide. It gives the seven steps of making and hanging a gallery wall with their numbers, and in step 3 a mini planner where the visitor tries the planner's five layouts above an 84 in sofa or on an open wall and reads each group's size, height and share of the sofa.

## Requirements

### Requirement: The page follows the guide outline

The page SHALL hold, in order: breadcrumbs, the `h1`, the byline, the answer paragraph, seven numbered step sections, the questions with their follow-up line, and "Related tools", all in the server HTML. The mini planner SHALL sit inside step 3, after its paragraph.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the HTML has one `h1`, "How to Make a Gallery Wall"; its `h2`s in order are "Pick the wall and measure it", "Choose the frames", "Plan the layout", "Set the spacing", "Make paper templates", "Find the height", "Hang it straight", "Questions about how to create a gallery wall" and "Related tools", each step `h2` preceded by its number 1 to 7 hidden from assistive technology; the step sections have the ids `step-1` to `step-7`; the mini planner's title "Try a layout before you buy" is an `h3` inside `step-3`; and no "steps at a glance" list is present

### Requirement: The answer paragraph names the head keyword with numbers

The paragraph under the byline SHALL say what a gallery wall is, contain "how to make a gallery wall", and give the two-thirds rule over an 84 in sofa, the 2 to 3 in gap, the 57 in centre line and the 8 to 10 in above furniture. On a phone the breadcrumbs, `h1`, byline and answer SHALL show without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the paragraph after the byline starts "A gallery wall is a group of framed pictures hung together as one piece.", contains "how to make a gallery wall", and names 56 in, an 84 in sofa, 2 to 3 in between frames, a centre 57 in from the floor on an open wall and a bottom 8 to 10 in above the furniture, each length in both units

#### Scenario: The first screen on a phone

- **WHEN** the page is opened at 390 × 844
- **THEN** the breadcrumbs, the `h1`, the byline and the answer paragraph are inside the first screen

### Requirement: The byline names the site and the page's date

Under the `h1` the page SHALL show "By Frame Sizes · Updated <date>", "Frame Sizes" linking to `/about`, the date in a `time` element as in seo-base's updated line. It SHALL be the page's only "Updated" date.

#### Scenario: The byline in the server HTML

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the element after the `h1` reads "By Frame Sizes · Updated" and G4's content date as "Month D, YYYY"; "Frame Sizes" links to `/about`; "Updated" and the `time` share one element whose text starts with "Updated"; and `main` holds no other `time` element

### Requirement: Each step gives its rule with its numbers

Each step SHALL state its rule once, with its lengths in both units and the engine's values: the two-thirds, half and three-quarters of the 84 in sofa; the outside sizes of an 8x10 and an 18x24 with a 1 in moulding; the default layout's widths at a 2 in and a 3 in gap; the 57 in centre line, 8 to 10 in above furniture and the 42 in bottom over a 34 in sofa back. Frame sizes named in a step SHALL link to `/`.

#### Scenario: The steps' numbers

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** step 1 names 56 in (two-thirds), 42 in (half) and 63 in (three-quarters) of an 84 in sofa; step 2 links "frame size chart" to `/` and says an 8x10 is 10 × 12 in and an 18x24 is 20 × 26 in outside with a 1 in moulding; step 4 says one 18x24 with two 8x10s on each side is 44 in wide with a 2 in gap and 46 in with a 3 in gap; step 5 says to cut paper to each frame's outside size and mark the hook; step 6 names 57 in, 8 to 10 in and a bottom at 42 in over a 34 in sofa back and links "how high to hang pictures" to `/how-high-to-hang-pictures`; step 7 starts with the biggest or middle frame and checks it with a level; every length appears in inches and in cm

#### Scenario: Links from the steps

- **WHEN** the steps' links are collected
- **THEN** each "8x10", "8x10s" and "18x24" link in a step points to `/`; step 3 links "gallery wall planner" to `/gallery-wall-planner` and "gallery wall ideas" to `/gallery-wall-ideas`; and step 7 links "planner" to `/gallery-wall-planner`

### Requirement: Each step's picture shows what the hands do

Steps 1, 2, 4, 5, 6 and 7 SHALL each have one drawing in a figure with a caption. Each drawing SHALL be one image whose label says what the hands do, names no length, and differs from every other image's label on the page. Step 3's picture is the mini planner.

#### Scenario: The step pictures' labels

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the step drawings are labelled, in order, "Measuring the sofa and the wall with a tape measure", "Holding an 8x10 and an 18x24 frame side by side to compare their outside sizes", "Checking the gaps between the frames with a ruler", "Taping paper templates to the wall above the sofa", "Measuring up from the floor to the bottom of the group" and "Checking the big frame with a level while the paper templates stay up around it"; step 1's caption contains "How to build a gallery wall" and step 7's "How to hang a gallery wall"; and no two `role="img"` labels on the page are equal

#### Scenario: What the step drawings show

- **WHEN** the step drawings are rendered
- **THEN** step 1 draws the 144 in wall and the 84 in sofa with a tape on each and a 56 in box; step 5 draws the default layout as paper templates with tape and a hook mark on each; step 6 draws a tape from the floor to the group's bottom at 42 in, 8 in above the sofa's back, and the dashed 57 in line; step 7 draws the 18x24 framed with a level on its top and the other four still paper

### Requirement: The mini planner opens on One big, two on each side above the sofa

The server HTML SHALL render the mini planner with One big, two on each side, Above an 84 in sofa and a 3 in gap picked, and its drawing and readout for that state.

#### Scenario: The mini planner in the server HTML

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested with no query
- **THEN** "One big, two on each side" is the checked layout, "Above an 84 in sofa" and "3 in" are the picked options; the drawing is labelled "One big, two on each side, 46 in wide and 27 in high, 8 in above an 84 in sofa"; the readout heading is "One big, two on each side, 3 in gaps", its fit line "46 in wide, about 55% of the sofa", its rows Frames "18x24 + 4 × 8x10", Group "46 × 27 in", Above the sofa "8 in", Bottom edge "42 in from the floor" and Top edge "69 in from the floor", and its note "Two-thirds of this sofa is 56 in. For a wider group, use bigger frames in the planner."

### Requirement: The visitor picks a layout, a spot and a gap

The mini planner SHALL offer the planner's five templates as radio cards with small pictures ("1 · Layout"), the spot as "Above an 84 in sofa" or "Open wall" ("2 · Where"), and the gap as 2 in or 3 in ("3 · Gap between frames"). Each pick SHALL redraw the group and update the readout, which is announced politely.

#### Scenario: The picks' labels

- **WHEN** the mini planner is rendered
- **THEN** the layout cards read "Row of three", "Grid of four", "Grid of nine", "One big, two on each side" and "Two rows" in that order, each with a picture hidden from assistive technology; the Where options read "Above an 84 in sofa" and "Open wall"; the gap options read "2 in" and "3 in"; and the readout region is `aria-live="polite"`

#### Scenario: Two rows on an open wall with a 2 in gap

- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in"
- **THEN** the readout heading is "Two rows, 2 in gaps", its fit line "Centre 57 in from the floor", its rows Frames "11x14, 16x20, 11x14 over 3 × 10x8", Group "48 × 34 in", Bottom edge "40 in from the floor" and Top edge "74 in from the floor" with no "Above the sofa" row, its note "On an open wall the group is centred across the wall.", and the drawing has no sofa

#### Scenario: The gap changes the width

- **WHEN** the visitor picks "2 in" in the default state
- **THEN** the fit line reads "44 in wide, about 52% of the sofa" and Group reads "44 × 26 in"

### Requirement: The group is drawn at true scale in the room

The mini planner SHALL draw the 144 × 96 in wall at one scale with the drawn room (lamp, plant, baseboard, floor) and, above the sofa, the 84 in sofa with its back at 34 in. The group's frames SHALL be drawn at their outside sizes at the engine's positions, with marks for the group's width and height and, above the sofa, the 8 in gap and the bottom's height, or on an open wall the dashed 57 in centre line.

#### Scenario: The default drawing

- **WHEN** the mini planner shows its default state
- **THEN** an 18x24 drawn 20 × 26 in sits centred over the 84 in sofa between two columns of two 8x10s drawn 10 × 12 in, 3 in apart, the group's bottom 42 in from the floor; marks read "46 in", "27 in", "8 in" and "42 in"

#### Scenario: The open wall drawing

- **WHEN** the visitor picks "Open wall"
- **THEN** the sofa is gone, the lamp and plant stay, a dashed line is drawn 57 in from the floor through the group's centre, and a mark reads "57 in"

### Requirement: A layout under half the sofa says so

Above the sofa, when the group is narrower than half the sofa, the fit line SHALL say it is under half and looks small, with no error styling, and the layout SHALL stay drawn.

#### Scenario: Grid of four over the sofa

- **WHEN** the visitor picks "Grid of four" above the sofa with a 3 in gap
- **THEN** the fit line reads "29 in wide, about 35% of the sofa: under half, so it looks small here." and the group is drawn

#### Scenario: A layout at half or more

- **WHEN** the visitor picks "Row of three" above the sofa with a 2 in gap
- **THEN** the fit line reads "43 in wide, about 51% of the sofa" with no "under half" text

### Requirement: The planner link opens the planner's start

Under the readout the mini planner SHALL show "Open in the planner", a plain link to `/gallery-wall-planner` with no query, and the hint "Move frames, change sizes, try a photo of your own wall and get the nail marks."

#### Scenario: The planner link

- **WHEN** the visitor has picked "Two rows", "Open wall" and "2 in"
- **THEN** "Open in the planner" links to `/gallery-wall-planner` exactly, with no query and no hash

### Requirement: The picks are kept in the page's address

Each pick SHALL write `layout`, `spot` and `gap` to the page's query without adding a history entry, setting or deleting only those three keys: every other key SHALL stay as it was, in its place, with the picks after it. The mini planner SHALL read them on load. With no query it SHALL show the default; an unknown value SHALL fall back to the default for that pick only. The canonical SHALL carry no query.

#### Scenario: A pick writes the query

- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in"
- **THEN** the address reads `/guides/how-to-make-a-gallery-wall?layout=two-rows&spot=open&gap=2` and the history length has not grown

#### Scenario: A pick keeps another key

- **GIVEN** the page is open at `/guides/how-to-make-a-gallery-wall?utm_source=news`
- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in"
- **THEN** the address reads `/guides/how-to-make-a-gallery-wall?utm_source=news&layout=two-rows&spot=open&gap=2`

#### Scenario: Back from the planner

- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in", follows "Open in the planner", then goes back
- **THEN** the mini planner shows Two rows on an open wall with a 2 in gap

#### Scenario: An unknown value

- **WHEN** the page is opened at `?layout=spiral&spot=open&gap=2`
- **THEN** "One big, two on each side" is checked and "Open wall" and "2 in" are picked

#### Scenario: The canonical with picks in the query

- **WHEN** `/guides/how-to-make-a-gallery-wall?layout=two-rows&spot=open&gap=2` is requested
- **THEN** the canonical is `https://framesizes.app/guides/how-to-make-a-gallery-wall`

### Requirement: Lengths follow the unit

Every length on the page and in the mini planner SHALL be present in inches and in cm in the HTML, the site's unit switch showing one. Cm SHALL be inches × 2.54 to one decimal with a trailing .0 dropped. The mini planner's drawing label SHALL name lengths in the unit shown.

#### Scenario: The default in cm

- **WHEN** the unit is cm and the mini planner shows its default state
- **THEN** the Where option reads "Above a 213.4 cm sofa", the gap options "5.1 cm" and "7.6 cm", the fit line "116.8 cm wide, about 55% of the sofa", Group "116.8 × 68.6 cm", Above the sofa "20.3 cm", Bottom edge "106.7 cm from the floor", Top edge "175.3 cm from the floor", the note names "142.2 cm", the drawing's label "One big, two on each side, 116.8 cm wide and 68.6 cm high, 20.3 cm above a 213.4 cm sofa", and the foot line "Frames drawn at their outside size, with a 2.5 cm moulding, on a 365.8 × 243.8 cm (12 × 8 ft) wall."

#### Scenario: A whole number of cm

- **WHEN** the unit is cm and step 1 is read
- **THEN** three-quarters of the sofa reads "160 cm", not "160.0 cm"

### Requirement: The mini planner fits a phone

On a phone the mini planner SHALL lay its controls, drawing and readout in one column inside the page's column, the five layout cards wrapping, with no sideways scroll of the page. On a desktop the readout SHALL sit beside the drawing.

#### Scenario: At 390 × 844

- **WHEN** the page is opened at 390 × 844 and scrolled to step 3
- **THEN** the five layout cards wrap onto two rows, the Where and gap options stack, the drawing and readout stack in one column, and the page has no horizontal scroll

#### Scenario: At 1280 × 800

- **WHEN** the page is opened at 1280 × 800
- **THEN** the readout sits to the right of the drawing and the Where and gap options sit side by side

### Requirement: The questions answer in the server HTML

The page SHALL hold four questions with their answers in the server HTML, the first open, none repeating a question of G1, G2, G3 or F2, then one line that sends size, nails and spacing to the planner and room layouts to the ideas page.

#### Scenario: The questions and the follow-up line

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the questions are "What is a gallery wall?", "How many frames do I need for a gallery wall?", "Where do I start hanging a gallery wall?" and "Can I make a DIY gallery wall without nails?" in that order with the first open; the frames answer names the planner's five layouts with three to nine frames and links "planner" to `/gallery-wall-planner` and "8x10s" to `/`; and the line after them links "gallery wall planner" to `/gallery-wall-planner` and "gallery wall ideas" to `/gallery-wall-ideas`

### Requirement: The page links only to live pages

Related tools SHALL list F1 under Frames, then the live Gallery wall pages other than G4 under Gallery wall, grouped by hub in header order.

#### Scenario: F1 to F7, P1, P2 and G1 to G4 are live

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested while only F1 to F7, P1, P2, G1 to G4, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with four cards linking to `/gallery-wall-planner`, `/gallery-wall-ideas`, `/how-high-to-hang-pictures` and `/extensions/gallery-wall-layout-generator` in that order; and no `href` on the page starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL carry the SEO guide's title, description and canonical, the nine social tags with its own 1200 × 630 image, the article tags and `Article` data of seo-base's guide requirement, and breadcrumbs Home › Gallery wall › How to make a gallery wall with "Gallery wall" linking to `/gallery-wall-planner` and one `BreadcrumbList` matching them.

#### Scenario: Head values in the server HTML

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the title is "How to Make a Gallery Wall, Step by Step | Frame Sizes"; the description is "How to make and hang a gallery wall, step by step: choose the frames, plan the layout, set the spacing and hang it straight. Try it in the planner."; the canonical is `https://framesizes.app/guides/how-to-make-a-gallery-wall`; `og:type` is "article"; `og:image` is under `/guides/how-to-make-a-gallery-wall/opengraph-image` with the alt "One 18x24 and four 8x10 frames at true scale above a sofa"; and that image answers 200 as a 1200 × 630 PNG under 300 KB

#### Scenario: Breadcrumbs and structured data

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** the breadcrumbs read Home › Gallery wall › How to make a gallery wall, "Gallery wall" linking to `/gallery-wall-planner`; the page holds one three-item `BreadcrumbList` and one `Article`, and no `FAQPage` or `HowTo`; and the header's "Gallery wall" link carries `aria-current="page"`

### Requirement: The drawings' marks keep clear of each other

Every drawing on the page, the mini planner's and each step's, SHALL place its marks so that, in either unit and at a page width of 358 px or more, no pill or label meets another, none leaves its drawing, and none covers a frame's moulding, a paper template's edge, a hook mark or the level. A height pill SHALL sit beside its line, outside the group. Step 4's gap pills SHALL sit outside the group. Step 5's "Hook mark" SHALL sit above the group with a line down to the big paper's hook. A drawing under 480 px wide SHALL leave out the centre line's label; the floor pill and step 6's caption give the height. The Where and gap options' text SHALL stay inside their buttons.

#### Scenario: Every pick in cm on a 358 px phone

- **WHEN** the page is opened at 358 × 725 in cm and the mini planner is set to each of the five layouts, above the sofa and on an open wall, with each gap
- **THEN** in the mini planner and in every step drawing no two pills or labels meet, none leaves its drawing, none covers a frame's moulding, a paper's edge, a hook mark or the level; the options' text stays inside their buttons; and the mini planner shows no "centre line" label

#### Scenario: Every pick at 390 and 1280 px

- **WHEN** the page is opened at 390 × 844 or at 1280 × 800, in inches and in cm, and the mini planner is set to each layout, spot and gap
- **THEN** the same holds; at 1280 the open wall shows its "57 in centre line" label above the dashed line
