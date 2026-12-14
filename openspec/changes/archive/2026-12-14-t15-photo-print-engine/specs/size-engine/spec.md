# Spec Delta

## ADDED Requirements

### Requirement: The photo print chart lists standard photo print sizes from wallet to 20x30

The engine SHALL list the photo print chart's sizes, upright, each with a short use, in three groups: small prints, enlargements and square prints. A size the frame catalog holds SHALL have the catalog's width and height, and the frame catalog, the poster frame picker's sizes and the poster size chart SHALL NOT change.

#### Scenario: The chart's photo print list

- **WHEN** the chart's photo print sizes are read
- **THEN** they are wallet, 3.5x5, 4x6 and 5x7 in the small group, then 8x10, 8.5x11, 11x14, 12x18, 16x20, 16x24 and 20x30 in the enlargement group, then 4x4, 5x5, 8x8 and 12x12 in the square group, in that order, each with a use

#### Scenario: The photo chart's use lines

- **WHEN** the chart's photo print sizes' uses are read
- **THEN** they are, in order: "Wallets, school photos and keepsakes", "Small album prints and photo cards", "The everyday snapshot print", "Cards, invitations and small frames", "Classic portraits and school photos", "Letter-size prints from a home printer", "Portraits for a wall", "Enlargements of camera photos", "Family portraits and wall prints", "Large prints of camera photos", "Statement prints for a large wall", "Small square prints of square photos", "Square prints for albums and gifts", "Square prints for frames and photo books" and "Large square wall prints"

#### Scenario: The photo chart's use lines are its own

- **WHEN** the chart's use lines are compared with the frame catalog's, the poster frame picker's and the poster size chart's use lines
- **THEN** none of the chart's lines appears in any of those lists

#### Scenario: Photo sizes the catalog holds have one value

- **WHEN** 4x6, 5x7, 8x10, 8.5x11, 11x14, 12x18, 16x20, 20x30, 8x8 and 12x12 are looked up in the frame catalog
- **THEN** each is found at the same width and height as in the chart's list

#### Scenario: The sizes the catalog does not hold

- **WHEN** wallet, 3.5x5, 16x24, 4x4 and 5x5 are written in the inch and centimetre forms
- **THEN** the results are `2.5 × 3.5 in` and `6.4 × 8.9 cm`, `3.5 × 5 in` and `8.9 × 12.7 cm`, `16 × 24 in` and `40.6 × 61 cm`, `4 × 4 in` and `10.2 × 10.2 cm`, `5 × 5 in` and `12.7 × 12.7 cm`, and none of the five is a catalog frame size

#### Scenario: The other lists do not change with the photo list

- **WHEN** the frame catalog, the poster frame picker's sizes and the poster size chart are read after the photo print list is added
- **THEN** they still hold nineteen, ten and sixteen sizes, each with the same id, width and height in the same order

### Requirement: Each photo print size names its shape

The engine SHALL give each of the chart's photo print sizes its width-to-height ratio in the lowest whole numbers, the short side first.

#### Scenario: The chart's shapes

- **WHEN** the shapes of the chart's sizes are read in the chart's order
- **THEN** they are 5:7, 7:10, 2:3, 5:7, 4:5, 17:22, 11:14, 2:3, 4:5, 2:3, 2:3, 1:1, 1:1, 1:1 and 1:1

### Requirement: The photo print chart says when and against what it was checked

The engine SHALL expose the date the chart's photo print sizes were last checked and the photo labs they were checked against, so a page can show both.

#### Scenario: The photo chart's check record

- **WHEN** the chart's check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named photo labs with a URL

### Requirement: A photo print size says how much of a photo it cuts

For a photo in pixels and a print size, the engine SHALL turn the print to the photo, landscape when the photo is wider than it is tall and upright otherwise, and give the turned print and the share of the photo it cuts, from 0 to 1, by the rule a mockup size uses for an artwork: 1 minus the smaller of the two width-to-height ratios divided by the larger.

#### Scenario: A phone photo, landscape

- **WHEN** the cut is asked for a 4032 by 3024 pixel photo
- **THEN** each print is turned to landscape (4x6 to 6 by 4 inches), and 4x6, 12x18, 16x24 and 20x30 cut 11.1%, wallet and 5x7 4.8%, 3.5x5 6.7%, 8x10 and 16x20 6.25%, 8.5x11 2.9%, 11x14 4.5%, and every square size 25%, each to one decimal where it is not exact

#### Scenario: A camera photo

- **WHEN** the cut is asked for a 6000 by 4000 pixel photo
- **THEN** 4x6, 12x18, 16x24 and 20x30 cut nothing, 3.5x5 cuts 4.8%, 5x7 6.7%, 8x10 16.7% and every square size 33.3%, each to one decimal

#### Scenario: A phone photo, portrait

- **WHEN** the cut is asked for a 3024 by 4032 pixel photo at 4x6
- **THEN** the print stays upright at 4 by 6 inches and cuts 11.1%

#### Scenario: A wide photo and a square photo

- **WHEN** the cut is asked at 4x6 for a 1920 by 1080 pixel photo, and then for a 3024 by 3024 pixel photo
- **THEN** the wide photo's print is 6 by 4 inches and cuts 15.6%, and the square photo's print stays upright at 4 by 6 inches and cuts 33.3%

### Requirement: The part of a photo a print keeps is centred and follows a focus point

For a photo and a print size, the engine SHALL give the part of the photo the turned print keeps, in pixels, by the rule for a mockup artwork's visible part: the print's shape, as large as the photo allows, centred by default, and slid along the cut side by a focus point from 0 to 1 that is held between 0 and 1.

#### Scenario: A phone photo at 4x6, centred

- **WHEN** the kept part is asked for a 4032 by 3024 pixel photo at 4x6
- **THEN** it is 4032 by 2688 pixels with its top edge at 168

#### Scenario: The focus point moves a photo's kept part

- **WHEN** the same part is asked with the focus at 0, and then at 1
- **THEN** its top edge is at 0, and then at 336

#### Scenario: A portrait photo and a square photo at 4x6

- **WHEN** the kept part at 4x6 is asked for a 3024 by 4032 pixel photo, and then for a 3024 by 3024 pixel photo
- **THEN** it is 2688 by 4032 pixels with its left edge at 168, and then 2016 by 3024 pixels with its left edge at 504

#### Scenario: A photo with the print's shape

- **WHEN** the kept part is asked for a 6000 by 4000 pixel photo at 4x6
- **THEN** it is the whole photo, 6000 by 4000 pixels from its top left corner

### Requirement: A photo or print that is not a positive size gets no crop answer

The engine SHALL give no cut and no kept part for a photo or a print size whose width or height is not a positive number.

#### Scenario: No crop answer

- **WHEN** a crop is asked for a 0 by 3024 pixel photo at 4x6, for a 4032 pixel wide photo with a `NaN` height at 4x6, or for a 4032 by 3024 pixel photo at a print with a negative width
- **THEN** there is no answer
