# Design

## Context

See proposal.md for why, and `specs/` for what. What shapes the approach:

- The math is done. `packages/sizes/src/canvas.ts` gives the 26 sizes, the 60 French formats, both depths, `wrapFile` and `shownCanvas`, which returns the orientation to draw, `tooTall` and the rectangle on the wall. The page holds no size of its own.
- The pieces exist: `scale-preview.tsx` (`STAGE`, `box`, `sx`, `sy`, `ReferenceSilhouette`), `SegmentedControl`, `SizeTable`, `FAQ`, `Breadcrumbs`, `RelatedTools`, `<U>` for both units, `lib/url-state.ts` for the address.
- P1 (`components/poster-sizes`) is the closest sibling for the wall and the page, Q2 for a table that drops columns on a phone, PH2 for the address.
- The canvas draws phone and desktop as two layouts. The static HTML has one DOM.
- Its script holds the old wrap numbers (1¼ in at ¾ in) and the old `sold` values. Only its layout and words are used, never its numbers.

## Goals / Non-Goals

**Goals:** every size and rule from the engine; one DOM for both layouts; no new dependency; the header rework covers all 28 languages, not only German.

**Non-Goals:** changing P1's wall or `ScalePreview`; a general "one item on a wall" component; affiliate markup.

## Decisions

### 1. State: a pure reducer in `components/canvas-sizes/state.ts`

```ts
type Tab = "standard" | "artist";
interface State {
  tab: Tab;
  size: string; // CANVAS_SIZES id
  format: string; // FRENCH_FORMATS id
  wanted: Record<Tab, Orientation>; // what the visitor asked for, never what the wall forced
  depth: 0.75 | 1.5;
  reference: ReferenceId;
  group: CanvasGroup; // the group a phone shows
}
type Action =
  | { type: "tab"; tab: Tab }
  | { type: "size"; id: string } // sets group
  | { type: "group"; group: CanvasGroup } // picks nothing
  | { type: "series"; series: FrenchSeries } // keeps the number, sets wanted.artist
  | { type: "number"; number: number } // keeps wanted.artist
  | { type: "turn"; to: Orientation }
  | { type: "depth"; depth: 0.75 | 1.5 }
  | { type: "reference"; id: ReferenceId }
  | { type: "load"; state: State };
```

- `view(state)` derives everything drawn: the engine's `shownCanvas(item, wanted, reference)`, `square`, `canTurn` (`!square && !tooTall`) and the line to show (`forced`, `quiet`, `square` or none).
- Storing the forced orientation instead of the wanted one was rejected: the canvas could not stand up again beside the door.

### 2. The address: `query.ts`, and a widget that never rewrites what it was given

- `writeQuery(state)` always writes the pick in full: `size=24x36&depth=1.5` or `size=10F`. There is no "default is plain" rule as on PH2, because the approved canvas shows the explicit form after a pick.
- `readQuery(search)` reads each key alone. An unknown size opens 24x36, an unknown depth 1½ in. Orientation, group and series follow from the size.
- PH2's effect rewrites a link it cannot use. C1 must not. A `seen` ref holds the last own query that was read or written; the effect loads only when the address's own keys differ from `seen`, and writes nothing. `act()` writes only for `tab`, `size`, `series`, `number` and `depth`.
- Consequence: `?size=99x99` stays until the first pick, and "Door", "Landscape" or a phone's group never touch the address.

### 3. One DOM for phone and desktop

- The widget is a size container, as on the siblings. Below 60 rem it is one column in the order: tabs, pickers, wall, notes, orientation and "Next to", result, depth, print file, "No. 10 in the three series". From 60 rem the pickers take 460 px on the left.
- The usual 48 rem was rejected for the two columns: 460 px of pickers would leave the wall about 244 px of a 768 px widget. At 60 rem it gets about 436 px. The canvas draws only 390 and 1280, so between them the page keeps the phone's order, with one group at a time and the wall high on the page.
- The depth stands beside the result from 65 rem, where the result keeps about 275 px or more beside a 220 px depth column (the page column gives the widget 1054 px at most), enough for "12000 × 8400 px at 300 DPI" on one line. Between 60 and 65 rem it is stacked.
- All five groups are always rendered. Below 60 rem CSS shows only the group with `data-shown`, set from `state.group`; from 60 rem the "Group of sizes" control is hidden and all groups show. Rendering by a width hook was rejected: the static HTML would be wrong for one of the two.
- French number buttons carry the full name in `aria-label`; CSS hides the letter and the centimetres on a phone.
- The depth control comes before the print file in the DOM, so the owner's phone order needs no `order` rule that would part the visual and focus order. From 65 rem the depth is the right column of the result by grid placement.
- "No. 10 in the three series" is last in the DOM, as the canvas has it on phones, and goes under the numbers in the left column by grid placement from 60 rem. In the pickers' block it would push the wall far down on a phone. On a desktop the focus reaches it after the result, which still reads in a sensible order.
- The result and the print file are two polite live regions with the depth control between them, outside both.

