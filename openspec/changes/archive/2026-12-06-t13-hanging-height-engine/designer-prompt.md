# G3 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: G3 "How High to Hang Pictures" at /how-high-to-hang-pictures. It is a tool page in the Gallery wall section. A visitor has one picture, a mirror or a painting in hand and a hammer nearby. They want to know where the nail goes: how many inches up from the floor, on an open wall or above a couch or a bed.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, chips, segmented control, fields and drawing style.
- Closest approved pages:
  - G1 Gallery wall planner, https://claude.ai/artifact/HGW1ti5mv6Mc8BqPRepXGd (boards n–u, "v3", are its latest layout). G3 is its sibling in the Gallery wall section. Follow its sofa drawing, its hanger fields (drop, D-ring inset) and its phone layout.
  - F4 Measure a picture frame, https://claude.ai/artifact/SqK52EoyyoLLXzRPPKSUkB. Follow its typed fields with fractions (8 1/8, 8⅛, 8.125), its in/cm handling and its bad-input states.
- Also approved: the extension canvas, https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv, boards "Sample room v2" (the drawn room: lamp light, baseboard, wood floor, cushioned sofa). See Q8.
- Also approved: the home page frame size chart (F1), https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD, for the header, the in/cm switch and the Related tools block.

## Head values (verbatim, do not reword)

- Title: How High to Hang Pictures: Height Calculator | Frame Sizes
- h1: How High to Hang Pictures
- Description: Hang pictures with the center 57 inches from the floor. Enter the frame height and hook drop to get the exact nail height, also above a couch.
- Head keyword: how high to hang pictures. Put it in the first sentence under the h1.
- Secondary keywords. Each one gets one heading, step, caption or question, in natural words:
  - how high to hang art
  - how high to hang a picture
  - how high to hang artwork
  - how high to hang picture above couch
  - how high to hang a mirror
  - also, from the research: how high to hang a painting, how high to hang pictures on wall, how high above the couch to hang pictures, how high over couch to hang picture, how high to hang pictures over sofa, how high to hang picture on wall
- The site says "sofa" in its own sentences. Keep "couch" where a keyword needs it, as the description does.
- The description is a promise. The visitor types the frame's height and its hook drop, and gets the nail's height, on an open wall or above a couch.

## Page sections (tool page outline)

1. Breadcrumb: Home › Gallery wall › How high to hang pictures.
2. h1, then one sentence that answers with numbers and says what the tool does: hang the picture with its centre 57 in from the floor; type its height and hook drop to get the nail height.
3. The widget.
4. h2 "How to use the hanging height calculator": numbered steps. Measure the frame's outside height. Turn it over and measure the drop from its top edge to the hook, or to the wire pulled up tight. Pick an open wall or above furniture. Mark the nail height on the wall.
5. h2 with the formula, written out with the default numbers:
   - open wall: nail height = 57 + frame height ÷ 2 − drop. A 22 in frame with a 2 in drop: 57 + 11 − 2 = 66 in;
   - above furniture: nail height = furniture height + 8 + frame height − drop. The same frame over a 34 in sofa: 34 + 8 + 22 − 2 = 62 in.
6. h2 for the common cases, from the secondary keywords: above a couch or sofa, above a bed, a mirror, art or a painting. Short paragraphs, each with its numbers.
7. h2 Questions: three to six questions, two or three sentences each. Take them from the keywords: how high to hang art, how high to hang picture above couch, how high to hang a mirror, how high to hang a painting, and what eye level means here.
8. h2 Related tools: Gallery wall planner, Gallery wall ideas by room, Frames on your wall, and the gallery wall guide once it is live.

Rules for the copy:

- The Gallery wall planner page asks "How high should a gallery wall hang?" and Frames on your wall asks "How high should I hang a frame?". Do not repeat those questions. G3 is for one frame; for a group, link to the planner.
- Link to Frames on your wall (/frame-sizes-on-wall) from the copy, where it says to see a frame on your own wall. This link is required.
- Every length is written as 66 in / 167.6 cm. Both units are in the HTML; the in/cm switch in the header shows one. Typed values follow the switch.
- One line says where the 57 in, the 8 to 10 in and the ceiling heights come from (named sources) and when they were last checked.
- US English: "picture frame", "sofa", "couch" only where a keyword needs it.
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Where it hangs: "On an open wall" or "Above furniture". Above furniture adds the furniture's height (Q4).
2. The frame: its outside height and width. The width is optional with one hook or a wire (it only sizes the drawing) and required with two D-rings (Q7).
3. The hanger: one hook or a wire, or two D-rings. The drop: from the frame's top edge to the hook, or to the wire pulled tight. Two D-rings add the inset: from each side to a ring.
4. The ceiling (Q1).
5. The answer: the nail's height above the floor, large. Under it: the frame's bottom, centre and top, and the room left under the ceiling. With two D-rings: both nails at one height, and how far apart they are.

The engine's rules:

- Lengths are in inches; cm are inches × 2.54 to one decimal. Typed lengths take fractions: 22, 22.5, 22 1/2, 22½.
- On an open wall, the frame's centre is 57 in from the floor.
- Above furniture, the frame's bottom edge is 8 in above the furniture's top. The site says 8 to 10 in, and hangs at 8. This rule always wins above furniture, even when the 57 in line would put the frame higher (Q5).
- The nail is the drop below the frame's top edge. One hook or a wire: one nail, at the frame's centre. Two D-rings: two nails at that height, each the inset in from a side, so they are the width less two insets apart.
- Ceilings: 8, 9 or 10 ft (96, 108, 120 in), 8 ft by default. The 57 in line does not move with the ceiling. When the frame's top is less than 6 in below the ceiling, the answer says it is tight.
- The engine never guesses the drop or the inset. Until the drop is typed, the widget shows where the frame goes and asks for the drop.

Real numbers from the engine. A 22 in tall frame (a 16x20 with a 1 in moulding):

| Where it hangs            | Drop | Bottom           | Centre           | Top              | Nail             |
| ------------------------- | ---- | ---------------- | ---------------- | ---------------- | ---------------- |
| Open wall                 | 2 in | 46 in / 116.8 cm | 57 in / 144.8 cm | 68 in / 172.7 cm | 66 in / 167.6 cm |
| Above a 34 in sofa (back) | 2 in | 42 in / 106.7 cm | 53 in / 134.6 cm | 64 in / 162.6 cm | 62 in / 157.5 cm |
| Above a 48 in headboard   | 2 in | 56 in / 142.2 cm | 67 in / 170.2 cm | 78 in / 198.1 cm | 76 in / 193.0 cm |

Two D-rings: a 20 × 26 in frame (an 18x24) with a 3 in drop and 4 in insets, on an open wall. The frame runs from 44 to 70 in. Both nails are at 67 in / 170.2 cm, 6 in left and right of the centre, 12 in / 30.5 cm apart.

Near the ceiling: a 26 × 38 in frame (a 24x36) above a 48 in headboard. Its top is at 94 in. Under an 8 ft ceiling that is 2 in from the ceiling, so it is tight. Under a 9 ft ceiling it has 14 in to spare.

No answer, and why:

| Input                                               | Reason shown                                       |
| --------------------------------------------------- | -------------------------------------------------- |
| Frame height empty, 0, or not a number ("abc")      | The frame's height must be a number above 0        |
| Furniture height empty, 0, or not a number          | The furniture's height must be a number above 0    |
| A 116 in frame on an open wall, 10 ft ceiling       | Its bottom would be 1 in below the floor           |
| A 42 in frame above a 48 in headboard, 8 ft ceiling | Its top would be at 98 in, above the 96 in ceiling |

No nail yet, the frame still drawn and measured:

| Input                                | Line shown                                    |
| ------------------------------------ | --------------------------------------------- |
| No drop typed                        | Type the drop to get the nail height          |
| A 22 in drop on a 22 in frame        | The drop must be less than the frame's height |
| Two D-rings, no width typed          | Type the frame's width to place both nails    |
| Two D-rings, 20 in wide, 10 in inset | The inset must be less than half the width    |

## Every state to draw

- The default state (Q9) as the page first loads.
- Open wall with the nail answered.
- Above furniture: over the 34 in sofa, and over the 48 in headboard.
- Two D-rings, with both nails and the distance between them.
- No drop yet, and each "no nail yet" line above.
- Each "no answer" line above.
- Tight under the ceiling, and the same frame under a 9 ft ceiling.
- Inches and cm (the header's in/cm switch changes every number and the typed fields).
- Back and forth: switching between open wall and above furniture keeps the frame and hanger values, so the visitor sees the nail move.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer sentence and the top of the widget show without scrolling. On a phone the answer (the nail height) must be visible while the fields are being typed, or right under them.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The ceiling. A: three chips, 8, 9 and 10 ft, 8 ft by default. They change the drawing and the "tight" line only. B: no ceiling control; the drawing shows an 8 ft wall.
- Q2. The centre line. A: 57 in fixed, with one sentence that some galleries use up to 60 in. B: a 57 / 60 in switch.
- Q3. The gap above furniture. A: fixed at 8 in; the copy says 8 to 10 in. B: a gap field from 8 to 10 in.
- Q4. The furniture's height. A: a typed field with two chips that fill it: Sofa 34 in, Headboard 48 in. B: the typed field only. C: more chips, such as a sideboard or a mantel (their heights need checking first).
- Q5. Above furniture, which rule wins. A: always 8 in above the furniture. Over a 34 in sofa the 22 in frame hangs from 42 to 64 in. B: the higher of the two rules. The same frame would hang from 46 to 68 in, 12 in above the sofa.
- Q6. The frame's height. A: typed outside height and width, with a small drawing of where to measure. B: also frame size chips (16x20 fills in 18 × 22 in, a 1 in moulding on each side).
- Q7. The hanger. A: a switch, "One hook or wire" or "Two D-rings"; D-rings add the width and inset fields. B: one hook or wire only.
- Q8. The picture. A: a wall drawn at true scale, floor to ceiling, with the frame, a measuring line from the floor to the nail, and the sofa or headboard when above furniture. Use the drawn "Sample room v2" style. B: numbers only, no drawing.
- Q9. The default state. A: open wall, a 22 in frame (16x20) with the drop empty. The first screen shows the frame from 46 to 68 in and asks for the drop. B: the same with a 2 in drop already typed as an example, so the first screen shows the nail at 66 in.
- Q10. Mirrors and groups. A: copy only. A mirror hangs like a frame, and a group links to the planner. B: a "group of frames" option in the widget.
