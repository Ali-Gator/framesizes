# Spec Delta

## ADDED Requirements

### Requirement: The canvas list holds standard canvas sizes for prints and painting

The engine SHALL list the canvas sizes, upright, in five groups, each group with a label and a short use. A size another list already holds SHALL have that list's width and height, and the other lists SHALL NOT change.

#### Scenario: The canvas sizes

- **WHEN** the canvas sizes are read
- **THEN** they are, in order: 5x7, 8x10, 9x12, 11x14 and 12x16 in the small group; 16x20, 16x24, 18x24 and 20x24 in the medium group; 20x30, 24x30, 24x36, 30x40, 36x48 and 40x60 in the large group; 8x8, 10x10, 12x12, 16x16, 20x20, 24x24, 30x30 and 36x36 in the square group; 10x20, 12x24 and 12x36 in the panoramic group

#### Scenario: The canvas groups

- **WHEN** the canvas groups are read
- **THEN** they are, in order, labelled "Small", "Medium", "Large", "Square" and "Panoramic", with the uses "Studies, gifts and groups of canvases", "Portraits and one canvas on a small wall", "One canvas above a sofa or a bed", "Square photos, abstracts and sets" and "Skylines, beaches and long narrow walls"

#### Scenario: The canvas uses are their own

- **WHEN** the canvas group uses are compared with the frame catalog's, the photo print chart's, the art print groups', the poster frame picker's, the poster size chart's and the poster boards' use lines
- **THEN** none of the canvas uses appears in any of those lists

#### Scenario: Canvas sizes held elsewhere have one value

- **WHEN** 5x7, 8x10, 11x14, 12x16, 16x20, 18x24, 20x24, 20x30, 24x36, 8x8, 10x10, 12x12, 16x16 and 20x20 are looked up in the frame catalog, 16x24 in the photo print chart, 9x12 in the art print list, and 24x30, 30x40 and 36x48 in the poster size chart
- **THEN** each is found at the same width and height as in the canvas list

#### Scenario: The canvas sizes no other list holds

- **WHEN** 40x60, 24x24, 30x30, 36x36, 10x20, 12x24 and 12x36 are written in the inch and centimetre forms
- **THEN** the results are `40 × 60 in` and `101.6 × 152.4 cm`, `24 × 24 in` and `61 × 61 cm`, `30 × 30 in` and `76.2 × 76.2 cm`, `36 × 36 in` and `91.4 × 91.4 cm`, `10 × 20 in` and `25.4 × 50.8 cm`, `12 × 24 in` and `30.5 × 61 cm`, and `12 × 36 in` and `30.5 × 91.4 cm`; none of the seven is in another list

#### Scenario: The other lists do not change with the canvas list

- **WHEN** the frame catalog, the photo print chart, the art print list, the poster frame picker's sizes, the poster size chart and the poster boards are read after the canvas list is added
- **THEN** they still hold nineteen, fifteen, thirty-two, ten, sixteen and eight sizes

### Requirement: Each canvas size says what it is sold for

Every canvas size SHALL say whether it is sold both as a canvas print and as a blank canvas for painting, or as a print only.

#### Scenario: What each canvas size is sold for

- **WHEN** the canvas sizes are read by what they are sold for
- **THEN** 16x24 is for prints only, and every other size is for both

### Requirement: Six canvas sizes are marked common

The engine SHALL mark six canvas sizes as the most common, each of them sold both as a print and as a blank canvas.

#### Scenario: The common canvas sizes

- **WHEN** the common canvas sizes are read
- **THEN** they are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40, in that order

### Requirement: The canvas list says when and against what it was checked

The engine SHALL expose the date the canvas sizes were last checked and the sellers they were checked against, so a page can show both.

#### Scenario: The canvas check record

- **WHEN** the canvas check record is read
- **THEN** it holds a calendar date that is not in the future, at least two named sellers of canvas prints and at least two named sellers of blank canvas, each with a URL

### Requirement: The French canvas formats run from 0 to 120 in three series

