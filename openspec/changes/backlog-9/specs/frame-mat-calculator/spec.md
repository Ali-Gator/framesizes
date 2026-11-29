## ADDED Requirements

### Requirement: The page answers five questions in the server HTML

The page SHALL answer five questions in its server HTML, the first open, with every size in both units from the engine. No question SHALL repeat a case the "Frame sizes for common prints" section answers.

#### Scenario: The five questions

- **WHEN** `/frame-mat-calculator` is requested
- **THEN** the questions are "How much bigger than the print is the frame?", "Why is the mat opening smaller than the print?", "How wide is a pre-cut mat?", "Does the frame cover part of the mat?" and "Can I use centimetres?", and the first answer is visible without a click

## REMOVED Requirements

### Requirement: The questions answer in the server HTML

**Reason**: Two of its seven questions repeated the 11x14 and diploma cases of "Frame sizes for common prints" (BL-148).

**Migration**: Replaced by "The page answers five questions in the server HTML". Citations of `#requirement-the-questions-answer-in-the-server-html` and `#scenario-the-seven-questions` move to the new anchors.
