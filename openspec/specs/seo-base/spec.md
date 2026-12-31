# seo-base Specification

## Purpose

What a search engine and a link preview read on every page: the record of which pages exist and are live, the head tags, the `h1`, structured data, `robots.txt` and `sitemap.xml`. The values come from the On-page SEO guide; this capability makes them hold on the built HTML.

## Public Interface

```typescript
// apps/web/src/lib/site-map.ts
type HubId = "frames" | "posters" | "photo" | "canvas" | "quality" | "gallery";
type SitePage = { id; path; hub: HubId; name; card?: { question; ratio } } & (
  { live: true; seo: { title; h1; description; lastModified } } | { live: false; seo?: { … } }
);
type BuiltPage = SitePage & { live: boolean; seo: { … } }; // has head values, live or not
const PAGES: readonly SitePage[]; // the 19 launch pages and X1, the extension page
const HUBS: readonly { id: HubId; name: string; head: PageId }[]; // header order
function page(id: PageId): SitePage;
function livePage(id: PageId): LivePage; // throws when not live
function builtPage(id: PageId): BuiltPage; // throws when the page has no head values
function livePages(pages?): LivePage[];
function liveHubHeads(pages?): (Hub & { path: string })[];
function navHubs(pages?): HubLink[];
function footerGroups(pages?): FooterGroup[];
function fullTitle(title: string): string; // with " | Frame Sizes" unless it names the brand
function checkSiteMap(pages): string[]; // head-limit problems on every page with head values, each naming it

// apps/web/src/lib/seo.ts
const SITE_URL = "https://framesizes.app";
const SITE_DESCRIPTION: string; // the layout's description and the llms.txt summary
function absoluteUrl(path: string): string; // "/" is the bare origin
function pageMetadata(page: BuiltPage): Metadata; // adds robots { index: false } while not live
function storeListings(chrome?, edge?, opera?): string[]; // live store listing URLs, Chrome, Edge, Opera; "" id left out
function siteJsonLd(sameAs?: string[]): { "@context"; "@graph": [WebSite, Organization] }; // sameAs omitted when empty
function llmsText(pages?): string; // /llms.txt: # name, > summary, ## per hub with a live page, ## Company
function sitemapEntries(pages?): MetadataRoute.Sitemap;
function breadcrumbTrail(page: SitePage): { name; path }[]; // Home › live hub head (when not the page or "/") › the page
function breadcrumbJsonLd(page: SitePage): BreadcrumbList; // the trail, absolute URLs
function jsonLdScript(data: unknown): string; // JSON with `<` escaped, for a ld+json script

// apps/web/src/lib/og-font.ts
const ogFonts: ImageResponseOptions["fonts"]; // Schibsted Grotesk ExtraBold, read at prerender

// apps/web/src/components/ui/breadcrumbs.tsx
function Breadcrumbs(props: { items: readonly { href?: string; label: string }[] }): JSX.Element;

// apps/web/src/components/site/page-link.tsx
function PageLink(props: { id: PageId; children: ReactNode }): JSX.Element;

// apps/web/src/components/site/updated-line.tsx
function UpdatedLine(props: { id: PageId; locale?: string; template?: string }): JSX.Element; // template default "Updated {date}"
```

```typescript
// scripts/indexnow.ts (node scripts/indexnow.ts <snapshot.json> [--dry-run])
const SITE: string; // equals SITE_URL (unit test)
const KEY: string; // 32 hex; apps/web/public/<KEY>.txt holds it
function parseSitemap(xml: string): Map<string, string>; // loc → lastmod, entities decoded
function changedUrls(previous: Map | undefined, current: Map): string[]; // new or new lastmod; all when no previous
function requestBody(urlList: string[]): { host; key; keyLocation; urlList };
```

File conventions: `app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.tsx`, `app/llms.txt/route.ts` (force-static), `app/icon.svg` + `app/icon.png` (96 × 96). `next.config.ts` `headers()` sends the home page's `Link` to `/llms.txt`; `app/robots.ts` carries `Content-Signal` as `other` on the `*` rule.

## Behavior

A page goes live by setting `live: true` and its `seo` values in `PAGES`; the header, footer, sitemap and every `PageLink` follow from that one edit. Pages export `metadata = pageMetadata(livePage(id))` and render `seo.h1` as their only `h1`. A page built ahead of go-live (X1) carries its `seo` while `live: false`, exports `pageMetadata(builtPage(id))`, and so renders with `noindex` and stays out of every list until the same `live: true` edit.

