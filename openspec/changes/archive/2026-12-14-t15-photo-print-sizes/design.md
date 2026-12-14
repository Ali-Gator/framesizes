# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- The engine (phase 1, `packages/sizes/src/photo-prints.ts`): `PHOTO_PRINTS` (fifteen `PhotoPrint`s, upright, in chart order, each with `id`, `group`, `use`, `shape`), `PHOTO_CHECK` (date `2026-12-14` and the labs), and `photoCrop(photo, print, focus)` (the print turned to the photo, the exact `cut` and the `kept` rect in fractional pixels). Pixels from `pixelSize(size, 300)`; lengths from `writeSize`.
- F7 (`components/frame-mockup/`): the closest sibling for the upload. `use-artwork.ts` reads a file on the device (newest pick wins, URLs revoked), `copy.ts` holds the notes and errors, `frame-mockup.tsx` the drop box, the pointer drag and the keyboard on a `button` over the picture.
- P1 (`components/poster-sizes/`, `app/poster-sizes/`): the chart page pattern: a pure `state.ts`, a pure words module, `page.tsx` with `SizeTable selectable={false}`, the source line, group cards, `FAQ`, `RelatedTools`, `UpdatedLine` and `opengraph-image.tsx`.
- Shared UI: `SizeTable`, `SizeCompare`, `Button`, `FAQ`, `Breadcrumbs`, `U` (both units in the HTML), `RelatedTools`, `IfLive`, `PageLink`, `ogFonts`.
- The approved canvas: Widget is the widget in every state (S1–S3 boards set its props), Main and Phone390 the page, Table the two tables and the drawing, Photo the sample photo, `ph1.css` the styles.

## Goals / Non-Goals

**Goals:**

- Every number comes from the engine; every sentence the widget builds comes from one pure, unit-tested module.
- The default state (sample, 4x6 large) is in the server HTML, so the first screen needs no script.
- Going live changes other pages only where they already wait for PH1 (`IfLive`, `RelatedTools`).

**Non-Goals:**

- Engine rules. Phase 1 covers every number; BL-196 only removes a duplicate check.
- Widget state in the URL. Neither F7 nor the canvas keeps one, and a photo cannot be put in a URL.
- Downloading the crop, a quality verdict, the no-crop list (PH2) and metric sizes.

## Decisions

### 1. State: a pure reducer in `components/photo-prints/state.ts`

```ts
interface Photo {
  url: string;
  width: number;
  height: number;
  name?: string;
  sample: boolean;
}
interface State {
  photo: Photo;
  size: string; // chart id shown large, "4x6" first
  focus: Readonly<Record<string, number>>; // per size, 0..1; missing = 0.5
  reading: boolean;
  note?: "opened" | "replaced" | "back" | "notimg" | "decode";
}
type Action =
  | { type: "pick"; id: string }
  | { type: "focus"; id: string; to: number } // clamped to 0..1
  | { type: "centre"; id: string }
  | { type: "reading" }
  | { type: "uploaded"; photo: Omit<Photo, "sample"> }
  | { type: "failed"; kind: "notimg" | "decode" }
  | { type: "sample" };
```

- `uploaded` and `sample` empty `focus` and keep `size`; `failed` keeps everything but the note; every action except `reading` sets or clears the note.
- `SAMPLE` is `/photo-print-sizes/sample.svg`, 4032 × 3024. The engine reads the numbers from state, not from the decoded SVG.
- Alternative: F7's reducer. Rejected: it holds frame, finish, mat, wall and one focus; PH1 needs a focus per size.

### 2. Words: a pure `components/photo-prints/copy.ts`

Every string the widget and the two tables show, built from `photoCrop`:

- **Whole percent** (tiles, chips, readout): `Math.round(cut * 100 + 1e-9)`; 0 reads "Nothing cut" on a tile, "0% cut" on a chip and "cuts nothing from this photo." in the readout. **One decimal** (cut table): `Math.round(cut * 1000 + 1e-9) / 10` written with `String`, so a trailing .0 goes. The `1e-9` keeps exact halves (8x10 on a phone photo is 6.25%) from rounding down on binary error.
- **Kept pixels**: kept side `Math.round(kept.w or kept.h)`, the first cut-off side `Math.round(kept.x or kept.y)`, the second the photo's side less both, so the three always add up (8.5x11 on the sample: 59 + 3913 + 60 = 4032). The cut axis is the one where the kept part is shorter than the photo: `x` gives left and right, `y` top and bottom.
- **Names**: chip and tile labels from the id with `×` ("4×6", "Wallet"); the readout's name is the id ("4x6"), the wallet "A wallet print"; the orientation word is "square" for a square size, else "landscape" or "upright" from the turned print.
- **Lengths**: `writeSize` of the turned print, `{ in, cm }`, rendered through `U`. Pixels: `pixelSize(turned, 300)`.
- **Photo line**: the shape is width:height over their greatest common divisor, or `(w / h).toFixed(2) + ":1"` when that numerator exceeds 50; 4:3, 3:4, 3:2, 2:3, 1:1 and 16:9 get the canvas's words ("the shape of a phone photo" …).
- **Notes and errors**: F7's text with "photo" for "artwork"; error small line "The last photo stays."
- **Chart rows and cut-table rows**: chart rows from `PHOTO_PRINTS` with a group row before each group's first size; cut rows group `PHOTO_PRINTS` by `shape` in order of first appearance, the 1:1 row named "Any square size", against four fixed photos (4032 × 3024, 6000 × 4000, 1920 × 1080, 3024 × 3024).
- BL-197's turn rule is the engine's (wider than tall turns, no near-square band); `copy.ts` adds none.

### 3. The crop drawing: plain elements, no canvas or SVG

- A tile and the large view share one `CropView`: a 4:3 stage; inside it a box of the photo's shape, fitted (width 100% when the photo is at least 4:3, else height 100%); the photo as an `<img>` filling the box; the kept part as an absolutely positioned outline at `kept / photo` percentages. The shaded strips are the outline's large `box-shadow`, clipped by the box (canvas `ph1.css`).
- In the large view the outline is a `button` (`aria-label` from `copy.ts`, disabled when nothing is cut) with pointer capture and `onKeyDown`, as F7's `mk-move`. A drag sets the focus to the start focus plus the pointer's move over the slack's on-screen length; ArrowUp/ArrowLeft subtract and ArrowDown/ArrowRight add 0.05 (0.25 with Shift); Home and End set 0 and 1. While dragging the outline is dashed.
- Forced colors drop `box-shadow`, so under `@media (forced-colors: active)` the pressed tile gets a 2 px `outline` in `CanvasText` and the kept outline's border uses `Highlight`; the shading goes, and the readout still states the cut (backlog-3's marks for selected rows are the pattern).
- Two pills ("168 px") sit on the cut strips when a strip is at least 4.5% of its side, `aria-hidden` (the readout says the same).
- Alternative: draw the crop into a `<canvas>`. Rejected: no server render, and percentages already place the outline exactly.

### 4. The upload: one shared file reader

`use-artwork.ts`'s body (the file type check, `createObjectURL`, `img.decode()`, natural size, newest-pick ticket, revoke on replace or unmount) moves to `components/ui/use-image-file.ts`, a hook that takes `{ reading, failed(kind), loaded({ url, width, height }) }` and an optional `accept(size)`. F7's `useArtwork` becomes a thin call with `accept: mockupSizes`; PH1 passes `photoCrop`'s positive check. F7's tests do not change and must stay green. The file name comes from the `File`.

- Alternative: copy the 40 lines into PH1. Rejected: two readers drift (the ticket and revoke rules are the subtle part).

### 5. The widget: `components/photo-prints/photo-prints.tsx`

