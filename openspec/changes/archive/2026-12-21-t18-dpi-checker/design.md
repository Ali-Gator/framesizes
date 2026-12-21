# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/dpi.ts`):
  - `printDpi(pixels, print, unit?)` gives the print turned to the image, the unrounded DPI, the cut share and the verdict, or nothing for bad input;
  - `writeDpi` writes "274 DPI", rounded down;
  - `VERDICTS` holds the three ids, edges and words, and `VERDICT_CHECK` the check record (dated 2026-12-21);
  - `DPI_SIZES` holds the 18 sizes by id, upright;
  - `largestSharp(pixels, unit)` gives the largest `close` and `far` sizes and the uncropped size at 300 and 150 DPI;
  - `storedDpi(bytes)` reads JFIF, EXIF and pHYs densities, or gives nothing.
- From earlier phases: `pixelSize` (P1) for the pixels a size needs, `printSize` and `writeConverted` (Q1), `readPixels` (Q1) for pixel fields, and `readLength` with `CM_PER_INCH` (`units.ts`) for length fields.
- PH1 (`components/photo-prints/`) is the closest sibling:
  - `useImageFile` (`components/ui/use-image-file.ts`, shared with F7) reads a picked file's pixel size on the device. The newest pick wins.
  - `SAMPLE` points to `/photo-print-sizes/sample.svg` at 4032 × 3024 px.
  - It has the drop box, the phone's "Choose a photo" button, the notes, the group rows in `SizeTable`, and "Use the sample again".
- Q1 (`components/pixels-inches/`) gives the pixel fields, F5-style errors, the `Side` shape for a length typed in one unit and shown in another, and the query pattern (`useSearch`, `replaceSearch` from `lib/url-state.ts`; load only when the address differs from what the state writes).
- `globals.css` already holds the badge tokens: `--good`, `--fair`, `--poor` and their `-soft` tints. No `QualityBadge` component exists in `apps/web` yet.
- The approved canvas (`1797774687-76b6`): Widget draws every widget state (boards a–t set its props), Main and Phone390 draw the page, and `q2.css` holds the styles. Widget's script holds a reference engine; the page uses the size engine instead.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the size engine. Every sentence the widget builds comes from one pure, unit-tested module.
- The opening state (the sample, its summary and its 18-row table) is in the server HTML in both units, so the first screen needs no script.
- The stored-DPI line always belongs to the image shown.
- One widget DOM serves desktop and phone.
- Going live changes other pages only where they already wait for Q2 (`IfLive`, `RelatedTools`, the header, the breadcrumb).

**Non-Goals:**

- Engine changes. Phase 1 holds every rule the page needs.
- A crop the visitor moves, a DPI written into a file, edges that fall with print size.
- Changing `useImageFile` for F7 and PH1 (decision 2).

## Decisions

### 1. State: a pure reducer in `components/dpi-checker/state.ts`

```ts
type Stored = { x: number; y: number } | "none" | null; // null: not a JPEG or PNG, no line
type Source =
  | { kind: "sample" }
  | { kind: "file"; url: string; width: number; height: number; name: string; stored: Stored }
  | { kind: "typed" };
interface Side {
  text: string;
  unit: Unit;
  exact: number | null;
} // Q1's shape, inches
interface State {
  source: Source;
  pw: string;
  ph: string; // pixel fields
  printW: Side;
  printH: Side; // "Check a print size"
  note?: "opened" | "replaced" | "back" | "notimg" | "decode";
  reading?: { mb: number | null }; // whole MB for a file of 1 MB or more
}
type Action =
  | { type: "reading"; bytes: number }
  | { type: "loaded"; file: Omit<Extract<Source, { kind: "file" }>, "kind"> }
  | { type: "failed"; kind: "notimg" | "decode" }
  | { type: "sample" } // "Use the sample again"
  | { type: "pixel"; side: "w" | "h"; text: string } // typing in a pixel field
  | { type: "clearPixels" }
  | { type: "print"; side: "w" | "h"; text: string; unit: Unit }
  | { type: "clearPrint" }
  | { type: "load"; state: State };
```

