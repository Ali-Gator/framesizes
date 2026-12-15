# Spec Delta

## ADDED Requirements

### Requirement: The art print list groups standard art print sizes by shape

The engine SHALL list the art print sizes, upright, in eight groups by shape, each group with a label and a short use. A size another list already holds SHALL have that list's width and height, and the frame catalog, the photo print chart, the poster size chart and the poster boards SHALL NOT change.

#### Scenario: The art print list

- **WHEN** the art print sizes are read
- **THEN** they are, in order: 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36 in the 2:3 group; 6x8, 9x12, 12x16, 18x24 and 30x40 in the 3:4 group; 4x5, 8x10, 16x20 and 24x30 in the 4:5 group; 11x14 and 22x28 in the 11:14 group; 5x7, 10x14 and 20x28 in the 5:7 group; A5, A4, A3, A2 and A1 in the ISO A group; 8x8, 10x10, 12x12, 16x16 and 20x20 in the square group; 8.5x11 and 11x17 in the US paper group

#### Scenario: The art print groups

- **WHEN** the art print groups are read
- **THEN** they are, in order, labelled "2:3", "3:4", "4:5", "11:14", "5:7", "ISO A", "Square" and "US paper", with the uses "Camera photos and most printable art", "Phone photos and digital paintings", "Portraits and the classic 8x10", "Mid-size portrait and art prints", "Cards and small art prints", "Metric paper sizes, A5 to A1", "Square art and square photos" and "Letter and tabloid from a home or office printer"

#### Scenario: The art print uses are their own

- **WHEN** the art print group uses are compared with the frame catalog's, the photo print chart's, the poster frame picker's, the poster size chart's and the poster boards' use lines
- **THEN** none of the group uses appears in any of those lists

#### Scenario: Art print sizes held elsewhere have one value

- **WHEN** 4x6, 12x18, 20x30, 24x36, 12x16, 18x24, 8x10, 16x20, 11x14, 5x7, the five square sizes, 8.5x11 and 11x17 are looked up in the frame catalog, 16x24 in the photo print chart, 24x30 and 30x40 in the poster size chart, 22x28 in the poster boards, and A4, A3, A2 and A1 among the A-series sizes the engine holds
- **THEN** each is found at the same width and height as in the art print list

#### Scenario: The art print sizes no other list holds

- **WHEN** 8x12, 6x8, 9x12, 4x5, 10x14, 20x28 and A5 are written in the inch and centimetre forms
- **THEN** the results are `8 × 12 in` and `20.3 × 30.5 cm`, `6 × 8 in` and `15.2 × 20.3 cm`, `9 × 12 in` and `22.9 × 30.5 cm`, `4 × 5 in` and `10.2 × 12.7 cm`, `10 × 14 in` and `25.4 × 35.6 cm`, `20 × 28 in` and `50.8 × 71.1 cm`, and A5 is 148 by 210 millimetres, written `14.8 × 21 cm`; none of the seven is a frame catalog size

#### Scenario: The other lists do not change with the art print list

- **WHEN** the frame catalog, the photo print chart, the poster frame picker's sizes, the poster size chart and the poster boards are read after the art print list is added
- **THEN** they still hold nineteen, fifteen, ten, sixteen and eight sizes, each with the same id, width and height in the same order

### Requirement: The art print list says when and against what it was checked

The engine SHALL expose the date the art print sizes were last checked and the art print sellers they were checked against, so a page can show both.

#### Scenario: The art print check record

- **WHEN** the art print check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named art print sellers with a URL

### Requirement: An artwork gets the art print sizes that fit it without cropping

For an artwork given as a width and a height in any one unit, the engine SHALL turn every art print size to it, landscape when the artwork is wider than it is tall and upright otherwise, give each turned size's cut by the rule a mockup size uses, and name the sizes that cut at most 0.5% as fitting without cropping, smallest first, ties in the list's order.

#### Scenario: A 2:3 artwork

- **WHEN** the fitting sizes are asked for a 2000 by 3000 artwork
- **THEN** they are 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36, upright, each cutting nothing

#### Scenario: A landscape 3:2 artwork

- **WHEN** the fitting sizes are asked for a 6000 by 4000 artwork
- **THEN** they are the 2:3 sizes turned to landscape: 6 by 4, 12 by 8, 18 by 12, 24 by 16, 30 by 20 and 36 by 24 inches

#### Scenario: A 3:4, a 4:5 and a square artwork

- **WHEN** the fitting sizes are asked for a 3000 by 4000, a 2400 by 3000 and a 3000 by 3000 artwork
- **THEN** they are 6x8, 9x12, 12x16, 18x24 and 30x40 for the first; 4x5, 8x10, 16x20 and 24x30 for the second; and 8x8, 10x10, 12x12, 16x16 and 20x20 for the square one

#### Scenario: An A4 file fits every A size

- **WHEN** the fitting sizes are asked for a 2480 by 3508 artwork
- **THEN** they are A5, A4, A3, A2 and A1, and A5 cuts 0.3%, to one decimal

#### Scenario: The edge of fitting

- **WHEN** the fitting sizes are asked for a 1000 by 1494 artwork, and then for a 1000 by 1490 artwork
- **THEN** 4x6 cuts 0.4% of the first and fits it, and cuts 0.7% of the second and does not fit it, each to one decimal

### Requirement: An artwork gets the art print sizes that come close

For an artwork, the engine SHALL name the turned art print sizes that cut more than 0.5% and at most 3% as close, each with its cut, smallest first, ties in the list's order.

#### Scenario: Close sizes for common shapes

