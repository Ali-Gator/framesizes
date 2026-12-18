# Spec Delta

## ADDED Requirements

### Requirement: A pixel size at a print resolution gives its print size in inches or centimetres

For a pixel width and height and a resolution in dots per inch, the engine SHALL give the print size in inches, each side the pixels divided by the resolution, unrounded, and the same size in centimetres when asked, each inch side times 2.54.

#### Scenario: A wide banner at the three presets

- **WHEN** 1800 by 600 pixels is converted at 300, 150 and 72 DPI
- **THEN** the print sizes are 6 by 2 inches, 12 by 4 inches, and 25 by 8.333… inches

#### Scenario: A camera photo at 300 DPI

- **WHEN** 6000 by 4000 pixels is converted at 300 DPI
- **THEN** the print size is 20 by 13.333… inches, and in centimetres 50.8 by 33.866… cm

#### Scenario: An A4 file at 300 DPI

- **WHEN** 2480 by 3508 pixels is converted at 300 DPI
- **THEN** the print size is 8.266… by 11.693… inches, which writes as `8.27 × 11.69 in` and `21 × 29.7 cm`, the A4 sheet

#### Scenario: A typed resolution

- **WHEN** 1800 by 600 pixels is converted at 96 DPI
- **THEN** the print size is 18.75 by 6.25 inches

### Requirement: A converted length is written to the hundredth

The engine SHALL write a converted length rounded to the nearest hundredth, half up, with trailing zeros dropped, followed by its unit; a pair of lengths SHALL be written width first as `W × H` with the unit once. A length under half a hundredth SHALL be written as `under 0.01`, followed by its unit.

#### Scenario: One written length

- **WHEN** 1920 pixels is converted at 300 DPI and written as one length in inches, and in centimetres
- **THEN** it reads `6.4 in` and `16.26 cm`

#### Scenario: Written lengths in inches

- **WHEN** 1000 by 1000 pixels, 1800 by 600 pixels and 1950 by 1200 pixels are converted at 300 DPI and written in inches
- **THEN** they read `3.33 × 3.33 in`, `6 × 2 in` and `6.5 × 4 in`

#### Scenario: Written lengths in centimetres

- **WHEN** 1000 by 1000 pixels and 1800 by 600 pixels are converted at 300 DPI and written in centimetres
- **THEN** they read `8.47 × 8.47 cm` and `15.24 × 5.08 cm`

#### Scenario: A length under a hundredth

- **WHEN** 1 by 1 pixel is converted at 300 DPI and written
- **THEN** it reads `under 0.01 × under 0.01 in` in inches and `0.01 × 0.01 cm` in centimetres, and the single length 0.004 in reads `under 0.01 in`

#### Scenario: A half hundredth rounds up

- **WHEN** 54 pixels is converted at 72 DPI and written as one length in centimetres
- **THEN** it reads `1.91 cm`, since the exact length is 1.905 cm

### Requirement: A size typed in centimetres converts to pixels through inches

For a size given in centimetres and a resolution, the engine SHALL divide each side by 2.54 and give the pixel size by the rule a size in inches uses at a print resolution, so a size in either unit gets the same pixels.

#### Scenario: A4 typed in centimetres

- **WHEN** 21 by 29.7 cm is converted to pixels at 300 DPI
- **THEN** the pixel size is 2480 × 3508, the same as A4 in inches

#### Scenario: 4x6 in both units

- **WHEN** 4 by 6 inches and 10.16 by 15.24 cm are converted to pixels at 300 DPI
- **THEN** both give 1200 × 1800

### Requirement: A pixel size converts to inches and back unchanged

The engine SHALL give back the same whole pixels when a pixel size's exact print size is converted to pixels again at the same resolution, in inches or in centimetres. The written length is for reading only: converting it back MAY give other pixels.

#### Scenario: The round trip at the presets and a typed resolution

- **WHEN** every whole pixel count from 1 to 20000 is converted to inches and to centimetres at 72, 96, 150, 300 and 299.7 DPI, and each exact result is converted back to pixels at the same resolution
- **THEN** every result is the pixel count it started from

#### Scenario: The written length does not round-trip

- **WHEN** 1000 pixels at 300 DPI is written as 3.33 inches and 3.33 inches is converted to pixels at 300 DPI
- **THEN** the result is 999 pixels, while the exact length gives back 1000

