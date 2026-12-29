# Design

## Context

See `proposal.md` for the motivation and the two-change split. What this change builds on:

- `packages/sizes/src/dpi.ts` (T18): `storedDpi(bytes)` reads EXIF first, then JFIF, and a PNG's `pHYs`; `headerCut(bytes)` says whether the header runs past the bytes. Both sit on private walks, `scanJpeg` and `scanPng`.
- `packages/sizes/src/pixels.ts` (T17): `printSize(pixels, dpi, unit)`, `DPI_PRESETS`, and `readPixels`, which reads a typed whole number and says why not. The page reads a typed DPI with it.
- `packages/sizes` compiles with `lib: ["esnext"]`: no DOM, no `TextEncoder`, no Node `zlib`.

### What the readers do

Small files built by hand on 2026-12-29 and read with macOS ImageIO (`sips`, what Preview uses) and Pillow 11.3.0. "Added" means put into a file that lacked it.

| JPEG holds                                                | macOS  | Pillow | Colours   |
| --------------------------------------------------------- | ------ | ------ | --------- |
| no density                                                | 72     | none   | right     |
| JFIF 300                                                  | 300    | 300    | right     |
| EXIF 300, no JFIF                                         | 300    | 300    | right     |
| JFIF 300, Photoshop 72                                    | 300    | 300    | right     |
| **JFIF 300, XMP 72**                                      | **72** | 300    | right     |
| JFIF 300, EXIF 300, Photoshop 72, XMP 72                  | 300    | 300    | right     |
| **stored as RGB, JFIF added**                             | 300    | 300    | **wrong** |
| stored as RGB, EXIF added                                 | 300    | 300    | right     |
| JFIF 300, EXIF with an orientation only, XMP 72           | 72     | 300    | right     |
| the same with 300 added to the EXIF (IFD0 rebuilt, below) | 300    | 300    | right     |
| new EXIF 300 ahead of a second EXIF with no resolution    | 300    | 300    | right     |

| PNG holds                                  | macOS  | Pillow        |
| ------------------------------------------ | ------ | ------------- |
| `pHYs` 300                                 | 300    | 299.9994      |
| **`pHYs` 300, `eXIf` 72**                  | **72** | 299.9994      |
| **`pHYs` 300, XMP 72**                     | **72** | 299.9994      |
| `pHYs` 300, `eXIf` 300, XMP 72             | 300    | 299.9994      |
| `pHYs` 300, `eXIf` 72 after the image data | 300    | 299.9994      |
| `pHYs` with a wrong checksum               | 72     | will not open |

"Stored as RGB" is a JPEG whose pixels were never turned into YCbCr, marked by an Adobe APP14 segment with transform 0. It is not the Adobe RGB (1998) colour profile, whose files are normally YCbCr. The wrong colours: a pixel of (200, 40, 60) came back as (105, 255, 44). JPEG decoders take a JFIF header to mean YCbCr and then ignore the Adobe segment that says RGB.

## Goals / Non-Goals

**Goals:**

