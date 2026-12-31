# Spec Delta

## MODIFIED Requirements

### Requirement: The sitemap lists exactly the live pages

`/sitemap.xml` SHALL list the canonical URL of every live page and of every translated version of a live page, and nothing else, each with a `lastmod` equal to the content date in the page's site map entry. It SHALL NOT hold `priority` or `changefreq`.

#### Scenario: Only the home page is live

- **WHEN** `/sitemap.xml` is requested while only the home page is live
- **THEN** it holds one `url` entry, the home page's canonical URL, whose `lastmod` is the home page's content date, and no `priority` or `changefreq` element

#### Scenario: The home page and F2 are live

- **WHEN** `/sitemap.xml` is requested while only the home page and F2 are live
- **THEN** it holds two `url` entries, the home page's canonical URL and `https://framesizes.app/frame-sizes-on-wall`, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: A page that is not live

- **WHEN** the sitemap entries are built from a site map with one live and one not-live page
- **THEN** only the live page's URL is in the result

#### Scenario: The home page, F2 and G1 are live

- **WHEN** the sitemap entries are built from a site map in which only the home page, F2 and G1 are live
- **THEN** they hold three entries, the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall` and `https://framesizes.app/gallery-wall-planner`, each with its own content date as `lastmod`

#### Scenario: The live tools and the company pages

- **WHEN** the sitemap entries are built from a site map in which only the home page, F2, G1 and the five company pages are live
- **THEN** they hold eight entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/gallery-wall-planner`, and `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, each with its own content date as `lastmod`

#### Scenario: A live page with translations

- **WHEN** the sitemap entries are built from a site map in which the extension page X1 is live
- **THEN** they hold X1's English URL and its 27 translated URLs, all with X1's content date as `lastmod`

#### Scenario: Translations of a page that is not live

- **WHEN** the sitemap entries are built from a site map in which X1 is not live
- **THEN** they hold no URL containing `/extensions/gallery-wall-layout-generator`

#### Scenario: The live tools with F3 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 37 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 38 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 39 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 40 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 41 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 42 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, G1, the extension page X1 and the five company pages are live
- **THEN** it holds 43 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/gallery-wall-planner`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, G2 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, G1, G2, the extension page X1 and the five company pages are live
- **THEN** it holds 44 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, G2, G3 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, G1, G2, G3, the extension page X1 and the five company pages are live
- **THEN** it holds 45 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 46 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 47 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/photo-print-sizes`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, PH2, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 48 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/photo-print-sizes`, `https://framesizes.app/art-print-sizes`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 49 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/photo-print-sizes`, `https://framesizes.app/art-print-sizes`, `https://framesizes.app/pixels-to-inches`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, Q2, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, Q2, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 50 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/photo-print-sizes`, `https://framesizes.app/art-print-sizes`, `https://framesizes.app/pixels-to-inches`, `https://framesizes.app/dpi-checker`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, Q2, Q3, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, PH2, Q1, Q2, Q3, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 51 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/photo-print-sizes`, `https://framesizes.app/art-print-sizes`, `https://framesizes.app/pixels-to-inches`, `https://framesizes.app/dpi-checker`, `https://framesizes.app/change-dpi`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element

#### Scenario: The live tools with F3, F4, F5, F6, F7, P1, P2, PH1, PH2, C1, Q1, Q2, Q3, G2, G3, G4 and the company pages

- **WHEN** `/sitemap.xml` is requested while the home page, F2, F3, F4, F5, F6, F7, P1, P2, PH1, PH2, C1, Q1, Q2, Q3, G1, G2, G3, G4, the extension page X1 and the five company pages are live
- **THEN** it holds 52 `url` entries: the home page's canonical URL, `https://framesizes.app/frame-sizes-on-wall`, `https://framesizes.app/how-big-is-8x10`, `https://framesizes.app/measure-picture-frame`, `https://framesizes.app/frame-mat-calculator`, `https://framesizes.app/poster-frame-sizes`, `https://framesizes.app/frame-mockup`, `https://framesizes.app/poster-sizes`, `https://framesizes.app/poster-board-sizes`, `https://framesizes.app/photo-print-sizes`, `https://framesizes.app/art-print-sizes`, `https://framesizes.app/canvas-sizes`, `https://framesizes.app/pixels-to-inches`, `https://framesizes.app/dpi-checker`, `https://framesizes.app/change-dpi`, `https://framesizes.app/gallery-wall-planner`, `https://framesizes.app/gallery-wall-ideas`, `https://framesizes.app/how-high-to-hang-pictures`, `https://framesizes.app/guides/how-to-make-a-gallery-wall`, `/about`, `/contact`, `/privacy-policy`, `/terms-of-use` and `/refund-policy` on `https://framesizes.app`, and X1's English URL with its 27 translated URLs, each with its own content date as `lastmod`, and no `priority` or `changefreq` element
