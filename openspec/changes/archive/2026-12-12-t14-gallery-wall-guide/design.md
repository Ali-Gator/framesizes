# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (`@framesizes/sizes`): `TEMPLATES` (ids `row-of-three`, `grid-of-four`, `grid-of-nine`, `one-big-two-each-side`, `two-rows`), `layoutTemplate(stack, gap, wall, furniture)`, `DEMO_ROOM` (the 144 × 96 in wall, the 84 in sofa at `x` 30 with its back at 34 in), `GALLERY_GAP`, `CENTRE_LINE`, `ABOVE_SOFA`, `ABOVE_FURNITURE`, `FIT`, `MOULDING`, `SOFA`, `WALL_HEIGHT`; `toCm` and `writeSize` from `units.ts`. Lengths in inches, `y` up from the floor.
- G2 (`components/gallery-ideas/`, `app/gallery-wall-ideas/`) and G3 (`components/hanging-height/`, `app/how-high-to-hang-pictures/`): the closest siblings and the pattern for a pure `answer.ts`, a drawing in inches with HTML marks in both units, the page, the Open Graph image and the tests. G3's widget is the pattern for a label that follows the unit (`useUnit`).
- `lib/url-state.ts` (`useSearch`, `replaceSearch`): F1's query state. Its server snapshot is `""`, so the static HTML is the default and the picks apply after hydration.
- Shared UI: `WidgetCard`, `FAQ`, `Breadcrumbs`, `U`, `RelatedTools`, `PageLink`, `UpdatedLine`; `breadcrumbTrail`, `breadcrumbJsonLd`, `jsonLdScript`, `pageMetadata`; `ogFonts`; the chip and segmented-control styles.
- The approved canvas: Main and Phone390 are the page, PhoneFirst the phone's first screen, Mini the mini planner, Wall the room drawing and the step pictures, Closeup the close-ups, the M- boards the states (open wall, small, gap 2, cm, back), Tpl every template, Steps the labels. Handoff shows a link only. `engine.js` is a canvas copy of the engine; the page uses the engine itself.

## Goals / Non-Goals

**Goals:**

- Every number on the page comes from the engine; every sentence the mini planner and the steps build comes from one pure, unit-tested module.
- The default state, every step drawing and all copy are in the server HTML, in both units, and need no script.
- The first guide page sets up what later guides reuse: the `published` date, article tags, `Article` data and the byline.
- Going live changes other pages only through the site map (Related tools on G1, G2, G3 and X1, the footer, the sitemap, llms.txt).

**Non-Goals:**

- Engine changes.
- Opening the visitor's pick in G1 (T29), nail heights (Q2 B), photos (Q5 B), a named author (Q6 B).
- Changing G2's `room-scene.tsx`, G3's `hang-scene.tsx` or `ui/sample-room.tsx` (BL-51).

## Decisions

### 1. State: layout, spot and gap in the query

`{ layout: TemplateId; spot: "sofa" | "open"; gap: 2 | 3 }`, default `one-big-two-each-side`, `sofa`, `3`. Two pure functions in `components/gallery-guide/picks.ts`:

- `readPicks(search)`: each of `layout`, `spot`, `gap` read on its own; a missing or unknown value takes that pick's default.
- `writePicks(picks)`: `layout=…&spot=…&gap=…`, or `""` when all three are the default, so the default page has no query.

The widget reads `useSearch()` and writes with `replaceSearch()`; nothing else holds the picks. `replaceState` adds no history entry, so following the planner link and pressing back returns to the URL with the picks (the bfcache or a fresh load both read it). The canonical comes from the site map, so it never carries the query.

Alternative: `useState` and no query. Rejected: the canvas's board h asks back to keep the picks, and a reload after the planner loses them.

### 2. Words: a pure `components/gallery-guide/answer.ts`

Every string the mini planner, the steps, the captions and the labels show, each length as `{ in, cm }`:

