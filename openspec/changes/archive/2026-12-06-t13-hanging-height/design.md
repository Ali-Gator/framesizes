# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/hanging.ts`): `hangPlace`, `whyNoHang` and `hangFrame` over a `HangQuestion` (`height`, `width`, `hanger`, `spot`, `ceiling`), giving a `Hung` (`frame`, `centre`, `nails` with `height` and `across`, `noNail` including `"no-width"`, `clear`, `tight`); `ABOVE_FURNITURE` (8 to 10 in), `CENTRE_RANGE` (57 to 60 in), `CEILINGS` (96, 108, 120) and `HANGING_CHECK` (date `2026-12-06`). From `scene.ts`: `CENTRE_LINE`, `ABOVE_SOFA`, `SOFA.back`; from `gallery-ideas.ts`: `HEADBOARD`, `CEILING_CLEAR`; from `gallery.ts`: `Hanger`, `NoNail`; from `units.ts`: `readLength`, `inEighths`, `toCm`, `CM_PER_INCH`.
- F4 (`components/measure-frame/`): the reducer for typed fields that tell empty from unreadable and keep the exact value across a unit switch.
- F7 (`components/frame-mockup/`): the phone tab buttons (`mk-tabs`, `aria-expanded`, `aria-controls`) below 48 rem.
- G2 (`components/gallery-ideas/`, `app/gallery-wall-ideas/`): the pure `answer.ts`, HTML pills over an SVG in inches, the page, the source-line month and the Open Graph image.
- F2 and G1: `.wf-num` fields under the pending marker with `useUnitSettled`, and their `IfLive page="G3"` links.
- Shared UI: `WidgetCard`, `FAQ`, `Breadcrumbs`, `U`, `RelatedTools`, `PageLink`, `UpdatedLine`; `breadcrumbTrail`, `breadcrumbJsonLd`, `pageMetadata`; `ogFonts`; `fs-seg`, `fs-field`, `fs-input`, `fs-result`.
- The approved canvas: Main and Phone390 are the page, PhoneFirst the phone's first screen, Hang the widget and its drawing, StWall, StCm, Switch, StSofa, StBed and StRings the answered states, NoNail, NoAnswer and Ceiling the message states, PhoneTabs the phone groups.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the engine; every sentence the widget and the copy build comes from one pure, unit-tested module.
- The default state is in the server HTML, in inches, and reads right with centimetres stored once the fields convert.
- One DOM for desktop and phone; one drawing, one label.
- Going live changes other pages only through the site map (Related tools, the footer, the sitemap, llms.txt) and the `IfLive` links already in G1 and F2.

**Non-Goals:**

- Engine changes. Phase 1 covers every number.
- Widget state in the URL. G3 keeps none, as G2, P1 and P2.
- The canvas's options B, more furniture chips, frame size chips.
- Changing F2's Related tools list or `ui/sample-room.tsx` (BL-51).

## Decisions

### 1. State: a reducer in `components/hanging-height/state.ts`

```ts
type Field = "height" | "width" | "drop" | "inset" | "furniture";
interface State {
  spot: "wall" | "above";
  hanger: "one" | "two";
  ceiling: (typeof CEILINGS)[number];
  fields: Record<Field, string>; // as typed, in the unit shown
  exact: Partial<Record<Field, number>>; // inches a unit switch wrote, kept until the field changes
  tab: "where" | "frame" | "hanger" | "ceiling"; // phone only
}
```

