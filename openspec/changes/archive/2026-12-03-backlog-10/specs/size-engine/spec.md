## MODIFIED Requirements

### Requirement: An inch length is written to the nearest eighth

The engine SHALL write a length in inches rounded to the nearest eighth, as a whole number followed by a fraction glyph (⅛, ¼, ⅜, ½, ⅝, ¾, ⅞), the glyph alone under one inch, and a whole number with no glyph when the eighths are 0. A size SHALL be written as its two lengths joined by " × " with " in" after them; its centimetre form stays the one-decimal form. The engine SHALL also give the same rounding as a whole number and a count of eighths from 0 to 7, the one its written form uses, so a field that holds the parts and the written length never round apart.

#### Scenario: Lengths in eighths

- **WHEN** 7.5, 0.25, 8.125, 1.25, 10 and 8.04 inches are written
- **THEN** they read "7½", "¼", "8⅛", "1¼", "10" and "8"

#### Scenario: A size in eighths

- **WHEN** the size 7.5 by 9.5 inches is written in eighths
- **THEN** it reads "7½ × 9½ in", and its centimetre form reads "19.1 × 24.1 cm"

#### Scenario: A length as whole inches and eighths

- **WHEN** 16.378, 8.9375, 0.0625 and 10 inches are split into whole inches and eighths
- **THEN** they give 16 and 3, 9 and 0, 0 and 1, and 10 and 0, and each is written as "16⅜", "9", "⅛" and "10"
