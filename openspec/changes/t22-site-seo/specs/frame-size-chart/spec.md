# Spec Delta

## MODIFIED Requirements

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
