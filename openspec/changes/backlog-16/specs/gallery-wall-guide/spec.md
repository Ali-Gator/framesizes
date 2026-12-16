## MODIFIED Requirements

### Requirement: The picks are kept in the page's address

Each pick SHALL write `layout`, `spot` and `gap` to the page's query without adding a history entry, setting or deleting only those three keys: every other key SHALL stay as it was, in its place, with the picks after it. The mini planner SHALL read them on load. With no query it SHALL show the default; an unknown value SHALL fall back to the default for that pick only. The canonical SHALL carry no query.

#### Scenario: A pick writes the query

- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in"
- **THEN** the address reads `/guides/how-to-make-a-gallery-wall?layout=two-rows&spot=open&gap=2` and the history length has not grown

#### Scenario: A pick keeps another key

- **GIVEN** the page is open at `/guides/how-to-make-a-gallery-wall?utm_source=news`
- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in"
- **THEN** the address reads `/guides/how-to-make-a-gallery-wall?utm_source=news&layout=two-rows&spot=open&gap=2`

#### Scenario: Back from the planner

- **WHEN** the visitor picks "Two rows", "Open wall" and "2 in", follows "Open in the planner", then goes back
- **THEN** the mini planner shows Two rows on an open wall with a 2 in gap

#### Scenario: An unknown value

- **WHEN** the page is opened at `?layout=spiral&spot=open&gap=2`
- **THEN** "One big, two on each side" is checked and "Open wall" and "2 in" are picked

#### Scenario: The canonical with picks in the query

- **WHEN** `/guides/how-to-make-a-gallery-wall?layout=two-rows&spot=open&gap=2` is requested
- **THEN** the canonical is `https://framesizes.app/guides/how-to-make-a-gallery-wall`
