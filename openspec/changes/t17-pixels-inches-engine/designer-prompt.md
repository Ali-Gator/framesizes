# Q1 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: Q1 "Pixels to Inches Converter" at /pixels-to-inches. It is a page with a widget, the first page of the Print quality section. A visitor has a pixel size (an image, a banner, a screen) and wants to know how many inches it prints at a given DPI, or has a print size in inches and wants the pixels. The widget only takes numbers. No upload.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, number fields, segmented control, chips, buttons, size table and notes.
- Closest approved pages. Follow their layout:
  - Frame and mat calculator (F5): https://claude.ai/artifact/PjZ5GizsgyTKMvx6nAfdRp. The closest sibling: number fields, a result readout, a reverse button, and its error note style.
  - Art print sizes (PH2): https://claude.ai/artifact/YNpLbZvnmrtHvFWYkakAVr. Use its Width × Height fields and its chart table with inches, cm and pixels.
  - How high to hang pictures (G3): https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP. A single calculator; use its phone layout.

## Head values (verbatim, do not reword)

- Title: Pixels to Inches Converter & Calculator | Frame Sizes
- h1: Pixels to Inches Converter
- Description: Convert pixels to inches and inches to pixels at any DPI. Type a size, choose 72, 150 or 300 DPI, and swap the direction with one button.
- Head keyword: pixels to inches. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - inches to pixels
  - convert pixels to inches
  - inches to pixels converter
  - pixels to inches calculator
  - pixels to inches for printing
- The description is a promise. The widget must convert both ways, offer 72, 150 and 300 DPI, and have one button that swaps the direction.

## Page sections

1. Breadcrumb: Home › Pixels to inches. ("Print quality" joins it later, once the DPI checker page is live.)
2. h1, then a one or two sentence answer with numbers. Facts it must hold: inches = pixels ÷ DPI; at 300 DPI, 1800 × 600 pixels prints 6 × 2 in; at 72 DPI the same pixels are 25 × 8.33 in.
3. The widget.
4. h2 "How to convert pixels to inches": the two formulas (inches = pixels ÷ DPI, pixels = inches × DPI) with one worked example each: 1920 px ÷ 300 = 6.4 in; 8 in × 300 = 2400 px. For cm: multiply inches by 2.54.
5. h2 with the chart (Q6): pixels to inches at 72, 150 and 300 DPI. Caption with "pixels to inches calculator".
6. h2 on inches to pixels: the same formula turned around, with print sizes as examples (4x6 is 1200 × 1800 px at 300 DPI). Link to Standard photo print sizes and Poster sizes for the pixels of every print size. This is where "inches to pixels" and "inches to pixels converter" live.
7. h2 "Pixels to inches for printing": what DPI means on paper; why the same file prints larger at a lower DPI; 300 DPI for prints seen up close, 150 for large prints seen from a few feet away; 72 as the old screen default many web images still carry. DPI and PPI: printers say DPI, screens say PPI, and for this sum they mean the same thing.
8. h2 Questions: three to six questions, two or three sentences each. For example: how many pixels is an inch (depends on the DPI: 72, 150 or 300); how many inches is 1920 pixels (26.67 at 72 DPI, 6.4 at 300); how many pixels is 8x10 at 300 DPI (2400 × 3000); what DPI should I use for printing; is DPI the same as PPI.
9. h2 Related tools: Standard photo print sizes, Art print sizes, Poster sizes, Frame size chart, and, once live, the DPI checker and Change DPI.

Rules for the copy:

