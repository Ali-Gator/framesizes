# Verification: Q1 DPI presets

Checked 2026-12-18 (task 1.2). Rule: each preset use is backed by two or more sources (print labs, art print sellers, a screen or web reference). A line taken only from a fetch summary, not verbatim page text, is marked "(summary)" and counts only alongside a verbatim source.

## Preset uses

| DPI | Use (as the canvas kept it)                      | Backed by                                                                                                                                                                                                                                                              | Result |
| --- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| 72  | The old screen default, still in many web images | Wikipedia, Dots per inch (Macs have set the default display "DPI" to 72 PPI since the 1980s); Carleton University Print Shop ("Most images on the internet are only 72 DPI"); Richard Photo Lab (summary: an old screen standard, still used for web graphics)         | Holds  |
| 96  | The CSS pixel and the Windows screen default     | MDN, CSS length (`1in` is defined as `96px`); Microsoft Learn, DPI and device-independent pixels (one logical inch equals 96 pixels, the 96 DPI scaling base); Wikipedia, Dots per inch (Windows has used a default of 96 PPI); W3C CSS Values 4 (summary: 1in = 96px) | Holds  |
| 150 | Large prints seen from a few feet away           | Richard Photo Lab (big prints for distant viewing at 150 DPI); Fine Art America (150 ppi as the floor for a print viewed from across a room); Carleton's distance chart (180 DPI at 3.3 ft, 120 DPI at 5 ft); Vistaprint (summary: 150 DPI for posters and signage)    | Holds  |
| 300 | Photo and art prints seen up close               | Photo: Richard Photo Lab (photos viewed up close, 300 DPI usual), GotPhoto (labs recommend 300 DPI), Carleton (300 DPI at 2 ft). Art: Fine Art America (300 ppi for a print you stand close to), Printify, Podbase, Bulk Mockup (300 DPI at the final print size)      | Holds  |

Every use has a line; none fails, so no use is reworded. The 96 row was added after the converter check below, when the user added 96 as a desktop-only preset (2026-12-18). GotPhoto and Vistaprint call 150 a minimum; the use line keeps to viewing distance, not a minimum, so it stays clear of Q2's quality verdict.

## What the top converters offer

Method: a web search for "pixels to inches" (US), not a literal Google US top five; the first converter results were read. GeeksforGeeks' converter returned 404 and was not read.

| Converter       | Presets                              | Default                                | Both ways                |
| --------------- | ------------------------------------ | -------------------------------------- | ------------------------ |
| Omni Calculator | none, a free PPI field               | not shown; worked example at 96 PPI    | yes                      |
| PlanetCalc      | none, a free resolution field        | not shown                              | yes (radio buttons)      |
| Elementor       | 72, 96 and 300 listed in the article | not shown                              | pixels to inches only    |
| The Plus Addons | none                                 | 96 ("PPI (default 96)")                | pixels to inches only    |
| pixelto.net     | none, a free dpi field               | 96 (its result line, 1 px = 0.0104 in) | separate page for inches |
| unitconverters  | none, fixed ratio                    | 96 fixed ("1 in = 96 pixel")           | separate page            |

96 DPI is the common default: three of six read converters use it and a fourth works its example at 96. None offers 150. No converter offers presets with use lines. The canvas took Q3 A (72, 150, 300) with option B, a 96 chip "many converters default to", in front of the user; the SEO guide's description names 72, 150 and 300 verbatim. Raised with the user 2026-12-18 on this finding: 96 becomes a fourth preset on desktop only (48 rem and wider), between 72 and 150, approved without a canvas redraw; 300 stays the default and the phone keeps three chips.

## Sources (read)

- Wikipedia, Dots per inch: https://en.wikipedia.org/wiki/Dots_per_inch
- Carleton University Print Shop, resolution and clarity: https://carleton.ca/theprintshop/story/resolution-and-clarity/
- Richard Photo Lab, print resolution basics: https://richardphotolab.com/blogs/post/print-resolution-basics-and-beyond
- Vistaprint, print resolution: https://www.vistaprint.com/hub/print-resolution
- GotPhoto, recommended resolutions for prints: https://help.gotphoto.com/en/support/solutions/articles/103000273334-recommended-resolutions-for-prints
- Fine Art America, print sizes explained: https://blog.fineartamerica.com/print-sizes-explained/
- Printify, art print sizes: https://printify.com/blog/art-print-sizes/
- Podbase, art print sizes: https://www.podbase.com/blogs/art-print-sizes
- Bulk Mockup, sizing printable wall art: https://www.bulkmockup.com/how-to-size-printable-wall-art-for-etsy/
- MDN, CSS length: https://developer.mozilla.org/en-US/docs/Web/CSS/length
- Microsoft Learn, DPI and device-independent pixels: https://learn.microsoft.com/en-us/windows/win32/learnwin32/dpi-and-device-independent-pixels
- W3C, CSS Values and Units Level 4 (partly read): https://www.w3.org/TR/css-values-4/
- Converters: https://www.omnicalculator.com/conversion/pixels-to-inches, https://planetcalc.com/8608/, https://elementor.com/tools/px-to-inches-converter/, https://theplusaddons.com/blog/px-to-inches-converter/, https://www.pixelto.net/px-to-inches-converter, https://www.unitconverters.net/typography/pixel-x-to-inch.htm

Not read (403): Photoshop Essentials' "72 ppi web resolution myth" and mickmel's "history of the 72 dpi myth".
