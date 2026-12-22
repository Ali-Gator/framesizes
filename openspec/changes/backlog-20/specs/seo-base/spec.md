# Spec Delta

## MODIFIED Requirements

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
