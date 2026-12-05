# Spec Delta

## MODIFIED Requirements

### Requirement: The home page describes the site in structured data

The HTML the server returns for the home page SHALL hold one JSON-LD script whose `@graph` has a `WebSite` (name "Frame Sizes", url) and an `Organization` (name, url, logo, and `sameAs` listing the extension's live store listings), all URLs absolute. Site URLs SHALL be on `https://framesizes.app`. A store SHALL appear in `sameAs` only while its listing is live, and `sameAs` SHALL be left out while none is. The site SHALL NOT emit `FAQPage` or `HowTo` markup.

#### Scenario: The home page's JSON-LD

- **WHEN** `/` is requested
- **THEN** the response HTML holds one `application/ld+json` script that parses as JSON, its `@graph` types are `WebSite` and `Organization`, and the logo is `https://framesizes.app/brand/logo-mark-512.png`

#### Scenario: The Organization names the live store listings

- **WHEN** `/` is requested while the Chrome Web Store, Microsoft Edge Add-ons and Opera add-ons listings are live
- **THEN** the `Organization`'s `sameAs` is exactly `https://chromewebstore.google.com/detail/khapjkonaofjfljdakdcmodaclkmffgn`, `https://microsoftedge.microsoft.com/addons/detail/jahhnnkmhgjkcmnkkclanlhlngmjhfmn` and `https://addons.opera.com/extensions/details/gallery-wall-layout-generator/`, in that order

#### Scenario: A store without its id

- **WHEN** the structured data is built while Chrome's and Edge's ids are set and Opera's values are empty
- **THEN** `sameAs` holds the Chrome and Edge listing URLs only

#### Scenario: No store listing is live

- **WHEN** the structured data is built while no store id is set
- **THEN** the `Organization` has no `sameAs` key

## ADDED Requirements

### Requirement: llms.txt lists the live pages

`/llms.txt` SHALL answer 200 as `text/plain` in Markdown: an `h1` "Frame Sizes", a one-line blockquote with the site's description, then one section per hub in header order, each listing its live pages as `[name](absolute URL): SEO description`, then a section for the live pages without a hub. It SHALL list exactly the live pages of the site map and no translated version.

#### Scenario: llms.txt is requested

- **WHEN** `/llms.txt` is requested
- **THEN** it answers 200 with a `text/plain` content type, its first line is `# Frame Sizes`, and it holds the line `- [Poster sizes](https://framesizes.app/poster-sizes): ` followed by that page's site map description

#### Scenario: llms.txt leaves out a page that is not live

- **WHEN** the text is built from a site map in which P2 is not live
- **THEN** it holds no link to `/poster-board-sizes`, and no section heading for a hub with no live page

### Requirement: The site names a PNG icon beside its SVG icon

Every page's head SHALL link a square PNG icon of at least 48 × 48 px with `rel="icon"`, besides the SVG icon, and the file SHALL answer 200 without a redirect.

#### Scenario: The home page's icons

- **WHEN** `/` is requested
- **THEN** its head holds a `rel="icon"` link of type `image/svg+xml` and one of type `image/png` whose `sizes` is at least `48x48`, and the PNG's URL answers 200 with `image/png` and no redirect

### Requirement: Changed pages are sent to IndexNow

The site SHALL serve its IndexNow key as `/<key>.txt`, whose body is the key. Once a day, and on demand, a job SHALL post to IndexNow every sitemap URL that is new, or whose `lastmod` changed, since the job's last run, and only those. A first run with no earlier copy SHALL send every sitemap URL. A run with nothing changed SHALL send nothing.

#### Scenario: One page changed

- **WHEN** the last run saw `/` and `/poster-sizes` with `lastmod` 2026-12-01, and the sitemap now shows `/poster-sizes` with 2026-12-05 and adds `/how-high-to-hang-pictures`
- **THEN** the job posts exactly `https://framesizes.app/poster-sizes` and `https://framesizes.app/how-high-to-hang-pictures`, with host `framesizes.app`, the key, and the key file's absolute URL

#### Scenario: Nothing changed

- **WHEN** the sitemap matches the last run's copy
- **THEN** the job sends no request and succeeds

#### Scenario: The key file

- **WHEN** `/<key>.txt` is requested
- **THEN** it answers 200 and its body is the key

### Requirement: Every page with a hub gets three content links from other pages

Each live page that belongs to a hub SHALL be the target of links from the `main` content of at least three other live pages. Links in the header, the footer and the breadcrumbs SHALL NOT count.

#### Scenario: Every hub page is linked from three pages

- **WHEN** every English sitemap URL is requested and the links inside each page's `main`, minus its breadcrumbs, are collected
- **THEN** each live page with a hub is the target of links from at least three other pages, and in particular `/poster-board-sizes`, `/gallery-wall-ideas` and `/extensions/gallery-wall-layout-generator` each are

### Requirement: Every sitemap URL is a clean indexable page

Each URL in the sitemap SHALL appear there once and SHALL answer 200 without a redirect, with no robots meta tag and an absolute canonical equal to its own URL. No internal link on it SHALL point to a URL that redirects.

#### Scenario: Every sitemap URL is checked

- **WHEN** each URL in `/sitemap.xml` is requested without following redirects
- **THEN** each answers 200, appears in the sitemap once, has no robots meta tag and has a canonical equal to its URL, and every same-site `href` on it has no trailing slash (except `/`) and points to a path that answers without a redirect
