# Spec Delta

## MODIFIED Requirements

### Requirement: The header lists the live hubs

The header SHALL show one link per hub whose head page is live, in the order Frames, Posters, Photo prints, Canvas, Print quality, Gallery wall, and SHALL mark the hub of the current page with `aria-current="page"`. When fewer than two hubs are live, the header SHALL show no hub links and no menu button.

#### Scenario: Several hubs are live

- **WHEN** the header is rendered for a page in the Frames hub while the Frames and Posters hubs are live
- **THEN** it holds the links "Frames" and "Posters" in that order, and only "Frames" carries `aria-current="page"`

#### Scenario: Only one hub is live

- **WHEN** the header is rendered while only the Frames hub is live
- **THEN** it holds no hub links and no menu button

#### Scenario: Every hub link shows beside the language button

- **WHEN** `/extensions/gallery-wall-layout-generator` or `/de/extensions/gallery-wall-layout-generator` is opened at 900, 960 or 1024 px wide while Frames, Posters, Photo prints, Print quality and Gallery wall are live
- **THEN** every hub link lies inside the hub nav's visible box, the nav does not scroll, and the page does not scroll sideways

#### Scenario: Six hub links beside the language button

- **WHEN** `/extensions/gallery-wall-layout-generator` and its `/de`, `/pt-br` and `/pt-pt` versions are opened at 600, 900, 1024, 1119, 1120 and 1280 px wide while all six hubs are live
- **THEN** all six hub links lie inside the hub nav's visible box on one line, the nav does not scroll, and the page does not scroll sideways
- **AND** the hub links stand on a second row below the logo up to 1119 px, and on the logo's row from 1120 px
- **AND** at 1120 px they still fit when a scrollbar takes 15 px of the page

#### Scenario: Six hub links on a page without the language button

- **WHEN** `/` is opened at 600, 1023, 1024 and 1280 px wide while all six hubs are live
- **THEN** all six hub links are on one line inside the hub nav's visible box, below the logo at 600 and 1023 px and on the logo's row at 1024 and 1280 px, and the page does not scroll sideways
