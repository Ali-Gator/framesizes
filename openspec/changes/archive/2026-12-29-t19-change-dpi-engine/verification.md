# Verification

## Which stored DPI the common programs read (task 1.2)

Checked 2026-12-29. Result: **no program found prefers a field this change leaves alone.** Every source that ranks EXIF against XMP puts EXIF first, so writing EXIF beats a stale XMP value.

| Program               | JPEG                                                                                                                                                                                                                                                                                                                         | PNG                                                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Windows (Explorer)    | **EXIF, then XMP.** Microsoft's policy for `System.Image.HorizontalResolution` lists the read paths `/app1/ifd/{ushort=282}`, then `/xmp/tiff:XResolution`; JFIF is not among them [1]. A forum test on Windows 10 (April 2023) agrees: Explorer reads EXIF only, ignores JFIF, and shows 96 when there is no EXIF value [2] | Not found. The policy covers JPEG and TIFF only [1]                                                                                   |
| Photoshop             | Order among JFIF, EXIF and resource 1005: not found. All three get the new DPI, so it does not matter here. XMP: Adobe's own XMP Toolkit deletes every `tiff:` property from the XMP and fills it again from EXIF when it reads a JPEG (`ImportPhotoData`) [3]. That is the toolkit, not Photoshop itself                    | `pHYs`, from one user's file: `pHYs` said 300 and XMP 72, Photoshop showed 300 and Preview 72 [4]. Whether it reads `eXIf`: not found |
| ExifTool              | EXIF. It lists every field with `-a`; without it, one value per name is shown, and its tables rank JFIF's resolution at priority −1, Photoshop's and XMP's at 0 ("not as reliable as actual TIFF tags"), below EXIF's default [5]                                                                                            | Reads `eXIf` as EXIF and writes new EXIF there; `pHYs` is shown under names of its own, `PixelsPerUnitX` and `PixelsPerUnitY` [5]     |
| macOS ImageIO, Pillow | See the tables below                                                                                                                                                                                                                                                                                                         | See the tables below                                                                                                                  |

1. https://learn.microsoft.com/en-us/windows/win32/wic/-wic-photoprop-system-image-horizontalresolution (read 2026-12-29)
2. https://exiftool.org/forum/index.php?msg=78748 and https://exiftool.org/forum/index.php?msg=84880 (the forum was down on 2026-12-29; read as search extracts, and the first was already read for T18 on 2026-12-21)
3. https://github.com/adobe/XMP-Toolkit-SDK/blob/main/XMPFiles/source/FormatSupport/ReconcileLegacy.cpp (read 2026-12-29)
4. https://community.adobe.com/questions-712/photoshop-displays-image-dpi-as-a-different-number-than-preview-dpi-on-a-mac-1116063 (February 2021, read 2026-12-29)
5. https://github.com/exiftool/exiftool: `lib/Image/ExifTool.pm` (JFIF), `lib/Image/ExifTool/Photoshop.pm`, `XMP.pm` and `PNG.pm` (read 2026-12-29; not run, ExifTool is not on this machine)

Dissent: a 2010 texhax post says Photoshop and InDesign read JFIF first (https://tug.org/pipermail/texhax/2010-December/016347.html, search extract only). JFIF is changed wherever a file has it.

### Hand-built files (2026-12-29, macOS `sips` and Pillow 11.3.0)

"Added" means put into a file that lacked it.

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

## Real files (task 4.2)

Run 2026-12-29 on copies in a scratch folder; none is committed. `setStoredDpi` was bundled from `packages/sizes/src/index.ts` and run in Node; the results were read with `sips` and Pillow 11.3.0. "Same" compares every decoded pixel of every frame, and the orientation, colour profile, other EXIF entries, camera data and location.

| File                                                                           | Before, `sips` | After | Growth   | Pixels and metadata |
| ------------------------------------------------------------------------------ | -------------- | ----- | -------- | ------------------- |
| iPhone photo, orientation 6, maker note, profile, second image (multi-picture) | 72             | 300   | 0 bytes  | same, both images   |
| iPhone photo, orientation 3, maker note, profile, second image (multi-picture) | 72             | 300   | 0 bytes  | same, both images   |
| iPhone photo, orientation 1, maker note, profile, XMP, Photoshop segment       | 72             | 300   | 0 bytes  | same                |
| Action camera photo, maker note, second image (multi-picture)                  | 72             | 300   | 0 bytes  | same, both images   |
| Photoshop export of a camera photo: resource 1005, XMP, profile, no JFIF       | 300            | 300   | 0 bytes  | same                |
| Photoshop export: resource 1005, XMP, profile, JFIF                            | 300            | 300   | 0 bytes  | same                |
| Lightroom export: resource 1005, XMP, profile, no JFIF, no orientation         | 300            | 300   | 0 bytes  | same                |
| JPEG stored as RGB, no JFIF (made with Pillow's `keep_rgb=True`)               | 72 (none held) | 300   | 76 bytes | same, still no JFIF |
| macOS screenshot PNG with `eXIf` and `pHYs`                                    | 144            | 300   | 0 bytes  | same                |
| PNG made from a phone photo: maker note, XMP, `eXIf`, `pHYs`, profile          | 72             | 300   | 0 bytes  | same                |
| PNG with XMP and `pHYs`, no `eXIf`                                             | 72             | 300   | 78 bytes | same                |

The Photoshop and Lightroom exports already said 300, so they were also set to 240: `sips`, resource 1005 and, where there is one, JFIF all say 240 after, with the pixels and metadata the same.

A sweep over 1,515 JPEG and PNG files on this machine: none refused, every one reads back 300 by 300, and setting 72 first gives the same bytes. Not available: a Windows machine, Photoshop and ExifTool.

Rerun after the phase review's fixes with the same results. A fuzz of 1.3 million built, cut and damaged JPEGs and PNGs then gave no throw, no change to the bytes passed in, no file that reads back another DPI, and no case where setting twice, or 300 and then 72, gave other bytes; `storedDpi` and `headerCut` answered as they did on `main` for every one.
