# Spec Delta

## ADDED Requirements

### Requirement: The poster size chart lists US and A-series poster sizes

The engine SHALL list the poster size chart's sizes, upright, each with a short use: eleven US sizes from 8.5x11 to 36x48, then A4 to A0 from their millimetre sizes (ISO 216). A size the engine already holds elsewhere SHALL have the same width and height here, and the poster frame picker's sizes and the frame catalog SHALL NOT change.

#### Scenario: The chart's poster list

- **WHEN** the chart's poster sizes are read
- **THEN** they are 8.5x11, 11x17, 12x18, 16x20, 18x24, 20x30, 24x30, 24x36, 27x40, 30x40, 36x48, A4, A3, A2, A1 and A0 in that order, the first eleven in the US group and the last five in the A-series group, each with a use

#### Scenario: The chart's use lines

- **WHEN** the chart's poster sizes' uses are read
- **THEN** they are, in order: "Flyers and letter-size prints", "Event posters and tabloid prints", "Small wall posters", "Art and photo posters", "Medium wall posters", "Large photo posters", "Large art posters", "The standard large poster", "Movie theater posters", "Extra-large wall posters", "Trade show and research posters", "Flyers and small metric prints", "Metric event posters", "Medium metric wall posters", "Large metric wall posters" and "Metric research and display posters"

#### Scenario: The chart's use lines are its own

- **WHEN** the chart's use lines are compared with the poster frame picker's and the frame catalog's use lines
- **THEN** no line appears in both lists

#### Scenario: Shared sizes have one value

- **WHEN** 8.5x11, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36 and 27x40 are looked up in the frame catalog, A4 and A3 in the actual size viewer's sizes, and A2 and A1 in the poster frame picker's A-series frames
- **THEN** each is found at the same width and height as in the chart's list

#### Scenario: The A-series sizes from their millimetre sizes

- **WHEN** A4, A3, A2, A1 and A0 are written in the centimetre form, and in inches as the actual size viewer writes them
- **THEN** they are 21 × 29.7 cm, 29.7 × 42 cm, 42 × 59.4 cm, 59.4 × 84.1 cm and 84.1 × 118.9 cm, and 8.3 × 11.7 in, 11.7 × 16.5 in, 16.5 × 23.4 in, 23.4 × 33.1 in and 33.1 × 46.8 in

#### Scenario: The sizes past the catalog

- **WHEN** 24x30, 30x40 and 36x48 are written in the inch and centimetre forms
- **THEN** the results are `24 × 30 in` and `61 × 76.2 cm`, `30 × 40 in` and `76.2 × 101.6 cm`, `36 × 48 in` and `91.4 × 121.9 cm`, and none of the three is a catalog frame size

#### Scenario: The other lists do not change

- **WHEN** the poster frame picker's sizes and the frame catalog are read after the chart's list is added
- **THEN** the picker still offers its ten sizes and the catalog its nineteen sizes, each with the same id, width and height in the same order

### Requirement: A size at a print resolution gives its pixel size

The engine SHALL give the pixel width and height of a size in inches at a resolution in dots per inch, each the length times the resolution rounded to the nearest whole pixel, half up.

#### Scenario: US poster sizes at 300 DPI

- **WHEN** 11x17, 18x24, 24x30, 24x36, 30x40 and 36x48 are given at 300 DPI
- **THEN** their pixel sizes are 3300 × 5100, 5400 × 7200, 7200 × 9000, 7200 × 10800, 9000 × 12000 and 10800 × 14400

#### Scenario: A-series sizes at 300 DPI

- **WHEN** A4, A3, A2, A1 and A0 are given at 300 DPI
- **THEN** their pixel sizes are 2480 × 3508, 3508 × 4961, 4961 × 7016, 7016 × 9933 and 9933 × 14043

#### Scenario: A lower resolution

- **WHEN** 24x36 and A1 are given at 150 DPI
- **THEN** their pixel sizes are 3600 × 5400 and 3508 × 4967

#### Scenario: A turned size in pixels

- **WHEN** the landscape size 36x24 is given at 300 DPI
- **THEN** its pixel size is 10800 × 7200

