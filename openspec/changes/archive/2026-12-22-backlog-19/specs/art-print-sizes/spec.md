## MODIFIED Requirements

### Requirement: The chart lists every art print size by shape

The chart section SHALL hold one sentence, a table titled "Art print size chart" with "Pixels at 300 DPI", one group row per shape with its use line and one row per size, and the source line with the month of the check. Every number SHALL come from the size engine. No text of the chart SHALL end past the chart's own right edge at any width. On a phone the group rows stay in view with the Size column, so a use line wider than the screen SHALL wrap rather than be cut.

#### Scenario: The chart in the server HTML

- **WHEN** `/art-print-sizes` is requested
- **THEN** the chart's columns are "Size", "Inches", "Centimetres", "Pixels at 300 DPI" and "Frame of its own size"; it holds 32 size rows under eight group rows reading "2:3 · camera photos and most printable art", "3:4 · phone photos and digital paintings", "4:5 · portraits and the classic 8x10", "11:14 · mid-size portrait and art prints", "5:7 · cards and small art prints", "ISO A · metric paper sizes, A5 to A1", "Square · square art and square photos" and "US paper · letter and tabloid from a home or office printer"
- **AND** the 8x12 row reads "8 × 12 in", "20.3 × 30.5 cm", "2400 × 3600" and "No ready-made frame"; the A4 row "8.3 × 11.7 in", "21 × 29.7 cm", "2480 × 3508" and "A4 frame"; the 30x40 row "30 × 40 in", "76.2 × 101.6 cm", "9000 × 12000" and "No ready-made frame"; and the 11x17 row "11 × 17 in", "27.9 × 43.2 cm", "3300 × 5100" and "11x17 frame"
- **AND** the line after the table reads "Sizes from US art print sellers, checked December 2026."

#### Scenario: No cell spills at 1280

- **WHEN** the page is opened at 1280 × 800 in inches and in cm, with 8x12 open
- **THEN** no cell of the chart and no part of a widget row is wider than its box, and the chart does not scroll sideways

#### Scenario: The chart on a phone

- **WHEN** the page is opened at 390 × 844 and the chart is scrolled sideways
- **THEN** its Size column stays in place

#### Scenario: The chart's last column on a phone

- **WHEN** the page is opened at 320, 390 and 768 px wide, in inches and in cm, and the chart is scrolled to its right end
- **THEN** every cell's text in "Frame of its own size", the header included, ends inside the chart and is not covered by the Size column

#### Scenario: The group lines on a phone

- **WHEN** the page is opened at 320 and 390 px wide and the chart is at rest, then scrolled to its right end
- **THEN** every group row's line lies wholly inside the visible part of the chart, left of the 56 px where a scrolling table fades, and inside its own row, both times
