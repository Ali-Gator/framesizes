## ADDED Requirements

### Requirement: 8x10 is compared with Letter and A4 paper in one table

"How big is 8x10 next to things you know" SHALL open with one line saying neither Letter nor A4 paper fits an 8x10 frame, then compare 8x10, a Letter sheet and an A4 sheet in one table: size, width and height next to 8x10, whether it fits an 8x10 frame, and the frame it takes. Every number SHALL come from the size engine and follow the site's unit. A credit card SHALL be one sentence under the table, and the section SHALL hold no cards.

#### Scenario: The sheet table in the server HTML

- **WHEN** `/how-big-is-8x10` is requested
- **THEN** the section opens with "Letter and A4 paper are both bigger than 8x10 each way, so neither fits an 8x10 frame.", and its table, captioned "8x10 next to Letter and A4 paper" with the columns 8x10, Letter sheet and A4 sheet, reads Size "8 × 10 in", "8.5 × 11 in" and "8.3 × 11.7 in"; Width next to 8x10 "Same", "0.5 in wider" and "0.3 in wider"; Height next to 8x10 "Same", "1 in longer" and "1.7 in longer"; Fits an 8x10 frame "Yes", "No" and "No"; Frame it takes "8x10", "8.5x11" and "A4"
- **AND** under the table the section reads "A credit card is 3.4 × 2.1 in. About 11 cards laid flat cover one 8x10."

#### Scenario: The sheet table in centimetres

- **WHEN** the site's unit is cm
- **THEN** the table's sizes read "20.3 × 25.4 cm", "21.6 × 27.9 cm" and "21.0 × 29.7 cm", the widths "1.3 cm wider" and "0.7 cm wider", the heights "2.5 cm longer" and "4.3 cm longer", and the credit card "8.6 × 5.4 cm"

## MODIFIED Requirements

### Requirement: The comparison table and drawing come from the size engine

The section "8x10 picture frame sizes compared" SHALL draw the seven sizes from one shared corner at one scale with 8x10 filled, and list them by area with each size in the visitor's unit and its area as a multiple of 8x10 to one decimal.

#### Scenario: The table in the server HTML

- **WHEN** `/how-big-is-8x10` is requested
- **THEN** the rows of the table in the section "8x10 picture frame sizes compared" are 4x6, 5x7, 8x10, A4, 11x14, A3 and 16x20 with areas 0.3×, 0.4×, 1×, 1.2×, 1.9×, 2.4× and 4×