Breadcrumbs come from `breadcrumbTrail`: the visible `Breadcrumbs` and the `BreadcrumbList` share it. Pages whose hub head is the home page, and hub heads themselves, get two crumbs.

`absoluteUrl` builds every absolute URL (canonical, `og:url`, sitemap `loc`, JSON-LD), so they always agree. Next renders the canonical of `/` without a trailing slash, and so does `absoluteUrl("/")`.

Every live page ends with `UpdatedLine`: the last child of its content wrapper, before the JSON-LD script (after Related tools on tool pages, after both mode sections on X1, after the sections on company pages). It writes the page's `seo.lastModified` with `Intl.DateTimeFormat` (`dateStyle: "long"`, Gregorian, digits 0–9, UTC; `en-US` for English, the locale's `hreflang` otherwise) inside a `<time dateTime>`. X1's translations pass their `copy.updated` template, whose `{date}` slot sets the word order. The line is the page's only `time` element in `main`.

The `Organization` node is shared: About and Contact extend it, so they carry the same `sameAs`. A store go-live sets its id in `lib/extension.ts`, and `sameAs` follows with no second edit.

`.github/workflows/indexnow.yml` runs `scripts/indexnow.ts` daily at 06:00 UTC and on `workflow_dispatch`. The last run's sitemap lives in the Actions cache: each run restores the newest `indexnow-sitemap-*` entry and, after IndexNow answers 200 or 202, saves under `indexnow-sitemap-<run_id>`.

The social image is prerendered at build time with `ImageResponse` and a committed static TTF (`apps/web/src/assets/fonts/`, OFL). The JSON-LD script escapes `<` as `\u003c`.

`skipTrailingSlashRedirect` is on for the analytics proxy; a `redirects()` rule restores the permanent redirect for every path but `/`, `/ingest/*` and paths that start with a doubled slash.

## Edge Cases

- A live page whose title already contains "Frame Sizes": used as the absolute title, no suffix.
- `?size=11x14` on the home page: the canonical drops the query.
- `//evil.example/`: not redirected, so no protocol-relative `Location`.
- A page whose hub head is not live: the trail skips the hub, so no crumb links to a missing page.
- IndexNow cache evicted (7 idle days) or unreadable: the next run resends every sitemap URL, which IndexNow accepts.
- IndexNow answers anything but 200 or 202 (403 before the key file deploys): the job fails and saves no snapshot, so the next run retries everything.
- llms.txt: translated X1 versions are left out; they repeat X1.
- `next dev`: file-based `og:image` URLs point at localhost; the production build uses `metadataBase`.

## Requirements

### Requirement: The site map is the single record of pages

The site SHALL declare each page once, with its id, path, hub (none for a company page), short name and whether it is live. A live page SHALL also declare its title, `h1`, description and the date its content last changed; a page that is not live MAY declare them ahead of go-live. No two pages SHALL share an id or a path, and no two pages that declare head values SHALL share a title or a description. Every declared title SHALL be 60 characters or fewer including any suffix, and every declared description 130 to 155 characters.

#### Scenario: The launch pages are declared

- **WHEN** the site map is read
- **THEN** it holds 25 pages, the 19 launch pages, the extension page X1 and the five company pages A1 to A5, with unique ids and unique paths, every path is lowercase with no trailing slash (the home page is `/`), and the home page, id F1, is live
- **AND** the five company pages are live and belong to no hub

#### Scenario: A live page breaks a head limit

- **WHEN** a live page's full title is longer than 60 characters, or its description is outside 130 to 155 characters, or it repeats another live page's title or description
- **THEN** the unit suite fails, naming the page

#### Scenario: A page not yet live breaks a head limit

- **WHEN** a page that is not live declares a full title longer than 60 characters, or a description outside 130 to 155 characters, or a title or description another page declares
- **THEN** the unit suite fails, naming the page

### Requirement: A link appears only when its target page is live

An internal link to a launch page SHALL be rendered as an `a` element with the page's path only when that page is live. For a page that is not live, a link inside a sentence SHALL render its text without a link, and navigation, footer and card links SHALL be left out.

#### Scenario: An in-text link to a live page

- **WHEN** a sentence links to a live page
- **THEN** the HTML holds an `a` element whose `href` is that page's path

#### Scenario: An in-text link to a page that is not live

- **WHEN** a sentence links to a page that is not live
- **THEN** the HTML holds the link's text and no `a` element for it

#### Scenario: Every link on a page resolves

- **WHEN** every internal `href` in the home page's HTML is requested
- **THEN** each one answers with status 200

