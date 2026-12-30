## ADDED Requirements

### Requirement: A disabled button looks disabled

A button in the site's button style that is disabled, or marked `aria-disabled="true"`, SHALL be drawn at 45% opacity with the "not allowed" cursor, on every page and in the extension. It SHALL NOT press in when clicked, and its fill SHALL NOT change under the pointer. A link in the button style SHALL keep its hover fill.

#### Scenario: Choosing a photo while a file opens

- **WHEN** a file is still opening on `/dpi-checker`, `/photo-print-sizes`, `/frame-mockup` or `/change-dpi`
- **THEN** the page's button for choosing a photo is drawn at 45% opacity with the "not allowed" cursor, and its fill is the same with the pointer over it

#### Scenario: The mockup while its PNG is made

- **WHEN** `/frame-mockup` is making a PNG
- **THEN** its "Making your PNG…" button is drawn at 45% opacity with the "not allowed" cursor

#### Scenario: A download that waits for a valid DPI

- **GIVEN** a picked file on `/change-dpi`
- **WHEN** the visitor types 0 as the other DPI
- **THEN** the download button is drawn at 45% opacity with the "not allowed" cursor
