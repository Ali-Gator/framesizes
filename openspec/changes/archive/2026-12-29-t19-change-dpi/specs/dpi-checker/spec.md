# Spec Delta

## MODIFIED Requirements

### Requirement: "How to find the DPI of an image" sets the stored number apart

The section SHALL say where Windows and a Mac show a file's stored DPI, that the stored number does not change how sharp a print is, show how to tell the DPI of an image on paper with a worked example, and say the page never writes a DPI. It SHALL link Change DPI only once that page is live.

#### Scenario: The section with Q3 not live

- **WHEN** `/dpi-checker` is requested while Q3 is not live
- **THEN** the section names Windows' Properties, under Details, and Preview's Inspector on a Mac; says "To tell the DPI of an image on paper, divide its pixels by the print’s inches"; says a 4032 × 3024 px photo that says 72 DPI still prints an 8x10 at 378 DPI; says the page reads the DPI and never writes one; and holds no link to `/change-dpi`

#### Scenario: The section with Q3 live

- **WHEN** `/dpi-checker` is requested while Q3 is live
- **THEN** the section names Windows' Properties, under Details, and Preview's Inspector on a Mac; says "To tell the DPI of an image on paper, divide its pixels by the print’s inches"; says a 4032 × 3024 px photo that says 72 DPI still prints an 8x10 at 378 DPI; says the page reads the DPI and never writes one; and ends "If a lab asks for a file that says 300 DPI, Change DPI sets the number without touching the pixels." with "Change DPI" linking to `/change-dpi`

### Requirement: The page links only to live pages

Related tools SHALL list P1 under Posters, PH1 and PH2 under Photo prints, then Q1 and, when live, Q3 under Print quality. Copy SHALL link Change DPI only once it is live.

#### Scenario: Q2 live with Q3 not live

- **WHEN** `/dpi-checker` is requested while Q3 is not live
- **THEN** Related tools holds the groups Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/pixels-to-inches`; no link points to `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q2 and Q3 live

- **WHEN** `/dpi-checker` is requested while Q3 is live
- **THEN** Related tools holds the groups Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/pixels-to-inches` and `/change-dpi` in that order; and no `href` starts with `#`
