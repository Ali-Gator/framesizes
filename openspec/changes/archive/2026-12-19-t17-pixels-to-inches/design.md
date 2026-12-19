# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/pixels.ts`):
  - `printSize(px, dpi, unit)` gives unrounded lengths and refuses pixels that are not whole and at least 1, and a DPI that is not positive;
  - `pixelsOf(size, dpi, unit)` gives whole pixels through `pixelSize`, and refuses a side that rounds to 0;
  - `writeLength` and `writeConverted` write to the hundredth, with "under 0.01" below 0.005;
  - `readPixels(text)` gives `{ px, grouped }` or an error kind (`empty`, `under1`, `notNumber`, `notWhole` with `below` and `above`);
  - `DPI_PRESETS` (72, 96 `desktopOnly`, 150, 300, each with its use and no full stop), `DEFAULT_DPI` 300, `DPI_CHECK` (date `2026-12-18`) and `PIXEL_CHART` (twelve lengths).
- `readLength` (`units.ts`) reads typed lengths with fractions and a decimal comma, as F5's fields do. `CM_PER_INCH` converts.
- PH2 (`components/art-prints/`, `app/art-print-sizes/`) is the sibling pattern: a pure `state.ts` reducer, a pure words module `copy.ts`, a pure `query.ts` with `useSearch()` and `replaceSearch()` from `lib/url-state.ts`, `page.tsx` with `SizeTable selectable={false}`, `FAQ`, `RelatedTools`, `UpdatedLine`, `IfLive`, `PageLink`, `opengraph-image.tsx` with `ogFonts`, and a container query at 48 rem of widget width.
- F5 (`components/frame-mat/`): field markup with `aria-invalid`, `aria-describedby` and the error line style. Its Reverse button is the model for Swap with an error.
- G3 (`components/hanging-height/`): a widget whose fields follow `useUnit()`, the header's unit as React state.
- The approved canvas, as served (`1797620044-4566`): Widget is the converter in every state (boards S1–S4 set its props), Main and Phone390 the page, `q1.css` the styles. Widget's script holds a reference engine; the page uses the size engine instead.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the size engine; every sentence the widget builds comes from one pure, unit-tested module.
- The opening state (1800 × 600 px at 300 DPI) is in the server HTML in both units, so the first screen needs no script.
- Swap never drifts by a pixel.
- Going live changes other pages only where they already wait for Q1 (`IfLive`, `RelatedTools`).

**Non-Goals:**

- New engine rules. The only engine change is BL-209's rounding fix (decision 8).
- An upload, a verdict, eighths, an in/cm toggle inside the widget, a Convert button (canvas Q6 B, Q4 B, Q7 B, Q9 B).
- Reading the viewport in script. The 96 chip is hidden with CSS alone (decision 1).

## Decisions

### 1. State: a pure reducer in `components/pixels-inches/state.ts`

```ts
type Dir = "px" | "len";
interface Side {
  text: string; // as typed or as written by a swap, a unit change or a load
  unit: Unit; // the unit the text is in (length direction only)
  exact: number | null; // exact inches carried by a swap or a load; null once edited
}
interface State {
  dir: Dir;
  w: Side;
  h: Side;
  preset: number | null; // a pressed chip: 72, 96, 150 or 300
  other: string; // the Other DPI field
}
type Action =
  | { type: "field"; side: "w" | "h"; text: string; unit: Unit } // sets unit, drops exact
  | { type: "preset"; dpi: number } // empties other
  | { type: "other"; text: string } // releases preset
  | { type: "swap"; unit: Unit }
  | { type: "clear" } // empties both sides, keeps dir and DPI
  | { type: "load"; state: State };
```

- `INITIAL`: `px`, sides `"1800"` and `"600"`, preset 300, other `""`.
- `read(state, unit)` derives everything the widget shows. It returns the DPI (or its error), each side (or its error, or the `grouped` hint), and the result when all three are valid.
  - Pixel sides go through `readPixels`.
  - Length sides use `exact` when set. Otherwise they use `readLength(text)` in the side's unit, divided by `CM_PER_INCH` for cm.
  - Both sides empty is the cleared state, with no errors.
