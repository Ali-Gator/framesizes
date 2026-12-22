## MODIFIED Requirements

### Requirement: The try ends by adding the print or going back

The try view SHALL offer "Add to my layout", which adds the print to the planner as the next lettered frame with its picture, size and frame, placed beside the layout; "Back to my layout", which leaves the print out; and "Change size", which returns to the size step. Both of the first two SHALL return to the planner as it was, with the print added or not. Once ended, a try SHALL NOT come back, and an added print SHALL keep its picture, even when the panel closes right after the click. The one exception: a try still stored whose added frame is on no saved wall and in no newer journal SHALL be offered again, since it is all that is left of the print.

#### Scenario: Adding the print

- **GIVEN** the default layout of five frames and a 24 × 36 in print hanging unframed
- **WHEN** "Add to my layout" is pressed
- **THEN** the planner shows six frames, frame F is the print at 24 × 36 in with its picture and is selected, and frames A to E are where they were

#### Scenario: Going back

- **GIVEN** the print hanging
- **WHEN** "Back to my layout" is pressed
- **THEN** the planner shows the layout as it was and the print is gone

#### Scenario: A full layout

- **GIVEN** a layout of 12 frames
- **WHEN** the try view is shown
- **THEN** "Add to my layout" is disabled and reads beside it "That's 12 frames, the most the planner holds."

#### Scenario: The panel closed right after adding

- **GIVEN** a print with a picture hanging, and a browser that drops the panel's last writes when it closes
- **WHEN** "Add to my layout" is pressed, the panel closes at once and is opened again
- **THEN** the planner shows the print as frame F with its picture, and no try

#### Scenario: The panel closed right after going back

- **GIVEN** a print hanging, and a browser that drops the panel's last writes when it closes
- **WHEN** "Back to my layout" is pressed, the panel closes at once and is opened again
- **THEN** the planner shows the layout as it was, and no try

#### Scenario: The panel closed before the wall could be saved

- **GIVEN** a print hanging on a wall photo whose bytes are not saved yet, and a browser that drops the panel's last writes when it closes
- **WHEN** "Add to my layout" is pressed, the panel closes at once and is opened again
- **THEN** the print is offered as a try again, with its picture, since no saved wall holds its frame
