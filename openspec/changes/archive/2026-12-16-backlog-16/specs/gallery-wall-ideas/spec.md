## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list the live Gallery wall pages other than G2 and F1, grouped by hub in header order, and SHALL be left out, heading included, while none is live. The answer paragraph's "16x20 frames" and the family section's first "8x10" SHALL link to `/`; other frame sizes named in the copy MAY link to `/` or stay plain text. Links to G3 and G4 SHALL appear only while those pages are live.

#### Scenario: F1 to F7, P1, P2, G1 and G2 are live

- **WHEN** `/gallery-wall-ideas` is requested while only F1 to F7, P1, P2, G1, G2, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with two cards linking to `/gallery-wall-planner` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/how-high-to-hang-pictures` or `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1, G2 and G3 are live

- **WHEN** `/gallery-wall-ideas` is requested while only F1 to F7, P1, P2, G1, G2, G3, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with three cards linking to `/gallery-wall-planner`, `/how-high-to-hang-pictures` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2 and G1 to G4 are live

- **WHEN** `/gallery-wall-ideas` is requested while only F1 to F7, P1, P2, G1 to G4, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/`, then "Gallery wall" with four cards linking to `/gallery-wall-planner`, `/how-high-to-hang-pictures`, `/guides/how-to-make-a-gallery-wall` and `/extensions/gallery-wall-layout-generator` in that order; and no `href` starts with `#`
