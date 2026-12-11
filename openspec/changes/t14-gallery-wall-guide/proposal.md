# Proposal

## Why

Tracker row T14 is the G4 page, "Guide: make a gallery wall (mini planner embed)", at `/guides/how-to-make-a-gallery-wall` in the Gallery wall hub. Its head keyword is "how to make a gallery wall". It is the site's first guide. Visitors who arrive from that search want the steps in order, with real numbers, and a way to try a layout before they nail anything to the wall.

The page needs no engine work: every number it shows already lives in `@framesizes/sizes` (`TEMPLATES`, `layoutTemplate`, `GALLERY_GAP`, `DEMO_ROOM`, `CENTRE_LINE`, `ABOVE_SOFA`, `ABOVE_FURNITURE`, `FIT`, `MOULDING`). So T14 skipped the phase 1 change, as CLAUDE.md allows. The designer prompt is `docs/design-prompts/t14-g4-gallery-wall-guide.md`. The G4 canvas (https://claude.ai/artifact/MagTN2H9kteofhanzEgySR, version 1796992708-8b79) was approved on 2026-12-11 with option A on Q1–Q9 and is recorded in CLAUDE.md "Design source". This change builds the page, its mini planner, the step drawings, the copy and the head values, and puts G4 live.

## What Changes

- **New page `/guides/how-to-make-a-gallery-wall`**, statically rendered and laid out like the canvas's Main (desktop 1280) and Phone390 boards. It is an "Ideas and guide" page in the SEO guide's outline. Head values come from the guide's G4 rows (Per-page map, keyword and internal-links tables), read 2026-12-11:

  | Field                 | Value                                                                                                                                                                                                                                                                                                          |
  | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical       | `/guides/how-to-make-a-gallery-wall`                                                                                                                                                                                                                                                                           |
  | Head keyword          | how to make a gallery wall (590 / KD 38): the title, the `h1` and the answer's second sentence                                                                                                                                                                                                                 |
  | Title                 | How to Make a Gallery Wall, Step by Step \| Frame Sizes (54 characters)                                                                                                                                                                                                                                        |
  | h1                    | How to Make a Gallery Wall                                                                                                                                                                                                                                                                                     |
  | Description           | How to make and hang a gallery wall, step by step: choose the frames, plan the layout, set the spacing and hang it straight. Try it in the planner. (147 characters)                                                                                                                                           |
  | Secondary keywords    | what is a gallery wall (590): question 1 · diy gallery wall (590): question 4 "Can I make a DIY gallery wall without nails?" · how to build a gallery wall (390): step 1's caption · how to hang a gallery wall (320): step 7's caption · how to create a gallery wall (from the research): the Questions `h2` |
  | Breadcrumbs           | Home › Gallery wall › How to make a gallery wall, "Gallery wall" linking to the hub head `/gallery-wall-planner`                                                                                                                                                                                               |
  | Affiliate keys        | none in the guide                                                                                                                                                                                                                                                                                              |
  | Structured data       | `BreadcrumbList` and `Article` (`headline` the `h1`, `image` the social image, `datePublished`, `dateModified`, `author` and `publisher` the Frame Sizes organization). No `FAQPage`, no `HowTo`.                                                                                                              |
  | Open Graph            | `og:type` "article" with `article:published_time` and `article:modified_time` equal to the dates in the page data; the page's own 1200 × 630 PNG                                                                                                                                                               |
  | Step pictures         | `role="img"`, labelled by what the hands do (canvas board i), no two alike                                                                                                                                                                                                                                     |
  | Widget drawing        | `role="img"` with an `aria-label` that follows the state, e.g. "One big, two on each side, 46 in wide and 27 in high, 8 in above an 84 in sofa"                                                                                                                                                                |
  | Must link out of hub  | F1 (frame size chart): "frame size chart" in step 2, and every frame size named in a step links to `/`                                                                                                                                                                                                         |
  | Description's promise | the steps run in its order (choose the frames, plan the layout, set the spacing, hang it straight), and step 3, step 7 and the widget link to the planner                                                                                                                                                      |

- **The page's sections**, in the canvas's order:
  - the breadcrumbs, the `h1`, the byline "By Frame Sizes · Updated <date>" (Q6 A; "Frame Sizes" links to `/about`), and the answer paragraph: what a gallery wall is, about two-thirds of the furniture (56 in over an 84 in sofa), 2 to 3 in between frames, a centre at 57 in on an open wall or a bottom 8 to 10 in above the furniture;
  - seven numbered steps, each an `h2` with a paragraph, a short list of its numbers and a drawing with a caption: 1 Pick the wall and measure it, 2 Choose the frames, 3 Plan the layout (the mini planner in place of a drawing, Q1 A), 4 Set the spacing, 5 Make paper templates, 6 Find the height, 7 Hang it straight. No separate steps list (Q9 A);
  - "Questions about how to create a gallery wall": four questions, the first open ("What is a gallery wall?", "How many frames do I need for a gallery wall?", "Where do I start hanging a gallery wall?", "Can I make a DIY gallery wall without nails?"), then one line sending size, nails and spacing to the planner and bedroom, stairs and TV layouts to the ideas page. None repeats a G1, G2, G3 or F2 question;
  - "Related tools".
- **The mini planner** (`apps/web/src/components/gallery-guide/`), titled "Try a layout before you buy", as the canvas's Mini and Wall components draw it:
  - "1 · Layout": the planner's five templates as radio cards with small pictures. "2 · Where": "Above an 84 in sofa" or "Open wall". "3 · Gap between frames": 2 in or 3 in.
  - The 144 × 96 in wall at true scale in the drawn v2 room (Q8 A: lamp light, baseboard, wood floor, cushioned sofa, plant; on the open wall the sofa goes, the lamp and plant stay), the group at its frames' outside sizes, and its marks: the width above it, the height beside it, and the 8 in above the sofa and the bottom's height, or the 57 in centre line.
  - The readout, announced politely on change: "<template>, <gap> gaps", a fit line ("46 in wide, about 55% of the sofa", or "Centre 57 in from the floor"), then Frames, Group, Above the sofa (sofa only), Bottom edge and Top edge, and the note "Two-thirds of this sofa is 56 in. For a wider group, use bigger frames in the planner." (open wall: "On an open wall the group is centred across the wall."). No nails (Q2 A).
  - A layout under half the sofa stays on; its fit line reads "29 in wide, about 35% of the sofa: under half, so it looks small here.", with a dashed grey underline, no error colour (Q4 A).
  - "Open in the planner": a plain link to `/gallery-wall-planner` with no query, and the hint "Move frames, change sizes, try a photo of your own wall and get the nail marks." (Q3 A; Tracker T29 later opens the pick).
  - The foot line: "Frames drawn at their outside size, with a 1 in moulding, on a 144 × 96 in (12 × 8 ft) wall."
  - Opens on One big, two on each side, above the sofa, 3 in gaps (Q7 A: 46 × 27 in, bottom 42 in, top 69 in, 55%), with that state in the server HTML.
  - The picks live in the page's query (`?layout=two-rows&spot=open&gap=2`), written with `replaceState` on each change, so the browser's back button from the planner returns to them (canvas board h). No query is the default; an unknown value falls back to the default for that pick only.
- **Step drawings** (Q5 A): the same room drawing for steps 1 (tape on the wall and the sofa, the 56 in box), 5 (paper templates taped up, hook marks), 6 (the tape up to 42 in, the 57 in line) and 7 (a level on the 18x24, the rest still paper), and a close-up for steps 2 (an 8x10 beside an 18x24, outside sizes) and 4 (the 3 in gaps).
- **Site support for guides** (new, first `/guides/` page): a guide's site map entry carries a `published` date beside `lastModified`; `pageMetadata` gives it `og:type` "article" and the two `article:` times, and the page sends an `Article` JSON-LD. The byline under the `h1` holds the page's one "Updated" date, in place of the line at the end of `main`.
- **G4 goes live** in the site map with its head values. With G4 live:
  - the footer's Gallery wall group and llms.txt gain "How to make a gallery wall"; the header is unchanged (the hub head is G1);
  - the sitemap gains `/guides/how-to-make-a-gallery-wall` (46 URLs);
  - G1's, G2's, G3's and X1's Related tools gain G4 in their Gallery wall group, before the extension page (X1 shows Related tools in English only, so no translation is needed). That also gives G4 its three content links (seo-base). The home page's Related tools is unchanged (G4 is not one of its cross-hub pages).
- **No engine change.** The mini planner calls `layoutTemplate` on `DEMO_ROOM`; the two-thirds, half and three-quarters come from `FIT`.

Off-canvas items, for the owner before apply (task 1.1):

- **The byline's date.** seo-base asks every live page to end with its "Updated" line, written "Month D, YYYY". The canvas puts "Updated Dec 11, 2026" in the byline under the `h1`. The page keeps the canvas's place and the site's format: "By Frame Sizes · Updated December 11, 2026" under the `h1`, the page's only "Updated" date, nothing at the end of `main`. The seo-base requirement gains this guide case.
- **Picture labels without lengths.** The canvas's alt for steps 4 and 6 names a length ("Checking the 3 in gaps…", "Measuring 42 in up…"), which cannot follow the unit switch in static HTML. They become "Checking the gaps between the frames with a ruler" and "Measuring up from the floor to the bottom of the group"; the number stays in each caption in both units. The mini planner's drawing label names lengths in the current unit, as G3's widget does.
- **Centimetres.** The canvas writes cm to one decimal ("160.0 cm", "66.0 cm"); the site drops a trailing .0 (`toCm`), so the page writes "160 cm" and "66 cm".
- **Grid of nine at 2 in** is 34 in, 40% of the sofa (the canvas is right; the prompt's 41% was a rounding slip).
- **Related tools.** The canvas draws one row (planner, ideas, hanging height, extension, chart). The shared `RelatedTools` groups by hub in header order and shows only live pages: Frames: F1, then Gallery wall: G1, G2, G3 and the extension page.
- **The social image**: the `h1` and the default layout at true scale above the sofa; alt "One 18x24 and four 8x10 frames at true scale above a sofa", distinct from every picture on the page.
- **The canvas's placeholders**: `#/` links become real paths, the mock header and footer are the site's own, and the dates come from the site map.
- **SEO guide note.** The mini planner sits inside step 3, not after the steps as the guide's "Ideas and guide" outline says. The guide's outline gets a G4 note, as it got one for G2.

## Capabilities

### New Capabilities

- `gallery-wall-guide`: the G4 page and its mini planner. Covers the template, spot and gap picks, the room drawing at true scale with the group and its marks, the readout and fit line, the small-layout line, the planner link, the picks in the query, the unit, the desktop and phone layouts, and the page's answer, byline, seven steps with their drawings, labels and captions, questions, links and head values.

### Modified Capabilities

- `seo-base`: a new requirement for a guide's `Article` data and article social tags; the "updated" requirement gains the guide's byline case; the sitemap requirement gains a scenario with G4 live (46 URLs).
- `gallery-wall-planner`: the live-links requirement gains a scenario with G4 live.
- `gallery-wall-ideas`: the live-links requirement gains a scenario with G4 live.
- `hanging-height`: the live-links requirement gains a scenario with G4 live.

`site-shell` needs no change: its footer requirement already lists every live page by hub. `extension-site` needs none: no requirement names X1's related cards.

## Impact

- New:
  - `apps/web/src/app/guides/how-to-make-a-gallery-wall/` (page, Open Graph image, CSS);
  - `apps/web/src/components/gallery-guide/` (words, the room drawing and close-up, the mini planner, its query state, tests);
  - `e2e/gallery-guide.spec.ts` and `e2e/gallery-guide-content.spec.ts`.
- Changed:
  - `apps/web/src/lib/site-map.ts` (G4 live, a `published` date on its entry);
  - `apps/web/src/lib/seo.ts` (article tags in `pageMetadata` when an entry has `published`; an `articleJsonLd` helper);
  - `apps/web/src/components/site/updated-line.tsx` (an inline form for the byline: "Updated <time>" in its own `span`, so the line still starts with "Updated");
  - `apps/web/src/components/ui/widget-card.tsx` (a heading level, so the mini planner's title is an `h3` under step 3's `h2`);
  - `apps/web/src/app/gallery-wall-planner/page.tsx` and `apps/web/src/components/gallery-wall/state.ts` (BL-165: read `FIT.target`; no visible change).
  - Nothing in `packages/sizes`. G2's `room-scene.tsx` and G3's `hang-scene.tsx` stay as they are (design decision 4).
- **Existing tests to edit (needs the owner's approval).** Each change only adds G4:
  - `e2e/gallery-wall-content.spec.ts`, `e2e/gallery-ideas-content.spec.ts` and `e2e/hanging-height-content.spec.ts` ("links only to live pages"): the Gallery wall group adds `/guides/how-to-make-a-gallery-wall` before the extension page, and the "no G4 link" assertion goes;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 46 URLs, G4 among them.

  Any other test that fails when G4 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, the three-content-links check, the sitemap-driven checks, the shell's 320 px and accessibility checks) pick G4 up with no edit. G4 must pass them.
- No new dependency. No paid API.
- Not here: opening the visitor's pick in G1 (T29); nail heights in the mini planner (Q2 B); a steps-at-a-glance list (Q9 B); photos (Q5 B); a named author (Q6 B); affiliate links; analytics events (BL-15).
- Backlog, read 2026-12-11:
  - BL-165 (G1 writes the two-thirds rule twice) is folded in: G1's page and `state.ts` read `FIT.target`, as G4 does. Deleted in this PR.
  - BL-51 (the drawn v2 room on F2 and G1) stays open; its refs gain G4's room drawing.
  - BL-16 (Related tools on a phone) stays gated: 13 of 18 launch pages are live with G4.
  - BL-172 (the Related tools unit test) stays open: it edits an existing test outside G4.
  - G4's own after-launch checks go in as new items (task 6.2).
- Tracker: T14 becomes `Done` at archive.
