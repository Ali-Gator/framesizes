# Q2 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: Q2 "DPI Checker and Calculator" at /dpi-checker. It is a page with a widget, the head page of the Print quality section. A visitor has an image file (a phone photo, a camera export, a download) and wants to know if it will print sharp at a given size, and how large it can go before it looks soft. They pick the file; the page shows its DPI at every print size, each marked green, yellow or red, and the largest size that stays sharp. A visitor with no file can type the pixel size instead.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, upload box, number fields, chips, size table, badges and notes.
- Closest approved pages. Follow their layout:
  - Standard photo print sizes (PH1): https://claude.ai/artifact/1uS7VwHQHLduNNVDCdmdM2. The closest sibling: the upload box, the drawn sample photo, size tiles with a number each, the chip row, the phone's "Choose a photo" button above the fold.
  - Pixels to inches converter (Q1): https://claude.ai/artifact/TqZ6a2PEgYZ7uqqkus5i3M. Same Print quality section: its Width × Height pixel fields, DPI chips with use lines, the result readout and its error notes.
  - Frame mockup (F7): https://claude.ai/artifact/8YexFJ28z3TrXTGLJteFSf. Its upload notes and errors (not an image, can't read it, reading…).

## Head values (verbatim, do not reword)

- Title: DPI Checker & Calculator for Photo Prints | Frame Sizes
- h1: DPI Checker and Calculator
- Description: Upload an image to see its DPI at every print size, marked green, yellow or red. Find out how large you can print before it looks soft.
- Head keyword: dpi checker. Put it in the first paragraph. "dpi calculator" is the bigger key and is already in the title and h1.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - dpi calculator
  - 300 dpi
  - how to check dpi
  - how to find dpi of image
  - photo resolution for printing
- More keys from the research, for the copy and questions: check dpi; how to tell dpi of image; how to check dpi of image; 3.5 image 300 dpi is what in pixels (a 3.5 × 5 print needs 1050 × 1500 px at 300 DPI); whats dpi for 10x11 print (a typed size); print to size; best resolution for printing photos; high resolution images for printing; poster sizes in pixels.
- The description is a promise. The widget must take an upload, show a DPI at every listed print size marked green, yellow or red, and say the largest size before it looks soft.

## Page sections

1. Breadcrumb: Home › DPI checker. Q2 is the Print quality section's head page, so it has no section crumb; once Q2 is live, Pixels to inches shows Home › Print quality › Pixels to inches, with Print quality linking here.
2. h1, then a one or two sentence answer with numbers. Facts it must hold: DPI here is the file's pixels divided by the print's inches; 300 DPI is sharp up close; a 4032 × 3024 px phone photo is 378 DPI at 8x10 and 189 DPI at 16x20.
3. The widget.
4. h2 "How to check DPI": pick the file; read the table; what green, yellow and red mean. The formula, DPI = pixels ÷ inches, with one worked example: 3780 px ÷ 10 in = 378 DPI. Why the print is cropped to fill, with the cut share (8x10 cuts 6.25% of a 4:3 photo).
5. h2 "How to find the DPI of an image": the number stored in the file (what file properties show, often 72) versus the DPI it prints at. The stored number does not change how sharp a print is; the pixels do. Changing the stored number is Change DPI (/change-dpi), linked once live.
6. h2 on 300 DPI: why labs ask for it, what 150 is good for (large prints seen from a few feet away), and the pixels each size needs at 300 DPI. A 4x6 needs 1200 × 1800 px; a 3.5 × 5 needs 1050 × 1500 px; an 8x10 needs 2400 × 3000 px.
7. h2 "Photo resolution for printing": a short table or list, phone and camera files and the largest sizes they print sharp (see the worked examples below).
8. h2 Questions: three to six questions, two or three sentences each. For example: what DPI is 10x11 (depends on the pixels; a 4032 × 3024 photo is 302 DPI); is 72 DPI bad for printing (the stored number says nothing; the pixels do); how many pixels for 300 DPI at 3.5 × 5; is DPI the same as PPI.
9. h2 Related tools: Pixels to inches, Standard photo print sizes, Art print sizes, Poster sizes, and, once live, Change DPI.

