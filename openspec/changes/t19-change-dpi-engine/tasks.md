# Tasks

Branch `t19-change-dpi-engine`, cut from `origin/main` at PR 88's merge. Order inside every group: tests first, then code. Each test cites its scenario as `{@link openspec/specs/size-engine/spec.md#<anchor>}`. Until archive, the anchors resolve against this change's delta.

The Q3 canvas came first (`designer-prompt.md`): approved 2026-12-29 and recorded under "Design source" in CLAUDE.md. It changes no engine rule, so the groups below stand as written.

## 1. Set-up and reader check

- [x] 1.1 Check the branch contains `origin/main` (rebase if `main` has moved). Run `pnpm test` and verify it is green before any edit.
- [x] 1.2 Write `verification.md`: which density Photoshop, Windows Explorer and ExifTool read or prefer when a file holds JFIF, EXIF, Photoshop and XMP values, and whether they read a PNG's `eXIf`, each from docs or a forum test with its URL and today's date. Copy in the two reader tables from `design.md`. Verify that each program has a source or is recorded as "not found". If one prefers a field this change leaves alone, stop and raise it with the user with a recommendation.

## 2. Shared walk and the EXIF block

- [x] 2.1 In `packages/sizes/src/dpi.ts`, move the JPEG and PNG walks into `jpegSegments` and `pngChunks` (design decision 2), exported from the file but not from `index.ts`. Verify `dpi.test.ts` passes unedited.
- [x] 2.2 Write `packages/sizes/src/__tests__/set-dpi.test.ts` with builders for a JPEG (JFIF, EXIF in both byte orders with an orientation, a camera-data link and a thumbnail IFD, Photoshop resource 1005, XMP, colour profile, comment, an Adobe segment with transform 0, image data) and a PNG with real checksums. Add the format tests: JPEG, PNG, GIF, WebP, HEIC, empty. Implement `dpiFormat` in `packages/sizes/src/set-dpi.ts`. Verify the tests pass.

## 3. Setting the DPI

- [x] 3.1 Add the JPEG tests: 72 to 300 with the original unchanged; no density, 300 by 150, 118 per centimetre and unit 0 to 240; JFIF, EXIF and Photoshop all at 300; Photoshop data that runs past its segment; EXIF added after JFIF; the file stored as RGB with EXIF and no JFIF; the profile, XMP and comment kept in order; image data identical to the end of the file; EXIF with an orientation and no resolution in both byte orders, its entries in tag order, and its camera data and thumbnail still found. Implement `withResolution` and the JPEG half of `setStoredDpi` (decisions 3 to 5). Verify the tests pass.
- [x] 3.2 Add the PNG tests: 72 and none to 300 at 11811 per metre; an `eXIf` of 72 changed, with one `pHYs` and one `eXIf` in the result; a late `eXIf` with an orientation changed in its place; an unreadable `eXIf` replaced; every checksum valid against Node's `zlib.crc32`; image data identical. Implement the PNG half (decision 6). Verify the tests pass.
- [x] 3.3 Add the range, repeat and refusal tests: 1, 96, 299 and 9999 read back exactly in both formats; 300 twice and 300 then 72, byte for byte; the six files it cannot change; every cut length of a JPEG and a PNG; EXIF with no room; EXIF with no byte order mark; DPIs of 0, −72, 72.5, 10000, `NaN` and `Infinity`. Finish the guards (decision 7). Verify the tests pass.

## 4. Exports, real files and gate

- [x] 4.1 Export `setStoredDpi`, `dpiFormat`, `MAX_STORED_DPI` and the `DpiFormat` type from `packages/sizes/src/index.ts`, with a requirement citation on each. Verify `pnpm typecheck` and `pnpm test:unit` (with the citation gate) pass, and that every new requirement is cited by a test.
- [x] 4.2 Run the built function over real files in the scratchpad: a phone JPEG with an orientation and a maker note, a Photoshop export with resource 1005 and XMP, a JPEG stored as RGB with no JFIF header (Pillow's `save(..., keep_rgb=True)` makes one; a photo with the Adobe RGB colour profile is not the same thing), and a screenshot PNG. Use files already on this machine or ask the user for them; download nothing without asking and commit none. For each at 300 DPI, verify that `sips -g dpiWidth -g dpiHeight` says 300, that the decoded pixels equal the original's (Pillow), and that the orientation and profile are unchanged. Record the results in `verification.md`, naming any kind of file that was not available.
- [x] 4.3 Run `pnpm fix`, then `pnpm test`, then `openspec validate --all --no-interactive`. Verify all three are green, and that `git diff --stat origin/main` touches nothing under `apps/web` and no existing test.

## Workflow follow-up

- Phase review in a fresh `general-purpose` subagent (`phase-review` skill). Fix its findings and log the rest in `docs/backlog.md` as `BL-nn` items (next id from the file's `_Next id:_`, BL-233 today).
- `/opsx:archive`. Then update the Public Interface, Behavior and Edge Cases sections of `openspec/specs/size-engine/spec.md` by hand for the new exports. The README row stays as it is.
- Tracker: set T19 to `In progress`, put `t19-change-dpi-engine` in its Change cell, and add the Log line "T19 phase 1 (t19-change-dpi-engine): Change DPI engine shipped (sets a JPEG's or PNG's stored DPI, 1 to 9999, in EXIF, JFIF, Photoshop resolution and pHYs, image data and other metadata untouched); Q3 page change next".
- Push, open the PR to `main`, name any added `BL-nn` ids, and turn on auto-merge with a merge commit.
- Next: `/opsx:propose` the Q3 page change (`t19-change-dpi`) from the approved canvas, with the humanizer step and the four MODIFIED scenarios the proposal lists.