- `INITIAL`: the sample, empty fields, no note.
- **`pixel`** while the source is not typed: the source becomes typed, the typed field takes the text, and the other field takes the shown image's other side. So typing 5 in Width over the sample leaves Height at 3024.
- **`loaded`** empties both pixel fields. The note is `opened` when the sample was shown before, else `replaced`. The print sides stay.
- **`failed`** keeps the source and sets the note. The widget adds "The last image stays." to the line.
- **`sample`** and **`clearPixels`** bring back the sample with no note: `sample` sets `back`, `clearPixels` clears the note.
- `read(state, unit)` derives everything the widget shows:
  - the image's pixels, or the pixel fields' errors (through `readPixels`: kinds `empty`, `under1`, `notNumber`, `notWhole`, and the `grouped` hint);
  - the summary from `largestSharp`;
  - one `printDpi` per `DPI_SIZES` entry, each with `pixelSize(turned print, 300)`;
  - the typed print size, read by Q1's length rule: `exact` when set, else `readLength` in the side's unit, divided by `CM_PER_INCH` for cm. A side typed in the other unit shows converted, with its exact value kept.
- The turned print and the "landscape / upright" meta come from `printDpi`, so the table, the summary and PH1 agree on one image.
- Alternative: keep the canvas's flat props (`src`, `a`, `b`, `pw`, `ph`, `up`). Rejected: an uploaded file needs its URL, name and stored DPI together, and the source kinds keep impossible mixes out.

### 2. Reading the file and its header, newest pick wins

`dpi-checker.tsx` wraps `useImageFile`. It does not change it.

- `pick(file)` bumps a local ticket, keeps the `File` in a ref, dispatches `reading` with `file.size`, then calls the hook's `pick`.
- When the hook calls `loaded`, the wrapper reads `file.slice(0, 256 * 1024).arrayBuffer()` from the ref. The hook calls `loaded` only for its newest pick, so that is the same file.
- After the read, the wrapper checks its ticket again. If a newer pick started meanwhile, it revokes this URL and drops the result. Otherwise it dispatches `loaded` with the stored value.
- **The stored value.**
  - The first bytes say JPEG (`FF D8`) or PNG (the 8-byte signature): `storedDpi(bytes) ?? "none"`.
  - Any other format: `null`, which shows no line. HEIC and WebP can carry a density the reader does not look for, so "stores no DPI" would be false for them.
- 256 KiB holds an EXIF APP1 segment (64 KiB at most) and a PNG's pHYs, both of which come before the image data (engine design decision 7). The canvas prototype read 64 KiB and parsed only JFIF and pHYs. The build reads 256 KiB and uses the engine's reader, EXIF included.
- The bytes are read with `Blob.slice` and `arrayBuffer`, so nothing leaves the device, as on PH1.
- Alternative: add a header read to `useImageFile`. Rejected: F7 and PH1 need no bytes, and that hook backs both pages' upload scenarios.

### 3. Words: a pure `components/dpi-checker/copy.ts`

Every string the widget builds, with both units where a length appears, so the markup wraps each pair in `U`:

- **The file row.**
  - The sample: "Sample photo"; "4032 × 3024 px, the size of a phone photo", with the tail in a span shown from 48 rem.
  - A file: "Your image · {name}" and "{w} × {h} px".
  - Typed pixels: "Typed size" and "{w} × {h} px", or "Type a width and a height" while a pixel field is in error.
- **The noun.** "photo" for the sample, "image" for a file or typed pixels. It is used in "Largest print sizes for this …", "Uncropped, the whole … is …" and the table meta ("Prints turned landscape, like the …" / "Prints upright, like the …").
- **The stored line.**
  - Equal sides: "The file says 72 DPI. That number does not change the print; the pixels do."
  - Unequal sides: "The file says 300 × 150 DPI. …"
  - `"none"`: "The file stores no DPI. That changes nothing: the pixels set the print."
  - `null`: nothing.
- **The notes.**
  - `opened`: "Your photo is in. Every size shows its DPI."
  - `replaced`: "New photo. Every size shows its new DPI."
  - `back`: "The sample photo is back."
  - `notimg`: "This file is not an image. Choose a JPEG or a PNG."
  - `decode`: "Your browser cannot open this file. Try a JPEG or a PNG."
  - Reading: "Opening your photo…", plus " (24 MB)" when `mb` is set. `mb` is `Math.round(bytes / 1e6)` for a file of 1,000,000 bytes or more.
