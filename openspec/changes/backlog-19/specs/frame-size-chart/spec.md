## MODIFIED Requirements

### Requirement: The all-sizes view compares every listed size

In the "All sizes" view the widget SHALL draw every size of the current list as nested outlines from one corner at one scale, highlight the selected size, hide the reference choice (on a phone its row closes too, so no blank band is left; on a wider screen the row keeps its height, so the table does not move), and, when the drawing is clicked, select the size whose top-right corner is nearest the click; a click more than 3 in (drawn scale) from every top-right corner SHALL select nothing. The drawing SHALL be named "Standard frame sizes chart from <smallest> to <largest> inches, <selected> highlighted".

Each outline's label SHALL sit under the outline's top edge, ending near its top-right corner; a label too wide for the room left of that corner SHALL start at the outlines' shared left edge instead, so no label starts outside the drawing. No two labels SHALL overlap, measured as text boxes at the largest label size the widget draws. The selected size SHALL always carry its label, and with no size selected every major size SHALL carry one.

#### Scenario: The view is switched

- **WHEN** the visitor chooses "All sizes"
- **THEN** the drawing is named "Standard frame sizes chart from 4x6 to 27x40 inches, 16x20 highlighted" and the "Next to" control is not shown

#### Scenario: An outline is clicked

- **WHEN** the visitor clicks the 24x36 outline
- **THEN** the 24x36 radio in the table is checked

#### Scenario: A click near a small outline's corner

- **WHEN** the visitor clicks 0.2 in (drawn scale) above and to the right of the 8.5x11 outline's top-right corner
- **THEN** the 8.5x11 radio is checked

#### Scenario: A click far from every corner

- **WHEN** the visitor clicks more than 3 in (drawn scale) from every outline's top-right corner
- **THEN** the selection does not change

#### Scenario: Labels stay inside the drawing and apart

- **WHEN** the drawing is laid out for any size of the portrait, landscape or square list, in inches and in centimetres
- **THEN** the selected size's label comes first, every label starts at or right of the outlines' left edge, and no two labels' text boxes overlap

#### Scenario: A label wider than its outline on a phone

- **WHEN** `/?view=all&size=8.5x11` is opened at 390 × 664
- **THEN** the "8.5×11" label's left edge is at or right of the 4x6 outline's left edge

#### Scenario: All sizes on a phone

- **WHEN** at 390 × 844 the visitor chooses "All sizes", then "On a wall"
- **THEN** in "All sizes" the "Next to" row takes no height and the hint sits right under the "Preview" row, with the gap it has under the filters on the wall; back on the wall the row and its choice return
