## MODIFIED Requirements

### Requirement: Bad input is named at its field

A field that is empty while the other holds text, holds anything but a number, or holds zero or less SHALL show its own error; a number too long to hold, one that overflows to infinity, SHALL count as not a number; and the lists and the drawing SHALL give way to "Enter both sides of your artwork to see the sizes that fit it." An artwork whose long side is more than 10 times its short side SHALL get the same, with the error at the long side's field. A comma between groups of three digits SHALL read as a thousands separator; any other comma SHALL be an error.

#### Scenario: One field empty

- **WHEN** the visitor types 3000 in Width and leaves Height empty
- **THEN** Height shows "Enter a height." and the line "Enter both sides of your artwork to see the sizes that fit it." replaces the lists

#### Scenario: Zero

- **WHEN** the visitor types 3000 and 0
- **THEN** Height shows "Enter a height above 0."

#### Scenario: Letters

- **WHEN** the visitor types 3000 and "abc"
- **THEN** Height shows "Enter a number, like 3000 or 8.5."

#### Scenario: Too long and thin

- **WHEN** the visitor types 1 and 50
- **THEN** Height shows "Too long and thin: keep the long side within 10 times the short side." and no list is shown

#### Scenario: A thousands comma

- **WHEN** the visitor types "3,000" and "4,500"
- **THEN** the shape line reads "2:3" and the rows equal the default's

#### Scenario: A decimal comma

- **WHEN** the visitor types "8,5" in Width
- **THEN** Width shows "Enter a number, like 3000 or 8.5."

#### Scenario: A side too long to hold

- **WHEN** the visitor types 3000 in Width and a 1 followed by 309 zeros in Height
- **THEN** Height shows "Enter a number, like 3000 or 8.5.", no list is shown and the address is unchanged

### Requirement: The shape and the open size live in the address

The widget SHALL keep its state in the query, `ratio=<w>:<h>` and `size=<id>`, replacing the address without a history entry. It SHALL set or delete only those two keys: every other key SHALL stay as it was, in its place, with the widget's keys after it. No `ratio` or `size` SHALL mean the default (2:3, empty fields, nothing open). The ratio SHALL be written in the lowest whole terms of the two sides when both have at most two decimals, else as typed; a number SHALL be written in plain decimal form, never in exponent form. While a field shows an error, the query SHALL stay as it was.

#### Scenario: Picking a chip and opening a size

- **WHEN** the visitor presses "4:5" and opens 16x20
- **THEN** the address reads `/art-print-sizes?ratio=4:5&size=16x20` and the browser history has no new entry

#### Scenario: A pick keeps another key

- **GIVEN** the page is open at `/art-print-sizes?utm_source=news`
- **WHEN** the visitor presses "4:5"
- **THEN** the address reads `/art-print-sizes?utm_source=news&ratio=4:5`

#### Scenario: Typed pixels write their lowest terms

- **WHEN** the visitor types 3000 and 4500, then 2480 and 3508
- **THEN** the address reads `?ratio=2:3`, then `?ratio=620:877`

#### Scenario: Tiny typed sides read back

- **WHEN** the visitor types 0.0000001 and 0.00000015
- **THEN** the address reads `?ratio=0.0000001:0.00000015`, and opening that address fills the fields with 0.0000001 and 0.00000015

#### Scenario: Huge typed sides write their lowest terms

- **WHEN** the visitor types 1000000000000000000000 and 1500000000000000000000
- **THEN** the address reads `?ratio=2:3`

#### Scenario: The A sizes chip writes its lowest terms

- **WHEN** the visitor presses "A sizes"
- **THEN** the address reads `?ratio=70:99`

#### Scenario: Back to the default

- **WHEN** the visitor presses "Clear"
- **THEN** the address has no query

### Requirement: A shared address opens its state

On load, a ratio equal to a chip's lowest terms SHALL press that chip; another usable ratio SHALL fill the fields with its two terms; a size SHALL open only if it is listed for that ratio. A query that is not usable SHALL give the default. When the address carries `ratio` or `size` and the loaded state would write different values for them, the widget SHALL replace its own two keys with what the loaded state writes, deleting any it does not write, without a history entry; every other key SHALL stay.

#### Scenario: Opening a shared link

- **WHEN** `/art-print-sizes?ratio=4:5&size=16x20` is opened
- **THEN** "4:5" is pressed, the fields read 4 and 5, the 16x20 row is expanded, and the address is unchanged

#### Scenario: Opening a shared link for an A4 file

- **WHEN** `/art-print-sizes?ratio=620:877` is opened
- **THEN** no chip is pressed, the fields read 620 and 877, and A5 to A1 are the fitting rows

#### Scenario: Opening the A sizes link

- **WHEN** `/art-print-sizes?ratio=70:99` is opened
- **THEN** "A sizes" is pressed and the fields read 210 and 297

#### Scenario: A link with a size that is not listed

- **WHEN** `/art-print-sizes?ratio=2:3&size=8x10` is opened
- **THEN** the 2:3 rows show, no row is expanded, and the address reads `/art-print-sizes?ratio=2:3` with no new history entry

#### Scenario: A link that is not usable

- **WHEN** `/art-print-sizes?ratio=1:50` or `/art-print-sizes?ratio=abc` is opened
- **THEN** the widget shows the default and the address has no query

#### Scenario: A link whose ratio is not in lowest terms

- **WHEN** `/art-print-sizes?ratio=8:10` is opened
- **THEN** "4:5" is pressed and the address reads `/art-print-sizes?ratio=4:5`

#### Scenario: A link that is not usable keeps another key

- **WHEN** `/art-print-sizes?ratio=abc&utm_source=news` is opened
- **THEN** the widget shows the default and the address reads `/art-print-sizes?utm_source=news`

#### Scenario: A campaign link with no widget keys

- **WHEN** `/art-print-sizes?utm_source=news` is opened
- **THEN** the widget shows the default and the address is unchanged

#### Scenario: A link with huge sides presses its chip

- **WHEN** `/art-print-sizes?ratio=1000000000000000000000:1500000000000000000000` is opened
- **THEN** "2:3" is pressed and the address reads `/art-print-sizes?ratio=2:3`
