# Spec Delta

## ADDED Requirements

### Requirement: Gallery wall ideas offer four rooms, each with three sizes

The engine SHALL offer gallery wall ideas for four rooms, in this order: the living room (a sofa's width), the bedroom (a bed's width), the TV wall (a TV's diagonal) and the staircase (a flight's steps), each with three named sizes and a default. The three-seat sofa SHALL be the wall scene's sofa and the queen bed the wall tool's bed default. Each room and size SHALL have a short id that a page address can carry.

#### Scenario: The rooms and their sizes

- **WHEN** the ideas' rooms are read
- **THEN** they are the living room with "Loveseat" (60 in), "Three-seat sofa" (84 in) and "Large sofa" (96 in); the bedroom with "Full bed" (54 in), "Queen bed" (60 in) and "King bed" (76 in), each the mattress's width; the TV wall with "55 in TV", "65 in TV" and "75 in TV" (diagonals); and the staircase with "12 steps", "14 steps" and "16 steps"; in that order, with the 84 in sofa, the 60 in bed, the 65 in TV and 14 steps as the defaults

#### Scenario: The rooms' and sizes' ids

- **WHEN** the rooms' and sizes' ids are read
- **THEN** the rooms are `living`, `bedroom`, `tv` and `stairs`, and their sizes are `loveseat`, `sofa` and `large`; `full`, `queen` and `king`; `tv55`, `tv65` and `tv75`; and `s12`, `s14` and `s16`

#### Scenario: Sizes held elsewhere have one value

- **WHEN** the three-seat sofa and the queen bed are compared with the wall scene's sofa and the wall tool's bed default
- **THEN** the sofa is the scene sofa's 84 in width and the bed the bed default's 60 in

### Requirement: A TV's width and height come from its diagonal

The engine SHALL give a TV's screen width and height from its diagonal at a 16:9 ratio: the width is the diagonal × 16 / √337 and the height the diagonal × 9 / √337.

#### Scenario: The three TVs

- **WHEN** the 55, 65 and 75 in TVs' sizes are read
- **THEN** they are 47.94 × 26.96 in, 56.65 × 31.87 in and 65.37 × 36.77 in, each to 0.01 in

### Requirement: Each room's piece sits at a fixed place on the wall

The engine SHALL place each room's piece on a wall 96 in high, heights above the floor. A sofa (top: its back, 34 in), a bed (top: its headboard, 48 in) and a TV (centre: 42 in) SHALL be centred across at 0. A staircase SHALL be measured across from its foot, with steps 7 in high and 11 in deep, a run of steps × 11 in, and a nosing line rising from 7 in at the foot by 7 in per 11 in across.

#### Scenario: The default pieces

- **WHEN** the default living room, bedroom and TV wall are read
- **THEN** the sofa spans −42 to 42 in across and 0 to 34 in up, the bed spans −30 to 30 in across and 0 to 48 in up, and the 65 in TV spans −28.33 to 28.33 in across and 26.07 to 57.93 in up, each to 0.01 in

#### Scenario: The 14-step flight's nosing line

- **WHEN** the 14-step staircase is read
- **THEN** its run is 154 in and its nosing line is 7 in high at the foot, 56 in high 77 in across, and 105 in high at 154 in across

### Requirement: Each room offers its idea templates in size steps

The engine SHALL hold each idea template as one shape in size steps from the smallest, every frame a frame-catalog size, laid out with the 3 in gap, and each with a short id that a page address can carry. The living room and the bedroom SHALL offer "Row of three", "Grid of six", "One big, two on each side" and "Grid of nine"; the TV wall "Two on each side" and "Row of three above"; the staircase "Climbing row of four", "Climbing row of five" and "Climbing pairs"; in that order.

#### Scenario: The templates' ids

- **WHEN** the templates' ids are read
- **THEN** they are `row3` (Row of three), `grid6` (Grid of six), `big` (One big, two on each side), `grid9` (Grid of nine), `sides` (Two on each side), `above` (Row of three above), `climb4` (Climbing row of four), `climb5` (Climbing row of five) and `pairs` (Climbing pairs)