- This page gives no print quality verdict ("sharp enough", "too small", green / yellow / red) and takes no upload. That is the DPI checker (/dpi-checker), linked once live. The 300 / 150 / 72 lines say what each DPI is used for, never whether a given file is good enough.
- This page does not change the DPI written in a file. That is Change DPI (/change-dpi), linked once live.
- Lengths are written to the hundredth, trailing zeros dropped: 6.67 in, 6.5 in, 6 in; 16.93 cm. Sizes in sentences are 8x10; pixels are 2400 × 3000 px. Both units are in the HTML; the in/cm switch in the header shows one. Pixels stay pixels.
- One line says where the DPI uses come from and when they were last checked.
- Plain copy: short sentences, no marketing tone. Keep every fact, number and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Type a pixel size, width and height (Q1).
2. Pick a DPI: tap 72, 150 or 300, or type another (Q3). (After approval, 2026-12-18: a 96 chip at 48 rem and wider, between 72 and 150; see `design.md` decision 6.)
3. Read the print size in inches, or cm when the header's switch says cm (Q7).
4. Tap the swap button to go the other way: type inches (or cm) and read pixels (Q5).

The engine's rules:

- Pixels to inches: each side ÷ DPI. Inches to pixels: each side × DPI, rounded to the nearest whole pixel, half up (the same rule the poster and print pages use for "pixels at 300 DPI"). cm: inches × 2.54; a size typed in cm is divided by 2.54 first.
- Lengths show to the hundredth, trailing zeros dropped. A length under 0.005 shows as "under 0.01 in" (or cm).
- Swap keeps the exact value (Q5 A): 1000 px at 300 DPI shows 3.33 in; swapping puts 3.33 in the inch field but keeps the exact 3.333…, so it shows 1000 px again. If the visitor edits the field, the typed value counts.
- Pixels are whole numbers of 1 or more. Lengths take decimals and fractions (8.5, 8 1/2, 8½), as the frame and mat calculator's fields do. The DPI is any positive number (299.7 works).
- Presets and their use lines (drafts, edit on the canvas): 72 "The old screen default, still in many web images"; 150 "Large prints seen from a few feet away"; 300 "Photo and art prints seen up close". 300 is picked when the page opens.

Worked examples (inches; cm in brackets where it helps):

| Pixels      | 72 DPI           | 150 DPI          | 300 DPI                            |
| ----------- | ---------------- | ---------------- | ---------------------------------- |
| 1800 × 600  | 25 × 8.33 in     | 12 × 4 in        | 6 × 2 in (15.24 × 5.08 cm)         |
| 1920 × 1080 | 26.67 × 15 in    | 12.8 × 7.2 in    | 6.4 × 3.6 in                       |
| 3000 × 2000 | 41.67 × 27.78 in | 20 × 13.33 in    | 10 × 6.67 in                       |
| 4032 × 3024 | 56 × 42 in       | 26.88 × 20.16 in | 13.44 × 10.08 in                   |
| 6000 × 4000 | 83.33 × 55.56 in | 40 × 26.67 in    | 20 × 13.33 in (50.8 × 33.87 cm)    |
| 2480 × 3508 |                  |                  | 8.27 × 11.69 in (21 × 29.7 cm, A4) |

The other way:

| Inches            | 72 DPI    | 150 DPI     | 300 DPI     |
| ----------------- | --------- | ----------- | ----------- |
| 4 × 6             | 288 × 432 | 600 × 900   | 1200 × 1800 |
| 5 × 7             | 360 × 504 | 750 × 1050  | 1500 × 2100 |
| 8 × 10            | 576 × 720 | 1200 × 1500 | 2400 × 3000 |
| 21 × 29.7 cm (A4) |           |             | 2480 × 3508 |

Draft chart for Q6 A, one row per pixel length, inches (cm):

