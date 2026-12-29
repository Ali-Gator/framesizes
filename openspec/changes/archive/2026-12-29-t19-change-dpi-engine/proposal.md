# Proposal

## Why

Tracker row T19 is the Q3 page, "Change DPI: write metadata, download" (`/change-dpi`), the last page of the Print quality hub. The research gives it 3 keys and 4,500 searches a month, all at KD 15 to 19: "how to increase dpi of image" (1,900 / 19), "how to change dpi of image" (1,600 / 19) and "image dpi converter" (1,000 / 15). It names the widget: "Upload → set DPI metadata → download; upscale later", unique as "DPI write + download". The SEO guide's description makes the promise: upload an image, set 300 DPI or any other value, download it with the new DPI, and learn when a DPI change helps print quality and when it does not.

Q3 has no approved design yet, so it ships in two phases, as CLAUDE.md's "A page with no approved design yet" sets out (T15 to T18 ran the same way):

1. This one, `t19-change-dpi-engine`: writing a DPI into a JPEG's or PNG's header, in the size engine, with no UI and no page.
2. A page change, `t19-change-dpi`, proposed once the canvas is approved and this change is applied. It covers the widget, the copy, the SEO head values and Q3 going live.

The designer prompt for the canvas is `designer-prompt.md` in this change.

Most of the page's math exists. `storedDpi` (Q2) reads the DPI a JPEG or PNG stores, `printSize` and `writeConverted` (Q1) give the size a file prints at a DPI, `DPI_PRESETS` holds the chips, and `readPixels` reads a typed whole number. What is missing is the write. It is more than one number: a file can store its DPI in several places, and programs disagree on which to read. Files built and read on 2026-12-29 (`design.md`, "What the readers do") showed three ways a simple write goes wrong: a JFIF header added to a JPEG stored as RGB (marked by an Adobe segment; not the Adobe RGB colour profile) turns its colours wrong, and a leftover XMP or PNG `eXIf` value makes macOS go on showing the old DPI.

## What Changes

- New module `packages/sizes/src/set-dpi.ts` in the size engine.
- **Set a file's stored DPI.** A JPEG's or PNG's bytes and a whole DPI give the bytes of the same file with that DPI on both sides. Q2's reader then reads that DPI back.
- **Every place that counts says the same.** EXIF is always written: changed where the file has it, added where it does not. A JPEG's JFIF density and Photoshop resolution are changed where they exist, and a JFIF header is never added. A PNG ends up with one `pHYs` and one `eXIf` chunk.
- **Nothing else changes.** The compressed image data is the same byte for byte, so no pixel changes and nothing is compressed again. The orientation, colour profile, camera data, location and thumbnail stay.
- **Repeatable.** Setting the same DPI twice gives the same bytes; setting 300 and then 72 gives what setting 72 gives.
- **The range.** A DPI is a whole number from 1 to 9999.
- **Which files it takes.** The engine tells a JPEG and a PNG from any other file by its first bytes, so the page can say why a WebP or HEIC gets no download.
- **Refusals.** No file, and never a throw, for another format, a header cut short or malformed, camera data with no room left for the DPI or cut off inside its main entries, or a DPI out of range.
- `packages/sizes/src/dpi.ts`: the walks over a JPEG's segments and a PNG's chunks become shared helpers the reader and the writer both use. What `storedDpi` and `headerCut` answer does not change, and their tests are not edited.
- Not here: adding pixels (upscaling or resampling, "later" in the research), converting a WebP or HEIC, a quality verdict (Q2 owns it), and the download, file name and typed-DPI errors (page).

Backlog: read 2026-12-29 on `main` at PR 88's merge (`_Next id:_` BL-233). No item is in this area. BL-135 (F7's PNG download on an iPhone, gated on an iOS run) concerns the same way of saving a file; the page change notes it and does not take it. BL-210 and BL-211 are Q1's and Q2's post-launch checks.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `size-engine`: adds requirements for Q3:
  - a JPEG or PNG gets a new stored DPI, a whole number from 1 to 9999;
  - every density the common readers use says the new DPI;
  - a JFIF header is never added to a JPEG;
  - a PNG holds one physical size and one EXIF chunk;
  - the image data and all other metadata stay as they were;
  - setting a DPI is repeatable;
  - a file is told apart as a JPEG, a PNG or neither;
  - no new file for another format, a header cut short or malformed, no room, or a DPI out of range.

  The existing requirements do not change. `storedDpi`, `headerCut` and `printSize` keep their scenarios.

