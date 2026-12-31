# Verification: C1 canvas sizes

Checked 2026-12-31 (tasks 1.2 to 1.5). Rule (design decision 3): a size is sold for prints when two US sellers of canvas prints list it, and for painting when two US sellers of blank stretched canvas do. "(search result)" marks a line taken from a search result's title or snippet, because the page refused the read; it is counted only alongside a page that was read.

## Canvas sizes

| Size  | Canvas prints                                             | Blank stretched canvas                                                                          | Sold for                   |
| ----- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------- |
| 5x7   | WHCC Gallery Wraps; CVS Photo (search result)             | Blick Studio Linen, Sunbelt                                                                     | Both                       |
| 8x10  | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 9x12  | Canvas On Demand (under "Popular"), WHCC, Photo To Canvas | Blick, Sunbelt, Wholesale Arts & Frames                                                         | **Both** (draft: painting) |
| 11x14 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 12x16 | Walmart Photo, Canvas On Demand, Lumaprints               | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 16x20 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 16x24 | WHCC, Mpix, Canvas On Demand, Lumaprints, Walmart Photo   | One stocked: Sargent Art at DK Classroom Outlet. Not in Blick's, Sunbelt's or Wholesale's lists | Prints                     |
| 18x24 | Canvas On Demand, Easy Canvas Prints, Lumaprints          | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 20x24 | WHCC, Mpix, Canvas On Demand                              | Blick Studio Linen, Sunbelt                                                                     | Both                       |
| 20x30 | WHCC, Mpix, Canvas On Demand                              | Blick Studio Linen, Sunbelt                                                                     | Both                       |
| 24x30 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick Studio Linen, Sunbelt, Wholesale Arts & Frames                                            | Both                       |
| 24x36 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 30x40 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 36x48 | Easy Canvas Prints, Lumaprints, CanvasDiscount            | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 40x60 | WHCC, Mpix, Easy Canvas Prints, Lumaprints                | Sunbelt ("STANDARD SIZE"), Wholesale Arts & Frames (single, $162.48)                            | **Both** (draft: prints)   |
| 8x8   | WHCC, Bay Photo, Canvas On Demand, Walmart Photo          | Blick, Sunbelt                                                                                  | Both                       |
| 10x10 | WHCC, Mpix, Canvas On Demand                              | Blick; Jerry's Artarama, U.S. Art Supply (search results)                                       | Both                       |
| 12x12 | WHCC, Canvas On Demand, Lumaprints, Walmart Photo         | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 16x16 | WHCC, Mpix, Canvas On Demand                              | Sunbelt; Blick (Masterpiece Elite), Jerry's Artarama (search results)                           | Both                       |
| 20x20 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 24x24 | WHCC, Canvas On Demand                                    | Blick Studio Linen, Sunbelt, Wholesale Arts & Frames                                            | Both                       |
| 30x30 | WHCC, Mpix, Canvas On Demand, Lumaprints                  | Blick Studio Linen, Sunbelt                                                                     | Both                       |
| 36x36 | WHCC, Canvas On Demand, Walmart Photo                     | Blick Studio Linen, Sunbelt                                                                     | Both                       |
| 10x20 | WHCC, Mpix, Easy Canvas Prints, Lumaprints                | Blick, Sunbelt                                                                                  | Both                       |
| 12x24 | WHCC, Mpix, Easy Canvas Prints                            | Blick, Sunbelt, Wholesale Arts & Frames                                                         | Both                       |
| 12x36 | Canvas On Demand, Easy Canvas Prints                      | Blick, Sunbelt                                                                                  | Both                       |

No size is dropped. Two "sold for" values fail:

- **9x12** is sold as a canvas print, so it is not for painting only. No size on the list is.
- **40x60** is stocked as a blank canvas, so it is not for prints only.

**16x24** is the close call. CanvasLot and Modern Memory Design also have a page for a blank 16x24, but both make any size to order, so the page does not show a standard size. The three shops whose stock lists were read (Blick, Sunbelt, Wholesale Arts & Frames) do not list it. It stays prints only.

