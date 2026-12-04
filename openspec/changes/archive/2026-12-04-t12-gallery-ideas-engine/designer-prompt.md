# G2 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: G2 "Gallery Wall Ideas by Room" at /gallery-wall-ideas. It is an ideas page with a widget, in the Gallery wall section. A visitor wants a gallery wall for one spot in their home: above a sofa, above a bed, beside a TV or up the stairs. They want to see which layouts suit that spot, and in which frame sizes, before they buy frames.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, chips, segmented control, size table and drawing style.
- Closest approved page: G1 Gallery wall planner, https://claude.ai/artifact/HGW1ti5mv6Mc8BqPRepXGd (boards n–u, "v3", are its latest layout and letter chips). G2 is G1's sibling in the Gallery wall section. Follow its template pictures, its sofa drawing, its phone layout and its tables.
- Also approved: the extension canvas, https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv, boards "Sample room v2" (the drawn room: lamp light, baseboard, wood floor, cushioned sofa, plant). See Q10.
- Also approved: the home page frame size chart (F1), https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD, for the header, the in/cm switch and the Related tools block.

## Head values (verbatim, do not reword)

- Title: Gallery Wall Ideas by Room: Layouts That Fit | Frame Sizes
- h1: Gallery Wall Ideas by Room
- Description: Gallery wall ideas for the living room, bedroom, staircase and TV wall. Pick a room and a furniture size to get layout templates that fit.
- Head keyword: gallery wall ideas. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, picture caption or question, in natural words:
  - gallery wall layout ideas
  - living room gallery wall
  - family photo gallery wall
  - bedroom gallery wall
  - staircase gallery wall
  - gallery wall above bed
  - also, from the research: tv gallery wall, stairway gallery wall, mirror gallery wall, dining room gallery wall, gallery wall for hallway, kitchen gallery wall
- The description is a promise. The visitor picks a room and a furniture size, and the page shows layouts that fit it.

## Page sections (ideas page outline)

1. Breadcrumb: Home › Gallery wall › Gallery wall ideas.
2. h1, then a one or two sentence answer with numbers. Facts it must hold:
   - a group over a sofa or bed looks right at about two-thirds of its width;
   - over an 84 in sofa that is a row of three 16x20 frames, 60 in wide;
   - on stairs, each frame's centre sits 57 in above the steps.
3. The widget (see Q3 for where it sits).
4. One h2 per room: living room, bedroom (gallery wall above a bed), TV wall, staircase. Each holds the room's ideas as small pictures drawn at scale, with frame sizes under each. These pictures are in the page's HTML, not only in the widget.
5. h2 for the other keywords (see Q1 and Q8): family photo gallery wall, and the dining room, hallway and kitchen.
6. h2 Questions: three to six questions, two or three sentences each. Take them from these searches: gallery wall layout ideas, how big should a gallery wall be over a bed, how to hang a gallery wall on stairs, what goes around a TV on a gallery wall, can a mirror go in a gallery wall.
7. h2 Related tools: Gallery wall planner, Frame size chart, and How high to hang pictures and the gallery wall guide once they are live.

Rules for the copy:

- The Gallery wall planner page (/gallery-wall-planner) already answers spacing (2 to 3 in between frames), hanging height (57 in, 8 to 10 in above furniture) and why two-thirds. Do not repeat its questions or headings. Link to it for them.
- Link to the Frame size chart (/) where the copy names a frame size.
- Every size is written as 16x20 in headings and sentences, and as 60 × 22 in / 152.4 × 55.9 cm in tables and pictures. Both units are in the HTML; the in/cm switch in the header shows one.
- One line says where the furniture, TV and stair sizes come from (US retailers and the building code) and when they were last checked.
- US English: "sofa", "picture frame", "headboard".
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Pick a room: Living room, Bedroom, TV wall, Staircase.
2. Pick a size: three chips per room (below).
3. See the ideas that fit, each drawn on the room's wall at true scale, with its frame sizes, its width and height, and how wide it is next to the furniture.

The engine's rules:

