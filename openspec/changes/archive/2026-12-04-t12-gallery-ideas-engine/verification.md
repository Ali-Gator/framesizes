# Verification: G2 gallery wall ideas by room

Checked 2026-12-04 (task 1.2). Rule: each furniture size is sold or listed at that size by two or more US retailers or makers; the stair step sits inside the building code; the TV centre is the figure two mounting guides give. Evidence is the source's product, guide or code page, read through web search results (title and listing text), as for P2.

## Sofas (living room)

| Size                   | Sources                                                                                                                                                                                                                                                                                                                                          | Result |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Loveseat, 60 in        | Bassett ("Standard loveseat size", 60 in standard, 48–72 in range: https://www.bassettfurniture.com/blog/standard-loveseat-size.html), Wayfair ("How wide is a loveseat", 52–60 in: https://www.wayfair.com/sca/ideas-and-advice/guides/how-wide-is-a-loveseat-T22819)                                                                           | Keep   |
| Three-seat sofa, 84 in | Raymour & Flanigan sofa size guide (84 in the common width: https://www.raymourflanigan.com/blog/expertise/guides/sofa-size-guide), Living Spaces (https://www.livingspaces.com/highlights/living-room-sofa-size), Home Depot types of couches (https://homedepot.com/c/ab/types-of-couches-and-sofas/9ba683603be9fa5395fab9011b248acb)          | Keep   |
| Large sofa, 96 in      | Pottery Barn Charleston "Grand Sofa" 96 in (https://www.potterybarn.com/products/charleston-slipcovered-sofa-collection/pip-print.html), Pottery Barn Jake Grand Sofa 96 in (https://potterybarn.com/products/jake-upholstered-sofa/pip-print.html), West Elm Henry 96 in sofa (https://www.westelm.com/products/henry-sofa-g178/pip-print.html) | Keep   |

The 84 in value is `SOFA.width` in `scene.ts`; the engine reads it from there. Width is measured arm to arm.

## Mattresses (bedroom)

| Size         | Sources                                                                                                                                                                                                | Result |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Full, 54 in  | Amerisleep chart, 54 × 75 (https://amerisleep.com/blog/mattress-sizes-and-dimensions-chart/), Nectar guide (https://www.nectarsleep.com/p/mattress-size-dimensions-guide)                              | Keep   |
| Queen, 60 in | Lowe's buying guide, 60 × 80 (https://www.lowes.com/n/buying-guide/different-mattress-sizes-which-do-you-need), DreamCloud (https://dreamcloudsleep.com/p/mattress-size-dimensions-guide-new)          | Keep   |
| King, 76 in  | Homes & Gardens chart, 76 × 80 (https://www.homesandgardens.com/interior-design/bedrooms/mattress-size-chart), Serta, 76 × 79.5 (https://www.serta.com/blogs/mattress-guides/mattress-size-dimensions) | Keep   |

The 60 in queen is the wall tool's bed default (`KNOWN_THINGS`, `bed`); the engine reads it from there.

## Queen headboard top, 48 in from the floor

| Source                                                                                                                        | What it says                                          |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Room & Board Wyatt bed (https://www.roomandboard.com/catalog/bedroom/beds/wyatt-bed-every-last-yard-event)                    | Headboard height 48 in, overall height 48 in          |
| Target, Modway Region queen headboard (https://www.target.com/p/queen-region-upholstered-headboard-ivory-modway/-/A-53361850) | Adjustable, top at about 40, 42.5, 45 or 48 in        |
| Hunker, headboard measurements (https://www.hunker.com/12564080/headboard-measurements)                                       | "If there's a standard headboard height", about 48 in |

Spread: about 40 to 60 in (Houzz lists 45.5–53 in floor to top). 48 in is the common value and stays (design, Risks).

## TVs (16:9 screen against the set)

| TV    | Screen (engine)  | Set without stand (listing)                                                                                                                          |
| ----- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 55 in | 47.94 × 26.96 in | TCL 55S525, 48.4 × 28.1 in (https://tcl.com/us/en/products/home-theater/5-series/tcl-55-class-5-series-4k-uhd-dolby-vision-hdr-roku-smart-tv-55s525) |
| 65 in | 56.65 × 31.87 in | Samsung AU800D, 57.1 × 32.7 in (https://productsupport.costco.com/customer/device/Samsung/UN65AU800DFXZAAU800DSeries/)                               |
| 75 in | 65.37 × 36.77 in | LG 75UM6970PUB, 66.6 × 38.5 in (https://lg.com/us/tvs/lg-75um6970pub-4k-uhd-tv)                                                                      |

Each set is 0.4 to 1.7 in bigger than its screen. A TV sold as "65 in class" is often a 64.5 in diagonal; the engine uses the class number. The engine gives the screen, as design decision 7 says.

## Stair step, 7 in high and 11 in deep

IRC 2018/2021 R311.7.5.1: riser at most 7¾ in; R311.7.5.2: tread at least 10 in (Boise treads and risers handout: https://www.cityofboise.org/media/14405/437-treads-risers_march-2022.pdf; Viewrail code summary: https://resources.viewrail.com/code-compliance/stair-code/tread-depth-and-risers). 7 in by 11 in is the common "7-11" stair: inside both limits, and with an 11 in tread the code needs no nosing projection. Using the limits (7¾ by 10) would draw the steepest legal stair, not a typical one.

## TV centre, 42 in from the floor

| Source                                                                                                              | What it says                                                    |
| ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Wayfair, how high to mount a TV (https://www.wayfair.com/sca/ideas-and-advice/guides/how-high-to-mount-a-tv-T22476) | Screen centre about 42 in, for 55–65 in TVs; 50 in in a bedroom |
| Bob Vila, how high to mount a TV (https://www.bobvila.com/articles/how-high-to-mount-tv/)                           | 42 in to the centre, seated eye level                           |

Best Buy Canada's table puts smaller TVs higher; the 42 in default stays for the living-room TV wall.

## Coverage

Every size in the spec has a line: the three sofas, the three mattresses, the 48 in headboard, the three TVs, the 7/11 step and the 42 in TV centre. None fails. `IDEAS_CHECK` in `gallery-ideas.ts` holds the date and a source list taken from these tables.
