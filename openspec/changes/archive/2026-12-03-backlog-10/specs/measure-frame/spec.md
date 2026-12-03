## MODIFIED Requirements

### Requirement: Switching the unit converts the numbers already typed

The wizard SHALL have an in/cm toggle that sets the same unit as the site header's toggle. Switching SHALL convert every field: inches to centimetres at one decimal, centimetres to inches at the nearest eighth. Until the visitor edits a converted field, the answer SHALL use the length the field held before the switch, so a switch alone never changes the answer. Setting a field to the value it already shows, such as pressing the eighth that is already lit, SHALL NOT count as an edit.

#### Scenario: Inches to centimetres and back

- **WHEN** Width reads 8⅛ in and the visitor switches to cm, then back to in
- **THEN** Width reads 20.6 cm, then 8⅛ in

#### Scenario: One unit for the page

- **WHEN** the visitor switches the wizard to cm
- **THEN** the site header's toggle shows cm and the page's other sizes show centimetres

#### Scenario: A switch keeps a near-standard frame standard

- **WHEN** the inside measurement is 16⅜ × 20 in, which names the 16x20 frame, and the visitor switches to cm
- **THEN** Width reads 41.6 cm and the answer still names the 16x20 frame

#### Scenario: Pressing the lit eighth keeps the kept length

- **WHEN** the inside measurement is 41.6 × 50.8 cm, which names no standard frame, the visitor switches to in, and then presses the lit ⅜ for Width
- **THEN** Width reads 16⅜ in after the switch and after the press, and the answer still names no standard frame, not the 16x20
