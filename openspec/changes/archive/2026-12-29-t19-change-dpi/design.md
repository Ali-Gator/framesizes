# Design

## Context

See `proposal.md` for the scope. What this change builds on:

- **The engine** (`packages/sizes/src/set-dpi.ts`, phase 1). `setStoredDpi(bytes, dpi)` takes a whole file and gives a new one, or `undefined` for a file or a DPI it refuses. `dpiFormat(bytes)` gives `"jpeg"`, `"png"` or `undefined`. `MAX_STORED_DPI` is 9999. From earlier phases: `storedDpi`, `printSize`, `writeConverted`, `DPI_PRESETS`.
- **Q2** (`components/dpi-checker/`), the closest sibling: the upload box, the notes, the file row, the sample, the ticket that drops a stale read, and the query pattern.
- **Q1** (`components/pixels-inches/`): the DPI chips with the "Other DPI" field, and `readDpi`.
- **F7** (`components/frame-mockup/export.ts`): `save(blob, name)`, which saves through a temporary link and keeps the URL for 60 s.
- **The canvas** (`1798559150-0f86`): Widget draws every state, Main and Phone390 the page, `q3.css` the styles on top of `q2.css` and `q1.css`. Its download is simulated and its file reader is a reference; the page uses the engine.

## Goals / Non-Goals

**Goals:**

- Every number comes from the size engine, and every sentence the widget builds from one pure, unit-tested module.
- A file that cannot be downloaded never becomes the file shown.
- The opening state is in the server HTML in both units.
- One widget DOM serves desktop and phone.

**Non-Goals:**

- Engine changes.
- Changing `useImageFile`, or how F7 and PH1 upload.
- Sharing more of Q1's and Q2's widgets than decision 5 names.

## Decisions

### 1. State: a pure reducer in `components/change-dpi/state.ts`

```ts
type Stored = { x: number; y: number } | "none";
interface FileSource {
  kind: "file";
  url: string;
  width: number;
  height: number;
  name: string;
  format: DpiFormat;
  stored: Stored;
  file: File; // read again at the download
}
type Source = { kind: "sample" } | FileSource;
type Refusal = "notimg" | "decode" | "format" | "locked"; // locked: the DPI cannot be changed
interface State {
  source: Source;
  preset: number | null; // a pressed chip
  other: string; // the Other DPI field, as typed
  note?: "opened" | "replaced" | "back" | Refusal;
  reading?: { mb: number | null }; // whole MB from 1,000,000 bytes up
  saving: "idle" | "making" | "done" | "failed";
}
type Action =
  | { type: "reading"; bytes: number }
  | { type: "loaded"; file: Omit<FileSource, "kind"> }
  | { type: "failed"; kind: Refusal }
  | { type: "sample" }
  | { type: "preset"; dpi: number }
  | { type: "other"; text: string }
  | { type: "saving"; state: "making" | "done" | "failed" }
  | { type: "load"; dpi: Pick<State, "preset" | "other"> };
```

