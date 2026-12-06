# Verification: G3 hanging height rules

Checked 2026-12-06 (task 1.2). Rule: each number is stated by two or more sources (one or more for the ceilings), read through web search results (title and listing text), as for G2 and P2.

## The centre line: 57 in, up to 60 in

| Source                                                                                                                              | What it says                                                                              |
| ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Purdue Rueff Galleries hanging guide (https://cla.purdue.edu/RueffGalleries/Forms/HangingGuide.pdf), gallery practice               | 58 in on centre as the American museum standard: inside the 57 to 60 in range, not the 57 |
| Framebridge, the right height to hang a frame (https://www.framebridge.com/blogs/how-to-s/what-is-the-right-height-to-hang-a-frame) | Centre of the frame at 57 in, a framing retailer                                          |
| Apartment Therapy, the 57″ rule (https://www.apartmenttherapy.com/how-to-hang-artwork-properly-57-inches-from-the-floor-6174)       | Centre 57 in from the floor, the gallery and museum convention                            |
| Bob Vila, how high to hang pictures (https://www.bobvila.com/articles/how-high-to-hang-pictures/)                                   | Centre at 57 in; halve the height and add it to 57 for the top                            |
| Living Etc, how high to hang art (https://www.livingetc.com/us/advice/how-high-to-hang-art)                                         | 57 to 60 in is a good starting point; an art advisor suggests 60 in                       |
| Chairish, how high should you hang art (https://www.chairish.com/blog/how-high-should-you-hang-art/amp)                             | Most galleries hang the centre 57 to 60 in from the floor                                 |

Result: keep 57 in (`CENTRE_LINE`) and 57 to 60 in as `CENTRE_RANGE`. McMaster's museum prep note gives 54–56 in for gallery viewers; the site keeps the common 57.

## The gap above furniture: 8 to 10 in

| Source                                                                                                               | What it says                                                             |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Abrams Artists, how high above a couch to hang art (https://abramsartists.com/how-high-above-couch-to-hang-art/)     | About 8 in above the sofa back is the rule of thumb                      |
| DG Floors, how high to hang art above a couch (https://dgfloors.com/how-high-to-hang-art-above-couch/)               | 8 to 10 in between the sofa back and the frame's bottom is the core rule |
| Hunker, height to hang a picture over a sofa (https://www.hunker.com/12003406/height-to-hang-a-picture-over-a-sofa/) | Some designers prefer 8 to 10 in (a general 4 to 8 in rule also given)   |

Spread: 6 to 12 in across guides (Fine Art America 6–10, Saatchi Art 6–8). 8 to 10 in is the range G1 and F2 print and stays as `ABOVE_FURNITURE`, with 8 in (`ABOVE_SOFA`) as the gap the engine hangs at.

## A three-seat sofa's back: about 34 in

| Source                                                                                                                | What it says                                             |
| --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| Seatup, guide to sofa dimensions (https://seatup.com/blog/?p=24084)                                                   | 3-seat couches usually have a height of 34 in            |
| LivingCozy, sofa sizes (https://livingcozy.com/blog/sofa-sizes)                                                       | A standard sofa is 90 in wide, 38 in deep and 34 in high |
| Castlery US, sofa sizes and dimensions (https://www.castlery.com/us/blog/sofa-sizes-and-dimensions)                   | Standard height 30–35 in                                 |
| Home Depot, types of couches (https://homedepot.com/c/ab/types-of-couches-and-sofas/9ba683603be9fa5395fab9011b248acb) | Overall height usually 26 to 36 in                       |

Result: keep 34 in (`SOFA.back` in `scene.ts`), measured from the floor to the top of the back.

## Ceilings: 8 ft usual, 9 and 10 ft common taller ones

| Source                                                                                                                                        | What it says                                                                             |
| --------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Bob Vila, standard ceiling height (https://www.bobvila.com/articles/standard-ceiling-height/)                                                 | 8 ft the long-standing standard; 9 ft common in new homes, 10 ft and up in custom builds |
| Angi, average ceiling height (https://www.angi.com/articles/height-of-average-ceiling.htm)                                                    | 8 ft the traditional standard, 9 ft in many newer homes                                  |
| JLC, higher ceilings are the norm in new homes (https://www.jlconline.com/products-tools/interior/higher-ceilings-are-the-norm-in-new-homes/) | 9 and 10 ft ceilings are the norm in new homes                                           |

Result: keep 96, 108 and 120 in as `CEILINGS`, 96 in (`WALL_HEIGHT`) by default.

## Coverage

Every number in the spec has a line: the 57 in centre and its 60 in top, the 8 to 10 in gap, the 34 in sofa back and the 8, 9 and 10 ft ceilings. The 48 in headboard and the 6 in ceiling margin were checked in T12 and are not checked again. None fails. `HANGING_CHECK` in `hanging.ts` holds the date and a source list taken from these tables.
