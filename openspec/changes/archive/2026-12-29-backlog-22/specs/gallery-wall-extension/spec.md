# Gallery Wall Extension delta

## MODIFIED Requirements

### Requirement: The panel toolbar holds the wall, the units and "Open full size"

Above the planner the panel SHALL show a native select labelled "Wall" with "Sample room" and "My wall photo", an in | cm control labelled "Units", and an icon button named "Open full size". While a wall photo is saved, a line SHALL read "Your wall is saved on this device".

After a save that failed, that line's place SHALL hold a warning icon and "Your last changes are not saved on this device" instead, with or without a wall photo, until a save lands or the saved wall is read again. A screen reader SHALL be told when the warning appears, without losing focus. While the saved wall has not been read, or cannot be, and no save has failed, neither line SHALL show.

#### Scenario: The toolbar on a first open

- **GIVEN** no saved wall
- **WHEN** the panel page opens
- **THEN** the "Wall" select reads "Sample room", "Units" reads "in", the "Open full size" button is present, each control is at least 44 px tall, and the saved line is not shown

#### Scenario: A save that fails in the panel

- **GIVEN** the panel on the sample room, and storage that refuses the wall
- **WHEN** the gap is set to 2 in
- **THEN** the line under the toolbar reads "Your last changes are not saved on this device", in a live region, and "Your wall is saved on this device" is not shown

#### Scenario: The next save lands

- **GIVEN** the panel on a saved wall photo, showing the warning after a failed save
- **WHEN** storage takes the wall again and the gap is changed
- **THEN** the line reads "Your wall is saved on this device" and the warning is gone

### Requirement: The wall is saved on this device

The extension SHALL keep the planner's wall on the device: the template, the gap, the sizes, hand moves, added and removed frames, prints added from shops with their pictures, the group's move, the hangers, the view, and the wall photo with its scale, marks and floor line. Reopening the panel or the tab, or restarting Chrome, SHALL bring back the same wall. Open dialogs and pickers SHALL NOT be kept.

When the device has no room for an added print's picture, the wall SHALL be saved without that picture: the print's frame and every later change are kept, and after a reload the frame hangs plain, at its size.

A wall photo SHALL be kept as the file the visitor picked. When the device has no room for that file, the extension SHALL keep a smaller copy of the same photo instead, its longer side at most 2,400 px, with the scale, the marks and the floor line unchanged. When not even the copy fits, the last saved wall SHALL stay as it was, whole, and the panel and the tab SHALL say that the last changes are not saved.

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

### Requirement: "Open full size" opens the planner in its own tab

"Open full size" SHALL open the extension's tab page with G1's desktop widget on the same saved wall. The tab's top bar SHALL hold the icon, the `h1` "Gallery Wall Layout Generator", the saved line, the "Wall" select and "Units".

The saved line SHALL read "Saved on this device" once the saved wall has been read. After a save that failed it SHALL be a warning icon and "Last changes not saved" instead, until a save lands or the saved wall is read again. A screen reader SHALL be told when the warning appears, without losing focus. While the saved wall has not been read, or cannot be, and no save has failed, the line SHALL NOT show.

#### Scenario: Opening the full-size tab

- **GIVEN** the panel with "Grid of nine" picked
- **WHEN** "Open full size" is pressed
- **THEN** a new tab opens on the extension's tab page, its `h1` reads "Gallery Wall Layout Generator", and its widget shows nine frames, A to I, in the desktop layout

#### Scenario: A save that fails in the tab

- **GIVEN** the full-size tab reading "Saved on this device", and storage that refuses the wall
- **WHEN** the gap is set to 2 in
- **THEN** the top bar reads "Last changes not saved", in a live region, and no longer reads "Saved on this device"

#### Scenario: Storage that cannot be read

- **GIVEN** a browser that lets the extension store nothing
- **WHEN** the full-size tab opens
- **THEN** the planner starts fresh and the top bar shows neither line

### Requirement: The panel and the tab show one wall

A change made in the panel SHALL show in an open full-size tab without a reload, and a change in the tab SHALL show in the panel.

When one page saves a new wall photo and the other, which has not read it yet, then saves a change of its own, the new photo SHALL stay saved with its own scale, marks and floor line. The later change's layout SHALL be kept on that photo, and the page that made it SHALL then show the wall as saved. This holds for a change saved as a page closes, too.

#### Scenario: A gap set in the tab reaches the panel

- **GIVEN** the panel and the full-size tab open on the same wall
- **WHEN** the gap is set to 1 in in the tab
- **THEN** the panel's gap reads 1 in and its frames are laid out again

#### Scenario: A change made over a photo the other page replaced

- **GIVEN** the panel and the tab on one saved wall photo, the tab in "Change photo"
- **WHEN** a new photo is scaled in the panel, and the tab then goes back to the old photo and sets the gap to 2 in
- **THEN** the stored photo is the panel's, with the panel's scale and marks, the stored gap is 2 in, and both pages show that photo