Rules for the copy:

- This page reads a DPI; it never writes one into a file. That is Change DPI (/change-dpi), linked once live.
- No crop tool here: the page states the cut share as a number. Moving the crop is on Standard photo print sizes, linked.
- Every verdict is a word plus a color, never a color alone.
- DPI is written as a whole number, rounded down: 274 DPI, never 275 for 274.9. Sizes in sentences are 8x10; pixels are 4032 × 3024 px. Lengths to the hundredth, trailing zeros dropped: 13.44 in. Both units are in the HTML; the in/cm switch in the header shows one.
- The file stays on the visitor's device. Say so once near the upload box, as PH1 does.
- One line says where the verdict edges come from and when they were last checked.
- Plain copy: short sentences, no marketing tone. Keep every fact, number and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Pick an image, or drop it (the phone shows a "Choose a photo" button). Or type its pixel size, width and height (Q5).
2. Read the summary: the file's pixel size, its stored DPI (Q3), and the largest size that stays green and the largest that stays yellow.
3. Read the table: one row per print size, with the DPI, the verdict, and the pixels that size needs at 300 DPI.
4. Optional: type a print size, width × height in inches or cm (for example 10 × 11), and read its DPI and verdict.

The engine's rules:

- DPI at a print size: the print turns to the file (landscape for a wider file, else upright), as on PH1; the file is cropped to fill it; DPI = the kept pixels ÷ the print's inches. The page never asks portrait or landscape.
- The DPI shows as a whole number, rounded down, so it never claims more than the file has.
- Verdicts (draft edges and words, Q2): green 300 DPI and up, "Sharp up close"; yellow 150 to 299, "Sharp from a few feet away"; red under 150, "May look soft". The 300 and 150 words match Q1's DPI use lines.
- Largest size: the biggest size on the list (by area) that stays green, and the biggest that stays green or yellow. Also the whole file, uncropped, at 300 and 150 DPI: 4032 × 3024 px is 13.44 × 10.08 in at 300 DPI and 26.88 × 20.16 in at 150.
- Stored DPI: read from the file's header (JPEG JFIF or EXIF, PNG pHYs). Many files say 72; some say nothing.
- Pixels are whole numbers of 1 or more; a typed "1,920" reads as 1920, as on Q1. A typed print size takes decimals and fractions (10, 8.5, 8 1/2).
- Draft size list (Q1): wallet, 4x6, 5x7, 8x10, 8.5x11, 11x14, 11x17, 12x18, 16x20, 18x24, 20x30, 24x36; squares 8x8, 12x12; A4, A3, A2, A1.

Worked examples (DPI, rounded down; G green, Y yellow, R red):

| Size   | 4032 × 3024 px (phone) | 6000 × 4000 px (24 MP camera) | 1200 × 1800 px (small) | Needs at 300 DPI |
| ------ | ---------------------- | ----------------------------- | ---------------------- | ---------------- |
| wallet | 1152 G                 | 1600 G                        | 480 G                  | 750 × 1050       |
| 4x6    | 672 G                  | 1000 G                        | 300 G                  | 1200 × 1800      |
| 5x7    | 576 G                  | 800 G                         | 240 Y                  | 1500 × 2100      |
| 8x10   | 378 G                  | 500 G                         | 150 Y                  | 2400 × 3000      |
| 8.5x11 | 355 G                  | 470 G                         | 141 R                  | 2550 × 3300      |
| 11x14  | 274 Y                  | 363 G                         | 109 R                  | 3300 × 4200      |
| 11x17  | 237 Y                  | 352 G                         | 105 R                  | 3300 × 5100      |
| 12x18  | 224 Y                  | 333 G                         | 100 R                  | 3600 × 5400      |
| 16x20  | 189 Y                  | 250 Y                         | 75 R                   | 4800 × 6000      |
| 18x24  | 168 Y                  | 222 Y                         | 66 R                   | 5400 × 7200      |
| 20x30  | 134 R                  | 200 Y                         | 60 R                   | 6000 × 9000      |
| 24x36  | 112 R                  | 166 Y                         | 50 R                   | 7200 × 10800     |
| 8x8    | 378 G                  | 500 G                         | 150 Y                  | 2400 × 2400      |
| 12x12  | 252 Y                  | 333 G                         | 100 R                  | 3600 × 3600      |
| A4     | 344 G                  | 483 G                         | 145 R                  | 2480 × 3508      |
| A3     | 243 Y                  | 342 G                         | 102 R                  | 3508 × 4961      |
| A2     | 172 Y                  | 241 Y                         | 72 R                   | 4961 × 7016      |
| A1     | 121 R                  | 171 Y                         | 51 R                   | 7016 × 9933      |

