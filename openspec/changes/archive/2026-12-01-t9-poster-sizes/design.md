# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/poster-sizes.ts`): `POSTER_CHART` (sixteen `ChartPoster`s, upright, US then A-series, each with `id`, `group`, `use`), `POSTER_CHECK` (date `2026-11-30` and sources), `pixelSize(size, dpi)`, `posterScene(posters, reference)` (one to three posters hung by `wallScene`'s rule, largest first, rects in inches from the centre line and above the floor) and `comparePosters(posters)` (smallest area first, `times` to one decimal, unrounded `wider` and `taller`). Formatting: `writeSize`, `toCm`, `toWholeCm`, `inEighths`, `feetAndInches`, `writeActual`.
- F6 (`components/poster-frames/`, `app/poster-frame-sizes/`): the closest sibling. Its pure `state.ts` reducer, its pure `answer.ts` for every sentence, its chips, its page and Open Graph image are the pattern.
- `components/ui/scale-preview.tsx`: the stage geometry (`STAGE`, 720 × 384 units, 3.5 units per inch, floor at 352) and the sofa, person and door silhouettes, private to the file today.
- Shared UI: `SizeTable` (`selectable={false}` for a plain table), `SegmentedControl`, `WidgetCard`, `FAQ`, `Breadcrumbs`, `U` (both units in the HTML), `ToolCard`; `RelatedTools`, `IfLive`, `PageLink`, `UpdatedLine`; `useUnit` and `useUnitSettled`; `ogFonts`.
- The approved canvas: the Compare component is the widget in every state, Wall is the drawing, Main and Phone390 are the page, Table is the chart.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the engine; every sentence the widget builds comes from one pure, unit-tested module.
- The default state is in the server HTML, so the first screen, the comparison line and the drawing need no script.
- Going live changes other pages only where they already wait for P1 (`IfLive`, `RelatedTools`'s `outside`).

**Non-Goals:**

- Engine changes. Phase 1 covers every number.
- Widget state in the URL. F6 keeps none; the canvas asks for none.
- A custom size field (Q6 A), frame advice (F6's job), poster board sizes (P2) and the DPI checker (Q2).

## Decisions

### 1. State: a pure reducer in `components/poster-sizes/state.ts`

```ts
interface State {
  picks: readonly string[]; // chart ids in pick order, 1 to 3
  landscape: boolean;
  reference: ReferenceId; // "sofa" | "person" | "door"
  note?: { kind: "replaced"; out: string; in: string } | { kind: "last"; id: string };
}
type Action =
  | { type: "tap"; id: string }
  | { type: "landscape"; on: boolean }
  | { type: "reference"; id: ReferenceId };
```

- `tap` adds, removes, replaces the oldest or keeps the last pick, as the spec's pick requirement says. Every action clears the note except the `tap` that sets one.
- Initial state: `["18x24", "24x36"]`, portrait, sofa. The server renders it.
- A selector turns the picks into sized posters: each `ChartPoster` from `POSTER_CHART`, turned (`{ ...p, w: p.h, h: p.w }`) when landscape. `posterScene` and `comparePosters` spread their input, so `id` and `use` survive.
- Alternative: F6's state with `mode` and fields. Rejected: P1 has no typed size, so the reducer is three actions.

### 2. Words: a pure `components/poster-sizes/answer.ts`

Every sentence the widget shows, built for both units at once (`{ in, cm }`), so the server HTML holds both and the header's unit picks one, as F6's answer does.

- **Names.** A US poster is written `24x36` (landscape `36x24`); its chip label `24×36`. An A-series poster keeps its `id`; its title adds the mm in the current orientation: `A2 (420 × 594 mm)`, landscape `A2 (594 × 420 mm)`. The mm come from `Math.round(side × 25.4)` of the engine's inches, which gives back the ISO figures.
- **Chip sub-line.** US: whole cm from `toWholeCm` (`46×61 cm`); A-series: mm (`420×594 mm`).
- **Sizes.** US with `writeSize` (`18 × 24 in`, `45.7 × 61 cm`); A-series in inches with `writeActual` (`16.5 × 23.4 in`), in cm with `writeSize` (`42 × 59.4 cm`).
- **Pixels.** `pixelSize(size, 300)`, written `5400 × 7200 px`.
- **Comparison.** From `comparePosters`, skipping the first (the base). The multiple: `String(times)` (a trailing .0 is already gone in a JS number); `times === 1` writes "almost the same area as". Differences: in inches `inEighths(|d|)`, in cm `toCm(|d|)`; zero after rounding is "the same width" or "the same height"; "about" leads when either non-zero side changed in rounding. The `about` flag is worked out per unit, so 18x24 and A2 read "about 1½ in wider, ⅝ in taller" and "about 3.7 cm wider, 1.6 cm taller".
- **Wall line.** From `posterScene`: above the sofa, "every bottom edge is 42 in from the floor", then "Tops: …" largest first (or "The top is at …" for one pick); beside a person or a door, "Every centre is 57 in from the floor." then "X runs from a to b" for each. Lengths to one decimal, a trailing .0 dropped; cm with `toCm`.
- **Caption.** "Bottom edges 8 in above a sofa 84 in wide." / "Centred 57 in from the floor, next to a person 5 ft 9 in tall." / "… a door 6 ft 8 in tall.", then "Wall 96 in (8 ft) high. Posters drawn without frames." Lengths from the engine constants (`ABOVE_SOFA`, `SOFA.width`, `CENTRE_LINE`, `PERSON_HEIGHT`, `DOOR.height`) with `feetAndInches` and `toWholeCm`, the same values `referenceSentence` prints for F1.
- **Drawing label.** Names smallest first, "18x24 and 24x36 posters at true scale above a three-seat sofa" (one pick: "24x36 poster at …"; person and door: "next to a person", "next to a door").
- **Notes.** "Compare up to three sizes. 18x24 came off to make room for 36x48." and "One size always stays on the wall. Pick another size first, then take 24x36 off."

### 3. The drawing: `components/poster-sizes/poster-wall.tsx`, an SVG on ScalePreview's stage

- `scale-preview.tsx` exports its silhouettes as `ReferenceSilhouette({ reference })` and keeps `STAGE` exported. P1 draws on the same 720 × 384 viewBox at 3.5 units per inch, so a poster on P1 is the same size as on F1.
- Each poster is a `rect` from its `posterScene` rect, drawn largest first: fills by rank (smallest `--tape`, then `--tape-soft`, then `--paper`), then every outline again on top, by rank solid, dashed, dotted. A swatch in "Your sizes" repeats the rank's fill and outline, so a size is told apart by shape, not hue alone.
- Labels are SVG `text` right of the stack at each top edge, stepped at least 26 stage units apart. That is a fixed gap, so the server render is final (no measuring, no shift after hydration): on the narrowest stage, the phone's 512-unit crop at 322 px, 26 units is 16 px, the canvas's minimum. Beside a person or a door a short dashed tick marks the 57 in centre line.
- Below 520 px the SVG shows the middle 512 units in a 4:3 box (the viewBox crops the empty wall at the sides), as the canvas's Wall component does.
- The SVG is `role="img"` with the drawing label from `answer.ts` as `aria-label`.
- BL-74: while the file is open, `ScalePreview` drops its unused `unit` prop and its unit test's call sites drop it (an approved test edit).
- Alternative: absolutely positioned `div`s, as the canvas mock draws them. Rejected: the site's drawings are SVG (F1, F6), and the guide wants a diagram's labels as SVG text.

### 4. The widget: `components/poster-sizes/poster-sizes.tsx`

- A client component in `WidgetCard`, titled "Compare poster sizes at true scale" (the card's `h2`). Left: the chip group (`role="group"`, the count, sixteen `button aria-pressed` chips with a divider before A4, the hint or the `aria-live="polite"` note), two `SegmentedControl`s ("Orientation", "Next to"), the drawing and its caption. Right: "Your sizes" (`h3`), the list, the comparison lines, the wall line and the 150 DPI sentence.
- One DOM. CSS grid puts the two columns side by side from the card's container width up, and stacks them below; on a phone the chip row is `flex-wrap: nowrap; overflow-x: auto`.
- `useUnit` and `useUnitSettled`, as F6, so a stored cm choice waits for the widget.

### 5. The page: `app/poster-sizes/page.tsx` and `poster-sizes.css`

- A server component, `metadata` from `pageMetadata(livePage("P1"))`, the `Breadcrumbs` and `BreadcrumbList` from the shared helpers, `UpdatedLine` as every live page.
- The chart: `SizeTable` with `selectable={false}`, `title` "Poster dimensions in inches, cm and pixels", `meta` "Pixels at 300 DPI", five columns (Size, Inches, Centimetres, Pixels at 300 DPI, Common use), rows from `POSTER_CHART` and `answer.ts`'s writers. The Inches and Centimetres columns are plain text, not `U`, so both always show. P1's CSS widens the number columns enough for "91.4 × 121.9 cm" and "10800 × 14400" at 1280, and the new e2e checks no cell spills (BL-128 for P1).
- The source line: "Sizes: common US poster printers; A-series from ISO 216. Last checked November 2026.", the month from `POSTER_CHECK.date`.
- The size groups reuse F6's case-card markup and classes from `poster-frames.css` where they match; P1's own classes go in `poster-sizes.css`.
- "Poster sizes on a wall": `PosterWall` with 11x17, 18x24 and 24x36 above the sofa (static props, server-rendered), and the facts list from `posterScene` and `toCm`.
- "How to choose a poster size": F5's numbered steps; step 3's DPI checker link wrapped in `IfLive page="Q2"`.
- Questions: `FAQ`, five items, the first open; lengths through `U`.
- `RelatedTools current="P1" outside={["F1", "F6", "F7", "Q2"]}`.

### 6. Open Graph image: `app/poster-sizes/opengraph-image.tsx`

F6's layout: the `h1` in large type, and 18x24 and 24x36 drawn as nested outlines from one bottom-left corner at one scale with their labels, the logo mark. 1200 × 630, built at build time with `ogFonts`, under 300 KB. Alt "18x24 and 24x36 posters compared at the same scale".

### 7. Going live

`site-map.ts` sets P1 `live: true` with the guide's title, `h1` and description and `lastModified` the merge date. Everything else follows from the site map: header, footer, sitemap, F1's and F6's `IfLive` text, and the Related tools of F1, F6 and F7.

## Risks / Trade-offs

- [The approved canvas version is not the one read] → task 1.1 asks the owner first; if the boards differ, the spec and tasks follow the approved one.
- [A third hub in the header] → the header already collapses hub links behind a menu on narrow screens (site-shell), and the 320 px shell e2e runs on every build.
- [Long table cells] → P1's number columns get their own widths and a P1 e2e guards them (BL-128 for P1; other pages stay on BL-128).
- [Labels of near twins overlap] → labels step at least 16 px apart; the 8.5x11 and A4 case is in the DOM tests.
- [Test edits beyond the list] → any other test that fails when P1 goes live goes to the owner before it is edited (task 1.1).

## Migration Plan

None. P1 goes live in the PR that adds it; there is no redirect, since `/poster-sizes` has never served a page.