| Pixels | 72 DPI               | 150 DPI             | 300 DPI             |
| ------ | -------------------- | ------------------- | ------------------- |
| 600    | 8.33 in (21.17 cm)   | 4 in (10.16 cm)     | 2 in (5.08 cm)      |
| 800    | 11.11 in (28.22 cm)  | 5.33 in (13.55 cm)  | 2.67 in (6.77 cm)   |
| 1024   | 14.22 in (36.12 cm)  | 6.83 in (17.34 cm)  | 3.41 in (8.67 cm)   |
| 1080   | 15 in (38.1 cm)      | 7.2 in (18.29 cm)   | 3.6 in (9.14 cm)    |
| 1200   | 16.67 in (42.33 cm)  | 8 in (20.32 cm)     | 4 in (10.16 cm)     |
| 1500   | 20.83 in (52.92 cm)  | 10 in (25.4 cm)     | 5 in (12.7 cm)      |
| 1920   | 26.67 in (67.73 cm)  | 12.8 in (32.51 cm)  | 6.4 in (16.26 cm)   |
| 2400   | 33.33 in (84.67 cm)  | 16 in (40.64 cm)    | 8 in (20.32 cm)     |
| 3000   | 41.67 in (105.83 cm) | 20 in (50.8 cm)     | 10 in (25.4 cm)     |
| 3840   | 53.33 in (135.47 cm) | 25.6 in (65.02 cm)  | 12.8 in (32.51 cm)  |
| 4000   | 55.56 in (141.11 cm) | 26.67 in (67.73 cm) | 13.33 in (33.87 cm) |
| 6000   | 83.33 in (211.67 cm) | 40 in (101.6 cm)    | 20 in (50.8 cm)     |

## Every state to draw

- The default state as the page first loads (Q2).
- Typed pixels: 1920 × 1080 at 300 DPI, then the same at 72 DPI (a preset tapped), then at a typed 96 DPI.
- After the swap: inches to pixels, 8 × 10 in at 300 DPI → 2400 × 3000 px; and 1000 px → 3.33 in → swap → 1000 px (Q5).
- cm: the header switched to cm; 21 × 29.7 cm → 2480 × 3508 px; 6000 × 4000 px → 50.8 × 33.87 cm.
- A tiny result: 1 × 1 px at 300 DPI, "under 0.01 in".
- Bad input: an empty field, a zero, letters, 1200.5 px (pixels are whole), a DPI of 0. Also "1,920" typed in a pixel field: US visitors type thousands commas, and the field reads it as 1920. Copy the frame and mat calculator's error note style.
- The chart table, and the table on a phone (Q6).
- Back: the swap button pressed twice (back where it started); clearing the fields; the browser's back button after typing a size (Q8).

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the whole widget (fields, DPI chips, the result and the swap button) show without scrolling.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The fields. A: width and height, as an image has both (the research key "1800 x 600 pixels to inches" has 1,000 searches a month). B: one length; the visitor converts one side at a time.
- Q2. Opens on. A: 1800 × 600 px at 300 DPI, showing 6 × 2 in. B: 3000 × 2000 px at 300 DPI (10 × 6.67 in, a common camera export). C: empty fields, no result until the visitor types.
- Q3. DPI choices. A: chips for 72, 150 and 300, each with its use line, plus a field for any other DPI. B: A plus a 96 chip, the screen and web pixel many converters default to (the SEO guide's description names 72, 150 and 300, so it changes first). C: one DPI field, no chips.
- Q4. The result. A: decimals to the hundredth (6.67 in). B: A plus the nearest eighth for inches, for a ruler ("6.67 in, about 6⅝ in").
- Q5. The swap. A: the swap keeps the exact value, so 1000 px → 3.33 in → 1000 px. B: the swap carries the number as shown, so 3.33 in → 999 px.
- Q6. A chart. A: one table, "pixels to inches" at 72, 150 and 300 DPI for the twelve pixel lengths above, inches and cm. B: A plus an inches-to-pixels table of print sizes 4x6 to 24x36 (the photo print and poster pages already list these, so B repeats them). C: no table.
- Q7. Units. A: the header's in/cm switch sets the unit of the length fields and the result, as on every other page. B: an in/cm toggle inside the widget as well.
- Q8. The page's address. A: the size, the DPI and the direction live in the page's query, `?px=1800x600&dpi=300` one way and `?in=8x10&dpi=300` the other, written with `replaceState` as on the art print page, so back returns to them and a link can be shared. B: no query; the widget resets on reload.
- Q9. When the result shows. A: it updates as the visitor types, no Convert button. B: a Convert button.
