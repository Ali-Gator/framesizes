## MODIFIED Requirements

### Requirement: The template table fits its column

The table captioned "Gallery wall layout with sizes" SHALL fit its column without sideways scrolling on a desktop screen, no cell of it, header cells included, SHALL be wider than its box, and the furniture widths SHALL keep the monospace look of the other lengths.

#### Scenario: The template table on a desktop screen

- **WHEN** `/gallery-wall-planner` is opened at 1280 × 800, in inches and then in centimetres
- **THEN** the template table's scroll box is no wider than its visible width, every `th` and `td` of it has a `scrollWidth` no larger than its `clientWidth`, and the "Furniture it suits" cells are set in the monospace font
