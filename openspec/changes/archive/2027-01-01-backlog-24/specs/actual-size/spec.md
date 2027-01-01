# actual-size Delta

## MODIFIED Requirements

### Requirement: The screen size can set the scale

The check SHALL let the visitor pick the screen's diagonal from a list or type it, and SHALL set the scale to the screen's diagonal in CSS pixels divided by that length. The list SHALL be 5.4, 6.1, 6.3, 6.7 and 6.9 in on a phone; 8.3, 10.2, 10.9, 11, 12.4, 12.9 and 13 in on a tablet (a screen the size engine counts as a tablet, the one it guesses at 11 in); and 13.3, 14, 15.6, 21.5, 23, 24, 27 and 32 in on a desktop; minus every size whose scale on this screen falls outside the slider's range (60 to 240 px per inch, 100 to 200 on a touch screen). A typed size SHALL count only once the visitor leaves the field or presses Enter: until then it neither sets the scale nor the picked size, and the note says nothing. When a counted typed value is a number whose scale falls outside that range, and is not the size the finishing button already names, a muted note under the field, in a polite live region whose line is kept empty otherwise so nothing moves, SHALL read "This screen can't be <typed> in. The check uses <used> in.", where <used> is the size the finishing button names; the next edit of the field SHALL empty the note's line. The size the step guesses, which "Our guess is" names and the finishing button names while nothing is picked, SHALL be the size engine's guess when its scale is inside the range, else the listed size nearest to that guess (the larger on a tie); with no listed size left, the scale SHALL be the nearer end of the range and the guess the size that end gives, to one decimal. A size picked in one layout whose scale falls outside the range of the layout now shown SHALL count as nothing picked: the finishing button, the note's <used> and the saved scale SHALL use the step's guess, and the field SHALL be empty. A card, ruler or sheet check that opens with the scale outside its slider's range SHALL start at the nearer end of that range.

#### Scenario: A 6.1 in phone

- **WHEN** a phone whose screen is 393 × 852 CSS px picks 6.1 in
- **THEN** the scale is √(393² + 852²) ÷ 6.1 ≈ 153.8 px per inch

#### Scenario: A length that is not a number

- **WHEN** the visitor types "abc" or 0 as the screen size and leaves the field
- **THEN** the scale stays as it was and the note's line is empty

#### Scenario: A size the screen cannot have

- **WHEN** the typed size, once the visitor leaves the field or presses Enter, gives a scale outside 60 to 240 px per inch (100 to 200 on a touch screen), such as 50 in on a 1920 × 1080 screen
- **THEN** the scale and the picked size stay as they were, the button that finishes the check names the size it uses ("Use 27 in"), and the note reads "This screen can't be 50 in. The check uses 27 in."

#### Scenario: A size still being typed

- **WHEN** on a 1920 × 1080 screen the visitor types "1" on the way to "13", or "3" on the way to "34", without leaving the field
- **THEN** the note's line stays empty and the scale stays as it was

#### Scenario: The next edit empties the note

- **GIVEN** the note reads "This screen can't be 50 in. The check uses 27 in." on a 1920 × 1080 screen
- **WHEN** the visitor types "5" in the field
- **THEN** the note's line is empty until the field is left again

#### Scenario: A size whose first digits fit

- **GIVEN** a 1920 × 1080 screen with a fine pointer, in the desktop layout, with nothing picked
- **WHEN** the visitor types "100" and leaves the field
- **THEN** the scale and the picked size stay as they were, the finishing button reads "Use 23 in", and the note reads "This screen can't be 100 in. The check uses 23 in."

#### Scenario: A typed size counts when the field is left

- **GIVEN** a 1920 × 1080 screen with a fine pointer, in the desktop layout
- **WHEN** the visitor types "26" and leaves the field
- **THEN** the finishing button reads "Use 26 in" and the scale is √(1920² + 1080²) ÷ 26 ≈ 84.7 px per inch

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

#### Scenario: A guess the touch screen cannot have

- **GIVEN** a screen of 690 × 829 CSS px with a coarse pointer, shown in the phone layout, with no saved check
- **WHEN** the visitor opens the screen-size step
- **THEN** it offers 8.3 and 10.2 in only, the step reads "Our guess is 10.2 in.", the finishing button reads "Use 10.2 in", and pressing it saves √(690² + 829²) ÷ 10.2 ≈ 105.7 px per inch

#### Scenario: No listed size fits

- **GIVEN** a screen of 501 × 501 CSS px with a coarse pointer, shown in the phone layout, with no saved check
- **WHEN** the visitor opens the screen-size step
- **THEN** it offers no size, the step reads "Our guess is 7.1 in.", the finishing button reads "Use 7.1 in", and pressing it saves 100 px per inch

#### Scenario: The made-up guess typed by hand

- **GIVEN** a screen of 501 × 501 CSS px with a coarse pointer, shown in the phone layout, with nothing picked, where "Our guess is 7.1 in." gives about 99.8 px per inch
- **WHEN** the visitor types "7.1" and leaves the field
- **THEN** the note's line stays empty, the finishing button reads "Use 7.1 in", and pressing it saves 100 px per inch

#### Scenario: A card check starts inside the touch range

- **GIVEN** a screen of 690 × 829 CSS px with a coarse pointer, shown in the phone layout, with no saved check (the engine's guess gives about 98.1 px per inch)
- **WHEN** the visitor opens the card check and presses Done without moving the slider
- **THEN** the slider starts at 100 and the saved scale is 100 px per inch

#### Scenario: A picked size the narrower layout cannot use

- **GIVEN** a screen of 600 × 1024 CSS px with a coarse pointer, shown in the desktop layout, where the visitor picks 13 in (about 91.3 px per inch)
- **WHEN** the window turns to the phone layout and the visitor finishes the screen-size step
- **THEN** the field is empty, the finishing button reads "Use 11 in", and pressing it saves √(600² + 1024²) ÷ 11 ≈ 107.9 px per inch, not 91.3

#### Scenario: A sheet check starts inside its range

- **GIVEN** a screen of 5120 × 2880 CSS px with a fine pointer, shown in the desktop layout in a box wide enough for the sheet, with no saved check (the engine's guess gives about 255.4 px per inch)
- **WHEN** the visitor opens the sheet check and presses Done without moving the slider
- **THEN** the slider starts at 240 and the saved scale is 240 px per inch
