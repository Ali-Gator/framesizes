# Spec Delta

## ADDED Requirements

### Requirement: A frame on an open wall hangs with its centre 57 inches from the floor

The engine SHALL place one frame on an open wall from its outside height: its centre 57 inches above the floor, its bottom and top edges half its height below and above that, and the frame centred across on 0. The engine SHALL hold the gallery centre line's range as 57 to 60 inches, its bottom the 57 inches it hangs at.

#### Scenario: A 22 inch frame on an open wall

- **WHEN** a frame 22 inches tall hangs on an open wall
- **THEN** its bottom is 46 in, its centre 57 in and its top 68 in above the floor

#### Scenario: The centre line's range

- **WHEN** the centre line's range is read
- **THEN** it is 57 to 60 inches, its 57 the wall scene's centre line

### Requirement: A frame above furniture hangs 8 inches above its top

The engine SHALL place one frame above a piece of furniture with its bottom edge 8 inches above the furniture's top, whatever height the 57 inch line would give. The engine SHALL hold the usual gap above furniture as 8 to 10 inches, its bottom the 8 inches it hangs at.

#### Scenario: Over the sofa

- **WHEN** a frame 22 inches tall hangs above furniture 34 inches high, the wall scene's sofa back
- **THEN** its bottom is 42 in, its centre 53 in and its top 64 in above the floor

#### Scenario: Over a headboard

- **WHEN** a frame 22 inches tall hangs above furniture 48 inches high, the ideas' headboard
- **THEN** its bottom is 56 in, its centre 67 in and its top 78 in above the floor

#### Scenario: The gap above furniture

- **WHEN** the gap above furniture is read
- **THEN** it is 8 to 10 inches, its 8 the wall scene's gap above the sofa

### Requirement: A hung frame's nails are given as heights above the floor

The engine SHALL give a hung frame's nails from its hanger, as the frame's nail marks rule places them: one hook or wire gives one nail at the frame's centre, its drop below the top edge; two D-rings give two nails at that height, each its inset in from a side. Each nail SHALL be given as its height above the floor and its distance across from the frame's centre.

#### Scenario: One hook

- **WHEN** a frame 22 inches tall on one hook with a 2 inch drop hangs on an open wall, or above furniture 34 inches high
- **THEN** its one nail is 66 in above the floor on the open wall, and 62 in above it over the furniture, at the frame's centre

#### Scenario: Two D-rings on an open wall

- **WHEN** a frame 20 by 26 inches on two D-rings with a 3 inch drop and a 4 inch inset hangs on an open wall
- **THEN** its frame runs from 44 to 70 in above the floor, and its two nails are 67 in above the floor, 6 in left and 6 in right of its centre, 12 in apart

### Requirement: A hung frame with no nail keeps its place and says why

When a frame's hanger gives no nail, the engine SHALL still give the frame's bottom, centre and top, with no nails and the reason the frame nail rule gives. Two D-rings with no frame width, or a width that is not a positive number, SHALL give the reason "no width", after their drop is checked and before their inset is.

#### Scenario: No drop yet

- **WHEN** a frame 22 inches tall on one hook with no drop hangs on an open wall
- **THEN** its bottom is 46 in and its top 68 in, it has no nail, and the reason is "no drop"

#### Scenario: Hangers that give no nail

- **WHEN** a frame 22 inches tall hangs on one hook with a 22 inch drop, or a frame 20 by 26 inches on two D-rings with a 3 inch drop has no width, or a 4 inch inset and a width of 0, or a 10 inch inset and a width of 20 inches, or two D-rings with neither a drop nor a width
- **THEN** each has no nail, and the reasons are "drop out of range", "no width", "no width", "inset out of range" and "no drop" in that order

### Requirement: A hung frame is checked against the ceiling

The engine SHALL offer three ceiling heights, 8, 9 and 10 feet (96, 108 and 120 inches), 8 feet by default, the wall scene's wall height. A hung frame's answer SHALL give the room between its top and the ceiling, and SHALL flag it as tight when that room is less than 6 inches, the ideas' ceiling margin. The 57 inch line SHALL not change with the ceiling.

#### Scenario: Close to an 8 foot ceiling

- **WHEN** a frame 26 by 38 inches hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** its top is 94 in, 2 in below the ceiling, and it is tight

#### Scenario: The same frame under a 9 foot ceiling

- **WHEN** a frame 26 by 38 inches hangs above furniture 48 inches high under a 9 foot ceiling
- **THEN** its top is 94 in, 14 in below the ceiling, and it is not tight

#### Scenario: Exactly 6 inches below the ceiling

- **WHEN** a frame 34 inches tall hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** its top is 90 in, 6 in below the ceiling, and it is not tight

#### Scenario: The ceilings

- **WHEN** the ceiling heights are read
- **THEN** they are 96, 108 and 120 in, and the default is 96 in, the wall scene's wall height

### Requirement: A hanging question with no answer says why

The engine SHALL give no answer, and say which rule refused it, checked in this order: "height", the frame's height is not a positive number; "furniture", the furniture's height is not a positive number; "floor", the frame's bottom would be below the floor; "ceiling", the ceiling is not a number or the frame's top would be above it. A question that gets an answer SHALL have no reason. A missing drop or inset is not one of these: it gives an answer with no nail.

#### Scenario: Bad heights

- **WHEN** a frame is 0 inches tall, or a frame 22 inches tall hangs above furniture 0 inches high, or a frame 22 inches tall hangs under a ceiling that is not a number
- **THEN** there is no answer, and the reasons are "height", "furniture" and "ceiling" in that order

#### Scenario: Below the floor

- **WHEN** a frame 116 inches tall hangs on an open wall under a 10 foot ceiling
- **THEN** there is no answer and the reason is "floor", because its bottom would be 1 in below the floor

#### Scenario: Above the ceiling

- **WHEN** a frame 42 inches tall hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** there is no answer and the reason is "ceiling", because its top would be 98 in

#### Scenario: A hanging question with an answer

- **WHEN** a frame 22 inches tall hangs on an open wall under an 8 foot ceiling
- **THEN** there is no reason

### Requirement: A frame refused by the floor or the ceiling keeps its place

When a frame gets no answer because of the floor or the ceiling, the engine SHALL still give where the frame would hang, its bottom and top, so the page can draw it and say by how much it misses. A frame refused for its height or the furniture's height SHALL have no place.

#### Scenario: Where a refused frame would hang

- **WHEN** a frame 116 inches tall hangs on an open wall under a 10 foot ceiling, or a frame 42 inches tall hangs above furniture 48 inches high under an 8 foot ceiling
- **THEN** the first would run from 1 in below the floor to 115 in, and the second from 56 to 98 in

#### Scenario: No place without a height

- **WHEN** a frame is 0 inches tall, or a frame 22 inches tall hangs above furniture 0 inches high
- **THEN** there is no place

### Requirement: The hanging rules say when and against what they were checked

The engine SHALL hold the date the hanging rules were checked and the sources they were checked against: at least two named sources, each with an address.

#### Scenario: The hanging check record

- **WHEN** the hanging check record is read
- **THEN** its date is not in the future, and it names at least two sources, each with an address
