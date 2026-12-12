# G4 designer prompt (T14)

G4 needs no engine change. Every number the guide and its mini planner use already lives in the size
engine (`packages/sizes`): `TEMPLATES`, `GALLERY_GAP` (3 in), `layoutTemplate`, `CENTRE_LINE`
(57 in), `ABOVE_SOFA` and `ABOVE_FURNITURE` (8 to 10 in), `FIT` (two-thirds, between half and
three-quarters), `MOULDING` (1 in) and `DEMO_ROOM` (the 84 in sofa on a 144 × 96 in wall). So, as
CLAUDE.md's "A page with no approved design yet" says, T14 skips the phase 1 change: this prompt
comes first, then `t14-gallery-wall-guide` once the canvas is approved. The numbers below were run
through the engine on 2026-12-11.

Paste everything between the two lines into the AI designer.

---

Design one page for framesizes.app: G4 "How to Make a Gallery Wall" at
/guides/how-to-make-a-gallery-wall. It is the site's first guide, in the Gallery wall section. A
visitor wants to make a gallery wall at home and does not know where to start. They want the steps
in order, with the real numbers, and a quick way to try a layout before they put a nail in the wall.

## Use these

- Design system: https://claude.ai/artifact/SFXVU5PvBaHDquyEefVDd5. Use its tokens, type, chips,
  segmented control and drawing style.
- Closest approved page: G2 Gallery wall ideas, https://claude.ai/artifact/E3H9bkv5aFoW4hvWrTQrJQ.
  G2 and G4 share one page type ("ideas and guide"). Follow its header, answer block, room drawing,
  idea cards, phone layout and Related tools.
- Also approved:
  - G1 Gallery wall planner, https://claude.ai/artifact/HGW1ti5mv6Mc8BqPRepXGd (boards n–u, "v3",
    are its latest layout and letter chips). The mini planner is a small G1: take its template
    pictures and its sofa wall from there.
  - G3 How high to hang pictures, https://claude.ai/artifact/WCxEE2vSDp4PBbcUYxbPJP. Take its
    measuring line, nail mark and 57 in centre line for the "find the height" step.
  - The extension canvas, https://claude.ai/artifact/WUq26q5aNBxfiKUTYcaCwv, boards "Sample room
    v2" (the drawn room). See Q8.

## Head values (verbatim, do not reword)

- Title: How to Make a Gallery Wall, Step by Step | Frame Sizes
- h1: How to Make a Gallery Wall
- Description: How to make and hang a gallery wall, step by step: choose the frames, plan the
  layout, set the spacing and hang it straight. Try it in the planner.
- Head keyword: how to make a gallery wall. Put it in the first paragraph.
- Secondary keywords. Each one gets one heading, step, caption or question, in natural words:
  - diy gallery wall
  - what is a gallery wall
  - how to build a gallery wall
  - how to hang a gallery wall
  - also, from the research: how to create a gallery wall
- The description is a promise: the steps are, in this order, choose the frames, plan the layout,
  set the spacing, hang it straight. The page ends each part with a way into the planner.

## Page sections (guide outline)

1. Breadcrumb: Home › Gallery wall › How to make a gallery wall.
2. h1, then a byline line with the dates (see Q6), then a two or three sentence answer with numbers.
   Facts it must hold:
   - a gallery wall is a group of framed pictures hung together as one piece;
   - the group is about two-thirds as wide as the sofa or bed under it: 56 in over an 84 in sofa;
   - 2 to 3 in between frames;
   - its centre 57 in from the floor on an open wall, or its bottom 8 to 10 in above the furniture.