### Requirement: The wall select switches walls without losing the photo

"Sample room" SHALL lay the template out in the sample room and keep any saved wall photo with its scale, one the other page saved meanwhile included. "My wall photo" SHALL return to the saved photo and lay the template out on it, or open the upload step when no photo is saved.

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
- **WHEN** a photo is scaled in the panel, and the tab then goes back to the sample room and sets the gap to 2 in
- **THEN** the panel's photo is still stored with its scale, and "My wall photo" shows it in both pages

### Requirement: The page is read only on the click

The extension SHALL read a page only when "Try on my wall" is chosen on it, and only that page's frame. It SHALL take the image, the print's title, the host name and the print sizes, and nothing else. The title SHALL be the page's own title, unless the click was on a link to another page, or on a picture inside one: then it SHALL come from the words of the links to that address, query included, in this order: a heading in the link or beside it in its card (the box around it with no link elsewhere), the link's text, its `aria-label`, its picture's alternative text. Words that name no print SHALL be passed over: a price, a size alone, a file name, a button's words such as "Quick view" or "Shop now", and words that links to other pages carry too. A link to the same path is never another page's here, whatever its query. Nor is another address on the same site whose last path part and query are the same, a variant's query aside.

With none left, the title SHALL be a heading from a wider card around the link, if there is one. The wider card may also hold links to this print's variants (the same path, only `variant` differing), "Add to cart" links (`add-to-cart` as the only query), and links to other pages. It ends before the first box that holds a picture outside a link to this print or its variants, a link to the same path or to this page with any other query, or the page's own heading, or that is a section of the page. With no heading there either, the title SHALL be the page's. A link to the page itself (its canonical address counts), to the clicked picture's own file or to any image file is not a link to another page. When the page cannot be read, the try SHALL still open with no size found.

#### Scenario: A page that cannot be read

- **GIVEN** an image on a page where Chrome blocks extensions from reading it
- **WHEN** "Try on my wall" is chosen
- **THEN** the panel opens on the try with no size found and the width and height fields open

#### Scenario: A print in a shop's grid

- **GIVEN** a page headed "Wall Art" whose prints each link to their own page, one link holding the heading "Blue Hour", the text "From $24" and the text "18 x 24 in"
- **WHEN** "Try on my wall" is chosen on that print's picture or on its link
- **THEN** the try is titled "Blue Hour", and its only size is "18 × 24 in"

#### Scenario: A print's name beside its link

- **GIVEN** a page headed "Wall Art" with cards whose link holds only the picture, the name "Blue Hour" being a heading in the same card outside the link
- **WHEN** "Try on my wall" is chosen on that picture
- **THEN** the try is titled "Blue Hour"

#### Scenario: Links that differ only in their query

- **GIVEN** a page linking to "/product?id=1" with the words "Blue Hour, 18 x 24 in" and to "/product?id=2" with the words "Red Dune, 24 x 36 in"
- **WHEN** "Try on my wall" is chosen on the first link
- **THEN** the try is titled from the first link's words, and its only size is "18 × 24 in"

#### Scenario: A link with no words of its own

- **GIVEN** a page headed "Blue Hour Print" with a link to another page that reads only "See the print"
- **WHEN** "Try on my wall" is chosen on the link
- **THEN** the try is titled "Blue Hour Print" and has no size found

#### Scenario: A picture linked to its own full-size file

- **GIVEN** a product page whose picture links to that picture's image file
- **WHEN** "Try on my wall" is chosen on the picture
- **THEN** the try takes the page's title and the sizes in the page text

#### Scenario: A swatch or an artist link in the print's card

- **GIVEN** a page headed "Wall Art" with cards whose link holds only a picture with no alternative text, each card also holding the heading "Blue Hour" and a link to the same print with `?variant=2`, a text link to the artist's page, or an "Add to cart" link with `?add-to-cart=7`
- **WHEN** "Try on my wall" is chosen on that picture
- **THEN** the try is titled "Blue Hour"

#### Scenario: The name of the print next to it

- **GIVEN** a page headed "Wall Art" where a link holding only a picture sits in one box with another print's picture and its heading "Red Dune", or with "/product?id=2" and "Red Dune" when the click was on "/product?id=1"
- **WHEN** "Try on my wall" is chosen on the first picture
- **THEN** the try is titled "Wall Art"

#### Scenario: One print at two addresses

- **GIVEN** a page headed "Wall Art" linking to "/collections/art/products/blue-hour" and, under "Recently viewed", to "/products/blue-hour", both links reading "Blue Hour"
- **WHEN** "Try on my wall" is chosen on either link
- **THEN** the try is titled "Blue Hour"

#### Scenario: The picture and the name at two addresses

- **GIVEN** a card whose picture links to "/collections/art/products/blue-hour" with no words, and whose heading "Blue Hour" links to "/products/blue-hour"
- **WHEN** "Try on my wall" is chosen on the picture
- **THEN** the try is titled "Blue Hour"