#### Scenario: The steps' frames

- **WHEN** each template's steps are read
- **THEN** the row of three (three side by side), the row of three above, the climbing row of four, the climbing row of five and the climbing pairs (four columns of two) are 5x7, 8x10, 11x14, 16x20 and 18x24; the grid of six (two rows of three) and a TV side column (two stacked) are 5x7, 8x10, 11x14 and 16x20; the grid of nine (three rows of three) is 5x7, 8x10 and 11x14; and one big, two on each side (a column of two on each side) is 12x16 with 5x7, 18x24 with 8x10 and 24x36 with 11x14

#### Scenario: The steps' outside sizes

- **WHEN** each template's steps are measured with the 3 in gap and each frame at its outside size
- **THEN** the row of three is 27 × 9, 36 × 12, 45 × 16, 60 × 22 and 66 × 26 in; the grid of six 27 × 21, 36 × 27, 45 × 35 and 60 × 47 in; one big, two on each side 34 × 21, 46 × 27 and 58 × 38 in; the grid of nine 27 × 33, 36 × 42 and 45 × 54 in; a TV side column 7 × 21, 10 × 27, 13 × 35 and 18 × 47 in; the climbing row of four 37, 49, 61, 81 and 89 in wide; the climbing row of five 47, 62, 77, 102 and 112 in wide; and the climbing pairs 37 × 21, 49 × 27, 61 × 35, 81 × 47 and 89 × 55 in

#### Scenario: Every frame is a catalog size

- **WHEN** every step of every template is read
- **THEN** each frame in it is found in the frame catalog, and the gallery planner's five templates are unchanged

### Requirement: A template fits over a sofa, a bed or a TV at two-thirds of its width

Over a sofa, a bed or (the row above) a TV, the engine SHALL centre a template on the piece, 8 in above its top, at the step closest to two-thirds of the piece's width among steps from half to three-quarters of that width whose top stays at least 6 in below the 96 in ceiling; the narrower wins a tie. A template with no such step SHALL NOT be offered. Each idea SHALL carry its width as a share of the piece's.

#### Scenario: The default living room

- **WHEN** the ideas for the 84 in sofa are read
- **THEN** the row of three is 16x20 (60 × 22 in, 71% of the sofa), from −30 to 30 in across and 42 to 64 in up; the grid of six is 16x20 (60 × 47 in), its top 89 in from the floor; one big, two on each side is 24x36 with 11x14 (58 × 38 in); and the grid of nine is not offered

#### Scenario: The same width under a lower or higher limit

- **WHEN** the ideas for the 60 in loveseat and the 60 in queen bed are read
- **THEN** both offer the row of three in 8x10 (36 in, 60%) and the grid of six in 8x10, but only the loveseat offers the grid of nine, in 8x10 (36 × 42 in, its top at 84 in); over the bed its top would be at 98 in, and its 5x7 step is under half the bed's width

#### Scenario: The band is checked before the nearest step

- **WHEN** one big, two on each side is fitted over the 60 in loveseat, where the 34 and 46 in steps are each 6 in from 40 in and the 46 in step is past three-quarters (45 in)
- **THEN** it is the 34 in step, 12x16 with 5x7

#### Scenario: A king bed

- **WHEN** the ideas for the 76 in king bed are read
- **THEN** the row of three is 11x14 (45 in, 59%), one big, two on each side is 18x24 with 8x10 (46 × 27 in), and the grid of six and the grid of nine are not offered

#### Scenario: A row of three above a TV