### Requirement: Each live page declares its own title and description

The HTML the server returns for a live page SHALL carry a `title` and a meta description taken from the page's site map entry. A page whose title already contains "Frame Sizes" SHALL use it as written; every other title SHALL end with " | Frame Sizes".

#### Scenario: The home page's title

- **WHEN** `/` is requested
- **THEN** the response HTML's title is exactly "Standard Picture Frame Sizes Chart (Inches & cm)" and its meta description equals the home page's site map entry

#### Scenario: A page whose title lacks the brand

- **WHEN** head tags are built for a page titled "Poster Sizes: Standard Dimensions Chart"
- **THEN** the title is "Poster Sizes: Standard Dimensions Chart | Frame Sizes"

### Requirement: Each page has one self-referencing canonical

The HTML the server returns for a live page SHALL carry exactly one canonical link: the page's absolute URL on `https://framesizes.app`, with no query string and no trailing slash after a path.

#### Scenario: The home page is opened with widget state in the URL

- **WHEN** `/?size=11x14` is requested
- **THEN** the response HTML holds one canonical link and it points to the home page on `https://framesizes.app`, without the query string

#### Scenario: A canonical for an inner page

- **WHEN** head tags are built for the page at `/poster-sizes`
- **THEN** the canonical is `https://framesizes.app/poster-sizes`

### Requirement: A trailing slash redirects to the clean path in one hop

A request for any path other than `/` that ends in a slash SHALL answer with one permanent redirect (308) to the same path without the slash, keeping the query string. The analytics proxy path is exempt.

#### Scenario: A path with a trailing slash

- **WHEN** `/no-such-page/?a=1` is requested without following redirects
- **THEN** the response status is 308 and its `Location` is `/no-such-page?a=1`, which itself answers without a redirect

### Requirement: No live page asks to be kept out of the index

A live page SHALL NOT emit a robots meta tag, and no code path SHALL add `noindex` or a `Disallow` rule from an environment variable or a hostname. (The 404 page is not a live page; the framework marks it `noindex` itself.)

#### Scenario: The home page's robots directives

- **WHEN** `/` is requested
- **THEN** the response HTML holds no robots meta tag and the response has no `X-Robots-Tag` header set by the app

### Requirement: Each page sends the nine social tags with its own image

The HTML the server returns for a live page SHALL carry `og:title` (the title without the brand suffix), `og:description` (the meta description), `og:url` (the canonical), `og:type`, `og:site_name` "Frame Sizes", `og:locale` "en_US", `og:image` with its width, height and alt, and `twitter:card` "summary_large_image". The image SHALL be a 1200 × 630 PNG under 300 KB at an absolute URL.

#### Scenario: The home page's social tags

- **WHEN** `/` is requested
- **THEN** the response HTML holds all nine tags, `og:type` is "website", `og:url` equals the canonical, and `og:image:width` and `og:image:height` are 1200 and 630

#### Scenario: The home page's social image

- **WHEN** the URL in the home page's `og:image` tag is requested
- **THEN** it answers 200 with content type `image/png` and a body under 300 KB

### Requirement: A page has one h1 taken from its site map entry

A live page SHALL render exactly one `h1`, and its text SHALL be the `h1` of the page's site map entry. The logo and widget titles SHALL NOT be `h1` elements.

#### Scenario: The home page's h1

- **WHEN** `/` is requested
- **THEN** the response HTML holds exactly one `h1` and its text is "Standard Frame Sizes"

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

### Requirement: robots.txt allows everything and names the sitemap

`/robots.txt` SHALL allow every crawler to fetch every path and SHALL hold one `Sitemap:` line with the absolute URL of the sitemap. Its `User-Agent: *` group SHALL hold the line `Content-Signal: search=yes, ai-input=yes, ai-train=yes`.

#### Scenario: robots.txt is requested

- **WHEN** `/robots.txt` is requested
- **THEN** it answers 200, holds no `Disallow` rule with a path, and holds the line `Sitemap: https://framesizes.app/sitemap.xml`

#### Scenario: robots.txt states content signals

- **WHEN** `/robots.txt` is requested
- **THEN** the line `Content-Signal: search=yes, ai-input=yes, ai-train=yes` follows `User-Agent: *` within the same group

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

### Requirement: Pages below the home page carry breadcrumbs