### Requirement: The converter offers DPI presets with a use each and 300 DPI as the default

The engine SHALL list the DPI presets 72, 96, 150 and 300, in that order, each with a short use, SHALL mark 96 DPI as a preset for wide screens only, and SHALL name 300 DPI as the default.

#### Scenario: The DPI presets

- **WHEN** the DPI presets are read
- **THEN** they are 72, 96, 150 and 300 DPI with the uses "The old screen default, still in many web images", "The CSS pixel and the Windows screen default", "Large prints seen from a few feet away" and "Photo and art prints seen up close", only 96 is marked for wide screens only, and the default is 300

#### Scenario: The preset uses are their own

- **WHEN** the preset uses are compared with the frame catalog's, the photo print chart's, the art print groups', the poster frame picker's, the poster size chart's and the poster boards' use lines
- **THEN** none of the preset uses appears in any of those lists

### Requirement: The converter's chart lists its pixel lengths

The engine SHALL list the pixel lengths of the converter's chart, 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000 and 6000, in that order, so a page can print each at the DPI presets.

#### Scenario: The chart's pixel lengths

- **WHEN** the chart's pixel lengths are read
- **THEN** they are 600, 800, 1024, 1080, 1200, 1500, 1920, 2400, 3000, 3840, 4000 and 6000, in that order

#### Scenario: A chart row at the presets

- **WHEN** 1920 pixels is converted at 72, 150 and 300 DPI and written in inches
- **THEN** it reads `26.67 in`, `12.8 in` and `6.4 in`

### Requirement: The DPI presets say when and against what they were checked

The engine SHALL expose the date the DPI preset uses were last checked and the sources they were checked against, so a page can show both.

#### Scenario: The DPI check record

- **WHEN** the DPI check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named sources with a URL

### Requirement: Pixels that are not whole or a resolution that is not positive get no print size

The engine SHALL give no print size for a pixel side that is not a whole number of at least 1 or for a resolution that is not a positive finite number, and SHALL give no pixel size for a centimetre size or a resolution that is not a positive finite number, or for a size with a side under half a pixel.

#### Scenario: No print size for bad pixels

- **WHEN** a print size is asked at 300 DPI for 1200.5 by 800 pixels, 0 by 800, −10 by 800, `NaN` by 800 or 1800 by `Infinity`
- **THEN** there is no answer

#### Scenario: No print size for a bad resolution

- **WHEN** a print size is asked for 1800 by 600 pixels at 0, −72, `NaN` or `Infinity` DPI
- **THEN** there is no answer

#### Scenario: No pixel size for a bad centimetre size

- **WHEN** a pixel size is asked at 300 DPI for 0 by 29.7 cm, −21 by 29.7 cm or 21 by `NaN` cm, or for 21 by 29.7 cm at 0 DPI
- **THEN** there is no answer

#### Scenario: No pixel size for a side under half a pixel

- **WHEN** a pixel size is asked at 300 DPI for 0.001 by 5 inches or 0.001 by 12.7 cm
- **THEN** there is no answer, since 0.001 in is 0.3 px

### Requirement: A typed pixel count is read as whole pixels

The engine SHALL read a typed pixel count, spaces around it ignored, as a whole number of at least 1. Digits grouped in threes by commas (`1,920`) SHALL be read without the commas and marked as read that way. An empty text, a value under 1, a value with a fraction and anything else, a value too large to count exactly included, SHALL each get its own refusal; the fraction refusal SHALL name the whole numbers below and above it.

#### Scenario: Plain and grouped pixel counts

- **WHEN** `1920`, `1920`, `1,920` and `10,000` are read
- **THEN** they give 1920, 1920, 1920 and 10000 pixels, and only `1,920` and `10,000` are marked as read without commas

#### Scenario: A pixel count with a fraction

- **WHEN** `1200.5` is read
- **THEN** it is refused as not whole, naming 1200 below and 1201 above

#### Scenario: Empty, under one and not a number

- **WHEN** an empty text, `0`, `0.4`, `abc`, `1,92`, `-10` and `1e3` are read
- **THEN** the empty text is refused as empty, `0` and `0.4` as under one pixel, and `abc`, `1,92`, `-10` and `1e3` as not a number

#### Scenario: A pixel count too large to count

- **WHEN** a count above 9,007,199,254,740,991 is read, such as 400 nines
- **THEN** it is refused as not a number
