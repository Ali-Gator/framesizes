## ADDED Requirements

### Requirement: No cell of the dimensions table spills into the next column

At 1280 px, in inches and in centimetres, no cell of the "Picture frame dimensions by size" table, header cells included, SHALL be wider than its box, and the table SHALL NOT scroll sideways. A header too long for its column SHALL wrap.

#### Scenario: The dimensions table at 1280

- **WHEN** `/measure-picture-frame` is opened at 1280 × 800 in inches, then in centimetres
- **THEN** every `th` and `td` of the "Picture frame dimensions by size" table has a `scrollWidth` no larger than its `clientWidth`, and the table's box does not scroll sideways
