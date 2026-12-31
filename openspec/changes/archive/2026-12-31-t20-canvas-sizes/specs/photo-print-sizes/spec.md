# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Six hubs in the header just above the menu width

- **WHEN** the page is opened at 600 × 800 while all six hubs are live
- **THEN** the six hub links "Frames", "Posters", "Photo prints", "Canvas", "Print quality" and "Gallery wall" are shown in that order on one line without a menu button, each inside the viewport, and the document does not scroll sideways
