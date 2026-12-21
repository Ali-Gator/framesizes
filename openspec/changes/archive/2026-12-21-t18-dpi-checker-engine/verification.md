# Verification

Checked 2026-12-21 (task 1.2). `VERDICT_CHECK` in `packages/sizes/src/dpi.ts` takes its date and sources from this file.

## Verdict edges

Result: **both edges hold.** 300 DPI is the "sharp" figure in every source read. 150 DPI is the lower edge for prints seen from a distance in two sources and the low end of the recommended range in a third. No source points to another pair (such as 200 and 100).

| Source                                                                     | URL                                                                                                                                                          | 300 DPI                                 | 150 DPI                                                                           | Warns at                                      | Backs    |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------- | -------- |
| Pro Lab (help centre, "File resolution & quality requirements")            | https://prolab.helpkit.so/design--editing-help/7NLx2KPdNGGEV6vqCjvyM4/file-resolution--quality-requirements-dpi-pixels--print-quality/7NLx2KPdNLtcCGPBH2Mcpz | Holds: recommends 300 DPI at print size | Holds: 150 DPI "acceptable for casual prints (minimum)"                           | Below 150 DPI: "may appear soft or pixelated" | 300, 150 |
| Vistaprint ("Poster printing preparation guide")                           | https://vistaprint.com/hub/poster-printing-preparation-guide                                                                                                 | Holds: "300 DPI for close viewing"      | Holds: "150-250 DPI for larger posters", lower DPI for a farther viewing distance | No warning figure given                       | 300, 150 |
| HP Large Format ("What is the best image resolution for printing posters") | https://largeformat.hp.com/uk/blog/what-is-the-best-image-resolution-for-printing-posters                                                                    | Holds: 300 for A0 viewed up close       | Holds: final file "150-300 dpi"                                                   | No warning figure given                       | 300, 150 |

The words match the sources: "Sharp up close" (Pro Lab, Vistaprint, HP tie 300 to close viewing), "Sharp from a few feet away" (Vistaprint ties 150–250 to larger posters seen from farther away), "May look soft" (Pro Lab: below 150 "may appear soft").

### Read, not counted

- Pro Lab, "Photo quality warnings: yellow & red alerts": yellow "acceptable but borderline", red "too low for sharp printing", but no DPI figures, only pixel caps per size. Not counted.
- Vistaprint, "Print resolution" (https://www.vistaprint.com/hub/print-resolution): 300 for print, 150 for signage seen from a distance, but read only as a summary, no verified quote. Not counted.
- Artifact Uprising (https://help.artifactuprising.com/hc/en-us/articles/360000290372): the page returned HTTP 403. A search snippet says it recommends 300 and warns below 150. Not counted.

### Warn lower than 150

- Nations Photo Lab (https://nationsphotolab.com/guide/image-resolution): its pixel chart has 125, 180 and 300 PPI tiers and calls 125 PPI and up high resolution. It never states 150.
- ShootProof (https://help.shootproof.com/hc/en-us/articles/115010244208, search snippet only, not fetched): warns below 120 DPI on lab orders.

Both warn lower than 150, so 150 is the cautious side: a file the checker calls "May look soft" at 140 DPI may pass these labs. That is not a different pair of edges, and 300 is uncontested, so the spec stands.

## JFIF or EXIF when both are present (design decision 7)

Result: **EXIF wins** in both readers, so decision 7 stands.

- **macOS ImageIO** (the framework Preview reads with), checked here with `sips -g dpiWidth -g dpiHeight` on two JPEGs built with Pillow 11.3.0, each holding both a JFIF APP0 and an EXIF APP1 (ResolutionUnit 2):
  - JFIF 72 × 72, EXIF 300 × 300: reads 300 × 300.
  - JFIF 300 × 300, EXIF 72 × 72: reads 72 × 72.
- **Windows Explorer file properties**: not run here (no Windows machine). An ExifTool forum test on Windows 10 (April 2023) found Explorer fills its resolution properties from EXIF XResolution and YResolution only and ignores the JFIF density: https://exiftool.org/forum/index.php?msg=78748. A Microsoft Q&A thread reports Windows 11 showing 96 DPI where Windows 10 showed 300 for the same JPEGs (https://learn.microsoft.com/en-us/answers/a/7937945), so Explorer's value is not stable across versions; it does not contradict EXIF first.
- Dissent: a 2010 texhax mailing-list post says Photoshop, InDesign and the IJG library read JFIF first (https://tug.org/pipermail/texhax/2010-December/016347.html). Untested and old; editors that write both write them equal, so the conflict is rare.
