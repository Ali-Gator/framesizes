# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list the live Frames pages F5, F6 and F7, then PH1 under Photo prints, then C1 when live, then Q1 and Q2 under Print quality when live. The how-to's DPI checker sentence SHALL show only once Q2 is live.

#### Scenario: PH2 live with C1 and Q2 not live

- **WHEN** `/art-print-sizes` is requested while C1, Q1 and Q2 are not live
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, and Photo prints, linking to `/photo-print-sizes`; no link points to `/dpi-checker`, `/canvas-sizes` or `/pixels-to-inches`; and no `href` starts with `#`

#### Scenario: PH2 and Q1 live with C1 and Q2 not live

- **WHEN** `/art-print-sizes` is requested while Q1 is live and C1 and Q2 are not
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, Photo prints, linking to `/photo-print-sizes`, and Print quality, linking to `/pixels-to-inches`; no link points to `/dpi-checker` or `/canvas-sizes`; and no `href` starts with `#`

#### Scenario: PH2, Q1 and Q2 live with C1 not live

- **WHEN** `/art-print-sizes` is requested while Q1 and Q2 are live and C1 is not
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, Photo prints, linking to `/photo-print-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker` in that order; the how-to step "Check the pixels at 300 DPI" ends "The DPI checker checks a file." with "DPI checker" linking to `/dpi-checker`; no link points to `/canvas-sizes`; and no `href` starts with `#`

#### Scenario: PH2, C1, Q1 and Q2 live

- **WHEN** `/art-print-sizes` is requested while C1, Q1 and Q2 are live
- **THEN** Related tools holds the groups Frames, linking to `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup` in that order, Photo prints, linking to `/photo-print-sizes`, Canvas, linking to `/canvas-sizes`, and Print quality, linking to `/pixels-to-inches` and `/dpi-checker` in that order; and no `href` starts with `#`
