# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/gallery-ideas.ts`): `ROOMS` (four rooms with `id`, `name`, three `sizes` and `defaultSize`, and their templates), `roomIdeas(room, size)` (`piece`, `stairs`, `ideas` with `frames`, `box`, `share`, `step`, and `notOffered` with each step's `reason`, `width`, `share` and `top`), `tvSize`, `nosing`, `FIT`, `CEILING_CLEAR`, `HEADBOARD`, `TV_CENTRE`, `STAIR` and `IDEAS_CHECK` (date `2026-12-04`). Lengths in inches, `x` across from the piece's centre (from the foot of the flight on stairs), `y` up from the floor. From `gallery.ts` and `scene.ts`: `GALLERY_GAP`, `ABOVE_SOFA`, `CENTRE_LINE`, `WALL_HEIGHT`, `SOFA`; from `frames.ts`: `MOULDING`, `findFrame`; from `units.ts`: `toCm`, `writeSize`.
- P2 (`components/poster-board-sizes/`, `app/poster-board-sizes/`): the closest sibling and the pattern for the pure `answer.ts`, the drawing in both units, the page, the table, the Open Graph image and the tests.
- Shared UI: `WidgetCard`, `SizeTable` (`selectable={false}`), `FAQ`, `Breadcrumbs`, `U` (both units in the HTML, `<html data-unit>` shows one), `RelatedTools`, `IfLive`, `PageLink`, `UpdatedLine`; `breadcrumbTrail`, `breadcrumbJsonLd`, `pageMetadata`; `ogFonts`. The chip style (`fs-chip`) from P1 and P2.
- The approved canvas: Main and Phone390 are the page, PhoneFirst the phone's first screen, Widget the widget, Scene the drawing, the W- boards the states (bedroom, TV, stairs, king, cm), the Sizes boards every idea at every size, PhoneStairs the 16-step flight on a phone. Handoff is not built (proposal, "Hand-off").

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the engine; every sentence the widget and the room sections build comes from one pure, unit-tested module.
- The default state, every idea picture and the bed table are in the server HTML, in both units, and need no script.
- No two images on the page share a label, and none names a length, so the labels are the same in both units.
- Going live changes other pages only through the site map (G1's and X1's Related tools, the footer, the sitemap).

**Non-Goals:**

- Engine changes. Phase 1 covers every number.
- Opening an idea in G1, and any change to G1's code (proposal, "Hand-off").
- Widget state in the URL. The canvas's hand-off query was for G1; G2 itself keeps none, as P1 and P2.
- Dragging, nail marks, a wall photo or a custom size in G2.
- Changing `ui/sample-room.tsx` or F2, F7 and G1's room (BL-51).

## Decisions

### 1. State: room, size and idea

`useState<{ room: RoomId; size: string; idea: string }>` starting at `living`, `sofa`, `row3`. The rules are two pure functions in `answer.ts`, so they are tested in Node:

- `pickRoom(id)`: the room's `defaultSize` and its first offered idea.
- `pickSize(state, size)`: the new size, keeping `state.idea` when the new size offers it, otherwise its first offered idea.
- Picking a card sets the idea.

Every size offers at least one idea today, so "first offered" always exists; `answer.test.ts` pins it for all twelve sizes. The unit is not widget state: every length is written in both units through `U` (HTML) or a pair of `u-in` / `u-cm` spans (marks on the drawing), as P2 does. The server HTML is final in both units.

### 2. Words: a pure `components/gallery-ideas/answer.ts`

Every string the widget, the room sections, the bed table and the labels show, built from `roomIdeas`, each length as `{ in, cm }`:

- **Lengths.** Inches to one decimal with a trailing .0 dropped (`60 in`, `88.7 in`, `13.4 in`); cm with `toCm` (`152.4 cm`, `66 cm`). Sizes `60 × 22 in`, `56.7 × 31.9 in`.
- **Frames.** The idea's frame ids counted and ordered by count, fewest first: `3 × 16x20`, `24x36 + 4 × 11x14`. The step's label lists the same ids without counts: `16x20`, `24x36 + 11x14`.
- **Chips.** Rooms from `Room.name`. Sizes: sofa and bed `<value> in` over the size's name; TV `<value>` as a length over "TV, diagonal" ("165.1 cm" in cm mode, as the canvas writes it); stairs `<n> steps` over `Run <n × 11>`. The size group's label: "Sofa width", "Bed (mattress width)", "TV size", "Steps in the flight".
- **Readout.** Heading `<idea> in <label>`. Fit line: over a piece `<w> wide, about <share>% of the sofa | bed | TV`; beside a TV `<w> wide with the TV, the frames 3 in from its sides`; on stairs `<w> wide, about <share>% of the <run> run`. Shares are whole percent (`Math.round`). Rows:
  - sofa and bed: Frames, Group (`box.w × box.h`), Top edge (`box.y + box.h` from the floor), Above the sofa / Above the headboard (`ABOVE_SOFA`);
  - TV, above: Frames, Group, Bottom edge (`box.y`), Above the TV;
  - TV, beside: Frames, Each column (one side's frames' box), Column centres (`TV_CENTRE`), TV screen (`piece`);
  - stairs: Frames, Group (`box.w` "along the stairs" for a single row; width × one pair's height for pairs), Frame centres (`CENTRE_LINE` "above the steps"), Each next frame or pair (the first two items' left edges apart, and that times `STAIR.rise / STAIR.run` up), Starts (`box.x` "from the foot of the stairs").

  Climbing pairs differ, as the canvas writes them: their Group is the group's width × one pair's height (`89 × 55 in` for 18x24), and so are their card and caption.

