## MODIFIED Requirements

### Requirement: The widget's state lives in the URL

The widget SHALL write the selected size (as its oriented id), the view and the reference to the query string as `size`, `view` and `ref`, leaving out any that equal the default, without adding a browser history entry. It SHALL set or delete only those three keys: every other key in the query SHALL stay as it was, in its place, with the widget's keys after it. Opening a URL that carries them SHALL restore that state. A value the widget does not know SHALL be ignored; an unknown `ref` value, such as a referral tag, SHALL stay in the address, in its place, until the visitor picks a reference other than the default, which replaces it.

#### Scenario: A choice is written to the URL

- **WHEN** the visitor selects 11x14 and then chooses Door
- **THEN** the URL's query string is `size=11x14&ref=door` and the length of the browser's history is the same as before the two choices

#### Scenario: A choice keeps another key

- **GIVEN** the page is open at `/?utm_source=news`
- **WHEN** the visitor selects 11x14
- **THEN** the URL's query string is `utm_source=news&size=11x14`

#### Scenario: A shared URL is opened

- **WHEN** `/?size=10x8&view=all` is opened
- **THEN** Landscape is the chosen orientation, the 10x8 row is checked and the "All sizes" view is shown

#### Scenario: Unknown values

- **WHEN** `/?size=banana&ref=moon&view=3d` is opened
- **THEN** the widget shows its default state

#### Scenario: Back to the defaults

- **WHEN** the visitor returns every choice to its default
- **THEN** the URL has no query string

#### Scenario: Back to the defaults with another key

- **GIVEN** the page is open at `/?utm_source=news&size=11x14`
- **WHEN** the visitor returns every choice to its default
- **THEN** the URL's query string is `utm_source=news`

#### Scenario: A referral tag in ref stays

- **GIVEN** the page is open at `/?ref=producthunt`
- **WHEN** the visitor selects 11x14
- **THEN** the URL's query string is `ref=producthunt&size=11x14` and the preview shows the sofa

#### Scenario: Picking a reference replaces a referral tag

- **GIVEN** the page is open at `/?ref=producthunt`
- **WHEN** the visitor chooses Door
- **THEN** the URL's query string is `ref=door`

## ADDED Requirements

### Requirement: No cell of the size table spills into the next column

At 1280 px, in inches and in centimetres, no cell of the size table, header cells included, SHALL be wider than its box, and the table SHALL NOT scroll sideways. A header too long for its column SHALL wrap.

#### Scenario: The size table at 1280

- **WHEN** `/` is opened at 1280 × 800 in inches, then in centimetres
- **THEN** every `th` and `td` of the size table has a `scrollWidth` no larger than its `clientWidth`, and the table's box does not scroll sideways
