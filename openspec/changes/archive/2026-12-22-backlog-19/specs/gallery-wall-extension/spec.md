## MODIFIED Requirements

### Requirement: Right-clicking an image offers "Try on my wall"

The extension SHALL add one context-menu item, "Try on my wall", shown for images and for links on `http` and `https` pages only, so a print drawn as a CSS background inside a link is offered too. Choosing it SHALL open the side panel in that window on the try for that image. Chosen on a link, the try SHALL take the picture inside the link: an image, or a CSS background image of the link or of an element inside it. A link with no picture SHALL still open the try, with no picture.

#### Scenario: The menu item on an image

- **WHEN** the extension is installed or updated
- **THEN** one menu item titled "Try on my wall" exists, for the `image` and `link` contexts, on `http://*/*` and `https://*/*` pages

#### Scenario: Choosing it opens the panel on the print

- **GIVEN** a shop page with a print image that is in no link to another page, and the panel closed
- **WHEN** "Try on my wall" is chosen on the image
- **THEN** the side panel opens in that window and shows "What size is it?" with the print's picture, "From <the page's host>" and the page's title

#### Scenario: A print drawn as a link's background

- **GIVEN** a shop page whose print is a CSS background image on an element inside a link that holds no words, and the panel closed
- **WHEN** "Try on my wall" is chosen on the link
- **THEN** the side panel opens on the try with that background image as the print's picture, "From <the page's host>" and the page's title

#### Scenario: A link with no picture

- **GIVEN** a page with a text link that holds no image and no background image
- **WHEN** "Try on my wall" is chosen on the link
- **THEN** the side panel opens on the try with no picture, and the sizes come from the link's own words

### Requirement: The page is read only on the click

The extension SHALL read a page only when "Try on my wall" is chosen on it, and only that page's frame. It SHALL take the image, the print's title, the host name and the print sizes, and nothing else. The title SHALL be the page's own title, unless the click was on a link to another page, or on a picture inside one: then it SHALL come from the words of the links to that address, query included, in this order: a heading in the link or beside it in its card, the link's text, its `aria-label`, its picture's alternative text. Words that name no print SHALL be passed over: a price, a size alone, a file name, a button's words such as "Quick view" or "Shop now", and words that links to other pages carry too. With none left, the title SHALL be the page's. A link to the page itself (its canonical address counts), to the clicked picture's own file or to any image file is not a link to another page. When the page cannot be read, the try SHALL still open with no size found.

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

### Requirement: The sizes come from the page text

The try SHALL list each print size in the page text once, in page order, up to eight. When the click was on a link to another page, or on a picture inside one, it SHALL read only that link's own words in place of the page text, because the rest of the page lists other prints; a file name is not read. It SHALL read W × H in inches, centimetres or millimetres, written with "x", "×" or "by", with or without unit marks; a size with no unit SHALL count as inches. Sides under 3 in or over 120 in, and sizes in pixels, SHALL be left out.

#### Scenario: The forms the canvas names

- **WHEN** the page text holds "24 x 36 in", "60 × 90 cm" and "24x36"
- **THEN** the chips read "24 × 36 in" and "60 × 90 cm", and "24x36" is the same size as the first

#### Scenario: Numbers that are not print sizes

- **WHEN** the page text holds "1920x1080", "1920 x 1080 px" and "2 x 2 in"
- **THEN** no size is found

#### Scenario: Other prints' sizes on the page

- **GIVEN** a grid of prints whose clicked link holds no size, while other prints on the page list "24 x 36 in" and "12 x 16 in"
- **WHEN** "Try on my wall" is chosen on that link
- **THEN** no size is found

### Requirement: The size step asks for the size the visitor would buy

"What size is it?" SHALL show the sizes found as chips, then "Other size", a Frame choice of Unframed or a 1 in frame (Unframed first), and "Hang it on my wall". One size found SHALL be picked. With several, none SHALL be picked and the button SHALL wait, saying why. With none, the step SHALL say "No size found for this print. Type the one you'd buy." With none, or with "Other size", width and height fields SHALL open.

#### Scenario: Several sizes found

- **GIVEN** a page listing 12 × 16 in, 18 × 24 in and 24 × 36 in
- **WHEN** the try opens
- **THEN** no chip is pressed, "Hang it on my wall" is disabled, and the line beside it reads "Pick a size first: this page lists three."
- **AND** pressing "24 × 36 in" enables the button

#### Scenario: One size found

- **GIVEN** a page listing only 24 × 36 in
- **WHEN** the try opens
- **THEN** "24 × 36 in" is pressed and "Hang it on my wall" is enabled

#### Scenario: No size found

- **GIVEN** a print with no size found
- **WHEN** the try opens
- **THEN** the step reads "No size found for this print. Type the one you'd buy.", the width and height fields are open and "Hang it on my wall" waits until both hold a length
