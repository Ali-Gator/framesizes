# Spec Delta

## ADDED Requirements

### Requirement: Related tools take two columns on a phone

Below 528 px (33rem) of viewport width, on every page with a "Related tools" section, each hub group's cards SHALL sit in two equal columns. A card SHALL show its thumbnail and the page's name, without the question. A lone card, or the last of an odd number, SHALL take the full width. From 320 px up no name SHALL be clipped. From 528 px up the cards SHALL keep their question and their columns of at least 240 px. The question SHALL stay in the HTML at every width.

#### Scenario: The home page at 390 px

- **WHEN** `/` is shown at 390 px wide
- **THEN** the Frames group shows six cards in three rows of two, each with a thumbnail and a name and no visible question, and the one card of the Photo prints group is as wide as the group

#### Scenario: An odd group at 390 px

- **WHEN** a page whose "Related tools" has a group of three cards is shown at 390 px wide
- **THEN** the first two cards share a row and the third takes the full width

#### Scenario: Related tools on the narrowest phone

- **WHEN** `/` is shown at 320 px wide
- **THEN** the cards are in two columns, every name is whole, and the page does not scroll sideways

#### Scenario: From 528 px up

- **WHEN** `/` is shown at 528 px wide
- **THEN** each card shows its question line, in columns at least 240 px wide

#### Scenario: The question stays in the HTML

- **WHEN** `/` is requested
- **THEN** each "Related tools" card in the response HTML is an `<a href>` holding the page's name and its question
