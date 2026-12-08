## ADDED Requirements

### Requirement: About links only the stores whose values are set

About's extension section SHALL name and link each store (Chrome Web Store, Microsoft Edge Add-ons, Opera add-ons, in that order) only while that store's values are set, from the same check `storeListings` uses, and SHALL be left out when no store is set. No `href` in it SHALL be empty or end in `/detail/`.

#### Scenario: Every store set

- **GIVEN** fixture ids for Chrome, Edge and Opera
- **WHEN** About's extension section is rendered
- **THEN** it links the three store pages in that order

#### Scenario: A store rolled back

- **GIVEN** fixture ids for Chrome and Opera and an empty Edge id
- **WHEN** About's extension section is rendered
- **THEN** it links Chrome and Opera only and holds no `href` starting with `https://microsoftedge.microsoft.com`

#### Scenario: No store set

- **GIVEN** every store's values are empty
- **WHEN** About is rendered
- **THEN** it has no extension section and no link to any store
