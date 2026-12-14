# PH1 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: PH1 "Standard Photo Print Sizes" at /photo-print-sizes. It is a chart page with a widget, and the head page of the Photo & print section. A visitor wants to know the standard photo print sizes, how big each one is in inches, cm and pixels, and how much of their own photo each size cuts off.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, size chips, segmented control, size table and upload box.
- Closest approved pages. Follow their layout:
  - Frame mockup (F7): https://claude.ai/artifact/8YexFJ28z3TrXTGLJteFSf. Use its upload box, its "fill the opening and drag" crop, its cut label on each size chip, its sample artwork before an upload, and its error notes for a file that is not an image or cannot be read.
  - Poster sizes (P1): https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC. Use its chart table with an inches, cm and pixels column, its group headings and its source line.
  - Home page frame size chart (F1): https://claude.ai/artifact/FA2okr9myNhQiZsaGdeuMD. Use its chart page layout, its "All sizes" nested drawing and its phone picker.

## Head values (verbatim, do not reword)

- Title: Standard Photo Print Sizes: Inches, cm, Pixels | Frame Sizes
- h1: Standard Photo Print Sizes
- Description: Standard photo print sizes from wallet to 20x30, in inches, cm and pixels at 300 DPI. Upload a photo to preview the crop at 4x6, 5x7 and 8x10.
- Head keyword: standard photo print sizes. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question, in natural words:
  - photo sizes
  - standard photo sizes
  - picture sizes
  - photo print sizes
  - 8x10 photo prints
  - 4x6 print size
  - common photo print sizes
  - wallet print size
  - 5:7 print sizes
  - photo sizes chart
  - photo sizes comparison
  - photo paper sizes
- The description is a promise. The page must show inches, cm and pixels at 300 DPI for every size from wallet to 20x30, and the widget must take an uploaded photo and show its crop at 4x6, 5x7 and 8x10.

## Page sections (chart page outline)

