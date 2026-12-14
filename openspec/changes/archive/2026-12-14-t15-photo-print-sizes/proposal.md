# Proposal

## Why

Tracker row T15 is the PH1 page, "Photo print sizes + crop preview per size" (`/photo-print-sizes`), the head of the Photo & print hub. Its keyword group is the site's third largest (33 keys, about 79,000 searches a month, head "standard photo print sizes" 6,600 / KD 18), and the SERP is print-lab guides with no tool. Phase 1, `t15-photo-print-engine` (archived and merged 2026-12-14, PR #71), put PH1's fifteen sizes, their shapes, the check record and the crop each size makes of a photo in the size engine (`PHOTO_PRINTS`, `PHOTO_CHECK`, `photoCrop`; pixels from `pixelSize`). This is phase 2: the widget, the copy, the head values and PH1 going live.

The PH1 canvas (https://claude.ai/artifact/1uS7VwHQHLduNNVDCdmdM2) was approved on 2026-12-13 at version `1797177590-264f`, option A on Q1–Q10. That is the version the canvas serves today, so there is no version question. The archived engine change's `design.md` lists the answers under "Canvas answers".

## What Changes

- **New page `/photo-print-sizes`**, statically rendered, laid out like the canvas's boards (Main 1280, Phone390, S1–S3 states, Table, Widget). A Chart page in the SEO guide's outline. Head values come from the guide's PH1 rows, read 2026-12-14:

  | Field                | Value                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
  | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical      | `/photo-print-sizes`                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
  | Head keyword         | standard photo print sizes (6,600 / KD 18): the first sentence of the answer                                                                                                                                                                                                                                                                                                                                                                                                           |
  | Title                | Standard Photo Print Sizes: Inches, cm, Pixels, with the " \| Frame Sizes" suffix (60 characters in all, the limit)                                                                                                                                                                                                                                                                                                                                                                    |
  | h1                   | Standard Photo Print Sizes                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
  | Description          | Standard photo print sizes from wallet to 20x30, in inches, cm and pixels at 300 DPI. Upload a photo to preview the crop at 4x6, 5x7 and 8x10. (142 characters)                                                                                                                                                                                                                                                                                                                        |
  | Secondary keywords   | photo print sizes (4,400): h2 "Photo print sizes in inches, cm and pixels" · photo sizes (9,900): h2 "Photo sizes vs print shapes: why a photo gets cropped" · standard photo sizes (9,900): question "What are the standard photo sizes?" · picture sizes (9,900): question "What are normal picture sizes to print?" · 4x6 print size (2,400): question "What is the 4x6 print size in pixels?" · 8x10 photo prints (3,600): question "Are 8x10 photo prints the same shape as 4x6?" |
  | From the research    | photo sizes chart (590): the chart table's title · photo sizes comparison (210): h3 over the all-sizes drawing · common photo print sizes (1,600): h2 "Wallet to 5x7: common photo print sizes" · 5:7 print sizes (320): h3 "5:7 print sizes: wallet and 5x7" · wallet print size (1,600): question "What is the wallet print size?" · photo paper sizes (480): question "What are photo paper sizes?"                                                                                 |
  | Affiliate keys       | none in the guide                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
  | Open Graph image     | the page's own 1200 × 630 PNG: the `h1` and 4x6 and 8x10 drawn at one scale; alt "4x6 and 8x10 photo prints compared at the same scale" (the guide's comparison alt formula)                                                                                                                                                                                                                                                                                                           |
  | Structured data      | `BreadcrumbList` (Home › Photo print sizes; PH1 is its hub's head). No `FAQPage`, no `HowTo`.                                                                                                                                                                                                                                                                                                                                                                                          |
  | Must link out of hub | F1 Frame size chart and Q2 DPI checker (Q2 only once live). F1, F3 and F4 must link to PH1 (the guide's internal-link table).                                                                                                                                                                                                                                                                                                                                                          |

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "Photo print sizes in inches, cm and pixels": one sentence, the chart table ("Photo sizes chart", fifteen rows under three group rows: size, inches, centimetres, pixels at 300 DPI, shape, common use), the source line "Sizes from common US photo labs, checked December 2026." (month from `PHOTO_CHECK`), and the "Photo sizes comparison" drawing of all fifteen prints from one corner.
  - "Wallet to 5x7: common photo print sizes" (4 cards), "8x10 to 20x30: photo enlargements" (7 cards), "Square photo prints" (4 cards): each card with its size, pixels at 300 DPI and use line.
  - "Photo sizes vs print shapes: why a photo gets cropped": the cut table (how much each print shape cuts of a phone 4:3, camera 3:2, wide 16:9 and square photo) and three shape cards (2:3, 5:7, 4:5).
  - "How to choose a photo print size": three numbered steps.
  - "Questions": six questions, the first open.
  - "Related tools".
- **The widget** (`apps/web/src/components/photo-prints/`), as the canvas's Widget component draws it:
  - The upload: a drop box with "Choose a photo" on desktop, a "Choose a photo" button and the privacy line on a phone. The photo is read on the device and never sent anywhere. A line names the photo ("Sample photo" or "Your photo · file name"), its pixels and shape, and "Use the sample again" after an upload. F7's notes and errors, "photo" for "artwork".
  - Before any upload, the site's own drawn sample photo, 4032 × 3024 px (4:3).
  - Four tiles, wallet, 4x6, 5x7 and 8x10 (four across on desktop, 2 × 2 on a phone): the whole photo, the cut strips shaded, the kept part outlined, and "N% cut" or "Nothing cut". A tile opens its size large.
  - "Every size": a chip row of all fifteen sizes, each with its cut ("11% cut"), wrapping on desktop and scrolling sideways on a phone.
  - One size large (4x6 first) with a readout: the turned size, both units, pixels at 300 DPI, the cut sentence, the kept pixels and a hint. Dragging the outline or the arrow keys (5%, Shift 25%, Home/End) move that size's kept part only; its tile follows; "Centre it again" resets it.
  - Prints turn to the photo, with no switch. An upload resets every moved crop and keeps the picked size.
  - Opens on the sample with 4x6 large, with that state in the server HTML.
- **PH1 goes live** in the site map with its head values. With PH1 live:
  - the header gains "Photo prints" (hub head `/photo-print-sizes`) and the footer a Photo prints group;
  - the sitemap gains `/photo-print-sizes` (47 URLs);
  - F1's "Stay with a standard size" column shows "Order the print in one of the standard photo print sizes." (already wrapped in `IfLive`), and its Related tools gains a Photo prints group;
  - F3's and F4's Related tools gain a Photo prints group (both already list PH1 in `outside`).

  F1's, F3's and F4's `lastModified` stay as they are: they gain a link and a card, not content (T6 and T9 did the same).

- **Engine: one internal clean-up, no new rule.** `photoCrop` drops its own positive-size guard, since `visiblePart` already refuses a photo or a print that is not positive (BL-196). No requirement changes; the existing tests pin it.

Copy changes from the canvas, for the owner before commit:

- **"Most labs print 4x6 unless you ask."** The engine change's `verification.md` found labs call 4x6 their standard print, not a default. The canvas says it twice. The "Wallet to 5x7" paragraph becomes "4x6 is the standard print size at most labs." and the "normal picture sizes" answer "4x6 is the normal size for a snapshot and the standard print at most labs."
- **"Four wallets fit on one 5x7 sheet."** Kept: it is the geometry the check confirmed.

Off-canvas items, for the owner before commit:

- **The widget has no heading.** The canvas draws none; the widget is a `section` named "Photo crop preview" with the `h3` "Every size". The first `h2` is the chart's.
- **Related tools grouping.** The canvas draws one flat row: F1, F3, F7, then PH2, Q2 and Q1 once live. The shared `RelatedTools` groups by hub, so PH1 shows the Frames group (F1, F3, F7) and adds the Photo prints and Print quality groups as PH2, Q1 and Q2 go live.
- **The social image** and its alt (table above).
- **The canvas's mock header** links to hubs that are not live; the page uses the real header.

## Capabilities

### New Capabilities

- `photo-print-sizes`: the PH1 page and its crop preview widget. Covers the upload and the sample, the four tiles, the chip row, the large view, its readout and moving the crop, the unit, the desktop and phone layouts, and the page's chart, size groups, shape section, how-to, questions, links and head values.

### Modified Capabilities

- `seo-base`: the sitemap requirement gains a scenario with PH1 live (47 URLs).
- `frame-size-chart`: the outline requirement gains a scenario with PH1 live (Related tools `h3`s Frames, Posters, Photo prints, Gallery wall), and the live-links requirement a scenario with PH1 live (ten cards and the "standard photo print sizes" link).
- `actual-size` (F3): the live-links requirement gains a scenario with PH1 live.
- `measure-frame` (F4): the live-links requirement gains a scenario with PH1 live.

`site-shell` needs no change: its header and footer requirements already cover a live Photo prints hub in hub order. `size-engine` needs no change: BL-196 removes a duplicate check, not a rule.

## Impact

- New:
  - `apps/web/src/app/photo-print-sizes/` (page, Open Graph image, CSS) and `apps/web/public/photo-print-sizes/sample.svg`;
  - `apps/web/src/components/photo-prints/`;
  - `e2e/photo-prints.spec.ts` and `e2e/photo-prints-content.spec.ts`.
- Changed:
  - `apps/web/src/lib/site-map.ts` (PH1 live);
  - `apps/web/src/components/frame-mockup/use-artwork.ts`: the file read moves to a shared `components/ui/use-image-file.ts` that F7 and PH1 both call (design decision 4); F7's behaviour is unchanged;
  - `apps/web/src/components/ui/size-compare.tsx`: an optional name for the drawing ("Standard photo print sizes chart …", the guide's chart alt); F1 keeps its default;
  - `packages/sizes/src/photo-prints.ts` (BL-196).
- **Existing tests to edit (needs the owner's approval).** Each only adds PH1, or swaps PH1 out as the example of a page that is not live:
  - `e2e/frame-chart-content.spec.ts`: the outline's last group headings become Frames, Posters, Photo prints, Gallery wall; the live-links test adds `/photo-print-sizes` and the "standard photo print sizes" link;
  - `e2e/actual-size-content.spec.ts`: Related tools adds `/photo-print-sizes`, and the "no `/photo-print-sizes` link" check goes;
  - `e2e/measure-frame-content.spec.ts`: the same;
  - `e2e/seo-home.spec.ts`: the sitemap test expects 47 URLs, PH1 among them;
  - `apps/web/src/lib/__tests__/site-map.test.ts`: the "not live" and "not built" examples use PH2 instead of PH1, and the live hub heads become frames, posters, photo, gallery;
  - `apps/web/src/lib/__tests__/seo.test.ts`: the "hub head not live" breadcrumb example uses Q1 (its hub head Q2 is not live) instead of PH2, whose hub head PH1 goes live.

  Any other test that fails when PH1 goes live goes to the owner before it is edited.

- Tests that run over every live page (`updated-line.spec.ts`, the shell's 320 px and accessibility checks, the sitemap-driven checks, `llms.txt`) pick PH1 up with no edit.
- No new dependency. No paid API. The photo never leaves the browser.
- Not here: saving or downloading the crop (parked as a later paid feature); a print-quality verdict (Q2, T18; canvas Q6 A); the "sizes that fit without cropping" list (PH2, T16); metric photo sizes (canvas Q1 A); analytics events (BL-15).
- Backlog, read 2026-12-14:
  - BL-196 (`photoCrop`'s duplicate guard) is folded in: the guard goes, the existing "not a positive size" tests stay green.
  - BL-197 (`photoCrop` turns only width and height; near-square photos) is decided here and deleted: a photo turns its prints when it is wider than tall, as Q10 A says, with no near-square band (a 3025 × 3024 photo cuts 33.3% at 4x6 either way). The generic type stays: the page passes only `PhotoPrint`s, which have no other side-bound field, and narrowing it would edit an existing test for no visitor-facing gain. The page spec pins the turn.
  - BL-128 (a table cell spilling into the next column) is folded in for PH1 only: both of its tables get a scenario and an e2e at 1280 in both units. The item stays open for the other pages.
  - BL-118 (a scroll hint on wide tables on a phone) stays open: it is site-wide CSS across F1, F4, F5, F6 and P1. PH1's tables keep the Size column in place while the rest scrolls (canvas board q), which is PH1's own CSS.
  - BL-16 (Related tools on a phone) stays gated: 14 of 18 launch pages are live with PH1.
  - BL-17 and BL-119 stay deferred; phase 1 rechecked them.
  - New, at phase review: a post-launch checks item for PH1 (preview card, Rich Results Test, URL Inspection), as BL-178 and BL-194 for G3 and G4.
- Tracker: T15 becomes `Done` at archive.
