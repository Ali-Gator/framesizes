# Proposal

## Why

Tracker row T9 is the P1 page, "Poster size chart (US + A-series), compare overlay" (`/poster-sizes`), the head of the Posters hub. Its head keyword, "poster sizes" (22,200 / KD 43), is the site's biggest. Phase 1, `t9-poster-sizes-engine` (archived and merged 2026-11-30, PR #54), put P1's sixteen sizes, pixel sizes, check record, multi-poster wall scene and comparison numbers in the size engine (`POSTER_CHART`, `POSTER_CHECK`, `pixelSize`, `posterScene`, `comparePosters`). This is phase 2: the widget, the copy, the head values and P1 going live. The P1 canvas (https://claude.ai/artifact/EeYoemHAbPaJicwhoVj7gC) was approved on 2026-11-30: Q1 option C, Q2–Q10 option A. The archived engine change's `design.md` lists the answers under "Canvas answers".

**Canvas version.** CLAUDE.md records version `1796062247-b830` as approved. When this change was written the canvas served version `1796065053-dc2b`, a later save. Its boards match every canvas answer the engine change records. The owner confirms which version is approved before apply (task 1.1). If it is the later one, the CLAUDE.md "Design source" line is updated to name it.

## What Changes

- **New page `/poster-sizes`**, statically rendered and laid out like the canvas's "P1 page" boards (desktop 1280, phone 390). It is a Chart page in the SEO guide's outline. Head values come from the guide's P1 rows, read 2026-11-30:

  | Field                | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
  | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical      | `/poster-sizes`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
  | Head keyword         | poster sizes (22,200 / KD 43): the first sentence of the answer                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
  | Title                | Poster Sizes: Standard Dimensions Chart, with the " \| Frame Sizes" suffix (53 characters in all)                                                                                                                                                                                                                                                                                                                                                                                                                                            |
  | h1                   | Standard Poster Sizes and Dimensions                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
  | Description          | Standard poster sizes and dimensions in inches, cm and pixels: 11x17, 18x24, 24x36, 27x40 and A-series. Compare two or three sizes at true scale.                                                                                                                                                                                                                                                                                                                                                                                            |
  | Secondary keywords   | standard poster sizes (12,100): h2 "Standard poster sizes chart" · poster dimensions (12,100): table title "Poster dimensions in inches, cm and pixels" · common poster sizes (8,100): h2 "Common poster sizes for walls: 16x20 to 36x48" · poster size (8,100): h2 "How to choose a poster size" · poster default size (12,100): question "Is there a default poster size?" · average poster size (3,600): question "What is the average poster size?" · what is standard poster size (1,900): question "What is the standard poster size?" |
  | From the research    | small poster sizes (260): h2 "Small poster sizes for flyers and events" · poster sizes on wall (1,000): h2 "Poster sizes on a wall" · compare poster sizes (210): the widget title "Compare poster sizes at true scale"                                                                                                                                                                                                                                                                                                                      |
  | Affiliate keys       | none in the guide                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
  | Open Graph image     | the page's own 1200 × 630 PNG: the `h1` and 18x24 and 24x36 posters drawn at one scale; alt "18x24 and 24x36 posters compared at the same scale" (the guide's alt formula)                                                                                                                                                                                                                                                                                                                                                                   |
  | Structured data      | `BreadcrumbList` (Home › Poster sizes). No `FAQPage`, no `HowTo`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
  | Must link out of hub | F6 Poster frame sizes and Q2 DPI checker (Q2 only once it is live). The anchor "poster sizes" always means `/poster-sizes`.                                                                                                                                                                                                                                                                                                                                                                                                                  |

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "Standard poster sizes chart": one sentence on 300 and 150 DPI, one table of all sixteen sizes (size, inches, centimetres, pixels at 300 DPI, common use; US rows, then A-series with mm first), and a source line with the check month from `POSTER_CHECK`.
  - "Small poster sizes for flyers and events" (8.5x11, 11x17, 12x18), "Common poster sizes for walls: 16x20 to 36x48" (eight sizes) and "A-series poster sizes in mm" (A4 to A0): one card per size with its size, a short note and its use line.
  - "Poster sizes on a wall": the wall drawing with 11x17, 18x24 and 24x36 above the sofa, the top edge of 11x17, 18x24, 24x36 and 36x48, and a sentence on 18x24 and 24x36 next to a person.
  - "How to choose a poster size": three numbered steps (where it hangs, how far people stand, what file you have).
  - "Questions about poster sizes": five questions, the first open.
  - "Related tools".
- **The widget** (`apps/web/src/components/poster-sizes/`), as the canvas's Compare component draws it:
  - Sixteen chips, US then A-series after a divider, each with its name and whole cm (US) or mm (A-series) under it, a "2 of 3 picked" count, and a hint line. One to three picks. A fourth tap takes off the oldest pick and says so. A tap on the last pick leaves it and says why. The note is `aria-live="polite"`.
  - "Portrait" / "Landscape" and "Sofa" / "Person" / "Door" segmented controls. Landscape turns every pick and every chip label; A-series keep their names and swap the mm.
  - The wall drawing: every pick at true scale on one 96 in wall, unframed, on one centre line, largest drawn first. Fills and outlines by size rank (solid, dashed, dotted), every outline drawn again on top. Labels sit right of the stack at each top edge. A caption names the reference and the wall.
  - "Your sizes": one row per pick, smallest first, with its swatch, name (A-series with mm), size in the current unit, pixels at 300 DPI and use line. Under it, one comparison line per pick after the smallest, a wall line, and the 150 DPI sentence.
  - Opens on 18x24 and 24x36, portrait, above the sofa (Q4 A), with that state in the server HTML.
  - Desktop: chips, controls and drawing on the left, "Your sizes" on the right. Phone: one column, the chips scrolling in one row. One DOM, laid out by CSS.
