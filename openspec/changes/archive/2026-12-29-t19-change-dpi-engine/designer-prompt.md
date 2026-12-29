# Q3 designer prompt

Paste everything below the line into the AI designer.

---

Design one page for framesizes.app: Q3 "Change the DPI of an Image" at /change-dpi. It is a page with a widget, in the Print quality section. A visitor has an image and was told it must be 300 DPI, by a print lab, a form or a teacher. They pick the file, set the DPI, and download the same image with the new number in it. Many of them think a higher DPI makes a photo sharper. The page says plainly what the change does and what it does not.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, upload box, number fields, chips, buttons and notes.
- Closest approved pages. Follow their layout:
  - DPI checker (Q2): https://claude.ai/artifact/PoTM1s5hR5FJo914wDqdSo. The closest sibling: the upload box, the file row with its stored-DPI line, the drawn sample photo, the notes and errors, the phone order.
  - Pixels to inches converter (Q1): https://claude.ai/artifact/TqZ6a2PEgYZ7uqqkus5i3M. Its DPI chips with the Other DPI field and its error words.
  - Frame mockup (F7): https://claude.ai/artifact/8YexFJ28z3TrXTGLJteFSf. Its download button and the states around it (making, done, failed).

## Head values (verbatim, do not reword)

- Title: Change or Increase Image DPI Online | Frame Sizes
- h1: Change the DPI of an Image
- Description: Upload an image, set 300 DPI or any other value, and download it with the new DPI. Learn when a DPI change helps print quality and when it does not.
- Head keyword: how to change dpi of image. Put it, in natural words, in the first paragraph.
- Secondary keywords. Each one gets one heading, table caption or question:
  - how to increase dpi of image (the bigger key, 1,900 searches a month: give it an h2)
  - image dpi converter
- The description is a promise. The widget must take an upload, set 300 DPI or another value, and give a download. The copy must say when the change helps print quality and when it does not.

## Page sections

1. Breadcrumb: Home › Print quality › Change DPI. Print quality links to /dpi-checker.
2. h1, then an answer of one or two sentences with numbers. Facts it must hold: to change the DPI of an image, pick it, set the number and download it; the pixels stay the same, so a 4032 × 3024 px photo goes from 56 × 42 in at 72 DPI to 13.44 × 10.08 in at 300 DPI and is no sharper.
3. The widget.
4. h2 "How to change the DPI of an image": three numbered steps (pick a JPEG or PNG; choose 300 or type a DPI; download). Then what changes in the file, the DPI number, and what stays: every pixel, the colours, the camera data. A JPEG is not compressed again.
5. h2 "How to increase the DPI of an image": two different things people mean.
   - Raise the number: this page does it. The print size in the file gets smaller and the detail stays the same.
   - Get more detail: start from the full-size file, or scan again at a higher DPI. Or print smaller: the same photo at 8x10 is 378 DPI, at 16x20 it is 189 DPI. Software that enlarges a photo guesses the new pixels.
   - Link: the DPI checker (/dpi-checker) shows what the pixels are enough for.
6. h2 "When a DPI change helps": a short table or two lists.
   - It helps when: a lab or a form refuses a file that does not say 300 DPI; a layout program places the image at its stored size (at 72 DPI a phone photo lands 56 in wide); a scan or a screenshot says the wrong size.
   - It does not help when: a print looks soft or blocky; a photo has too few pixels for the size; an image is for a website, where browsers show pixels and ignore the DPI.
7. h2 or table caption with "image DPI converter": one photo, 4032 × 3024 px, at four DPIs.

   | DPI | Print size in the file | cm              |
   | --- | ---------------------- | --------------- |
   | 72  | 56 × 42 in             | 142.24 × 106.68 |
   | 96  | 42 × 31.5 in           | 106.68 × 80.01  |
   | 150 | 26.88 × 20.16 in       | 68.28 × 51.21   |
   | 300 | 13.44 × 10.08 in       | 34.14 × 25.6    |

   The pixels are 4032 × 3024 in every row.

8. h2 Questions: three to five, two or three sentences each. For example: does changing the DPI lose quality (no: the pixels are not touched and a JPEG is not compressed again); how do I make a 72 DPI image 300 DPI; does a higher DPI make a photo sharper (no); why does my photo say 72 DPI; can I change the DPI of a HEIC or WebP (save it as a JPEG or PNG first).
9. h2 Related tools: DPI checker, Pixels to inches, Standard photo print sizes, Art print sizes.

Rules for the copy:

- This page gives no quality verdict: no "sharp" or "soft" badge for the visitor's file. That is the DPI checker, linked.
- Never say or hint that the new number improves the image.
- DPI is a whole number: 300 DPI. Pixels are 4032 × 3024 px. Lengths go to the hundredth with trailing zeros dropped: 13.44 in. Both units are in the HTML; the header's in/cm switch shows one.
- The file stays on the visitor's device. Say so once near the upload box, as on the DPI checker.
- Plain copy: short sentences, no marketing tone. Keep every fact, number and keyword. The copy gets a humanizer pass later.