### 4. The wall: `canvas-wall.tsx`

- An SVG with `role="img"` on `ScalePreview`'s stage, the drawing P1's `PosterWall` makes: floor, silhouette, one canvas with the sample picture, a width label and a height label. A label that would leave the visible stage moves inside the canvas.
- `PosterWall` is not extended. It takes one to three posters, ranks them and labels them in a stack; sharing it would add a mode to each of those. The shared part is already in `scale-preview.tsx`.
- "Turn the canvas" is an HTML button in a sibling layer, because `role="img"` hides its children (SEO guide, "Widget canvas"). The layer gets the canvas's box in stage units as CSS variables. The stage shows all 720 units from 520 px and the middle 512 below, so the layer has the same container query with an offset of 0 or 104 units and a width of 720 or 512. The button is centred on the canvas with `min-width` and `min-height` of 44 px. It is not rendered when `canTurn` is false.

### 5. `SegmentedControl` takes "nothing picked"

`value` becomes `T | null`; `null` checks no option. A square passes `null` with both options disabled and `describedBy` pointing at the square line. The control already skips disabled options. Its doc comment ("two to four options") is updated for the five groups. Below 390 px the group and series controls wrap, through `className` and page CSS.

### 6. Words

- `copy.ts` holds the widget's sentences as pure functions of the view, both units at once through `<U>`; `page.tsx` holds the page's copy.
- The wrap numbers come from `wrapFile(...).side` and the painting count from `sold === "both"`, so a change in the engine cannot leave the page behind. Tests pin the literal text.
- "Some guides name 16x20" as the most common size: Austin Gallery (austingallery.org/blog/standard-canvas-sizes) and Mixtiles (mixtiles.com/blog/our-products/canvas-size-chart, together with 24x36) do, by a web search of 2026-12-31. The 1⅜ in profile and the wrap numbers are in phase 1's `verification.md`.
- "Last checked December 2026" is formatted from `CANVAS_CHECK.date`.

### 7. The tables

- Both use `SizeTable` with `selectable={false}`, `wrapHead` and Q2's approach: fixed layout, `min-width: 0`, and columns hidden by a container query. On a phone the chart's first cell also carries the front and what it is sold for, and the 1½ in cell the pixels; the hidden columns repeat them, so each text is shown once at any width.
- Group rows use the span with empty cells that PH1 and Q2 use.
- `SizeTable`'s `title` is a string, also used as the region's name. The canvas's French caption adds "and inches" with the unit switch; that part is dropped, since the switch cannot reach a name read by screen readers.

### 8. The header with six links

- One custom variant, `one-row`, is true from 1120 px, and from 1024 px when the header has no `.lp-trig`. Every class that now says `min-[1024px]` in `site-header.tsx` and `hub-nav.tsx` uses it. The language button's placeholder also has `.lp-trig`, so the header does not jump while the picker loads. A single width for all pages was rejected: English pages fit from 1024 px today and would lose their one-row header.
- Link padding: 10 px a side from 600 px in two rows; 12 px in one row as now; 8 px in one row beside the language button.
- If Tailwind refuses two `@slot`s in one `@custom-variant`, the same rule is written as plain CSS in `globals.css`.

### 9. Going live, and tests that need a page that is not live

- `site-map.ts`: C1 gets `live: true`, its `seo` values and `lastModified` with the day it ships. Everything else derives from it.
- After that every page in the map is live, so no real id can stand for one that is not. `page`, `livePage`, `builtPage` (`site-map.ts`) and `breadcrumbTrail` (`seo.ts`) take `pages: readonly SitePage[] = PAGES`, as `livePages`, `liveHubHeads` and `navHubs` do. The tests pass `withLive(...)`. Deleting those tests was rejected: the guards matter again with the next planned page.

### 10. Social image

`opengraph-image.tsx` follows P1's: h1, logo mark, and a 16x20 and a 24x36 canvas from one corner at one scale, both filled with the sample picture. The alt is the guide's comparison formula.

## Risks / Trade-offs

- [The longest language button leaves no room at 1120 px] → the header test opens all 28 versions of X1's page once at 1120 px before the change is called done; the committed test keeps English, German and the two Portuguese versions. European Portuguese has the longest button, "Português (Portugal)": it left 7 px on macOS, less than a scrollbar takes on Windows, and Linux draws the row about 28 px wider still. So on one row a header with the language button has 12 px between its parts, not 24, and no gap between the links, whose padding stays 8 px.
- [Less than three quarters of the canvas fits the first screen at 390 × 664, the canvas's own mark] → the title is hidden visually on phones, as drawn, and the gaps are 10 px. If it still does not fit, the owner decides; the test is not loosened.
- [Hidden table columns repeat text in the HTML] → the same as Q2; `display: none` keeps it from being read twice.
- [Printers differ on the wrap] → the copy says "many printers" and sends the visitor to the printer's template.
- [`value: null` in a shared control] → additive; every current caller passes a value.

## Migration Plan

None. `/canvas-sizes` never served a page. Rollback is reverting the PR.
