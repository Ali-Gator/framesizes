## ADDED Requirements

### Requirement: The dimensions table reads on a phone

From 320 px wide, in inches and in centimetres, no text in the "Picture frame dimensions by size" table SHALL cover the text of the next cell. The table MAY scroll sideways inside its own box.

#### Scenario: The dimensions table on a phone

- **WHEN** the page is shown at 320, 390 and 768 px, in inches and then in centimetres
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and the document does not scroll sideways