- The programs people check with (Preview, Windows' Properties, Photoshop) show the DPI the visitor set.
- The image cannot be harmed: no pixel, colour or metadata change besides the DPI.
- One rule for JPEG and PNG, tested in Node.

**Non-Goals:**

- Re-encoding through a canvas. It compresses a JPEG again and drops its metadata, and the page's promise is that the pixels stay.
- Changing XMP. EXIF outranks it in the reader tested, and XMP is text whose length would change.
- The EXIF thumbnail's own DPI. It describes the thumbnail.
- The download, the file name, the note for a WebP or HEIC, the typed-DPI errors and the address: page state, settled by the canvas and the page change.

## Decisions

### 1. A module of its own: `set-dpi.ts`

```ts
const MAX_STORED_DPI = 9999;
type DpiFormat = "jpeg" | "png";
function dpiFormat(bytes: Uint8Array): DpiFormat | undefined;
function setStoredDpi(bytes: Uint8Array, dpi: number): Uint8Array<ArrayBuffer> | undefined;
```

The name `writeDpi` is taken: it writes the text "274 DPI". The result is typed over an `ArrayBuffer`, so the page can pass it to `new Blob([…])`.

`setStoredDpi` takes the whole file and returns a new array. A 50 MB file means one 50 MB copy, which a browser that has just decoded that image can hold.

- Alternative: return patches to apply to `Blob` slices, so the file is never read whole. Rejected: more code on both sides for a copy nobody will notice.
- Alternative: put it in `dpi.ts`. Rejected: that file is Q2's reader and verdicts at 330 lines, and Q3 is its own page.
- Alternative: a library (`piexifjs`, `png-chunks-encode`). Rejected: two or three dependencies for a few fields, and none handles JFIF, EXIF and `pHYs` by one rule.

### 2. The walks are shared with the reader

`scanJpeg` and `scanPng` in `dpi.ts` each hold a walk. Move the walks into two helpers exported from `dpi.ts` for `set-dpi.ts`, but not from `index.ts`:

- `jpegSegments(bytes)`: each segment's marker, start and length up to the image data, and how the walk ended: `data` (image data), `end` (the end marker with no image data), `malformed` or `cut`;
- `pngChunks(bytes)`: each chunk's type, start and length, and whether it reached `IEND`.

`storedDpi` and `headerCut` keep their answers. `dpi.test.ts` covers the edges (fill bytes, a cut inside a marker, a PNG that stops after a whole `pHYs`) and passes unedited. If sharing the PNG walk would change what `headerCut` answers for such a file, `scanPng` keeps its own loop; the JPEG walk is the one worth sharing.

- Alternative: a second walk in `set-dpi.ts`. Rejected: two parsers of one format drift apart, and the reader has already had its edge cases found.

### 3. EXIF is always written

By the tables, EXIF is the one field that beats a stale XMP value in both formats, and the one that is safe to add to any JPEG. T18's `verification.md` also found a report that Windows Explorer fills its DPI from EXIF only. So the rule is: EXIF always says the new DPI, and so does every other field that is already there.

- Alternative: change only what `storedDpi` reads. Rejected: Q2 would show 300 while Preview shows 72 on any file with an XMP resolution.
- Alternative: add JFIF when a JPEG has neither, the common shortcut. Rejected: it breaks the colours of files stored as RGB.

### 4. The EXIF block (`withResolution`)

One helper takes a TIFF block (what follows `Exif\0\0` in a JPEG, or the whole `eXIf` chunk in a PNG) and returns it with XResolution and YResolution at `dpi/1` and ResolutionUnit 2 (inch). It keeps the block's byte order, `II` or `MM`.

- **Both resolutions are there** (type RATIONAL, count 1, value inside the block, clear of the header and of IFD0, the two values equal in place or apart): write in place. The length does not change. A missing unit tag means inches by the TIFF rule, so it is not a reason to rebuild; a unit of 1 or 3 becomes 2.
- **One is missing or of the wrong type**: rebuild IFD0. Copy its entries without the three tags, add the three, sort by tag, copy the **old pointer to the next IFD** (the thumbnail hangs on it), then the two values. Append this at the end of the block, at an even offset, and point the header at it. Every other offset in the block stays true, the maker note's included, because nothing moved. The old IFD0 stays as dead bytes, 6 + 12 per entry.
- **No block**: a new big-endian one with the three entries, 66 bytes.
- **Unreadable** (no byte order mark, no 42, an IFD outside the block): no answer from the helper; decisions 5 and 6 say what the caller does.
- **Cut off** (IFD0 counts more entries than the block holds): no new file. Chromium and Pillow still read an orientation from the entries that fit and macOS does not, so new EXIF without it, or a repaired one with it, would turn the picture in one of them (phase review, 2026-12-29).

A rebuilt block has both resolutions, so a second run writes in place: this is what makes the function repeatable.

- Alternative: rebuild the whole TIFF tree. Rejected: maker notes hold offsets no general code can move.

### 5. JPEG

Walk to the image data (`SOS`). A walk that ends any other way gives no new file. Then, in one pass over the segments:

- **JFIF** (APP0 `JFIF\0`): unit 1, both densities the new DPI, in place.
- **EXIF** (APP1 `Exif\0\0`): the first one is replaced by `withResolution`'s answer. If the new payload would pass 65,533 bytes, no new file.
- **Photoshop** (APP13 `Photoshop 3.0\0`): join the data of all such segments, since a resource may run on into the next one, and walk its resources (a signature, `8BIM` or one of four rarer ones, id, padded name, 4-byte size, padded data) to id 1005, ResolutionInfo, at least 16 bytes. Write both resolutions as 16.16 fixed-point pixels per inch and both units as 1, in place. Change 1005 when the walk reaches it and stop at the first resource that does not fit.
- **No EXIF, or the first cannot be read**: insert a new APP1 after the leading run of APP0 segments, or right after `SOI`. It is always ahead of any unreadable EXIF, which stays, and ahead of an APP2 multi-picture index, whose offsets count from its own position. So a phone photo's second image is still found.
- Everything from `SOS` on is copied as it is, with anything after the end marker (a motion photo's video, a Samsung trailer).

### 6. PNG

The first chunk must be `IHDR`, and the walk must reach `IEND`. Drop every `pHYs` and put the new one right after `IHDR`. Change the first `eXIf` where it stands and drop any other; with none, put a new one after the `pHYs`. Copy every other chunk, and any bytes after `IEND`, as they are.

- `pHYs`: `Math.round(dpi / 0.0254)` per metre on both sides, unit 1. Read back by `storedDpi`'s rounding, every whole DPI from 1 to 9999 comes back as itself (checked 2026-12-29).
- `eXIf`: `withResolution` over the first old chunk, or a new block when there is none or it cannot be read. A PNG may hold only one, so an unreadable one is replaced. Some writers put a JPEG's `Exif\0\0` label first; it is skipped and written back, since macOS and Chromium ignore such a chunk and would start to apply its orientation without the label.
- An `eXIf` after the image data stays there. macOS ignores it in that place, so moving it forward could switch on an orientation the visitor has never seen applied, and turn the picture.
- Checksums: a CRC-32 of the type and data, computed bit by bit in about six lines. The blocks are tiny, so no table.
- Adding `eXIf` where there is none is what beats a stale XMP value. It is a standard optional chunk, and a program that does not know it skips it.

### 7. The range: 1 to 9999, whole

JFIF holds up to 65,535, Photoshop's field up to 32,767. 9999 is above any scanner or printer figure, fits every field, and keeps the page's field at four digits. The guide's "any other value" holds for any DPI a lab or program asks for.

- Alternative: decimals, as Q1's Other DPI takes. Rejected: JFIF cannot store them, and Q2 reads a stored DPI as a whole number.

## Risks / Trade-offs

- [A program prefers a field this change leaves alone, such as XMP] → task 1.2 checks Photoshop, Windows and ExifTool in their docs and forums before code. If one reads XMP first, that goes into `verification.md` and to the user.
- [Hand-built files miss what real ones do] → task 4.2 runs real files: a phone JPEG with an orientation and a maker note, a Photoshop export, a JPEG stored as RGB and a screenshot PNG, comparing decoded pixels before and after.
- [A file with two different DPIs changes its print shape: a 1728 × 1100 px scan at 200 × 100 DPI is 8.64 × 11 in, and 5.76 × 3.67 in at 300 on both sides, so programs that use the DPI show it squashed] → the page asks for one DPI, as every lab does, and warns on such a file; the pixels are untouched and the original file stays.
- [A PNG with its EXIF after the image data and a stale XMP value still shows the old DPI on macOS] → both together are rare; accepted.
- [An EXIF resolution shares its 8 bytes with the thumbnail's] → the thumbnail's DPI changes too. Harmless. Another entry that shares them, such as a focal length of 72/1, would change as well (BL-233).
- [A PNG keeps its EXIF only in an old ImageMagick text chunk] → the new `eXIf` hides it from Pillow (BL-234).
- [A multi-picture index lists the first image's size, which grows by the added EXIF] → phone files that have the index already store a DPI in EXIF, so they are changed in place and do not grow. A file with the index ahead of EXIF that has to grow would lose its second image (BL-235).
- [Visitors read "300 DPI" as "sharper"] → page copy and the before-and-after print size; the engine gives no verdict.

## Migration Plan

None: new exports only, and no page uses them until the page change. Rollback is reverting the commit.

## Open Questions

None for this change. The head keyword and the canvas questions in `designer-prompt.md` were settled on 2026-12-29 (`proposal.md`, and "Design source" in CLAUDE.md).
