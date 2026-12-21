# Spec Delta

## ADDED Requirements

### Requirement: A file's pixel size at a print size gives its DPI

For a file's pixel width and height and a print size, the engine SHALL give the DPI the file prints at: the print turned to the file (landscape for a wider file, else upright), the file cropped to fill it by the photo print chart's crop rule, and the kept part's pixels divided by the turned print's inches, unrounded. It SHALL also give the share of the file the print cuts, the same share the photo print chart gives.

#### Scenario: A phone photo at three print sizes

- **WHEN** a 4032 by 3024 pixel file is checked at 8x10, 16x20 and 4x6
- **THEN** the print turns to 10 by 8, 20 by 16 and 6 by 4 inches; the DPIs are 378, 189 and 672; and 8x10 cuts 6.25% of the file

#### Scenario: The same photo held upright

- **WHEN** a 3024 by 4032 pixel file is checked at 8x10
- **THEN** the print stays 8 by 10 inches and the DPI is 378, the same as the wide file

#### Scenario: A square file and a square print

- **WHEN** a 3000 by 3000 pixel file is checked at 8x10, and a 4032 by 3024 pixel file at 8x8
- **THEN** the DPIs are 300 and 378

#### Scenario: The cut matches the photo print chart

- **WHEN** a 4032 by 3024 pixel file is checked at every size of the photo print chart
- **THEN** each cut share equals the share the photo print chart gives for that file and size

### Requirement: A DPI is written as a whole number rounded down

The engine SHALL write a DPI as a whole number rounded down, followed by ` DPI`, so a written DPI never claims more than the file has. A DPI within binary rounding error of a whole number SHALL count as that whole number.

#### Scenario: A fraction is dropped, not rounded up

- **WHEN** a 4032 by 3024 pixel file is checked at 11x14
- **THEN** the DPI is 274.909… and it writes `274 DPI`

#### Scenario: An exact DPI stays exact

- **WHEN** a 1500 by 2100 pixel file is checked at 5x7, and a 2400 by 3000 pixel file at 8x10
- **THEN** both write `300 DPI`

### Requirement: Every DPI gets one of three verdicts with a word each

The engine SHALL give every DPI one of three verdicts, in this order: `close` for 300 DPI and up, word "Sharp up close"; `far` for 150 DPI up to under 300, word "Sharp from a few feet away"; `soft` for under 150, word "May look soft". The verdict SHALL read the same DPI the written number is taken from, with binary rounding error removed and before rounding down, so a written DPI and its verdict never disagree.

#### Scenario: Verdicts for one phone photo

- **WHEN** a 4032 by 3024 pixel file is checked at 8x10, 11x14, 16x20 and 24x36
- **THEN** the verdicts are `close` (378 DPI), `far` (274 DPI), `far` (189 DPI) and `soft` (112 DPI)

#### Scenario: The edges

- **WHEN** a DPI of exactly 300, 299.9, exactly 150 and 149.9 is judged
- **THEN** the verdicts are `close`, `far`, `far` and `soft`, and 299.9 writes `299 DPI`

#### Scenario: The words

- **WHEN** the verdicts are listed
- **THEN** they are `close` "Sharp up close", `far` "Sharp from a few feet away" and `soft` "May look soft", in that order; the `close` word and the converter's 300 DPI use line both contain "up close", and the `far` word and its 150 DPI use line both contain "a few feet away"

### Requirement: The DPI checker lists its print sizes

The engine SHALL hold the DPI checker's print sizes in order, each upright with an id, taken from the size records that already hold it (the frame catalog, the photo print chart, the A-series sizes), never retyped: wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 8x8, 12x12, A4, A3, A2, A1.

#### Scenario: The list in order

- **WHEN** the DPI checker's sizes are listed
- **THEN** their ids are wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 8x8, 12x12, A4, A3, A2 and A1, in that order

#### Scenario: Sizes match their records

- **WHEN** the checker's wallet, 8x10 and A4 are compared with the photo print chart's wallet, the frame catalog's 8x10 and the A-series A4
- **THEN** they are 2.5 by 3.5 inches, 8 by 10 inches and 210 by 297 mm in inches, the same numbers as those records

### Requirement: A file gets the largest listed size that stays sharp

For a file's pixel size, the engine SHALL give, for the verdicts `close` and `far`, the largest checker size (by area, the earlier size on a tie) whose DPI has that verdict or a better one, or none when no size reaches it. It SHALL also give the file's whole size at 300 and at 150 DPI, uncropped, in inches or cm.

#### Scenario: A phone photo

