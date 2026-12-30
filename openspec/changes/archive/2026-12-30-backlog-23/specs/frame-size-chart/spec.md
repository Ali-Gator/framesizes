## ADDED Requirements

### Requirement: A page's query stays with its page

A widget that keeps its state in the address SHALL read and write only its own page's query. A move to another page without a full load, by a link or by the browser's Back and Forward, SHALL open that page with the query its own address carries, or with its defaults when it has none. It SHALL NOT change the query of the page left behind or of the page moved to, other than the keys the opened page's own widget writes for the state it opened.

#### Scenario: A link to another tool

- **GIVEN** `/change-dpi?dpi=150` is open
- **WHEN** the visitor follows the page's link to `/pixels-to-inches`
- **THEN** that page opens at 300 DPI and its address has no query string

#### Scenario: A link that carries its own query

- **GIVEN** a widget page is open with a query
- **WHEN** the visitor follows a link to another widget page whose address carries a query of its own
- **THEN** the other page's widget shows the state of the link's query, and the address keeps that query

#### Scenario: Back to a page with a query

- **GIVEN** the visitor went from `/pixels-to-inches?px=1800x600&dpi=72.5` to `/change-dpi` by a link
- **WHEN** they press the browser's Back button
- **THEN** the address is `/pixels-to-inches?px=1800x600&dpi=72.5` again and the widget shows 72.5 DPI

#### Scenario: Back to the chart from the art prints

- **GIVEN** the visitor went from `/?size=11x14` to `/art-print-sizes` by a link
- **WHEN** they press the browser's Back button
- **THEN** the address is `/?size=11x14` again and 11x14 is the checked size
