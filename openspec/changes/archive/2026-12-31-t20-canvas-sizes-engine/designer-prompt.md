# C1 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: C1 "Standard Canvas Sizes" at /canvas-sizes. It is a page with a widget, the only page in the Canvas section. Two kinds of visitor come here. One is ordering a photo or a design printed on canvas and wants to know which sizes exist, how deep the canvas is and how big it looks on a wall. The other paints and wants the standard sizes of blank canvas, or what a French size such as 10F means in inches.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, size chips, segmented control, size table and notes.
- Closest approved pages. Follow their layout:
  - Poster sizes (P1): https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC. The closest sibling: one wall at true scale beside a sofa, a person or a door, size chips, a portrait / landscape switch, one chart table.
  - Art print sizes (PH2): https://claude.ai/artifact/YNpLbZvnmrtHvFWYkakAVr. Its chart table with group rows and one use line per group.
  - Frame mockup (F7): https://claude.ai/artifact/8YexFJ28z3TrXTGLJteFSf. Its whole wall and close-up views, for the depth detail.

## Head values (verbatim, do not reword)

- Title: Canvas Sizes Chart: Prints & Painting | Frame Sizes
- h1: Standard Canvas Sizes
- Description: Standard canvas sizes for prints and painting, in inches and cm, with 0.75 and 1.5 inch depths. Preview any size on a wall or browse artist formats.
- Head keyword: canvas sizes. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - standard canvas sizes (the h1)
  - common canvas sizes
  - canvas sizes chart
  - painting canvas sizes
  - artist canvas sizes
- More phrases for h3s, captions or questions where they fit: large canvas sizes, square canvas sizes, sizes for canvas prints, popular canvas sizes, canvas sizes for painting.
- Do not use "canvas sizes on wall" as a heading. That phrase belongs to Frame sizes on your wall (/frame-sizes-on-wall), which the page links to.
- The description is a promise. The widget must show prints and painting sizes, both units, both depths, any size on a wall, and the artist formats.

## Page sections

1. Breadcrumb: Home › Canvas sizes.
2. h1, then an answer of one or two sentences with numbers. Facts it must hold: the most common canvas sizes are 8x10, 11x14, 16x20, 18x24, 24x36 and 30x40 inches; most canvases are 0.75 or 1.5 inches deep. (Draft: a data check before build may change a size.)
3. The widget.
4. h2 with "canvas sizes chart": one table of every size by group.
5. h2 "Common canvas sizes": the six common sizes, each with what it suits. Then h3s for large, square and panoramic sizes.
6. h2 on depth, 0.75 or 1.5 inch: a ¾ in canvas has a slim edge and usually goes in a frame; a 1½ in canvas can hang without one. The image wraps around the edges, so the print file is larger than the front. Worked example: a 16x20 canvas 1½ in deep needs a 20 × 24 in file, 6000 × 7200 px at 300 DPI; at ¾ in it is 18.5 × 22.5 in. Many printers ask for this; some ask for more or less, so check the printer's template. Another way: mirrored or solid edges, which leave the whole picture on the front.
7. h2 "Painting canvas sizes": the sizes sold as blank canvas, and that a painting on canvas takes a frame of the canvas's own size, with a link to Poster frame sizes (/poster-frame-sizes).
8. h2 with "artist canvas sizes": the French formats. What the number and the letter mean (10F is number 10, Figure), the three series, and the table of 20 numbers. At each number the three series share the long side; Figure is the widest and Marine the narrowest.
9. The shop block for "8x10 canvas" (Q9).
10. h2 Questions: three to six, two or three sentences each. For example: what is the most common canvas size; what size canvas goes above a sofa; is a 0.75 or 1.5 inch canvas better; what does 10F mean; does an 8x10 canvas fit an 8x10 frame.
11. h2 Related tools: Frame sizes on your wall, Poster sizes, Art print sizes, DPI checker, Frame mockup.

Rules for the copy:

- Every size is written as 16x20 in headings and sentences, and as 16 × 20 in / 40.6 × 50.8 cm in tables and drawings. Both units are in the HTML; the in/cm switch in the header shows one. Pixels stay pixels.
- French formats are whole centimetres, with inches to one decimal: 10F is 46 × 55 cm, 18.1 × 21.7 in. Write the middle series as "Landscape (Paysage)", so it is not mistaken for a turned canvas.
- Depths are nominal: some 1½ in canvases measure 1⅜ in. Say so once.
- This page gives no print quality verdict. That is the DPI checker, linked. It does not compare sizes side by side. That is Poster sizes.
- One line says where the sizes come from (US sellers of canvas prints and blank canvas) and when they were last checked.
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Pick a tab: Standard sizes, or Artist formats (Q5).
2. Pick a size. In Artist formats, pick a series, then a number.
3. Pick a depth, ¾ in or 1½ in.
4. See it at true scale on the wall beside a sofa, a person or a door, and turn it.
5. Read its inches, cm, what it is sold for, and the print file it needs.

