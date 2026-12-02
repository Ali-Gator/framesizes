# Spec Delta

## ADDED Requirements

### Requirement: The poster board chart lists poster, foam and tri-fold boards

The engine SHALL list the poster board chart's boards, each with a kind and a short use: poster board 22x28 and 14x22, foam board 16x20, 20x30, 24x36 and 30x40, tri-fold board 48x36 and 40x28, in that order. A flat board SHALL be stored upright; a tri-fold SHALL be stored open and named width first, its width the open width. A size the engine already holds elsewhere SHALL have the same width and height here, and the frame catalog and the poster size chart SHALL NOT change.

#### Scenario: The chart's board list

- **WHEN** the chart's boards are read
- **THEN** they are 22x28 and 14x22 of kind poster board, 16x20, 20x30, 24x36 and 30x40 of kind foam board, and 48x36 and 40x28 of kind tri-fold board, in that order, each with a use

#### Scenario: The board chart's use lines

- **WHEN** the chart's boards' uses are read
- **THEN** they are, in order: "The standard poster board for school and event posters", "Half-size poster board for signs and small charts", "Small foam board for signs and photo mounts", "Foam board for signs and mounted prints", "Foam board for mounted posters", "Large foam board for signs and displays", "The standard tri-fold for science fairs" and "Smaller tri-fold for classroom projects"

#### Scenario: Flat boards upright, tri-folds open

- **WHEN** the boards are written in the inch and centimetre forms
- **THEN** 22x28 is `22 × 28 in` and `55.9 × 71.1 cm`, 14x22 is `14 × 22 in` and `35.6 × 55.9 cm`, 16x20 is `16 × 20 in` and `40.6 × 50.8 cm`, 20x30 is `20 × 30 in` and `50.8 × 76.2 cm`, 24x36 is `24 × 36 in` and `61 × 91.4 cm`, 30x40 is `30 × 40 in` and `76.2 × 101.6 cm`, 48x36 is `48 × 36 in` and `121.9 × 91.4 cm`, and 40x28 is `40 × 28 in` and `101.6 × 71.1 cm`

#### Scenario: Boards held in other lists have one value

- **WHEN** 16x20, 20x30 and 24x36 are looked up in the frame catalog and 30x40 in the poster size chart
- **THEN** each is found at the same width and height as in the board list

#### Scenario: The frame catalog and the poster chart do not change

- **WHEN** the frame catalog and the poster size chart are read after the board list is added
- **THEN** the catalog still holds its nineteen sizes and the chart its sixteen, each with the same id, width and height in the same order, and neither holds 22x28 or 14x22

### Requirement: A tri-fold board has three panels and folds to half its width

The engine SHALL give a tri-fold board's three panel widths, left to right, as a quarter, a half and a quarter of its open width, each the board's full height, and its folded size as half its open width by its height. A flat board SHALL have one panel, the whole board, and no folded size.

#### Scenario: The standard tri-fold

- **WHEN** the 48x36 tri-fold's panels and folded size are read
- **THEN** its panels are 12, 24 and 12 in wide and 36 in tall, its fold lines are 12 and 36 in from its left edge, and it folds to 24 × 36 in

#### Scenario: The smaller tri-fold

- **WHEN** the 40x28 tri-fold's panels and folded size are read
- **THEN** its panels are 10, 20 and 10 in wide and 28 in tall, its fold lines are 10 and 30 in from its left edge, and it folds to 20 × 28 in

#### Scenario: A flat board

- **WHEN** the 22x28 poster board's panels and folded size are read
- **THEN** it has one panel, 22 × 28 in, no fold lines and no folded size

### Requirement: A board's layout grid places sheets on each panel

The engine SHALL lay sheets out panel by panel, in inches from the board's top-left corner, with a margin from every edge and fold, a gap between sheets, and a title strip atop the centre panel. Each panel SHALL hold as many sheets as fit, all portrait or all landscape, whichever holds more (portrait on a tie), centred across the panel from the top of its area. Defaults: Letter sheets, ½ in margin and gap, 4 in title strip.

#### Scenario: Letter sheets on the standard tri-fold

- **WHEN** the 48x36 tri-fold is laid out with the defaults
- **THEN** its panels hold 3, 6 and 3 sheets, 12 in all: the side panels one portrait column of three, the centre panel two landscape columns of three

#### Scenario: Sheet positions on the standard tri-fold

- **WHEN** the 48x36 tri-fold's left and centre panels are laid out with the defaults
- **THEN** the left panel's sheets are 8.5 × 11 in at x 1.75 in and y 0.5, 12 and 23.5 in, and the centre panel's first row is 11 × 8.5 in at x 12.75 and 24.25 in and y 4.5 in, its rows at y 4.5, 13.5 and 22.5 in

#### Scenario: Letter sheets on the smaller tri-fold

- **WHEN** the 40x28 tri-fold is laid out with the defaults
- **THEN** its panels hold 2, 4 and 2 sheets, 8 in all, every one portrait

#### Scenario: Letter sheets on the flat boards

- **WHEN** 22x28, 14x22, 16x20, 20x30, 24x36 and 30x40 are laid out with the defaults
- **THEN** they hold 4, 1, 1, 4, 6 and 9 sheets, every one portrait except 24x36's, which are landscape in two columns of three

#### Scenario: No title strip

- **WHEN** the 22x28 poster board is laid out with no title strip
- **THEN** it holds 4 portrait sheets in two columns and two rows, the first at x 2.25 in and y 0.5 in

#### Scenario: A sheet that fits nowhere

- **WHEN** a 10x10 in sheet is laid out on the 40x28 tri-fold with the default margin
- **THEN** each side panel holds no sheet and the board does not fail

### Requirement: A board's layout prints on one Letter page at a whole-number scale

The engine SHALL give the scale a board's layout prints at on one Letter page with a ½ in page margin: the smallest whole number n such that the board, drawn at 1:n, fits the page's printable area in portrait or in landscape (portrait when both give the same n), with the page's orientation and the drawn size in inches.

#### Scenario: The standard tri-fold on one page

- **WHEN** the 48x36 tri-fold's print scale is read
- **THEN** it is 1:5 on a landscape page, drawn 9.6 × 7.2 in

#### Scenario: The other boards on one page

- **WHEN** the print scales of 40x28, 30x40, 24x36, 22x28, 20x30, 16x20 and 14x22 are read
- **THEN** they are 1:4 landscape, 1:4 portrait, 1:4 portrait, then 1:3 portrait for the last four

### Requirement: The poster board chart says when and against what it was checked

The engine SHALL expose the date the chart's boards were last checked and the sources they were checked against, so a page can show both.

#### Scenario: The board chart's check record

- **WHEN** the chart's check record is read
- **THEN** it holds a calendar date that is not in the future and at least two named US retail sources with a URL

### Requirement: A board or sheet that is not a positive size gets no layout or print answer

The engine SHALL give no layout for a board, a sheet, a margin or a gap whose length is 0, negative or not a finite number, or for a negative title strip, and no print scale for such a board. A title strip of 0 SHALL be allowed.

#### Scenario: A sheet with no width

- **WHEN** the 22x28 poster board is laid out with a sheet 0 by 11 in
- **THEN** there is no layout

#### Scenario: A negative margin or title strip

- **WHEN** the 22x28 poster board is laid out with a margin of -1 in, or with a title strip of -4 in
- **THEN** there is no layout

#### Scenario: A board that is not a number

- **WHEN** a board whose height is `NaN` is laid out or given a print scale
- **THEN** there is no layout and no print scale
