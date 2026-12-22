## ADDED Requirements

### Requirement: A table that scrolls sideways shows it

A table wider than its box, a size table on any page or the Privacy Policy's data table, SHALL fade out over the last 56 px at the box's right edge while more of it lies to the right. The fade SHALL shrink over the last 56 px of the scroll and be gone at its end. A table that fits its box SHALL show no fade. While the box itself has keyboard focus there SHALL be no fade, so its focus ring is whole. The fade SHALL add no text, move nothing and need no script; a browser that cannot tie a style to a scroll position SHALL show the table without it.

#### Scenario: A wide table before and during the scroll

- **WHEN** `/poster-sizes` is opened at 390 × 844
- **THEN** the chart fades at the right edge of its box, before any scroll and half way through it

#### Scenario: A wide table at its end

- **WHEN** that chart is scrolled to its right end
- **THEN** it shows no fade, and its last column is fully drawn

#### Scenario: A table that fits

- **WHEN** `/poster-sizes` is opened at 1280 × 800, or `/` or `/pixels-to-inches` at 390 × 844
- **THEN** the page's size table shows no fade

#### Scenario: A wide table with keyboard focus

- **WHEN** at 390 × 844 the visitor tabs to the chart's box on `/poster-sizes`
- **THEN** the box shows its focus ring on every side and no fade

#### Scenario: The Privacy Policy's table

- **WHEN** `/privacy-policy` is opened at 390 × 844
- **THEN** its data table fades at the right edge of its box, and shows no fade once scrolled to its right end