The engine's rules:

- 26 standard sizes in five groups. Each is sold for prints, for painting, or for both. Six are marked common.
- 60 French formats: 20 numbers in three series. Figure usually hangs upright, Landscape and Marine sideways. Every one can be turned.
- The print file = the front plus, on every side, the depth and ½ in for the back: 1¼ in a side at ¾ in, 2 in a side at 1½ in.
- The wall is 96 in high. The sofa is 84 in wide, and a canvas hangs 8 in above its back, so its bottom edge is 42 in from the floor. Beside a person (69 in tall) or a door (80 in), the canvas's centre is 57 in from the floor.
- Ten canvases are too tall above the sofa when upright, because only 54 in of wall is left: 40x60 and the French 80, 100 and 120 in all three series. All of them fit sideways, and beside the person or the door (Q4).
- The wall is seen from the front, so the depth does not show there. It needs its own drawing (Q3).

The draft list (a data check before build may change a size or what it is sold for):

| Group     | Size           | Inches     | cm               | Sold for | File, ¾ in deep | File, 1½ in deep | Pixels at 300 DPI, 1½ in |
| --------- | -------------- | ---------- | ---------------- | -------- | --------------- | ---------------- | ------------------------ |
| Small     | 5x7            | 5 × 7 in   | 12.7 × 17.8 cm   | both     | 7.5 × 9.5 in    | 9 × 11 in        | 2700 × 3300              |
| Small     | 8x10 (common)  | 8 × 10 in  | 20.3 × 25.4 cm   | both     | 10.5 × 12.5 in  | 12 × 14 in       | 3600 × 4200              |
| Small     | 9x12           | 9 × 12 in  | 22.9 × 30.5 cm   | painting | 11.5 × 14.5 in  | 13 × 16 in       | 3900 × 4800              |
| Small     | 11x14 (common) | 11 × 14 in | 27.9 × 35.6 cm   | both     | 13.5 × 16.5 in  | 15 × 18 in       | 4500 × 5400              |
| Small     | 12x16          | 12 × 16 in | 30.5 × 40.6 cm   | both     | 14.5 × 18.5 in  | 16 × 20 in       | 4800 × 6000              |
| Medium    | 16x20 (common) | 16 × 20 in | 40.6 × 50.8 cm   | both     | 18.5 × 22.5 in  | 20 × 24 in       | 6000 × 7200              |
| Medium    | 16x24          | 16 × 24 in | 40.6 × 61 cm     | prints   | 18.5 × 26.5 in  | 20 × 28 in       | 6000 × 8400              |
| Medium    | 18x24 (common) | 18 × 24 in | 45.7 × 61 cm     | both     | 20.5 × 26.5 in  | 22 × 28 in       | 6600 × 8400              |
| Medium    | 20x24          | 20 × 24 in | 50.8 × 61 cm     | both     | 22.5 × 26.5 in  | 24 × 28 in       | 7200 × 8400              |
| Large     | 20x30          | 20 × 30 in | 50.8 × 76.2 cm   | both     | 22.5 × 32.5 in  | 24 × 34 in       | 7200 × 10200             |
| Large     | 24x30          | 24 × 30 in | 61 × 76.2 cm     | both     | 26.5 × 32.5 in  | 28 × 34 in       | 8400 × 10200             |
| Large     | 24x36 (common) | 24 × 36 in | 61 × 91.4 cm     | both     | 26.5 × 38.5 in  | 28 × 40 in       | 8400 × 12000             |
| Large     | 30x40 (common) | 30 × 40 in | 76.2 × 101.6 cm  | both     | 32.5 × 42.5 in  | 34 × 44 in       | 10200 × 13200            |
| Large     | 36x48          | 36 × 48 in | 91.4 × 121.9 cm  | both     | 38.5 × 50.5 in  | 40 × 52 in       | 12000 × 15600            |
| Large     | 40x60          | 40 × 60 in | 101.6 × 152.4 cm | prints   | 42.5 × 62.5 in  | 44 × 64 in       | 13200 × 19200            |
| Square    | 8x8            | 8 × 8 in   | 20.3 × 20.3 cm   | both     | 10.5 × 10.5 in  | 12 × 12 in       | 3600 × 3600              |
| Square    | 10x10          | 10 × 10 in | 25.4 × 25.4 cm   | both     | 12.5 × 12.5 in  | 14 × 14 in       | 4200 × 4200              |
| Square    | 12x12          | 12 × 12 in | 30.5 × 30.5 cm   | both     | 14.5 × 14.5 in  | 16 × 16 in       | 4800 × 4800              |
| Square    | 16x16          | 16 × 16 in | 40.6 × 40.6 cm   | both     | 18.5 × 18.5 in  | 20 × 20 in       | 6000 × 6000              |
| Square    | 20x20          | 20 × 20 in | 50.8 × 50.8 cm   | both     | 22.5 × 22.5 in  | 24 × 24 in       | 7200 × 7200              |
| Square    | 24x24          | 24 × 24 in | 61 × 61 cm       | both     | 26.5 × 26.5 in  | 28 × 28 in       | 8400 × 8400              |
| Square    | 30x30          | 30 × 30 in | 76.2 × 76.2 cm   | both     | 32.5 × 32.5 in  | 34 × 34 in       | 10200 × 10200            |
| Square    | 36x36          | 36 × 36 in | 91.4 × 91.4 cm   | both     | 38.5 × 38.5 in  | 40 × 40 in       | 12000 × 12000            |
| Panoramic | 10x20          | 10 × 20 in | 25.4 × 50.8 cm   | both     | 12.5 × 22.5 in  | 14 × 24 in       | 4200 × 7200              |
| Panoramic | 12x24          | 12 × 24 in | 30.5 × 61 cm     | both     | 14.5 × 26.5 in  | 16 × 28 in       | 4800 × 8400              |
| Panoramic | 12x36          | 12 × 36 in | 30.5 × 91.4 cm   | both     | 14.5 × 38.5 in  | 16 × 40 in       | 4800 × 12000             |