3. One h2 per step, numbered, in this order. Each step has a short paragraph, one drawing (see Q5)
   and its numbers:
   1. **Pick the wall and measure it.** Measure the wall and the furniture under it. Aim for about
      two-thirds of the furniture's width, never under half or over three-quarters. Over an 84 in
      sofa that is 56 in, between 42 and 63 in.
   2. **Choose the frames.** Standard sizes are easy to buy and to swap later. A frame's outside size
      is its picture size plus the moulding: with a 1 in moulding an 8x10 is 10 × 12 in outside and
      an 18x24 is 20 × 26 in. Plan with the outside size.
   3. **Plan the layout.** Pick a layout before you buy: a row, a grid, or one big frame with small
      ones around it. The mini planner sits here (Q1).
   4. **Set the spacing.** 2 to 3 in between frames, the same gap everywhere. Over the 84 in sofa,
      one big 18x24 with two 8x10s on each side is 44 in wide with a 2 in gap and 46 in with 3 in.
   5. **Make paper templates.** Cut paper to each frame's outside size, mark where the hook or wire
      sits on the back, and tape the papers to the wall. Live with it for a day and move papers, not
      nails.
   6. **Find the height.** On an open wall the group's centre is 57 in from the floor. Above a sofa
      or a bed, its bottom is 8 to 10 in above the furniture. Over a 34 in sofa back the bottom is at
      42 in.
   7. **Hang it straight.** Nail through each paper mark, starting with the biggest or middle frame.
      Pull the paper off, hang the frame and check it with a level.
4. h2 Questions: three to five questions, two or three sentences each. Take them from: what is a
   gallery wall, diy gallery wall, how to hang a gallery wall, where do I start hanging, how many
   frames do I need, can I hang one without nails. These questions are already answered on sibling
   pages, so do not ask them here (link instead):
   - G1 planner: How big should a gallery wall be? How do I know where the nails go? How far apart
     should frames be in a gallery wall? How high should a gallery wall hang?
   - G2 ideas: Which gallery wall layout ideas fit most rooms? How big should a gallery wall above a
     bed be? How do you hang a gallery wall on stairs? What goes around a TV on a gallery wall? Can I
     make a mirror gallery wall?
   - G3 hanging height: How high to hang art, a picture above a couch, a painting, a mirror? What
     does eye level mean here?
5. h2 Related tools: Gallery wall planner, Gallery wall ideas, How high to hang pictures, the browser
   extension, and the Frame size chart.

Rules for the copy:

- This page owns the order of the work. The planner (/gallery-wall-planner) owns the exact layout
  and the nails; the ideas page (/gallery-wall-ideas) owns layouts per room; How high to hang
  pictures (/how-high-to-hang-pictures) owns one frame's height. State each rule once with its
  number and link to the page that works it out.
- Link to the Frame size chart (/) where the copy names a frame size. This link is required.
- Every size is written as 16x20 in headings and sentences, and as 46 × 27 in / 116.8 × 68.6 cm in
  numbers and drawings. Both units are in the HTML; the in/cm switch in the header shows one.
- No product names, no prices, no shop links in the steps.
- US English: "sofa", "picture frame", "nail", "level".
- Plain copy: short sentences, no marketing tone. Keep every fact, size and keyword. The copy gets a
  humanizer pass later.

## The mini planner

A small version of the Gallery wall planner, for step 3. It answers one question: how big is this
layout over my sofa, and how high does it hang?

Steps:

1. Pick a layout: the planner's five templates, as small pictures.
2. Pick the spot: Above an 84 in sofa, or Open wall.
3. Pick the gap: 2 in or 3 in.
4. See the group drawn on the wall at true scale, with its width × height, its bottom and top above
   the floor, and how wide it is next to the sofa.
5. "Open in the planner": opens /gallery-wall-planner for the full tool (move frames, change sizes,
   own wall photo, nail marks). See Q3.

The engine's rules:

- Lengths are in inches; cm are inches × 2.54 to one decimal.
- The wall is 144 in wide and 96 in (8 ft) high. The sofa is 84 in wide with its back 34 in from the
  floor, centred on the wall.
