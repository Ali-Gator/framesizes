## ADDED Requirements

### Requirement: The cut table reads on a phone

From 320 px wide, no text in the "How much each print size cuts" table SHALL cover the text of the next cell before the visitor scrolls it. The table MAY scroll sideways inside its own box.

#### Scenario: The cut table on a phone

- **WHEN** the page is shown at 320, 390 and 768 px and the table has not been scrolled
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and "4×6, 12×18, 16×24, 20×30" shows whole in the first column
