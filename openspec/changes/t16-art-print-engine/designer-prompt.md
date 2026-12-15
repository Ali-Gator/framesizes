# PH2 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: PH2 "Art Print Sizes" at /art-print-sizes. It is a page with a widget, in the Photo & print section, under Standard Photo Print Sizes. A visitor has an artwork (a digital painting, a printable, a photo) and wants to know which standard print sizes fit its shape without cropping, and which frame to buy for each. Many are artists and Etsy sellers who export one file per shape.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, size chips, segmented control, number fields, size table and notes.
- Closest approved pages. Follow their layout:
  - Standard photo print sizes (PH1): https://claude.ai/artifact/1uS7VwHQHLduNNVDCdmdM2. The sibling page. Use its chart table with inches, cm and pixels at 300 DPI, its group rows, its chip row with a share on each chip, and its source line.
  - Poster frame sizes (F6): https://claude.ai/artifact/43JSmmnTJHtj55WBpR84qT. Use its "frame without a mat / frames with a mat" result, its border numbers and its "pre-cut mat" mark.
  - Home page frame size chart (F1): https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD. Use its "All sizes" nested drawing and its phone picker.

## Head values (verbatim, do not reword)

- Title: Art Print Sizes: Find the Fit for Your Ratio | Frame Sizes
- h1: Art Print Sizes
- Description: Enter your artwork's aspect ratio or pixel size and get the standard art print sizes that fit without cropping, with frame sizes to match.
- Head keyword: art print sizes. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - standard art print sizes
  - standard print sizes for art
- The description is a promise. The widget must take an aspect ratio or a pixel size, list the standard sizes that fit without cropping, and name a frame for each.

## Page sections

