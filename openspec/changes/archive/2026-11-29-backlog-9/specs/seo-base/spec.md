## ADDED Requirements

### Requirement: Every live page shows when it last changed

Every live page SHALL end with one line that reads "Updated" and the content date from its site map entry, in a `time` element whose `datetime` is that date, written as "Month D, YYYY". It SHALL be the page's only "updated" date and SHALL be visible in every mode of the page. Adding the line SHALL NOT change any content date.

#### Scenario: A tool page's date

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the HTML holds one `time` element after the text "Updated", whose `datetime` equals the page's site map content date and whose text is that date as "Month D, YYYY", and it is the last text in `main`, after Related tools

#### Scenario: Every live page carries the line

- **WHEN** each live page is requested
- **THEN** each response HTML holds exactly one "Updated" `time` element, whose `datetime` equals that page's site map content date

#### Scenario: The line shows in both modes of X1

- **WHEN** `/extensions/gallery-wall-layout-generator?pinned=0` is opened and the pin steps show
- **THEN** the "Updated" line is visible

### Requirement: A translated version writes its date in its language

A translated version SHALL write the "Updated" line in its own language, inside its language element, with the date in the Gregorian calendar and Western digits.

#### Scenario: A translated version's date

- **WHEN** `/ru/extensions/gallery-wall-layout-generator` and `/ar/extensions/gallery-wall-layout-generator` are requested
- **THEN** each line is in the page's language, inside the element whose `lang` is that language, with the `datetime` of X1's content date, and the date's text holds only the digits 0–9 and a Gregorian year
