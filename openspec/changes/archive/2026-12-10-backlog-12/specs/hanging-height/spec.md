## MODIFIED Requirements

### Requirement: The wall is drawn at true scale

The widget SHALL draw the wall at 1 unit to the inch from the floor to the picked ceiling, in the v2 room style: the frame, the dashed 57 in line on an open wall or the furniture under the frame, a measuring line from the floor to the nail (to the centre while there is no nail), the frame's top and bottom, and the nails. With no width the frame SHALL be drawn 18/22 as wide as it is tall. The drawing SHALL be one image labelled by the state, with a to-scale caption.

#### Scenario: The default drawing

- **WHEN** the widget shows its default state
- **THEN** the drawing's view is 96 in tall plus a 4 in floor band, a 57 in line is dashed across it, the frame is 22 in tall with its bottom 46 in from the floor, a measuring line reads "Centre 57 in", the pills read "Top 68 in", "Bottom 46 in", "8 ft ceiling" and, at 48 rem and wider, "57 in centre line", and the caption reads "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor. The frame's width is a guess until you type it."

#### Scenario: The nail on the drawing

- **WHEN** the visitor types a 2 in drop on the default frame
- **THEN** the measuring line ends at 66 in with the pill "66 in", and one nail is drawn at the frame's centre 66 in from the floor

#### Scenario: Above furniture's caption

- **WHEN** the frame hangs over the 34 in sofa
- **THEN** the caption reads "Drawn to scale, floor to ceiling. The frame's bottom sits 8 in above the sofa." followed by the width sentence while the width is empty

## ADDED Requirements

### Requirement: The side pills wrap on a phone

Below 48 rem the measuring pill while it reads "Centre", and the "Top" and "Bottom" pills, SHALL show the word above the length on two lines, with a space kept between them in the text; the nail, "8 in", "apart" and "8 ft ceiling" pills SHALL stay on one line. At 48 rem and wider every pill SHALL be one line. Below 48 rem the "57 in centre line" label SHALL be hidden while the dashed line and the caption stay.

#### Scenario: The default frame in cm on a phone

- **WHEN** the default frame is shown in cm at 390 × 844
- **THEN** the measuring pill reads "Centre" above "144.8 cm", "Top" and "Bottom" are two lines, every pill lies wholly inside the stage, the pill sits left of the measuring line, and the drawing still shows 100 in of wall

#### Scenario: The centre-line label on a phone

- **WHEN** the default frame is shown at 390 × 844
- **THEN** the dashed 57 in line is drawn, the "57 in centre line" label is not displayed, and the caption names the dashed line

### Requirement: The drawing shows more wall only when a pill needs it

The measuring pill SHALL sit left of its line; with no room there it SHALL sit right of it, over the frame, unless a nail lies under it. When the "Top" and "Bottom" pills cannot fit right of the frame, or the measuring pill fits on neither side, the drawing SHALL show just enough more wall, centred on the frame and at true scale, with the stage's size and its floor line kept; otherwise the wall shown SHALL stay as approved.

#### Scenario: A 24x36 landscape frame on a phone

- **WHEN** the frame is 24 in tall and 36 in wide with no drop, at 390 × 844, in inches and in cm
- **THEN** "Centre 57 in" (or "Centre 144.8 cm"), "Top 69 in" and "Bottom 45 in" lie wholly inside the stage and no two pills overlap

#### Scenario: A 96 in wide frame on two D-rings on a phone

- **WHEN** the frame is 24 in tall and 96 in wide on two D-rings, drop 2, inset 4, at 390 × 844
- **THEN** the drawing shows more than 100 in of wall, the stage keeps its height, the floor line stays at the stage's bottom, no lamp or plant is drawn, both nails, the measuring line, "67 in", "Top 69 in", "Bottom 45 in" and "88 in apart" lie wholly inside the stage, and no two pills overlap

#### Scenario: A 160 in wide frame on the desktop

- **WHEN** the frame is 24 in tall and 160 in wide with no drop, at 1280 × 800
- **THEN** the drawing shows more than 168 in of wall, "Centre 57 in", "Top 69 in", "Bottom 45 in" and "57 in centre line" are one line each, lie wholly inside the stage, and no two pills overlap

### Requirement: Only the desktop drawing has the lamp and the plant

The desktop SHALL draw the lamp and the plant at the edges of the wall it shows, which move out when the wall widens. A phone SHALL draw neither.

#### Scenario: The lamp and plant on a widened desktop wall

- **WHEN** the frame is 24 in tall and 160 in wide at 1280 × 800
- **THEN** the lamp stands 16 in in from the shown wall's left edge and the plant 16 in in from its right edge

### Requirement: No pill leaves the stage

No pill SHALL extend past the stage: a pill that would SHALL move down or up just enough, still beside its edge. The "Top" and "Bottom" pills SHALL move apart when they would touch, and so SHALL the measuring pill and the "8 in" pill, each pair still inside the stage; no two of the frame's pills SHALL overlap; the "57 in centre line" label, pinned to the stage's edge, is exempt.

#### Scenario: A frame near the ceiling

- **WHEN** the frame is 76 in tall on an open wall under the 8 ft ceiling, at 390 × 844 and at 1280 × 800
- **THEN** "Top 95 in" lies wholly inside the stage, below its top edge, and "Bottom 19 in" and "Centre 57 in" lie wholly inside it too, with no two pills overlapping

#### Scenario: A small frame above the sofa on a phone

- **WHEN** a 6 in tall, 4 in wide frame hangs above the 34 in sofa at 390 × 844
- **THEN** "Centre 45 in", "Top 48 in", "Bottom 42 in" and "8 in" lie wholly inside the stage and no two pills overlap

#### Scenario: A short frame right under the ceiling

- **WHEN** an 8 in tall frame hangs above 80 in furniture under the 8 ft ceiling at 390 × 844
- **THEN** "Top 96 in" and "Bottom 88 in" lie wholly inside the stage, below its top edge, and no two pills overlap
