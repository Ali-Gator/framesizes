## MODIFIED Requirements

### Requirement: The widget opens in the sample room with the 16x20 selected

Without a photo, the widget SHALL show the sample room: a 12 × 8 ft (366 × 244 cm) wall drawn as the shared v2 room (a lamp with its glow, a plant, a baseboard, an oak floor and the cushioned sofa), and the 16x20 hung above it. The 16x20 SHALL start selected. Its four distances SHALL be shown: below 8 in to the sofa, above 32 in, and left and right 63 in each. All of this SHALL be in the server HTML as well as after loading. The drawing's accessible name SHALL describe the room and the frames on the wall, and SHALL follow every change.

#### Scenario: The default state in the server HTML

- **WHEN** `/frame-sizes-on-wall` is requested
- **THEN** the response HTML holds the sample room drawing named starting "Sample room: a wall 144 by 96 in with a sofa", one frame button for the 16x20 marked as pressed, and the distances 8, 32, 63 and 63 in

#### Scenario: The drawn room in the server HTML

- **WHEN** `/frame-sizes-on-wall` is requested
- **THEN** the stage holds the shared sample room drawing (`svg[data-room]`) with its sofa, and no flat sofa drawing of its own

## ADDED Requirements

### Requirement: No cell of the wall table spills into the next column

At 1280 px, in inches and in centimetres, no cell of the wall table, header cells included, SHALL be wider than its box, and the table SHALL NOT scroll sideways. A header too long for its column SHALL wrap.

#### Scenario: The wall table at 1280

- **WHEN** `/frame-sizes-on-wall` is opened at 1280 × 800 in inches, then in centimetres
- **THEN** every `th` and `td` of the wall table has a `scrollWidth` no larger than its `clientWidth`, and the table's box does not scroll sideways