The engine SHALL list the French canvas formats, stored upright, for the numbers 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100 and 120, each in the Figure, Landscape and Marine series, named by number and series letter: `10F`, `10P`, `10M`. At each number the three series SHALL share the long side.

#### Scenario: Sixty formats

- **WHEN** the French formats are read
- **THEN** there are sixty, twenty in each series, in number order, and no two have the same name

#### Scenario: Formats in centimetres

- **WHEN** 0F, 10F, 10P, 10M, 30F, 120F, 120P and 120M are written upright in the centimetre form
- **THEN** the results are `14 × 18 cm`, `46 × 55 cm`, `38 × 55 cm`, `33 × 55 cm`, `73 × 92 cm`, `130 × 195 cm`, `114 × 195 cm` and `97 × 195 cm`

#### Scenario: Every format's size

- **WHEN** the long side and the three short sides of each number are read in centimetres
- **THEN** they are those of this table

| Number | Long side | Figure | Landscape | Marine |
| ------ | --------- | ------ | --------- | ------ |
| 0      | 18        | 14     | 12        | 10     |
| 1      | 22        | 16     | 14        | 12     |
| 2      | 24        | 19     | 16        | 14     |
| 3      | 27        | 22     | 19        | 16     |
| 4      | 33        | 24     | 22        | 19     |
| 5      | 35        | 27     | 24        | 22     |
| 6      | 41        | 33     | 27        | 24     |
| 8      | 46        | 38     | 33        | 27     |
| 10     | 55        | 46     | 38        | 33     |
| 12     | 61        | 50     | 46        | 38     |
| 15     | 65        | 54     | 50        | 46     |
| 20     | 73        | 60     | 54        | 50     |
| 25     | 81        | 65     | 60        | 54     |
| 30     | 92        | 73     | 65        | 60     |
| 40     | 100       | 81     | 73        | 65     |
| 50     | 116       | 89     | 81        | 73     |
| 60     | 130       | 97     | 89        | 81     |
| 80     | 146       | 114    | 97        | 89     |
| 100    | 162       | 130    | 114       | 97     |
| 120    | 195       | 130    | 114       | 97     |

#### Scenario: Every format is whole centimetres

- **WHEN** every French format is written in the centimetre form
- **THEN** both of its sides are whole numbers

#### Scenario: Formats in inches

- **WHEN** 10F, 30F and 120F are written in inches to one decimal
- **THEN** the results are `18.1 × 21.7 in`, `28.7 × 36.2 in` and `51.2 × 76.8 in`

#### Scenario: Figure is the widest

- **WHEN** the three formats of any one number are compared
- **THEN** they have the same long side, and the Figure's short side is longer than the Landscape's, which is longer than the Marine's

### Requirement: Each French series has a use and a usual orientation

The engine SHALL give each French series its English label, its French name, a short use and the way it usually hangs.

#### Scenario: The three series

- **WHEN** the French series are read
- **THEN** they are, in order: "Figure" (Figure), "Portraits; the widest shape at each number", upright; "Landscape" (Paysage), "Landscapes; narrower than Figure", sideways; "Marine" (Marine), "Seascapes; the narrowest of the three", sideways

### Requirement: Canvases come in two depths

The engine SHALL offer two canvas depths, 0.75 and 1.5 inches, each with a short use and the extra length a print needs on each side to wrap it.

#### Scenario: The canvas depths

- **WHEN** the canvas depths are read
- **THEN** they are 0.75 inches, "Slim edge, made to go in a frame", with 1 inch extra on each side, and 1.5 inches, "Deep edge that can hang without a frame", with 2 inches

### Requirement: A wrapped canvas print needs a file larger than its front

For a canvas front and one of the two depths, the engine SHALL give the extra length on each side and the size of the print file, the front plus that extra on all four sides.

#### Scenario: A 16x20 canvas at both depths

- **WHEN** the print file is asked for a 16x20 canvas 0.75 and 1.5 inches deep
- **THEN** the extra is 1 and 2 inches on each side, and the files are 18 by 22 inches and 20 by 24 inches

#### Scenario: The file in pixels