- A client component, a `section` named "Photo crop preview" (no `h2`, as the canvas draws it), with a hidden file input, the drop box (desktop) or the button and privacy line (phone), the photo line and "Use the sample again", the `aria-live="polite"` status, the tiles (`button aria-pressed`), the `h3` "Every size" and the chip group (fifteen `button aria-pressed` chips), the large `CropView` and the readout (`aria-live="polite"`).
- One DOM. The phone and desktop parts that differ (drop box vs button, the photo line's place) are both rendered and switched by a container query at 768 px of widget width, as F7 switches its drop box. Tiles: 4 columns from 768 px, 2 below. Chips: `flex-wrap` from 768 px, one `overflow-x: auto` row below.
- Lengths through `U`, so the header's unit switches them with CSS and no hook.

### 6. The page: `app/photo-print-sizes/page.tsx` and `photo-print-sizes.css`

- A server component: `metadata` from `pageMetadata(livePage("PH1"))`, `Breadcrumbs` and `BreadcrumbList`, `UpdatedLine`, the answer and section copy from the canvas (with the two edits in the proposal), run through the humanizer before commit.
- The chart: `SizeTable selectable={false}` titled "Photo sizes chart", meta "Pixels at 300 DPI", six columns; group rows are rows whose label is a `span.ph-grp` and whose cells are empty, styled by `tr:has(.ph-grp)` (the canvas's "group row in the wall colour, no merged cells"). Inches and Centimetres columns are plain text, both always shown. The cut table is a second `SizeTable`.
- On a phone each table's first column is `position: sticky; left: 0` with the card's background, in `photo-print-sizes.css` (canvas board q). The site-wide scroll hint stays BL-118.
- The drawing: `SizeCompare` with the fifteen prints (major: wallet, 4x6, 5x7, 8x10, 11x14, 16x20, 20x30), `value="4x6"`. `SizeCompare` gains an optional `name` prefix for its accessible name (default "Standard frame sizes chart", so F1 is unchanged); PH1 passes "Standard photo print sizes chart".
- Group cards: P1's card markup, PH1's classes; Square photo prints included.
- Shape cards, the how-to (F5's numbered steps), six `FAQ` items (first open), the DPI checker sentences wrapped in `IfLive page="Q2"`.
- `RelatedTools current="PH1" outside={["F1", "F3", "F7", "Q1", "Q2"]}`: Frames F1, F3, F7 now; Photo prints (PH2) and Print quality (Q1, Q2) as they go live.
- The source line: "Sizes from common US photo labs, checked December 2026.", the month from `PHOTO_CHECK.date`.

### 7. Open Graph image: `app/photo-print-sizes/opengraph-image.tsx`

P1's layout: the `h1` in large type, 4x6 and 8x10 as nested outlines from one bottom-left corner at one scale with their labels, the logo mark. 1200 × 630 with `ogFonts`, under 300 KB. Alt "4x6 and 8x10 photo prints compared at the same scale".

### 8. The sample photo: `public/photo-print-sizes/sample.svg`

The canvas's Photo component's sample drawing (hills, a lake, a red sailboat), an original of this project: `viewBox="0 0 1200 900"`, `width="4032" height="3024"`, alt "Sample photo: green hills above a lake with a red sailboat". The canvas's demo photos (beach, lighthouse, mountains, flowers) are board props and do not ship; tests use generated images of the same sizes.

### 9. BL-196: drop `photoCrop`'s own guard

`visiblePart` already returns `undefined` for a photo or a turned print with a side that is not positive and finite, and `photoCrop` returns `undefined` when it does. The local `positive` and its check go; the requirement citation moves to `photoCrop`'s comment. The existing "not a positive size" tests stay green unedited.

### 10. Going live

`site-map.ts` sets PH1 `live: true` with the guide's title, `h1` and description and `lastModified` the merge date. The header, footer, sitemap, `llms.txt`, F1's `IfLive` sentence and the Related tools of F1, F3 and F4 follow from the site map.

## Risks / Trade-offs

- [A huge or HEIC photo] → the browser decodes it; one that fails gives the "cannot open" note and the last photo stays (F7's rule). Nothing is uploaded, so size is the device's limit.
- [EXIF rotation] → the size is read from the decoded `<img>`'s natural size, which applies the orientation, as F7 does.
- [Rounding disagreement between the tile, chip and readout] → all three use `copy.ts`'s one whole-percent function.
- [The humanizer rewords a sentence a scenario quotes] → the scenario is updated in the same task; a change of meaning goes to the owner.
- [Sharing F7's file reader] → F7's unit, DOM and e2e tests run unchanged in the gate.
- [Test edits beyond the approved list] → any other test that fails when PH1 goes live goes to the owner first.

## Migration Plan

None. PH1 goes live in the PR that adds it; `/photo-print-sizes` has never served a page, so there is no redirect.
