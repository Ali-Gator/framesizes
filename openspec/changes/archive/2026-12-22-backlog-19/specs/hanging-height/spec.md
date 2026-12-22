## MODIFIED Requirements

### Requirement: The wall is drawn at true scale

The widget SHALL draw the wall at 1 unit to the inch from the floor to the picked ceiling, in the v2 room style: the frame, the dashed 57 in line on an open wall or the furniture under the frame, a measuring line from the floor to the nail (to the centre while there is no nail), the frame's top and bottom, and the nails. With no width the frame SHALL be drawn 18/22 as wide as it is tall. The drawing SHALL be one image labelled by the state, with a to-scale caption.

#### Scenario: The default drawing

- **WHEN** the widget shows its default state
- **THEN** the drawing's view is 96 in tall plus a 4 in floor band, a 57 in line is dashed across it, the frame is 22 in tall with its bottom 46 in from the floor, a measuring line reads "Centre 57 in", the pills read "Top 68 in", "Bottom 46 in", "8 ft ceiling" and, at 60 rem and wider, "57 in centre line", and the caption reads "Drawn to scale, floor to ceiling. The dashed line is 57 in from the floor. The frame's width is a guess until you type it."

#### Scenario: The nail on the drawing

- **WHEN** the visitor types a 2 in drop on the default frame
- **THEN** the measuring line ends at 66 in with the pill "66 in", and one nail is drawn at the frame's centre 66 in from the floor

#### Scenario: Above furniture's caption

- **WHEN** the frame hangs over the 34 in sofa
- **THEN** the caption reads "Drawn to scale, floor to ceiling. The frame's bottom sits 8 in above the sofa." followed by the width sentence while the width is empty

### Requirement: The widget lays out for desktop and phone

At 768 px and wider the widget SHALL show the four groups in a left column and the answer and drawing in the right one, with no group buttons. Below 60 rem of page width the taller drawing SHALL NOT part the groups: all four stay evenly spaced. Below 768 px it SHALL be one column: the drawing, four buttons "Where", "Frame", "Hanger" and "Ceiling" that each show their group and its current value, the open group, then the answer. "Hanger" SHALL be open first. The page SHALL not scroll sideways.

#### Scenario: Desktop

- **WHEN** the page is shown at 1280 × 800
- **THEN** the Height field's left edge is left of the drawing's left edge, all four groups show, and no "Where" / "Frame" / "Hanger" / "Ceiling" buttons show

#### Scenario: Phone

- **WHEN** the page is opened at 390 × 844 and the visitor types a 2 in drop
- **THEN** the drawing is above the four buttons, "Hanger" has `aria-expanded="true"` and reads "2 in drop", "Frame" reads "22 in", "Where" reads "Open wall" and "Ceiling" reads "8 ft"; the Drop field shows and the Height field does not; the answer is below the Drop field; and no element is wider than 390 px

#### Scenario: Phone, another group

- **WHEN** at 390 × 844 the visitor presses "Where"
- **THEN** "Where" has `aria-expanded="true"`, "Hanger" has `aria-expanded="false"`, the place switch shows and the Drop field does not

#### Scenario: The groups beside a tall drawing

- **WHEN** the page is opened at 940 × 1000 and the visitor types a 2 in drop
- **THEN** the space above "The ceiling" equals the space above "The hanger", and the spare room beside the drawing is under "The ceiling"

### Requirement: The side pills wrap on a phone

Below 60 rem, where the drawing sits in a narrow column or fills a phone, the measuring pill while it reads "Centre", and the "Top" and "Bottom" pills, SHALL show the word above the length on two lines, with a space kept between them in the text; the nail, "8 in", "apart" and "8 ft ceiling" pills SHALL stay on one line. At 60 rem and wider every pill SHALL be one line. Below 60 rem the drawing SHALL show 100 in of wall unless a pill needs more, and the "57 in centre line" label SHALL be hidden while the dashed line and the caption stay.

#### Scenario: The default frame in cm on a phone

- **WHEN** the default frame is shown in cm at 390 × 844
- **THEN** the measuring pill reads "Centre" above "144.8 cm", "Top" and "Bottom" are two lines, every pill lies wholly inside the stage, the pill sits left of the measuring line, and the drawing still shows 100 in of wall

#### Scenario: The centre-line label on a phone

- **WHEN** the default frame is shown at 390 × 844
- **THEN** the dashed 57 in line is drawn, the "57 in centre line" label is not displayed, and the caption names the dashed line

#### Scenario: The default frame on a tablet

