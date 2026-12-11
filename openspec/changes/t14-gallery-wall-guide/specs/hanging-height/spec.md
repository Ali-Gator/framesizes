# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list F2 under Frames, then the live Gallery wall pages other than G3 under Gallery wall, grouped by hub in header order. The link to `/frame-sizes-on-wall` in the steps and to `/gallery-wall-planner` in the common cases SHALL always appear; a link to G4 SHALL appear only while G4 is live.

#### Scenario: F1 to F7, P1, P2, G1, G2 and G3 are live

- **WHEN** `/how-high-to-hang-pictures` is requested while only F1 to F7, P1, P2, G1, G2, G3, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/frame-sizes-on-wall`, then "Gallery wall" with three cards linking to `/gallery-wall-planner`, `/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator` in that order; no link points to `/guides/how-to-make-a-gallery-wall`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2 and G1 to G4 are live

- **WHEN** `/how-high-to-hang-pictures` is requested while only F1 to F7, P1, P2, G1 to G4, X1 and the company pages are live
- **THEN** Related tools holds "Frames" with one card linking to `/frame-sizes-on-wall`, then "Gallery wall" with four cards linking to `/gallery-wall-planner`, `/gallery-wall-ideas`, `/guides/how-to-make-a-gallery-wall` and `/extensions/gallery-wall-layout-generator` in that order; and no `href` starts with `#`
