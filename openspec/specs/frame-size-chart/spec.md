# frame-size-chart Specification

## Purpose

The home page (F1, `/`): the standard frame size chart. It answers "what are the standard frame sizes" in static HTML, and lets the visitor pick a size and see it at true scale on a wall. Every number on the page comes from the size engine.

## Public Interface

```typescript
// apps/web/src/components/frame-chart/state.ts
type View = "wall" | "all";
interface ChartState {
  size: string;
  view: View;
  ref: ReferenceId;
} // size: an oriented id
const DEFAULT_STATE: ChartState; // { size: "16x20", view: "wall", ref: "sofa" }
function parseChartState(search: string): ChartState; // unknown values fall back to defaults
function chartSearch(state: ChartState): string; // no "?", defaults left out, order size, view, ref
function selectedFrame(state: ChartState): Frame;
function withOrientation(state: ChartState, orientation: Orientation): ChartState;

// apps/web/src/lib/url-state.ts
function useSearch(): string; // the query string of the page the widget is on, "" on the server, in hydration and until that page's address is there
function currentSearch(): string; // the query string as the widget sees it now
function replaceSearch(search: string, keys: readonly string[]): void; // replaces only the caller's keys, others kept first; one history.replaceState, skipped when unchanged or when the address is not the mounted widget's page

// apps/web/src/components/frame-chart/
function FrameChart(props: { footer: ReactNode }): JSX.Element; // "use client"
function ChartFooter(): JSX.Element;
function CommonSizes(): JSX.Element;
function FrameAnatomy(): JSX.Element;
function Questions(): JSX.Element;
function RelatedTools(props: { pages?: readonly SitePage[] }): JSX.Element | null;

// apps/web/src/components/site/page-link.tsx
function IfLive(props: { page: PageId; children: ReactNode }): JSX.Element | null;
```

Props-in widgets under `apps/web/src/components/ui/` (ported from the design system, styles in `apps/web/src/app/widgets.css`): `WidgetCard`, `Button`, `ToolCard`, `FAQ`, `SizeTable`, `ScalePreview`, `SizeCompare` (with the pure `compareLayout(sizes, value, unit = "in")`, whose labels carry a box sized for `LABEL_FONT` (26 stage units) with an `INSET` of 6 and an `end` or `start` anchor, and `nearestSize(layout, x, y)`: the id of the size whose top-right corner is nearest a point in stage units, `undefined` beyond `3 · scale`).

## Behavior

`page.tsx` is a server component: the `h1` and answer paragraph, the `FrameChart` island, then the static sections, all reading the size engine. The static sections and the widget footer hold both units in the HTML as `u-in` / `u-cm` spans; CSS on `<html data-unit>` shows the visitor's unit and hides the other, so cm stays crawlable. Next prerenders the island with its default state, so the server HTML holds the whole table and the default drawing. On the client, `useSearch` and `useUnit` (both `useSyncExternalStore`) hydrate with the server values and re-render once with the query string and the stored unit. The table's size, other-unit and mat cells and its second header are `<U>` pairs, the wall view's preview holds both units too (`u-in` / `u-cm` tspans in its dimension labels, one size legend per unit, `<U>` in its reference sentence and "Next size up"), and the Units toggle's checked look follows `<html data-unit>` in CSS, so all of them show the stored unit from first paint; fixed table column widths (from a widget width of 600px; below it, rows of a fixed 68px) and a fixed-ratio stage keep that re-render from moving the page.

