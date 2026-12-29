# Spec Delta

## MODIFIED Requirements

### Requirement: The printing section explains DPI without a verdict

"Pixels to inches for printing" SHALL say what DPI means on paper with the 300 and 150 DPI sizes of 1800 × 600 px, give the 300, 150 and 72 DPI uses from the size engine, say DPI and PPI mean the same for this sum, link the DPI checker and Change DPI only once each is live, and end with the source line. It SHALL give no quality verdict.

#### Scenario: The printing section with Q2 and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are not live
- **THEN** it says 1800 × 600 px is 6 × 2 in (15.24 × 5.08 cm) at 300 DPI and 12 × 4 in (30.48 × 10.16 cm) at 150 DPI; lists "300 DPI" "Photo and art prints seen up close.", "150 DPI" "Large prints seen from a few feet away." and "72 DPI" "The old screen default, still in many web images."; says printers say DPI and screens say PPI; holds no link to `/dpi-checker` or `/change-dpi`
- **AND** its last line reads "DPI uses from photo labs’ and print shops’ file guides and screen standards, checked December 2026.", the month from the size engine's check record
- **AND** no text on the page says a file is sharp enough or too small

#### Scenario: The printing section with Q2 live and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live and Q3 is not
- **THEN** after the DPI and PPI sentence it reads "To check a file, use the DPI checker." with "DPI checker" linking to `/dpi-checker`; it holds no link to `/change-dpi`; its last line is the source line
- **AND** no text on the page outside Related tools says a file is sharp enough or too small (a Related tools card asks the site map's question, such as "Is my image sharp enough to print at this size?", and gives no verdict)

#### Scenario: The printing section with Q2 and Q3 live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are live
- **THEN** after the DPI and PPI sentence it reads "To check a file, use the DPI checker." with "DPI checker" linking to `/dpi-checker`, then "To change the DPI written in a file, use Change DPI." with "Change DPI" linking to `/change-dpi`; its last line is the source line
- **AND** no text on the page outside Related tools says a file is sharp enough or too small

### Requirement: The page links only to live pages

Related tools SHALL list F1 under Frames, P1 under Posters, PH1 and PH2 under Photo prints, then Q2 and Q3 under Print quality when live.

#### Scenario: Q1 live with Q2 and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are not live
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; and Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; no link points to `/dpi-checker` or `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q1 and Q2 live with Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live and Q3 is not
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/dpi-checker`; no link points to `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q1, Q2 and Q3 live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are live
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/dpi-checker` and `/change-dpi` in that order; and no `href` starts with `#`