A live page other than the home page, and a built page that is not live, SHALL show a breadcrumb trail above its `h1`, as a `nav` named "Breadcrumb" (on a translated version, the name and the crumbs are in its language: `extension-site`, "A translated version's breadcrumbs are translated"). The trail SHALL start with "Home" linking to `/`, then, when the page is not its hub's head and that head is live and not the home page, the hub's name linking to the hub head, and end with the page's short name, marked as the current page and not linked. The page's server HTML SHALL hold one JSON-LD script with a `BreadcrumbList` that lists the same items, with absolute URLs on `https://framesizes.app`. The home page SHALL carry neither.

#### Scenario: F2's breadcrumbs

- **WHEN** `/frame-sizes-on-wall` is requested
- **THEN** the response HTML holds a `nav` named "Breadcrumb" reading "Home" then "Frame sizes on your wall", the second marked `aria-current="page"`, and one `application/ld+json` script whose `BreadcrumbList` has two items, the first `https://framesizes.app` and the second `https://framesizes.app/frame-sizes-on-wall`

#### Scenario: No breadcrumbs on the home page

- **WHEN** `/` is requested
- **THEN** the response HTML holds no breadcrumb `nav` and no `BreadcrumbList`

#### Scenario: A hub head keeps two crumbs

- **WHEN** `/gallery-wall-planner` is requested
- **THEN** its breadcrumb `nav` reads "Home" then "Gallery wall layout planner", and its `BreadcrumbList` has two items

#### Scenario: The extension page's breadcrumbs

- **WHEN** `/extensions/gallery-wall-layout-generator` is requested
- **THEN** its breadcrumb `nav` reads "Home", "Gallery wall" linking to `/gallery-wall-planner`, then "Browser extension" marked `aria-current="page"`, and its `BreadcrumbList` has three items ending `https://framesizes.app/gallery-wall-planner` and `https://framesizes.app/extensions/gallery-wall-layout-generator`

#### Scenario: A page below a hub head that went live

- **WHEN** `/pixels-to-inches` is requested while its hub head, the DPI checker, is live
- **THEN** its breadcrumb `nav` reads "Home", "Print quality" linking to `/dpi-checker`, then "Pixels to inches" marked `aria-current="page"`, and its `BreadcrumbList` has three items ending `https://framesizes.app/dpi-checker` and `https://framesizes.app/pixels-to-inches`

### Requirement: A built page that is not live stays out of the index

A page whose route is built while its site map entry is not live SHALL render with its declared head values plus a robots meta tag holding `noindex`, and SHALL be left out of the sitemap, the header, the footer, Related tools and every in-text link. Setting the entry live SHALL remove the `noindex` with no other edit.

#### Scenario: The extension page before go-live

- **GIVEN** the extension page X1 is not live
- **WHEN** `/extensions/gallery-wall-layout-generator` is requested
- **THEN** it answers 200 with the title "Gallery Wall Layout Generator Extension | Frame Sizes", one canonical to its own URL, and a robots meta tag holding `noindex`
- **AND** `/sitemap.xml`, the footer and the Related tools on `/gallery-wall-planner` hold no link to it

#### Scenario: Head tags of a page set live

- **WHEN** head tags are built for the extension page's entry with `live: true`
- **THEN** they hold no robots directive

### Requirement: A translated version takes its head values from its translation

The requirements that take a page's title, description, `h1` and `og:locale` from its site map entry cover its English version. A translated version SHALL take those four from its translation instead: the title gets the same " | Frame Sizes" suffix rule, and `og:locale` is the language's own locale. It MAY share the English version's social image; that image's alt SHALL be the translated `h1`. Its canonical, `og:url` and the other social tags SHALL follow the same rules as for the English version, at its own URL.

#### Scenario: The Russian extension page's head

- **WHEN** `/ru/extensions/gallery-wall-layout-generator` is requested
- **THEN** its title and meta description are the Russian ones and its title ends with " | Frame Sizes"
- **AND** it holds one canonical, `https://framesizes.app/ru/extensions/gallery-wall-layout-generator`, `og:url` equals it, and `og:locale` is "ru_RU"

#### Scenario: A translated version's social image

- **WHEN** `/ru/extensions/gallery-wall-layout-generator` and `/ar/extensions/gallery-wall-layout-generator` are requested
- **THEN** each holds one `og:image`, with width 1200, height 630 and type "image/png", whose URL answers 200 with `image/png`
- **AND** `og:image:alt` and `twitter:image:alt` equal that page's `h1`

### Requirement: Every language version names all the others

A page that has translated versions SHALL carry, in each version's server HTML, one `link rel="alternate"` with an `hreflang` for every one of its language versions, itself included. Each link's `href` SHALL be that version's canonical URL. One more link, with `hreflang="x-default"`, SHALL point to the English version. A page without translations SHALL carry no `hreflang` links.

