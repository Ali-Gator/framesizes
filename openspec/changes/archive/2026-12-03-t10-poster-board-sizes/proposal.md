# Proposal

## Why

Tracker row T10 is the P2 page, "Poster board sizes incl. tri-fold, layout grid" (`/poster-board-sizes`), in the Posters hub. Its head keyword is "poster board dimensions" (3,600 / KD 28). Phase 1, `t10-poster-board-engine` (archived and merged 2026-12-02, PR #56), put P2's eight boards, tri-fold panels, the layout grid, the print scale and the check record in the size engine (`POSTER_BOARDS`, `BOARD_CHECK`, `boardPanels`, `foldedSize`, `boardLayout`, `LAYOUT_DEFAULTS`, `printScale`). This is phase 2: the widget, the printable layout, the copy, the head values and P2 going live. The P2 canvas (https://claude.ai/artifact/CHwzjrBeyr26dA71DUvomz) was approved on 2026-12-01: Q1 C, Q3 B, the rest option A. The archived engine change's `design.md` lists the answers under "Canvas answers".

**Canvas version.** CLAUDE.md records version `1796147465-8a33` (Version 14) as approved. When this change was written the canvas served `1796233473-ba76`, a later save. Its boards match every canvas answer the engine change records, and the copy below is read from it. The owner confirms which version is approved before apply (task 1.1). If it is the later one, the CLAUDE.md "Design source" line is updated to name it.

## What Changes

- **New page `/poster-board-sizes`**, statically rendered and laid out like the canvas's "P2 page" boards (desktop 1280, phone 390). It is a Chart page in the SEO guide's outline. Head values come from the guide's P2 rows, read 2026-12-02:

  | Field                 | Value                                                                                                                                                                                                             |
  | --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical       | `/poster-board-sizes`                                                                                                                                                                                             |
  | Head keyword          | poster board dimensions (3,600 / KD 28): the first sentence of the answer                                                                                                                                         |
  | Title                 | Poster Board Sizes & Dimensions Chart, with the " \| Frame Sizes" suffix (51 characters in all)                                                                                                                   |
  | h1                    | Poster Board Sizes and Dimensions                                                                                                                                                                                 |
  | Description           | Standard poster board is 22 x 28 inches. See every poster board size, tri-fold panel dimensions and a printable layout grid for your project. (141 characters)                                                    |
  | Secondary keywords    | poster board sizes (1,900): h2 "Poster board sizes chart" · standard poster board (1,000): question "What size is a standard poster board?" · tri fold poster board sizes (110): h2 "Tri-fold poster board sizes" |
  | From the research     | standard poster board sizes (260): h2 "Standard poster board sizes: 22x28 and 14x22"                                                                                                                              |
  | Affiliate keys        | none in the guide                                                                                                                                                                                                 |
  | Open Graph image      | the page's own 1200 × 630 PNG: the `h1` and the eight boards drawn as nested outlines from one corner at one scale; alt "Poster board sizes chart from 14x22 to 48x36 inches" (the guide's size chart formula)    |
  | Widget drawing        | `role="img"` with an `aria-label` that follows the board (the guide's widget canvas rule), e.g. "48x36 tri-fold board layout with 12 Letter pages, drawn to scale"                                                |
  | Structured data       | `BreadcrumbList` only. No `FAQPage`, no `HowTo`.                                                                                                                                                                  |
  | Must link out of hub  | Q1 Pixels to inches, once it is live. The anchor "poster sizes" always means `/poster-sizes`.                                                                                                                     |
  | Description's promise | every board size (the chart), tri-fold panel widths (widget, chart, tri-fold section) and a layout grid the visitor prints ("Print layout")                                                                       |

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "Poster board sizes chart": one sentence on what the table counts, one table of the eight boards (board, kind, inches, centimetres, panels, folded size, Letter pages), and a source line with the check month from `BOARD_CHECK`.
  - "Standard poster board sizes: 22x28 and 14x22", "Foam board sizes: 16x20 to 30x40" and "Tri-fold poster board sizes": one card per board with its size, a sentence on its Letter pages and its use line. The tri-fold section says how a tri-fold folds, that stores often list 48x36 as 36 x 48 and some call it 24 x 36, and that panel widths differ a little by brand (some 48x36 boards are 12¾ · 22½ · 12¾ in).
  - "How to choose a poster board": three numbered steps (where it stands or hangs, what goes on it, how many pages you print). Step 3 lists the page counts, links "poster sizes" to `/poster-sizes`, gives the 300 DPI pixel sizes of 22x28 and the open 48x36, and links Pixels to inches only once Q1 is live.
  - "Questions about poster boards": five questions, the first open.
  - "Related tools".
- **The widget** (`apps/web/src/components/poster-board-sizes/`), titled "Poster board layout grid", as the canvas's Widget, Board and Print components draw it:
  - Eight chips grouped by kind with a divider before 16x20 and before 48x36: the board name ("22×28", "48×36 tri-fold") with its kind under it. One board is picked at a time.
  - The board drawn to fit its box at one scale: the board, a tri-fold's fold lines and panel widths, the title strip, every Letter page numbered, width and height labels in the site's unit, a caption and a legend.
  - "Your board": name, size, use line, then Panels, Folded, Letter pages, Title strip and Print, and for a tri-fold a small folded drawing. Announced politely when the board changes.
  - A "Print layout" button: it shows the print preview under the widget and opens the browser's print dialog. The printout is one Letter page with the board at 1:n, its panels, folds, title strip, pages, every dimension, a header line ("1 in on this page = n in on the board") and a scale bar. A print started from the browser's menu prints the page as usual.
  - Opens on 22x28 (Q9 A), with that state in the server HTML.
  - Desktop: chips and drawing on the left, "Your board" on the right. Phone: one column, the chips scrolling in one row, a 48 in tri-fold drawn about 300 px wide. One DOM, laid out by CSS.
- **P2 goes live** in the site map with its head values. With P2 live:
  - the footer's Posters group gains "Poster board sizes"; the header is unchanged (the Posters hub head is P1);
  - the sitemap gains `/poster-board-sizes` (43 URLs);
  - P1's Related tools gains a Posters group with P2, after Frames.

  P1's `lastModified` stays as it is: it gains a card, not content (T6 and T9 did the same).

- **No engine change.** Every number on the page comes from `@framesizes/sizes`.

Off-canvas items, for the owner before apply (task 1.1):

- **Breadcrumbs.** The canvas (from the designer prompt) writes "Home › Poster sizes › Poster board sizes"; the guide sets no P2 trail. The shared rule (`seo-base`, `breadcrumbTrail`) puts the hub's name in the middle, as X1 shows "Gallery wall", so P2 reads "Home › Posters › Poster board sizes", "Posters" linking to `/poster-sizes`. Recommended: keep the shared rule.
- **Print layout.** The canvas draws the button as a disclosure (`aria-expanded`) that opens a preview. Q7 A and the description promise a printout. Recommended: each press shows the preview (it stays open) and opens the print dialog; the printout holds only the Letter page.
- **Related tools order.** The canvas draws Poster sizes, Poster frame sizes, Frame size chart. The shared `RelatedTools` groups by hub in header order, so P2 shows Frames: F1, F6, then Posters: P1. Pixels to inches joins once live.
- **The social image** and its alt (table above).
- **The canvas's mock header** links to hubs that are not live. The page uses the real header.

## Capabilities

### New Capabilities

- `poster-board-sizes`: the P2 page and its layout grid widget. Covers the chips, the board drawing with its panels, folds, title strip and Letter pages, the "Your board" readout, the printable layout and its scale, the unit, the desktop and phone layouts, and the page's chart table, board groups, how-to, questions, links and head values.

### Modified Capabilities

- `seo-base`: the sitemap requirement gains a scenario with P2 live (43 URLs).
- `poster-sizes`: the live-links requirement gains a scenario with P2 live (a Posters group in Related tools).

`site-shell` needs no change: its footer requirement already lists every live page by hub.

## Impact

- New:
  - `apps/web/src/app/poster-board-sizes/` (page, Open Graph image, CSS);
  - `apps/web/src/components/poster-board-sizes/`;
  - `e2e/poster-board-sizes.spec.ts` and `e2e/poster-board-sizes-content.spec.ts`.
- Changed: `apps/web/src/lib/site-map.ts` (P2 live). Nothing in `packages/sizes`.
- **Existing tests to edit (needs the owner's approval).** Each change only adds P2 or swaps P2 out as the example of a page that is not live:
  - `e2e/poster-sizes-content.spec.ts` ("links only to live pages"): Related tools adds a Posters group with `/poster-board-sizes`, and the "no `/poster-board-sizes` link" check goes;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 43 URLs, P2 among them;
  - `apps/web/src/lib/__tests__/site-map.test.ts`: the "not live" (`livePage`) and "no head values" (`builtPage`) examples use PH1 instead of P2.

  `seo.test.ts` builds its own not-live P2 entry and needs no edit; the footer test runs on fixtures. Any other test that fails when P2 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, the sitemap-driven checks) pick P2 up with no edit. P2 must pass them, so it shows its updated line.
- No new dependency. No paid API.
- Not here: affiliate links (none in the guide); analytics events (BL-15); a dark theme (BL-2); the canvas's options B and C (title strip switch, editable margins, 4x6 photos, tiled full-size print, landscape flat boards); a custom board size.
- Backlog, read 2026-12-02:
  - BL-128 (a table cell spilling into the next column) is folded in for P2 only. P2's chart puts long values ("121.9 × 91.4 cm open", "30.5 · 61 · 30.5 cm") in the shared `SizeTable`, so P2 gets a scenario and an e2e test at 1280 in both units. The item stays open for the other pages' tables.
  - BL-118 (a scroll hint on wide tables on a phone) stays open: it is site-wide CSS. P2's chart scrolls in its own box like the others.
  - BL-16 (Related tools on a phone) stays gated: 10 of 18 launch pages are live with P2.
  - BL-155 (a time-zone-safe date in the P1 engine test) is outside this change's area; it stays for a backlog batch.
  - BL-152 to BL-154 are P1's after-launch checks; P2's own go here as new items (task 6.2).
- Tracker: T10 becomes `Done` at archive.
