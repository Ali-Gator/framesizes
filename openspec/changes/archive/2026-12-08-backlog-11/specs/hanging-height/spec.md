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
