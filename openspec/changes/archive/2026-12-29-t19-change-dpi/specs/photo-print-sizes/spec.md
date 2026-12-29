# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list F1, F3 and F7 under Frames, then PH2, Q1, Q2 and Q3 when live. The copy SHALL link "Frame size chart" to `/` where it mentions framing, and SHALL link the DPI checker only once it is live.

#### Scenario: PH1 live with Q1, Q2 and PH2 not live

- **WHEN** `/photo-print-sizes` is requested while Q1, Q2 and PH2 are not live
- **THEN** Related tools holds three cards, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order; the enlargements paragraph and step 1 link "Frame size chart" to `/`; no link points to `/dpi-checker`, `/art-print-sizes` or `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: PH1 and PH2 live with Q1 and Q2 not live

- **WHEN** `/photo-print-sizes` is requested while PH2 is live and Q1 and Q2 are not
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, and Photo prints, linking to `/art-print-sizes`; the enlargements paragraph and step 1 link "Frame size chart" to `/`; no link points to `/dpi-checker` or `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: PH1, PH2 and Q1 live with Q2 not live

- **WHEN** `/photo-print-sizes` is requested while PH2 and Q1 are live and Q2 is not
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, Photo prints, linking to `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches`; the enlargements paragraph and step 1 link "Frame size chart" to `/`; no link points to `/dpi-checker`; and no `href` starts with `#`

#### Scenario: PH1, PH2, Q1 and Q2 live

- **WHEN** `/photo-print-sizes` is requested while PH2, Q1 and Q2 are live
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, Photo prints, linking to `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker` in that order; the enlargements paragraph and step 1 link "Frame size chart" to `/`
- **AND** "DPI checker" links to `/dpi-checker` in three sentences: the how-to step "How many pixels does it have?" ending "The DPI checker tells you how sharp your file will print.", the answer to "What is the 4x6 print size in pixels?" ending "To check how sharp your file will print, use the DPI checker.", and the enlargements paragraph's "To see how sharp your file will print, use the DPI checker."; and no `href` starts with `#`

#### Scenario: PH1, PH2, Q1, Q2 and Q3 live

- **WHEN** `/photo-print-sizes` is requested while PH2, Q1, Q2 and Q3 are live
- **THEN** Related tools holds the groups Frames, linking to `/`, `/how-big-is-8x10` and `/frame-mockup` in that order, Photo prints, linking to `/art-print-sizes`, and Print quality, linking to `/pixels-to-inches`, `/dpi-checker` and `/change-dpi` in that order; the enlargements paragraph and step 1 link "Frame size chart" to `/`
- **AND** "DPI checker" links to `/dpi-checker` in three sentences: the how-to step "How many pixels does it have?" ending "The DPI checker tells you how sharp your file will print.", the answer to "What is the 4x6 print size in pixels?" ending "To check how sharp your file will print, use the DPI checker.", and the enlargements paragraph's "To see how sharp your file will print, use the DPI checker."; and no `href` starts with `#`