## Impact

- Code:
  - new `packages/sizes/src/set-dpi.ts` and `packages/sizes/src/__tests__/set-dpi.test.ts`, with small JPEG and PNG files built as bytes in the test;
  - `packages/sizes/src/dpi.ts`: the segment and chunk walks moved into two shared helpers;
  - new exports in `packages/sizes/src/index.ts`.
  - No change in `apps/web`. Q3 stays `live: false`; its `site-map.ts` entry already exists.
- Dependencies: none added. No paid API.
- Tests: new unit tests only. No existing test is edited.
- Data: `verification.md` records which density each common program reads, and the real files the result was checked on.
- Specs: `size-engine` gains requirements. After archive, its Public Interface, Behavior and Edge Cases sections are updated by hand. The README row is unchanged, since `packages/sizes/src/**` already maps to `size-engine`.
- Branch: `t19-change-dpi-engine`, cut from `origin/main` at PR 88's merge (backlog-22).
- Tracker: T19 becomes `In progress` at archive (the page change completes it).

### For the page change, noted here so it is not lost

The SEO guide's Q3 rows, verbatim:

- URL `/change-dpi`. Head keyword "how to change dpi of image" (1,600 / 19).
- Title "Change or Increase Image DPI Online", with the " | Frame Sizes" suffix.
- h1 "Change the DPI of an Image".
- Description "Upload an image, set 300 DPI or any other value, and download it with the new DPI. Learn when a DPI change helps print quality and when it does not."
- Secondary keywords: how to increase dpi of image (1,900) · image dpi converter (1,000). No affiliate keys.

**Head keyword, settled 2026-12-29.** The research names "how to increase dpi of image" (1,900) as Q3's main key; the guide's head keyword is "how to change dpi of image" (1,600). The owner chose to keep the title, h1 and description as they are: the title already says "Change or Increase", and the h1 names what the page does. Q3 is now in the guide's list of pages where that is on purpose (Per-page map tab). The bigger key gets its own h2, as the canvas draws it.

Facts for the page:

- The description is a promise: an upload, 300 DPI and any other value, a download, and copy that says when a DPI change helps and when it does not.
- The honest answer to "increase": the number changes, the pixels do not. A 4032 × 3024 px photo is 56 × 42 in at 72 DPI and 13.44 × 10.08 in at 300 DPI, from the same pixels, so it is no sharper. Setting the number helps when a lab or a form asks for a file that says 300 DPI, or when a layout program places the image at its stored size.
- One DPI for both sides changes the print's shape when the file held two different numbers (a 200 × 100 DPI scan). The page says so.
- Links: the guide's linking table asks Q3 to link PH1 outside its hub, plus its siblings Q1 and Q2; PH2 is added as on Q2.
- Sibling boundaries: Q2 (`/dpi-checker`) reads a DPI and gives the verdicts; Q3 writes one and gives none. Q1 (`/pixels-to-inches`) is the number-only converter.
- Links at go-live: the `<IfLive page="Q3">` blocks on Q1 and Q2 and Q3's card in their Related tools start to render. Four scenarios that say no link points to `/change-dpi` while Q2 is live need MODIFIED deltas: `pixels-to-inches` "The printing section with Q2 live and Q3 not live" and "Q1 and Q2 live with Q3 not live"; `dpi-checker` "The section with Q3 not live" and "Q2 live with Q3 not live". Their tests are in `e2e/pixels-inches-content.spec.ts` and `e2e/dpi-checker-content.spec.ts`; the edits need the user's approval. The page change also looks for tests that count live pages.
- The approved canvas (https://claude.ai/artifact/KF6LYst2zVeApT6XeAuwyZ, 2026-12-29) changes no engine rule. It asks one thing of the page: try `setStoredDpi` as soon as a file is picked, so a file it refuses never replaces the last good one. Whether a file can be changed does not depend on the DPI, so one try at any valid DPI answers it.
- Reuse: `useImageFile`, Q2's upload box, notes and header read, and F7's `save()` (`apps/web/src/components/frame-mockup/export.ts`).
