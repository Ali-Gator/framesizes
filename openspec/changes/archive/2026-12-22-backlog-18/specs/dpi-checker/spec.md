## MODIFIED Requirements

### Requirement: The stored DPI shows beside the real answer

For an uploaded JPEG or PNG, the file row SHALL hold one line on the DPI written in the file's header, saying that number does not change the print. Other formats, the sample and typed pixels SHALL show no such line. A file whose header runs past the part the page reads, with no density found in that part, SHALL show no such line either.

#### Scenario: A JPEG that says 72 DPI

- **WHEN** the visitor picks a 4032 × 3024 px JPEG whose header stores 72 DPI
- **THEN** the line reads "The file says 72 DPI. That number does not change the print; the pixels do." and the table still gives 8x10 378 DPI

#### Scenario: A PNG that stores no DPI

- **WHEN** the visitor picks a 1170 × 2532 px PNG with no density in its header
- **THEN** the line reads "The file stores no DPI. That changes nothing: the pixels set the print."; the summary shows "Up to Wallet" at "468 DPI" and "Up to 5x7" at "234 DPI"; and prints stay upright

#### Scenario: A file that stores two densities

- **WHEN** the visitor picks a JPEG whose header stores 300 DPI across and 150 DPI down
- **THEN** the line reads "The file says 300 × 150 DPI. That number does not change the print; the pixels do."

#### Scenario: A format the reader does not read

- **WHEN** the visitor picks a WebP image
- **THEN** its table shows and the file row holds no stored-DPI line

#### Scenario: A header longer than the part read

- **WHEN** the visitor picks a PNG that stores 300 DPI after a 300,000-byte colour profile
- **THEN** its table shows and the file row holds no stored-DPI line
