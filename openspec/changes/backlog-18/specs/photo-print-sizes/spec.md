## ADDED Requirements

### Requirement: The cut table reads on a phone

From 320 px wide, no text in the "How much each print size cuts" table SHALL cover the text of the next cell before the visitor scrolls it. The table MAY scroll sideways inside its own box; scrolled to its end, no pinned cell SHALL cover the last column.

#### Scenario: The cut table on a phone

- **WHEN** the page is shown at 320, 390 and 768 px and the table has not been scrolled
- **THEN** in every row, headers included, each cell's text ends before the next cell's text starts, and "4×6, 12×18, 16×24, 20×30" shows whole in the first column

#### Scenario: The cut table scrolled to its end

- **WHEN** the page is shown at 320, 390 and 768 px and the table is scrolled fully to the right
- **THEN** in every row, headers included, the last cell's text shows whole and the pinned first cell covers none of it