- **The summary cards.**
  - A reached card: "Up to {name}" and `writeDpi`.
  - The close card with no size: "No size on the list. The smallest, a wallet print, is {n} DPI." (the first listed size).
  - The far card with no size: "No size on the list."
  - The whole line: `writeConverted(at300 | at150)` in each unit.
- **Size names.** "Wallet" for `wallet`; every other id as written (`8x10`, `8.5x11`, `A4`). The group names "Photo prints", "Large prints and posters", "Square prints" and "A sizes" each take an id list, which a test pins against `DPI_SIZES`.
- **Table cells.**
  - The print size: `writeConverted` of the turned print.
  - The DPI: `writeDpi` without " DPI" on desktop, with it on a phone.
  - The badge word: from `VERDICTS`.
  - The needs: "{w} × {h}" on desktop, "{w} × {h} px" on a phone.
  - The tags "Largest sharp up close" and "Largest from a few feet away" go on the rows `largestSharp` names.
  - "Your size" marks the typed row.
- **The typed print size.**
  - The readout: "Your {w} × {h} {unit} print", the DPI, the badge and "Needs {w} × {h} px at 300 DPI".
  - The empty lines: "Type a print size, like 10 × 11, to see its DPI.", "Type the other side too." and "The DPI shows once the marked field is fixed.".
  - The errors:
    - not a number: "Use a number, like 10 or 8 1/2." (inches) or "Use a number, like 25.4." (cm);
    - zero or less: "Enter a width above 0 in." or "… 0 cm.".
  - The placeholders: 10 and 11, or 25.4 and 27.94.
- **The pixel errors and hint** use Q1's words. The summary's error line reads "The sizes show once the marked field is fixed."
- **The page numbers** come from the engine, so a data change breaks a unit test, not the page:
  - the answer's 378 and 189 DPI;
  - the formula's 3780 px and 6.25% (from `photoCrop` of 8x10);
  - the 300 DPI list (`pixelSize` at 300 and 150);
  - the resolution table (`largestSharp` of five files);
  - the questions' numbers (302, 378, 1050 × 1500);
  - the verdict cards' edges (`VERDICTS`: "300 DPI and up", "150 to 299 DPI", "Under 150 DPI");
  - the source line's month (`VERDICT_CHECK.date`).
- **Fixed copy**: the canvas's text, run through the humanizer before commit (tasks).

### 4. The query: a pure `components/dpi-checker/query.ts`

- `writeQuery(state, unit)`:
  - `""` with no typed pixels and no typed print size;
  - `undefined` while a pixel field or a print field is in error, or a print size has one side only, so the address is left alone (the recorded canvas rule, "an error keeps the last valid address"; the canvas's code dropped `print=` instead);
  - else `px=1200x1800` while typed pixels are shown, and `print=10x11` while a print size is valid. The print sides are written in the header's unit, with `cm` after them in cm, to at most 6 decimals with trailing zeros dropped (Q1's rule).
- `readQuery(search)` reads each key alone:
  - `px` must give two sides that `readPixels` reads with no error and no grouping;
  - `print` must match `<num>x<num>` or `<num>x<num>cm` with both above 0, loaded with that unit and `exact` set.
    A key it cannot read is dropped and the other one kept. A loaded `px` makes the source typed.
