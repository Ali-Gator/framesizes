## ADDED Requirements

### Requirement: Loading the page shifts nothing

Before hydration the server HTML SHALL show only the layout `useScreen` will pick: the phone layout below 48rem and the desktop layout from 48rem, so nothing above the fold is removed when the page hydrates. The page's cumulative layout shift from first paint until it is interactive SHALL stay at or under 0.1.

#### Scenario: The phone paint before hydration

- **WHEN** `/how-big-is-8x10` is loaded at 412 × 823 with JavaScript off
- **THEN** `.as-phone` is visible and `.as-desk` is not displayed

#### Scenario: The desktop paint before hydration

- **WHEN** `/how-big-is-8x10` is loaded at 1280 × 800 with JavaScript off
- **THEN** `.as-desk` is visible and `.as-phone` is not displayed

#### Scenario: A plain load

- **WHEN** `/how-big-is-8x10` is loaded at 412 × 823 and at 1280 × 800
- **THEN** the cumulative layout shift is at most 0.1

## MODIFIED Requirements

### Requirement: The screen size can set the scale

The check SHALL let the visitor pick the screen's diagonal from a list or type it, and SHALL set the scale to the screen's diagonal in CSS pixels divided by that length. The list SHALL be 5.4, 6.1, 6.3, 6.7 and 6.9 in on a phone; 8.3, 10.2, 10.9, 11, 12.4, 12.9 and 13 in on a tablet (a screen the size engine counts as a tablet, the one it guesses at 11 in); and 13.3, 14, 15.6, 21.5, 23, 24, 27 and 32 in on a desktop; minus every size whose scale on this screen falls outside the slider's range (60 to 240 px per inch, 100 to 200 on a touch screen). When the typed value is a number of at least 3 whose scale falls outside that range, a muted note under the field, in a polite live region whose line is kept empty otherwise so nothing moves, SHALL read "This screen can't be <typed> in. The check uses <used> in.", where <used> is the size the finishing button names.

#### Scenario: A 6.1 in phone

- **WHEN** a phone whose screen is 393 × 852 CSS px picks 6.1 in
- **THEN** the scale is √(393² + 852²) ÷ 6.1 ≈ 153.8 px per inch

#### Scenario: A length that is not a number

- **WHEN** the visitor types "abc" or 0 as the screen size
- **THEN** the scale stays as it was and the note's line is empty

#### Scenario: A size the screen cannot have

- **WHEN** the typed size gives a scale outside 60 to 240 px per inch (100 to 200 on a touch screen), such as 50 in on a 1920 × 1080 screen
- **THEN** the scale and the picked size stay as they were, the button that finishes the check names the size it uses ("Use 27 in"), and the note reads "This screen can't be 50 in. The check uses 27 in."

#### Scenario: A size still being typed

- **WHEN** on a 1920 × 1080 screen the visitor types "1" on the way to "13"
- **THEN** the note's line stays empty

#### Scenario: An 11 in tablet

- **GIVEN** a screen of 820 × 1180 CSS px with a coarse pointer, shown in the desktop layout
- **WHEN** the visitor opens the screen-size step
- **THEN** it offers 8.3, 10.2, 10.9, 11, 12.4, 12.9 and 13 in, and picking 10.9 in sets the scale to √(820² + 1180²) ÷ 10.9 ≈ 131.8 px per inch

#### Scenario: A 7 in tablet

- **GIVEN** a screen of 600 × 1024 CSS px with a coarse pointer, shown in the phone layout
- **WHEN** the visitor opens the screen-size step
- **THEN** it offers 8.3, 10.2, 10.9 and 11 in only, since 12.4, 12.9 and 13 in give under 100 px per inch

#### Scenario: A small laptop

- **GIVEN** a screen of 1470 × 956 CSS px with a fine pointer
- **WHEN** the visitor opens the screen-size step
- **THEN** it offers 13.3 to 27 in and not 32 in, which gives about 54.8 px per inch