- **A side typed in the other unit** (the canvas's rule, Q7 A). When `side.unit` differs from the header's unit and the side reads as a length above 0, the widget shows it converted: the text is the field form (below) of the exact inches in the header's unit, and the exact value is kept. So 8 in shows as 20.32 in cm, and switching back shows 8 again, since the stored text never changed.
- **The field form of a length** is `writeLength` without the unit (`3.33`, `6`). The exception is a length under 0.005, which writes two significant digits (`0.0033`), so a field never holds "under 0.01".
- **The DPI.** A preset is used as is. Otherwise `other` is read by `readDpi`:
  - trimmed;
  - digits grouped in threes by commas (`1,200`) read as thousands;
  - else digits with an optional `.` or `,` decimal part (`299,7`);
  - anything else (empty, letters, a minus) is an error;
  - zero is "Enter a DPI above 0.".
    The canvas's regex took `1,200` as 1.2. Scanners do write 1200, so the thousands reading wins, as `readPixels` does for pixels.
- **A pressed chip** is the one equal to the DPI, picked or typed. A typed 150 presses "150", as the canvas draws it. The 96 chip is in the DOM at every width and hidden below 48 rem by the container query. So `?dpi=96` loads as Other "96", which presses the 96 chip on a desktop and shows in Other on a phone, from one server-rendered DOM with no `matchMedia`. A visitor who presses the 96 chip on a desktop and then narrows the window sees no chip pressed and an empty Other; the use line and the result still say 96 DPI. That is an edge case only a resize reaches, so it is accepted.
- **Swap.**
  - From `px` with a result: `len`, each side's text the field form of its exact inches in the header's unit, `unit` the header's, and `exact` the inches.
  - From `len` with a result: `px`, each side the whole pixels, `exact` null.
  - Otherwise: flip `dir`, keep the texts and drop `exact`.
- Alternative: keep only parsed numbers. Rejected: the field must show what was typed ("1,920", "8 1/2"), and an error must follow the text.

### 2. Words: a pure `components/pixels-inches/copy.ts`

Every string the widget builds, in both units where a length appears, so the markup can wrap each pair in `U`:

- **Title**: "Pixels to inches" / "Pixels to centimetres" / "Inches to pixels" / "Centimetres to pixels".
- **Swap's accessible name**: "Swap: convert inches to pixels" (from `px`) or "Swap: convert pixels to inches" (from `len`), with "centimetres" in cm. An `aria-label` cannot hold both units, so it comes from `useUnit()`. The server HTML names inches, as the rest of the server HTML defaults to inches.
- **Result label**: "Print size at 300 DPI" / "Pixels at 300 DPI", dropping " at … DPI" while the DPI has an error. The DPI is written as typed, after reading (`299.7`, `1200`).
- **Result value**: `writeConverted(printSize(...))` per unit, or `1800 × 600 px`. A "tiny" flag per unit is set when either exact side, in that unit, is under 0.005. Each unit's span carries its own flag, so 1 px at 300 DPI is small in inches and normal in cm.
- **Sum**: in inches, "1800 ÷ 300 = 6 in · 600 ÷ 300 = 2 in"; in cm, "1800 ÷ 300 × 2.54 = 15.24 cm · …"; from lengths, "8 in × 300 = 2400 px · …" and "21 cm ÷ 2.54 × 300 = 2480 px · …". Lengths in the sum are written to the hundredth from the exact value.
- **Use line**: "300 DPI:" in bold, then the preset's use plus a full stop. A typed value equal to a preset's DPI (96 included) gets that preset's use; any other value gets "your own DPI. Any number above 0 works." There is no line while the DPI has an error.
- **Errors and hints**, the engine change's "Page decisions from the canvas" verbatim:
  - pixels: "Enter the width in pixels." (`empty`), "Use a whole number of pixels, like 1920." (`notNumber`), "Enter a width of 1 px or more." (`under1`), "Pixels are whole numbers. Use 1200 or 1201." (`notWhole`), and the hint "Read as 1920 px.";
  - lengths: "Enter the width in inches." / "… in centimetres.", "Use a number, like 8 or 8 1/2." / "Use a number, like 20.3.", "Enter a width above 0 in." / "… 0 cm.";
  - DPI: "Pick a DPI or type one.", "Use a number, like 300.", "Enter a DPI above 0.".
- **Empty lines**: "Type a width and height in pixels to see the print size." / "Type a width and height in inches to see the pixels." for cleared fields; "The print size shows once the marked field is fixed." / "The pixels show once the marked field is fixed." for an error.
- **Page numbers**, used by `page.tsx`: the chart rows (`PIXEL_CHART` × 72, 150, 300 through `printSize` and `writeLength`); the four inches-to-pixels examples (`pixelsOf` at 300, 150, 72; A4 at 300 only); and the answer's, the printing section's and the questions' lengths. A data change then breaks a unit test, not the page.
- **Fixed copy**: the canvas's text with the proposal's source-line edit, run through the humanizer before commit (tasks).

### 3. The query: a pure `components/pixels-inches/query.ts`

- `writeQuery(state, unit)`:
  - `""` for the opening state and for cleared fields;
  - `undefined` while any field or the DPI has an error, so the address is left alone;
  - else `px=1920x1080&dpi=72`, or `in=` / `cm=` (the header's unit) with each exact length to at most 6 decimals, trailing zeros dropped (`in=3.333333x5`, `cm=8.466667x12.7`), and `&dpi=` with the DPI read.
- `readQuery(search)`:
  - `px` must give two sides that `readPixels` reads without error (a grouped comma is not accepted in the address);
  - `in` / `cm` must give two lengths above 0, loaded as `len` with that unit and `exact` set;
  - `dpi` must be a positive number: 72, 150 and 300 load as the preset, anything else (96 included) as Other text;
  - a missing `dpi` means 300;
  - anything else gives `INITIAL`.
    So `?cm=21x29.7` with the header in inches shows 8.27 × 11.69 in (decision 1's rule for a side in the other unit).
- The widget dispatches `load` only when the address, with its leading `?` dropped, differs from what its state writes, and never while that is `undefined`. Its own writes never come back as a `load`, so a typed "1,920" stays as typed after the address reads `?px=1920x1080`. A soft navigation or a reload is followed. Hydration renders `INITIAL`, then React applies the query, as F1, G4 and PH2 do.
- Clear writes no query, so a reload after Clear shows the opening state, not empty fields. The canvas's board s draws this.

### 4. The widget: `components/pixels-inches/pixels-inches.tsx`

- A client component: a `section` with `aria-labelledby` on its `h2`. It holds:
  - the title row (the `h2` and Swap with its icon);
  - the two labelled fields (`inputMode="numeric"` for pixels, `"decimal"` for lengths, a suffix "px", "in" or "cm", and F5's error and hint lines);
  - the DPI row: a `role="group"` labelled "DPI" with four `button aria-pressed` chips and the Other field (`aria-label="Other DPI"`), then the use line;
  - the result box (`aria-live="polite"`) with "Clear".
- The `h2`, result value, sum and suffix depend on the unit only in the length direction or through lengths. The server renders the `px` direction, so every length there is a `U` pair and the server HTML holds both units. After hydration, `useUnit()` sets the field texts in the length direction. Pairs stay `U` pairs, so a switch needs no re-render for them.
- The layout comes from `q1.css`, copied into `pixels-to-inches.css` under the page's class: the container query at 48 rem puts the result beside the inputs and shows the 96 chip; below, the result follows, and the chips and Other share one row.
- Alternative: two widget DOMs for phone and desktop. Rejected: duplicate ids and fields.

### 5. The page: `app/pixels-to-inches/page.tsx` and `pixels-to-inches.css`

- A server component:
  - `metadata` from `pageMetadata(livePage("Q1"))`;
  - `Breadcrumbs` and the `BreadcrumbList` from the shared trail (Home › Pixels to inches, since Q2 is not live);
  - `UpdatedLine`;
  - the answer and section copy, every length a `U` pair.
- **The formulas.** They stay in inches ("1920 ÷ 300 = 6.4 in"), as the canvas writes them: the formula is defined in inches, and the next sentence gives cm. The formula cards reuse F5's rule-card classes.
- **The chart.** `SizeTable selectable={false}`:
  - title "Pixels to inches calculator chart" and meta "Print length at 72, 150 and 300 DPI" (owner item 7);
  - columns Pixels, 72 DPI, 150 DPI, 300 DPI;
  - each cell a `U` pair.
    Four short columns fit 390 px, so no sticky column is needed. A scenario pins "no sideways scroll".
- **The inches-to-pixels list.** The canvas's `.q1-ex` rows; PH1 and P1 links through `PageLink`.
- **The printing section.** The three uses come from `DPI_PRESETS` with a full stop added. The DPI checker and Change DPI sentence sits in `IfLive` for Q2 and Q3; while neither is live, the sentence is left out. With one of them live, it names only that one. The source line takes the month from `DPI_CHECK.date`.
- **Five `FAQ` items**, the first open.
- **`RelatedTools current="Q1" outside={["F1", "P1", "PH1", "PH2"]}`**: Frames, Posters and Photo prints now. Q2 and Q3 join under Print quality as they go live, being in Q1's hub.

### 6. Open Graph image: `app/pixels-to-inches/opengraph-image.tsx`

PH2's layout: the `h1` in large type, the logo mark, and two nested outlines from one bottom-left corner at one scale. The outlines are 6 × 2 in, labelled "300 DPI · 6 × 2 in", and 25 × 8.33 in, labelled "72 DPI · 25 × 8.33 in", the lengths from the engine. 1200 × 630 with `ogFonts`, under 300 KB. Alt "1800 × 600 px printed at 300 DPI and at 72 DPI, compared at the same scale" (owner item 6).

### 7. Going live

`site-map.ts` sets Q1 `live: true` with the guide's title, `h1` and description, and `lastModified` set to the merge date. The footer group, the sitemap, `llms.txt`, P2's step 3 sentence and the Related tools of P2 and PH1 follow from the site map. `HUBS` keeps Q2 as Print quality's head, so the header and the breadcrumb wait for Q2 (owner item 3).

### 8. BL-209: `pixelSize` rounds at 12 significant digits

`pixelSize` becomes `Math.round(Number((size.w * dpi).toPrecision(12)))` per side, the rule `toHundredths` already uses. So 1.13 in at 150 DPI is 170 px, as the requirement's "half up" says. Before the change, a script dumps every pixel value on P1's chart and scene sizes, P2's boards, PH1's prints and PH2's sizes at 300 DPI (and P1's 150 DPI scenario). After the change the dump must be identical. Q1's round trip (phase 1's 1 to 20,000 px test at five DPIs, in both units) must still pass.

- Alternative: leave BL-209 for a backlog batch. Rejected: Q1 is the first page where a visitor types the inches, so the misround becomes visible here.

### 9. Canvas readings

- The canvas's Widget computes with its own script. Its numbers match the engine's on every board, and the page uses the engine.
- The `h2` is the widget's title ("Pixels to inches"). The page's next `h2`s keep the canvas's keyword headings.
- Clear keeps the direction and the DPI (board s).
- With 96 a preset, a typed 96 gets the 96 use line. The canvas, drawn before 96 was added, shows "your own DPI" for it (board t).

## Risks / Trade-offs

- [The served canvas differs from the approved version in ways the boards do not show] → owner item 1. The three lines it adds are specced, and nothing is built from a board the owner has not seen.
- [The humanizer rewords a sentence a scenario quotes] → the scenario and its tests change in the same task; a change of meaning goes to the owner.
- [A visitor reads "under 0.01 in" as zero] → it is set smaller and says "under"; the sum line under it shows the division.
- [The BL-209 fix moves a pixel on a live page] → the before/after dump in task 2.1 blocks it.
- [Test edits beyond the approved list] → any other test that fails when Q1 goes live goes to the owner first.

## Migration Plan

None. Q1 goes live in the PR that adds it; `/pixels-to-inches` has never served a page, so there is no redirect.