- The widget dispatches `load` only when the address, with its `?` dropped, differs from what its state writes, and never while that is `undefined` (Q1's rule). A pick changes the source, so `px` leaves the address on the next write. The file is never written. A reload or a return with the back button opens on the sample plus whatever the query holds.

### 5. The widget: `components/dpi-checker/dpi-checker.tsx`, one DOM

- A client component: a `section` with `aria-label="DPI checker"`, styled from the canvas's `q2.css`, copied into `app/dpi-checker/dpi-checker.css` under the page's class.
- **Layout by container query at 48 rem of widget width**, with grid areas:
  - from 48 rem: the upload box and the file row side by side, then the pixel block, the summary, the table and the typed size;
  - below 48 rem, the order is button, file row, summary, pixel block, table, typed size. The pixel block moves with CSS grid `order`. The summary holds no focusable control, so the tab order still makes sense.
- **The upload box** follows PH1's markup:
  - from 48 rem, the drop target with its icon, "Drop an image here", the privacy line and the "Choose a photo" button;
  - below 48 rem, the drop chrome hides and the button spans the widget, with the privacy line under it.
  - A hidden `input type=file accept="image/*"`.
- **The pixel block's Clear** reads "Clear", with " the pixel size" in a span shown below 48 rem.
- **The table** is `SizeTable selectable={false}`, with five columns:
  - Size, Print size, DPI, Print quality and Needs at 300 DPI.
  - Below 48 rem, CSS hides the Print size, DPI and Needs columns (`display: none` on their `col`, `th` and `td`, so they leave the accessibility tree).
  - The Size cell then shows its phone-only line, the pixels needed, and the Print quality cell shows its phone-only bold DPI above the badge. Each copy is `display: none` at the other width, so each width exposes one copy.
  - The header labels hold both texts the same way ("Size" / "Size, px at 300 DPI", "Print quality" / "DPI, quality").
  - Group rows take PH1's `ph-grp` label. The "Your size" row comes first, with a highlight class.
- **The summary and notes** sit in `aria-live="polite"` regions. The typed size's readout has its own.
- **`QualityBadge`** (`components/ui/quality-badge.tsx`) takes `level: "good" | "fair" | "poor"` and its word. It draws the design system's icon, word and tint from the badge tokens. The engine's `close`, `far` and `soft` map to good, fair and poor.
- The thumbnail is an `img` with `alt=""`: the sample's SVG, the file's object URL, or a "px" box for typed pixels.
- Alternative: two DOMs, one for each layout, as the canvas's boards draw them. Rejected: duplicate ids, duplicate fields and duplicate live regions (Q1's design rejected the same).

### 6. The page: `app/dpi-checker/page.tsx` and `dpi-checker.css`

- A server component:
  - `metadata` from `pageMetadata(livePage("Q2"))`;
  - `Breadcrumbs` and the `BreadcrumbList` from the shared trail (Home › DPI checker, since Q2 is the hub head);
  - `UpdatedLine`;
  - every length a `U` pair.
- **The source line** sits right after the widget, in P1's source-line style, with the month from `VERDICT_CHECK.date`.
- **"How to check DPI"**:
  - an ordered list of steps;
  - three verdict cards with `QualityBadge`;
  - the formula card in F5's rule-card classes (as Q1);
  - the crop paragraph with `PageLink id="PH1"`.
- **"How to find the DPI of an image"**: three paragraphs. The Change DPI sentence sits in `IfLive page="Q3"`, so it is left out while Q3 is not live.
- **"300 DPI: why labs ask for it"**: Q1's `.q1-ex` rows, with sizes as `U` pairs, and `PageLink` to P1 and Q1.
- **"Photo resolution for printing"**: `SizeTable selectable={false}`, title "Largest sharp print by file", meta "Largest size on the list, by area", four short columns.
  - `SizeTable` takes a title or a caption. The keyword already heads the section as its `h2`, so the title stays the canvas's and the canvas's long caption is dropped (Q1 did the same).
  - Two paragraphs follow.
