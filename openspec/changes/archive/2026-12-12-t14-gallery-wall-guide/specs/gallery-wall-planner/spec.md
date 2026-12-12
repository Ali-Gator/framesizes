# Spec Delta

## MODIFIED Requirements

### Requirement: The planner links only to live pages

Related tools SHALL list F1 and F2 under Frames, then the live Gallery wall pages other than G1 under Gallery wall, groups in the site's hub order, and SHALL be left out, heading included, while none is live. Links to the hanging height calculator (G3) in the rules and a question SHALL appear only when G3 is live.

#### Scenario: The planner with F1, F2 and G1 live

- **WHEN** `/gallery-wall-planner` is requested while F1, F2, G1 and the extension page X1 are live, and no other Gallery wall page is
- **THEN** Related tools holds a "Frames" group with two cards linking to `/` and `/frame-sizes-on-wall`, then a "Gallery wall" group with one card linking to `/extensions/gallery-wall-layout-generator`; no link points to `/how-high-to-hang-pictures`, `/gallery-wall-ideas` or `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: The planner with F1, F2, G1 and G2 live

- **WHEN** `/gallery-wall-planner` is requested while F1, F2, G1, G2 and the extension page X1 are live, and no other Gallery wall page is
- **THEN** Related tools holds a "Frames" group with two cards linking to `/` and `/frame-sizes-on-wall`, then a "Gallery wall" group with two cards linking to `/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/how-high-to-hang-pictures` or `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: The planner with F1, F2, G1, G2 and G3 live

- **WHEN** `/gallery-wall-planner` is requested while F1, F2, G1, G2, G3 and the extension page X1 are live, and no other Gallery wall page is
- **THEN** Related tools holds a "Frames" group with two cards linking to `/` and `/frame-sizes-on-wall`, then a "Gallery wall" group with three cards linking to `/gallery-wall-ideas`, `/how-high-to-hang-pictures` and `/extensions/gallery-wall-layout-generator` in that order; the Height rule's text and the answer to "How high should a gallery wall hang?" each link "hanging height calculator" to `/how-high-to-hang-pictures`; no link points to `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: The planner with F1, F2 and G1 to G4 live

- **WHEN** `/gallery-wall-planner` is requested while F1, F2, G1, G2, G3, G4 and the extension page X1 are live
- **THEN** Related tools holds a "Frames" group with two cards linking to `/` and `/frame-sizes-on-wall`, then a "Gallery wall" group with four cards linking to `/gallery-wall-ideas`, `/how-high-to-hang-pictures`, `/guides/how-to-make-a-gallery-wall` and `/extensions/gallery-wall-layout-generator` in that order; the Height rule's text and the answer to "How high should a gallery wall hang?" each link "hanging height calculator" to `/how-high-to-hang-pictures`; and no `href` starts with `#`
