# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/poster-board.ts`): `POSTER_BOARDS` (eight `Board`s with `id`, `kind`, `use`; flat boards upright, tri-folds open and width first), `BOARD_CHECK` (date `2026-12-02` and retail sources), `boardPanels`, `foldedSize`, `boardLayout` (panels with their sheets, in board inches from the top-left, y down; `count`), `LAYOUT_DEFAULTS` (Letter, ½ in margin and gap, 4 in title strip) and `printScale` (`n`, `page`, `drawn`). Formatting: `writeSize`, `toCm`, `pixelSize`.
- P1 (`components/poster-sizes/`, `app/poster-sizes/`): the closest sibling and the pattern for the pure `answer.ts`, the chips, the page, the chart, the Open Graph image and the tests.
- Shared UI: `WidgetCard`, `SizeTable` (`selectable={false}`), `FAQ`, `Breadcrumbs`, `U` (both units in the HTML, `<html data-unit>` shows one), `ToolCard`; `RelatedTools`, `IfLive`, `PageLink`, `UpdatedLine`; `breadcrumbTrail`, `breadcrumbJsonLd`, `pageMetadata`; `ogFonts`. F5's case cards and numbered steps (`frame-mat.css`) and F6's card grid (`poster-frames.css`), as P1 uses them.
- The approved canvas: Main and Phone390 are the page, Widget the widget, Board the drawing, Print the printed page, Table the chart, Picks, Trifold, Prints and Units the states. Nothing on the site prints yet: no `@media print` rule exists.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the engine; every sentence the widget builds comes from one pure, unit-tested module.
- The default state is in the server HTML, so the first screen, the drawing and the readout need no script.
- The printout is one Letter page at the engine's scale in every browser the site supports.
- Going live changes other pages only through the site map (P1's Related tools, the footer, the sitemap).

**Non-Goals:**

- Engine changes. Phase 1 covers every number.
- Widget state in the URL. P1 keeps none; the canvas asks for none.
- The canvas's options B and C: a title strip switch, editable margins, 4x6 photos, a tiled full-size print, landscape flat boards, a board on a table beside a person.

## Decisions

### 1. State: one board id

`useState<string>("22x28")`; a chip tap sets it. There is no note, no second pick and no orientation, so no reducer. The unit is not widget state: every length is written in both units through `U` (HTML) or a pair of SVG `text` elements with the `u-in` / `u-cm` classes (drawings), as the header's switch already shows one. The widget needs neither `useUnit` nor `useUnitSettled`, and the server HTML is final in both units.

### 2. Words: a pure `components/poster-board-sizes/answer.ts`

Every string the widget, the page's cards and the table show, built from the engine, each length as `{ in, cm }`:

- **Names.** `boardName(b)`: `22x28 poster board`, `24x36 foam board`, `48x36 tri-fold board`. Chip: `22×28`, `48×36 tri-fold`, sub `Poster board` / `Foam board` / `Tri-fold board`. Printout title: tri-folds add ", open".
- **Sizes.** `writeSize` in both units; a tri-fold adds " open". Panels: `12 · 24 · 12 in` / `30.5 · 61 · 30.5 cm` from `boardPanels`, else "One flat panel" (readout) or "One" (table). Folded: `writeSize(foldedSize(b))`, else "Does not fold" (readout) or "—" (table).
- **Pages.** From `boardLayout(b)`: a panel's orientation is sideways when its sheets are wider than tall. Flat board: `4 upright`, `6 sideways`, plus a row line in words ("Two rows of two", "Three rows of three") when there is more than one sheet. Tri-fold: `3 · 6 · 3 = 12` and "All upright" or "Upright on the side panels, sideways in the centre". Card sentences use the same counts in words ("It holds four Letter pages in two rows under the title strip."), so a layout change in the engine changes the copy or fails its test, never leaves stale words.
- **Print.** From `printScale(b)`: `1:5`, "Sideways Letter page", the hint "One Letter page, sideways: 1 in on the page = 5 in on the board. Every dimension and a scale bar are on it." (cm: "1 cm on the page = 5 cm on the board"), the header line, the scale bar marks (`0`, `n in`, `2n in`; cm `0`, `2n cm`, `4n cm`), the grid note and the caption, whose drawn size is `drawn` to one decimal (cm with `toCm`).
- **Labels.** The drawing's `aria-label`: "22x28 poster board layout with 4 Letter pages, drawn to scale" (one page: "1 Letter page"). It names no length, so it is the same in both units and in the server HTML.
- **Lengths in words.** Half inches as `½` (`½ in`, `4½ in`), cm with `toCm`, a trailing .0 dropped (a JS number already drops it).

### 3. The drawing: `components/poster-board-sizes/board-drawing.tsx`, one SVG in board inches

- A fixed stage, as P1's 720-unit stage: a `viewBox` of 556 × 520 units (the canvas's desktop box), with bands for the labels (28 units on top for a tri-fold's panel labels, 30 left and 30 bottom for height and width). Each board is scaled into the rest by one factor, `k = min(availableW / w, availableH / h)` units per inch, and the engine's rectangles go in multiplied by `k`. CSS scales the SVG to the box's width (phone: the card's width, about 300 px for a tri-fold). Font sizes, stroke widths and the numbering threshold (a page is numbered when it is at least 14 units wide; the title strip labelled when at least 11 units tall and 40 wide, the canvas's rules) are fixed in stage units and chosen to stay legible at the phone's scale. Nothing is measured on the client, so the server HTML is final.
- Shapes: the board `rect`; fold lines (dashed) at `boardPanels` edges; the title strip `rect` on the centre panel from `margin` to `title`, inset by the margin; each sheet a `rect` from `boardLayout`, numbered in reading order. Dimension lines and labels in both units (decision 1).
- `role="img"` with the label from `answer.ts` (the guide's widget canvas rule). The SVG holds no controls, so nothing is hidden from assistive technology.
- `mode: "folded"` draws a tri-fold at half width with one centre line on its own small stage, for the readout; it is its own image labelled "48x36 tri-fold board folded, drawn to scale", so no two images share a label (guide checklist 8). `mode: "print"` drops the bands and the label (`aria-hidden`) and draws in board inches for the printout (decision 5), whose sheet is the one image.
- Alternative: absolutely positioned `div`s, as the canvas mock draws them. Rejected: the site's drawings are SVG (F1, F6, P1), and in inches the engine's rectangles go in unchanged.

### 4. The widget: `components/poster-board-sizes/poster-board-sizes.tsx`

- A client component in `WidgetCard`, titled "Poster board layout grid" (the card's `h2`). Left: the chip group (`role="group"` labelled "Board", eight `button aria-pressed` chips with a divider between kinds, the hint), the drawing in a `figure` with its caption and legend (title strip, Letter page, fold line for tri-folds). Right: "Your board" in an `aria-live="polite"` region: the board's name (`h3`), size, use line, a `dl` of Panels, Folded, Letter pages, Title strip and Print, the folded drawing for tri-folds, and the "Print layout" button with its hint.
- One DOM. CSS grid puts the two columns side by side from the card's container width up and stacks them below; on a phone the chip row is `flex-wrap: nowrap; overflow-x: auto`, as P1's.
- The print preview (decision 5) renders under the card body once "Print layout" has been pressed and stays open after.

### 5. Printing: `components/poster-board-sizes/print-sheet.tsx` and a print stylesheet

- `PrintSheet` is one SVG of a Letter page in page inches, its `viewBox` 8.5 × 11 or 11 × 8.5 by `printScale`'s `page`: the ½ in margin, the header line in the top margin (site and board name left, the scale right), the board drawn at `1/n` (decision 3's drawing in `print` mode, nested at the board's top-left), the scale bar and the grid note in the bottom margin, as the canvas's Print component places them. On screen it shows in the preview at the card's width with a caption.
- `PrintSheet` is one image, `role="img"` labelled "Print layout: 48x36 tri-fold board on a sideways Letter page at 1:5"; the board inside it is `aria-hidden`.
- For the printer the same sheet is drawn once more, always portrait: an 8.5 × 11 `viewBox` sized `8.5in × 11in`, with a sideways layout placed inside a `<g transform="rotate(90) …">`. The page box never needs to be landscape (Safari ignores `@page { size: landscape }`), and nothing overflows, as a CSS-rotated 11 in box on a portrait page would. The on-screen preview keeps the landscape `viewBox`, as the canvas draws it; the printer copy is `display: none` on screen.
- "Print layout": `setPreview(true)`, set `data-print-layout` on `<html>`, then `window.print()` once the preview has rendered (a `useEffect` on a press counter, so the sheet is in the DOM when the dialog takes its snapshot). An `afterprint` listener removes the attribute. Each press prints again. It is a plain button, not a disclosure: the preview does not close.
- The print stylesheet (in the page's CSS) applies only under `html[data-print-layout]`: `@page { size: letter portrait; margin: 0 }`, everything but the printer copy hidden, the copy shown at `8.5in × 11in`. Without the attribute (Cmd+P, the browser's menu, or this CSS still loaded after client-side navigation to another page) nothing changes and the page prints as usual. The printed unit is the one the header shows (the `u-in` / `u-cm` rules apply in print too).
- Risk: a print dialog's "fit to page" or scale setting can shrink the sheet. The scale bar is printed on the page, so a ruler still reads the board from it; the hint says "1 in on the page = n in on the board" and the scale bar is the check.
- Tests: a DOM test stubs `window.print` and counts calls; the e2e emulates print media (`page.emulateMedia({ media: "print" })`) to check that only the printer copy is visible with the attribute set and that the page prints as usual without it, and renders `page.pdf({ format: "Letter" })` in Chromium to check the PDF has exactly one page.

### 6. The page: `app/poster-board-sizes/page.tsx` and `poster-board-sizes.css`

- A server component, `metadata` from `pageMetadata(livePage("P2"))`. Breadcrumbs from `breadcrumbTrail(P2)` for both the visible `Breadcrumbs` and `breadcrumbJsonLd`, so they read Home › Posters › Poster board sizes (P1, a hub head, hard-codes its two crumbs; P2 must not copy that). `UpdatedLine` as every live page.
- The answer paragraph from the canvas, lengths through `U`, numbers from `POSTER_BOARDS`, `boardPanels` and `foldedSize`.
- The chart: `SizeTable` with `selectable={false}`, `title` "Poster board dimensions in inches and cm", `meta` "Tri-folds measured open", seven columns. Inches and Centimetres are plain text, so both always show; Panels and Folded go through `U`. P2's CSS sets the number columns' widths so "121.9 × 91.4 cm open" and "30.5 · 61 · 30.5 cm" fit at 1280, and the new e2e checks that no cell spills (BL-128 for P2). The intro sentence above it and the source line "Sizes: US office and craft retailers. Last checked December 2026." under it, the month from `BOARD_CHECK.date` in UTC, as P1 does.
- The board groups reuse F5's case cards in F6's grid, with P2's `Panels` / `Folded` lines on the tri-fold cards; the brand-spread sentence's 12¾ · 22½ · 12¾ in (32.4 · 57.2 · 32.4 cm) is the engine change's `verification.md` record, written once in the page with `toCm`.
- "How to choose a poster board": F5's numbered steps; step 3's "poster sizes" through `PageLink` to P1; its pixel sizes from `pixelSize(b, 300)`; the "Pixels to inches" link wrapped in `IfLive page="Q1"`.
- Questions: `FAQ`, five items from the canvas, the first open; lengths through `U`.
- `RelatedTools current="P2" outside={["F1", "F6", "Q1"]}`.

### 7. Open Graph image: `app/poster-board-sizes/opengraph-image.tsx`

P1's layout: the `h1` in large type and, at one scale from one bottom-left corner, the eight boards as nested outlines with the tri-folds dashed at their folds, a few labels (14x22, 22x28, 48x36), and the logo mark. 1200 × 630, built at build time with `ogFonts`, under 300 KB. Alt "Poster board sizes chart from 14x22 to 48x36 inches", the guide's size chart formula, distinct from the widget's label.

### 8. Going live

`site-map.ts` sets P2 `live: true` with the guide's title, `h1` and description and `lastModified` the merge date. Everything else follows from the site map: the footer's Posters group, the sitemap, the hub nav's current marker, and P1's Related tools (P1 already lists its hub's live pages).

## Risks / Trade-offs

- [The approved canvas version is not the one read] → task 1.1 asks the owner first; if the boards differ, the spec and tasks follow the approved one.
- [Browsers print differently] → one portrait Letter page in every browser (decision 5), checked by a one-page PDF in CI; the printed scale bar covers a dialog that rescales.
- [A 48 in tri-fold on a 300 px phone drawing] → about 5.5 px per inch, as the canvas's board g draws it: pages stay numbered boxes, labels keep a fixed screen size.
- [Long table cells] → P2's number columns get their own widths and a P2 e2e guards them (BL-128 for P2; other pages stay on BL-128).
- [Breadcrumb differs from the canvas] → the shared rule wins (Home › Posters › …); task 1.1 asks the owner. The guide sets no P2 breadcrumb, only the rule that the `BreadcrumbList` matches the visible trail.
- [Test edits beyond the list] → any other test that fails when P2 goes live goes to the owner before it is edited (task 1.1).

## Migration Plan

None. P2 goes live in the PR that adds it; there is no redirect, since `/poster-board-sizes` has never served a page.
