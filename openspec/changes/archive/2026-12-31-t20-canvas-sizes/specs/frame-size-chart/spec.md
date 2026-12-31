# Spec Delta

## MODIFIED Requirements

### Requirement: The page follows the approved outline

The HTML the server returns for `/` SHALL hold the page's sections in this order, under these headings: the `h1`, the answer paragraph, the widget titled "Frame size chart" (`h2`), "The six most common frame sizes" (`h2`), "Frame size by image size" (`h2`), "Large, square and horizontal frame sizes" (`h2`, with one `h3` per group), "How to choose a frame size" (`h2`, three `h3`), "Frame size questions" (`h2`, one `h3` per question), then "Related tools" (`h2`, one `h3` per hub group) while a related page is live.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/` is requested
- **THEN** the response HTML holds those six `h2` headings in that order after the single `h1`, the `h3` headings "Large frame sizes", "Square frame sizes" and "Horizontal frame sizes", and one `h3` per question

#### Scenario: The outline with F2 live

- **WHEN** `/` is requested while only the home page and F2 are live
- **THEN** the six `h2` headings are followed by "Related tools", whose one `h3` is "Frames"

#### Scenario: The outline with F2 and G1 live

- **WHEN** `/` is requested while only the home page, F2 and G1 are live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames" and "Gallery wall", in that order

#### Scenario: The outline with P1 and G1 live

- **WHEN** `/` is requested while F1 to F7, P1, G1 and the company pages are live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames", "Posters" and "Gallery wall", in that order

#### Scenario: The outline with P1, PH1 and G1 live

- **WHEN** `/` is requested while F1 to F7, P1, P2, PH1, G1 to G4, X1 and the company pages are live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames", "Posters", "Photo prints" and "Gallery wall", in that order

#### Scenario: The outline with P1, PH1, C1 and G1 live

- **WHEN** `/` is requested while every launch page, C1 included, is live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames", "Posters", "Photo prints", "Canvas" and "Gallery wall", in that order

### Requirement: The page links only to live pages

The related tools section SHALL list the live pages of the page's own hub and the live pages it must link to in other hubs (P1, P2, PH1, C1, G1), and SHALL be left out entirely, heading included, while none of them is live. The "See it on my wall" button and a sentence whose only purpose is to send the visitor to another page SHALL appear only when that page is live.

#### Scenario: No other page is live

- **WHEN** `/` is requested while only the home page is live
- **THEN** the response HTML has no "Related tools" heading, no "See it on my wall" link, and no `href` that starts with `#`

#### Scenario: Only F2 is live besides the home page

- **WHEN** `/` is requested while only the home page and F2 are live
- **THEN** the response HTML has a "See it on my wall" link and a "frame sizes on your wall" link to `/frame-sizes-on-wall`, a "Related tools" heading with one card linking there, and no `href` that starts with `#`

#### Scenario: A related page goes live

- **WHEN** the related tools section is rendered with the poster sizes page live
- **THEN** it holds the heading "Related tools", the group "Posters" and one card linking to `/poster-sizes`

#### Scenario: F2 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2 and G1 are live
- **THEN** the response HTML has a "See it on my wall" link, a "Related tools" heading with two cards, linking to `/frame-sizes-on-wall` and `/gallery-wall-planner`, and no `href` that starts with `#`

#### Scenario: F2, F3 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "Related tools" heading with three cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "Related tools" heading with four cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4, F5 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "frame and mat size calculator" link to `/frame-mat-calculator` in "Frame size by image size", a "Related tools" heading with five cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4, F5, F6 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, F6, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "frame and mat size calculator" link to `/frame-mat-calculator` in "Frame size by image size", a "Related tools" heading with six cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4, F5, F6, F7 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, F6, F7, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "frame and mat size calculator" link to `/frame-mat-calculator` in "Frame size by image size", a "Related tools" heading with seven cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2 to F7, P1 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, F6, F7, P1, G1 and the company pages are live
- **THEN** the "Large frame sizes" column ends with "See all poster sizes." linking "poster sizes" to `/poster-sizes`, and "Related tools" holds eight cards: the Frames group linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, the Posters group linking to `/poster-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order, and no `href` starts with `#`

#### Scenario: F2 to F7, P1, P2, G1, G2 and X1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2 to F7, P1, P2, G1, G2, X1 and the company pages are live
- **THEN** "Related tools" holds nine cards: the Frames group linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, the Posters group linking to `/poster-sizes` and `/poster-board-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order, and no `href` starts with `#`

#### Scenario: F2 to F7, P1, P2, PH1 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2 to F7, P1, P2, PH1, G1 to G4, X1 and the company pages are live
- **THEN** the "Stay with a standard size" column ends with "Order the print in one of the standard photo print sizes." linking "standard photo print sizes" to `/photo-print-sizes`, and "Related tools" holds ten cards: the Frames group linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, the Posters group linking to `/poster-sizes` and `/poster-board-sizes`, the Photo prints group linking to `/photo-print-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order, and no `href` starts with `#`

#### Scenario: C1 is live with the other launch pages

- **WHEN** `/` is requested while every launch page, C1 included, is live
- **THEN** the "Related tools" cards link to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup`, `/poster-sizes`, `/poster-board-sizes`, `/photo-print-sizes`, `/canvas-sizes` and `/gallery-wall-planner` in that order, and no `href` starts with `#`
