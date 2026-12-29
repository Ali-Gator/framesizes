# Proposal

## Why

Tracker row T19 is the Q3 page, "Change DPI: write metadata, download" (`/change-dpi`), the last page of the Print quality hub. The research gives it 3 keys and 4,500 searches a month at KD 15 to 19: "how to increase dpi of image" (1,900), "how to change dpi of image" (1,600) and "image dpi converter" (1,000).

Phase 1, `t19-change-dpi-engine`, was archived and merged on 2026-12-29 (PR #89). It put the write in the size engine: `setStoredDpi`, `dpiFormat` and `MAX_STORED_DPI`. This is phase 2: the widget, the copy, the head values and Q3 going live.

The Q3 canvas (https://claude.ai/artifact/KF6LYst2zVeApT6XeAuwyZ) was approved on 2026-12-29 at version `1798559150-0f86`, option A on Q1–Q9, and still serves that version. Every board was read on 2026-12-29.

## What Changes

- **New page `/change-dpi`**, statically rendered, laid out like the canvas's Main and Phone390 boards. Head values come from the SEO guide's Q3 rows, read 2026-12-29:

  | Field              | Value                                                                                                                                                                 |
  | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | URL / canonical    | `/change-dpi`                                                                                                                                                         |
  | Head keyword       | how to change dpi of image (1,600 / KD 19): the h1, the answer's first words, and the h2 "How to change the DPI of an image"                                          |
  | Title              | Change or Increase Image DPI Online, with the " \| Frame Sizes" suffix (49 characters in all)                                                                         |
  | h1                 | Change the DPI of an Image                                                                                                                                            |
  | Description        | Upload an image, set 300 DPI or any other value, and download it with the new DPI. Learn when a DPI change helps print quality and when it does not. (148 characters) |
  | Secondary keywords | how to increase dpi of image (1,900): h2 "How to increase the DPI of an image" · image dpi converter (1,000): h2 "Image DPI converter: one photo at four DPIs"        |
  | Affiliate keys     | none in the guide                                                                                                                                                     |
  | Open Graph image   | the page's own 1200 × 630 PNG (owner item 3)                                                                                                                          |
  | Structured data    | `BreadcrumbList` (Home › Print quality › Change DPI). No `FAQPage`, `HowTo` or `WebApplication`.                                                                      |
  | Links out of hub   | PH1 (the guide's rule), PH2 as on Q2                                                                                                                                  |

- **The page's sections**, in the canvas's order: breadcrumbs, `h1`, the answer paragraph, the widget, then:
  - "How to change the DPI of an image": three steps, then what changes and what stays;
  - "How to increase the DPI of an image": raising the number against getting more detail, with a link to the DPI checker;
  - "When a DPI change helps": when it helps and when it does not;
  - "Image DPI converter: one photo at four DPIs": a table at 72, 96, 150 and 300 DPI, with a link to Pixels to inches;
  - "Questions": five questions, the first open;
  - "Related tools".
- **The widget** (`apps/web/src/components/change-dpi/`), as the canvas's Widget component draws it:
  - It opens on Q2's drawn sample, 4032 × 3024 px, which says 72 DPI, with 300 picked. "Choose a photo" is the main button, and there is no download until a real file is picked.
  - The file row gives the name, the pixels, the DPI the file stores and the print size that makes.
  - Chips 72, 96 (from 48 rem of widget width), 150 and 300, plus an "Other DPI" field for any whole number from 1 to 9999.
  - The print before and after, drawn at one scale, over "4032 × 3024 px before and after".
  - One line that fits the change: prints smaller, prints bigger, gains a first print size, changes shape, or already says that DPI. It links the DPI checker and gives no verdict.
  - "Download at 300 DPI" saves `photo-300dpi.jpg` on the device. No pixel changes and nothing is compressed again.
  - A file the page cannot change (a WebP, a HEIC, a damaged JPEG) is refused at the pick, and the last good file stays.
  - The DPI lives in the query (`?dpi=150`), written with `replaceState`. 300 leaves the address plain.
- **Q3 goes live** in the site map with its head values. With Q3 live:
  - the footer, `llms.txt` and the sitemap (51 URLs) gain Q3;
  - the waiting `IfLive page="Q3"` sentences show on Q1 and Q2, and Q3 joins their Related tools;
  - Photo print sizes (PH1) gains a "Change DPI" card in Related tools (owner item 2).

  The pages that gain a sentence or a card keep their `lastModified`, as in T15 to T18.

- **A shared upload box.** Q2's drop box and phone button move into `components/ui/image-drop.tsx`, which Q2 and Q3 both use. Q2 looks and works as before.

For the owner before the code starts:

1. **Test edits.** Going live changes what these six existing tests check. Each edit only adds Q3:
   - `e2e/dpi-checker-content.spec.ts`
     - "how to find the DPI of an image, with no Change DPI link": the section now holds the Change DPI sentence and its link;
     - "links only to live pages": Print quality adds `/change-dpi`.
   - `e2e/pixels-inches-content.spec.ts`
     - "the printing section explains DPI without a verdict": the Change DPI sentence and its link follow the DPI checker's;
     - "links only to live pages": Print quality adds `/change-dpi`.
   - `e2e/photo-prints-content.spec.ts`, "links only to live pages": Print quality adds `/change-dpi` (item 2).
   - `e2e/seo-home.spec.ts`: the sitemap holds 51 URLs, `/change-dpi` among them.

   Any other test that fails when Q3 goes live goes to the owner before it is edited.

2. **A third page that links to Q3.** The site's own rule (`seo-base`, "Every page with a hub gets three content links from other pages") needs three pages to link to `/change-dpi`, and only Q1 and Q2 do. **Recommended:** a "Change DPI" card in Related tools on Photo print sizes. The guide already pairs the two pages, and a card needs no new copy. The canvas does not show this, because it draws only Q3.
3. **The social image.** The `h1`, the logo mark, and one 4032 × 3024 px photo as two print outlines at one scale: "72 DPI · 56 × 42 in" and "300 DPI · 13.44 × 10.08 in". Alt: "A 4032 × 3024 px photo as a print at 72 DPI and at 300 DPI, compared at the same scale".
4. **Related tools grouped by hub.** The canvas draws one flat row. The shared component groups by hub, as on Q1 and Q2 (T17 item 4, T18 item 3), so Q3 shows Photo prints (PH1, PH2), then Print quality (Q1, Q2).
5. **Four small readings of the canvas.** **Recommended:** all as written.
   - A file whose name has no extension gets one in the download (`scan` becomes `scan-300dpi.jpg`). The canvas's code would save it without one, and many systems could not open it.
   - 96 typed on a phone, where its chip is hidden, shows 96's own line ("The CSS pixel and the Windows screen default."), as on Q1. The canvas's code shows the "your own DPI" line there.
   - "Opening your photo…" adds the file's size only from 1 MB up, as on Q2.
   - The table keeps the canvas's title and drops its long caption, as on Q1 and Q2: the shared table takes one or the other, and the keyword is in the `h2` above it.

## Capabilities

### New Capabilities

- `change-dpi`: the Q3 page and its widget. Covers:
  - the pick, its notes and refusals, the sample and the stored DPI;
  - the new DPI, its errors, the before and after, and the line on what the change does;
  - the download, its file name and its states;
  - the address, and the desktop and phone layouts;
  - the page's sections, questions, links and head values.

### Modified Capabilities

Each gains one scenario per requirement with Q3 live; the existing scenarios stay.

- `dpi-checker` (Q2): the stored-DPI section and the live-links requirement.
- `pixels-to-inches` (Q1): the printing section and the live-links requirement.
- `photo-print-sizes` (PH1): the live-links requirement, which now names Q3.
- `seo-base`: the sitemap requirement (51 URLs).

`size-engine` needs no change. `site-shell`'s footer requirement already lists every live page by hub, and `seo-base`'s breadcrumb requirement already covers a page below a live hub head.

## Impact

- New:
  - `apps/web/src/app/change-dpi/` (page, Open Graph image, CSS);
  - `apps/web/src/components/change-dpi/` (state, words, query, widget, tests);
  - `apps/web/src/components/ui/image-drop.tsx`;
  - `e2e/change-dpi.spec.ts` and `e2e/change-dpi-content.spec.ts`.
- Changed:
  - `apps/web/src/lib/site-map.ts` (Q3 live);
  - `apps/web/src/components/dpi-checker/dpi-checker.tsx` (uses the shared upload box);
  - `apps/web/src/app/photo-print-sizes/page.tsx` (one id in `RelatedTools`);
  - `e2e/table-spill.spec.ts` and `e2e/table-phone.spec.ts` gain a Q3 test each (new tests; no existing one is edited).
- The tests in owner item 1 change, and only those.
- Tests that run over every live page pick Q3 up with no edit: `seo-pages.spec.ts`, `updated-line.spec.ts`, the shell's 320 px and accessibility checks, the footer and `llms.txt`.
- No new dependency, no paid API, no engine change.
- Not here: adding pixels (upscaling, "later" in the research), converting a WebP or HEIC, several files at once, a quality verdict (Q2 owns it), analytics events (BL-15).
- Backlog, read 2026-12-29 (`_Next id:_` BL-236): nothing open in this area to fold in.
  - BL-135 (F7's PNG download on an iPhone) stays gated. Q3 saves a file the same way, so its iPhone check is a task here.
  - BL-233, BL-234 and BL-235 (rare files the engine changes imperfectly) stay deferred.
  - New, at phase review: Q3's post-launch checks, as BL-211 is for Q2, and the rotated two-density file (`design.md`, Risks).
- Branch: `t19-change-dpi`, cut from `origin/main` after PR #89.
- Tracker: T19 becomes `Done` at archive.