Draft group lines (Q7): Small "Studies, gifts and groups of canvases"; Medium "Portraits and one canvas on a small wall"; Large "One canvas above a sofa or a bed"; Square "Square photos, abstracts and sets"; Panoramic "Skylines, beaches and long narrow walls".

Draft depth lines: ¾ in "Slim edge, made to go in a frame"; 1½ in "Deep edge that can hang without a frame".

The French formats, each the way it usually hangs:

| No. | Figure (F), upright           | Landscape (P), sideways       | Marine (M), sideways         |
| --- | ----------------------------- | ----------------------------- | ---------------------------- |
| 0   | 14 × 18 cm (5.5 × 7.1 in)     | 18 × 12 cm (7.1 × 4.7 in)     | 18 × 10 cm (7.1 × 3.9 in)    |
| 1   | 16 × 22 cm (6.3 × 8.7 in)     | 22 × 14 cm (8.7 × 5.5 in)     | 22 × 12 cm (8.7 × 4.7 in)    |
| 2   | 19 × 24 cm (7.5 × 9.4 in)     | 24 × 16 cm (9.4 × 6.3 in)     | 24 × 14 cm (9.4 × 5.5 in)    |
| 3   | 22 × 27 cm (8.7 × 10.6 in)    | 27 × 19 cm (10.6 × 7.5 in)    | 27 × 16 cm (10.6 × 6.3 in)   |
| 4   | 24 × 33 cm (9.4 × 13 in)      | 33 × 22 cm (13 × 8.7 in)      | 33 × 19 cm (13 × 7.5 in)     |
| 5   | 27 × 35 cm (10.6 × 13.8 in)   | 35 × 24 cm (13.8 × 9.4 in)    | 35 × 22 cm (13.8 × 8.7 in)   |
| 6   | 33 × 41 cm (13 × 16.1 in)     | 41 × 27 cm (16.1 × 10.6 in)   | 41 × 24 cm (16.1 × 9.4 in)   |
| 8   | 38 × 46 cm (15 × 18.1 in)     | 46 × 33 cm (18.1 × 13 in)     | 46 × 27 cm (18.1 × 10.6 in)  |
| 10  | 46 × 55 cm (18.1 × 21.7 in)   | 55 × 38 cm (21.7 × 15 in)     | 55 × 33 cm (21.7 × 13 in)    |
| 12  | 50 × 61 cm (19.7 × 24 in)     | 61 × 46 cm (24 × 18.1 in)     | 61 × 38 cm (24 × 15 in)      |
| 15  | 54 × 65 cm (21.3 × 25.6 in)   | 65 × 50 cm (25.6 × 19.7 in)   | 65 × 46 cm (25.6 × 18.1 in)  |
| 20  | 60 × 73 cm (23.6 × 28.7 in)   | 73 × 54 cm (28.7 × 21.3 in)   | 73 × 50 cm (28.7 × 19.7 in)  |
| 25  | 65 × 81 cm (25.6 × 31.9 in)   | 81 × 60 cm (31.9 × 23.6 in)   | 81 × 54 cm (31.9 × 21.3 in)  |
| 30  | 73 × 92 cm (28.7 × 36.2 in)   | 92 × 65 cm (36.2 × 25.6 in)   | 92 × 60 cm (36.2 × 23.6 in)  |
| 40  | 81 × 100 cm (31.9 × 39.4 in)  | 100 × 73 cm (39.4 × 28.7 in)  | 100 × 65 cm (39.4 × 25.6 in) |
| 50  | 89 × 116 cm (35 × 45.7 in)    | 116 × 81 cm (45.7 × 31.9 in)  | 116 × 73 cm (45.7 × 28.7 in) |
| 60  | 97 × 130 cm (38.2 × 51.2 in)  | 130 × 89 cm (51.2 × 35 in)    | 130 × 81 cm (51.2 × 31.9 in) |
| 80  | 114 × 146 cm (44.9 × 57.5 in) | 146 × 97 cm (57.5 × 38.2 in)  | 146 × 89 cm (57.5 × 35 in)   |
| 100 | 130 × 162 cm (51.2 × 63.8 in) | 162 × 114 cm (63.8 × 44.9 in) | 162 × 97 cm (63.8 × 38.2 in) |
| 120 | 130 × 195 cm (51.2 × 76.8 in) | 195 × 114 cm (76.8 × 44.9 in) | 195 × 97 cm (76.8 × 38.2 in) |

