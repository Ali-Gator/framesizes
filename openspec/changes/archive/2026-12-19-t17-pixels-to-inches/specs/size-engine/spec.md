# Spec Delta

## MODIFIED Requirements

### Requirement: A size at a print resolution gives its pixel size

The engine SHALL give the pixel width and height of a size in inches at a resolution in dots per inch, each the length times the resolution rounded to the nearest whole pixel, half up.

#### Scenario: US poster sizes at 300 DPI

- **WHEN** 11x17, 18x24, 24x30, 24x36, 30x40 and 36x48 are given at 300 DPI
- **THEN** their pixel sizes are 3300 × 5100, 5400 × 7200, 7200 × 9000, 7200 × 10800, 9000 × 12000 and 10800 × 14400

#### Scenario: A-series sizes at 300 DPI

- **WHEN** A4, A3, A2, A1 and A0 are given at 300 DPI
- **THEN** their pixel sizes are 2480 × 3508, 3508 × 4961, 4961 × 7016, 7016 × 9933 and 9933 × 14043

#### Scenario: A lower resolution

- **WHEN** 24x36 and A1 are given at 150 DPI
- **THEN** their pixel sizes are 3600 × 5400 and 3508 × 4967

#### Scenario: A turned size in pixels

- **WHEN** the landscape size 36x24 is given at 300 DPI
- **THEN** its pixel size is 10800 × 7200

#### Scenario: A binary half rounds up

- **WHEN** 1.13 × 1.13 in is given at 150 DPI, where each side is exactly 169.5 px
- **THEN** its pixel size is 170 × 170