- **WHEN** a 4032 by 3024 pixel file is checked against the list
- **THEN** the largest size that stays `close` is A4 (344 DPI), the largest that stays `far` or better is 18x24 (168 DPI), and the whole file is 13.44 by 10.08 inches at 300 DPI and 26.88 by 20.16 inches at 150 DPI

#### Scenario: A small web image

- **WHEN** an 800 by 600 pixel file is checked against the list
- **THEN** no size stays `close` (the wallet print is 228 DPI), and the whole file is 2.67 by 2 inches at 300 DPI

### Requirement: A typed print size gets the same DPI as a listed one

For a print width and height typed in inches or centimetres, the engine SHALL give the same DPI, cut share and verdict it gives a listed size of those inches, turning the print to the file the same way; a size in centimetres SHALL be divided by 2.54 first.

#### Scenario: A 10x11 print

- **WHEN** a 4032 by 3024 pixel file is checked at a typed 10 by 11 inches, at 11 by 10 inches, and at 25.4 by 27.94 cm
- **THEN** each gives 302 DPI, verdict `close`

#### Scenario: A typed size that is on the list

- **WHEN** a 4032 by 3024 pixel file is checked at a typed 8 by 10 inches
- **THEN** the DPI, cut share and verdict equal those of the listed 8x10

### Requirement: A JPEG or PNG file's stored DPI is read from its header

From a file's first bytes, the engine SHALL read the DPI the file stores, width and height each to the nearest whole DPI: in a JPEG, the EXIF X and Y resolution with their unit, else the JFIF density with its unit; in a PNG, the pHYs chunk in pixels per metre. A density in centimetres or metres SHALL be converted to inches.

#### Scenario: JPEG headers

- **WHEN** a JPEG holds JFIF density 72 by 72 per inch; JFIF 118 by 118 per centimetre; EXIF 300/1 by 300/1 per inch; and both JFIF 72 per inch and EXIF 300 per inch
- **THEN** the stored DPIs are 72 by 72, 300 by 300, 300 by 300, and 300 by 300 (EXIF wins)

#### Scenario: PNG headers

- **WHEN** a PNG holds pHYs 2835 by 2835 and 11811 by 11811 pixels per metre
- **THEN** the stored DPIs are 72 by 72 and 300 by 300

#### Scenario: Unequal sides

- **WHEN** a JPEG holds EXIF 300 by 150 per inch
- **THEN** the stored DPI is 300 by 150

### Requirement: A file with no readable stored DPI gets none

The engine SHALL give no stored DPI for a file that is not a JPEG or PNG, holds no density, or whose header is cut short before the density ends. A density with no unit (JFIF unit 0, EXIF unit 1, pHYs unit 0), a zero density or a zero denominator SHALL count as no density, so a JPEG's other density, when it has one, still answers.

#### Scenario: No answer

- **WHEN** the reader gets a JPEG with JFIF unit 0, a JPEG with no JFIF or EXIF density, a PNG with no pHYs chunk, a GIF, an empty byte array, a JPEG with EXIF 300/0, and a PNG cut short inside its pHYs chunk
- **THEN** each has no stored DPI, and none throws

#### Scenario: A density with no unit gives way to the other

- **WHEN** a JPEG holds JFIF unit 0 and EXIF 72/1 per inch, and another holds EXIF 300/1 with unit 1 and JFIF 150 per inch
- **THEN** the stored DPIs are 72 by 72 and 150 by 150

### Requirement: The DPI verdicts say when and against what they were checked

The engine SHALL hold the date the verdict edges were last checked and the sources they were checked against, each source with a name, a URL and the edges it backs, so that each edge, 300 and 150 DPI, has two or more sources.

#### Scenario: The verdict check record

- **WHEN** the verdict check record is read
- **THEN** it holds a date in YYYY-MM-DD form that is not in the future, every source has a name, an https URL and one or more of the edges 300 and 150, and each of the two edges is backed by at least two sources

### Requirement: Pixels that are not whole or a print size that is not positive get no DPI

The engine SHALL give no DPI, verdict or largest size for a pixel side that is not a whole number of at least 1, and no DPI for a print side that is not a positive finite number.

#### Scenario: Bad pixels

- **WHEN** a file of 1200.5, 0, −10, NaN or Infinity pixels on a side is checked at 8x10
- **THEN** there is no DPI, and no largest size

#### Scenario: Bad print sizes

- **WHEN** a 4032 by 3024 pixel file is checked at a print of 0, −8, NaN or Infinity inches on a side
- **THEN** there is no DPI
