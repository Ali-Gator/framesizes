# gallery-wall-extension Delta

## MODIFIED Requirements

### Requirement: The wall is saved on this device

The extension SHALL keep the planner's wall on the device: the template, the gap, the sizes, hand moves, added and removed frames, prints added from shops with their pictures, the group's move, the hangers, the view, and the wall photo with its scale, marks and floor line. Reopening the panel or the tab, or restarting Chrome, SHALL bring back the same wall. Open dialogs and pickers SHALL NOT be kept.

A change undone while a save is still running SHALL be saved too: once every save is over and no change waits, the stored wall is the one on screen.

When the device has no room for an added print's picture, the wall SHALL be saved without that picture: the print's frame and every later change are kept, and after a reload the frame hangs plain, at its size.

A wall photo SHALL be kept as the file the visitor picked. The stored scale, marks and floor line SHALL always be the ones made on the stored file. When the device has no room for that file, the extension SHALL keep a smaller copy of the same photo instead, its longer side at most 2,400 px, with the scale, the marks and the floor line unchanged. When not even the copy fits, the last saved wall SHALL stay as it was, whole, and the panel and the tab SHALL say that the last changes are not saved.

A page SHALL NOT store a layout made on its own new photo with an older saved photo: not when "Change photo" is pressed, and not when the new photo's file cannot be read, where nothing is written and the save counts as failed. The one layout stored on a photo it was not made on is a change made after the other page saved a new photo ("The panel and the tab show one wall").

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

#### Scenario: No room for the wall photo's file

- **GIVEN** storage with room for the wall but not for the picked photo's file
- **WHEN** the photo is scaled from a marked sofa, the gap is set to 2 in, and the panel page is reloaded
- **THEN** the photo is shown with the same scale and marks, the gap reads 2 in, and the stored photo is smaller than the picked file, its longer side at most 2,400 px

#### Scenario: Not even a smaller copy fits

- **GIVEN** a saved wall with the gap at 1 in, and storage that refuses every write of a new wall photo
- **WHEN** a new photo is scaled from a marked sofa and the panel page is reloaded
- **THEN** before the reload the panel says the last changes are not saved, and after it the saved wall is back with the gap at 1 in

#### Scenario: "Change photo" on a photo that is not saved yet

- **GIVEN** an older wall photo saved, and a new photo scaled whose saves have failed
- **WHEN** storage takes the wall again and "Change photo" is pressed
- **THEN** the stored wall holds the new photo with its own scale, not the older photo

#### Scenario: Leaving "Change photo" while the new photo is still saving

- **GIVEN** an older wall photo saved, and a new photo scaled whose save is still running
- **WHEN** "Change photo" is pressed, the "Wall" select is set to "My wall photo", and the save then lands
- **THEN** the stored file is the new photo's, with the new photo's size, scale and marks

#### Scenario: A change undone while its save is running

- **GIVEN** the panel and the full-size tab open on a saved wall with the gap at 1 in
- **WHEN** the gap is set to 2 in in the panel, and back to 1 in while the save of 2 in is still running
- **THEN** once the saves are over the stored gap is 1 in, both pages read 1 in, and the panel still reads 1 in after a reload

#### Scenario: Back to the sample room while the first photo is saving

- **GIVEN** a saved sample-room wall, and a first wall photo scaled whose save is still running
- **WHEN** the "Wall" select is set to "Sample room" and the saves then land
- **THEN** the panel shows the sample room before and after a reload, and "My wall photo" brings the photo back with its scale

### Requirement: The panel and the tab show one wall

A change made in the panel SHALL show in an open full-size tab without a reload, and a change in the tab SHALL show in the panel.

When one page saves a new wall photo and the other, which has not read it yet, then saves a change of its own, the new photo SHALL stay saved with its own scale, marks and floor line. The later change's layout SHALL be kept on that photo, and the page that made it SHALL then show the wall as saved. This holds for a change saved as a page closes, too.

A page that hears of the other page's save while a save of its own is still running SHALL finish its own first, and the last save wins. A new wall photo that is still being made smaller to fit SHALL NOT be given up for a change saved in the other page meanwhile: it is saved with the layout of the page it was scaled in. Only a print added in the other page meanwhile SHALL win over it. Once saves of the two pages that overlapped have landed, with no change waiting and no photo step open, both pages SHALL show the wall that is stored.

When the page's own save fails, it SHALL keep its unsaved wall on screen under the warning, and SHALL NOT replace it with a wall the other page saved while that save was running.

#### Scenario: A gap set in the tab reaches the panel

- **GIVEN** the panel and the full-size tab open on the same wall
- **WHEN** the gap is set to 1 in in the tab
- **THEN** the panel's gap reads 1 in and its frames are laid out again

#### Scenario: A change made over a photo the other page replaced

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** a new photo is scaled in the panel, and the tab then goes back to the old photo and sets the gap to 2 in
- **THEN** the stored photo is the panel's, with the panel's scale and marks, the stored gap is 2 in, and both pages show that photo

#### Scenario: A change saved while the other page's wall is being read

- **GIVEN** the panel and the tab open, and the panel still reading the wall the tab has just saved
- **WHEN** the gap is set to 2 in in the panel and its save starts before that read ends
- **THEN** the panel and the tab read 2 in, and so does the stored wall

#### Scenario: A new photo saved while the other page's wall is being read

- **GIVEN** an older wall photo saved, and the panel still reading a wall the tab has just saved
- **WHEN** a new photo is scaled in the panel and its save starts before that read ends
- **THEN** the panel shows the new photo, and after the gap is then changed the stored file is still the new photo's, with the new photo's scale

#### Scenario: The other page saves while a new photo is made smaller

- **GIVEN** storage with no room for the picked photo's file, and a new photo scaled in the tab whose smaller copy is still being made
- **WHEN** the gap is set in the panel, and the smaller copy is then ready
- **THEN** the new photo stays on screen in the tab, its smaller copy is stored with its own scale and the tab's gap, and both pages show it

#### Scenario: The other page saves while a new photo fits in no size

- **GIVEN** storage that refuses every write of a new wall photo, and a new photo scaled in the tab whose smaller copy is still being made
- **WHEN** the gap is set in the panel, and the smaller copy is then refused too
- **THEN** the tab still shows the new photo and reads "Last changes not saved", and the stored wall is the panel's

#### Scenario: A print added just as the other page's new photo arrives

- **GIVEN** the panel and the tab on one saved wall photo, and a print hanging in the panel
- **WHEN** a new photo is scaled in the tab, and "Add to my layout" is pressed in the panel just after it has read that wall and before it has drawn it
- **THEN** the older photo's file is never stored again, and both pages show the print on the new photo