#### Scenario: The extension page's language links

- **WHEN** `/extensions/gallery-wall-layout-generator` or `/ja/extensions/gallery-wall-layout-generator` is requested
- **THEN** the response HTML holds 29 `hreflang` links: 28 languages and `x-default`
- **AND** `x-default` and `en` both point to `https://framesizes.app/extensions/gallery-wall-layout-generator`, and the `ja` one to `https://framesizes.app/ja/extensions/gallery-wall-layout-generator`

#### Scenario: A page without translations

- **WHEN** `/` is requested
- **THEN** the response HTML holds no `hreflang` link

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

### Requirement: A translated version writes its date in its language

A translated version SHALL write the "Updated" line in its own language, inside its language element, with the date in the Gregorian calendar and Western digits.

#### Scenario: A translated version's date

- **WHEN** `/ru/extensions/gallery-wall-layout-generator` and `/ar/extensions/gallery-wall-layout-generator` are requested
- **THEN** each line is in the page's language, inside the element whose `lang` is that language, with the `datetime` of X1's content date, and the date's text holds only the digits 0–9 and a Gregorian year

### Requirement: llms.txt lists the live pages

`/llms.txt` SHALL answer 200 as `text/plain` in Markdown: an `h1` "Frame Sizes", a one-line blockquote with the site's description, then one section per hub with a live page, in header order, each listing its live pages as `[name](absolute URL): SEO description`, then a section for the live pages without a hub. A hub's section SHALL appear while any of its pages is live, even before its head page is. It SHALL list exactly the live pages of the site map and no translated version.

#### Scenario: llms.txt is requested

- **WHEN** `/llms.txt` is requested
- **THEN** it answers 200 with a `text/plain` content type, its first line is `# Frame Sizes`, and it holds the line `- [Poster sizes](https://framesizes.app/poster-sizes): ` followed by that page's site map description

#### Scenario: llms.txt leaves out a page that is not live

- **WHEN** the text is built from a site map in which P2 is not live
- **THEN** it holds no link to `/poster-board-sizes`, and no section heading for a hub with no live page

#### Scenario: llms.txt lists a live page whose hub head is not live

- **WHEN** the text is built from a site map in which a hub's head page is not live and another page of that hub is
- **THEN** it holds that hub's section heading with the live page under it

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

### Requirement: The home page points agents at llms.txt

The response for `/` SHALL carry a `Link` header holding the link-value `</llms.txt>; rel="describedby"; type="text/plain"`, beside any link-values the framework adds (such as font preloads). No other response header of the home page SHALL change.

#### Scenario: The home page's Link header

- **WHEN** `/` is requested
- **THEN** the response has a `Link` header that holds the link-value `</llms.txt>; rel="describedby"; type="text/plain"`, and no `X-Robots-Tag` header set by the app

### Requirement: A guide describes itself as an article

A live page under `/guides/` SHALL carry `og:type` "article" with `article:published_time` and `article:modified_time`, and one `Article` JSON-LD whose `headline` is its `h1`, whose `image` is its social image, whose `datePublished` and `dateModified` equal those two times, and whose `author` and `publisher` are the Frame Sizes organization. The two dates SHALL come from its site map entry. Each SHALL be sent as ISO 8601 with a time and a zone, at noon UTC of that date, so that Google reads a complete time and the day does not shift in US time zones. Other pages keep `og:type` "website".

#### Scenario: G4's article tags

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** `og:type` is "article", `article:published_time` is G4's published date from the site map followed by `T12:00:00Z`, and `article:modified_time` its content date followed by `T12:00:00Z`

#### Scenario: G4's Article data

- **WHEN** `/guides/how-to-make-a-gallery-wall` is requested
- **THEN** it holds one `Article` JSON-LD with `headline` "How to Make a Gallery Wall", an `image` URL that answers 200 with `image/png`, `datePublished` equal to `article:published_time`, `dateModified` equal to `article:modified_time` and on the date of the byline's `time`, and `author` and `publisher` an `Organization` named "Frame Sizes" with the URL `https://framesizes.app`

#### Scenario: A tool page stays a website

- **WHEN** `/how-high-to-hang-pictures` is requested
- **THEN** `og:type` is "website", no `article:` tag is present, and no `Article` JSON-LD is present

#### Scenario: A guide without a published date

- **WHEN** the site map is checked with a live `/guides/` page that has no published date, or a published date after its content date
- **THEN** the check reports that page