- **Lengths.** Inches to one decimal with a trailing .0 dropped (`46 in`, `39.5 in`); cm with `toCm` (`116.8 cm`, `160 cm`). Sizes `46 × 27 in`.
- **Layout.** `layoutTemplate(template.stack, gap, DEMO_ROOM.wall, spot === "sofa" ? DEMO_ROOM.sofa : null)`, its frames and box. The group's width and height, bottom and top; the share `Math.round(w / SOFA.width × 100)`; `small` when `w / SOFA.width < FIT.min`.
- **Frames label.** From the template's leaves: counts by size, the single size first, as the canvas writes them: "3 × 11x14", "4 × 11x14", "9 × 8x10", "18x24 + 4 × 8x10", "11x14, 16x20, 11x14 over 3 × 10x8" (the two-rows label spells its rows). Pinned per template in the test.
- **Readout.** Heading `<name>, <gap> gaps`. Fit line: above the sofa `<w> wide, about <share>% of the sofa`, plus `: under half, so it looks small here.` when small; on the open wall `Centre 57 in from the floor`. Rows: Frames, Group, Above the sofa (`ABOVE_SOFA`, sofa only), Bottom edge and Top edge (`… from the floor`). Note: two-thirds is `Math.round(SOFA.width × FIT.target)`.
- **Drawing label.** `<name>, <w> wide and <h> high, 8 in above an 84 in sofa` or `…, centred 57 in from the floor on an open wall`, in the shown unit; "an" before 84 in and "a" before 213.4 cm, as the Where option.
- **Step numbers.** Two-thirds, half and three-quarters of `SOFA.width` from `FIT`; the 8x10 and 18x24 outside sizes from `MOULDING`; the default layout's width at 2 and 3 in; `CENTRE_LINE`, `ABOVE_FURNITURE`, `SOFA.back + ABOVE_SOFA`. The page writes them through `U`, so an engine change changes the copy or fails a test.
- **Labels.** The six step labels are constants without lengths (proposal, off-canvas items).

### 3. The mini planner: `components/gallery-guide/mini-planner.tsx`

