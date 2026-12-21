# Spec Delta

## MODIFIED Requirements

### Requirement: The page links only to live pages

Related tools SHALL list F1, F3 and F7 under Frames, then PH2, Q1 and Q2 when live. The copy SHALL link "Frame size chart" to `/` where it mentions framing, and SHALL link the DPI checker only once it is live.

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

### Requirement: The page carries its head values and breadcrumbs

The page SHALL take its title, `h1`, description and content date from its site map entry, carry breadcrumbs Home › Photo print sizes with a matching `BreadcrumbList` and no `FAQPage` or `HowTo`, mark "Photo prints" as the current hub in the header, and send its own 1200 × 630 social image with the alt "4x6 and 8x10 photo prints compared at the same scale".

#### Scenario: The head of the page

- **WHEN** `/photo-print-sizes` is requested
- **THEN** the title is "Standard Photo Print Sizes: Inches, cm, Pixels | Frame Sizes", the description is "Standard photo print sizes from wallet to 20x30, in inches, cm and pixels at 300 DPI. Upload a photo to preview the crop at 4x6, 5x7 and 8x10.", the canonical is `https://framesizes.app/photo-print-sizes`, and `og:image:alt` is "4x6 and 8x10 photo prints compared at the same scale"
- **AND** the breadcrumbs read "Home", "Photo print sizes", with one `BreadcrumbList` script and no `FAQPage` or `HowTo`, and the header's "Photo prints" link carries `aria-current="page"`

#### Scenario: Four hubs in the header just above the menu width

- **WHEN** the page is opened at 600 × 800, with Frames, Posters, Photo prints and Gallery wall live
- **THEN** the four hub links are shown on one line without a menu button, and the document does not scroll sideways

#### Scenario: Five hubs in the header just above the menu width

- **WHEN** the page is opened at 600 × 800, with Frames, Posters, Photo prints, Print quality and Gallery wall live
- **THEN** the five hub links "Frames", "Posters", "Photo prints", "Print quality" and "Gallery wall" are shown in that order on one line without a menu button, each inside the viewport, and the document does not scroll sideways
