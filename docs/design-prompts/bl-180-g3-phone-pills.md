# BL-180 designer prompt: G3 drawing labels on a phone

Paste everything below the line into the AI designer.

---

Redraw the labels on one drawing of framesizes.app's G3 "How High to Hang Pictures" page (/how-high-to-hang-pictures). The page is live. This change covers only the wall drawing's labels (the "pills") and, for very wide frames, how much wall the drawing shows. Keep the page's head, copy, fields, tabs and answer exactly as they are.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type and pill style.
- The approved G3 canvas: https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP, version 1796496888-c8c6. Start from its Hang board, its Main board (desktop 1280) and its Phone390 board. Everything on the drawing that this prompt does not name stays as that canvas has it: the v2 room (ceiling line, baseboard, wood floor, lamp, plant, sofa, bed), the frame, the dashed 57 in line, the nails and the colours.
- Add the new boards to the same canvas, in a new row named "BL-180 phone labels".

## The page head (unchanged, for reference only)

- Title: How High to Hang Pictures: Height Calculator | Frame Sizes
- h1: How High to Hang Pictures

## What the drawing shows today

- The wall is drawn at true scale, floor to ceiling. The desktop shows the whole 168 in wide wall. A phone shows the middle 100 in of it (inches 34 to 134), and the lamp and plant fall outside.
- The frame hangs centred on the wall. With no width typed, it is drawn 18/22 as wide as it is tall.
- A measuring line runs from the floor up to the nail (to the frame's centre while there is no nail). It stands 6 in left of the frame. Its pill sits to the left of the line's top end.
- A "Top" pill and a "Bottom" pill sit to the right of the frame, at the frame's top and bottom edges.
- With two D-rings, a short line between the two nails gets a pill below it: "<n> apart".
- Above furniture, a line from the furniture to the frame's bottom gets a pill: "8 in".
- Two quiet labels are pinned to the stage's edges, not to the wall: "8 ft ceiling" at the top left and "57 in centre line" at the right end of the dashed line, just above it. "8 ft ceiling" hides when the frame is too close to the ceiling (the tight state).
- Pills: IBM Plex Mono 13 px, 16 px line height, 7 px side padding, 1 px border. One character is about 7.8 px wide, so a pill is about 7.8 px per character plus 16 px.
- The nail pill is yellow (tape style) once the drop is typed.
- A visitor can switch every length to cm. In cm the pills get longer.

## The problem

On a 390 px phone the drawing is 324 px wide for 100 in, about 3.24 px per inch. The stage clips anything past its edges, so pills get cut off from ordinary frames up:

- **Default** (22 in tall frame, no width, no drop). The line stands 35 in from the stage's left edge, about 113 px. Its pill "Centre 57 in" is about 110 px wide and ends 6 px left of the line, so about 3 px is cut off. In cm, "Centre 144.8 cm" is about 133 px wide, so about 26 px is cut off.
- **A 24x36 landscape frame** (height 24, width 36, no drop). The line stands 26 in in, about 84 px. "Centre 57 in" loses about 31 px and reads "tre 57 in". "Bottom 45 in" starts at about 226 px and loses about 12 px. In cm, "Top 175.3 cm" and "Bottom 114.3 cm" are cut on the right as well.
- **A 96 in wide frame on two D-rings** (height 24, width 96, drop 2, D-rings 4 in from each side). The frame is almost as wide as the phone's 100 in. The measuring line, at 4 in left of the visible wall, is off the stage altogether. So are its nail pill "67 in" and the "Top 69 in" and "Bottom 45 in" pills.
- **Desktop 1280, a 160 in wide frame** (height 24). The measuring line falls just past the wall's left edge. Its pill, "Top 69 in" and "Bottom 45 in" are cut.
- **A frame near the ceiling** (a 76 in tall frame on an open wall under an 8 ft ceiling: top 95 in, 1 in under the ceiling). The "Top 95 in" pill is centred on the frame's top edge, so its upper half sits above the stage (BL-182).

We tried one fix and pulled it: keep every pill on one line and shrink the whole drawing until the pills fit, at true scale. In cm on a phone the default frame then drew at about 40% of its approved size. "Top" also landed on the "57 in centre line" label. Don't go that way for ordinary frames.

## Every state to draw

Draw each state at phone 390, in inches and in cm, unless it says otherwise. Every pill is whole and inside the stage, and no two pills overlap.

1. **Default, open wall.** 22 in frame, no width, no drop, 8 ft ceiling. Pills: "Centre 57 in", "Top 68 in", "Bottom 46 in", "8 ft ceiling", "57 in centre line". In cm: "Centre 144.8 cm", "Top 172.7 cm", "Bottom 116.8 cm", "144.8 cm centre line".
2. **Default with a 2 in drop.** The nail pill reads "66 in" (167.6 cm) in tape yellow at the line's top. One nail is drawn at the frame's centre.
3. **24x36 landscape.** Height 24, width 36, no drop. "Centre 57 in", "Top 69 in", "Bottom 45 in". In cm: "Centre 144.8 cm", "Top 175.3 cm", "Bottom 114.3 cm".
4. **96 in wide on two D-rings.** Height 24, width 96, drop 2, inset 4. Nail pill "67 in" (170.2 cm), "Top 69 in" (175.3 cm), "Bottom 45 in" (114.3 cm), "88 in apart" (223.5 cm apart), two nails 88 in apart. The frame is about as wide as the visible wall. See Q3.
5. **Above the sofa.** Sofa 34 in, 22 in frame, drop 2. Frame bottom 42 in, top 64 in, nail 62 in. Pills: "62 in", "Top 64 in", "Bottom 42 in", "8 in". In cm: "157.5 cm", "Top 162.6 cm", "Bottom 106.7 cm", "20.3 cm". No dashed centre line here.
6. **Near the ceiling.** A 76 in frame, open wall, 8 ft ceiling, no drop. Its top is at 95 in, 1 in under the ceiling, so "8 ft ceiling" hides and the tight line shows. Pills: "Centre 57 in", "Top 95 in", "Bottom 19 in". In cm: "Centre 144.8 cm", "Top 241.3 cm", "Bottom 48.3 cm". See Q5.
7. **Desktop 1280, default.** Same as state 1 in inches. This must look exactly as the approved Main board does today: nothing is cut there.
8. **Desktop 1280, 160 in wide frame.** Height 24, width 160, no drop. "Centre 57 in", "Top 69 in", "Bottom 45 in". See Q3.

## Boards

- Phone 390: states 1 to 6, each in inches and in cm, side by side (12 boards). Show the stage with the Frame/Hanger tabs under it, as on the Phone390 board, so the stage's height is visible.
- Desktop 1280: states 7 and 8, in inches.
- Mark on each board which open-question option it shows.

## Open product questions

Recommendation first in each.

- **Q1. How do the side pills fit a 324 px phone stage?**
  - A (recommended): below 48 rem, the measuring pill, "Top" and "Bottom" each wrap to two lines: the word on top, the length under it ("Centre" / "144.8 cm"). That about halves each pill's width (the widest becomes about 80 px in cm), and the drawing keeps its approved scale. Desktop keeps one line.
  - B: a smaller pill on phones (11 px), still one line.
  - C: drop the words on phones and show only lengths ("57 in", "68 in", "46 in"). The answer rows under the drawing name them.
- **Q2. Which side of the measuring line does its pill sit on?**
  - A (recommended): on the left, as now. When the left has no room, it moves to the right of the line, between the line and the frame, or over the line.
  - B: always to the right of the line.
- **Q3. A frame wider than the visible wall** (states 4 and 8).
  - A (recommended): for these frames only, show more wall at true scale, just enough to hold the line and the pills. The stage keeps its height, the smaller drawing sits on the floor line with the room's background above it, and nothing below the stage moves.
  - B: keep the crop. The line and the pills clamp to the stage's edges and sit over the frame.
- **Q4. The "57 in centre line" label when the right edge is taken.** In states 1 and 3 it sits just above the dashed line on the right, where "Top" can land.
  - A (recommended): on phones, leave the label off and keep the dashed line. The caption under the drawing already says "The dashed line is 57 in from the floor."
  - B: move it to whichever edge is free.
  - C: keep it on the right and move "Top" clear of it.
- **Q5. The "Top" pill near the ceiling** (state 6).
  - A (recommended): the pill moves down just enough to stay inside the stage, still beside the frame's top edge.
  - B: the pill goes inside the frame, under its top edge.

## Copy

No new copy. Keep every pill's words and numbers as listed. If Q1 C is chosen, the pills lose their words, and nothing else changes.