Draft series lines: Figure "Portraits; the widest shape at each number"; Landscape (Paysage) "Landscapes; narrower than Figure"; Marine "Seascapes; the narrowest of the three".

## Every state to draw

- The page as it first loads (Q1).
- 24x36 above the sofa at 1½ in, then the same canvas at ¾ in: what changes in the depth drawing and in the file size.
- A square size, 24x24, where turning does nothing.
- A panoramic size, 12x36, on its side above the sofa.
- A small size, 5x7, on the wall: it must still be visible and tappable.
- Too tall: 40x60 picked with the sofa on, shown on its side with its line, and the Portrait button off with the reason (Q4). Then the same canvas upright beside the person.
- 120F upright beside the door, then the visitor switches to the sofa (it turns, with the line), then back to the door (it stands upright again).
- Artist formats: 10F, then 10P and 10M at the same number, then 120F beside the door (130 × 195 cm).
- A painting-only size (9x12) and a prints-only size (16x24): how the page says so, and what the file line does for a canvas that is only painted.
- Inches and cm.
- The chart table and the 20-row French table on a phone, with no side scroll if possible.
- Back: switching tabs keeps each tab's last pick; the browser's back button after a pick (Q8).
- Under Q11 A nothing is typed, so there is no bad-input state on the boards. A bad address, such as `?size=99x99`, opens the page on its default.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the top of the widget show without scrolling.
- The site header with a sixth section link, Canvas, at 600, 1024 and 1280. Today five links fit on one line from 600 up, and tightly in German.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. Opens on. A: Standard sizes, 24x36, upright, 1½ in deep, above the sofa. B: 16x20, which some guides call the most common size.
- Q2. The size list. A: the 26 sizes above. B: drop the panoramic group and 40x60 (22 sizes).
- Q3. What the depth selector shows. A: a close-up of the canvas's corner at true proportion, with the edge ¾ in or 1½ in deep, plus the print file's size. B: the file size and the use line only, no drawing.
- Q4. A canvas too tall above the sofa. A: keep the pick, turn it sideways, and say so in one line: "40 × 60 in is too tall above a sofa upright, so it is shown on its side." While the sofa is on, the Portrait button is off for that size and gives the same reason. The page remembers that the visitor had it upright, so a switch to the person or the door, or to a size that fits, stands it up again. B: move it beside the person and say so. C: switch the sofa off for that size.
- Q5. The artist tab. The research plan put US and French sizes here; A moves the US ones out. A: French formats only, with a Figure / Landscape / Marine switch and number chips; US painting sizes stay in the first tab, marked "for painting". B: the tab also holds the US blank canvas sizes, as a fourth choice beside the three series. C: A plus the nearest US size for each French format (needs a new engine rule).
- Q6. Prints or painting. A: one list, each size marked prints, painting or both. B: a Prints / Painting filter above the chips.
- Q7. Use lines. A: one line per group (the drafts above). B: one line per size.
- Q8. The page's address. A: the pick lives in the query, `?size=24x36&depth=1.5` or `?size=10F`, written with `replaceState`, so a visitor can share it. B: no query.
- Q9. The shop block. A: draw it now, under the h2 "Where to buy an 8x10 canvas", with its disclosure line, but build it later with the other shop blocks (T21), when the shops are chosen and the privacy policy is updated. B: leave it out until then.
- Q10. The file size on the French tab. A: hidden, with the depth, since these are painters' canvases. B: shown for every canvas.
- Q11. A size that is not listed. The description says "Preview any size on a wall". A: the listed sizes only, 26 standard and 60 French, as on Poster sizes. B: a Width × Height field as on Poster frame sizes, with its bad-input states (empty, zero, letters, larger than the wall).