1. Breadcrumb: Home › Photo print sizes.
2. h1, then a one or two sentence answer with numbers. Facts it must hold: the most common photo print sizes in the US are 4x6 (the standard snapshot), 5x7 and 8x10; wallet prints are 2.5 × 3.5 in (draft, checked before build); enlargements go up to 20x30. A phone photo (4:3) loses a strip at 4x6 (2:3); a camera photo (3:2) fits 4x6 exactly.
3. The widget.
4. h2 with the chart: one table of every size (see Q7). Caption or heading with "photo sizes chart".
5. h2 sections per size group. Other pages already use "Small poster sizes…", "Large frame sizes", "Square frame sizes", "Horizontal frame sizes": use other words, for example "Wallet to 5x7: everyday photo prints", "8x10 to 20x30: photo enlargements", "Square photo prints".
6. h2 on why a photo gets cropped: print shapes (2:3, 5:7, 4:5) against photo shapes (phone 4:3, camera 3:2, wide 16:9, square 1:1), with the numbers below. This is where "5:7 print sizes" lives.
7. h2 "How to choose a photo print size": short steps (where the print goes, the photo's shape, how many pixels the file has).
8. h2 Questions: three to six questions, two or three sentences each. Take them from these searches: what are standard photo print sizes, what is a normal photo print size, what size is a wallet print, what is the 4x6 print size in pixels, what are photo paper sizes.
9. h2 Related tools: Frame size chart, How big is 8x10, Frame mockup, and, once live, Art print sizes, the DPI checker and Pixels to inches.

Rules for the copy:

- Link to the Frame size chart (/) where the copy mentions framing a print. This page never says which frame fits a print; that is the frame pages' job.
- Link to the DPI checker (/dpi-checker) where the copy mentions file quality, once that page is live.
- This page never lists "the sizes that fit your photo without cropping". That is the Art print sizes page (/art-print-sizes). Here the visitor sees the crop at each size.
- Every size is written as 4x6 in headings and sentences, and as 4 × 6 in / 10.2 × 15.2 cm in tables and drawings. Both units are in the HTML; the in/cm switch in the header shows one. Pixels stay pixels.
- One line says where the sizes come from (common US photo labs) and when they were last checked.
- The photo never leaves the visitor's browser. Say so in one short line by the upload box.
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Upload a photo (or keep the sample photo, Q3).
2. See its crop at 4x6, 5x7, 8x10 and wallet side by side (Q2).
3. Pick any other size from a chip row to see its crop large.
4. Drag the photo inside a print to choose what stays (Q5).

The engine's rules:

- Each print turns to the photo: a landscape photo gets landscape prints, a portrait or square photo gets upright prints.
- The photo fills the print edge to edge without stretching. When the shapes differ, a strip is cut from two opposite sides, centred by default.
- Cut share = 1 − (smaller width-to-height ratio ÷ larger). Same rule as the frame mockup.
- Dragging slides the kept part along the cut side only; it never leaves the photo.
- Pixels: each side × 300, rounded to the nearest pixel.

Real numbers from the engine (draft list: the data check before build may drop a size or change wallet's size):

| Group       | Size   | Inches       | cm             | Pixels at 300 DPI | Shape | Draft use line                           |
| ----------- | ------ | ------------ | -------------- | ----------------- | ----- | ---------------------------------------- |
| Small       | Wallet | 2.5 × 3.5 in | 6.4 × 8.9 cm   | 750 × 1050        | 5:7   | Wallets, school photos and keepsakes     |
| Small       | 3.5x5  | 3.5 × 5 in   | 8.9 × 12.7 cm  | 1050 × 1500       | 7:10  | Small album prints and photo cards       |
| Small       | 4x6    | 4 × 6 in     | 10.2 × 15.2 cm | 1200 × 1800       | 2:3   | The everyday snapshot print              |
| Small       | 5x7    | 5 × 7 in     | 12.7 × 17.8 cm | 1500 × 2100       | 5:7   | Cards, invitations and small frames      |
| Enlargement | 8x10   | 8 × 10 in    | 20.3 × 25.4 cm | 2400 × 3000       | 4:5   | Classic portraits and school photos      |
| Enlargement | 8.5x11 | 8.5 × 11 in  | 21.6 × 27.9 cm | 2550 × 3300       | 17:22 | Letter-size prints from a home printer   |
| Enlargement | 11x14  | 11 × 14 in   | 27.9 × 35.6 cm | 3300 × 4200       | 11:14 | Portraits for a wall                     |
| Enlargement | 12x18  | 12 × 18 in   | 30.5 × 45.7 cm | 3600 × 5400       | 2:3   | Enlargements of camera photos            |
| Enlargement | 16x20  | 16 × 20 in   | 40.6 × 50.8 cm | 4800 × 6000       | 4:5   | Family portraits and wall prints         |
| Enlargement | 16x24  | 16 × 24 in   | 40.6 × 61 cm   | 4800 × 7200       | 2:3   | Large prints of camera photos            |
| Enlargement | 20x30  | 20 × 30 in   | 50.8 × 76.2 cm | 6000 × 9000       | 2:3   | Statement prints for a large wall        |
| Square      | 4x4    | 4 × 4 in     | 10.2 × 10.2 cm | 1200 × 1200       | 1:1   | Small square prints of phone photos      |
| Square      | 5x5    | 5 × 5 in     | 12.7 × 12.7 cm | 1500 × 1500       | 1:1   | Square prints for albums and gifts       |
| Square      | 8x8    | 8 × 8 in     | 20.3 × 20.3 cm | 2400 × 2400       | 1:1   | Square prints for frames and photo books |
| Square      | 12x12  | 12 × 12 in   | 30.5 × 30.5 cm | 3600 × 3600       | 1:1   | Large square wall prints                 |

How much each size cuts, by photo shape (one decimal):

| Size                     | Phone 4:3 (4032 × 3024) | Camera 3:2 (6000 × 4000) | Wide 16:9 (1920 × 1080) | Square 1:1 (3024 × 3024) |
| ------------------------ | ----------------------- | ------------------------ | ----------------------- | ------------------------ |
| Wallet, 5x7              | 4.8%                    | 6.7%                     | 21.3%                   | 28.6%                    |
| 3.5x5                    | 6.7%                    | 4.8%                     | 19.6%                   | 30%                      |
| 4x6, 12x18, 16x24, 20x30 | 11.1%                   | 0%                       | 15.6%                   | 33.3%                    |
| 8x10, 16x20              | 6.3%                    | 16.7%                    | 29.7%                   | 20%                      |
| 8.5x11                   | 2.9%                    | 13.7%                    | 27.2%                   | 22.7%                    |
| 11x14                    | 4.5%                    | 15.2%                    | 28.4%                   | 21.4%                    |
| Any square size          | 25%                     | 33.3%                    | 43.8%                   | 0%                       |

What prints, in pixels of the photo:

- A 4032 × 3024 phone photo at 4x6 (turned to 6 × 4): the print keeps 4032 × 2688, cutting 168 px from the top and 168 px from the bottom. Dragged fully up, it keeps rows 0 to 2688; fully down, rows 336 to 3024.
- A 3024 × 4032 portrait phone photo at 4x6: keeps 2688 × 4032, cutting 168 px from each side.
- A 3024 × 3024 square photo at 4x6: keeps 2016 × 3024, cutting 504 px from each side.
- A 6000 × 4000 camera photo at 4x6: keeps the whole photo.

## Every state to draw

- Before an upload, with the sample photo (Q3).
- After an upload: a landscape phone photo (4:3), a portrait phone photo (3:4), a camera photo (3:2, 4x6 cuts nothing), a square photo.
- One size picked large, with the cut shown (Q4) and the photo dragged to one end (Q5).
- Square sizes picked, with a landscape photo (25% cut).
- A file that is not an image, and an image that cannot be read (copy F7's notes).
- Replacing the photo, and going back to the sample.
- Inches and cm (the header's in/cm switch changes every length on the page). Pixels stay pixels.
- The chart table, and the table on a phone.
- The default state as the page first loads.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the top of the widget (the upload box and the first crop) show without scrolling.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. The size list. A: the 15 sizes above. B: the 11 rectangles only, no squares. C: A plus the metric photo sizes 10 × 15 cm and 13 × 18 cm.
- Q2. The crop view. A: four tiles side by side, wallet, 4x6, 5x7 and 8x10 (two by two on a phone), each with its cut share, plus a chip row of every size that opens one size large. B: one large view and a chip row, one size at a time, as on the frame mockup. C: a tile for every size.
- Q3. Before an upload. A: an original sample photo in the 4:3 shape of a phone photo, so the tiles show a real crop from the start. B: empty tiles behind the upload box.
- Q4. How the cut shows. A: the whole photo with the cut strips shaded and the print's outline on top, and a line "4x6 cuts 11% of this photo, from the top and bottom". B: only the part that prints, with the same line.
- Q5. Moving the crop. A: drag in the large view (or arrow keys) moves the kept part for that size only; the tiles show it too. B: no moving, always centred.
- Q6. Print quality. A: none in the widget; one sentence in the copy that links to the DPI checker once it is live. B: one line per size, "prints at 302 DPI".
- Q7. The chart table. A: one table, one row per size, grouped (small, enlargements, square): size, inches, cm, pixels at 300 DPI, shape, use. B: two tables, rectangles and squares.
- Q8. Use lines. A: the draft lines above, edited on the canvas. B: no use column.
- Q9. A drawing of all sizes. A: F1's "All sizes" nested drawing of the 15 prints from one corner, under the table, for "photo sizes comparison". B: no drawing.
- Q10. Orientation. A: the prints follow the photo (landscape photo, landscape prints), no switch. B: a portrait / landscape switch as on the poster pages.