- **WHEN** the row of three above the 65 in and the 55 in TVs is read
- **THEN** above the 65 in TV it is 8x10 (36 × 12 in), its bottom edge at 65.93 in, and above the 55 in TV it is 5x7 (27 × 9 in, 56% of the TV's width)

### Requirement: A template that does not fit says why, step by step

For each template a room does not offer, the engine SHALL give every step's reason, checked in this order: under half the width, over three-quarters of the width, or, where the ceiling limit applies, its top past 6 in below the ceiling. Each reason SHALL carry the step's width, its share of the width and its top. The not-offered templates SHALL keep the room's order.

#### Scenario: The grid of nine over the 84 in sofa

- **WHEN** the reasons for the grid of nine over the 84 in sofa are read
- **THEN** 5x7 (27 in, 32%) and 8x10 (36 in, 43%) are under half, and 11x14 (45 in, 54%) has its top at 96 in, past the 90 in limit

#### Scenario: The grid of nine over the 96 in sofa

- **WHEN** the reasons for the grid of nine over the 96 in sofa are read
- **THEN** every step is under half, the widest, 11x14, at 45 in and 47%

#### Scenario: The grid of nine over the queen bed

- **WHEN** the reasons for the grid of nine over the 60 in queen bed are read
- **THEN** 5x7 (27 in, 45%) is under half, 8x10 (36 in) has its top at 98 in and 11x14 (45 in, 75%) at 110 in

#### Scenario: The grid of nine over the king bed

- **WHEN** the reasons for the grid of nine over the 76 in king bed are read
- **THEN** 5x7 (27 in, 36%) and 8x10 (36 in, 47%) are under half, and 11x14 (45 in) has its top at 110 in

#### Scenario: The grid of six over the king bed

- **WHEN** the reasons for the grid of six over the 76 in king bed are read
- **THEN** 5x7 and 8x10 are under half, 11x14 (45 in) has its top at 91 in, 1 in past the limit, and 16x20 (60 in, 79%) is over three-quarters

### Requirement: Frames stand on both sides of a TV, matched to its height

For "Two on each side", the engine SHALL stand a column of two frames on each side of the TV, 3 in from it, each column centred on the TV's centre height. It SHALL use the step whose column height is closest to the TV's height; on a tie the shorter step wins. The idea's share SHALL be absent.

#### Scenario: The 65 in TV

- **WHEN** "Two on each side" is read for the 65 in TV
- **THEN** each column is two 11x14 frames, 13 × 35 in, the left column's right edge at −31.33 in and the right column's left edge at 31.33 in, both centred 42 in from the floor, and the group is 88.65 in wide, to 0.01 in

#### Scenario: The 55 in TV

- **WHEN** "Two on each side" is read for the 55 in TV
- **THEN** each column is two 8x10 frames, 27 in tall against the TV's 26.96 in

### Requirement: A group climbs a staircase with its slope

On a staircase, the engine SHALL lay a template out as a row of items, each a frame or a column, with the 3 in gap across. Each item's centre SHALL be 57 in straight above the nosing line at that centre, and the group SHALL be centred on the flight's run. The step SHALL be chosen by the fit rule with the flight's run as the width and with no ceiling limit.

#### Scenario: The default staircase

- **WHEN** the ideas for 14 steps are read
- **THEN** the climbing row of five is 16x20 (102 in wide, 66% of the 154 in run), its left edge 26 in across; its middle frame's centre is 77 in across and 113 in from the lower floor, 57 in above the nosing line; each next frame's centre is 21 in further across and 13.36 in higher, to 0.01 in; the climbing row of four is 18x24 (89 in) and the climbing pairs are 18x24 (89 × 55 in)

#### Scenario: A shorter flight

- **WHEN** the climbing row of five is read for 12 steps
- **THEN** it is 11x14, 77 in wide, 58% of the 132 in run

### Requirement: The rooms' sizes say when and against what they were checked

The engine SHALL hold the date the rooms' sizes were checked and the sources they were checked against: at least two named retail sources with addresses, and the building code for the stair step.

#### Scenario: The ideas' check record

- **WHEN** the ideas' check record is read
- **THEN** its date is not in the future and it names at least two retail sources and the building code, each with an address

### Requirement: An unknown room or size gives no ideas

The engine SHALL give no ideas for a room or a size it does not hold.

#### Scenario: An unknown size

- **WHEN** ideas are asked for `living` with a size `sofa70`, or for a room `kitchen`
- **THEN** there is no answer
