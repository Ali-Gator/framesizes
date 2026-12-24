# Spec Delta

## MODIFIED Requirements

### Requirement: The wall is saved on this device

The extension SHALL keep the planner's wall on the device: the template, the gap, the sizes, hand moves, added and removed frames, prints added from shops with their pictures, the group's move, the hangers, the view, and the wall photo with its scale, marks and floor line. Reopening the panel or the tab, or restarting Chrome, SHALL bring back the same wall. Open dialogs and pickers SHALL NOT be kept.

When the device has no room for an added print's picture, the wall SHALL be saved without that picture: the print's frame and every later change are kept, and after a reload the frame hangs plain, at its size.

#### Scenario: A changed layout survives a reload

- **GIVEN** the panel with the gap set to 2 in and frame A moved 4 in left
- **WHEN** the panel page is reloaded
- **THEN** the gap reads 2 in and frame A sits 4 in left of where the template puts it

#### Scenario: A wall photo survives a reload

- **GIVEN** the panel on a wall photo scaled from a marked sofa
- **WHEN** the panel page is reloaded
- **THEN** the photo is shown with the same scale and layout, the "Wall" select reads "My wall photo", and the saved line reads "Your wall is saved on this device"

#### Scenario: An added print survives a reload

- **GIVEN** the default layout with a 24 × 36 in unframed print added as frame F
- **WHEN** the panel page is reloaded
- **THEN** frame F is there at 24 × 36 in, drawn with the print's picture

#### Scenario: No room for a print's picture

- **GIVEN** a print with a picture hanging, and storage with room for the wall but not for a second copy of the picture
- **WHEN** "Add to my layout" is pressed, the gap is then set to 2 in, and the panel page is reloaded
- **THEN** the planner shows the print as frame F at its size with no picture, the gap reads 2 in, and no try is offered

### Requirement: The try ends by adding the print or going back

The try view SHALL offer "Add to my layout", which adds the print to the planner as the next lettered frame with its picture, size and frame, placed beside the layout; "Back to my layout", which leaves the print out; and "Change size", which returns to the size step. Both of the first two SHALL return to the planner as it was, with the print added or not. Once ended, a try SHALL NOT come back, and an added print SHALL keep its picture, even when the panel closes right after the click. The one picture it may lose is one the device has no room for ("The wall is saved on this device").

The stored try of an added print SHALL be deleted only once a saved wall holds its frame. A try still stored whose added frame is on no saved wall and in no newer journal SHALL be offered again, since it is all that is left of the print. A print whose frame the visitor removed SHALL NOT be offered again, saved or not.

A change made in the other page before the print was added, and not saved yet, SHALL NOT take the added print away: the later action wins.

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

#### Scenario: The wall could not be saved after adding

- **GIVEN** a print with a picture hanging on a wall photo whose bytes are not saved yet, and a device that refuses to save the wall
- **WHEN** "Add to my layout" is pressed, the panel closes and is opened again
- **THEN** the print is offered as a try again, with its picture

#### Scenario: The frame removed right after adding

- **GIVEN** a print hanging
- **WHEN** "Add to my layout" is pressed, frame F is removed at once, and the panel is reloaded
- **THEN** the planner shows the layout without the print, and no try is offered

#### Scenario: The frame removed after a failed save

- **GIVEN** a print hanging, and a device that refuses to save the wall
- **WHEN** "Add to my layout" is pressed, frame F is removed, and the panel is opened again
- **THEN** the planner shows the layout without the print, and no try is offered

#### Scenario: A change waiting in the tab when the print is added

- **GIVEN** the panel and the full-size tab open on the same wall, a print hanging, and the gap just changed in the tab and not saved yet
- **WHEN** "Add to my layout" is pressed in the panel
- **THEN** both pages show the print as frame F with its picture, and it is still there after a reload
