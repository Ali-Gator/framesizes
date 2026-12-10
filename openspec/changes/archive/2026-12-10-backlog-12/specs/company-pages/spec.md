## MODIFIED Requirements

### Requirement: About and Contact describe the organization in structured data

The About page's JSON-LD SHALL hold, in one `@graph`, an `AboutPage`, the `BreadcrumbList` and the `Organization` with name "Frame Sizes", `legalName` "Soft Divisions Limited", a `PostalAddress` with country "HK" and the email; the Contact page SHALL hold the same with a `ContactPage`. The other three pages SHALL hold the `BreadcrumbList` only. The `Organization` SHALL use the home page's `@id` and carry the home page's `sameAs`: the same live store listings in the same order, and no `sameAs` key while none is live.

#### Scenario: The About page's JSON-LD

- **WHEN** `/about` is requested
- **THEN** the HTML holds one `application/ld+json` script whose `@graph` types are `AboutPage`, `BreadcrumbList` and `Organization`, the organization's `@id` is `https://framesizes.app#organization` and its `address.addressCountry` is "HK"

#### Scenario: A policy page's JSON-LD

- **WHEN** `/refund-policy` is requested
- **THEN** the HTML holds one `application/ld+json` script whose only type is `BreadcrumbList`

#### Scenario: About and Contact carry the home page's sameAs

- **WHEN** the About and Contact organization is built
- **THEN** its `sameAs` equals the home page's `Organization` `sameAs`, today the Chrome, Edge and Opera listing URLs in that order