- **WHEN** the close sizes are asked for a 2000 by 3000, a 2400 by 3000, a 3000 by 4000 and a 2480 by 3508 artwork
- **THEN** 11x17 is close to the first, cutting 2.9%; 11x14 and 22x28 to the second, cutting 1.8%; 8.5x11 to the third, cutting 2.9%; 5x7, 10x14 and 20x28 to the fourth, cutting 1.0%; each to one decimal

#### Scenario: Past close

- **WHEN** the close sizes are asked for a 2400 by 3000 artwork
- **THEN** 8.5x11, which cuts 3.4% of it, is not among them

#### Scenario: Close sizes from several shapes, smallest first

- **WHEN** the close sizes are asked for a 2550 by 3300 artwork
- **THEN** they are 6x8, 9x12, 11x14, 12x16, 18x24, 22x28 and 30x40, in that order, 11x14 and 22x28 cutting 1.7% and the others 2.9%, each to one decimal

#### Scenario: A 1000 by 1490 artwork

- **WHEN** the close sizes are asked for a 1000 by 1490 artwork
- **THEN** 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36 are close, each cutting 0.7% to one decimal

### Requirement: An artwork that nothing fits gets the sizes that cut least

When no turned art print size fits an artwork or comes close, the engine SHALL name the sizes whose cut is within one percentage point of the least cut, each with its cut, least cut first, ties smallest first; when a size fits or comes close, it SHALL name none.

#### Scenario: A 16:9 artwork

- **WHEN** the sizes that cut least are asked for a 1080 by 1920 artwork
- **THEN** no size fits or comes close, and 11x17 is named, cutting 13.1% to one decimal

#### Scenario: A 1:2 artwork

- **WHEN** the sizes that cut least are asked for a 1000 by 2000 artwork
- **THEN** 11x17 is named, cutting 22.7% to one decimal

#### Scenario: Least-cut sizes, least cut first

- **WHEN** the sizes that cut least are asked for a 1000 by 5000 artwork
- **THEN** they are 11x17, cutting 69.1%, then 4x6, 8x12, 12x18, 16x24, 20x30 and 24x36, each cutting 70.0%, to one decimal

#### Scenario: An artwork with a fit

- **WHEN** the sizes that cut least are asked for a 2000 by 3000 artwork
- **THEN** none is named

### Requirement: An artwork's ratio has a name

For an artwork, the engine SHALL name its width-to-height ratio, width first, in the lowest whole numbers when both sides have at most two decimals (scaled to whole numbers) and neither reduced term is more than 30, and otherwise as the short side 1 and the long side to two decimals with a trailing zero dropped.

#### Scenario: Whole-number ratios

- **WHEN** the ratio is named for 2000 by 3000, 6000 by 4000, 1920 by 1080, 3024 by 4032, 2550 by 3300, 3000 by 3000, 8.5 by 11 and 4.5 by 6
- **THEN** the names are `2:3`, `3:2`, `16:9`, `3:4`, `17:22`, `1:1`, `17:22` and `3:4`

#### Scenario: Ratios written with decimals

- **WHEN** the ratio is named for 2480 by 3508, 3508 by 2480, 1000 by 1494, 1000 by 1403 and 8.267 by 11.693
- **THEN** the names are `1:1.41`, `1.41:1`, `1:1.49`, `1:1.4` and `1:1.41`

### Requirement: An art print size names the frames that match it

For an art print size in either orientation, the engine SHALL name the ready-made frame of exactly its size, turned like it, or none, and the standard frames that hold it with a mat and, when there are none, the frame a 2 inch mat needs, as the poster frame picker gives them for that size. A ready-made frame is a frame catalog size, the A4 or A3 frame, or the A2 or A1 frame.

#### Scenario: A size with no ready-made frame of its own

- **WHEN** the frames are asked for 8x12
- **THEN** it has no frame of its own size, and the frames with a mat are 11x14 with 1¾ in borders at the sides and 1¼ in at the top and bottom, 11x17 sold with a pre-cut mat for it, 12x16 with 2¼ in on every side, and 12x18 with 2¼ in at the sides and 3¼ in at the top and bottom

#### Scenario: A size with its own frame

- **WHEN** the frames are asked for 12x18, and for 12x18 turned to 18 by 12 inches
- **THEN** its own frame is 12x18 and the frames with a mat are 16x20 and 18x24; turned, its own frame is 18x12

#### Scenario: A-series sizes

- **WHEN** the frames are asked for A4, A2 and A5
- **THEN** A4's own frame is the A4 frame, A2's is the A2 frame, and A5 has none, with 8x10, 8.5x11 and 11x14 as its frames with a mat

#### Scenario: Large sizes with no standard frame

- **WHEN** the frames are asked for 24x30 and 30x40
- **THEN** neither has a frame of its own size or a standard frame with a mat, and the frames a 2 inch mat needs are 27.5 by 33.5 inches and 33.5 by 43.5 inches

#### Scenario: The frames with a mat follow the poster frame picker

- **WHEN** the frames with a mat are asked for every art print size, upright and turned
- **THEN** each list holds the same frames, borders and pre-cut marks, in the same order, as the poster frame picker gives for that size

### Requirement: An artwork that is not a usable size gets no art print answer

The engine SHALL give no fitting, close or least-cut sizes and no ratio name for an artwork whose width or height is not a positive finite number, or whose long side is more than 10 times its short side, and no frames for a size that is not positive.

#### Scenario: Not a positive size

- **WHEN** fitting sizes and a ratio name are asked for a 0 by 3000 artwork, a 2000 by NaN artwork, a −2 by 3 artwork and a 2 by Infinity artwork
- **THEN** none of them gets an answer

#### Scenario: Too long and thin

- **WHEN** fitting sizes are asked for a 1 by 11 artwork, and then for a 1 by 10 artwork
- **THEN** the first gets no answer, and the second gets an answer in which no size fits or comes close