- **WHEN** the default frame is shown at 768 × 1024 and at 820 × 1180, in inches and in cm
- **THEN** the fields and the drawing sit side by side, the drawing shows 100 in of wall, "Centre", "Top" and "Bottom" are two lines each, every pill lies wholly inside the stage, no two of the frame's pills overlap, and no centre-line label, lamp or plant is drawn

#### Scenario: Two D-rings above the sofa on a tablet

- **WHEN** a 20 in tall, 16 in wide frame on two D-rings, 2 in drop and 2 in inset, hangs above the 34 in sofa at 820 × 1180
- **THEN** the pills read "60 in", "Top 62 in", "Bottom 42 in", "8 in" and "12 in apart", every pill lies wholly inside the stage, and no two pills overlap

### Requirement: Only the desktop drawing has the lamp and the plant

At 60 rem and wider the drawing SHALL have the lamp and the plant at the edges of the wall it shows, which move out when the wall widens. Below 60 rem, on a phone or a tablet, it SHALL have neither.

#### Scenario: The lamp and plant on a widened desktop wall

- **WHEN** the frame is 24 in tall and 160 in wide at 1280 × 800
- **THEN** the lamp stands 16 in in from the shown wall's left edge and the plant 16 in in from its right edge

### Requirement: No pill leaves the stage

No pill SHALL extend past the stage: a pill that would SHALL move down or up just enough, still beside its edge. The "Top" and "Bottom" pills SHALL move apart when they would touch, and so SHALL the measuring pill and the "8 in" pill, each pair still inside the stage; no two of the frame's pills SHALL overlap, except the "N in apart" pill in the case below. The "57 in centre line" label, pinned to the stage's edge, SHALL hide while one of the frame's pills would cover its words; the dashed line and the caption stay. The "N in apart" pill of two D-rings SHALL hang just under the D-rings' line; where it would meet the measuring pill, "Top", "Bottom" or "8 in", it SHALL move down just past that pill, and then stay inside the stage, even where no room is left below it and it touches that pill again; no other pill SHALL move for it.

#### Scenario: A frame near the ceiling

- **WHEN** the frame is 76 in tall on an open wall under the 8 ft ceiling, at 390 × 844 and at 1280 × 800
- **THEN** "Top 95 in" lies wholly inside the stage, below its top edge, and "Bottom 19 in" and "Centre 57 in" lie wholly inside it too, with no two pills overlapping

#### Scenario: A small frame above the sofa on a phone

- **WHEN** a 6 in tall, 4 in wide frame hangs above the 34 in sofa at 390 × 844
- **THEN** "Centre 45 in", "Top 48 in", "Bottom 42 in" and "8 in" lie wholly inside the stage and no two pills overlap

#### Scenario: A short frame right under the ceiling

- **WHEN** an 8 in tall frame hangs above 80 in furniture under the 8 ft ceiling at 390 × 844
- **THEN** "Top 96 in" and "Bottom 88 in" lie wholly inside the stage, below its top edge, and no two pills overlap

#### Scenario: An 11x14 frame on two D-rings on a phone

- **WHEN** a 14 in tall, 11 in wide frame on two D-rings, 2 in drop and 2 in inset, hangs on an open wall at 390 × 844, in inches and in cm
- **THEN** the pills read "62 in", "Top 64 in", "Bottom 50 in" and "7 in apart" ("17.8 cm apart" in cm), "7 in apart" lies below "Bottom 50 in", every pill lies wholly inside the stage, and no two pills overlap

#### Scenario: An 8x10 frame on two D-rings

- **WHEN** a 10 in tall, 8 in wide frame on two D-rings, 1 in drop and 1 in inset, hangs on an open wall at 390 × 844 and at 1280 × 800
- **THEN** the pills read "61 in", "Top 62 in", "Bottom 52 in" and "6 in apart", every pill lies wholly inside the stage, and no two pills overlap

#### Scenario: A small frame on two D-rings above the sofa

- **WHEN** a 4 in tall, 6 in wide frame on two D-rings, 1 in drop and 1 in inset, hangs above the 34 in sofa at 390 × 844
- **THEN** the pills read "45 in", "Top 46 in", "Bottom 42 in", "8 in" and "4 in apart", "4 in apart" lies below "8 in", every pill lies wholly inside the stage, and no two pills overlap

#### Scenario: Top on the centre-line label

- **WHEN** a frame typed as 27.9 cm tall and 35.6 cm wide (11 × 14 in) hangs on an open wall with no drop at 1024 × 800
- **THEN** "Top 158.7 cm" is shown, the centre-line label is not, the dashed line is drawn, and the caption names it

#### Scenario: Top clear of the centre-line label

- **WHEN** the default frame is shown at 1280 × 800
- **THEN** the "57 in centre line" label is shown