The store also wraps `history.pushState` once, so a soft navigation (the logo link back to `/`) resets the widget, and it keeps its last write in memory until the address bar shows it, so a `replaceState` call the browser drops (Chrome throttles, Safari throws) cannot desync the widget. A widget takes its page from Next's `usePathname` once, when it mounts. While the address is another page's (a link's first render, or Back before the widget unmounts) it keeps the last query it saw on its own page, and `replaceSearch` writes nothing. Each selection writes the URL once: the row's own click handler ignores clicks that start on its label or radio.

The table is the chooser: each row's first cell is a `th scope="row"` holding a visually hidden radio and its label, one radio group, the label stretched over the row by an `::after` overlay. The table elements carry explicit ARIA roles, which survive a `display` change in WebKit, and a mat cell carries `data-mat`. All 19 rows are always in the HTML; rows of the other shape carry `hidden`. Orientation is read from the selected id; Portrait and Landscape turn it, Square selects 12x12, leaving Square selects 16x20 turned as chosen.

From a container width of 844px the widget is two grid columns (5fr / 8fr) and the preview and the filter row are `position: sticky`; focused radios keep a 210px `scroll-margin-top` clear of the wrapped filter row. Below that, the preview is sticky only from 600px of viewport height, its stage capped at `50svh − 112px` and centred (the svg unclipped so the wall drawing's floor, drawn three stage widths wide, reaches the card's edges) and its legend set smaller so the longest legend (cm, person or door) still ends in the upper half. These one-column rules query the named `fc` container, so they never reach the two-column preview; radios get a `scroll-margin-top` so a focused row stops below the pinned block. `.fs-scale-stage` is an inline-size container, so the label rules follow the stage, not the figure: a capped stage up to 520px wide draws both label classes at 26 stage units (`LABEL_FONT`), about 12.7px at 800 × 600.

When the chart's card is under 640px wide inside (a widget under 600px), the phone layout applies: the body's side padding goes to 0, each visible row is a 68px grid of three clipped lines (size and other unit, mat, use) with a visible 22px radio on the right, the filters stack as full-width 44px tracks, and the pinned preview has a two-line 52px legend, the reference sentence visually hidden, and both drawings' labels are 26 stage units. The phone stage is 184px tall up to a 345px stage width, its svg clipped at the sides by `slice`; wider, it takes the drawing's own 720:384 ratio so the whole drawing shows, and while pinned (viewport height ≥ 600px) it is capped at `50svh − 73px`, narrowing and centring so the pinned block ends in the upper half. Focused radios keep a `scroll-margin-top` of 103px plus that stage height while the preview is pinned (287px at 360 and 390). In the all-sizes view one click handler on the svg maps the pointer into stage units and selects `nearestSize`. Below a viewport width of 640px the six common sizes are two row drawings of three at one scale.

Text that only sends the visitor elsewhere is wrapped in `IfLive`; `RelatedTools` lists live Frames pages plus P1, PH1, C1 and G1, and renders nothing while none is live. Below 33rem its cards take two columns of thumbnail and name (`.fs-tools` in `widgets.css`), the question hidden by CSS only.

## Edge Cases

- `?size=banana&ref=moon&view=3d`: the default state; the canonical stays clean (`seo-base`).
- `?size=10x8`: Landscape is chosen, because the id is landscape.
- The largest size of a list: no dashed outline and no "Next size up" text.
- The all-sizes view hides "Next to" with `visibility: hidden`, so the filter row keeps its height. On a phone, where "Next to" has a row of its own, that row closes.
- A browser without `:has()`: the selected row loses its fill; the radio and the preview still work.

## Requirements

### Requirement: The page follows the approved outline

The HTML the server returns for `/` SHALL hold the page's sections in this order, under these headings: the `h1`, the answer paragraph, the widget titled "Frame size chart" (`h2`), "The six most common frame sizes" (`h2`), "Frame size by image size" (`h2`), "Large, square and horizontal frame sizes" (`h2`, with one `h3` per group), "How to choose a frame size" (`h2`, three `h3`), "Frame size questions" (`h2`, one `h3` per question), then "Related tools" (`h2`, one `h3` per hub group) while a related page is live.

#### Scenario: The heading outline of the server HTML

- **WHEN** `/` is requested
- **THEN** the response HTML holds those six `h2` headings in that order after the single `h1`, the `h3` headings "Large frame sizes", "Square frame sizes" and "Horizontal frame sizes", and one `h3` per question

#### Scenario: The outline with F2 live

- **WHEN** `/` is requested while only the home page and F2 are live
- **THEN** the six `h2` headings are followed by "Related tools", whose one `h3` is "Frames"

#### Scenario: The outline with F2 and G1 live

- **WHEN** `/` is requested while only the home page, F2 and G1 are live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames" and "Gallery wall", in that order

#### Scenario: The outline with P1 and G1 live

- **WHEN** `/` is requested while F1 to F7, P1, G1 and the company pages are live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames", "Posters" and "Gallery wall", in that order

#### Scenario: The outline with P1, PH1 and G1 live

- **WHEN** `/` is requested while F1 to F7, P1, P2, PH1, G1 to G4, X1 and the company pages are live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames", "Posters", "Photo prints" and "Gallery wall", in that order

#### Scenario: The outline with P1, PH1, C1 and G1 live

- **WHEN** `/` is requested while every launch page, C1 included, is live
- **THEN** the six `h2` headings are followed by "Related tools", whose `h3` headings are "Frames", "Posters", "Photo prints", "Canvas" and "Gallery wall", in that order

### Requirement: The first paragraph answers with the six common sizes

The paragraph under the `h1` SHALL name the six most common sizes from the size engine, in inches, in the search form. On a phone the `h1`, this paragraph and the top of the widget SHALL be visible without scrolling.

#### Scenario: The answer in the server HTML

- **WHEN** `/` is requested
- **THEN** the first paragraph after the `h1` contains 4x6, 5x7, 8x10, 11x14, 16x20 and 24x36

#### Scenario: The first screen on a phone

- **WHEN** `/` is opened at 390 × 664 (a phone with the browser bars showing)
- **THEN** the `h1`, the answer paragraph and the widget's title are inside the viewport without scrolling

### Requirement: The whole chart is in the server HTML

The HTML the server returns SHALL hold one table, captioned "Standard picture frame sizes in inches and centimetres", with a row for every size in the catalog. Each row SHALL give the frame size in inches and in centimetres, the image usually framed in it with a mat (or "No mat"), and the common use. Rows outside the selected orientation SHALL be hidden, not removed.

#### Scenario: The table in the server HTML

- **WHEN** `/` is requested
- **THEN** the response HTML holds a table with 19 body rows, the row for 8x10 reads "8 × 10 in", "20.3 × 25.4 cm", "5 × 7 in" and its common use, the row for 4x6 reads "No mat", and the five square rows carry the `hidden` attribute

### Requirement: The widget opens on 16x20 above a sofa

Without state in the URL the widget SHALL show the portrait sizes with 16x20 selected, the "On a wall" preview and the sofa as the reference, in the server HTML as well as after loading. The preview's accessible name SHALL follow the state in the form "<size> picture frame at true scale next to <reference>".

#### Scenario: The default state in the server HTML

- **WHEN** `/` is requested
- **THEN** the response HTML holds the 16x20 row's radio checked and a drawing named "16x20 picture frame at true scale next to a three-seat sofa"

### Requirement: The table is the size chooser

Each visible row SHALL hold a radio button named by its size, all in one group, so that the group is one tab stop and the arrow keys move the selection. Selecting a row, by pointer anywhere on the row or by keyboard, SHALL update the preview at once. When the widget is narrower than 600px, the table SHALL show each row as one block as wide as the table's box, at least 44px tall and of the same height in inches and in centimetres, giving the size, the size in the other unit, the image with a mat (or "No mat") and the common use, with a visible radio mark; the table SHALL NOT scroll sideways.

#### Scenario: A row is clicked

- **WHEN** the visitor clicks the common-use cell of the 11x14 row
- **THEN** the 11x14 radio is checked and the drawing is named "11x14 picture frame at true scale next to a three-seat sofa"

#### Scenario: The selection is moved with the keyboard

- **WHEN** the selected radio has focus and the visitor presses the down arrow
- **THEN** the next row's radio is checked and focused, and the drawing shows that size

#### Scenario: The rows on a phone

- **WHEN** `/` is opened at 390 × 664
- **THEN** every visible row is at least 44 px tall and as wide as the table's box, the table's box does not scroll sideways, and the 27x40 row is as tall with centimetres selected as with inches

#### Scenario: A row is tapped on a phone

- **WHEN** at 390 × 664 the visitor taps the mat line of the 11x14 row
- **THEN** the 11x14 radio is checked

### Requirement: Orientation turns or swaps the list

The widget SHALL offer Portrait, Landscape and Square. Landscape SHALL show the rectangular sizes turned on their side and keep the selected size, turned. Square SHALL show the square sizes and select 12x12. Leaving Square SHALL select 16x20 in the chosen orientation.

#### Scenario: Portrait to landscape

- **WHEN** 16x20 is selected and the visitor chooses Landscape
- **THEN** the selected row reads "20 × 16 in" and the drawing is named "20x16 picture frame at true scale next to a three-seat sofa"

#### Scenario: Into and out of square

- **WHEN** the visitor chooses Square, and then Landscape
- **THEN** 12x12 is selected with five rows visible, and afterwards 20x16 is selected with fourteen rows visible

### Requirement: The wall view shows the size beside a reference with the next size up

In the "On a wall" view the widget SHALL draw the selected size at true scale beside the chosen reference (Sofa, Person or Door), draw the next size up as a dashed outline and name it under the drawing, and state the reference in a sentence. The largest size SHALL have no outline.

#### Scenario: The reference is changed

- **WHEN** the visitor chooses Door
- **THEN** the drawing is named "16x20 picture frame at true scale next to a door" and the sentence under it says the frame is centred 57 in from the floor next to a door

#### Scenario: The next size up is named

- **WHEN** 16x20 is selected in the wall view
- **THEN** the text under the drawing includes "Next size up: 18 × 24 in"

#### Scenario: The largest size is selected

- **WHEN** 27x40 is selected in the wall view
- **THEN** no next size is named

### Requirement: The all-sizes view compares every listed size

In the "All sizes" view the widget SHALL draw every size of the current list as nested outlines from one corner at one scale, highlight the selected size, hide the reference choice (on a phone its row closes too, so no blank band is left; on a wider screen the row keeps its height, so the table does not move), and, when the drawing is clicked, select the size whose top-right corner is nearest the click; a click more than 3 in (drawn scale) from every top-right corner SHALL select nothing. The drawing SHALL be named "Standard frame sizes chart from <smallest> to <largest> inches, <selected> highlighted".

Each outline's label SHALL sit under the outline's top edge, ending near its top-right corner; a label too wide for the room left of that corner SHALL start at the outlines' shared left edge instead, so no label starts outside the drawing. No two labels SHALL overlap, measured as text boxes at the largest label size the widget draws. The selected size SHALL always carry its label, and with no size selected every major size SHALL carry one.

#### Scenario: The view is switched

- **WHEN** the visitor chooses "All sizes"
- **THEN** the drawing is named "Standard frame sizes chart from 4x6 to 27x40 inches, 16x20 highlighted" and the "Next to" control is not shown

#### Scenario: An outline is clicked

- **WHEN** the visitor clicks the 24x36 outline
- **THEN** the 24x36 radio in the table is checked

#### Scenario: A click near a small outline's corner

- **WHEN** the visitor clicks 0.2 in (drawn scale) above and to the right of the 8.5x11 outline's top-right corner
- **THEN** the 8.5x11 radio is checked

#### Scenario: A click far from every corner

- **WHEN** the visitor clicks more than 3 in (drawn scale) from every outline's top-right corner
- **THEN** the selection does not change

#### Scenario: Labels stay inside the drawing and apart

- **WHEN** the drawing is laid out for any size of the portrait, landscape or square list, in inches and in centimetres
- **THEN** the selected size's label comes first, every label starts at or right of the outlines' left edge, and no two labels' text boxes overlap

#### Scenario: A label wider than its outline on a phone

- **WHEN** `/?view=all&size=8.5x11` is opened at 390 × 664
- **THEN** the "8.5×11" label's left edge is at or right of the 4x6 outline's left edge

#### Scenario: All sizes on a phone

- **WHEN** at 390 × 844 the visitor chooses "All sizes", then "On a wall"
- **THEN** in "All sizes" the "Next to" row takes no height and the hint sits right under the "Preview" row, with the gap it has under the filters on the wall; back on the wall the row and its choice return

### Requirement: The widget follows the site's unit

When the visitor's unit is centimetres, the table's first column SHALL give centimetres and its second column, headed "Inches", the inch form; the mat column, the wall drawing's dimension labels and the reference sentence SHALL be in centimetres. The all-sizes drawing SHALL label each outline in the visitor's unit: by its size's name in inches (`11×14`), or in whole centimetres (`28×36`); its accessible name stays in inches. With inches selected the second column is headed "Centimetres".

#### Scenario: The visitor switches to centimetres

- **WHEN** the visitor selects "cm" in the header
- **THEN** the selected row's first cell reads "40.6 × 50.8 cm", the second column is headed "Inches", and the sentence under the drawing reads "Hung 20 cm above a sofa 213 cm wide"

#### Scenario: All sizes in centimetres

- **WHEN** the visitor's unit is centimetres and the "All sizes" view shows 16x20 selected
- **THEN** the 16x20 outline is labelled "41×51", the 5x7 outline "13×18", and the drawing is still named "Standard frame sizes chart from 4x6 to 27x40 inches, 16x20 highlighted"

### Requirement: The widget's state lives in the URL

The widget SHALL write the selected size (as its oriented id), the view and the reference to the query string as `size`, `view` and `ref`, leaving out any that equal the default, without adding a browser history entry. It SHALL set or delete only those three keys: every other key in the query SHALL stay as it was, in its place, with the widget's keys after it. Opening a URL that carries them SHALL restore that state. A value the widget does not know SHALL be ignored; an unknown `ref` value, such as a referral tag, SHALL stay in the address, in its place, until the visitor picks a reference other than the default, which replaces it.

#### Scenario: A choice is written to the URL

- **WHEN** the visitor selects 11x14 and then chooses Door
- **THEN** the URL's query string is `size=11x14&ref=door` and the length of the browser's history is the same as before the two choices

#### Scenario: A choice keeps another key

- **GIVEN** the page is open at `/?utm_source=news`
- **WHEN** the visitor selects 11x14
- **THEN** the URL's query string is `utm_source=news&size=11x14`

#### Scenario: A shared URL is opened

- **WHEN** `/?size=10x8&view=all` is opened
- **THEN** Landscape is the chosen orientation, the 10x8 row is checked and the "All sizes" view is shown

#### Scenario: Unknown values

- **WHEN** `/?size=banana&ref=moon&view=3d` is opened
- **THEN** the widget shows its default state

#### Scenario: Back to the defaults

- **WHEN** the visitor returns every choice to its default
- **THEN** the URL has no query string

#### Scenario: Back to the defaults with another key

- **GIVEN** the page is open at `/?utm_source=news&size=11x14`
- **WHEN** the visitor returns every choice to its default
- **THEN** the URL's query string is `utm_source=news`

#### Scenario: A referral tag in ref stays

- **GIVEN** the page is open at `/?ref=producthunt`
- **WHEN** the visitor selects 11x14
- **THEN** the URL's query string is `ref=producthunt&size=11x14` and the preview shows the sofa

#### Scenario: Picking a reference replaces a referral tag

- **GIVEN** the page is open at `/?ref=producthunt`
- **WHEN** the visitor chooses Door
- **THEN** the URL's query string is `ref=door`

### Requirement: The preview stays in view while the table scrolls

In the two-column layout the preview and the filter row SHALL stay pinned while the visitor scrolls the table, and the preview's drawing SHALL keep its full aspect height whatever the viewport's height. In the one-column layout the preview SHALL stay pinned only when the table keeps at least half of the viewport's height beside it; on a shorter screen it SHALL scroll away with the page. Where a pinned drawing is capped by the viewport's height it SHALL be centred in the preview, the wall drawing's floor reaching both sides of the preview. A pinned preview SHALL NOT cover the row that has keyboard focus.

#### Scenario: A desktop screen

- **WHEN** `/` is opened at 1280 × 800 and the last table row is scrolled into view
- **THEN** the whole preview and the filter row are inside the viewport

#### Scenario: A short desktop screen

- **WHEN** `/` is opened at 1280 × 640
- **THEN** the preview's drawing is as tall as its width at its aspect ratio, within 1 px

#### Scenario: A one-column screen

- **WHEN** `/` is opened at 768 × 900 and at 900 × 800
- **THEN** the drawing's left and right gaps inside the preview are equal within 1 px, and the floor reaches both sides of the preview

#### Scenario: A phone

- **WHEN** `/` is opened at 390 × 664 and the last table row is scrolled into view
- **THEN** the preview is inside the viewport and its bottom edge is in the upper half

#### Scenario: A short phone

- **WHEN** `/` is opened at 375 × 548 and the last table row is scrolled into view
- **THEN** the preview is outside the viewport

#### Scenario: Keyboard focus under a pinned preview

- **WHEN** at 390 × 664 the visitor moves the selection down the table with the arrow keys to the last row
- **THEN** each focused row is fully visible below the preview

### Requirement: Loading the page shifts nothing

The page's cumulative layout shift from first paint until it is interactive SHALL stay at or under 0.1, including when a stored unit or state in the URL changes the widget after it loads.

#### Scenario: A plain load

- **WHEN** `/` is loaded at 390 × 664 and at 1280 × 800
- **THEN** the cumulative layout shift is at most 0.1

#### Scenario: A load that restores state

- **WHEN** `/?size=24x36&view=all` is loaded by a visitor whose stored unit is centimetres
- **THEN** the cumulative layout shift is at most 0.1

### Requirement: The six most common sizes are drawn at one scale

The page SHALL show the six most common sizes as six frames drawn at one scale from the size engine, each labelled with its size in inches and its common use, and, when the visitor's unit is centimetres, with its size in centimetres. The response HTML SHALL hold the centimetre label of every frame whatever the unit. From a viewport width of 640px the six frames SHALL stand on one baseline; below it they SHALL stand in two rows of three (4x6, 5x7, 8x10, then 11x14, 16x20, 24x36), each row on its own baseline with its labels under it, and the block SHALL NOT scroll sideways. The drawing's accessible name SHALL be "Six common picture frame sizes from 4x6 to 24x36 inches compared at the same scale".

#### Scenario: The frames are in proportion

- **WHEN** the six frames are measured on the page
- **THEN** the 24x36 frame is six times as wide and six times as tall as the 4x6 frame, within one pixel

#### Scenario: The labels come from the engine

- **WHEN** `/` is requested
- **THEN** the response HTML labels the fourth frame "11×14" and "27.9 × 35.6 cm"

#### Scenario: The six sizes on a phone

- **WHEN** `/` is opened at 390 × 664
- **THEN** the 4x6, 5x7 and 8x10 frames share one baseline, the 11x14, 16x20 and 24x36 frames share a lower one, the 24x36 frame is six times as wide as the 4x6 frame within one pixel, and the block does not scroll sideways

#### Scenario: The cm line follows the unit

- **WHEN** `/` is opened with inches selected, and then the visitor selects "cm"
- **THEN** with inches the fourth frame shows "11×14" and no visible "27.9 × 35.6 cm", and with centimetres it shows "27.9 × 35.6 cm"

### Requirement: The frame anatomy example is computed

The page SHALL explain the four measurements of a framed photo with an 8x10 image in an 11x14 frame, taking the outside size, the mat opening and the mat's overlap from the size engine, beside a drawing named "8x10 photo with a mat in an 11x14 frame: moulding, mat, mat opening and photo". Each measurement and the overlap SHALL be shown in the visitor's unit, and the response HTML SHALL hold both units.

#### Scenario: The four measurements

- **WHEN** `/` is requested
- **THEN** the response HTML lists Outside size "13 × 16 in", Frame size "11 × 14 in", Mat opening "7.5 × 9.5 in" and Image size "8 × 10 in"

#### Scenario: The four measurements in centimetres

- **WHEN** `/` is opened and the visitor selects "cm"
- **THEN** the visible measurements read "33 × 40.6 cm", "27.9 × 35.6 cm", "19.1 × 24.1 cm" and "20.3 × 25.4 cm", the overlap reads "0.6 cm smaller", and no inch measurement is visible in the example

### Requirement: No two drawings share a name

Every drawing on the page SHALL have an accessible name, and no two SHALL have the same one in any widget state.

#### Scenario: The drawings in the default state

- **WHEN** `/` is opened
- **THEN** the page has three named drawings (the preview, the six sizes, the frame anatomy) and their names differ

### Requirement: The questions are answered in the server HTML

The page SHALL show five questions, each an `h3` inside a disclosure whose answer is in the server HTML, with the first one open. An answer SHALL lead with the answer itself, a number first when the answer is a size, and sizes in centimetres SHALL come from the size engine.

#### Scenario: The questions in the server HTML

- **WHEN** `/` is requested
- **THEN** the response HTML holds five `details` elements, only the first with the `open` attribute, each with an `h3` in its `summary`, and the answer to "What are the standard frame sizes in cm?" contains "20.3 × 25.4"

### Requirement: The page says where its sizes come from

Under the widget the page SHALL state the height of the drawn wall in the visitor's unit ("8 ft" in inches, "244 cm" in centimetres), name the source of the sizes, and show the month and year the size data was last checked, taken from the size engine's check record. The response HTML SHALL hold both forms of the wall height.

#### Scenario: The proof line

- **WHEN** `/` is requested
- **THEN** the widget's footer in the response HTML contains "8 ft", "244 cm" and "last checked" followed by the month and year of the engine's check date

#### Scenario: The wall height follows the unit

- **WHEN** `/` is opened with inches selected, and then the visitor selects "cm"
- **THEN** the footer shows "8 ft" and not "244 cm" with inches, and "244 cm" and not "8 ft" with centimetres

### Requirement: The page links only to live pages

The related tools section SHALL list the live pages of the page's own hub and the live pages it must link to in other hubs (P1, P2, PH1, C1, G1), and SHALL be left out entirely, heading included, while none of them is live. The "See it on my wall" button and a sentence whose only purpose is to send the visitor to another page SHALL appear only when that page is live.

#### Scenario: No other page is live

- **WHEN** `/` is requested while only the home page is live
- **THEN** the response HTML has no "Related tools" heading, no "See it on my wall" link, and no `href` that starts with `#`

#### Scenario: Only F2 is live besides the home page

- **WHEN** `/` is requested while only the home page and F2 are live
- **THEN** the response HTML has a "See it on my wall" link and a "frame sizes on your wall" link to `/frame-sizes-on-wall`, a "Related tools" heading with one card linking there, and no `href` that starts with `#`

#### Scenario: A related page goes live

- **WHEN** the related tools section is rendered with the poster sizes page live
- **THEN** it holds the heading "Related tools", the group "Posters" and one card linking to `/poster-sizes`

#### Scenario: F2 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2 and G1 are live
- **THEN** the response HTML has a "See it on my wall" link, a "Related tools" heading with two cards, linking to `/frame-sizes-on-wall` and `/gallery-wall-planner`, and no `href` that starts with `#`

#### Scenario: F2, F3 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "Related tools" heading with three cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "Related tools" heading with four cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4, F5 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "frame and mat size calculator" link to `/frame-mat-calculator` in "Frame size by image size", a "Related tools" heading with five cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4, F5, F6 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, F6, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "frame and mat size calculator" link to `/frame-mat-calculator` in "Frame size by image size", a "Related tools" heading with six cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2, F3, F4, F5, F6, F7 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, F6, F7, G1 and the company pages are live
- **THEN** the response HTML has a "See it on my wall" link, a "frame and mat size calculator" link to `/frame-mat-calculator` in "Frame size by image size", a "Related tools" heading with seven cards, linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup` and `/gallery-wall-planner` in that order, and no `href` that starts with `#`

#### Scenario: F2 to F7, P1 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2, F3, F4, F5, F6, F7, P1, G1 and the company pages are live
- **THEN** the "Large frame sizes" column ends with "See all poster sizes." linking "poster sizes" to `/poster-sizes`, and "Related tools" holds eight cards: the Frames group linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, the Posters group linking to `/poster-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order, and no `href` starts with `#`

#### Scenario: F2 to F7, P1, P2, G1, G2 and X1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2 to F7, P1, P2, G1, G2, X1 and the company pages are live
- **THEN** "Related tools" holds nine cards: the Frames group linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, the Posters group linking to `/poster-sizes` and `/poster-board-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order, and no `href` starts with `#`

#### Scenario: F2 to F7, P1, P2, PH1 and G1 are live besides the home page

- **WHEN** `/` is requested while only the home page, F2 to F7, P1, P2, PH1, G1 to G4, X1 and the company pages are live
- **THEN** the "Stay with a standard size" column ends with "Order the print in one of the standard photo print sizes." linking "standard photo print sizes" to `/photo-print-sizes`, and "Related tools" holds ten cards: the Frames group linking to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes` and `/frame-mockup`, the Posters group linking to `/poster-sizes` and `/poster-board-sizes`, the Photo prints group linking to `/photo-print-sizes`, and the Gallery wall group linking to `/gallery-wall-planner`, in that order, and no `href` starts with `#`

#### Scenario: C1 is live with the other launch pages

- **WHEN** `/` is requested while every launch page, C1 included, is live
- **THEN** the "Related tools" cards link to `/frame-sizes-on-wall`, `/how-big-is-8x10`, `/measure-picture-frame`, `/frame-mat-calculator`, `/poster-frame-sizes`, `/frame-mockup`, `/poster-sizes`, `/poster-board-sizes`, `/photo-print-sizes`, `/canvas-sizes` and `/gallery-wall-planner` in that order, and no `href` starts with `#`

### Requirement: The description's sizes are the catalog's

Every size named in the page's meta description SHALL be a catalog size, and the range it states SHALL run from the smallest to the largest rectangular size.

#### Scenario: The description against the catalog

- **WHEN** the home page's description is compared with the catalog
- **THEN** it names 4x6 and 27x40 and no size outside the catalog

### Requirement: The widget has no detectable accessibility violations

The page SHALL pass an automated WCAG 2.2 A and AA check with no violations in the widget's default state, in the all-sizes view and with centimetres selected.

#### Scenario: The widget states are checked

- **WHEN** an automated accessibility check runs on `/` in those three states at 390 × 664 and at 1280 × 800
- **THEN** it reports no violations

### Requirement: The widget's controls are thumb-sized on a phone

When the widget is narrower than 600px, the Orientation, Preview and Next to controls SHALL each be at least 44px tall and each SHALL fill a row as wide as the widget's content (Next to sharing its row with its visible label), and at a viewport width of 360px neither the widget nor the page SHALL scroll sideways.

#### Scenario: The filters on a phone

- **WHEN** `/` is opened at 390 × 664
- **THEN** the Orientation, Preview and Next to controls are each at least 44 px tall, and the Orientation and Preview controls, and the Next to row, are each as wide as the widget's content

#### Scenario: The narrowest phone

- **WHEN** `/` is opened at 360 × 640
- **THEN** the document does not scroll sideways and no element inside the widget scrolls sideways

### Requirement: The drawings' labels are legible on a phone

In the phone layout the wall drawing's dimension labels and the all-sizes outline labels SHALL be drawn at least 12px tall on screen.

#### Scenario: Labels at 390px

- **WHEN** `/` is opened at 390 × 664, in the wall view and then in the "All sizes" view
- **THEN** each dimension label and each outline label renders at a font size of at least 12 px

### Requirement: The page's static numbers show the stored unit from first paint

A visitor whose stored unit is centimetres SHALL see the six common sizes, the anatomy example and the wall height in centimetres from the first paint, without an inch form showing first.

#### Scenario: A stored unit at load

- **WHEN** a visitor whose stored unit is centimetres opens `/` with JavaScript bundles not yet run
- **THEN** the anatomy example shows "33 × 40.6 cm" and the footer shows "244 cm", and no inch measurement of the example is visible

### Requirement: The phone preview shows the whole drawing

In the phone layout, when the preview's stage is wider than 345px, the stage SHALL grow to the drawing's own aspect ratio so that no part of the drawing is cut off at the top or bottom, as far as a pinned preview's bottom edge stays in the upper half of the viewport. Up to a stage width of 345px the stage SHALL stay 184px tall. A pinned preview SHALL NOT cover the row that has keyboard focus at any phone width.

#### Scenario: A tall frame on a wide phone

- **WHEN** `/?size=27x40` is opened at 430 × 932 and at 620 × 800
- **THEN** the drawn 27x40 frame and each dimension label lie inside the preview's stage

#### Scenario: The smallest outline on a wide phone

- **WHEN** `/?view=all` is opened at 620 × 800
- **THEN** the 4x6 outline lies inside the preview's stage

#### Scenario: A wide phone keeps the preview in the upper half

- **WHEN** `/` is opened at 620 × 800 and the last table row is scrolled into view
- **THEN** the preview is inside the viewport and its bottom edge is in the upper half

#### Scenario: Keyboard focus on a wide phone

- **WHEN** at 620 × 800 the visitor moves the selection down the table with the arrow keys to the last row
- **THEN** each focused row is fully visible below the preview

#### Scenario: A narrow phone is unchanged

- **WHEN** `/` is opened at 390 × 664
- **THEN** the preview's stage is 184 px tall

### Requirement: The drawings' labels are legible on a capped one-column stage

In the one-column layout, where the preview's stage is capped by the viewport's height to 520px wide or less, the wall drawing's dimension labels and the all-sizes outline labels SHALL be drawn at least 12px tall on screen.

#### Scenario: Labels at 800 × 600

- **WHEN** `/` is opened at 800 × 600, in the wall view and then in the "All sizes" view
- **THEN** each dimension label and each outline label renders at a font size of at least 12 px

### Requirement: The selected size stays marked in forced colors

When the browser forces its own colours, the selected row of the size table SHALL carry a visible outline or border that unselected rows do not, and in the phone layout the selected row's radio SHALL look different from the others.

#### Scenario: The table in forced colors

- **WHEN** `/` is opened with forced colors active at 1280 × 800
- **THEN** the selected row has an outline or border and an unselected row has none

#### Scenario: The phone rows in forced colors

- **WHEN** `/` is opened with forced colors active at 390 × 664
- **THEN** the checked radio's computed fill differs from an unchecked radio's, and the selected row has an outline or border that an unselected row does not

### Requirement: The table shows the stored unit from first paint

The chart table's size, other-unit and mat cells and its second column header SHALL show the visitor's stored unit from the first paint, before any of the page's script bundles have run. The server HTML SHALL hold both units for each of them, and only the stored unit SHALL be visible.

#### Scenario: The table with centimetres stored before the scripts run

- **WHEN** a visitor whose stored unit is centimetres opens `/` and its script bundles have not run yet
- **THEN** the 8x10 row's first cell shows "20.3 × 25.4 cm" and its second "8 × 10 in", the second column header shows "Inches", and no inch size is visible in the first column

### Requirement: The scale preview shows the stored unit from first paint

The wall view's two dimension labels, its size legend's main size, its reference sentence and its "Next size up" line SHALL show the visitor's stored unit from the first paint, before any of the page's script bundles have run. The server HTML SHALL hold both units for each of them, and only the stored unit SHALL be visible. The labels' positions SHALL NOT depend on the unit.

#### Scenario: The preview with centimetres stored before the scripts run

- **WHEN** a visitor whose stored unit is centimetres opens `/` and its script bundles have not run yet
- **THEN** the wall view's dimension labels read "40.6 cm" and "50.8 cm", the legend's main size reads "40.6 × 50.8 cm" (inches stay its secondary size), and no inch length is visible in the dimension labels, the reference sentence or the "Next size up" line

#### Scenario: The preview with inches stored before the scripts run

- **WHEN** a visitor with no stored unit opens `/` and its script bundles have not run yet
- **THEN** the wall view's dimension labels read "16 in" and "20 in", and no centimetre length is visible in the preview's labels, sentence or "Next size up" line

### Requirement: The forced-colors mark on the selected row takes no space

When the browser forces its own colours, the mark on the selected row SHALL take no layout space: moving the selection SHALL NOT move or resize any row, and the focus ring SHALL stay clear of the mark.

#### Scenario: Rows keep their places on the desktop

- **GIVEN** `/` with forced colors active at 1280 × 800, focus on the selected row
- **WHEN** ArrowDown moves the selection to the next row
- **THEN** every row's top and height are the same as before, to within 0.5 px

#### Scenario: Rows keep their places on a phone

- **GIVEN** `/` with forced colors active at 390 × 664, focus on the selected row
- **WHEN** ArrowDown moves the selection to the next row
- **THEN** every row's top and height are the same as before, to within 0.5 px, and the checked radio's left edge is where an unchecked radio's is

### Requirement: No cell of the size table spills into the next column

At 1280 px, in inches and in centimetres, no cell of the size table, header cells included, SHALL be wider than its box, and the table SHALL NOT scroll sideways. A header too long for its column SHALL wrap.

#### Scenario: The size table at 1280

- **WHEN** `/` is opened at 1280 × 800 in inches, then in centimetres
- **THEN** every `th` and `td` of the size table has a `scrollWidth` no larger than its `clientWidth`, and the table's box does not scroll sideways

### Requirement: Related tools take two columns on a phone

Below 528 px (33rem) of viewport width, on every page with a "Related tools" section, each hub group's cards SHALL sit in two equal columns. A card SHALL show its thumbnail and the page's name, without the question. A lone card, or the last of an odd number, SHALL take the full width. From 320 px up no name SHALL be clipped. From 528 px up the cards SHALL keep their question and their columns of at least 240 px. The question SHALL stay in the HTML at every width.

#### Scenario: The home page at 390 px

- **WHEN** `/` is shown at 390 px wide
- **THEN** the Frames group shows six cards in three rows of two, each with a thumbnail and a name and no visible question, and the one card of the Photo prints group is as wide as the group

#### Scenario: An odd group at 390 px

- **WHEN** a page whose "Related tools" has a group of three cards is shown at 390 px wide
- **THEN** the first two cards share a row and the third takes the full width

#### Scenario: Related tools on the narrowest phone

- **WHEN** `/` is shown at 320 px wide
- **THEN** the cards are in two columns, every name is whole, and the page does not scroll sideways

#### Scenario: From 528 px up

- **WHEN** `/` is shown at 528 px wide
- **THEN** each card shows its question line, in columns at least 240 px wide

#### Scenario: The question stays in the HTML

- **WHEN** `/` is requested
- **THEN** each "Related tools" card in the response HTML is an `<a href>` holding the page's name and its question

### Requirement: A page's query stays with its page

A widget that keeps its state in the address SHALL read and write only its own page's query. A move to another page without a full load, by a link or by the browser's Back and Forward, SHALL open that page with the query its own address carries, or with its defaults when it has none. It SHALL NOT change the query of the page left behind or of the page moved to, other than the keys the opened page's own widget writes for the state it opened.

#### Scenario: A link to another tool

- **GIVEN** `/change-dpi?dpi=150` is open
- **WHEN** the visitor follows the page's link to `/pixels-to-inches`
- **THEN** that page opens at 300 DPI and its address has no query string

#### Scenario: A link that carries its own query

- **GIVEN** a widget page is open with a query
- **WHEN** the visitor follows a link to another widget page whose address carries a query of its own
- **THEN** the other page's widget shows the state of the link's query, and the address keeps that query

#### Scenario: Back to a page with a query

- **GIVEN** the visitor went from `/pixels-to-inches?px=1800x600&dpi=72.5` to `/change-dpi` by a link
- **WHEN** they press the browser's Back button
- **THEN** the address is `/pixels-to-inches?px=1800x600&dpi=72.5` again and the widget shows 72.5 DPI

#### Scenario: Back to the chart from the art prints

- **GIVEN** the visitor went from `/?size=11x14` to `/art-print-sizes` by a link
- **WHEN** they press the browser's Back button
- **THEN** the address is `/?size=11x14` again and 11x14 is the checked size
