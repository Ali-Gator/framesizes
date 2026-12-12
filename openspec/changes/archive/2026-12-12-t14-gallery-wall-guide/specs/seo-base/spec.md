# Spec Delta

## ADDED Requirements

### Requirement: A guide describes itself as an article

A live page under `/guides/` SHALL carry `og:type` "article" with `article:published_time` and `article:modified_time`, and one `Article` JSON-LD whose `headline` is its `h1`, whose `image` is its social image, whose `datePublished` and `dateModified` equal those two times, and whose `author` and `publisher` are the Frame Sizes organization. The two dates SHALL come from its site map entry. Other pages keep `og:type` "website".

#### Scenario: G4's article tags

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** `og:type` is "article", `article:published_time` equals G4's published date and `article:modified_time` its content date from the site map

#### Scenario: G4's Article data

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** it holds one `Article` JSON-LD with `headline` "How to Make a Gallery Wall", an `image` URL that answers 200 with `image/png`, `datePublished` equal to `article:published_time`, `dateModified` equal to `article:modified_time` and to the byline's `time`, and `author` and `publisher` an `Organization` named "Frame Sizes" with the URL `https://framesizes.app`

#### Scenario: A tool page stays a website

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** `og:type` is "website", no `article:` tag is present, and no `Article` JSON-LD is present

#### Scenario: A guide without a published date

- **WHEN** the site map is checked with a live `/guides/` page that has no published date, or a published date after its content date
- **THEN** the check reports that page

## MODIFIED Requirements

### Requirement: Every live page shows when it last changed

Every live page SHALL end with one line that reads "Updated" and the content date from its site map entry, in a `time` element whose `datetime` is that date, written as "Month D, YYYY". A guide (`/guides/*`) SHALL carry that "Updated" date in its byline under the `h1` instead, in its own element that starts with "Updated". It SHALL be the page's only "updated" date and SHALL be visible in every mode of the page. Adding the line SHALL NOT change any content date.

#### Scenario: A tool page's date

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the HTML holds one `time` element after the text "Updated", whose `datetime` equals the page's site map content date and whose text is that date as "Month D, YYYY", and it is the last text in `main`, after Related tools

#### Scenario: Every live page carries the line

- **WHEN** each live page is requested
- **THEN** each response HTML holds exactly one "Updated" `time` element, whose `datetime` equals that page's site map content date

#### Scenario: The line shows in both modes of X1

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0` is opened and the pin steps show
- **THEN** the "Updated" line is visible

#### Scenario: A guide's date sits in its byline

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** its one "Updated" `time` element is inside the byline right after the `h1`, in an element whose text starts with "Updated", before Related tools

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