- Frames are drawn at their outside size: the picture plus a 1 in moulding on each side.
- Above the sofa, the group is centred on it and its bottom is 8 in above the sofa's back (42 in).
  On an open wall, the group's centre is 57 in from the floor.
- The five templates and their frames:
  - Row of three: three 11x14.
  - Grid of four: two rows of two 11x14.
  - Grid of nine: three rows of three 8x10.
  - One big, two on each side: an 18x24 with a column of two 8x10s on each side.
  - Two rows: 11x14, 16x20, 11x14 over three 10x8 (landscape).

Real numbers from the engine (width × height, bottom and top above the floor, share of the 84 in
sofa):

| Layout                    | Gap  | Above the sofa               | Open wall                   |
| ------------------------- | ---- | ---------------------------- | --------------------------- |
| Row of three              | 2 in | 43 × 16 in, 42 to 58 in, 51% | 43 × 16 in, 49 to 65 in     |
| Row of three              | 3 in | 45 × 16 in, 42 to 58 in, 54% | 45 × 16 in, 49 to 65 in     |
| Grid of four              | 2 in | 28 × 34 in, 42 to 76 in, 33% | 28 × 34 in, 40 to 74 in     |
| Grid of four              | 3 in | 29 × 35 in, 42 to 77 in, 35% | 29 × 35 in, 39.5 to 74.5 in |
| Grid of nine              | 2 in | 34 × 40 in, 42 to 82 in, 41% | 34 × 40 in, 37 to 77 in     |
| Grid of nine              | 3 in | 36 × 42 in, 42 to 84 in, 43% | 36 × 42 in, 36 to 78 in     |
| One big, two on each side | 2 in | 44 × 26 in, 42 to 68 in, 52% | 44 × 26 in, 44 to 70 in     |
| One big, two on each side | 3 in | 46 × 27 in, 42 to 69 in, 55% | 46 × 27 in, 43.5 to 70.5 in |
| Two rows                  | 2 in | 48 × 34 in, 42 to 76 in, 57% | 48 × 34 in, 40 to 74 in     |
| Two rows                  | 3 in | 50 × 35 in, 42 to 77 in, 60% | 50 × 35 in, 39.5 to 74.5 in |

Over the 84 in sofa, two-thirds is 56 in. Grid of four (33 to 35%) and Grid of nine (41 to 43%) come
out under half the sofa's width: the step 1 rule says they are small for that sofa. Show it as one
plain line under the numbers, not an error (Q4).

If Q2 B is chosen (nail heights), a one-hook frame with its hook 2 in below its top edge gets its nail
2 in below that frame's top. One big, two on each side above the sofa with a 3 in gap: the top 8x10s'
nails at 67 in, the 18x24's at 66.5 in, the lower 8x10s' at 52 in.

## Every state to draw

