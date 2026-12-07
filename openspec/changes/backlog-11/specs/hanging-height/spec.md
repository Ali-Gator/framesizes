## MODIFIED Requirements

### Requirement: A frame with no nail yet keeps its place and says what to type

While the engine places the frame but gives no nail, the widget SHALL draw and measure the frame, show "Nail height" with a dash and one line for the first missing or bad value, in the canvas's order (drop, then width, then inset), and SHALL mark the field at fault invalid, except an empty one. The Width field SHALL be marked invalid only with "Two D-rings": with "One hook or wire" the width only shapes the drawing, so a bad width there is never marked and the answer stands.

#### Scenario: The no-nail lines

- **WHEN** the frame is placed and the hanger gives no nail
- **THEN** the line is:

  | Input                                        | Line                                                       |
  | -------------------------------------------- | ---------------------------------------------------------- |
  | Drop empty (`no-drop`)                       | Type the drop to get the nail height                       |
  | Drop not a number, or below 0                | The drop must be a number, 0 or more                       |
  | Drop at or above the frame's height          | The drop must be less than the frame's height              |
  | Two D-rings, width empty or bad (`no-width`) | Type the frame's width to place both nails                 |
  | Two D-rings, inset empty or bad (`no-inset`) | Type the inset to place both nails                         |
  | Two D-rings, inset ≤ 0 or ≥ half the width   | The inset must be more than 0 and less than half the width |

#### Scenario: A drop as tall as the frame

- **WHEN** the visitor types a 22 in drop on the 22 in frame
- **THEN** the line reads "The drop must be less than the frame's height", the Drop field has `aria-invalid="true"`, and the rows still read Top of the frame "68 in" and Bottom "46 in"

#### Scenario: A drop that is not a number

- **WHEN** the visitor types "abc" in the Drop field
- **THEN** the line reads "The drop must be a number, 0 or more" and the Drop field has `aria-invalid="true"`

#### Scenario: Two D-rings with no width

- **WHEN** the visitor picks "Two D-rings" and types height 26, drop 3 and inset 4, leaving the width empty
- **THEN** the line reads "Type the frame's width to place both nails", the Width field is not marked invalid, and the caption ends "The frame's width is a guess until you type it."

#### Scenario: One hook with a width that is not a number

- **WHEN** with "One hook or wire" the visitor types "abc" in the Width field and a 2 in drop on the default frame
- **THEN** the answer reads "66 in", the Width field has no `aria-invalid="true"`, and the caption ends "The frame's width is a guess until you type it."

#### Scenario: An inset of half the width

- **WHEN** the visitor picks "Two D-rings" and types height 26, width 20, drop 3 and inset 10
- **THEN** the line reads "The inset must be more than 0 and less than half the width" and the Inset field has `aria-invalid="true"`

### Requirement: A question with no answer says why

When `whyNoHang` gives a reason, the widget SHALL show "No nail height" with the reason's line inside the answer's polite live region, with no `role="alert"` of its own so it is announced once, and no rows, and for the floor and the ceiling SHALL draw the frame where it would hang as a dashed outline.

#### Scenario: The no-answer lines

- **WHEN** `whyNoHang` gives a reason
- **THEN** the line is:

  | Reason      | Line                                                   |
  | ----------- | ------------------------------------------------------ |
  | `height`    | The frame's height must be a number above 0            |
  | `furniture` | The furniture's height must be a number above 0        |
  | `floor`     | Its bottom would be <depth> below the floor            |
  | `ceiling`   | Its top would be at <top>, above the <ceiling> ceiling |

#### Scenario: A frame height that is not a number

- **WHEN** the visitor types "abc" in the Height field
- **THEN** the answer reads "No nail height" and "The frame's height must be a number above 0" inside the `aria-live="polite"` answer region, the widget holds no `role="alert"` element, no rows show, the Height field has `aria-invalid="true"`, and the drawing is labelled "An empty wall, floor to ceiling"

#### Scenario: No furniture height

- **WHEN** above furniture the visitor empties the furniture field
- **THEN** the line reads "The furniture's height must be a number above 0"

#### Scenario: Below the floor

- **WHEN** on an open wall with a 10 ft ceiling the visitor types a 116 in frame
- **THEN** the line reads "Its bottom would be 1 in below the floor" and the frame is drawn as a dashed outline

#### Scenario: Above the ceiling

- **WHEN** over the 48 in headboard with an 8 ft ceiling the visitor types a 42 in frame
- **THEN** the line reads "Its top would be at 98 in, above the 96 in ceiling" and the frame is drawn as a dashed outline

### Requirement: The wall is drawn at true scale

The widget SHALL draw the wall at 1 unit to the inch from the floor to the picked ceiling, in the v2 room style: the frame, the dashed 57 in line on an open wall or the furniture under the frame, a measuring line from the floor to the nail (to the centre while there is no nail), the frame's top and bottom, and the nails. With no width the frame SHALL be drawn 18/22 as wide as it is tall. The drawing SHALL be one image labelled by the state, with a to-scale caption. The measuring line and every pill SHALL lie inside the visible stage: where the approved crop (the central 100 in on a phone, the 168 in wall on desktop) would cut one of them, the visible wall SHALL widen around its centre, still at true scale, just enough to hold them; where nothing is cut the crop SHALL stay as approved. The stage SHALL keep its approved size while the wall widens: the smaller drawing sits on the stage's floor line with the room's background above it, so nothing below the stage moves.

#### Scenario: The default drawing

- **WHEN** the widget shows its default state
- **THEN** the drawing's view is 96 in tall plus a 4 in floor band, a 57 in line is dashed across it, the frame is 22 in tall with its bottom 46 in from the floor, a measuring line reads "Centre 57 in", the pills read "Top 68 in", "Bottom 46 in", "8 ft ceiling" and "57 in centre line", and the caption reads "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor. The frame's width is a guess until you type it."

#### Scenario: The nail on the drawing

- **WHEN** the visitor types a 2 in drop on the default frame
- **THEN** the measuring line ends at 66 in with the pill "66 in", and one nail is drawn at the frame's centre 66 in from the floor

#### Scenario: Above furniture's caption

- **WHEN** the frame hangs over the 34 in sofa
- **THEN** the caption reads "Drawn to scale, floor to ceiling. The frame's bottom sits 8 in above the sofa." followed by the width sentence while the width is empty

#### Scenario: A 24x36 landscape frame on a phone

- **WHEN** at 390 × 844 the visitor types height 24 and width 36 with no drop
- **THEN** the measuring line and every pill, "Centre 57 in", "Top 69 in" and "Bottom 45 in" among them, lie inside the stage's box

#### Scenario: A 96 in frame on a phone

- **WHEN** at 390 × 844 the visitor picks "Two D-rings" and types height 24, width 96, drop 2 and inset 4
- **THEN** the measuring line and its nail-height pill, and every other pill, lie inside the stage's box

#### Scenario: The stage keeps its height

- **WHEN** at 390 × 844 the visitor picks "Two D-rings" and types height 24, drop 2 and inset 4, then width 36, then width 96
- **THEN** `.hg-stage` is as tall with width 96 as with width 36, and the Width field has not moved

#### Scenario: A frame wider than the desktop wall

- **WHEN** at 1280 × 800 the visitor types height 24 and width 160 with no drop
- **THEN** the measuring line and every pill lie inside the stage's box
