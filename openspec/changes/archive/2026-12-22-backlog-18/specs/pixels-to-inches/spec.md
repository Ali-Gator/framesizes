## ADDED Requirements

### Requirement: The chart reads on the narrowest phones

From 320 px wide, in inches and in centimetres, no text in the "Pixels to inches calculator chart" table SHALL cover the text of the next cell or run past the table's edge.

#### Scenario: The chart at 320 px

- **WHEN** the page is shown at 320, 390 and 768 px, in inches and then in centimetres
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and the last cell's text ends inside the table
