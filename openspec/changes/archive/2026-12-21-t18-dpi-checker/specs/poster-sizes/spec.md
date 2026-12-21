# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list the live Posters pages other than P1 and the live pages among F1, F6, F7 and Q2, grouped by hub in header order, and SHALL be left out, heading included, while none is live. Copy that sends the visitor to poster frame sizes SHALL link `/poster-frame-sizes`; copy that sends the visitor to the DPI checker SHALL appear only while that page is live.

#### Scenario: F1 to F7, P1 and G1 are live

- **WHEN** `/poster-sizes` is requested while only F1 to F7, P1, G1, X1 and the company pages are live
- **THEN** Related tools holds one group, "Frames", with three cards linking to `/`, `/poster-frame-sizes` and `/frame-mockup` in that order; the common sizes group and how-to step 1 link "poster frame sizes" to `/poster-frame-sizes`; no link points to `/dpi-checker` or `/poster-board-sizes`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2 and G1 are live

- **WHEN** `/poster-sizes` is requested while only F1 to F7, P1, P2, G1, X1 and the company pages are live
- **THEN** Related tools holds two groups, "Frames" with three cards linking to `/`, `/poster-frame-sizes` and `/frame-mockup` in that order, then "Posters" with one card linking to `/poster-board-sizes`; the common sizes group and how-to step 1 link "poster frame sizes" to `/poster-frame-sizes`; no link points to `/dpi-checker`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1 and Q2 are live

- **WHEN** `/poster-sizes` is requested while F1 to F7, P1, P2, Q2, G1, X1 and the company pages are live
- **THEN** Related tools holds three groups, "Frames" with three cards linking to `/`, `/poster-frame-sizes` and `/frame-mockup` in that order, then "Posters" with one card linking to `/poster-board-sizes`, then "Print quality" with one card linking to `/dpi-checker`; the common sizes group and how-to step 1 link "poster frame sizes" to `/poster-frame-sizes`; the how-to's "What file you have" ends "Check your file in the DPI checker." with "DPI checker" linking to `/dpi-checker`; and no `href` starts with `#`
