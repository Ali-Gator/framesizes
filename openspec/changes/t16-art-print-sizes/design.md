# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/art-prints.ts`): `ART_GROUPS` (eight groups with label and use), `ART_PRINTS` (32 upright sizes, list order), `ART_CHECK` (date `2026-12-15`), `ART_LONGEST` (10), `artFits(art)` (`fit` and `close` smallest first, `closest` least cut first, prints turned to the artwork, `undefined` for an unusable artwork), `ratioName(art)`, and `artFrames(print)` (`own`, `matted` from `posterFrames`, `customFrame`). Pixels from `pixelSize(size, 300)`; A-series inches from `oneDecimal`; cm from `toCm`; eighths from `inEighths`; the cut from `cutOf`.
- The phase 1 dump of every board state (2026-12-15) matches the canvas's numbers, so the canvas's copy can be built from the engine with no number typed by hand.
- PH1 (`components/photo-prints/`, `app/photo-print-sizes/`): the sibling page pattern: a pure `state.ts`, a pure words module `copy.ts`, `page.tsx` with `SizeTable selectable={false}` and group rows styled by `tr:has(...)`, the sticky Size column on a phone, the source line, `FAQ`, `RelatedTools`, `UpdatedLine`, `opengraph-image.tsx`, and a container query at 768 px of widget width.
- F5 (`components/frame-mat/`): field markup with `aria-invalid`, `aria-describedby` and the error line style. F6 (`components/poster-frames/answer.ts`): border pairs and the pre-cut badge words.
- G4 (`components/gallery-guide/picks.ts`, `lib/url-state.ts`): `useSearch()` and `replaceSearch()` for state in the query with `replaceState`.
- Shared UI: `SizeTable`, `SizeCompare` (takes `value`, `onSelect` and a `name` prefix), `FAQ`, `Breadcrumbs`, `U`, `RelatedTools`, `IfLive`, `PageLink`, `ogFonts`.
- The approved canvas: Widget is the widget in every state (S1–S3 and Desk set its props), Frames the open panel, Main and Phone390 the page, `ph2.css` the styles.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the engine; every sentence the widget builds comes from one pure, unit-tested module.
- The default state (2:3, nothing open) is in the server HTML, so the first screen needs no script.
- Going live changes other pages only where they already wait for PH2 (`IfLive`, `RelatedTools`).

**Non-Goals:**

- Engine rules. Phase 1 covers every number.
- A file upload, a quality verdict, panoramic sizes, an orientation switch (canvas Q2 C, Q8 B, Q1 C, Q9 B).
- Keeping typed pixels in the query: the query keeps the shape, so a reload shows its lowest terms, not 3000 × 4500.

## Decisions

### 1. State: a pure reducer in `components/art-prints/state.ts`

```ts
type ChipId = "2:3" | "3:4" | "4:5" | "11:14" | "5:7" | "A" | "1:1";
interface State {
  w: string; // the fields as typed; both "" is the default
  h: string;
  open: string | null; // an ArtPrint id
}
type Action =
  | { type: "chip"; id: ChipId } // fills w and h with the chip's numbers, closes
  | { type: "field"; side: "w" | "h"; text: string } // closes
  | { type: "clear" }
  | { type: "toggle"; id: string } // a row
  | { type: "open"; id: string } // the drawing
  | { type: "load"; state: State }; // from the query
```

- `CHIPS`: `2:3` 2 × 3, `3:4`, `4:5`, `11:14`, `5:7`, `A` 210 × 297 ("A sizes", sub "A5–A1"), `1:1`; the sub of the others is the count of `ART_PRINTS` in that group ("6 sizes").
- `read(state)` derives the rest: both fields empty → the 2:3 chip's sides; else each side through `readSide`, then the long-thin check against `ART_LONGEST`. It returns `{ art, chip }` or `{ errors }`. The pressed chip is the one whose numbers equal the fields (or 2:3 when both are empty); no chip is stored.
- `readSide(text)`: trimmed; `^\d{1,3}(,\d{3})+(\.\d+)?$` drops its commas (thousands); `^\d*\.?\d+$` reads as is; a leading minus with a number is "above 0"; anything else is "Enter a number, like 3000 or 8.5.". So "3,000" is 3000 and "8,5" is an error, never 85 or 8.5. `readLength` is not used: it reads a comma as a decimal point, against the canvas's "a thousands comma is allowed".
- Errors: an empty side while the other has text "Enter a width." / "Enter a height."; zero or less "Enter a height above 0."; past 10:1, "Too long and thin: keep the long side within 10 times the short side." on the longer side.
- An open id that is not listed for the current shape reads as closed.
- Alternative: keep the parsed numbers in state. Rejected: the field must show what was typed ("3,000"), and the error must follow the text.

### 2. Words: a pure `components/art-prints/copy.ts`

Every string the widget, the chart, the shape sections, the cut section and the questions show, built from the engine:

- **Sizes**: a size of whole or half inches as `8 × 12 in` / `8.5 × 11 in`; an A size as `oneDecimal` inches (`8.3 × 11.7 in`); cm by `toCm` (`20.3 × 30.5 cm`, `21 × 29.7 cm`); both through `U`. The row writes the turned size; the name stays the upright id.
- **Pixels**: `pixelSize(turned, 300)` as `2400 × 3600 px` (the chart drops "px", as the canvas does).
- **Cut**: one decimal, kept trailing zero, `(Math.round(cut * 1000 + 1e-9) / 10).toFixed(1)` ("1.0%", "13.1%"). A fitting row shows its cut only when that rounds to 0.1% or more (A5 "cuts 0.3%", A1 "cuts 0.1%", A4 none); close and least-cut rows always do. A turned row starts its sub line with "landscape".
- **Shape line**: `ratioName(art)`; "Square" when the sides are equal, "Landscape: sizes turn to match" when wider, else "Portrait"; "N sizes fit without cropping" / "1 size fits without cropping" / "No standard size fits". The phone line reads "Portrait artwork, upright sizes." / "Landscape artwork: sizes turn to match." / "Square artwork, upright sizes." before the usage hint.
- **Own frame**: `${print.id} frame` when `artFrames(print).own` is not null ("12x18 frame" for a turned 12x18, "A4 frame"), never `own.id`; else "No ready-made frame". The chart's column uses the same words; the canvas's Main writes a US size there without "frame" ("4x6") while its widget rows and A rows say "frame" (proposal owner item 6).
- **Frames with a mat**: each `MattedFrame` named upright (short side × long side of `frame`, "11x14" for a turned 14x11); its border from `side` and `top` (already in the print's orientation): equal within 1⁄16 in → "2¼ in all round", else "1¾ in at the sides, 1¼ in at the top and bottom"; inches by `inEighths`, cm by `toCm`. `preCut` → "Pre-cut mat" with "Sold with a mat cut for this size.", unless `print` differs from the size: then "Mat cut for 8x12: it overlaps the A4 by under ⅛ in at the top and bottom." (the axis with the smaller overlap, overlap = (size − (mat print − 2 × `MAT_OVERLAP`)) ÷ 2, "under ⅛ in" / "under 3 mm" below ⅛ in, else the overlap written as a length). Otherwise "Mat cut to order". A4 in 11x17 is the only such case today.
- **Custom frame**: "No ready-made frame takes it with a mat." then "A 2 in mat needs a 27.5 × 33.5 in frame, made to order." (`oneDecimal`) or "A 5.1 cm mat needs a 69.9 × 85.1 cm frame, made to order." (`toCm`), from `customFrame`.
- **Chart rows**: `ART_PRINTS` with a group row before each group: `${label} · ${use}` with the use's first letter lowered ("2:3 · camera photos and most printable art").
- **Shape cards, cut facts and questions**: sizes and pixels from the same helpers; the three cut facts, "16.7%" and "1%" from `cutOf`, and "7200 × 10800 px" from `pixelSize`, so a data change breaks a unit test, not the page.
- **Fixed copy**: the canvas's text with the proposal's one edit ("Many print shops…"), run through the humanizer before commit (tasks).

### 3. The query: a pure `components/art-prints/query.ts`

- `writeQuery(state)`: `""` for the default (both fields empty, nothing open); while `read` gives errors, `undefined` (leave the address alone); else `ratio=<terms>` plus `&size=<id>` when a listed size is open. Terms: when both sides have at most two decimals, scale by 100 and divide by their greatest common divisor (2 × 3 → `2:3`, 2480 × 3508 → `620:877`, 210 × 297 → `70:99`, 8.5 × 11 → `17:22`); else the sides as typed with trailing zeros dropped.
- `readQuery(search)`: `ratio` must be two positive numbers joined by `:` that pass `read`; one equal in lowest terms to a chip's numbers gives that chip's fields (`70:99` → 210 and 297), any other its two terms; `size` opens only if `artFits` lists it for that ratio. Anything else gives the default state.
- The widget reads the query with `useSearch()` and writes with `replaceSearch()`. It dispatches `load` only when the address, with its leading `?` dropped, differs from what the current state writes (`writeQuery(state)`, also without `?`), and never while that is `undefined` (an error). So its own writes never come back as a `load`: typed 6 × 8 stays 6 and 8 after the address reads `?ratio=3:4`, and typed 3000 × 4500 stays as typed after `?ratio=2:3`. A soft navigation or a reload with another query is followed. Hydration renders the default, then React applies the query, as F1 and G4 do.
- Alternative: write `ratioName` (`1:1.41`), as Q13 A drew it. Rejected pending the owner (proposal item 2): it is not the A-series shape, so a shared link changes the list.

### 4. The widget: `components/art-prints/art-prints.tsx` and `frames-panel.tsx`

- A client component, a `section` named "Art print sizes that fit your artwork": the `h2` "Your artwork’s shape", the chip group (seven `button aria-pressed`, PH1's chip markup, `flex-wrap` from 768 px, one `overflow-x: auto` row below), the two labelled fields (`inputMode="decimal"`, F5's error line, `aria-invalid` and `aria-describedby`), "Clear", the hint, the shape line (`aria-live="polite"`), then either the empty line or the lists and the drawing.
- Rows are `button aria-expanded` with name, sub line, size, pixels and frame; the open row is followed by `FramesPanel`. One DOM: the phone-only and desktop-only parts of the fits heading and the phone hint are `span`s shown or hidden by the container query (`display: none` also leaves them out of the accessible name).
- The drawing: `SizeCompare` with the listed sizes turned to the artwork, every size `major`, `value` the open id else the first, `onSelect` dispatching `open`, and a full accessible name from `copy.ts` ("Art print sizes that fit 2:3, drawn from one corner, 4x6 highlighted"). `SizeCompare` builds its name as prefix, then " from 4x6 to 24x36 inches", then the highlight, which reads wrong for A sizes ("from A5 to A1 inches"), so it gains an optional `label` that, when given, is the whole name; F1 and PH1 pass none and keep theirs. `compareLayout` nests any `w` × `h` from one corner, so turned sizes need no change; a DOM test pins the landscape drawing. Beside the lists from 768 px, under them below.
- Lengths through `U`, so the header's unit switches them with CSS and no hook.

### 5. The page: `app/art-print-sizes/page.tsx` and `art-print-sizes.css`

- A server component: `metadata` from `pageMetadata(livePage("PH2"))`, `Breadcrumbs` and `BreadcrumbList` (Home › Photo prints › Art print sizes, from the shared helper), `UpdatedLine`, the answer and section copy.
- The chart: `SizeTable selectable={false}` titled "Art print size chart", meta "Pixels at 300 DPI", five columns, group rows whose label is a `span` with the page's group class and empty cells, styled by `tr:has(...)` as PH1 does; the Size column `position: sticky; left: 0` on a phone. The rules are copied into `art-print-sizes.css` rather than moved out of PH1's CSS, so PH1 is untouched.
- The seven shape sections: paragraph and a size list (canvas `.ph2-sz`). The cut section: the rule, the three facts, the lip sentence with `U`, links through `PageLink` (F6, F5, PH1). The how-to: F5's numbered steps; step 3's last sentence in `IfLive page="Q2"`. Six `FAQ` items, the first open.
- `RelatedTools current="PH2" outside={["F5", "F6", "F7", "C1", "Q2"]}`: Frames (F5, F6, F7) and Photo prints (PH1) now; Canvas and Print quality as they go live.
- The source line: "Sizes from US art print sellers, checked December 2026.", the month from `ART_CHECK.date`.

### 6. Open Graph image: `app/art-print-sizes/opengraph-image.tsx`

PH1's layout: the `h1` in large type, 8x12 and 24x36 as nested outlines from one bottom-left corner at one scale with their shared diagonal and labels, the logo mark. 1200 × 630 with `ogFonts`, under 300 KB. Alt "8x12 and 24x36 art prints compared at the same scale".

### 7. Going live

`site-map.ts` sets PH2 `live: true` with the guide's title, `h1` and description and `lastModified` the merge date. The footer, sitemap, `llms.txt`, F7's `IfLive` sentence and the Related tools of F5 and PH1 follow from the site map.

### 8. Canvas readings

- Board n's address (`?ratio=2:3` after closing the default's open size) becomes no query: with empty fields and nothing open the state is the default, and the default has no query (board a). Picking the 2:3 chip fills the fields, so it writes `?ratio=2:3` (proposal owner item 7).
- The custom frame is written to one decimal ("27.5 × 33.5 in"), as the canvas draws it, while borders use eighths.
- Matted frames keep upright names on a landscape artwork, as the canvas draws them (Q9 A); F6 turns them.

## Risks / Trade-offs

- [The humanizer rewords a sentence a scenario quotes] → the scenario and its tests change in the same task; a change of meaning goes to the owner.
- [Errors show while the visitor is still typing the first side] → as board i draws it; the error sits under the empty field and the lists wait. If it reads as noisy in review, showing it on blur is a later backlog item.
- [A European visitor types "8,5"] → an error naming the right form, never a silent 85.
- [Float edges in fit and lowest terms] → the engine's thresholds and `hundredths` are pinned in phase 1; `query.ts` tests pin 620:877, 70:99, 17:22 and a three-decimal side.
- [A reload loses typed pixels] → it keeps the shape and the open size, which is all the list depends on.
- [Test edits beyond the approved list] → any other test that fails when PH2 goes live goes to the owner first.

## Migration Plan

None. PH2 goes live in the PR that adds it; `/art-print-sizes` has never served a page, so there is no redirect.
