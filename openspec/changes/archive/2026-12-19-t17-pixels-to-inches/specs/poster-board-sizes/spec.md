# Spec Delta

## MODIFIED Requirements

### Requirement: The how-to gives page counts and pixel sizes

Step 3 of "How to choose a poster board" SHALL list the Letter pages each board holds, link "poster sizes" to `/poster-sizes`, give the 300 DPI pixel sizes of 22x28 and the open 48x36, and link Pixels to inches only while that page is live.

#### Scenario: Step 3 before Pixels to inches is live

- **WHEN** `/poster-board-sizes` is requested while Q1 is not live
- **THEN** step 3 reads "Letter pages that fit: 1 on 14x22 or 16x20, 4 on 22x28 or 20x30, 6 on 24x36, 9 on 30x40, 8 on the 40x28 tri-fold and 12 on the 48x36.", links "poster sizes" to `/poster-sizes`, says a 22x28 print is 6600 × 8400 px and the open 48x36 is 14400 × 10800 px at 300 DPI, and holds no link to `/pixels-to-inches`

#### Scenario: Step 3 with Pixels to inches live

- **WHEN** `/poster-board-sizes` is requested while Q1 is live
- **THEN** step 3 reads "Letter pages that fit: 1 on 14x22 or 16x20, 4 on 22x28 or 20x30, 6 on 24x36, 9 on 30x40, 8 on the 40x28 tri-fold and 12 on the 48x36.", links "poster sizes" to `/poster-sizes`, says a 22x28 print is 6600 × 8400 px and the open 48x36 is 14400 × 10800 px at 300 DPI, and ends with "Convert other sizes with Pixels to inches.", linking "Pixels to inches" to `/pixels-to-inches`

### Requirement: The page links only to live pages

Related tools SHALL list the live Posters pages other than P2 and the live pages among F1, F6 and Q1, grouped by hub in header order, and SHALL be left out, heading included, while none is live. Copy that sends the visitor to poster sizes SHALL link `/poster-sizes`; a link to Pixels to inches SHALL appear only while that page is live.

#### Scenario: F1 to F7, P1, P2 and G1 are live

- **WHEN** `/poster-board-sizes` is requested while only F1 to F7, P1, P2, G1, X1 and the company pages are live
- **THEN** Related tools holds two groups, "Frames" with cards linking to `/` and `/poster-frame-sizes` in that order, then "Posters" with one card linking to `/poster-sizes`; how-to step 3 links "poster sizes" to `/poster-sizes`; no link points to `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: F1 to F7, P1, P2, G1 and Q1 are live

- **WHEN** `/poster-board-sizes` is requested while Q1 is live with F1 to F7, P1, P2, G1, X1 and the company pages
- **THEN** Related tools holds three groups, "Frames" with cards linking to `/` and `/poster-frame-sizes` in that order, then "Posters" with one card linking to `/poster-sizes`, then "Print quality" with one card linking to `/pixels-to-inches`; how-to step 3 links "poster sizes" to `/poster-sizes` and "Pixels to inches" to `/pixels-to-inches`; and no `href` starts with `#`
