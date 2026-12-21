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

### Requirement: The page links only to live pages

Related tools SHALL list F1 under Frames, P1 under Posters, PH1 and PH2 under Photo prints, then Q2 and Q3 under Print quality when live.

#### Scenario: Q1 live with Q2 and Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 and Q3 are not live
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; and Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; no link points to `/dpi-checker` or `/change-dpi`; and no `href` starts with `#`

#### Scenario: Q1 and Q2 live with Q3 not live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live and Q3 is not
- **THEN** Related tools holds the groups Frames, linking to `/`; Posters, linking to `/poster-sizes`; Photo prints, linking to `/photo-print-sizes` and `/art-print-sizes` in that order; and Print quality, linking to `/dpi-checker`; no link points to `/change-dpi`; and no `href` starts with `#`

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, show its updated line, carry breadcrumbs Home › Pixels to inches (Home › Print quality › Pixels to inches once the DPI checker is live) with a matching `BreadcrumbList` and no `FAQPage`, `HowTo` or `WebApplication`, and send its own 1200 × 630 social image with the alt "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale".

#### Scenario: The head of the page

- **WHEN** `/pixels-to-inches` is requested
- **THEN** the title is "Pixels to Inches Converter & Calculator | Frame Sizes", the description is "Convert pixels to inches and inches to pixels at any DPI. Type a size, choose 72, 150 or 300 DPI, and swap the direction with one button.", the canonical is `https://framesizes.app/pixels-to-inches`, and `og:image:alt` is "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale"
- **AND** the breadcrumbs read "Home", then "Pixels to inches", with one `BreadcrumbList` script of two items and no `FAQPage`, `HowTo` or `WebApplication`, and no header link carries `aria-current="page"` while Q2 is not live

#### Scenario: The social image

- **WHEN** the page's Open Graph image is requested
- **THEN** it is a 1200 × 630 PNG under 300 KB

#### Scenario: The breadcrumbs and header with Q2 live

- **WHEN** `/pixels-to-inches` is requested while Q2 is live
- **THEN** the breadcrumbs read "Home", "Print quality" linking to `/dpi-checker`, then "Pixels to inches", with one `BreadcrumbList` script of three items ending `https://framesizes.app/dpi-checker` and `https://framesizes.app/pixels-to-inches`, and no `FAQPage`, `HowTo` or `WebApplication`
- **AND** the header's "Print quality" link carries `aria-current="page"`
