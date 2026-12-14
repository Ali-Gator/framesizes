# Verification: PH1 photo print sizes

Checked 2026-12-14 (tasks 1.2 and 1.3). Rule: each size is sold as a photo print by two or more US photo labs. Where a lab lists a size only under posters, it is marked "(poster)" and not counted.

## Photo print sizes

| Size   | Sold as a photo print by                                                                                            | Result |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ------ |
| wallet | Mpix ("Wallets (set of 4) 2.5x3.5”"), Shutterfly ("Wallet Prints"), Nations Photo Lab, Walmart, Walgreens, Snapfish | Keep   |
| 3.5x5  | Mpix, Nations Photo Lab (3.5 x 5" product page)                                                                     | Keep   |
| 4x6    | Mpix, Shutterfly, Walgreens, Walmart, Snapfish                                                                      | Keep   |
| 5x7    | Mpix, Shutterfly, Walgreens, Walmart, Snapfish                                                                      | Keep   |
| 8x10   | Mpix, Shutterfly, Walgreens, Walmart, Snapfish                                                                      | Keep   |
| 8.5x11 | Mpix, Nations Photo Lab (8.5x11 product page)                                                                       | Keep   |
| 11x14  | Mpix, Shutterfly, Snapfish; Walgreens and Walmart (poster)                                                          | Keep   |
| 12x18  | Mpix, Snapfish, Shutterfly (size guide); Walgreens and Walmart (poster)                                             | Keep   |
| 16x20  | Mpix, Shutterfly, Snapfish; Walgreens and Walmart (poster)                                                          | Keep   |
| 16x24  | Mpix, Snapfish ("16x24 New" under large prints)                                                                     | Keep   |
| 20x30  | Mpix, Shutterfly, Snapfish; Walgreens and Walmart (poster)                                                          | Keep   |
| 4x4    | Mpix, Shutterfly, Walgreens, Walmart, Snapfish                                                                      | Keep   |
| 5x5    | Mpix, Walmart, Snapfish ("5x5 New")                                                                                 | Keep   |
| 8x8    | Mpix, Shutterfly, Walgreens, Snapfish                                                                               | Keep   |
| 12x12  | Mpix, Shutterfly, Walgreens, Snapfish; Walmart (poster)                                                             | Keep   |

Wallet's size: Mpix states "Standard Wallets (set of 4) are 2.5x3.5 with rounded corners"; Shutterfly's size guide gives 2.5 × 3.5; Pro Photo Supply sells "Wallet 2.5 x 3.5 4UP". Walmart's prints page gives 2 × 3 in. The chart keeps 2.5 × 3.5, the size most labs state; the page copy may say some stores print a smaller 2 × 3 wallet.

Sources:

- Mpix photo prints (all 15 sizes): https://mpix.com/photo-prints
- Mpix wallet prints: https://www.mpix.com/photo-prints/wallet-prints
- Shutterfly prints: https://www.shutterfly.com/prints
- Shutterfly photo print sizes guide: https://www.shutterfly.com/ideas/photo-print-sizes/
- Walgreens Photo prints: https://photo.walgreens.com/store/prints
- Walmart Photo prints: https://photos3.walmart.com/about/prints
- Snapfish photo prints: https://www.snapfish.com/photo-prints
- Nations Photo Lab glossy prints (sizes from 3.5x5 to 30x45): https://www.nationsphotolab.com/products/glossy-prints
- Nations Photo Lab 3.5 x 5 prints: https://www.nationsphotolab.com/products/prints-3-5x5
- Nations Photo Lab 8.5x11 prints: https://www.nationsphotolab.com/products/prints-8-5x11
- Nations Photo Lab wallet prints: https://www.nationsphotolab.com/products/wallet-prints
- Pro Photo Supply lab pricing (wallet 4-up): https://www.prophotosupply.com/p-lab.htm

CVS Photo (https://www.cvs.com/photo/prints) refused the fetch (403); it is not counted.

Every size in the spec's list has a line; none fails. No size is dropped or resized.

## The canvas copy's three facts

- **Four wallets print on one 5x7 sheet.** Partly holds. Four 2.5 × 3.5 wallets fill a 5 × 7 sheet exactly (two across, two down), and labs sell wallets as a sheet or set of four (Mpix "A single sheet of four wallets", Nations Photo Lab sheets of 4, Pro Photo Supply "4UP"). No lab page read names the sheet as 5x7. Copy edit for the page change: say four wallets fit on one 5x7 sheet (the geometry) or that labs sell them four to a sheet, not that labs print them on a 5x7.
- **Home printer photo paper comes in 4x6, 5x7, 8x10 and letter.** Holds. Epson glossy photo paper is sold in 4x6, 5x7, 8x10 and 8.5x11 (https://epson.com/For-Home/Paper/Photo/c/h620); Canon Photo Paper Plus comes in 4x6, 5x7, 8x10 (semi-gloss) and 8.5x11.
- **Labs print 4x6 unless asked.** Partly holds. Labs call 4x6 the standard or best-selling print (Walmart "a standard 4x6 print", Snapfish "4x6 Best seller", Walgreens' bulk 4x6 offer), but no page read says it is the default when no size is chosen. Copy edit for the page change: "4x6 is the standard print size at most labs".

## BL-17: 20x30 and 27x40 mat pairings

- 20x30 matted for 16x24: Target's "20x30 frame with mat" search, page 1 (https://www.target.com/s?searchTerm=20x30+frame+with+mat), shows 20x30 frames matted to 11x14 (Threshold) and none matted to 16x24. Walmart's search refused the fetch (bot check).
- 27x40 matted for 24x36: no listing found; Walmart's search refused the fetch.

Outcome: no change (both keep "No mat"). The note in `docs/backlog.md` gets this check's date. 16x24 is a photo print size on PH1 either way.

## BL-119: 24x30 and 30x40 frames at retail

- 24x30: Walmart (Mainstays, Craig Frames, ArtToFrames), https://www.walmart.com/c/kp/24x30-frame.
- 30x40: Walmart (ArtToFrames and others), https://www.walmart.com/c/kp/30x40; Target (PosterPalooza and others), https://www.target.com/s/30x40+poster+frame.

Same picture as the t9 check: sold at Walmart and Target, mostly by frame makers selling there. Adding them changes F1, F2, F4, F5 and F6, a product call for the owner; the recommendation stays no change. The note in `docs/backlog.md` gets this check's date.