1. Breadcrumb: Home › Photo prints › Art print sizes.
2. h1, then a one or two sentence answer with numbers. Facts it must hold: art prints come in a few shapes, and every size in one shape fits the same file without cropping; 2:3 (4x6 to 24x36), 3:4 (6x8 to 30x40), 4:5 (4x5 to 24x30), 11:14, 5:7, the A sizes and squares cover most standard art print sizes. (Draft: a data check before build may drop a size.)
3. The widget.
4. h2 with the chart: one table of every size grouped by shape (Q11). Caption or heading with "standard art print sizes".
5. h2 sections per shape: 2:3, 3:4, 4:5, 11:14 and 5:7, A sizes, square, US letter and tabloid. Each says which sizes share the shape and what it is used for. The photo print page owns the phrase "5:7 print sizes": here write it another way, for example "Prints in the 5:7 shape".
6. h2 on what "without cropping" means: a print of another shape cuts a strip off two sides; the share it cuts (the close-fit numbers below); a mat or a frame's lip hides about ¼ in.
7. h2 "How to choose a print size for your art": short steps (find the file's shape, pick the sizes in that shape, check the pixels at 300 DPI, pick the frame). This is where "standard print sizes for art" can live.
8. h2 Questions: three to six questions, two or three sentences each. For example: what are standard art print sizes, what size should I make my art for prints, what ratio is 8x10, does 8x10 fit a 2:3 file, what size frame for an 8x12 print.
9. h2 Related tools: Standard photo print sizes, Poster frame sizes, Frame and mat calculator, Frame mockup, and, once live, the DPI checker and Canvas sizes.

Rules for the copy:

- Link to Poster frame sizes (/poster-frame-sizes) and the Frame and mat calculator (/frame-mat-calculator) where the copy talks about mats.
- This page never shows how a photo gets cropped at each size. That is the photo print page (/photo-print-sizes).
- This page gives no print quality verdict ("good", "too small", DPI per size). That is the DPI checker (/dpi-checker), linked once live.
- Every size is written as 8x12 in headings and sentences, and as 8 × 12 in / 20.3 × 30.5 cm in tables and drawings. A sizes go by name (A4) with 8.3 × 11.7 in / 21 × 29.7 cm. Both units are in the HTML; the in/cm switch in the header shows one. Pixels stay pixels.
- One line says where the sizes come from (US art print sellers) and when they were last checked.
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Give the artwork's shape: tap a shape chip, or type its width and height (Q2).
2. See the sizes that fit it without cropping, with inches, cm and pixels at 300 DPI.
3. See the close sizes and how much each cuts (Q5), or, when nothing fits, the sizes that cut least (Q6).
4. For each size, see the frame that takes it as it is, and the frames that hold it with a mat (Q7).

The engine's rules:

- Width and height can be pixels, inches, cm or plain ratio numbers: only their shape counts. 3000 × 4500 px, 8 × 12 in and 2 : 3 give the same list.
- The sizes turn to the artwork: a landscape artwork gets landscape sizes; a portrait or square one gets upright sizes. Names stay upright (8x12), as on the photo print page; the readout writes the turned size (12 × 8 in).
- Cut share = 1 − (smaller width-to-height ratio ÷ larger). Same rule as the photo print page and the frame mockup.
- Fits without cropping: cuts 0.5% or less (A sizes are a hair off their exact shape, and ⅛ in on a 24 in side hides under a frame's lip). Close: cuts more than 0.5% and up to 3%. When nothing fits or is close: the sizes within one percentage point of the least cut.
- The ratio's name: 2:3, 3:2, 16:9 in whole numbers, and 17:22 for 8.5 × 11 (sides with up to two decimals count as whole); otherwise 1:1.41 (short side 1, two decimals, a trailing zero dropped: 1:1.4).
- No answer: a side that is empty, zero, negative or not a number, or a long side more than 10 times the short side.
- A frame of its own size: a standard frame of exactly that size (or the A4, A3, A2, A1 frame), else "no ready-made frame". Frames with a mat: ready-made frames sold with a pre-cut mat cut for it or for a print within ⅜ in of it (★), and standard frames that leave a 1 to 4 in border; when there are none, the frame a 2 in mat needs. Same rule as the poster frame page.
- Pixels at 300 DPI: each side × 300, rounded.

The draft list (a data check before build may drop a size):

| Shape    | Size   | Inches         | cm              | Pixels at 300 DPI | Frame of its own size | Frames with a mat (★ pre-cut mat)              |
| -------- | ------ | -------------- | --------------- | ----------------- | --------------------- | ---------------------------------------------- |
| 2:3      | 4x6    | 4 × 6 in       | 10.2 × 15.2 cm  | 1200 × 1800       | 4x6                   | 5x7★, 8x10, 8.5x11                             |
| 2:3      | 8x12   | 8 × 12 in      | 20.3 × 30.5 cm  | 2400 × 3600       | none                  | 11x14, 11x17★, 12x16, 12x18                    |
| 2:3      | 12x18  | 12 × 18 in     | 30.5 × 45.7 cm  | 3600 × 5400       | 12x18                 | 16x20, 18x24                                   |
| 2:3      | 16x24  | 16 × 24 in     | 40.6 × 61 cm    | 4800 × 7200       | none                  | 20x30                                          |
| 2:3      | 20x30  | 20 × 30 in     | 50.8 × 76.2 cm  | 6000 × 9000       | 20x30                 | 24x36★                                         |
| 2:3      | 24x36  | 24 × 36 in     | 61 × 91.4 cm    | 7200 × 10800      | 24x36                 | 27x40                                          |
| 3:4      | 6x8    | 6 × 8 in       | 15.2 × 20.3 cm  | 1800 × 2400       | none                  | 8x10, 8.5x11, 11x14                            |
| 3:4      | 9x12   | 9 × 12 in      | 22.9 × 30.5 cm  | 2700 × 3600       | none                  | 11x14, 11x17, 12x16, 12x18                     |
| 3:4      | 12x16  | 12 × 16 in     | 30.5 × 40.6 cm  | 3600 × 4800       | 12x16                 | 16x20                                          |
| 3:4      | 18x24  | 18 × 24 in     | 45.7 × 61 cm    | 5400 × 7200       | 18x24                 | 20x30                                          |
| 3:4      | 30x40  | 30 × 40 in     | 76.2 × 101.6 cm | 9000 × 12000      | none                  | none; 33.5 × 43.5 in for a 2 in mat            |
| 4:5      | 4x5    | 4 × 5 in       | 10.2 × 12.7 cm  | 1200 × 1500       | none                  | 8x10, 8.5x11                                   |
| 4:5      | 8x10   | 8 × 10 in      | 20.3 × 25.4 cm  | 2400 × 3000       | 8x10                  | 11x14★, 11x17, 12x16                           |
| 4:5      | 16x20  | 16 × 20 in     | 40.6 × 50.8 cm  | 4800 × 6000       | 16x20                 | 18x24★, 20x24★                                 |
| 4:5      | 24x30  | 24 × 30 in     | 61 × 76.2 cm    | 7200 × 9000       | none                  | none; 27.5 × 33.5 in for a 2 in mat            |
| 11:14    | 11x14  | 11 × 14 in     | 27.9 × 35.6 cm  | 3300 × 4200       | 11x14                 | 16x20★                                         |
| 11:14    | 22x28  | 22 × 28 in     | 55.9 × 71.1 cm  | 6600 × 8400       | none                  | none; 25.5 × 31.5 in for a 2 in mat            |
| 5:7      | 5x7    | 5 × 7 in       | 12.7 × 17.8 cm  | 1500 × 2100       | 5x7                   | 8x10★, 8.5x11, 11x14                           |
| 5:7      | 10x14  | 10 × 14 in     | 25.4 × 35.6 cm  | 3000 × 4200       | none                  | 12x16, 12x18, 16x20                            |
| 5:7      | 20x28  | 20 × 28 in     | 50.8 × 71.1 cm  | 6000 × 8400       | none                  | none; 23.5 × 31.5 in for a 2 in mat            |
| ISO A    | A5     | 5.8 × 8.3 in   | 14.8 × 21 cm    | 1748 × 2480       | none                  | 8x10, 8.5x11, 11x14                            |
| ISO A    | A4     | 8.3 × 11.7 in  | 21 × 29.7 cm    | 2480 × 3508       | A4 frame              | 11x14, 11x17★ (mat cut for 8x12), 12x16, 12x18 |
| ISO A    | A3     | 11.7 × 16.5 in | 29.7 × 42 cm    | 3508 × 4961       | A3 frame              | 16x20, 18x24                                   |
| ISO A    | A2     | 16.5 × 23.4 in | 42 × 59.4 cm    | 4961 × 7016       | A2 frame              | 20x30                                          |
| ISO A    | A1     | 23.4 × 33.1 in | 59.4 × 84.1 cm  | 7016 × 9933       | A1 frame              | 27x40                                          |
| Square   | 8x8    | 8 × 8 in       | 20.3 × 20.3 cm  | 2400 × 2400       | 8x8                   | 10x10★, 12x12★, 11x14                          |
| Square   | 10x10  | 10 × 10 in     | 25.4 × 25.4 cm  | 3000 × 3000       | 10x10                 | 12x12, 12x16, 16x16                            |
| Square   | 12x12  | 12 × 12 in     | 30.5 × 30.5 cm  | 3600 × 3600       | 12x12                 | 16x16★                                         |
| Square   | 16x16  | 16 × 16 in     | 40.6 × 40.6 cm  | 4800 × 4800       | 16x16                 | 20x20★                                         |
| Square   | 20x20  | 20 × 20 in     | 50.8 × 50.8 cm  | 6000 × 6000       | 20x20                 | none; 23.5 × 23.5 in for a 2 in mat            |
| US paper | 8.5x11 | 8.5 × 11 in    | 21.6 × 27.9 cm  | 2550 × 3300       | 8.5x11                | 11x14★, 11x17, 12x16★, 12x18                   |
| US paper | 11x17  | 11 × 17 in     | 27.9 × 43.2 cm  | 3300 × 5100       | 11x17                 | 12x18★, 16x20, 18x24                           |

Draft shape lines (Q10): 2:3 "Camera photos and most printable art"; 3:4 "Phone photos and digital paintings"; 4:5 "Portraits and the classic 8x10"; 11:14 "Mid-size portrait and art prints"; 5:7 "Cards and small art prints"; ISO A "Metric paper sizes, A5 to A1"; Square "Square art and square photos"; US paper "Letter and tabloid prints from a home or office printer".

Borders, for the result card (Q7): 8x12 in an 11x14 frame leaves 1¾ in at the sides and 1¼ in at the top and bottom; in 12x16, 2¼ in all round; in 12x18, 2¼ in at the sides and 3¼ in at the top and bottom; 11x17 is sold with a mat cut for 8x12. A ★ frame whose mat is cut for another print names that print: 11x17's 8x12 mat holds an A4 print with under ⅛ in overlap at the top and bottom, so its row says "mat cut for 8x12".

What fits, by artwork:

| Artwork (example)             | Ratio name | Fits without cropping                 | Close (cut)                    |
| ----------------------------- | ---------- | ------------------------------------- | ------------------------------ |
| 3000 × 4500 px                | 2:3        | 4x6, 8x12, 12x18, 16x24, 20x30, 24x36 | 11x17 (2.9%)                   |
| 6000 × 4000 px (camera)       | 3:2        | the 2:3 sizes, landscape: 4x6 … 24x36 | 11x17, landscape (2.9%)        |
| 3000 × 4000 px                | 3:4        | 6x8, 9x12, 12x16, 18x24, 30x40        | 8.5x11 (2.9%)                  |
| 2400 × 3000 px                | 4:5        | 4x5, 8x10, 16x20, 24x30               | 11x14, 22x28 (1.8%)            |
| 2500 × 3500 px                | 5:7        | 5x7, 10x14, 20x28                     | A5 to A1 (1.0% to 1.3%)        |
| 2480 × 3508 px (A4 file)      | 1:1.41     | A5, A4, A3, A2, A1 (A5 cuts 0.3%)     | 5x7, 10x14, 20x28 (1.0%)       |
| 3000 × 3000 px                | 1:1        | 8x8, 10x10, 12x12, 16x16, 20x20       | none                           |
| 1080 × 1920 px (phone screen) | 9:16       | none                                  | none; least cut: 11x17 (13.1%) |
| 1000 × 2000 px                | 1:2        | none                                  | none; least cut: 11x17 (22.7%) |

## Every state to draw

- The default state as the page first loads (Q3).
- A shape chip picked: 2:3, then 4:5 (sizes fit, close sizes shown).
- Typed pixels: 3000 × 4500 (fits), 6000 × 4000 (landscape sizes), 2480 × 3508 (A sizes), 1080 × 1920 (nothing fits: the least-cut size and a line on custom prints).
- One size opened with its frames: 8x12 (no frame of its own size, four with a mat, one pre-cut) and 24x30 (no standard frame; the frame for a 2 in mat).
- Bad input: an empty field, a zero, letters, 1 × 50 (too long and thin). Copy the error note style of the frame and mat calculator.
- Inches and cm (the header's in/cm switch changes every length on the page). Pixels stay pixels.
- The chart table, and the table on a phone.
- Back: closing an opened size; clearing the fields back to the default; the browser's back button after picking a shape (Q13).

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the top of the widget (the shape chips and the first fitting sizes) show without scrolling.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The size list. A: the 32 sizes above in eight shapes. B: drop 22x28, 10x14 and US paper (fewer, more common sizes). C: A plus panoramic shapes, 1:2 (12x24, 18x36) and 1:3 (12x36).
- Q2. The input. A: a chip row of shapes (2:3, 3:4, 4:5, 11:14, 5:7, A sizes, 1:1) and two number fields, width and height, that take pixels, inches, cm or ratio numbers; a chip fills the fields. B: one text field that reads "2:3" or "3000 x 4500". C: A plus "Choose a file", which reads the image's pixels in the browser (the frame mockup's upload box).
- Q3. Opens on. A: 2:3, portrait, the most common shape for printable art and camera photos. B: empty fields, no list until the visitor enters a shape.
- Q4. The result. A: one row per fitting size (size, inches or cm, pixels at 300 DPI, frame of its own size), tap a row to open its frames with a mat. B: cards, one per size, frames always shown.
- Q5. Close sizes. A: under the fitting sizes, "Close, with a small crop", each with its cut share. B: fitting sizes only.
- Q6. When nothing fits. A: one line "No standard size fits 9:16", the least-cut size with its cut, and one line that print shops print custom sizes. B: the line alone.
- Q7. Frames. A: the frame of its own size, or "No ready-made frame", plus the frames with a mat (pre-cut mat marked, borders shown), as on the poster frame page; when none, the frame a 2 in mat needs. B: the frame of its own size only, with a link to the poster frame page for mats.
- Q8. Pixels. A: each size shows the pixels it needs at 300 DPI; typed pixels only set the shape. B: also one line "This file prints up to 10 × 15 in at 300 DPI".
- Q9. Orientation. A: the sizes follow the artwork (landscape artwork, landscape sizes), no switch. B: a portrait / landscape switch as on the poster pages.
- Q10. Use lines. A: one line per shape (the drafts above), edited on the canvas. B: one line per size.
- Q11. The chart table. A: one table, one row per size, grouped by shape: size, inches, cm, pixels at 300 DPI, frame of its own size. B: one small table per shape section.
- Q12. A drawing. A: F1's "All sizes" nested drawing of the picked shape's sizes from one corner, showing they share one shape. B: no drawing.
- Q13. The page's address. A: the shape (and an opened size) live in the page's query, `?ratio=2:3&size=8x12`, written with `replaceState` as on the gallery wall guide, so back returns to them and a seller can share the link. B: no query; the widget resets on reload.