`INITIAL`: open wall, one hook, 96 in, height "22", furniture "34", the rest empty, tab "hanger". Actions: `spot`, `hanger`, `ceiling`, `type` (clears that field's `exact`), `chip` (furniture to `SOFA.back` or `HEADBOARD`, written in the unit), `unit` (from, to), `tab`.

A field reads as `{ empty }`, `{ bad }` or `{ inches }`: `exact` first, then `readLength` on the text, divided by `CM_PER_INCH` in cm. The engine question takes `null` for an empty or bad drop, width or inset, and `NaN` for a bad height or furniture, so `whyNoHang` gives "height" or "furniture" for both empty and bad, as the canvas does. The page then picks the message (decision 2) from the engine's reason and the read: a bad or negative drop is "a number, 0 or more", a drop at or above the height "less than the frame's height"; a bad width or inset marks its field invalid, an empty one does not.

The unit action rewrites each non-empty readable field: inches to `toCm` (one decimal), cm to `inEighths`, and stores the inches in `exact`, so 22 → 55.9 → 22 never drifts. Switching place, hanger or ceiling keeps every field. The same reducer drives desktop and phone; `tab` is ignored above 48 rem.

- Alternative: hold inches in state and format on render. Rejected: the visitor's own text ("22 1/2") would be rewritten on every keystroke.

### 2. Words: a pure `components/hanging-height/answer.ts`

Every string the widget shows, from `hangPlace`, `whyNoHang` and `hangFrame`, each length as `{ in, cm }`: inches with `inEighths` ("68¼ in"), cm with `toCm` ("193 cm", "167.6 cm").

- **Answer.** `ok`: label "Nail height" and "above the floor, at the frame's centre", or with two nails "Both nails at" and "above the floor, <apart> apart: <half> left and right of the centre" (apart from the nails' `across`). `pending`: the no-nail line (spec table), mapping `NoNail | "no-width"` and the drop's read. `error`: "No nail height" and the `NoHang` line, the floor depth `−frame.y`, the ceiling line the frame's top and the ceiling.
- **Rows.** Top of the frame, Centre, Bottom, Gap above the <sofa | headboard | furniture> (`ABOVE_SOFA`, above only), Room under the ceiling (`clear`). None on an error.
- **Furniture name.** "sofa" when the furniture reads `SOFA.back` to the nearest eighth, "headboard" for `HEADBOARD`, otherwise "furniture". The chips' pressed state uses the same test.
- **Tight.** "The top is <clear> from the <n> ft ceiling. Leave <CEILING_CLEAR> or more, or pick a smaller frame."
- **Label and caption.** The label follows the state in the shown unit ("A 22 in frame on the wall, from 46 in to 68 in, nail at 66 in", "An empty wall, floor to ceiling" on an error); the widget passes the one for its unit. The caption: "Drawn to scale, floor to ceiling. " then "The dashed line is <57> from the floor." or "The frame's bottom sits <8> above the <name>.", then "The frame's width is a guess until you type it." with no width.
- **Tabs.** Where: "Open wall", "Sofa", "Headboard", the length or "–"; Frame: the height or "–"; Hanger (titled "D-rings" with two): "<drop> drop" or "No drop"; Ceiling: "<n> ft".
- **Copy numbers.** The answer paragraph, the formulas and their sums, the common cases, the mirror and the D-ring example come from the same functions over fixed questions (22 in frame with a 2 in drop on the wall, over `SOFA.back` and `HEADBOARD`; 26 × 38 in over `HEADBOARD`; 20 × 26 in on two D-rings; a 30 in mirror), so an engine change changes the copy or fails a test. The formula's cm sum adds the rounded terms ("144.8 + 27.9 − 5.1 = 167.6 cm"), as the canvas writes it, and the test checks the sum equals the engine's nail in cm.

### 3. The drawing: `components/hanging-height/hang-scene.tsx`

- One SVG in inches, `viewBox` 168 in wide and the ceiling plus a 4 in floor band tall, y flipped (`svgY = ceiling − y`), frame centred at x 84. Shapes ported from the canvas Hang board in the site's colour tokens: ceiling line, baseboard, wood floor, lamp at x 16 and plant at x 152, the cushioned sofa (furniture under 40 in) or the bed with its headboard (40 in and up) at the furniture's height, the dashed 57 in line on an open wall, the frame (outside rect, art inset by `min(1, h/6, w/6)`), the dashed outline on a floor or ceiling refusal, the measuring lines and the nails. With no width the frame is drawn `height × 18/22` wide.
- Text is HTML pills placed in percent over the SVG, each with `u-in` and `u-cm` spans, so it keeps its CSS size at any scale. Lines use `vector-effect: non-scaling-stroke`.
- **Phone crop, one image.** Below 48 rem the stage shows the central 100 in: the stage clips, the SVG and the frame-relative pill layer are 168% of the stage wide and shifted left by 34/168 of their width. The lamp and plant fall outside the crop, as on the canvas's phone boards. The edge pills ("8 ft ceiling", "57 in centre line") sit in a second layer pinned to the stage's own edges, at the same height in percent, since both layers have the same height. One SVG keeps one label on the page.
- The SVG is `role="img"` with the label from `answer.ts`; the pill layers are `aria-hidden`. The figure's caption is a `figcaption`.
- Alternative: two SVGs, 168 in and 100 in, swapped by CSS. Rejected: two images with one label break "no two images share a label" in the server HTML.

### 4. The widget: `components/hanging-height/hanging-height.tsx`

- A client component in `WidgetCard`, titled "How high to hang a picture on the wall". Groups as `fieldset`s with legends "1 Where it hangs", "2 The frame", "3 The hanger", "4 The ceiling"; switches as `fs-seg` radiogroups; chips as `button aria-pressed`; fields as `fs-input` with `inputmode="decimal"`, `aria-invalid`, the unit after them, and the `.wf-num` wrapper so a stored cm hides digits until `useUnitSettled` lifts the marker.
- The answer in an `aria-live="polite"` region: the `fs-result`, the pending line, or a `role="alert"` box; the rows as a `dl`; the tight box.
- Layout as the canvas's `hang.css`: from 48 rem a grid with areas "ctl ans" / "ctl pic" / "ceil pic" (the ceiling group under the fields); below it one column ordered drawing, tabs, the open group, the answer. Tabs are `button aria-expanded aria-controls`, hidden from 48 rem. As F7's `open(p)`, each group gets an open class from `tab`, and CSS hides the groups without it only below 48 rem, never the `hidden` attribute: the server cannot tell a phone, so the desktop HTML must hold all four groups visible. A media query, as F7, not a container query, since the switch is the viewport's.
- The unit comes from `useUnit()`; a layout effect dispatches `unit` when it changes, as F4.

### 5. The page: `app/how-high-to-hang-pictures/page.tsx` and `hanging-height.css`

- A server component, `metadata` from `pageMetadata(livePage("G3"))`. Breadcrumbs from `breadcrumbTrail(G3)` for both the visible `Breadcrumbs` and `breadcrumbJsonLd`. `UpdatedLine` as every live page.
- The canvas's copy, lengths through `U` with numbers from `answer.ts`. The steps as an `ol`; the formulas as two rule cards; the four `h3`s; the sofa figure an inline SVG at true scale (16x20 outside 18 × 22 in over an 84 in sofa) with its label and `figcaption`.
- Questions: `FAQ`, five items, the first open. The source line under it with the names from the proposal and the month from `HANGING_CHECK.date` in UTC ("December 2026"), as G2.
- `RelatedTools current="G3" outside={["F2"]}`.

### 6. Open Graph image: `app/how-high-to-hang-pictures/opengraph-image.tsx`

G2's layout: the `h1` in large type and, at true scale, a wall from the floor to 96 in with a 16x20 frame (18 × 22 in outside) centred on the dashed 57 in line, drawn as flat shapes the image renderer supports, and the logo mark. 1200 × 630, built at build time with `ogFonts`, under 300 KB. Alt "16x20 frame at true scale on a wall, its centre 57 inches from the floor".

### 7. Going live

`site-map.ts` sets G3 `live: true` with the guide's title, `h1` and description and `lastModified` the merge date. Everything else follows from the site map. G1 and F2 replace `GAP_TOP = 10` with `ABOVE_FURNITURE.max` (BL-175); their HTML does not change.

## Risks / Trade-offs

- [The phone crop shifts the SVG by a fixed fraction] → the frame is always centred at x 84, so the central 100 in always holds it; frames wider than 100 in are rare and the crop shows their middle. An e2e checks no sideways scroll at 390.
- [A stored-cm visitor sees "22" before hydration] → `.wf-num` and the pending marker hide the digits until the fields convert (site-shell's requirement), with an e2e.
- [The canvas's messages change in three places (inset, cm, glyphs)] → listed in the proposal for the owner (task 1.1).
- [Copy drift from the engine] → every number in the copy comes from `answer.ts`, whose tests pin the canvas's strings.
- [Test edits beyond the list] → any other test that fails when G3 goes live goes to the owner before it is edited (task 1.1).

## Migration Plan

None. G3 goes live in the PR that adds it; `/how-high-to-hang-pictures` has never served a page. The IndexNow job picks up the new sitemap URL after deploy.

## Open Questions

For the owner in task 1.1: the off-canvas items the proposal lists and the four test edits.