- The default state (Q7) as the page first loads.
- Each of the five templates above the sofa, at least as a compact board.
- The open wall, for at least two templates, with the 57 in centre line drawn.
- Gap 2 in and 3 in for one template, so the change in width is visible.
- A layout under half the sofa's width (Grid of four over the sofa), with its line.
- Inches and cm (the header's in/cm switch changes every number on the page).
- The hand-off: the "Open in the planner" link and where it lands.
- Back: the visitor returns from the planner with the browser's back button. The mini planner
  shows the template, spot and gap they had picked, not the default.
- Each step's drawing (Q5), including step 5's paper templates taped to the wall and step 6's
  measuring line.
- There is no typed input in the recommended mini planner, so there is no empty or bad-input state.
  If Q2 B is chosen, draw the empty drop field (no nails yet) and an out-of-range drop.

## Boards

- Desktop 1280 and phone 390 for the whole page.
- Phone first: on a 390 screen the h1, the dates line and the answer show without scrolling. The
  mini planner's template pictures, spot and gap chips fit a 360 px column.

## Open product questions

Show the recommended option (A) on the boards. Note the other options in a margin note.

- Q1. Where the mini planner sits. A: inside step 3 "Plan the layout", as the research's "mini
  planner step". B: after all seven steps, the SEO outline's order. C: right after the answer, as G2
  did.
- Q2. What the mini planner gives. A: the group's size, its bottom and top, and its share of the
  sofa. Nails stay in the full planner. B: A plus one hook-drop field, empty at first, that adds each
  frame's nail height once it is typed (the engine never guesses a drop).
- Q3. The hand-off. A: "Open in the planner" opens the planner's start, as G2's link does today. The
  planner cannot open a picked template yet (Tracker T29). B: wait for T29 and open the same template,
  gap and spot.
- Q4. A layout that is small for the sofa. A: shown, with one line: "29 in wide, about 35% of the
  sofa: under half, so it looks small here." B: hidden over the sofa, as G2 hides a template that
  does not fit.
- Q5. Step pictures. A: one drawn picture per step in the site's drawing style (measuring tape on the
  wall, frames laid out, paper templates taped up, the 57 in line, a level on a frame), each with its
  own alt text in the form "what the hands do", for example "Taping paper templates to the wall above
  the sofa". B: photos of real hands and walls. These need a photo shoot or stock photos.
- Q6. Byline and dates. A: "By Frame Sizes · Updated Dec 11, 2026" under the h1, linking to the About
  page, with the first publish date in the page data. B: a named person as the author, with a short
  bio line.
- Q7. The default state. A: One big, two on each side above the 84 in sofa with a 3 in gap: 46 × 27
  in, bottom 42 in, top 69 in, 55% of the sofa. It matches the planner's own first layout. Note the
  gap: the answer says 56 in over the sofa, and no planner template reaches it (the widest, Two rows,
  is 50 in). B: frames sized to the sofa from the ideas page's size steps: Row of three in 16x20,
  60 × 22 in, 71% of the sofa, top 64 in. It matches the answer but overlaps the ideas page's widget.
  C: Row of three above the sofa, 45 × 16 in, 54%.
- Q8. The room drawing. A: the drawn "Sample room v2" (lamp light, baseboard, wood floor, cushioned
  sofa) at the same 144 × 96 in wall. B: the flat room the planner uses today.
- Q9. A how-to steps list at the top. A: no separate list; the numbered h2s are the steps. B: a short
  "Steps at a glance" list of the seven step names under the answer, each linking to its h2.

---

## Notes for the phase 2 change (not for the designer)

- `t14-gallery-wall-guide` takes the canvas copy, then runs `humanizer:humanizer` over it before the
  commit that adds it; the title, h1 and description above stay verbatim.
- First `/guides/` page: no `Article` JSON-LD, `og:type` `article` or `article:published_time` /
  `article:modified_time` support exists in `apps/web/src/lib` yet. The SEO guide asks for `Article`
  (`headline` = the h1, `image`, `datePublished`, `dateModified`, `author`) and OG times equal to the
  dates shown on the page.
- G1, G2 and G3 specs hold one Related-tools scenario per set of live pages, and each asserts no link
  to `/guides/how-to-make-a-gallery-wall`. Check whether G4 going live needs a new scenario or an
  edit to an existing test; an edit needs the owner's approval.
- If Q1 A is approved, the mini planner sits inside a step, not after the steps as the SEO guide's
  "Ideas and guide" headings row says. Add a G4 note to that row, as G2's widget move was recorded.
- Backlog items in the area to fold in or route: BL-51 (drawn v2 room, Q8), BL-165 (G1's two-thirds
  rule written twice; G4 should read `FIT.target` from the engine), BL-16 (Related tools on a phone),
  BL-172 (Related tools unit test).
- SEO guide internal-links row: G4 must link F1 outside its hub. Images row: step pictures use the
  "what the hands do" alt formula; the widget canvas is `role="img"` with an `aria-label` that
  follows the state.
