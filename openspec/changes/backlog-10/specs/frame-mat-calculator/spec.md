## MODIFIED Requirements

### Requirement: Reverse swaps the direction and carries the answer over

The Reverse button SHALL switch between "from a print" and "from a frame", changing the end labels, the field labels and the find button. After an answer it SHALL carry the exact frame or largest print over as the new sizes and keep the border; before an answer it SHALL keep the typed numbers. Until the visitor edits a carried field, the answer SHALL use the carried length, not the rounded text the field shows, in either unit.

#### Scenario: There and back

- **WHEN** the visitor gets the answer for an 8 × 10 in print with a 2 in border, presses Reverse, then presses Reverse again
- **THEN** after the first press the fields "Frame width" and "Frame height" read "11½" and "13½" and the answer reads "An 8x10 print fits."; after the second the fields "Print width" and "Print height" read "8" and "10" and the answer names an 11½ × 13½ in frame

#### Scenario: Reverse before an answer

- **WHEN** the visitor types 8 and 10 and presses Reverse without pressing the find button
- **THEN** "You enter" reads "Frame size", the fields read "8" and "10" under "Frame width" and "Frame height", the button reads "Find the print that fits", and no answer shows

#### Scenario: Reverse keeps the carried size exact

- **WHEN** the site's unit is cm, the visitor gets the answer for a 27.9 × 34.6 cm frame with a 5 cm border, from a frame, and presses Reverse
- **THEN** "Print width" and "Print height" read "19.2" and "25.9", and the answer reads "Not a standard size." and never "Use an 11x14 frame."

### Requirement: A reverse answer gives the largest print and the frame's own mat

From a frame, the answer SHALL give the largest print, the mat opening and how they were worked out, then the standard or metric print that fits with its border (and the next print up as too big), then "Sold with this frame": the print the frame's own pre-cut mat takes, that the frame is usually sold without a mat, or that no frame this size comes with one. A print more than ⅟₁₆ in bigger than the largest print SHALL never be named as the print that fits. The border shown for the print that fits SHALL be that print's own, so a standard print up to ⅟₁₆ in bigger than the largest print shows a border up to ⅟₃₂ in narrower than the one typed.

#### Scenario: An 11x14 frame with a 2 inch border

- **WHEN** the visitor reverses to a frame, enters 11 × 14 in with a 2 in border and presses "Find the print that fits"
- **THEN** the answer reads "Largest print: 7½ × 10½ in. Not a standard print size.", "Mat opening" 7 × 10 in, "The opening is your frame less the 2 in border on each side. The print is ¼ in bigger on each side, under the mat."; the "Standard print that fits" card names a 5x7 print, "Mat border 3¼ in at the sides, 3¾ in at the top and bottom." and "The next print up, 8.5x11, is too big for a 2 in border."; the "Sold with this frame" card names an 8x10 print, 1¾ in at the sides and 2¼ in at the top and bottom, and "An 11x14 frame comes with a mat pre-cut for an 8x10 print."

#### Scenario: A frame whose own mat is the answer

- **WHEN** the visitor enters an 8 × 10 in frame with a 1¾ in border, from a frame
- **THEN** the answer reads "A 5x7 print fits.", its card says "Mat border 1¾ in all round." and "An 8x10 frame is sold with this mat pre-cut.", and there is no separate "Sold with this frame" card

#### Scenario: A metric frame size

- **WHEN** the visitor enters a 15¾ × 19¾ in frame with a 2 in border, from a frame
- **THEN** the answer names a 12x16 print and the "Sold with this frame" card says "No frame this size is sold with a pre-cut mat."

#### Scenario: A standard print a little too big is not named

- **WHEN** the visitor enters an 8 × 10 in frame with a 1⅞ in border, from a frame
- **THEN** the answer reads "Largest print: 4¾ × 6¾ in. Not a standard print size.", the "Standard print that fits" card names a 4x6 print with "Mat border 2¼ in all round." and "The next print up, 5x7, is too big for a 1⅞ in border.", and the answer never reads "A 5x7 print fits."

#### Scenario: A print bigger than the frame is not named

- **WHEN** the visitor enters a 10 × 15 cm frame with a 0.7 cm border, from a frame
- **THEN** the answer does not read "A 4x6 print fits." and shows no border below 0.7 cm

#### Scenario: A print a hair bigger shows its own mat's border

- **WHEN** the site's unit is cm and the visitor enters a 20.3 × 25.4 cm frame with a 4.5 cm border, from a frame
- **THEN** the answer reads "A 5x7 print fits.", its card says "Mat border 4.4 cm all round." and "An 8x10 frame is sold with this mat pre-cut."

### Requirement: The common prints section answers three frame questions

"Frame sizes for common prints" SHALL open with one line saying that a pre-cut mat comes with a standard frame and a 2 in mat cut to order needs a custom one, then answer what frame an 11x14 print, a 16x20 print and a diploma take. Each of the two prints SHALL get a table that compares a pre-cut mat with a 2 in mat cut to order, with the rows Frame, Mat border and Mat. The diploma case SHALL stay prose: the frames sold with a pre-cut mat for it and their borders.

#### Scenario: The section's line

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the section opens with "A pre-cut mat comes with a standard frame. A 2 in mat cut to order needs a custom one."

#### Scenario: An 11x14 print

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the 11x14 case names a 16x20 frame and holds a table captioned "11x14 print: two ways to mat it" with the columns "Pre-cut mat" and "Mat cut to order, 2 in": Frame "16x20" with "Standard size" and "14½ × 17½ in" with "Custom, between 12x16 and 16x20"; Mat border "2¾ in at the sides, 3¼ in at the top and bottom" and "2 in all round"; Mat "Sold with the frame" and "Cut to order"

#### Scenario: A 16x20 print

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the 16x20 case names an 18x24 or 20x24 frame and holds a table captioned "16x20 print: two ways to mat it" with the same columns: Frame "18x24 or 20x24" with "Standard sizes" and "19½ × 23½ in" with "Custom, between 16x20 and 20x24"; Mat border "18x24: 1¼ in at the sides, 2¼ in at the top and bottom. 20x24: 2¼ in all round" and "2 in all round"; Mat "Sold with the frame" and "Cut to order"

#### Scenario: The tables on a phone

- **WHEN** `/frame-mat-calculator` is shown 390 px wide
- **THEN** both tables fit the page width without scrolling sideways, and their second column reads "Cut to order, 2 in"

#### Scenario: A diploma

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the diploma case names an 11x14 frame with a mat cut for an 8.5x11 diploma, 1½ in at the sides and 1¾ in at the top and bottom, and a 12x16 frame with a pre-cut 8.5x11 mat, 2 in at the sides and 2¾ in at the top and bottom; no text on the page says "Unverified"
