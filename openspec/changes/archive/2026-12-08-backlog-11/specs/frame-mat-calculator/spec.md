## ADDED Requirements

### Requirement: Each case-table value names its column and its row label

In the 11x14 and 16x20 tables of "Frame sizes for common prints", every value cell SHALL carry `headers` listing the `id` of its column header and the `id` of its row label (Frame, Mat border or Mat), so a screen reader reads both with the value. Every such `id` SHALL be unique on the page.

#### Scenario: The headers resolve

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** each `td` in both case tables has a `headers` attribute naming two ids, one of a `th` in the table's `thead` and one of a row-label `th` in the same `tbody`, and no `id` repeats on the page
