## MODIFIED Requirements

### Requirement: The wall is saved on this device

The extension SHALL keep the planner's wall on the device: the template, the gap, the sizes, hand moves, added and removed frames, prints added from shops with their pictures, the group's move, the hangers, the view, and the wall photo with its scale, marks and floor line. Reopening the panel or the tab, or restarting Chrome, SHALL bring back the same wall. Open dialogs and pickers SHALL NOT be kept.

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

### Requirement: The wall select switches walls without losing the photo

"Sample room" SHALL lay the template out in the sample room and keep any saved wall photo with its scale, one the other page saved meanwhile included. "My wall photo" SHALL return to the saved photo, or to a newer one scaled on this page while its save is still running, and lay the template out on it. With neither, it SHALL open the upload step.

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

#### Scenario: Back to a new photo that is still saving

- **GIVEN** an older wall photo saved, and a new photo scaled whose save is still running
- **WHEN** the "Wall" select is set to "Sample room" and then to "My wall photo", the save lands, the gap is set to 2 in, and the page is reloaded
- **THEN** before and after the reload the new photo is shown with its own scale and marks, and the gap reads 2 in

### Requirement: The page is read only on the click

The extension SHALL read a page only when "Try on my wall" is chosen on it, and only that page's frame. It SHALL take the image, the print's title, the host name and the print sizes, and nothing else. The title SHALL be the page's own title, unless the click was on a link to another page, or on a picture inside one: then it SHALL come from the words of the links to that address, query included, in this order: a heading in the link or beside it in its card (the box around it with no link elsewhere), the link's text, its `aria-label`, its picture's alternative text. Words that name no print SHALL be passed over: a price, a size alone, a file name, a button's words such as "Quick view" or "Shop now", and words that links to other pages carry too. A link to the same path is never another page's here, whatever its query. Nor is another address on the same site whose last path part and query are the same, a variant's query aside. Where that last part is a fixed word ("p", "detail" or "details") and the address has no query but a variant's, the part before it SHALL be the same too.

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

#### Scenario: Prints whose addresses end in the same word

- **GIVEN** a page headed "Wall Art" linking to "/blue-hour/p" and "/red-dune/p", each link reading "Limited edition" and then its print's name
- **WHEN** "Try on my wall" is chosen on the first link
- **THEN** the try is titled "Blue Hour"

#### Scenario: The next print's name where addresses end in the same word

- **GIVEN** a page headed "Wall Art" where a link to "/blue-hour/p" holds only a picture with no alternative text, in one box with the heading "Red Dune" linked to "/red-dune/p"
- **WHEN** "Try on my wall" is chosen on that picture
- **THEN** the try is titled "Wall Art"