## The widget

Steps:

1. Pick an image, or drop it (the phone shows a "Choose a photo" button).
2. See what the file says now: its pixels, its stored DPI and the print size that gives.
3. Set the new DPI: chips, or type one.
4. Compare before and after: the DPI, the print size, and the pixels, which do not change.
5. Download the file.

The engine's rules:

- It takes JPEG and PNG. It knows them by their content, not their name. A WebP, GIF or HEIC gets no download.
- The new DPI is a whole number from 1 to 9999, the same for width and height.
- The stored DPI before can be: one number (72), two different numbers (300 × 150, rare, from fax and old scans), or none (common in screenshots).
- Print size at a DPI = pixels ÷ DPI. With no stored DPI there is no "before" print size. With two numbers, each side is divided by its own number. Setting one DPI for both sides then changes the shape of the print, so the file prints squashed or stretched next to before. The widget says so in one line.
- Only the DPI number changes. The image data stays the same byte for byte, and the orientation, colours, camera data and location stay in the file.
- A damaged file can open in the browser and still not be changeable. It gets its own error.

Worked examples:

| File                                    | Before        | At 300 DPI       | At 150 DPI       |
| --------------------------------------- | ------------- | ---------------- | ---------------- |
| Phone photo, 4032 × 3024 px, 72 DPI     | 56 × 42 in    | 13.44 × 10.08 in | 26.88 × 20.16 in |
| Screenshot PNG, 1170 × 2532 px, no DPI  | none stored   | 3.9 × 8.44 in    | 7.8 × 16.88 in   |
| Small photo, 1200 × 1800 px, 72 DPI     | 16.67 × 25 in | 4 × 6 in         | 8 × 12 in        |
| Camera file, 6000 × 4000 px, 300 DPI    | 20 × 13.33 in | 20 × 13.33 in    | 40 × 26.67 in    |
| Old scan, 1728 × 1100 px, 200 × 100 DPI | 8.64 × 11 in  | 5.76 × 3.67 in   | 11.52 × 7.33 in  |

## Every state to draw

- The page as it first loads (question 1).
- A phone photo picked: stored 72 DPI, set to 300. Then the same photo at 150, and at a typed 240 (16.8 × 12.6 in).
- A PNG screenshot with no stored DPI.
- A file with two numbers, 200 × 100 DPI, with the line that says one DPI for both sides changes the print's shape.
- A file that already says the chosen DPI (question 5).
- Working on a large file (24 MB), then downloaded.
- Bad DPI input: empty, 0, 72.5, 10000, "abc". Copy Q1's error words where they fit. The download is off until the field is fixed.
- File errors: not an image (a PDF); an image the browser cannot open; a WebP or GIF that opens but cannot be changed; a damaged JPEG that opens but cannot be changed; a download that failed. The last good file stays.
- Back: picking a second file (it replaces the first and keeps the chosen DPI), going back to the start.
- The in/cm switch on cm.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the answer and the "Choose a photo" button show without scrolling. After a pick, the DPI chips and the download button fit on one screen.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. Opens on. A: the DPI checker's drawn sample photo, 4032 × 3024 px, 72 to 300 DPI, so the before and after show at once; the main button says "Choose a photo", and there is no download until a real file is picked. B: an empty upload box with the chips and no numbers.
- Q2. The DPI choices. A: chips 72, 150 and 300 plus an Other DPI field, 300 picked. 96 joins them on wide screens, as on Pixels to inches. B: one number field with 300 in it.
- Q3. Files that are not JPEG or PNG. A: say so and how to fix it ("This page changes JPEG and PNG files. Save the image as a JPEG or PNG first."). B: turn them into a PNG in the browser and set its DPI; the file gets bigger and loses its camera data.
- Q4. One file or many. A: one at a time. B: several at once, downloaded as a zip.
- Q5. A file that already says the chosen DPI. A: a line, "This file already says 300 DPI.", with the download still on. B: the download is off.
- Q6. The new file's name. A: the old name plus the DPI, photo-300dpi.jpg, so it never replaces the original. B: the same name.
- Q7. How the widget answers "increase". A: one line under the before and after, "Same pixels, so the photo is no sharper. It only prints smaller at this DPI.", with a link to the DPI checker. The line fits the change: at a lower DPI it says the print gets bigger. B: the line sits only in the copy below.
- Q8. More pixels. A: not on this page; the copy says what helps instead. B: an "Enlarge to fit" option that adds pixels in the browser, with a warning that it adds no detail.
- Q9. The page's address. A: a chosen DPI other than 300 lives in the query (?dpi=150), written with `replaceState`; the file is never in the address. B: no query.