- **Five `FAQ` items**, the first open.
- **`RelatedTools current="Q2" outside={["P1", "PH1", "PH2"]}`**: Posters, Photo prints, then Print quality (Q1; Q3 once live, being in Q2's hub).
- The canvas's mock header and footer are replaced by the real ones.

### 7. Open Graph image: `app/dpi-checker/opengraph-image.tsx`

Q1's layout: the `h1` in large type, the logo mark, and three nested print outlines from one bottom-left corner at one scale. The outlines are 8x10, 16x20 and 24x36, turned landscape like a 4:3 photo. Each is labelled with its DPI and word ("378 DPI · Sharp up close", "189 DPI · Sharp from a few feet away", "112 DPI · May look soft") and stroked in its badge colour. The numbers come from `printDpi`. The image is 1200 × 630, uses `ogFonts`, and stays under 300 KB. Alt: "A 4032 × 3024 px photo at 8x10, 16x20 and 24x36: 378, 189 and 112 DPI" (owner item 2).

### 8. Going live

`site-map.ts` sets Q2 `live: true` with the guide's title, `h1` and description, and `lastModified` set to the merge date. The rest follows from the site map:

- the header's fifth hub link (decision 10);
- the footer group, the sitemap and `llms.txt`;
- the `IfLive` sentences on P1, PH1, PH2, F7 and Q1;
- the Related tools cards on P1, F3, PH1, PH2 and Q1;
- Q1's three-crumb trail and its current hub.

`seo.test.ts`'s "leaves out a hub head that is not live" reads the real site map, where Q2 is about to go live. It keeps testing the rule with a made-up page in the Canvas hub: `{ ...page("Q1"), id: "T", path: "/t", hub: "canvas" }`, whose head C1 is not live, gives two crumbs. A new case asserts Q1's three crumbs.

### 9. Canvas readings

- **Numbers.** The canvas's Widget computes with its own script. Its numbers match the engine's on every board, and the page uses the engine.
- **The upload's noun.** The canvas's code calls any real upload "Your image" with the noun "image"; its demo boards say "photo" for JPEGs. The page takes the code's rule (owner item 4). The notes keep the canvas's words.
- **Typed pixels.** The pixel fields fill the other side on the first keystroke, and Clear brings back the sample, not an earlier upload (board h's note).
- **Two copies of one control.** Where the canvas draws two variants of one element (the drop box and the button, two table layouts, "Clear" and "Clear the pixel size"), the page renders one element and lets CSS pick (decision 5).
- **The address on an error.** The canvas's code dropped `print=` on a print-field error. The approved note says an error keeps the last valid address. The page keeps it (decision 4).

### 10. The header's links join the logo's row from 1024 px

Measured on the live site with a cloned fifth link (proposal). From 900 px the nav shares the row with the logo, the unit switch and, on X1 and its 27 translations, the language button. There five links need 495 to 499 px but get 399 to 408 at 900 px and 459 to 468 at 960. The nav is `overflow-x-auto`, so the last link, X1's current hub, slides out of view while the page does not scroll. From 1024 px they get 523 to 532 px and fit.

`hub-nav.tsx` moves its `min-[900px]:` classes (row order, `flex-1`, `basis-auto`, gap, padding, pill shape) to `min-[1024px]:`. From 600 to 1023 px the links keep their own full-width row, as they already do from 600 to 899.

- Alternative: tighter link padding from 900 px. Rejected: `px-3` to `px-2` saves 40 px, and 91 are missing.
- Alternative: a globe-only language button from 900 to 1023 px, as on phones. Rejected: it fixes only the translated pages. An English X1 at 900 px still misses 91 px, because its language button shows "English".
- Alternative: the row breakpoint only on pages with the language button. Rejected: two header layouts at one width for one button.

## Risks / Trade-offs

- [A visitor reads the stored "72 DPI" as a bad file] → the line says that number does not change the print, and the table beside it gives the real DPI.
- [The stored line goes with the wrong file after quick repicks] → decision 2's ticket. A DOM test picks twice with the first read still running.
- [HEIC or WebP carries a density the reader skips] → no line for formats other than JPEG and PNG, never a false "stores no DPI".
- [A fifth header link scrolls out of the nav] → decision 10. The PH1 scenario at 600 and the new shell test at 900, 960 and 1024 on X1 and `/de/…` pin it in CI.
- [Between 900 and 1023 px every page's header grows from one row to two] → the same two-row header pages already show from 600 to 899 px. It adds about 44 px above the `h1` at those widths only.
- [The phone table drops columns with CSS and a screen reader hears both copies] → each copy is `display: none` at the other width. The accessibility check runs at 390 and 1280.
- [The humanizer rewords a sentence a scenario quotes] → the scenario and its tests change in the same task. A change of meaning goes to the owner.
- [Test edits beyond the approved list] → any other test that fails when Q2 goes live goes to the owner first.

## Migration Plan

None. Q2 goes live in the PR that adds it. `/dpi-checker` has never served a page, so there is no redirect. Rollback is reverting the PR, which also takes the header's fifth link away.