Three values rest on one seller whose page was read plus search results: 5x7 as a print (WHCC; CVS Photo), 10x10 as a blank canvas (Blick; Jerry's Artarama and U.S. Art Supply) and 16x16 as a blank canvas (Sunbelt; Blick and Jerry's Artarama). Accepted: all three are kept, and `CANVAS_CHECK` names only sellers whose pages were read.

Hits that were menu links for photo prints or gift notes (5x7 at Walmart, Nations Photo Lab and Bay Photo) are not counted.

## The common six

Holds. Blick's "Stretched Canvas by Popular Sizes" names 8x10, 11x14, 12x12, 16x20, 18x24, 24x36, 30x40 and 36x48: all six and two more. Canvas On Demand's "Popular" list names 8x10, 11x14, 16x20, 18x24 and 24x36 of the six. Both kinds of seller list each of them.

## French formats

All 60 values hold.

- Encadrement Paris, a Paris framer that sells the stretchers, prices all 60 (F0 to F120, P0 to P120, M0 to M120). Its table matches the spec's 20 rows value for value: 0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100 and 120.
- Couleurs Leroux, a French paint maker, publishes numbers 1 to 120. All match but one: it prints 10M as 45 x 33. That is a typo, since its own 10F and 10P are 55 long. It has no number 0.
- encadreur.org and Jour et Nuit Mag print the same 60 values; Wikipedia's table was read again and agrees.

The use lines hold: SuperArt and Jour et Nuit Mag give Figure for portraits and the squarest shape, Paysage for landscapes, Marine for seascapes and the longest shape. SuperArt adds that a painter may use any of them for any subject.

## Depths

- ¾ in and 1½ in hold as the common US depths. Prints: Lumaprints, Printkeg, Bay Photo and Simply Color sell both (Lumaprints also 1¼, Simply Color also 2; Canvas On Demand sells 1¼ only). Blank: Blick (Traditional ¾, Gallery 1½) and Sunbelt (¾ and 1.5) sell both.
- Some 1½ in canvases are 1⅜ in: Blick lists Art Alternatives "Gallery, 1-3/8 in Profile" and gives 1-3/8" bars for its Premier Belgian Linen.
- ¾ in to go in a frame holds: Lumaprints calls 0.75 in "perfect for framing"; Wallpics lists "canvas pieces that are going to be displayed inside a decorative frame" as a use of ¾ in.
- 1½ in can hang without a frame holds: Lumaprints calls 1.50 in "a great way to show canvas prints without an external frame"; Wallpics says its 1.5 in frame is "designed to be hung frameless".

## The print file for a wrap

What printers ask for on each side:

| Printer      | ¾ in deep  | 1½ in deep      |
| ------------ | ---------- | --------------- |
| Lumaprints   | 1 in       | 2 in            |
| Simply Color | 1½ in      | 2 in            |
| WHCC         | not sold   | 2 in            |
| Bay Photo    | 1⅜ in      | 2⅛ in           |
| Printkeg     | 1 in       | 1½ in (or 2 in) |
| CanvasPop    | about 1 in | about 1½ in     |
| B2Sign       | not sold   | 1¾ in           |

- **1½ in: 2 in holds.** WHCC, Lumaprints and Simply Color state it.
- **¾ in: 1¼ in fails.** No printer states it. The most common number is 1 in (Lumaprints, Printkeg, CanvasPop).

So "the depth plus ½ in" is not a rule printers share.

## BL-17: 20x30 and 27x40 mat pairings

- 20x30 matted for 16x24: Target's "20x30 frame with mat" search, page 1, shows Threshold 20x30 frames matted to 11x14 only.
- 27x40 matted for 24x36: none on page 1 of Target's "27x40 frame with mat" search.

Outcome: no change.

## BL-119: 24x30 and 30x40 frames at retail

- 24x30: Target's page 1 names two Americanflat 24x30 frames, with Craig Frames among the brands.
- 30x40: Target's page 1 names one Americanflat 30x40 poster frame.