- **Cards.** Name, label, and `<w × h>, <share>%` (`<w>` alone beside a TV; `<w>, <share>%` for a single row on stairs). Radio name `<idea>, <label>`.
- **Not-fit lines** (spec "A template that does not fit says why"): from `notOffered[].steps`, the first `ceiling` step (`in <step> it would reach <top>, above the ceiling's 6 in margin`), the first `over-three-quarters` step (`in <step> it is <share>% of the <piece>, more than three-quarters`), and, with no such step, the last `under-half` step (`in <step> it is only <share>% …`, prefixed "even" when no ceiling step came first), joined by "; ".
- **Labels.** They name no length except a TV's size, which is its product name and reads the same in both units. `<idea> in <label> frames above a three-seat sofa | queen bed | 65 in TV`, `… beside a 65 in TV`, `… on a 14-step staircase`; the piece is the size's name in lower case ("65 in TV", "14 steps" becomes "14-step staircase"). The widget prefixes "Gallery wall layout: ", the family figure "Family photo gallery wall: ".
- **Captions and the bed table.** Captions: name, frames, `<w × h>, <share>% of the <piece>` (a single stair row `<w> wide, <share>% of the run`; beside a TV `<w> wide with the TV`). Bed table cells `<label> · <w × h>` or "Does not fit".
- **Copy numbers.** The answer, the room paragraphs, the stair sentence, the family photo size, the TV column in the FAQ and the dining room's 60 in come from the same functions over `roomIdeas`, so an engine change changes the copy or fails a test. The mirror's "about 26 in across" (the 24x36 frame's outside width) is `findFrame("24x36").w + 2 × MOULDING`.

### 3. The drawing: `components/gallery-ideas/room-scene.tsx`

- One SVG in inches per room, y flipped (`svgY = top − y`). Sofa, bed and TV rooms: a `viewBox` 144 in wide, centred on the piece (`x` from −72), 100 in tall (the 96 in wall and a 4 in floor band), as the canvas Scene draws it. Stairs: the run plus an 18 in landing at each end wide, and from the floor to the group's top plus 12 in tall, so the whole flight always fits (PhoneStairs).
- Shapes ported from the canvas Scene in the site's colour tokens: wall, ceiling shade, baseboard and wood floor; the cushioned sofa at the size's width and `SOFA.back`; the bed with its headboard to `HEADBOARD` and the nightstands and lamp; the TV screen and its console; the stairs as a stepped polygon with oak nosings and the nosing line dashed. Each frame is a rect of its outside size with an inner art rect inset by `MOULDING`.
- `ui/sample-room.tsx` is not reused: its sofa is fixed at 84 in and its floor sits at a different height in a stretched viewBox. Changing it would touch F2, F7 and G1. BL-51's refs gain this component, so a later change can give the other pages the same room.
- Marks (the big drawing only, `thumb` off): the group's width above it, the 8 in to the piece (or the 3 in beside a TV), and on stairs the 57 in from the middle item's centre to the nosing line, with two dots. Their text is HTML pills placed in percent over the SVG, each holding a `u-in` and a `u-cm` span, so the text keeps its CSS size at any scale (a 16-step flight is drawn at about 1.7 px per inch on a phone). Lines are SVG strokes with `vector-effect: non-scaling-stroke`.
- The wrapper is `role="img"` with the label from `answer.ts`; with `decorative` (card pictures) it is `aria-hidden` instead. Nothing inside it is interactive.
- Alternative: positioned `span`s for every shape, as the canvas draws it. Rejected: the site's drawings are SVG (F1, F6, P1, P2), and in inches the engine's rectangles go in unchanged. Only the text labels stay HTML.

### 4. The widget: `components/gallery-ideas/gallery-ideas.tsx`

- A client component in `WidgetCard`, titled "Gallery wall layout ideas that fit" (the card's `h2`). Controls: two `role="group"` chip sets labelled "1 · Room" and "2 · <size question>", `button aria-pressed` chips. Main: the scene, the readout in an `aria-live="polite"` region (`h3` heading, the fit line, a `dl`), the planner link and hint. Side: a `fieldset` with the legend "3 · Ideas that fit (<n> of <m>)", one `label` per card holding a visually hidden radio (named by `answer.ts`) and a decorative scene, then the not-fit lines.
- One DOM. Container queries as the canvas's `ideas.css`: from 560 px of card width the rooms are four across, the controls two columns and the cards one column beside the main column; below it the rooms are 2 × 2, the sizes 3 across and the cards two across under the readout.
- The planner link is a plain `<a href="/gallery-wall-planner">` styled as the secondary button, with the owner's wording (task 1.1).

### 5. The page: `app/gallery-wall-ideas/page.tsx` and `gallery-ideas.css`

- A server component, `metadata` from `pageMetadata(livePage("G2"))`. Breadcrumbs from `breadcrumbTrail(G2)` for both the visible `Breadcrumbs` and `breadcrumbJsonLd`, so they read Home › Gallery wall › Gallery wall ideas, "Gallery wall" linking to the hub head G1. `UpdatedLine` as every live page.
- The answer and each section's copy from the canvas, lengths through `U`, numbers from `answer.ts`; frame sizes in the copy link to `/` with `PageLink`.
- The room sections' pictures: `RoomScene thumb` with its label in a `figure` with the caption, for every offered idea at the room's default size, in a responsive grid (`i-gal`). The family photo figure is the queen's Grid of six with its own label.
- The bed table: `SizeTable` with `selectable={false}`, title "Group size by bed", meta "8 in above a 48 in headboard" through `U`, four columns. P2's approach to BL-128: G2's CSS sets the columns' widths so "18x24 + 8x10 · 116.8 × 68.6 cm" fits at 1280, and the content e2e checks no cell spills in either unit.
- Questions: `FAQ`, five items from the canvas, the first open; lengths through `U`. The source line under it: the canvas sentence with the month from `IDEAS_CHECK.date` in UTC ("December 2026"), as P1 and P2 do.
- `RelatedTools current="G2" outside={["F1"]}`.

### 6. Open Graph image: `app/gallery-wall-ideas/opengraph-image.tsx`

P2's layout: the `h1` in large type and, at true scale, the three-seat sofa with the Row of three in 16x20 above it (from `roomIdeas("living", "sofa")`), drawn as flat shapes the image renderer supports, and the logo mark. 1200 × 630, built at build time with `ogFonts`, under 300 KB. Alt "Three 16x20 frames at true scale above a three-seat sofa", distinct from every picture's label.

### 7. Going live

`site-map.ts` sets G2 `live: true` with the guide's title, `h1` and description and `lastModified` the merge date. Everything else follows from the site map: the footer's Gallery wall group, the sitemap, the hub nav's current marker, and G1's and X1's Related tools (both list their hub's live pages).

## Risks / Trade-offs

- [The planner link no longer promises the idea opens in G1] → The owner approves the wording first (task 1.1); the full hand-off is its own Tracker row.
- [A 16-step flight on a 358 px card is small] → about 1.7 px per inch, as the canvas's board l draws it; marks keep their CSS size and only the middle frame's 57 in mark is drawn.
- [The drawn room is a second room drawing beside `SampleRoom`] → BL-51 already plans one shared room; its refs gain G2's.
- [Labels name sizes, not lengths] → the guide's formula puts a length in the true-scale alt; G2's labels use the furniture's name ("three-seat sofa") so they read the same in both units, as P2's do.
- [Copy drift from the engine] → every number in the copy comes from `answer.ts`, whose tests pin the canvas's strings.
- [Test edits beyond the list] → any other test that fails when G2 goes live goes to the owner before it is edited (task 1.1).

## Migration Plan

None. G2 goes live in the PR that adds it; there is no redirect, since `/gallery-wall-ideas` has never served a page.

## Open Questions

For the owner in task 1.1: the planner link's wording, and the off-canvas items the proposal lists.