### Requirement: The poster size chart says when and against what it was checked

The engine SHALL expose the date the chart's poster sizes were last checked and the sources they were checked against, so a page can show both.

#### Scenario: The chart's check record

- **WHEN** the chart's check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named sources with a URL, one of them for the A-series sizes

### Requirement: One to three posters hang together on the wall scene

The engine SHALL describe, in inches, one to three posters hung unframed at true scale beside one wall scene reference, each by the wall scene's rule (above the sofa, bottom edge 8 inches above its back; beside a person or a door, centre 57 inches above the floor), all centred on the wall scene frame's vertical line, largest area first. The existing wall scene SHALL NOT change.

#### Scenario: 18x24 and 24x36 above the sofa

- **WHEN** the scene is built for 18x24 and 24x36 above the sofa
- **THEN** 24x36 comes first, both bottom edges are 42 inches above the floor, the top edges are 78 and 66 inches, and both are centred on the sofa's centre line

#### Scenario: 18x24 and 24x36 beside a person

- **WHEN** the scene is built for 18x24 and 24x36 beside the person
- **THEN** 24x36 spans 39 to 75 inches above the floor and 18x24 spans 45 to 69 inches, both centred 10 inches right of the scene's centre line

#### Scenario: Three posters beside the door

- **WHEN** the scene is built for 11x17, 18x24 and 24x36 beside the door
- **THEN** it holds three posters, 24x36, 18x24 and 11x17 in that order, each centred 57 inches above the floor

#### Scenario: Every chart size fits the wall

- **WHEN** the scene is built for every chart size in either orientation, alone and with each other chart size in the same orientation, beside each reference
- **THEN** every poster stays between the floor and the top of the 96 inch wall, and beside a person or a door no poster overlaps the reference

#### Scenario: The wall scene for one frame is unchanged

- **WHEN** the wall scene is built for a 16x20 frame and the sofa after this change
- **THEN** the frame's outside bottom edge is still 42 inches above the floor and its outside top edge 64 inches

### Requirement: Compared posters say how much bigger each one is

The engine SHALL compare two or three poster sizes that all face the same way (none landscape, or none portrait; a square size goes with either): smallest area first, each with its area as a multiple of the smallest one's, rounded to one decimal, and its width and height minus the smallest one's, in inches (negative when it is narrower or shorter).

#### Scenario: 18x24 and 24x36

- **WHEN** 24x36 and 18x24 are compared
- **THEN** 18x24 comes first at 1 times, and 24x36 is 2 times the area, 6 inches wider and 12 inches taller

#### Scenario: Three posters compared

- **WHEN** 11x17, 18x24 and 24x36 are compared
- **THEN** they come in that order at 1, 2.3 and 4.6 times the area

#### Scenario: A US size and an A-series size

- **WHEN** 18x24 and A2 are compared
- **THEN** A2 comes first, and 18x24 is 1.1 times its area, about 1.5 inches wider and 0.6 inches taller

#### Scenario: A wider size that is shorter

- **WHEN** 8.5x11 and A4 are compared
- **THEN** 8.5x11 comes first, and A4 is 1 times its area, narrower by about 0.2 inches and taller by about 0.7 inches

### Requirement: A size or resolution that is not a positive number gets no pixel or comparison answer

The engine SHALL give no pixel size for a size or a resolution that is not a positive number, SHALL give no wall scene for none or more than three posters or for a poster size that is not positive, and SHALL give no comparison for fewer than two or more than three sizes, for a size that is not positive, or for a portrait size with a landscape one.

#### Scenario: No pixel size

- **WHEN** a pixel size is asked for 0 by 36 inches at 300 DPI, for 24x36 at 0 DPI, or for 24x36 at a `NaN` resolution
- **THEN** there is no answer

#### Scenario: No scene

- **WHEN** the scene is built for no posters, for four posters, or for a poster with a negative width
- **THEN** there is no scene

#### Scenario: No comparison

- **WHEN** one size, four sizes, 24x36 and a size with a `NaN` height, or 18x24 and 24x18 are compared
- **THEN** there is no comparison
