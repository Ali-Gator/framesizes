## ADDED Requirements

### Requirement: The bed table reads on a phone

From 320 px wide, in inches and in centimetres, no text in the "Group size by bed" table SHALL cover the text of the next cell. A cell too long for its column SHALL wrap. The table MAY scroll sideways inside its own box.

#### Scenario: The bed table on a phone

- **WHEN** the page is shown at 320, 390 and 768 px, in inches and then in centimetres
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and the document does not scroll sideways