Same picture as the t9, t15 and t16 checks: mostly frame makers selling through Target. Outcome: no change.

## Sources

Canvas prints:

- WHCC, gallery wraps: https://www.whcc.com/products/gallery-wraps/ and canvas prints (9x12): https://www.whcc.com/products/canvas-prints/
- Mpix: https://www.mpix.com/wall-art/canvas-prints
- Canvas On Demand: https://www.canvasondemand.com/products/canvas-prints
- Lumaprints: https://www.lumaprints.com/canvas-prints and its FAQ: https://www.lumaprints.com/faq
- Easy Canvas Prints: https://www.easycanvasprints.com/canvas-prints
- Walmart Photo: https://photos3.walmart.com/about/photo-canvas-prints
- Bay Photo: https://bayphoto.com/wall-displays/canvas-prints/canvas-wraps/
- CanvasDiscount: https://www.canvasdiscount.com/blog/canvas-print-sizes.jsf
- Photo To Canvas: https://www.photo-to-canvas.com/product/9x12-canvas-on-75/
- CVS Photo (search result): https://www.cvs.com/photo/canvas-prints-prodid-7201032?skuId=326969
- Printkeg: https://www.printkeg.com/products/stretched-canvas
- Simply Color Lab: https://simplycolorlab.com/help-faq/ and https://simplycolorlab.com/print-size-guide/
- CanvasPop: https://www.canvaspop.com/products/canvas-prints
- B2Sign: https://www.b2sign.com/canvas-wrap

Blank canvas:

- Blick: https://www.dickblick.com/products/blick-studio-cotton-canvas/, https://www.dickblick.com/products/blick-premier-cotton-canvas/, https://www.dickblick.com/products/blick-studio-belgian-linen-stretched-canvas/, https://www.dickblick.com/categories/canvas/stretched-canvas-by-size/ and https://www.dickblick.com/learning-resources/buying-guides/canvas/find-canvas/ (read in the browser)
- Sunbelt: https://sunbeltmfg.com/collections/stretched-canvas
- Wholesale Arts & Frames: https://www.wholesaleartsframes.com/stretched-canvas/
- DK Classroom Outlet (Sargent Art 16x24): https://www.dkclassroomoutlet.com/stretched-canvas-cotton-16x24
- CanvasLot: https://canvaslot.com/size_16x24_canvas; Modern Memory Design: https://www.modernmemorydesign.com/products/16x24-canvas-stretching-artwork-16x24-blank-canvas
- Jerry's Artarama (search results): https://www.jerrysartarama.com/soho-heavyweight-stretched-canvas-1-5-deep-10x10 and https://www.jerrysartarama.com/creative-inspirations-16x16-stretched-canvas-pack-4
- U.S. Art Supply (search result): https://usartsupply.com/products/usa-sc10x10-6pk

French formats:

- Encadrement Paris: https://encadrement.paris/chassis-format-figure-marine-paysage-en-cm/
- Couleurs Leroux: https://couleursleroux.com/wp-content/uploads/2014/12/tableau-des-dimensions-des-chassis.pdf
- encadreur.org: https://encadreur.org/index.php/les-formats-de-cadre
- Jour et Nuit Mag: https://www.jouretnuitculture.org/format-toile-a-peindre/
- SuperArt: https://www.superart.com/cours/fiches/formats-standards
- Wikipedia: https://en.wikipedia.org/wiki/French_standard_sizes_for_oil_paintings

Depth uses: https://wallpics.com/blogs/news/why-larger-canvas-prints-need-a-stronger-frame-a-comparison-of-1-5-vs-3-4-frames

BL-17 and BL-119: https://www.target.com/s?searchTerm=20x30+frame+with+mat, `27x40+frame+with+mat`, `24x30+frame` and `30x40+frame` (read in the browser).

Refused the read, not counted: Michaels, UPrinting, NextDayFlyers, CanvasChamp, SmugMug help, Circle Graphics help, Nations Photo Lab help.