- Lengths are in inches; cm are inches × 2.54 to one decimal. The wall is 96 in (8 ft) high.
- Frames are drawn at their outside size: the picture plus a 1 in moulding on each side (a 16x20 is 18 × 22 in outside). The gap between frames is 3 in.
- Each template comes in size steps, all standard frame sizes. The engine picks one step per template.
- Over a sofa or a bed: the group hangs 8 in above the sofa's back (34 in from the floor) or the headboard (48 in from the floor), centred on it. The engine uses the step whose width is closest to two-thirds of the furniture's width. The step must be between half and three-quarters of that width, and its top at least 6 in below the ceiling (90 in). A tie goes to the narrower step. A template with no such step is not shown for that size.
- TV wall: the TV is 16:9, its centre 42 in from the floor. "Two on each side" stands a column of two frames 3 in from each side of the TV, centred on its centre, using the frames whose column height is closest to the TV's height. "Row of three above" follows the sofa rule, with the TV as the furniture.
- Staircase: a straight flight, each step 7 in high and 11 in deep. The flight's run is steps × 11 in. The group is centred on the run. Each frame, or each pair of frames, has its centre 57 in straight above the edge of the step below it, so the group climbs with the stairs. The step rule uses the run as the width, with no ceiling limit.

Sizes:

| Room        | Chips                                                            | Default         |
| ----------- | ---------------------------------------------------------------- | --------------- |
| Living room | Loveseat 60 in, Three-seat sofa 84 in, Large sofa 96 in          | Three-seat sofa |
| Bedroom     | Full bed 54 in, Queen bed 60 in, King bed 76 in (mattress width) | Queen bed       |
| TV wall     | 55 in TV, 65 in TV, 75 in TV (diagonal)                          | 65 in TV        |
| Staircase   | 12 steps, 14 steps, 16 steps                                     | 14 steps        |

TV screens: 55 in is 47.9 × 27 in, 65 in is 56.7 × 31.9 in, 75 in is 65.4 × 36.8 in.

Templates and their steps:

- Row of three: three frames side by side. 5x7, 8x10, 11x14, 16x20 or 18x24.
- Grid of six: two rows of three. 5x7, 8x10, 11x14 or 16x20.
- One big, two on each side: one big frame with a column of two small ones on each side. 12x16 with 5x7, 18x24 with 8x10, or 24x36 with 11x14.
- Grid of nine: three rows of three. 5x7, 8x10 or 11x14.
- Two on each side (TV): a column of two on each side of the TV. 5x7, 8x10, 11x14 or 16x20.
- Row of three above (TV): the row of three's steps.
- Climbing row of four, climbing row of five, climbing pairs (four columns of two), on stairs: 5x7, 8x10, 11x14, 16x20 or 18x24.

Real numbers from the engine (step, group width × height, share of the furniture width, top above the floor):

| Living room             | Row of three                      | Grid of six                       | One big, two on each side                 | Grid of nine                     |
| ----------------------- | --------------------------------- | --------------------------------- | ----------------------------------------- | -------------------------------- |
| Loveseat (60 in)        | 8x10, 36 × 12 in, 60%, top 54 in  | 8x10, 36 × 27 in, 60%, top 69 in  | 12x16 + 5x7, 34 × 21 in, 57%, top 63 in   | 8x10, 36 × 42 in, 60%, top 84 in |
| Three-seat sofa (84 in) | 16x20, 60 × 22 in, 71%, top 64 in | 16x20, 60 × 47 in, 71%, top 89 in | 24x36 + 11x14, 58 × 38 in, 69%, top 80 in | does not fit                     |
| Large sofa (96 in)      | 18x24, 66 × 26 in, 69%, top 68 in | 16x20, 60 × 47 in, 63%, top 89 in | 24x36 + 11x14, 58 × 38 in, 60%, top 80 in | does not fit                     |

| Bedroom           | Row of three                      | Grid of six                      | One big, two on each side                | Grid of nine                    |
| ----------------- | --------------------------------- | -------------------------------- | ---------------------------------------- | ------------------------------- |
| Full bed (54 in)  | 8x10, 36 × 12 in, 67%, top 68 in  | 8x10, 36 × 27 in, 67%, top 83 in | 12x16 + 5x7, 34 × 21 in, 63%, top 77 in  | 5x7, 27 × 33 in, 50%, top 89 in |
| Queen bed (60 in) | 8x10, 36 × 12 in, 60%, top 68 in  | 8x10, 36 × 27 in, 60%, top 83 in | 12x16 + 5x7, 34 × 21 in, 57%, top 77 in  | does not fit                    |
| King bed (76 in)  | 11x14, 45 × 16 in, 59%, top 72 in | does not fit                     | 18x24 + 8x10, 46 × 27 in, 61%, top 83 in | does not fit                    |

Why some do not fit: over the 84 in sofa the grid of nine in 11x14 would reach 96 in, the ceiling, and in 8x10 it is only 43% of the sofa. Over the queen bed the 8x10 grid of nine would reach 98 in.

