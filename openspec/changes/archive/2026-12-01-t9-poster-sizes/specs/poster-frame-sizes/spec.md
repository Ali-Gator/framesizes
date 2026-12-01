# Spec Delta

## MODIFIED Requirements

### Requirement: The how-to links to poster sizes only when that page is live

Step 1 of "How to choose a poster frame" SHALL link "poster sizes" to `/poster-sizes` only while P1 is live; otherwise the step ends after "Most posters come in a standard size." Step 2 SHALL give the 1 to 4 in (2.5 to 10.2 cm) border range from the engine.

#### Scenario: P1 not live

- **WHEN** `/poster-frame-sizes` is requested while P1 is not live
- **THEN** step 1 reads "Width first, edge to edge. Most posters come in a standard size.", step 2 gives the border range as 1 to 4 in (2.5 to 10.2 cm), and no link points to `/poster-sizes`

#### Scenario: P1 live

- **WHEN** `/poster-frame-sizes` is requested while P1 is live
- **THEN** step 1 reads "Width first, edge to edge. Most posters come in a standard size. The poster sizes page lists them.", with "poster sizes" linking to `/poster-sizes`, and step 2 gives the border range as 1 to 4 in (2.5 to 10.2 cm)

### Requirement: The page links only to live pages

Related tools SHALL list the live Frames pages other than F6, then P1 when live, and SHALL be left out, heading included, while none is live.

#### Scenario: F1, F2, F3, F4, F5, F6 and G1 are live

- **WHEN** `/poster-frame-sizes` is requested while only F1, F2, F3, F4, F5, F6, G1 and the company pages are live
- **THEN** Related tools holds five cards, linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame` and `/frame-mat-calculator` in that order; no link points to `/poster-sizes`; and no `href` starts with `#`

#### Scenario: F1, F2, F3, F4, F5, F6, F7 and G1 are live

- **WHEN** `/poster-frame-sizes` is requested while only F1, F2, F3, F4, F5, F6, F7, G1 and the company pages are live
- **THEN** Related tools holds six cards, linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator` and `/frame-mockup` in that order; no link points to `/poster-sizes`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1 and G1 are live

- **WHEN** `/poster-frame-sizes` is requested while only F1 to F7, P1, G1 and the company pages are live
- **THEN** Related tools holds seven cards: the Frames group linking to `/`, `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator` and `/frame-mockup`, then the Posters group linking to `/poster-sizes`, in that order; and no `href` starts with `#`
