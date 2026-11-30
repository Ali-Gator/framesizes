# P1 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: P1 "Standard Poster Sizes and Dimensions" at /poster-sizes. It is a chart page with a widget, and the head page of the Posters section. A visitor wants to know the standard poster sizes, how big each one is in inches, cm and pixels, and how two or three sizes compare at true scale.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, size chips, segmented control, size table and the true-scale wall drawing.
- Closest approved pages. Follow their layout:
  - Home page frame size chart (F1): https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD. Use its chart page layout, its table as a size chooser, its "On a wall" preview beside a sofa, a person or a door, its "All sizes" nested drawing and its phone picker.
  - F6 Poster frame sizes: https://claude.ai/artifact/43JSmmnTJHtj55WBpR84qT. Use its poster chips (US first, then A-series), its portrait / landscape switch and its in/cm handling.

## Head values (verbatim, do not reword)

- Title: Poster Sizes: Standard Dimensions Chart | Frame Sizes
- h1: Standard Poster Sizes and Dimensions
- Description: Standard poster sizes and dimensions in inches, cm and pixels: 11x17, 18x24, 24x36, 27x40 and A-series. Compare two or three sizes at true scale.
- Head keyword: poster sizes. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - standard poster sizes
  - poster default size
  - poster dimensions
  - common poster sizes
  - poster size
  - average poster size
  - what is standard poster size
  - poster sizes on wall
  - compare poster sizes
  - small poster sizes
- The description is a promise. The page must show inches, cm and pixels, and the widget must compare two or three sizes at true scale.

## Page sections (chart page outline)

1. Breadcrumb: Home › Poster sizes.
2. h1, then a one or two sentence answer with numbers. Facts it must hold: the most common poster sizes in the US are 11x17 (small), 18x24 (medium) and 24x36 (large); movie posters are 27x40; outside the US, posters use A-series paper sizes such as A2 (420 × 594 mm) and A1 (594 × 841 mm).
3. The widget.
4. h2 with the chart: one table of every size (see Q7).
5. h2 sections per size group: small posters (8.5x11, 11x17, 12x18), medium and large posters (16x20 to 36x48), A-series posters (A4 to A0). The poster frame sizes page already has headings named "small", "large" and "A-series" posters: use other words, such as "Small poster sizes for flyers and events".
6. h2 about posters on a wall: how big each size looks above a sofa or next to a person.
7. h2 "How to choose a poster size": short steps (where it hangs, how far people stand, what file you have).
8. h2 Questions: three to six questions, two or three sentences each. Take them from these searches: what is the standard poster size, what is the average poster size, what size is a poster, what is a normal poster size, how big is a poster.
9. h2 Related tools: Poster board sizes (once live), Poster frame sizes, Frame size chart, Poster and frame mockup, and the DPI checker (once live).

Rules for the copy:

- Link to Poster frame sizes (/poster-frame-sizes) where the copy mentions framing a poster. This page never says which frame fits a poster; that is the poster frame sizes page.
- Link to the DPI checker (/dpi-checker) where the copy mentions file quality, once that page is live.
- Every size is written as 24x36 in headings and sentences, and as 24 × 36 in / 61 × 91.4 cm in tables and drawings. Both units are in the HTML; the in/cm switch in the header shows one. A-series sizes lead with mm: A2 (420 × 594 mm).
- One line says where the sizes come from (common US poster printers; ISO 216 for A-series) and when they were last checked.
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Pick one to three poster sizes from chips: 8.5x11, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36, 27x40, 36x48, then A4, A3, A2, A1, A0.
2. Portrait or landscape (Q8).
3. Next to a sofa, a person or a door (Q2).
4. Read the drawing and the comparison lines under it.

The engine's rules:

- Every size is drawn at true scale on one wall, 96 in (8 ft) high, unframed.
- Above the sofa (84 in wide, back 34 in high) every poster's bottom edge is 8 in above the sofa's back, centred on the sofa.
- Next to a person (5 ft 9 in) or a door (80 in high) every poster's centre is 57 in above the floor.
- The posters share one centre line, so they sit on top of each other, the largest behind.
- Comparison: smallest first; each other pick says how many times the smallest one's area it is (one decimal), and how much wider and taller it is.
- Pixels: each side times the resolution, rounded to the nearest pixel.

Real numbers from the engine:

| Size               | Inches         | cm              | Pixels at 300 DPI | Pixels at 150 DPI | Draft use line                      |
| ------------------ | -------------- | --------------- | ----------------- | ----------------- | ----------------------------------- |
| 8.5x11             | 8.5 × 11 in    | 21.6 × 27.9 cm  | 2550 × 3300       | 1275 × 1650       | Flyers and letter-size prints       |
| 11x17              | 11 × 17 in     | 27.9 × 43.2 cm  | 3300 × 5100       | 1650 × 2550       | Event posters and tabloid prints    |
| 12x18              | 12 × 18 in     | 30.5 × 45.7 cm  | 3600 × 5400       | 1800 × 2700       | Small wall posters                  |
| 16x20              | 16 × 20 in     | 40.6 × 50.8 cm  | 4800 × 6000       | 2400 × 3000       | Art and photo posters               |
| 18x24              | 18 × 24 in     | 45.7 × 61 cm    | 5400 × 7200       | 2700 × 3600       | Medium wall posters                 |
| 20x30              | 20 × 30 in     | 50.8 × 76.2 cm  | 6000 × 9000       | 3000 × 4500       | Large photo posters                 |
| 24x36              | 24 × 36 in     | 61 × 91.4 cm    | 7200 × 10800      | 3600 × 5400       | The standard large poster           |
| 27x40              | 27 × 40 in     | 68.6 × 101.6 cm | 8100 × 12000      | 4050 × 6000       | Movie theater posters               |
| 36x48              | 36 × 48 in     | 91.4 × 121.9 cm | 10800 × 14400     | 5400 × 7200       | Trade show and research posters     |
| A4 (210 × 297 mm)  | 8.3 × 11.7 in  | 21.0 × 29.7 cm  | 2480 × 3508       | 1240 × 1754       | Flyers and small metric prints      |
| A3 (297 × 420 mm)  | 11.7 × 16.5 in | 29.7 × 42.0 cm  | 3508 × 4961       | 1754 × 2480       | Metric event posters                |
| A2 (420 × 594 mm)  | 16.5 × 23.4 in | 42.0 × 59.4 cm  | 4961 × 7016       | 2480 × 3508       | Medium metric wall posters          |
| A1 (594 × 841 mm)  | 23.4 × 33.1 in | 59.4 × 84.1 cm  | 7016 × 9933       | 3508 × 4967       | Large metric wall posters           |
| A0 (841 × 1189 mm) | 33.1 × 46.8 in | 84.1 × 118.9 cm | 9933 × 14043      | 4967 × 7022       | Metric research and display posters |

On the wall:

- 18x24 and 24x36 above the sofa: both bottom edges at 42 in; tops at 66 in and 78 in.
- 18x24 and 24x36 next to a person: 24x36 from 39 to 75 in, 18x24 from 45 to 69 in above the floor.
- The tallest, 36x48 above the sofa, reaches 90 in; A0 reaches 88.8 in. Every size fits the 96 in wall.

Comparison lines:

- 18x24 and 24x36: 24x36 is 2 times the area of 18x24, 6 in wider and 12 in taller.
- 11x17, 18x24 and 24x36: 18x24 is 2.3 times and 24x36 is 4.6 times the area of 11x17.
- 18x24 and A2: A2 is the smaller; 18x24 is 1.1 times its area, about 1½ in wider and ⅝ in taller.
- 8.5x11 and A4: almost the same area; A4 is about ¼ in narrower and ¾ in taller.

## Every state to draw

- One pick, two picks, three picks (each on the wall, with its comparison lines).
- A fourth tap with three picked (Q3).
- Removing a pick, down to one; the last pick cannot be removed (Q3).
- Each reference: sofa, person, door.
- Landscape (Q8): 24x36 and 18x24 turned to 36x24 and 24x18.
- A US size with an A-series size (18x24 and A2).
- The largest sizes together (36x48 and A0 above the sofa), so the tall end is checked.
- Inches and cm (the header's in/cm switch changes every number on the page). Pixels stay pixels.
- The chart table, and the table on a phone.
- The default state (Q4) as the page first loads.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the top of the widget show without scrolling.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The size list. A: the 14 sizes above. B: the poster frame sizes page's ten (11x17 to 27x40, A3, A2, A1). C: A, plus 24x30 and 30x40.
- Q2. The compare overlay. A: on a wall at true scale beside a sofa, a person or a door, every pick on one centre line, outlines on top of each other. This also answers "poster sizes on wall". B: nested from one bottom-left corner with no wall, like the home page's "All sizes". C: both, with a switch, as the home page has.
- Q3. How many picks. A: one to three; a fourth tap replaces the oldest pick; the last pick cannot be removed. B: a fourth tap does nothing and shows "Compare up to three sizes."
- Q4. Default state. This answers "poster default size". A: 18x24 and 24x36 picked, portrait, above the sofa. B: 24x36 alone. C: 11x17, 18x24 and 24x36.
- Q5. Pixels. A: one column at 300 DPI in the table and the answer, with one sentence that large posters seen from a few feet away print well at 150 DPI. B: 300 and 150 DPI columns.
- Q6. A custom size. A: none; this page is about standard sizes, and the poster frame sizes page takes a typed size. B: a "Custom size" field as on the poster frame sizes page.
- Q7. The chart table. A: one table, one row per size: size, inches, cm, pixels at 300 DPI, use. US rows first, then A-series rows. B: two tables, US and A-series.
- Q8. Orientation. A: portrait by default, with a portrait / landscape switch that turns every pick. B: portrait only.
- Q9. The comparison lines. A: one line per pick under the drawing: "24x36 is 2 times the area of 18x24: 6 in wider, 12 in taller". B: the area multiple only.
- Q10. Use lines. A: the draft lines above, edited on the canvas. B: no use column.
