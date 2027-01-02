# Spec Delta

## MODIFIED Requirements

### Requirement: The panel and the tab show one wall

A change made in the panel SHALL show in an open full-size tab without a reload, and a change in the tab SHALL show in the panel.

When one page saves a new wall photo and the other, which has not read it yet, then saves a change of its own, the new photo SHALL stay saved with its own scale, marks and floor line. The later change's layout SHALL be kept on that photo, and the page that made it SHALL then show the wall as saved. This holds for a change saved as a page closes, too.

A page that hears of the other page's save while a save of its own is still running, or while a change of its own waits to be saved, SHALL finish its own first, and the last save wins. A change made while the other page's wall is being read SHALL win over that wall in the same way, and a photo step opened then SHALL stay open. A new wall photo that is still being made smaller to fit SHALL NOT be given up for a change saved in the other page meanwhile: it is saved with the layout of the page it was scaled in. Only a print added in the other page meanwhile SHALL win over it, as it wins over a change made before it or while the wall with that print is being read. Once saves of the two pages that overlapped have landed, with no change waiting and no photo step open, both pages SHALL show the wall that is stored. A waiting change that is put back, or that alters nothing saved, SHALL NOT keep the other page's wall off the screen once its wait is over.

A page in a photo step SHALL NOT show the other page's wall, a print added there included, until the step is left. Leaving the step with the layout as it was SHALL save nothing, on a wall photo too, and the page SHALL then show the stored wall. Picking or scaling a new photo, or leaving the step in a way that changes the layout, is a change of this page and SHALL be saved as one: added frames and prints go, the other page's included, as they do within one page.

When the page's own save fails, it SHALL keep its unsaved wall on screen under the warning, and SHALL NOT replace it with a wall the other page saved while that save was running.

When the saved wall cannot be read again, a page that already shows a wall SHALL keep it on screen, with its added frames and their pictures, and SHALL NOT show the default wall. It SHALL NOT claim that the wall is saved: with no save failed neither line shows, and a warning that shows SHALL stay. The page SHALL read the wall again after its next save, or when the other page saves. When it is a print added in the other page that cannot be read, a save of this page still running SHALL be given up as when it can be read, so that it does not take the print off the stored wall.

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

#### Scenario: A change waiting when the other page saves, then put back

- **GIVEN** the panel and the tab on one wall with the gap at 1 in, and the gap just set to 3 in in the panel and not saved yet
- **WHEN** the tab saves a gap of 2 in, and the panel's gap is then put back to 1 in before it was saved
- **THEN** the panel, the tab and the stored wall read 2 in

#### Scenario: A change not saved yet when the other page's wall has been read

- **GIVEN** the panel and the tab open, and the panel reading the wall the tab has just saved
- **WHEN** the gap is set to 2 in in the panel, and that read ends before the change is saved
- **THEN** the panel, the tab and the stored wall read 2 in, and a photo the tab saved is still the stored one

#### Scenario: A photo step opened while the other page's wall is being read

- **GIVEN** the panel reading the wall the tab has just saved with a gap of 4 in
- **WHEN** "Use my wall photo" is pressed in the panel before that read ends
- **THEN** the upload step stays open, and after "Sample room" is picked the panel's gap reads 4 in

#### Scenario: Out of the upload step after the other page saved

- **GIVEN** the panel and the tab in the sample room, the tab in its upload step
- **WHEN** the gap is set to 2 in in the panel, and the tab then goes back to the sample room
- **THEN** the tab's gap reads 2 in, and the stored gap is still 2 in

#### Scenario: Back to my photo after the other page saved

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** the gap is set to 2 in in the panel, and "Back to my photo" is pressed in the tab
- **THEN** the stored gap is still 2 in, and both pages read 2 in

#### Scenario: A print added while the other page is in a photo step

- **GIVEN** the full-size tab in a photo step, and a print hanging in the panel
- **WHEN** "Add to my layout" is pressed in the panel, the tab leaves the step with its layout as it was, and its gap is set to 2 in once it shows the print
- **THEN** both pages show the print with its picture and a gap of 2 in, and so they do after a reload

#### Scenario: To the sample room after a print was added to the photo wall

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo", and a print hanging in the panel
- **WHEN** "Add to my layout" is pressed in the panel, and "Sample room" is then picked in the tab
- **THEN** both pages show the template in the sample room without the print, and the photo is still stored with its scale

#### Scenario: The saved wall cannot be read again