- A client component in `WidgetCard` titled "Try a layout before you buy". `WidgetCard` gains `level?: 2 | 3` (default 2); G4 passes 3, since the card sits under step 3's `h2`.
- "1 · Layout": a `fieldset` with a legend and five `label`s, each a visually hidden radio named by the template and a decorative thumb (the template's frames scaled into a 60 × 40 box, `aria-hidden`). "2 · Where" and "3 · Gap between frames": the shared segmented control. The gap options are lengths in both units through `U`; the Where option is a whole phrase per unit ("Above an 84 in sofa" in a `u-in` span, "Above a 213.4 cm sofa" in a `u-cm` span), since its article changes with the unit.
- Main: the room drawing (decision 4). Side: the readout in an `aria-live="polite"` region (a `p` heading, the fit line, a `dl`, the note), then the planner link styled as the secondary button with its hint.
- The drawing label follows `useUnit()` (an `aria-label` cannot hold both units); the server renders inches, as G3's widget does.
- Layout by container queries, as the canvas's `ideas.css`: from 640 px of card width the side column sits right of the drawing and the two segmented controls side by side; below it everything stacks and the five cards wrap three over two.

### 4. The room drawing: `components/gallery-guide/guide-scene.tsx`

- One SVG in inches, `viewBox` 144 × 100 (the 96 in wall and a 4 in floor band), y flipped (`svgY = 96 − y`), as the canvas's Wall component lays it out. Shapes ported from that component in the site's colour tokens: the ceiling shade, the lamp and its light, the plant, the baseboard, the oak floor and, above the sofa, the cushioned 84 in sofa. Each frame is a rect of its outside size with an inner art rect inset by `MOULDING`; a paper template is a light rect with tape and a hook dot.
- `art` picks a step picture: `measure` (no frames; tapes on the wall and sofa, the 56 in box and its pills), `paper`, `height` (the tape to 42 in, the 8 in mark, the dashed 57 in line), `level` (the 18x24 framed with a level, the rest paper). No `art` is the mini planner, with its marks.
- Marks: HTML pills placed in percent over the SVG, each with a `u-in` and a `u-cm` span, so text keeps its CSS size at any width; lines are SVG strokes with `vector-effect: non-scaling-stroke`. Same approach as G2.
- The wrapper is `role="img"` with its label; nothing inside it is interactive.
- `components/gallery-guide/closeup.tsx`: the two close-ups (step 2's two frames with their outside sizes, step 4's gaps), the same way.
- Alternative: reuse G2's `RoomScene` or G3's `HangScene`. Rejected: G2's is driven by `roomIdeas` with its own idea list, G3's wall is 168 in wide; changing either touches a live page. BL-51 already plans one shared room; its refs gain this component.

### 5. The page: `app/guides/how-to-make-a-gallery-wall/page.tsx` and `guide.css`

- A server component, `metadata` from `pageMetadata(livePage("G4"))`. Breadcrumbs from `breadcrumbTrail(G4)` for the visible `Breadcrumbs` and `breadcrumbJsonLd`, then `articleJsonLd(G4)`.
- The byline: `By <PageLink id="A1">Frame Sizes</PageLink> · <UpdatedLine id="G4" inline />`. `UpdatedLine` gains `inline`, which renders `<span>Updated <time></span>` in place of its `p`, so the "Updated" element still starts with "Updated" and `updated-line.spec.ts` needs no change. No `UpdatedLine` at the end of `main`.
- Seven `section`s with `id="step-<n>"`, each an `h2` with its number in an `aria-hidden` span, a paragraph, a `dl` of its numbers and a `figure` with the drawing and its `figcaption`; step 3 holds the mini planner in place of a figure. Desktop: text left, figure right, step 3 full width; phone: one column.
- Questions: `FAQ`, four items, the first open, then the follow-up line. `RelatedTools current="G4" outside={["F1"]}`.
- The canvas copy goes in as drawn, then through `humanizer:humanizer` (task 4.4).

### 6. Site support for guides

- `PageSeo` gains `published?: string`. `checkSiteMap` reports a live `/guides/` page without it, or with it after `lastModified`.
- `headTags` sets `openGraph.type` "article" with `publishedTime` and `modifiedTime` when the entry has `published`; otherwise "website" as today. Next renders the `article:` tags from those fields.
- `articleJsonLd(page)`: `Article` with `headline` the `h1`, `image` `absoluteUrl(path + "/opengraph-image")`, `datePublished`, `dateModified`, and `author` and `publisher` the organization node the home page uses (`name`, `url`). The content e2e requests that image URL and expects 200 `image/png`; if the bare path does not answer, the helper takes the URL from the built `og:image` instead (task 4.3).

### 7. Open Graph image: `opengraph-image.tsx`

G3's layout: the `h1` in large type and, at true scale, the 84 in sofa with the default layout above it (from `layoutTemplate`), as flat shapes the image renderer supports, and the logo mark. 1200 × 630, built at build time with `ogFonts`, under 300 KB. Alt "One 18x24 and four 8x10 frames at true scale above a sofa".

### 8. Going live

`site-map.ts` sets G4 `live: true` with the guide's title, `h1` and description, `published` and `lastModified` the merge date. Everything else follows from the site map: the footer's Gallery wall group, the sitemap, llms.txt, the hub nav's current marker, and the Related tools of G1, G2, G3 and X1 (English only).

### 9. BL-165

`gallery-wall-planner/page.tsx`'s `TWO_THIRDS` and `state.ts`'s `fits: box.w * 1.5` read `FIT.target` (`SOFA.width × FIT.target`, `box.w / FIT.target`). G1's numbers stay the same; its tests cover it.

## Risks / Trade-offs

- [The byline moves the "Updated" date off the end of `main`] → seo-base's requirement gains the guide case; the date stays the page's only one and its markup keeps the existing e2e green.
- [A second room drawing beside G2's and G3's] → BL-51 already plans one shared room; its refs gain G4's.
- [The `Article` image URL] → the e2e requests it; design decision 6 names the fallback.
- [Query state and the static page] → the server HTML is the default; a visitor arriving with a query sees the default for one frame before hydration, as on F1.
- [Copy drift from the engine] → every number in the copy comes from `answer.ts`, whose tests pin the canvas's strings.
- [Test edits beyond the list] → any other test that fails when G4 goes live goes to the owner before it is edited (task 1.1).

## Migration Plan

None. G4 goes live in the PR that adds it; `/guides/how-to-make-a-gallery-wall` has never served a page.

## Open Questions

For the owner in task 1.1: the off-canvas items the proposal lists and the four test edits.
