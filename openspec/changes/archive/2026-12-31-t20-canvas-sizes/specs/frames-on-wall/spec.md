# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list the live Frames pages other than F2, then C1, G1, G2 and X1 when live, and SHALL be left out, heading included, while none is live. Text whose only purpose is to send the visitor to another page SHALL appear only when that page is live: the hanging height calculator (G3) in the rules and a question, and the gallery wall planner (G1) at six frames. Links to the frame size chart (`/`) SHALL always appear.

#### Scenario: Only the home page and F2 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1 and F2 are live
- **THEN** Related tools holds one card, linking to `/`; no link points to `/how-high-to-hang-pictures` or `/gallery-wall-planner`; and no `href` starts with `#`

#### Scenario: F1, F2 and G1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1, F2 and G1 are live
- **THEN** Related tools holds two cards, linking to `/` and `/gallery-wall-planner`; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1, F2, F3 and G1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1, F2, F3, G1 and the company pages are live
- **THEN** Related tools holds three cards, linking to `/`, `/how-big-is-8x10` and `/gallery-wall-planner` in that order; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4 and G1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1, F2, F3, F4, G1 and the company pages are live
- **THEN** Related tools holds four cards, linking to `/`, `/how-big-is-8x10`, `/measure-picture-frame` and `/gallery-wall-planner` in that order; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4, F5 and G1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1, F2, F3, F4, F5, G1 and the company pages are live
- **THEN** Related tools holds five cards, linking to `/`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator` and `/gallery-wall-planner` in that order; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4, F5, F6 and G1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1, F2, F3, F4, F5, F6, G1 and the company pages are live
- **THEN** Related tools holds six cards, linking to `/`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/gallery-wall-planner` in that order; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4, F5, F6, F7 and G1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1, F2, F3, F4, F5, F6, F7, G1 and the company pages are live
- **THEN** Related tools holds seven cards, linking to `/`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup` and `/gallery-wall-planner` in that order; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1, G2 and X1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1 to F7, P1, P2, G1, G2, X1 and the company pages are live
- **THEN** Related tools holds nine cards: the Frames group linking to `/`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, then the Gallery wall group linking to `/gallery-wall-planner`, `/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator`, in that order; no link points to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1, G2, G3 and X1 are live

- **WHEN** `/frame-sizes-on-wall` is requested while only F1 to F7, P1, P2, G1, G2, G3, X1 and the company pages are live
- **THEN** Related tools holds nine cards: the Frames group linking to `/`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, then the Gallery wall group linking to `/gallery-wall-planner`, `/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator`, in that order, none linking to `/how-high-to-hang-pictures`; the Height rule's text and the answer to "How high should I hang a frame?" each link "hanging height calculator" to `/how-high-to-hang-pictures`; and no `href` starts with `#`

#### Scenario: C1 is live with the other launch pages

- **WHEN** `/frame-sizes-on-wall` is requested while every launch page, C1 included, is live
- **THEN** Related tools holds the groups "Frames", "Canvas" and "Gallery wall" in that order, and its Canvas card links to `/canvas-sizes`, after `/frame-mockup` and before `/gallery-wall-planner`; and no `href` starts with `#`