- `INITIAL` is the sample with `preset: 300`. The sample is Q2's `SAMPLE`, with a stored DPI of 72 by 72 as a constant.
- `loaded`, `sample`, `preset`, `other` and `load` set `saving` to `idle`. `failed` keeps the source, the DPI and `saving`.
- `preset`, `other` and `load` also clear the note, so "Your DPI stays at 240" never sits beside another DPI.
- `load` sets only the DPI. A picked file stays (Q2's `load` replaces the whole state, because its address can hold an image size).
- `read(state)` derives what shows: the DPI or its error, the pressed chip, the grouped hint, and the before and after sizes in inches. Before divides each side by its own stored number.

### 2. A typed DPI: Q1's reader, then this page's limits

`readNewDpi(text)` calls Q1's `readDpi`, which already reads "1,200" as 1200 and "72,5" as 72.5, then checks in this order: over `MAX_STORED_DPI`, under 1, not whole. The order matters: 9999.5 must read "9999 or less", not suggest 10000.

- Alternative: Q1's pixel reader, `readPixels`. Rejected: it refuses "72,5", which the approved canvas reads as 72.5 and answers with "Use 72 or 73".

### 3. The pick: read the whole file, try the write, then show it

`change-dpi.tsx` wraps `useImageFile`, as Q2 does, with its own ticket. When the hook calls `loaded`:

1. Read the whole file with `file.arrayBuffer()`. If that throws, refuse with `decode`.
2. If the ticket is stale (a newer pick, a return to the sample, or the page left), revoke the URL and stop.
3. `dpiFormat(bytes)` gives nothing: revoke the URL and refuse with `format`.
4. `setStoredDpi(bytes, 300)` gives nothing: revoke the URL and refuse with `locked`. Whether a file can be changed does not depend on the DPI, so one try answers for all of them.
5. Otherwise dispatch `loaded` with `storedDpi(bytes) ?? "none"`. The bytes are then dropped.

So the four refusals come in one order: not an image, cannot be opened, not a JPEG or PNG, cannot be changed.

**A file with no type.** `useImageFile` refuses a file whose `type` does not start with `image/`, and browsers take the type from the name's extension, so a JPEG named `scan` would be refused as "not an image". When `type` is empty, the widget first reads the file's first 8 bytes. If `dpiFormat` knows them, it hands the hook the same file with its type set (`new File([file], file.name, { type })`), after checking its ticket. The hook does not change, so F7, PH1 and Q2 keep their rule.

- Reading the whole file replaces Q2's read of the first 256 KiB, so there is no "header cut short" case here.
- Alternative: try the write only at the download. Rejected by the approved canvas: a refused file would already have replaced the last good one.

### 4. The download

On a click the widget takes the source and the DPI shown at that moment and sets `making`. It reads the `File` again, calls `setStoredDpi`, and saves a `Blob` of type `image/jpeg` or `image/png` with F7's `save()`.

- The button is off while the DPI is in error, while a file is being made and while a new pick is being read.
- A throw from the read, or no bytes from the engine, sets `failed`. The button is on again.
- A change of the DPI or the image meanwhile sets `saving` to `idle`. The file being made is still saved as clicked, since the visitor asked for it, but its "Saved" line is dropped: a counter that every such change bumps tells the finished download that it is stale.
- The state holds the `File`, not its bytes. A 24 MB photo then stays on disk between clicks. The cost is one more read, which takes well under a second.
- **The name**: `stem-{D}dpi` plus the old extension, split at the last dot when it is not the first character. With no extension, `.jpg` or `.png` from the format.
- `save()` stays in `frame-mockup/export.ts` and is imported from there, as Q2 imports Q1's helpers.

### 5. A shared upload box: `components/ui/image-drop.tsx`

Q2's hidden file input, drop box, phone button and privacy line, with the drag counter, move out of `dpi-checker.tsx` unchanged. Props: `busy`, `onFile`, `label`, `variant` and `privacy`. Q2 passes "Choose a photo" and `secondary`; Q3 passes "Choose a photo" and `primary` on the sample, "Choose another photo" and `secondary` after a pick. The markup and class names stay, so Q2's tests pass unedited.

- F7 and PH1 keep their own boxes. Their markup differs, and nothing here needs them to change.
- Alternative: copy the box a fourth time. Rejected: about 50 lines with drag handling that has already needed one Safari fix.

### 6. Words: a pure `components/change-dpi/copy.ts`

The canvas's strings, exactly as the spec's scenarios quote them. Points that are easy to get wrong:

- **The chips' lines are Q3's own.** The engine's line for 300 is "Photo and art prints seen up close"; the canvas says "What photo labs ask for." The other three come from `DPI_PRESETS`. The line for a DPI of one's own also differs from Q1's ("Any whole number from 1 to 9999 works."). `DPI_PRESETS` does not change, since Q1 prints it.
- **The noun** is "photo" for the sample and "image" for a picked file, also in the notes.
- **Two different stored numbers** give the shape note: "squashed" when the number across is higher than the number down, else "stretched".
- Shared words come from Q2's `copy.ts`: `PRIVACY`, `ERROR_SUB`, `readingText`, `both`, and the 378 and 189 DPI facts. The `notimg` and `decode` lines are the same as Q2's.
- The page's numbers (the answer, the increase section, the table) come from `printSize`, so a wrong one breaks a unit test.

### 7. The query: a pure `components/change-dpi/query.ts`

- `writeQuery(state)` gives `""` for 300, `dpi=N` for any other valid DPI, and `undefined` for an error, which leaves the address alone.
- `readQuery(search)` reads whole digits from 1 to 9999. 72, 150 and 300 press their chip. Any other number, 96 included, goes in "Other DPI", because the 96 chip is hidden on phones (Q1's rule). Anything else opens 300, and the address is cleaned.
- The effect that follows the address is Q2's, with one difference: it loads when the page's key differs from the last query written or opened, not from what the state writes. So a new address also loads while the field is in error.

### 8. The widget: one DOM, a container query at 48 rem

- `section.fs-widget.q2.q3`, as in the canvas. The page imports the CSS files Q2 imports, Q2's own, and a new `change-dpi.css` with the canvas's `q3.css` rules.
- **The two drawings** share one scale, which depends on the box: 222 × 166 px on desktop, 142 × 62 on a phone. `copy.ts` computes both pairs of sizes, the markup sets them as CSS variables, and the container query picks one. Each drawing is at least 4 × 3 px. The columns are often narrower than the box (207 px at 1280, 135 px on a tablet), so a drawing's width is also capped at its share of the column, `width / box`, and its height follows by `aspect-ratio`: both columns are equal, so both prints shrink alike.
- The drawings hold the image as `<img alt="">` inside an `aria-hidden` box; the text beside them carries the numbers.
- The before and after comes ahead of the line and the download in the DOM, which is the phone's order. The desktop grid puts it in the right column across both rows. Only the line's link and the download can take focus there, so the tab order still follows the eye.
- `Button` has no size prop. The large download button is a class in `change-dpi.css`.
- Lengths are `U` pairs, which follow the header's switch by CSS. The widget has no length field, so no value it builds depends on the unit. The shared field CSS keeps `.mc-input` text transparent for a visitor with a stored "cm" until a widget lifts that hold, so `change-dpi.css` exempts "Other DPI", as PH2 does for its fields.

### 9. The page: `app/change-dpi/page.tsx`

A server component in Q2's shape: `pageMetadata(livePage("Q3"))`, the shared trail (three crumbs), `UpdatedLine`, `FAQ`, and `RelatedTools current="Q3" outside={["PH1", "PH2"]}`. The table is `SizeTable selectable={false}` with the canvas's title; the component takes a title or a caption, so the caption goes (Q1 and Q2 did the same).

### 10. Open Graph image

Q1's layout: the `h1` in large type, the logo mark, and two print outlines from one bottom-left corner at one scale, 56 × 42 in and 13.44 × 10.08 in. Each is labelled with its DPI and size from `printSize`. 1200 × 630, `ogFonts`, under 300 KB.

### 11. Going live

`site-map.ts` sets Q3 `live: true` with the guide's values and `lastModified` set to the merge date. The footer, sitemap, `llms.txt`, the `IfLive` sentences and Q1's and Q2's Related tools follow. PH1's `RelatedTools` gets `"Q3"` in `outside`, because `seo-base` wants three pages linking to every hub page and only Q1 and Q2 would.

- Alternative: a sentence on PH1. Rejected: new copy on an approved page, for the same link.

### 12. `accept` on the file input

The canvas uses `image/*`, and the page starts with it. On an iPhone, photos are often HEIC. Which `accept` value makes iOS hand over a JPEG is not something this plan can confirm, so a task tries it in the iOS Simulator. If `image/*` gives the page a HEIC, the input takes `image/jpeg,image/png` on Q3, and the simulator run repeats.

## Risks / Trade-offs

- [An iPhone hands over a HEIC and the page refuses it] → decision 12's check. If no simulator is available, it becomes a backlog item gated on an iPhone run, like BL-135.
- [iOS Safari opens the saved image instead of saving it] → checked in the same run.
- [A photo with two different stored numbers that is also stored on its side] → the browser turns it, the engine's numbers stay in the file's own order, and the "before" size and shape note can be swapped. The download is right. Phones and cameras store equal numbers, so this is logged for the backlog, not fixed.
- [A very large file is read twice] → the read is on the device, and the button and the note say what is happening.
- [Moving Q2's upload box breaks Q2] → its DOM, content and e2e tests run unedited in the same task.
- [The humanizer rewords a sentence a scenario quotes] → the scenario and its tests change in the same task. A change of meaning goes to the owner.
- [A visitor expects a sharper photo] → the answer paragraph, the line under the comparison and a question all say the pixels stay the same.

## Migration Plan

None. `/change-dpi` has never served a page, so there is no redirect. Rollback is reverting the PR.
