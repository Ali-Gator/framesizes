## ADDED Requirements

### Requirement: A header cut short is told apart from one with no density

Given a file's first bytes, the engine SHALL say whether a JPEG's or PNG's header runs past them, so that a density may sit in the part not given. A header read up to the image data, the end marker or a whole pHYs chunk SHALL count as read to its end, and so SHALL any other format.

#### Scenario: A density past the bytes read

- **WHEN** the engine gets the first 256 KiB of a PNG whose 300,000-byte iCCP chunk comes before its pHYs chunk, and of a JPEG with five 65,000-byte segments before its JFIF segment
- **THEN** each header counts as cut short, and neither has a stored DPI

#### Scenario: A header read to its end

- **WHEN** the engine gets a PNG with no pHYs chunk up to its IEND chunk, a JPEG with no density up to its image data marker, a PNG with a whole pHYs chunk, a WebP and an empty byte array
- **THEN** none counts as cut short
