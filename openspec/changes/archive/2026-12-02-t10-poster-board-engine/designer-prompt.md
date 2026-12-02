# P2 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: P2 "Poster Board Sizes and Dimensions" at /poster-board-sizes. It is a chart page with a widget, in the Posters section. A visitor wants to know the size of a standard poster board, a foam board or a tri-fold board, the width of each tri-fold panel, and how to lay out a project on the board. Many visitors are students and parents making a school or science fair project.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, size chips, segmented control, size table and drawing style.
- Closest approved page: P1 Poster sizes, https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC. Follow its chart page layout, its chips, its phone layout and its table. P2 is P1's sibling in the Posters section.
- Also approved: the home page frame size chart (F1), https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD, for the header, the in/cm switch and the Related tools block.

## Head values (verbatim, do not reword)

- Title: Poster Board Sizes & Dimensions Chart | Frame Sizes
- h1: Poster Board Sizes and Dimensions
- Description: Standard poster board is 22 x 28 inches. See every poster board size, tri-fold panel dimensions and a printable layout grid for your project.
- Head keyword: poster board dimensions. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - poster board sizes
  - standard poster board
  - tri fold poster board sizes
  - standard poster board sizes
- The description is a promise. The page must show every board size, the tri-fold panel widths, and a layout grid the visitor can print.

## Page sections (chart page outline)

1. Breadcrumb: Home › Poster sizes › Poster board sizes.
2. h1, then a one or two sentence answer with numbers. Facts it must hold: standard poster board is 22 x 28 in (55.9 × 71.1 cm); half poster board is 14 x 22 in; the standard tri-fold board is 36 x 48 in: 36 in tall and 48 in wide open, with panels of 12, 24 and 12 in, and it folds to 24 x 36 in.
3. The widget.
4. h2 with the chart: one table of every board (see Q10).
5. h2 sections per board group: paper poster board (22x28, 14x22), foam board (20x30, 30x40), tri-fold boards (36x48, 28x40). P1 and the poster frame sizes page already have headings about "small", "large" and "A-series" posters: no heading here may repeat theirs.
6. h2 "How to choose a poster board": short steps (where it stands or hangs, what goes on it, how many pages you print).
7. h2 Questions: three to six questions, two or three sentences each. Take them from these searches: what size is a standard poster board, what are the dimensions of a tri-fold poster board, how big is half a poster board, what size is a science fair board, how many pages fit on a tri-fold board.
8. h2 Related tools: Poster sizes, Poster frame sizes, Frame size chart, and Pixels to inches (once live).

Rules for the copy:

- Link to Poster sizes (/poster-sizes) where the copy mentions printing a poster. The link text "poster sizes" always goes to /poster-sizes.
- Link to Pixels to inches (/pixels-to-inches) where the copy mentions the pixel size of a print file, once that page is live.
- Every size is written as 22x28 in headings and sentences, and as 22 × 28 in / 55.9 × 71.1 cm in tables and drawings. Both units are in the HTML; the in/cm switch in the header shows one.
- One line says where the sizes come from (US office and craft retailers) and when they were last checked.
- One sentence says tri-fold panel widths differ a little by brand (some 36x48 boards are 12¾ · 22½ · 12¾ in).
- US English: "poster board", "foam board", "tri-fold board".
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Pick a board from chips: 22x28, 14x22 (poster board), 20x30, 30x40 (foam board), 36x48 tri-fold, 28x40 tri-fold.
2. Read the board drawn to scale: its size, its panels and fold lines (tri-folds), the folded size, and a layout grid with Letter pages placed on each panel.
3. Print the layout on one Letter page (Q7).

The engine's rules:

- A flat board is one panel. A tri-fold opens into a quarter, a half and a quarter of its width and folds to half its width.
- Layout grid: Letter pages (8.5 × 11 in), ½ in from every board edge and fold line, ½ in between pages, a 4 in title strip across the top of the centre panel (the whole top of a flat board). Each panel holds as many pages as fit, all upright or all sideways, whichever holds more. The pages are centred across the panel and start at the top.
- Print: the board on one Letter page, ½ in page margin, at the smallest whole scale 1:n that fits, the page turned whichever way fits. The printout says "1 in on this page = n in on the board" and has a scale bar.
- Lengths are in inches; cm are inches × 2.54 to one decimal.

Real numbers from the engine:

| Board          | Kind           | Size (W × H)                      | Panels          | Folded     | Letter pages   | Print scale   | Draft use line                                         |
| -------------- | -------------- | --------------------------------- | --------------- | ---------- | -------------- | ------------- | ------------------------------------------------------ |
| 22x28          | Poster board   | 22 × 28 in / 55.9 × 71.1 cm       | one             | —          | 4 upright      | 1:3, upright  | The standard poster board for school and event posters |
| 14x22          | Poster board   | 14 × 22 in / 35.6 × 55.9 cm       | one             | —          | 1 upright      | 1:3, upright  | Half-size poster board for signs and small charts      |
| 20x30          | Foam board     | 20 × 30 in / 50.8 × 76.2 cm       | one             | —          | 4 upright      | 1:3, upright  | Foam board for signs and mounted prints                |
| 30x40          | Foam board     | 30 × 40 in / 76.2 × 101.6 cm      | one             | —          | 9 upright      | 1:4, upright  | Large foam board for signs and displays                |
| 36x48 tri-fold | Tri-fold board | 48 × 36 in open / 121.9 × 91.4 cm | 12 · 24 · 12 in | 24 × 36 in | 3 · 6 · 3 = 12 | 1:5, sideways | The standard tri-fold for science fairs                |
| 28x40 tri-fold | Tri-fold board | 40 × 28 in open / 101.6 × 71.1 cm | 10 · 20 · 10 in | 20 × 28 in | 2 · 4 · 2 = 8  | 1:4, sideways | Smaller tri-fold for classroom projects                |

Layout details:

- 36x48 tri-fold: each side panel holds one column of three upright pages; the centre panel, under the title strip, holds two columns of three sideways pages. On the left panel the pages sit 1¾ in from the left edge, at 0.5, 12 and 23.5 in from the top. On the centre panel the first row starts 4½ in from the top.
- 28x40 tri-fold: two upright pages on each side panel, four upright pages on the centre panel.
- 22x28 poster board: four upright pages in two columns and two rows under the title strip.
- The 36x48 layout prints 9.6 × 7.2 in on a sideways Letter page.
- Pixels: 22x28 at 300 DPI is 6600 × 8400 px; 36x48 open is 14400 × 10800 px.
- A board sold as a "24 x 36 tri-fold" is the 36x48 board, folded.

## Every state to draw

- Each of the six boards picked, with its layout grid.
- The two tri-folds open, with panel widths, fold lines and the folded size; one flat board for contrast.
- The print preview: the 36x48 tri-fold on its sideways Letter page at 1:5, and the 22x28 on an upright page at 1:3.
- Inches and cm (the header's in/cm switch changes every number on the page). Page counts and scales stay the same.
- The chart table, and the table on a phone.
- The default state (Q9) as the page first loads.
- There is no typed input on this page (no custom size), so there is no empty or bad-input state.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the top of the widget show without scrolling. A 48 in wide tri-fold must still read on a phone: show how its drawing fits.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The board list. A: the six boards above. B: A plus the mini tri-fold, 14 x 22 in open (no Letter page fits its 5½ in side panels). C: A plus 16x20 and 24x36 foam board.
- Q2. The widget view. A: one board at a time, drawn to fit, with its panels, fold lines, title strip, the Letter pages and the dimension labels. B: all six boards nested from one corner at one scale, and the picked one's layout below.
- Q3. How a tri-fold is named. A: the chip says "36x48 tri-fold", as stores sell it (height first); the table says "48 × 36 in open, 24 × 36 in folded" and "panels 12 · 24 · 12 in"; one sentence says some stores call it 24 x 36, its folded size. B: width first everywhere, "48x36".
- Q4. The grid settings. A: fixed: ½ in margin, ½ in between pages, a 4 in title strip. B: A plus a "Title strip" on/off switch (22x28 without it still holds four pages). C: editable margin and gap fields.
- Q5. A scale reference. A: none beyond the Letter pages drawn on the board; they show the scale. B: the board standing on a 30 in table beside a person (5 ft 9 in).
- Q6. Page sizes in the grid. A: Letter only. B: Letter and 4x6 photos.
- Q7. Print. A: a "Print layout" button that prints one Letter page: the board at 1:n with its panels, fold lines, title strip, pages, every dimension and a scale bar. B: A plus a full-size print tiled across many pages.
- Q8. Pixels. A: one sentence in the copy (22x28 at 300 DPI is 6600 × 8400 px) that links to Pixels to inches once it is live. B: a pixel column at 300 DPI in the table.
- Q9. The default state. A: the 22x28 poster board, matching the answer's first sentence. B: the 36x48 tri-fold.
- Q10. The chart table. A: one table, one row per board: board, kind, size in in and cm, panels, folded size, Letter pages. B: two tables, flat boards and tri-folds.
- Q11. Orientation of flat boards. A: upright only; tri-folds always open. B: a portrait / landscape switch for flat boards (28x22 sideways holds three upright pages).
