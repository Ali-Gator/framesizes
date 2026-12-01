# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list the live Frames pages other than F7, then P1 and G1 when live, and SHALL be left out, heading included, while none is live.

#### Scenario: F1, F2, F3, F4, F5, F6, F7 and G1 are live

- **WHEN** `/frame-mockup` is requested while only F1, F2, F3, F4, F5, F6, F7, G1 and the company pages are live
- **THEN** Related tools holds seven cards, linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/gallery-wall-planner` in that order; no link points to `/poster-sizes`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1 and G1 are live

- **WHEN** `/frame-mockup` is requested while only F1 to F7, P1, G1 and the company pages are live
- **THEN** Related tools holds eight cards: the Frames group linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator` and `/poster-frame-sizes`, the Posters group linking to `/poster-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order; and no `href` starts with `#`