| TV wall  | Two on each side                                   | Row of three above                     |
| -------- | -------------------------------------------------- | -------------------------------------- |
| 55 in TV | 8x10 columns, 10 × 27 in each, group 73.9 in wide  | 5x7, 27 × 9 in, 56%, bottom 63.5 in    |
| 65 in TV | 11x14 columns, 13 × 35 in each, group 88.7 in wide | 8x10, 36 × 12 in, 64%, bottom 65.9 in  |
| 75 in TV | 11x14 columns, 13 × 35 in each, group 97.4 in wide | 11x14, 45 × 16 in, 69%, bottom 68.4 in |

| Staircase             | Climbing row of four | Climbing row of five | Climbing pairs         |
| --------------------- | -------------------- | -------------------- | ---------------------- |
| 12 steps (run 132 in) | 18x24, 89 in, 67%    | 11x14, 77 in, 58%    | 18x24, 89 × 55 in, 67% |
| 14 steps (run 154 in) | 18x24, 89 in, 58%    | 16x20, 102 in, 66%   | 18x24, 89 × 55 in, 58% |
| 16 steps (run 176 in) | 18x24, 89 in, 51%    | 18x24, 112 in, 64%   | 18x24, 89 × 55 in, 51% |

On 14 steps, the climbing row of five in 16x20 starts 26 in from the foot of the stairs. Its middle frame's centre is 113 in above the lower floor, which is 57 in above the step below it. Each next frame is 21 in further along and 13.4 in higher.

## Every state to draw

- Each room with its default size, and every idea it shows.
- The other two sizes of each room, at least as a compact board, so the change in step is visible (for example, row of three: 8x10 over the loveseat, 16x20 over the sofa, 18x24 over the large sofa).
- A template that does not fit (Q7): the grid of nine over the 84 in sofa, the queen bed and the king bed.
- The TV wall with both ideas, and the staircase with the climbing group following the slope.
- Inches and cm (the header's in/cm switch changes every number on the page). Shares and frame sizes stay the same.
- The default state (Q9) as the page first loads.
- There is no typed input on this page, so there is no empty or bad-input state. If Q4 A is chosen, draw the hand-off: the idea opening in the Gallery wall planner.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the top of the widget show without scrolling. A 16-step staircase is 176 in long: show how its drawing fits on a phone.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. Rooms. A: the four rooms above in the widget. Dining room, hallway and kitchen each get a short h2 in the copy that points to the nearest rule: a sideboard works like a sofa, and a hallway or kitchen wall uses the 57 in centre line. B: A plus a dining room (sideboard 60 or 72 in) and a hallway (open wall) as widget rooms.
- Q2. Sizes per room. A: the three chips per room above. B: other sizes, such as a twin bed (38 in) or California king (72 in), or a 50 or 85 in TV.
- Q3. Where the widget sits. A: right after the answer, so it shows on the phone's first screen; then one h2 per room with that room's idea pictures. B: the SEO outline's order, with an h2 per room first and the widget after them.
- Q4. Hand-off to the Gallery wall planner. A: each idea has an "Open in the planner" link that opens /gallery-wall-planner with those frames above the same furniture, where the visitor can move them, use their own wall photo and get nail marks. B: no hand-off; the copy links to the planner.
- Q5. Headboard height. A: fixed at 48 in from the floor, said once in the copy. B: a headboard switch (40, 48 or 56 in).
- Q6. The widget's view. A: one room picture at true scale with the picked idea on the wall, and the other ideas as small cards to switch to. B: every idea drawn side by side on the same wall at once.
- Q7. A template that does not fit. A: hidden, with one line that names it and says why ("Grid of nine: in 8x10 it would reach 98 in, above the ceiling's 6 in margin"). B: shown greyed out with the same line.
- Q8. Family photo and mirror gallery walls. A: copy only. An h2 "Family photo gallery wall" uses the grid of six in 8x10 as its example. A question says a round mirror can take the big frame's place in "One big, two on each side". B: a "Mirror in the middle" template with a round 24 in mirror.
- Q9. The default state. A: living room, three-seat sofa, row of three in 16x20, matching the answer's numbers. B: the bedroom with a queen bed.
- Q10. The room drawing. A: the drawn "Sample room v2" (lamp light, baseboard, wood floor, cushioned sofa), with a matching bed, TV and staircase. B: the flat room the planner uses today.
- Q11. How the fit is shown. A: "60 in wide, about 71% of the sofa" under each idea. B: the width and height only.