"Needs at 300 DPI" is upright; on a wide file the page shows it turned (8x10 on a wide photo: 3000 × 2400).

Largest sizes: 4032 × 3024 px stays green up to A4 (344 DPI) and yellow up to 18x24 (168 DPI). 6000 × 4000 px stays green up to 12x18 (333 DPI) and yellow up to 24x36 (166 DPI). 800 × 600 px (a web image) is green at no size; the wallet print is 228 DPI, yellow. A typed 10 × 11 in on the phone photo is 302 DPI, green.

## Every state to draw

- The default state as the page first loads (Q4).
- A phone photo picked: 4032 × 3024 px, stored 72 DPI. Then a 6000 × 4000 px camera file with stored 300 DPI. Then a PNG screenshot with no stored DPI.
- A small file: 800 × 600 px, every row yellow or red, the summary saying no size stays green.
- A typed print size: 10 × 11 in on the phone photo (302 DPI, green); the same in cm with the header on cm (25.4 × 27.94 cm).
- Typed pixels with no file (Q5): 1200 × 1800 px.
- Bad input: not an image (a PDF), a file the browser can't read (HEIC on desktop Chrome), reading a large file, an empty or zero pixel field, 1200.5 px, letters in a print size field. Copy F7's and Q1's error note style.
- The table on a phone.
- Back: picking a second file (the newest wins), going back to the sample, clearing a typed size; the browser's back button after a pick (Q6).

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer, the "Choose a photo" button and the summary (largest green and yellow size) show without scrolling.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The size list. A: the 18 sizes above, PH1's common photo sizes plus 11x17, 18x24, 24x36 and A4 to A1, so a camera file still finds where it turns yellow. B: PH1's 15 sizes only (stops at 20x30). C: A plus 24x30, 27x40, 30x40, 36x48 and A0.
- Q2. Verdict rule. A: fixed edges, 300 and 150 DPI, with words that carry the viewing distance ("Sharp up close", "Sharp from a few feet away", "May look soft"). B: edges that fall as the print grows (a 24x36 green at 150 DPI), since big prints are seen from farther away. C: A with 200 and 100 as the edges. The edges are checked against print labs before the code; a change goes to the owner.
- Q3. The DPI stored in the file. A: show it in the summary with one plain line: the file says 72 DPI; that number does not change the print; the pixels do. B: do not read it; mention it only in the copy.
- Q4. Opens on. A: PH1's drawn 4:3 sample photo, 4032 × 3024 px, with its full table and no stored-DPI line (the sample is a drawing, not a file), so the page shows an answer before any upload. B: an empty upload box, no table until a file is picked.
- Q5. Typed pixels. A: a "No file? Type the pixel size" pair of Width × Height fields under the upload box, giving the same table (the "dpi calculator" path). B: upload only.
- Q6. The page's address. A: the typed pixel size and typed print size live in the query (`?px=4032x3024&print=10x11`), written with `replaceState`; an uploaded file is never in the address. B: no query.
- Q7. The typed print size. A: one Width × Height pair below the table, its row highlighted at the top of the table. B: a row added inside the table. C: no typed size (the research key "whats dpi for 10x11 print" has 1,600 searches a month).
