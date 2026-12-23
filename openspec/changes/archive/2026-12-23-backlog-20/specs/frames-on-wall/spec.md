# Spec Delta

## MODIFIED Requirements

### Requirement: Frames are dragged and snap

Pressing a frame and moving it SHALL drag it, never off the wall. Within 1 in it SHALL snap by the size engine's rule for a frame on a known wall, so a snap that would leave the wall gives way to the nearest one that fits, and a line SHALL show what lines up while dragging. A tap that does not move SHALL select the frame.

#### Scenario: A drag snaps to the sofa's centre

- **WHEN** the 16x20 is dragged so its centre ends within 1 in of the sofa's centre
- **THEN** its centre lines up with the sofa's centre and a line shows it while dragging

#### Scenario: A drag near the wall's edge takes the snap that fits

- **GIVEN** the 144 by 96 in sample room with the 16x20's outside, 18 by 22 in, at (125.3, 42)
- **WHEN** an 8x10, 10 by 12 in outside, is dragged to (134, 10), where its left edge is 0.3 in from the 16x20's centre but lining them up would put it past the wall, and its right edge is 0.7 in from the 16x20's right edge
- **THEN** it snaps to x = 133.3 in, its right edge on the 16x20's, and one vertical line shows at 143.3 in

#### Scenario: A tap selects

- **WHEN** a second frame is tapped without moving
- **THEN** it is selected and its distances are shown
