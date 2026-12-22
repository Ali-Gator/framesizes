## MODIFIED Requirements

### Requirement: The intro sentence names the head keyword

The paragraph under the `h1` SHALL say what the calculator does, holding "picture frame size calculator", and answer it with the 8x10 print's mat opening and frame, from the size engine and in the visitor's unit; on a small phone the `h1`, that paragraph and the top of the calculator SHALL show without scrolling.

#### Scenario: The intro in the server HTML

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the paragraph after the `h1` reads, in inches, "A picture frame size calculator for prints with a mat: an 8x10 print with a 2 in mat border needs a 7½ × 9½ in mat opening and an 11½ × 13½ in frame, which is a custom size. You can also start from a frame to find the print that fits."

#### Scenario: The first screen on a small phone

- **WHEN** the page is opened at 360 × 740
- **THEN** the `h1`, the intro and the calculator's title "Frame and mat calculator" are inside the first screen

#### Scenario: The intro in centimetres

- **WHEN** a visitor whose unit is centimetres opens `/frame-mat-calculator`
- **THEN** the paragraph reads "…an 8x10 print with a 5.1 cm mat border needs a 19.1 × 24.1 cm mat opening and a 29.2 × 34.3 cm frame, which is a custom size." with the rest unchanged
