# Spec Delta

## MODIFIED Requirements

### Requirement: The reference section links only to live print pages

The sentence sending the visitor to Art print sizes and the DPI checker SHALL appear only when those pages are live.

#### Scenario: PH2 and Q2 not live

- **WHEN** `/frame-mockup` is requested while PH2 and Q2 are not live
- **THEN** no link points to `/art-print-sizes` or `/dpi-checker`

#### Scenario: PH2 live and Q2 not live

- **WHEN** `/frame-mockup` is requested while PH2 is live and Q2 is not
- **THEN** the reference section holds the sentence "To pick a print size for your file, see Art print sizes." with "Art print sizes" linking to `/art-print-sizes`, and no link points to `/dpi-checker`

#### Scenario: PH2 and Q2 live

- **WHEN** `/frame-mockup` is requested while PH2 and Q2 are live
- **THEN** the reference section holds the sentence "To pick a print size for your file, see Art print sizes." with "Art print sizes" linking to `/art-print-sizes`, then the sentence "To check how sharp it will print, use the DPI checker." with "DPI checker" linking to `/dpi-checker`