- **WHEN** the file for a 16x20 canvas 1.5 inches deep is converted at 300 DPI
- **THEN** it is 6000 by 7200 pixels

#### Scenario: A canvas on its side

- **WHEN** the print file is asked for a canvas 36 inches wide, 24 tall and 1.5 deep
- **THEN** the file is 40 by 28 inches

#### Scenario: Every canvas size has a file

- **WHEN** the print file is asked for every size in the canvas list, at both depths
- **THEN** every size gets one

### Requirement: A canvas on the wall scene says whether it clears the ceiling

The engine SHALL hang one canvas, unframed and at true scale, beside a wall scene reference by the wall scene's rule, and SHALL say whether its top edge is at or below the 96 inch ceiling. The wall scene and the poster scene SHALL NOT change.

#### Scenario: A 24x36 canvas above the sofa

- **WHEN** an upright 24x36 canvas hangs above the sofa
- **THEN** its bottom edge is 42 inches above the floor, its top edge 78, it is centred on the sofa, and it clears the ceiling

#### Scenario: A canvas too tall above the sofa

- **WHEN** a 40x60 canvas hangs above the sofa upright, and then on its side
- **THEN** upright its top edge would be 102 inches above the floor and it does not clear the ceiling; on its side its top edge is 82 inches and it does

#### Scenario: A canvas that touches the ceiling

- **WHEN** a canvas 24 inches wide and 54 tall hangs above the sofa
- **THEN** its top edge is 96 inches above the floor, and it clears the ceiling

#### Scenario: Which sizes are too tall

- **WHEN** every canvas size and every French format hangs beside each reference, upright and on its side
- **THEN** the only ones that do not clear the ceiling are 40x60, 80F, 80P, 80M, 100F, 100P, 100M, 120F, 120P and 120M, upright, above the sofa

#### Scenario: Beside a person or a door

- **WHEN** every canvas size and every French format hangs beside the person and beside the door, upright and on its side
- **THEN** each has its centre 57 inches above the floor, stays above the floor and does not overlap the person or the door

### Requirement: A canvas too tall upright is shown on its side

For a canvas, the orientation a visitor wants and a wall scene reference, the engine SHALL give the orientation to show and SHALL say whether the canvas is too tall upright there. A canvas too tall upright SHALL be shown on its side, and any other canvas the way the visitor wants it.

#### Scenario: Turned above the sofa

- **WHEN** a 40x60 canvas is wanted upright above the sofa
- **THEN** it is shown on its side with its top edge 82 inches above the floor, and upright is said to be too tall

#### Scenario: Upright again beside the person or the door

- **WHEN** a 40x60 canvas is wanted upright beside the person, and 120F upright beside the door
- **THEN** both are shown upright, and upright is not said to be too tall

#### Scenario: Already on its side

- **WHEN** 80P is wanted on its side above the sofa
- **THEN** it is shown on its side, and upright is said to be too tall

#### Scenario: A canvas that fits either way

- **WHEN** a 24x36 canvas is wanted upright, and then on its side, above the sofa
- **THEN** it is shown upright, and then on its side, and upright is not said to be too tall

#### Scenario: What is shown always clears the ceiling

- **WHEN** every canvas size and every French format is wanted upright and on its side beside each reference
- **THEN** each is shown at or below the 96 inch ceiling

### Requirement: A canvas that is not a positive size or a depth that is not offered gets no answer

The engine SHALL give no print file, no place on the wall and no orientation to show for a canvas whose width or height is not a positive finite number, and no print file for a depth other than the two it offers.

#### Scenario: Not a positive canvas

- **WHEN** a print file, a place on the wall and an orientation to show are asked for a 0 by 20 canvas, a −16 by 20 canvas, a 16 by NaN canvas and a 16 by Infinity canvas
- **THEN** none of them gets an answer

#### Scenario: Not an offered depth

- **WHEN** a print file is asked for a 16x20 canvas with a depth of 0, −1.5, 1, 2.5, NaN and Infinity
- **THEN** none of them gets an answer