- **GIVEN** the full-size tab on a saved wall with a gap of 1 in and an added frame, and storage that refuses the next read
- **WHEN** the tab hears that the other page saved
- **THEN** the tab keeps its gap of 1 in and the added frame and shows neither line, and after the gap is then set to 2 in with storage working again the stored wall still holds the frame and the line reads "Saved on this device"

### Requirement: The wall select switches walls without losing the photo

"Sample room" SHALL lay the template out in the sample room and keep any saved wall photo with its scale, one the other page saved meanwhile included. "My wall photo" SHALL return to the saved photo, or to a newer one scaled on this page while its save is still running, and lay the template out on it. With neither, it SHALL open the upload step.

"Sample room" picked in the upload step, before a photo is picked there, only leaves the step: the layout stays as it was. When the other page has saved meanwhile, the page then shows that wall, on its photo if it is on one ("The panel and the tab show one wall"). In the same way, "My wall photo" picked in "Change photo" with the layout unchanged shows the sample room when the other page has switched to it meanwhile; picked again, it stays on the photo.

#### Scenario: To the sample room and back

- **GIVEN** a wall photo scaled from a marked sofa
- **WHEN** the "Wall" select is set to "Sample room" and then to "My wall photo"
- **THEN** the photo is back with the same scale, and "One big, two on each side" sits 8 in above the sofa

#### Scenario: No photo saved yet

- **GIVEN** no saved wall photo
- **WHEN** the "Wall" select is set to "My wall photo"
- **THEN** the planner shows its upload step

#### Scenario: Back to the sample room after the other page saved the first photo

- **GIVEN** no saved wall photo, and the tab in its upload step
- **WHEN** a photo is scaled in the panel, and the tab then goes back to the sample room and at once sets the gap to 2 in
- **THEN** the panel's photo is still stored with its scale, and "My wall photo" shows it in both pages

#### Scenario: Out of the upload step after the other page saved the first photo

- **GIVEN** no saved wall photo, and the tab in its upload step
- **WHEN** a photo is scaled in the panel, the tab then goes back to the sample room, and nothing else is changed
- **THEN** the tab shows the panel's photo wall, the photo is still stored with its scale, and "Sample room" picked again in the tab puts both pages in the sample room

#### Scenario: Back to the photo after the other page went to the sample room

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** "Sample room" is picked in the panel, and "My wall photo" is then picked in the tab, twice
- **THEN** after the first pick the tab shows the sample room, and after the second both pages and the stored wall are on the photo with its scale

#### Scenario: Back to a new photo that is still saving

- **GIVEN** an older wall photo saved, and a new photo scaled whose save is still running
- **WHEN** the "Wall" select is set to "Sample room" and then to "My wall photo", the save lands, the gap is set to 2 in, and the page is reloaded
- **THEN** before and after the reload the new photo is shown with its own scale and marks, and the gap reads 2 in

### Requirement: Two pages never share a print

Each print added from a try SHALL get a frame id that no other page of the extension can give, even one that has not yet reloaded the saved wall. A print's picture SHALL be stored and shown under its own id only, so one page's print never shows or overwrites another page's picture. Walls saved with earlier ids SHALL keep loading with their pictures.

#### Scenario: A stale page adds a print

- **GIVEN** two extension pages on one wall, both before any print, and the second page not told of the first page's save
- **WHEN** the first page adds print P1, and the second page, still on the wall without P1, adds print P2 from a try
- **THEN** P1 and P2 have different frame ids; the second page's write wins, so the store holds P2's picture under `art:<P2's id>` only, and after both pages reload, each shows P2 with P2's picture, never P1's

#### Scenario: An older saved print

- **GIVEN** a wall saved with a print under the id `a1` and its picture under `art:a1`
- **WHEN** the panel opens
- **THEN** the print shows with its picture

### Requirement: Two pages never share an added frame

Each frame added with "Add a frame" in the panel or the tab SHALL get a frame id that no other page of the extension can give, even one that has not yet reloaded the saved wall, so a kept selection or a hanger never lands on another page's frame. Walls saved with earlier ids SHALL keep loading.

#### Scenario: A stale page adds a frame

- **GIVEN** two extension pages on one wall with the same frames, and the second page not told of the first page's save
- **WHEN** the first page adds a frame with "Add a frame", and the second page, still on the wall without it, adds a frame with "Add a frame"
- **THEN** the two added frames have different frame ids

#### Scenario: An older saved frame

- **GIVEN** a wall saved with a frame added under the id `a1`
- **WHEN** the panel opens
- **THEN** the frame shows, and selecting it selects that frame