- **P1 goes live** in the site map with its head values. With P1 live:
  - the header gains "Posters" (hub head `/poster-sizes`) and the footer gains a Posters group;
  - the sitemap gains `/poster-sizes` (42 URLs);
  - F1's Related tools gains a Posters group, and its "Large frame sizes" column shows "See all poster sizes." (already wrapped in `IfLive`);
  - F6's how-to step 1 shows "The poster sizes page lists them." with the link (already wrapped in `IfLive`), and its Related tools gains a Posters group;
  - F7's Related tools gains a Posters group.

  F1's and F6's `lastModified` stay as they are: they gain a link and a card, not content (T6 did the same).

- **No engine change.** The page builds every number from `@framesizes/sizes`.

Off-canvas items, for the owner before commit:

- **Related tools order.** The canvas draws F6, F1, F7. The shared `RelatedTools` keeps site-map order inside a hub, so P1 shows Frames: F1, F6, F7. Q2 and P2 appear when live.
- **The social image** and its alt (table above).
- **The canvas's mock header** links to hubs that are not live (Photo prints, Canvas, Print quality) and uses `#/` links. The page uses the real header, so only live hubs appear.

## Capabilities

### New Capabilities

- `poster-sizes`: the P1 page and its compare widget. Covers the chips and the pick rules, the orientation and reference switches, the wall drawing, the size list, the comparison and wall lines, the unit, the desktop and phone layouts, and the page's chart table, size groups, wall section, how-to, questions, links and head values.

### Modified Capabilities

- `seo-base`: the sitemap requirement gains a scenario with P1 live (42 URLs).
- `frame-size-chart`: the live-links requirement gains a scenario with F2 to F7, P1 and G1 live (Posters group and the "See all poster sizes" link).
- `poster-frame-sizes`: the how-to requirement gains a "P1 live" scenario, and the live-links requirement gains a scenario with P1 live.
- `frame-mockup`: the live-links requirement gains a scenario with P1 live.

`site-shell` needs no change: its header and footer requirements already cover a live Posters hub.

## Impact

- New:
  - `apps/web/src/app/poster-sizes/` (page, Open Graph image, CSS);
  - `apps/web/src/components/poster-sizes/`;
  - `e2e/poster-sizes.spec.ts` and `e2e/poster-sizes-content.spec.ts`.
- Changed:
  - `apps/web/src/lib/site-map.ts` (P1 live);
  - `apps/web/src/components/ui/scale-preview.tsx` (exports its reference silhouettes for P1's drawing; drops the unused `unit` prop, BL-74) and its F1 caller `apps/web/src/components/frame-chart/frame-chart.tsx`.
  - Nothing in `packages/sizes`.
- **Existing tests to edit (needs the owner's approval).** Each change only adds P1 or swaps P1 out as the example of a page that is not live:
  - `e2e/frame-chart-content.spec.ts`: the outline's group headings become Frames, Posters, Gallery wall;
  - `e2e/poster-frames-content.spec.ts`: step 1 has the poster sizes link, and Related tools adds `/poster-sizes`;
  - `e2e/frame-mockup-content.spec.ts`: Related tools adds `/poster-sizes`;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 42 URLs, P1 among them;
  - `apps/web/src/lib/__tests__/site-map.test.ts`: the "not live" and "no head values" examples use P2 instead of P1;
  - BL-74: the `ScalePreview` call sites in its unit test drop `unit`.

  Any other test that fails when P1 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, the sitemap-driven checks) pick P1 up with no edit. P1 must pass them, so it shows its updated line.
- No new dependency. No paid API.
- Not here: affiliate links (none in the guide); analytics events (BL-15); a dark theme (BL-2); the canvas's options B and C; poster board sizes (P2, T10) and the DPI checker (Q2, T18), linked only once live.
- Backlog, read 2026-11-30:
  - BL-74 (`ScalePreview`'s unused `unit` prop) is folded in: P1 touches `scale-preview.tsx` to share its silhouettes.
  - BL-128 (a table cell spilling into the next column) is folded in for P1 only. P1's chart puts long values ("10800 × 14400", "91.4 × 121.9 cm") in the shared `SizeTable`, so P1 gets a scenario and an e2e test at 1280 in both units. The item stays open for the other pages' tables.
  - BL-118 (a scroll hint on wide tables on a phone) stays open, as T6 left it: it is site-wide CSS. P1's chart scrolls in its own box like the others.
  - BL-16 (Related tools on a phone) stays gated: 9 of 18 launch pages are live with P1.
  - BL-17 and BL-119 stay deferred (the next size data check). P1 lists 24x30 and 30x40 as poster sizes, not frames.
- Tracker: T9 becomes `Done` at archive.
