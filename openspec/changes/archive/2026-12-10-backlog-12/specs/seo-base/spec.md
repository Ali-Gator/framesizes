## MODIFIED Requirements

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

### Requirement: robots.txt allows everything and names the sitemap

`/robots.txt` SHALL allow every crawler to fetch every path and SHALL hold one `Sitemap:` line with the absolute URL of the sitemap. Its `User-Agent: *` group SHALL hold the line `Content-Signal: search=yes, ai-input=yes, ai-train=yes`.

#### Scenario: robots.txt is requested

- **WHEN** `/robots.txt` is requested
- **THEN** it answers 200, holds no `Disallow` rule with a path, and holds the line `Sitemap: https://framesizes.app/sitemap.xml`

#### Scenario: robots.txt states content signals

- **WHEN** `/robots.txt` is requested
- **THEN** the line `Content-Signal: search=yes, ai-input=yes, ai-train=yes` follows `User-Agent: *` within the same group

## ADDED Requirements

### Requirement: The home page points agents at llms.txt

The response for `/` SHALL carry a `Link` header holding the link-value `</llms.txt>; rel="describedby"; type="text/plain"`, beside any link-values the framework adds (such as font preloads). No other response header of the home page SHALL change.

#### Scenario: The home page's Link header

- **WHEN** `/` is requested
- **THEN** the response has a `Link` header that holds the link-value `</llms.txt>; rel="describedby"; type="text/plain"`, and no `X-Robots-Tag` header set by the app
