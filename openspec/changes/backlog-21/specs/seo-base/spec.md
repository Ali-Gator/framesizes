# Spec Delta

## MODIFIED Requirements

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
